"use client";

import { useEffect, useState } from "react";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_BUY_QUICK_USD,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  brandLabel,
  cardLast4,
  formatCardMoney,
  formatUsdWhole,
  gcardsActivitySyncUrlBrowser,
  isValidBtcAddress,
  isValidBtcBuyUsd,
  type BtcBuyOrder,
  type GCardsSpendActivity,
} from "@/lib/gcards";

type Step = "pick" | "success";

type PurchaseResponse = {
  ok?: boolean;
  error?: string;
  order?: BtcBuyOrder;
  spend?: GCardsSpendActivity;
  activitySyncUrl?: string;
  message?: string;
};

function defaultCardId() {
  return (
    OFFLINERICH_CARDS.find((c) => c.endless)?.id ||
    OFFLINERICH_CARDS.find((c) => c.currency === "USD")?.id ||
    OFFLINERICH_CARDS[0]?.id ||
    ""
  );
}

export function BuyBtcCheckout() {
  const [step, setStep] = useState<Step>("pick");
  const [amount, setAmount] = useState(String(BTC_BUY_MIN_USD));
  const [cardId, setCardId] = useState(defaultCardId);
  const [btcAddress, setBtcAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<BtcBuyOrder | null>(null);
  const [spend, setSpend] = useState<GCardsSpendActivity | null>(null);
  const [syncUrl, setSyncUrl] = useState("");
  const [syncFrame, setSyncFrame] = useState("");

  const usd = Number(String(amount).replace(/[$,\s]/g, ""));
  const amountOk = isValidBtcBuyUsd(usd);
  const selected = OFFLINERICH_CARDS.find((c) => c.id === cardId) || OFFLINERICH_CARDS[0];

  useEffect(() => {
    if (!syncFrame) return;
    const t = window.setTimeout(() => setSyncFrame(""), 8000);
    return () => window.clearTimeout(t);
  }, [syncFrame]);

  function registerActivity(nextSpend: GCardsSpendActivity, url?: string) {
    const target = url || gcardsActivitySyncUrlBrowser(nextSpend);
    setSyncUrl(target);
    // Hidden iframe so payment stays on this page and activity posts to G Cards.
    setSyncFrame(target);
  }

  async function onBuy() {
    setError("");
    if (!amountOk) {
      setError(
        `Enter an amount from ${formatUsdWhole(BTC_BUY_MIN_USD)} to ${formatUsdWhole(BTC_BUY_MAX_USD)}.`,
      );
      return;
    }
    if (!isValidBtcAddress(btcAddress)) {
      setError("Enter a valid Bitcoin address (bc1… / 1… / 3…).");
      return;
    }
    if (!selected) {
      setError("Select a G Cards EU card.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/gcards/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usd,
          cardId: selected.id,
          btcAddress: btcAddress.trim(),
        }),
      });
      let data: PurchaseResponse = {};
      try {
        data = (await res.json()) as PurchaseResponse;
      } catch {
        setError("Payment failed — invalid server response.");
        return;
      }
      if (!res.ok || !data.order || !data.spend) {
        setError(data.error || "Payment failed. Try another card or amount.");
        return;
      }
      setOrder(data.order);
      setSpend(data.spend);
      registerActivity(data.spend, data.activitySyncUrl);
      setStep("success");
    } catch {
      setError("Payment failed — network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "success" && order) {
    return (
      <div className="btc-panel">
        <div className="btc-ok" role="status">
          Purchase successfully
        </div>
        <p className="btc-lede">
          {formatUsdWhole(order.usd)} paid with ····{order.cardLast4} (
          {brandLabel(order.brand)}). Auth <code>{order.authNr}</code> · Order{" "}
          <code>{order.id}</code>
        </p>
        <div className="btc-wait">
          After your purchase, BTC delivery can take up to{" "}
          <strong>3 business days</strong>.
        </div>
        <p className="btc-hint">
          Payment registered to <strong>{GCARDS_USERNAME}</strong> card activity
          on G Cards EU
          {spend?.merchant ? ` (${spend.merchant})` : ""}. After BTC arrives it
          is mixed to XMR.
        </p>
        {syncUrl ? (
          <a className="ghost-link btc-sync" href={syncUrl} target="_blank" rel="noreferrer">
            Open card activity
          </a>
        ) : null}
        {syncFrame ? (
          <iframe
            title="G Cards activity sync"
            src={syncFrame}
            className="btc-sync-frame"
            aria-hidden
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="btc-panel">
      <div className="btc-meta">
        <span>
          User <strong>{GCARDS_USERNAME}</strong>
        </span>
        <span>
          Limit{" "}
          <strong>
            {formatUsdWhole(BTC_BUY_MIN_USD)} – {formatUsdWhole(BTC_BUY_MAX_USD)}
          </strong>
        </span>
      </div>

      <div className="btc-chips" role="group" aria-label="Quick amounts">
        {BTC_BUY_QUICK_USD.map((n) => (
          <button
            key={n}
            type="button"
            className={`btc-chip${usd === n ? " active" : ""}`}
            onClick={() => setAmount(String(n))}
          >
            {formatUsdWhole(n)}
          </button>
        ))}
      </div>

      <label className="btc-field">
        Amount (USD)
        <input
          type="number"
          min={BTC_BUY_MIN_USD}
          max={BTC_BUY_MAX_USD}
          step={1000}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>

      <label className="btc-field">
        BTC receive address
        <input
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="bc1…"
          value={btcAddress}
          onChange={(e) => setBtcAddress(e.target.value)}
        />
      </label>

      <p className="btc-field-label">Pay with G Cards EU card</p>
      <div className="btc-cards" role="listbox" aria-label="Cards">
        {OFFLINERICH_CARDS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`btc-card${c.id === cardId ? " active" : ""}`}
            onClick={() => setCardId(c.id)}
          >
            <span className="btc-card-brand">{brandLabel(c.brand)}</span>
            <span>
              <div className="btc-card-pan">···· {cardLast4(c.pan)}</div>
              <div className="btc-card-sub">
                {c.holder}
                {c.endless ? " · endless" : ""}
              </div>
            </span>
            <span className="btc-card-sub">
              {formatCardMoney(c.balanceCents, c.currency)}
            </span>
          </button>
        ))}
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <button
        type="button"
        className="primary-cta"
        disabled={busy || !amountOk}
        onClick={() => void onBuy()}
      >
        {busy
          ? "Processing payment…"
          : `Pay ${amountOk ? formatUsdWhole(usd) : ""} · Buy BTC`}
      </button>
      <p className="btc-hint">
        Charges the selected offlinerich G Cards EU card and posts the payment to
        card activity.
      </p>
      {syncFrame ? (
        <iframe
          title="G Cards activity sync"
          src={syncFrame}
          className="btc-sync-frame"
          aria-hidden
        />
      ) : null}
    </div>
  );
}
