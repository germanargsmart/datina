"""El laboratorio de problemas: una página en la que cualquiera elige un problema de su lugar y lo trabaja en siete pasos.

Desde el 1 de enero de 2027 (docs/aula/laboratorio/LABORATORIO.md). Es un prototipo: se corre a mano y no publica nada en sitio/.

    python scripts/aula_laboratorio.py                  (con --revisar controla los problemas sin armar la página)

Lee los textos de docs/aula/laboratorio/ (problemas.json, siglo.json y temas.js), el código (motor.js) y los estilos (laboratorio.css), y los datos de
las tablas que ya publica el sitio, de la tabla larga y de las escuelas y los hospitales. Escribe docs/aula/laboratorio/laboratorio.html, una sola página
que se abre sin servidor. La prueba es scripts/prueba_aula_laboratorio.mjs.
"""
import csv
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import aula_cuadernillo as cuadernillo

RAIZ = Path(__file__).resolve().parent.parent
LAB, TABLAS = RAIZ / "docs/aula/laboratorio", RAIZ / "sitio/datos"
MIN_ALUMNOS = 50                                                # Aprender: un departamento con menos alumnos evaluados no se muestra

# lo que no va en ningún problema: los temas sensibles, los términos que el sitio no usa, el punto y coma, las flechas y los emojis
NO_VA = re.compile(r"[;→➡•\U0001F300-\U0001FAFF]|las 24 provincias|balotaje|precios de hoy|suicid|homicid|narco|\babus|\bflagelo|\bdram[áa]tic|\balarmante"
                   r"|\btrágic|\bpobre gente|\bvíctima|\b(?-i:[Ll]a Ciudad)\b", re.I)
CAMPOS = ("id", "p", "amb", "lugar", "n", "q", "hecho", "fu", "url", "no", "voz", "pre", "ca", "id3", "med", "tam")


def leer(nombre):
    with open(TABLAS / f"{nombre}.csv", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def json_de(nombre):
    return json.loads((LAB / nombre).read_text(encoding="utf-8"))


def red(x, d=2):
    return round(float(x), d)


# ---------------------------------------------------------------- los problemas propios de cada jurisdicción

def revisar(propios, provincias):
    """Los 48 problemas propios: dos por jurisdicción, uno de una zona amplia y otro de una ciudad, cada uno con su hecho, su año y su fuente."""
    mal = []
    for p in provincias:
        ambitos = sorted(x["amb"] for x in propios if x["p"] == p)
        if ambitos != ["ciudad", "provincia"]:
            mal.append(f"{p}: tiene que haber uno de la provincia y uno de una ciudad, y hay {ambitos}")
    if len({x["id"] for x in propios}) != len(propios):
        mal.append("hay un id repetido")
    for x in propios:
        nota = lambda t: mal.append(f"{x.get('id')}: {t}")
        falta = [k for k in CAMPOS if not x.get(k)]
        if falta:
            nota(f"le falta {', '.join(falta)}"); continue
        if len(x["n"]) > 38:
            nota(f"el nombre tiene {len(x['n'])} letras y entran 38")
        if not (x["q"].startswith("¿") and x["q"].endswith("?")):
            nota("la pregunta no es una pregunta")
        for k, n in (("no", 4), ("voz", 3), ("pre", 3), ("id3", 3)):
            if len(x[k]) != n:
                nota(f"{k} tiene {len(x[k])} y van {n}")
        if sorted(c[0] for c in x["ca"]) != [0, 0, 1, 1, 2, 2, 3, 3]:
            nota("van dos causas de cada una de las cuatro preguntas")
        for c in x["ca"]:
            if len(c[1]) > 62:
                nota(f"la causa «{c[1]}» tiene {len(c[1])} letras y entran 62")
        if x["med"].get("mejor") not in ("baja", "sube") or not x["med"].get("que") or not x["med"].get("u"):
            nota("lo que se mide necesita qué, en qué unidad y si es mejor que baje o que suba")
        if not re.match(r"https?://", x["url"]):
            nota("la dirección de la fuente no es una dirección")
        if not re.search(r"\b(1[89]|20)\d\d\b", x["hecho"]):
            nota("el hecho no dice de qué año es")
        for m in NO_VA.finditer(json.dumps({k: v for k, v in x.items() if k != "url"}, ensure_ascii=False)):
            nota(f"no va «{m[0]}»")
    return mal


# ---------------------------------------------------------------- los datos de la página

def simplificar(p, e):
    """Los contornos con menos puntos (Douglas y Peucker)."""
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    largo = math.hypot(dx, dy)
    m, i = max((abs(dx * (a[1] - z[1]) - dy * (a[0] - z[0])) / largo if largo else math.hypot(z[0] - a[0], z[1] - a[1]), i) for i, z in enumerate(p[1:-1], 1))
    return [a, b] if m < e else simplificar(p[:i + 1], e)[:-1] + simplificar(p[i:], e)


def contornos():
    """El contorno de cada jurisdicción. Van sin la Antártida ni las islas más chicas, que en un mapa de este tamaño no se ven."""
    salida = {}
    for f in json.loads((TABLAS / "provincias.geojson").read_text(encoding="utf-8"))["features"]:
        g, p, partes = f["geometry"], f["properties"]["codigo_indec"], []
        for poligono in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
            r = poligono[0]
            xs, ys = [z[0] for z in r], [z[1] for z in r]
            if max(ys) < -56 or min(ys) < -60 or max(xs) > -50 or (p != "02" and (max(xs) - min(xs)) * (max(ys) - min(ys)) < .05):
                continue
            mitad, e, d = len(r) // 2, .005 if p == "02" else .025, 3 if p == "02" else 2
            partes.append([[round(z[1], d), round(z[0], d)] for z in simplificar(r[:mitad + 1], e)[:-1] + simplificar(r[mitad:], e)])
        salida[p] = partes
    return salida


def escuelas():
    """Las secundarias rurales de cada jurisdicción: lugar, kilómetros al hospital público con internación más cercano, localidad y si la ubicación es
    aproximada. Las localidades de Jujuy llevan la tilde que el padrón no escribe, revisadas a mano para la mesa de pruebas."""
    jujuy = {(s[0], s[1]): s[3] for s in json.loads((RAIZ / "docs/aula/mesa/datos.json").read_text(encoding="utf-8"))["s"]}
    salida = defaultdict(list)
    for e in cuadernillo.leer("escuelas.csv"):
        if e["secundaria"] == "1" and e["ambito"].startswith("Rural") and e["km_hospital"]:
            la, lo = float(e["lat"]), float(e["lon"])
            salida[e["codigo_indec"]].append([round(la, 3), round(lo, 3), float(e["km_hospital"]),
                                              jujuy.get((round(la, 4), round(lo, 4))) or cuadernillo.titulo(e["localidad"]), int(e["ubicacion"] == "aproximada")])
    return salida


def hospitales():
    return sorted({(round(float(h["lat"]), 2), round(float(h["lon"]), 2)) for h in cuadernillo.leer("hospitales.csv")
                   if h["lat"] and h["tipologia"] != "ESCIRES" and h["ubicacion"] != "sin confirmar"})


def brecha(filas):
    """Puntos entre los varones y las mujeres que trabajan, sobre la suma de los departamentos."""
    tasa = lambda o, t: sum(float(r[o]) for r in filas) / sum(float(r[t]) for r in filas)
    return red(100 * (tasa("varones_ocupados", "varones") - tasa("mujeres_ocupadas", "mujeres")))


def datos():
    censo, viviendas, mudanzas = leer("censo2022_provincias"), leer("vivienda_departamentos"), leer("mudanzas_departamentos")
    provincias = {r["codigo_indec"]: r["territorio"] for r in censo}
    hogares = Counter()
    for r in viviendas:
        hogares[r["codigo_dep"][:2]] += int(float(r["hogares"]))
    # el valor de cada problema: por jurisdicción y, con "00", el del país
    valor = {}

    def del_pais(k, peso, d=2):
        valor[k]["00"] = round(sum(valor[k][p] * peso[p] for p in provincias) / sum(peso[p] for p in provincias), d)

    # el Censo 2022: los hogares con cada cosa
    for k, columna in (("internet", "internet"), ("cloaca", "cloaca")):
        valor[k] = {r["codigo_indec"]: red(r[columna]) for r in censo}
        del_pais(k, hogares)
    ritmo = {r["codigo_indec"]: red((float(r["valor_2022"]) - float(r["valor_2010"])) / 12, 3) for r in leer("censos_provincias") if r["indicador"] == "cloaca"}

    # la tabla larga: el último período de cada variable, con su total del país
    larga = {"abandono_interanual_secundaria": "abandono", "aprender_lengua_satisfactorio_o_avanzado": "leer",
             "mediana_km_escuelas_rurales_a_hospital_publico": "hospital"}
    with open(RAIZ / "datos/ordenado/tabla_larga.csv", encoding="utf-8", newline="") as f:
        filas = [r for r in csv.DictReader(f) if r["variable"] in larga]
    for variable, k in larga.items():
        propias = [r for r in filas if r["variable"] == variable]
        ultimo = max(r["periodo"] for r in propias)
        valor[k] = {r["codigo_indec"]: red(r["valor"]) for r in propias if r["periodo"] == ultimo}
    if "00" not in valor["hospital"]:                           # la tabla larga no da el del país: la mediana de todas las escuelas rurales
        km = sorted(float(e["km_hospital"]) for e in cuadernillo.leer("escuelas.csv") if e["ambito"].startswith("Rural") and e["km_hospital"])
        valor["hospital"]["00"] = red((km[(len(km) - 1) // 2] + km[len(km) // 2]) / 2, 1)

    transito = leer("transito_provincias")
    valor["transito"] = {r["codigo_indec"]: red(r["cada_100000"]) for r in transito}
    muertes = {r["codigo_indec"]: red(r["muertes_por_anio"], 1) for r in transito}

    dengue = [r for r in leer("dengue_provincias") if " a " in r["temporada"]]          # las últimas temporadas juntas
    valor["dengue"] = {r["codigo_indec"]: red(r["cada_100000"], 0) for r in dengue}
    valor["dengue"]["00"] = round(sum(int(float(r["casos"])) for r in dengue) / sum(float(r["poblacion"]) for r in dengue) * 1e5)

    suelo = {r["codigo_indec"]: (float(r["natural_ha_1985"]), float(r["natural_ha_2025"])) for r in leer("cobertura_suelo_provincias")}
    valor["monte"] = {p: red(100 * (1 - b / a)) for p, (a, b) in suelo.items()}
    valor["monte"]["00"] = red(100 * (1 - sum(b for _, b in suelo.values()) / sum(a for a, _ in suelo.values())))
    por_anio = {p: round((a - b) / 40) for p, (a, b) in suelo.items()}

    # los departamentos que perdieron población entre los censos de 2010 y 2022
    cambio = defaultdict(list)
    for r in mudanzas:
        if r["cambio_pct"] != "":
            cambio[r["codigo_indec"]].append((float(r["cambio_pct"]), r["departamento"]))
    bajan = lambda filas: red(100 * sum(x[0] < 0 for x in filas) / len(filas))
    valor["vacian"] = {p: bajan(cambio[p]) for p in provincias}
    valor["vacian"]["00"] = bajan(sum(cambio.values(), []))
    mas_bajan = {p: [[n, round(x, 1)] for x, n in sorted(cambio[p])[:4] if x < 0] for p in provincias}

    # la vivienda, también por departamento
    nombre = {r["codigo_dep"]: r["departamento"] for r in mudanzas}
    vivienda = {r["codigo_dep"]: r for r in viviendas}
    departamentos = {p: [[c, nombre[c], int(float(vivienda[c]["hogares"]))] for c in sorted(nombre, key=lambda c: nombre[c]) if c[:2] == p] for p in provincias}
    con_garrafa = lambda r: float(r["pct_garrafa"]) + float(r["pct_lena"])
    hacinados = lambda r: float(r["pct_hacinamiento"])
    por_dep = {"cocina": {c: red(con_garrafa(r), 1) for c, r in vivienda.items()}, "hacin": {c: red(hacinados(r), 1) for c, r in vivienda.items()}}
    por_prov = leer("vivienda_provincias")
    for k, mide in (("cocina", con_garrafa), ("hacin", hacinados)):
        valor[k] = {r["codigo_indec"]: red(mide(r)) for r in por_prov}
        valor[k]["00"] = red(sum(mide(r) * float(r["hogares"]) for r in por_prov) / sum(float(r["hogares"]) for r in por_prov))

    codigo = {(r["codigo_indec"], r["departamento"]): r["codigo_dep"] for r in mudanzas}
    por_dep["leer"] = {codigo[r["codigo_indec"], r["departamento"]]: red(r["len_logra"], 1) for r in leer("aprender_departamentos")
                       if (r["codigo_indec"], r["departamento"]) in codigo and float(r["n"]) >= MIN_ALUMNOS and r["len_logra"]}

    empleo = leer("empleo_mujeres_departamentos")
    por_dep["cuidar"] = {r["codigo_dep"]: red(r["brecha"], 1) for r in empleo}
    valor["cuidar"] = {p: brecha([r for r in empleo if r["codigo_indec"] == p]) for p in provincias}
    valor["cuidar"]["00"] = brecha(empleo)

    valor["compu"] = {r["codigo_indec"]: red(r["computadora"]) for r in censo}
    del_pais("compu", hogares)
    valor["aulas"] = {r["codigo_indec"]: red(-float(r["var_pct"])) for r in leer("chicos_escuela_provincias")}
    vejez = leer("envejecimiento_provincias")
    valor["mayores"] = {r["codigo_indec"]: float(r["vejez_hoy"]) for r in vejez}
    en_2040 = {r["codigo_indec"]: float(r["vejez_2040"]) for r in vejez}
    pais = {r["anio"]: float(r["vejez"]) for r in leer("envejecimiento_pais")}
    valor["mayores"]["00"], en_2040["00"] = red(pais["2026"], 1), red(pais["2040"], 1)
    medicos = leer("medicos_provincias")
    valor["medicos"] = {r["codigo_indec"]: red(r["activos_cada_10000"], 1) for r in medicos}
    valor["medicos"]["00"] = red(sum(float(r["activos"]) for r in medicos) / sum(float(r["poblacion"]) for r in medicos) * 1e4, 1)

    # los dos problemas de este siglo con un dato de Datina de todo el país
    joven = next(r for r in leer("informalidad_grupos") if r["grupo"] == "Hasta 24 años")
    calor = leer("clima_desvio")[-1]
    nacional = {"joven": red(joven["informalidad"], 1), "calor": [calor["anio"], float(calor["desvio_temperatura"])]}

    return {"P": provincias, "V": valor, "hog": hogares, "ritmo": ritmo, "muer": muertes, "pier": por_anio, "mas": mas_bajan, "G": contornos(), "S": escuelas(),
            "H": hospitales(), "DP": departamentos, "DV": por_dep, "fut": en_2040, "NAC": nacional, "NV": json_de("problemas.json"),
            "SG": {x["id"]: x for x in json_de("siglo.json")}}


# ---------------------------------------------------------------- la página

PAGINA = """<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Laboratorio de problemas</title>
<meta name="claude:search" content="Prototipo de un laboratorio de problemas públicos con datos de las 24 jurisdicciones argentinas. Se elige una provincia en el mapa y un problema propio de ese lugar, de este siglo, de toda la provincia o del barrio, y se recorre en siete pasos: ver, escuchar, desarmar, elegir, probar, mover y dejar. Una ficha se escribe sola al costado y hay una guía docente por paso. Design thinking, método científico, actividad escolar, simulador.">
<link href="https://fonts.googleapis.com/css2?family=Roboto+Flex:wght@400;600;700;750&display=swap" rel="stylesheet">
<style>
%(css)s</style></head><body><div id="app"></div>
<script>{
const D=%(datos)s;
%(codigo)s}</script></body></html>
"""


def main():
    d = datos()
    mal = revisar(d["NV"], d["P"])
    if mal:
        sys.exit("No se arma el laboratorio:\n- " + "\n- ".join(mal))
    print(f"{len(d['NV'])} problemas propios revisados, dos por jurisdicción")
    if "--revisar" in sys.argv:
        return
    texto = lambda nombre: (LAB / nombre).read_text(encoding="utf-8")
    pagina = PAGINA % {"css": texto("laboratorio.css"), "codigo": texto("temas.js") + texto("motor.js"),
                       "datos": json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")}
    with open(LAB / "laboratorio.html", "w", encoding="utf-8", newline="\n") as f:
        f.write(pagina)
    print(f"docs/aula/laboratorio/laboratorio.html, {len(pagina.encode()) // 1024} KB")


if __name__ == "__main__":
    main()
