import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  type BtcBuyOrder,
  type GCardsSpendActivity,
} from "@/lib/gcards";

export const runtime = "nodejs";

type StoreShape = {
  spends: GCardsSpendActivity[];
  orders: BtcBuyOrder[];
};

/** Vercel serverless only allows writes under /tmp. */
const STORE_DIR = path.join("/tmp", "offlinerich-gcards");
const STORE_FILE = path.join(STORE_DIR, "activity.json");

const memoryStore: StoreShape = { spends: [], orders: [] };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: CORS_HEADERS,
  });
}

async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoreShape;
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

async function writeStore(store: StoreShape) {
  memoryStore.spends = store.spends;
  memoryStore.orders = store.orders;
  try {
    await mkdir(STORE_DIR, { recursive: true });
    await writeFile(STORE_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    /* memory fallback is enough for the purchase response */
  }
}

function cardCanCover(card: (typeof OFFLINERICH_CARDS)[number], usd: number) {
  if (card.endless) return true;
  const needCents = Math.round(usd * 100);
  if (card.currency === "USD") return card.balanceCents >= needCents;
  // EUR cards: treat available EUR as covering the USD purchase 1:1 for desk ledger.
  return card.balanceCents >= needCents;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const store = await readStore();
  return json({
    username: GCARDS_USERNAME,
    spends: store.spends.slice(0, 50),
    orders: store.orders.slice(0, 50),
  });
}

export async function POST(req: Request) {
  let body: {
    usd?: number;
    cardId?: string;
    btcAddress?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const usd = Number(body.usd);
  if (!Number.isFinite(usd) || usd < BTC_BUY_MIN_USD || usd > BTC_BUY_MAX_USD) {
    return json(
      {
        error: `Amount must be between $${BTC_BUY_MIN_USD.toLocaleString()} and $${BTC_BUY_MAX_USD.toLocaleString()}`,
      },
      { status: 400 },
    );
  }

  const card =
    OFFLINERICH_CARDS.find((c) => c.id === String(body.cardId || "")) ||
    OFFLINERICH_CARDS[0];
  if (!card) {
    return json({ error: "No offlinerich card available" }, { status: 400 });
  }

  if (!cardCanCover(card, usd)) {
    return json(
      { error: "Insufficient card balance for this amount. Choose another card." },
      { status: 400 },
    );
  }

  const btcAddress = String(body.btcAddress || "").trim();
  const orderId = `OR-BTC-${Date.now().toString(36).toUpperCase()}`;
  const spend = buildSpendActivity({ orderId, usd, card });
  const order: BtcBuyOrder = {
    id: orderId,
    username: GCARDS_USERNAME,
    usd,
    cardId: card.id,
    cardLast4: spend.cardLast4,
    brand: card.brand,
    spendId: spend.id,
    authNr: spend.authNr,
    createdAt: Date.now(),
    status: "awaiting_btc",
    crossmintNote:
      "After purchase, BTC delivery can take up to 3 business days.",
    btcTx: "",
    xmrAddr: "",
    mixId: "",
  };

  const store = await readStore();
  store.spends = [spend, ...store.spends].slice(0, 200);
  store.orders = [order, ...store.orders].slice(0, 200);
  await writeStore(store);

  return json({
    ok: true,
    username: GCARDS_USERNAME,
    order: { ...order, btcAddress },
    spend,
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    message: "Purchase successfully",
  });
}
