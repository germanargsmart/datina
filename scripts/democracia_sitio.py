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


if __name__ == "__main__":
    print(armar_json(RAIZ / "sitio" / "datos"))
    print(resumen())
