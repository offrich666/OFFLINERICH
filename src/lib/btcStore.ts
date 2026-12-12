import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  OFFLINERICH_CARDS,
  type BtcBuyOrder,
  type GCardsIssuedCard,
  type GCardsSpendActivity,
} from "@/lib/gcards";
import { ledgerStorageJson, mergeLedger } from "@/lib/ledgerMerge";

export type BtcStoreShape = {
  spends: GCardsSpendActivity[];
  orders: BtcBuyOrder[];
  /** Live card balances (EUR/USD cents) after WalletChain purchases. */
  cardBalances: Record<string, number>;
};

const STORE_DIR =
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join("/tmp", "offlinerich-gcards")
    : path.join(process.cwd(), "data", "offlinerich-gcards");
const STORE_FILE = path.join(STORE_DIR, "activity.json");

/** Stripe Customer email used as durable cross-device ledger (metadata pack). */
const LEDGER_CUSTOMER_EMAIL = "offlinerich-ledger@walletchainsign.internal";
const META_CHUNK = 450;
const META_PREFIX = "L";

const memoryStore: BtcStoreShape = {
  spends: [],
  orders: [],
  cardBalances: {},
};

let stripeLedgerCustomerId: string | null = null;
let writeChain: Promise<void> = Promise.resolve();

export const BTC_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function seedBalances(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const card of OFFLINERICH_CARDS) {
    out[card.id] = card.balanceCents;
  }
  return out;
}

function normalizeStore(parsed: Partial<BtcStoreShape> | null): BtcStoreShape {
  const seeded = seedBalances();
  const fromFile =
    parsed?.cardBalances && typeof parsed.cardBalances === "object"
      ? parsed.cardBalances
      : {};
  const cardBalances: Record<string, number> = { ...seeded };
  for (const card of OFFLINERICH_CARDS) {
    const n = Number((fromFile as Record<string, number>)[card.id]);
    if (Number.isFinite(n) && n >= 0) {
      cardBalances[card.id] = Math.floor(n);
    }
  }
  const spends = (Array.isArray(parsed?.spends) ? parsed!.spends! : []).map((row) => {
    const createdAt = Number(row?.createdAt || 0);
    const whenIso =
      row?.whenIso || (createdAt > 0 ? new Date(createdAt).toISOString() : "");
    return {
      ...row,
      when: row?.when || whenIso,
      whenIso,
      merchant: row?.merchant || "WalletChain",
      source: row?.source || "walletchain",
      kind: row?.kind || "purchase",
      status: row?.status || "Completed",
      asset: row?.asset || "BTC",
      username: row?.username || "offlinerich",
    };
  });
  return {
    spends,
    orders: Array.isArray(parsed?.orders) ? parsed!.orders! : [],
    cardBalances,
  };
}

function packLedger(json: string): Record<string, string> {
  const parts = Math.ceil(json.length / META_CHUNK) || 1;
  const meta: Record<string, string> = {
    ledger: "1",
    n: String(parts),
    bytes: String(json.length),
  };
  for (let i = 0; i < parts; i++) {
    meta[`${META_PREFIX}${i}`] = json.slice(i * META_CHUNK, (i + 1) * META_CHUNK);
  }
  return meta;
}

function unpackLedger(meta: Record<string, string> | null | undefined): BtcStoreShape | null {
  if (!meta || meta.ledger !== "1") return null;
  const n = Number(meta.n || 0);
  if (!Number.isFinite(n) || n <= 0 || n > 48) return null;
  let json = "";
  for (let i = 0; i < n; i++) {
    const part = meta[`${META_PREFIX}${i}`];
    if (typeof part !== "string") return null;
    json += part;
  }
  try {
    return normalizeStore(JSON.parse(json) as Partial<BtcStoreShape>);
  } catch {
    return null;
  }
}

async function readFileStore(): Promise<BtcStoreShape | null> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    return normalizeStore(JSON.parse(raw) as Partial<BtcStoreShape>);
  } catch {
    return null;
  }
}

async function writeFileStore(store: BtcStoreShape): Promise<void> {
  try {
    await mkdir(STORE_DIR, { recursive: true });
    await writeFile(STORE_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    /* ignore */
  }
}

async function getStripeMaybe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  try {
    const { getStripe } = await import("@/lib/stripe");
    return getStripe();
  } catch {
    return null;
  }
}

async function ensureLedgerCustomer(stripe: Awaited<ReturnType<typeof getStripeMaybe>>) {
  if (!stripe) return null;
  if (stripeLedgerCustomerId) {
    try {
      return await stripe.customers.retrieve(stripeLedgerCustomerId);
    } catch {
      stripeLedgerCustomerId = null;
    }
  }
  const listed = await stripe.customers.list({
    email: LEDGER_CUSTOMER_EMAIL,
    limit: 1,
  });
  if (listed.data[0]) {
    stripeLedgerCustomerId = listed.data[0].id;
    return listed.data[0];
  }
  const created = await stripe.customers.create({
    email: LEDGER_CUSTOMER_EMAIL,
    name: "OFFLINERICH G Cards ledger",
    description: "Durable offlinerich card Activity + balances (cross-device)",
    metadata: { purpose: "offlinerich-gcards-ledger", ledger: "1", n: "0" },
  });
  stripeLedgerCustomerId = created.id;
  return created;
}

async function readStripeStore(): Promise<BtcStoreShape | null> {
  const stripe = await getStripeMaybe();
  if (!stripe) return null;
  try {
    const customer = await ensureLedgerCustomer(stripe);
    if (!customer || customer.deleted) return null;
    return unpackLedger(customer.metadata as Record<string, string>);
  } catch (err) {
    console.error("[btcStore] stripe read failed", err);
    return null;
  }
}

async function writeStripeStore(store: BtcStoreShape): Promise<boolean> {
  const stripe = await getStripeMaybe();
  if (!stripe) return false;
  try {
    const customer = await ensureLedgerCustomer(stripe);
    if (!customer || customer.deleted) return false;
    const json = ledgerStorageJson(store);
    if (json.length > META_CHUNK * 48) {
      console.error("[btcStore] ledger too large for Stripe metadata", json.length);
      return false;
    }
    const metadata = packLedger(json);
    // Clear old chunk keys that may linger if ledger shrinks.
    const clear: Record<string, string> = {};
    for (let i = 0; i < 48; i++) {
      const key = `${META_PREFIX}${i}`;
      if (!(key in metadata)) clear[key] = "";
    }
    await stripe.customers.update(customer.id, {
      metadata: { ...clear, ...metadata },
    });
    return true;
  } catch (err) {
    console.error("[btcStore] stripe write failed", err);
    return false;
  }
}

function remember(store: BtcStoreShape) {
  memoryStore.spends = store.spends;
  memoryStore.orders = store.orders;
  memoryStore.cardBalances = store.cardBalances;
}

export async function readBtcStore(): Promise<BtcStoreShape> {
  const fromStripe = await readStripeStore();
  if (fromStripe) {
    remember(fromStripe);
    await writeFileStore(fromStripe);
    return fromStripe;
  }

  const fromFile = await readFileStore();
  if (fromFile) {
    remember(fromFile);
    return fromFile;
  }

  const fromMemory = normalizeStore({
    spends: [...memoryStore.spends],
    orders: [...memoryStore.orders],
    cardBalances: { ...memoryStore.cardBalances },
  });
  remember(fromMemory);
  return fromMemory;
}

export async function writeBtcStore(store: BtcStoreShape): Promise<boolean> {
  const incoming = normalizeStore(store);
  let saved = true;

  // Re-read inside the write lock and union spends so a stale GET cannot
  // erase a payment that another instance just saved.
  writeChain = writeChain.then(async () => {
    const latest =
      (await readStripeStore()) ||
      (await readFileStore()) ||
      normalizeStore({
        spends: [...memoryStore.spends],
        orders: [...memoryStore.orders],
        cardBalances: { ...memoryStore.cardBalances },
      });
    const next = mergeLedger(latest, incoming);
    remember(next);
    await writeFileStore(next);
    const stripeOk = await writeStripeStore(next);
    if (process.env.STRIPE_SECRET_KEY && !stripeOk) saved = false;
  });
  await writeChain;
  return saved;
}

export function liveCardsFromStore(
  store: BtcStoreShape,
): Array<GCardsIssuedCard & { balanceCents: number }> {
  return OFFLINERICH_CARDS.map((card) => ({
    ...card,
    balanceCents:
      typeof store.cardBalances[card.id] === "number"
        ? store.cardBalances[card.id]
        : card.balanceCents,
  }));
}

export function getCardBalance(store: BtcStoreShape, cardId: string): number {
  if (typeof store.cardBalances[cardId] === "number") {
    return store.cardBalances[cardId];
  }
  const seed = OFFLINERICH_CARDS.find((c) => c.id === cardId);
  return seed?.balanceCents ?? 0;
}
