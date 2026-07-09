/*
  ApeMaia Outlet — Ponte sicuro Airtable → sito (Cloudflare Worker)
  --------------------------------------------------------------
  Tiene il token Airtable NASCOSTO. Il sito chiama questo Worker,
  il Worker chiama Airtable e restituisce l'elenco prodotti.

  Variabili da impostare nel Worker (Settings → Variables and Secrets):
    - AIRTABLE_TOKEN : il token di sola lettura        (tipo: Secret)
    - AIRTABLE_BASE  : appFXwwQgVei2al1T                (tipo: Text)
    - AIRTABLE_TABLE : Prodotti                         (tipo: Text)
*/
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const base = env.AIRTABLE_BASE;
    const table = env.AIRTABLE_TABLE || "Prodotti";
    const url = `https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}?pageSize=100`;

    try {
      const r = await fetch(url, { headers: { Authorization: `Bearer ${env.AIRTABLE_TOKEN}` } });
      const body = await r.text();
      return new Response(body, {
        status: r.status,
        headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=30" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), {
        status: 502,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
