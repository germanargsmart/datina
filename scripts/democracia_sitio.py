"""Los datos de la herramienta Salud democrática (salud-democratica.html, 28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md).

Lee lo que dejan en datos/manual/ los programas de cada fuente (democracia_vdem.py, democracia_latinobarometro.py, democracia_lapop.py y
democracia_pew.py, que se corren aparte, con los microdatos fuera del repositorio) y las cifras publicadas de democracia_encuestas.csv, y arma:
- datos/salud_democratica.json, lo único que baja scripts/salud.js
- las filas de las cuatro tablas que se descargan (TABLAS), que escribe 02_procesar.py
- resumen(): los años de la página, para la plantilla ({{salud_democratica.…}})

Las reglas de la página, que decidió el autor el 28 de noviembre de 2026:
- cada encuesta en su panel, con su pregunta y su base, nunca unida a otra en una línea;
- un margen en cada punto: el de LAPOP con el diseño de la muestra, el de Latinobarómetro y Pew de muestreo simple, que es un piso;
- un cambio de método no se saca ni cambia la forma del punto: lleva una aclaración (NOTAS), con el mismo criterio en todas las fuentes;
- las zonas son las cuatro de Pew (AMBA, Centro, Norte y Sur), las únicas en las que entran las tres encuestas.
Las cifras de Latinobarómetro son las de los microdatos (tienen casos y margen): tres oleadas se separan del informe en más de un punto, y lo
dicen en su nota. La de 2026, sin microdatos, es la del informe, sin margen.
"""
import csv
import json
import math
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
MANUAL = RAIZ / "datos" / "manual"
DESDE_VDEM = 1810  # decisión del autor del 28 de noviembre de 2026
VDEM = ["v2x_libdem", "v2x_polyarchy", "v2x_freexp_altinf", "v2xel_frefair", "v2x_jucon", "v2xlg_legcon", "v2x_civlib", "v2xca_academ", "v2x_regime"]
INDICADORES = ["apoyo_democracia", "satisfaccion_democracia"]
ZONAS = ["AMBA", "Centro", "Norte", "Sur"]
REGIONES = ["Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"]

# las aclaraciones de cada medición: (fuente, año) -> texto. Un cambio de método se aclara igual en todas las fuentes
NOTAS = {
    ("LAPOP", 2014): "Desde esta ronda, de 16 años o más (la edad de votar desde 2012)",
    ("LAPOP", 2021): "Encuesta telefónica, a celulares, por la pandemia",
    ("LAPOP", 2026): "Muestra nueva, armada sobre el último censo y más chica",
    ("Pew", 2013): "Cifra publicada por Pew: la base pública de ese año no trae la pregunta, y no tiene margen",
}
# las notas académicas, solo de trabajos leídos enteros (docs/investigacion/lecturas.md)
NOTAS_ACADEMICAS = [
    {"titulo": "La opinión que reacciona como un termostato",
     "texto": "Claassen (2020) encontró, con datos de 135 países hasta 2017, que cuando la democracia liberal avanza el apoyo de la gente baja "
              "enseguida, y cuando retrocede sube. Tai, Hu y Solt (2024) mostraron que, al tener en cuenta la incertidumbre de medir la "
              "opinión, ese efecto deja de ser significativo, y el debate sigue abierto. Ninguno de los dos trabajos llega a 2024.",
     "citas": [["Claassen, C. (2020). In the Mood for Democracy? Democratic Support as Thermostatic Opinion. American Political Science Review, 114(1), 36-53.",
                "https://doi.org/10.1017/S0003055419000558"],
               ["Tai, Y., Hu, Y. y Solt, F. (2024). Democracy, Public Support, and Measurement Uncertainty. American Political Science Review, 118(1), 512-518.",
                "https://doi.org/10.1017/S0003055422000429"]]},
    {"titulo": "La explicación de Latinobarómetro",
     "texto": "El informe 2024 de Latinobarómetro atribuye la suba de trece puntos del apoyo en la Argentina a la alternancia en el poder, y "
              "señala lo mismo en Panamá. En la Argentina, además, bajó seis puntos la preferencia por un gobierno autoritario. Es la lectura "
              "del organismo, no una prueba.",
     "citas": [["Corporación Latinobarómetro (2024). Informe 2024, pp. 30 y 33.",
                "https://www.latinobarometro.org/documents/LAT-2024/latinobarometro-informe-2024.pdf"]]},
    {"titulo": "Los votantes de Milei y la democracia",
     "texto": "Murillo y Oliveros (2024) citan una encuesta de 2023 en la que los votantes de Milei de la primera vuelta estaban menos de acuerdo "
              "que los de Bullrich con que la democracia es mejor que cualquier otra forma de gobierno. El artículo no da la muestra ni el detalle de "
              "esa encuesta, que no se pudo leer.",
     "citas": [["Murillo, M. V. y Oliveros, V. (2024). Argentina 2023: la irrupción de Javier Milei en la política argentina. Revista de Ciencia Política, 44(2), p. 173.",
                "https://doi.org/10.4067/S0718-090X2024005000116"]]},
]
# cómo pregunta cada encuesta y qué cuenta como sí
PREGUNTAS = {
    ("Latinobarómetro", "apoyo_democracia"): ("Elige \"la democracia es preferible a cualquier otra forma de gobierno\" entre tres frases", "con \"no sabe\" en la base"),
    ("LAPOP", "apoyo_democracia"): ("De acuerdo (5 a 7 de 7) con que la democracia, aun con problemas, es mejor que cualquier otra forma de gobierno", "solo respuestas válidas"),
    ("Latinobarómetro", "satisfaccion_democracia"): ("Muy y más bien satisfechos con el funcionamiento de la democracia", "con \"no sabe\" en la base"),
    ("LAPOP", "satisfaccion_democracia"): ("Muy satisfechos y satisfechos con el funcionamiento de la democracia", "solo respuestas válidas"),
    ("Pew", "satisfaccion_democracia"): ("Muy y algo satisfechos con cómo funciona la democracia", "con \"no sabe\" en la base"),
}


def leer(nombre):
    with open(MANUAL / nombre, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def margen_simple(p, n):
    return round(196 * math.sqrt(p / 100 * (1 - p / 100) / n), 2)


def sin_tilde(s):
    return re.sub(r"[^a-z]", "", s.lower().translate(str.maketrans("áéíóú", "aeiou")))


def encuestas():
    """Una fila por fuente, año y pregunta: el país."""
    filas = []
    lb = leer("democracia_latinobarometro.csv")
    es = {"apoyo_democracia": lambda t: "democraciaespreferible" in sin_tilde(t),
          "satisfaccion_democracia": lambda t: "satisf" in t.lower() and not re.search(r"no muy|nada|insatisf|no satisf|no est|no sabe|no contesta|no responde", t.lower())}
    publicadas = {(int(r["anio"]), r["indicador"]): float(r["valor"]) for r in leer("democracia_encuestas.csv") if r["fuente"] == "Latinobarómetro"
                  and r["territorio"] == "Argentina"}
    for ind in INDICADORES:
        anios = sorted({int(r["anio"]) for r in lb if r["indicador"] == ind})
        for a in anios:
            rs = [r for r in lb if r["indicador"] == ind and int(r["anio"]) == a]
            p, n = sum(float(r["porcentaje"]) for r in rs if es[ind](r["respuesta"])), int(rs[0]["casos_territorio"])
            pub = publicadas.get((a, ind))
            nota = f"El informe de Latinobarómetro publica {str(pub).rstrip('0').rstrip('.')}%: esta cifra sale de los microdatos" if pub is not None and abs(pub - p) > 1 else ""
            filas.append(["Latinobarómetro", a, ind, round(p, 2), margen_simple(p, n), n, "18 años o más", "cara a cara", nota, ""])
        for (a, i), v in sorted(publicadas.items()):
            if i == ind and a > max(anios):
                filas.append(["Latinobarómetro", a, ind, v, "", "", "18 años o más", "cara a cara",
                              "Cifra del informe de Latinobarómetro: todavía no hay microdatos, y no tiene margen", ""])
    for r in leer("democracia_lapop.csv"):
        if r["indicador"] in INDICADORES:
            a = int(r["anio"])
            filas.append(["LAPOP", a, r["indicador"], round(float(r["porcentaje"]), 2), round(float(r["margen"]), 2), int(r["casos_validos"]),
                          r["universo"], r["modo"].split(",")[0], NOTAS.get(("LAPOP", a), ""), f"https://doi.org/{r['doi']}" if r["doi"] else ""])
    for r in leer("democracia_pew.csv"):
        if r["indicador"] == "satisfaccion_democracia":
            p, n = float(r["porcentaje"]), int(r["casos_encuesta"])
            filas.append(["Pew", int(r["anio"]), r["indicador"], round(p, 2), margen_simple(p, n), n, "18 años o más", "cara a cara", NOTAS.get(("Pew", int(r["anio"])), ""), ""])
    pew_anios = {f[1] for f in filas if f[0] == "Pew"}
    for r in leer("democracia_encuestas.csv"):
        if r["fuente"] == "Pew" and r["indicador"] == "satisfaccion_democracia" and int(r["anio"]) not in pew_anios:
            filas.append(["Pew", int(r["anio"]), r["indicador"], float(r["valor"]), "", "", r["universo"], "cara a cara", NOTAS.get(("Pew", int(r["anio"])), ""), ""])
    return sorted(filas, key=lambda f: (f[0], f[2], f[1]))


def territorios(nombre, fuente, lista):
    filas = []
    for r in leer(nombre):
        if r["indicador"] not in INDICADORES:
            continue
        p, n = float(r["porcentaje"]), int(r["casos_territorio"])
        m = float(r["margen"]) if r.get("margen") else margen_simple(p, n)
        filas.append([fuente, r["periodo"], r["oleadas"], r["territorio"], r["indicador"], round(p, 2), round(m, 2), "diseño" if r.get("margen") else "simple", n,
                      round(float(r["pais_mismas_oleadas"]), 2) if r["pais_mismas_oleadas"] else "", r["provincias"]])
    assert {f[3] for f in filas} == set(lista) | {"Argentina"}, f"{nombre}: territorios inesperados"
    return filas


def tablas():
    """Las cuatro tablas que se descargan, como listas de diccionarios (02 las escribe en sitio/datos/)."""
    d = lambda cols, filas: [dict(zip(cols, f)) for f in filas]
    vd = [r for r in leer("democracia_vdem.csv") if r["variable"] in VDEM and int(r["anio"]) >= DESDE_VDEM]
    nombres = {r["variable"]: r["descripcion"] for r in leer("democracia_vdem_variables.csv")}
    cols_t = ["fuente", "periodo", "anios", "territorio", "indicador", "porcentaje", "margen", "margen_calculo", "casos", "pais_mismos_anios", "provincias"]
    return {
        "salud_democratica_vdem": [{"anio": int(r["anio"]), "variable": r["variable"], "descripcion": nombres[r["variable"]], "valor": float(r["valor"]),
                                    "bajo": float(r["bajo"]) if r["bajo"] else None, "alto": float(r["alto"]) if r["alto"] else None} for r in vd],
        "salud_democratica_encuestas": d(["fuente", "anio", "indicador", "porcentaje", "margen", "casos", "universo", "modo", "nota", "doi"], encuestas()),
        "salud_democratica_zonas": d(cols_t, territorios("democracia_latinobarometro_zonas.csv", "Latinobarómetro", ZONAS)
                                     + territorios("democracia_lapop_zonas.csv", "LAPOP", ZONAS) + territorios("democracia_pew_regiones.csv", "Pew", ZONAS)),
        "salud_democratica_regiones": d(cols_t, territorios("democracia_latinobarometro_regiones.csv", "Latinobarómetro", REGIONES)),
    }


def resumen():
    """Los años de la página, para la plantilla."""
    t = tablas()
    enc = t["salud_democratica_encuestas"]
    vd = t["salud_democratica_vdem"]
    anios = lambda f: sorted({r["anio"] for r in enc if r["fuente"] == f})
    return {"vdem_desde": min(r["anio"] for r in vd), "vdem_hasta": max(r["anio"] for r in vd), "encuestas_desde": min(r["anio"] for r in enc),
            "encuestas_hasta": max(r["anio"] for r in enc), "lb_desde": anios("Latinobarómetro")[0], "lb_hasta": anios("Latinobarómetro")[-1],
            "lapop_desde": anios("LAPOP")[0], "lapop_hasta": anios("LAPOP")[-1], "pew_desde": anios("Pew")[0], "pew_hasta": anios("Pew")[-1]}


def armar_json(carpeta):
    t = tablas()
    vd = {}
    for r in t["salud_democratica_vdem"]:
        vd.setdefault(r["variable"], []).append([r["anio"], r["valor"], r["bajo"], r["alto"]])
    nombres = {r["variable"]: r["descripcion"] for r in t["salud_democratica_vdem"]}
    datos = {
        "vdem": vd, "vdem_nombres": nombres,
        "encuestas": [[r["fuente"], r["anio"], r["indicador"], r["porcentaje"], r["margen"] if r["margen"] != "" else None, r["nota"]] for r in t["salud_democratica_encuestas"]],
        "preguntas": [[f, i, q, b] for (f, i), (q, b) in PREGUNTAS.items()],
        "zonas": [[r["fuente"], r["periodo"], r["anios"], r["territorio"], r["indicador"], r["porcentaje"], r["margen"], r["margen_calculo"], r["casos"],
                   r["pais_mismos_anios"] if r["pais_mismos_anios"] != "" else None, r["provincias"]] for r in t["salud_democratica_zonas"]],
        "regiones": [[r["periodo"], r["anios"], r["territorio"], r["indicador"], r["porcentaje"], r["margen"], r["pais_mismos_anios"] if r["pais_mismos_anios"] != "" else None]
                     for r in t["salud_democratica_regiones"]],
        "notas": NOTAS_ACADEMICAS,
    }
    (carpeta / "salud_democratica.json").write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    return f"salud democrática: {len(datos['encuestas'])} mediciones, {len(vd)} variables de V-Dem, {len(datos['zonas'])} filas por zona"


# ======================================================================================================================================
# Mapa de creencias (mapa-de-creencias.html, 29 de noviembre de 2026). Decisiones del autor: un panel por encuesta, como Salud democrática;
# cinco preguntas (católicos, sin religión, evangélicos, confianza en la Iglesia e importancia de la religión); la libertad de religión
# de V-Dem en su propia vista, en la escala de la pregunta (0 a 4), con los dos índices de Pew en tarjetas. Latinobarómetro 2020 va hueco,
# con su nota, en las preguntas de religión: la región y la ciudad no coinciden, y muchos no contestan.
# Las series: "Pew" son las encuestas de primavera (Global Attitudes), calculadas con sus bases, y "Pew (religión)" la comparación que publica
# Pew entre "Religion in Latin America" (2013-14, desde su base) y las preguntas de religión de la encuesta de primavera de 2024 (la cifra
# publicada en el informe de enero de 2026: la base pública de 2024 marca la religión "NOT FOR POINT ESTIMATES"). Por eso la importancia de la
# religión de 2024 va solo en "Pew", calculada, y en "Pew (religión)" queda la de 2013-14, que Pew dice que no se compara con la de 2024. Los
# evangélicos de Global Attitudes no sirven para el nivel (DEMOCRACIA_RELIGION.md) y quedan fuera.
# ======================================================================================================================================
CREENCIAS = ["catolicos", "sin_religion", "evangelicos", "confianza_iglesia", "religion_muy_importante"]
# los nombres de Pew y del CONICET, llevados a los de la herramienta
NOMBRE_IND = {"religion_catolica": "catolicos", "religion_evangelica": "evangelicos"}
SERIES = ["Latinobarómetro", "LAPOP", "Pew", "Pew (religión)", "CONICET"]
VDEM_RELIGION = ["v2clrelig_osp", "v2clrelig_mean", "v2clrelig_nr"]
# las aclaraciones: (serie, indicador o None para todas, año) -> texto. Un cambio de método se aclara igual en todas las fuentes
NOTAS_CREENCIAS = {
    ("LAPOP", None, 2014): NOTAS[("LAPOP", 2014)],
    ("LAPOP", None, 2021): NOTAS[("LAPOP", 2021)],
    ("LAPOP", None, 2026): NOTAS[("LAPOP", 2026)],
    ("LAPOP", "catolicos", 2019): "Desde esta ronda, otra pregunta de religión, con otra lista de respuestas",
    ("LAPOP", "sin_religion", 2019): "Desde esta ronda, otra pregunta de religión, con otra lista de respuestas",
    ("Pew", "catolicos", 2014): "Desde este año, otra pregunta: la religión actual, con una lista. Antes, si se consideraba católico, de otra religión o de ninguna",
    ("Pew", "sin_religion", 2014): "Desde este año, otra pregunta: la religión actual, con una lista. Antes, si se consideraba católico, de otra religión o de ninguna",
    ("Pew (religión)", "religion_muy_importante", 2013): "Pew dice que esta pregunta no se compara con la de su encuesta de 2024, que va en el panel de las encuestas de primavera",
}
# las series de dos puntos que no se unen en una línea, porque la fuente dice que no se comparan
SIN_LINEA = set()
LB_EN_DUDA = 2020
PREGUNTAS_CREENCIAS = {
    ("Latinobarómetro", "catolicos"): ("Se declara católico cuando le preguntan su religión", "con \"no sabe\" en la base"),
    ("Latinobarómetro", "sin_religion"): ("Dice no tener religión, o ser ateo o agnóstico", "con \"no sabe\" en la base"),
    ("Latinobarómetro", "evangelicos"): ("Se declara de una iglesia evangélica (sin especificar, bautista, metodista o pentecostal)", "con \"no sabe\" en la base"),
    ("Latinobarómetro", "confianza_iglesia"): ("Mucha o algo de confianza en la Iglesia", "con \"no sabe\" en la base"),
    ("LAPOP", "catolicos"): ("Se declara católico cuando le preguntan su religión", "solo respuestas válidas"),
    ("LAPOP", "sin_religion"): ("Dice no tener religión, o ser ateo o agnóstico", "solo respuestas válidas"),
    ("LAPOP", "confianza_iglesia"): ("Confía en la Iglesia católica (5 a 7 en una escala de 1 a 7)", "solo respuestas válidas"),
    ("Pew", "catolicos"): ("Se declara católico (encuestas de primavera, Global Attitudes)", "con \"no sabe\" en la base"),
    ("Pew", "sin_religion"): ("Ateo, agnóstico o de ninguna religión en particular (encuestas de primavera)", "con \"no sabe\" en la base"),
    ("Pew", "religion_muy_importante"): ("La religión es muy importante en su vida (encuestas de primavera)", "con \"no sabe\" en la base"),
    ("Pew (religión)", "catolicos"): ("Se declara católico (la comparación de religión de Pew)", "con \"no sabe\" en la base"),
    ("Pew (religión)", "sin_religion"): ("Ateo, agnóstico o de ninguna religión en particular (la comparación de religión de Pew)", "con \"no sabe\" en la base"),
    ("Pew (religión)", "evangelicos"): ("Evangélico o protestante (la comparación de religión de Pew)", "con \"no sabe\" en la base"),
    ("Pew (religión)", "religion_muy_importante"): ("La religión es muy importante en su vida (Religion in Latin America)", "con \"no sabe\" en la base"),
    ("CONICET", "catolicos"): ("Se declara católico (Encuesta sobre Creencias y Actitudes Religiosas)", "localidades de 5.000 habitantes o más"),
    ("CONICET", "sin_religion"): ("Sin filiación religiosa (Encuesta sobre Creencias y Actitudes Religiosas)", "localidades de 5.000 habitantes o más"),
    ("CONICET", "evangelicos"): ("Evangélico (Encuesta sobre Creencias y Actitudes Religiosas)", "localidades de 5.000 habitantes o más"),
}
# las notas académicas de Mapa de creencias, solo de trabajos leídos enteros (docs/investigacion/lecturas.md, notas 4 y 5)
_CEIL = ["Mallimaci, F., Esquivel, J. C. y Giménez Béliveau, V. (2020). Creencias religiosas en Argentina 2019: cambios y continuidades. Sociedad y Religión, 30(55).",
         "https://www.redalyc.org/journal/3872/387266813004/387266813004.pdf"]
NOTAS_ACADEMICAS_CREENCIAS = [
    {"titulo": "El cambio religioso entre 2008 y 2019",
     "texto": "Según las dos encuestas del CEIL-CONICET, los católicos bajaron de 76,5% a 62,9%, los sin religión subieron de 11,3% a 18,9% y los "
              "evangélicos, de 9% a 15,3%. En el Noroeste y el Noreste creció sobre todo lo evangélico, y en el AMBA, el Centro, Cuyo y la "
              "Patagonia, sobre todo la falta de religión. La encuesta cubre localidades de 5.000 habitantes o más y no da márgenes por región.",
     "citas": [_CEIL]},
    {"titulo": "Creer por cuenta propia",
     "texto": "En la encuesta de 2019 del CEIL-CONICET, el 59,9% dice relacionarse con Dios por su cuenta, sin pasar por una institución. Los "
              "autores lo llaman \"cuentapropismo religioso\": es su interpretación, no algo que la encuesta mida con ese nombre.",
     "citas": [_CEIL]},
]
# los dos índices de restricciones a la religión de Pew: cifras leídas en sus gráficos (democracia_encuestas.csv)
RESTRICCIONES = {"restricciones_gobierno_religion": "Restricciones del gobierno a la religión", "hostilidades_sociales_religion": "Hostilidades sociales por la religión"}


def _nota(serie, ind, a, extra=""):
    partes = [NOTAS_CREENCIAS.get((serie, None, a), ""), NOTAS_CREENCIAS.get((serie, ind, a), ""), extra]
    return ". ".join(p for p in partes if p)


def creencias_encuestas():
    """Una fila por serie, año y pregunta, el país: serie, anio, indicador, porcentaje, margen, casos, universo, modo, nota, doi, hueco."""
    import democracia_latinobarometro as dlb
    filas = []
    lb = leer("democracia_latinobarometro.csv")
    publicadas = {(int(r["anio"]), NOMBRE_IND.get(r["indicador"], r["indicador"])): float(r["valor"]) for r in leer("democracia_encuestas.csv")
                  if r["fuente"] == "Latinobarómetro" and r["territorio"] == "Argentina"}
    es = {"catolicos": dlb.es_catolico, "evangelicos": dlb.es_evangelico, "sin_religion": dlb.es_sin_religion, "confianza_iglesia": dlb.confia}
    for ind, f in es.items():
        col = "confianza_iglesia" if ind == "confianza_iglesia" else "religion"
        for a in sorted({int(r["anio"]) for r in lb if r["indicador"] == col}):
            rs = [r for r in lb if r["indicador"] == col and int(r["anio"]) == a]
            p, n = sum(float(r["porcentaje"]) for r in rs if f(r["respuesta"])), int(rs[0]["casos_territorio"])
            hueco = a == LB_EN_DUDA and col == "religion"
            extra = ""
            if hueco:
                nc = sum(float(r["porcentaje"]) for r in rs if dlb.clase_religion(r["respuesta"]) == "no_contesta")
                extra = f"Oleada en duda: el {round(nc)}% no contesta o no sabe, y la región y la ciudad de la encuesta no coinciden"
            pub = publicadas.get((a, ind))
            if pub is not None and abs(pub - p) > 1:
                extra = (extra + ". " if extra else "") + f"El informe de Latinobarómetro publica {str(pub).rstrip('0').rstrip('.')}%" + (
                    ": cuenta solo \"ninguna\", y esta cifra suma ateos y agnósticos, como LAPOP y Pew" if ind == "sin_religion" else ": esta cifra sale de los microdatos")
            filas.append(["Latinobarómetro", a, ind, round(p, 2), margen_simple(p, n), n, "18 años o más", "cara a cara", _nota("Latinobarómetro", ind, a, extra), "", hueco])
    for r in leer("democracia_lapop.csv"):
        if r["indicador"] in CREENCIAS:
            a = int(r["anio"])
            filas.append(["LAPOP", a, r["indicador"], round(float(r["porcentaje"]), 2), round(float(r["margen"]), 2), int(r["casos_validos"]),
                          r["universo"], r["modo"].split(",")[0], _nota("LAPOP", r["indicador"], a), f"https://doi.org/{r['doi']}" if r["doi"] else "", False])
    for r in leer("democracia_pew.csv"):
        ind = NOMBRE_IND.get(r["indicador"], r["indicador"])
        serie = "Pew (religión)" if r["encuesta"].startswith("Religion") else "Pew"
        if ind not in CREENCIAS or (serie, ind) not in PREGUNTAS_CREENCIAS:
            continue
        p, n, a = float(r["porcentaje"]), int(r["casos_encuesta"]), int(r["anio"])
        filas.append([serie, a, ind, round(p, 2), margen_simple(p, n), n, r["universo"], "cara a cara", _nota(serie, ind, a), "", False])
    hechas = {(f[0], f[1], f[2]) for f in filas}
    for r in leer("democracia_encuestas.csv"):
        ind, a = NOMBRE_IND.get(r["indicador"], r["indicador"]), int(r["anio"])
        if r["territorio"] != "Argentina" or ind not in CREENCIAS:
            continue
        if r["fuente"] == "CONICET":
            filas.append(["CONICET", a, ind, float(r["valor"]), "", "", r["universo"], "cara a cara", _nota("CONICET", ind, a), "", False])
        elif (r["fuente"] == "Pew" and ("Pew (religión)", a, ind) not in hechas and "Religion in Latin America" in r["documento"]
              and ("Pew", a, ind) not in hechas):  # lo que ya está calculado de la misma encuesta de primavera no se repite
            filas.append(["Pew (religión)", a, ind, float(r["valor"]), "", "", r["universo"], "cara a cara",
                          _nota("Pew (religión)", ind, a, "Cifra publicada por Pew, de su encuesta de primavera de " + str(a) + ", que compara con la de 2013-14. La base pública no permite calcularla, y no tiene margen"), "", False])
    return sorted(filas, key=lambda f: (SERIES.index(f[0]), f[2], f[1]))


def creencias_territorios(nombre, fuente, lista):
    filas = []
    for r in leer(nombre):
        ind = NOMBRE_IND.get(r["indicador"], r["indicador"])
        if ind not in CREENCIAS:
            continue
        p, n = float(r["porcentaje"]), int(r["casos_territorio"])
        m = float(r["margen"]) if r.get("margen") else margen_simple(p, n)
        filas.append([fuente, r["periodo"], r["oleadas"], r["territorio"], ind, round(p, 2), round(m, 2), "diseño" if r.get("margen") else "simple", n,
                      round(float(r["pais_mismas_oleadas"]), 2) if r["pais_mismas_oleadas"] else "", r["provincias"]])
    assert {f[3] for f in filas} == set(lista) | {"Argentina"}, f"{nombre}: territorios inesperados"
    return filas


def creencias_tablas():
    """Las cinco tablas de Mapa de creencias que se descargan (02 las escribe en sitio/datos/)."""
    d = lambda cols, filas: [dict(zip(cols, f)) for f in filas]
    cols_t = ["fuente", "periodo", "anios", "territorio", "indicador", "porcentaje", "margen", "margen_calculo", "casos", "pais_mismos_anios", "provincias"]
    nombres = {r["variable"]: r["descripcion"] for r in leer("democracia_vdem_variables.csv")}
    libertad = [{"fuente": "V-Dem", "anio": int(r["anio"]), "variable": r["variable"], "descripcion": nombres[r["variable"]], "valor": float(r["valor"]),
                 "bajo": float(r["bajo"]) if r["bajo"] else None, "alto": float(r["alto"]) if r["alto"] else None}
                for r in leer("democracia_vdem.csv") if r["variable"] in VDEM_RELIGION and int(r["anio"]) >= DESDE_VDEM]
    libertad += [{"fuente": "Pew", "anio": int(r["anio"]), "variable": r["indicador"], "descripcion": f"{RESTRICCIONES[r['indicador']]}, de 0 a 10 ({r['nota'].rstrip('.').lower()}, según Pew)",
                  "valor": float(r["valor"]), "bajo": None, "alto": None} for r in leer("democracia_encuestas.csv") if r["indicador"] in RESTRICCIONES]
    conicet = [{"anio": int(r["anio"]), "region": r["territorio"], "indicador": NOMBRE_IND.get(r["indicador"], r["indicador"]), "porcentaje": float(r["valor"]),
                "lugar": r["lugar"], "nota": r["nota"]} for r in leer("democracia_encuestas.csv") if r["fuente"] == "CONICET"]
    return {
        "mapa_creencias_encuestas": d(["serie", "anio", "indicador", "porcentaje", "margen", "casos", "universo", "modo", "nota", "doi", "en_duda"],
                                      [f[:10] + ["sí" if f[10] else ""] for f in creencias_encuestas()]),
        "mapa_creencias_zonas": d(cols_t, creencias_territorios("democracia_latinobarometro_zonas.csv", "Latinobarómetro", ZONAS)
                                  + creencias_territorios("democracia_lapop_zonas.csv", "LAPOP", ZONAS) + creencias_territorios("democracia_pew_regiones.csv", "Pew", ZONAS)),
        "mapa_creencias_regiones": d(cols_t, creencias_territorios("democracia_latinobarometro_regiones.csv", "Latinobarómetro", REGIONES)),
        "mapa_creencias_conicet": sorted(conicet, key=lambda r: (r["indicador"], r["region"] != "Argentina", r["region"], r["anio"])),
        "mapa_creencias_libertad": libertad,
    }


# la vista Países (21 de diciembre de 2026, pedido del autor): los católicos en los ocho países de la primera oleada de Latinobarómetro. Las dos
# oleadas con microdatos salen de democracia_latinobarometro_paises.csv, con su margen, y la última medición, del informe, sin margen: es el
# mismo criterio de Salud democrática con la medición que todavía no tiene microdatos. Sin tabla descargable
BANDERAS_PAISES = {"Argentina": "ar", "Brasil": "br", "Chile": "cl", "México": "mx", "Paraguay": "py", "Perú": "pe", "Uruguay": "uy", "Venezuela": "ve"}
ROTULO_INFORME = {2026: "2025/26"}  # como rotula el informe la medición


def creencias_paises():
    """anios (la primera oleada y la última con microdatos), informe (el rótulo de la última medición) y paises, una lista por país: nombre,
    bandera, por oleada [católicos, margen, casos, no contesta] y del informe [católicos, evangélicos, sin religión]."""
    filas = leer("democracia_latinobarometro_paises.csv")
    anios = sorted({int(r["anio"]) for r in filas})
    respuestas = ("religion_catolica", "religion_evangelica", "sin_religion")
    pub = [r for r in leer("democracia_encuestas.csv") if r["fuente"] == "Latinobarómetro" and r["indicador"] in respuestas and int(r["anio"]) > anios[-1]]
    ult = max(int(r["anio"]) for r in pub)
    inf = {(r["territorio"], r["indicador"]): float(r["valor"]) for r in pub if int(r["anio"]) == ult}
    paises = []
    for t, bandera in BANDERAS_PAISES.items():
        olas = []
        for a in anios:
            f = {r["indicador"]: r for r in filas if r["territorio"] == t and int(r["anio"]) == a}
            v, n = float(f["catolicos"]["porcentaje"]), int(f["catolicos"]["casos_territorio"])
            olas.append([round(v, 2), margen_simple(v, n), n, round(float(f["no_contesta"]["porcentaje"]), 2)])
        paises.append([t, bandera, olas, [inf[t, i] for i in respuestas]])
    return {"anios": anios, "informe": ROTULO_INFORME[ult], "paises": sorted(paises, key=lambda p: -p[3][0])}


def creencias_resumen():
    """Los años de Mapa de creencias, para la plantilla ({{mapa_creencias.…}})."""
    t = creencias_tablas()
    enc, lib = t["mapa_creencias_encuestas"], t["mapa_creencias_libertad"]
    anios = lambda s: sorted({r["anio"] for r in enc if r["serie"] == s})
    vd = [r["anio"] for r in lib if r["fuente"] == "V-Dem"]
    return {"encuestas_desde": min(r["anio"] for r in enc), "encuestas_hasta": max(r["anio"] for r in enc), "lb_desde": anios("Latinobarómetro")[0],
            "lb_hasta": anios("Latinobarómetro")[-1], "conicet_desde": anios("CONICET")[0], "conicet_hasta": anios("CONICET")[-1],
            "vdem_desde": min(vd), "vdem_hasta": max(vd), "pew_restricciones": max(r["anio"] for r in lib if r["fuente"] == "Pew")}


def creencias_json(carpeta):
    t = creencias_tablas()
    vd = {}
    for r in t["mapa_creencias_libertad"]:
        if r["fuente"] == "V-Dem":
            vd.setdefault(r["variable"], []).append([r["anio"], r["valor"], r["bajo"], r["alto"]])
    datos = {
        "encuestas": [[r["serie"], r["anio"], r["indicador"], r["porcentaje"], r["margen"] if r["margen"] != "" else None, r["nota"], bool(r["en_duda"])]
                      for r in t["mapa_creencias_encuestas"]],
        "preguntas": [[s, i, q, b] for (s, i), (q, b) in PREGUNTAS_CREENCIAS.items()],
        "sin_linea": [list(x) for x in sorted(SIN_LINEA)],
        "zonas": [[r["fuente"], r["periodo"], r["anios"], r["territorio"], r["indicador"], r["porcentaje"], r["margen"], r["margen_calculo"], r["casos"],
                   r["pais_mismos_anios"] if r["pais_mismos_anios"] != "" else None, r["provincias"]] for r in t["mapa_creencias_zonas"]],
        "regiones": [[r["periodo"], r["anios"], r["territorio"], r["indicador"], r["porcentaje"], r["margen"], r["pais_mismos_anios"] if r["pais_mismos_anios"] != "" else None]
                     for r in t["mapa_creencias_regiones"]],
        "conicet": [[r["anio"], r["region"], r["indicador"], r["porcentaje"], r["nota"]] for r in t["mapa_creencias_conicet"]],
        "vdem": vd,
        "restricciones": [[r["variable"], r["anio"], r["valor"], r["descripcion"]] for r in t["mapa_creencias_libertad"] if r["fuente"] == "Pew"],
        "notas": NOTAS_ACADEMICAS_CREENCIAS,
        "paises": creencias_paises(),
    }
    (carpeta / "mapa_creencias.json").write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    return f"mapa de creencias: {len(datos['encuestas'])} mediciones, {len(datos['zonas'])} filas por zona, {len(datos['conicet'])} del CONICET"


if __name__ == "__main__":
    print(armar_json(RAIZ / "sitio" / "datos"))
    print(resumen())
    print(creencias_json(RAIZ / "sitio" / "datos"))
    print(creencias_resumen())
