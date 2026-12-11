import { NextResponse } from "next/server";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  PENDING_PROVIDER_STATUS,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  isValidBtcAddress,
  type BtcBuyOrder,
} from "@/lib/gcards";
import {
  BTC_BUYER_USERNAME,
  ensureOfflinerichBuyer,
  getCurrentUser,
  isBtcBuyerUser,
} from "@/lib/auth";
import {
  BTC_CORS_HEADERS,
  readBtcStore,
  writeBtcStore,
} from "@/lib/btcStore";

export const runtime = "nodejs";

function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: BTC_CORS_HEADERS,
  });
}

function cardCanCover(card: (typeof OFFLINERICH_CARDS)[number], usd: number) {
  if (card.endless) return true;
  const needCents = Math.round(usd * 100);
  if (card.currency === "USD") return card.balanceCents >= needCents;
  return card.balanceCents >= needCents;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: BTC_CORS_HEADERS });
}

export async function GET() {
  await ensureOfflinerichBuyer();
  const store = await readBtcStore();
  const user = await getCurrentUser();
  return json({
    username: GCARDS_USERNAME,
    buyer: BTC_BUYER_USERNAME,
    authenticated: isBtcBuyerUser(user),
    spends: store.spends.slice(0, 50),
    orders: isBtcBuyerUser(user) ? store.orders.slice(0, 50) : [],
  });
}

export async function POST(req: Request) {
  await ensureOfflinerichBuyer();
  const user = await getCurrentUser();
  if (!isBtcBuyerUser(user)) {
    return json(
      { error: "Sign in as offlinerich to make a purchase." },
      { status: 401 },
    );
  }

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

  const btcAddress = String(body.btcAddress || "").trim();
  if (!isValidBtcAddress(btcAddress)) {
    return json({ error: "Enter a valid Bitcoin address." }, { status: 400 });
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

  const orderId = `OR-BTC-${Date.now().toString(36).toUpperCase()}`;
  const spend = buildSpendActivity({
    orderId,
    usd,
    card,
    status: PENDING_PROVIDER_STATUS,
  });
  const order: BtcBuyOrder = {
    id: orderId,
    username: GCARDS_USERNAME,
    userId: user!.id,
    usd,
    cardId: card.id,
    cardLast4: spend.cardLast4,
    brand: card.brand,
    spendId: spend.id,
    authNr: spend.authNr,
    createdAt: Date.now(),
    status: "pending_provider",
    btcAddress,
    crossmintNote: PENDING_PROVIDER_STATUS,
  };

  const store = await readBtcStore();
  store.spends = [spend, ...store.spends.filter((s) => s.id !== spend.id)].slice(
    0,
    200,
  );
  store.orders = [order, ...store.orders.filter((o) => o.id !== order.id)].slice(
    0,
    200,
  );
  await writeBtcStore(store);

  return json({
    ok: true,
    username: GCARDS_USERNAME,
    order,
    spend,
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    message: "Purchase submitted",
    userMessage: PENDING_PROVIDER_STATUS,
  });
}
