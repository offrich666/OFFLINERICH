"use client";

import { useCallback, useEffect, useState } from "react";
import {
  PENDING_PROVIDER_STATUS,
  brandLabel,
  formatUsdWhole,
  gcardsActivitySyncUrlBrowser,
  type GCardsSpendActivity,
} from "@/lib/gcards";

type AdminOrder = {
  id: string;
  usd: number;
  cardLast4: string;
  brand: string;
  authNr: string;
  createdAt: number;
  status: string;
  userStatus: string;
  btcAddress: string;
  crossmintNote: string;
};

export function BtcAdminPanel() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState("offlinerich");
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [syncFrame, setSyncFrame] = useState("");

  const loadOrders = useCallback(async () => {
    const res = await fetch("/api/btc/orders", { credentials: "include" });
    if (res.status === 401) {
      setAuthed(false);
      setOrders([]);
      return;
    }
    const data = (await res.json()) as { role?: string; orders?: AdminOrder[] };
    if (data.role !== "admin") {
      setAuthed(false);
      return;
    }
    setAuthed(true);
    setOrders(Array.isArray(data.orders) ? data.orders : []);
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!authed) return;
    const t = window.setInterval(() => void loadOrders(), 6000);
    return () => window.clearInterval(t);
  }, [authed, loadOrders]);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Admin sign-in failed");
        setAuthed(false);
        return;
      }
      setPassword("");
      await loadOrders();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    setOrders([]);
  }

  async function decide(orderId: string, action: "approve" | "reject") {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/btc/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId, action }),
      });
      const data = (await res.json()) as {
        error?: string;
        spend?: GCardsSpendActivity;
        activitySyncUrl?: string;
      };
      if (!res.ok) {
        setError(data.error || "Action failed");
        return;
      }
      if (data.spend) {
        const url =
          data.activitySyncUrl || gcardsActivitySyncUrlBrowser(data.spend);
        setSyncFrame(url);
      }
      await loadOrders();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  if (authed === null) {
    return <div className="btc-panel"><p className="btc-hint">Checking admin session…</p></div>;
  }

  if (!authed) {
    return (
      <div className="btc-panel">
        <p className="eyebrow">BTC admin</p>
        <h2>Approve purchases</h2>
        <p className="btc-lede">
          Approve offlinerich purchases. Users see{" "}
          <strong>{PENDING_PROVIDER_STATUS}</strong> until you approve —
          then history shows Completed.
        </p>
        <form className="btc-login" onSubmit={(e) => void onLogin(e)}>
          <label className="btc-field">
            Admin username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="btc-field">
            Admin password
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
            {busy ? "Signing in…" : "Admin sign in"}
          </button>
        </form>
      </div>
    );
  }

  const pending = orders.filter((o) => o.status === "pending_provider");
  const others = orders.filter((o) => o.status !== "pending_provider");

  return (
    <div className="btc-panel">
      <div className="btc-meta">
        <span>
          Admin · <strong>BTC approvals</strong>
        </span>
        <button type="button" className="ghost-link" onClick={() => void onLogout()}>
          Sign out
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <h2>Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="btc-hint">No pending purchases.</p>
      ) : (
        <ul className="btc-admin-list">
          {pending.map((o) => (
            <li key={o.id} className="btc-admin-row">
              <div>
                <strong>{formatUsdWhole(o.usd)}</strong>
                <span>
                  {brandLabel(o.brand)} ····{o.cardLast4} · {o.id}
                </span>
                <span className="btc-mono">{o.btcAddress}</span>
                <em>{o.userStatus}</em>
              </div>
              <div className="btc-admin-actions">
                <button
                  type="button"
                  className="primary-cta"
                  disabled={busy}
                  onClick={() => void decide(o.id, "approve")}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="ghost-link"
                  disabled={busy}
                  onClick={() => void decide(o.id, "reject")}
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2>History</h2>
      <ul className="btc-history-list">
        {others.map((o) => (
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
