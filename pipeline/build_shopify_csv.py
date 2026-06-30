#!/usr/bin/env python3
"""
ApeMaia Outlet — Generatore CSV per import Shopify.

Legge un catalogo semplice (una riga per prodotto) + una cartella di foto
nominate per SKU, e produce un CSV pronto da importare in Shopify
(una riga per variante/taglia + righe extra per le foto aggiuntive).

USO:
    python3 build_shopify_csv.py

    # oppure con percorsi/host personalizzati:
    python3 build_shopify_csv.py --catalogo catalogo.csv --foto foto \\
        --out shopify-products.csv --image-base-url https://tuo-host.com/foto

CONVENZIONE NOMI FOTO (nella cartella --foto):
    <SKU>.jpg          -> foto principale del prodotto
    <SKU>_2.jpg        -> seconda foto
    <SKU>_3.jpg ...    -> foto successive
    Es. per lo SKU 162049:  162049.jpg, 162049_2.jpg, 162049_3.jpg
    Estensioni accettate: .jpg .jpeg .png .webp

NOTE IMMAGINI:
    Shopify in fase di import vuole un URL pubblico per ogni foto.
    Imposta --image-base-url con l'indirizzo dove le foto sono raggiungibili
    pubblicamente (es. cartella Drive pubblica, Shopify Files, o un hosting).
    Il CSV conterrà:  <image-base-url>/<nomefile>
    In alternativa, l'app Matrixify permette di importare le foto da una
    cartella/zip senza URL: in quel caso lascia il valore di default.
"""

import argparse
import csv
import os
import re
import sys

# Colonne CSV richieste da Shopify (set essenziale + immagini)
SHOPIFY_COLUMNS = [
    "Handle", "Title", "Body (HTML)", "Vendor", "Product Category", "Type",
    "Tags", "Published", "Option1 Name", "Option1 Value", "Variant SKU",
    "Variant Inventory Tracker", "Variant Inventory Qty",
    "Variant Inventory Policy", "Variant Fulfillment Service",
    "Variant Price", "Variant Compare At Price", "Variant Requires Shipping",
    "Variant Taxable", "Image Src", "Image Position", "Image Alt Text",
    "Status",
]

IMG_EXTS = (".jpg", ".jpeg", ".png", ".webp")


def slugify(text):
    text = text.lower().strip()
    text = re.sub(r"[àáâãä]", "a", text)
    text = re.sub(r"[èéêë]", "e", text)
    text = re.sub(r"[ìíîï]", "i", text)
    text = re.sub(r"[òóôõö]", "o", text)
    text = re.sub(r"[ùúûü]", "u", text)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return re.sub(r"-+", "-", text).strip("-")


def find_photos(foto_dir, sku):
    """Ritorna le foto del prodotto in ordine: <sku>.<ext>, poi <sku>_N.<ext>."""
    if not os.path.isdir(foto_dir):
        return []
    found = []
    for fname in os.listdir(foto_dir):
        base, ext = os.path.splitext(fname)
        if ext.lower() not in IMG_EXTS:
            continue
        if base == sku:
            found.append((0, fname))
        else:
            m = re.fullmatch(re.escape(sku) + r"_(\d+)", base)
            if m:
                found.append((int(m.group(1)), fname))
    found.sort(key=lambda x: x[0])
    return [f for _, f in found]


def empty_row():
    return {c: "" for c in SHOPIFY_COLUMNS}


def build(catalogo, foto_dir, out, image_base_url):
    with open(catalogo, newline="", encoding="utf-8-sig") as f:
        sample = f.read(2048)
        f.seek(0)
        try:
            dialect = csv.Sniffer().sniff(sample, delimiters=",;\t")
        except csv.Error:
            dialect = csv.excel
        reader = csv.DictReader(f, dialect=dialect)
        products = [r for r in reader]

    out_rows = []
    warnings = []
    handles_seen = set()

    for p in products:
        sku = (p.get("sku") or "").strip()
        if not sku:
            continue
        brand = (p.get("brand") or "").strip()
        nome = (p.get("nome") or "").strip()
        categoria = (p.get("categoria") or "").strip()
        taglie = [t.strip() for t in (p.get("taglie") or "").split(",") if t.strip()]
        prezzo = (p.get("prezzo") or "").strip().replace(",", ".")
        listino = (p.get("prezzo_listino") or "").strip().replace(",", ".")
        qta = (p.get("quantita") or "1").strip() or "1"
        descr = (p.get("descrizione") or "").strip()
        tags = (p.get("tags") or "").strip().replace(" ", ", ")

        handle = slugify(f"{nome}-{sku}") or sku.lower()
        if handle in handles_seen:
            handle = f"{handle}-{len(handles_seen)}"
        handles_seen.add(handle)

        if not taglie:
            taglie = ["Unica"]

        photos = find_photos(foto_dir, sku)
        if not photos:
            warnings.append(f"  ⚠️  Nessuna foto trovata per SKU {sku} ({brand} {nome})")

        # Una riga per ogni variante (taglia)
        for i, taglia in enumerate(taglie):
            row = empty_row()
            row["Handle"] = handle
            row["Option1 Value"] = taglia
            row["Variant SKU"] = f"{sku}-{taglia}"
            row["Variant Inventory Tracker"] = "shopify"
            row["Variant Inventory Qty"] = qta
            row["Variant Inventory Policy"] = "deny"
            row["Variant Fulfillment Service"] = "manual"
            row["Variant Price"] = prezzo
            row["Variant Compare At Price"] = listino
            row["Variant Requires Shipping"] = "TRUE"
            row["Variant Taxable"] = "TRUE"
            if i == 0:
                row["Title"] = nome
                row["Body (HTML)"] = descr
                row["Vendor"] = brand
                row["Type"] = categoria
                row["Tags"] = tags
                row["Published"] = "TRUE"
                row["Option1 Name"] = "Taglia"
                row["Status"] = "active"
                if photos:
                    row["Image Src"] = f"{image_base_url}/{photos[0]}"
                    row["Image Position"] = "1"
                    row["Image Alt Text"] = f"{brand} {nome}"
            out_rows.append(row)

        # Righe extra per le foto aggiuntive (dalla seconda in poi)
        for pos, fname in enumerate(photos[1:], start=2):
            row = empty_row()
            row["Handle"] = handle
            row["Image Src"] = f"{image_base_url}/{fname}"
            row["Image Position"] = str(pos)
            row["Image Alt Text"] = f"{brand} {nome}"
            out_rows.append(row)

    with open(out, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=SHOPIFY_COLUMNS)
        writer.writeheader()
        writer.writerows(out_rows)

    print(f"✅ Generato {out}")
    print(f"   Prodotti: {len(products)}  ·  Righe CSV: {len(out_rows)}")
    if warnings:
        print(f"\n{len(warnings)} avvisi:")
        print("\n".join(warnings))
    else:
        print("   Tutte le foto abbinate correttamente 🐝")


def main():
    base = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser(description="Genera CSV import Shopify per ApeMaia Outlet")
    ap.add_argument("--catalogo", default=os.path.join(base, "catalogo-template.csv"))
    ap.add_argument("--foto", default=os.path.join(base, "foto"))
    ap.add_argument("--out", default=os.path.join(base, "shopify-products.csv"))
    ap.add_argument("--image-base-url", default="https://REPLACE-WITH-YOUR-IMAGE-HOST/foto")
    args = ap.parse_args()

    if not os.path.isfile(args.catalogo):
        sys.exit(f"❌ Catalogo non trovato: {args.catalogo}")
    build(args.catalogo, args.foto, args.out, args.image_base_url.rstrip("/"))


if __name__ == "__main__":
    main()
