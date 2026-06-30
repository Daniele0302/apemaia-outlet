# Pipeline foto → catalogo Shopify · ApeMaia Outlet

Trasforma le tue foto prodotto (sfondo bianco, stile Galleria Graffiti) + un
semplice foglio Google in un file **CSV pronto da importare in Shopify**.
Aggiungi una riga al foglio + butti la foto nella cartella → reimporti e il
prodotto è online.

---

## Perché serve un foglio (e non bastano le foto)

Una foto non contiene prezzo, taglie, SKU e disponibilità. Quindi serve **una
fonte** che colleghi `foto ↔ dati`. Questa fonte è il foglio catalogo. Una
volta organizzate le foto con una regola di nomi, tutto il resto è automatico.

---

## 1) Convenzione nomi foto

Metti tutte le foto nella cartella `foto/` (o una cartella tua) nominate con
lo **SKU** del prodotto:

```
162049.jpg        →  foto principale
162049_2.jpg      →  seconda foto
162049_3.jpg      →  terza foto ...
```

Estensioni ammesse: `.jpg .jpeg .png .webp`. È l'unico passaggio manuale, da
fare una volta. (Posso aiutarti ad accedere alla cartella Google Drive per
elencare/rinominare le foto in blocco.)

## 2) Compila il foglio catalogo

Apri `catalogo-template.csv` in Google Sheets (o Excel). Una riga per prodotto:

| colonna | significato | esempio |
|---|---|---|
| `sku` | codice prodotto (= nome base delle foto) | `162049` |
| `brand` | marca | `Stone Island` |
| `nome` | nome prodotto | `T-shirt maniche corte` |
| `categoria` | Neonato / Bambina / Bambino | `Bambino` |
| `taglie` | taglie separate da virgola | `4A,6A,8A,10A` |
| `prezzo` | prezzo di vendita | `29.00` |
| `prezzo_listino` | prezzo pieno (barrato) | `49.00` |
| `quantita` | pezzi disponibili per taglia | `1` |
| `descrizione` | descrizione prodotto | `T-shirt in cotone...` |
| `tags` | etichette separate da spazio | `saldi novita` |

Quando hai finito: **File → Scarica → CSV** e salvalo come `catalogo.csv`.

## 3) Genera il CSV per Shopify

```bash
cd apemaia-outlet/pipeline
python3 build_shopify_csv.py --catalogo catalogo.csv --foto foto \
    --image-base-url https://TUO-HOST/foto
```

Crea `shopify-products.csv` e segnala i prodotti senza foto.

### Le immagini (importante)
In fase di import Shopify vuole un **URL pubblico** per ogni foto. Tre strade:
1. **App Matrixify** (consigliata): importa le foto da una cartella Google
   Drive condivisa o da uno ZIP, senza bisogno di URL. Lascia il valore di
   default di `--image-base-url`.
2. **Shopify Files**: carichi le foto in *Contenuti → File*, ottieni gli URL
   CDN e usi quelli come `--image-base-url`.
3. **Hosting/CDN tuo**: metti le foto online e usa quell'indirizzo.

## 4) Importa in Shopify

Shopify admin → **Prodotti → Importa** → carica `shopify-products.csv`.
(Con Matrixify: app Matrixify → Import → carica CSV + cartella foto.)

---

## Esempio già pronto

In questa cartella trovi un esempio funzionante:
- `catalogo-template.csv` — 6 prodotti di esempio
- `foto/` — foto placeholder nominate per SKU
- `shopify-products.csv` — output generato (eseguendo lo script)

Provalo:
```bash
python3 build_shopify_csv.py
```

> Nota: i file in `foto/` sono placeholder vuoti solo per dimostrare
> l'abbinamento. Sostituiscili con le tue foto reali.
