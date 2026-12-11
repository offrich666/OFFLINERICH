import { NextResponse } from "next/server";
import {
  GCARDS_ACTIVITY_FROM_MS,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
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
    store.spends.map((s) => [String(s.id), sanitizeSpendForClient(s)]),
  );

  let changed = false;
  for (const row of incoming) {
    if (!row || !row.id) continue;
    if (Number(row.createdAt || 0) < GCARDS_ACTIVITY_FROM_MS) continue;
    const normalized = sanitizeSpendForClient(row);
    const prev = byId.get(String(normalized.id));
    if (!prev) {
      byId.set(String(normalized.id), normalized);
      changed = true;
      continue;
    }
    const prevAfter = Number(prev.balanceAfterCents);
    const nextAfter = Number(normalized.balanceAfterCents);
    if (
      Number.isFinite(nextAfter) &&
      (!Number.isFinite(prevAfter) || nextAfter < prevAfter)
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

  // Also derive balances from newest spend.balanceAfterCents.
  const spends = [...byId.values()].sort(
    (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0),
  );
  for (const card of OFFLINERICH_CARDS) {
    const hit = spends.find(
      (s) =>
        s.cardId === card.id &&
        typeof s.balanceAfterCents === "number" &&
        Number.isFinite(s.balanceAfterCents),
    );
    if (!hit) continue;
    const after = Math.floor(Number(hit.balanceAfterCents));
    if (store.cardBalances[card.id] !== after) {
      store.cardBalances[card.id] = after;
      changed = true;
    }
  }

  store.spends = spends.slice(0, 200);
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
