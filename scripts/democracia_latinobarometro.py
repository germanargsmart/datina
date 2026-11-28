"""Latinobarómetro para Democracia y creencias: los porcentajes de la Argentina en cada oleada, desde los microdatos.

Se corre una vez por oleada nueva y deja en datos/manual/democracia_latinobarometro.csv una fila por oleada, territorio,
pregunta y respuesta, con el porcentaje ponderado, los casos sin ponderar de la respuesta y los del territorio:
anio, territorio, indicador, respuesta, porcentaje, casos, casos_territorio.

- El porcentaje se calcula sobre todas las personas encuestadas del territorio, con "no sabe" y "no contesta" dentro del
  denominador, como el Informe Latinobarómetro (la tabla de la Argentina de 2023 da 61,6% de apoyo, publicado 62).
- Ponderador: el de cada oleada (wt, pondera o WT). La Argentina es el país 32.
- Territorio: "Argentina" y cada región tal como la llama la variable de región de esa oleada (REG o region). Las regiones
  cambian de nombre entre oleadas y tienen pocos casos: juntarlas en regiones grandes y en varias oleadas es un paso aparte.
- Qué pregunta es cada variable en cada oleada: el diccionario oficial de la serie de tiempo (latinobarometro-serie-de-tiempo-
  1995-2024.xlsx), por su clave: A_001_001 apoyo, A_003_031 satisfacción, S_700 religión, H_002_101 confianza en la Iglesia.

Los microdatos no se suben al repositorio ni al sitio (decisión del autor del 28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md):
quedan en la carpeta de --fuentes, fuera del repositorio. Lo que sale de acá son agregados.

Uso: python scripts/democracia_latinobarometro.py --fuentes CARPETA
CARPETA tiene diccionario.xlsx y una carpeta lbAAAA por oleada con su .dta descomprimido (el de castellano). Así se bajaron el
28 de noviembre de 2026, de la página de cada oleada (https://www.latinobarometro.org/latinobarometro-AAAA), en Stata.
El control final compara apoyo y satisfacción con las 24 cifras del Informe 2024 (datos/manual/democracia_encuestas.csv).
"""
import argparse
import csv
import re
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "democracia_latinobarometro.csv"
PUBLICADAS = RAIZ / "datos" / "manual" / "democracia_encuestas.csv"
OLEADAS = [1995, 1996, 1997, 1998, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2013, 2015, 2016, 2017,
           2018, 2020, 2023, 2024]
PREGUNTAS = {"A_001_001": "apoyo_democracia", "A_003_031": "satisfaccion_democracia", "S_700": "religion", "H_002_101": "confianza_iglesia"}
ARGENTINA = 32
# diferencia máxima aceptada contra lo publicado, en puntos. Las que pasan de 1 van con su motivo
TOLERANCIA = 1.0
DIFERENCIAS = {
    (2000, "apoyo_democracia"): "da 69,9 y el Informe 2024 publica 71",
    (2016, "apoyo_democracia"): "da 69,8 y el Informe 2024 publica 71",
    (2017, "apoyo_democracia"): "da 66,5 y el Informe 2024 publica 68",
}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def limpiar(etiqueta):
    """Las etiquetas de varias oleadas vienen con la codificación rota ("mã¡s"): se arreglan para poder compararlas."""
    t = str(etiqueta)
    try:
        t = t.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        pass
    return " ".join(t.split())


def es_apoyo(t):
    return "democracia es preferible" in t.lower()


def es_satisfecho(t):
    t = t.lower()
    return "satisf" in t and not re.search(r"no muy|nada|insatisf|no satisf|no est|no sabe|no contesta|no responde", t)


def leer_oleada(carpeta: Path, anio: int, diccionario):
    dtas = sorted(carpeta.glob(f"lb{anio}/*.dta"))
    esp = [d for d in dtas if re.search(r"esp", d.name, re.I)] or [d for d in dtas if not re.search(r"eng", d.name, re.I)]
    if not esp:
        sys.exit(f"No está el .dta en castellano de {anio} en {carpeta / f'lb{anio}'}")
    archivo = esp[0]
    crudo = pd.read_stata(archivo, convert_categoricals=False)
    cols = {norm(c): c for c in crudo.columns}
    nombre = lambda clave: cols.get(norm(diccionario[clave][anio])) if diccionario[clave].get(anio) else None
    pais = nombre("X_001")
    peso = next((cols[c] for c in ("wt", "pondera") if c in cols), None)
    region = nombre("X_004")
    assert pais and peso, f"{anio}: no encuentro el país o el ponderador"
    preguntas = {ind: nombre(clave) for clave, ind in PREGUNTAS.items() if nombre(clave)}
    etiquetadas = pd.read_stata(archivo, columns=list(preguntas.values()) + ([region] if region else []), convert_categoricals=True)
    arg = crudo[pais] == ARGENTINA
    datos = pd.DataFrame({"peso": crudo.loc[arg, peso]})
    datos["territorio"] = etiquetadas.loc[arg, region].map(limpiar) if region else ""
    for ind, var in preguntas.items():
        datos[ind] = etiquetadas.loc[arg, var].map(limpiar)
    return datos, archivo.name


def porcentajes(datos, anio):
    filas = []
    for ind in PREGUNTAS.values():
        if ind not in datos:
            continue
        grupos = [("Argentina", datos)] + [(t, g) for t, g in datos.groupby("territorio") if t]
        for territorio, g in grupos:
            total = g.peso.sum()
            for respuesta, h in g.groupby(ind):
                filas.append([anio, territorio, ind, respuesta, round(100 * h.peso.sum() / total, 4), len(h), len(g)])
    return filas


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--fuentes", required=True, type=Path)
    carpeta = ap.parse_args().fuentes.resolve()
    if carpeta == RAIZ or RAIZ in carpeta.parents:
        sys.exit("Los microdatos van fuera del repositorio")
    dic = pd.read_excel(carpeta / "diccionario.xlsx", header=0)
    dic.columns = [str(c) for c in dic.columns]
    diccionario = {}
    for clave in list(PREGUNTAS) + ["X_001", "X_004"]:
        fila = dic[dic.iloc[:, 0] == clave].iloc[0]
        diccionario[clave] = {a: fila[f"LAT{a}"] for a in OLEADAS if isinstance(fila[f"LAT{a}"], str)}

    filas, problemas = [], []
    publicadas = {(int(r["anio"]), r["indicador"]): float(r["valor"]) for r in csv.DictReader(open(PUBLICADAS, encoding="utf-8"))
                  if r["fuente"] == "Latinobarómetro" and r["territorio"] == "Argentina"}
    for anio in OLEADAS:
        datos, archivo = leer_oleada(carpeta, anio, diccionario)
        suyas = porcentajes(datos, anio)
        filas += suyas
        pais = [f for f in suyas if f[1] == "Argentina"]
        calc = {"apoyo_democracia": sum(f[4] for f in pais if f[2] == "apoyo_democracia" and es_apoyo(f[3])),
                "satisfaccion_democracia": sum(f[4] for f in pais if f[2] == "satisfaccion_democracia" and es_satisfecho(f[3]))}
        for ind, valor in calc.items():
            dif = abs(valor - publicadas[(anio, ind)])
            if dif > TOLERANCIA and (anio, ind) not in DIFERENCIAS:
                problemas.append(f"{anio} {ind}: da {valor:.1f} y el Informe 2024 publica {publicadas[(anio, ind)]:.0f}")
        print(f"{anio} {archivo}: {len(datos)} casos, apoyo {calc['apoyo_democracia']:.1f}, satisfacción {calc['satisfaccion_democracia']:.1f}")
    if problemas:
        sys.exit("No coincide con lo publicado:\n" + "\n".join(problemas))
    with open(SALIDA, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "territorio", "indicador", "respuesta", "porcentaje", "casos", "casos_territorio"])
        w.writerows(filas)
    print(f"{SALIDA.name}: {len(filas)} filas. Las 24 oleadas coinciden con el Informe 2024, salvo {len(DIFERENCIAS)} anotadas en DIFERENCIAS")


if __name__ == "__main__":
    main()
