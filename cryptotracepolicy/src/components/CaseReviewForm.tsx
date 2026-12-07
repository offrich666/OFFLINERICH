"use client";

import { useState, useTransition, type FormEvent } from "react";

type FormState = {
  name: string;
  email: string;
  phone: string;
  country: string;
  lossType: string;
  lossAmount: string;
  paymentMethod: string;
  summary: string;
};

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  country: "",
  lossType: "",
  lossAmount: "",
  paymentMethod: "",
  summary: "",
};

export function CaseReviewForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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
            Before you submit
          </h2>
          <ul className="mt-6 space-y-4 text-sm text-mist">
            <li className="border-l-2 border-accent pl-4">
              Act quickly. The sooner a case is reported, the better the chance
              of freezing funds.
            </li>
            <li className="border-l-2 border-accent pl-4">
              Keep statements, payment records, platform screenshots, and
              messages ready for follow-up.
            </li>
            <li className="border-l-2 border-accent pl-4">
              Stop all further payments to the platform, including any withdrawal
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
                <option>Fake investment or trading platform</option>
                <option>Card payment to fraudulent merchant</option>
                <option>Bank transfer / APP scam</option>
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
                <option>Crypto</option>
                <option>Mixed</option>
                <option>Other</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="summary">
                What happened
              </label>
              <textarea
                id="summary"
                className="field min-h-[140px] resize-y"
                required
                placeholder="Briefly describe the platform, how you were contacted, and what you paid."
                value={form.summary}
                onChange={(e) => update("summary", e.target.value)}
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
