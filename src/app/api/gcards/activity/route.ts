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

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "gcards-offlinerich-activity.json");

async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoreShape;
    return {
      spends: Array.isArray(parsed.spends) ? parsed.spends : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return { spends: [], orders: [] };
  }
}

async function writeStore(store: StoreShape) {
  await mkdir(STORE_DIR, { recursive: true });
  await writeFile(STORE_FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function GET() {
  const store = await readStore();
  return NextResponse.json({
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
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const usd = Number(body.usd);
  if (!Number.isFinite(usd) || usd < BTC_BUY_MIN_USD || usd > BTC_BUY_MAX_USD) {
    return NextResponse.json(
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
    return NextResponse.json({ error: "No offlinerich card available" }, { status: 400 });
  }

  const need = Math.round(usd * 100);
  if (!card.endless && card.balanceCents < need) {
    return NextResponse.json(
      { error: "Insufficient simulated card balance for this amount" },
      { status: 400 },
    );
  }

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
      "Crossmint: BTC delivery can take up to 3 days maximum after a successful purchase.",
    btcTx: "",
    xmrAddr: "",
    mixId: "",
  };

  const store = await readStore();
  store.spends = [spend, ...store.spends].slice(0, 200);
  store.orders = [order, ...store.orders].slice(0, 200);
  await writeStore(store);

  return NextResponse.json({
    ok: true,
    username: GCARDS_USERNAME,
    order,
    spend,
    /** Open this on g-cards.eu origin to append offlinerich desk History only. */
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    message: "Purchase successfully",
  });
}
