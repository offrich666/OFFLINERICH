"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  BTC_BUY_MAX_USD,
  BTC_BUY_MIN_USD,
  BTC_BUY_QUICK_USD,
  BTC_DELIVERY_USER_MESSAGE,
  BTC_PROCESS_MIN_MS,
  BTC_PROCESS_MAX_MS,
  BTC_PROCESSING_STATUS,
  BTC_SUCCESS_STATUS,
  BTC_WAITING_FUNDS_STATUS,
  CROSSMINT_TERMS_LINK_LABEL,
  CROSSMINT_TERMS_URL,
  GCARDS_USERNAME,
  OFFLINERICH_CARDS,
  brandLabel,
  cardLast4,
  formatCardMoney,
  formatUsdWhole,
  isPostWipeTransaction,
  isValidBtcAddress,
  isValidBtcBuyUsd,
  pickFundedCardId,
  randomBtcProcessingMs,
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
  processingUntilMs?: number;
  processing?: boolean;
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
  processingUntilMs?: number;
  balanceBefore?: number;
  balanceAfter?: number;
};

type ProcessSession = {
  orderId: string;
  usd: number;
  authNr: string;
  cardLast4: string;
  startedAt: number;
  until: number;
  message: string;
};

const PROCESS_KEY = "wc-btc-process-session-v1";

const PROCESS_STEPS = [
  "Authorizing card",
  "Charging G Cards",
  "Confirming payment",
  "Roadmap verification",
  "S · Verifying & lifting crypto",
] as const;

function defaultCardId() {
  return (
    OFFLINERICH_CARDS.find((c) => c.id === "card-offlinerich-abdul-fi")?.id ||
    OFFLINERICH_CARDS[0]?.id ||
    ""
  );
}

function readProcessSession(): ProcessSession | null {
  try {
    const raw = sessionStorage.getItem(PROCESS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ProcessSession;
    if (!data?.orderId || !data.until) return null;
    return data;
  } catch {
    return null;
  }
}

function writeProcessSession(session: ProcessSession | null) {
  try {
    if (!session) sessionStorage.removeItem(PROCESS_KEY);
    else sessionStorage.setItem(PROCESS_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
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
  const [cardSpends, setCardSpends] = useState<GCardsSpendActivity[]>([]);
  const [syncFrame, setSyncFrame] = useState("");
  const [flash, setFlash] = useState("");
  const [flashKind, setFlashKind] = useState<"ok" | "wait" | "fail">("ok");
  const [processSession, setProcessSession] = useState<ProcessSession | null>(
    null,
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  const usd = Number(String(amount).replace(/[$,\s]/g, ""));
  const amountOk = isValidBtcBuyUsd(usd);
  const needCents = Math.abs(Math.round((Number.isFinite(usd) ? usd : 0) * 100));
  const funded = cards.find((c) => Math.floor(Number(c.balanceCents || 0)) >= needCents);
  const selected = cards.find((c) => c.id === cardId) || funded || cards[0];

  useEffect(() => {
    const next = pickFundedCardId(cards, cardId, usd);
    if (next && next !== cardId) setCardId(next);
  }, [cards, cardId, usd]);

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
    const data = (await res.json()) as {
      cards?: LiveCard[];
      spends?: GCardsSpendActivity[];
    };
    if (Array.isArray(data.cards) && data.cards.length) {
      setCards(data.cards);
    }
    if (Array.isArray(data.spends)) {
      setCardSpends(
        data.spends.filter((s) => isPostWipeTransaction(s.createdAt)),
      );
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
      const saved = readProcessSession();
      if (saved && saved.until > Date.now()) setProcessSession(saved);
      else if (saved) {
        writeProcessSession(null);
        setFlashKind("ok");
        setFlash(saved.message || BTC_DELIVERY_USER_MESSAGE);
      }
    }
  }, [refreshCards, refreshOrders]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    if (!processSession) return;
    const tick = () => setNowMs(Date.now());
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [processSession]);

  useEffect(() => {
    if (!processSession) return;
    if (nowMs < processSession.until) return;
    writeProcessSession(null);
    setProcessSession(null);
    setFlashKind("ok");
    setFlash(processSession.message || BTC_DELIVERY_USER_MESSAGE);
    void refreshOrders();
  }, [nowMs, processSession, refreshOrders]);

  const processProgress = useMemo(() => {
    if (!processSession) return 0;
    const total = Math.max(1, processSession.until - processSession.startedAt);
    const elapsed = Math.max(0, nowMs - processSession.startedAt);
    return Math.min(1, elapsed / total);
  }, [nowMs, processSession]);

  const processStepIndex = useMemo(() => {
    if (!processSession) return 0;
    if (processProgress >= 1) return PROCESS_STEPS.length - 1;
    return Math.min(
      PROCESS_STEPS.length - 2,
      Math.floor(processProgress * (PROCESS_STEPS.length - 1)),
    );
  }, [processProgress, processSession]);

  const secondsLeft = processSession
    ? Math.max(0, Math.ceil((processSession.until - nowMs) / 1000))
    : 0;

  async function onLogin(e: FormEvent) {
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
      if (!res.ok) {
        setError("Sign in failed.");
        setAuthed(false);
        return;
      }
      setAuthed(true);
      await Promise.all([refreshOrders(), refreshCards()]);
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    setOrders([]);
    setFlash("");
    setProcessSession(null);
    writeProcessSession(null);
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
    if (Math.floor(Number(selected.balanceCents || 0)) < needCents) {
      const alt = funded ? ` ····${cardLast4(funded.pan)} still covers this amount.` : "";
      setError(
        `····${cardLast4(selected.pan)} does not have enough left.${alt}`,
      );
      return;
    }

    // Show professional processing UI immediately (10–15s), then complete.
    const startedAt = Date.now();
    const duration = randomBtcProcessingMs();
    const until = startedAt + Math.min(
      BTC_PROCESS_MAX_MS,
      Math.max(BTC_PROCESS_MIN_MS, duration),
    );
    const pendingSession: ProcessSession = {
      orderId: "pending",
      usd,
      authNr: "······",
      cardLast4: cardLast4(selected.pan),
      startedAt,
      until,
      message: BTC_DELIVERY_USER_MESSAGE,
    };
    writeProcessSession(pendingSession);
    setProcessSession(pendingSession);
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
        writeProcessSession(null);
        setProcessSession(null);
        setError("Payment failed — invalid server response.");
        return;
      }
      if (res.status === 401) {
        writeProcessSession(null);
        setProcessSession(null);
        setAuthed(false);
        setError("Session expired. Sign in again.");
        return;
      }
      if (!res.ok || !data.order || !data.spend) {
        writeProcessSession(null);
        setProcessSession(null);
        setError(data.error || "Payment failed.");
        return;
      }
      if (Array.isArray(data.cards) && data.cards.length) {
        setCards(data.cards);
      }
      if (data.activitySyncUrl) setSyncFrame(data.activitySyncUrl);

      const serverUntil = Number(data.processingUntilMs);
      const finalUntil =
        Number.isFinite(serverUntil) && serverUntil > startedAt
          ? Math.max(until, serverUntil)
          : until;
      const session: ProcessSession = {
        orderId: data.order.id,
        usd: data.order.usd,
        authNr: data.order.authNr || data.spend.authNr,
        cardLast4: data.order.cardLast4 || cardLast4(selected.pan),
        startedAt,
        until: finalUntil,
        message: data.userMessage || BTC_DELIVERY_USER_MESSAGE,
      };
      writeProcessSession(session);
      setProcessSession(session);
      setFlash("");
      await refreshOrders();
    } catch {
      writeProcessSession(null);
      setProcessSession(null);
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

  const historyRows = orders.filter((o) => isPostWipeTransaction(o.createdAt));
  const spendRows = cardSpends.filter((s) =>
    isPostWipeTransaction(s.createdAt),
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

      {processSession ? (
        <div className="btc-process" role="status" aria-live="polite">
          <div className="btc-process-head">
            <p className="eyebrow">WalletChain</p>
            <h2>Processing payment</h2>
            <p className="btc-lede">
              {formatUsdWhole(processSession.usd)} · ····{processSession.cardLast4} ·
              Auth {processSession.authNr}
            </p>
          </div>
          <div
            className="btc-process-track"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(processProgress * 100)}
            role="progressbar"
          >
            <span
              className="btc-process-fill"
              style={{ transform: `scaleX(${processProgress})` }}
            />
          </div>
          <p className="btc-process-eta">
            {secondsLeft > 0
              ? `About ${secondsLeft}s remaining`
              : "Finalizing…"}
          </p>
          <ol className="btc-pipeline">
            {PROCESS_STEPS.map((label, i) => {
              const done = i < processStepIndex;
              const active = i === processStepIndex;
              return (
                <li
                  key={label}
                  className={done ? "done" : active ? "active" : ""}
                >
                  <span className="dot" aria-hidden />
                  <span>{label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}

      {!processSession ? (
        <div
          className={
            flashKind === "fail" && flash
              ? "btc-fail"
              : flashKind === "wait" && flash
                ? "btc-wait"
                : "btc-ok"
          }
          role="status"
        >
          <p className="btc-ok-badge" aria-label="Success">
            {BTC_SUCCESS_STATUS}
          </p>
          <p className="btc-ok-copy">
            {flashKind === "fail" && flash
              ? flash
              : flashKind === "wait" && flash
                ? flash
                : flash || BTC_DELIVERY_USER_MESSAGE}
          </p>
          {!(flashKind === "fail" && flash) ? (
            <>
              <p className="btc-ok-sub">
                Final door · verifying and lifting crypto · roadmap passed
                successfully · waiting for funds can take up to 48 hours.
              </p>
              <p className="btc-ok-link">
                <a
                  href={CROSSMINT_TERMS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {CROSSMINT_TERMS_LINK_LABEL}
                </a>
              </p>
            </>
          ) : null}
        </div>
      ) : null}

      {!processSession ? (
        <>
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
                className={`btc-card${c.id === cardId ? " active" : ""}${
                  Math.floor(Number(c.balanceCents || 0)) < needCents ? " is-short" : ""
                }`}
                onClick={() => {
                  if (Math.floor(Number(c.balanceCents || 0)) < needCents) {
                    setError(
                      `····${cardLast4(c.pan)} has ${formatCardMoney(
                        Math.floor(Number(c.balanceCents || 0)),
                        c.currency === "USD" ? "USD" : "EUR",
                      )} left. Choose a card that covers ${formatUsdWhole(usd)}.`,
                    );
                    return;
                  }
                  setError("");
                  setCardId(c.id);
                }}
              >
                <span className="btc-card-brand">{brandLabel(c.brand)}</span>
                <span>
                  <div className="btc-card-pan">···· {cardLast4(c.pan)}</div>
                </span>
                <span className="btc-card-sub">
                  {formatCardMoney(
                    Math.floor(Number(c.balanceCents || 0)),
                    c.currency === "USD" ? "USD" : "EUR",
                  )}
                </span>
              </button>
            ))}
          </div>

          {error ? <p className="form-error">{error}</p> : null}

          <button
            type="button"
            className="primary-cta"
            disabled={busy || !amountOk || !funded}
            onClick={() => void onBuy()}
          >
            {busy
              ? "Starting payment…"
              : `Pay ${amountOk ? formatUsdWhole(usd) : ""}`}
          </button>
        </>
      ) : null}

      <div className="btc-history">
        <h2>Card transactions</h2>
        <p className="btc-hint">
          All WalletChain charges on your cards after the shared wipe — shown
          as completed card authorizations (as charged).
        </p>
        {spendRows.length === 0 && historyRows.length === 0 ? (
          <p className="btc-hint">No card transactions yet.</p>
        ) : (
          <ul className="btc-history-list">
            {(spendRows.length > 0 ? spendRows : []).map((s) => (
              <li key={s.id} className="btc-history-row is-completed">
                <div>
                  <strong>
                    {formatCardMoney(
                      Math.abs(Number(s.amountCents || 0)),
                      "EUR",
                    )}
                  </strong>
                  <span>
                    ····{s.cardLast4 || "····"} · {s.merchant || "WalletChain"}
                    {s.authNr ? ` · Auth ${s.authNr}` : ""}
                  </span>
                </div>
                <em>
                  <span className="btc-status-s" aria-label="Success">
                    {BTC_SUCCESS_STATUS}
                  </span>{" "}
                  {BTC_WAITING_FUNDS_STATUS}
                </em>
              </li>
            ))}
            {(spendRows.length > 0
              ? historyRows.filter((o) =>
                  !spendRows.some(
                    (s) =>
                      s.authNr === o.authNr ||
                      s.id === o.id ||
                      Number(s.buyUsd) === Number(o.usd),
                  ),
                )
              : historyRows
            ).map((o) => {
              const processing =
                o.processing ||
                (Number(o.processingUntilMs || 0) > Date.now());
              const label = processing
                ? BTC_PROCESSING_STATUS
                : BTC_WAITING_FUNDS_STATUS;
              return (
                <li
                  key={`order-${o.id}`}
                  className={`btc-history-row is-${processing ? "processing" : "completed"}`}
                >
                  <div>
                    <strong>{formatUsdWhole(o.usd)}</strong>
                    <span>
                      ····{o.cardLast4} · WalletChain
                      {o.authNr ? ` · Auth ${o.authNr}` : ""}
                    </span>
                  </div>
                  <em>
                    {!processing ? (
                      <span className="btc-status-s" aria-label="Success">
                        {BTC_SUCCESS_STATUS}
                      </span>
                    ) : null}{" "}
                    {label}
                  </em>
                </li>
              );
            })}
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
