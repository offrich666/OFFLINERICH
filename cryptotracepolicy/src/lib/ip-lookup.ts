export type IpLookupResult = {
  ip: string;
  success: boolean;
  type?: string;
  continent?: string;
  continent_code?: string;
  country?: string;
  country_code?: string;
  region?: string;
  region_code?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  postal?: string;
  connection?: {
    asn?: number;
    org?: string;
    isp?: string;
    domain?: string;
  };
  timezone?: {
    id?: string;
    abbr?: string;
    utc?: string;
  };
  flag?: {
    img?: string;
    emoji?: string;
  };
  message?: string;
};

export async function lookupIp(ip: string): Promise<IpLookupResult> {
  const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`IP lookup failed with status ${response.status}`);
  }

  const data = (await response.json()) as IpLookupResult;
  return data;
}

export function formatIpReport(data: IpLookupResult): string {
  if (!data.success) {
    return [
      "CryptoTracepolicy IP Intel report",
      `IP: ${data.ip}`,
      `Status: lookup failed`,
      data.message ? `Detail: ${data.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    "CryptoTracepolicy IP Intel report",
    `IP: ${data.ip}`,
    `Type: ${data.type ?? "n/a"}`,
    `Location: ${[data.city, data.region, data.country].filter(Boolean).join(", ") || "n/a"}`,
    `Country code: ${data.country_code ?? "n/a"}`,
    `Coordinates: ${
      data.latitude != null && data.longitude != null
        ? `${data.latitude}, ${data.longitude}`
        : "n/a"
    }`,
    `ISP: ${data.connection?.isp ?? "n/a"}`,
    `Org: ${data.connection?.org ?? "n/a"}`,
    `ASN: ${data.connection?.asn ?? "n/a"}`,
    `Timezone: ${data.timezone?.id ?? "n/a"} (${data.timezone?.utc ?? "n/a"})`,
    `Generated: ${new Date().toISOString()}`,
  ].join("\n");
}
