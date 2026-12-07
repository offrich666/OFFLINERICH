"use client";

import { useEffect, useState, useTransition } from "react";

type LookupResponse = {
  success?: boolean;
  ip?: string;
  city?: string;
  region?: string;
  country?: string;
  country_code?: string;
  type?: string;
  connection?: {
    asn?: number;
    org?: string;
    isp?: string;
    domain?: string;
  };
  timezone?: {
    id?: string;
    utc?: string;
  };
  reportText?: string;
  usedVisitorIp?: boolean;
  error?: string;
  message?: string;
};

export function IpIntel() {
  const [ip, setIp] = useState("");
  const [visitorIp, setVisitorIp] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/visitor-ip")
      .then((res) => res.json())
      .then((data: { ip?: string | null }) => {
        if (cancelled) return;
        if (data.ip) {
          setVisitorIp(data.ip);
          // Skip loopback autofill so clients can type a suspect IP without
          // accidentally concatenating onto 127.0.0.1 in local previews.
          const isLoopback =
            data.ip === "127.0.0.1" ||
            data.ip === "::1" ||
            data.ip.startsWith("127.");
          if (!isLoopback) {
            setIp((current) => current || data.ip || "");
          }
        }
      })
      .catch(() => {
        /* visitor detection is optional */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function runLookup(target?: string) {
    setError(null);
    setCopied(false);
    startTransition(async () => {
      try {
        const response = await fetch("/api/ip-lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ip: target ?? ip }),
        });
        const data = (await response.json()) as LookupResponse;
        if (!response.ok || data.success === false) {
          setResult(null);
          setError(data.error || data.message || "Lookup failed.");
          return;
        }
        setResult(data);
        if (data.ip) setIp(data.ip);
      } catch {
        setResult(null);
        setError("Network error while looking up IP.");
      }
    });
  }

  async function copyReport() {
    if (!result?.reportText) return;
    try {
      await navigator.clipboard.writeText(result.reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }

  function attachToCase() {
    if (!result?.ip) return;
    window.dispatchEvent(
      new CustomEvent("ctp:attach-ip", {
        detail: {
          ip: result.ip,
          reportText: result.reportText ?? "",
        },
      }),
    );
    document.getElementById("case-review")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section id="ip-intel" className="section">
      <div className="section-inner">
        <p className="eyebrow">IP Intel</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Live IP intelligence for case evidence.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
          Look up a suspect IP from emails, login alerts, or platform messages.
          Copy a clean report or attach the finding directly to your case review.
        </p>

        <div className="mt-10 overflow-hidden rounded-[1.4rem] border border-line bg-white/70">
          <div className="scan-bar border-b border-line bg-ink px-5 py-4 text-limestone md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-soft">
                CTP IP lookup · ipwho.is
              </p>
              <p className="text-sm text-limestone/70">
                {visitorIp
                  ? `Detected visitor IP: ${visitorIp}`
                  : "Visitor IP not detected in this environment"}
              </p>
            </div>
          </div>

          <div className="grid gap-8 p-5 md:grid-cols-[0.95fr_1.05fr] md:p-6">
            <div>
              <label htmlFor="ip-input" className="label">
                IP address
              </label>
              <input
                id="ip-input"
                className="field font-mono"
                placeholder="e.g. 1.1.1.1"
                value={ip}
                onChange={(event) => setIp(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                autoComplete="off"
                spellCheck={false}
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="cta-button"
                  disabled={pending}
                  onClick={() => runLookup()}
                >
                  {pending ? "Looking up…" : "Look up IP"}
                </button>
                <button
                  type="button"
                  className="ghost-button"
                  disabled={pending || !visitorIp}
                  onClick={() => visitorIp && runLookup(visitorIp)}
                >
                  Use my IP
                </button>
              </div>
              {error ? (
                <p className="mt-4 text-sm text-[#8b2e2e]" role="alert">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="rounded-[1rem] border border-line bg-limestone/70 p-4 md:p-5">
              {result?.success !== false && result?.ip ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                        Report
                      </p>
                      <p className="mt-2 font-mono text-xl text-ink">{result.ip}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="ghost-button px-4 py-2 text-sm"
                        onClick={copyReport}
                      >
                        {copied ? "Copied" : "Copy report"}
                      </button>
                      <button
                        type="button"
                        className="cta-button px-4 py-2 text-sm"
                        onClick={attachToCase}
                      >
                        Attach to case
                      </button>
                    </div>
                  </div>
                  <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-mist">Location</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {[result.city, result.region, result.country]
                          .filter(Boolean)
                          .join(", ") || "n/a"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-mist">ISP / Org</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {result.connection?.isp ||
                          result.connection?.org ||
                          "n/a"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-mist">ASN</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {result.connection?.asn ?? "n/a"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-mist">Timezone</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {result.timezone?.id
                          ? `${result.timezone.id} (${result.timezone.utc ?? "n/a"})`
                          : "n/a"}
                      </dd>
                    </div>
                  </dl>
                  {result.usedVisitorIp ? (
                    <p className="mt-4 font-mono text-xs text-mist">
                      Queried from detected visitor headers.
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="flex h-full min-h-[180px] flex-col justify-center">
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                    Waiting
                  </p>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist">
                    Enter an IP to generate a CryptoTracepolicy intel report you
                    can copy or attach to your case review request.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
