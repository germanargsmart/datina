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
    if m := re.fullmatch(rf"(\d{{1,2}}) de {_MES} de (\d{{4}})", s):
        return f"{MES_EN[MES_ES.index(m[2])]} {int(m[1])}, {m[3]}"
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
    raise FallaIngles(f'el período "{s}" no se entiende (periodo() en scripts/ingles.py y EN.per en scripts/en/nucleo.js)')


def huella(t):
    return hashlib.sha1(t.encode("utf-8")).hexdigest()[:8]


# Los elementos con texto de una ficha. Cada patrón tiene el texto en su último grupo, y si tiene dos, el primero completa la clave
# (el data-m de un botón). Los de "ui" son palabras de la interfaz y se buscan en "ui" de textos.json por su castellano
_PIEZAS = [
    ("h2", r"<h2>(.*?)</h2>", False),
    ("sub", r'<p class="ficha-sub">(.*?)</p>', False),
    ("m.", r'<button type="button" data-m="([\w-]+)"[^>]*>(.*?)</button>', False),
    ("o.", r'<option value="([\w-]+)"[^>]*>(.*?)</option>', False),
    ("clave-color", r'<p class="clave-color"[^>]*>(.*?)</p>', False),
    ("nota", r'<p class="nota">(.*?)</p>', False),
    ("fuente", r'<div class="pie"><span>(.*?)</span>', False),
    ("conmutador", r'<div class="conmutador" role="group" aria-label="([^"]*)"', True),
    ("selector", r'<label class="selector-ficha"><span>(.*?)</span>', True),
    ("descarga", r'<a href="[^"]*" download>(.*?)</a>', True),
]


def _ficha(h, ident):
    m = re.search(rf'<article class="ficha[^"]*" id="{re.escape(ident)}">(.*?)</article>', h, re.S)
    if not m:
        raise FallaIngles(f"no está la ficha {ident}")
    return m


def piezas(cuerpo):
    """Las piezas con texto del cuerpo de una ficha: [(clave, patrón, es_ui, match)], en orden."""
    out = []
    for clave, patron, ui in _PIEZAS:
        for m in re.finditer(patron, cuerpo, re.S):
            out.append((clave + m[1] if clave.endswith(".") else clave, patron, ui, m))
    return out


def _sin_piezas(cuerpo):
    """Lo que queda del cuerpo sin las piezas: tiene que ser solo marcado. Devuelve los textos que sobran."""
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
        if m[2]:
            return html.escape(periodo(v, corto=m[2] == "|corto"))
        if not re.fullmatch(r"[\d.,/-]+", str(v)):
            raise FallaIngles(f'{donde}: {{{{{m[1]}}}}} da "{v}", que no es un número: usar {{{{{m[1]}|per}}}}')
        return html.escape(str(v))
    return re.sub(r"\{\{([\w.]+)(\|per|\|corto)?\}\}", dato, texto)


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


def armar(paginas_es, cruda, resumen, sitio, *, frecuencia, frase_frecuencia, atraso_en, publicar=False):
    """Escribe sitio/en/. paginas_es: id -> HTML castellano en memoria. cruda: plantilla.html sin completar. frecuencia: FRECUENCIA de 03.
    frase_frecuencia: las claves de FRASE_FRECUENCIA. atraso_en(ident): la frase en inglés del dato atrasado, o "". Devuelve
    (páginas, fichas, avisos de inglés viejo)."""
    T = json.loads(TEXTOS.read_text(encoding="utf-8"))
    ui, frec_en = T["ui"], T["frecuencia"]
    if set(frec_en) != set(frase_frecuencia):
        raise FallaIngles(f"las frecuencias de textos.json no son las de FRASE_FRECUENCIA en 03: faltan {sorted(set(frase_frecuencia) - set(frec_en))}")
    viejos, n_fichas = [], 0
    en = sitio / "en"
    if en.exists():
        import shutil
        shutil.rmtree(en)
    (en / "partes").mkdir(parents=True)
    nucleo, v_nucleo = _js("nucleo.js", {"__UI__": ui, "__COLUMNAS__": T["columnas"], "__VALORES__": T["valores"], "__OCDE__": T["ocde"], "__PAGINAS__": sorted(T["paginas"])})
    (en / "nucleo.js").write_text(nucleo, encoding="utf-8", newline="\n")
    hechas = []
    for pid, conf in T["paginas"].items():
        if pid not in paginas_es:
            raise FallaIngles(f"textos.json tiene la página {pid}, que 03 no armó")
        h = paginas_es[pid]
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
                    if m[g] not in ui:
                        raise FallaIngles(f'{ident}: falta "{m[g]}" en "ui" de textos.json')
                    nuevo = ui[m[g]]
                else:
                    nuevo = _completar(fe[k][1], resumen, f"{ident}.{k}")
                    if k == "fuente":
                        nuevo = f"{nuevo}{'' if nuevo.endswith('.') else '.'} {frec_en[frecuencia[ident]]}{atraso_en(ident)}"
                cuerpo = cuerpo[:m.start(g)] + nuevo + cuerpo[m.end(g):]
            h = h[:mf.start(1)] + cuerpo + h[mf.end(1):]
            n_fichas += 1
        en_pagina = re.findall(r'<article class="ficha[^"]*" id="([\w-]+)"', h)
        if sorted(en_pagina) != sorted(conf["fichas"]):
            raise FallaIngles(f"{pid}: la página tiene las fichas {en_pagina} y textos.json, {conf['fichas']}: una página en inglés va entera")
        h = _resto(h, pid, conf, T, cruda, viejos)
        h = _cabeza(h, conf, publicar)
        h = _a_la_raiz(h)
        # sus partes en inglés, después de las castellanas y antes de datina.js
        partes = [p for p in re.findall(r'<script src="\.\./partes/([\w-]+)\.js\?v=', h) if (JS_EN / "partes" / f"{p}.js").exists()]
        guion = [f'<script src="nucleo.js?v={v_nucleo}" defer></script>']
        for p in partes:
            t, v = _js(f"partes/{p}.js")
            (en / "partes" / f"{p}.js").write_text(t, encoding="utf-8", newline="\n")
            guion.append(f'<script src="partes/{p}.js?v={v}" defer></script>')
        if h.count('<script src="../datina.js?v=') != 1:
            raise FallaIngles(f"{pid}: no se encontró datina.js")
        h = h.replace('<script src="../datina.js?v=', "\n".join(guion) + '\n<script src="../datina.js?v=', 1)
        hechas.append((pid, h))
    # los enlaces a una página que ya está en inglés quedan en inglés: las demás llevan a la castellana
    ids = {p for p, _ in hechas}
    for pid, h in hechas:
        h = re.sub(r'href="\.\./([\w-]+)(?=["#?])', lambda m: f'href="{m[1]}' if m[1] in ids else m[0], h)
        (en / f"{pid}.html").write_text(h, encoding="utf-8", newline="\n")
    return [p for p, _ in hechas], n_fichas, viejos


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


def _resto(h, pid, conf, T, cruda, viejos):
    """Lo que la página tiene fuera de las fichas: la barra, los menús, las migas, el título y la bajada, "En cifras" (su silueta), "Para
    entender los datos", "Seguí explorando" y el pie. Cada texto y cada atributo que se lee (aria-label, title, placeholder, alt,
    data-corta) pasa al inglés: los de la página, por la huella del castellano ("textos" de la página en textos.json), los de todas, por su
    castellano ("comun"), y los de "Para entender los datos", por _explicador. Uno que no tiene inglés frena el armado."""
    comun = T["comun"]
    propios = {}
    for hu, txt in conf.get("textos", []):
        propios[hu] = txt
    h, explic = _explicador(h, pid, T, viejos)
    guardado = []

    def guardar(m):
        guardado.append(m[0])
        return f"<\x00{len(guardado) - 1}\x00>"
    i = h.index("<body")
    cabeza, cuerpo = h[:i], h[i:]
    # aparte (queda una marca con forma de etiqueta, que corta el texto como la que reemplaza): las fichas (ya en inglés), los guiones, los estilos, los comentarios y los enlaces a las fuentes de "Para entender los datos"
    cuerpo = re.sub(r'<article class="ficha.*?</article>|<script.*?</script>|<style.*?</style>|<!--.*?-->', guardar, cuerpo, flags=re.S)
    cuerpo = re.sub(r'(<div class="explicador" id="para-entender">.*?)(?=<nav class="pasos"|</section>)',
                    lambda m: re.sub(r'<a [^>]*target="_blank"[^>]*>.*?</a>', guardar, m[1], flags=re.S), cuerpo, count=1, flags=re.S)
    faltan = []

    def ingles(s, donde):
        t = html.unescape(s.strip())
        if not t or re.fullmatch(r"[\W\d_]*", t) or t in _COMO_ESTA:
            return None
        if t in explic:
            return explic[t]
        if huella(t) in propios:
            return propios[huella(t)]
        if t in comun:
            return comun[t]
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
    cuerpo = re.sub(r'\b(aria-label|title|placeholder|alt|data-corta)="([^"]+)"', atributo, cuerpo)
    if faltan:
        raise FallaIngles(f"{pid}: textos sin inglés fuera de las fichas ({len(faltan)}): " + "; ".join(faltan[:12]) +
                          ' (van en "comun" de textos.json, o en "textos" de la página con su huella: python scripts/ingles.py --pagina ' + pid + ")")
    cuerpo = re.sub(r"<\x00(\d+)\x00>", lambda m: guardado[int(m[1])], cuerpo)
    return cabeza + cuerpo


def _cabeza(h, conf, publicar):
    """La cabeza en inglés: el idioma, el título y la descripción. Sin las etiquetas para compartir ni los Dataset (las tablas están en
    castellano en su página), y con el inglés apagado ("ingles" en datos/manual/sitio.json), con noindex."""
    if h.count('<html lang="es">') != 1:
        raise FallaIngles("la página no tiene <html lang=\"es\">")
    h = h.replace('<html lang="es">', '<html lang="en">', 1)
    h = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{html.escape(conf['titulo'])} | Datina</title>", h, count=1)
    h = re.sub(r'\n<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*">', "", h)
    h = re.sub(r'\n<link rel="canonical" href="[^"]*">', "", h)
    h = re.sub(r'\n<script type="application/ld\+json"[^>]*>.*?</script>', "", h, flags=re.S)
    h, n = re.subn(r'<meta name="description" content="[^"]*">',
                   lambda _: f'<meta name="description" content="{html.escape(conf["descripcion"])}">' +
                             ("" if publicar else '\n<meta name="robots" content="noindex">'), h, count=1)
    if n != 1:
        raise FallaIngles("la página no tiene descripción")
    return h


def _a_la_raiz(h):
    """Las páginas en inglés están un nivel más abajo: todo lo que piden y enlazan con una dirección relativa va a la raíz ("../"). Los
    enlaces a otras páginas llevan, por ahora, a la castellana. Quedan igual los #..., las direcciones completas y data:."""
    h = re.sub(r'(\s(?:href|src)=")\./', r"\1../", h)
    h = re.sub(r'(\s(?:href|src)=")(?!#|[a-zA-Z][\w+.-]*:|/|\.\./)', r"\1../", h)
    h = re.sub(r"url\((?![\"']?(?:[a-zA-Z][\w+.-]*:|/|#|\.\./))", "url(../", h)
    return h


if __name__ == "__main__":
    plantilla = (RAIZ / "scripts" / "plantilla.html").read_text(encoding="utf-8")
    for ident in sys.argv[1:]:
        sobra = _sin_piezas(_ficha(plantilla, ident)[1])
        print(f"== {ident}" + (f"  (textos sin clave: {sobra})" if sobra else ""))
        for k, t, hu in claves_ficha(plantilla, ident):
            print(f'  "{k}": ["{hu}", ""],   // {t}')
