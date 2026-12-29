"""Café y yerba mate: comercio exterior y consumo de otros países, para el bloque "Mate y café" de Curiosidades (pedido del autor del 29 de
diciembre de 2026: "si consumimos más café o yerba", la serie, de dónde viene cada uno, cuánta yerba se exporta y si somos los que más consumimos).

Se corre a mano una vez por año, cuando el INDEC cierra el año anterior, y deja en datos/manual/:
- comercio_cafe_yerba.csv: kilos importados y exportados por año, producto y país (anio, flujo, producto, pais, kg). El país "Reservado" es
  lo que el INDEC no abre por el secreto estadístico.
- yerba_paises.csv: yerba importada y exportada por Uruguay, Chile y Líbano, y la población de esos países, la Argentina y Siria (pais, anio,
  importado_kg, exportado_kg, poblacion). Siria no informa su comercio: 02 usa lo que le vendió la Argentina.
Lo demás (la salida de molino y la hoja verde por departamento) sale de la planilla de la yerba que baja 01_descargar.py todos los meses.

De dónde sale: INDEC, consulta de comercio exterior (https://comex.indec.gob.ar), los productos de PRODUCTOS. Naciones Unidas (Comtrade), por WITS
del Banco Mundial, partida 0903.00, y Banco Mundial, población (SP.POP.TOTL). El Banco Mundial y Naciones Unidas entran solo en la comparación
de países (excepción aprobada por el autor el 29 de diciembre de 2026) y no van a la tabla larga.

Trampa: el pedido al INDEC lleva commerceType=import o export, en singular. Con "imports" devuelve las exportaciones sin avisar. El control de
CONTROLES y el de los dos flujos distintos frenan si pasa.

Uso:
    python scripts/cafe_yerba.py --cache CARPETA [--hasta 2025]
CARPETA va fuera del repositorio: ahí queda lo bajado (unos 3 MB) para no volver a pedirlo. Con un año nuevo, cambiar también "armado" de los
dos archivos en datos/manual/relaciones.json.
"""
import argparse
import collections
import csv
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "comercio_cafe_yerba.csv"
SALIDA_PAISES = RAIZ / "datos" / "manual" / "yerba_paises.csv"
DESDE = 2002  # el primer año de la consulta del INDEC
PRODUCTOS = {"09011110": "café verde", "09011190": "café verde", "09011200": "café verde", "09012100": "café tostado", "09012200": "café tostado",
             "21011110": "café soluble", "21011190": "café soluble", "21011200": "preparaciones de café",
             "09030010": "yerba canchada", "09030090": "yerba elaborada"}
NOMBRES = {"República Federal de Alemania": "Alemania", "Corea (Sur), Rep. de": "Corea del Sur", "Confidencial": "Reservado",
           "Colonia (Uruguay)": "Uruguay", "Kenya": "Kenia", "Rwanda": "Ruanda", "Viet Nam": "Vietnam", "Nueva Zelandia": "Nueva Zelanda"}
PAISES = {"Argentina": "ARG", "Uruguay": "URY", "Chile": "CHL", "Líbano": "LBN", "Siria": "SYR"}
# totales de otras publicaciones, en kilos: lo importado de café en 2025 (Ministerio de Agricultura de Brasil) y el café verde de 2020 (PromPerú)
CONTROLES = [(2025, ("café verde", "café tostado", "café soluble", "preparaciones de café"), 36.9e6), (2020, ("café verde",), 27.87e6)]


def bajar(ruta, url):
    if not ruta.exists():
        ruta.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r:
            ruta.write_bytes(r.read())
    return ruta.read_text(encoding="utf-8", errors="replace")


def indec(cache, flujo, anio, consulta):
    q = urllib.parse.urlencode({"commerceType": flujo, "year": anio, "period": "yearly", "countryQuery": consulta,
                                "products": json.dumps(list(PRODUCTOS), separators=(",", ":")), "countries": "[]"})
    filas = json.loads(bajar(cache / "indec" / f"{flujo}_{anio}_{consulta}.json", f"https://comexbe.indec.gob.ar/public-api/search/?{q}"))
    return [r for r in filas if r["product"]["id"] in PRODUCTOS]


def wits(cache, flujo, iso, anio):
    """Los kilos que un país declara con el mundo entero, o None si ese año no informó los kilos."""
    t = bajar(cache / f"{flujo[:3].lower()}_{iso}_{anio}.html",
              f"https://wits.worldbank.org/trade/comtrade/en/country/{iso}/year/{anio}/tradeflow/{flujo}/partner/ALL/product/090300")
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S):
        x = [html.unescape(re.sub("<[^>]+>", "", c)).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S)]
        if len(x) >= 9 and x[5] == "World":
            assert x[4] == str(anio) and x[2] == "090300", f"{iso} {anio}: la página de WITS es de otro año o de otro producto"
            return round(float(x[7].replace(",", ""))) if x[7] else None
    return None


def escribir(ruta, columnas, filas):
    with open(ruta, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(columnas)
        w.writerows(filas)
    print(f"{ruta.relative_to(RAIZ)}: {len(filas)} filas")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--cache", required=True, type=Path)
    p.add_argument("--hasta", type=int, default=2025)
    a = p.parse_args()
    kg = collections.Counter()
    for anio in range(DESDE, a.hasta + 1):
        suma = {}
        for flujo, nombre in (("import", "importación"), ("export", "exportación")):
            total = sum(r["weight"] for r in indec(a.cache, flujo, anio, "totalImported" if flujo == "import" else "totalExported"))
            for r in indec(a.cache, flujo, anio, "allCountries"):
                pais = r["country"]["name"].strip()
                kg[anio, nombre, PRODUCTOS[r["product"]["id"]], NOMBRES.get(pais, pais)] += r["weight"]
            suma[flujo] = sum(v for k, v in kg.items() if k[0] == anio and k[1] == nombre)
            assert abs(suma[flujo] - total) <= max(1, total * 1e-6), f"{anio}, {nombre}: los países suman {suma[flujo]:.0f} y el total del INDEC es {total:.0f}"
        assert suma["import"] != suma["export"], f"{anio}: importación y exportación dan lo mismo: el INDEC devolvió un solo flujo"
    for anio, productos, esperado in CONTROLES:
        v = sum(x for k, x in kg.items() if k[0] == anio and k[1] == "importación" and k[2] in productos)
        assert abs(v / esperado - 1) < 0.01, f"{anio}, {productos}: {v:.0f} kilos importados y se esperaban unos {esperado:.0f}"
    escribir(SALIDA, ["anio", "flujo", "producto", "pais", "kg"], [[*k, round(v)] for k, v in sorted(kg.items()) if round(v)])

    anios = range(a.hasta - 2, a.hasta + 1)
    bm = json.loads(bajar(a.cache / "banco_mundial_poblacion.json", "https://api.worldbank.org/v2/country/" + ";".join(PAISES.values()) +
                          f"/indicator/SP.POP.TOTL?format=json&per_page=500&date={anios[0]}:{anios[-1]}"))[1]
    pob = {(r["countryiso3code"], int(r["date"])): r["value"] for r in bm}
    filas = []
    for pais, iso in PAISES.items():
        for anio in anios:
            i, e = (None, None) if iso in ("ARG", "SYR") else (wits(a.cache, "Imports", iso, anio), wits(a.cache, "Exports", iso, anio))
            filas.append([pais, anio, "" if i is None else i, "" if e is None else e, pob[iso, anio]])
    escribir(SALIDA_PAISES, ["pais", "anio", "importado_kg", "exportado_kg", "poblacion"], filas)


if __name__ == "__main__":
    main()
