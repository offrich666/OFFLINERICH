import { NextRequest, NextResponse } from "next/server";
import { createBuyerSessionToken } from "@/lib/buyerSession";
import {
  authenticateUser,
  BTC_BUYER_USERNAME,
  createSession,
  SESSION_COOKIE,
} from "@/lib/auth";

const SESSION_DAYS = 30;

export async function POST(request: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  let result: Awaited<ReturnType<typeof authenticateUser>>;
  try {
    result = await authenticateUser({
      email: body.email ?? "",
      password: body.password ?? "",
    });
  } catch {
    return NextResponse.json(
      { error: "Sign-in temporarily unavailable" },
      { status: 503 },
    );
  }

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  let token: string;
  try {
    token =
      result.user.email === BTC_BUYER_USERNAME
        ? createBuyerSessionToken()
        : await createSession(result.user.id);
  } catch {
    // Buyer session is HMAC-only and must always work.
    if (result.user.email !== BTC_BUYER_USERNAME) {
      return NextResponse.json(
        { error: "Sign-in temporarily unavailable" },
        { status: 503 },
      );
    }
    token = createBuyerSessionToken();
  }

  const response = NextResponse.json({ ok: true, user: result.user });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return response;
}
