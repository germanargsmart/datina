"""Prueba del índice de supermercados (scripts/sepa_indice.py), sin red y sin la captura: unas semanas de juguete con aumentos conocidos."""
import csv
import sys
import tempfile
from pathlib import Path

import duckdb
import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sepa_indice as si  # noqa: E402

fallas = []


def ver(que, bien):
    print(("bien   " if bien else "FALLA  ") + que)
    if not bien:
        fallas.append(que)


CASOS = {"TOMATE REDONDO X KG": "01.1.7", "DETERGENTE PLUS CREMOSO LIMON": "x", "GUANTES DE LATEX MEDIA NARANJA": "x", "SACACORCHO MANGO ERGONOMICO": "x",
         "TOSTADORA DIGITAL 2 PANES": "x", "ATUN EN ACEITE LOMITOS": None, "ACEITE GIRASOL 900 ML": "01.1.5", "ACEITE ELAION 10W 40": "x", "AGUA MICELAR 200 ML": "x",
         "AGUA MINERAL 1 5 L": "01.2.2", "TAPA DE ASADO X KG": "01.1.2", "TAPA EMPANADA CRIOLLA": "01.1.1", "QUESO CREMA LIGHT": "01.1.4", "ALIMENTO PERROS CARNE": "x",
         "MEDALLON VEGANO CHOCLO": None, "COCA COLA 2 25 L": "01.2.2", "VINO TINTO MALBEC": "02.1", "LIRA ACEITE GIRASOL": None, "LUCCHETTI FIDEOS 500G": "01.1.1",
         "CREMA DENTAL MENTA": "x", "YERBA MATE 1 KG": "01.2.1", "JUGO NARANJA 1 L": "01.2.2", "MANZANA ROJA X KG": "01.1.6", "SAL FINA 500 GR": "01.1.9"}
for d, c in CASOS.items():
    ver(f"{d}: {c}", si.clase_de(d) == c)

with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    # 8 panes con código de barras en dos cadenas y 8 carnes con código propio en una. El pan sube 2% en la cadena 1 y 4% en la 2, la carne 10%
    lugares = [("02", None), ("06", "gba"), ("06", "resto")]
    dias = [f"2026-12-{d:02d}" for d in range(7, 21)]
    for d in dias:
        seg = d >= "2026-12-14"
        pr, de = [], []
        for co, n, sube in [("1", 1, .02), ("2", 3, .04)]:
            for k in range(8):
                de.append((co, f"77{k}", True, f"PAN LACTAL {k}"))
                # el 777 deja de venderse, y el 776 pasa de 100 a 1000: un error de carga. Ninguno de los dos tiene que mover el índice
                if k == 7 and seg:
                    continue
                v = 100 * (10 if k == 6 and seg else 1 + sube * seg)
                pr += [(co, "1", c, z, f"77{k}", True, v, n) for c, z in lugares]
        # el mismo pan con 30 códigos en la cadena 1, que sube 50%: cuenta como uno solo
        for k in range(30):
            de.append(("1", f"88{k}", True, "PAN REPETIDO"))
            pr += [("1", "1", c, z, f"88{k}", True, 200 * (1 + .5 * seg), 1) for c, z in lugares]
        for k in range(8):
            de.append(("1", f"5{k}", False, f"ASADO {k} X KG"))
            pr += [("1", "1", c, z, f"5{k}", False, 1000 * (1 + .1 * seg), 1) for c, z in lugares]
        # el mismo código propio en la otra cadena es otra cosa
        de.append(("2", "50", False, "ESCOBA"))
        pr += [("2", "1", c, z, "50", False, 1., 3) for c, z in lugares]
        x = pd.DataFrame(pr, columns=["id_comercio", "id_bandera", "codigo_indec", "zona", "id_producto", "es_ean", "precio_lista", "sucursales"])
        y = pd.DataFrame(de, columns=["id_comercio", "id_producto", "es_ean", "descripcion"])
        duckdb.sql(f"copy (select * from x) to '{(t / f'precios_{d}.parquet').as_posix()}'")
        duckdb.sql(f"copy (select * from y) to '{(t / f'productos_{d}.parquet').as_posix()}'")
    si.CATEGORIAS, si.INDICE, si.MIN_CADENAS = t / "cat.csv", t / "ind.csv", 2
    si.categorias(t.as_posix())
    cat = list(csv.DictReader(open(t / "cat.csv", encoding="utf-8")))
    ver("el código de barras va una sola vez, sin cadena, y el propio con la suya", len(cat) == 46 and {c["id_comercio"] for c in cat} == {"", "1"})
    q = si.prepara(t.as_posix())
    ss = si.semanas(q)
    ver("dos semanas enteras", [str(s) for s in ss] == ["2026-12-07", "2026-12-14"])
    v = si.variacion(q, "reg", ss[:1], ss[1:]).set_index(["lugar", "c"])
    pan = np.exp(((6 * np.log(1.02) + np.log(1.5)) / 7 + 3 * np.log(1.04)) / 4)
    ver("el pan: cada cadena con el peso de sus sucursales, sin el que falta ni el error, y el repetido una sola vez", abs(np.exp(v.r["GBA", "01.1.1"]) - pan) < 1e-9)
    ver("siete panes en la cadena 1 y seis en la 2, por lugar", v.p["Pampeana", "01.1.1"] == 13 and v.p["GBA", "01.1.1"] == 26)
    ver("la carne, 10%", abs(np.exp(v.r["GBA", "01.1.2"]) - 1.1) < 1e-9)
    w = {r: pd.Series({c: (.5 if c in ("01.1.1", "01.1.2") else 0) for c in si.CLASES}) for r in ("GBA", "Pampeana")}
    si.indice(q, w)
    f = {(r["semana"], r["tipo"], r["lugar"], r["clase_ipc"]): r for r in csv.DictReader(open(t / "ind.csv", encoding="utf-8"))}
    ver("la primera semana es 100", f["2026-12-07", "region", "GBA", "total"]["indice"] == "100.0")
    ver("el total junta las clases con su peso", abs(float(f["2026-12-14", "jurisdiccion", "06", "total"]["indice"]) - 50 * (pan + 1.1)) < 1e-3)

tabla = si.ipc()
pes, error = si.pesos(tabla)
ver("los pesos de cada región suman 1 y ninguno es cero", all(abs(p.sum() - 1) < 1e-9 and p.min() > .005 for p in pes.values()) and len(pes) == 6)
ver("con esos pesos, la división del INDEC se rehace con menos de 0,6% de error en todos los meses", all(e.abs().max() < .6 for e in error.values()))

print("\n" + ("Todo en orden." if not fallas else f"{len(fallas)} fallas"))
sys.exit(bool(fallas))
