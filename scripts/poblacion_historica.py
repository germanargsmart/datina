"""Población del total del país por sexo y grupos quinquenales de edad, de 1979 a 2021, para las tasas ajustadas por edad del capítulo
"De qué se muere" de Salud (decisión del autor del 7 de diciembre de 2026: las estimaciones del INDEC anteriores a la base Censo 2022,
como excepción declarada, con los empalmes marcados. Plan en docs/roadmap/CAUSAS_MUERTE.md).

El sitio usa las proyecciones del INDEC base Censo 2022, que empiezan en 2022. Antes no hay una sola serie del INDEC con sexo y edad para
cada año:
- 2010 a 2021: INDEC, "Estimaciones y proyecciones de población 2010-2040. Total del país" (Serie Análisis Demográfico 35, base Censo
  2010), cuadro 2, c2_proyecciones_nac_2010_2040.xls: cada año, al 1 de julio. Se toma tal cual.
- 1979 a 2009: INDEC, "Estimaciones y proyecciones nacionales de población por sexo y edad 1950-2015" (Serie Análisis Demográfico 30, 2004,
  base Censo 2001), en PDF: el cuadro 2 da sexo y edad solo cada cinco años (1975, 1980... 2010) y el cuadro 1, el total de cada sexo de
  cada año, al 30 de junio. Para los años del medio, cada grupo de sexo y edad se interpola en línea recta entre los dos cortes y después
  se lleva al total de su sexo de ese año. Esa interpolación es de Datina, no del INDEC (columna base: "2001 interpolada").
El último grupo es 80 y más (edad 80), el que tienen las dos series.

Uso:
    python scripts/poblacion_historica.py --cache CARPETA
CARPETA va fuera del repositorio. Deja datos/manual/indec_poblacion_edad_1979_2021.csv (anio, sexo, edad, pob, base). Frena si un sexo no
suma su total, si varones y mujeres no suman ambos sexos o si cambia una cifra conocida.
"""
import argparse
import csv
import re
import sys
import urllib.request
from pathlib import Path

import pandas as pd
import pypdf

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "indec_poblacion_edad_1979_2021.csv"
URL_2001 = "https://biblioteca.indec.gob.ar/bases/minde/4si20_30.pdf"
URL_2010 = "https://www.indec.gob.ar/ftp/cuadros/poblacion/c2_proyecciones_nac_2010_2040.xls"
EDADES = list(range(0, 85, 5))   # 0, 5... 80 (80 y más)
CORTES = list(range(1950, 2020, 5))
NUM = r"\d{1,3}(?:\.\d{3})+|\d{1,3}"
# cifras que publica el INDEC, para que un archivo nuevo distinto no pase callado
CONOCIDOS = {("2001", 1980, "ambos", "total"): 28093507, ("2001", 1985, "ambos", 80): 372345, ("2010", 2010, "ambos", "total"): 40788453}


def bajar(url, cache):
    destino = cache / url.rsplit("/", 1)[1]
    if not destino.exists():
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r:
            destino.write_bytes(r.read())
    return destino


def leer_2001(pdf):
    """Cuadro 1 (total de cada sexo por año) y cuadro 2 (sexo y edad cada cinco años) de la Serie Análisis Demográfico 30."""
    paginas = [p.extract_text() for p in pypdf.PdfReader(pdf).pages]
    totales = {}
    for t in paginas:
        if "Cuadro 1. Población por sexo y año calendario" in t or "Cuadro 1. (continuación)" in t:
            for m in re.finditer(rf"^\s*(19[5-9]\d|20[01]\d)\s+({NUM})\s+({NUM})\s+({NUM})\s*$", t, re.M):
                totales[int(m.group(1))] = {k: int(m.group(i).replace(".", "")) for k, i in (("ambos", 2), ("varones", 3), ("mujeres", 4))}
    cortes = {}
    sexo = {"Ambos sexos": "ambos", "Varones": "varones", "Mujeres": "mujeres"}
    for t in paginas:
        cab = next((v for k, v in sexo.items() if re.search(rf"^{k}\s*$", t, re.M)), None)
        if cab is None or "Cuadro 2" not in t and cab == "ambos":
            continue
        filas = []
        for linea in t.splitlines():
            n = re.findall(NUM, linea)
            if len(n) >= 7 and all("." in x for x in n[-7:]) or len(n) >= 7 and sum("." in x for x in n[-7:]) >= 6:
                filas.append([int(x.replace(".", "")) for x in n[-7:]])
        if len(filas) != 36:
            sys.exit(f"{cab}: se esperaban 36 filas de siete años en el cuadro 2 y hay {len(filas)}")
        for bloque, anios in ((filas[:18], CORTES[:7]), (filas[18:], CORTES[7:])):
            for j, anio in enumerate(anios):
                cortes[(cab, anio, "total")] = bloque[0][j]
                for i, e in enumerate(EDADES):
                    cortes[(cab, anio, e)] = bloque[i + 1][j]
    for s in ("ambos", "varones", "mujeres"):
        for anio in CORTES:
            suma = sum(cortes[(s, anio, e)] for e in EDADES)
            if suma != cortes[(s, anio, "total")] or cortes[(s, anio, "total")] != totales[anio][s]:
                sys.exit(f"{s} {anio}: las edades suman {suma}, el total del cuadro 2 es {cortes[(s, anio, 'total')]} y el del cuadro 1 {totales[anio][s]}")
    for anio in CORTES:
        for e in EDADES:
            if cortes[("varones", anio, e)] + cortes[("mujeres", anio, e)] != cortes[("ambos", anio, e)]:
                sys.exit(f"{anio}, {e}: varones y mujeres no suman ambos sexos")
    return totales, cortes


def leer_2010(xls):
    """Cuadro 2 de las proyecciones 2010-2040, base Censo 2010: cada sexo en un bloque, los años en columnas."""
    x = pd.read_excel(xls, header=None)
    datos = {}
    sexo = None
    anios = None
    for _, f in x.iterrows():
        r0 = str(f[0]).strip()
        if r0 in ("Ambos sexos", "Varones", "Mujeres"):
            sexo, anios = {"Ambos sexos": "ambos", "Varones": "varones", "Mujeres": "mujeres"}[r0], None
            continue
        if sexo and anios is None and str(f[1]).strip().startswith("2010"):
            anios = {j: int(float(f[j])) for j in range(1, len(f)) if pd.notna(f[j])}
            continue
        if sexo and anios and r0 != "nan":
            m = re.match(r"(\d+)", r0)
            clave = "total" if r0 == "Total" else min(int(m.group(1)), 80) if m else None
            if clave is None:
                continue
            for j, a in anios.items():
                datos[(sexo, a, clave)] = datos.get((sexo, a, clave), 0) + int(f[j])
    for s in ("ambos", "varones", "mujeres"):
        for a in range(2010, 2022):
            if sum(datos[(s, a, e)] for e in EDADES) != datos[(s, a, "total")]:
                sys.exit(f"base 2010, {s} {a}: las edades no suman el total")
    return datos


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    totales, cortes = leer_2001(bajar(URL_2001, a.cache))
    b10 = leer_2010(bajar(URL_2010, a.cache))
    vistos = {("2001", k[1], k[0], k[2]): v for k, v in cortes.items()} | {("2010", k[1], k[0], k[2]): v for k, v in b10.items()}
    for (base, anio, s, e), v in CONOCIDOS.items():
        if vistos.get((base, anio, s, e)) != v:
            sys.exit(f"cambió una cifra conocida: base {base}, {anio}, {s}, {e}: {vistos.get((base, anio, s, e))} y no {v}")
    filas = []
    for anio in range(1979, 2010):
        c0 = max(c for c in CORTES if c <= anio)
        c1 = c0 + 5
        w = (anio - c0) / 5
        for s, cod in (("varones", 1), ("mujeres", 2)):
            crudo = {e: cortes[(s, c0, e)] * (1 - w) + cortes[(s, c1, e)] * w for e in EDADES}
            f = totales[anio][s] / sum(crudo.values())
            base = "2001" if w == 0 else "2001 interpolada"
            filas += [(anio, cod, e, round(crudo[e] * f), base) for e in EDADES]
    for anio in range(2010, 2022):
        for s, cod in (("varones", 1), ("mujeres", 2)):
            filas += [(anio, cod, e, b10[(s, anio, e)], "2010") for e in EDADES]
    with open(SALIDA, "w", newline="", encoding="utf-8") as g:
        w = csv.writer(g, lineterminator="\n")
        w.writerow(["anio", "sexo", "edad", "pob", "base"])
        w.writerows(filas)
    print("escrito", SALIDA, len(filas), "filas. 2010 base 2001:", totales[2010]["ambos"], "base 2010:", b10[("ambos", 2010, "total")])


if __name__ == "__main__":
    main()
