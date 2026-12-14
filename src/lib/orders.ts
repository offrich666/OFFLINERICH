import "server-only";
import { TREASURY } from "@/lib/treasury";
import { getKVStore } from "@/lib/kvStore";

export type TransferOrderStatus =
  | "awaiting_payment"
  | "paid_pending_treasury"
  | "treasury_funded"
  | "sent_to_client"
  | "failed";

export type TransferOrder = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: TransferOrderStatus;
  amountCents: number;
  currency: string;
  network: string;
  asset: string;
  clientWallet: string;
  /** Internal only — never expose to client UI */
  treasuryWallet: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  onrampSessionId?: string;
  customerEmail?: string | null;
  notes?: string;
  outboundTxHash?: string;
  /** Crossmint onramp source — when funds come via Crossmint, settlement takes 3 business days */
  crossmintSource?: boolean;
};

const orderStore = getKVStore<TransferOrder>("orders");

export async function listTransferOrders(): Promise<TransferOrder[]> {
  return await orderStore.get();
}

function treasuryForNetwork(network: string): string {
  if (network === "bitcoin") return TREASURY.bitcoin;
  return TREASURY.evm;
}

export async function upsertAwaitingCryptoOrder(input: {
  onrampSessionId: string;
  amountCents: number;
  currency: string;
  network: string;
  asset: string;
  clientWallet: string;
  crossmintSource?: boolean;
}): Promise<TransferOrder> {
  const orders = await listTransferOrders();
  const existing = orders.find((o) => o.onrampSessionId === input.onrampSessionId);
  const now = new Date().toISOString();

  if (existing) {
    existing.updatedAt = now;
    existing.amountCents = input.amountCents;
    existing.network = input.network;
    existing.asset = input.asset;
    existing.clientWallet = input.clientWallet;
    existing.crossmintSource = input.crossmintSource || existing.crossmintSource;
    await orderStore.set(orders);
    return existing;
  }

  const order: TransferOrder = {
    id: `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    updatedAt: now,
    status: "awaiting_payment",
    amountCents: input.amountCents,
    currency: input.currency,
    network: input.network,
    asset: input.asset,
    clientWallet: input.clientWallet,
    treasuryWallet: treasuryForNetwork(input.network),
    onrampSessionId: input.onrampSessionId,
    crossmintSource: input.crossmintSource || false,
    notes: input.clientWallet.startsWith("(awaiting")
      ? "Onramp order awaiting client wallet."
      : "Onramp → client wallet (locked). Stripe delivers on fulfillment_complete.",
  };

  orders.unshift(order);
  await orderStore.set(orders);
  return order;
}

export async function markOnrampTreasuryFunded(
  onrampSessionId: string,
): Promise<TransferOrder | null> {
  const orders = await listTransferOrders();
  const order = orders.find((o) => o.onrampSessionId === onrampSessionId);
  if (!order) return null;
  order.status = "treasury_funded";
  order.updatedAt = new Date().toISOString();
  order.notes =
    "Crypto delivered to treasury via Stripe Onramp. Send treasury → clientWallet, then mark sent.";
  await orderStore.set(orders);
  return order;
}

export async function upsertPaidTransferOrder(input: {
  stripeSessionId: string;
  stripePaymentIntentId?: string | null;
  amountCents: number;
  currency: string;
  network: string;
  asset: string;
  clientWallet: string;
  customerEmail?: string | null;
  crossmintSource?: boolean;
}): Promise<TransferOrder> {
  const orders = await listTransferOrders();
  const existing = orders.find((o) => o.stripeSessionId === input.stripeSessionId);
  const now = new Date().toISOString();

  if (existing) {
    existing.status = "paid_pending_treasury";
    existing.updatedAt = now;
    existing.amountCents = input.amountCents;
    existing.currency = input.currency;
    existing.network = input.network;
    existing.asset = input.asset;
    existing.clientWallet = input.clientWallet;
    existing.customerEmail = input.customerEmail ?? existing.customerEmail;
    existing.stripePaymentIntentId =
      input.stripePaymentIntentId || existing.stripePaymentIntentId;
    existing.crossmintSource = input.crossmintSource || existing.crossmintSource;
    await orderStore.set(orders);
    return existing;
  }

  const order: TransferOrder = {
    id: `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    updatedAt: now,
    status: "paid_pending_treasury",
    amountCents: input.amountCents,
    currency: input.currency,
    network: input.network,
    asset: input.asset,
    clientWallet: input.clientWallet,
    treasuryWallet: treasuryForNetwork(input.network),
    stripeSessionId: input.stripeSessionId,
    stripePaymentIntentId: input.stripePaymentIntentId || undefined,
    customerEmail: input.customerEmail,
    crossmintSource: input.crossmintSource || false,
    notes: input.clientWallet.startsWith("(awaiting")
      ? "Easy card — USD in Stripe. Ask customer for delivery wallet, fund treasury, then send."
      : "Easy card — USD in Stripe. Fund treasury → send to clientWallet, then mark sent.",
  };

  orders.unshift(order);
  await orderStore.set(orders);
  return order;
}

export async function markOrderSent(
  id: string,
  outboundTxHash: string,
): Promise<TransferOrder | null> {
  const orders = await listTransferOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = "sent_to_client";
  order.outboundTxHash = outboundTxHash;
  order.updatedAt = new Date().toISOString();
  await orderStore.set(orders);
  return order;
}

/** Client submits delivery wallet after Onramp pay (legacy / ops fallback). */
export async function attachDeliveryWallet(input: {
  onrampSessionId: string;
  network: string;
  asset: string;
  clientWallet: string;
  customerEmail?: string | null;
}): Promise<TransferOrder | null> {
  const orders = await listTransferOrders();
  const order = orders.find((o) => o.onrampSessionId === input.onrampSessionId);
  if (!order) return null;
  order.network = input.network;
  order.asset = input.asset;
  order.clientWallet = input.clientWallet;
  order.treasuryWallet = treasuryForNetwork(input.network);
  if (input.customerEmail) order.customerEmail = input.customerEmail;
  order.updatedAt = new Date().toISOString();
  order.notes =
    "Client delivery wallet attached. When treasury_funded, send treasury → clientWallet.";
  await orderStore.set(orders);
  return order;
}

/** Onramp delivered crypto straight to the client's locked wallet. */
export async function markOnrampDeliveredToClient(
  onrampSessionId: string,
): Promise<TransferOrder | null> {
  const orders = await listTransferOrders();
  const order = orders.find((o) => o.onrampSessionId === onrampSessionId);
  if (!order) return null;
  order.status = "sent_to_client";
  order.updatedAt = new Date().toISOString();
  order.notes =
    "Stripe Onramp delivered crypto directly to clientWallet (no treasury hop).";
  order.outboundTxHash = order.outboundTxHash || "onramp_direct";
  await orderStore.set(orders);
  return order;
}

/**
 * Crossmint 3-Business-Day Settlement Policy
 *
 * Crossmint onramp transactions take up to 3 business days to settle.
 * Business days = Monday through Friday (excludes Saturday & Sunday).
 *
 * Examples:
 * - Monday transaction → settles by Thursday
 * - Tuesday transaction → settles by Friday
 * - Wednesday transaction → settles by Monday (next week)
 * - Thursday transaction → settles by Tuesday (next week)
 * - Friday transaction → settles by Tuesday (next week)
 * - Saturday transaction → settles by Thursday (Mon+Tue+Wed = 3 business days)
 * - Sunday transaction → settles by Wednesday (Mon+Tue+Wed = 3 business days)
 */

/** Check if a date is a business day (Mon-Fri) */
function isBusinessDay(date: Date): boolean {
  const day = date.getUTCDay();
  return day >= 1 && day <= 5;
}

/** Advance date by N business days */
function addBusinessDays(startDate: Date, days: number): Date {
  const result = new Date(startDate);
  let added = 0;
  while (added < days) {
    result.setUTCDate(result.getUTCDate() + 1);
    if (isBusinessDay(result)) {
      added++;
    }
  }
  return result;
}

/**
 * Calculate when Crossmint funds will lift (settle) based on transaction date.
 * Returns null if the transaction was not via Crossmint or already settled.
 */
export function getCrossmintSettlementInfo(
  createdAt: string | Date,
  crossmintSource: boolean = false,
): {
  transactionDate: string;
  transactionDay: string;
  settlementDate: string;
  settlementDay: string;
  businessDaysElapsed: number;
  businessDaysRemaining: number;
  statusText: string;
  isSettled: boolean;
} | null {
  if (!crossmintSource) return null;

  const txDate = new Date(createdAt);
  const now = new Date();
  const SETTLEMENT_DAYS = 3;

  // Calculate settlement date (3 business days from transaction)
  let settleDate = addBusinessDays(txDate, SETTLEMENT_DAYS);

  // Count business days elapsed since transaction
  let elapsed = 0;
  const checkDate = new Date(txDate);
  while (checkDate <= now) {
    if (isBusinessDay(checkDate)) {
      elapsed++;
    }
    checkDate.setUTCDate(checkDate.getUTCDate() + 1);
  }

  const isSettled = elapsed >= SETTLEMENT_DAYS;
  const remaining = Math.max(0, SETTLEMENT_DAYS - elapsed);

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatDate(d: Date): string {
    return `${monthNames[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  }

  let statusText: string;
  if (isSettled) {
    statusText = `Funds settled on ${formatDate(settleDate)}`;
  } else if (remaining === 0) {
    statusText = `Funds lifting today, ${formatDate(settleDate)}`;
  } else {
    statusText = `Funds lifting on ${formatDate(settleDate)} (${dayNames[settleDate.getUTCDay()]})`;
  }

  return {
    transactionDate: formatDate(txDate),
    transactionDay: dayNames[txDate.getUTCDay()],
    settlementDate: formatDate(settleDate),
    settlementDay: dayNames[settleDate.getUTCDay()],
    businessDaysElapsed: elapsed,
    businessDaysRemaining: remaining,
    statusText,
    isSettled,
  };
}
