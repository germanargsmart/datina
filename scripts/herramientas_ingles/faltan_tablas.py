"""Todas las columnas y los valores sin inglés de las tablas de una página (lo mismo que _tablas de scripts/ingles.py, sin el corte).
Uso: python scripts/herramientas_ingles/faltan_tablas.py PAGINA SALIDA.json. Cada tabla va con su ficha, como en el armado: "columnas_ficha" y
"tal_cual" de textos.json valen por ficha."""
import csv
import json
import re
import sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts"))
import ingles  # noqa: E402
pid = sys.argv[1]
T = json.loads((RAIZ / "scripts/en/textos.json").read_text(encoding="utf-8"))
h = (RAIZ / "sitio" / f"{pid}.html").read_text(encoding="utf-8")
pares = sorted({(fid, n) for fid, cuerpo in re.findall(r'<article class="ficha[^"]*" id="([\w-]+)">(.*?)</article>', h, re.S)
                for pie in re.findall(r'<div class="pie">(.*?)</div>', cuerpo, re.S) for n in re.findall(r'href="datos/(\w+)\.csv"', pie)})
cols, vals = {}, {}
for fid, n in pares:
    tal_cual = set(T.get("tal_cual", {}).get(fid, []))
    with open(RAIZ / "sitio" / "datos" / f"{n}.csv", encoding="utf-8", newline="") as f:
        filas = list(csv.reader(f))
    cab = filas[0]
    for c in cab:
        if c == "codigo_indec" and "territorio" in cab:
            continue
        if not ingles._columna_en(c, T) and c not in T["columnas_ficha"].get(fid, {}):
            cols.setdefault(c, set()).add(n)
    for i, c in enumerate(cab):
        if c in ingles._NOMBRES or c in tal_cual or (c == "codigo_indec" and "territorio" in cab) or (c in ingles._CLAVE_CON_NOMBRE and c + "_nombre" in cab):
            continue
        for fila in filas[1:]:
            v = fila[i] if i < len(fila) else ""
            dic = "nacionalidades" if c == "nacionalidad" else "valores"
            if not v or re.fullmatch(r"[\d\s.,;:/+−-]*|-?\d+(\.\d+)?(e-?\d+)?|[1-4]T\d{4}|[12]S\d{4}", v) or v in T[dic]:
                continue
            if ingles._TRAMOS.fullmatch(v) or c == "provincias" or (c == "espacios" and all(x in T["valores"] for x in ingles._sep_y(v))):
                continue
            vals.setdefault(v, set()).add(f"{fid}: {n}.{c}")
out = {"tablas": sorted({n for _, n in pares}), "columnas": {c: sorted(t) for c, t in cols.items()},
       "valores": {v: sorted(t) for v, t in sorted(vals.items())}}
Path(sys.argv[2]).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(cols), "columnas,", len(vals), "valores")
