import { NextResponse } from "next/server";
import {
  COMPLETED_STATUS,
  THREE_DS_ACCEPTED,
  THREE_DS_REQUIRED,
  buildSpendActivity,
  gcardsActivitySyncUrl,
} from "@/lib/gcards";
import { ensureOfflinerichBuyer } from "@/lib/auth";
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

/** Desk polls pending 3-D Secure challenges for offlinerich cards. */
export async function GET() {
  await ensureOfflinerichBuyer();
  const store = await readBtcStore();
  const pendingAll = store.spends
    .filter((s) => s.threeDs === THREE_DS_REQUIRED)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  // Only the newest challenge is actionable — drop the rest from the store.
  const pending = pendingAll[0] ? [pendingAll[0]] : [];
  if (pendingAll.length > 1) {
    const keepId = pending[0].id;
    const keepOrder = pending[0].orderNr;
    store.spends = store.spends.filter(
      (s) => s.threeDs !== THREE_DS_REQUIRED || s.id === keepId,
    );
    store.orders = store.orders.filter(
      (o) =>
        o.status !== "pending_provider" ||
        o.spendId === keepId ||
        o.id === keepOrder,
    );
    await writeBtcStore(store);
  }
  return json({
    pending,
    cards: liveCardsFromStore(store).map((c) => ({
      id: c.id,
      brand: c.brand,
      pan: c.pan,
      balanceCents: c.balanceCents,
      currency: c.currency,
    })),
  });
}

/**
 * G Cards desk confirms 3-D Secure for a WalletChain card charge.
 * Accept → deduct balance, mark purchase Completed, refresh activity.
 */
export async function POST(req: Request) {
  await ensureOfflinerichBuyer();

  let body: { spendId?: string; orderId?: string; action?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = String(body.action || "accept").toLowerCase();
  if (action !== "accept" && action !== "reject") {
    return json({ error: "action must be accept or reject" }, { status: 400 });
  }

  const spendId = String(body.spendId || "").trim();
  const orderId = String(body.orderId || "").trim();
  if (!spendId && !orderId) {
    return json({ error: "spendId or orderId required" }, { status: 400 });
  }

  const store = await readBtcStore();
  const order = store.orders.find(
    (o) =>
      (orderId && o.id === orderId) ||
      (spendId && (o.spendId === spendId || o.id === spendId.replace(/^btc-buy-/, ""))),
  );
  const spend = store.spends.find(
    (s) =>
      (spendId && s.id === spendId) ||
      (order && (s.id === order.spendId || s.orderNr === order.id)),
  );

  if (!order || !spend) {
    return json({ error: "Payment not found" }, { status: 404 });
  }

  if (order.status === "completed" || spend.threeDs === THREE_DS_ACCEPTED) {
    return json({
      ok: true,
      already: true,
      order,
      spend,
      cards: liveCardsFromStore(store),
    });
  }

  if (order.status !== "pending_provider") {
    return json({ error: `Order already ${order.status}` }, { status: 409 });
  }

  const now = Date.now();
  const card =
    liveCardsFromStore(store).find((c) => c.id === order.cardId) ||
    liveCardsFromStore(store)[0];

  if (action === "reject") {
    order.status = "rejected";
    order.rejectedAt = now;
    order.crossmintNote = "Rejected · 3-D Secure declined";
    spend.status = "Rejected";
    spend.threeDs = "challenge_failed";
    store.orders = store.orders.map((o) => (o.id === order.id ? order : o));
    store.spends = store.spends.map((s) => (s.id === spend.id ? spend : s));
    await writeBtcStore(store);
    return json({ ok: true, order, spend, cards: liveCardsFromStore(store) });
  }

  const amountCents = Math.round(order.usd * 100);
  const balanceBefore = getCardBalance(store, order.cardId);
  if (!card?.endless && balanceBefore < amountCents) {
    return json({ error: "Insufficient card balance" }, { status: 400 });
  }
  const balanceAfter = card?.endless
    ? balanceBefore
    : Math.max(0, balanceBefore - amountCents);

  order.status = "completed";
  order.approvedAt = now;
  order.approvedBy = "gcards-3ds";
  order.crossmintNote = COMPLETED_STATUS;

  const nextSpend = buildSpendActivity({
    orderId: order.id,
    usd: order.usd,
    card: card!,
    status: COMPLETED_STATUS,
    authNr: order.authNr || spend.authNr,
    threeDs: THREE_DS_ACCEPTED,
    balanceAfterCents: balanceAfter,
  });
  nextSpend.when = spend.when;
  nextSpend.whenIso = spend.whenIso;
  nextSpend.createdAt = spend.createdAt;
  nextSpend.id = spend.id;

  store.cardBalances[order.cardId] = balanceAfter;
  store.orders = store.orders.map((o) => (o.id === order.id ? order : o));
  store.spends = [nextSpend, ...store.spends.filter((s) => s.id !== nextSpend.id)].slice(
    0,
    200,
  );
  await writeBtcStore(store);

  return json({
    ok: true,
    order,
    spend: nextSpend,
    cards: liveCardsFromStore(store).map((c) => ({
      id: c.id,
      brand: c.brand,
      pan: c.pan,
      balanceCents: c.balanceCents,
      currency: c.currency,
    })),
    activitySyncUrl: gcardsActivitySyncUrl(nextSpend),
    userMessage: COMPLETED_STATUS,
  });
}
