import { NextResponse } from "next/server";
import { detectVisitorIp } from "@/lib/visitor-ip";

export async function GET() {
  const ip = await detectVisitorIp();
  return NextResponse.json({
    ip,
    detected: Boolean(ip),
  });
}
