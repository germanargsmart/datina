"""
Prueba de la edición en inglés sin Chrome (docs/roadmap/INGLES.md, etapa 1, paso 4, 28 de noviembre de 2026). Con el sitio armado y sin red:

1. Los períodos: periodo() de scripts/ingles.py y EN.per de scripts/en/nucleo.js dan lo mismo con cada período del resumen, en su forma
   larga y en la corta.
2. Los controles que ingles.py hace al armar frenan cuando tienen que frenar: un rubro y una columna nuevos en una tabla de la página, un
   período con una forma nueva y un texto castellano del código que cambió (inglés viejo). Y con los datos de hoy pasan.
3. Los textos en inglés (scripts/en/textos.json y lo que escriben scripts/en/*.js): ninguna de las palabras de la regla 2 de INGLES.md
   ("AI slop"), ninguna raya larga y los términos del glosario (regla 6): CABA es Buenos Aires City, "12 months" y no "twelve months",
   "adjusted for inflation" y no "real".
4. Artículos, el Catálogo y Consultas con IA (29 de diciembre de 2026): la respuesta de cada artículo y cada tabla del Catálogo dicen las mismas
   cifras en los dos idiomas, una forma nueva frena el armado, y Consultas con IA tiene en inglés cada aviso de la función y el título de
   cada tabla que puede citar.
5. El Explorador de relaciones (30 de diciembre de 2026): sus datos en inglés son los de hoy, con los mismos puntos y las mismas relaciones, y frenan
   un archivo, un organismo, una unidad, un "depende de" y un período sin inglés. Un castellano que cambió y una traducción que sobra se avisan.
6. Los artículos (30 de diciembre de 2026): van uno por uno. Si falla uno, al armarlo o en Chrome, el armado frena, y en la actualización automática queda
   en castellano sin tirar abajo el resto. Cada texto de un artículo tiene su inglés, su título es el de su tarjeta y su huella es solo suya. Las frases
   que hoy no salen se prueban en Chrome (ESCENARIOS en scripts/recorrido_articulos.mjs, que corre prueba_ingles_paginas.mjs).

Uso: python scripts/prueba_ingles.py   (termina con 1 si algo falla). La prueba en Chrome de las páginas es scripts/prueba_ingles_paginas.mjs.
"""
import ast
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import ingles  # noqa: E402
import ingles_listas  # noqa: E402
import noche  # noqa: E402

SITIO = RAIZ / "sitio"
# regla 2 de INGLES.md: palabras y giros que no se usan
PROHIBIDAS = ["delve", "landscape", "tapestry", "crucial", "pivotal", "robust", "vibrant", "notably", "underscore", "showcase", "testament",
              "realm", "multifaceted", "navigate", "key role", "in today's", "it's worth noting", "this chart shows"]
# regla 6: términos fijos. Cada uno: (expresión, qué se usa en su lugar)
GLOSARIO = [(r"\bCABA\b", "Buenos Aires City"), (r"\btwelve months\b", "12 months"), (r"\breal (change|salary|wages?)\b", "adjusted for inflation"),
            (r"\bcuriosities\b", "Odd facts"), (r"—", "sin raya larga"), (r"\bH[12] \d{4}\b", "January through June / July through December"),
            # decisión del autor del 29 de noviembre de 2026
            (r"\bFalklands?\b", "Malvinas Islands"),
            # "transferencias no automáticas", nunca "discrecionales" (.claude/rules/redaccion.md): revisión del editor del 1 de diciembre de 2026
            (r"\bdiscretionary transfers?\b", "non-automatic transfers"),
            # Naturaleza (etapa 4): "metric tons", y los lugares antárticos con el nombre argentino primero y el internacional entre paréntesis
            # (decisión del autor del 9 de diciembre de 2026: "25 de Mayo Island (King George Island)")
            (r"\btonnes?\b", "metric tons"),
            (r"(?<!\()\b(?:(?:King George|Deception|Seymour|Half Moon) Island|South Orkney Islands|Hope Bay|Marguerite Bay|Paradise Harbor)\b",
             "el nombre argentino primero y el internacional entre paréntesis"),
            (r"\bSouth Georgias?\b(?! and South Sandwich Islands)", "South Georgia and South Sandwich Islands")]


def resumen():
    t = (SITIO / "datos" / "fichas.js").read_text(encoding="utf-8")
    return json.loads(t[t.index("{"):t.rindex("}") + 1])["resumen"]


def periodos(problemas):
    vals = set()

    def mirar(v):
        if isinstance(v, dict):
            [mirar(x) for x in v.values()]
        elif isinstance(v, list):
            [mirar(x) for x in v]
        elif isinstance(v, str) and ingles._CON_PERIODO.search(v):
            vals.add(v)
    mirar(resumen())
    # las formas que el resumen de hoy puede no traer: el año de una ficha con jurisdicciones atrasadas (Cuentas públicas, etapa 2)
    vals |= {"2025 (La Pampa, 2024)", "2025 (CABA, 2024, Buenos Aires, 2023)"}
    # y las cuatro formas de los días de los últimos partidos (lpf_ud_periodo, Deportes)
    vals |= {"el 12 de diciembre de 2026", "del 6 al 9 de noviembre de 2026", "del 30 de octubre al 2 de noviembre de 2026", "del 30 de diciembre de 2026 al 2 de enero de 2027"}
    py = {}
    for v in sorted(vals):
        for c in (False, True):
            try:
                py[f"{str(c).lower()}|{v}"] = ingles.periodo(v, c)
            except ingles.FallaIngles:
                py[f"{str(c).lower()}|{v}"] = None
    # nucleo.js con sus marcas vacías, como lo escribe ingles.py
    nucleo = (RAIZ / "scripts" / "en" / "nucleo.js").read_text(encoding="utf-8")
    nucleo = re.sub(r'"__(COL_PATRONES|PAGINAS)__"', "[]", nucleo)
    nucleo = re.sub(r'"__\w+__"', "{}", nucleo)
    # node lee lo mismo dos veces de la entrada: va junto, separado por un carácter nulo
    js = ("const fs = require('fs'); const [src, v] = fs.readFileSync(0, 'utf8').split('\\u0000'); global.window = {}; eval(src);"
          "const out = {}; for (const s of JSON.parse(v)) for (const c of [false, true]) { try { out[c + '|' + s] = window.EN.per(s, c); }"
          " catch (e) { out[c + '|' + s] = null; } } console.log(JSON.stringify(out));")
    r = subprocess.run(["node", "-e", js], input=nucleo + "\u0000" + json.dumps(sorted(vals)), capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        problemas.append("EN.per no se pudo correr: " + r.stderr[-500:])
        return 0
    J = json.loads(r.stdout)
    for k, v in J.items():
        if py.get(k) != v:
            problemas.append(f"periodo() y EN.per no dan lo mismo con {k!r}: {py.get(k)!r} y {v!r}")
    return len(vals)


def listas(problemas):
    """Instituciones políticas: los tramos de años y las listas de espacios o de provincias de "Ver tabla". ingles.py decide qué valores se
    pasan con la regla (_TRAMOS y _sep_y) y la página los escribe (EN.tramos y EN.sepY): los dos tienen que separar y reconocer lo mismo."""
    casos = ["1983 a 1985", "1993 a 2001 y desde 2023", "1987 y 1989 a 1993", "1993 a 1997, 2001 a 2003, 2013 a 2015 y desde 2026", "2001",
             "Otras fuerzas, UCR y aliados, Cambiemos y Juntos por el Cambio y Fuerzas provinciales", "Otras fuerzas e Izquierda",
             "Buenos Aires y CABA", "Cambiemos y Juntos por el Cambio", "UCR y aliados", "mayo de 2026", "1983 a"]
    esperado = {"1993 a 2001 y desde 2023": "1993–2001, since 2023", "1987 y 1989 a 1993": "1987, 1989–1993"}
    nucleo = (RAIZ / "scripts" / "en" / "nucleo.js").read_text(encoding="utf-8")
    nucleo = re.sub(r'"__(COL_PATRONES|PAGINAS)__"', "[]", nucleo)
    nucleo = re.sub(r'"__\w+__"', "{}", nucleo)
    js = ("const fs = require('fs'); const [src, v] = fs.readFileSync(0, 'utf8').split('\\u0000'); global.window = {}; eval(src);"
          "const out = {}; for (const s of JSON.parse(v)) out[s] = {tramo: window.EN.esTramo(s), en: window.EN.esTramo(s) ? window.EN.tramos(s) : null,"
          " sep: window.EN.sepY(s)}; console.log(JSON.stringify(out));")
    r = subprocess.run(["node", "-e", js], input=nucleo + "\u0000" + json.dumps(casos), capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        problemas.append("EN.tramos y EN.sepY no se pudieron correr: " + r.stderr[-500:])
        return 0
    J = json.loads(r.stdout)
    for s in casos:
        if bool(ingles._TRAMOS.fullmatch(s)) != J[s]["tramo"]:
            problemas.append(f"_TRAMOS y TRAMOS no reconocen igual {s!r}")
        if ingles._sep_y(s) != J[s]["sep"]:
            problemas.append(f"_sep_y y EN.sepY no separan igual {s!r}: {ingles._sep_y(s)} y {J[s]['sep']}")
        if s in esperado and J[s]["en"] != esperado[s]:
            problemas.append(f"EN.tramos da {J[s]['en']!r} con {s!r}, y tendría que dar {esperado[s]!r}")
    return len(casos)


def compuestas(problemas):
    """Deportes: las listas con " · " y las fuentes con fecha de "Ver tabla". ingles.py decide cuáles se pueden pasar (_compuesta) y la página las
    escribe (EN.compuesta)."""
    # un club nunca se traduce, aunque la misma palabra esté en "valores" por otra página (28 de diciembre de 2026: "Independiente" salía "Independent")
    valores = {"plata": "Silver", "oro": "Gold", "Vela": "Sailing", "Judo": "Judo", "Independiente": "Independent"}
    clubes = {"f": ["club", "partido"]}
    casos = {"Vela · Judo": "Sailing, Judo", "1996 plata · 2000 oro": "1996 silver, 2000 gold", "2006 · 2014": "2006, 2014", "Vela · Esquí": None, "Vela": None, "2006": None,
             "Liga Profesional de Fútbol, 12 de diciembre de 2026 (ligaprofesional.ar/notas)": "Liga Profesional de Fútbol, December 12, 2026 (ligaprofesional.ar/notas)",
             "Liga Profesional de Fútbol, 2026 (ligaprofesional.ar)": None}
    nucleo = (RAIZ / "scripts" / "en" / "nucleo.js").read_text(encoding="utf-8")
    nucleo = nucleo.replace('"__VALORES__"', json.dumps(valores)).replace('"__TAL_CUAL__"', json.dumps(clubes))
    nucleo = re.sub(r'"__(COL_PATRONES|PAGINAS)__"', "[]", nucleo)
    nucleo = re.sub(r'"__\w+__"', "{}", nucleo)
    js = ("const fs = require('fs'); const [src, v] = fs.readFileSync(0, 'utf8').split('\\u0000'); global.window = {}; eval(src);"
          "const out = {}; for (const s of JSON.parse(v)) out[s] = window.EN.compuesta(s);"
          "out.club = window.EN.celda('club', 'Independiente', 'f'); out.partido = window.EN.celda('partido', 'Independiente', 'f'); console.log(JSON.stringify(out));")
    r = subprocess.run(["node", "-e", js], input=nucleo + "\u0000" + json.dumps(list(casos)), capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        problemas.append("EN.compuesta no se pudo correr: " + r.stderr[-500:])
        return 0
    J = json.loads(r.stdout)
    if (J["club"], J["partido"]) != ("Independiente", "Independent"):
        problemas.append(f"EN.celda da {J['club']!r} para el club Independiente y {J['partido']!r} para un partido")
    for s, en in casos.items():
        if J[s] != en:
            problemas.append(f"EN.compuesta da {J[s]!r} con {s!r}, y tendría que dar {en!r}")
        if ingles._compuesta(s, valores) != (en is not None):
            problemas.append(f"_compuesta y EN.compuesta no reconocen igual {s!r}")
    return len(casos)


def controles(problemas):
    T = json.loads(ingles.TEXTOS.read_text(encoding="utf-8"))
    R = resumen()
    hechos = 0

    def debe_frenar(nombre, f):
        nonlocal hechos
        try:
            f()
            problemas.append(f"el control de {nombre} no frenó")
        except ingles.FallaIngles:
            hechos += 1
    tmp = Path(tempfile.mkdtemp())
    try:
        for pid, conf in T["paginas"].items():
            # la portada es index.html ("inicio" en textos.json)
            h = (SITIO / ("index.html" if pid == "inicio" else f"{pid}.html")).read_text(encoding="utf-8")
            try:
                ingles._tablas(h, pid, T, SITIO, conf)
                ingles._periodos(R, pid, conf, T)
                hechos += 2
            except ingles.FallaIngles as e:
                problemas.append(f"con los datos de hoy, {pid} no pasa: {e}")
            # una tabla de la página, con un valor y una columna que no existen en inglés (una página sin tablas, como la portada, no tiene)
            tablas = sorted(conf["tablas"]) if "tablas" in conf else \
                sorted({n for pie in re.findall(r'<div class="pie">(.*?)</div>', h, re.S) for n in re.findall(r'href="datos/(\w+)\.csv"', pie)})
            if not tablas:
                continue
            (tmp / "datos").mkdir(exist_ok=True)
            for n in tablas:
                shutil.copy(SITIO / "datos" / f"{n}.csv", tmp / "datos" / f"{n}.csv")
            p = tmp / "datos" / f"{tablas[0]}.csv"
            filas = p.read_text(encoding="utf-8").splitlines()
            p.write_text("\n".join([filas[0] + ",columna_que_no_existe"] + [f + ",1" for f in filas[1:]]) + "\n", encoding="utf-8")
            debe_frenar(f"columnas ({pid})", lambda: ingles._tablas(h, pid, T, tmp))
            p.write_text("\n".join([filas[0] + ",rubro_nuevo"] + [f + ",valor_que_no_existe" for f in filas[1:]]) + "\n", encoding="utf-8")
            T2 = json.loads(json.dumps(T))
            T2["columnas"]["rubro_nuevo"] = "New category"
            debe_frenar(f"valores ({pid})", lambda: ingles._tablas(h, pid, T2, tmp))
            # un período con una forma nueva en lo que lee la página
            parte = next(x for x in conf["resumen"] if "." not in x)
            R2 = json.loads(json.dumps(R))
            R2[parte] = {"periodo_nuevo": "primera quincena de mayo de 2026"}
            debe_frenar(f"períodos ({pid})", lambda: ingles._periodos(R2, pid, conf, T))
        # Datos destacados (etapa 5): un grupo sin su nombre corto en inglés ("grupos" de la página) y un grupo cuyo title no tiene inglés en "comun"
        h = (SITIO / "datos-destacados.html").read_text(encoding="utf-8")
        conf = T["paginas"]["datos-destacados"]
        sin_grupo = {**conf, "grupos": {k: v for k, v in conf["grupos"].items() if k != "estado"}}
        sin_title = {**T, "comun": {k: v for k, v in T["comun"].items() if k != "Estado y sociedad"}}
        for nombre, c2, T2, dice in [("los grupos de Datos destacados", sin_grupo, T, 'el grupo "estado" no tiene'),
                                     ("el title de un grupo de Datos destacados", conf, sin_title, 'el title "Estado y sociedad" del grupo')]:
            try:
                ingles._resto(h, "datos-destacados", c2, T2, None, [])
                problemas.append(f"el control de {nombre} no frenó")
            except ingles.FallaIngles as e:
                if dice in str(e):
                    hechos += 1
                else:
                    problemas.append(f"el control de {nombre} frenó por otra cosa: {str(e)[:200]}")
        # el perfil de provincia (etapa 5, 10 de diciembre de 2026): con los datos de hoy pasa, y frena sin el inglés de un indicador de sus
        # tablas, sin el de un párrafo de la historia, con una línea de habitantes de forma nueva y en una copia sin la línea de las páginas de indicador
        try:
            ingles._valores_perfil(T, SITIO)
            hechos += 1
        except ingles.FallaIngles as e:
            problemas.append(f"con los datos de hoy, el perfil de provincia no pasa: {e}")
        h = (SITIO / "provincia.html").read_text(encoding="utf-8")
        conf = T["paginas"]["provincia"]
        sin_valor = {**T, "valores": {k: v for k, v in T["valores"].items() if k != "Mortalidad infantil"}}
        c_hist = next(iter(T["historia"].keys() - {"_"}))
        sin_parrafo = {**T, "historia": {**T["historia"], c_hist: T["historia"][c_hist][1:]}}
        hu = T["historia"][c_hist][0][0]
        linea = re.search(r"\d{1,3}(?:\.\d{3})* habitantes en \d{4}", h)
        casos = [("el control de los valores del perfil", lambda: ingles._valores_perfil(sin_valor, SITIO), 'valor "Mortalidad infantil"'),
                 ("un párrafo de la historia sin inglés", lambda: ingles._resto(h, "provincia", conf, sin_parrafo, None, []), "sin inglés fuera de las fichas"),
                 ("una línea de habitantes de forma nueva", lambda: ingles._resto(h.replace(linea[0], linea[0].replace(" habitantes en ", " habitantes hacia ")),
                                                                                  "provincia", conf, T, None, []), "habitantes hacia"),
                 ("una copia sin la línea de las páginas de indicador", lambda: ingles._prov_en(re.sub(r'<p class="prov-ind">.*?</p>', "", h, flags=re.S),
                                                                                              "provincia-chaco", T), "prov-ind")]
        for nombre, f, dice in casos:
            try:
                f()
                problemas.append(f"{nombre}: el control no frenó")
            except ingles.FallaIngles as e:
                if dice in str(e):
                    hechos += 1
                else:
                    problemas.append(f"{nombre}: frenó por otra cosa: {str(e)[:200]}")
        # los créditos de las imágenes de Sobre nosotros, el calendario de Usar los datos y la 404 (29 de diciembre de 2026): con los de hoy pasan, y
        # frenan con un autor o una licencia de forma nueva, con otra forma de línea, con una ficha del calendario sin su pregunta y sin el <base> de la 404
        # (sin los botones del idioma y del modo nocturno, que 03 pone después del inglés)
        nos, conf_nos = re.sub(r'<a class="idioma-btn".*?</a>', "", noche.PUESTO.sub("", (SITIO / "nosotros.html").read_text(encoding="utf-8")), flags=re.S), T["paginas"]["nosotros"]
        # y sin lo que scripts/texto_en_html.mjs escribe en las fichas de los menús ("Menú B"): ingles.py las recibe vacías, y en inglés llevan las de su portada
        nos = re.sub(r'(<a class="mn-ficha[^"]*" id="mn-f-(?!rutas"|democracia"|ultimo")[^>]*>).*?</a>', r"\1</a>", nos, flags=re.S)
        nos = re.sub(r' data-txt="[^"]*"', "", re.sub(r'(<span class="mn-ficha__txt">)[^<]*(?=</span><span class="pb-pie">)', r"\1", nos))
        una = re.search(r'<li>([^<]+): <a href="[^"]+" target="_blank" rel="noopener">([^<]+)</a>, ', nos)
        otro = lambda x: nos.replace(una[0], x, 1)
        sin_cal = {**T, "fichas": {**T["fichas"], "f-emae": {k: v for k, v in T["fichas"]["f-emae"].items() if k != "h2"}}}
        for bien, f in [("los créditos", lambda: ingles._resto(nos, "nosotros", conf_nos, T, None, [])), ("las preguntas del calendario", lambda: ingles._preguntas_calendario(T, SITIO)),
                        ("la 404", lambda: ingles._base_404((SITIO / "404.html").read_text(encoding="utf-8")))]:
            try:
                f()
                hechos += 1
            except ingles.FallaIngles as e:
                problemas.append(f"con lo de hoy, {bien} no pasa: {str(e)[:200]}")
        casos = [("un autor de forma nueva", lambda: ingles._resto(otro(una[0].replace(f">{una[2]}<", ">autor anónimo<")), "nosotros", conf_nos, T, None, []), "autor anónimo"),
                 ("una licencia de forma nueva", lambda: ingles._resto(re.sub(r"(<li>[^<]+: <a [^>]*>[^<]+</a>, )dominio público</li>", r"\1uso no comercial</li>", nos, count=1), "nosotros", conf_nos, T, None, []), "uso no comercial"),
                 ("una línea de créditos con otra forma", lambda: ingles._resto(otro(una[0] + "<b>x</b>"), "nosotros", conf_nos, T, None, []), "la forma de siempre"),
                 ("una ficha del calendario sin su pregunta", lambda: ingles._preguntas_calendario(sin_cal, SITIO), "f-emae"),
                 ("la 404 sin su base", lambda: ingles._base_404(nos), "<base>")]
        for nombre, f, dice in casos:
            try:
                f()
                problemas.append(f"{nombre}: el control no frenó")
            except ingles.FallaIngles as e:
                if dice in str(e):
                    hechos += 1
                else:
                    problemas.append(f"{nombre}: frenó por otra cosa: {str(e)[:200]}")
        if not any(huella_parrafo == hu for huella_parrafo in (ingles.huella(t) for t in re.findall(r"<p>([^<]+)</p>", h))):
            problemas.append(f"el párrafo {hu} de la historia ({c_hist}) no se encontró en provincia.html con su huella")
        # las herramientas con programa propio (29 de diciembre de 2026): con lo de hoy pasan y no sobra ningún texto de los datos, y frenan con un texto de
        # los datos sin inglés o que cambió, con una clave de más o de menos en el inglés, con una función que pide otros datos y sin el archivo del inglés.
        # Y si su programa cambia, el inglés queda viejo
        con_programa = {p: c for p, c in T["paginas"].items() if "programas" in c}
        usados = set()
        for pid, conf in con_programa.items():
            try:
                t_en = ingles._herramienta(pid, conf, T, SITIO, usados)[0]
                hechos += 1
            except ingles.FallaIngles as e:
                problemas.append(f"con lo de hoy, la herramienta {pid} no pasa: {str(e)[:300]}")
                continue
            if "__DATOS__" in t_en or re.search(r'"datos/', t_en):
                problemas.append(f"{pid}: el inglés de la herramienta quedó sin sus datos, o pide un archivo por su cuenta")
            # la actualización automática (DATINA_INGLES_TOLERANTE): si un texto de los datos cambia, sitio/en/ queda como estaba y lee los datos nuevos. El
            # archivo de hoy, corrido en Node, tiene que dar el inglés de un texto conocido, el castellano de uno que no conoce (nunca "undefined") y avisarlo
            # (el Explorador de relaciones no pide datos por este camino: los suyos los controla explorador())
            con_datos = bool(conf.get("datos"))
            conocido = next(k for k in T["datos"] if json.dumps(k, ensure_ascii=False) in t_en) if con_datos else ""
            prog_js = tmp / f"dato_{pid}.js"
            prog_js.write_text("globalThis.window = globalThis; const avisos = []; console.error = x => avisos.push(x);\n" + t_en +
                               f"\nconst H = DATINA_HERR.usar('nada', {{}}); DATINA_HERR.en('nada', {{}}); const {{dato}} = DATINA_HERR.usar('nada', {{}});\n"
                               f"console.log(JSON.stringify([H, dato({json.dumps(conocido)}), dato('Una nota nueva sin traducir'), avisos.filter(a => a.includes('Una nota nueva')).length]));", encoding="utf-8")
            r = __import__("subprocess").run(["node", str(prog_js)], capture_output=True, text=True, encoding="utf-8")
            sale = json.loads(r.stdout) if r.returncode == 0 else r.stderr[-300:]
            if sale == [None, T["datos"].get(conocido, ""), "Una nota nueva sin traducir", 1]:
                hechos += 1
            else:
                problemas.append(f"{pid}: con un texto de los datos sin inglés, la página no muestra el castellano: {sale}")
            if con_datos:
                archivo = next(iter(conf["datos"]))
                otro_sitio = tmp / f"sitio_{pid}"
                (otro_sitio / "datos").mkdir(parents=True)
                for otro in conf["datos"]:  # los demás archivos de la herramienta, como están
                    for f_otro in sorted((SITIO / "datos").glob(otro)) if "*" in otro else [SITIO / "datos" / otro]:
                        destino = otro_sitio / "datos" / f_otro.relative_to(SITIO / "datos")
                        destino.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy(f_otro, destino)
                d = json.loads((SITIO / "datos" / archivo).read_text(encoding="utf-8"))

                def otra(v):  # cambia el primer texto con inglés que encuentra, sirva a la herramienta que sirva
                    for k, x in v.items() if isinstance(v, dict) else enumerate(v):
                        if isinstance(x, str) and x in T["datos"]:
                            v[k] = x + " (otra redacción)"
                            return True
                        if isinstance(x, (dict, list)) and otra(x):
                            return True
                    return False
                if not otra(d):
                    problemas.append(f"{pid}: la prueba no encontró un texto de los datos para cambiar")
                (otro_sitio / "datos" / archivo).write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
                una = next(k for k in ingles._datos_en(pid, conf, T, SITIO, set()) if k in T["datos"])
                sin_una = {**T, "datos": {k: v for k, v in T["datos"].items() if k != una}}
            casos = [("un texto de los datos que cambió", lambda: ingles._herramienta(pid, conf, T, otro_sitio, set()), "otra redacción"),
                     ("un texto de los datos sin inglés", lambda: ingles._herramienta(pid, conf, sin_una, SITIO, set()), una)] if con_datos else []
            prog = conf["programas"][-1]
            # una clave de primer nivel de su inglés (Rutas comerciales no avisa que terminó de cargar, y Elecciones por mesa no se reproduce, y el Explorador ninguna de las dos)
            en_js = (ingles.JS_EN / "herramientas" / f"{prog}.js").read_text(encoding="utf-8")
            clave = next(c for c in ("cargados", "reproducir", "jefe", "sigla") if f"\n    {c}:" in en_js)
            for nombre, cambio, dice in [
                    ("una clave de menos", lambda x: re.sub(rf"\n    {clave}: [^\n]*", "", x, count=1), f"{clave}: sin inglés"),
                    ("una clave de más", lambda x: x.replace(f"\n    {clave}:", f"\n    de_mas: 1, {clave}:", 1), "de_mas"),
                    ("una función que pide más datos", lambda x: re.sub(r"(\n    \w+: )(\w+) =>", r"\1(\2, de_mas) =>", x, count=1), "pide 2 datos"),
                    ("una lista más corta", lambda x: re.sub(r'(DATINA_HERR\.en\((?:.|\n)*?\n {4,6}\w+: \[)"[^"]*", ', r"\1", x, count=1), " y no "),
                    ("el archivo del inglés que falta", None, f"falta scripts/en/herramientas/{prog}.js")]:
                if nombre == "una lista más corta" and pid == "relaciones":  # sus textos no tienen listas
                    continue
                carpeta = tmp / f"en_{pid}_{len(casos)}"
                (carpeta / "herramientas").mkdir(parents=True)
                shutil.copy(ingles.JS_EN / "herramienta.js", carpeta)
                for p in conf["programas"]:
                    x = (ingles.JS_EN / "herramientas" / f"{p}.js").read_text(encoding="utf-8")
                    if p == prog:
                        if cambio is None:
                            continue
                        y = cambio(x)
                        if y == x:
                            problemas.append(f"{nombre} ({prog}): la prueba no encontró qué romper")
                        x = y
                    (carpeta / "herramientas" / f"{p}.js").write_text(x, encoding="utf-8")

                def con_carpeta(c=carpeta):
                    de_verdad, ingles.JS_EN = ingles.JS_EN, c
                    try:
                        ingles._herramienta(pid, conf, T, SITIO, set())
                    finally:
                        ingles.JS_EN = de_verdad
                casos.append((nombre, con_carpeta, dice))
            for nombre, f, dice in casos:
                try:
                    f()
                    problemas.append(f"{pid}, {nombre}: el control no frenó")
                except ingles.FallaIngles as e:
                    if dice in str(e):
                        hechos += 1
                    else:
                        problemas.append(f"{pid}, {nombre}: frenó por otra cosa: {str(e)[:300]}")
            # el programa castellano que cambia: otra huella que la anotada
            anotadas = json.loads(ingles.HUELLAS.read_text(encoding="utf-8"))
            anotadas[pid][f"programa.{prog}"] = "00000000"
            h_tmp = tmp / f"huellas_{pid}.json"
            h_tmp.write_text(json.dumps(anotadas), encoding="utf-8")
            de_verdad, ingles.HUELLAS = ingles.HUELLAS, h_tmp
            try:
                if f"{pid}.programa.{prog}" in ingles._js_viejos(T):
                    hechos += 1
                else:
                    problemas.append(f"{pid}: el control del inglés viejo no vio que cambió scripts/{prog}.js")
            finally:
                ingles.HUELLAS = de_verdad
        # Elecciones por mesa: cada nota y cada fuente, con las mismas cifras en los dos idiomas (la prueba en Chrome recorre solo una parte de las elecciones)
        if "mesas" in con_programa:
            def cifras(t):
                return sorted(re.sub(r"\D", "", x) for x in re.findall(r"\d+(?:[.,:]\d+)*", t))
            # lo que cambia a propósito: el año de la ley Sáenz Peña, las cantidades que el castellano escribe con letras y la hora
            a_proposito = [("ley Sáenz Peña", ["1912"]), ("seis de los catorce departamentos", ["14", "6"]), ("once listas", ["11", "700"]), ("09.50", ["950"]), ("diez listas", ["10"])]
            # y sin castellano, salvo los nombres y lo que citan (las mismas palabras que busca prueba_ingles_paginas.mjs)
            CASTELLANO = re.compile(r"(?<![^\W\d_])(de|del|los|las|el|la|que|para|con|una|cada|años|año|país|más|también|según|sobre|desde|hasta|entre|y|o|en)(?![^\W\d_])"
                                    r"|[¿¡ñÑ]|ciones?(?![^\W\d_])", re.I)
            citados = sorted({l.strip() for f in ("nombres", "citas") for l in (RAIZ / "scripts" / "en" / f"mesas_{f}.txt").read_text(encoding="utf-8").splitlines()
                              if len(l.strip()) > 2 and l[0] not in "#["}, key=len, reverse=True)
            de_mesas = ingles._datos_en("mesas", con_programa["mesas"], T, SITIO, set())
            for es in de_mesas:
                en = T["datos"].get(es)
                if en is None:
                    continue
                a, b = cifras(es), cifras(en)
                for dice, de_mas in a_proposito:
                    if dice.lower() in es.lower() and a != b:
                        a, b = sorted(x for x in a if x != "0950"), sorted(b)
                        for x in de_mas:
                            if x in b and b.count(x) > a.count(x):
                                b.remove(x)
                if en != es:
                    limpio = re.sub(r"\s+", " ", en.replace("\xa0", " "))
                    for n in citados:
                        if n in limpio:
                            limpio = limpio.replace(n, " ")
                    m = CASTELLANO.search(limpio)
                    if m:
                        problemas.append(f"mesas: parece castellano en el inglés de «{es[:80]}»: «{limpio[max(0, m.start() - 40):m.end() + 40]}» (si cita un título o un nombre, va en scripts/en/mesas_citas.txt)")
                if a != b:
                    problemas.append(f"mesas: las cifras no son las mismas en «{es[:80]}» y en su inglés: {sorted(set(a) ^ set(b))[:6]}")
            hechos += 1
        if con_programa and set(T["datos"]) - usados:
            problemas.append(f'"datos" de textos.json tiene textos que ninguna herramienta usa: {sorted(set(T["datos"]) - usados)[:5]}')
        # el inglés viejo de lo que escribe el código: un texto de una cifra destacada que cambia
        if ingles._js_viejos(T):
            problemas.append("con el castellano de hoy hay inglés viejo: " + ", ".join(ingles._js_viejos(T)))
        # las cifras destacadas están en "js_comun" desde el paso 5 (las leen varias páginas)
        clave = next(k for k in T.get("js_comun", []) if k.startswith("CLAVE."))
        texto = ingles._entradas_js(ingles.DATINA.read_text(encoding="utf-8"))[clave]
        d = tmp / "datina.js"
        d.write_text(ingles.DATINA.read_text(encoding="utf-8").replace(texto, texto.replace("`", "` ", 1), 1), encoding="utf-8")
        orig = ingles.DATINA
        try:
            ingles.DATINA = d
            if not any(v.endswith(clave) for v in ingles._js_viejos(T)):
                problemas.append(f"el control del inglés viejo no vio el cambio de {clave}")
            else:
                hechos += 1
        finally:
            ingles.DATINA = orig
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return hechos


def _numeros(s, idioma):
    """Las cifras de un texto con el formato de cada idioma: "1.234,5" y "1,234.5"."""
    vals = []
    for x in re.findall(r"\d[\d.,]*", s):
        x = x.rstrip(".,")
        vals.append(float(x.replace(".", "").replace(",", ".") if idioma == "es" else x.replace(",", "")))
    return sorted(vals)


def articulos_catalogo_ia(problemas):
    """Punto 4 del comienzo. Lee las páginas ya armadas y vuelve a pasar el Catálogo con catalogo_en, como 03."""
    T, R, hechos = json.loads(ingles.TEXTOS.read_text(encoding="utf-8")), resumen(), 0
    lee = lambda n: (SITIO / n).read_text(encoding="utf-8")

    def frena(nombre, f, dice):
        nonlocal hechos
        try:
            f()
            problemas.append(f"{nombre}: el control no frenó")
        except ingles.FallaIngles as e:
            if dice in str(e):
                hechos += 1
            else:
                problemas.append(f"{nombre}: frenó por otra cosa: {str(e)[:200]}")
    # las respuestas: la que se ve en sitio/en/articulos.html es la de hoy, con las mismas cifras que en castellano
    resp = lambda n: dict(re.findall(r'<span class="art-resp" data-art="([\w-]+)">([^<]*)</span>', lee(n)))
    es, en = resp("articulos.html"), resp("en/articulos.html")
    if set(es) != set(en) or set(es) != set(T["articulos"]):
        problemas.append(f"artículos: las tarjetas no son las mismas: {sorted(set(es) ^ set(en))}")
    for a in es.keys() & en.keys():
        x, y = ingles.html.unescape(es[a]), ingles.html.unescape(en[a])
        if not x or y != ingles_listas.respuesta_en(x):
            problemas.append(f"artículos: la respuesta de {a} en inglés no es la de hoy: {y[:120]}")
        elif _numeros(x, "es") != _numeros(y, "en"):
            problemas.append(f"artículos: {a} no dice las mismas cifras: «{x}» y «{y}»")
        else:
            hechos += 1
    # las formas que hoy no salen y pueden salir con otros datos: el signo de un cruce, un aglomerado, el singular y el empate
    for x, y in [("No: la relación va en sentido contrario. Pobreza en las 12 capitales con menos desocupación: una mediana de 34,7% de las personas. En las 12 con más: 30%. Sin Gran Mendoza, la relación pasa a ser débil.",
                  "No: the relationship runs the other way. Poverty in the 12 capitals with lower unemployment: a median of 34.7% of people. In the 12 with higher unemployment: 30%. "
                  "Without Greater Mendoza, the relationship becomes weak."),
                 ("La Pampa y CABA votaron a la fórmula más votada del país en las 12 vueltas desde 1983.",
                  "La Pampa and Buenos Aires City voted for the ticket with the most votes nationwide in all 12 rounds since 1983."),
                 # las frases de las Historias de la portada (31 de diciembre de 2026): un cruce con unidad y al revés, y otra composición de la Corte
                 ("Mediana de 2022 a 2024: 76,5 años donde hay menos hogares con cloacas, 78 donde más",
                  "Median for 2022 through 2024: 76.5 years in places with a lower share of households with sewer connections, 78 in those with a higher share"),
                 ("Mediana de los presupuestos de 2006 a 2026: 41,2% donde hay más ATN por habitante, 29,3% donde menos",
                  "Median for the 2006 through 2026 budgets: 41.2% in places with more ATN funding per resident, 29.3% in those with less"),
                 ("Mediana de 2022: 28,8% de los hogares donde hay más departamentos, 20,3% donde menos", "Median for 2022: 28.8% of households in places with a higher share of apartments, 20.3% in those with a lower share"),
                 ("La Corte desde abril de 2025: tres por Raúl Alfonsín, uno por Carlos Menem y un lugar vacante", "The court since April 2025: three justices appointed by Raúl Alfonsín, one by Carlos Menem, and one vacant seat"),
                 ("La Corte desde abril de 2025: tres por Raúl Alfonsín y dos por Carlos Menem", "The court since April 2025: three justices appointed by Raúl Alfonsín and two by Carlos Menem"),
                 ("Benjamín, el nombre de varón más elegido en 10 de las 24 jurisdicciones, en 2024", "Benjamín, the most popular boys' name in 10 of the 24 jurisdictions in 2024"),
                 ("En octubre de 2026 compra lo mismo que en diciembre de 2016 (sector privado registrado)", "In October 2026, it bought the same as in December 2016 (registered private-sector jobs)"),
                 ("En octubre de 2026 compra 1,5% más que en diciembre de 2016 (sector privado registrado)", "In October 2026, it bought 1.5% more than in December 2016 (registered private-sector jobs)"),
                 ("Lo mismo que en diciembre de 2016, en el sector privado registrado.", "The same as in December 2016, in registered private-sector jobs."),
                 ("Desde 2010, no hay un patrón claro. Antes, la relación era más marcada.", "Since 2010, there has been no clear pattern. Before that, the relationship was stronger."),
                 ("Desde el segundo trimestre de 2004, con el dólar más caro en términos reales, las máquinas y equipos importados pesaron menos en la inversión, y cuando construir fue más "
                  "barato en dólares, la inversión en construcción tendió a crecer más en el año siguiente.",
                  "From the second quarter of 2004 on, imported machinery and equipment accounted for less of investment when the peso was weak in real terms, and construction investment "
                  "tended to grow more over the following year when building was cheaper in dollars.")]:
        try:
            z = ingles_listas.respuesta_en(x)
        except ingles.FallaIngles as e:
            z = str(e)
        if z == y:
            hechos += 1
        else:
            problemas.append(f"artículos: «{x[:70]}…» da «{z}»")
    una = ingles.html.unescape(next(iter(es.values())))
    frena("una respuesta de forma nueva", lambda: ingles_listas.respuesta_en(una + " Y algo más."), "no tiene una forma conocida")
    # el Catálogo: con lo de hoy pasa y da lo publicado, y frena con lo que no conoce
    cat = lee("catalogo.html")
    paginas = {q.stem: q.read_text(encoding="utf-8") for q in SITIO.glob("*.html")}
    frases = ast.literal_eval(re.search(r"^FRASE_FRECUENCIA = (\{.*?\})$", (RAIZ / "scripts" / "03_construir_sitio.py").read_text(encoding="utf-8"), re.S | re.M)[1])
    atrasos = {m[0]: f" The latest figure is for {ingles.periodo(m[1])}, more out of date than usual."
               for m in re.finditer(r" El último dato es (?:de|del) ([^,<]+), más atrasado que lo habitual\.", cat)}

    def pasar(h, T2=T):
        partes = []
        sale, viejos = ingles_listas.catalogo_en(h, T2, R, paginas, T["frecuencia"], frases, atrasos, partes)
        if viejos:
            problemas.append(f"catálogo: inglés viejo: {viejos[:5]}")
        return re.sub(r"<!--en:(\d+)-->", lambda m: partes[int(m[1])], sale)
    items = lambda h: {m[1]: m[0] for m in re.finditer(r'<li class="cat-item" id="cat-(\w+)".*?</li>', h, re.S)}
    try:
        items(pasar(cat))
        hechos += 1
    except ingles.FallaIngles as e:
        problemas.append(f"con los datos de hoy, el Catálogo no pasa: {str(e)[:300]}")
    a, b = items(cat), items(lee("en/catalogo.html"))
    if not a or list(a) != list(b):
        problemas.append(f"catálogo: no están las mismas tablas en el mismo orden ({len(a)} y {len(b)})")
    dato = lambda h, *nombres: next((m[1] for n in nombres if (m := re.search(rf"<dt>{n}</dt><dd>([^<]*)", h))), "")
    # los valores de cada columna, uno por fila. Los de texto y los de período se escriben con palabras de cada idioma
    filas = lambda h: re.findall(r'<th scope="row"><code[^>]*>([^<]*)</code></th><td>([^<]*)</td><td[^>]*>(.*?)</td>', h, re.S)
    for n in a.keys() & b.keys():
        malo = [q for q, x, y in [("tamaño", dato(a[n], "Tamaño"), dato(b[n], "Size")), ("cobertura", dato(a[n], "Cobertura"), dato(b[n], "Coverage"))]
                if _numeros(x, "es") != _numeros(y, "en")]
        fa, fb = filas(a[n]), filas(b[n])
        if [f[0] for f in fa] != [f[0] for f in fb]:
            malo.append("nombres de las columnas")
        malo += [f"columna {x[0]}" for x, y in zip(fa, fb) if x[1] in ("Número", "Año", "Código") and _numeros(x[2], "es") != _numeros(y[2], "en")]
        if not dato(b[n], "Size") or f"{n}.csv" not in b[n] or not fb:
            malo.append("falta el tamaño, el archivo o las columnas")
        if malo:
            problemas.append(f"catálogo: {n} no dice lo mismo en los dos idiomas: {', '.join(malo[:5])}")
        else:
            hechos += 1
    una = next(x for x in a.values() if "<dt>Cobertura</dt><dd>Las 24 jurisdicciones</dd>" in x)
    frena("una cobertura de forma nueva", lambda: pasar(cat.replace(una, una.replace("Las 24 jurisdicciones</dd>", "Algunas comarcas</dd>"))), "Algunas comarcas")
    frena("un tamaño de forma nueva", lambda: pasar(cat.replace(una, re.sub(r"<dt>Tamaño</dt><dd>[^<]*", "<dt>Tamaño</dt><dd>unas cuantas filas", una))), "unas cuantas filas")
    frena("una tabla sin el inglés de su pregunta", lambda: pasar(cat, {**T, "catalogo": [x for x in T["catalogo"] if x[0] != ingles.huella("¿Adónde van las exportaciones argentinas?")]}),
          "¿Adónde van las exportaciones argentinas?")
    org = next(iter(T["organismos"]))
    frena("un organismo sin inglés", lambda: pasar(cat, {**T, "organismos": {k: v for k, v in T["organismos"].items() if k != org}}), "organismo")
    # Consultas con IA: cada aviso que la función le muestra a quien pregunta (las constantes de texto y las dos respuestas 400 de consulta.mjs) y el
    # título de cada tabla del índice tienen su inglés
    if "consulta-ia" not in T["paginas"] or not (SITIO / "en" / "consulta-ia.html").exists():
        return hechos
    js = """
const {readFileSync} = require("node:fs"), [parte, fuente, indice] = process.argv.slice(1).map(f => readFileSync(f, "utf8"));
const window = {}; new Function("window", parte)(window); const tx = window.DATINA_IA_EN, malos = []; let n = 0;
const textos = [...fuente.matchAll(/^(?:export )?const ([A-Z_]+) = ("[^"]*[a-záéíóú][^"]*"(?:\\s*\\+\\s*"[^"]*")*);/gm)].filter(m => / /.test(m[2])).map(m => [m[1], new Function("return " + m[2])()]);
for (const m of fuente.matchAll(/responderJSON\\(400, \\{error: (["`])(.*?)\\1\\}/g)) textos.push(["400", m[2].replace("${TOPES.pregunta}", fuente.match(/TOPES = \\{pregunta: (\\d+)/)[1])]);
for (const [k, t] of textos) { n++; if (tx.servidor(t)[1] !== "en") malos.push(`el aviso ${k} de la función no tiene inglés: ${t.slice(0, 80)}`); }
if (!textos.some(x => x[0] === "SIN_TABLAS") || !textos.some(x => x[0] === "AYUDA_SUICIDIO") || textos.length < 9) malos.push(`se encontraron ${textos.length} avisos en consulta.mjs`);
for (const m of fuente.matchAll(/t: "paso", texto: "([^"]*)"/g)) { n++; if (tx.paso(m[1]) === "Working…") malos.push(`el paso "${m[1]}" no tiene inglés`); }
if (tx.servidor("Un aviso que no existe.")[1] !== "es") malos.push("un aviso sin inglés no queda marcado como castellano");
const tablas = JSON.parse(indice).tablas; if (tablas.length < 100) malos.push("el índice tiene " + tablas.length + " tablas");
for (const t of tablas) { n++; if (tx.ficha(t)[2] !== "en") malos.push(`la tabla ${t.tabla} se cita en castellano: ${t.titulo}`); }
console.log(JSON.stringify({n, malos}));"""
    r = subprocess.run(["node", "-e", js, str(SITIO / "en" / "partes" / "consulta-ia.js"), str(RAIZ / "functions" / "_ia" / "consulta.mjs"), str(SITIO / "datos" / "consulta_ia.json")],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        problemas.append("Consultas con IA: no corrió el control: " + r.stderr[-300:])
        return hechos
    d = json.loads(r.stdout)
    problemas.extend("Consultas con IA: " + x for x in d["malos"])
    return hechos + d["n"]


def explorador(problemas):
    """Punto 5 del comienzo. Arma los datos en inglés desde sitio/datos/relaciones.json, como 03."""
    import copy

    import ingles_relaciones
    import relaciones
    T, R, hechos = json.loads(ingles.TEXTOS.read_text(encoding="utf-8")), resumen(), 0
    D = json.loads((SITIO / "datos" / "relaciones.json").read_text(encoding="utf-8"))
    paginas = {q.stem: q.read_text(encoding="utf-8") for q in SITIO.glob("*.html")}
    frases = ast.literal_eval(re.search(r"^FRASE_FRECUENCIA = (\{.*?\})$", (RAIZ / "scripts" / "03_construir_sitio.py").read_text(encoding="utf-8"), re.S | re.M)[1])
    atrasos = {m[0]: f" The latest figure is for {ingles.periodo(m[1])}, more out of date than usual."
               for n in D["nodos"] for m in re.finditer(r" El último dato es (?:de|del) ([^,<]+), más atrasado que lo habitual\.", f' {n.get("fuente_texto") or ""} {n.get("frecuencia") or ""}')}

    def pasar(D2=D, T2=T):
        return ingles_relaciones.datos_en(D2, T2, R, paginas, T["frecuencia"], frases, atrasos, set(T["paginas"]))

    def con(grupo, clave, valor=None):
        """textos.json con una entrada de "relaciones" cambiada, o sin ella."""
        g = {k: v for k, v in T["relaciones"][grupo].items() if k != clave}
        return {**T, "relaciones": {**T["relaciones"], grupo: g if valor is None else {**g, clave: valor}}}

    def frena(nombre, f, dice):
        nonlocal hechos
        try:
            f()
            problemas.append(f"Explorador, {nombre}: el control no frenó")
        except ingles.FallaIngles as e:
            if dice in str(e):
                hechos += 1
            else:
                problemas.append(f"Explorador, {nombre}: frenó por otra cosa: {str(e)[:200]}")

    def avisa(nombre, f, dice):
        nonlocal hechos
        viejos = f()[1]
        if len(viejos) == 1 and dice in viejos[0]:
            hechos += 1
        else:
            problemas.append(f"Explorador, {nombre}: los avisos de inglés viejo son {viejos[:4]}")
    try:
        en, viejos = pasar()
    except ingles.FallaIngles as e:
        problemas.append(f"con los datos de hoy, el Explorador no pasa: {str(e)[:300]}")
        return hechos
    if viejos:
        problemas.append(f"Explorador: inglés viejo: {viejos[:5]}")
    if en != json.loads((SITIO / "en" / "datos" / "relaciones.json").read_text(encoding="utf-8")):
        problemas.append("Explorador: sitio/en/datos/relaciones.json no es el de hoy (falta armar el sitio)")
    if en["aristas"] != D["aristas"] or [n["id"] for n in en["nodos"]] != [n["id"] for n in D["nodos"]]:
        problemas.append("Explorador: los puntos o las relaciones no son los mismos en los dos idiomas")
    otros = [q.name for q in (SITIO / "en" / "datos").rglob("*") if q.is_file() and q.name != "relaciones.json"]
    if otros:
        problemas.append(f"sitio/en/datos/ tiene archivos que no van: {otros[:5]}")
    nodo = lambda tipo, si=lambda n: True: next(n for n in D["nodos"] if n["tipo"] == tipo and si(n))
    # un cambio en un punto del castellano, sin tocar los demás
    otro = lambda n, **k: {**copy.deepcopy(D), "nodos": [{**x, **k} if x["id"] == n["id"] else x for x in D["nodos"]]}
    c, u = nodo("conjunto"), nodo("indicador", lambda n: any(x in T["relaciones"]["unidades"] for x in n["unidad"]))
    propio, dep = nodo("fuente", lambda n: n["id"] in T["relaciones"]["organismos"]), nodo("fuente", lambda n: n["depende"])
    unidad = next(x for x in u["unidad"] if x in T["relaciones"]["unidades"])
    frena("un archivo sin inglés", lambda: pasar(T2=con("conjuntos", c["id"])), c["nombre"][:60])
    frena("un organismo sin inglés", lambda: pasar(T2=con("organismos", propio["id"])), propio["id"])
    frena("una unidad sin inglés", lambda: pasar(T2=con("unidades", unidad)), unidad)
    frena('un "depende de" sin inglés', lambda: pasar(T2=con("depende", dep["depende"])), dep["depende"])
    frena("una pregunta que cambió", lambda: pasar(otro(u, nombre="¿Una pregunta nueva?")), "¿Una pregunta nueva?")
    frena("una frecuencia nueva", lambda: pasar(otro(nodo("indicador", lambda n: n["frecuencia"]), frecuencia="Se actualiza cada tanto.")), "Se actualiza cada tanto.")
    frena("un período de forma nueva", lambda: ingles_relaciones.periodo_tabla(("2024", "2026-otoño")), "2026-otoño")
    frena("un tema sin inglés", lambda: pasar({**D, "secciones": [*D["secciones"], ["algo", "Un tema nuevo"]]}), "Un tema nuevo")
    avisa("un archivo que cambió su castellano", lambda: pasar(otro(c, nombre=c["nombre"] + " y algo más")), f'relaciones.conjuntos.{c["id"]}')
    avisa("una unidad que sobra", lambda: pasar(T2=con("unidades", "pesos de antes", "old pesos")), "pesos de antes")
    # las formas del período de una tabla, y los meses del año, que en la tabla son números y como texto quedan desordenados
    for x, y in [(("2024", "2024"), "2024"), (("2017-03", "2026-09"), "March 2017 through September 2026"), (("2017-03-02", "2026-04-09"), "March 2, 2017 through April 9, 2026"),
                 (("1T2017", "2T2026"), "Q1 2017 through Q2 2026"), (("1S2017", "2S2025"), "The first half of 2017 through the second half of 2025"), (("1", "12"), "January through December")]:
        if (z := ingles_relaciones.periodo_tabla(x)) == y:
            hechos += 1
        else:
            problemas.append(f"Explorador: el período {x} da «{z}»")
    if relaciones.extremos([{"mes": str(i)} for i in range(1, 13)], lambda v: v.zfill(2)) != ("1", "12"):
        problemas.append("Explorador: los meses del año no quedan en orden")
    return hechos + 1


_MEZCLA = r"""
const fs = require("fs"), vm = require("vm"), casos = JSON.parse(fs.readFileSync(0, "utf8")), codigo = fs.readFileSync(process.argv[1], "utf8");
const es = () => ({id: "a-x", tabla: "t", lx: "pobreza", contexto: "Uno", medimos: ["Dos", "Tres"], txt: () => "Cuatro", serie: {pobreza: {tipo: "serie", preg: "Cinco"}}, partes: [{x: "a", preg: "Seis"}]});
const salida = {};
for (const [k, en] of Object.entries(casos)) {
  const f = {}, TXP = {"art:a-x": es()}, EN = {anotar: (m, g) => { f[m] = g; }, textos: () => {}};
  vm.runInNewContext(codigo, {TXP, EN, Set, Object, Array, Error});
  EN.articulo("a-x", en);
  try { f["TXP:art:a-x"](); salida[k] = JSON.stringify(TXP["art:a-x"]); } catch (e) { salida[k] = "error: " + e.message; }
}
console.log(JSON.stringify(salida));
"""


def articulos(problemas):
    import contextlib, io, os
    T = json.loads(ingles.TEXTOS.read_text(encoding="utf-8"))
    arts = [p for p in T["paginas"] if p.startswith("a-")]
    hechos = 0

    def bien(que, x, detalle=""):
        nonlocal hechos
        if x:
            hechos += 1
        else:
            problemas.append(f"artículos: {que} {detalle}".rstrip())

    # la falla de uno solo: al armarlo (con el artículo dicho en la falla o en la página en curso) y en Chrome, y la de algo que no es un artículo
    def armar(falla, tolerante):
        """(lo que devolvió o la falla, los artículos que quedaron afuera en cada armado)."""
        vueltas, antes = [], (ingles._armar, os.environ.get("DATINA_INGLES_TOLERANTE"))

        def _armar(p, c, r, s, sin=(), **resto):
            vueltas.append(sorted(sin))
            if falla == "propia" and "a-uno" not in sin:
                raise ingles.FallaArticulo("a-uno", "sin su frecuencia")
            if falla in ("en curso", "de otra página") and "a-uno" not in sin:
                ingles._EN_CURSO["pid"] = "a-uno" if falla == "en curso" else "salud"
                raise KeyError("algo")
            return ["salud"], 1, []

        def escribir():
            afuera = vueltas[-1]
            if falla == "en Chrome" and afuera != ["a-dos", "a-uno"]:
                return 1, "ARTICULOS EN INGLES CON FALLA: a-uno a-dos\nErrores en las páginas"
            return (1, "Errores en las páginas: en/salud.html") if falla == "de otra página en Chrome" else (0, "")
        os.environ.pop("DATINA_INGLES_TOLERANTE", None)
        if tolerante:
            os.environ["DATINA_INGLES_TOLERANTE"] = "1"
        ingles._armar = _armar
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                return ingles.armar(None, None, None, None, escribir=escribir), vueltas
        except Exception as e:
            return e, vueltas
        finally:
            ingles._armar = antes[0]
            os.environ.pop("DATINA_INGLES_TOLERANTE", None)
            if antes[1] is not None:
                os.environ["DATINA_INGLES_TOLERANTE"] = antes[1]
    for falla, esperado in [("propia", ["a-uno"]), ("en curso", ["a-uno"]), ("en Chrome", ["a-dos", "a-uno"])]:
        r, v = armar(falla, False)
        bien(f"una falla {falla} no frenó el armado", isinstance(r, Exception) and len(v) == 1)
        r, v = armar(falla, True)
        bien(f"una falla {falla} en la actualización automática no dejó afuera solo a ese artículo:", not isinstance(r, Exception) and v == [[], esperado], repr((r, v)))
    for falla in ("de otra página", "de otra página en Chrome"):
        for tol in (False, True):
            r, v = armar(falla, tol)
            bien(f"una falla {falla} no frenó (tolerante: {tol})", isinstance(r, Exception) and len(v) == 1)
    r, v = armar("", False)
    bien("sin fallas no se armó una sola vez", not isinstance(r, Exception) and v == [[]])

    # cada texto con su inglés (EN.articulo en scripts/en/partes/articulo.js)
    ok = {"contexto": "One", "medimos": ["Two", "Three"], "txt": "Four", "serie": {"pobreza": {"preg": "Five"}}, "partes": [{"preg": "Six"}]}
    casos = {"bien": ok, "falta uno": {k: v for k, v in ok.items() if k != "contexto"}, "sobra uno": {**ok, "nota": "Seven"}, "una lista corta": {**ok, "medimos": ["Two"]},
             "falta uno de adentro": {**ok, "serie": {"pobreza": {}}}, "de otro tipo": {**ok, "contexto": ["One"]}, "una clave de los datos": {**ok, "lx": "poverty"}}
    x = subprocess.run(["node", "-e", _MEZCLA, str(RAIZ / "scripts" / "en" / "partes" / "articulo.js")], input=json.dumps(casos), capture_output=True, text=True, encoding="utf-8")
    if x.returncode:
        problemas.append(f"artículos: no se pudo probar articulo.js: {x.stderr[-400:]}")
    else:
        d = json.loads(x.stdout)
        for k, v in d.items():
            bien(f"los textos con el caso «{k}» no dieron lo esperado:", v.startswith("error") == (k != "bien") and (k != "bien" or not re.search("Uno|Dos|Tres|Cinco|Seis", v)), v[:200])

    # la huella de cada uno es suya, y la de las oraciones comunes, de todos los cruces. Un comentario no la cambia
    t = (RAIZ / "scripts" / "partes" / "articulos.js").read_text(encoding="utf-8").replace("\r\n", "\n")
    hu = lambda t2: {p: ingles._huellas_articulo(p, T["paginas"][p], t2) for p in arts}
    base = hu(t)
    if arts:
        a = arts[0]
        otra = hu(t.replace(f'id: "{a}"', f'id: "{a}", otra: "Cambio"', 1))
        bien("un cambio en un artículo marca otros", [p for p in arts if otra[p] != base[p]] == [a])
        j = t.index("\n", t.index('const CR = textosDe("cruce", {')) + 1
        cruces = [p for p in arts if "cruce" in T["paginas"][p]["partes_en"]]
        otra = hu(t[:j] + "  // un comentario\n" + t[j:])
        bien("un comentario cambia la huella", otra == base)
        otra = hu(t[:j] + '  nueva: "x",\n' + t[j:])
        bien("un cambio en las oraciones de los cruces no marca todos los cruces", [p for p in arts if otra[p]["cruce" if p in cruces else "articulo"] != base[p]["cruce" if p in cruces else "articulo"]] == cruces)
        # lo que comparten los de series (SER, segunda tanda): marca a todos los de series y a ninguno de los cruces
        series = [p for p in arts if "serie" in T["paginas"][p]["partes_en"]]
        bien("los artículos en inglés no son todos cruces o de series, o alguno es las dos cosas", sorted(cruces + series) == sorted(arts))
        otra = hu(t.replace('const SER = textosDe("serie", {\n', 'const SER = textosDe("serie", {\n  nueva: "x",\n', 1))
        bien("un cambio en lo que comparten los de series no los marca a todos, o marca otro", [p for p in arts if otra[p] != base[p]] == [p for p in arts if p in series])

    # los controles de cada artículo y de lo que dicen los enlaces a él
    for p in arts:
        h = (SITIO / f"{p}.html").read_text(encoding="utf-8")
        viejos = []
        try:
            ingles._articulo(p, T["paginas"][p], T, viejos, h)
            bien(f"{p}: título viejo", not viejos)
        except ingles.FallaIngles as e:
            problemas.append(f"artículos: con los datos de hoy, {p} no pasa: {e}")
        try:
            ingles._articulo(p, {**T["paginas"][p], "titulo": "Otro"}, T, [], h)
            problemas.append(f"artículos: {p} con otro título no frenó")
        except ingles.FallaIngles:
            hechos += 1
        en = (SITIO / "en" / f"{p}.html").read_text(encoding="utf-8")
        cuerpo = re.search(rf'<article class="nota" id="{p}"[^>]*>(.*?)</article>', en, re.S)
        bien(f"{p}: el título no quedó escrito en el HTML", cuerpo and f">{T['articulos'][p][1].replace('&', '&amp;')}</h1>" in cuerpo[1].replace("\u00a0", " ").replace("&nbsp;", " "))
    h = ('<a class="tarjeta explora" href="a-uno"><b>x</b><small>Anterior</small></a><a class="tarjeta explora" href="a-dos"><b>x</b><small>Siguiente</small></a><a href="a-uno"><i>Artículo</i></a>'
         '<a href="a-dos"><i>Artículo</i></a><a class="mn-item" href="a-uno">x</a><a class="mn-item" href="a-dos">x</a><aside class="mn-lado" data-ver="Leer el artículo"><a class="mn-ficha" href="a-uno">x</a></aside>')
    bien("lo que dicen los enlaces a un artículo no depende de si está en inglés", ingles._estado_articulos(h, {"paginas": {"a-uno": {}}}) == (
        '<a class="tarjeta explora" href="a-uno"><b>x</b><small>Anterior</small></a><a class="tarjeta explora" href="a-dos"><b>x</b><small>Siguiente (en castellano)</small></a><a href="a-uno"><i>Artículo (en inglés)</i></a>'
        '<a href="a-dos"><i>Artículo</i></a><a class="mn-item" data-ver="Leer el artículo (en inglés)" href="a-uno">x</a><a class="mn-item" data-ver="Leer el artículo" href="a-dos">x</a>'
        '<aside class="mn-lado" data-ver="Leer el artículo (en inglés)"><a class="mn-ficha" href="a-uno">x</a></aside>'))
    # la lista de Artículos: "In Spanish." solo en los que no están en inglés
    lista = (SITIO / "en" / "articulos.html").read_text(encoding="utf-8")
    for m in re.finditer(r'<a class="tarjeta art-card" href="([^"]+)".*?<small>([^<]*)</small></span></a>', lista, re.S):
        aid = m[1].replace("../", "")
        bien(f"la tarjeta de {aid} en la lista:", (aid in arts) == (not m[1].startswith("../")) == ("In Spanish." not in m[2]), f"{m[1]} «{m[2]}»")
    return hechos


def palabras(problemas):
    T = json.loads(ingles.TEXTOS.read_text(encoding="utf-8"))
    textos = []

    def juntar(v, ruta, clave_es=False):
        if isinstance(v, dict):
            for k, x in v.items():
                if k != "_":
                    juntar(x, f"{ruta}.{k}")
        elif isinstance(v, list):
            for i, x in enumerate(v):
                juntar(x, f"{ruta}.{i}")
        elif isinstance(v, str) and not re.fullmatch(r"[0-9a-f]{8}", v):
            textos.append((ruta, v))
    # en "ui", "comun", "valores" y "columnas" las claves son castellano: solo se miran los valores
    juntar(T, "textos.json")
    for f in sorted((RAIZ / "scripts" / "en").rglob("*.js")):
        t = f.read_text(encoding="utf-8")
        # solo los textos entre comillas o acentos graves de las líneas que no son comentarios (los comentarios están en castellano)
        for i, linea in enumerate(t.splitlines(), 1):
            if linea.lstrip().startswith("//"):
                continue
            for m in re.finditer(r'`([^`]*)`|"([^"\\]*)"', linea):
                textos.append((f"{f.relative_to(RAIZ)}:{i}", m[1] or m[2] or ""))
    for ruta, s in textos:
        bajo = s.lower()
        for p in PROHIBIDAS:
            if re.search(rf"\b{re.escape(p)}\b", bajo):
                problemas.append(f'{ruta}: "{p}" (regla 2 de INGLES.md): {s[:90]}')
        if re.search(r"\bnot only\b.*\bbut also\b", bajo):
            problemas.append(f'{ruta}: "not only ... but also" (regla 2 de INGLES.md): {s[:90]}')
        for exp, usar in GLOSARIO:
            # los nombres de CABA en castellano son claves de los diccionarios de nombres de nucleo.js, no texto (también "CABA y Buenos Aires", la electricidad que CAMMESA da junta)
            # (ni el aviso de las líneas de ayuda de Consultas con IA, que en consulta-ia.js es la clave castellana de su inglés)
            if re.search(exp, s) and not (exp == r"\bCABA\b" and (re.fullmatch(r"CABA( y Buenos Aires)?", s) or s.startswith("Datina trata ese tema al final de la sección Salud."))):
                problemas.append(f'{ruta}: "{re.search(exp, s)[0]}" (glosario, va {usar}): {s[:90]}')
    return len(textos)


if __name__ == "__main__":
    problemas = []
    n_per = periodos(problemas)
    n_lis = listas(problemas) + compuestas(problemas)
    n_con = controles(problemas)
    n_lis27 = articulos_catalogo_ia(problemas)
    n_rel = explorador(problemas)
    n_art = articulos(problemas)
    n_pal = palabras(problemas)
    if problemas:
        print("Problemas de la edición en inglés:\n" + "\n".join("  " + p for p in problemas))
        sys.exit(1)
    print(f"Inglés: {n_per} períodos y {n_lis} tramos y listas iguales en Python y en la página, {n_con} controles del armado que frenan o pasan "
          f"como deben, {n_lis27} respuestas de artículos, tablas del Catálogo y avisos de Consultas con IA con su inglés y sus cifras, "
          f"{n_rel} controles del Explorador de relaciones, {n_art} de los artículos, "
          f"y {n_pal} textos sin las palabras de la regla 2 ni términos fuera del glosario.")
