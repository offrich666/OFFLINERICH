"use client";

import { useState } from "react";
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

type Step = "pick" | "success" | "waiting" | "received" | "mixing" | "xmr";

type PurchaseResponse = {
  ok?: boolean;
  error?: string;
  order?: BtcBuyOrder;
  spend?: GCardsSpendActivity;
  activitySyncUrl?: string;
  message?: string;
};

function Pipeline({ current }: { current: BtcBuyOrder["status"] | "paid" }) {
  const stages: { id: typeof current | "paid"; label: string }[] = [
    { id: "paid", label: "Purchase on WalletChain (G Cards charge)" },
    { id: "awaiting_btc", label: "Crossmint BTC delivery (up to 3 days max)" },
    { id: "btc_received", label: "BTC received" },
    { id: "mixing", label: "Mix BTC → XMR (Monero)" },
    { id: "xmr_ready", label: "XMR ready" },
  ];
  const order = ["paid", "awaiting_btc", "btc_received", "mixing", "xmr_ready"] as const;
  const idx = order.indexOf(current as (typeof order)[number]);

  return (
    <ol className="btc-pipeline">
      {stages.map((s, i) => {
        const cls = i < idx ? "done" : i === idx ? "active" : "";
        return (
          <li key={s.id} className={cls}>
            <span className="dot" aria-hidden />
            <span>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function BuyBtcCheckout() {
  const [step, setStep] = useState<Step>("pick");
  const [amount, setAmount] = useState(String(BTC_BUY_MIN_USD));
  const [cardId, setCardId] = useState(OFFLINERICH_CARDS[0]?.id || "");
  const [btcAddress, setBtcAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<BtcBuyOrder | null>(null);
  const [spend, setSpend] = useState<GCardsSpendActivity | null>(null);
  const [syncUrl, setSyncUrl] = useState("");

  const usd = Number(String(amount).replace(/[$,\s]/g, ""));
  const amountOk = isValidBtcBuyUsd(usd);
  const selected = OFFLINERICH_CARDS.find((c) => c.id === cardId) || OFFLINERICH_CARDS[0];

  function pushActivityToGCards(nextSpend: GCardsSpendActivity, url?: string) {
    const target = url || gcardsActivitySyncUrlBrowser(nextSpend);
    setSyncUrl(target);
    // Activity-only handoff to g-cards.eu (same browser → offlinerich desk History).
    try {
      window.open(target, "gcards-activity-sync", "noopener,noreferrer,width=520,height=640");
    } catch {
      /* ignore popup block — user can open sync link */
    }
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
    const need = Math.round(usd * 100);
    if (!selected.endless && selected.balanceCents < need) {
      setError(
        `Insufficient card balance (${formatCardMoney(selected.balanceCents, selected.currency)}).`,
      );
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
      const data = (await res.json()) as PurchaseResponse;
      if (!res.ok || !data.order || !data.spend) {
        setError(data.error || "Failed to process payment.");
        return;
      }
      setOrder(data.order);
      setSpend(data.spend);
      pushActivityToGCards(data.spend, data.activitySyncUrl);
      setStep("success");
    } catch {
      setError("Network error while processing payment.");
    } finally {
      setBusy(false);
    }
  }

  function toWaiting() {
    setStep("waiting");
  }

  function simulateReceived() {
    if (!order) return;
    const next = {
      ...order,
      status: "btc_received" as const,
      btcTx: `btc_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
      receivedAt: Date.now(),
    };
    setOrder(next);
    setStep("received");
  }

  async function startMix() {
    if (!order) return;
    setBusy(true);
    setStep("mixing");
    const mixing = {
      ...order,
      status: "mixing" as const,
      mixId: `mix_${Date.now().toString(36)}`,
      xmrAddr: `4${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.slice(
        0,
        95,
      ),
    };
    setOrder(mixing);
    await new Promise((r) => setTimeout(r, 1500));
    setOrder({ ...mixing, status: "xmr_ready", mixedAt: Date.now() });
    setBusy(false);
    setStep("xmr");
  }

  function reset() {
    setStep("pick");
    setError("");
    setOrder(null);
    setSpend(null);
    setSyncUrl("");
  }

  if (step === "success" && order) {
    return (
      <div className="btc-panel">
        <div className="btc-ok" role="status">
          Purchase successfully
        </div>
        <p className="btc-lede">
          {formatUsdWhole(order.usd)} charged on ····{order.cardLast4} (
          {brandLabel(order.brand)}). Auth <code>{order.authNr}</code> · Order{" "}
          <code>{order.id}</code>
        </p>
        <div className="btc-wait">
          <strong>Crossmint:</strong> you may need to wait up to{" "}
          <strong>3 days</strong> maximum to receive BTC after a successful
          purchase.
        </div>
        <p className="btc-hint">
          Card activity for <strong>{GCARDS_USERNAME}</strong> was sent to G
          Cards EU History ({spend?.merchant}).
        </p>
        <Pipeline current="paid" />
        <button type="button" className="primary-cta" onClick={toWaiting}>
          Continue
        </button>
        {syncUrl ? (
          <a className="ghost-link btc-sync" href={syncUrl} target="_blank" rel="noreferrer">
            Re-open G Cards activity sync
          </a>
        ) : null}
      </div>
    );
  }

  if (step === "waiting" && order) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">Crossmint delivery</p>
        <h2>Waiting for BTC</h2>
        <div className="btc-wait">
          Crossmint is processing order <code>{order.id}</code>. BTC can take up
          to <strong>3 days maximum</strong> to arrive.
        </div>
        <Pipeline current="awaiting_btc" />
        <button type="button" className="primary-cta" onClick={simulateReceived}>
          Simulate BTC received
        </button>
      </div>
    );
  }

  if (step === "received" && order) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">BTC received</p>
        <h2>Ready to mix</h2>
        <div className="btc-ok" role="status">
          BTC received for order {order.id}
        </div>
        <p className="btc-lede">
          Tx <code>{order.btcTx}</code>
        </p>
        <Pipeline current="btc_received" />
        <button
          type="button"
          className="primary-cta"
          onClick={() => void startMix()}
          disabled={busy}
        >
          Mix BTC → XMR
        </button>
      </div>
    );
  }

  if (step === "mixing" && order) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">Monero mix</p>
        <h2>Mixing to XMR</h2>
        <p className="btc-lede">Breaking BTC trail and settling to Monero…</p>
        <Pipeline current="mixing" />
        <p className="btc-hint">Mix {order.mixId}</p>
      </div>
    );
  }

  if (step === "xmr" && order) {
    return (
      <div className="btc-panel">
        <div className="btc-ok" role="status">
          Purchase successfully · BTC mixed to XMR
        </div>
        <p className="btc-lede">
          Order <code>{order.id}</code> for {formatUsdWhole(order.usd)} is
          complete. Activity is registered on offlinerich G Cards History.
        </p>
        <p className="btc-hint">
          XMR destination (demo): <code>{order.xmrAddr}</code>
        </p>
        <Pipeline current="xmr_ready" />
        <button type="button" className="primary-cta" onClick={reset}>
          Buy BTC again
        </button>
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
          ? "Processing…"
          : `Buy BTC${amountOk ? ` ${formatUsdWhole(usd)}` : ""}`}
      </button>
      <p className="btc-hint">
        Simulated charge on the selected G Cards EU card. Payment activity is
        registered to offlinerich card History on g-cards.eu — this page stays on
        WalletChain.
      </p>
    </div>
  );
}
