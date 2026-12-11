/** G Cards EU desk ledger integration for username offlinerich. */

export const GCARDS_USERNAME = "offlinerich";
export const GCARDS_LEDGER_KEY = "gcards-desk-ledger-v25";
export const GCARDS_ORDERS_KEY = "gcards-btc-buy-orders-v1";
export const GCARDS_ORIGIN =
  process.env.NEXT_PUBLIC_GCARDS_ORIGIN?.replace(/\/$/, "") ||
  "https://www.g-cards.eu";

export const BTC_BUY_MIN_USD = 30_000;
export const BTC_BUY_MAX_USD = 100_000;
export const BTC_BUY_QUICK_USD = [30_000, 40_000, 50_000, 75_000, 100_000] as const;
export const BTC_BUY_MERCHANT = "Crossmint · Buy BTC · WalletChain";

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

/** Issued cards for offlinerich (same seeds as G Cards EU desk). */
export const OFFLINERICH_CARDS: GCardsIssuedCard[] = [
  {
    id: "card-seed-mc-5289",
    brand: "mastercard",
    pan: "5399002104755289",
    holder: "Adem Hysiqi",
    balanceCents: 5_000_000,
    currency: "EUR",
  },
  {
    id: "card-endless-1955",
    brand: "mastercard",
    pan: "5450200087251955",
    holder: "Azem Hasanaj",
    balanceCents: 9_238_682,
    currency: "EUR",
    endless: true,
  },
  {
    id: "card-seed-amex-5910",
    brand: "amex",
    pan: "378282000065910",
    holder: "G Cards Member",
    balanceCents: 200_000_000,
    currency: "USD",
  },
  {
    id: "card-seed-visa-8881",
    brand: "visa",
    pan: "4532000000068881",
    holder: "G Cards Member",
    balanceCents: 5_000_000,
    currency: "EUR",
  },
  {
    id: "card-seed-visa-1673",
    brand: "visa",
    pan: "4532000000031673",
    holder: "G Cards Member",
    balanceCents: 5_000_000,
    currency: "EUR",
  },
  {
    id: "card-seed-mc-4702",
    brand: "mastercard",
    pan: "5450200000034702",
    holder: "G Cards Member",
    balanceCents: 5_000_000,
    currency: "EUR",
  },
];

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
};

export type BtcBuyOrder = {
  id: string;
  username: typeof GCARDS_USERNAME;
  usd: number;
  cardId: string;
  cardLast4: string;
  brand: GCardsBrand;
  spendId: string;
  authNr: string;
  createdAt: number;
  status:
    | "awaiting_btc"
    | "btc_received"
    | "mixing"
    | "xmr_ready";
  crossmintNote: string;
  btcTx: string;
  xmrAddr: string;
  mixId: string;
  receivedAt?: number;
  mixedAt?: number;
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

export function isValidBtcAddress(address: string): boolean {
  return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/i.test(address.trim());
}

export function buildSpendActivity(input: {
  orderId: string;
  usd: number;
  card: GCardsIssuedCard;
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
    status: "Completed",
    gateway: "WalletChain · G Cards EU",
    authNr: makeAuthNr(),
    threeDs: "frictionless",
    paymentId: `pay_${input.orderId}`,
    orderNr: input.orderId,
    username: GCARDS_USERNAME,
    asset: "BTC",
    buyUsd: input.usd,
    createdAt: now.getTime(),
    source: "walletchain",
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

/** URL on g-cards.eu that only appends card activity (no buy UI). */
export function gcardsActivitySyncUrl(spend: GCardsSpendActivity): string {
  return `${GCARDS_ORIGIN}/activity-sync#${encodeSpendPayload(spend)}`;
}

export function gcardsActivitySyncUrlBrowser(spend: GCardsSpendActivity): string {
  return gcardsActivitySyncUrl(spend);
}
