"""Pew Research Center para Democracia y creencias: la Argentina en cada encuesta, desde los microdatos que publica la ARDA.

Se corre una vez por encuesta nueva y deja en datos/manual/democracia_pew.csv una fila por encuesta y pregunta: anio, encuesta,
campo, indicador, porcentaje, casos, casos_encuesta, universo, archivo, publicado, nota.

- Las encuestas: "Religion in Latin America" (campo de noviembre de 2013 a enero de 2014, anio 2013 como en
  democracia_encuestas.csv) y las de primavera de Global Attitudes con la Argentina: 2009, 2010, 2013, 2014, 2015, 2017, 2018, 2019,
  2023, 2024 y 2025.
- La base son todas las personas encuestadas, con "no sabe" y "no contesta" dentro del denominador, como los informes de Pew, y con
  su ponderador (`weight`).
- publicado: la cifra que Pew publicó para la Argentina (democracia_encuestas.csv), si la hay. El programa frena si alguna se separa
  más de TOLERANCIA (Pew publica enteros), salvo las anotadas en DIFERENCIAS con su motivo.
- La composición religiosa de 2024 y 2025 no se calcula: Pew marca esas variables "NOT FOR POINT ESTIMATES" en la base pública.
  Para 2024 vale la cifra publicada.
- Cortes de pregunta: de 2009 a 2013 Global Attitudes pregunta "¿Se considera católico, de otra religión cristiana, de otra
  religión o de ninguna?", y desde 2014 "¿Cuál es su religión actual?", con una lista. Los sin religión de la primera son "ninguna" y
  los de la segunda, ateos, agnósticos y "nada en particular". Los evangélicos se cuentan solo desde 2014.

democracia_pew_regiones.csv: las cuatro zonas de Pew y el país, en tres períodos fijados antes de mirar los resultados
(PERIODOS): periodo, oleadas, territorio, indicador, porcentaje, casos, casos_territorio, pais_mismas_oleadas, provincias,
casos_sin_region. Mismas columnas y reglas que democracia_latinobarometro_regiones.csv.
- Desde 2017 Pew divide la Argentina en cuatro zonas: AMBA, Centro, Norte (el Noroeste y el Noreste) y Sur (Cuyo y la Patagonia:
  Gran Mendoza está en el Sur). No son las seis regiones del INDEC y no se pueden llevar a ellas. Las seis regiones de 2013 a 2015
  (área metropolitana, Pampa, Noroeste, Noreste, Cuyo y Patagonia) y las provincias de 2009 sí se llevan a las cuatro (ZONA_DE).
- 2010 y Religion in Latin America no traen la región: quedan fuera. Tampoco hay margen, porque las bases no traen las unidades
  primarias de todos los años.
- provincias: en 2009, la provincia de cada caso. Los demás años no la traen, y la columna dice de qué región o estrato de Pew
  sale cada caso.

Los microdatos no se suben al repositorio ni al sitio: quedan en la carpeta de --fuentes, fuera del repositorio. La ARDA pide
citarla junto a quien hizo la encuesta, y Pew pide su descargo ("Pew Research Center bears no responsibility for the analyses or
interpretations of the data presented here"). Lo que sale de acá son agregados.

Uso: python scripts/democracia_pew.py --fuentes CARPETA
CARPETA tiene los .dta tal como se bajaron de la ARDA el 28 de noviembre de 2026 (pew_global_attitudes_AAAA_arda.dta y
pew_religion_latinoamerica_2014_arda.dta, de https://www.thearda.com/data-archive?fid=GAPAAAA y ?fid=RELLA13).
"""
import argparse
import csv
import re
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
MANUAL = RAIZ / "datos" / "manual"
SALIDA = MANUAL / "democracia_pew.csv"
SALIDA_REGIONES = MANUAL / "democracia_pew_regiones.csv"
PUBLICADAS = MANUAL / "democracia_encuestas.csv"
TOLERANCIA = 1.0
DIFERENCIAS = {}

RLA = "Religion in Latin America"
GAP = "Global Attitudes"
# anio -> (encuesta, archivo, ARDA)
ENCUESTAS = {(2013, RLA): ("pew_religion_latinoamerica_2014_arda.dta", "RELLA13")} | {
    (a, GAP): (f"pew_global_attitudes_{a}_arda.dta", f"GAP{a}") for a in (2009, 2010, 2013, 2014, 2015, 2017, 2018, 2019, 2023, 2024, 2025)}


# (anio, encuesta) -> (campo, universo). De la base de métodos de Pew por país
# (https://www.pewresearch.org/wp-json/prc-api/v2/interactive?slug=international-methodology-database, 2014 a 2025) y, para 2009,
# 2010, 2013 y Religion in Latin America, de la metodología de cada informe (docs/roadmap/DEMOCRACIA_RELIGION.md). Todas cara a cara
UNIVERSO = {
    (2013, RLA): ("2013-11/2014-01", "18 años o más, el 99% de la población adulta: sin Tierra del Fuego, zonas inaccesibles o poco pobladas ni pueblos de menos de 400 habitantes"),
    (2009, GAP): ("2009-05/2009-06", "18 años o más, muestra nacional (Pew no declara exclusiones)"),
    (2010, GAP): ("2010-04/2010-05", "18 años o más, muestra nacional por conglomerados (Pew no declara exclusiones)"),
    (2013, GAP): ("2013-03", "18 años o más, sin la población rural dispersa (8,8% de la población)"),
    (2014, GAP): ("2014-04/2014-05", "18 años o más, sin la población rural dispersa (6,5% de la población)"),
    (2015, GAP): ("2015-04", "18 años o más, sin la población rural dispersa"),
    (2017, GAP): ("2017-03/2017-04", "18 años o más, sin las zonas rurales dispersas"),
    (2018, GAP): ("", "18 años o más, sin la población en instituciones ni las zonas rurales dispersas"),
    (2019, GAP): ("2019-05/2019-07", "18 años o más, sin las zonas rurales dispersas ni las localidades menos pobladas"),
    (2023, GAP): ("2023-02/2023-04", "18 años o más, sin el Gran Salta (por una emergencia sanitaria), las zonas rurales dispersas ni las localidades menos pobladas"),
    (2024, GAP): ("2024-01/2024-03", "18 años o más, sin las zonas rurales dispersas ni las localidades poco pobladas"),
    (2025, GAP): ("2025-02/2025-04", "18 años o más, sin los municipios poco poblados, las zonas fuera de un municipio ni las viviendas colectivas"),
}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def es_muy(t):
    return norm(t).startswith("very")


def es_satisfecho(t):
    return norm(t) in ("verysatisfied", "somewhatsatisfied")


def es_catolico(t):
    return "catholic" in norm(t)


def es_evangelico(t):
    n = norm(t)
    return "evang" in n or n.startswith("protestant")


def es_sin_religion(t):
    n = norm(t)
    return n.startswith(("atheist", "agnostic", "nothing", "none")) or n.startswith("unaffiliated")


def es_si(t):
    return norm(t) == "yes"


def reza_a_diario(t):
    return norm(t) in ("severaltimesaday", "onceaday")


# indicador -> {(anio, encuesta): variable}, y qué respuesta cuenta. Las variables de cada año se buscaron una por una el 28 de
# noviembre de 2026 por su número de pregunta (las etiquetas de Stata cortan el texto en 80 caracteres).
SATISF = {(a, GAP): "SATISFIED_DEMOCRACY" for a in (2017, 2018, 2019, 2023, 2024, 2025)}
PREGUNTAS = {
    "satisfaccion_democracia": (SATISF, es_satisfecho),
    "libertad_medios_muy_importante": ({(2019, GAP): "PRESS_FREEDOM", (2024, GAP): "PRESS_FREEDOM"}, es_muy),
    "libertad_decir_muy_importante": ({(2019, GAP): "FREE_SPEECH", (2024, GAP): "FREE_SPEECH"}, es_muy),
    "libertad_internet_muy_importante": ({(2019, GAP): "INTERNET_FREEDOM", (2024, GAP): "INTERNET_FREEDOM"}, es_muy),
    "libertad_religion_muy_importante": ({(2019, GAP): "RELIGIOUS_FREEDOM"}, es_muy),
    "religion_muy_importante": ({(2013, RLA): "Q29", (2009, GAP): "Q93", (2010, GAP): "Q127", (2015, GAP): "Q152",
                                 **{(a, GAP): "RELIGION_IMPORT" for a in (2017, 2018, 2019, 2023, 2024, 2025)}}, es_muy),
    "religion_catolica": ({(2013, RLA): "qcurrel", (2009, GAP): "Q41ARG", (2010, GAP): "Q50ARG", (2013, GAP): "Q55ARG",
                           (2014, GAP): "qrelarg", (2015, GAP): "Q78ARG",
                           **{(a, GAP): "D_RELIG_ARGENTINA" for a in (2017, 2018, 2019, 2023)}}, es_catolico),
    "religion_evangelica": ({(2013, RLA): "qcurrel", (2014, GAP): "qrelarg", (2015, GAP): "Q78ARG",
                             **{(a, GAP): "D_RELIG_ARGENTINA" for a in (2017, 2018, 2019, 2023)}}, es_evangelico),
    "sin_religion": ({(2013, RLA): "qcurrel", (2009, GAP): "Q41ARG", (2010, GAP): "Q50ARG", (2013, GAP): "Q55ARG",
                      (2014, GAP): "qrelarg", (2015, GAP): "Q78ARG",
                      **{(a, GAP): "D_RELIG_ARGENTINA" for a in (2017, 2018, 2019, 2023)}}, es_sin_religion),
    "cree_en_dios": ({(2013, RLA): "Q60A"}, es_si),
    "cree_reencarnacion": ({(2013, RLA): "Q60G"}, es_si),
    "reza_a_diario": ({(2013, RLA): "Q58"}, reza_a_diario),
}


# la variable de región de la Argentina en cada base (2010 y Religion in Latin America no la traen)
REGION_VAR = {(2009, GAP): "Q108ARG", (2013, GAP): "Q207ARG", (2014, GAP): "Q175ARG", (2015, GAP): "Q213ARG",
              (2017, GAP): "QS5ARG", (2018, GAP): "QS5ARG", (2019, GAP): "QS5ARG", (2023, GAP): "REGION_ARGENTINA",
              (2024, GAP): "REGION_ARGENTINA", (2025, GAP): "REGION_ARGENTINA"}
ZONAS = ["AMBA", "Centro", "Norte", "Sur"]
ETIQUETA = {}
# la etiqueta de Pew (sin mayúsculas, espacios ni signos) -> zona. En 2009 son provincias: el "Gran Buenos Aires" y la Capital van
# al AMBA, y "Buenos Aires" es el resto de la provincia. En 2018 algunas etiquetas nombran la zona y la ciudad ("Centro- Gran Cor")
ZONA_DE = {
    "capitalfederal": "AMBA", "granbuenosaires": "AMBA", "buenosaires": "Centro", "santafe": "Centro", "cordoba": "Centro",
    "entrerios": "Centro", "lapampa": "Centro", "corrientes": "Norte", "tucuman": "Norte", "catamarca": "Norte", "chaco": "Norte",
    "larioja": "Norte", "mendoza": "Sur", "sanjuan": "Sur", "sanluis": "Sur", "rionegro": "Sur",
    "metropolitanarea": "AMBA", "pampa": "Centro", "northwest": "Norte", "northeast": "Norte", "cuyo": "Sur", "patagonia": "Sur",
    "amba": "AMBA", "centro": "Centro", "central": "Centro", "center": "Centro", "norte": "Norte", "north": "Norte",
    "sur": "Sur", "south": "Sur",
}
# fijados el 28 de noviembre de 2026, sin mirar los resultados: los años con región de Pew, en tres tramos
PERIODOS = {"2009-2015": [2009, 2013, 2014, 2015], "2017-2019": [2017, 2018, 2019], "2023-2025": [2023, 2024, 2025]}
MINIMO = 100
EN_REGIONES = ["satisfaccion_democracia", "religion_muy_importante", "religion_catolica", "sin_religion",
               "libertad_decir_muy_importante"]


def zona(etiqueta):
    n = norm(etiqueta)
    if n in ZONA_DE:
        return ZONA_DE[n]
    previa = norm(str(etiqueta).split("-")[0])  # 2018: "Centro- Gran Cor", "Norte- San Migue"
    if previa in ZONA_DE and previa != n:
        return ZONA_DE[previa]
    sys.exit(f"Región de Pew que no conozco: {etiqueta!r}")


def por_region(anios_datos):
    """Como en Latinobarómetro: una fila por período, territorio y pregunta, y cada zona con el país en sus mismos años."""
    filas, sin_cifra = [], []
    for periodo, anios in PERIODOS.items():
        todas = pd.concat([anios_datos[a].assign(anio=a, peso=anios_datos[a].weight / anios_datos[a].weight.mean())
                           for a in anios], ignore_index=True)
        for ind in EN_REGIONES:
            pregunta, cuenta = PREGUNTAS[ind]
            partes = [todas[todas.anio == a].assign(si=todas.loc[todas.anio == a, pregunta[(a, GAP)]].map(cuenta))
                      for a in anios if (a, GAP) in pregunta]
            if not partes:
                continue
            con = pd.concat(partes)
            pais_anio = {a: h.peso[h.si].sum() / h.peso.sum() for a, h in con.groupby("anio")}
            for territorio in ["Argentina"] + ZONAS:
                g = con if territorio == "Argentina" else con[con.zona == territorio]
                if len(g) < MINIMO:
                    sin_cifra.append(f"{periodo} {territorio} {ind}: {len(g)} casos")
                    continue
                provincias, comparacion = "", ""
                if territorio != "Argentina":
                    provincias = ", ".join(f"{p} {n}" for p, n in sorted(g.lugar.value_counts().items()))
                    pesos = g.groupby("anio").peso.sum()
                    comparacion = round(100 * sum(pesos[a] * pais_anio[a] for a in pesos.index) / pesos.sum(), 4)
                filas.append([periodo, " ".join(str(a) for a in sorted(g.anio.unique())), territorio, ind,
                              round(100 * g.peso[g.si].sum() / g.peso.sum(), 4), int(g.si.sum()), len(g), comparacion, provincias, 0])
    return filas, sin_cifra


# la composición religiosa que Pew no publicó para la Argentina: va con una nota en la tabla
SIN_VALIDAR = {
    "religion_catolica": "La pregunta de 2009 a 2013 es otra que la de 2014 en adelante.",
    "sin_religion": "La pregunta de 2009 a 2013 es otra que la de 2014 en adelante.",
    "religion_evangelica": ("En 2014 y 2015 da 9%, contra 15% en Religion in Latin America de 2013-14, que es la encuesta de "
                            "religión de Pew: no sirve para el nivel."),
}


def leer(carpeta: Path, clave):
    archivo = carpeta / ENCUESTAS[clave][0]
    it = pd.read_stata(archivo, iterator=True)
    nombres = {n.lower(): n for n in it.variable_labels()}
    vars_ = sorted({v for ind, (anios, _) in PREGUNTAS.items() for k, v in anios.items() if k == clave}
                   | ({REGION_VAR[clave]} if clave in REGION_VAR else set()))
    faltan = [v for v in vars_ + ["country", "weight"] if v.lower() not in nombres]
    if faltan:
        sys.exit(f"{clave}: la base no trae {faltan}")
    d = pd.read_stata(archivo, columns=[nombres[v.lower()] for v in ["country", "weight"] + vars_], convert_categoricals=True)
    d.columns = ["country", "weight"] + vars_
    d = d[d.country.astype(str) == "Argentina"]
    for v in vars_:
        d[v] = d[v].astype(str)
    if clave in REGION_VAR:
        # la misma etiqueta viene con otras mayúsculas según el año ("amba", "Amba"): se escribe como la primera vez que aparece
        d["lugar"] = d[REGION_VAR[clave]].str.strip().map(lambda t: "AMBA" if t.lower() == "amba" else ETIQUETA.setdefault(t.lower(), t))
        d["zona"] = d.lugar.map(zona)
    return d, archivo.name


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--fuentes", required=True, type=Path)
    carpeta = ap.parse_args().fuentes.resolve()
    if carpeta == RAIZ or RAIZ in carpeta.parents:
        sys.exit("Los microdatos van fuera del repositorio")
    publicadas = {}
    for r in csv.DictReader(open(PUBLICADAS, encoding="utf-8")):
        if r["fuente"] == "Pew" and r["territorio"] == "Argentina" and r["unidad"] == "%":
            # 2013 con campo 2013-11/2014-01 es Religion in Latin America; los demás años, Global Attitudes
            encuesta = RLA if r["campo"].startswith("2013-11") else GAP
            publicadas[(int(r["anio"]), encuesta, r["indicador"])] = float(r["valor"])
    filas, problemas, con_region = [], [], {}
    for clave in ENCUESTAS:
        d, archivo = leer(carpeta, clave)
        if clave in REGION_VAR:
            con_region[clave[0]] = d
        anio, encuesta = clave
        total = d.weight.sum()
        resumen = []
        for ind, (anios, cuenta) in PREGUNTAS.items():
            if clave not in anios:
                continue
            si = d[anios[clave]].map(cuenta)
            p = 100 * d.weight[si].sum() / total
            pub = publicadas.get((anio, encuesta, ind), "")
            if pub != "" and abs(p - pub) > TOLERANCIA and (anio, encuesta, ind) not in DIFERENCIAS:
                problemas.append(f"{anio} {encuesta} {ind}: da {p:.1f} y Pew publica {pub:.0f}")
            nota = ""
            if pub == "" and ind in SIN_VALIDAR:
                nota = ("Pew no publicó esta cifra para la Argentina: sale de la base y no se pudo comparar con un informe. "
                        + SIN_VALIDAR[ind])
            filas.append([anio, encuesta, UNIVERSO[clave][0], "Argentina", ind, round(p, 4), int(si.sum()), len(d), UNIVERSO[clave][1],
                          archivo, pub, nota])
            resumen.append(f"{ind} {p:.1f}" + (f" (publicado {pub:.0f})" if pub != "" else ""))
        print(f"{anio} {encuesta}: {len(d)} casos, " + ", ".join(resumen))
    if problemas:
        sys.exit("No coincide con lo publicado por Pew:\n" + "\n".join(problemas))
    with open(SALIDA, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "encuesta", "campo", "territorio", "indicador", "porcentaje", "casos", "casos_encuesta", "universo", "archivo",
                    "publicado", "nota"])
        w.writerows(filas)
    print(f"{SALIDA.name}: {len(filas)} filas, {sum(1 for f in filas if f[-2] != '')} con cifra publicada por Pew")
    regionales, sin_cifra = por_region(con_region)
    with open(SALIDA_REGIONES, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["periodo", "oleadas", "territorio", "indicador", "porcentaje", "casos", "casos_territorio", "pais_mismas_oleadas",
                    "provincias", "casos_sin_region"])
        w.writerows(regionales)
    print(f"{SALIDA_REGIONES.name}: {len(regionales)} filas en {len(PERIODOS)} períodos")
    for s in sin_cifra:
        print(f"  sin cifra, menos de {MINIMO} casos: {s}")


if __name__ == "__main__":
    main()
