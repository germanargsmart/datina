"""Base de Mortalidad de la OMS para la serie de causas de muerte del capítulo "De qué se muere" de Salud (1979 a 2004).

Decisión del autor del 7 de diciembre de 2026 (docs/roadmap/CAUSAS_MUERTE.md): la DEIS publica las defunciones por causa desde
2005 (deis_defunciones_AAAA.csv). Para 1979 a 2004 la única base por causa es la de la OMS, que reúne lo que cada país le informa:
para la Argentina, lo que informa la DEIS. Es una excepción declarada, como la de Maddison: solo el país, sin provincias, citando a la
OMS. Sus condiciones piden uso no comercial y citar la fuente, por eso sus tablas no van a la API, los Dataset ni llms.txt.

Se corre una sola vez y deja en datos/manual/oms_mortalidad_argentina.csv una fila por año, revisión, causa, sexo y grupo de edad:
- anio: de 1979 a 2004.
- cie: 9 (1979 a 1996, la lista básica de tabulación de la CIE-9, "09A", con los códigos B00 a B56 y sus subdivisiones de tres cifras)
  o 10 (1997 a 2004, la CIE-10 a cuatro caracteres, "104", sumada acá a tres caracteres como la publica la DEIS).
- causa: el código. En la CIE-9 B00 es el total, y las partes B01 a B56 lo suman exacto. En la CIE-10 no va el total.
- sexo: 1 varones, 2 mujeres, 9 sin dato.
- edad: el grupo común con la DEIS: 0 (menores de 1), 1 (1 a 9), 10, 15... 75 y 80 (80 y más), y 99 sin dato. En 1980 y 1981 la
  Argentina informó a la OMS un solo grupo de 75 años y más (formato de edad 03): esas filas llevan "75+" y no se reparten.
- muertes.

De dónde sale: World Health Organization, WHO Mortality Database, archivos morticd09.zip, morticd10_part1.zip y
morticd10_part2.zip de https://www.who.int/data/data-collection-tools/who-mortality-database, bajados el 7 de diciembre de 2026
(disponibilidad del 20 de febrero de 2026). La Argentina es el país 2020. La OMS no tiene a la Argentina con la CIE-7 ni la CIE-8.

Las columnas Deaths2 a Deaths25 de la OMS son, con los formatos de edad 00 y 01 que usa la Argentina: 0, 1, 2, 3 y 4 años, de 5 a 9,
de 10 a 14... de 80 a 84, y 85 a 89, 90 a 94 y 95 y más (en el formato 01, Deaths23 es 85 y más, y en el 03, Deaths21 es 75 y más). Deaths26 es la edad sin dato.

Uso:
    python scripts/oms_mortalidad.py --cache CARPETA
CARPETA va fuera del repositorio: ahí quedan los zip para no volver a bajarlos. Los controles frenan si el total de un año no es la
suma de sus partes, si falta un año o si los años que la OMS comparte con la DEIS (2005 a 2007) dejan de coincidir.
"""
import argparse
import csv
import hashlib
import io
import re
import sys
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "oms_mortalidad_argentina.csv"
CRUDO = RAIZ / "datos" / "crudo"
BASE = "https://cdn.who.int/media/docs/default-source/world-health-data-platform/mortality-raw-data/"
ARCHIVOS = {"morticd09.zip": "cfa97ceb_3", "morticd10_part1.zip": "e2a4f93a_19", "morticd10_part2.zip": "6e55000b_6"}
PAIS = "2020"
DESDE, HASTA = 1979, 2004
# columna de la OMS -> grupo común con la DEIS
EDAD_OMS = {2: 0, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 10, 9: 15, 10: 20, 11: 25, 12: 30, 13: 35, 14: 40, 15: 45, 16: 50, 17: 55, 18: 60,
            19: 65, 20: 70, 21: 75, 22: 80, 23: 80, 24: 80, 25: 80, 26: 99}
# totales conocidos de la OMS (todas las causas, los dos sexos y sin dato), para que un archivo nuevo distinto no pase callado
CONOCIDOS = {1979: 234926, 1985: 239181, 1996: 266216}


def bajar(nombre, cache):
    destino = cache / nombre
    if not destino.exists():
        url = f"{BASE}{nombre}?sfvrsn={ARCHIVOS[nombre]}"
        print("bajando", url)
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=300) as r:
            destino.write_bytes(r.read())
    print(nombre, hashlib.sha1(destino.read_bytes()).hexdigest())
    return destino


def filas_pais(zip_path):
    with zipfile.ZipFile(zip_path) as z:
        with z.open(z.namelist()[0]) as f:
            lector = csv.DictReader(io.TextIOWrapper(f, encoding="latin-1"))
            for r in lector:
                if r["Country"] == PAIS and r["Admin1"] in ("", None) and r["SubDiv"] in ("", None):
                    yield r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    salida = defaultdict(int)          # (anio, cie, causa, sexo, edad) -> muertes
    totales = {}                        # (anio) -> total que da la OMS
    partes = defaultdict(int)           # (anio) -> suma de las partes
    oms_2005 = defaultdict(int)         # (anio, capitulo) para comparar con la DEIS
    for nombre in ARCHIVOS:
        for r in filas_pais(bajar(nombre, a.cache)):
            anio, causa, lista = int(r["Year"]), r["Cause"].strip(), r["List"]
            if r["Frmat"] not in ("00", "01", "03"):
                sys.exit(f"formato de edad {r['Frmat']} no previsto ({anio} {causa})")
            muertes = {k: int(float(r[f"Deaths{k}"] or 0)) for k in range(1, 27)}
            if sum(v for k, v in muertes.items() if k > 1) != muertes[1]:
                sys.exit(f"las edades no suman el total en {anio} {causa} {r['Sex']}")
            if lista == "09A":
                cie = 9
                if causa == "B00":
                    totales[anio] = totales.get(anio, 0) + muertes[1]
                elif re.fullmatch(r"B\d\d", causa):
                    partes[anio] += muertes[1]
                if not re.fullmatch(r"B\d\d\d?", causa):
                    sys.exit(f"código de la CIE-9 no previsto: {causa}")
            elif lista == "104":
                cie = 10
                if causa == "AAA":
                    totales[anio] = totales.get(anio, 0) + muertes[1]
                    continue
                if not re.fullmatch(r"[A-Z]\d\d\d?", causa):
                    sys.exit(f"código de la CIE-10 no previsto: {causa}")
                causa = causa[:3]
                partes[anio] += muertes[1]
                if 2005 <= anio <= 2007:
                    oms_2005[(anio, causa[0])] += muertes[1]
            else:
                sys.exit(f"lista {lista} no prevista en {anio}")
            if not DESDE <= anio <= HASTA:
                continue
            for k, edad in EDAD_OMS.items():
                if muertes[k]:
                    salida[(anio, cie, causa, r["Sex"], "75+" if r["Frmat"] == "03" and k == 21 else edad)] += muertes[k]
    faltan = [y for y in range(DESDE, HASTA + 1) if y not in totales]
    if faltan:
        sys.exit(f"faltan años: {faltan}")
    for y in range(DESDE, HASTA + 1):
        if partes[y] != totales[y]:
            sys.exit(f"{y}: las causas suman {partes[y]} y el total es {totales[y]}")
    for y, v in CONOCIDOS.items():
        if totales[y] != v:
            sys.exit(f"{y}: el total cambió ({totales[y]} y no {v}): revisar la versión nueva de la base")
    # la OMS frente a la DEIS en los años que comparten, por letra de la CIE-10 (el capítulo, a grandes rasgos)
    for y in (2005, 2006, 2007):
        deis = defaultdict(int)
        with open(CRUDO / f"deis_defunciones_{y}.csv", encoding="latin-1") as f:
            for r in csv.DictReader(f):
                deis[r["CAUSA"].strip()[0]] += int(r["CUENTA"])
        tot_d, tot_o = sum(deis.values()), sum(v for (yy, _), v in oms_2005.items() if yy == y)
        if abs(tot_d - tot_o) / tot_d > .01:
            sys.exit(f"{y}: la OMS da {tot_o} y la DEIS {tot_d}")
        for letra, n in deis.items():
            o = oms_2005[(y, letra)]
            # la OMS recodifica algunos códigos (2006: los trastornos mentales, F, dan 3% menos con el mismo total del año)
            if n > 2000 and abs(n - o) / n > .05:
                sys.exit(f"{y}, letra {letra}: la OMS da {o} y la DEIS {n}")
        print(y, "OMS", tot_o, "DEIS", tot_d)
    with open(SALIDA, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "cie", "causa", "sexo", "edad", "muertes"])
        for k in sorted(salida, key=str):
            w.writerow([*k, salida[k]])
    print("escrito", SALIDA, len(salida), "filas", {y: totales[y] for y in (DESDE, 1997, HASTA)})


if __name__ == "__main__":
    main()
