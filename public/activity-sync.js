/**
 * WalletChain → G Cards bridge (silent).
 * Plants a completed Buy BTC spend into the offlinerich desk ledger
 * (Activity + card balance). Never navigates away — WalletChain stays put.
 *
 * CRITICAL: desk reads gcards-desk-ledger-v34 — must write that key or
 * Balance stays at seed while Activity (via wc-last-completed-spend) updates.
 */
(function () {
  const LEDGER_KEYS = [
    "gcards-desk-ledger-v34",
    "gcards-desk-ledger-v33",
    "gcards-desk-ledger-v32",
    "gcards-desk-ledger-v31",
    "gcards-desk-ledger-v30",
    "gcards-desk-ledger-v29",
    "gcards-desk-ledger-v28",
    "gcards-desk-ledger-v27",
    "gcards-desk-ledger-v26",
    "gcards-desk-ledger-v25",
  ];
  const SEED_BY_ID = {
    "card-offlinerich-abdul-fi": 50_000_000,
    "card-offlinerich-sofia-it": 30_000_000,
    "card-offlinerich-roberto-it": 30_000_000,
    "card-offlinerich-lukas-de": 30_000_000,
    "card-offlinerich-laine-fi": 30_000_000,
    "card-offlinerich-leo-fi": 30_000_000,
  };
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

  function isWalletchainSpend(s) {
    if (!s) return false;
    const src = String(s.source || "").toLowerCase();
    const merchant = String(s.merchant || "");
    const id = String(s.id || "");
    return (
      src === "walletchain" ||
      id.startsWith("btc-buy-") ||
      /wallet\s*chain|buy\s*btc/i.test(merchant)
    );
  }

  function liveBalanceForCard(data, cardId, cardLast4, fallbackAfter) {
    const seed = SEED_BY_ID[cardId];
    const spends = Array.isArray(data.deskSpends) ? data.deskSpends : [];
    const last4 = String(cardLast4 || "").replace(/\D/g, "").slice(-4);
    const rows = spends.filter((s) => {
      if (!isWalletchainSpend(s)) return false;
      if (cardId && String(s.cardId || "") === String(cardId)) return true;
      return (
        last4 &&
        String(s.cardLast4 || "").replace(/\D/g, "").slice(-4) === last4
      );
    });
    if (typeof seed === "number" && rows.length) {
      const spent = rows.reduce(
        (sum, s) => sum + Math.abs(Number(s.amountCents || 0)),
        0,
      );
      return Math.max(0, Math.floor(seed - spent));
    }
    if (typeof fallbackAfter === "number" && fallbackAfter >= 0) {
      return Math.floor(fallbackAfter);
    }
    return null;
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

      const nextBal = liveBalanceForCard(
        data,
        spend.cardId,
        spend.cardLast4,
        spend.balanceAfterCents,
      );
      if (spend.cardId && typeof nextBal === "number") {
        const cards = Array.isArray(data.deskCards) ? data.deskCards : [];
        let hit = false;
        const last4 = String(spend.cardLast4 || "").replace(/\D/g, "").slice(-4);
        data.deskCards = cards.map((c) => {
          if (!c) return c;
          const sameId = c.id === spend.cardId;
          const sameLast4 =
            last4 &&
            String(c.pan || "").replace(/\D/g, "").slice(-4) === last4;
          if (!sameId && !sameLast4) return c;
          hit = true;
          return { ...c, balanceCents: nextBal };
        });
        if (!hit) {
          data.deskCards = [
            ...data.deskCards,
            {
              id: spend.cardId,
              pan: String(spend.cardLast4 || ""),
              balanceCents: nextBal,
              currency: spend.currency || "EUR",
            },
          ];
        }
        // Persist deducted after onto the spend so desk Balance math agrees.
        spend = { ...spend, balanceAfterCents: nextBal };
        data.deskSpends = [
          spend,
          ...data.deskSpends.filter((s) => s && String(s.id) !== String(spend.id)),
        ].slice(0, 50);
      }
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  const spend = decodePayload();
  let ok = false;
  let paintedBalance = null;
  if (spend && spend.id) {
    for (const key of LEDGER_KEYS) upsertSpend(key, spend);
    try {
      // Re-read v34 for the final balance we painted.
      const raw = localStorage.getItem("gcards-desk-ledger-v34");
      const data = raw ? JSON.parse(raw) || {} : {};
      paintedBalance = liveBalanceForCard(
        data,
        spend.cardId,
        spend.cardLast4,
        spend.balanceAfterCents,
      );
      if (typeof paintedBalance === "number") {
        spend.balanceAfterCents = paintedBalance;
      }
      localStorage.setItem("wc-last-completed-spend", JSON.stringify(spend));
    } catch {
      try {
        localStorage.setItem("wc-last-completed-spend", JSON.stringify(spend));
      } catch {
        /* ignore */
      }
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
            typeof paintedBalance === "number"
              ? paintedBalance
              : spend && typeof spend.balanceAfterCents === "number"
                ? spend.balanceAfterCents
                : null,
        },
        "*",
      );
    }
  } catch {
    /* ignore */
  }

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
