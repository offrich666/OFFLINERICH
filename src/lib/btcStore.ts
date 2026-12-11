import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { BtcBuyOrder, GCardsSpendActivity } from "@/lib/gcards";

export type BtcStoreShape = {
  spends: GCardsSpendActivity[];
  orders: BtcBuyOrder[];
};

const STORE_DIR = path.join("/tmp", "offlinerich-gcards");
const STORE_FILE = path.join(STORE_DIR, "activity.json");

const memoryStore: BtcStoreShape = { spends: [], orders: [] };

export const BTC_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function readBtcStore(): Promise<BtcStoreShape> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as BtcStoreShape;
    return {
      spends: Array.isArray(parsed.spends) ? parsed.spends : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return {
      spends: [...memoryStore.spends],
      orders: [...memoryStore.orders],
    };
  }
}

export async function writeBtcStore(store: BtcStoreShape) {
  memoryStore.spends = store.spends;
  memoryStore.orders = store.orders;
  try {
    await mkdir(STORE_DIR, { recursive: true });
    await writeFile(STORE_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    /* memory fallback */
  }
}
