/**
 * Activity-only ingest for WalletChain → G Cards EU desk History.
 * Expects base64url JSON spend payload in location.hash (no buy UI).
 */
(function () {
  const LEDGER_KEY = "gcards-desk-ledger-v25";
  const USERNAME = "offlinerich";
  const app = document.getElementById("app");

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
    );
  }

  function decodePayload(raw) {
    const cleaned = String(raw || "").replace(/^#/, "").trim();
    if (!cleaned) return null;
    const b64 = cleaned.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const json = atob(b64 + pad);
    return JSON.parse(json);
  }

  function readLedger() {
    try {
      return JSON.parse(localStorage.getItem(LEDGER_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function writeLedger(data) {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(data));
  }

  function normalizeSpend(row) {
    if (!row || typeof row !== "object") return null;
    const amountCents = Math.abs(Number(row.amountCents));
    if (!Number.isFinite(amountCents) || amountCents <= 0) return null;
    const merchant = String(row.merchant || "").trim();
    if (!merchant) return null;
    const username = String(row.username || USERNAME).trim() || USERNAME;
    if (username.toLowerCase() !== USERNAME) return null;
    return {
      id: String(row.id || `spend-${Date.now()}`),
      when: String(row.when || ""),
      whenIso: String(row.whenIso || row.createdAt || new Date().toISOString()),
      merchant,
      amountCents,
      kind: String(row.kind || "purchase"),
      cardId: String(row.cardId || ""),
      cardLast4: String(row.cardLast4 || "").replace(/\D/g, "").slice(-4),
      network: String(row.network || "card"),
      status: String(row.status || "Completed"),
      gateway: String(row.gateway || "WalletChain · G Cards EU"),
      authNr: String(row.authNr || "").replace(/\D/g, "").slice(0, 12),
      threeDs: String(row.threeDs || "frictionless"),
      paymentId: String(row.paymentId || ""),
      orderNr: String(row.orderNr || ""),
      username: USERNAME,
      asset: String(row.asset || "BTC"),
      buyUsd: Number(row.buyUsd) || undefined,
      createdAt: Number(row.createdAt) || Date.now(),
      source: String(row.source || "walletchain"),
    };
  }

  try {
    const spend = normalizeSpend(decodePayload(location.hash));
    if (!spend) {
      app.innerHTML = `
        <h1>Activity sync</h1>
        <div class="err">No valid offlinerich spend payload in the URL.</div>
        <p>Open this page from WalletChain after a Buy BTC payment.</p>
        <p><a href="/desk">Back to desk</a></p>`;
      return;
    }

    const ledger = readLedger();
    const spends = Array.isArray(ledger.deskSpends) ? ledger.deskSpends : [];
    const withoutDup = spends.filter((s) => String(s && s.id) !== spend.id);
    writeLedger({
      deskCards: Array.isArray(ledger.deskCards) ? ledger.deskCards : [],
      deskBalanceCents:
        typeof ledger.deskBalanceCents === "number" ? ledger.deskBalanceCents : 0,
      deskBalanceSeeded:
        typeof ledger.deskBalanceSeeded === "boolean" ? ledger.deskBalanceSeeded : true,
      deskDeposits: Array.isArray(ledger.deskDeposits) ? ledger.deskDeposits : [],
      deskSpends: [spend, ...withoutDup],
      deskTransfers: Array.isArray(ledger.deskTransfers) ? ledger.deskTransfers : [],
    });

    app.innerHTML = `
      <h1>Activity sync</h1>
      <div class="ok" role="status">Registered to offlinerich card activity</div>
      <p>
        <strong>${esc(spend.merchant)}</strong><br />
        ····${esc(spend.cardLast4)} · Auth <code>${esc(spend.authNr)}</code><br />
        Order <code>${esc(spend.orderNr || spend.id)}</code>
      </p>
      <p>This entry is now in desk History for username <strong>${esc(USERNAME)}</strong>.</p>
      <p><a href="/desk">Open desk</a></p>`;
  } catch (err) {
    app.innerHTML = `
      <h1>Activity sync</h1>
      <div class="err">Could not sync activity.</div>
      <p>${esc(err && err.message ? err.message : "Unknown error")}</p>
      <p><a href="/desk">Back to desk</a></p>`;
  }
})();
