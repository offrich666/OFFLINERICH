"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";

type FormState = {
  name: string;
  email: string;
  phone: string;
  country: string;
  lossType: string;
  lossAmount: string;
  paymentMethod: string;
  bankName: string;
  summary: string;
  walletAddresses: string;
  txIds: string;
  suspectIps: string;
  attachedVisitorIp: string;
  ipReport: string;
};

type AttachIpDetail = {
  ip: string;
  reportText: string;
};

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  country: "",
  lossType: "",
  lossAmount: "",
  paymentMethod: "",
  bankName: "",
  summary: "",
  walletAddresses: "",
  txIds: "",
  suspectIps: "",
  attachedVisitorIp: "",
  ipReport: "",
};

function applyAttach(
  current: FormState,
  detail: AttachIpDetail,
): FormState {
  const ip = detail.ip;
  if (!ip) return current;
  const existing = current.suspectIps.trim();
  const alreadyListed = existing
    .split(/\n+/)
    .map((line) => line.trim())
    .includes(ip);
  return {
    ...current,
    suspectIps: alreadyListed
      ? existing
      : existing
        ? `${existing}\n${ip}`
        : ip,
    attachedVisitorIp: ip,
    ipReport: detail.reportText || current.ipReport,
  };
}

export function CaseReviewForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("ctp-attach-ip");
      if (raw) {
        const detail = JSON.parse(raw) as AttachIpDetail;
        setForm((current) => applyAttach(current, detail));
        sessionStorage.removeItem("ctp-attach-ip");
      }
    } catch {
      /* ignore */
    }

    function onAttach(event: Event) {
      const custom = event as CustomEvent<AttachIpDetail>;
      if (!custom.detail?.ip) return;
      setForm((current) => applyAttach(current, custom.detail));
    }

    window.addEventListener("ctp:attach-ip", onAttach);
    return () => window.removeEventListener("ctp:attach-ip", onAttach);
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setReferenceId(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/case-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = (await response.json()) as {
          success?: boolean;
          referenceId?: string;
          error?: string;
        };
        if (!response.ok || !data.success || !data.referenceId) {
          setError(data.error || "Could not submit case review.");
          return;
        }
        setReferenceId(data.referenceId);
        setForm(initialState);
        window.requestAnimationFrame(() => {
          document
            .getElementById("case-review-success")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      } catch {
        setError("Network error while submitting your case review.");
      }
    });
  }

  return (
    <section className="section pt-0">
      <div className="section-inner grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">
            What to include
          </h2>
          <ul className="mt-6 space-y-4 text-sm text-mist">
            <li className="border-l-2 border-accent pl-4">
              Say whether the loss was crypto, card, bank transfer, or mixed.
            </li>
            <li className="border-l-2 border-accent pl-4">
              Keep statements, wallet addresses, transaction IDs, merchant
              descriptors, and suspect IPs ready.
            </li>
            <li className="border-l-2 border-accent pl-4">
              Stop all further payments to the platform, including withdrawal
              fees.
            </li>
            <li className="border-l-2 border-accent pl-4">
              Report the fraud to your bank and to Action Fraud (UK) or IC3 (US).
            </li>
          </ul>
        </div>

        <form
          onSubmit={onSubmit}
          className="border border-line bg-white/80 p-5 md:p-7"
          noValidate
        >
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Case review request
          </p>
          <p className="mt-3 text-sm text-mist">
            Include how you paid and key dates. Never send passwords, seed
            phrases, or private keys.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                className="field"
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="field"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="phone">
                Phone (optional)
              </label>
              <input
                id="phone"
                className="field"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="country">
                Country of residence
              </label>
              <input
                id="country"
                className="field"
                required
                value={form.country}
                onChange={(e) => update("country", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="lossType">
                Type of loss
              </label>
              <select
                id="lossType"
                className="field"
                required
                value={form.lossType}
                onChange={(e) => update("lossType", e.target.value)}
              >
                <option value="" disabled>
                  Select the closest match
                </option>
                <option>Crypto sent to fake exchange or broker</option>
                <option>Card payment to fraudulent merchant</option>
                <option>Bank transfer / APP scam</option>
                <option>Mixed crypto and bank/card payments</option>
                <option>Romance or pig-butchering scheme</option>
                <option>Impersonation or phishing</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="lossAmount">
                Approximate loss
              </label>
              <input
                id="lossAmount"
                className="field"
                placeholder="e.g. £12,500"
                value={form.lossAmount}
                onChange={(e) => update("lossAmount", e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="paymentMethod">
                Payment method
              </label>
              <select
                id="paymentMethod"
                className="field"
                required
                value={form.paymentMethod}
                onChange={(e) => update("paymentMethod", e.target.value)}
              >
                <option value="" disabled>
                  Select how you paid
                </option>
                <option>Debit / credit card</option>
                <option>Bank transfer</option>
                <option>Open banking / Faster Payments</option>
                <option>Crypto only</option>
                <option>Mixed card/bank and crypto</option>
                <option>Other</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="bankName">
                Bank or card issuer (optional)
              </label>
              <input
                id="bankName"
                className="field"
                placeholder="e.g. Barclays, Chase, Revolut"
                value={form.bankName}
                onChange={(e) => update("bankName", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="summary">
                What happened
              </label>
              <textarea
                id="summary"
                className="field min-h-[120px] resize-y"
                required
                value={form.summary}
                onChange={(e) => update("summary", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="walletAddresses">
                Wallet addresses (optional)
              </label>
              <textarea
                id="walletAddresses"
                className="field min-h-[84px] resize-y font-mono text-sm"
                placeholder="One per line"
                value={form.walletAddresses}
                onChange={(e) => update("walletAddresses", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="txIds">
                Transaction IDs / payment references (optional)
              </label>
              <textarea
                id="txIds"
                className="field min-h-[84px] resize-y font-mono text-sm"
                placeholder="Crypto TXIDs or bank payment references, one per line"
                value={form.txIds}
                onChange={(e) => update("txIds", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="suspectIps">
                Suspect IPs
              </label>
              <textarea
                id="suspectIps"
                className="field min-h-[84px] resize-y font-mono text-sm"
                placeholder="Attach from IP Intel or paste manually"
                value={form.suspectIps}
                onChange={(e) => update("suspectIps", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="attachedVisitorIp">
                Attached IP from Intel tool
              </label>
              <input
                id="attachedVisitorIp"
                className="field font-mono text-sm"
                value={form.attachedVisitorIp}
                onChange={(e) => update("attachedVisitorIp", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ipReport">
                IP report (auto-filled from IP Intel)
              </label>
              <textarea
                id="ipReport"
                className="field min-h-[100px] resize-y font-mono text-xs"
                value={form.ipReport}
                onChange={(e) => update("ipReport", e.target.value)}
              />
            </div>
          </div>

          {error ? (
            <p className="mt-4 text-sm text-[#8b2e2e]" role="alert">
              {error}
            </p>
          ) : null}
          {referenceId ? (
            <p
              id="case-review-success"
              role="status"
              className="mt-4 border border-accent/40 bg-accent/10 px-4 py-4 text-sm text-ink"
            >
              Case review received. Reference ID:{" "}
              <span className="font-mono font-medium">{referenceId}</span>
            </p>
          ) : null}

          <button
            type="submit"
            className="cta-button mt-6 w-full sm:w-auto"
            disabled={pending}
          >
            {pending ? "Submitting…" : "Request a case review"}
          </button>
        </form>
      </div>
    </section>
  );
}
