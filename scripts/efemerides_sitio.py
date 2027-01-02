"""
Las efemérides del zócalo de la portada (31 de diciembre de 2026, docs/roadmap/EFEMERIDES.md), desde datos/manual/efemerides.csv, donde cada una
lleva su castellano, su inglés, su tema y sus fuentes con su dirección. 03 las publica en cada armado:

  sitio/datos/efemerides/<mes>.json      {día: [[año, texto, gobierno], ...]}, lo que pide la portada: solo el mes en curso, unos pocos KB
  sitio/datos/efemerides/en-<mes>.json   lo mismo en inglés
  sitio/datos/efemerides.csv             la tabla entera, con las fuentes, para el Catálogo
Frena si un día tiene menos de tres (pedido del autor del 2 de enero de 2027: con una sola, la cinta la repetía sin fin), si una se repite, si le falta el inglés o la fuente, o si trata un tema sensible.
"""
import collections
import csv
import datetime
import json
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parents[1]
ORIGEN = RAIZ / "datos" / "manual" / "efemerides.csv"
GOBIERNOS = RAIZ / "datos" / "manual" / "gobiernos"
DATOS = RAIZ / "sitio" / "datos"
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
TEMAS = {"Política", "Batallas y militares", "Próceres y fundadores", "Cultura", "Ciencia y sociedad", "Economía", "Deporte", "Mundo"}
LARGO = 90   # letras: en el zócalo cada una va en dos renglones
MINIMO = 3   # por día: la cinta no tiene fin y con menos se ve siempre lo mismo


def leer(ids_gobiernos=None):
    with open(ORIGEN, encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    malas, vistas = [], set()
    dias = {(datetime.date(2024, 1, 1) + datetime.timedelta(d)).strftime("%m-%d") for d in range(366)}   # un año bisiesto
    for n, x in enumerate(filas, 2):
        ref = f"línea {n} ({x['dia']}, {x['efemeride'][:40]})"
        clave = (x["dia"], x["anio"], x["efemeride"])
        if clave in vistas:
            malas.append(f"{ref}: repetida")
        vistas.add(clave)
        if x["dia"] not in dias or not re.fullmatch(r"1[0-9]{3}|20\d\d", x["anio"]):
            malas.append(f"{ref}: el día o el año no se entienden")
        if not x["efemeride"] or not x["efemeride_en"]:
            malas.append(f"{ref}: falta el texto en castellano o en inglés")
        if max(len(x["efemeride"]), len(x["efemeride_en"])) > LARGO:
            malas.append(f"{ref}: pasa de {LARGO} letras")
        if ";" in x["efemeride"] + x["efemeride_en"]:
            malas.append(f"{ref}: tiene un punto y coma")
        if re.search(r"suicid", x["efemeride"] + x["efemeride_en"], re.I):
            malas.append(f"{ref}: tema sensible (CLAUDE.md)")
        if x["tema"] not in TEMAS:
            malas.append(f"{ref}: el tema \"{x['tema']}\" no existe")
        if not x["fuentes"] or len(x["fuentes"].split(" | ")) != len(x["url"].split(" | ")):
            malas.append(f"{ref}: cada fuente necesita su dirección")
        if x["gobierno"] and ids_gobiernos is not None and x["gobierno"] not in ids_gobiernos:
            malas.append(f"{ref}: el gobierno \"{x['gobierno']}\" no está en Historia de los gobiernos")
    por_dia = collections.Counter(x["dia"] for x in filas)
    faltan = [f"{d} ({por_dia[d]})" for d in sorted(dias) if por_dia[d] < MINIMO]
    if faltan:
        malas.append(f"días con menos de {MINIMO}: " + ", ".join(faltan))
    if malas:
        raise SystemExit("Efemérides (datos/manual/efemerides.csv), el sitio no se armó:\n" + "\n".join(malas[:40]))
    return filas


def escribir(ids_gobiernos=None):
    filas = leer(ids_gobiernos)
    dir_ = DATOS / "efemerides"
    dir_.mkdir(parents=True, exist_ok=True)
    for pre, col in (("", "efemeride"), ("en-", "efemeride_en")):
        for m in range(1, 13):
            mes = {}
            for x in filas:
                if x["dia"][:2] == f"{m:02}":
                    mes.setdefault(x["dia"][3:], []).append([int(x["anio"]), x[col]] + ([x["gobierno"]] if x["gobierno"] else []))
            (dir_ / f"{pre}{m:02}.json").write_text(json.dumps(mes, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    with open(DATOS / "efemerides.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["mes", "dia", "anio", "efemeride", "tema", "fuentes", "url"])
        for x in filas:
            w.writerow([MESES[int(x["dia"][:2]) - 1], int(x["dia"][3:]), x["anio"], x["efemeride"], x["tema"], x["fuentes"], x["url"]])
    return len(filas)
