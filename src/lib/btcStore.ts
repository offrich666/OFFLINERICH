import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  OFFLINERICH_CARDS,
  type BtcBuyOrder,
  type GCardsIssuedCard,
  type GCardsSpendActivity,
} from "@/lib/gcards";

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

const memoryStore: BtcStoreShape = {
  spends: [],
  orders: [],
  cardBalances: {},
};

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
  return {
    spends: Array.isArray(parsed?.spends) ? parsed!.spends! : [],
    orders: Array.isArray(parsed?.orders) ? parsed!.orders! : [],
    cardBalances,
  };
}

export async function readBtcStore(): Promise<BtcStoreShape> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<BtcStoreShape>;
    const store = normalizeStore(parsed);
    memoryStore.spends = store.spends;
    memoryStore.orders = store.orders;
    memoryStore.cardBalances = store.cardBalances;
    return store;
  } catch {
    return normalizeStore({
      spends: [...memoryStore.spends],
      orders: [...memoryStore.orders],
      cardBalances: { ...memoryStore.cardBalances },
    });
  }
}

export async function writeBtcStore(store: BtcStoreShape) {
  const next = normalizeStore(store);
  memoryStore.spends = next.spends;
  memoryStore.orders = next.orders;
  memoryStore.cardBalances = next.cardBalances;
  try {
    await mkdir(STORE_DIR, { recursive: true });
    await writeFile(STORE_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    /* memory fallback */
  }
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
