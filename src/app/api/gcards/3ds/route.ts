import { NextResponse } from "next/server";
import {
  BTC_DELIVERY_USER_MESSAGE,
  COMPLETED_STATUS,
  THREE_DS_ACCEPTED,
  THREE_DS_REQUIRED,
  WALLETCHAIN_ORIGIN,
  buildSpendActivity,
  gcardsActivitySyncUrl,
} from "@/lib/gcards";
import { ensureOfflinerichBuyer } from "@/lib/auth";
import {
  signBtc3dsChallenge,
  signBtc3dsReceipt,
  verifyBtc3dsChallenge,
  verifyBtc3dsReceipt,
  type Btc3dsReceipt,
} from "@/lib/btcChallenge";
import {
  BTC_CORS_HEADERS,
  getCardBalance,
  liveCardsFromStore,
  readBtcStore,
  writeBtcStore,
  type BtcStoreShape,
} from "@/lib/btcStore";

export const runtime = "nodejs";

function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: BTC_CORS_HEADERS,
  });
}

function applyReceiptToStore(store: BtcStoreShape, receipt: Btc3dsReceipt) {
  const { order, spend, cardBalances } = receipt;
  store.orders = [
    order,
    ...store.orders.filter((o) => o.id !== order.id),
  ].slice(0, 200);
  store.spends = [
    spend,
    ...store.spends.filter((s) => s.id !== spend.id),
  ].slice(0, 200);
  if (cardBalances && typeof cardBalances === "object") {
    for (const [cardId, bal] of Object.entries(cardBalances)) {
      const n = Number(bal);
      if (cardId && Number.isFinite(n) && n >= 0) {
        store.cardBalances[cardId] = Math.floor(n);
      }
    }
  }
}

function publicCards(store: BtcStoreShape) {
  return liveCardsFromStore(store).map((c) => ({
    id: c.id,
    brand: c.brand,
    pan: c.pan,
    balanceCents: c.balanceCents,
    currency: c.currency,
  }));
}

function completedPayload(
  store: BtcStoreShape,
  order: BtcStoreShape["orders"][number],
  spend: BtcStoreShape["spends"][number],
  opts?: { already?: boolean },
) {
  const receiptToken = signBtc3dsReceipt({
    order,
    spend,
    cardBalances: { ...store.cardBalances },
  });
  const redirectUrl = `${WALLETCHAIN_ORIGIN}/buy-btc?receipt=${encodeURIComponent(receiptToken)}`;
  return {
    ok: true as const,
    already: Boolean(opts?.already),
    order,
    spend,
    cards: publicCards(store),
    receiptToken,
    redirectUrl,
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    userMessage: BTC_DELIVERY_USER_MESSAGE,
    pending: [] as unknown[],
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: BTC_CORS_HEADERS });
}

/** Desk polls pending 3-D Secure — store and/or signed challenge / receipt token. */
export async function GET(req: Request) {
  await ensureOfflinerichBuyer();
  const url = new URL(req.url);
  const receiptToken = String(
    url.searchParams.get("receipt") || "",
  ).trim();
  const token = String(
    url.searchParams.get("challenge") || url.searchParams.get("token") || "",
  ).trim();

  const store = await readBtcStore();

  if (receiptToken) {
    const receipt = verifyBtc3dsReceipt(receiptToken);
    if (!receipt) {
      return json({ error: "Invalid or expired receipt." }, { status: 400 });
    }
    applyReceiptToStore(store, receipt);
    await writeBtcStore(store);
    return json(completedPayload(store, receipt.order, receipt.spend, { already: true }));
  }

  // Challenge token whose order already completed on this instance → no Accept UI.
  if (token) {
    const asReceipt = verifyBtc3dsReceipt(token);
    if (asReceipt) {
      applyReceiptToStore(store, asReceipt);
      await writeBtcStore(store);
      return json(
        completedPayload(store, asReceipt.order, asReceipt.spend, { already: true }),
      );
    }
    const challenge = verifyBtc3dsChallenge(token);
    if (challenge?.spend) {
      const existingOrder = store.orders.find((o) => o.id === challenge.order.id);
      const existingSpend = store.spends.find((s) => s.id === challenge.spend.id);
      if (
        existingOrder?.status === "completed" ||
        existingSpend?.threeDs === THREE_DS_ACCEPTED
      ) {
        const order = existingOrder || { ...challenge.order, status: "completed" as const };
        const spend =
          existingSpend ||
          ({
            ...challenge.spend,
            status: COMPLETED_STATUS,
            threeDs: THREE_DS_ACCEPTED,
          } as typeof challenge.spend);
        return json(completedPayload(store, order, spend, { already: true }));
      }
      if (!store.spends.some((s) => s.id === challenge.spend.id)) {
        store.spends = [challenge.spend, ...store.spends].slice(0, 200);
      }
      if (!store.orders.some((o) => o.id === challenge.order.id)) {
        store.orders = [challenge.order, ...store.orders].slice(0, 200);
      }
      await writeBtcStore(store);
      return json({
        pending: [challenge.spend],
        challengeToken: token,
        cards: publicCards(store),
      });
    }
  }

  const fromStore = store.spends
    .filter((s) => s.threeDs === THREE_DS_REQUIRED)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  const pending = fromStore[0] ? [fromStore[0]] : [];
  let challengeToken = "";

  if (pending[0]) {
    const order =
      store.orders.find(
        (o) => o.spendId === pending[0].id || o.id === pending[0].orderNr,
      ) || null;
    if (order && order.status === "pending_provider") {
      challengeToken = signBtc3dsChallenge({
        order,
        spend: pending[0],
        balanceBefore: getCardBalance(store, order.cardId),
      });
    } else if (order?.status === "completed") {
      return json({
        pending: [],
        cards: publicCards(store),
      });
    }
  }

  return json({
    pending,
    challengeToken: challengeToken || undefined,
    cards: publicCards(store),
  });
}

/**
 * G Cards desk confirms 3-D Secure for a WalletChain card charge.
 * Accept can use spendId from store OR a signed challenge token (cross-instance).
 * Pass receipt / action=claim to plant a completed purchase on this instance.
 */
export async function POST(req: Request) {
  await ensureOfflinerichBuyer();

  let body: {
    spendId?: string;
    orderId?: string;
    action?: string;
    challenge?: string;
    token?: string;
    receipt?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = String(body.action || "accept").toLowerCase();
  const receiptToken = String(body.receipt || "").trim();

  if (action === "claim" || receiptToken) {
    const receipt = verifyBtc3dsReceipt(
      receiptToken || String(body.challenge || body.token || "").trim(),
    );
    if (!receipt) {
      return json({ error: "Invalid or expired receipt." }, { status: 400 });
    }
    const store = await readBtcStore();
    applyReceiptToStore(store, receipt);
    await writeBtcStore(store);
    return json(
      completedPayload(store, receipt.order, receipt.spend, { already: true }),
    );
  }

  if (action !== "accept" && action !== "reject") {
    return json({ error: "action must be accept, reject, or claim" }, { status: 400 });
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
    return json(completedPayload(store, order, spend, { already: true }));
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
    return json({
      ok: true,
      order,
      spend,
      cards: publicCards(store),
      userMessage: "Purchase failed — 3-D Secure declined.",
      pending: [],
    });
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

  return json(completedPayload(store, order, nextSpend));
}
