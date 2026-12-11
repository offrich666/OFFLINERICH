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
  signBtc3dsChallenge,
  verifyBtc3dsChallenge,
} from "@/lib/btcChallenge";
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

/** Desk polls pending 3-D Secure — store and/or signed challenge token. */
export async function GET(req: Request) {
  await ensureOfflinerichBuyer();
  const url = new URL(req.url);
  const token = String(
    url.searchParams.get("challenge") || url.searchParams.get("token") || "",
  ).trim();

  const store = await readBtcStore();
  const fromStore = store.spends
    .filter((s) => s.threeDs === THREE_DS_REQUIRED)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  let pending = fromStore[0] ? [fromStore[0]] : [];
  let challengeToken = "";

  if (token) {
    const challenge = verifyBtc3dsChallenge(token);
    if (challenge?.spend) {
      pending = [challenge.spend];
      challengeToken = token;
      // Ensure this instance can Accept even if /tmp was empty.
      if (!store.spends.some((s) => s.id === challenge.spend.id)) {
        store.spends = [challenge.spend, ...store.spends].slice(0, 200);
      }
      if (!store.orders.some((o) => o.id === challenge.order.id)) {
        store.orders = [challenge.order, ...store.orders].slice(0, 200);
      }
      await writeBtcStore(store);
    }
  } else if (pending[0]) {
    const order =
      store.orders.find(
        (o) => o.spendId === pending[0].id || o.id === pending[0].orderNr,
      ) || null;
    if (order) {
      challengeToken = signBtc3dsChallenge({
        order,
        spend: pending[0],
        balanceBefore: getCardBalance(store, order.cardId),
      });
    }
  }

  return json({
    pending,
    challengeToken: challengeToken || undefined,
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
 * Accept can use spendId from store OR a signed challenge token (cross-instance).
 */
export async function POST(req: Request) {
  await ensureOfflinerichBuyer();

  let body: {
    spendId?: string;
    orderId?: string;
    action?: string;
    challenge?: string;
    token?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = String(body.action || "accept").toLowerCase();
  if (action !== "accept" && action !== "reject") {
    return json({ error: "action must be accept or reject" }, { status: 400 });
  }

  const token = String(body.challenge || body.token || "").trim();
  const spendId = String(body.spendId || "").trim();
  const orderId = String(body.orderId || "").trim();

  const store = await readBtcStore();
  const challenge = token ? verifyBtc3dsChallenge(token) : null;

  if (challenge) {
    if (!store.orders.some((o) => o.id === challenge.order.id)) {
      store.orders = [challenge.order, ...store.orders].slice(0, 200);
    }
    if (!store.spends.some((s) => s.id === challenge.spend.id)) {
      store.spends = [challenge.spend, ...store.spends].slice(0, 200);
    }
  }

  const order = store.orders.find(
    (o) =>
      (challenge && o.id === challenge.order.id) ||
      (orderId && o.id === orderId) ||
      (spendId &&
        (o.spendId === spendId || o.id === spendId.replace(/^btc-buy-/, ""))),
  );
  const spend = store.spends.find(
    (s) =>
      (challenge && s.id === challenge.spend.id) ||
      (spendId && s.id === spendId) ||
      (order && (s.id === order.spendId || s.orderNr === order.id)),
  );

  if (!order || !spend) {
    return json(
      {
        error:
          "Payment not found on this server. Open G Cards from the WalletChain Confirm link.",
      },
      { status: 404 },
    );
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
  const balanceBefore =
    typeof challenge?.balanceBefore === "number"
      ? challenge.balanceBefore
      : getCardBalance(store, order.cardId);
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
  store.orders = [
    order,
    ...store.orders.filter((o) => o.id !== order.id),
  ].slice(0, 200);
  store.spends = [
    nextSpend,
    ...store.spends.filter((s) => s.id !== nextSpend.id),
  ].slice(0, 200);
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
