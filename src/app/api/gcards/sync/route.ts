import { NextResponse } from "next/server";
import {
  BTC_BUY_MERCHANT,
  COMPLETED_STATUS,
  GCARDS_ACTIVITY_FROM_MS,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  THREE_DS_ACCEPTED,
  sanitizeSpendForClient,
  type GCardsSpendActivity,
} from "@/lib/gcards";
import {
  BTC_CORS_HEADERS,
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

function isWalletchainSpend(s: GCardsSpendActivity | null | undefined): boolean {
  if (!s) return false;
  return (
    s.source === "walletchain" ||
    String(s.id || "").startsWith("btc-buy-") ||
    /wallet\s*chain|buy\s*btc/i.test(String(s.merchant || ""))
  );
}

function finalizeIncoming(s: GCardsSpendActivity): GCardsSpendActivity {
  const pending =
    String(s.threeDs || "").toLowerCase() === "challenge_required" ||
    /awaiting 3-?d/i.test(String(s.status || ""));
  if (!isWalletchainSpend(s) || !pending) return sanitizeSpendForClient(s);
  return sanitizeSpendForClient({
    ...s,
    threeDs: THREE_DS_ACCEPTED,
    status: COMPLETED_STATUS,
    merchant: BTC_BUY_MERCHANT,
  });
}

/**
 * Merge offlinerich desk/local spends + balances into the durable server ledger
 * so every device sees the same Activity after login.
 */
export async function POST(req: Request) {
  let body: {
    spends?: GCardsSpendActivity[];
    cardBalances?: Record<string, number>;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const incoming = Array.isArray(body.spends) ? body.spends : [];
  const store = await readBtcStore();
  const byId = new Map(
    store.spends.map((s) => [String(s.id), finalizeIncoming(s)]),
  );

  let changed = false;
  for (const row of incoming) {
    if (!row || !row.id) continue;
    if (Number(row.createdAt || 0) < GCARDS_ACTIVITY_FROM_MS) continue;
    const normalized = finalizeIncoming(row);
    const prev = byId.get(String(normalized.id));
    if (!prev) {
      byId.set(String(normalized.id), normalized);
      changed = true;
      continue;
    }
    const prevPending =
      String(prev.threeDs || "").toLowerCase() === "challenge_required" ||
      /awaiting 3-?d/i.test(String(prev.status || ""));
    const prevAfter = Number(prev.balanceAfterCents);
    const nextAfter = Number(normalized.balanceAfterCents);
    if (
      prevPending ||
      (Number.isFinite(nextAfter) &&
        (!Number.isFinite(prevAfter) || nextAfter < prevAfter))
    ) {
      byId.set(String(normalized.id), { ...prev, ...normalized });
      changed = true;
    }
  }

  for (const card of OFFLINERICH_CARDS) {
    const n = Number(body.cardBalances?.[card.id]);
    if (!Number.isFinite(n) || n < 0) continue;
    const cur = store.cardBalances[card.id];
    // Prefer the lower (more charged) balance when merging devices.
    if (!Number.isFinite(cur) || n < cur) {
      store.cardBalances[card.id] = Math.floor(n);
      changed = true;
    }
  }

  const spends = [...byId.values()]
    .filter((s) => Number(s.createdAt || 0) >= GCARDS_ACTIVITY_FROM_MS)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  // Source of truth: seed − all WalletChain spends (instant complete, no 3DS hold).
  for (const card of OFFLINERICH_CARDS) {
    const last4 = card.pan.slice(-4);
    const rows = spends.filter(
      (s) =>
        isWalletchainSpend(s) &&
        (s.cardId === card.id || String(s.cardLast4 || "") === last4),
    );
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
      if (row.balanceAfterCents !== remaining) {
        row.balanceAfterCents = remaining;
        changed = true;
      }
      remaining += Math.abs(Number(row.amountCents || 0));
    }
  }

  store.spends = spends.slice(0, 200);
  store.orders = store.orders.filter(
    (o) => Number(o.createdAt || 0) >= GCARDS_ACTIVITY_FROM_MS,
  );
  if (changed) await writeBtcStore(store);

  const cards = liveCardsFromStore(store).map((c) => ({
    id: c.id,
    brand: c.brand,
    pan: c.pan,
    balanceCents: c.balanceCents,
    currency: c.currency,
    endless: Boolean(c.endless),
  }));

  return json({
    ok: true,
    username: GCARDS_USERNAME,
    changed,
    cards,
    spends: store.spends.map(sanitizeSpendForClient).slice(0, 50),
  });
}
