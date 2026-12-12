import {
  GCARDS_ACTIVITY_FROM_MS,
  OFFLINERICH_CARDS,
  type BtcBuyOrder,
  type GCardsSpendActivity,
} from "./gcards";

export type LedgerShape = {
  spends: GCardsSpendActivity[];
  orders: BtcBuyOrder[];
  cardBalances: Record<string, number>;
};

function inWindow(createdAt: number | undefined): boolean {
  return Number(createdAt || 0) >= GCARDS_ACTIVITY_FROM_MS;
}

/** Union two snapshots so a stale activity GET cannot erase a payment that just landed. */
export function mergeLedger(latest: LedgerShape, incoming: LedgerShape): LedgerShape {
  const spendsById = new Map<string, GCardsSpendActivity>();
  for (const row of [...latest.spends, ...incoming.spends]) {
    if (!row?.id || !inWindow(row.createdAt)) continue;
    spendsById.set(String(row.id), row);
  }
  const spends = [...spendsById.values()]
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 200);

  const ordersById = new Map<string, BtcBuyOrder>();
  for (const row of [...latest.orders, ...incoming.orders]) {
    if (!row?.id || !inWindow(row.createdAt)) continue;
    ordersById.set(String(row.id), row);
  }
  const orders = [...ordersById.values()]
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 200);

  const cardBalances: Record<string, number> = {};
  for (const card of OFFLINERICH_CARDS) {
    const last4 = card.pan.slice(-4);
    const spent = spends
      .filter((s) => s.cardId === card.id || String(s.cardLast4 || "") === last4)
      .reduce((sum, s) => sum + Math.abs(Number(s.amountCents || 0)), 0);
    cardBalances[card.id] = Math.max(0, card.balanceCents - spent);
  }

  return { spends, orders, cardBalances };
}
