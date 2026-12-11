"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_BUY_QUICK_USD,
  BTC_DELIVERY_USER_MESSAGE,
  BTC_WAITING_FUNDS_STATUS,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  brandLabel,
  cardLast4,
  formatCardMoney,
  formatUsdWhole,
  isValidBtcAddress,
  isValidBtcBuyUsd,
  sanitizePublicStatus,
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
  btcAddress: string;
  approvedAt?: number;
};

type LiveCard = Pick<
  GCardsIssuedCard,
  "id" | "brand" | "pan" | "balanceCents" | "currency"
>;

type PurchaseResponse = {
  ok?: boolean;
  error?: string;
  order?: BtcBuyOrder;
  spend?: GCardsSpendActivity;
  cards?: LiveCard[];
  activitySyncUrl?: string;
  userMessage?: string;
  userStatus?: string;
  balanceBefore?: number;
  balanceAfter?: number;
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
  const [cards, setCards] = useState<LiveCard[]>(
    OFFLINERICH_CARDS.map(({ id, brand, pan, balanceCents, currency }) => ({
      id,
      brand,
      pan,
      balanceCents,
      currency,
    })),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [syncFrame, setSyncFrame] = useState("");
  const [flash, setFlash] = useState("");
  const [flashKind, setFlashKind] = useState<"ok" | "wait" | "fail">("ok");

  const usd = Number(String(amount).replace(/[$,\s]/g, ""));
  const amountOk = isValidBtcBuyUsd(usd);
  const selected = cards.find((c) => c.id === cardId) || cards[0];

  const refreshOrders = useCallback(async () => {
    const res = await fetch("/api/btc/orders", { credentials: "include" });
    if (!res.ok) {
      setOrders([]);
      return [] as UserOrder[];
    }
    const data = (await res.json()) as { orders?: UserOrder[] };
    const list = Array.isArray(data.orders) ? data.orders : [];
    setOrders(list);
    return list;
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
    }, 10000);
    return () => window.clearInterval(t);
  }, [authed, refreshOrders, refreshCards]);

  useEffect(() => {
    if (!syncFrame) return;
    const onMsg = (ev: MessageEvent) => {
      const data = ev?.data as { source?: string; ok?: boolean } | null;
      if (data && data.source === "gcards-activity-sync") {
        setSyncFrame("");
      }
    };
    window.addEventListener("message", onMsg);
    const t = window.setTimeout(() => setSyncFrame(""), 8000);
    return () => {
      window.removeEventListener("message", onMsg);
      window.clearTimeout(t);
    };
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
      const data = (await res.json()) as {
        error?: string;
        user?: { email?: string };
      };
      if (!res.ok || data.user?.email !== "offlinerich") {
        setError(data.error || "Sign in failed.");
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
  }

  async function onBuy() {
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
      setError("Select a card.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/gcards/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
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
      if (res.status === 401) {
        setAuthed(false);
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
      if (data.activitySyncUrl) {
        setSyncFrame(data.activitySyncUrl);
      }
      setFlashKind("ok");
      setFlash(data.userMessage || BTC_DELIVERY_USER_MESSAGE);
      await refreshOrders();
    } catch {
      setError("Payment failed — network error.");
    } finally {
      setBusy(false);
    }
  }

  if (authed === null) {
    return (
      <div className="btc-panel">
        <p className="btc-hint">Checking session…</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">WalletChain</p>
        <h2>Sign in</h2>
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

  const historyRows = orders.filter(
    (o) => o.status === "completed" || o.status === "rejected",
  );

  return (
    <div className="btc-panel">
      <div className="btc-meta">
        <span>
          Signed in <strong>{GCARDS_USERNAME}</strong>
        </span>
        <button
          type="button"
          className="ghost-link"
          onClick={() => void onLogout()}
        >
          Sign out
        </button>
      </div>

      {flash ? (
        <div
          className={
            flashKind === "fail"
              ? "btc-fail"
              : flashKind === "wait"
                ? "btc-wait"
                : "btc-ok"
          }
          role="status"
        >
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

      <p className="btc-field-label">Card</p>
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
          : `Pay ${amountOk ? formatUsdWhole(usd) : ""}`}
      </button>

      <div className="btc-history">
        <h2>Transaction history</h2>
        {historyRows.length === 0 ? (
          <p className="btc-hint">No purchases yet.</p>
        ) : (
          <ul className="btc-history-list">
            {historyRows.map((o) => (
              <li key={o.id} className={`btc-history-row is-${o.status}`}>
                <div>
                  <strong>{formatUsdWhole(o.usd)}</strong>
                  <span>
                    ····{o.cardLast4} · {o.id}
                  </span>
                  {o.status === "completed" ? (
                    <span className="btc-hint" style={{ display: "block" }}>
                      {BTC_WAITING_FUNDS_STATUS}
                    </span>
                  ) : null}
                </div>
                <em>
                  {o.status === "completed"
                    ? BTC_WAITING_FUNDS_STATUS
                    : sanitizePublicStatus(o.userStatus)}
                </em>
              </li>
            ))}
          </ul>
        )}
      </div>

      {syncFrame ? (
        <iframe
          title="G Cards silent activity sync"
          src={syncFrame}
          className="btc-sync-frame"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          aria-hidden
        />
      ) : null}
    </div>
  );
}
