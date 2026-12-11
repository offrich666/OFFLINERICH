import { NextResponse } from "next/server";
import { getCurrentUser, isBtcBuyerUser } from "@/lib/auth";
import { isAdminAuthenticated } from "@/lib/admin";
import { GCARDS_ACTIVITY_FROM_MS, userFacingOrderStatus } from "@/lib/gcards";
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

  return json({
    role: "buyer",
    orders: recentOrders(store.orders)
      .filter((o) => o.userId === user!.id || o.username === "offlinerich")
      .slice(0, 100)
      .map((o) => ({
        id: o.id,
        usd: o.usd,
        cardLast4: o.cardLast4,
        brand: o.brand,
        authNr: o.authNr,
        createdAt: o.createdAt,
        status: o.status,
        userStatus: userFacingOrderStatus(o.status),
        crossmintNote: o.crossmintNote,
        btcAddress: o.btcAddress,
        approvedAt: o.approvedAt,
      })),
  });
}
