import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { readBuyerSessionToken } from "@/lib/buyerSession";
import { cookies } from "next/headers";
import { getKVStore } from "@/lib/kvStore";

export type AuthUser = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = {
  id: string;
  email: string;
  createdAt: string;
};

export type SessionRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
};

const SESSION_COOKIE = "or_session";
const SESSION_DAYS = 30;

const userStore = getKVStore<AuthUser>("users");
const sessionStore = getKVStore<SessionRecord>("sessions");

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** WalletChain BTC buyer login id (username, not email). */
export const BTC_BUYER_USERNAME = "offlinerich";
const BTC_BUYER_PASSWORD = "nukpobon";

function normalizeLoginId(input: string) {
  return input.trim().toLowerCase();
}

function isValidLoginId(id: string) {
  if (id === BTC_BUYER_USERNAME) return true;
  return isValidEmail(id);
}

function hashPassword(password: string, salt?: string) {
  const usedSalt = salt ?? randomBytes(16).toString("hex");
  const hash = scryptSync(password, usedSalt, 64).toString("hex");
  return `${usedSalt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 64);
  const prev = Buffer.from(hash, "hex");
  if (prev.length !== next.length) return false;
  return timingSafeEqual(prev, next);
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function toPublic(user: AuthUser): PublicUser {
  return { id: user.id, email: user.email, createdAt: user.createdAt };
}

/** Stateless public buyer — never depends on Vercel KV. */
export function offlinerichBuyerPublic(): PublicUser {
  return {
    id: "usr_offlinerich",
    email: BTC_BUYER_USERNAME,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function passwordEquals(input: string, expected: string) {
  const a = Buffer.from(String(input));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function ensureOfflinerichBuyer(): Promise<PublicUser> {
  // Prefer durable KV when configured; never fail login if KV is missing.
  try {
    const users = await userStore.get();
    const existing = users.find((u) => u.email === BTC_BUYER_USERNAME);
    if (existing) {
      if (!verifyPassword(BTC_BUYER_PASSWORD, existing.passwordHash)) {
        existing.passwordHash = hashPassword(BTC_BUYER_PASSWORD);
        existing.updatedAt = new Date().toISOString();
        await userStore.set(users);
      }
      return toPublic(existing);
    }
    const now = new Date().toISOString();
    const user: AuthUser = {
      id: `usr_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`,
      email: BTC_BUYER_USERNAME,
      passwordHash: hashPassword(BTC_BUYER_PASSWORD),
      createdAt: now,
      updatedAt: now,
    };
    await userStore.push(user);
    return toPublic(user);
  } catch {
    return offlinerichBuyerPublic();
  }
}

export async function registerUser(input: {
  email: string;
  password: string;
}): Promise<{ user: PublicUser } | { error: string; status: number }> {
  const email = normalizeLoginId(input.email);
  const password = input.password;

  if (!isValidLoginId(email)) {
    return { error: "Enter a valid email or username", status: 400 };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters", status: 400 };
  }

  const users = await userStore.get();
  if (users.some((u) => u.email === email)) {
    return { error: "An account with that email already exists", status: 409 };
  }

  const now = new Date().toISOString();
  const user: AuthUser = {
    id: `usr_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`,
    email,
    passwordHash: hashPassword(password),
    createdAt: now,
    updatedAt: now,
  };
  await userStore.push(user);
  return { user: toPublic(user) };
}

export async function authenticateUser(input: {
  email: string;
  password: string;
}): Promise<{ user: PublicUser } | { error: string; status: number }> {
  const email = normalizeLoginId(input.email);

  // Buy BTC path must work without Vercel KV (production login was 500ing).
  if (email === BTC_BUYER_USERNAME) {
    if (!passwordEquals(input.password, BTC_BUYER_PASSWORD)) {
      return { error: "Invalid username or password", status: 401 };
    }
    void ensureOfflinerichBuyer();
    return { user: offlinerichBuyerPublic() };
  }

  try {
    const users = await userStore.get();
    const user = users.find((u) => u.email === email);
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      return { error: "Invalid username or password", status: 401 };
    }
    return { user: toPublic(user) };
  } catch {
    return { error: "Sign-in temporarily unavailable", status: 503 };
  }
}

export function isBtcBuyerUser(user: PublicUser | null | undefined) {
  return Boolean(user && user.email === BTC_BUYER_USERNAME);
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const now = Date.now();
  const record: SessionRecord = {
    id: `ses_${now.toString(36)}_${randomBytes(3).toString("hex")}`,
    userId,
    tokenHash: hashToken(token),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString(),
  };
  await sessionStore.push(record);
  // Prune old sessions
  const sessions = await sessionStore.get();
  const pruned = sessions.filter((s) => Date.parse(s.expiresAt) > now).slice(-2000);
  await sessionStore.set(pruned);
  return token;
}

export async function destroySession(token: string | undefined) {
  if (!token) return;
  await sessionStore.removeWhere((s) => s.tokenHash === hashToken(token!));
}

export async function getUserBySessionToken(
  token: string | undefined,
): Promise<PublicUser | null> {
  if (!token) return null;
  const buyer = readBuyerSessionToken(token);
  if (buyer) {
    return offlinerichBuyerPublic();
  }
  try {
    const sessions = await sessionStore.get();
    const tokenHash = hashToken(token);
    const now = Date.now();
    const session = sessions.find(
      (s) => s.tokenHash === tokenHash && Date.parse(s.expiresAt) > now,
    );
    if (!session) return null;
    const users = await userStore.get();
    const user = users.find((u) => u.id === session.userId);
    return user ? toPublic(user) : null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  return getUserBySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function listUsers(): Promise<PublicUser[]> {
  const users = await userStore.get();
  return users
    .map(toPublic)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function resetUserPassword(input: {
  userId: string;
  newPassword: string;
}): Promise<{ ok: true } | { error: string; status: number }> {
  if (input.newPassword.length < 8) {
    return { error: "Password must be at least 8 characters", status: 400 };
  }
  const users = await userStore.get();
  const user = users.find((u) => u.id === input.userId);
  if (!user) {
    return { error: "User not found", status: 404 };
  }
  user.passwordHash = hashPassword(input.newPassword);
  user.updatedAt = new Date().toISOString();
  await userStore.set(users);

  await sessionStore.removeWhere((s) => s.userId === input.userId);
  return { ok: true };
}

export { SESSION_COOKIE };
