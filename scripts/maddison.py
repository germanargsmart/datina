"""Maddison Project Database para el artículo sobre la Argentina y los países ricos (a-paises-ricos).

Se corre una vez por versión de la base (sale cada dos o tres años) y deja en datos/manual/:
- maddison_2023.csv: PBI por habitante y población de cada país y año desde 1800 (codigo, pais_maddison, region, anio,
  pbi_por_habitante, poblacion_miles), en dólares internacionales de 2011. Solo las filas con alguno de los dos datos.
- maddison_2023_regiones.csv: el PBI por habitante y la población de cada región de la base y del mundo, en los años en
  que la base da la población de la región (en los demás, sus promedios se arman con los países que haya).
- maddison_2023_fuentes.csv: los trabajos originales de cada país (codigo, pais_maddison, hoja, periodo, fuente), de sus
  dos hojas de fuentes. La base pide citarlos cuando los datos se grafican. Las notas generales van con codigo vacío.

De dónde sale: Bolt, J. y van Zanden, J. L. (2024), "Maddison style estimates of the evolution of the world economy: A new
2023 update", Journal of Economic Surveys, y Maddison Project Database 2023, DataverseNL, https://doi.org/10.34894/INZBF2,
archivo mpd2023_web.xlsx (4,9 MB). Licencia: Creative Commons Atribución 4.0 (CC BY 4.0), la misma de Datina.

Cada versión nueva es un conjunto nuevo en Dataverse, con otra dirección: por eso no va en FUENTES de 01_descargar.py,
que volvería a bajar siempre el mismo archivo. Para una versión nueva, cambiar VERSION, URL, HUELLA y SALIDA, correrlo y
revisar CONTROLES, que frenan si una cifra conocida cambió.

Uso:
    python scripts/maddison.py --cache CARPETA
CARPETA va fuera del repositorio: ahí queda el Excel para no volver a bajarlo.
"""
import argparse
import csv
import hashlib
import re
import sys
import urllib.request
from pathlib import Path

import openpyxl

RAIZ = Path(__file__).resolve().parent.parent
MANUAL = RAIZ / "datos" / "manual"
VERSION = "2023"
URL = "https://dataverse.nl/api/access/datafile/421302"
ARCHIVO = "mpd2023_web.xlsx"
HUELLA = "1480521f602fbd5df64e108867ac971caa00ed1a"  # SHA1 que publica DataverseNL, la misma del archivo bajado el 1 de diciembre de 2026
DESDE = 1800

# cifras conocidas de la base: si cambian, la versión no es la que se revisó
CONTROLES = {("ARG", 1820): 1591, ("ARG", 2011): 20003, ("ARG", 2022): 18292, ("USA", 2022): 58487, ("CHL", 2022): 22741}


def bajar(cache):
    cache.mkdir(parents=True, exist_ok=True)
    destino = cache / ARCHIVO
    if not destino.exists():
        print(f"Bajando {URL} ...")
        # el mismo User-Agent que 01_descargar.py
        req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (argentina-en-datos)"})
        with urllib.request.urlopen(req, timeout=120) as r:
            destino.write_bytes(r.read())
    huella = hashlib.sha1(destino.read_bytes()).hexdigest()
    if huella != HUELLA:
        sys.exit(f"{destino}: la huella es {huella} y se esperaba {HUELLA}. Es otro archivo: revisar la versión antes de seguir")
    return destino


def num(v):
    return "" if v is None or v == "" else f"{float(v):.4f}".rstrip("0").rstrip(".")


def escribir(ruta, columnas, filas):
    with open(ruta, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(columnas)
        w.writerows(filas)
    print(f"{ruta.relative_to(RAIZ)}: {len(filas)} filas")


def fuentes(hoja):
    """Las filas de una hoja de fuentes: un código ISO abre cada país, y debajo van sus períodos y trabajos"""
    filas, actual, nombre = [], None, None
    for f in hoja.iter_rows(values_only=True):
        c0, c1, c2 = (list(f) + [None, None, None])[:3]
        if isinstance(c0, str) and re.fullmatch(r"[A-Z]{3}", c0):
            actual, nombre = c0, (c1 or "").strip()
        elif actual and c1 is not None and c2:
            filas.append([actual, nombre, hoja.title, " ".join(str(c1).split()), " ".join(str(c2).split())])
        elif c0 and not actual and isinstance(c0, str) and not c0.startswith(("List of", "ISO code")):
            filas.append(["", "", hoja.title, "", " ".join(c0.split())])
        elif c0 and isinstance(c0, str) and actual and c1 is None and c2 is None and not re.fullmatch(r"[A-Z]{3}", c0):
            # notas generales al pie (las fuentes de la población)
            filas.append(["", "", hoja.title, "", " ".join(c0.split())])
    return filas


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--cache", required=True, type=Path, help="carpeta fuera del repositorio para el Excel")
    a = ap.parse_args()
    wb = openpyxl.load_workbook(bajar(a.cache), read_only=True, data_only=True)

    datos = []
    for codigo, pais, region, anio, pbi, pob in wb["Full data"].iter_rows(min_row=2, values_only=True):
        if anio is None or int(anio) < DESDE or (pbi is None and pob is None):
            continue
        datos.append([codigo, pais, region, int(anio), num(pbi), num(pob)])
    datos.sort(key=lambda f: (f[0], f[3]))
    vistos = {(f[0], f[3]) for f in datos}
    assert len(vistos) == len(datos), "Full data: un país y año repetidos"
    for (cod, anio), esperado in CONTROLES.items():
        fila = next((f for f in datos if f[0] == cod and f[3] == anio), None)
        assert fila and round(float(fila[4])) == esperado, f"{cod} {anio}: se esperaba {esperado} y la base da {fila and fila[4]}"

    regiones = []
    rr = list(wb["Regional data"].iter_rows(values_only=True))
    nombres = [x for x in rr[1][1:9]]
    assert nombres[2] == "Latin America" and nombres[6] == "Western Europe", f"Regional data: cambiaron las columnas ({nombres})"
    for f in rr[2:]:
        if not isinstance(f[0], (int, float)):
            continue
        for k, reg in enumerate(nombres):
            if f[1 + k] is not None and f[11 + k] is not None:
                regiones.append([int(f[0]), reg, num(f[1 + k]), num(f[11 + k])])
        if f[9] is not None and f[19] is not None:
            regiones.append([int(f[0]), "World", num(f[9]), num(f[19])])
    assert any(r[1] == "World" and r[0] == 2022 for r in regiones), "Regional data: falta el mundo en 2022"

    fu = fuentes(wb["Sources"]) + fuentes(wb["Maddison original sources"])
    arg = [f for f in fu if f[0] == "ARG"]
    assert len(arg) == 4, f"las fuentes de la Argentina cambiaron: {arg}"
    assert any("Total Economy Database" in f[4] and f[0] == "" for f in fu), "falta la nota general de 2008 a 2022"

    escribir(MANUAL / f"maddison_{VERSION}.csv", ["codigo", "pais_maddison", "region", "anio", "pbi_por_habitante", "poblacion_miles"], datos)
    escribir(MANUAL / f"maddison_{VERSION}_regiones.csv", ["anio", "region", "pbi_por_habitante", "poblacion_miles"], regiones)
    escribir(MANUAL / f"maddison_{VERSION}_fuentes.csv", ["codigo", "pais_maddison", "hoja", "periodo", "fuente"], fu)


if __name__ == "__main__":
    main()
