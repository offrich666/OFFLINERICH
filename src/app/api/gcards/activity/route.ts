import { NextResponse } from "next/server";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_BUY_MERCHANT,
  BTC_DELIVERY_USER_MESSAGE,
  BTC_WAITING_FUNDS_STATUS,
  COMPLETED_STATUS,
  GCARDS_ACTIVITY_FROM_MS,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  THREE_DS_ACCEPTED,
  buildSpendActivity,
  gcardsActivitySyncUrl,
  isValidBtcAddress,
  randomBtcProcessingMs,
  sanitizeSpendForClient,
  type BtcBuyOrder,
  type GCardsSpendActivity,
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
  type BtcStoreShape,
} from "@/lib/btcStore";

export const runtime = "nodejs";

function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: BTC_CORS_HEADERS,
  });
}

function isWalletchainSpend(s: GCardsSpendActivity | null | undefined): boolean {
  if (!s) return false;
  return (
    s.source === "walletchain" ||
    String(s.id || "").startsWith("btc-buy-") ||
    /wallet\s*chain|buy\s*btc/i.test(String(s.merchant || ""))
  );
}

function isLegacyPending3ds(s: GCardsSpendActivity): boolean {
  const threeDs = String(s.threeDs || "").toLowerCase();
  const status = String(s.status || "");
  return (
    threeDs === "challenge_required" || /awaiting 3-?d/i.test(status)
  );
}

/** Instant Buy BTC: finalize legacy pending rows and set balances = seed − spent. */
function finalizeWalletchainLedger(store: BtcStoreShape): boolean {
  let changed = false;
  store.spends = store.spends.map((s) => {
    if (!isWalletchainSpend(s)) return sanitizeSpendForClient(s);
    if (!isLegacyPending3ds(s)) {
      const clean = sanitizeSpendForClient(s);
      if (clean.merchant !== s.merchant || clean.status !== s.status) changed = true;
      return clean;
    }
    changed = true;
    return sanitizeSpendForClient({
      ...s,
      threeDs: THREE_DS_ACCEPTED,
      status: COMPLETED_STATUS,
      merchant: BTC_BUY_MERCHANT,
    });
  });

  for (const card of OFFLINERICH_CARDS) {
    const last4 = card.pan.slice(-4);
    const rows = store.spends
      .filter(
        (s) =>
          isWalletchainSpend(s) &&
          (s.cardId === card.id || String(s.cardLast4 || "") === last4),
      )
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    const spent = rows.reduce(
      (sum, s) => sum + Math.abs(Number(s.amountCents || 0)),
      0,
    );
    const nextBal = Math.max(0, card.balanceCents - spent);
    if (store.cardBalances[card.id] !== nextBal) {
      store.cardBalances[card.id] = nextBal;
      changed = true;
    }
    let remaining = nextBal;
    for (const row of rows) {
      const after = remaining;
      remaining += Math.abs(Number(row.amountCents || 0));
      if (row.balanceAfterCents !== after) {
        row.balanceAfterCents = after;
        changed = true;
      }
    }
  }
  return changed;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: BTC_CORS_HEADERS });
}

export async function GET() {
  try {
    await ensureOfflinerichBuyer();
  } catch {
    /* buyer seed is optional — never 500 the ledger read */
  }
  const store = await readBtcStore();
  const user = await getCurrentUser();

  const fromMs = GCARDS_ACTIVITY_FROM_MS;
  const beforeSpends = store.spends.length;
  const beforeOrders = store.orders.length;
  // Drop every spend/order before the wipe epoch (fresh Activity for all devices).
  store.spends = store.spends.filter((s) => Number(s.createdAt || 0) >= fromMs);
  store.orders = store.orders.filter((o) => Number(o.createdAt || 0) >= fromMs);
  let migrated =
    store.spends.length !== beforeSpends ||
    store.orders.length !== beforeOrders;

  if (!store.spends.length) {
    // Clean slate: every card back to seed balance.
    for (const card of OFFLINERICH_CARDS) {
      if (store.cardBalances[card.id] !== card.balanceCents) {
        store.cardBalances[card.id] = card.balanceCents;
        migrated = true;
      }
    }
  } else if (finalizeWalletchainLedger(store)) {
    migrated = true;
  }

  const nextSpends = store.spends
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .map(sanitizeSpendForClient)
    .slice(0, 50);

  const nextOrders = store.orders
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 100)
    .map((o) => {
      if (o.status !== "pending_provider") return o;
      migrated = true;
      return {
        ...o,
        status: "completed" as const,
        approvedAt: o.approvedAt || o.createdAt,
        approvedBy: o.approvedBy || "walletchain-instant",
      };
    });

  store.spends = nextSpends;
  store.orders = nextOrders;
  // Persist wipe/migrate so every device + serverless instance converges.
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

  const chargeCents = Math.abs(Math.round(usd * 100));
  const balanceBefore = getCardBalance(store, card.id);
  if (!card.endless && balanceBefore < chargeCents) {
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
    : Math.max(0, balanceBefore - chargeCents);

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
  spend.amountCents = -chargeCents;

  const processingUntilMs = now + randomBtcProcessingMs();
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
    processingUntilMs,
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
  const saved = await writeBtcStore(store);
  if (!saved) {
    return json(
      { error: "Payment could not be saved. Try again." },
      { status: 503 },
    );
  }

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
    processingUntilMs,
    balanceBefore,
    balanceAfter,
  });
}
