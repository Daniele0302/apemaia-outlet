/* ============================================================
   ApeMaia Outlet — Configurazione catalogo
   ------------------------------------------------------------
   Qui colleghi il sito alla base Airtable dove la proprietaria
   inserisce i prodotti. Segui la guida AIRTABLE-SETUP.md.

   Quando i 3 valori qui sotto sono compilati, il sito mostra i
   prodotti reali da Airtable e si aggiorna da solo.
   Se sono vuoti, il sito mostra i prodotti di esempio (demo).
   ============================================================ */
window.APEMAIA_CONFIG = {
  airtable: {
    token:  "",          // Personal Access Token di SOLA LETTURA (data.records:read) — vedi guida
    baseId: "",          // ID della base, es. "appXXXXXXXXXXXXXX"
    table:  "Prodotti"   // nome della tabella (lascia "Prodotti")
  },

  // Ricontrolla nuovi prodotti ogni N secondi (0 = disattiva)
  refreshSeconds: 60,

  // Solo per test/sviluppo: se valorizzato, legge da questo file invece che da Airtable
  mockUrl: ""
};
