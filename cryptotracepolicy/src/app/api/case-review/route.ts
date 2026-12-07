import { NextResponse } from "next/server";
import { submitCaseReview, type CaseReviewPayload } from "@/lib/cases";

function asString(value: unknown, max = 4000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const payload: CaseReviewPayload = {
    name: asString(body.name, 120),
    email: asString(body.email, 200),
    phone: asString(body.phone, 60) || undefined,
    country: asString(body.country, 80) || undefined,
    lossType: asString(body.lossType, 120) || undefined,
    lossAmount: asString(body.lossAmount, 80) || undefined,
    paymentMethod: asString(body.paymentMethod, 80) || undefined,
    bankName: asString(body.bankName, 120) || undefined,
    summary: asString(body.summary, 6000),
    walletAddresses: asString(body.walletAddresses, 4000) || undefined,
    txIds: asString(body.txIds, 4000) || undefined,
    suspectIps: asString(body.suspectIps, 2000) || undefined,
    attachedVisitorIp: asString(body.attachedVisitorIp, 80) || undefined,
    ipReport: asString(body.ipReport, 8000) || undefined,
  };

  if (!payload.name || !payload.email || !payload.summary) {
    return NextResponse.json(
      {
        success: false,
        error: "Name, email, and a short case summary are required.",
      },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return NextResponse.json(
      { success: false, error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const record = await submitCaseReview(payload);

  return NextResponse.json({
    success: true,
    referenceId: record.referenceId,
    createdAt: record.createdAt,
    message:
      "Case review received. A CryptoTracepolicy case officer will respond with an honest assessment.",
  });
}
