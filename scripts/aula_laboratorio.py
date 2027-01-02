"""El laboratorio de problemas: una página en la que cualquiera elige un problema de su lugar y lo trabaja en siete pasos.

Desde el 1 de enero de 2027 (docs/aula/laboratorio/LABORATORIO.md). Es un prototipo: se corre a mano y no publica nada en sitio/.

    python scripts/aula_laboratorio.py                  (con --revisar controla los problemas sin armar la página)
    python scripts/aula_laboratorio.py --carpeta DIR    además arma en DIR la carpeta para subir, con sus fotos, su letra y sus licencias

Lee los textos de docs/aula/laboratorio/ (problemas.json, hechos.json y temas.js), el código (motor.js, las cuentas, y pantallas.js, lo que se ve), los
estilos (laboratorio.css), las fotos de satélite (fotos.json, marcos.json y fotos/, de scripts/aula_fotos.py) y los datos de las tablas que ya publica el
sitio, de la tabla larga y de las escuelas y los hospitales. Escribe docs/aula/laboratorio/laboratorio.html, que se abre sin servidor. La prueba es
scripts/prueba_aula_laboratorio.mjs.
"""
import csv
import json
import math
import re
import shutil
import sys
from collections import Counter, defaultdict
from pathlib import Path

import aula_cuadernillo as cuadernillo

RAIZ = Path(__file__).resolve().parent.parent
LAB, TABLAS, LETRAS = RAIZ / "docs/aula/laboratorio", RAIZ / "sitio/datos", RAIZ / "scripts/fuentes/web"
MIN_ALUMNOS = 50                                                # Aprender: un departamento con menos alumnos evaluados no se muestra

# lo que no va en ningún problema: los temas sensibles, los términos que el sitio no usa, el punto y coma, las flechas y los emojis
NO_VA = re.compile(r"[;→➡•\U0001F300-\U0001FAFF]|las 24 provincias|balotaje|precios de hoy|suicid|homicid|narco|\babus|\bflagelo|\bdram[áa]tic|\balarmante"
                   r"|\btrágic|\bpobre gente|\bvíctima|\b(?-i:[Ll]a Ciudad)\b", re.I)
CAMPOS = ("id", "p", "amb", "lugar", "n", "q", "hecho", "cifra", "fu", "url", "no", "voz", "pre", "ca", "id3", "med", "tam")


def leer(nombre):
    with open(TABLAS / f"{nombre}.csv", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def json_de(nombre):
    return json.loads((LAB / nombre).read_text(encoding="utf-8"))


def red(x, d=2):
    return round(float(x), d)


# ---------------------------------------------------------------- los problemas propios de cada jurisdicción

def revisar(propios, provincias, fotos):
    """Los 48 problemas propios: dos por jurisdicción, uno de una zona amplia y otro de una ciudad, cada uno con su hecho, su año, su fuente y su foto."""
    mal = [f"falta la imagen {n}.webp" for n in ["pais", *(f"r{p}" for p in provincias)] if not (LAB / f"fotos/{n}.webp").exists()]
    mal += [f"{x['id']}: la cifra «{x['cifra']}» tiene que estar una vez en el hecho" for x in json_de("hechos.json") if x["hecho"].count(x["cifra"]) != 1]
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
        if x["hecho"].count(x["cifra"]) != 1:
            nota(f"la cifra «{x['cifra']}» tiene que estar una vez en el hecho")
        foto = fotos.get(x["id"], {})
        if not foto.get("pie") or NO_VA.search(foto["pie"]):
            nota("la foto no tiene su epígrafe, o dice algo que no va")
        for n in ["", "-c"] + ["-2"] * bool(foto.get("antes") or foto.get("otra")):
            if not (LAB / f"fotos/{x['id']}{n}.webp").exists():
                nota(f"falta la foto {x['id']}{n}.webp")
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

    # los dos problemas con un dato de Datina de todo el país y no por provincia
    joven = next(r for r in leer("informalidad_grupos") if r["grupo"] == "Hasta 24 años")
    calor = leer("clima_desvio")[-1]
    nacional = {"joven": red(joven["informalidad"], 1), "calor": [calor["anio"], float(calor["desvio_temperatura"])]}

    return {"P": provincias, "V": valor, "hog": hogares, "ritmo": ritmo, "muer": muertes, "pier": por_anio, "mas": mas_bajan, "G": contornos(), "S": escuelas(),
            "H": hospitales(), "DP": departamentos, "DV": por_dep, "fut": en_2040, "NAC": nacional, "NV": json_de("problemas.json"),
            "HE": {x["id"]: x for x in json_de("hechos.json")}, "M": json_de("marcos.json"),
            "F": {k: {c: v for c, v in f.items() if c != "luz"} for k, f in json_de("fotos.json").items()}}


# ---------------------------------------------------------------- la página

PAGINA = """<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<title>Laboratorio de problemas</title>
<meta name="claude:search" content="Laboratorio de problemas públicos de la Argentina, de Datina. Se elige uno de 48 lugares por su foto de satélite, un problema por su tema (la escuela, las pantallas, el trabajo, la casa, la calle, la salud, el ambiente o la población) o uno propio, y se trabaja en siete pasos: ver, escuchar, desarmar, elegir, probar, mover y dejar. Queda una ficha y una nota para mandar. Con guía para usarlo en clase.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
@font-face{font-family:"Roboto Flex";font-weight:300 800;font-stretch:25%% 151%%;font-display:swap;src:url(%(letra)sroboto-flex-latin.woff2) format("woff2")}
%(css)s</style></head><body><div id="app"></div><dialog id="dlg" aria-labelledby="dlg-t"></dialog><div id="avi" role="status"></div>
<script>{
const D=%(datos)s;
%(codigo)s}</script></body></html>
"""


def estilos():
    """La hoja de estilos. Los colores de noche se escriben una vez: acá se repiten para quien tiene su aparato en oscuro y no eligió un tema."""
    css = (LAB / "laboratorio.css").read_text(encoding="utf-8")
    noche = re.search(r':root\[data-theme="dark"\] \{\n(.*?)\n\}\n', css, re.S)
    return css.replace(noche[0], noche[0] + '@media (prefers-color-scheme: dark) {\n:root:not([data-theme="light"]) {\n' + noche[1] + "\n}\n}\n", 1)


def main():
    d = datos()
    mal = revisar(d["NV"], d["P"], d["F"])
    if mal:
        sys.exit("No se arma el laboratorio:\n- " + "\n- ".join(mal))
    print(f"{len(d['NV'])} problemas propios revisados, dos por jurisdicción, cada uno con su foto")
    if "--revisar" in sys.argv:
        return
    codigo = "".join((LAB / n).read_text(encoding="utf-8") for n in ("temas.js", "motor.js", "pantallas.js"))
    partes = {"css": estilos(), "codigo": codigo, "datos": json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")}

    def escribe(ruta, letra):
        pagina = PAGINA % {**partes, "letra": letra}
        with open(ruta, "w", encoding="utf-8", newline="\n") as f:
            f.write(pagina)
        print(f"{ruta}, {len(pagina.encode()) // 1024} KB")

    escribe(LAB / "laboratorio.html", "../../../scripts/fuentes/web/")
    if "--carpeta" in sys.argv:
        destino = Path(sys.argv[sys.argv.index("--carpeta") + 1])
        shutil.copytree(LAB / "fotos", destino / "fotos", dirs_exist_ok=True)
        (destino / "letra").mkdir(exist_ok=True)
        for n in ("roboto-flex-latin.woff2", "RobotoFlex-LICENSE.txt"):
            shutil.copyfile(LETRAS / n, destino / "letra" / n)
        shutil.copyfile(LAB / "licencias.txt", destino / "licencias.txt")
        escribe(destino / "index.html", "letra/")


if __name__ == "__main__":
    main()
