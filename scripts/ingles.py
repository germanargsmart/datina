"""
La edición en inglés de Datina (docs/roadmap/INGLES.md, etapa 1, 28 de noviembre de 2026).

Cada página en inglés (sitio/en/) se arma desde la castellana ya armada: el HTML que devuelve pagina() en 03_construir_sitio.py, en memoria,
antes de que texto_en_html.mjs le escriba el texto. Así el castellano no puede cambiar por el inglés. 03 llama a armar() al final, en un
paso aparte: si falla en la actualización automática (DATINA_INGLES_TOLERANTE), el castellano se publica igual y sitio/en/ queda como estaba.

Lo que se reemplaza son elementos con clave, la ficha y su papel: la pregunta (h2), la descripción (sub), cada botón (m.<data-m>), cada
opción (o.<value>), la clave de colores, la nota y la fuente. Los textos en inglés están en scripts/en/textos.json, cada uno con la huella
del castellano del que sale, tomada de plantilla.html antes de completar los {{ruta}}: si el castellano cambia y el inglés no, el armado
avisa. Cada texto de una ficha traducida tiene que tener su clave: si queda uno sin clave, el armado frena.

Los {{ruta}} de los textos en inglés pasan por periodo(): {{ruta|per}} da "May 2026" o "the second quarter of 2026", {{ruta|corto}} da
"Q2 2026", y {{ruta}} solo sirve para números y años. Las mismas reglas que EN.per en scripts/en/nucleo.js.

Sola, lista las claves de una ficha con su castellano y su huella, para escribir textos.json:
    python scripts/ingles.py f-empleo
"""
import fnmatch
import hashlib
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
TEXTOS = RAIZ / "scripts" / "en" / "textos.json"
JS_EN = RAIZ / "scripts" / "en"


class FallaIngles(Exception):
    """El inglés no se pudo armar. 03 decide si frena o sigue con el castellano."""


class FallaArticulo(FallaIngles):
    """El inglés de un solo artículo no se pudo armar: en la actualización automática queda en castellano, sin tirar abajo el resto (armar)."""
    def __init__(self, aid, mensaje):
        super().__init__(mensaje)
        self.aid = aid


MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
MES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
ORD = {"primer": 1, "primero": 1, "segundo": 2, "tercer": 3, "tercero": 3, "cuarto": 4}
ORD_EN = ["", "first", "second", "third", "fourth"]
_MES = "(" + "|".join(MES_ES) + ")"
_NORD = "(primer|primero|segundo|tercer|tercero|cuarto)"


def _trim(n, a, corto):
    return f"Q{n} {a}" if corto else f"the {ORD_EN[n]} quarter of {a}"


def periodo(s, corto=False):
    """Un período del resumen en castellano ("mayo de 2026") en inglés ("May 2026"). Las mismas reglas que EN.per en scripts/en/nucleo.js.
    Lo que no se entiende es un error: ninguna página en inglés lleva un período en castellano."""
    s = str(s).strip()
    if re.fullmatch(r"\d{4}(/\d{2})?", s):
        return s
    # dos años o dos temporadas ("2012 a 2014", "2022/23 a 2025/26": Salud, etapa 2)
    if m := re.fullmatch(r"(\d{4}(?:/\d{2})?) a (\d{4}(?:/\d{2})?)", s):
        return f"{m[1]} through {m[2]}"
    # dos años sueltos ("2025 y 2026": el último año completo y el que está en curso de las visitas a cada parque, Naturaleza, etapa 4)
    if m := re.fullmatch(r"(\d{4}) y (\d{4})", s):
        return f"{m[1]} and {m[2]}"
    if m := re.fullmatch(rf"(\d{{1,2}}) de {_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[2])]} {int(m[1])}, {m[3]}"
    # los días de los últimos partidos de un torneo, con su artículo ("el 12 de diciembre de 2026", "del 6 al 9 de noviembre de 2026", "del 30 de
    # octubre al 2 de noviembre de 2026" y "del 30 de diciembre de 2026 al 2 de enero de 2027": Deportes, 28 de diciembre de 2026)
    if m := re.fullmatch(rf"el (\d{{1,2}}) de {_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[2])]} {int(m[1])}, {m[3]}"
    if m := re.fullmatch(rf"del (\d{{1,2}}) al (\d{{1,2}}) de {_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[3])]} {int(m[1])} through {int(m[2])}, {m[4]}"
    if m := re.fullmatch(rf"del (\d{{1,2}}) de {_MES}(?: de (\d{{4}}))? al (\d{{1,2}}) de {_MES} de (\d{{4}})", s):
        return (f"{MES_EN[MES_ES.index(m[2])]} {int(m[1])}{', ' + m[3] if m[3] else ''} through "
                f"{MES_EN[MES_ES.index(m[5])]} {int(m[4])}, {m[6]}")
    if m := re.fullmatch(rf"{_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[1])]} {m[2]}"
    if m := re.fullmatch(rf"{_MES} a {_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[1])]} through {MES_EN[MES_ES.index(m[2])]} {m[3]}"
    if m := re.fullmatch(_MES, s):
        return MES_EN[MES_ES.index(m[1])]
    if m := re.fullmatch(rf"{_NORD} trimestre de (\d{{4}})", s):
        return _trim(ORD[m[1]], m[2], corto)
    if m := re.fullmatch(r"([1-4])\.[º°] trimestre de (\d{4})", s):
        return _trim(int(m[1]), m[2], corto)
    if m := re.fullmatch(r"(primer|segundo) semestre de (\d{4})", s):
        n = 1 if m[1] == "primer" else 2
        # la forma corta con los meses, no "H1 2026", que es jerga de los mercados (revisión del editor del 28 de noviembre de 2026)
        return (("January through June " if n == 1 else "July through December ") + m[2]) if corto else f"the {'first' if n == 1 else 'second'} half of {m[2]}"
    if m := re.fullmatch(rf"los cuatro trimestres hasta el {_NORD} de (\d{{4}})", s):
        n, a = ORD[m[1]], int(m[2])
        return (f"{_trim(1 if n == 4 else n + 1, a if n == 4 else a - 1, True)} through {_trim(n, a, True)}" if corto
                else f"the four quarters through Q{n} {a}")
    if m := re.fullmatch(rf"del {_NORD} trimestre de (\d{{4}}) al {_NORD} trimestre de (\d{{4}})", s):
        return f"{_trim(ORD[m[1]], m[2], corto)} through {_trim(ORD[m[3]], m[4], corto)}"
    # el año de una ficha con las jurisdicciones que todavía no lo publicaron ("2025 (La Pampa, 2024)": Cuentas públicas, etapa 2)
    if (m := re.fullmatch(r"(\d{4}) \((.+)\)", s)) and re.fullmatch(r"[^,()]+, \d{4}(, [^,()]+, \d{4})*", m[2]):
        pares = re.findall(r"([^,()]+), (\d{4})", m[2])
        nombres = {"CABA": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province"}
        return f"{m[1]} (" + ", ".join(f"{nombres.get(p.strip(), p.strip())}, {a}" for p, a in pares) + ")"
    raise FallaIngles(f'el período "{s}" no se entiende (periodo() en scripts/ingles.py y EN.per en scripts/en/nucleo.js)')


def huella(t):
    return hashlib.sha1(t.encode("utf-8")).hexdigest()[:8]


# Los elementos con texto de una ficha. Cada patrón tiene el texto en su último grupo, y si tiene dos, el primero completa la clave
# (el data-m de un botón). Los de "ui" son palabras de la interfaz y se buscan en "ui" de textos.json por su castellano
_PIEZAS = [
    ("h2", r"<h2>(.*?)</h2>", False),
    ("sub", r'<p class="ficha-sub">(.*?)</p>', False),
    # el texto de una herramienta escrito en la plantilla (f-diagnostico, f-indice). El de las demás fichas lo escribe el código y va vacío, con data-t
    ("lead", r'<p class="lead">([^<]+)</p>', False),
    ("m.", r'<button type="button" data-m="([\w-]+)"[^>]*>(.*?)</button>', False),
    # las pestañas de una ficha con varias vistas (f-envejecimiento): su número completa la clave ("tab.2")
    ("tab.", r'<button type="button" role="tab" id="tab-[\w-]+?-(\d+)"[^>]*>(.*?)</button>', False),
    # las pestañas con nombre (f-parques: pt-evolucion, pt-mapa, pt-lista) usan el nombre: "pt.lista"
    ("pt.", r'<button type="button" role="tab" id="pt-([\w-]+)"[^>]*>(.*?)</button>', False),
    # una opción sin valor (la primera de la lista de áreas de f-areas-hidro, "Las 15 que más producen") es "o.vacia"
    ("o.", r'<option value="([\w-]*)"[^>]*>(.*?)</option>', False),
    ("clave-color", r'<p class="clave-color"[^>]*>(.*?)</p>', False),
    # el aviso de un quiebre de serie (f-escolarizacion)
    ("aviso", r'<p class="aviso-serie">(.*?)</p>', False),
    # el botón a una herramienta que no está en inglés (f-pobreza, al consultor de pobreza): el texto en inglés dice "(in Spanish)"
    ("consultar", r'<p class="ir-consultas"><a class="boton principal" href="[^"]*">(.*?)</a></p>', False),
    # el enlace a Elecciones por mesa (f-elecciones), que tampoco está en inglés
    ("mesas", r'<p class="ir-mesas"><a class="enlace" href="[^"]*">(.*?)</a></p>', False),
    # una leyenda fija escrita en la plantilla, con sus cuadraditos de color (f-anios-congreso). Las que dibuja el código llevan id y van vacías
    ("leyenda", r'<div class="pol-ley">(.+?)</div>', False),
    ("nota", r'<p class="nota">(.*?)</p>', False),
    ("fuente", r'<div class="pie"><span>(.*?)</span>', False),
    # (con más atributos después del nombre, como el del BCRA: su data-vistas es el estado de los botones, que la parte rehace en inglés)
    ("conmutador", r'<div class="conmutador" role="group" aria-label="([^"]*)"[^>]*>', True),
    ("pestanas", r'<div class="conmutador pestanas" role="tablist" aria-label="([^"]*)"', True),
    # el rótulo de un selector, con o sin id en la etiqueta (dg-elige, en el dengue)
    ("selector", r'<label class="selector-ficha(?: mp-buscar)?"[^>]*><span>(.*?)</span>', True),
    # las herramientas (Diagnóstico educativo, Departamentos y Ordenar las 24): sus controles, el desplegable de los límites, el botón que aleja el
    # mapa y el nombre del grupo de los pesos
    ("campo", r'<label class="cx-campo"><span>(.*?)</span>', True),
    ("limites", r'<details class="nota-calculo nota-limites[^"]*">\s*<summary>(.*?)</summary>', True),
    ("alejar", r'<button type="button" class="boton chico cx-boton" id="mp-pais"[^>]*>(.*?)</button>', True),
    ("pesos", r'<div class="ix-pesos"[^>]* aria-label="([^"]*)">', True),
    # con pestañas, cada descarga lleva su data-panel y hidden antes de download
    ("descarga", r'<a href="[^"]*"[^>]*\sdownload>(.*?)</a>', True),
    # los dos selectores del historial entre clubes (f-historial-clubes, Deportes). Los años en Primera de cada club, vacíos en la plantilla,
    # van por "comun_patrones"
    ("hc-grupo", r'<div class="hc-duelo" role="group" aria-label="([^"]*)">', True),
    ("hc-rotulo", r'<span class="hc-rot">(.*?)</span>', True),
    ("hc-desde", r'<small id="hc-desde-[ab]">(.*?)</small>', True),
    ("hc-club", r'<select id="hc-[ab]" aria-label="([^"]*)">', True),
    ("hc-cambiar", r'<button type="button" class="boton hc-cambiar" id="hc-cambiar" aria-label="([^"]*)">', True),
    ("hc-vs", r'<span aria-hidden="true">(VS)</span>', True),
    # Cruces (f-cruces, 29 de diciembre de 2026): sus tres vistas, los botones y las opciones de la dispersión, los cartelitos de la evolución y los
    # rótulos de la regresión. Lo demás lo escribe datina.js (CRUCES_TX, con su inglés en scripts/en/partes/cruces.js)
    ("cx-vista", r'<button type="button" role="tab" id="tab-cx-[a-z]+"[^>]*>(.*?)</button>', True),
    ("cx-boton", r'<button type="button" class="(?:boton chico cx-boton|enlace cx-reponer)" id="cx-(?:cambiar|caba|reponer|play|ultimo)"[^>]*>(.*?)</button>', True),
    ("cx-opcion", r'<label><input type="checkbox" id="cx-(?:tam|logx|logy)"> (.*?)</label>', True),
    ("cx-rotulo", r'<span class="cx-(?:fuera|sug)-lab"[^>]*>(.*?)</span>', True),
    ("cx-anio", r'<input type="range" id="cx-anio" aria-label="([^"]*)">', True),
    ("cx-anio-v", r'<b id="cx-anio-v">(.*?)</b>', True),
    ("cx-detalle", r'<details class="cx-detalle"><summary>(.*?)</summary>', True),
    ("cm-que", r'<p class="nota cm-que">(.*?)</p>', True),
    ("cm-xs", r'<fieldset class="cm-xs"><legend>(.*?)</legend>', True),
]
# los nombres de los clubes de esos selectores (más de cien, los escribe 03) quedan como son: las piezas no los miran. Se tapan con espacios, para
# que las posiciones de lo demás no cambien
_NOMBRES_HC = re.compile(r'(<select id="hc-[ab]"[^>]*>)(.*?)(</select>)|(<b id="hc-nom-[ab]">)(.*?)(</b>)', re.S)


def _tapar(cuerpo):
    return _NOMBRES_HC.sub(lambda m: (m[1] or m[4]) + " " * len(m[2] if m[1] else m[5]) + (m[3] or m[6]), cuerpo)


def _ficha(h, ident):
    m = re.search(rf'<article class="ficha[^"]*" id="{re.escape(ident)}">(.*?)</article>', h, re.S)
    if not m:
        raise FallaIngles(f"no está la ficha {ident}")
    return m


def piezas(cuerpo):
    """Las piezas con texto del cuerpo de una ficha: [(clave, patrón, es_ui, match)], en orden."""
    cuerpo = _tapar(cuerpo)
    out, vistas = [], {}
    for clave, patron, ui in _PIEZAS:
        for m in re.finditer(patron, cuerpo, re.S):
            k = clave + (m[1] or "vacia") if clave.endswith(".") else clave
            # la misma clave dos veces en una ficha con otro texto (dos pestañas con un botón "serie" cada una: f-reservas-bcra): la segunda
            # es "m.serie#2". Con el mismo texto, la misma clave
            vistas.setdefault(k, [])
            if not ui and m[m.lastindex] not in vistas[k]:
                vistas[k].append(m[m.lastindex])
            n = vistas[k].index(m[m.lastindex]) + 1 if not ui else 1
            out.append((k if n == 1 else f"{k}#{n}", patron, ui, m))
    # una pieza adentro de otra (los enlaces de descarga dentro de la nota de f-legisladores) va con la de afuera, que se traduce entera
    def adentro(x):
        a, b = x[3].span(x[3].lastindex)
        return any(y is not x and y[3].start(y[3].lastindex) <= a and b <= y[3].end(y[3].lastindex) and (y[3].span(y[3].lastindex) != (a, b)) for y in out)
    return [x for x in out if not adentro(x)]


def _sin_piezas(cuerpo):
    """Lo que queda del cuerpo sin las piezas: tiene que ser solo marcado. Devuelve los textos que sobran."""
    cuerpo = _tapar(cuerpo)
    for _, patron, _ in _PIEZAS:
        cuerpo = re.sub(patron, "", cuerpo, flags=re.S)
    sobra = [t.strip() for t in re.findall(r">([^<]+)<", cuerpo) if t.strip()]
    sobra += re.findall(r'(?:aria-label|title|alt|placeholder)="([^"]*[A-Za-zÁÉÍÓÚáéíóúñ][^"]*)"', cuerpo)
    return sobra


def claves_ficha(cruda, ident):
    """Las claves de una ficha en la plantilla sin completar, con su castellano y su huella."""
    return [(k, m[m.lastindex], huella(m[m.lastindex])) for k, _, ui, m in piezas(_ficha(cruda, ident)[1]) if not ui]


def _completar(texto, resumen, donde):
    def dato(m):
        v = resumen
        for p in m[1].split("."):
            if not isinstance(v, dict) or p not in v:
                raise FallaIngles(f"{donde}: {{{{{m[1]}}}}} no está en el resumen")
            v = v[p]
        # un nombre propio de los datos, que queda como es ("{{deportes.lpf_ut_torneo|nombre}}", el torneo Clausura)
        if m[2] == "|nombre":
            return html.escape(str(v))
        if m[2]:
            return html.escape(periodo(v, corto=m[2] == "|corto"))
        if not re.fullmatch(r"[\d.,/-]+", str(v)):
            raise FallaIngles(f'{donde}: {{{{{m[1]}}}}} da "{v}", que no es un número: usar {{{{{m[1]}|per}}}}')
        return html.escape(str(v))
    return re.sub(r"\{\{([\w.]+)(\|per|\|corto|\|nombre)?\}\}", dato, texto)


def _js(nombre, marcas=None):
    """Un archivo de scripts/en/, achicado como datina.js, con su huella. marcas: "__MARCA__" -> valor, que va escrito como JSON donde el
    archivo tiene "__MARCA__" (las palabras de textos.json en nucleo.js)."""
    import achicar_js
    t = (JS_EN / nombre).read_text(encoding="utf-8")
    for marca, valor in (marcas or {}).items():
        if t.count(f'"{marca}"') != 1:
            raise FallaIngles(f'{nombre} no tiene una sola vez "{marca}"')
        t = t.replace(f'"{marca}"', json.dumps(valor, ensure_ascii=False, sort_keys=True))
    t = achicar_js.achicar(t)
    return t, hashlib.sha1(t.encode("utf-8")).hexdigest()[:10]


def _patron(pat, en, t):
    """El inglés de un texto fijo que cambia con los datos ("comun_patrones"), con $1 para lo que se copia. Una fecha del castellano (23/12/2026) va entre
    corchetes dobles, [[$1]], y sale como en el resto del inglés: December 23, 2026 (Historia de los gobiernos, 29 de diciembre de 2026)."""
    return re.sub(r"\[\[(\d{1,2})/(\d{1,2})/(\d{4})\]\]", lambda m: f"{MES_EN[int(m[2]) - 1]} {int(m[1])}, {m[3]}", re.sub(pat, en.replace("$", "\\"), t))


def _datos_en(pid, conf, T, sitio, usados):
    """El inglés de los datos que lee una herramienta con programa propio ("datos" de la página en textos.json: el archivo de sitio/datos/ y los
    caminos de lo que no se ve, con comodines). La página en inglés pide el mismo archivo que la castellana. Cada texto que trae tiene que estar en
    "datos" (por su castellano exacto) o tener la forma de uno de "datos_patrones" (con $1 para lo que se copia, y la coma decimal como punto). Uno
    sin inglés, o que cambió después de traducirlo, frena el armado. usados junta los de todas las páginas, para avisar los que ya no están.
    Un archivo puede llevar comodines ("mesas/mapa/**/*.json") y puede ser un CSV: el camino de sus textos es el nombre de la columna (Elecciones por
    mesa, 30 de diciembre de 2026)."""
    import csv
    out, faltan = {}, []

    def mirar(v, ruta, quedan):
        if isinstance(v, (dict, list)):
            for k, x in v.items() if isinstance(v, dict) else enumerate(v):
                mirar(x, f"{ruta}.{k}" if ruta else str(k), quedan)
        elif isinstance(v, str) and re.search(r"[^\W\d_]", v) and v not in out and not any(fnmatch.fnmatchcase(ruta, q) for q in quedan):
            if v in T["datos"]:
                out[v] = T["datos"][v]
                usados.add(v)
                return
            for pat, en in T["datos_patrones"]:
                if m := re.fullmatch(pat, v):
                    out[v] = re.sub(r"\$(\d)", lambda x: re.sub(r"(?<=\d),(?=\d)", ".", m[int(x[1])]), en)
                    return
            faltan.append(f'"{v}" ({ruta})')
    for archivo, quedan in conf.get("datos", {}).items():
        rutas = sorted((sitio / "datos").glob(archivo)) if "*" in archivo else [sitio / "datos" / archivo]
        if not rutas:
            raise FallaIngles(f'{pid}: no hay ningún archivo "{archivo}" en sitio/datos/')
        for ruta in rutas:
            if ruta.suffix == ".csv":
                with open(ruta, encoding="utf-8", newline="") as f:
                    for fila in csv.DictReader(f):
                        mirar(fila, "", quedan)
            else:
                mirar(json.loads(ruta.read_text(encoding="utf-8")), "", quedan)
    if faltan:
        faltan = list(dict.fromkeys(faltan))
        raise FallaIngles(f'{pid}: sus datos tienen {len(faltan)} textos sin inglés en "datos" de textos.json: ' + "; ".join(faltan[:60]))
    return out


def _herramienta(pid, conf, T, sitio, usados):
    """El inglés de una herramienta con programa propio, en un solo archivo (sitio/en/partes/<página>.js): scripts/en/herramienta.js con el inglés de sus
    datos y los textos de cada uno de sus programas ("programas" de la página: scripts/<programa>.js y scripts/en/herramientas/<programa>.js). Da el texto
    y su huella. Frena si las claves del inglés no son las del castellano (scripts/claves_herramientas.mjs)."""
    import subprocess
    import tempfile
    for p in conf["programas"]:
        if not (JS_EN / "herramientas" / f"{p}.js").exists():
            raise FallaIngles(f"{pid}: falta scripts/en/herramientas/{p}.js, el inglés de scripts/{p}.js")
    t = "".join([_js("herramienta.js", {"__DATOS__": _datos_en(pid, conf, T, sitio, usados)})[0]] + [_js(f"herramientas/{p}.js")[0] for p in conf["programas"]])
    with tempfile.TemporaryDirectory() as d:
        en = Path(d) / f"{pid}.js"
        en.write_text(t, encoding="utf-8", newline="\n")
        r = subprocess.run(["node", str(RAIZ / "scripts" / "claves_herramientas.mjs"), str(en), *(str(RAIZ / "scripts" / f"{p}.js") for p in conf["programas"])],
                           capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        raise FallaIngles(f"{pid}: el inglés de la herramienta no tiene las mismas claves que el castellano: {(r.stderr or r.stdout).strip()[:3000]}")
    return t, hashlib.sha1(t.encode("utf-8")).hexdigest()[:10]


def _relaciones(h, T, resumen, paginas_es, sitio, frec_en, frase_frecuencia, atrasos):
    """Los datos en inglés del Explorador de relaciones (scripts/ingles_relaciones.py) y su dirección en la página, con su propia huella. Devuelve la página
    y los avisos de inglés viejo."""
    import ingles_relaciones
    D = json.loads((sitio / "datos" / "relaciones.json").read_text(encoding="utf-8"))
    datos, viejos = ingles_relaciones.datos_en(D, T, resumen, paginas_es, frec_en, frase_frecuencia, atrasos, set(T["paginas"]))
    h, n = re.subn(r' data-datos="datos/relaciones\.json\?v=\w+"', f' data-datos="datos/relaciones.json?v={ingles_relaciones.escribir(datos, sitio)}"', h)
    if n != 1:
        raise FallaIngles("relaciones: la página no dice dónde están sus datos (data-datos)")
    return h, viejos


def _breves(T, resumen):
    """La pregunta y la descripción en inglés de las fichas de "Datos breves" (Artículos), que la página toma de la lista BREVES de datina.js."""
    js = DATINA.read_text(encoding="utf-8")
    m = re.search(r"const BREVES = \[(.*?)\r?\n  \];", js, re.S)
    ids = re.findall(r'\{id: "(f-[\w-]+)", t: ', m[1]) if m else []
    if not ids:
        raise FallaIngles("articulos: no se encontró la lista BREVES en datina.js")
    if malas := [i for i in ids if "h2" not in T["fichas"].get(i, {}) or "sub" not in T["fichas"][i]]:
        raise FallaIngles(f"articulos: fichas de Datos breves sin inglés en textos.json: {malas}")
    return {i: [html.unescape(_completar(T["fichas"][i][k][1], resumen, f"{i}.{k}")) for k in ("h2", "sub")] for i in ids}


def _atrasos(atraso_es, atraso_en, frecuencia):
    """Los avisos de dato atrasado de hoy, castellano -> inglés, para el Catálogo."""
    return {atraso_es(i): atraso_en(i) for i in frecuencia if atraso_en(i)}


# la página que se está armando: si algo falla en la de un artículo, la falla es de ese artículo
_EN_CURSO = {"pid": None}
# la línea con la que texto_en_html.mjs --en dice que lo único que falló son las páginas de estos artículos
_CON_FALLA = re.compile(r"^ARTICULOS EN INGLES CON FALLA: (a-[\w -]+)$", re.M)


def armar(paginas_es, cruda, resumen, sitio, *, escribir=None, **resto):
    """Escribe sitio/en/ (_armar, abajo) y después su texto en el HTML: escribir() corre texto_en_html.mjs --en y devuelve (código de salida, lo que dijo).
    Los artículos van uno por uno (30 de diciembre de 2026): cuáles están en inglés lo dice "paginas" de textos.json, y de ahí salen su tarjeta, sus enlaces, el
    botón, hreflang, el sitemap y llms.txt. Si falla uno solo, acá o en Chrome, el armado frena, salvo en la actualización automática
    (DATINA_INGLES_TOLERANTE): ahí se arma todo otra vez sin él, que queda en castellano. Devuelve (páginas, fichas, avisos de inglés viejo)."""
    import os
    tolerante, sin = bool(os.environ.get("DATINA_INGLES_TOLERANTE")), set()

    def afuera(aids, motivo):
        if not tolerante or not set(aids) - sin:
            return False
        sin.update(aids)
        print(f"::warning::Inglés: {', '.join(sorted(aids))} no se pudo armar y queda en castellano. {motivo}")
        return True
    while True:
        _EN_CURSO["pid"] = None
        try:
            hecho = _armar(paginas_es, cruda, resumen, sitio, sin=sin, **resto)
        except Exception as ex:
            aid = getattr(ex, "aid", None) or _EN_CURSO["pid"]
            if aid and aid.startswith("a-") and afuera({aid}, f"{type(ex).__name__}: {ex}"):
                continue
            raise
        if escribir is None:
            return hecho
        codigo, salida = escribir()
        if not codigo:
            return hecho
        m = _CON_FALLA.search(salida)
        if not (m and afuera(set(m[1].split()), salida[-1500:])):
            raise FallaIngles("el texto en el HTML (texto_en_html.mjs --en): " + salida[-3000:])


def _armar(paginas_es, cruda, resumen, sitio, *, frecuencia, frase_frecuencia, atraso_en, atraso_es, publicar=False, url_sitio="", codigos=None, sin=()):
    """Escribe sitio/en/. paginas_es: id -> HTML castellano en memoria. cruda: plantilla.html sin completar. frecuencia: FRECUENCIA de 03.
    frase_frecuencia: FRASE_FRECUENCIA. atraso_en(ident): la frase en inglés del dato atrasado, o "", y atraso_es(ident), la castellana. Devuelve
    (páginas, fichas, avisos de inglés viejo)."""
    # (importan de este módulo: al empezar darían un círculo)
    import ingles_listas, os
    T = json.loads(TEXTOS.read_text(encoding="utf-8"))
    # con las consultas con IA apagadas ("consulta_ia" en datos/manual/sitio.json) 03 no arma su página, y en inglés tampoco va
    if "consulta-ia" not in paginas_es:
        T["paginas"].pop("consulta-ia", None)
    for aid in sin:
        T["paginas"].pop(aid, None)
    _provincias(T, paginas_es)
    _COD_PROV.update(codigos or {})
    if "provincia" in T["paginas"]:
        _valores_perfil(T, sitio)
    ui, frec_en = T["ui"], T["frecuencia"]
    if set(frec_en) != set(frase_frecuencia):
        raise FallaIngles(f"las frecuencias de textos.json no son las de FRASE_FRECUENCIA en 03: faltan {sorted(set(frase_frecuencia) - set(frec_en))}")
    viejos, n_fichas = [], 0
    en = sitio / "en"
    if en.exists():
        import shutil
        shutil.rmtree(en)
    (en / "partes").mkdir(parents=True)
    nucleo, v_nucleo = _js("nucleo.js", {"__UI__": ui, "__COLUMNAS__": T["columnas"], "__COL_FICHA__": T["columnas_ficha"], "__TAL_CUAL__": T.get("tal_cual", {}), "__LEYES__": {k: v[1] for k, v in T.get("leyes", {}).items() if k != "_"}, "__COL_PATRONES__": T["columnas_patrones"],
                                         "__VALORES__": T["valores"], "__NACIONALIDADES__": T["nacionalidades"], "__OCDE__": T["ocde"], "__PAGINAS__": sorted(T["paginas"]), "__DIST__": T["distorsiones"]})
    (en / "nucleo.js").write_text(nucleo, encoding="utf-8", newline="\n")
    # lo que leen varias páginas en inglés (las cifras destacadas, los indicadores por provincia y los minigráficos): en todas
    comun, v_comun = _js("comun.js")
    marcas_partes = {"usar-datos": {"__PREGUNTAS__": _preguntas_calendario(T, sitio)}} if "usar-datos" in T["paginas"] else {}
    if "articulos" in T["paginas"]:
        marcas_partes["articulos"] = {"__BREVES__": _breves(T, resumen)}
    if "consulta-ia" in T["paginas"]:
        marcas_partes["consulta-ia"] = {"__FICHAS__": {i: html.unescape(f["h2"][1]) for i, f in T["fichas"].items() if isinstance(f, dict) and "h2" in f},
                                        "__TITULOS__": ingles_listas.titulos_propios(paginas_es["catalogo"], T), "__PAGINAS__": sorted(T["paginas"])}
    # los artículos: el título y la línea de arriba de los que están en inglés, y las palabras de las respuestas de la lista, que son las del artículo
    if any(p.startswith("a-") for p in T["paginas"]):
        marcas_partes["articulo"] = {"__ART_TITULOS__": {p: T["articulos"][p][1] for p in T["paginas"] if p.startswith("a-")},
                                     "__ART_METAS__": ingles_listas.metas_articulos(T, sitio, frec_en, frase_frecuencia)}
        marcas_partes["cruce"] = ingles_listas.marcas_cruce()
    (en / "comun.js").write_text(comun, encoding="utf-8", newline="\n")
    viejos += _js_viejos(T)
    viejos += _dist_viejos(T)
    viejos += _leyes_viejas(T, resumen)
    hechas, datos_usados = [], set()
    for pid, conf in T["paginas"].items():
        _EN_CURSO["pid"] = pid
        if pid not in paginas_es:
            raise FallaIngles(f"textos.json tiene la página {pid}, que 03 no armó")
        h = paginas_es[pid]
        if pid.startswith("a-"):
            _articulo(pid, conf, T, viejos, h)
        h = _estado_articulos(h, T)
        _tablas(h, pid, T, sitio, conf)
        _periodos(resumen, pid, conf, T)
        for ident in conf["fichas"]:
            fe = T["fichas"].get(ident)
            if fe is None:
                raise FallaIngles(f"la página {pid} pide la ficha {ident}, que no está en textos.json")
            cuerpo_crudo = _ficha(cruda, ident)[1]
            sobra = _sin_piezas(cuerpo_crudo)
            if sobra:
                raise FallaIngles(f"{ident}: textos sin clave en la plantilla, que no se pueden pasar al inglés: {sobra[:5]}")
            crudas = piezas(cuerpo_crudo)
            for k, _, es_ui, m in crudas:
                if es_ui:
                    continue
                if k not in fe:
                    raise FallaIngles(f"{ident}: falta {k} en textos.json")
                if fe[k][0] != huella(m[m.lastindex]):
                    viejos.append(f"{ident}.{k}")
            sobran = set(fe) - {k for k, _, ui_, _ in crudas if not ui_}
            if sobran:
                raise FallaIngles(f"{ident}: textos.json tiene claves que la ficha no tiene: {sorted(sobran)}")
            mf = _ficha(h, ident)
            cuerpo = mf[1]
            armadas = piezas(cuerpo)
            if [k for k, *_ in armadas] != [k for k, *_ in crudas]:
                raise FallaIngles(f"{ident}: la ficha armada no tiene las mismas piezas que la plantilla")
            sobra = _sin_piezas(cuerpo)
            if sobra:
                raise FallaIngles(f"{ident}: la ficha armada tiene textos que no están en la plantilla: {sobra[:5]}")
            # de atrás para adelante, así las posiciones de las que faltan no cambian
            for k, _, es_ui, m in sorted(armadas, key=lambda x: -x[3].start(x[3].lastindex)):
                g = m.lastindex
                if es_ui:
                    # una palabra que en esta pieza dice otra cosa que en el resto de la interfaz va con la pieza adelante: "selector:País"
                    # es "Country", y "País" a secas, el rótulo del país en los gráficos, "Argentina" (Sector externo, etapa 2)
                    por_patron = next((_patron(pat, en_, m[g]) for pat, en_ in T["comun_patrones"] if re.fullmatch(pat, m[g])), None)
                    if k == "hc-desde" and por_patron:
                        cuerpo = cuerpo[:m.start(g)] + por_patron + cuerpo[m.end(g):]
                        continue
                    if f"{k}:{m[g]}" not in ui and m[g] not in ui:
                        raise FallaIngles(f'{ident}: falta "{m[g]}" en "ui" de textos.json')
                    nuevo = ui.get(f"{k}:{m[g]}", ui.get(m[g]))
                else:
                    nuevo = _completar(fe[k][1], resumen, f"{ident}.{k}")
                    # una herramienta (con_frecuencia en 03: "explorador") no dice cada cuánto se actualiza, tampoco en castellano
                    if k == "fuente" and ident in frecuencia:
                        nuevo = f"{nuevo}{'' if nuevo.endswith('.') else '.'} {frec_en[frecuencia[ident]]}{atraso_en(ident)}"
                cuerpo = cuerpo[:m.start(g)] + nuevo + cuerpo[m.end(g):]
            h = h[:mf.start(1)] + cuerpo + h[mf.end(1):]
            n_fichas += 1
        en_pagina = re.findall(r'<article class="ficha[^"]*" id="([\w-]+)"', h)
        if sorted(en_pagina) != sorted(conf["fichas"]):
            raise FallaIngles(f"{pid}: la página tiene las fichas {en_pagina} y textos.json, {conf['fichas']}: una página en inglés va entera")
        if pid == "provincia" or pid.startswith("provincia-"):
            h = _prov_en(h, pid, T)
        # las dos páginas que son una lista (scripts/ingles_listas.py): cada entrada ya en inglés queda aparte, con un comentario en su lugar
        hechos = []
        if pid == "articulos":
            h = ingles_listas.articulos_lista(h, conf, T, sitio, frec_en, frase_frecuencia, viejos, hechos, bool(os.environ.get("DATINA_INGLES_TOLERANTE")))
        if pid == "catalogo":
            h, v = ingles_listas.catalogo_en(h, T, resumen, paginas_es, frec_en, frase_frecuencia, _atrasos(atraso_es, atraso_en, frecuencia), hechos)
            viejos += v
        h = _resto(h, pid, conf, T, cruda, viejos)
        h = re.sub(r"<!--en:(\d+)-->", lambda m: hechos[int(m[1])], h)
        if pid == "inicio":
            h = _articulos_portada(h, T, sitio, frec_en, frase_frecuencia, viejos)
        # la licencia de Creative Commons, en la página de su resumen en inglés
        h = h.replace("creativecommons.org/licenses/by/4.0/deed.es", "creativecommons.org/licenses/by/4.0/deed.en")
        if pid == "404":
            h = _base_404(h)
        # (la 404 no se comparte ni se indexa, tampoco en castellano)
        h = _cabeza(h, conf, publicar and pid != "404", pid, sitio, url_sitio, T["comun"][_LEMA_ES])
        h = _a_la_raiz(h)
        # sus partes en inglés, después de las castellanas y antes de datina.js
        # ("partes_en": una página sin parte castellana propia, con sus textos en datina.js, que igual tiene su parte en inglés: el Laboratorio)
        # ("articulos" nombra dos cosas: el código de las páginas de los artículos y la página de la lista, que es la que tiene ese archivo en inglés)
        partes = [p for p in re.findall(r'<script src="\.\./partes/([\w-]+)\.js\?v=', h) if (JS_EN / "partes" / f"{p}.js").exists()
                  and not (p == "articulos" and pid.startswith("a-"))] + conf.get("partes_en", [])
        guion = [f'<script src="nucleo.js?v={v_nucleo}" defer></script>', f'<script src="comun.js?v={v_comun}" defer></script>']
        # el código de Consultas con IA corre antes que datina.js y no usa nucleo.js: sus textos en inglés van justo antes que él
        if pid == "consulta-ia":
            t, v = _js("partes/consulta-ia.js", marcas_partes["consulta-ia"])
            (en / "partes" / "consulta-ia.js").write_text(t, encoding="utf-8", newline="\n")
            if h.count('<script src="../consulta-ia.js?v=') != 1:
                raise FallaIngles("consulta-ia: no se encontró su código (consulta-ia.js)")
            h = h.replace('<script src="../consulta-ia.js?v=', f'<script src="partes/consulta-ia.js?v={v}" defer></script>\n<script src="../consulta-ia.js?v=', 1)
        # una herramienta con programa propio ("programas"): su inglés, antes que el primero de sus programas
        if "programas" in conf:
            guiones = [f'<script src="../{p}.js?v=' for p in conf["programas"]]
            if any(h.count(g) != 1 for g in guiones) or sorted(guiones, key=h.index) != guiones:
                raise FallaIngles(f'{pid}: la página no pide una vez cada uno de sus "programas", en ese orden: {conf["programas"]}')
            if (en / "partes" / f"{pid}.js").exists() or pid in partes:
                raise FallaIngles(f"{pid}: ya hay un partes/{pid}.js en inglés, y la herramienta usa ese nombre")
            t, v = _herramienta(pid, conf, T, sitio, datos_usados)
            (en / "partes" / f"{pid}.js").write_text(t, encoding="utf-8", newline="\n")
            # (el del Explorador de relaciones corre sin esperar a que termine la página: sus textos, igual)
            espera = "" if pid == "relaciones" else " defer"
            h = h.replace(guiones[0], f'<script src="partes/{pid}.js?v={v}"{espera}></script>\n{guiones[0]}', 1)
        # el Explorador de relaciones no usa datina.js, y casi todo lo que muestra son textos de sus datos: tiene los suyos en inglés
        if pid == "relaciones":
            h, v = _relaciones(h, T, resumen, paginas_es, sitio, frec_en, frase_frecuencia, _atrasos(atraso_es, atraso_en, frecuencia))
            viejos += v
            hechas.append((pid, h))
            continue
        for p in partes:
            t, v = _js(f"partes/{p}.js", marcas_partes.get(p))
            (en / "partes" / f"{p}.js").write_text(t, encoding="utf-8", newline="\n")
            guion.append(f'<script src="partes/{p}.js?v={v}" defer></script>')
        if h.count('<script src="../datina.js?v=') != 1:
            raise FallaIngles(f"{pid}: no se encontró datina.js")
        h = h.replace('<script src="../datina.js?v=', "\n".join(guion) + '\n<script src="../datina.js?v=', 1)
        hechas.append((pid, h))
    _EN_CURSO["pid"] = None
    viejos += [f'datos: "{v[:80]}" ya no está en los datos de ninguna herramienta' for v in sorted(set(T["datos"]) - datos_usados)]
    # los enlaces a una página que ya está en inglés quedan en inglés: las demás llevan a la castellana
    ids = {p for p, _ in hechas}
    for pid, h in hechas:
        h = re.sub(r'href="\.\./([\w-]+)(?=["#?])', lambda m: f'href="{m[1]}' if m[1] in ids else m[0], h)
        # los formularios que llevan a otra página con lo escrito (el de Consultas con IA, al Catálogo): "action" no pasa por las reglas de los enlaces
        if malas := [a for a in re.findall(r'<form[^>]* action="([^"]*)"', h) if a not in ids and not re.match(r"[a-z]+:", a)]:
            raise FallaIngles(f"{pid}: un formulario lleva a {malas}, que no está en inglés")
        # con la portada en inglés, los enlaces a la portada ("../", "../#tg-economia") llevan a la inglesa
        if "inicio" in ids:
            h = re.sub(r'href="\.\./(?=["#?])', 'href="./', h)
        # el botón del idioma, ya con su dirección final (no pasa por las reglas de arriba): a la gemela castellana
        h = _avisar_castellano(h, sitio)
        # (el de la 404, a la portada castellana: la página que se buscaba no existe en ningún idioma)
        h = _boton_idioma(h, "../" + ("" if pid in ("inicio", "404") else pid), "es", "Español", "../img/paises/ar.svg", "ESP")
        if publicar and pid != "404":
            h = _hreflang(h, pid, "../", url_sitio)
        (en / ("index.html" if pid == "inicio" else f"{pid}.html")).write_text(h, encoding="utf-8", newline="\n")
    return [p for p, _ in hechas], n_fichas, viejos


def _articulo(pid, conf, T, viejos, h):
    """Los controles propios de un artículo: su título es el de "articulos" de textos.json, el mismo de su tarjeta, y su descripción empieza con él."""
    if pid not in T["articulos"]:
        raise FallaIngles(f'{pid}: falta su título en "articulos" de textos.json')
    hu, tit = T["articulos"][pid]
    if conf["titulo"] != tit or not conf["descripcion"].startswith(tit + " "):
        raise FallaIngles(f'{pid}: "titulo" y el comienzo de "descripcion" tienen que ser su título de "articulos": "{tit}"')
    m = re.search(rf'<article class="nota" id="{pid}" [^>]*data-titulo="([^"]*)"', h)
    if not m:
        raise FallaIngles(f"{pid}: la página no tiene su <article>")
    if hu != huella(html.unescape(m[1])):
        viejos.append(f"articulos.{pid}")
    if not (JS_EN / "partes" / f"{pid}.js").exists() or pid not in conf.get("partes_en", []):
        raise FallaIngles(f"{pid}: falta scripts/en/partes/{pid}.js o su nombre en \"partes_en\"")


def _estado_articulos(h, T):
    """Qué dice cada enlace a un artículo, según esté o no en inglés: "Article" o "Article in Spanish" en las tarjetas, "Previous" o "Previous, in Spanish" en
    "Seguí explorando", y el botón de los menús ("Read the article" o "Read the article in Spanish"). Se escribe con palabras castellanas que "comun"
    pasa al inglés (_resto)."""
    esta = lambda aid: aid in T["paginas"]

    def enlace(m):
        x, aid = m[0], m[1]
        if esta(aid):
            x = x.replace(">Artículo<", ">Artículo (en inglés)<")
        else:
            x = re.sub(r"<small>(Anterior|Siguiente)</small>", r"<small>\1 (en castellano)</small>", x)
        if x.startswith('<a class="mn-item') and "data-ver=" not in x[:x.index(">")]:
            x = x.replace(' href="', f' data-ver="Leer el artículo{" (en inglés)" if esta(aid) else ""}" href="', 1)
        return x
    h = re.sub(r'<a\b[^>]*\shref="(a-[\w-]+)"[^>]*>.*?</a>', enlace, h, flags=re.S)
    # la columna del menú Historias muestra de entrada el último artículo: su botón lleva a él
    def columna(m):
        return m[0].replace('data-ver="Leer el artículo"', 'data-ver="Leer el artículo (en inglés)"') if esta(m[1]) else m[0]
    return re.sub(r'<aside class="mn-lado[^>]*data-ver="Leer el artículo"[^>]*>(?:(?!</aside>).)*?<a class="mn-ficha[^>]*\shref="(a-[\w-]+)"', columna, h, flags=re.S)


def _base_404(h):
    """La 404 en inglés (29 de diciembre de 2026). Cloudflare Pages contesta una dirección que no existe con el 404.html más cercano hacia arriba en las
    carpetas, así que sitio/en/404.html es la de todo lo que empieza con /en/. Se ve en cualquier dirección (/en/a/b): por eso sus enlaces parten de /en/."""
    if h.count('<base href="/">\n<meta name="robots" content="noindex">\n') != 1:
        raise FallaIngles("404: no se encontraron su <base> y su noindex")
    # el noindex lo vuelve a poner _cabeza, como en las páginas sin publicar
    return h.replace('<base href="/">\n<meta name="robots" content="noindex">\n', '<base href="/en/">\n', 1)


def enlazar_gemelas(sitio, url_sitio=""):
    """Con "ingles" prendido, las páginas castellanas que tienen su gemela en sitio/en/ llevan el botón a la inglesa y los hreflang. 03 lo llama después
    del paso del inglés, también si falló y sitio/en/ volvió a como estaba (la actualización automática): mira las páginas que hay, así el botón nunca
    lleva a una que no existe ni se pierde. Apagado, el castellano no cambia. Devuelve las páginas inglesas publicadas: (id, título, descripción)."""
    publicadas = []
    for p in sorted((sitio / "en").glob("*.html"), key=lambda x: (x.name != "index.html", x.name)):
        en, pid = p.read_text(encoding="utf-8"), "inicio" if p.name == "index.html" else p.stem
        f = sitio / p.name
        if 'name="robots" content="noindex"' in en or not f.exists():
            continue
        h = _boton_idioma(f.read_text(encoding="utf-8"), "en/" + ("" if pid == "inicio" else pid), "en", "English", "img/paises/us.svg", "EN")
        f.write_text(_hreflang(h, pid, "", url_sitio), encoding="utf-8", newline="\n")
        leer = lambda q: html.unescape(re.search(rf'<meta {q} content="([^"]*)"', en)[1])
        publicadas.append((pid, leer('property="og:title"'), leer('name="description"')))
    return publicadas


def _avisar_castellano(h, sitio):
    """Los enlaces a una página que todavía no está en inglés dicen en qué idioma está (hreflang="es"): en los menús y en el pie, datina.css les pone
    una marca chica. Las tarjetas de los artículos ya dicen "In Spanish"."""
    def uno(m):
        pagina = re.search(r'href="\.\./([\w-]+)(?=["#?])', m[0])
        return m[0][:-1] + ' hreflang="es">' if pagina and (sitio / f"{pagina[1]}.html").exists() and "hreflang=" not in m[0] else m[0]
    return re.sub(r"<a\b[^>]*>", uno, h)


def _boton_idioma(h, href, lang, nombre, bandera, sigla):
    """El botón del idioma, junto a la lupa (decisión del autor del 28 de noviembre de 2026): la bandera y la sigla a la vista, y el nombre del
    idioma para los lectores de pantalla ("English", "Español"), en ese idioma."""
    a = (f'<a class="idioma-btn" href="{href}" hreflang="{lang}" lang="{lang}" aria-label="{nombre}">'
         f'<img src="{bandera}" alt="" width="16" height="16"><span class="idioma-sigla">{sigla}</span></a>\n      ')
    # (la barra del Explorador de relaciones no tiene lupa: el botón va antes del que vuelve a la portada)
    lugar = '<button type="button" class="lupa-btn"' if 'class="lupa-btn"' in h else _VOLVER
    if h.count(lugar) != 1:
        raise FallaIngles("no se encontró la lupa, junto a la que va el botón del idioma")
    return h.replace(lugar, a + lugar, 1)


_VOLVER = '<a class="boton chico" href="./">'


def _hreflang(h, pid, raiz, url_sitio=""):
    """Las dos versiones de la página, para los buscadores (solo con "ingles" prendido), con la dirección completa ("url" de
    datos/manual/sitio.json), como piden los buscadores. Sin dirección definitiva, relativas: raiz es "" desde la castellana y "../" desde la inglesa."""
    base = url_sitio.rstrip("/") + "/" if url_sitio else raiz
    es = base + ("" if pid == "inicio" else pid) or "./"
    en = base + "en/" + ("" if pid == "inicio" else pid)
    links = f'<link rel="alternate" hreflang="es" href="{es}">\n<link rel="alternate" hreflang="en" href="{en}">\n'
    return h.replace("</head>", links + "</head>", 1)


# ---- lo que solo fallaría en el navegador del lector, controlado al armar (paso 4, 28 de noviembre de 2026) ----
# "Ver tabla" en inglés (EN.col y EN.celda en nucleo.js) y los rótulos que salen de las tablas (val()) frenan con una columna o un valor sin
# inglés. Eso pasa al abrir la tabla, no al armar: una columna o un rubro nuevo después de una actualización rompería la página en inglés con
# el armado en verde. Acá se revisan al armar las tablas de cada ficha (los CSV de su pie), con las mismas reglas que nucleo.js.
# los nombres propios de las tablas: quedan como son (los departamentos, desde Educación, etapa 2)
# ("clave" es un código: los aglomerados y las regiones de la pobreza)
# ("codigo" es la clave de los países de las tablas del comercio exterior: Sector externo, etapa 2. "destino" y "origen" también, pero solo
# cuando la tabla trae al lado su nombre, "destino_nombre" u "origen_nombre", y en inglés "Ver tabla" no las muestra: _CLAVE_CON_NOMBRE)
_NOMBRES = {"territorio", "nombre", "provincia", "jurisdiccion", "departamento", "aglomerados", "clave", "codigo"}
_CLAVE_CON_NOMBRE = {"destino", "origen"}
# Instituciones políticas: los tramos de años ("1983 a 1985 y desde 2023") y las listas de espacios políticos o de provincias ("Buenos Aires y CABA")
# se pasan al inglés con una regla (tramos y sepY en scripts/en/nucleo.js): los espacios, cada uno con su inglés en "valores"
_TRAMO = r"(?:\d{4}(?: a \d{4})?|desde \d{4})"
_TRAMOS = re.compile(rf"{_TRAMO}(?:(?:, | y ){_TRAMO})*")
_Y_ADENTRO = ["Cambiemos y Juntos por el Cambio", "UCR y aliados"]


def _sep_y(s):
    for i, x in enumerate(_Y_ADENTRO):
        s = s.replace(x, f"§{i}§")
    return [re.sub(r"§(\d)§", lambda m: _Y_ADENTRO[int(m[1])], x) for x in re.split(r", | y | e ", s)]


# Deportes (28 de diciembre de 2026): las celdas compuestas de "Ver tabla". Una lista con " · " ("Vela · Judo", "1996 plata · 2000 plata"), con cada
# parte en "valores", y una fuente con su fecha y su dirección ("Liga Profesional de Fútbol, 12 de diciembre de 2026 (ligaprofesional.ar/...)"), que
# conserva el nombre. Las mismas reglas que EN.compuesta en scripts/en/nucleo.js, que las escribe
_FUENTE_FECHADA = re.compile(rf"(.+), (\d{{1,2}} de {_MES} de \d{{4}}) \((\S+)\)")


def _compuesta(v, valores):
    if _FUENTE_FECHADA.fullmatch(v):
        return True
    return " · " in v and all(re.fullmatch(r"\d+", x) or re.sub(r"^\d{4} ", "", x) in valores for x in v.split(" · "))


def _columna_en(c, T):
    if c in T["columnas"]:
        return True
    return any(re.fullmatch(pat, c) for pat, _ in T["columnas_patrones"])


def _col_ficha(T, fid):
    """Los encabezados propios de la tabla de una ficha ("columnas_ficha"). El nombre de otra ficha en lugar de sus columnas quiere decir "las mismas que
    esa": Cruces y Ordenar las 24 leen los mismos indicadores (como COL_DE en scripts/en/nucleo.js)."""
    x = T["columnas_ficha"].get(fid, {})
    return T["columnas_ficha"][x] if isinstance(x, str) else x


def _preguntas_calendario(T, sitio):
    """La pregunta en inglés de cada ficha del calendario del INDEC, y la de la cita de ejemplo, para Usar los datos (scripts/en/partes/usar-datos.js). Una
    ficha sin inglés frena el armado."""
    import csv
    with open(sitio / "datos" / "calendario_indec.csv", encoding="utf-8", newline="") as f:
        ids = sorted({x["ficha"] for x in csv.DictReader(f)} | {"f-salarios"})
    faltan = [i for i in ids if "h2" not in T["fichas"].get(i, {})]
    if faltan:
        raise FallaIngles(f"usar-datos: fichas del calendario del INDEC sin su pregunta en inglés: {faltan}")
    return {i: html.unescape(T["fichas"][i]["h2"][1]) for i in ids}


def _tablas(h, pid, T, sitio, conf=None):
    import csv
    # una página sin fichas (la portada) dice en "tablas" cuáles mira. Cada tabla va con su ficha: "columnas_ficha" y "tal_cual" van por ficha
    # (las columnas con nombres propios, como los legisladores y los bloques de Instituciones políticas, quedan como están en esa ficha)
    if conf and "tablas" in conf:
        pares = [("", n) for n in sorted(conf["tablas"])]
    else:
        pares = sorted({(fid, n) for fid, cuerpo in re.findall(r'<article class="ficha[^"]*" id="([\w-]+)">(.*?)</article>', h, re.S)
                        for pie in re.findall(r'<div class="pie">(.*?)</div>', cuerpo, re.S) for n in re.findall(r'href="datos/(\w+)\.csv"', pie)})
        con_ficha = {n for _, n in pares}
        pares += sorted({("", n) for pie in re.findall(r'<div class="pie">(.*?)</div>', h, re.S) for n in re.findall(r'href="datos/(\w+)\.csv"', pie)
                         if n not in con_ficha})
    if not pares and not (conf and "tablas" in conf):
        raise FallaIngles(f"{pid}: no se encontraron las tablas de sus fichas (los CSV del pie)")
    faltan = []
    for fid, n in pares:
        tal_cual = set(T.get("tal_cual", {}).get(fid, []))
        with open(sitio / "datos" / f"{n}.csv", encoding="utf-8", newline="") as f:
            filas = list(csv.reader(f))
        cab = filas[0]
        for c in cab:
            if c == "codigo_indec" and "territorio" in cab:
                continue
            if not _columna_en(c, T) and c not in _col_ficha(T, fid):
                faltan.append(f'columna "{c}" ({n}.csv) en "columnas"')
        for i, c in enumerate(cab):
            # (el código de la jurisdicción no se ve en "Ver tabla" cuando la tabla tiene el nombre: los insumos de la construcción)
            if c in _NOMBRES or c in tal_cual or (c == "codigo_indec" and "territorio" in cab) or (c in _CLAVE_CON_NOMBRE and c + "_nombre" in cab):
                continue
            for fila in filas[1:]:
                v = fila[i] if i < len(fila) else ""
                dic = "nacionalidades" if c == "nacionalidad" else "valores"
                if not v or re.fullmatch(r"[\d\s.,;:/+−-]*|-?\d+(\.\d+)?(e-?\d+)?|[1-4]T\d{4}|[12]S\d{4}", v) or v in T[dic]:
                    continue
                if _compuesta(v, T["valores"]):
                    continue
                if _TRAMOS.fullmatch(v) or c == "provincias" or (c == "espacios" and all(x in T["valores"] for x in _sep_y(v))):
                    continue
                faltan.append(f'valor "{v}" ({n}.csv, {c}) en "{dic}"')
    # las tablas que lee el código de la página y que ninguna ficha ofrece en su pie, con las columnas que muestra ("tablas_mas": los partidos de la
    # Selección, Deportes)
    for n, cols in (conf or {}).get("tablas_mas", {}).items():
        with open(RAIZ / "sitio" / "datos" / f"{n}.csv", encoding="utf-8", newline="") as f:
            for fila in csv.DictReader(f):
                faltan += [f'valor "{fila[c]}" ({n}.csv, {c}) en "valores"' for c in cols if fila[c] and fila[c] not in T["valores"]]
    if faltan:
        faltan = list(dict.fromkeys(faltan))
        raise FallaIngles(f"{pid}: las tablas de sus fichas tienen {len(faltan)} textos sin inglés: " + "; ".join(faltan[:80]))


# los períodos del resumen que usa la página en inglés (el pie, las descripciones, los textos del código) tienen que entenderse: uno con
# una forma nueva haría fallar EN.per en el navegador. "resumen" de la página dice qué partes del resumen lee ("nuevos.ex_*": solo esas
# claves), y "periodos_no" de textos.json, las rutas con un mes que no son períodos (frases, o las unidades de las variables del BCRA:
# "índice, 2 de febrero de 2002 = 1"), con comodines ("externo.bcra.variables.*.u")
_CON_PERIODO = re.compile(r"\b(" + "|".join(MES_ES) + r"|trimestre|semestre)\b")


def _periodos(resumen, pid, conf, T):
    malos = []

    def mirar(v, ruta):
        if isinstance(v, dict):
            for k, x in v.items():
                mirar(x, f"{ruta}.{k}")
        elif isinstance(v, list):
            for i, x in enumerate(v):
                mirar(x, f"{ruta}.{i}")
        elif isinstance(v, str) and _CON_PERIODO.search(v) and not any(fnmatch.fnmatchcase(ruta, x) for x in T.get("periodos_no", [])):
            try:
                periodo(v)
            except FallaIngles:
                malos.append(f'{ruta} = "{v}"')
    for parte in conf.get("resumen", []):
        if "." in parte and parte.endswith("*"):
            base, pref = parte.split(".", 1)
            for k, x in resumen.get(base, {}).items():
                if k.startswith(pref[:-1]):
                    mirar(x, f"{base}.{k}")
        else:
            v = resumen
            for k in parte.split("."):
                if not isinstance(v, dict) or k not in v:
                    raise FallaIngles(f'{pid}: "resumen" nombra {parte}, que no está en el resumen')
                v = v[k]
            mirar(v, parte)
    if malos:
        raise FallaIngles(f"{pid}: períodos del resumen que el inglés no entiende (periodo() y EN.per): " + "; ".join(malos[:10]))


# El inglés viejo de lo que escribe el código: la huella de la parte castellana de cada página (scripts/partes/<página>.js) y de cada
# entrada de datina.js que la parte en inglés reemplaza ("js" de la página en textos.json: "TX.rotacion", "CLAVE.f-salarios",
# "INDP.f-empleo|cada_100", "DIB.exportaciones"...), y de las funciones del núcleo que EN.f copia ("nucleo" en huellas.json). Están en
# scripts/en/huellas.json. Si el castellano cambia, el armado lo dice y, fuera de la actualización automática, frena. Después de poner al
# día el inglés: python scripts/ingles.py --anotar
HUELLAS = JS_EN / "huellas.json"
DATINA = RAIZ / "scripts" / "datina.js"
NUCLEO_FUNCIONES = ["textoOCDE", "textoCantidad", "puestoTxt", "vecesPais", "depsTop", "citaFicha", "nombreGrafico", "htmlMini", "tablaDatos",
                    # Salud (etapa 2): el texto del censo sin cobertura, las causas de muerte dichas en una oración y las temporadas del dengue
                    "textoCenso", "CM_FRASE", "dgJuntas",
                    # el capítulo "De qué se muere" de Salud (7 de diciembre de 2026): las causas en una frase, el ranking y la causa de cada edad
                    "dmMin", "dmRanking", "dmEdades",
                    # Deportes: el historial entre dos clubes dicho en una oración
                    "textoHistorial"]


def _bloques(lineas):
    """Los rangos de los objetos de datina.js: const NOMBRE = {...} / [...] y Object.assign(NOMBRE, {...})."""
    rangos, abierto = [], None
    for i, l in enumerate(lineas):
        if abierto is None:
            m = (re.match(r"const (\w+) = (?:protegerDib\()?[\{\[]\s*$", l) or re.match(r"Object\.assign\((\w+), \{\s*$", l)
                 or re.match(r'const \w+ = textosDe\("([\w-]+)", \{\s*$', l))
            if m:
                abierto = (m[1], i)
        elif re.match(r"^[\}\]]\)?\)?;", l):
            rangos.append((abierto[0], abierto[1] + 1, i))
            abierto = None
    return rangos


_ENTRADA = re.compile(r'^  (?:\.\.\.\(\w+ \? [\{\[])?(?:\{id:"([\w-]+)"|(?:"([\w-]+)"|([A-Za-z_]\w*)):)')


def _entradas_js(texto):
    """Cada entrada de los objetos de datina.js, "OBJETO.clave" -> su texto (las de INDP, por "id|medida")."""
    lineas = texto.replace("\r\n", "\n").split("\n")
    out = {}
    for nombre, ini, fin in _bloques(lineas):
        actual, buf = None, []

        def cerrar():
            if actual:
                seg = "\n".join(buf)
                k = actual
                if nombre == "INDP":
                    # la medida con su nombre, o el de la constante que la tiene (k:ADO_ULT es "pct_" y el año del dato)
                    m = re.search(r'\bk:\s*"?(\w+)"?', seg)
                    k = f"{actual}|{m[1] if m else ''}"
                out.setdefault(f"{nombre}.{k}", seg)
        for l in lineas[ini:fin]:
            m = _ENTRADA.match(l)
            if m and not l.startswith("   "):
                cerrar()
                actual, buf = m[1] or m[2] or m[3], [l]
            elif actual:
                buf.append(l)
        cerrar()
    # las asignaciones sueltas de TX ("TX["anioscong"] = ..."), hasta la línea que termina en punto y coma
    for i, l in enumerate(lineas):
        m = re.match(r'TX\["([\w-]+)"\] = ', l)
        if m:
            j = i
            while j < len(lineas) and not lineas[j].rstrip().endswith(";"):
                j += 1
            out.setdefault(f"TX.{m[1]}", "\n".join(lineas[i:j + 1]))
    # las funciones de arriba del todo (las que copia EN.f)
    for i, l in enumerate(lineas):
        m = re.match(r"(?:function (\w+)\(|const (\w+) = )", l)
        if m and (m[1] or m[2]) in NUCLEO_FUNCIONES:
            j = i + 1
            while j < len(lineas) and not re.match(r"[^\s}\])]", lineas[j]):
                j += 1
            out.setdefault(f"fn.{m[1] or m[2]}", "\n".join(lineas[i:j]))
    return out


def _huellas_articulo(pid, conf, t=None):
    """El castellano de un artículo en scripts/partes/articulos.js: su entrada de ART o de ART_SERIE y, si es un cruce, las oraciones comunes de los cruces, y si es uno de series, lo que comparten (SER).
    Va por artículo, así un cambio en uno no marca los demás. Sin los comentarios."""
    t = t or (RAIZ / "scripts" / "partes" / "articulos.js").read_text(encoding="utf-8").replace("\r\n", "\n")
    limpio = lambda s: huella("\n".join(l for l in s.split("\n") if not l.lstrip().startswith("//")))
    i = t.find(f'id: "{pid}"')
    if i < 0 or t.count(f'id: "{pid}"') != 1:
        raise FallaIngles(f"{pid}: no se encontró su entrada en scripts/partes/articulos.js")
    # (hasta el fin de "id: ", que es parte de la marca con la que empieza una entrada de ART)
    ini = max(t.rfind(x, 0, i + len("id: ")) for x in ("\n  {id: ", "\n}, {", "= [{"))
    if ini < 0:
        raise FallaIngles(f"{pid}: no se encontró dónde empieza su entrada en scripts/partes/articulos.js")
    fin = min(j for j in (t.find(x, i) for x in ("\n  {id: ", "\n}, {", "\n}];", "\n];")) if j > 0)
    out = {"articulo": limpio(t[ini:fin])}
    if "cruce" in conf.get("partes_en", []):
        trozos = []
        for a, b in [("const CV_EPH = ", "\n})();"), ("const LIM_AGLO = ", "\n"), ('const CR = textosDe("cruce", {', "\n});"), ("function textoArt(", "\n}\n"), ("function artNuevo(", "\n}\n")]:
            if t.count(a) != 1:
                raise FallaIngles(f'no se encontró "{a}" en scripts/partes/articulos.js (_huellas_articulo en ingles.py)')
            k = t.index(a)
            trozos.append(t[k:t.index(b, k)])
        out["cruce"] = limpio("\n".join(trozos))
    if "serie" in conf.get("partes_en", []):
        a, b = "const ORD_T = [", "\nconst ART_SERIE = [{"
        if t.count(a) != 1 or t.count(b) != 1:
            raise FallaIngles("no se encontró lo que comparten los artículos de series en scripts/partes/articulos.js (_huellas_articulo en ingles.py)")
        out["serie"] = limpio(t[t.index(a):t.index(b)])
    return out


def huellas_js(T):
    """Las huellas actuales: {"nucleo": {...}, página: {...}}."""
    ent = _entradas_js(DATINA.read_text(encoding="utf-8"))
    out = {"nucleo": {}, "comun": {}}
    for k in T.get("js_comun", []):
        if k not in ent:
            raise FallaIngles(f'"js_comun" nombra {k}, que no está en datina.js')
        out["comun"][k] = huella(ent[k])
    for f in NUCLEO_FUNCIONES:
        if f"fn.{f}" not in ent:
            raise FallaIngles(f"no se encontró la función {f} en datina.js (NUCLEO_FUNCIONES en ingles.py)")
        out["nucleo"][f] = huella(ent[f"fn.{f}"])
    for pid, conf in T["paginas"].items():
        h = {}
        parte = RAIZ / "scripts" / "partes" / f"{pid}.js"
        # el código de Consultas con IA va en un archivo aparte, y la página Artículos no pide la parte de los artículos (sus respuestas las pasa
        # al inglés ingles_listas.py, que frena con una forma nueva)
        if pid == "consulta-ia":
            parte = RAIZ / "scripts" / "consulta_ia.js"
        if parte.exists() and pid != "articulos":
            h["parte"] = huella(parte.read_text(encoding="utf-8").replace("\r\n", "\n"))
        # una parte que comparten varias páginas (la de la Corte Suprema): la huella va en cada una
        for p in conf.get("partes", []):
            h[f"parte.{p}"] = huella((RAIZ / "scripts" / "partes" / f"{p}.js").read_text(encoding="utf-8").replace("\r\n", "\n"))
        if pid.startswith("a-"):
            h |= _huellas_articulo(pid, conf)
        # los programas de una herramienta, enteros
        for p in conf.get("programas", []):
            h[f"programa.{p}"] = huella((RAIZ / "scripts" / f"{p}.js").read_text(encoding="utf-8").replace("\r\n", "\n"))
        for k in conf.get("js", []):
            if k not in ent:
                raise FallaIngles(f'{pid}: "js" nombra {k}, que no está en datina.js')
            h[k] = huella(ent[k])
        out[pid] = h
    return out


def _js_viejos(T):
    ahora = huellas_js(T)
    anotadas = json.loads(HUELLAS.read_text(encoding="utf-8")) if HUELLAS.exists() else {}
    return [f"{g}.{k}" for g, hs in ahora.items() for k, v in hs.items() if anotadas.get(g, {}).get(k) != v]


def _leyes_viejas(T, resumen):
    """Las leyes y los proyectos clave de Instituciones políticas (resumen.votaciones.leyes): cada una con su inglés en "leyes" de textos.json,
    con la huella de su castellano (nombre|que|desenlace). Una que falta frena el armado, y una con inglés viejo se avisa como las demás."""
    viejos = []
    for l in (resumen.get("votaciones") or {}).get("leyes", []):
        en = T.get("leyes", {}).get(l["k"])
        if en is None:
            raise FallaIngles(f'falta la ley {l["k"]} en "leyes" de textos.json')
        if en[0] != huella(f'{l["nombre"]}|{l["que"]}|{l["desenlace"]}'):
            viejos.append(f'leyes.{l["k"]}')
    return viejos


def _dist_viejos(T):
    """Las aclaraciones de las provincias con un dato distorsionado (datos/manual/distorsiones.json): cada una con su inglés en "distorsiones"
    de textos.json y la huella de su castellano (la versión corta, si tiene)."""
    es = json.loads((RAIZ / "datos" / "manual" / "distorsiones.json").read_text(encoding="utf-8"))
    viejos = []
    for clave, provs in es.items():
        if clave.startswith("_"):
            continue
        for cod, x in provs.items():
            en = T["distorsiones"].get(clave, {}).get(cod)
            if en is None:
                raise FallaIngles(f'falta la aclaración de {clave} {cod} en "distorsiones" de textos.json')
            if en[0] != huella(x.get("corto") or x["motivo"]):
                viejos.append(f"distorsiones.{clave}.{cod}")
    return viejos


def _articulos_portada(h, T, sitio, frec_en, frase_frecuencia, viejos):
    """Las tarjetas de artículos de la portada (paso 5, 28 de noviembre de 2026). Cuáles van lo calcula texto_en_html.mjs, que las escribe
    en la portada castellana antes de este paso: se toman de ahí, con el título en inglés de "articulos" de textos.json (por artículo, con la
    huella del castellano), la sección y la frecuencia en inglés y, en los que todavía no están en inglés, "In Spanish" (decisión
    del autor del 28 de noviembre de 2026). Cada artículo del sitio tiene que tener su título: cuáles se ven cambia solo."""
    import ingles_listas
    es = (sitio / "index.html").read_text(encoding="utf-8")
    grilla = r'<div class="pb-historias" id="art-grid-home">'
    m = re.search(grilla + r'(.*?)</div>\s*<div class="pb-botones">', es, re.S)
    if not m or len(re.findall(grilla, h)) != 1:
        raise FallaIngles("portada: no se encontraron las tarjetas de artículos")
    frases = {v.rstrip("."): k for k, v in frase_frecuencia.items()}

    def tarjeta(c):
        aid, etiqueta, titulo, nota = c["id"], html.unescape(c["etq"]), html.unescape(c["tit"]), html.unescape(c["nota"] or "")
        if etiqueta not in T["comun"]:
            raise FallaIngles(f'portada: falta en "comun" el tema de la tarjeta de {aid}: "{etiqueta}"')
        # una pieza del Laboratorio (la Corte Suprema) en lugar de un artículo: su título está en "comun" y no dice cada cuánto se actualiza
        if not aid.startswith("a-"):
            if titulo not in T["comun"] or nota:
                raise FallaIngles(f'portada: falta en "comun" el título de la tarjeta de {aid}: "{titulo}"')
            en_tit, en_nota = T["comun"][titulo], "" if aid in T["paginas"] else T["ui"]["En castellano."]
        else:
            if aid not in T["articulos"]:
                raise FallaIngles(f'portada: falta el título en inglés del artículo {aid} en "articulos" de textos.json')
            hu, en_tit = T["articulos"][aid]
            if hu != huella(titulo):
                viejos.append(f"articulos.{aid}")
            if nota not in frases:
                raise FallaIngles(f'portada: no se entiende "{nota}" en la tarjeta de {aid} (frecuencia de FRASE_FRECUENCIA)')
            en_nota = ingles_listas.nota_en(aid, frec_en[frases[nota]], T)
        return (f'{c["pre"]}{html.escape(T["comun"][etiqueta], quote=False)}</span>{c["b"]}{html.escape(en_tit, quote=False)}</b>'
                + (f'<small>{html.escape(en_nota, quote=False)}</small>' if en_nota else "") + '</span></a>')
    tarjetas, n = re.subn(r'(?P<pre><a class="pb-historia" href="(?P<id>[\w-]+)">(?:(?!</a>).)*?<span class="pb-etq pb-etq--azul">)(?P<etq>[^<]*)</span>'
                          r'(?P<b><b[^>]*>)(?P<tit>[^<]*)</b>(?:<small>(?P<nota>[^<]*)</small>)?</span></a>', tarjeta, m[1], flags=re.S)
    if n != m[1].count("<a "):
        raise FallaIngles("portada: las tarjetas de artículos no tienen la forma de siempre")
    # todo lo de la grilla sale de la portada castellana ya escrita: lo que 03 dejó adentro (la pieza de la Corte Suprema) iría repetido
    h2, n = re.subn(rf'({grilla}).*?(</div>\s*<div class="pb-botones">)', lambda x: x[1] + tarjetas + x[2], h, count=1, flags=re.S)
    if n != 1:
        raise FallaIngles("portada: no se encontró dónde van las tarjetas de artículos")
    return h2


EXPLICADORES = RAIZ / "datos" / "manual" / "explicadores.json"
# lo que puede quedar como está en una página en inglés: la marca, y lo que no tiene letras (números, puntuación)
_COMO_ESTA = {"Datina", "Dat", "i", "na"}


def _explicador(h, pid, T, viejos):
    """"Para entender los datos" (explicador() en 03): cada bloque y cada término del glosario con su inglés en "explicadores" de
    textos.json, en el mismo orden, con la huella del castellano de datos/manual/explicadores.json. Los nombres de las fuentes (los
    enlaces a los documentos, que están en castellano) quedan como están."""
    m = re.search(r'<div class="explicador" id="para-entender">.*?(?=<nav class="pasos"|</section>)', h, re.S)
    if not m:
        return h, {}
    es = json.loads(EXPLICADORES.read_text(encoding="utf-8")).get(pid, {})
    en = T.get("explicadores", {}).get(pid)
    if en is None:
        raise FallaIngles(f'{pid}: falta "Para entender los datos" en "explicadores" de textos.json')
    pares = []
    for tipo, a, b in [("bloques", "titulo", "texto"), ("glosario", "termino", "definicion")]:
        lista_es, lista_en = es.get(tipo, []), en.get(tipo, [])
        if len(lista_es) != len(lista_en):
            raise FallaIngles(f"{pid}: el explicador tiene {len(lista_es)} {tipo} y textos.json, {len(lista_en)}")
        for i, (x, y) in enumerate(zip(lista_es, lista_en)):
            for campo, (hu, txt) in [(a, y[0:2]), (b, y[2:4])]:
                if hu != huella(x[campo]):
                    viejos.append(f"{pid}.explicador.{tipo}.{i}.{campo}")
                pares.append((x[campo], txt))
    return h, dict(pares)


# Las 24 páginas fijas de las provincias (etapa 5, 10 de diciembre de 2026): son copias de provincia.html, con una sola entrada en
# "paginas" de textos.json ("provincia"). Cada copia toma esa entrada con su título y su descripción ("titulo_prov" y "descripcion_prov",
# con {nombre}) y queda en "paginas", así sus enlaces pasan al inglés (EN.paginas y los href) como los de cualquier página
NOM_PROV = {"CABA": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province"}


def _nom_prov(es):
    return NOM_PROV.get(es, es)


# los nombres de las 24 jurisdicciones, como los títulos de sus páginas ("Chaco en números"): solo ellos van con "in numbers" (_forma_prov)
_NOMBRES_PROV = set()


def _provincias(T, paginas_es):
    base = T["paginas"].get("provincia")
    if base is None:
        return
    for pid, h in paginas_es.items():
        if not pid.startswith("provincia-"):
            continue
        m = re.search(r'<span id="prov-titulo-txt">([^<]+) en números</span>', h)
        if not m:
            raise FallaIngles(f"{pid}: no se encontró el título de la provincia (\"... en números\")")
        _NOMBRES_PROV.add(html.unescape(m[1]))
        nombre = _nom_prov(html.unescape(m[1]))
        T["paginas"][pid] = {**base, "titulo": base["titulo_prov"].format(nombre=nombre), "descripcion": base["descripcion_prov"].format(nombre=nombre),
                              "titulo_google": base["titulo_google_prov"].format(nombre=nombre)}


# lo que llega en castellano en las tablas que lee el perfil de provincia (TP.dato en scripts/partes/provincia.js, EN.val en inglés): los
# indicadores de "Cómo cambió su puesto" y de los censos, y el nivel de los hospitales. Uno nuevo sin su inglés en "valores" frenaría la página
_DATOS_PERFIL = [("puestos_provincias", ("indicador", "unidad")), ("censos_provincias", ("nombre", "unidad")), ("censos_pais", ("nombre", "unidad"))]


def _valores_perfil(T, sitio):
    import csv
    faltan = []
    for n, cols in _DATOS_PERFIL:
        with open(sitio / "datos" / f"{n}.csv", encoding="utf-8", newline="") as f:
            for fila in csv.DictReader(f):
                faltan += [f'valor "{fila[c]}" ({n}.csv, {c})' for c in cols if fila[c] and fila[c] not in T["valores"]]
    est = sorted((sitio / "datos" / "establecimientos").glob("*.csv"))
    if not est:
        raise FallaIngles("perfil de provincia: no se encontraron las tablas de escuelas y hospitales (datos/establecimientos/)")
    for p in est:
        with open(p, encoding="utf-8", newline="") as f:
            faltan += [f'valor "{fila["det"]}" (establecimientos/{p.name}, det)' for fila in csv.DictReader(f)
                       if fila["t"] == "h" and fila["det"] and fila["det"] not in T["valores"]]
    if faltan:
        faltan = list(dict.fromkeys(faltan))
        raise FallaIngles(f"perfil de provincia: {len(faltan)} textos de sus tablas sin inglés en \"valores\": " + "; ".join(faltan[:40]))


# lo que 03 escribe con un número o un nombre adentro (historia_prov, linea_prov y el título de las copias): cada forma con su expresión
# exacta, y una que no se entiende frena el armado (nada de copiar a ciegas: el número cambia de formato, "3.065.991" es "3,065,991")
_MILES_ES = r"\d{1,3}(?:\.\d{3})*"


def _miles_en(s):
    return s.replace(".", ",")


def _forma_prov(t):
    """El inglés de un texto de las páginas de provincia que lleva un número o un nombre, o None si no es ninguna de esas formas."""
    x = re.fullmatch(rf"(?:({_MILES_ES}) habitantes en (\d{{4}}))?(?:\. )?(?:Capital: ([^.]+))?(?:\. )?(?:(Provincia|Autonomía) desde (\d{{4}}))?\.", t)
    if x and any(x.groups()):
        partes = ([f"{_miles_en(x[1])} residents in {x[2]}"] if x[1] else []) + ([f"Capital: {x[3]}"] if x[3] else []) + \
                 ([f"{'Province' if x[4] == 'Provincia' else 'Autonomous'} since {x[5]}"] if x[4] else [])
        return ". ".join(partes) + "."
    if (x := re.fullmatch(r"(.+) en números", t)) and x[1] in _NOMBRES_PROV:
        return f"{_nom_prov(x[1])} in numbers"
    if x := re.fullmatch(r"¿De dónde viene ([^?]+)\?", t):
        return f"What are the origins of {_nom_prov(x[1])}?"
    if x := re.fullmatch(r"([^,]+), fundada en (\d{4})", t):
        return f"{x[1]}, founded in {x[2]}"
    if x := re.fullmatch(rf"({_MILES_ES}) en (\d{{4}})", t):
        return f"{_miles_en(x[1])} in {x[2]}"
    return None


def _prov_en(h, pid, T):
    # los enlaces a las páginas de indicador (pobreza-en-chaco, salarios-en-chaco) no van: esas páginas no tienen inglés (fuera del alcance)
    if pid.startswith("provincia-"):
        h, n = re.subn(r'<p class="prov-ind">.*?</p>', "", h, flags=re.S)
        if n != 1:
            raise FallaIngles(f"{pid}: no se encontró la línea de las páginas de indicador (prov-ind)")
    return h


# los créditos de las imágenes, en Sobre nosotros (29 de diciembre de 2026): una lista de cientos de personas, clubes y autores. Los nombres propios
# quedan como están, y se pasa al inglés solo lo que 03 escribe en castellano (autor_commons y licencia_commons): cada forma con su expresión, y una
# línea o una licencia con otra forma frena el armado
_LICENCIAS = {"dominio público": "public domain", "Public domain": "public domain", "uso libre con atribución": "free use with attribution"}
_AUTOR = [(r"autor desconocido", "unknown author"), (r"autor desconocido \(registrada por (.+)\)", r"unknown author (registered by \1)"),
          (r"(.+), y (.+) \(obra derivada\)", r"\1, and \2 (derivative work)"), (r"(.+), fotógrafo oficial de la Casa Rosada", r"\1, official photographer of the Casa Rosada, the presidential office"),
          (r"autor sin datos", "author not stated")]
_CREDITO = re.compile(r'<li>([^<]+): (<a href="[^"]+" target="_blank" rel="noopener">)([^<]+)(</a>, )(?:(<a href="[^"]+" target="_blank" rel="noopener">)([^<]+)</a>|([^<]+))</li>')


def _creditos(lista):
    """El interior de una lista de créditos (<ul>...</ul>) en inglés."""
    banderas = "Argentina (Todo el país):" in lista

    def uno(m):
        nombre, autor, lic = (html.unescape(x) for x in (m[1], m[3], m[6] or m[7]))
        if banderas:
            nombre = "Argentina" if nombre == "Argentina (Todo el país)" else _nom_prov(nombre)
        autor = next((re.sub(p, en, autor) for p, en in _AUTOR if re.fullmatch(p, autor)), autor)
        if re.search(r"\bautor\b|obra derivada|registrada por|fotógrafo", autor):
            raise FallaIngles(f'nosotros: el autor "{autor}" de los créditos no se entiende (_AUTOR en scripts/ingles.py)')
        if lic not in _LICENCIAS and not re.fullmatch(r"CC(?:0| BY(?:-SA)? \d\.\d(?: [a-z]{2})?)", lic):
            raise FallaIngles(f'nosotros: la licencia "{lic}" de los créditos no tiene inglés (_LICENCIAS en scripts/ingles.py)')
        q = lambda t: html.escape(t, quote=False)
        lic = q(_LICENCIAS.get(lic, lic))
        return f"<li>{q(nombre)}: {m[2]}{q(autor)}{m[4]}" + (f"{m[5]}{lic}</a>" if m[5] else lic) + "</li>"
    out, n = _CREDITO.subn(uno, lista)
    if n != lista.count("<li>") or _CREDITO.sub("", lista):
        raise FallaIngles("nosotros: los créditos de las imágenes no tienen la forma de siempre (_CREDITO en scripts/ingles.py)")
    return out


def _resto(h, pid, conf, T, cruda, viejos):
    """Lo que la página tiene fuera de las fichas: la barra, los menús, las migas, el título y la bajada, "En cifras" (su silueta), "Para
    entender los datos", "Seguí explorando" y el pie. Cada texto y cada atributo que se lee (aria-label, title, placeholder, alt,
    data-corta, data-falla y, en los menús de la barra, data-etq y data-ver) pasa al inglés: los de la página, por la huella del castellano ("textos" de la página en textos.json), los de todas, por su
    castellano ("comun"), y los de "Para entender los datos", por _explicador. Uno que no tiene inglés frena el armado."""
    comun = T["comun"]
    titulos_art = {hu: en for hu, en in T.get("articulos", {}).values()}
    # las preguntas de las fichas fuera de su página (Datos destacados, etapa 5, 10 de diciembre de 2026): el inglés de su h2, por la huella
    preguntas = {f["h2"][0]: f["h2"][1] for f in T["fichas"].values() if isinstance(f, dict) and "h2" in f}
    # la historia de cada provincia (etapa 5): cada párrafo, por la huella de su castellano ("historia" de textos.json, por jurisdicción)
    historia = {hu: en for pares in T.get("historia", {}).values() if isinstance(pares, list) for hu, en in pares}
    propios = {}
    for hu, txt in conf.get("textos", []):
        propios[hu] = txt
    h, explic = _explicador(h, pid, T, viejos)
    guardado = []

    def guardar(m):
        guardado.append(m if isinstance(m, str) else m[0])
        return f"<\x00{len(guardado) - 1}\x00>"
    i = h.index("<body")
    cabeza, cuerpo = h[:i], h[i:]
    # aparte (queda una marca con forma de etiqueta, que corta el texto como la que reemplaza): las fichas (ya en inglés), los guiones, los estilos, los comentarios y los enlaces a las fuentes de "Para entender los datos"
    cuerpo = re.sub(r'<article class="ficha.*?</article>|<script.*?</script>|<style.*?</style>|<!--.*?-->', guardar, cuerpo, flags=re.S)
    cuerpo = re.sub(r'(<div class="explicador" id="para-entender">.*?)(?=<nav class="pasos"|</section>)',
                    lambda m: re.sub(r'<a [^>]*target="_blank"[^>]*>.*?</a>', guardar, m[1], flags=re.S), cuerpo, count=1, flags=re.S)
    # y los títulos de las fuentes de la historia de cada provincia, que van en su idioma, como cualquier publicación (etapa 5)
    cuerpo = re.sub(r'<details class="ph-fuentes">.*?</details>',
                    lambda m: re.sub(r'<a [^>]*target="_blank"[^>]*>.*?</a>', guardar, m[0], flags=re.S), cuerpo, flags=re.S)
    # y los créditos de las imágenes, en Sobre nosotros: su título pasa como los demás textos
    if pid == "nosotros":
        cuerpo, n = re.subn(r'(<details class="glosario creditos"><summary>[^<]*</summary><ul>)(.*?)(</ul></details>)',
                            lambda m: m[1] + guardar(_creditos(m[2])) + m[3], cuerpo, flags=re.S)
        if n != 3:
            raise FallaIngles(f"nosotros: hay {n} listas de créditos, y se esperaban las de las banderas, los escudos y las fotos")
    # los botones de los grupos de Datos destacados: su nombre corto en inglés ("grupos" de la página, por su data-g), porque el castellano
    # repite el de una sección ("Trabajo" es el grupo Trabajo y economía, y en el menú, la sección Trabajo, "Jobs"), y su title, por "comun"
    def boton(m):
        g = m[1]
        if g not in conf.get("grupos", {}):
            raise FallaIngles(f'{pid}: el grupo "{g}" no tiene su nombre corto en inglés ("grupos" de la página en textos.json)')
        def titulo(t):
            es = html.unescape(t[1])
            if es not in comun:
                raise FallaIngles(f'{pid}: el title "{es}" del grupo "{g}" no tiene inglés en "comun" de textos.json')
            return f'title="{html.escape(comun[es])}"'
        b = re.sub(r'title="([^"]+)"', titulo, m[0])
        return guardar(re.sub(r">[^<]*</button>$", ">" + html.escape(conf["grupos"][g], quote=False) + "</button>", b))
    cuerpo = re.sub(r'<button type="button" data-g="(\w+)"[^>]*>[^<]*</button>', boton, cuerpo)
    faltan = []

    def ingles(s, donde):
        t = html.unescape(s.strip())
        if not t or re.fullmatch(r"[\W\d_]*", t) or t in _COMO_ESTA:
            return None
        if t in explic:
            return explic[t]
        if huella(t) in propios:
            return propios[huella(t)]
        if huella(t) in preguntas:
            return preguntas[huella(t)]
        if huella(t) in historia:
            return historia[huella(t)]
        if (pid == "provincia" or pid.startswith("provincia-")) and (f := _forma_prov(t)) is not None:
            return f
        if t in comun:
            return comun[t]
        # los títulos de los artículos (el menú Historias en cajas lista ocho, 30 de noviembre de 2026): los de "articulos", por la huella
        if huella(t) in titulos_art:
            return titulos_art[huella(t)]
        # los textos con un número que cambia con los datos ("181 fichas"): por patrón ("comun_patrones", con $1 para lo que se copia)
        for pat, en in T.get("comun_patrones", []):
            if re.fullmatch(pat, t):
                return _patron(pat, en, t)
        faltan.append(f"{donde} \"{t[:70]}\"")
        return None

    def texto(m):
        en = ingles(m[1], "texto")
        if en is None:
            return m[0]
        s = m[1]
        return ">" + s[:len(s) - len(s.lstrip())] + html.escape(en, quote=False) + s[len(s.rstrip()):] + "<"
    cuerpo = re.sub(r">([^<]+)<", texto, cuerpo)

    def atributo(m):
        en = ingles(m[2], m[1])
        return m[0] if en is None else f'{m[1]}="{html.escape(en)}"'
    cuerpo = re.sub(r'\b(aria-label|aria-roledescription|title|placeholder|alt|data-corta|data-falla)="([^"]+)"', atributo, cuerpo)
    # y, en los menús de la barra, lo que menu-b.js lee de cada fila y de su columna para armar la ficha (data-ver también es una clave en otras partes)
    cuerpo = re.sub(r'<(?:a class="mn-item|aside class="mn-lado)[^>]*>', lambda m: re.sub(r'\b(data-etq|data-ver)="([^"]+)"', atributo, m[0]), cuerpo)
    if faltan:
        raise FallaIngles(f"{pid}: textos sin inglés fuera de las fichas ({len(faltan)}): " + "; ".join(faltan[:80]) +
                          ' (van en "comun" de textos.json, o en "textos" de la página con su huella: python scripts/ingles.py --pagina ' + pid + ")")
    # las fichas de los menús que escribe 03 (Rutas, V-Dem y el último artículo, "Menú B", 29 de diciembre de 2026): las cifras con coma decimal
    cuerpo = re.sub(r'<a class="mn-ficha[^"]*" id="mn-f-(?:rutas|democracia|ultimo)".*?</a>', lambda m: re.sub(r">(\d+),(\d+)(%?)<", r">\1.\2\3<", m[0]),
                    cuerpo, flags=re.S)
    cuerpo = re.sub(r"<\x00(\d+)\x00>", lambda m: guardado[int(m[1])], cuerpo)
    return cabeza + cuerpo


_LEMA_ES = "Las 24 Argentinas en números"
_COD_PROV = {}  # "provincia-chaco" -> "22", para la bandera de su imagen al compartir (de PAG_PROV en 03)


def _cabeza(h, conf, publicar, pid, sitio, url_sitio, lema):
    """La cabeza en inglés: el idioma, el título y la descripción. Sin los Dataset (las tablas están en castellano en su página). Con el inglés apagado
    ("ingles" en datos/manual/sitio.json), con noindex y sin etiquetas para compartir. Publicado (28 de diciembre de 2026), con su canonical, sus
    etiquetas para compartir y su imagen (sitio/og/en-<página>.png: la pregunta de la página y, en las provincias, su bandera, sin dato)."""
    if h.count('<html lang="es">') != 1:
        raise FallaIngles("la página no tiene <html lang=\"es\">")
    h = h.replace('<html lang="es">', '<html lang="en">', 1)
    h = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{html.escape(conf.get('titulo_google') or conf['titulo'] + ' | Datina')}</title>", h, count=1)
    h = re.sub(r'\n<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*">', "", h)
    h = re.sub(r'\n<link rel="canonical" href="[^"]*">', "", h)
    h = re.sub(r'\n<script type="application/ld\+json"[^>]*>.*?</script>', "", h, flags=re.S)
    sigue = "" if publicar else '\n<meta name="robots" content="noindex">'
    if publicar:
        e, d = html.escape, conf["descripcion"]
        # "Jobs: How much registered employment...?", como el título al compartir castellano. Sin pregunta, "social" de la página en textos.json
        # (la Corte Suprema: su descripción no empieza con la pregunta, y "The Supreme Court" solo se confunde con la de Estados Unidos) o su título
        social = d[:d.index("?") + 1] if "?" in d else conf.get("social") or conf["titulo"]
        sigue = "".join(f'\n<meta {q} content="{e(v)}">' for q, v in [
            ('property="og:site_name"', "Datina"), ('property="og:locale"', "en_US"), ('property="og:type"', "article" if pid.startswith("a-") else "website"), ('property="og:title"', social),
            ('property="og:description"', d), ('name="twitter:card"', "summary_large_image" if url_sitio else "summary"), ('name="twitter:title"', social),
            ('name="twitter:description"', d)])
        if url_sitio:
            import imagen_social
            direccion, imagen = f"{url_sitio}/en/" + ("" if pid == "inicio" else pid), f"{url_sitio}/og/en-{pid}.png"
            prov = _COD_PROV.get(pid)
            imagen_social.asegurar(sitio / "og", f"en-{pid}", re.sub(r"^[^:?]*: (?=.*\?$)", "", social), lema=lema,
                                   bandera=sitio / "datos" / "banderas" / f"{prov}.png" if prov else None)
            sigue += f'\n<link rel="canonical" href="{direccion}">' + "".join(f'\n<meta {q} content="{e(v)}">' for q, v in [
                ('property="og:url"', direccion), ('property="og:image"', imagen), ('property="og:image:width"', str(imagen_social.ANCHO)),
                ('property="og:image:height"', str(imagen_social.ALTO)), ('property="og:image:alt"', social), ('name="twitter:image"', imagen)])
    h, n = re.subn(r'<meta name="description" content="[^"]*">',
                   lambda _: f'<meta name="description" content="{html.escape(conf["descripcion"])}">' + sigue, h, count=1)
    if n != 1:
        raise FallaIngles("la página no tiene descripción")
    return h


def _a_la_raiz(h):
    """Las páginas en inglés están un nivel más abajo: todo lo que piden y enlazan con una dirección relativa va a la raíz ("../"). Los
    enlaces a otras páginas llevan, por ahora, a la castellana. Quedan igual los #..., las direcciones completas y data:."""
    h = re.sub(r'(\s(?:href|src)=")\./', r"\1../", h)
    h = re.sub(r'(\s(?:href|src)=")(?!#|[a-zA-Z][\w+.-]*:|/|\.\./)', r"\1../", h)
    # (Leaflet, que el perfil de provincia pide al llegar a las escuelas y los hospitales: data-leaflet y data-leaflet-css)
    # (y la tabla de cada vista previa del Catálogo: data-csv)
    h = re.sub(r'(\sdata-(?:leaflet|leaflet-css|csv)=")(?![a-zA-Z][\w+.-]*:|/|\.\./)', r"\1../", h)
    h = re.sub(r"url\((?![\"']?(?:[a-zA-Z][\w+.-]*:|/|#|\.\./))", "url(../", h)
    return h


if __name__ == "__main__":
    if sys.argv[1:] == ["--anotar"]:
        # después de poner al día el inglés de lo que escribe el código: anota las huellas del castellano de hoy
        T = json.loads(TEXTOS.read_text(encoding="utf-8"))
        antes = json.loads(HUELLAS.read_text(encoding="utf-8")) if HUELLAS.exists() else {}
        ahora = huellas_js(T)
        cambio = [f"{g}.{k}" for g, hs in ahora.items() for k, v in hs.items() if antes.get(g, {}).get(k) != v]
        HUELLAS.write_text(json.dumps(ahora, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        print(f"Huellas anotadas en {HUELLAS.relative_to(RAIZ)}: " + (", ".join(cambio) if cambio else "ninguna cambió"))
        sys.exit(0)
    plantilla = (RAIZ / "scripts" / "plantilla.html").read_text(encoding="utf-8")
    if sys.argv[1:2] == ["--pagina"] and len(sys.argv) == 3:
        # lo que le falta en inglés a una página, leído de su HTML castellano ya armado (sitio/<página>.html), como JSON (etapa 2, 29 de
        # noviembre de 2026): sus fichas, los textos fuera de las fichas que no están en "comun" ni en sus patrones (con su huella, para
        # "textos" de la página), "Para entender los datos" con sus huellas y las claves de cada ficha con su castellano
        pid = sys.argv[2]
        T = json.loads(TEXTOS.read_text(encoding="utf-8"))
        h = (RAIZ / "sitio" / f"{pid}.html").read_text(encoding="utf-8")
        ex = json.loads(EXPLICADORES.read_text(encoding="utf-8")).get(pid, {})
        TIPOS = [("bloques", "titulo", "texto"), ("glosario", "termino", "definicion")]
        explic = {x[c] for tipo, a, b in TIPOS for x in ex.get(tipo, []) for c in (a, b)}
        fichas = re.findall(r'<article class="ficha[^"]*" id="([\w-]+)"', h)
        cuerpo = h[h.index("<body"):]
        cuerpo = re.sub(r'<article class="ficha.*?</article>|<script.*?</script>|<style.*?</style>|<!--.*?-->', "<x>", cuerpo, flags=re.S)
        cuerpo = re.sub(r'(<div class="explicador" id="para-entender">.*?)(?=<nav class="pasos"|</section>)',
                        lambda m: re.sub(r'<a [^>]*target="_blank"[^>]*>.*?</a>', "<x>", m[1], flags=re.S), cuerpo, count=1, flags=re.S)
        faltan = {}
        preg = {f["h2"][0] for f in T["fichas"].values() if isinstance(f, dict) and "h2" in f}
        cuerpo = re.sub(r'<button type="button" data-g="\w+"[^>]*>[^<]*</button>', "<x>", cuerpo)
        for s in re.findall(r">([^<]+)<", cuerpo) + re.findall(r'\b(?:aria-label|aria-roledescription|title|placeholder|alt|data-corta|data-etq|data-falla)="([^"]+)"', cuerpo):
            t = html.unescape(s.strip())
            if t and not re.fullmatch(r"[\W\d_]*", t) and t not in _COMO_ESTA and t not in explic and t not in T["comun"] \
                    and huella(t) not in preg and huella(t) not in {hu for hu, _ in T["paginas"].get(pid, {}).get("textos", [])} and not any(re.fullmatch(p, t) for p, _ in T.get("comun_patrones", [])):
                faltan[huella(t)] = t
        sys.stdout.reconfigure(encoding="utf-8")
        print(json.dumps({
            "fichas": fichas,
            "textos": [[k, v] for k, v in faltan.items()],
            "explicador": {tipo: [[huella(x[a]), x[a], huella(x[b]), x[b]] for x in ex.get(tipo, [])] for tipo, a, b in TIPOS},
            "claves": {f: {k: [hu, t] for k, t, hu in claves_ficha(plantilla, f)} for f in fichas},
            "sobra": {f: s for f in fichas if (s := _sin_piezas(_ficha(plantilla, f)[1]))},
        }, ensure_ascii=False, indent=1))
        sys.exit(0)
    for ident in sys.argv[1:]:
        sobra = _sin_piezas(_ficha(plantilla, ident)[1])
        print(f"== {ident}" + (f"  (textos sin clave: {sobra})" if sobra else ""))
        for k, t, hu in claves_ficha(plantilla, ident):
            print(f'  "{k}": ["{hu}", ""],   // {t}')
