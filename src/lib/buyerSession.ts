import { createHmac, timingSafeEqual } from "crypto";

const PREFIX = "ob1";
const FALLBACK_SECRET = "offlinerich-gcards-buyer-session-v1";

function secret(): string {
  return process.env.AUTH_SECRET || process.env.STRIPE_SECRET_KEY || FALLBACK_SECRET;
}

/** Cookie that any Vercel instance can verify. File sessions in /tmp are not shared. */
export function createBuyerSessionToken(now = Date.now(), days = 30): string {
  const exp = now + days * 24 * 60 * 60 * 1000;
  const body = `${PREFIX}.${exp}`;
  const sig = createHmac("sha256", secret()).update(body).digest("hex");
  return `${body}.${sig}`;
}

export function readBuyerSessionToken(
  token: string | undefined,
  now = Date.now(),
): { email: "offlinerich"; exp: number } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [prefix, expStr, sig] = parts;
  if (prefix !== PREFIX || !expStr || !sig) return null;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= now) return null;
  const expected = createHmac("sha256", secret()).update(`${prefix}.${expStr}`).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { email: "offlinerich", exp };
}
