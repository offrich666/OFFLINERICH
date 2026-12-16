import { NextResponse } from "next/server";
import { getCurrentUser, isBtcBuyerUser } from "@/lib/auth";
import { isAdminAuthenticated } from "@/lib/admin";
import {
  BTC_PROCESSING_STATUS,
  BTC_WAITING_FUNDS_STATUS,
  GCARDS_ACTIVITY_FROM_MS,
  userFacingOrderStatus,
} from "@/lib/gcards";
import { BTC_CORS_HEADERS, readBtcStore } from "@/lib/btcStore";

export const runtime = "nodejs";

function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: BTC_CORS_HEADERS,
  });
}

function recentOrders<T extends { createdAt?: number }>(orders: T[]) {
  return orders.filter((o) => Number(o.createdAt || 0) >= GCARDS_ACTIVITY_FROM_MS);
}

export async function GET() {
  const store = await readBtcStore();
  const admin = await isAdminAuthenticated();
  const user = await getCurrentUser();

  if (admin) {
    return json({
      role: "admin",
      orders: recentOrders(store.orders).slice(0, 100).map((o) => ({
        ...o,
        userStatus: userFacingOrderStatus(o.status),
      })),
    });
  }

  if (!isBtcBuyerUser(user)) {
    return json({ error: "Sign in required." }, { status: 401 });
  }

  const now = Date.now();
  // Match any offlinerich order regardless of legacy usr_* ids from older sessions.
  const mine = recentOrders(store.orders).filter(
    (o) =>
      o.username === "offlinerich" ||
      o.userId === user!.id ||
      o.userId === "usr_offlinerich" ||
      String(o.userId || "").startsWith("usr_"),
  );
  return json({
    role: "buyer",
    orders: mine.slice(0, 100).map((o) => {
      const until = Number(o.processingUntilMs || 0);
      const processing = Number.isFinite(until) && until > now;
      return {
        id: o.id,
        usd: o.usd,
        cardLast4: o.cardLast4,
        brand: o.brand,
        authNr: o.authNr,
        createdAt: o.createdAt,
        status: o.status,
        // Card history stays "Completed" (as charged). Waiting-funds is final-door copy only.
        userStatus: processing
          ? BTC_PROCESSING_STATUS
          : o.status === "completed"
            ? "Completed"
            : userFacingOrderStatus(o.status) || BTC_WAITING_FUNDS_STATUS,
        btcAddress: o.btcAddress,
        approvedAt: o.approvedAt,
        processingUntilMs: until || undefined,
        processing,
      };
    }),
  });
}
