import { headers } from "next/headers";

const IP_HEADER_CANDIDATES = [
  "x-forwarded-for",
  "x-real-ip",
  "cf-connecting-ip",
  "true-client-ip",
  "x-client-ip",
] as const;

export function normalizeIp(value: string | null | undefined): string | null {
  if (!value) return null;
  const first = value.split(",")[0]?.trim() ?? "";
  if (!first) return null;
  const cleaned = first.replace(/^\[|\]$/g, "");
  if (cleaned.startsWith("::ffff:")) {
    return cleaned.slice(7);
  }
  return cleaned;
}

export function isValidIp(ip: string): boolean {
  const ipv4 =
    /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
  const ipv6 = /^[0-9a-fA-F:]+$/;
  return ipv4.test(ip) || (ipv6.test(ip) && ip.includes(":"));
}

export async function detectVisitorIp(): Promise<string | null> {
  const h = await headers();
  for (const key of IP_HEADER_CANDIDATES) {
    const normalized = normalizeIp(h.get(key));
    if (normalized && isValidIp(normalized)) {
      return normalized;
    }
  }
  return null;
}
