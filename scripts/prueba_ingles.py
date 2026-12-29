"""
Prueba de la edición en inglés sin Chrome (docs/roadmap/INGLES.md, etapa 1, paso 4, 28 de noviembre de 2026). Con el sitio armado y sin red:

1. Los períodos: periodo() de scripts/ingles.py y EN.per de scripts/en/nucleo.js dan lo mismo con cada período del resumen, en su forma
   larga y en la corta.
2. Los controles que ingles.py hace al armar frenan cuando tienen que frenar: un rubro y una columna nuevos en una tabla de la página, un
   período con una forma nueva y un texto castellano del código que cambió (inglés viejo). Y con los datos de hoy pasan.
3. Los textos en inglés (scripts/en/textos.json y lo que escriben scripts/en/*.js): ninguna de las palabras de la regla 2 de INGLES.md
   ("AI slop"), ninguna raya larga y los términos del glosario (regla 6): CABA es Buenos Aires City, "12 months" y no "twelve months",
   "adjusted for inflation" y no "real".

Uso: python scripts/prueba_ingles.py   (termina con 1 si algo falla). La prueba en Chrome de las páginas es scripts/prueba_ingles_paginas.mjs.
"""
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
            if re.search(exp, s) and not (exp == r"\bCABA\b" and re.fullmatch(r"CABA( y Buenos Aires)?", s)):
                problemas.append(f'{ruta}: "{re.search(exp, s)[0]}" (glosario, va {usar}): {s[:90]}')
    return len(textos)


if __name__ == "__main__":
    problemas = []
    n_per = periodos(problemas)
    n_lis = listas(problemas) + compuestas(problemas)
    n_con = controles(problemas)
    n_pal = palabras(problemas)
    if problemas:
        print("Problemas de la edición en inglés:\n" + "\n".join("  " + p for p in problemas))
        sys.exit(1)
    print(f"Inglés: {n_per} períodos y {n_lis} tramos y listas iguales en Python y en la página, {n_con} controles del armado que frenan o pasan "
          f"como deben, "
          f"y {n_pal} textos sin las palabras de la regla 2 ni términos fuera del glosario.")
