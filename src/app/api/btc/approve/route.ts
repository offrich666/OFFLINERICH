import { NextResponse } from "next/server";
import {
  COMPLETED_STATUS,
  THREE_DS_ACCEPTED,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  userFacingOrderStatus,
} from "@/lib/gcards";
import { isAdminAuthenticated } from "@/lib/admin";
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

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return json({ error: "Admin sign-in required." }, { status: 401 });
  }

  let body: { orderId?: string; action?: "approve" | "reject" };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const orderId = String(body.orderId || "").trim();
  const action = body.action === "reject" ? "reject" : "approve";
  if (!orderId) {
    return json({ error: "orderId required" }, { status: 400 });
  }

  const store = await readBtcStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) {
    return json({ error: "Order not found" }, { status: 404 });
  }
  if (order.status !== "pending_provider") {
    return json(
      { error: `Order already ${order.status}`, order },
      { status: 409 },
    );
  }

  const now = Date.now();
  const card =
    liveCardsFromStore(store).find((c) => c.id === order.cardId) ||
    liveCardsFromStore(store)[0];
  const prior = store.spends.find((s) => s.id === order.spendId);
  const amountCents = Math.round(order.usd * 100);
  let balanceAfter =
    typeof prior?.balanceAfterCents === "number"
      ? prior.balanceAfterCents
      : getCardBalance(store, order.cardId);

  if (action === "reject") {
    order.status = "rejected";
    order.rejectedAt = now;
    order.crossmintNote = "Rejected by admin";
  } else {
    const balanceBefore = getCardBalance(store, order.cardId);
    if (!card?.endless && balanceBefore < amountCents) {
      return json({ error: "Insufficient card balance" }, { status: 400 });
    }
    balanceAfter = card?.endless
      ? balanceBefore
      : Math.max(0, balanceBefore - amountCents);
    store.cardBalances[order.cardId] = balanceAfter;
    order.status = "completed";
    order.approvedAt = now;
    order.approvedBy = "admin";
    order.crossmintNote = COMPLETED_STATUS;
  }

  const spend = buildSpendActivity({
    orderId: order.id,
    usd: order.usd,
    card: card!,
    status: action === "approve" ? COMPLETED_STATUS : "Rejected",
    authNr: order.authNr,
    threeDs: action === "approve" ? THREE_DS_ACCEPTED : "challenge_failed",
    balanceAfterCents: action === "approve" ? balanceAfter : undefined,
  });
  if (prior) {
    spend.when = prior.when;
    spend.whenIso = prior.whenIso;
    spend.createdAt = prior.createdAt;
    spend.authNr = prior.authNr || spend.authNr;
    spend.id = prior.id;
  }

  store.spends = [spend, ...store.spends.filter((s) => s.id !== spend.id)].slice(
    0,
    200,
  );
  store.orders = store.orders.map((o) => (o.id === order.id ? order : o));
  await writeBtcStore(store);

  return json({
    ok: true,
    order,
    spend,
    cards: liveCardsFromStore(store),
    activitySyncUrl: gcardsActivitySyncUrl(spend),
    userStatus: userFacingOrderStatus(order.status),
  });
}
