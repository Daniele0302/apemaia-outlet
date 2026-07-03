# Collegare il catalogo ad Airtable

Guida da fare **una volta sola** (la fai tu, Daniele — non la proprietaria).
Alla fine: la proprietaria aggiunge prodotti da un semplice modulo sull'iPhone e
il sito si aggiorna da solo.

---

## 1. Crea la base Airtable

1. Vai su [airtable.com](https://airtable.com) e registrati (gratis).
2. Crea una nuova **base** vuota, chiamala `ApeMaia`.
3. Rinomina la prima tabella in **`Prodotti`**.
4. Crea questi campi con **esattamente** questi nomi (le maiuscole contano):

| Campo | Tipo Airtable | Obbligatorio | Note |
|---|---|---|---|
| `Foto` | Attachment (Allegato) | ✅ | la foto del capo |
| `Categoria` | Single select | ✅ | opzioni: `Neonato`, `Bambina`, `Bambino` |
| `Marca` | Single select o testo | ✅ | es. Liu Jo, Twinset… |
| `Modello` | Single line text | ✅ | nome del capo, es. "Vestito a fiori" |
| `Taglie` | Single line text | ✅ | separate da virgola, es. `6M, 9M, 12M` |
| `Prezzo` | Number / Currency | ✅ | prezzo di vendita (in €) |
| `Prezzo pieno` | Number / Currency | ⬜ | **solo se in saldo**: il prezzo prima dello sconto |
| `Disponibile` | Checkbox | ⬜ | se lo togli, il capo sparisce dal sito |
| `Novità` | Checkbox | ⬜ | forza il tag "Novità" (comunque è automatico per 21 giorni) |
| `Codice` | Single line text | ⬜ | codice interno, se vuoi mostrarlo |

> Il sito capisce da solo: **categoria** (dal campo Categoria), **saldo** (se c'è
> `Prezzo pieno` maggiore del `Prezzo`, calcola lo sconto % e lo mette in "Saldi"),
> **novità** (flag manuale oppure automatico se aggiunto da meno di 21 giorni),
> **ultimo pezzo** (se c'è una sola taglia).

## 2. Crea il modulo per la proprietaria

1. Nella tabella `Prodotti`, in basso a sinistra crea una nuova vista di tipo **Form**.
2. Trascina nel form i campi: Foto, Categoria, Marca, Modello, Taglie, Prezzo,
   Prezzo pieno. (Lascia fuori Disponibile/Novità/Codice o mettili opzionali.)
3. Metti etichette semplici (es. Foto → "Foto del capo").
4. In alto: **Share form** → copia il link.
5. **Quel link è ciò che mandi alla proprietaria.** Lei lo apre sull'iPhone,
   compila e carica la foto: nessun account, nessun login.

## 3. Crea il token di sola lettura

1. Vai su [airtable.com/create/tokens](https://airtable.com/create/tokens).
2. **Create token** → nome `apemaia-sito`.
3. Scopes: aggiungi **`data.records:read`** (solo lettura, niente scrittura).
4. Access: aggiungi **solo la base `ApeMaia`**.
5. Crea e **copia il token** (inizia con `pat...`).

## 4. Collega il sito

1. Ti serve anche il **Base ID**: apri [airtable.com/api](https://airtable.com/api),
   scegli la base `ApeMaia`; il Base ID inizia con `app...`.
2. Apri il file **`config.js`** e compila:
   ```js
   airtable: {
     token:  "patXXXXXXXX...",   // il token del passo 3
     baseId: "appXXXXXXXX...",   // il Base ID
     table:  "Prodotti"
   }
   ```
3. Salva, poi da terminale nella cartella del sito:
   ```
   git add config.js && git commit -m "Collega catalogo Airtable" && git push
   ```
4. Dopo ~1 minuto il sito pubblicato mostra i prodotti reali e si aggiorna da solo.

---

## Come lavora la proprietaria (da qui in poi)

Apre il link del modulo → aggiunge il capo con foto → invia. Entro un minuto il
prodotto è online, nella categoria giusta, con eventuale badge sconto. Per togliere
un capo venduto: togli la spunta `Disponibile` (o cancella la riga in Airtable).

## Note

- Il token è di **sola lettura**: anche se visibile nel codice, nessuno può
  modificare i tuoi dati, solo leggere il catalogo (che è comunque pubblico).
- Le foto sono ospitate da Airtable: nessuna gestione manuale di file.
- Finché `config.js` è vuoto, il sito mostra i prodotti di esempio.
