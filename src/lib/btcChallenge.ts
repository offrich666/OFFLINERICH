import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import type { BtcBuyOrder, GCardsSpendActivity } from "@/lib/gcards";

export type Btc3dsChallenge = {
  order: BtcBuyOrder;
  spend: GCardsSpendActivity;
  balanceBefore: number;
  exp: number;
};

/** Proof that 3-D Secure was accepted — works across serverless instances. */
export type Btc3dsReceipt = {
  kind: "btc3ds_receipt_v1";
  order: BtcBuyOrder;
  spend: GCardsSpendActivity;
  cardBalances: Record<string, number>;
  exp: number;
};

function secret() {
  return (
    process.env.BTC_3DS_SECRET ||
    process.env.OPS_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "gcards-walletchain-3ds-v1"
  );
}

function b64url(buf: Buffer) {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromB64url(s: string) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  return Buffer.from(b64 + pad, "base64");
}

export function signBtc3dsChallenge(
  challenge: Omit<Btc3dsChallenge, "exp"> & { exp?: number },
): string {
  const payload: Btc3dsChallenge = {
    ...challenge,
    exp: challenge.exp || Date.now() + 2 * 60 * 60 * 1000,
  };
  const body = b64url(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = b64url(
    createHmac("sha256", secret()).update(body).digest(),
  );
  return `${body}.${sig}`;
}

function verifySignedPayload<T extends { exp?: number }>(
  token: string,
): T | null {
  const raw = String(token || "").trim();
  const parts = raw.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expect = b64url(
    createHmac("sha256", secret()).update(body).digest(),
  );
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expect);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(fromB64url(body).toString("utf8")) as T;
    if (Number(parsed.exp || 0) < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function verifyBtc3dsChallenge(token: string): Btc3dsChallenge | null {
  const parsed = verifySignedPayload<Btc3dsChallenge>(token);
  if (!parsed?.order?.id || !parsed?.spend?.id) return null;
  if ((parsed as { kind?: string }).kind === "btc3ds_receipt_v1") return null;
  return parsed;
}

export function signBtc3dsReceipt(
  receipt: Omit<Btc3dsReceipt, "kind" | "exp"> & { exp?: number },
): string {
  const payload: Btc3dsReceipt = {
    kind: "btc3ds_receipt_v1",
    order: receipt.order,
    spend: receipt.spend,
    cardBalances: receipt.cardBalances || {},
    exp: receipt.exp || Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const body = b64url(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = b64url(
    createHmac("sha256", secret()).update(body).digest(),
  );
  return `${body}.${sig}`;
}

export function verifyBtc3dsReceipt(token: string): Btc3dsReceipt | null {
  const parsed = verifySignedPayload<Btc3dsReceipt>(token);
  if (!parsed || parsed.kind !== "btc3ds_receipt_v1") return null;
  if (!parsed.order?.id || !parsed.spend?.id) return null;
  if (parsed.order.status !== "completed") return null;
  return parsed;
}
