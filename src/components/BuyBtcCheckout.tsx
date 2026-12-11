"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_BUY_QUICK_USD,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  PENDING_PROVIDER_STATUS,
  brandLabel,
  cardLast4,
  formatCardMoney,
  formatUsdWhole,
  gcardsActivitySyncUrlBrowser,
  isValidBtcAddress,
  isValidBtcBuyUsd,
  type BtcBuyOrder,
  type GCardsIssuedCard,
  type GCardsSpendActivity,
} from "@/lib/gcards";

type UserOrder = {
  id: string;
  usd: number;
  cardLast4: string;
  brand: string;
  authNr: string;
  createdAt: number;
  status: string;
  userStatus: string;
  crossmintNote: string;
  btcAddress: string;
  approvedAt?: number;
};

type LiveCard = Pick<
  GCardsIssuedCard,
  "id" | "brand" | "pan" | "holder" | "balanceCents" | "currency"
>;

type PurchaseResponse = {
  ok?: boolean;
  error?: string;
  order?: BtcBuyOrder;
  spend?: GCardsSpendActivity;
  cards?: LiveCard[];
  activitySyncUrl?: string;
  message?: string;
  userMessage?: string;
};

function defaultCardId() {
  return (
    OFFLINERICH_CARDS.find((c) => c.id === "card-offlinerich-abdul-fi")?.id ||
    OFFLINERICH_CARDS[0]?.id ||
    ""
  );
}

export function BuyBtcCheckout() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState("offlinerich");
  const [password, setPassword] = useState("");
  const [amount, setAmount] = useState(String(BTC_BUY_MIN_USD));
  const [cardId, setCardId] = useState(defaultCardId);
  const [btcAddress, setBtcAddress] = useState("");
  const [cards, setCards] = useState<LiveCard[]>(OFFLINERICH_CARDS);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [syncFrame, setSyncFrame] = useState("");
  const [flash, setFlash] = useState("");
  const [threeDsOpen, setThreeDsOpen] = useState(false);

  const usd = Number(String(amount).replace(/[$,\s]/g, ""));
  const amountOk = isValidBtcBuyUsd(usd);
  const selected = cards.find((c) => c.id === cardId) || cards[0];

  const refreshOrders = useCallback(async () => {
    const res = await fetch("/api/btc/orders", { credentials: "include" });
    if (!res.ok) {
      setOrders([]);
      return;
    }
    const data = (await res.json()) as { orders?: UserOrder[] };
    setOrders(Array.isArray(data.orders) ? data.orders : []);
  }, []);

  const refreshCards = useCallback(async () => {
    const res = await fetch("/api/gcards/activity", { credentials: "include" });
    if (!res.ok) return;
    const data = (await res.json()) as { cards?: LiveCard[] };
    if (Array.isArray(data.cards) && data.cards.length) {
      setCards(data.cards);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    if (!res.ok) {
      setAuthed(false);
      return;
    }
    const data = (await res.json()) as { user?: { email?: string } };
    const ok = data.user?.email === "offlinerich";
    setAuthed(ok);
    if (ok) {
      await Promise.all([refreshOrders(), refreshCards()]);
    }
  }, [refreshOrders, refreshCards]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    if (!authed) return;
    const t = window.setInterval(() => {
      void refreshOrders();
      void refreshCards();
    }, 8000);
    return () => window.clearInterval(t);
  }, [authed, refreshOrders, refreshCards]);

  useEffect(() => {
    if (!syncFrame) return;
    const t = window.setTimeout(() => setSyncFrame(""), 8000);
    return () => window.clearTimeout(t);
  }, [syncFrame]);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: username.trim(), password }),
      });
      const data = (await res.json()) as { error?: string; user?: { email?: string } };
      if (!res.ok || data.user?.email !== "offlinerich") {
        setError(data.error || "Sign in failed. Use offlinerich credentials.");
        setAuthed(false);
        return;
      }
      setPassword("");
      setAuthed(true);
      await Promise.all([refreshOrders(), refreshCards()]);
    } catch {
      setError("Network error during sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    setOrders([]);
    setFlash("");
    setThreeDsOpen(false);
  }

  function openThreeDs() {
    setError("");
    setFlash("");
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
    setThreeDsOpen(true);
  }

  async function confirmThreeDs() {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/gcards/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          usd,
          cardId: selected.id,
          btcAddress: btcAddress.trim(),
          threeDsAccepted: true,
        }),
      });
      let data: PurchaseResponse = {};
      try {
        data = (await res.json()) as PurchaseResponse;
      } catch {
        setError("Payment failed — invalid server response.");
        return;
      }
      if (res.status === 401) {
        setAuthed(false);
        setThreeDsOpen(false);
        setError("Session expired. Sign in again.");
        return;
      }
      if (!res.ok || !data.order || !data.spend) {
        setError(data.error || "Payment failed.");
        return;
      }
      if (Array.isArray(data.cards) && data.cards.length) {
        setCards(data.cards);
      }
      const syncUrl =
        data.activitySyncUrl || gcardsActivitySyncUrlBrowser(data.spend);
      setSyncFrame(syncUrl);
      setFlash(data.userMessage || "Completed");
      setThreeDsOpen(false);
      await refreshOrders();
    } catch {
      setError("Payment failed — network error.");
    } finally {
      setBusy(false);
    }
  }

  if (authed === null) {
    return <div className="btc-panel"><p className="btc-hint">Checking session…</p></div>;
  }

  if (!authed) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">WalletChain</p>
        <h2>Sign in to buy BTC</h2>
        <p className="btc-lede">
          Sign in as offlinerich to purchase. Confirm 3-D Secure on the card,
          then track status in transaction history.
        </p>
        <form className="btc-login" onSubmit={(e) => void onLogin(e)}>
          <label className="btc-field">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="btc-field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="primary-cta" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="btc-panel">
      <div className="btc-meta">
        <span>
          Signed in <strong>{GCARDS_USERNAME}</strong>
        </span>
        <button type="button" className="ghost-link" onClick={() => void onLogout()}>
          Sign out
        </button>
      </div>

      {flash ? (
        <div className="btc-ok" role="status">
          {flash}
        </div>
      ) : null}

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
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`btc-card${c.id === cardId ? " active" : ""}`}
            onClick={() => setCardId(c.id)}
          >
            <span className="btc-card-brand">{brandLabel(c.brand)}</span>
            <span>
              <div className="btc-card-pan">···· {cardLast4(c.pan)}</div>
              <div className="btc-card-sub">{c.holder}</div>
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
        onClick={openThreeDs}
      >
        {busy
          ? "Processing payment…"
          : `Pay ${amountOk ? formatUsdWhole(usd) : ""} · Buy BTC`}
      </button>
      <p className="btc-hint">
        You will confirm 3-D Secure on the selected card. History stays{" "}
        {PENDING_PROVIDER_STATUS} until admin approval on /btcadmin.
      </p>

      <div className="btc-history">
        <h2>Transaction history</h2>
        {orders.length === 0 ? (
          <p className="btc-hint">No purchases yet.</p>
        ) : (
          <ul className="btc-history-list">
            {orders.map((o) => (
              <li key={o.id} className={`btc-history-row is-${o.status}`}>
                <div>
                  <strong>{formatUsdWhole(o.usd)}</strong>
                  <span>
                    ····{o.cardLast4} · {o.id}
                  </span>
                </div>
                <em>{o.userStatus}</em>
              </li>
            ))}
          </ul>
        )}
      </div>

      {threeDsOpen && selected ? (
        <div className="btc-3ds-backdrop" role="dialog" aria-modal="true" aria-labelledby="btc-3ds-title">
          <div className="btc-3ds-modal">
            <p className="eyebrow">3-D Secure</p>
            <h2 id="btc-3ds-title">Confirm payment</h2>
            <p className="btc-lede">
              Bank challenge for {brandLabel(selected.brand)} ····
              {cardLast4(selected.pan)} · {selected.holder}
            </p>
            <p className="btc-3ds-amount">{formatUsdWhole(usd)}</p>
            <p className="btc-hint">
              Merchant: Crossmint · Buy BTC · WalletChain
            </p>
            {error ? <p className="form-error">{error}</p> : null}
            <div className="btc-3ds-actions">
              <button
                type="button"
                className="primary-cta"
                disabled={busy}
                onClick={() => void confirmThreeDs()}
              >
                {busy ? "Confirming…" : "Accept / Confirm"}
              </button>
              <button
                type="button"
                className="ghost-link"
                disabled={busy}
                onClick={() => setThreeDsOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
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
