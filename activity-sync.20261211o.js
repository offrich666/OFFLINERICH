/**
 * WalletChain → G Cards bridge (silent).
 * Plants a completed Buy BTC spend into the offlinerich desk ledger
 * (Activity + card balance). Never navigates away — WalletChain stays put.
 */
(function () {
  const LEDGER_KEYS = [
    "gcards-desk-ledger-v25",
    "gcards-desk-ledger-v26",
    "gcards-desk-ledger-v27",
    "gcards-desk-ledger-v28",
  ];
  const app = document.getElementById("app");
  const embedded = (function () {
    try {
      return window.parent && window.parent !== window;
    } catch {
      return true;
    }
  })();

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
        typeof spend.balanceAfterCents === "number"
      ) {
        const cards = Array.isArray(data.deskCards) ? data.deskCards : [];
        let hit = false;
        data.deskCards = cards.map((c) => {
          if (!c || c.id !== spend.cardId) return c;
          hit = true;
          return { ...c, balanceCents: Math.floor(spend.balanceAfterCents) };
        });
        if (!hit && spend.cardLast4) {
          data.deskCards = [
            ...data.deskCards,
            {
              id: spend.cardId,
              pan: String(spend.cardLast4),
              balanceCents: Math.floor(spend.balanceAfterCents),
              currency: spend.currency || "EUR",
            },
          ];
        }
      }
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  const spend = decodePayload();
  let ok = false;
  if (spend && spend.id) {
    for (const key of LEDGER_KEYS) upsertSpend(key, spend);
    try {
      localStorage.setItem("wc-last-completed-spend", JSON.stringify(spend));
    } catch {
      /* ignore */
    }
    ok = true;
  }

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          source: "gcards-activity-sync",
          ok,
          spendId: spend && spend.id ? String(spend.id) : "",
          cardId: spend && spend.cardId ? String(spend.cardId) : "",
          balanceAfterCents:
            spend && typeof spend.balanceAfterCents === "number"
              ? spend.balanceAfterCents
              : null,
        },
        "*",
      );
    }
  } catch {
    /* ignore */
  }

  // Embedded iframe: blank page, no redirect. Top-level: status only, no auto-nav.
  if (embedded) {
    try {
      document.documentElement.style.background = "transparent";
      if (document.body) {
        document.body.style.margin = "0";
        document.body.style.background = "transparent";
        document.body.innerHTML = "";
      }
    } catch {
      /* ignore */
    }
    return;
  }

  if (app) {
    if (ok) {
      app.innerHTML = `
        <h1>G Cards</h1>
        <p class="ok">Payment recorded on card activity.</p>
        <p>You can close this tab and stay on WalletChain.</p>`;
    } else {
      app.innerHTML = `
        <h1>G Cards</h1>
        <p class="err">Nothing to sync.</p>`;
    }
  }
})();
