import { NextResponse } from "next/server";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_DELIVERY_USER_MESSAGE,
  BTC_WAITING_FUNDS_STATUS,
  COMPLETED_STATUS,
  GCARDS_ACTIVITY_FROM_MS,
  GCARDS_USERNAME,
  THREE_DS_ACCEPTED,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  isValidBtcAddress,
  sanitizeSpendForClient,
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
  getCardBalance,
  liveCardsFromStore,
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

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: BTC_CORS_HEADERS });
}

export async function GET() {
  await ensureOfflinerichBuyer();
  const store = await readBtcStore();
  const user = await getCurrentUser();

  const fromMs = GCARDS_ACTIVITY_FROM_MS;
  const nextSpends = store.spends
    .filter((s) => Number(s.createdAt || 0) >= fromMs)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .map(sanitizeSpendForClient)
    .slice(0, 50);

  const nextOrders = store.orders
    .filter((o) => Number(o.createdAt || 0) >= fromMs)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 100);

  store.spends = nextSpends;
  store.orders = nextOrders;
  await writeBtcStore(store);

  const cards = liveCardsFromStore(store).map((c) => ({
    id: c.id,
    brand: c.brand,
    pan: c.pan,
    balanceCents: c.balanceCents,
    currency: c.currency,
    endless: Boolean(c.endless),
  }));

  return json({
    username: GCARDS_USERNAME,
    buyer: BTC_BUYER_USERNAME,
    authenticated: isBtcBuyerUser(user),
    cards,
    spends: nextSpends,
    pending3ds: [],
    activityFromMs: GCARDS_ACTIVITY_FROM_MS,
    orders: isBtcBuyerUser(user) ? nextOrders.slice(0, 50) : [],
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

  const store = await readBtcStore();
  const cards = liveCardsFromStore(store);
  const card =
    cards.find((c) => c.id === String(body.cardId || "")) || cards[0];
  if (!card) {
    return json({ error: "No offlinerich card available" }, { status: 400 });
  }

  const amountCents = Math.round(usd * 100);
  const balanceBefore = getCardBalance(store, card.id);
  if (!card.endless && balanceBefore < amountCents) {
    return json(
      {
        error:
          "Insufficient card balance for this amount. Choose another card.",
      },
      { status: 400 },
    );
  }

  const balanceAfter = card.endless
    ? balanceBefore
    : Math.max(0, balanceBefore - amountCents);

  const orderId = `OR-BTC-${Date.now().toString(36).toUpperCase()}`;
  const now = Date.now();
  const spend = buildSpendActivity({
    orderId,
    usd,
    card,
    status: COMPLETED_STATUS,
    threeDs: THREE_DS_ACCEPTED,
    balanceAfterCents: balanceAfter,
  });
  spend.amountCents = amountCents;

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
    createdAt: now,
    status: "completed",
    btcAddress,
    crossmintNote: BTC_WAITING_FUNDS_STATUS,
    approvedAt: now,
    approvedBy: "walletchain-instant",
  };

  store.cardBalances[card.id] = balanceAfter;
  store.spends = [spend, ...store.spends.filter((s) => s.id !== spend.id)].slice(
    0,
    200,
  );
  store.orders = [order, ...store.orders.filter((o) => o.id !== order.id)].slice(
    0,
    200,
  );
  await writeBtcStore(store);

  const liveCards = liveCardsFromStore(store).map((c) => ({
    id: c.id,
    brand: c.brand,
    pan: c.pan,
    balanceCents: c.balanceCents,
    currency: c.currency,
  }));

  return json({
    ok: true,
    username: GCARDS_USERNAME,
    order,
    spend,
    cards: liveCards,
    // Silent plant into G Cards localStorage (no redirect / no top navigation).
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    userMessage: BTC_DELIVERY_USER_MESSAGE,
    userStatus: BTC_WAITING_FUNDS_STATUS,
    balanceBefore,
    balanceAfter,
  });
}
