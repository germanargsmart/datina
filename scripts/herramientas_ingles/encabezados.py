"""El encabezado en inglés que daría EN.col a cada columna de las tablas de cada ficha (columnas_ficha, columnas o patrones)."""
import csv
import json
import re
import sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]
T = json.loads((RAIZ / "scripts/en/textos.json").read_text(encoding="utf-8"))
for pid in sys.argv[1:]:
    h = (RAIZ / "sitio" / f"{pid}.html").read_text(encoding="utf-8")
    for fid, cuerpo in re.findall(r'<article class="ficha[^"]*" id="([\w-]+)">(.*?)</article>', h, re.S):
        tablas = sorted(set(re.findall(r'href="datos/(\w+)\.csv"', cuerpo)))
        for n in tablas:
            with open(RAIZ / "sitio" / "datos" / f"{n}.csv", encoding="utf-8", newline="") as f:
                cab = next(csv.reader(f))
            for c in cab:
                if c in ("codigo_indec", "territorio"):
                    continue
                if c in T["columnas_ficha"].get(fid, {}):
                    en, de = T["columnas_ficha"][fid][c], "ficha"
                elif c in T["columnas"]:
                    en, de = T["columnas"][c], "general"
                else:
                    en, de = next((re.sub(f"^(?:{p})$", e, c) for p, e in T["columnas_patrones"] if re.fullmatch(p, c)), "?"), "patrón"
                print(f"{pid}\t{fid}\t{n}\t{c}\t{de}\t{en}")
