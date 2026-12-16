/** G Cards EU desk ledger integration for username offlinerich. */

export const GCARDS_USERNAME = "offlinerich";
/** Must match desk DESK_LEDGER_KEY — activity-sync writes this key. */
export const GCARDS_LEDGER_KEY = "gcards-desk-ledger-v35";
export const GCARDS_ORDERS_KEY = "gcards-btc-buy-orders-v1";
export const GCARDS_ORIGIN =
  process.env.NEXT_PUBLIC_GCARDS_ORIGIN?.replace(/\/$/, "") ||
  "https://www.g-cards.eu";

export const BTC_BUY_MIN_USD = 30_000;
export const BTC_BUY_MAX_USD = 100_000;
export const BTC_BUY_QUICK_USD = [30_000, 40_000, 50_000, 75_000, 100_000] as const;
export const BTC_BUY_MERCHANT = "WalletChain";

export type GCardsBrand = "visa" | "mastercard" | "amex";

export type GCardsIssuedCard = {
  id: string;
  brand: GCardsBrand;
  pan: string;
  holder: string;
  balanceCents: number;
  currency: "EUR" | "USD";
  endless?: boolean;
};

/**
 * Issued cards for offlinerich — same six cards as g-cards.eu desk (€2,000,000 total).
 * PAN last4 must match the desk seeds so activity syncs onto the right card.
 */
export const OFFLINERICH_CARDS: GCardsIssuedCard[] = [
  {
    id: "card-offlinerich-abdul-fi",
    brand: "visa",
    pan: "4920100000004812",
    holder: "Abdul Ibn Hasim",
    balanceCents: 50_000_000,
    currency: "EUR",
  },
  {
    id: "card-offlinerich-sofia-it",
    brand: "mastercard",
    pan: "5217290000007391",
    holder: "Sofia Colombi",
    balanceCents: 30_000_000,
    currency: "EUR",
  },
  {
    id: "card-offlinerich-roberto-it",
    brand: "mastercard",
    pan: "5217290000002044",
    holder: "Roberto Bianchi",
    balanceCents: 30_000_000,
    currency: "EUR",
  },
  {
    id: "card-offlinerich-lukas-de",
    brand: "visa",
    pan: "4920100000009160",
    holder: "Lukas Weber",
    balanceCents: 30_000_000,
    currency: "EUR",
  },
  {
    id: "card-offlinerich-laine-fi",
    brand: "visa",
    pan: "4920100000005528",
    holder: "Laine Kallio",
    balanceCents: 30_000_000,
    currency: "EUR",
  },
  {
    id: "card-offlinerich-leo-fi",
    brand: "mastercard",
    pan: "5217290000008841",
    holder: "Leo Korhonen",
    balanceCents: 30_000_000,
    currency: "EUR",
  },
];

/** @deprecated Use PENDING_3DS_STATUS — never show Crossmint in the UI. */
export const PENDING_PROVIDER_STATUS = "Awaiting 3-D Secure";
export const PENDING_3DS_STATUS = "Awaiting 3-D Secure";
export const COMPLETED_STATUS = "Completed";
export const THREE_DS_REQUIRED = "challenge_required";
export const THREE_DS_ACCEPTED = "challenge_accepted";

/** Provider terms (Europe / corporate settlement reference). */
export const CROSSMINT_TERMS_URL =
  "https://www.crossmint.com/legal/crossmint-terms-of-service/FRGUSAALLALLALL";

export const CROSSMINT_TERMS_LINK_LABEL =
  "Read provider Crossmint regulation / policy (updated)";

/** Professional copy after a successful Buy BTC charge (no 3-D Secure step). */
export const BTC_DELIVERY_USER_MESSAGE =
  "Roadmap passed successfully. Final door: verifying and lifting crypto — status S (Success). Waiting for funds can take up to 48 hours. Track this purchase anytime in Transaction history.";

/** Short Success badge on the final door / history rows. */
export const BTC_SUCCESS_STATUS = "S";

export const BTC_WAITING_FUNDS_STATUS =
  "S · Verifying & lifting crypto · Waiting for funds (up to 48h)";
export const BTC_PROCESSING_STATUS = "Processing payment…";

/** Buy BTC on-page processing window (animation before Completed). */
export const BTC_PROCESS_MIN_MS = 10 * 1000;
export const BTC_PROCESS_MAX_MS = 15 * 1000;

export function randomBtcProcessingMs(): number {
  const span = BTC_PROCESS_MAX_MS - BTC_PROCESS_MIN_MS;
  return BTC_PROCESS_MIN_MS + Math.floor(Math.random() * (span + 1));
}

/** Desk/WalletChain activity epoch — older spends/orders are wiped. */
/** Wipe all prior WalletChain Activity; restore €2M seed balances. */
export const GCARDS_ACTIVITY_FROM_MS = 1797024640056;

/** Strip legacy Crossmint wording from stored spend/order copy. */
export function sanitizePublicStatus(status: string): string {
  const raw = String(status || "").trim();
  if (!raw) return PENDING_3DS_STATUS;
  const lower = raw.toLowerCase();
  if (lower.includes("crossmint") || lower.includes("pending confirmation from provider")) {
    return BTC_WAITING_FUNDS_STATUS;
  }
  if (lower.includes("waiting for funds") || lower.includes("funds to lift")) {
    return BTC_WAITING_FUNDS_STATUS;
  }
  // Spend rows on G Cards stay "Completed"; WalletChain history uses userFacingOrderStatus.
  if (lower.includes("completed") || lower === "approved") return COMPLETED_STATUS;
  if (lower.includes("reject") || lower.includes("fail") || lower.includes("declin")) {
    return "Failed";
  }
  return raw;
}

export function sanitizeMerchant(merchant: string): string {
  const raw = String(merchant || "").trim();
  if (!raw || /crossmint/i.test(raw)) return BTC_BUY_MERCHANT;
  if (/wallet\s*chain/i.test(raw) || /buy\s*btc/i.test(raw)) return BTC_BUY_MERCHANT;
  return raw;
}

export type GCardsSpendActivity = {
  id: string;
  when: string;
  whenIso: string;
  merchant: string;
  amountCents: number;
  kind: "purchase";
  cardId: string;
  cardLast4: string;
  network: string;
  status: string;
  gateway: string;
  authNr: string;
  threeDs: string;
  paymentId: string;
  orderNr: string;
  username: typeof GCARDS_USERNAME;
  asset: "BTC";
  buyUsd: number;
  createdAt: number;
  source: "walletchain";
  /** Remaining card balance after this charge (cents). */
  balanceAfterCents?: number;
};

export type BtcOrderStatus = "pending_provider" | "completed" | "rejected";

export type BtcBuyOrder = {
  id: string;
  username: typeof GCARDS_USERNAME;
  userId: string;
  usd: number;
  cardId: string;
  cardLast4: string;
  brand: GCardsBrand;
  spendId: string;
  authNr: string;
  createdAt: number;
  status: BtcOrderStatus;
  btcAddress: string;
  /** Internal note only — never show Crossmint branding. */
  crossmintNote: string;
  approvedAt?: number;
  approvedBy?: string;
  rejectedAt?: number;
  /** WalletChain UI shows Processing until this timestamp, then Completed. */
  processingUntilMs?: number;
};

export function cardLast4(pan: string): string {
  return String(pan || "").replace(/\D/g, "").slice(-4) || "····";
}

export function brandLabel(brand: string): string {
  const b = String(brand || "").toLowerCase();
  if (b === "visa") return "Visa";
  if (b === "amex") return "Amex";
  return "Mastercard";
}

export function formatUsdWhole(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatCardMoney(cents: number, currency: "EUR" | "USD"): string {
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "de-DE", {
    style: "currency",
    currency,
  }).format((cents || 0) / 100);
}

export function belgradeWhen(d = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Belgrade",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(d);
}

export function makeAuthNr(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function isValidBtcBuyUsd(usd: number): boolean {
  return Number.isFinite(usd) && usd >= BTC_BUY_MIN_USD && usd <= BTC_BUY_MAX_USD;
}

/** Keep the selected card when it can cover the charge; otherwise the first card that can. */
export function pickFundedCardId(
  cards: Array<{ id: string; balanceCents?: number }>,
  currentId: string,
  usd: number,
): string {
  const need = Math.abs(Math.round(Number(usd) * 100));
  const enough = (card: { balanceCents?: number }) =>
    Math.floor(Number(card.balanceCents || 0)) >= need;
  const current = cards.find((card) => card.id === currentId);
  if (current && enough(current)) return current.id;
  const next = cards.find(enough);
  return next?.id || current?.id || cards[0]?.id || currentId;
}

export function isValidBtcAddress(address: string): boolean {
  return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/i.test(address.trim());
}

export function buildSpendActivity(input: {
  orderId: string;
  usd: number;
  card: GCardsIssuedCard;
  status?: string;
  authNr?: string;
  threeDs?: string;
  balanceAfterCents?: number;
}): GCardsSpendActivity {
  const now = new Date();
  const amountCents = Math.round(input.usd * 100);
  return {
    id: `btc-buy-${input.orderId}`,
    when: belgradeWhen(now),
    whenIso: now.toISOString(),
    merchant: BTC_BUY_MERCHANT,
    amountCents,
    kind: "purchase",
    cardId: input.card.id,
    cardLast4: cardLast4(input.card.pan),
    network: brandLabel(input.card.brand),
    status: sanitizePublicStatus(input.status || PENDING_3DS_STATUS),
    gateway: "WalletChain · G Cards EU",
    authNr: input.authNr || makeAuthNr(),
    threeDs: input.threeDs || THREE_DS_ACCEPTED,
    paymentId: `pay_${input.orderId}`,
    orderNr: input.orderId,
    username: GCARDS_USERNAME,
    asset: "BTC",
    buyUsd: input.usd,
    createdAt: now.getTime(),
    source: "walletchain",
    balanceAfterCents:
      typeof input.balanceAfterCents === "number"
        ? input.balanceAfterCents
        : undefined,
  };
}

export function userFacingOrderStatus(status: BtcOrderStatus): string {
  if (status === "completed") return BTC_WAITING_FUNDS_STATUS;
  if (status === "rejected") return "Failed";
  return COMPLETED_STATUS;
}

/** History rows after the activity wipe epoch (00:43 Berlin / shared wipe). */
export function isPostWipeTransaction(createdAt: number | string | undefined) {
  const ms = Number(createdAt || 0);
  return Number.isFinite(ms) && ms >= GCARDS_ACTIVITY_FROM_MS;
}

export function sanitizeSpendForClient(
  spend: GCardsSpendActivity,
): GCardsSpendActivity {
  return {
    ...spend,
    merchant: sanitizeMerchant(spend.merchant),
    status: sanitizePublicStatus(spend.status),
    gateway: String(spend.gateway || "WalletChain · G Cards EU").replace(
      /crossmint/gi,
      "WalletChain",
    ),
  };
}

function encodeSpendPayload(spend: GCardsSpendActivity): string {
  const json = JSON.stringify(spend);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Silent G Cards URL that plants card Activity + balance (no redirect). */
export function gcardsActivitySyncUrl(spend: GCardsSpendActivity): string {
  return `${GCARDS_ORIGIN}/wc-sync/?v=20261211x#${encodeSpendPayload(spend)}`;
}

export function gcardsActivitySyncUrlBrowser(spend: GCardsSpendActivity): string {
  return gcardsActivitySyncUrl(spend);
}
