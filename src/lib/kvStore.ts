import { kv } from "@vercel/kv";

/**
 * Simple JSON array store backed by Vercel KV (Upstash Redis).
 * Solves the Vercel serverless `/tmp` ephemeral filesystem problem:
 * - `/tmp` is wiped between serverless function cold-starts
 * - KV is persistent across all edge functions
 *
 * Usage:
 *   const store = getKVStore<AuthUser>("users");
 *   const rows = await store.get();
 *   await store.set([...rows, newUser]);
 */
export function getKVStore<T>(key: string) {
  const storeKey = `or:${key}`;

  async function get(): Promise<T[]> {
    const raw = (await kv.get(storeKey)) as string | null;
    if (!raw) return [];
    try {
      return JSON.parse(raw) as T[];
    } catch {
      return [];
    }
  }

  async function set(rows: T[]) {
    await kv.set(storeKey, JSON.stringify(rows));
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
