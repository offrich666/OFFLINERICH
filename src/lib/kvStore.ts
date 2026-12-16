import { promises as fs } from "fs";
import path from "path";

/**
 * JSON array store with durable file + in-memory fallback.
 * Avoids a hard dependency on `@vercel/kv` (not installed → login 500).
 * On Vercel, /tmp is used; Stripe ledger remains the cross-device source of truth
 * for Buy BTC activity.
 */
export function getKVStore<T>(key: string) {
  const storeKey = `or:${key}`;
  const dataDir =
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? path.join("/tmp", "offlinerich-data")
      : path.join(process.cwd(), "data");
  const filePath = path.join(dataDir, `${storeKey.replace(/[^\w.-]+/g, "_")}.json`);
  let memory: T[] = [];
  let kvClient: { get: (k: string) => Promise<unknown>; set: (k: string, v: string) => Promise<unknown> } | null | undefined;

  async function loadOptionalKv() {
    if (kvClient !== undefined) return kvClient;
    try {
      // Optional — never required for Buy BTC login.
      const mod = (await import("@vercel/kv")) as unknown as {
        kv?: NonNullable<typeof kvClient>;
      };
      kvClient = mod.kv ?? null;
    } catch {
      kvClient = null;
    }
    return kvClient;
  }

  async function readFileRows(): Promise<T[] | null> {
    try {
      await fs.mkdir(dataDir, { recursive: true });
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as T[];
    } catch {
      return null;
    }
  }

  async function writeFileRows(rows: T[]) {
    try {
      await fs.mkdir(dataDir, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(rows) + "\n", "utf8");
    } catch {
      /* ignore ephemeral FS errors */
    }
  }

  async function get(): Promise<T[]> {
    const kv = await loadOptionalKv();
    if (kv) {
      try {
        const raw = (await kv.get(storeKey)) as string | null;
        if (raw) {
          memory = JSON.parse(raw) as T[];
          return memory.slice();
        }
      } catch {
        /* fall through */
      }
    }
    const fromFile = await readFileRows();
    if (fromFile) {
      memory = fromFile;
      return memory.slice();
    }
    return memory.slice();
  }

  async function set(rows: T[]) {
    memory = rows.slice();
    await writeFileRows(rows);
    const kv = await loadOptionalKv();
    if (kv) {
      try {
        await kv.set(storeKey, JSON.stringify(rows));
      } catch {
        /* keep file/memory */
      }
    }
  }

  async function push(item: T) {
    const rows = await get();
    rows.push(item);
    await set(rows);
    return rows;
  }

  async function removeWhere(fn: (row: T) => boolean) {
    const rows = await get();
    const filtered = rows.filter((r) => !fn(r));
    await set(filtered);
  }

  return { get, set, push, removeWhere };
}
