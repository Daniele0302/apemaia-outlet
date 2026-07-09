/* ============================================================
   ApeMaia Outlet — Configurazione catalogo
   ------------------------------------------------------------
   Il sito legge i prodotti da Airtable tramite un "ponte" sicuro
   (Cloudflare Worker) che tiene il token nascosto.
   Segui la guida AIRTABLE-SETUP.md.

   Quando "catalogUrl" è compilato, il sito mostra i prodotti
   reali e si aggiorna da solo. Se è vuoto, mostra il demo.
   ============================================================ */
window.APEMAIA_CONFIG = {
  // Indirizzo del ponte Cloudflare (finisce con .workers.dev) — vedi guida
  catalogUrl: "",

  // Ricontrolla nuovi prodotti ogni N secondi (0 = disattiva)
  refreshSeconds: 60,

  // Solo per test/sviluppo: se valorizzato, legge da questo file locale
  mockUrl: ""
};
