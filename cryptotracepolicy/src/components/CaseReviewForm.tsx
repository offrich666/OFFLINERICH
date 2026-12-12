"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useT } from "@/lib/i18n/LocaleProvider";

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
  const t = useT();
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
          setError(data.error || t("form.errorGeneric"));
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
        setError(t("form.errorNetwork"));
      }
    });
  }

  return (
    <section className="section pt-0">
      <div className="section-inner grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">
            {t("form.before")}
          </h2>
          <ul className="mt-6 space-y-4 text-sm text-mist">
            <li className="border-l-2 border-accent pl-4">{t("form.tip1")}</li>
            <li className="border-l-2 border-accent pl-4">{t("form.tip2")}</li>
            <li className="border-l-2 border-accent pl-4">{t("form.tip3")}</li>
            <li className="border-l-2 border-accent pl-4">{t("form.tip4")}</li>
          </ul>
        </div>

        <form
          onSubmit={onSubmit}
          className="border border-line bg-white/80 p-5 md:p-7"
          noValidate
        >
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
            {t("form.eyebrow")}
          </p>
          <p className="mt-3 text-sm text-mist">{t("form.intro")}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">
                {t("form.name")}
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
                {t("form.email")}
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
                {t("form.phone")}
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
                {t("form.country")}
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
                {t("form.lossType")}
              </label>
              <select
                id="lossType"
                className="field"
                required
                value={form.lossType}
                onChange={(e) => update("lossType", e.target.value)}
              >
                <option value="" disabled>
                  {t("form.lossTypePlaceholder")}
                </option>
                <option value="Fake investment or trading platform">
                  {t("form.loss.fake")}
                </option>
                <option value="Card payment to fraudulent merchant">
                  {t("form.loss.card")}
                </option>
                <option value="Bank transfer / APP scam">
                  {t("form.loss.bank")}
                </option>
                <option value="Romance or pig-butchering scheme">
                  {t("form.loss.romance")}
                </option>
                <option value="Impersonation or phishing">
                  {t("form.loss.phish")}
                </option>
                <option value="Other">{t("form.loss.other")}</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="lossAmount">
                {t("form.amount")}
              </label>
              <input
                id="lossAmount"
                className="field"
                placeholder={t("form.amountPh")}
                value={form.lossAmount}
                onChange={(e) => update("lossAmount", e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="paymentMethod">
                {t("form.payment")}
              </label>
              <select
                id="paymentMethod"
                className="field"
                required
                value={form.paymentMethod}
                onChange={(e) => update("paymentMethod", e.target.value)}
              >
                <option value="" disabled>
                  {t("form.paymentPlaceholder")}
                </option>
                <option value="Debit / credit card">{t("form.pay.card")}</option>
                <option value="Bank transfer">{t("form.pay.bank")}</option>
                <option value="Crypto">{t("form.pay.crypto")}</option>
                <option value="Mixed">{t("form.pay.mixed")}</option>
                <option value="Other">{t("form.pay.other")}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="summary">
                {t("form.summary")}
              </label>
              <textarea
                id="summary"
                className="field min-h-[140px] resize-y"
                required
                placeholder={t("form.summaryPh")}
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
              {t("form.success")}{" "}
              <span className="font-mono font-medium">{referenceId}</span>
            </p>
          ) : null}

          <button
            type="submit"
            className="cta-button mt-6 w-full sm:w-auto"
            disabled={pending}
          >
            {pending ? t("form.submitting") : t("form.submit")}
          </button>
        </form>
      </div>
    </section>
  );
}
