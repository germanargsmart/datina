"""Controla las tablas a mano de Democracia y creencias (datos/manual/democracia_*.csv), sin red.

- democracia_encuestas.csv: las cifras que las encuestas publicaron en sus informes, transcriptas a mano el 28 de noviembre de
  2026 desde la investigación (docs/investigacion/reports/Democracia y religión en Argentina.md), solo las de estado "Primaria".
  Cada fila tiene que decir de qué documento sale, en qué lugar (página, tabla o gráfico) y su dirección.
- democracia_vdem.csv: la Argentina de V-Dem, que escribe scripts/democracia_vdem.py.
- democracia_latinobarometro.csv: los porcentajes de la Argentina y sus regiones, que escribe scripts/democracia_latinobarometro.py.

Uso: python scripts/prueba_democracia.py (termina con 1 y dice qué falla).
"""
import csv
import sys
from collections import Counter
from pathlib import Path

MANUAL = Path(__file__).resolve().parent.parent / "datos" / "manual"
COLUMNAS = ["fuente", "anio", "campo", "territorio", "indicador", "valor", "unidad", "universo", "documento", "lugar", "url", "nota"]
FUENTES = {"Latinobarómetro", "Pew", "LAPOP", "CONICET"}
# las 24 oleadas con microdatos (Informe 2024) y la medición de 2026
OLEADAS_LB = {1995, 1996, 1997, 1998, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2013, 2015, 2016, 2017,
              2018, 2020, 2023, 2024, 2026}
REGIONES_CONICET = {"AMBA", "Centro", "NEA", "NOA", "Cuyo", "Patagonia"}
# Pew: solo la identidad, la creencia en Dios y la reencarnación se comparan entre 2013-14 y 2024 (Informe 2026, nota 15)
PEW_COMPARABLES = {"religion_catolica", "religion_evangelica", "sin_religion", "cree_en_dios", "cree_reencarnacion", "pentecostales_entre_evangelicos"}
PEW_RELIGION = PEW_COMPARABLES | {"religion_muy_importante", "reza_a_diario"}
# sumas de la tabla 7 del CONICET que pasan de 100 y se aceptan con su motivo (la fila lo dice en su nota)
ACEPTADAS = {("2019", "Patagonia"): "51,3 + 24,4 + 24,4 = 100,1 en la tabla 7. La tabla 5 da 51,0 y 24,3. Se consulta a los autores"}


def controlar_encuestas(filas):
    problemas = []
    if not filas or list(filas[0].keys()) != COLUMNAS:
        return ["democracia_encuestas.csv no tiene las columnas esperadas"]
    for i, r in enumerate(filas, start=2):
        donde = f"fila {i} ({r['fuente']} {r['anio']} {r['territorio']} {r['indicador']})"
        if r["fuente"] not in FUENTES:
            problemas.append(f"{donde}: fuente desconocida")
        for c in ("documento", "lugar", "url", "unidad", "universo"):
            if not r[c].strip():
                problemas.append(f"{donde}: falta {c}")
        if not r["url"].startswith("https://"):
            problemas.append(f"{donde}: la dirección no es https")
        if ";" in r["nota"]:
            problemas.append(f"{donde}: la nota tiene punto y coma")
        try:
            valor = float(r["valor"])
        except ValueError:
            problemas.append(f"{donde}: el valor no es un número")
            continue
        if r["unidad"].startswith("%") and not 0 <= valor <= 100:
            problemas.append(f"{donde}: un porcentaje fuera de 0 a 100")
        if r["fuente"] == "LAPOP" and r["anio"] == "2021" and "telefónica" not in r["nota"]:
            problemas.append(f"{donde}: LAPOP 2021 fue telefónica y la fila no lo avisa")
        if r["fuente"] == "Pew" and r["indicador"] in PEW_RELIGION - PEW_COMPARABLES and "no se puede comparar" not in r["nota"]:
            problemas.append(f"{donde}: Pew dice que esta pregunta no se compara entre 2013-14 y 2024 y la fila no lo avisa")
    claves = Counter((r["fuente"], r["anio"], r["territorio"], r["indicador"]) for r in filas)
    problemas += [f"repetida: {k}" for k, n in claves.items() if n > 1]
    for ind in ("apoyo_democracia", "satisfaccion_democracia"):
        anios = {int(r["anio"]) for r in filas if r["fuente"] == "Latinobarómetro" and r["indicador"] == ind}
        esperados = OLEADAS_LB if ind == "apoyo_democracia" else OLEADAS_LB - {2026}
        if anios != esperados:
            problemas.append(f"Latinobarómetro {ind}: faltan {sorted(esperados - anios)} y sobran {sorted(anios - esperados)}")
    for anio in ("2008", "2019"):
        regiones = {r["territorio"] for r in filas if r["fuente"] == "CONICET" and r["anio"] == anio and r["territorio"] != "Argentina"}
        if regiones != REGIONES_CONICET:
            problemas.append(f"CONICET {anio}: las regiones no son las seis de la tabla 7")
        for reg in REGIONES_CONICET:
            suma = sum(float(r["valor"]) for r in filas if r["fuente"] == "CONICET" and r["anio"] == anio and r["territorio"] == reg)
            if suma > 100.05 and (anio, reg) not in ACEPTADAS:
                problemas.append(f"CONICET {anio} {reg}: católicos, evangélicos y sin filiación suman {suma}")
    return problemas


def controlar_vdem(filas):
    problemas = []
    for r in filas:
        if r["bajo"] and not float(r["bajo"]) <= float(r["valor"]) <= float(r["alto"]):
            problemas.append(f"V-Dem {r['variable']} {r['anio']}: el valor queda fuera de su banda")
    claves = Counter((r["anio"], r["variable"]) for r in filas)
    problemas += [f"V-Dem repetida: {k}" for k, n in claves.items() if n > 1]
    anios = sorted({int(r["anio"]) for r in filas})
    if anios != list(range(1789, anios[-1] + 1)):
        problemas.append("V-Dem: los años no son seguidos desde 1789")
    return problemas


def controlar_latinobarometro(filas):
    """Los porcentajes de cada oleada, territorio y pregunta suman 100 (con no sabe y no contesta dentro)."""
    problemas, sumas = [], Counter()
    for r in filas:
        sumas[(r["anio"], r["territorio"], r["indicador"])] += float(r["porcentaje"])
    problemas += [f"Latinobarómetro {k}: los porcentajes suman {s:.2f}" for k, s in sumas.items() if abs(s - 100) > 0.01]
    anios = {int(r["anio"]) for r in filas if r["territorio"] == "Argentina" and r["indicador"] == "apoyo_democracia"}
    if anios != OLEADAS_LB - {2026}:
        problemas.append(f"Latinobarómetro: las oleadas calculadas no son las 24 ({sorted(anios)})")
    return problemas


def leer(nombre):
    with open(MANUAL / nombre, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    problemas = (controlar_encuestas(leer("democracia_encuestas.csv")) + controlar_vdem(leer("democracia_vdem.csv"))
                 + controlar_latinobarometro(leer("democracia_latinobarometro.csv")))
    # el control tiene que marcar una tabla rota: una fila sin documento y una repetida
    rota = leer("democracia_encuestas.csv")
    rota[0] = dict(rota[0], documento="")
    rota.append(dict(rota[1]))
    if len(controlar_encuestas(rota)) < 2:
        problemas.append("el control no marca una fila sin documento ni una repetida")
    for p in problemas:
        print(p)
    print("Democracia y creencias:", "bien" if not problemas else f"{len(problemas)} problemas")
    sys.exit(1 if problemas else 0)


if __name__ == "__main__":
    main()
