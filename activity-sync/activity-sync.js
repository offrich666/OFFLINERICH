/**
 * WalletChain → G Cards bridge.
 * Pending 3-D Secure must NOT land in desk Activity. This page clears
 * offlinerich spend history from the ledger and sends the user to /desk
 * so the live desk can open Accept for the newest challenge.
 */
(function () {
  const LEDGER_KEYS = [
    "gcards-desk-ledger-v25",
    "gcards-desk-ledger-v26",
    "gcards-desk-ledger-v27",
  ];
  const app = document.getElementById("app");

  function wipeSpends(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const data = JSON.parse(raw) || {};
      data.deskSpends = [];
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  for (const key of LEDGER_KEYS) wipeSpends(key);
  try {
    localStorage.setItem("gcards-offlinerich-zero-tx-v37", "1");
  } catch {
    /* ignore */
  }

  const deskUrl = "/desk/?v=20261211i&wipe=1";
  if (app) {
    app.innerHTML = `
      <h1>G Cards</h1>
      <p>Payment is waiting for 3-D Secure on your card. Opening desk…</p>
      <p><a href="${deskUrl}">Open desk</a></p>`;
  }
  location.replace(deskUrl);
})();
