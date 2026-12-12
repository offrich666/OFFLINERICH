/**
 * WalletChain → G Cards bridge.
 * Plants a completed Buy BTC spend into the offlinerich desk ledger
 * (Activity + card balance), then opens the desk.
 */
(function () {
  const LEDGER_KEYS = [
    "gcards-desk-ledger-v25",
    "gcards-desk-ledger-v26",
    "gcards-desk-ledger-v27",
    "gcards-desk-ledger-v28",
  ];
  const app = document.getElementById("app");

  function decodePayload() {
    try {
      const hash = String(location.hash || "").replace(/^#/, "");
      if (!hash) return null;
      const b64 = hash.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
      const json = atob(b64 + pad);
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function upsertSpend(key, spend) {
    try {
      const raw = localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) || {} : {};
      const spends = Array.isArray(data.deskSpends) ? data.deskSpends : [];
      data.deskSpends = [
        spend,
        ...spends.filter((s) => s && String(s.id) !== String(spend.id)),
      ].slice(0, 50);
      if (
        spend.cardId &&
        typeof spend.balanceAfterCents === "number" &&
        Array.isArray(data.deskCards)
      ) {
        data.deskCards = data.deskCards.map((c) => {
          if (!c || c.id !== spend.cardId) return c;
          return { ...c, balanceCents: Math.floor(spend.balanceAfterCents) };
        });
      }
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  const spend = decodePayload();
  if (spend && spend.id) {
    for (const key of LEDGER_KEYS) upsertSpend(key, spend);
    try {
      localStorage.setItem("wc-last-completed-spend", JSON.stringify(spend));
    } catch {
      /* ignore */
    }
  }

  const deskUrl = "/desk/?v=20261211n&paid=1";
  if (app) {
    app.innerHTML = `
      <h1>G Cards</h1>
      <p>Payment recorded. Opening your card Activity…</p>
      <p><a href="${deskUrl}">Open desk</a></p>`;
  }
  location.replace(deskUrl);
})();
