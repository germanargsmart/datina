"""Maqueta de Democracia y creencias (28 de noviembre de 2026): arma la página de prueba y sus datos, fuera de sitio/.

Uso: python docs/roadmap/maqueta-democracia/maqueta.py CARPETA_DE_SALIDA
Toma sitio/rutas.html (la barra, el pie y el CSS de verdad), le cambia la sección de la herramienta por seccion.html y escribe en
CARPETA_DE_SALIDA maqueta.html, maqueta.css, maqueta.js y maqueta-datos.json. Los datos salen de las tablas de datos/manual/: ninguna
cifra ni año va escrito a mano. Para verla, servidor.py sirve esa carpeta y el resto desde sitio/. Se borra al integrar la herramienta.
"""
import csv
import json
import math
import re
import shutil
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent.parent
MANUAL = RAIZ / "datos" / "manual"


def leer(n):
    with open(MANUAL / n, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def margen_simple(p, n):
    """Muestreo simple: un piso, porque el diseño en conglomerados lo agranda."""
    return round(196 * math.sqrt(p / 100 * (1 - p / 100) / n), 2)


def datos():
    vd = leer("democracia_vdem.csv")
    var = ["v2x_polyarchy", "v2x_libdem", "v2x_freexp_altinf", "v2xel_frefair", "v2x_jucon", "v2xlg_legcon", "v2x_civlib",
           "v2xca_academ", "v2clrelig", "v2x_regime"]
    vdem = {v: [[int(r["anio"]), float(r["valor"]), float(r["bajo"]) if r["bajo"] else None, float(r["alto"]) if r["alto"] else None]
                for r in vd if r["variable"] == v and int(r["anio"]) >= 1810] for v in var}
    nombres = {r["variable"]: r["descripcion"] for r in leer("democracia_vdem_variables.csv")}

    enc = leer("democracia_encuestas.csv")
    lb = {ind: [[int(r["anio"]), float(r["valor"])] for r in enc if r["fuente"] == "Latinobarómetro" and r["territorio"] == "Argentina"
                and r["indicador"] == ind] for ind in ("apoyo_democracia", "satisfaccion_democracia")}
    lbmicro = leer("democracia_latinobarometro.csv")
    cat = {}
    for r in lbmicro:
        if r["indicador"] == "religion" and re.sub(r"[^a-z]", "", r["respuesta"].lower().translate(str.maketrans("áéíóú", "aeiou"))).startswith("catol"):
            cat[int(r["anio"])] = cat.get(int(r["anio"]), 0) + float(r["porcentaje"])
    lb["catolicos"] = sorted([a, round(v, 2)] for a, v in cat.items())

    lp = leer("democracia_lapop.csv")
    lapop = {ind: [[int(r["anio"]), float(r["porcentaje"]), float(r["margen"]), r["modo"]] for r in lp if r["indicador"] == ind]
             for ind in ("apoyo_democracia", "satisfaccion_democracia", "catolicos", "sin_religion", "derechos_basicos_protegidos")}

    pw = leer("democracia_pew.csv")
    pew = {}
    for ind in ("satisfaccion_democracia", "religion_catolica", "sin_religion", "religion_muy_importante", "libertad_decir_muy_importante"):
        pew[ind] = [[int(r["anio"]), float(r["porcentaje"]), margen_simple(float(r["porcentaje"]), int(r["casos_encuesta"])), r["encuesta"]]
                    for r in pw if r["indicador"] == ind]
    # Pew 2024: la religión que la base no deja calcular, desde lo publicado
    for r in enc:
        if r["fuente"] == "Pew" and r["anio"] == "2024" and r["indicador"] in ("religion_catolica", "sin_religion"):
            pew[r["indicador"]].append([2024, float(r["valor"]), None, "Spring 2024, cifra publicada"])
    conicet = [[int(r["anio"]), float(r["valor"])] for r in enc if r["fuente"] == "CONICET" and r["territorio"] == "Argentina"
               and r["indicador"] in ("religion_catolica", "catolicos")]

    def zonas(nombre, fuente, margen_col=None):
        filas = []
        for r in leer(nombre):
            p, n = float(r["porcentaje"]), int(r["casos_territorio"])
            m = float(r[margen_col]) if margen_col and r.get(margen_col) else margen_simple(p, n)
            filas.append({"fuente": fuente, "periodo": r["periodo"], "oleadas": r["oleadas"], "t": r["territorio"],
                          "ind": {"religion_catolica": "catolicos"}.get(r["indicador"], r["indicador"]), "p": p, "n": n,
                          "pais": float(r["pais_mismas_oleadas"]) if r["pais_mismas_oleadas"] else None, "m": m,
                          "diseno": bool(margen_col), "prov": r["provincias"]})
        return filas
    z = zonas("democracia_latinobarometro_zonas.csv", "Latinobarómetro") + zonas("democracia_lapop_zonas.csv", "LAPOP", "margen") + \
        zonas("democracia_pew_regiones.csv", "Pew")
    regiones_lb = zonas("democracia_latinobarometro_regiones.csv", "Latinobarómetro")
    return {"vdem": vdem, "vdem_nombres": nombres, "lb": lb, "lapop": lapop, "pew": pew, "conicet": conicet, "zonas": z,
            "regiones_lb": regiones_lb}


def main():
    salida = Path(sys.argv[1]).resolve()
    salida.mkdir(parents=True, exist_ok=True)
    h = (RAIZ / "sitio" / "rutas.html").read_text(encoding="utf-8")
    i = h.index('<section class="tema herramienta" id="rutas"')
    n = 0
    for m in re.finditer(r"<section\b|</section>", h[i:]):
        n += 1 if m.group(0) != "</section>" else -1
        if n == 0:
            j = i + m.end()
            break
    h = h[:i] + (AQUI / "seccion.html").read_text(encoding="utf-8") + h[j:]
    h = re.sub(r'<script[^>]*src="[^"]*(rutas|maplibre)[^"]*"[^>]*></script>', "", h)
    h = re.sub(r'<link[^>]*maplibre[^>]*>', "", h)
    h = h.replace("</head>", '<link rel="stylesheet" href="maqueta.css"></head>', 1)
    h = h.replace("</body>", '<script src="maqueta.js" defer></script></body>', 1)
    h = h.replace("<title>Rutas comerciales", "<title>Democracia y creencias (maqueta)")
    (salida / "maqueta.html").write_text(h, encoding="utf-8", newline="\n")
    for f in ("maqueta.css", "maqueta.js"):
        shutil.copy(AQUI / f, salida / f)
    (salida / "maqueta-datos.json").write_text(json.dumps(datos(), ensure_ascii=False), encoding="utf-8", newline="\n")
    print("listo:", salida)


if __name__ == "__main__":
    main()
