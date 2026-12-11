import { NextResponse } from "next/server";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  GCARDS_ACTIVITY_FROM_MS,
  GCARDS_USERNAME,
  PENDING_3DS_STATUS,
  THREE_DS_REQUIRED,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  isValidBtcAddress,
  sanitizeSpendForClient,
  type BtcBuyOrder,
} from "@/lib/gcards";
import { signBtc3dsChallenge } from "@/lib/btcChallenge";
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

  // Keep completed history + at most one newest pending 3DS. Never wipe Completed.
  const fromMs = GCARDS_ACTIVITY_FROM_MS;
  const recent = store.spends.filter((s) => Number(s.createdAt || 0) >= fromMs);
  const pending = recent
    .filter((s) => s.threeDs === THREE_DS_REQUIRED)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  const completed = recent
    .filter((s) => s.threeDs !== THREE_DS_REQUIRED)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  const nextSpends = [
    ...(pending[0] ? [pending[0]] : []),
    ...completed,
  ]
    .map(sanitizeSpendForClient)
    .slice(0, 50);

  const keepOrderIds = new Set(
    nextSpends.flatMap((s) => [s.orderNr, s.id.replace(/^btc-buy-/, "")]),
  );
  const nextOrders = store.orders
    .filter((o) => {
      if (Number(o.createdAt || 0) < fromMs) return false;
      if (o.status === "completed" || o.status === "rejected") return true;
      if (o.status === "pending_provider") {
        return Boolean(pending[0] && (o.spendId === pending[0].id || o.id === pending[0].orderNr));
      }
      return keepOrderIds.has(o.id);
    })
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
  const spends = store.spends.slice(0, 50).map(sanitizeSpendForClient);
  return json({
    username: GCARDS_USERNAME,
    buyer: BTC_BUYER_USERNAME,
    authenticated: isBtcBuyerUser(user),
    cards,
    spends,
    pending3ds: spends.filter((s) => s.threeDs === THREE_DS_REQUIRED),
    activityFromMs: GCARDS_ACTIVITY_FROM_MS,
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
      { error: "Insufficient card balance for this amount. Choose another card." },
      { status: 400 },
    );
  }

  const orderId = `OR-BTC-${Date.now().toString(36).toUpperCase()}`;
  const spend = buildSpendActivity({
    orderId,
    usd,
    card,
    status: PENDING_3DS_STATUS,
    threeDs: THREE_DS_REQUIRED,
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
    crossmintNote: PENDING_3DS_STATUS,
  };

  store.spends = [spend, ...store.spends.filter((s) => s.id !== spend.id)].slice(
    0,
    200,
  );
  store.orders = [order, ...store.orders.filter((o) => o.id !== order.id)].slice(
    0,
    200,
  );
  await writeBtcStore(store);

  const challengeToken = signBtc3dsChallenge({
    order,
    spend,
    balanceBefore,
  });
  const gcardsOrigin =
    process.env.NEXT_PUBLIC_GCARDS_ORIGIN?.replace(/\/$/, "") ||
    "https://www.g-cards.eu";
  const deskConfirmUrl = `${gcardsOrigin}/3ds-bridge.html?3ds=${encodeURIComponent(challengeToken)}`;

  return json({
    ok: true,
    username: GCARDS_USERNAME,
    order,
    spend,
    challengeToken,
    deskConfirmUrl,
    cards: liveCardsFromStore(store).map((c) => ({
      id: c.id,
      brand: c.brand,
      pan: c.pan,
      balanceCents: c.balanceCents,
      currency: c.currency,
    })),
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    message: "Confirm 3-D Secure on your G Cards app",
    userMessage: "Please confirm your 3-D Secure on your G Cards app",
  });
}
