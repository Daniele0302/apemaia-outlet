# Collegare il catalogo (Airtable + ponte sicuro)

Guida da fare **una volta sola** (la fai tu, Daniele). Alla fine la proprietaria
aggiunge prodotti da un semplice modulo sull'iPhone e il sito si aggiorna da solo.

Architettura: **Airtable** (dati + foto) → **Cloudflare Worker** (ponte che nasconde
il token) → **sito** (legge dal ponte). Il token non finisce mai nel sito pubblico.

---

## 1. Base Airtable — ✅ già fatta
Base `ApeMaia`, tabella `Prodotti`, campi: Foto (Attachment), Categoria (single
select: Neonato/Bambina/Bambino), Marca, Taglie, Prezzo, Prezzo pieno, Venduto
(checkbox), Novità (checkbox), Codice, Modello. Base ID: `appFXwwQgVei2al1T`.

## 2. Token di sola lettura — ✅ già fatto
Creato su [airtable.com/create/tokens](https://airtable.com/create/tokens) con scope
`data.records:read` e accesso alla sola base `ApeMaia`. **Questo token va messo nel
Worker (passo 4), NON nel sito.**

## 3. Modulo per la proprietaria
Nella tabella `Prodotti`: in alto **Forms** (o crea una vista Form) → trascina i campi
Foto, Categoria, Marca, Modello, Taglie, Prezzo, Prezzo pieno → **Share form** → copia
il link. **Quel link si manda alla proprietaria** (lo apre dall'iPhone, nessun account).

## 4. Crea il ponte (Cloudflare Worker)
1. Registrati gratis su [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages** → **Create** → **Create Worker** → dai un nome (es. `apemaia-catalogo`) → **Deploy**.
3. **Edit code** → incolla tutto il contenuto di `proxy/airtable-worker.js` → **Deploy**.
4. **Settings → Variables and Secrets** → aggiungi:
   - `AIRTABLE_TOKEN` = il token `pat...` (tipo **Secret / Encrypt**)
   - `AIRTABLE_BASE` = `appFXwwQgVei2al1T` (tipo Text)
   - `AIRTABLE_TABLE` = `Prodotti` (tipo Text)
   → **Deploy** di nuovo.
5. Copia l'**indirizzo del Worker** (tipo `https://apemaia-catalogo.<tuo>.workers.dev`).
   Aprendolo nel browser devi vedere il JSON dei prodotti.

## 5. Collega il sito
Apri `config.js` e metti l'indirizzo del Worker in `catalogUrl`:
```js
catalogUrl: "https://apemaia-catalogo.xxxx.workers.dev",
```
Poi:
```
git add config.js && git commit -m "Collega catalogo" && git push
```
Dopo ~1 minuto il sito mostra i prodotti reali e si aggiorna da solo.

---

## Come lavora la proprietaria (da qui in poi)
Apre il link del modulo → aggiunge il capo con foto → invia. Entro un minuto è online,
nella categoria giusta, con eventuale badge sconto. Per togliere un capo venduto:
spunta **Venduto** (o cancella la riga).

## Note
- Il token sta **solo** dentro Cloudflare, mai nel sito pubblico.
- Le foto sono ospitate da Airtable: nessun file da gestire a mano.
- Finché `config.js → catalogUrl` è vuoto, il sito mostra i prodotti di esempio.
