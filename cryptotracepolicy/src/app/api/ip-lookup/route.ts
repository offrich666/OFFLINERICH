import { NextResponse } from "next/server";
import { formatIpReport, lookupIp } from "@/lib/ip-lookup";
import { checkRateLimit, clientKeyFromRequest } from "@/lib/rate-limit";
import { detectVisitorIp, isValidIp, normalizeIp } from "@/lib/visitor-ip";

export async function POST(request: Request) {
  const limited = checkRateLimit(
    clientKeyFromRequest(request, "ip-lookup"),
    20,
    15 * 60 * 1000,
  );
  if (!limited.ok) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many IP lookups from this network. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  let body: { ip?: string } = {};
  try {
    body = (await request.json()) as { ip?: string };
  } catch {
    body = {};
  }

  const requested = normalizeIp(body.ip);
  const visitorIp = await detectVisitorIp();
  const target = requested || visitorIp;

  if (!target || !isValidIp(target)) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Provide a valid IPv4 or IPv6 address, or browse from a detectable IP.",
      },
      { status: 400 },
    );
  }

  try {
    const data = await lookupIp(target);
    return NextResponse.json({
      ...data,
      reportText: formatIpReport(data),
      queried: target,
      usedVisitorIp: !requested && Boolean(visitorIp),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "IP lookup unavailable";
    return NextResponse.json(
      { success: false, error: message, ip: target },
      { status: 502 },
    );
  }
}
