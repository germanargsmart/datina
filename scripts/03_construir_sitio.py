"""
Paso 3. Arma las paginas.
Escribe sitio/datos/fichas.js (los datos de datos/ordenado/fichas.json y el indice del sitio, compartidos por todas las paginas),
sitio/datina.css y sitio/datina.js (el diseño y el comportamiento, tambien compartidos)
y una pagina por seccion a partir de scripts/plantilla.html: sitio/index.html (portada) y sitio/{seccion}.html.
Cada pagina lleva solo el marcado de su seccion. Lo que necesita saber de las demas (titulos, fichas, en que pagina
esta cada ancla) lo lee del indice del sitio, que se arma aca desde la plantilla.
La explicacion de cada seccion (que se mide, desde cuando, como se calcula) sale de datos/manual/explicadores.json.
Tambien copia la tabla larga al sitio para que se pueda descargar.
El sitio de consultas de pobreza ya construido (pobreza/dist) se copia a sitio/pobreza/ solo con --con-pobreza (pobreza/README.md).
Uso: python scripts/03_construir_sitio.py [--con-pobreza]
"""
import collections, csv, datetime, decimal, hashlib, html, json, math, pathlib, re, shutil, sys, unicodedata
from decimal import Decimal, ROUND_HALF_UP

RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import consultor_pobreza  # noqa: E402
import achicar_js  # noqa: E402
import frescura  # noqa: E402
import prueba_achicar_js  # noqa: E402
import imagen_social  # noqa: E402
import prueba_frescura  # noqa: E402
# la regla del aviso de dato atrasado (T3) se prueba antes de armar: si falla, el sitio no se arma
_ac, _ = prueba_achicar_js.revisar()
if _ac:
    sys.exit("La prueba del achicador de datina.js falla (scripts/prueba_achicar_js.py): el sitio no se armó.\n  " + "\n  ".join(_ac))
_fr, _ = prueba_frescura.revisar()
if _fr:
    sys.exit("La prueba de la frescura de las fichas falla (scripts/prueba_frescura.py): el sitio no se armó.\n  " + "\n  ".join(_fr))
import prueba_nombres  # noqa: E402
# y la de los nombres de legisladores y bloques (R10), que escribe 02_procesar.py: si falla, tampoco
_nm, _ = prueba_nombres.revisar()
if _nm:
    sys.exit("La prueba de los nombres del Congreso falla (scripts/prueba_nombres.py): el sitio no se armó.\n  " + "\n  ".join(_nm))
# --con-pobreza copia el armado del consultor de pobreza (pobreza/dist) a sitio/pobreza/. Sin ella, sitio/pobreza/ no se toca
OPCIONES = {"--con-pobreza"}
if _otras := [a for a in sys.argv[1:] if a not in OPCIONES]:
    sys.exit(f"Opción desconocida: {' '.join(_otras)}. Uso: python scripts/03_construir_sitio.py [--con-pobreza]")
CON_POBREZA = "--con-pobreza" in sys.argv[1:]
DIST_POBREZA = RAIZ / "pobreza" / "dist"
if CON_POBREZA and not consultor_pobreza.hay_armado(DIST_POBREZA):
    sys.exit("--con-pobreza: no hay un armado del consultor en pobreza/dist (falta index.html). "
             "Armarlo antes con npm run build dentro de pobreza/ (ver pobreza/README.md). El sitio no se armó.")
# Antes de armar nada, las pruebas de los datos (scripts/pruebas_datos.py): si alguna falla, el sitio no se arma ni se publica
import pruebas_datos  # noqa: E402
if pruebas_datos.correr(mostrar=False):
    pruebas_datos.correr(mostrar=True)
    sys.exit("Las pruebas de los datos encontraron problemas sin explicar: el sitio no se armó. Ver arriba.")
# y la de la copia del consultor de pobreza (scripts/prueba_pobreza.py): un armado normal no puede reemplazar sitio/pobreza/
import prueba_pobreza  # noqa: E402
if _pp := prueba_pobreza.correr(mostrar=False):
    sys.exit("La copia del consultor de pobreza no se comporta como debe: el sitio no se armó.\n" + "\n".join(_pp))
SITIO = RAIZ / "sitio"
# si el armado frena a mitad de camino (una comprobación de las de más abajo, o un error), sitio/ vuelve a quedar como estaba antes de
# empezar, en lugar de quedar armado a medias (scripts/respaldo_sitio.py, estabilización P2-3)
import respaldo_sitio  # noqa: E402
respaldo_sitio.guardar(SITIO)
huella = lambda t: hashlib.sha1(t.encode("utf-8")).hexdigest()[:10]
e = lambda t: html.escape(str(t), quote=True)
texto = lambda h: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()

plantilla = (RAIZ / "scripts" / "plantilla.html").read_text(encoding="utf-8")
# el libro de la Constitución (31 de diciembre de 2026): lo que dice cada versión, escrito en el HTML
import constitucion_sitio  # noqa: E402
plantilla = constitucion_sitio.marcado(plantilla)
# Consultas con IA (25 de octubre de 2026, pedido del autor, docs/ia/CONSULTAS.md): la página, su índice y su código van solo con
# "consulta_ia": true en datos/manual/sitio.json. Apagadas, la sección de la plantilla (entre <!--IA--> y <!--/IA-->) no llega a ninguna
# página, no va en los menús y se borra lo que haya quedado en sitio/ de un armado anterior
CONSULTA_IA = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8")).get("consulta_ia", False)
assert CONSULTA_IA in (True, False), 'datos/manual/sitio.json: "consulta_ia" tiene que ser true o false'
# el motor (26 de octubre de 2026, docs/ia/CONSULTAS.md): "cloudflare", los modelos abiertos y gratis de Cloudflare Workers AI, sin clave,
# o "anthropic", Claude con la clave del autor. La función lo lee en el índice y la página cambia sus avisos
MOTOR_IA = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8")).get("consulta_ia_motor", "anthropic")
assert MOTOR_IA in ("anthropic", "cloudflare"), 'datos/manual/sitio.json: "consulta_ia_motor" tiene que ser "anthropic" o "cloudflare"'
_ia = re.search(r"\n\n *<!--IA-->.*?<!--/IA-->", plantilla, re.S)
assert _ia, "falta la sección de las consultas con IA (entre <!--IA--> y <!--/IA-->) en scripts/plantilla.html"
plantilla = plantilla.replace(_ia.group(0), re.sub(r"<!--/?IA-->", "", _ia.group(0)) if CONSULTA_IA else "")
# El nombre del modelo del motor gratis (24 de noviembre de 2026, decisión del autor: nombrarlo): sale de MODELO_CF de la función, no se escribe a
# mano, así queda bien si cambia ("@cf/meta/llama-3.3-70b-instruct-fp8-fast" es "Llama 3.3 70B, de Meta"). Si el nombre no tiene esa forma, el
# texto no lo nombra
def _nombre_modelo_cf():
    m = re.search(r'export const MODELO_CF = "@cf/([a-z0-9-]+)/([a-z]+)-([0-9.]+)-([0-9]+b)\b', (RAIZ / "functions" / "_ia" / "consulta.mjs").read_text(encoding="utf-8"))
    empresas = {"meta": "Meta", "mistral": "Mistral AI", "google": "Google", "qwen": "Alibaba", "deepseek-ai": "DeepSeek", "ibm-granite": "IBM"}
    if not m or m.group(1) not in empresas:
        return ""
    return f"{m.group(2).capitalize()} {m.group(3)} {m.group(4).upper()}, de {empresas[m.group(1)]}"
MODELO_IA_NOMBRE = _nombre_modelo_cf()
if CONSULTA_IA:
    if MOTOR_IA == "cloudflare":
        for _v, _n in [("No escribas datos personales: para contestarla, la pregunta se envía a Anthropic, la empresa que hace el modelo. Datina no la guarda.",
                        "No escribas datos personales. La pregunta la contesta un modelo abierto de inteligencia artificial"
                        + (f" ({MODELO_IA_NOMBRE})" if MODELO_IA_NOMBRE else "") + " que corre en Cloudflare, "
                        "la empresa que aloja el sitio. Según su política, Cloudflare no usa las preguntas para entrenar modelos. Datina no las guarda. Las consultas son gratis y tienen un tope diario para todo el sitio."),
                       ("Las respuestas las escribe un modelo de inteligencia artificial (Claude, de Anthropic) con los datos de Datina.",
                        "Las respuestas las escribe un modelo de inteligencia artificial con los datos de Datina.")]:
            assert plantilla.count(_v) == 1, f"cambió un aviso de la página de las consultas con IA: {_v[:60]}"
            plantilla = plantilla.replace(_v, _n)
# "Tus datos", en Sobre nosotros (auditoría del 26 de octubre de 2026, E9): adónde va la pregunta de las consultas con IA, según el motor
# (docs/ia/CONSULTAS.md, "Privacidad"). Con las consultas apagadas, el párrafo no va
_IA_PRIV = {"cloudflare": "<p>Las preguntas de Consultas con IA las contesta un modelo que corre en Cloudflare, la empresa que aloja el sitio. "
                          "Según su política, Cloudflare no usa esas preguntas para entrenar modelos. Datina no las guarda. "
                          "No escribas datos personales en una pregunta.</p>",
            "anthropic": "<p>Las preguntas de Consultas con IA viajan a Anthropic, la empresa del modelo que las contesta. Datina no las guarda. "
                         "No escribas datos personales en una pregunta.</p>"}
assert plantilla.count("<!--IA-PRIVACIDAD-->") == 1, "falta la marca <!--IA-PRIVACIDAD--> en Tus datos (Sobre nosotros)"
plantilla = plantilla.replace("<!--IA-PRIVACIDAD-->", _IA_PRIV[MOTOR_IA] if CONSULTA_IA else "")
# la dirección del sitio en "Usar los datos" (la API y el MCP, plan técnico, fase 3): la de datos/manual/sitio.json, sin escribirla a mano
plantilla = plantilla.replace("__URL_SITIO__", json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8"))["url"].strip().rstrip("/"))
JS_IA = (RAIZ / "scripts" / "consulta_ia.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_IA_JS__", hashlib.sha1(JS_IA.encode("utf-8")).hexdigest()[:10])
# Elecciones por mesa (4 de noviembre de 2026): su código va aparte, lo pide solo mesas.html
JS_MESAS = (RAIZ / "scripts" / "mesas.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_MESAS_JS__", hashlib.sha1(JS_MESAS.encode("utf-8")).hexdigest()[:10])
# Rutas comerciales (23 de noviembre de 2026): lo mismo, lo pide solo rutas.html
JS_RUTAS = (RAIZ / "scripts" / "rutas.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_RUTAS_JS__", hashlib.sha1(JS_RUTAS.encode("utf-8")).hexdigest()[:10])
# Migración interna (25 de noviembre de 2026): lo mismo, lo pide solo migracion-interna.html
JS_MUDANZAS = (RAIZ / "scripts" / "mudanzas.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_MUDANZAS_JS__", hashlib.sha1(JS_MUDANZAS.encode("utf-8")).hexdigest()[:10])
# Salud democrática (28 de noviembre de 2026): lo mismo, lo pide solo salud-democratica.html
JS_SALUD = (RAIZ / "scripts" / "salud.js").read_text(encoding="utf-8")
# lo común de las herramientas de encuestas (29 de noviembre de 2026): lo piden Salud democrática y Mapa de creencias, antes de su archivo
JS_ENCUESTAS = (RAIZ / "scripts" / "encuestas.js").read_text(encoding="utf-8")
# Mapa de creencias (29 de noviembre de 2026): lo pide solo mapa-de-creencias.html, después de encuestas.js
JS_CREENCIAS = (RAIZ / "scripts" / "creencias.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_CREENCIAS_JS__", hashlib.sha1(JS_CREENCIAS.encode("utf-8")).hexdigest()[:10])
plantilla = plantilla.replace("__V_ENCUESTAS_JS__", hashlib.sha1(JS_ENCUESTAS.encode("utf-8")).hexdigest()[:10])
plantilla = plantilla.replace("__V_SALUD_JS__", hashlib.sha1(JS_SALUD.encode("utf-8")).hexdigest()[:10])
# Historia de los gobiernos (23 de diciembre de 2026): lo pide solo gobiernos.html
JS_GOBIERNOS = (RAIZ / "scripts" / "gobiernos.js").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_GOBIERNOS_JS__", hashlib.sha1(JS_GOBIERNOS.encode("utf-8")).hexdigest()[:10])
# El laboratorio de problemas (2 de enero de 2027, docs/aula/laboratorio/LABORATORIO.md): su código, que es un solo archivo armado con los cuatro de
# scripts/laboratorio/, lo pide solo laboratorio.html. Los datos, las fotos y los controles, en scripts/laboratorio_sitio.py
import laboratorio_sitio  # noqa: E402
JS_LABORATORIO = laboratorio_sitio.codigo()
CSS_LABORATORIO = (RAIZ / "scripts" / "laboratorio" / "laboratorio.css").read_text(encoding="utf-8")
plantilla = plantilla.replace("__V_LABORATORIO_JS__", hashlib.sha1(JS_LABORATORIO.encode("utf-8")).hexdigest()[:10])
# Cada id una sola vez en la plantilla (etapa 25): una ficha nueva repitió el id de otra (f-actividad) y, como sus claves en datina.js salen
# del id, sus textos, su gráfico y su cifra pisaron los de la otra sin dar ningún error
_ids = re.findall(r'\sid="([^"]+)"', plantilla)
_rep = sorted({i for i in _ids if _ids.count(i) > 1})
assert not _rep, f"ids repetidos en la plantilla: {_rep}"

# Años recientes escritos a mano (etapa 17): con la actualización siguiente quedarían viejos. En la plantilla van como {{ruta}}
# (ver abajo) y en datina.js salen del resumen (R). Solo pueden quedar escritos los hechos fijos de FIJOS, reconocidos por el texto
# que los rodea. Un año reciente escrito a mano en otro lugar hace que el sitio no se arme.
# (la SUBE desde diciembre de 2024 y mayo de 2025, la encuesta que el INDEC reformula desde 2026, el cambio de fuente de los nacimientos,
# el nombre de las proyecciones de población del INDEC, los límites para comprar dólares que rigieron hasta abril de 2025 y, desde el 1 de
# diciembre de 2026, el año de publicación de las dos citas del artículo de los países ricos: Bolt y van Zanden (2024) y Guthmann (2025).
# Desde el 23 de diciembre de 2026, el año de Santa Fe que cambió de forma de contar, en la nota de los divorcios: docs/roadmap/DIVORCIOS.md.
# Desde el 2 de enero de 2027, la fecha de la visita del ejemplo terminado del laboratorio, que es inventada y el ejemplo lo dice)
FIJOS = ["en 2024 se anunció el pase", "diciembre de 2024 el subte", "diciembre de 2024 parte de los viajes", "mayo de 2025 pagos con qr", "desde 2026 el indec reformula",
         "hasta octubre de 2026 el sitio", "2022 a 2040, base censo", "septiembre de 2019 y abril de 2025",
         "enero de 2026 incluyen la venta", "internet archive de septiembre de 2024",
         "la revista de la cepal n.° 145 (2025)", "bolt y van zanden, 2024, journal of economic surveys",
         "en santa fe queda afuera 2025", 'fec: "2027-06-15"']


def anios_a_mano(nombre, fuente):
    desde = datetime.date.today().year - 2
    malos, comentario = [], False
    for i, linea in enumerate(fuente.split("\n"), 1):
        s = linea
        # fuera de los comentarios: los de JavaScript (// y /* */) y los de HTML (<!-- -->)
        if comentario:
            fin = re.search(r"\*/|-->", s)
            if not fin:
                continue
            s, comentario = s[fin.end():], False
        s = re.sub(r"/\*.*?\*/|<!--.*?-->", " ", s)
        ini = re.search(r"/\*|<!--", s)
        if ini:
            s, comentario = s[:ini.start()], True
        s = re.sub(r"(^|\s)//.*$", "", s)
        for m in re.finditer(r"(?<![\w./-])(20\d\d)(?!\w)", s):
            if int(m.group(1)) < desde:
                continue
            cerca = s[max(0, m.start() - 60): m.end() + 60].lower()
            if not any(f in cerca for f in FIJOS):
                malos.append(f"{nombre}, línea {i}: ...{s[max(0, m.start() - 50): m.end() + 30].strip()}...")
    return malos


malos = anios_a_mano("plantilla.html", plantilla) + anios_a_mano("datina.js", (RAIZ / "scripts" / "datina.js").read_text(encoding="utf-8"))
# también la página del Explorador de relaciones, que no sale de la plantilla
malos += [m for n in ("relaciones.html", "relaciones.js", "mesas.js", "rutas.js", "mudanzas.js", "salud.js", "encuestas.js", "creencias.js", "gobiernos.js") for m in anios_a_mano(n, (RAIZ / "scripts" / n).read_text(encoding="utf-8"))]
# y las partes de datina.js de cada página (fase 5)
malos += [m for f in sorted((RAIZ / "scripts" / "partes").glob("*.js")) for m in anios_a_mano("partes/" + f.name, f.read_text(encoding="utf-8"))]
# y las del laboratorio de problemas
malos += [m for f in sorted((RAIZ / "scripts" / "laboratorio").glob("*.js")) for m in anios_a_mano("laboratorio/" + f.name, f.read_text(encoding="utf-8"))]
if malos:
    sys.exit("Hay años recientes escritos a mano en los textos: quedarían viejos con la próxima actualización. Usar {{ruta}} en la "
             "plantilla o un dato de R en datina.js, o sumarlo a FIJOS si es un hecho fijo:\n" + "\n".join(malos))

# Años y otros datos en los textos fijos de la plantilla (etapa 17): {{ruta}} con una ruta del resumen de los datos, por ejemplo
# {{nacimientos.anio_ult}}. Se completan acá en cada actualización, así un título o una nota no quedan con el año viejo. Si la
# ruta no existe en el resumen, el sitio no se arma.
# lo que arma 02_procesar.py: el resumen y las tablas. Desde el 14 de noviembre de 2026 está en datos/ordenado/ y no se publica (decisión del
# autor: ninguna página lo usaba). Uno que quedó en sitio/datos/ de un armado anterior se borra
FICHAS_JSON = RAIZ / "datos" / "ordenado" / "fichas.json"
(SITIO / "datos" / "fichas.json").unlink(missing_ok=True)
RESUMEN = json.loads((FICHAS_JSON).read_text(encoding="utf-8"))["resumen"]


def dato_resumen(m):
    v = RESUMEN
    for parte in m.group(1).split("."):
        if not isinstance(v, dict) or parte not in v:
            sys.exit(f"La plantilla pide {{{{{m.group(1)}}}}}, que no está en el resumen de los datos (02_procesar.py): el sitio no se armó.")
        v = v[parte]
    return e(v)


# el último período de cada ficha, de su descripción con {{ruta}} (T3, frescura): se lee antes de completar las rutas
PERIODO_FICHA = {i: frescura.periodos_de(sub, RESUMEN) for i, sub in re.findall(
    r'<article class="ficha[^"]*" id="(f-[^"]+)">(?:(?!</article>).)*?<p class="ficha-sub">(.*?)</p>', plantilla, re.S)}
# la plantilla sin completar, para la edición en inglés (scripts/ingles.py): las claves y la huella del castellano salen de acá, así una
# actualización de los datos no marca el inglés como viejo
PLANTILLA_CRUDA = plantilla
plantilla = re.sub(r"\{\{([\w.]+)\}\}", dato_resumen, plantilla)

# Cada cuánto se actualiza el dato de cada ficha (etapa 27, pedido del autor, como USAFacts): una frase después de la fuente, en el pie, que
# está siempre a la vista. Es la frecuencia con la que el sitio recibe datos nuevos de la fuente. Toda ficha nueva necesita la suya, o el sitio
# no se arma. Las herramientas (fichas "explorador": Cruces, Ordenar las 24, Departamentos y Diagnóstico) no llevan.
FRASE_FRECUENCIA = {
    "mes": "Se actualiza cada mes.", "trimestre": "Se actualiza cada tres meses.", "semestre": "Se actualiza cada seis meses.",
    "anio": "Se actualiza cada año.", "censo": "Se actualiza con cada censo.", "eleccion": "Se actualiza con cada elección.",
    "congreso": "Se actualiza con cada renovación del Congreso.", "aprender": "Se actualiza con cada evaluación Aprender.",
    "pisa": "Se actualiza con cada evaluación PISA.", "leyes": "Se actualiza cuando se suma una ley o un proyecto a la selección.",
    "presidente": "Se actualiza con cada cambio de presidente.", "gabinete": "Se actualiza con cada cambio de gabinete.",
    "onu": "Se actualiza cada cuatro o cinco años.", "inventario": "Se actualiza con cada inventario.",
    "pausa": "La encuesta está en pausa: el INDEC la está reformulando.",
    "padron": "Se actualiza cuando el Ministerio de Justicia publica un padrón nuevo.",
    "ultimo": "Es el último dato que publicó la fuente.",
    "a_mano": "Se actualiza a mano, cuando la fuente publica datos nuevos.",
    "juegos": "Se actualiza después de cada edición de los Juegos Olímpicos.",
    "mundial": "Se actualiza después de cada Copa del Mundo.",
    "torneo": "Se actualiza después de cada torneo de Primera División.",
    "fecha": "Se actualiza los días 5, 15 y 23 de cada mes, durante los torneos de Primera División.",
}
FRECUENCIA = {
    # Deportes
    "f-olimpicos-medallas": "juegos", "f-olimpicos-deportes": "juegos", "f-olimpicos-atletas": "juegos", "f-olimpicos-medallistas": "juegos",
    "f-deportistas-candidatas": "a_mano",
    "f-mundiales-instancia": "mundial", "f-mundiales-partidos": "mundial", "f-mundiales-goleadores": "mundial", "f-seleccion-rivales": "a_mano",
    "f-titulos-clubes": "torneo", "f-titulos-historia": "torneo", "f-titulos-decadas": "torneo",
    "f-temporada-tabla": "fecha", "f-temporada-puntos": "fecha", "f-temporada-goleadores": "fecha",
    "f-temporada-partidos": "fecha", "f-temporada-zonas": "fecha", "f-historial-clubes": "torneo", "f-historial-clasicos": "torneo",
    # Trabajo
    "f-empleo": "mes", "f-salarios": "trimestre", "f-rotacion": "trimestre", "f-exportaciones": "semestre",
    # Sector externo
    "f-balanza": "mes", "f-exporta-rubros": "mes", "f-complejos": "semestre", "f-destinos": "semestre", "f-exporta-provincias": "anio",
    "f-importaciones": "mes", "f-origen": "mes", "f-cuenta-corriente": "trimestre", "f-reservas-bcra": "mes", "f-riesgo-pais": "mes", 
    # Economía y precios
    "f-inflacion": "mes", "f-inflacion-rubros": "mes", "f-mayoristas": "mes", "f-socios-que": "anio", "f-valor-kilo": "anio", "f-canastas": "mes", "f-salario-minimo": "mes", "f-crianza": "mes", "f-salario-real": "mes", "f-emae": "mes", "f-sectores-empleo": "trimestre", "f-industria": "mes", "f-socios": "mes", "f-socios-hist": "anio", "f-supermercados": "mes", "f-bcra": "mes", "f-expectativas": "mes", "f-confianza-consumidor": "mes",
    # Empresas y oportunidades
    "f-empresas": "mes", "f-empresas-tamano": "anio", "f-dinamica-empresas": "anio", "f-sociedades": "anio", "f-grandes-empresas": "semestre", "f-empresas-lideres": "mes",
    # Pobreza y hogares
    "f-pobreza": "semestre", "f-pobreza-ninez": "semestre", "f-ingresos-aglomerados": "trimestre", "f-censo": "censo", "f-internet": "trimestre", "f-telefonia": "trimestre", "f-tv-paga": "trimestre",
    # Salud
    "f-esperanza": "censo", "f-cobertura": "censo", "f-dengue": "anio", "f-vacunas": "anio", "f-medicos": "anio", "f-hospitales": "anio", "f-distancia-hospital": "anio", "f-causas-muerte": "anio", "f-causas-ranking": "anio", "f-causas-historia": "anio", "f-defunciones-siglo": "anio", "f-causas-edad": "anio", "f-poco-precisas": "anio", "f-transito": "anio", "f-mortalidad": "anio", "f-causas-infantiles": "anio", "f-muertes": "anio", "f-suicidio": "anio",
    "f-suicidio-prov": "anio", "f-edad": "anio",
    # Seguridad
    "f-delitos": "anio", "f-robos": "anio", "f-homicidios": "anio", "f-carceles": "anio", "f-sin-condena": "anio",
    # Educación
    "f-escolarizacion": "anio", "f-abandono": "anio", "f-aprender": "aprender", "f-pisa": "pisa", "f-salario-docente": "trimestre", "f-inversion-educativa": "anio", "f-escuelas-primarias": "anio", "f-escuelas-secundarias": "anio", "f-privadas-aprender": "aprender",
    # Población
    "f-nacimientos": "anio", "f-poblacion-proy": "anio", "f-chicos-escuela": "anio", "f-piramide": "anio", "f-envejecimiento": "anio", "f-haberes": "trimestre", "f-divorcios": "anio", "f-divorcios-provincias": "anio", "f-divorcios-evolucion": "anio", "f-divorcios-duracion": "anio", "f-estado-conyugal": "anio", "f-separados-aglomerados": "trimestre", "f-hijos-separados": "trimestre", "f-pensiones-invalidez": "trimestre", "f-auh": "trimestre", "f-desocupacion": "trimestre", "f-informalidad": "trimestre", "f-empleo-composicion": "trimestre", "f-pobreza-aglomerados": "semestre", "f-desempleo": "trimestre", "f-adolescentes": "anio",
    "f-adolescentes-nse": "anio",
    # Migraciones
    "f-nacidos-otro-pais": "censo", "f-migracion-interna": "censo", "f-migracion-historia": "censo", "f-extranjeros": "anio",
    "f-radicaciones": "anio", "f-refugio": "anio", "f-argentinos-exterior": "onu",
    # Política
    "f-elecciones": "eleccion", "f-legisladores": "congreso", "f-anios-congreso": "congreso", "f-representacion": "anio", "f-congreso": "congreso", "f-mujeres-congreso": "congreso", "f-tarifa-luz": "mes", "f-votaciones": "leyes",
    "f-voto-provincia": "eleccion", "f-atn": "anio", "f-presupuesto": "anio",
    "f-presidentes": "presidente", "f-ministros": "gabinete", "f-confianza-gobierno": "mes",
    "f-corte-casos": "anio", "f-jueces-federales": "padron", "f-fiscalias-federales": "ultimo",
    "f-cortes-provinciales": "anio", "f-justicia-provincial": "anio",
    # Gobierno
    "f-cuentas-nacion": "mes", "f-recaudacion": "mes", "f-deuda": "trimestre", "f-empleo-publico": "anio", "f-impuestos-provinciales": "anio", "f-coparticipacion": "anio", "f-deuda-provincias": "trimestre",
    "f-fiscal": "anio", "f-presion-tributaria": "anio",
    # Movilidad
    "f-sube": "mes", "f-patentes": "mes", "f-patentes-prov": "mes", "f-combustibles": "mes",
    # rutas y trenes (docs/roadmap/TRANSPORTE.md): lo de la CNRT se actualiza solo, y lo demás son los últimos cuadros y mapas de cada fuente
    "f-red-vial": "ultimo", "f-red-vial-historia": "ultimo", "f-rutas-nacionales": "a_mano", "f-red-vial-provincias": "ultimo",
    "f-vias-historia": "a_mano", "f-vias-mapa": "a_mano", "f-trenes-pasajeros": "anio", "f-trenes-cargas": "anio",
    # Construcción y vivienda
    "f-isac": "mes", "f-permisos": "mes", "f-insumos": "mes", "f-obra-publica": "anio", "f-empleo-construccion": "trimestre",
    "f-costo": "mes", "f-hipotecas": "mes", "f-vivienda": "censo",
    # Energía
    "f-hogares": "mes", "f-electricidad-provincias": "mes", "f-electricidad-sectores": "mes", "f-meses": "mes",
    "f-centrales": "anio", "f-gas-hogares": "censo", "f-gas-consumo": "mes", "f-subsidios": "mes",
    # Petróleo y gas
    "f-petroleo": "mes", "f-gas": "mes", "f-hidro-provincias": "mes", "f-areas-hidro": "anio", "f-pozos": "mes",
    "f-fracturas": "anio", "f-productividad": "anio", "f-empresas-hidro": "mes", "f-empleo-hidro": "trimestre",
    "f-regalias": "anio", "f-reservas": "anio", "f-balanza-energetica": "mes", "f-mundo-petroleo": "anio",
    # Turismo
    "f-receptivo": "mes", "f-hoteles": "pausa", "f-eti": "pausa",
    # Naturaleza
    "f-protegida": "anio", "f-parques": "anio", "f-visitas": "mes", "f-especies": "anio", "f-pesca": "anio",
    "f-pesca-rio": "anio",
    "f-soja": "anio", "f-cobertura-suelo": "anio", "f-emisiones": "inventario",
    # las cumbres más altas: la tabla del IGN y el relieve los arma scripts/cumbres_relieve.py, fuera de la descarga del día 5
    "f-cumbres": "a_mano",
    # Curiosidades
    # la Antártida: datos fijos, a pedido del autor (fuera de la descarga del día 5). Sin aviso de atraso, porque nada los actualiza solo
    "f-ant-mapa": "a_mano", "f-ant-bases": "a_mano", "f-ant-paises": "a_mano", "f-ant-reclamos": "a_mano", "f-ant-tratado": "a_mano", "f-ant-zonas": "a_mano",
    "f-ant-temperatura": "a_mano", "f-ant-hielo": "a_mano", "f-ant-turismo": "a_mano", "f-ant-presupuesto": "a_mano",
    "f-nombres": "anio", "f-precio-consumo": "anio", "f-carne": "mes", "f-vino": "mes", "f-yerba": "anio", "f-origen-cafe-yerba": "anio", "f-yerba-exportacion": "anio", "f-yerba-paises": "anio", "f-glaciares": "inventario", "f-clima": "anio",
}
# Frescura (plan de mejora, T3, 27 de octubre de 2026, aprobado por el autor): si el último período de una ficha está más atrasado
# que el doble de su frecuencia frente a la última actualización de los datos, el pie lo dice después de la frecuencia
# (scripts/frescura.py). No frena el armado. DEMORA_HABITUAL suma meses a las fichas cuya fuente ya tenía ese atraso el 24 de
# octubre de 2026, el día de la última actualización: el aviso sale si se atrasan más. SIN_FRESCURA son las fichas cuyo período no
# dice hasta cuándo llega el dato
DEMORA_HABITUAL = {
    "f-empleo": 2,                 # el SIPA por provincia llegaba a junio de 2026 (4 meses)
    "f-empresas": 2,               # la SRT llegaba a septiembre de 2026 el 27 de diciembre (3 meses, y 4 al empezar el mes que sigue)
    "f-ingresos-aglomerados": 1,   # la EPH llegaba al primer trimestre de 2026 (7 meses)
    "f-permisos": 1,               # los permisos de edificación llegaban a julio de 2026 (3 meses)
    "f-empleo-construccion": 1,    # el empleo registrado por rama llegaba al primer trimestre de 2026 (7 meses)
    "f-empleo-hidro": 1,           # el mismo dato que la anterior, para petróleo y gas
    "f-sectores-empleo": 1,        # el mismo dato, todas las secciones (3 de noviembre de 2026)
    "f-vacunas": 6,                # la cobertura de 2024 se publicó en abril de 2026 (16 meses)
    "f-deuda-provincias": 2,       # el stock al 30 de junio de 2026 estaba publicado en octubre de 2026 (4 meses)
}
SIN_FRESCURA = {
    "f-parques": "el año de la descripción es el de creación del último parque, no el del dato",
}
_fichas = re.findall(r'<article class="(ficha[^"]*)" id="(f-[^"]+)"', plantilla)
_herramientas = {i for c, i in _fichas if "explorador" in c.split()}
_faltan = [i for c, i in _fichas if i not in _herramientas and i not in FRECUENCIA]
_sobran = [i for i in FRECUENCIA if i not in {j for _, j in _fichas} or i in _herramientas or FRECUENCIA[i] not in FRASE_FRECUENCIA]
if _faltan or _sobran:
    sys.exit(f"Frecuencia de actualización: faltan {_faltan} y sobran o no tienen frase {_sobran} (FRECUENCIA en 03_construir_sitio.py).")
_sobran = [i for i in {**DEMORA_HABITUAL, **SIN_FRESCURA} if i not in FRECUENCIA]
if _sobran:
    sys.exit(f"Frescura: {_sobran} no son fichas con frecuencia (DEMORA_HABITUAL y SIN_FRESCURA en 03_construir_sitio.py).")
ATRASADAS = []


def aviso_atraso(ident):
    """La frase del pie si el dato de la ficha está atrasado (T3), o nada."""
    p = None if ident in SIN_FRESCURA else PERIODO_FICHA.get(ident)
    meses = frescura.atraso(p, FRECUENCIA[ident], RESUMEN["actualizado"], DEMORA_HABITUAL.get(ident, 0))
    if not meses:
        return ""
    ATRASADAS.append(f"{ident} ({p[3]}, {meses} meses)")
    de = "del" if p[3].split()[0] in ("primer", "segundo", "tercer", "cuarto") or "º" in p[3].split()[0] else "de"
    return f" El último dato es {de} {p[3]}, más atrasado que lo habitual."


def aviso_atraso_en(ident):
    """La misma frase en inglés, para scripts/ingles.py (sin volver a anotar la ficha en ATRASADAS)."""
    p = None if ident in SIN_FRESCURA else PERIODO_FICHA.get(ident)
    if not frescura.atraso(p, FRECUENCIA[ident], RESUMEN["actualizado"], DEMORA_HABITUAL.get(ident, 0)):
        return ""
    import ingles
    return f" The latest figure is for {ingles.periodo(p[3])}, more out of date than usual."


def con_frecuencia(m):
    """La frase de la frecuencia después de la fuente del pie de cada ficha."""
    clase, ident, cuerpo = m.group(1), m.group(2), m.group(3)
    if ident in _herramientas:
        return m.group(0)
    pie = re.search(r'(<div class="pie"><span>)([^<]*)(</span>)', cuerpo)
    if not pie:
        sys.exit(f"La ficha {ident} no tiene la fuente en el pie: no se puede sumar la frecuencia.")
    fuente = pie.group(2).rstrip()
    nuevo = f"{pie.group(1)}{fuente}{'' if fuente.endswith('.') else '.'} {FRASE_FRECUENCIA[FRECUENCIA[ident]]}{aviso_atraso(ident)}{pie.group(3)}"
    return f'<article class="{clase}" id="{ident}">{cuerpo[:pie.start()]}{nuevo}{cuerpo[pie.end():]}</article>'


plantilla = re.sub(r'<article class="(ficha[^"]*)" id="(f-[^"]+)">(.*?)</article>', con_frecuencia, plantilla, flags=re.S)
ruta_exp = RAIZ / "datos" / "manual" / "explicadores.json"
EXP = json.loads(ruta_exp.read_text(encoding="utf-8")) if ruta_exp.exists() else {}


def fuentes(lista):
    # una misma fuente puede respaldar varias frases de un bloque: se muestra una sola vez
    vistos, unicas = set(), []
    for f in lista or []:
        url = f["url"].split("#")[0]
        if url in vistos:
            continue
        vistos.add(url)
        unicas.append(f)
    enlaces = [f'<a href="{e(f["url"])}" target="_blank" rel="noopener">{e(f["nombre"])}</a>' for f in unicas]
    if not enlaces:
        return ""
    return f'<p class="exp-fuente">{"Fuente" if len(enlaces) == 1 else "Fuentes"}: {", ".join(enlaces)}</p>'


def explicador(sec):
    """"Para entender los datos": un botón de despliegue por bloque y uno para el glosario. Desde la etapa 31 va al final de la
    página, después de las fichas (lo ubica navegacion()): en pantallas anchas es un índice y una lectura, y en el celular cada botón abre
    su texto justo debajo, de a uno (lo maneja datina.js). Sin JavaScript se ven todos los textos."""
    x = EXP.get(sec)
    if not x:
        return ""
    partes = [(b["titulo"], f'<p>{e(b["texto"])}</p>{fuentes(b.get("fuentes"))}') for b in x.get("bloques", [])]
    if x.get("glosario"):
        items = "".join(f'<div><dt>{e(g["termino"])}</dt><dd>{e(g["definicion"])}'
                        + (f' <a href="{e(g["fuente"]["url"])}" target="_blank" rel="noopener">{e(g["fuente"]["nombre"])}</a>' if g.get("fuente") else "")
                        + "</dd></div>" for g in x["glosario"])
        partes.append(("Glosario", f'<dl class="glosario">{items}</dl>'))
    filas = "".join(
        f'<div class="exp-fila"><h3><button type="button" class="despliegue" id="exp-{sec}-{i}-b" aria-expanded="false" aria-controls="exp-{sec}-{i}">'
        f'<span>{e(t)}</span><span class="desp-signo" aria-hidden="true"></span></button></h3>'
        f'<div class="exp-bloque" id="exp-{sec}-{i}" role="region" aria-labelledby="exp-{sec}-{i}-b"><div class="exp-cont">{c}</div></div></div>'
        for i, (t, c) in enumerate(partes))
    return ('<div class="explicador" id="para-entender"><div class="exp-cab"><h2 class="bloque-grupo">Para entender los datos</h2>'
            '<p>Qué se mide, cómo se calcula y de dónde sale cada dato de esta página.</p></div>'
            f'<div class="exp-lista">{filas}</div></div>')


# Programas con evaluación oficial (etapa 9, octubre de 2026): solo programas con una evaluación publicada por un organismo
# público, con lo que hacen, qué midió su evaluación y qué no permite concluir. Sin cifras y sin recomendar.
ruta_prog = RAIZ / "datos" / "manual" / "programas_educacion.json"
PROG = json.loads(ruta_prog.read_text(encoding="utf-8"))["programas"] if ruta_prog.exists() else []


def programas(sec):
    if sec != "educacion" or not PROG:
        return ""
    tarjetas = "".join(
        f'<article class="programa"><h3>{e(x["nombre"])}</h3><p class="programa-donde">{e(x["donde"])}</p><p>{e(x["que_hace"])}</p><dl>'
        f'<div><dt>Evaluación</dt><dd>{e(x["evaluacion"]["tipo"])}<small>{e(x["evaluacion"]["organismo"])}, {x["evaluacion"]["anio"]}</small></dd></div>'
        f'<div><dt>Qué encontró</dt><dd>{e(x["hallazgo"])}</dd></div><div><dt>Qué no permite concluir</dt><dd>{e(x["limites"])}</dd></div></dl>'
        f'<a class="enlace" href="{e(x["evaluacion"]["url"])}" target="_blank" rel="noopener">{e(x.get("enlace", "Leer la evaluación"))}</a></article>' for x in PROG)
    return ('<section class="programas" aria-labelledby="prog-tit"><h2 class="bloque-grupo" id="prog-tit">Programas con evaluación oficial</h2>'
            '<p class="programas-sub">Programas educativos que tienen una evaluación publicada por un organismo público. Para cada uno, qué hace, '
            'qué midió su evaluación y qué no permite concluir. No es una lista de recomendaciones: muchos programas no fueron evaluados '
            'o no publicaron su evaluación, y por eso no están.</p>'
            f'<div class="programas-grid">{tarjetas}</div></section>')


def gancho(sec):
    """Etapa 31: donde estaba "Para entender los datos" queda una línea que lleva hasta el bloque, al final de la página."""
    return ('<p class="exp-gancho"><a href="#para-entender">Para entender los datos</a>: qué se mide, de dónde sale y qué tener en cuenta, '
            'al final de la página</p>') if EXP.get(sec) else ""


# el bloque entero se guarda en una marca y navegacion() lo pone al final de la página, antes de "Seguí explorando"
base = re.sub(r"<!--EXPLICADOR:(\w+)-->", lambda m: gancho(m.group(1)) + (f"<!--EXPLICADOR-FINAL:{m.group(1)}-->" if EXP.get(m.group(1)) else ""), plantilla)
base = re.sub(r"<!--PROGRAMAS:(\w+)-->", lambda m: programas(m.group(1)), base)

# Banderas provinciales (las baja y achica scripts/banderas.py): van al sitio, y su autor y licencia a Sobre nosotros
DIR_BANDERAS = RAIZ / "datos" / "manual" / "banderas"
with open(DIR_BANDERAS / "fuentes.csv", encoding="utf-8") as f:
    BANDERAS = list(csv.DictReader(f))
NOMBRE_PROV = {f["codigo_indec"]: f["territorio"] for f in json.loads((FICHAS_JSON).read_text(encoding="utf-8"))["datos"]["empleo_provincias"]}
NOMBRE_PROV["00"] = "Argentina (Todo el país)"
# Una página fija por jurisdicción (D3, decisión del autor del 1 de noviembre de 2026): el enlace dice de qué provincia es. provincia.html sigue
# siendo donde se elige, y provincia.html?prov=58 sigue andando
_sin_acento = str.maketrans("áéíóúüñ", "aeiouun")
PAG_PROV = {c: "provincia-" + re.sub(r"[^a-z]+", "-", n.lower().translate(_sin_acento)).strip("-") for c, n in NOMBRE_PROV.items() if c != "00"}
assert len(set(PAG_PROV.values())) == 24, f"las páginas de las provincias se repiten: {PAG_PROV}"
(SITIO / "datos" / "banderas").mkdir(exist_ok=True)
for b in BANDERAS:
    shutil.copy(DIR_BANDERAS / f"{b['codigo_indec']}.png", SITIO / "datos" / "banderas" / f"{b['codigo_indec']}.png")
creditos = "".join(
    f'<li>{e(NOMBRE_PROV[b["codigo_indec"]])}: <a href="{e(b["pagina"])}" target="_blank" rel="noopener">{e(b["autor"] or "autor sin datos")}</a>, '
    f'{e(b["licencia"])}</li>' for b in sorted(BANDERAS, key=lambda b: NOMBRE_PROV[b["codigo_indec"]]))
assert "<!--BANDERAS-->" in base
base = base.replace("<!--BANDERAS-->",
    '<h2>Las banderas</h2><p>Las banderas de las provincias y la nacional vienen de Wikimedia Commons, el archivo de imágenes libres de Wikipedia, '
    'y se muestran en miniatura, todas con el mismo tamaño y el mismo recorte.</p>'
    f'<details class="glosario creditos"><summary>Autores y licencias</summary><ul>{creditos}</ul></details>')

# Escudos de los clubes de Deportes (quinto PR de Deportes, 14 de diciembre de 2026, decisión del autor: "los escudos lindos como fueron en
# rutas comerciales"): los bajó y achicó una vez scripts/escudos.py de Wikimedia Commons (datos/manual/escudos/). Van a sitio/datos/escudos/,
# su autor y licencia a Sobre nosotros, y la lista de los clubes que tienen uno, a la parte de Deportes (ESCUDOS, abajo): un club sin escudo
# libre lleva sus iniciales en un círculo gris (decisión del autor del 14 de diciembre de 2026), nunca un pedido a un archivo que no existe
import futbol_historial_sitio  # noqa: E402
DIR_ESCUDOS = RAIZ / "datos" / "manual" / "escudos"
with open(DIR_ESCUDOS / "fuentes.csv", encoding="utf-8") as f:
    ESCUDOS_F = sorted(csv.DictReader(f), key=lambda x: x["club"])
ESCUDOS = {x["club"]: futbol_historial_sitio.archivo_de(x["club"]) for x in ESCUDOS_F}
(SITIO / "datos" / "escudos").mkdir(exist_ok=True)
for _f in (SITIO / "datos" / "escudos").glob("*.png"):
    if _f.stem not in ESCUDOS.values():
        _f.unlink()
for _club, _arch in ESCUDOS.items():
    shutil.copy(DIR_ESCUDOS / f"{_arch}.png", SITIO / "datos" / "escudos" / f"{_arch}.png")
# Los clubes de las fichas de Deportes sin escudo libre en Wikimedia Commons (scripts/escudos.py dice por qué): llevan sus iniciales. Un club
# de esas fichas que no tiene escudo ni está acá frena el armado (abajo, después del historial), salvo en la actualización automática
SIN_ESCUDO = {"Aldosivi": "no tiene un escudo libre en Wikimedia Commons", "Liberal Argentino": "no tiene un escudo libre en Wikimedia Commons",
              "Argentino de Banfield": "la imagen de su artículo es una foto del equipo", "Alumni": "su escudo está desteñido y casi no se ve"}
assert not set(SIN_ESCUDO) & set(ESCUDOS), f"clubes con escudo en SIN_ESCUDO: {set(SIN_ESCUDO) & set(ESCUDOS)}"
# los créditos de Wikimedia Commons, en castellano: lo que la página de cada archivo dice en inglés cuando no se sabe quién lo hizo
def autor_commons(t):
    for viejo, nuevo in [(r"^(Unknown author Unknown author|Unknown author|Unknown|Not credited|)$", "autor desconocido"),
                         (r"^Unknown \(registered by (.+?) ?\)$", r"autor desconocido (registrada por \1)"), (r" ?\( ?talk ?\).*$", ""),
                         (r"^.*? : (.+?) derivative work: (.+)$", r"\1, y \2 (obra derivada)"), (r"^Photo by ", ""),
                         (r", Casa Rosada's official photographer$", ", fotógrafo oficial de la Casa Rosada")]:
        t = re.sub(viejo, nuevo, t.strip())
    return t
licencia_commons = lambda t: {"Public domain": "dominio público", "Attribution": "uso libre con atribución"}.get(t, t)
_cred_esc = "".join(
    f'<li>{e(x["club"])}: <a href="{e(x["pagina"])}" target="_blank" rel="noopener">{e(autor_commons(x["autor"]))}</a>, {e(licencia_commons(x["licencia"]))}</li>'
    for x in ESCUDOS_F)
assert "<!--ESCUDOS-->" in base
base = base.replace("<!--ESCUDOS-->",
    '<h2>Los escudos</h2><p>Los escudos de los clubes de Deportes vienen de Wikimedia Commons y se muestran en miniatura, solo para '
    'reconocer a cada club. Son marcas de cada club y no tienen la licencia de Datina. Los clubes sin un escudo libre llevan sus iniciales.</p>'
    f'<details class="glosario creditos"><summary>Autores y licencias</summary><ul>{_cred_esc}</ul></details>')

# Las caras de los jugadores y de los medallistas de Deportes (18 de diciembre de 2026, pedido del autor: "mini caras de cada jugador que
# aparezca en una tabla"): las bajó, recortó y achicó una vez scripts/caras.py de Wikimedia Commons (datos/manual/caras/), cada una por el
# elemento de Wikidata de la persona. Van a sitio/img/caras/, su autor y licencia a Sobre nosotros, y la lista de las que hay, a la parte de
# Deportes (CARAS, abajo): quien no tiene una foto libre lleva sus iniciales, nunca un pedido a un archivo que no existe
DIR_CARAS = RAIZ / "datos" / "manual" / "caras"
with open(DIR_CARAS / "fuentes.csv", encoding="utf-8") as f:
    CARAS_F = [x for x in csv.DictReader(f) if x["archivo"]]
CARAS = {x["persona"]: x["elemento"] for x in CARAS_F}
(SITIO / "img" / "caras").mkdir(parents=True, exist_ok=True)
for _f in (SITIO / "img" / "caras").glob("*.webp"):
    if _f.stem not in CARAS.values():
        _f.unlink()
for _q in CARAS.values():
    shutil.copy(DIR_CARAS / f"{_q}.webp", SITIO / "img" / "caras" / f"{_q}.webp")
_cred_car = "".join(
    f'<li>{e(x["persona"])}: <a href="{e(x["pagina"])}" target="_blank" rel="noopener">{e(autor_commons(x["autor"]))}</a>, '
    + (f'<a href="{e(x["url_licencia"])}" target="_blank" rel="noopener">{e(licencia_commons(x["licencia"]))}</a>' if x["url_licencia"] else e(licencia_commons(x["licencia"]))) + "</li>"
    for x in CARAS_F)
# Los retratos de Historia de los gobiernos (23 de diciembre de 2026): dos imágenes por persona, que arma scripts/gobiernos_retratos.py. Cada una
# lleva su autor y su licencia debajo de la biografía, en la misma página
(SITIO / "img" / "gobiernos").mkdir(parents=True, exist_ok=True)
_retratos = {f.name: f for f in (RAIZ / "datos" / "manual" / "gobiernos" / "retratos").glob("*.webp")}
for _f in (SITIO / "img" / "gobiernos").glob("*.webp"):
    if _f.name not in _retratos:
        _f.unlink()
for _n, _f in _retratos.items():
    shutil.copy(_f, SITIO / "img" / "gobiernos" / _n)
# las banderas de los rivales y de las sedes, y el emoji de cada deporte olímpico: datos/manual/deportes_imagenes.json. Un rival, una sede o
# un deporte sin su imagen frena el armado, salvo en la actualización automática (los textos van igual, y el rival nuevo lleva sus iniciales)
IMAGENES_DEP = json.loads((RAIZ / "datos" / "manual" / "deportes_imagenes.json").read_text(encoding="utf-8"))
_dep_t = json.loads(FICHAS_JSON.read_text(encoding="utf-8"))["datos"]
_dep_falta = sorted(
    {f'rival {x["rival"]}' for x in _dep_t["futbol_seleccion_rivales"] if x["rival"] not in IMAGENES_DEP["paises"] and x["rival"] not in IMAGENES_DEP["sin_bandera"]}
    | {f'sede {x["sede"]}' for t in ("futbol_mundiales", "olimpicos_ediciones", "olimpicos_medallas") for x in _dep_t[t]
       if x.get("temporada", "verano") == "verano" and x["sede"] not in IMAGENES_DEP["sedes"] and x["sede"] not in IMAGENES_DEP["paises"]}
    | {f'deporte {x["deporte"]}' for x in _dep_t["olimpicos_deportes"] if x["deporte"] not in IMAGENES_DEP["deportes"]}
    | {f"archivo {_a}" for _a in [f"banderas_paises/{i}.svg" for i in [*IMAGENES_DEP["paises"].values(), *sum(IMAGENES_DEP["sedes"].values(), [])]]
       + [f"emojis/{i}.webp" for i in IMAGENES_DEP["deportes"].values()] if not (RAIZ / "scripts" / _a).exists()})
if _dep_falta:
    _msg = f"Deportes: sin imagen en datos/manual/deportes_imagenes.json: {_dep_falta}"
    if not __import__("os").environ.get("DATINA_INGLES_TOLERANTE"):
        sys.exit(_msg)
    print("AVISO: " + _msg)
assert "<!--CARAS-->" in base
base = base.replace("<!--CARAS-->",
    '<h2>Las caras, las banderas y los emojis de Deportes</h2><p>Las fotos de los jugadores y de los medallistas vienen de Wikimedia Commons, con '
    'licencias libres. Datina las recortó alrededor de la cara y las achicó, y cada miniatura conserva la licencia de su foto. Quien no tiene una foto libre '
    'lleva sus iniciales. Las banderas redondas de los países son de <a href="https://github.com/HatScripts/circle-flags" target="_blank" rel="noopener">circle-flags</a>, '
    'y los emojis, de <a href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noopener">Fluent Emoji, de Microsoft</a>, con licencia MIT.</p>'
    f'<details class="glosario creditos"><summary>Autores y licencias de las fotos</summary><ul>{_cred_car}</ul></details>')

# Historia de cada jurisdicción en Tu provincia (11 de octubre de 2026, pedido del autor: "cuando entro a una provincia pongas año de
# fundación, antecedente, a las que corresponda si formó parte de las guerras civiles y la formación del estado nacional argentino, un
# breve resumen de quiénes fueron y son, cantidad de habitantes y algún fun fact"). Los textos y sus fuentes están en
# datos/manual/provincias_historia.json. Los habitantes salen de los datos: la proyección del INDEC (base Censo 2022) del año en curso,
# la misma de Cruces (decisión 4 del autor del 12 de noviembre de 2026). Se escribe un bloque por jurisdicción, oculto, y datina.js muestra el de la provincia elegida. Si un
# texto rompe las reglas de redacción o le falta su fuente, el sitio no se arma
HISTORIA = json.loads((RAIZ / "datos" / "manual" / "provincias_historia.json").read_text(encoding="utf-8"))["provincias"]
_fj = json.loads((FICHAS_JSON).read_text(encoding="utf-8"))
HAB = {f["codigo_indec"]: f["poblacion"] for f in _fj["datos"]["cruces_provincias"] if f.get("poblacion")}
HAB_ANIO = _fj["resumen"]["anio_pob_ficha"]["cruces_provincias"]
_H_CAMPOS = [("fundacion_capital", "La capital"), ("provincia_desde", "La provincia"), ("antecedente", "Antecedentes"),
             ("guerras_civiles", "Guerras civiles"), ("quienes", "Quiénes"), ("curiosidad", "Dato curioso")]
_h_txt = lambda h, k: ((h.get(k) or {}).get("texto") if isinstance(h.get(k), dict) else h.get(k)) or ""
_h_err = []
for _c, _h in sorted(HISTORIA.items()):
    if _c not in NOMBRE_PROV or _c == "00":
        _h_err.append(f"{_c}: no es un código de jurisdicción")
        continue
    _datos = {f.get("dato") for f in _h.get("fuentes", []) if f.get("url", "").startswith("https://")}
    for _k, _ in _H_CAMPOS:
        _t = _h_txt(_h, _k)
        if not _t:
            continue
        if ";" in _t or "!" in _t:
            _h_err.append(f"{_c} {_k}: tiene punto y coma o signo de exclamación")
        if len(_t.split()) >= 70:
            _h_err.append(f"{_c} {_k}: tiene {len(_t.split())} palabras (el máximo es 69)")
        if re.search(r"\sy\s+(?:[iíIÍ]|[hH][iíIÍ](?![aeouáéóú]))", _t):
            _h_err.append(f"{_c} {_k}: 'y' delante del sonido de la i (va 'e')")
        if _k not in _datos:
            _h_err.append(f"{_c} {_k}: no tiene fuente (https) en 'fuentes'")
if _h_err:
    sys.exit("La historia de las provincias (datos/manual/provincias_historia.json) tiene problemas: el sitio no se armó.\n" + "\n".join(_h_err))
_miles = lambda x: f"{int(round(x)):,}".replace(",", ".")


def historia_prov(c, h):
    """El bloque de una jurisdicción: el texto a la izquierda y los datos básicos y el dato curioso al costado."""
    fc, pd = h.get("fundacion_capital") or {}, h.get("provincia_desde") or {}
    datos = []
    if fc.get("ciudad") and fc.get("anio"):
        datos.append(("Ciudad" if c == "02" else "Capital", f'{fc["ciudad"]}, fundada en {fc["anio"]}', ""))
    if pd.get("anio"):
        datos.append(("Autonomía desde" if c == "02" else "Provincia desde", str(pd["anio"]), ""))
    if c in HAB:
        datos.append(("Habitantes", f"{_miles(HAB[c])} en {HAB_ANIO}", "Proyección del INDEC, base Censo 2022"))
    partes = [("La ciudad y su autonomía" if c == "02" else "La capital y la provincia", " ".join(t for t in (fc.get("texto"), pd.get("texto")) if t)), ("Antecedentes", h.get("antecedente")),
              ("Guerras civiles y formación del Estado", h.get("guerras_civiles")), ("Quiénes fueron y quiénes son", h.get("quienes"))]
    texto_h = "".join(f'<h3 class="ph-sub">{e(t)}</h3><p>{e(p)}</p>' for t, p in partes if p)
    if not texto_h:
        return ""
    dl = "".join(f'<div><dt>{e(k)}</dt><dd>{e(v)}{f"<small>{e(s)}</small>" if s else ""}</dd></div>' for k, v, s in datos)
    cur = (f'<div class="ph-curiosidad"><p class="ph-sub">Dato curioso</p><p>{e(h["curiosidad"])}</p></div>' if h.get("curiosidad") else "")
    # Tierra del Fuego, Antártida e Islas del Atlántico Sur: el enlace al capítulo de la Antártida (pendiente de docs/roadmap/ANTARTIDA.md, 24 de noviembre de 2026)
    if c == "94":
        cur += ('<p class="ph-enlace">La provincia incluye el departamento Antártida Argentina. Sus bases, su clima y su turismo están en el '
                '<a href="naturaleza#g-antartida">capítulo Antártida de Naturaleza y ambiente</a>.</p>')
    nombres = dict(_H_CAMPOS, **({"fundacion_capital": "La ciudad", "provincia_desde": "La autonomía"} if c == "02" else {}))
    fuentes = "".join(f'<li><span class="ph-dato">{e(nombres.get(f.get("dato"), ""))}</span> <a href="{e(f["url"])}" target="_blank" rel="noopener">'
                      f'{e(f.get("titulo") or f["url"])}</a></li>' for f in h.get("fuentes", []) if f.get("url", "").startswith("https://"))
    return (f'<article class="ph" data-c="{c}" aria-labelledby="ph-{c}" hidden><h2 class="ph-tit" id="ph-{c}">¿De dónde viene {e(NOMBRE_PROV[c])}?</h2>'
            f'<div class="ph-cuerpo"><div class="ph-texto">{texto_h}</div><aside class="ph-lado" aria-label="Datos básicos">'
            f'<dl class="ph-datos">{dl}</dl>{cur}</aside></div>'
            f'<details class="ph-fuentes"><summary>Fuentes</summary><p>Textos de Datina a partir de sitios oficiales de cada provincia y del '
            f'Estado nacional, sitios municipales, leyes y trabajos de universidades públicas y del CONICET, entre otras fuentes. Delante de cada fuente figura el apartado del texto que respalda. Los textos se armaron con los resúmenes que muestran los buscadores de cada página citada, sin abrirlas una por una: si algo no coincide, vale lo que dice la fuente. Los habitantes salen de la proyección de población del INDEC, base Censo 2022.</p><ul>{fuentes}</ul></details></article>')


assert base.count("<!--HISTORIA-->") == 1 and base.count("<!--PROV-LINEA-->") == 1
# el bloque de la provincia del enlace (o la recordada) se muestra apenas se lee, antes de que se vea la página: si lo mostrara datina.js
# al final, el perfil de abajo saltaba al aparecer (CLS de 0,30 con CABA). La misma regla de datina.js (leerProv), que después lo mantiene.
# Desde la etapa 6 del plan de mejora (la historia al final) hace lo mismo con la línea de arriba y deja reservado el lugar de "Dónde se
# destaca", que llena datina.js
_YA = lambda sel: ('<script>(()=>{const l=s=>new URLSearchParams(s).get("prov");let c=l(location.search)||l(location.hash.split("?")[1]||"");'
                   'try{c=c||localStorage.getItem("prov")}catch(_){}if(!c||c==="00")return;'
                   + sel + '})()</script>')
_HIST_YA = _YA('const a=document.querySelector(\'#prov-historia .ph[data-c="\'+c+\'"]\');if(a)a.hidden=false')
_LINEA_YA = _YA('const a=document.querySelector(\'.prov-linea[data-c="\'+c+\'"]\');if(a)a.hidden=false;'
                'const d=document.getElementById("prov-destaca");if(d)d.hidden=false')
base = base.replace("<!--HISTORIA-->", '<div class="prov-historia" id="prov-historia">'
                    + "".join(historia_prov(c, HISTORIA[c]) for c in sorted(HISTORIA)) + "</div>" + _HIST_YA)
# Escuelas y hospitales de cada provincia (9 de noviembre de 2026, docs/roadmap/ESTABLECIMIENTOS.md): establecimientos_sitio.py escribe
# sitio/datos/establecimientos/{código}.csv desde datos/manual/establecimientos/ (con los mismos datos, los mismos archivos). La sección de la
# página de provincia recibe la huella de esas tablas (las pide con ?v=, así una tabla nueva no queda guardada en el navegador) y la fecha de
# cada fuente: ningún año se escribe a mano en la plantilla
import establecimientos_sitio  # noqa: E402
_est = establecimientos_sitio.publicar()
_est_v = hashlib.sha1(b"".join(p.read_bytes() for p in sorted(establecimientos_sitio.DESTINO.glob("*.csv")))).hexdigest()[:10]
assert base.count('id="prov-establecimientos"') == 1, "falta la sección de escuelas y hospitales en la plantilla"
# y cuántas filas tiene la tabla de cada provincia: una tabla que llega cortada es una falla, no una provincia con menos escuelas
_est_n = ",".join(f'{c}:{v["escuelas"] + v["hospitales"]}' for c, v in sorted(_est["por_provincia"].items()))
base = base.replace('id="prov-establecimientos"', f'id="prov-establecimientos" data-v="{_est_v}" data-padron="{_est["padron"]}" '
                    f'data-refes="{_est["refes"]}" data-n="{_est_n}"', 1)


def linea_prov(c, h):
    """La línea de arriba del perfil (etapa 6 del plan de mejora): habitantes, capital y año de provincialización, de la historia."""
    fc, pd = h.get("fundacion_capital") or {}, h.get("provincia_desde") or {}
    partes = [f"{_miles(HAB[c])} habitantes en {HAB_ANIO}"] if c in HAB else []
    if fc.get("ciudad") and c != "02":
        partes.append(f'Capital: {fc["ciudad"]}')
    if pd.get("anio"):
        partes.append(f'{"Autonomía" if c == "02" else "Provincia"} desde {pd["anio"]}')
    return f'<p class="prov-linea" data-c="{c}" hidden>{e(". ".join(partes))}.</p>' if partes else ""


base = base.replace("<!--PROV-LINEA-->", "".join(linea_prov(c, HISTORIA.get(c, {})) for c in sorted(NOMBRE_PROV) if c != "00") + _LINEA_YA)

# ---------- índice del sitio ----------
# Bloques de primer nivel: la portada y cada sección hija de <main>. Se cuentan las <section> anidadas
# (los bloques de "Para entender los datos" van dentro de otras secciones).
def bloques(h):
    res, pila = [], []
    for m in re.finditer(r"<section\b([^>]*)>|</section>", h):
        if m.group(0) == "</section>":
            ini, atr = pila.pop()
            if not pila:
                clase = re.search(r'class="([^"]*)"', atr)
                ident = re.search(r'id="([^"]*)"', atr)
                res.append({"ini": ini, "fin": m.end(), "clases": clase.group(1).split() if clase else [], "id": ident.group(1) if ident else ""})
        else:
            pila.append((m.start(), m.group(1)))
    assert not pila, "la plantilla tiene una <section> sin cerrar"
    return res


# página a la que pertenece cada bloque
PAGINA_DE_BLOQUE = {"portada": "inicio", "secciones": "inicio", "articulos-home": "inicio", "herramientas-home": "inicio",
                    "destacados": "inicio",
                    "provincias": "provincia", "nosotros": "nosotros", "usar-datos": "usar-datos", "contacto": "contacto", "no-encontrada": "404",
                    "dato-por-dato": "dato-por-dato"}
def pagina_de(b):
    """Página de un bloque: cada sección (tema) y cada pieza de Dato por dato (etapa 33) tiene la suya, con su id. El resto, según su clase."""
    if "tema" in b["clases"] or "pieza" in b["clases"]:
        return b["id"]
    return next((PAGINA_DE_BLOQUE[c] for c in b["clases"] if c in PAGINA_DE_BLOQUE), None)


BLOQUES = bloques(base)
for b in BLOQUES:
    b["pagina"] = pagina_de(b)
    assert b["pagina"], f"bloque sin página: {b['clases']} {b['id']}"
TEMAS = [b for b in BLOQUES if "tema" in b["clases"]]
# artículos: id, título, ícono y sección (data-ico y data-sec en la plantilla)
NOTAS = re.findall(r'<article class="nota" id="(a-[\w-]+)" data-ico="([\w-]+)" data-sec="([\w-]+)" data-titulo="([^"]+)"', base)
assert NOTAS, "no se encontraron los artículos en la plantilla"
# piezas de Dato por dato con página propia (etapa 33): id, ícono, título y descripción (data-ico, data-titulo y data-descr en la plantilla)
PIEZAS = re.findall(r'<section class="pieza" id="([\w-]+)" data-ico="([\w-]+)" data-titulo="([^"]+)" data-descr="([^"]+)"', base)


def ubicar(pos):
    b = next((b for b in BLOQUES if b["ini"] <= pos < b["fin"]), None)
    return b and b["pagina"]


# En qué página está cada ancla (las de la barra y el pie están en todas). Los artículos son páginas propias.
UBIC = {}
for m in re.finditer(r'\sid="([^"]+)"', base):
    p = ubicar(m.start())
    if p:
        UBIC[m.group(1)] = p
for id_, *_ in NOTAS:
    UBIC[id_] = id_

SECCIONES, FICHAS = [], []
TEXTO_ANTES = {"f-muertes", "f-suicidio", "f-suicidio-prov", "f-edad"}   # como NOTA_A_LA_VISTA en datina.js
for b in TEMAS:
    h = base[b["ini"]:b["fin"]]
    titulo = texto(re.search(r"<h2>(.*?)</h2>", h).group(1))
    intro = re.search(r'<div class="tema-intro">(.*?)</div>', h, re.S)
    preg = re.search(r'<p class="pregunta"(?: data-corta="([^"]*)")?>(.*?)</p>', h)
    ayuda = h.find('id="ayuda-suicidio"')
    n = 0
    for m in re.finditer(r'<article class="ficha([^"]*)" id="([^"]+)"[^>]*>(.*?)</article>', h, re.S):
        h3 = re.search(r"<h2([^>]*)>(.*?)</h2>", m.group(3), re.S)
        kt = re.search(r'data-t="([^"]+)"', h3.group(1)) if h3 else None
        kl = re.search(r'<p class="lead" data-t="([^"]+)"', m.group(3))
        # etapa 35 (prueba en Trabajo): el título es una pregunta y la descripción con el período va debajo (p.ficha-sub), fija o calculada
        sub = re.search(r'<p class="ficha-sub"(?: data-t="([^"]+)")?>(.*?)</p>', m.group(3), re.S)
        explorador = "explorador" in m.group(1)
        n += not explorador
        # etapa 37 (orden de prioridad del autor: la pregunta, el dato y después la interpretación): el texto va después del gráfico, salvo
        # en las fichas de suicidio, que lo ponen en contexto antes, y en las anchas, cuyo gráfico es una lista larga
        if "herramienta" not in b["clases"] and "ancha" not in m.group(1) and m.group(2) not in TEXTO_ANTES and kl:
            assert 0 <= m.group(3).find('class="grafico') < kl.start(), f"{m.group(2)}: el texto (p.lead) va después del gráfico"
        # la fuente del pie ("Fuente: ..." o "Fuentes: ..."), para la respuesta rápida del buscador (26 de octubre de 2026)
        fu = re.search(r'<div class="pie"><span>(Fuentes?: .*?)</span>', m.group(3), re.S)
        # [id, sección, título fijo, clave del título calculado, clave del texto, explorador, después de las líneas de ayuda,
        #  descripción fija, clave de la descripción calculada, fuente]
        FICHAS.append([m.group(2), b["id"], texto(h3.group(2)) if h3 else "", kt.group(1) if kt else "", kl.group(1) if kl else "",
                       int(explorador), int(0 <= ayuda < m.start()), texto(sub.group(2)) if sub else "", (sub.group(1) or "") if sub else "",
                       texto(fu.group(1)) if fu else ""])
    # [id, título, pregunta, texto de entrada, herramienta, fichas, artículos, pregunta corta para la tarjeta de la portada]
    SECCIONES.append([b["id"], titulo, texto(preg.group(2)) if preg else "", texto(intro.group(1)) if intro else "",
                      int("herramienta" in b["clases"]), n, len(re.findall(r'<article class="nota"', h)),
                      html.unescape(preg.group(1)) if preg and preg.group(1) else ""])
# las cifras de la portada van escritas desde el principio (etapa 13): si las pusiera solo datina.js, la portada saltaría al llegar
_estado = '<p class="estado" id="estado"></p>'
assert base.count(_estado) == 1
base = base.replace(_estado, f'<p class="estado" id="estado"><span>{sum(1 for f in FICHAS if not f[5])} fichas</span> <span>24 jurisdicciones</span> '
                             f'<span>{len(NOTAS)} artículos</span></p>')
# Grupos y categorías (etapa 36, pedido del autor del 7 de octubre de 2026: "empezá a unificar, tipo energía es la categoría general de
# petróleo y gas", y sus respuestas: categorías con subsecciones, los grupos de su mensaje). Cuatro grupos, como en la portada ("Explorá la
# Argentina por tema"). Un elemento de un grupo es una sección o una categoría: un nombre y sus secciones, la primera
# es su página de entrada. Cada sección conserva su página y su dirección. De acá salen el menú "Temas", la fila del celular, las
# migas, la fila de cada categoría, el mapa del pie, el recorrido de "Seguí explorando" y los grupos de la portada
# Fase 2 (respuestas del autor del 23 de octubre de 2026): Personas pasa a llamarse Personas y bienestar, Turismo pasa a Trabajo y economía
# (mide una actividad económica) y Curiosidades a Historias con datos (MENUS, abajo). Cuentas públicas se queda donde está.
# Desde la etapa 6 del plan de mejora (decisión del autor del 27 de octubre de 2026) el Diagnóstico educativo va en la categoría Educación
GRUPOS = [
    ("personas", "Personas y bienestar", [("Población", ["poblacion", "migraciones"]), "salud", ("Educación", ["educacion", "diagnostico"]), "pobreza"]),
    # Sector externo, desde el 11 de octubre de 2026 (pedido del autor: "meté una nueva categoría en trabajo y economía que se llame sector externo")
    ("economia", "Trabajo y economía", ["trabajo", ("Economía", ["economia", "empresas", "construccion", "gobierno"]), "externo", "turismo"]),
    # Historia de los gobiernos cuelga de Instituciones políticas (decisión del autor del 23 de diciembre de 2026), como el Diagnóstico de Educación
    ("estado", "Estado y sociedad", [("Instituciones políticas", ["politica", "gobiernos"]), "justicia", "seguridad"]),
    ("territorio", "Territorio y recursos", [("Energía", ["energia", "petroleo"]), "movilidad", "naturaleza"]),
    # Cultura y deportes, desde el 12 de diciembre de 2026 (pedido del autor: Deportes como quinto grupo de Temas, con lugar para otros temas
    # culturales). Por ahora, Deportes con los Juegos Olímpicos (docs/roadmap/DEPORTES.md)
    ("cultura", "Cultura y deportes", ["deportes"]),
]
# La pregunta corta de cada tema (data-corta en la plantilla) va debajo de su nombre en el menú Temas y en la portada. Desde el 2 de enero de 2027
# (pedido del autor: "con algún hook, pero describiendo en términos generales qué se encuentra uno ahí") empieza por lo que se pregunta quien entra y
# junta dos o tres cosas distintas de la página, sin repetir el nombre del tema. Acá va qué ficha contesta cada parte, en su orden. Si una ficha se va,
# si la pregunta suma una parte sin ficha o si pasa de 60 letras (más no entran en dos renglones del menú), el armado frena
CONTESTAN = {
    "poblacion": ["f-nacimientos", "f-estado-conyugal", "f-poblacion-proy"], "salud": ["f-esperanza", "f-causas-ranking", "f-medicos"],
    "educacion": ["f-aprender", "f-salario-docente"], "pobreza": ["f-pobreza-ninez", "f-censo"],
    "trabajo": ["f-empleo", "f-salarios", "f-informalidad"], "economia": ["f-salario-minimo", "f-inflacion-rubros", "f-emae"],
    "externo": ["f-exporta-rubros", "f-importaciones", "f-balanza"], "turismo": ["f-receptivo", "f-eti"],
    "politica": ["f-elecciones", "f-votaciones"], "justicia": ["f-jueces-federales", "f-corte-casos"],
    "seguridad": ["f-delitos", "f-carceles"], "energia": ["f-centrales", "f-tarifa-luz", "f-electricidad-provincias"],
    "movilidad": ["f-sube", "f-rutas-nacionales", "f-combustibles"], "naturaleza": ["f-protegida", "f-cobertura-suelo", "f-ant-bases"],
    "deportes": ["f-historial-clasicos", "f-mundiales-instancia"],
}
assert list(CONTESTAN) == [it[1][0] if isinstance(it, tuple) else it for _, _, items in GRUPOS for it in items], "CONTESTAN no tiene los temas de GRUPOS, en su orden"
for _ct_p, _ct_f in CONTESTAN.items():
    _ct_q = next(s[7] for s in SECCIONES if s[0] == _ct_p)
    assert _ct_q and len(_ct_q) <= 60, f"{_ct_p}: la pregunta corta del menú Temas falta o pasa de 60 letras ({len(_ct_q)}): {_ct_q}"
    assert len(re.split(r", | [ye] ", _ct_q)) == len(_ct_f), f"{_ct_p}: cada parte de «{_ct_q}» lleva en CONTESTAN la ficha que la contesta, y hay {len(_ct_f)}"
    assert all(UBIC.get(f) == _ct_p for f in _ct_f), f"{_ct_p}: «{_ct_q}» promete algo que ya no está en la página ({[f for f in _ct_f if UBIC.get(f) != _ct_p]})"
# cuántos grupos de temas hay, en palabras, para los textos que los cuentan ("Los cinco grupos en la portada")
GRUPOS_EN_PALABRAS = {4: "cuatro", 5: "cinco", 6: "seis", 7: "siete"}[len(GRUPOS)]
TODOS_LOS_GRUPOS = f"Los {GRUPOS_EN_PALABRAS} grupos en la portada"
# La barra (Fase 2, respuesta del autor del 23 de octubre de 2026: "Temas, Provincias, Historias, Herramientas"): "Temas" abre los
# grupos de arriba en columnas, como la portada, y los otros menús salen de MENUS. Reemplaza los "4 grupos con menú" y "Más" de la
# etapa 39. Cada menú: id, nombre en la barra, nombre completo (pie, migas y filtros del catálogo), adónde lleva donde no hay menú (el
# Explorador de relaciones) y sus páginas. Una tupla es un subgrupo con su nombre. Las 24 jurisdicciones del menú Provincias (respuesta
# del autor del mismo día) las agrega la barra.
# Menú simplificado (etapa 6 del plan de mejora, decisión del autor del 27 de octubre de 2026): de nueve entradas a cinco, para tres tareas.
# Provincias suma "Ordenar las 24" (antes Tu índice) y Herramientas queda con Cruces y el Catálogo. El Diagnóstico educativo pasa a Educación
# (GRUPOS), el consultor de pobreza se abre desde Pobreza y hogares y el Explorador de relaciones sale del menú: lo enlazan Sobre nosotros,
# el pie y cada tabla del Catálogo. Consultas con IA la ofrecen el Catálogo y la lupa, y sigue en el pie y en la portada (FUERA_DE_MENU)
MENUS = [
    ("provincias", "Provincias", "Provincias", "provincia", ["provincia", "indice", "departamentos"]),
    # Datos destacados estuvo acá del 6 al 28 de noviembre de 2026. Desde el rediseño de la navegación (pedido del autor del 28 de noviembre de 2026:
    # "Datos destacados va con el descubrimiento de datos, no con lo editorial") va al pie del menú Temas (TEMAS_EXTRA, abajo)
    ("historias", "Historias", "Historias con datos", "articulos", ["articulos", "dato-por-dato", "corte-suprema", "curiosidades"]),
    # Elecciones por mesa, desde el 4 de noviembre de 2026 (decisión del autor: en Herramientas, con un enlace desde la ficha de elecciones de Política)
    ("herramientas", "Herramientas", "Herramientas", "./#herr-titulo", ["cruces", "mesas", "rutas", "migracion-interna", "salud-democratica", "mapa-de-creencias", "catalogo"]),
    # Laboratorio, desde el 2 de enero de 2027 (pedido del autor: "habría que crear otra pestaña del menú, como temas, para laboratorio, y cambiar a otro
    # nombre el que es laboratorio ahora"): el laboratorio de problemas, una sola página. El de antes se llama Dato por dato y sigue en Historias
    ("laboratorio", "Laboratorio", "Laboratorio", "laboratorio", ["laboratorio"]),
]
_secs_de = lambda items: [s for it in items for s in (it[1] if isinstance(it, tuple) else [it])]
CATEGORIA = {s: (it[0], it[1]) for _, _, items in GRUPOS for it in items if isinstance(it, tuple) for s in it[1]}
ORDEN_TEMAS = [s for _, _, items in GRUPOS for it in items for s in (it[1] if isinstance(it, tuple) else [it])]
GRUPO_DE = {s: (g, n) for g, n, items in GRUPOS for s in _secs_de(items)}
MENU_DE = {p: (m, completo) for m, _, completo, _, items in MENUS for p in _secs_de(items)}
# las páginas de Temas que no son un tema (rediseño de la navegación, 28 de noviembre de 2026): van al pie del menú Temas, en la lupa con los
# temas, en sus migas como "Temas" y en el pie del sitio, en la columna Datina, con lo que sirve para encontrar datos
TEMAS_EXTRA = ["datos-destacados"]
MENU_DE.update({p: ("temas", "Temas") for p in TEMAS_EXTRA})
# las páginas que no están en ningún menú pero son de uno: van en su columna del pie y en la portada, y de ahí salen sus migas y su grupo
# en la lupa
FUERA_DE_MENU = {"consulta-ia": "herramientas"} if CONSULTA_IA else {}
MENU_DE.update({p: (m, next(completo for x, _, completo, _, _ in MENUS if x == m)) for p, m in FUERA_DE_MENU.items()})
# un tema es una sección que no es herramienta, o una herramienta que va en un tema (el Diagnóstico educativo, en Educación)
_temas = [x[0] for x in SECCIONES if x[0] != "articulos" and (not x[4] or x[0] in ORDEN_TEMAS)]
assert sorted(ORDEN_TEMAS + [p for p in MENU_DE if p in _temas]) == sorted(_temas), \
    f"las secciones y los menús no coinciden: {set(ORDEN_TEMAS + list(MENU_DE)) ^ set(_temas)}"
HERRAMIENTAS = [x[0] for x in SECCIONES if x[4]]
assert set(HERRAMIENTAS) <= set(MENU_DE) | set(ORDEN_TEMAS), f"herramientas sin menú: {set(HERRAMIENTAS) - set(MENU_DE) - set(ORDEN_TEMAS)}"
# las páginas de los menús que arma la plantilla como sección, más Tu provincia y Dato por dato (la otra es la pieza de la Corte Suprema):
# en ese orden van el recorrido y los filtros del catálogo
PAGINAS_MENU = [p for p in _secs_de([it for m in MENUS for it in m[4]]) if p in {x[0] for x in SECCIONES} | {"provincia", "dato-por-dato"}]
# Preguntas de ejemplo (Fase 2, paso 2): tres de la lista de preguntas del buscador (PREG en datina.js), de temas distintos y que no
# repiten los datos destacados. Las ofrece el buscador con el campo vacío y cuando no encuentra nada. Desde el 25 de octubre de 2026
# (pedido del autor) ya no van escritas debajo del buscador de la portada
EJEMPLOS = [("f-combustibles", "¿Cuánto cuesta un litro de nafta?"), ("f-censo", "¿Qué parte de los hogares tiene cloacas?"),
            ("f-glaciares", "¿Qué provincia tiene más glaciares?")]
# las piezas de Dato por dato que viven en dato-por-dato.html (la de la Corte Suprema tiene página propia): su ancla y su título, para el buscador
LAB_PIEZAS_IDX = [(i, texto(t)) for i, t in re.findall(r'<article class="lab-pieza[^"]*" id="(l-[\w-]+)".*?<h2[^>]*>(.*?)</h2>', base, re.S)
                  if i != "l-corte-lab"]
assert LAB_PIEZAS_IDX, "no se encontraron las piezas de Dato por dato para el buscador"
# Los artículos de datina.js (ART_SERIE y ART), en su orden: primero los de series, después los de cruces. De cada uno se leen su id, cada
# cuánto se actualiza (frec) y su bajada (dek). De acá salen la lista de Artículos (abajo) y, desde el 25 de noviembre de 2026 (plan técnico,
# fase 5), lo que la lupa busca de cada artículo, en el índice del sitio: así la lupa no necesita el código de los artículos. Desde el mismo
# día ese código está en su parte de datina.js, scripts/partes/articulos.js, que piden solo las páginas de los artículos (PARTE_EN, abajo)
_JS_ART = (RAIZ / "scripts" / "partes" / "articulos.js").read_text(encoding="utf-8")
bloque_art = lambda ini, fin: _JS_ART[_JS_ART.index(ini):_JS_ART.index(fin, _JS_ART.index(ini))]


def _arts_js(ini, fin):
    trozos = re.split(r'(?=\bid: "a-[\w-]+")', bloque_art(ini, fin))[1:]
    datos = []
    for t in trozos:
        m = [re.search(rf'\b{k}: "((?:[^"\\]|\\.)*)"', t) for k in ("id", "frec", "dek")]
        assert all(m), f"un artículo de datina.js sin id, frec o dek: {t[:60]}"
        datos.append([json.loads(f'"{x.group(1)}"') for x in m])
    return datos


_ARTS_JS = _arts_js("const ART_SERIE = [", "\n}];") + _arts_js("const ART = [", "\n];")
_NOTA_DE = {i: (ico, sec, html.unescape(t)) for i, ico, sec, t in NOTAS}
assert sorted(i for i, *_ in _ARTS_JS) == sorted(_NOTA_DE), "los artículos de datina.js no son los de la plantilla"
# el índice del sitio que lee datina.js. Desde la Fase 2 (paso 3) también lleva el menú de cada página (el buscador agrupa los resultados
# como la barra), las preguntas de ejemplo y las piezas de Dato por dato. Cada artículo: [id, título, ícono, sección, bajada], en el orden de
# la lista de Artículos (la bajada y el orden, desde el 25 de noviembre de 2026: los usa la lupa)
INDICE = {"prov_pag": PAG_PROV, "secciones": SECCIONES, "fichas": FICHAS, "articulos": [[i, _NOTA_DE[i][2], *_NOTA_DE[i][:2], dek] for i, _, dek in _ARTS_JS], "ubic": UBIC,
          "grupos": [[g, n, [list(it) if isinstance(it, tuple) else it for it in items]] for g, n, items in GRUPOS],
          "cat": {s: subs[0] for s, (_, subs) in CATEGORIA.items()},
          "menu": {p: m for p, (m, _) in MENU_DE.items()}, "ejemplos": [list(x) for x in EJEMPLOS], "lab": [list(x) for x in LAB_PIEZAS_IDX]}
# Fichas unidas (plan de mejora, R7, decisión del autor del 28 de octubre de 2026: once pares de fichas casi iguales pasan a ser una ficha
# con vistas): la ficha que se fue y la que quedó. datina.js manda la dirección vieja (energia.html#f-actividad) a la nueva, en esa página
# o en otra. La que se fue no puede seguir en la plantilla, y la que quedó tiene que estar
FICHAS_UNIDAS = {"f-actividad": "f-hogares", "f-mapa-pozos": "f-pozos", "f-pozos-terminados": "f-fracturas",
                 "f-reservas-netas": "f-reservas-bcra", "f-sube-modos": "f-sube", "f-visitas-parque": "f-visitas",
                 "f-jubilaciones": "f-envejecimiento", "f-trabajadores": "f-empleo-construccion",
                 "f-votaciones-espacios": "f-votaciones", "f-apoyo": "f-voto-provincia", "f-transferencias": "f-atn"}
for _vieja, _nueva in FICHAS_UNIDAS.items():
    assert _vieja not in UBIC, f"{_vieja}: la ficha unida a {_nueva} sigue en la plantilla"
    assert UBIC.get(_nueva), f"{_vieja}: la ficha que la reemplaza ({_nueva}) no está en la plantilla"
INDICE["alias"] = FICHAS_UNIDAS
# con las consultas con IA prendidas, el buscador ofrece llevar lo escrito a la página de las consultas (datina.js, buscar)
if CONSULTA_IA:
    INDICE["ia"] = 1

# ---------- datos ----------
# Las tablas mas pesadas, que usan pocas fichas, van en archivos aparte que el navegador baja solo al abrir esas fichas.
# fichas.js lleva la huella de cada una para que el navegador no use una version vieja.
DIFERIDAS = ["presion_tributaria_serie", "antartida_instalaciones", "antartida_bases", "antartida_paises", "antartida_reclamos", "antartida_tratado", "antartida_tratado_serie", "antartida_zonas_paises",
             "antartida_temperatura", "antartida_hielo", "antartida_turismo", "antartida_presupuesto", "elecciones_presidenciales", "anios_congreso", "transferencias_provincias", "piramide_poblacion", "apoyo_gobierno_provincias", "aprender_departamentos", "privadas_aprender_departamentos",
             "hidrocarburos_mensual", "vivienda_departamentos", "isac_mensual", "costo_construccion",
             "empleo_construccion_serie", "pozos_no_convencionales", "areas_produccion", "centrales",
             "gas_usuario_serie", "gas_usuario_mensual", "areas_serie", "combustibles_mensual", "electricidad_serie", "electricidad_mensual",
             "dolar_inversion_trimestral", "compras_dolares_anual", "salarios_serie", "salario_docente_serie", "canasta_crianza", "mayoristas_mensual", "comercio_rubro_pais", "comercio_valor_kilo", "produccion_mensual", "comercio_socios_historia", "inversion_educativa_serie",
             "seguridad_serie_prov", "turismo_dolar_mensual", "nafta_dolares_mensual", "nafta_dolares_anual", "nombres_serie",
             "exportaciones_dolar_trimestral", "exportaciones_cantidades_anual",
             "inflacion_mensual", "inflacion_detalle", "transito_pais", "mujeres_congreso", "tarifa_luz", "canasta_mensual", "salario_minimo_canasta", "salario_real_mensual", "actividad_mensual",
             "nacidos_otro_pais_paises", "radicaciones_nacionalidad", "argentinos_exterior_destinos",
             "migraciones_departamentos", "soja_departamentos", "emisiones_provincias_serie", "supermercados_mensual", "corte_jueces", "corte_composicion", "corte_presidentes", "bcra_variables",
             # D2 del plan de mejora (28 de octubre de 2026): las tablas más pesadas que solo usa el dibujo de su ficha
             "exportaciones_destinos", "reservas_netas", "combustibles_anual", "confianza_consumidor", "expectativas_inflacion", "confianza_gobierno",
             # D2, segunda parte (4 de noviembre de 2026): más tablas que solo usa su ficha o el perfil de una provincia. nombres_top y censos_provincias no
             # pueden pasar: el texto de un artículo o una parte del perfil las leen apenas carga la página
             "puestos_provincias", "reservas_bcra", "riesgo_pais", "voto_legisladores_y_provincia", "dengue_provincias", "inflacion_personal",
             "empresas_tamano_sector", "empleadores_pais", "bcra_variables_lista", "congreso_composicion", "justicia_provincias", "ingresos_aglomerados",
             "mortalidad_infantil_causas", "divorcios_matrimonios", "divorcios_provincias", "divorcios_jurisdicciones", "divorcios_duracion", "estado_conyugal_serie", "estado_conyugal_aglomerados",
             "hijos_padres_separados", "vial_red", "vial_historia", "vial_rutas", "vial_provincias", "trenes_vias", "trenes_vias_provincias", "trenes_pasajeros", "trenes_cargas",
             "trenes_operadores", "grandes_empresas", "empresas_lideres", "deuda_provincias", "informalidad_aglomerados", "informalidad_grupos", "empleo_puestos", "empleo_registrado_modalidad", "cobertura_tipo_provincias",
             "empleo_mujeres_departamentos", "empleo_mujeres_provincias", "empleo_mujeres_edad",
             "maddison_argentina", "maddison_paises", "maddison_crisis", "maddison_periodos", "maddison_fuentes",
             # el capítulo "De qué se muere" de Salud (7 de diciembre de 2026): solo las usan sus fichas
             "causas_muerte_ranking", "causas_muerte_serie", "causas_muerte_edades", "causas_poco_precisas_provincias", "causas_poco_precisas_pais",
             "defunciones_1914", "mortalidad_historica",
             # Deportes (13 de diciembre de 2026): los deportistas con más medallas y las tablas de la Selección, que solo usan sus fichas
             "olimpicos_medallistas", "futbol_mundiales", "futbol_mundiales_goleadores", "futbol_mundiales_goles", "futbol_seleccion_rivales",
             "futbol_seleccion_partidos", "futbol_mundiales_asistencias",
             # las candidatas a mejor deportista argentina (20 de diciembre de 2026), que solo usa su ficha
             "deportistas_candidatas", "deportistas_marcas",
             # los títulos de Primera de cada club (13 de diciembre de 2026), que solo usan sus fichas
             "futbol_titulos", "futbol_titulos_clubes", "futbol_titulos_decadas",
             # la temporada de la Liga Profesional (13 de diciembre de 2026), que solo usan sus fichas
             "futbol_temporada_tabla", "futbol_temporada_evolucion", "futbol_temporada_goleadores", "futbol_temporada_partidos",
             "futbol_temporada_zonas"]
D = json.loads((FICHAS_JSON).read_text(encoding="utf-8"))
D["diferidas"] = {}
for nombre in DIFERIDAS:
    filas = D["datos"].pop(nombre)
    assert isinstance(filas, list), nombre
    # en columnas, con cada nombre una sola vez (etapa 19): pesa bastante menos que una lista de objetos, y datina.js vuelve a armar
    # los objetos al cargarla (deColumnas)
    cols = list(dict.fromkeys(k for f in filas for k in f))
    t = json.dumps({"c": cols, "f": [[f.get(k) for k in cols] for f in filas]}, ensure_ascii=False, separators=(",", ":"))
    (SITIO / "datos" / f"{nombre}.json").write_text(t, encoding="utf-8", newline="\n")
    D["diferidas"][nombre] = huella(t)
D["indice"] = INDICE
datos = "window.DATINA=" + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n"
(SITIO / "datos" / "fichas.js").write_text(datos, encoding="utf-8", newline="\n")

# Calendario de próximos datos (F5 del plan de mejora): los informes del INDEC que alimentan fichas (calendario_indec, de 02) también como
# archivo .ics para sumar a un calendario. Cada informe es un evento de media hora a las 16:00 de la Argentina, escrito en UTC (19:00: el país no
# cambia la hora), así no hace falta describir la zona horaria. El archivo sale igual en cada armado: la marca de tiempo de cada evento es el día
# de la última actualización de los datos y su identificador, una huella de la fecha y el título. Va en CRLF, como pide el formato (RFC 5545):
# .gitattributes lo saca de la regla de LF de sitio/
def _ics_texto(t):
    return t.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")
def _ics_linea(l):
    # las líneas de más de 75 bytes se parten y la continuación empieza con un espacio, sin cortar una letra por la mitad
    b, partes = l.encode("utf-8"), []
    while len(b) > 75:
        k = 75 if not partes else 74
        while b[k] & 0xC0 == 0x80:
            k -= 1
        partes.append(b[:k].decode("utf-8"))
        b = b[k:]
    return "\r\n ".join(partes + [b.decode("utf-8")])
if "calendario_indec" in D["datos"]:
    _ics_url = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8"))["url"].rstrip("/")
    _ics_tit = {f[0]: f[2] for f in FICHAS}
    _ics_d, _ics_m, _ics_a = RESUMEN["actualizado"].split("/")
    _ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Datina//Calendario de datos del INDEC//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
            "X-WR-CALNAME:Datina: próximos datos del INDEC"]
    for _c in D["datos"]["calendario_indec"]:
        assert _c["ficha"] in UBIC and _c["ficha"] in _ics_tit, f"calendario del INDEC: la ficha {_c['ficha']} no está en la plantilla"
        _pg = UBIC[_c["ficha"]]
        _dir = f"{_ics_url}/{'' if _pg == 'inicio' else _pg}#{_c['ficha']}"
        _h, _mi = (int(x) for x in _c["hora"].split(":"))
        _ini = datetime.datetime.strptime(_c["fecha"], "%Y-%m-%d").replace(hour=_h, minute=_mi) + datetime.timedelta(hours=3)
        _ics += ["BEGIN:VEVENT", f"UID:{huella(_c['fecha'] + _c['informe'])}@datina", f"DTSTAMP:{_ics_a}{_ics_m}{_ics_d}T000000Z",
                 f"DTSTART:{_ini:%Y%m%dT%H%M%SZ}", f"DTEND:{_ini + datetime.timedelta(minutes=30):%Y%m%dT%H%M%SZ}",
                 "SUMMARY:" + _ics_texto(f"INDEC: {_c['informe']}"),
                 "DESCRIPTION:" + _ics_texto(f"El INDEC publica este informe a las {_c['hora']}. Datina lo suma en su actualización siguiente (los días 5, 15 y 23). "
                                             f"En Datina: {_ics_tit[_c['ficha']]} {_dir}"),
                 f"URL:{_dir}", "END:VEVENT"]
    _ics.append("END:VCALENDAR")
    (SITIO / "datos" / "calendario_indec.ics").write_bytes(("\r\n".join(_ics_linea(l) for l in _ics) + "\r\n").encode("utf-8"))

# Iconos isometricos propios (los genera scripts/iconos_isometricos.py en datos/manual/iconos_iso): trazo y tono de cada uno
DIR_ICONOS = RAIZ / "datos" / "manual" / "iconos_iso"
TONOS = json.loads((DIR_ICONOS / "tonos.json").read_text(encoding="utf-8"))
ICONOS = {n: {"t": tono, "d": re.sub(r"^<svg[^>]*>|</svg>\s*$", "", (DIR_ICONOS / f"{n}.svg").read_text(encoding="utf-8").strip())}
          for n, tono in TONOS.items()}

# Diseño y comportamiento: un solo archivo de cada uno para todas las paginas, que el navegador guarda despues de la primera visita
css = (RAIZ / "scripts" / "datina.css").read_text(encoding="utf-8")
js = (RAIZ / "scripts" / "datina.js").read_text(encoding="utf-8")
# Ninguna clave repetida en los objetos principales de datina.js (etapa 25): en un objeto de JavaScript la segunda pisa a la primera sin aviso.
# Se miran las claves que abren cada línea con dos espacios de sangría en el objeto y en los Object.assign que lo completan, que es como se
# escriben, y las que se asignan sueltas más abajo (DIB.congreso = ..., TX["vprov"] = ...). Desde la fase 5 del plan técnico (25 de noviembre
# de 2026) también las que se asignan en las partes de una sola página (scripts/partes/*.js), con o sin sangría, porque ahí muchas van dentro
# de un if o una función: una clave de una parte que repite una del núcleo, o de otra parte, también frena el armado. Desde el paso de los
# textos y los gráficos de cada sección (25 de noviembre de 2026) las partes llevan también propiedades de esos objetos dentro de un
# Object.assign(DIB, {...}) o de LEAD, y los textos de TX dentro de textosParte({...}): se miran como los del núcleo. En el núcleo
# se mira también el objeto de DIB (const DIB = protegerDib({...})), porque ya no queda ningún Object.assign(DIB, {...})
_JS_PARTES = [(f.name, f.read_text(encoding="utf-8")) for f in sorted((RAIZ / "scripts" / "partes").glob("*.js"))]
for _obj in ("LEAD", "TX", "DIB", "CLAVE", "EXTRA", "EN_CIFRAS", "SERIE_CIFRA"):
    _bl = [m.group(1) for m in re.finditer(r"\n(?:const " + _obj + r" = (?:protegerDib\()?|Object\.assign\(" + _obj + r", )\{\n(.*?)\n\}\)?;?\n", js, re.S)]
    assert _bl, f"no se encontró {_obj} en datina.js"
    _cl = [a or b for b_ in _bl for a, b in re.findall(r'^  (?:"([^"]+)"|([\w$]+)):', b_, re.M)]
    _cl += [a or b for a, b in re.findall(r"^" + _obj + r'(?:\["([^"]+)"\]|\.([\w$]+)) = ', js, re.M)]
    _cl += [a or b for _, _t in _JS_PARTES for a, b in re.findall(r"^[ \t]*" + _obj + r'(?:\["([^"]+)"\]|\.([\w$]+)) = ', _t, re.M)]
    _cl += [a or b for _, _t in _JS_PARTES
            for m in re.finditer(r"\n(?:Object\.assign\(" + _obj + r", " + (r"|textosParte\(" if _obj == "TX" else "") + r")\{\n(.*?)\n\}\);\n", _t, re.S)
            for a, b in re.findall(r'^  (?:"([^"]+)"|([\w$]+)):', m.group(1), re.M)]
    _rep = sorted({c for c in _cl if _cl.count(c) > 1})
    assert not _rep, f"claves repetidas en {_obj} de datina.js y sus partes: {_rep}"
# ícono de cada página: la grilla de secciones de la portada (datina.js) y el final de página ("Seguí explorando")
SEC_ICONO = {"articulos": "periodico", "provincia": "pin", "trabajo": "maletin", "empresas": "tienda", "pobreza": "casa", "salud": "botiquin",
             "educacion": "birrete", "poblacion": "personas", "politica": "congreso", "justicia": "balanza", "movilidad": "colectivo", "construccion": "grua", "energia": "rayo", "petroleo": "ciguena", "seguridad": "escudo", "economia": "carrito", "migraciones": "globo", "gobierno": "mastil", "externo": "buque", "turismo": "valija", "deportes": "podio",
             "naturaleza": "andes", "curiosidades": "mate", "cruces": "dispersion", "indice": "podio", "departamentos": "mosaico",
             "diagnostico": "portapapeles", "catalogo": "planilla", "dato-por-dato": "mosaico", "mesas": "urna", "rutas": "buque", "migracion-interna": "valija", "salud-democratica": "congreso", "mapa-de-creencias": "personas", "gobiernos": "mastil", "datos-destacados": "mosaico", "laboratorio": "matraz"} | ({"consulta-ia": "dialogo"} if CONSULTA_IA else {})
SEC_ICONO.update({i: ico for i, ico, _, _ in NOTAS})
SEC_ICONO.update({i: ico for i, ico, _, _ in PIEZAS})
assert set(SEC_ICONO.values()) <= set(ICONOS), set(SEC_ICONO.values()) - set(ICONOS)
import relaciones  # noqa: E402
# Los resultados oficiales de Elecciones por mesa por jurisdicción (15 de noviembre de 2026, plan técnico, punto 6): cinco tablas en
# sitio/datos/ que salen de sitio/datos/mesas/, para el Catálogo, el MCP y la API de datos. Solo lo oficial: ver elecciones_oficiales.py
import elecciones_oficiales  # noqa: E402
_eo = elecciones_oficiales.escribir()
# las efemérides del zócalo de la portada y el libro de la Constitución (31 de diciembre de 2026): docs/roadmap/EFEMERIDES.md y CONSTITUCION.md
import efemerides_sitio  # noqa: E402
import constitucion_sitio  # noqa: E402
with open(RAIZ / "datos" / "manual" / "gobiernos" / "gobiernos.csv", encoding="utf-8", newline="") as _f:
    print(f"Efemérides: {efemerides_sitio.escribir({x['id'] for x in csv.DictReader(_f)})}")
print(f"Constitución: {constitucion_sitio.escribir()} versiones")
print("Elecciones oficiales por jurisdicción: " + ", ".join(f"{t.removeprefix('elecciones_oficiales_')} {n}" for t, n in _eo.items()) + " filas")
# Catálogo de datos (11 de octubre de 2026, propuesta aprobada por el autor): la lista de tablas con sus filtros la arma scripts/catalogo.py.
# Si una tabla publicada no tiene dónde se usa o una evidencia de datos/manual/catalogo.json no está en el código, el sitio no se arma.
# Va acá, antes de escribir datina.js, porque el botón "En el catálogo" del pie de cada ficha (pedido del autor del 11 de octubre) solo
# aparece si la tabla de la ficha está en el catálogo (las de suicidio no están)
import catalogo  # noqa: E402
# los filtros por tema del catálogo siguen la barra: los cuatro grupos de Temas y después Provincias, Historias con datos y Herramientas
_menus_catalogo = [(m, completo, [p for p in _secs_de(items) if p in PAGINAS_MENU]) for m, _, completo, _, items in MENUS]
_meta_tablas = []
_catalogo, _cat_err = catalogo.armar(plantilla, SECCIONES, UBIC, GRUPOS + _menus_catalogo, indice=_meta_tablas, ia=CONSULTA_IA)
if _cat_err:
    sys.exit("El catálogo de datos tiene problemas: el sitio no se armó.\n" + "\n".join(_cat_err))
# el índice de Consultas con IA lleva lo mismo que antes: sin los organismos ni el origen de cada tabla, que suma catalogo.json
_indice_ia = [{k: v for k, v in t.items() if k not in ("organismos", "origen", "anio_desde", "anio_hasta")} for t in _meta_tablas] if CONSULTA_IA else None


def direccion_ficha(r, tabla):
    """La dirección de la ficha, el artículo o la pieza de una tabla del Catálogo ("#f-empleo" -> "trabajo#f-empleo", sin el .html desde el 16 de noviembre de 2026)."""
    p = UBIC.get(r[1:], "") if r.startswith("#") else r.removesuffix(".html")
    assert p, f"no se sabe en qué página está {r} ({tabla})"
    return (p if p != "inicio" else "./") + (f"#{r[1:]}" if r.startswith("#") and r[1:] != p else "")


# Las tablas sensibles (decisión 5 del autor del 11 de noviembre de 2026, docs/roadmap/PLAN_TECNICO.md): las que hablan de suicidio, también
# la de muertes violentas, que los cuenta junto con los homicidios (CLAUDE.md, "Temas sensibles"). Quedan fuera del índice de Consultas con
# IA, de los Dataset de schema.org y de llms.txt: una sola regla para todo lo público
def tabla_sensible(t):
    return re.search(r"suicid|autoinflig|autolesi", f'{t["tabla"]} {t["titulo"]} {t["descripcion"]}', re.I) is not None


# las tablas que no tienen la licencia de Datina: su licencia y la página de sus condiciones (ver los metadatos de abajo). Quedan fuera de los
# Dataset, de llms.txt, del MCP y de la API. Las listas de COMNAP, y desde el 28 de noviembre de 2026 las de Salud democrática: V-Dem tiene su
# propia licencia (CC BY-SA 4.0) y las tres encuestas se publican como agregados, con la cita que pide cada una, no con la licencia de Datina
_LIC_ENCUESTAS = ("Porcentajes calculados por Datina con los microdatos de Latinobarómetro, LAPOP (Vanderbilt University) y Pew Research Center "
                  "(bases de la ARDA), que se rigen por las condiciones de cada uno: citar la fuente y no redistribuir los microdatos. Pew Research "
                  "Center bears no responsibility for the analyses or interpretations of the data presented here")
TABLAS_SIN_LICENCIA_DATINA = {
    **{t: ("Los datos de las instalaciones son de COMNAP y se pueden usar con fines educativos y sin fines comerciales, citando a COMNAP. Lo que "
           "suma Datina tiene licencia Creative Commons Atribución 4.0", "https://www.comnap.aq/antarctic-facilities-information")
       for t in ("antartida_instalaciones", "antartida_paises", "antartida_bases")},
    "salud_democratica_vdem": ("Datos de V-Dem (Varieties of Democracy), versión 16, con licencia Creative Commons Atribución-CompartirIgual 4.0 "
                               "(CC BY-SA 4.0), citando a V-Dem", "https://v-dem.net/data/the-v-dem-dataset/"),
    **{t: (_LIC_ENCUESTAS, "https://www.latinobarometro.org/") for t in ("salud_democratica_encuestas", "salud_democratica_zonas", "salud_democratica_regiones")},
    # Mapa de creencias (29 de noviembre de 2026): las mismas encuestas, con las cifras publicadas del CEIL-CONICET (CC BY-NC-SA 4.0)
    **{t: (_LIC_ENCUESTAS + ". Las cifras del CEIL-CONICET son las publicadas en Sociedad y Religión, con licencia Creative Commons "
           "Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0)", "https://www.latinobarometro.org/")
       for t in ("mapa_creencias_encuestas", "mapa_creencias_zonas", "mapa_creencias_regiones")},
    "mapa_creencias_conicet": ("Cifras publicadas por el CEIL-CONICET (Mallimaci, Esquivel y Giménez Béliveau, 2020, Sociedad y Religión), con "
                               "licencia Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0), citando a sus autores",
                               "https://www.redalyc.org/journal/3872/387266813004/387266813004.pdf"),
    "mapa_creencias_libertad": ("Datos de V-Dem (Varieties of Democracy), versión 16, con licencia Creative Commons Atribución-CompartirIgual 4.0 "
                                "(CC BY-SA 4.0), citando a V-Dem. Los dos índices de restricciones a la religión son cifras publicadas por Pew "
                                "Research Center, citadas como extracto", "https://v-dem.net/data/the-v-dem-dataset/"),
    # De qué se muere (7 de diciembre de 2026, decisión del autor: la base de la OMS como excepción declarada, fuera de la API, los Dataset y
    # llms.txt): las dos tablas que llevan años de la OMS (1979 a 2004) y las cifras publicadas de la historia larga, citadas como extracto
    **{t: ("Los años 1979 a 2004 son de la Base de Mortalidad de la Organización Mundial de la Salud (WHO Mortality Database), con lo que la "
           "DEIS le informa, y se pueden usar sin fines comerciales citando a la OMS. Desde 2005, defunciones de la DEIS, Ministerio de Salud. Lo "
           "que suma Datina tiene licencia Creative Commons Atribución 4.0", "https://www.who.int/data/data-collection-tools/who-mortality-database")
       for t in ("causas_muerte_serie", "causas_poco_precisas_pais")},
    # Deportes (12 de diciembre de 2026): Olympedia no publica una licencia. Sus datos se citan con su enlace, como los de COMNAP, y quedan
    # fuera de la API, los Dataset y llms.txt
    **{t: ("Datos de Olympedia (OlyMADMen), la base histórica de los Juegos Olímpicos, que no publica una licencia: se citan con su enlace. "
           "Lo que suma Datina tiene licencia Creative Commons Atribución 4.0", "https://www.olympedia.org/countries/ARG")
       for t in ("olimpicos_ediciones", "olimpicos_medallas", "olimpicos_deportes", "olimpicos_medallistas")},
    # las candidatas a mejor deportista argentina (20 de diciembre de 2026): cifras reunidas a mano de fuentes distintas, cada una con su
    # enlace, y las medallas de Olympedia. Fuera de la API, los Dataset y llms.txt, como Olympedia
    **{t: ("Cifras reunidas por Datina de las fuentes que cita cada fila (federaciones, Fundación Konex, Guinness World Records y la prensa) "
           "y medallas de Olympedia (OlyMADMen), que no publica una licencia: se citan con su enlace. Lo que suma Datina tiene licencia "
           "Creative Commons Atribución 4.0", "https://www.olympedia.org/countries/ARG")
       for t in ("deportistas_candidatas", "deportistas_marcas")},
    # las asistencias de la Selección en los Mundiales (18 de diciembre de 2026): los datos de Opta que publica Sporting Life, sin una licencia
    # declarada. Fuera de la API, los Dataset y llms.txt, como Olympedia. Los goles, en otra tabla, siguen siendo de uso libre
    "futbol_mundiales_asistencias": ("Asistencias registradas por Opta que publica Sporting Life, que no publica una licencia: se citan con su enlace. "
                                     "Lo que suma Datina tiene licencia Creative Commons Atribución 4.0", "https://www.sportinglife.com/football"),
    # los títulos de Primera de cada club (13 de diciembre de 2026): la lista de la AFA comparada con la de la RSSSF, que se puede copiar
    # citando a sus autores pero se reserva los demás derechos. Fuera de la API, los Dataset y llms.txt, como Olympedia
    **{t: ("Lista de campeones de Primera División de la AFA, comparada con la de la RSSSF (Osvaldo José Gorgazzi y Héctor Villa Martínez), "
           "que se puede copiar citando a sus autores. Lo que suma Datina tiene licencia Creative Commons Atribución 4.0",
           "https://www.rsssf.org/tablesa/argchamp.html")
       for t in ("futbol_titulos", "futbol_titulos_clubes", "futbol_titulos_decadas")},
    # la temporada de la Liga Profesional (13 de diciembre de 2026): los resultados de la API de ESPN, que no publica una licencia. Fuera
    # de la API, los Dataset y llms.txt, como Olympedia
    **{t: ("Resultados y goles de la Liga Profesional de Fútbol que publica ESPN, que no publica una licencia: se citan con su enlace. Lo "
           "que suma Datina tiene licencia Creative Commons Atribución 4.0", "https://www.espn.com.ar/futbol/posiciones/_/liga/arg.1")
       for t in ("futbol_temporada_tabla", "futbol_temporada_evolucion", "futbol_temporada_goleadores", "futbol_temporada_partidos",
                 "futbol_temporada_zonas")},
    # el historial entre clubes (14 de diciembre de 2026): los partidos de Primera transcriptos de las temporadas de la RSSSF, que se pueden
    # copiar citando a sus autores pero se reservan los demás derechos. Fuera de la API, los Dataset y llms.txt, como los títulos
    **{t: ("Partidos de Primera División transcriptos de las temporadas de la Argentina de la RSSSF (Rec.Sport.Soccer Statistics Foundation), "
           "que se pueden copiar citando a sus autores. Lo que suma Datina tiene licencia Creative Commons Atribución 4.0",
           "https://www.rsssf.org/tablesa/argchamp.html")
       for t in ("futbol_historial_partidos", "futbol_historial_series")},
    "mortalidad_historica": ("Cifras publicadas por C. Grushka (2014, Revista Latinoamericana de Población) y por M. Accinelli y M. Müller "
                             "(Notas de Población, CELADE), citadas como extracto con su obra y su página", "https://www.redalyc.org/pdf/3238/323835583005.pdf"),
}
# Catálogo único (plan técnico, fase 2, 13 de noviembre de 2026): sitio/datos/catalogo.json, con una entrada por tabla del Catálogo: qué mide,
# de dónde sale (los organismos y cada archivo, con el día en que se bajó o se armó), cada cuánto se actualiza, la cobertura, el período,
# las columnas, la licencia, la ficha y si es sensible. De ahí salen el .metadata.json de cada tabla, los Dataset de schema.org y llms.txt,
# y saldrán el MCP y la API (fase 3), que dejan afuera lo sensible y lo que no tiene la licencia de Datina
_URL_SITIO = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8"))["url"].rstrip("/")
LICENCIA = ("Creative Commons Atribución 4.0 (CC BY 4.0): se puede copiar y adaptar, también con fines comerciales, citando a Datina y a "
            "la fuente de cada dato. Los datos de base son de cada organismo y se rigen por sus condiciones")
LICENCIA_URL = "https://creativecommons.org/licenses/by/4.0/deed.es"
CATALOGO = []
for _t in _meta_tablas:
    _d = direccion_ficha(_t["ref"], _t["tabla"])
    _ficha = _URL_SITIO + "/" + ("" if _d == "./" else _d)
    _c = {"tabla": _t["tabla"], "csv": f"{_URL_SITIO}/datos/{_t['tabla']}.csv", "metadatos": f"{_URL_SITIO}/datos/{_t['tabla']}.metadata.json",
          "titulo": _t["titulo"], "descripcion": _t["descripcion"], "seccion": _t["seccion"], "ficha": _ficha, "fuente": _t["fuente"],
          "organismos": _t["organismos"], "actualizacion": _t["actualizacion"], "cobertura": _t["cobertura"], "periodo": _t["periodo"],
          "anio_desde": _t["anio_desde"], "anio_hasta": _t["anio_hasta"], "filas": _t["filas"], "columnas": [{"nombre": c, "tipo": ti, "valores": v} for c, ti, v in _t["columnas"]], "unidades": _t["unidades"],
          "como_se_calcula": _t["nota"], "origen": _t["origen"], "sensible": tabla_sensible(_t), "licencia": LICENCIA, "licencia_url": LICENCIA_URL,
          "uso_libre": True,
          # F2 (plan de mejora, 31 de octubre de 2026): la cita que propone "Usar los datos", con el año y el día de la consulta para completar
          "como_citar": f"Datina (año de la consulta). {_t['titulo']}{'' if _t['titulo'].endswith(('?', '.')) else '.'} Con datos de "
                        f"{_t['fuente'].rstrip('.')}. {_ficha}. Consultado el día de la consulta."}
    # la licencia de los datos de base gana sobre la licencia general
    if _t["tabla"] in TABLAS_SIN_LICENCIA_DATINA:
        _lic, _lic_url = TABLAS_SIN_LICENCIA_DATINA[_t["tabla"]]
        _c.update({"licencia": _lic, "licencia_datos_de_base": _lic_url, "uso_libre": False})
    CATALOGO.append(_c)
(SITIO / "datos" / "catalogo.json").write_text(json.dumps(
    {"sitio": _URL_SITIO, "datos_actualizados": RESUMEN["actualizado"], "licencia": LICENCIA, "licencia_url": LICENCIA_URL,
     "tabla_completa": f"{_URL_SITIO}/datos/tabla_larga.csv",
     "campos": {"anio_desde": "primer y último año con datos (\"anio_hasta\"), de la tabla o, si no tiene una columna de período, de su descripción",
                "origen": "los archivos de los que sale la tabla: \"descargado\" es el día de la última descarga que anduvo (null si no se sabe), "
                          "\"ultimo_intento\" y \"estado\" los de la última actualización (si falló, la tabla usa el archivo anterior), y \"armado\" "
                          "el día en que se armó por última vez un archivo hecho a mano o una sola vez",
                "sensible": "habla de suicidio (CLAUDE.md, \"Temas sensibles\"): no va en los Dataset, en llms.txt ni en Consultas con IA",
                "uso_libre": "false si los datos de base no tienen la licencia de Datina (ver \"licencia\")"},
     "tablas": CATALOGO}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
# el índice chico de la API y el MCP (plan técnico, fase 3, 14 de noviembre de 2026, functions/_datos/datos.mjs): solo las tablas que se
# ofrecen (ni sensibles ni sin la licencia de Datina) y lo que hace falta para buscarlas. Leer el catálogo entero en cada pedido gastaba la mitad
# de los 10 ms de procesador que Cloudflare da a cada uno. Para describir una tabla, la función lee su .metadata.json
# el texto donde se busca, sin tildes ni mayúsculas, como lo compara normal() de la función: así no se normaliza en cada pedido
_api_sin_tildes = lambda t: "".join(ch for ch in unicodedata.normalize("NFD", t) if not unicodedata.combining(ch)).lower().strip()
(SITIO / "datos" / "catalogo_api.json").write_text(json.dumps(
    {"datos_actualizados": RESUMEN["actualizado"], "tablas": [
        {k: _c[k] for k in ("tabla", "titulo", "descripcion", "seccion", "cobertura", "periodo", "anio_desde", "anio_hasta", "ficha", "organismos")}
        | {"columnas": [x["nombre"] for x in _c["columnas"]], "buscar": _api_sin_tildes(" ".join(
            [_c["tabla"].replace("_", " "), _c["titulo"], _c["descripcion"], _c["seccion"], *_c["organismos"], *(x["nombre"].replace("_", " ") for x in _c["columnas"])]))}
        for _c in CATALOGO if not _c["sensible"] and _c["uso_libre"]]},
    ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
# Metadatos de cada tabla (plan de mejora, F3, 28 de octubre de 2026): junto a cada CSV del Catálogo, un .metadata.json con su entrada de
# catalogo.json, para quien baja los datos sin pasar por el sitio. El de una tabla que ya no está se borra
_META_HECHOS = set()
_META_FUERA = {"csv", "metadatos", "sensible", "uso_libre"}
for _c in CATALOGO:
    _m = {k: v for k, v in _c.items() if k not in _META_FUERA}
    _m["tabla"] = f"{_c['tabla']}.csv"
    _m["datos_actualizados"] = RESUMEN["actualizado"]
    (SITIO / "datos" / f"{_c['tabla']}.metadata.json").write_text(json.dumps(_m, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    _META_HECHOS.add(f"{_c['tabla']}.metadata.json")
for _f in (SITIO / "datos").glob("*.metadata.json"):
    if _f.name not in _META_HECHOS:
        _f.unlink()
# Dataset de schema.org (plan técnico, fase 1, 11 de noviembre de 2026): cada tabla del Catálogo, en la página de su ficha, para Google Dataset
# Search. Sin las sensibles ni las de COMNAP, cuya licencia no es la de Datina. Los escribe metadatos(), que sabe la dirección definitiva
DATASETS_DE = {}
_DS_REF = {t["tabla"]: t["ref"] for t in _meta_tablas}
for _t in CATALOGO:
    if _t["sensible"] or not _t["uso_libre"]:
        continue
    _t = {**_t, "ref": _DS_REF[_t["tabla"]]}
    _pag, _, _ancla = direccion_ficha(_t["ref"], _t["tabla"]).partition("#")
    DATASETS_DE.setdefault("inicio" if _pag in ("./", "") else _pag.removesuffix(".html"), []).append((_t, _ancla))
# varias tablas comparten la pregunta de su ficha: el nombre del Dataset suma entonces el del archivo, para que ninguno se repita
_NOMBRES_DS = collections.Counter(t["titulo"] for _l in DATASETS_DE.values() for t, _ in _l)
# Consultas con IA: el índice que lee la función functions/api/consulta.js (las mismas tablas que el Catálogo, sin las de suicidio) y el
# código de la página. Sin "consulta_ia", la función contesta que no están activadas porque no encuentra el índice
_IA_INDICE, _IA_JS = SITIO / "datos" / "consulta_ia.json", SITIO / "consulta-ia.js"
if CONSULTA_IA:
    # sin las tablas que hablan de suicidio, tampoco la de muertes violentas, que los cuenta junto con los homicidios (CLAUDE.md, "Temas
    # sensibles"). La función saca además, de cualquier tabla, las columnas y las filas sobre suicidio
    _indice_ia = [t for t in _indice_ia if not tabla_sensible(t)]
    for _t in _indice_ia:
        _t["url"] = direccion_ficha(_t.pop("ref"), _t["tabla"])
    _IA_INDICE.write_text(json.dumps({"actualizado": RESUMEN["actualizado"], "motor": MOTOR_IA, "tablas": _indice_ia}, ensure_ascii=False, separators=(",", ":")),
                          encoding="utf-8", newline="\n")
    _IA_JS.write_text(JS_IA, encoding="utf-8", newline="\n")
else:
    for _f in (_IA_INDICE, _IA_JS, SITIO / "consulta-ia.html"):
        _f.unlink(missing_ok=True)
# El relieve y los glaciares de cada cumbre de f-cumbres (9 de noviembre de 2026): los arma una sola vez scripts/cumbres_relieve.py en
# datos/manual/relieve/ y se copian tal cual a sitio/datos/relieve/. datina.js pide cada uno al elegir su cumbre, con su huella. Lo
# que ya no está en datos/manual se borra, y una cumbre de la tabla sin su relieve frena el armado
_RELIEVE_DIR = SITIO / "datos" / "relieve"
_RELIEVE_DIR.mkdir(parents=True, exist_ok=True)
RELIEVE_V = {}
for _f in sorted((RAIZ / "datos" / "manual" / "relieve").glob("*.json")):
    shutil.copyfile(_f, _RELIEVE_DIR / _f.name)
    RELIEVE_V[_f.stem] = hashlib.sha1(_f.read_bytes()).hexdigest()[:10]
for _f in _RELIEVE_DIR.glob("*.json"):
    if _f.stem not in RELIEVE_V:
        _f.unlink()
with open(RAIZ / "datos" / "manual" / "cumbres_ign.csv", encoding="utf-8") as _f:
    _sin_relieve = [r["id"] for r in csv.DictReader(_f) if r["id"] not in RELIEVE_V]
if _sin_relieve:
    sys.exit(f"Cumbres sin relieve en datos/manual/relieve/ (correr scripts/cumbres_relieve.py): {_sin_relieve}")
(SITIO / "mesas.js").write_text(achicar_js.achicar(JS_MESAS), encoding="utf-8", newline="\n")   # como datina.js, sin comentarios ni sangría
(SITIO / "rutas.js").write_text(achicar_js.achicar(JS_RUTAS), encoding="utf-8", newline="\n")
# los datos de Migración interna: lo que dibuja la página, aparte de las tablas que publica 02 (scripts/mudanzas_sitio.py)
(SITIO / "mudanzas.js").write_text(achicar_js.achicar(JS_MUDANZAS), encoding="utf-8", newline="\n")
import mudanzas_sitio  # noqa: E402
print(mudanzas_sitio.armar_json(SITIO / "datos"))
# el historial entre clubes de Deportes (14 de diciembre de 2026): el índice y un archivo por club (scripts/futbol_historial_sitio.py), desde
# la tabla de los partidos que publica 02. La página los pide con la huella de todos (data-v del tablero)
print(futbol_historial_sitio.armar_json(SITIO / "datos", SITIO / "datos" / "futbol_historial_partidos.csv"))
HC_V = hashlib.sha1(b"".join(_f.read_bytes() for _f in sorted((SITIO / "datos" / "historial").glob("*.json")))).hexdigest()[:10]
assert base.count('id="hc-tablero"') == 1
base = base.replace('id="hc-tablero"', f'id="hc-tablero" data-v="{HC_V}"')
_hc_i = json.loads((SITIO / "datos" / "historial" / "indice.json").read_text(encoding="utf-8"))
_hc_n = [c["nombre"] for c in _hc_i["clubes"]]
# los dos selectores con todos los clubes, en orden alfabético sin mirar tildes: así la página los tiene antes de bajar el índice y una
# dirección con dos clubes (?vista=hc-a:...,hc-b:...) los encuentra
_hc_orden = sorted(_hc_i["clubes"], key=lambda c: unicodedata.normalize("NFKD", c["nombre"]).encode("ascii", "ignore").decode().lower())
for _lado, _def in (("a", "boca-juniors"), ("b", "river-plate")):
    _viejo = f'<select id="hc-{_lado}" aria-label="{"Un club" if _lado == "a" else "El otro club"}"><option value="{_def}">'
    assert base.count(_viejo) == 1, _viejo
    _fin = base.index("</select>", base.index(_viejo))
    base = base[:base.index(_viejo)] + _viejo.split("<option")[0] + "".join(
        f'<option value="{c["archivo"]}"{" selected" if c["archivo"] == _def else ""}>{e(c["nombre"])}</option>' for c in _hc_orden) + base[_fin:]
    # el escudo y los años en Primera de los dos clubes que se abren, como los escribe la página al elegir otro (escudo() y hcCabecera()
    # de scripts/partes/deportes.js)
    _c = next(c for c in _hc_i["clubes"] if c["archivo"] == _def)
    _esc = (f'<img class="esc" src="datos/escudos/{ESCUDOS[_c["nombre"]]}.png" style="--lado:44px" width="44" height="44" alt="" decoding="async">'
            if _c["nombre"] in ESCUDOS else "")
    _anios = f'en {_c["desde"]}' if _c["desde"] == _c["hasta"] else f'de {_c["desde"]} a {_c["hasta"]}'
    for _viejo, _nuevo in ((f'<span class="hc-esc" id="hc-esc-{_lado}"></span>', f'<span class="hc-esc" id="hc-esc-{_lado}">{_esc}</span>'),
                           (f'<small id="hc-desde-{_lado}"></small>', f'<small id="hc-desde-{_lado}">En Primera {_anios}</small>')):
        assert base.count(_viejo) == 1, _viejo
        base = base.replace(_viejo, _nuevo)
_fdat = json.loads(FICHAS_JSON.read_text(encoding="utf-8"))["datos"]
# los clubes que se dibujan con su escudo: los de la temporada, los del gráfico de títulos (tres o más, TITULOS_MIN de
# scripts/partes/deportes.js: los demás campeones están solo en la tabla) y los de las dos listas del historial
_con_esc = ({x["club"] for t in ("futbol_temporada_tabla", "futbol_temporada_zonas", "futbol_temporada_evolucion") for x in _fdat[t]}
            | {x["club"] for x in _fdat["futbol_titulos_clubes"] if int(x["total"]) >= 3}
            | {x[k] for x in _fdat["futbol_temporada_partidos"] for k in ("local", "visitante")}
            | {_hc_n[s[k]] for s in _hc_i["clasicos"] + _hc_i["series"] for k in ("a", "b")})
import os  # noqa: E402
_sin_esc = sorted(_con_esc - set(ESCUDOS) - set(SIN_ESCUDO))
if _sin_esc:
    _msg = f"Clubes de Deportes sin escudo ni motivo en SIN_ESCUDO: {_sin_esc}. Sumar su escudo con scripts/escudos.py o su motivo en SIN_ESCUDO"
    if not os.environ.get("DATINA_INGLES_TOLERANTE"):
        sys.exit(_msg)
    print("AVISO: " + _msg)
# Salud democrática: la prueba de las tablas de datos/manual/ que la alimentan (si falla, el sitio no se arma), el código y sus datos
import subprocess  # noqa: E402
_pd = subprocess.run([sys.executable, str(RAIZ / "scripts" / "prueba_democracia.py")], capture_output=True, text=True, encoding="utf-8")
if _pd.returncode:
    sys.exit("La prueba de Democracia y creencias falla (scripts/prueba_democracia.py): el sitio no se armó.\n" + _pd.stdout)
(SITIO / "salud.js").write_text(achicar_js.achicar(JS_SALUD), encoding="utf-8", newline="\n")
(SITIO / "encuestas.js").write_text(achicar_js.achicar(JS_ENCUESTAS), encoding="utf-8", newline="\n")
(SITIO / "creencias.js").write_text(achicar_js.achicar(JS_CREENCIAS), encoding="utf-8", newline="\n")
# Historia de los gobiernos: el código y sus datos (scripts/gobiernos_sitio.py), con la fecha de los datos y nunca la del reloj
(SITIO / "gobiernos.js").write_text(achicar_js.achicar(JS_GOBIERNOS), encoding="utf-8", newline="\n")
import datetime as _gb_dt  # noqa: E402
import gobiernos_sitio  # noqa: E402
print(gobiernos_sitio.armar_json(SITIO / "datos", _gb_dt.datetime.strptime(RESUMEN["actualizado"], "%d/%m/%Y").date()))
import democracia_sitio  # noqa: E402
print(democracia_sitio.armar_json(SITIO / "datos"))
print(democracia_sitio.creencias_json(SITIO / "datos"))
# los datos de Rutas comerciales: la tabla que publica 02 con las líneas de sus caminos (scripts/rutas_sitio.py)
import rutas_sitio  # noqa: E402
print(rutas_sitio.armar(SITIO / "datos" / "rutas_exportaciones.csv", SITIO / "datos" / "rutas.json", RESUMEN["externo"]["rutas"]["anio"]))
# y dónde se cosechan los cereales y las oleaginosas, por departamento (26 de noviembre de 2026)
print(rutas_sitio.armar_cosecha(SITIO / "datos" / "rutas_cosecha.csv", SITIO / "datos" / "rutas_cosecha.json", SITIO / "datos" / "departamentos.topo.json"))
# y las importaciones y los servicios (26 de noviembre de 2026): la página los baja al elegirlos
print(rutas_sitio.armar(SITIO / "datos" / "rutas_importaciones.csv", SITIO / "datos" / "rutas_imp.json", RESUMEN["externo"]["rutas_imp"]["anio"], "imp"))
print(rutas_sitio.armar(SITIO / "datos" / "rutas_servicios.csv", SITIO / "datos" / "rutas_ser.json", RESUMEN["externo"]["rutas_ser"]["anio"], "ser"))
# el laboratorio de problemas: el código, los estilos, los datos y las fotos. Los datos se rehacen en cada armado con las tablas del sitio, así sus cifras
# son siempre las de las fichas, y la página los pide con su huella
(SITIO / "laboratorio.js").write_text(achicar_js.achicar(JS_LABORATORIO), encoding="utf-8", newline="\n")
(SITIO / "laboratorio.css").write_text(CSS_LABORATORIO, encoding="utf-8", newline="\n")
_lab_renglon, V_LABORATORIO = laboratorio_sitio.armar(SITIO, RESUMEN, UBIC)
print(_lab_renglon)
# y, para cada problema, la guía docente y las hojas para imprimir, en un PDF (2 de enero de 2027, scripts/laboratorio_hojas.mjs). Llevan los datos de las
# 24, así que van después. Chrome imprime solo las que cambiaron. Si una no entra en su carilla, el armado frena, salvo en la actualización automática
# (DATINA_INGLES_TOLERANTE): queda la de antes y sale el aviso
_hojas = __import__("subprocess").run(["node", str(RAIZ / "scripts" / "laboratorio_hojas.mjs")], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8")
if _hojas.returncode and not os.environ.get("DATINA_INGLES_TOLERANTE"):
    sys.exit("No se pudieron armar las hojas para imprimir del laboratorio: el sitio no se armó.\n" + (_hojas.stderr or _hojas.stdout)[-3000:])
print(("AVISO: quedan las hojas de antes. " if _hojas.returncode else "") + (_hojas.stdout or _hojas.stderr).strip())
assert base.count("__V_LABORATORIO__") == 1, "la plantilla no tiene el lugar de la huella de los datos del laboratorio"
base = base.replace("__V_LABORATORIO__", V_LABORATORIO)
EN_CATALOGO = sorted(re.findall(r'<li class="cat-item" id="cat-(\w+)"', _catalogo))
for marca, valor in {"/*ICONOS*/{}": ICONOS, "/*SEC_ICONO*/{}": SEC_ICONO, "/*SIN_RELACIONES*/[]": sorted(relaciones.SIN_MOSTRAR),
                     "/*EN_CATALOGO*/[]": EN_CATALOGO, "/*RELIEVE*/{}": RELIEVE_V}.items():
    assert marca in js, marca
    js = js.replace(marca, json.dumps(valor, ensure_ascii=False))
(SITIO / "datina.css").write_text(css, encoding="utf-8", newline="\n")
# la portada, opción B (28 de diciembre de 2026): sus estilos y las pestañas de los temas, que pide solo la portada (pagina(), abajo)
CSS_PORTADA = (RAIZ / "scripts" / "portada-b.css").read_text(encoding="utf-8")
JS_PORTADA = achicar_js.achicar((RAIZ / "scripts" / "portada-b.js").read_text(encoding="utf-8"))
(SITIO / "portada-b.css").write_text(CSS_PORTADA, encoding="utf-8", newline="\n")
# el libro de la Constitución, que pide solo Instituciones políticas (pagina(), abajo)
CSS_CONSTITUCION = (RAIZ / "scripts" / "constitucion.css").read_text(encoding="utf-8")
(SITIO / "constitucion.css").write_text(CSS_CONSTITUCION, encoding="utf-8", newline="\n")
(SITIO / "portada-b.js").write_text(JS_PORTADA, encoding="utf-8", newline="\n")
# los menús de la barra, "Menú B" (29 de diciembre de 2026): sus estilos y el cambio de ficha, que pide toda página con la barra (pagina(), abajo)
CSS_MENU = (RAIZ / "scripts" / "menu-b.css").read_text(encoding="utf-8")
JS_MENU = achicar_js.achicar((RAIZ / "scripts" / "menu-b.js").read_text(encoding="utf-8"))
(SITIO / "menu-b.css").write_text(CSS_MENU, encoding="utf-8", newline="\n")
(SITIO / "menu-b.js").write_text(JS_MENU, encoding="utf-8", newline="\n")
# D2 (4 de noviembre de 2026): lo que se publica va sin comentarios ni sangría. Las comprobaciones de abajo siguen leyendo `js`, el código entero
JS_SITIO = achicar_js.achicar(js)
(SITIO / "datina.js").write_text(JS_SITIO, encoding="utf-8", newline="\n")
# Las partes de datina.js de una sola página (plan técnico, fase 5, 24 de noviembre de 2026): scripts/partes/<página>.js, achicadas como datina.js,
# en sitio/partes/. Solo esa página la pide, antes de datina.js (abajo, en pagina()), y datina.js la corre con parte("<página>") donde estaba su
# código. Cada parte necesita su llamada en datina.js y al revés: una parte sin llamada no correría nunca, y una llamada sin parte no haría nada
# Desde el 25 de noviembre de 2026 (cuarto paso) una parte puede pedirse en más de una página: PARTE_EN dice cuáles, y entonces el archivo lleva
# el nombre de la parte, no el de una página. La Corte Suprema la usan la pieza de Dato por dato (lab-corte) y su página (la nota #l-corte).
# Una parte que no está acá la pide solo la página de su nombre. Cada página que pide una parte tiene que armarse: si no, 03 frena (al final)
# El perfil de provincia (quinto paso, 25 de noviembre de 2026) no necesita estar: la parte "provincia" la pide provincia.html, y las 24 páginas
# fijas (provincia-neuquen.html...) son copias de esa página, con su pedido (abajo, donde se arman, se controla que cada una lo lleve)
# Los artículos (séptimo paso, 25 de noviembre de 2026) los piden solo sus páginas (a-coparticipacion.html...): la parte se llama "articulos",
# pero la página Artículos no la pide (sus tarjetas y sus respuestas, y lo que se ve de los artículos en las demás páginas, los escribe el
# armado: DATINA_ARMADO_ARTICULOS en la parte, que corre scripts/texto_en_html.mjs)
PARTE_EN = {"corte": ["dato-por-dato", "corte-suprema"], "articulos": [_i for _i, *_ in NOTAS], "efemerides": ["inicio"], "constitucion": ["politica"]}
PARTES_V = {}
(SITIO / "partes").mkdir(exist_ok=True)
for _f in sorted((RAIZ / "scripts" / "partes").glob("*.js")):
    _src = _f.read_text(encoding="utf-8")
    if _f.stem == "deportes":   # los clubes con escudo (arriba, ESCUDOS)
        assert "/*ESCUDOS*/{}" in _src
        _src = _src.replace("/*ESCUDOS*/{}", json.dumps(ESCUDOS, ensure_ascii=False))
        # las caras, las banderas y los emojis de la Selección y de los Juegos
        assert "/*CARAS*/{}" in _src and "/*IMAGENES*/{}" in _src
        # cada foto, con su huella: sitio/img/ se guarda un año en el navegador, y así una cara corregida llega a todos
        _caras_v = {p: f"{q}.webp?v={hashlib.sha1((DIR_CARAS / f'{q}.webp').read_bytes()).hexdigest()[:6]}" for p, q in CARAS.items()}
        _src = _src.replace("/*CARAS*/{}", json.dumps(_caras_v, ensure_ascii=False)).replace(
            "/*IMAGENES*/{}", json.dumps({k: IMAGENES_DEP[k] for k in ("paises", "sedes", "deportes")}, ensure_ascii=False))
    _t = achicar_js.achicar(_src)
    (SITIO / "partes" / _f.name).write_text(_t, encoding="utf-8", newline="\n")
    PARTES_V[_f.stem] = huella(_t)
for _f in (SITIO / "partes").glob("*.js"):
    if _f.stem not in PARTES_V:
        _f.unlink()
_llamadas = re.findall(r'^parte\("([\w-]+)"\);', js, re.M)
assert sorted(_llamadas) == sorted(set(_llamadas)) == sorted(PARTES_V), f"partes de datina.js: llamadas {sorted(_llamadas)}, archivos {sorted(PARTES_V)}"
assert set(PARTE_EN) <= set(PARTES_V), f"PARTE_EN nombra partes sin archivo en scripts/partes/: {sorted(set(PARTE_EN) - set(PARTES_V))}"
# las partes que pide cada página, en el orden de sus nombres
PARTES_DE = {}
for _parte_n in sorted(PARTES_V):
    for _parte_pag in PARTE_EN.get(_parte_n, [_parte_n]):
        PARTES_DE.setdefault(_parte_pag, []).append(_parte_n)
PAGINAS_ARMADAS = set()  # las que arma pagina(): al final, cada página de PARTES_DE tiene que estar
# D3 y topojson desde el propio sitio (plan de estabilización, P0-1, 22 de octubre de 2026): las mismas versiones que se pedían a cdnjs y
# jsDelivr, copiadas byte por byte de scripts/lib/ a sitio/lib/ con sus licencias, y pedidas con su huella como datina.js
# Leaflet 1.9.4 (9 de noviembre de 2026, el mapa de escuelas y hospitales de cada provincia): bajada de npm e igual byte por byte a la de
# jsDelivr. La pide datina.js recién cuando la sección se acerca a la pantalla (la dirección va en la sección, con su huella)
LIBS = {"__V_D3__": "d3-7.8.5.min.js", "__V_TOPOJSON__": "topojson-client-3.1.0.min.js",
        "__V_LEAFLET__": "leaflet-1.9.4.min.js", "__V_LEAFLET_CSS__": "leaflet-1.9.4.css",
        # Rutas comerciales (24 de noviembre de 2026): MapLibre GL y el mapa del mundo de Natural Earth a 1:50 millones (world-atlas), solo en rutas.html
        "__V_MAPLIBRE__": "maplibre-gl-5.24.0.min.js", "__V_MAPLIBRE_CSS__": "maplibre-gl-5.24.0.css", "__V_MUNDO50__": "world-atlas-2.0.2-countries-50m.json"}
(SITIO / "lib").mkdir(exist_ok=True)
for _lib in (RAIZ / "scripts" / "lib").iterdir():
    shutil.copyfile(_lib, SITIO / "lib" / _lib.name)
V_LIBS = {marca: hashlib.sha1((SITIO / "lib" / nombre).read_bytes()).hexdigest()[:10] for marca, nombre in LIBS.items()}
# Las imágenes del diseño (24 de noviembre de 2026): por ahora, solo el paisaje del pie de todas las páginas, la llanura pampeana grabada
# en celeste. La generó el autor con un generador de imágenes y se le cambió el sol por el de otra versión de la misma escena. Se copian
# de scripts/imagenes/ a sitio/img/ y se piden con su huella, como las letras
(SITIO / "img").mkdir(exist_ok=True)
for _f in (RAIZ / "scripts" / "imagenes").iterdir():
    shutil.copyfile(_f, SITIO / "img" / _f.name)
# Las banderas de los países (Rutas comerciales, 25 de noviembre de 2026, descarga aprobada por el autor): circle-flags 2.8.3, de npm, con su
# licencia (MIT). Windows no dibuja las banderas como emoji. Se copian de scripts/banderas_paises/ a sitio/img/paises/
(SITIO / "img" / "paises").mkdir(exist_ok=True)
for _f in (RAIZ / "scripts" / "banderas_paises").iterdir():
    shutil.copyfile(_f, SITIO / "img" / "paises" / _f.name)
# Los emojis de Deportes (18 de diciembre de 2026, pedido del autor: "emoticones de calidad"): Fluent Emoji 3D de Microsoft, con su licencia
# (MIT), achicados a 96 píxeles. Se copian de scripts/emojis/ a sitio/img/emojis/
(SITIO / "img" / "emojis").mkdir(exist_ok=True)
for _f in (RAIZ / "scripts" / "emojis").iterdir():
    shutil.copyfile(_f, SITIO / "img" / "emojis" / _f.name)
V_LIBS["__V_PIE__"] = hashlib.sha1((SITIO / "img" / "pie-llanura.webp").read_bytes()).hexdigest()[:10]
# Los países y los porcentajes de la ficha de Rutas comerciales en el menú Herramientas
import menu_mundo  # noqa: E402
MUNDO_ANIO, MUNDO_PARTES = menu_mundo.partes(SITIO / "datos" / "rutas.json")
# el mapa de los menús en cajas, que ya no se muestra (1 de enero de 2027)
(SITIO / "img" / "menu-mundo.svg").unlink(missing_ok=True)
# Las letras desde el propio sitio (16 de noviembre de 2026, decisión del autor): Roboto Flex y Roboto Mono, los mismos archivos que daba Google
# Fonts (versión 31, con los mismos ejes: tamaño óptico, ancho de 25 a 151 y peso de 300 a 800 en Roboto Flex, peso de 400 a 600 en Roboto
# Mono), solo latín y latín extendido, como los pedía el navegador. En scripts/fuentes/web/ con sus licencias (SIL Open Font License 1.1).
# Las dos de latín se piden antes (preload): con los scripts en defer la página se pinta antes y, si la letra llegaba tarde, la bajada del
# Catálogo cambiaba de renglones y todo saltaba. El sitio ya no depende de Google para mostrarse
_WEB = RAIZ / "scripts" / "fuentes" / "web"
(SITIO / "fuentes").mkdir(exist_ok=True)
for _f in _WEB.iterdir():
    shutil.copyfile(_f, SITIO / "fuentes" / _f.name)
_R_LATIN = ("U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, "
            "U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD")
_R_EXT = ("U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, "
          "U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF")
_url_letra = lambda n: f"fuentes/{n}.woff2?v={hashlib.sha1((_WEB / (n + '.woff2')).read_bytes()).hexdigest()[:10]}"
_cara = lambda fam, n, peso, ancho, rango: ("@font-face{font-family:'" + fam + "';font-style:normal;font-weight:" + peso + ";"
                                            + (f"font-stretch:{ancho};" if ancho else "") + "font-display:swap;src:url(" + _url_letra(n) + ") format('woff2');"
                                            + f"unicode-range:{rango}}}")
LETRAS = ("<!--letras-->" + "".join(f'<link rel="preload" href="{_url_letra(n)}" as="font" type="font/woff2" crossorigin>'
                                    for n in ("roboto-flex-latin", "roboto-mono-latin"))
          + "<style>" + _cara("Roboto Flex", "roboto-flex-latin-ext", "300 800", "25% 151%", _R_EXT) + _cara("Roboto Flex", "roboto-flex-latin", "300 800", "25% 151%", _R_LATIN)
          + _cara("Roboto Mono", "roboto-mono-latin-ext", "400 600", "", _R_EXT) + _cara("Roboto Mono", "roboto-mono-latin", "400 600", "", _R_LATIN)
          + "</style><!--/letras-->")
assert base.count("<!--LETRAS-->") == 1, "falta <!--LETRAS--> en scripts/plantilla.html"
base = base.replace("<!--LETRAS-->", LETRAS)

for marca, valor in {"__VERSION__": huella(datos), "__V_CSS__": huella(css), "__V_JS__": huella(JS_SITIO), **V_LIBS}.items():
    assert marca in base, marca
    base = base.replace(marca, valor)
# las posiciones de los bloques cambian con el reemplazo de arriba: se vuelven a ubicar
BLOQUES = bloques(base)
for b in BLOQUES:
    b["pagina"] = pagina_de(b)

TITULO = "<title>Datina | Las 24 Argentinas en números</title>"
DESCR = re.search(r'<meta name="description" content="[^"]*">', base).group(0)
assert TITULO in base
# sin el .html desde el 16 de noviembre de 2026 (decisión del autor): Cloudflare Pages sirve trabajo.html en /trabajo y manda trabajo.html ahí
# con una redirección, que cada clic se ahorra. Las direcciones viejas con .html siguen andando
url_pagina = lambda p: "./" if p == "inicio" else p
TITULO_DE = {s[0]: s[1] for s in SECCIONES}


# Recorrido de "Anterior / Siguiente", en el orden de la barra (Fase 2, 23 de octubre de 2026): los temas, Provincias, Historias con datos,
# Herramientas y Laboratorio, y Sobre nosotros. Hasta entonces empezaba por los artículos, Dato por dato (entonces Laboratorio) y Tu provincia
ORDEN = ORDEN_TEMAS + TEMAS_EXTRA + PAGINAS_MENU + list(FUERA_DE_MENU) + ["nosotros"]
TITULO_DE.update({"provincia": "Tu provincia", "nosotros": "Sobre nosotros", "usar-datos": "Usar los datos", "contacto": "Contacto", "dato-por-dato": "Dato por dato"})
# piezas de Dato por dato: las cuenta la tarjeta que lleva a él en "Seguí explorando"
LAB_PIEZAS = len(re.findall(r'<article class="lab-pieza', base))
assert LAB_PIEZAS, "no se encontraron las piezas de Dato por dato en la plantilla"
# sin flechas desde el 14 de noviembre de 2026 (decisión del autor, con capturas: regla "sin flechas decorativas"). Quedan los nombres para
# no tocar las llamadas
FLECHA_ANT, FLECHA_SIG = "", ""
TIT_NOTA = {i: html.unescape(t) for i, _, _, t in NOTAS}
TITULO_DE.update({i: html.unescape(t) for i, _, t, _ in PIEZAS})


def sol_svg():
    """El Sol de Mayo chico de los botones de entrada (el mismo que arma datina.js): ícono de la portada y de Sobre nosotros."""
    p = lambda a, r: f"{math.sin(a) * r:.1f} {-math.cos(a) * r:.1f}"
    rayos = "".join(f"M{p(i * math.pi / 8 - .12, 19)}L{p(i * math.pi / 8, 36 if i % 2 else 47)}L{p(i * math.pi / 8 + .12, 19)}Z" for i in range(16))
    return f'<svg class="sol-ir" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><path d="{rayos}"/><circle r="21"/></svg>'


def icono_svg(n):
    if n == "sol":
        return sol_svg()
    return f'<svg class="iso tono-{ICONOS[n]["t"]}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">{ICONOS[n]["d"]}</svg>'


def carta(pid, meta=None):
    """Una tarjeta de "Seguí explorando": (dirección, título, línea de abajo, ícono, nombre de la transición del título)."""
    if pid == "inicio":
        return ("./", "Portada", meta or "Inicio de Datina", "sol", "")
    if pid.startswith("a-"):
        return (pid, TIT_NOTA[pid], meta or "Artículo", SEC_ICONO[pid], f"t-{pid}")
    sec = next((x for x in SECCIONES if x[0] == pid), None)
    desc = {"provincia": "Cada provincia frente al país", "nosotros": "Qué es Datina", "usar-datos": "Licencia, cita y descargas", "articulos": f"{len(NOTAS)} artículos",
            "datos-destacados": f"{_N_DATOS_DEST} cifras",
            "dato-por-dato": f"{LAB_PIEZAS} piezas visuales", "laboratorio": f"{LAB_CUANTOS} problemas"}.get(pid) or (
        "Herramienta" if sec and sec[4] else f"{sec[5]} fichas" if sec else "")
    return (url_pagina(pid), TITULO_DE[pid], meta or desc, SEC_ICONO.get(pid, "sol"), f"t-{pid}" if sec else "")


def pasos(ant, sig, relacionadas, todas):
    """Final de página ("Seguí explorando", como el de usafacts.org, pedido del autor el 2 de octubre de 2026): cuatro tarjetas
    con ícono, la anterior y la siguiente (con su flecha) y dos relacionadas, y el enlace a todas las secciones o artículos."""
    cartas = [carta(ant, FLECHA_ANT + "Anterior"), carta(sig, "Siguiente" + FLECHA_SIG)] if ant else []
    cartas += [carta(r) for r in relacionadas]
    t = "".join(f'<a class="tarjeta explora" href="{u}"><span class="explora-ico">{icono_svg(ic)}</span><span class="explora-txt">'
                f'<b{f" style={chr(34)}view-transition-name:{vt}{chr(34)}" if vt else ""}>{e(tit)}</b><small>{meta}</small></span></a>'
                for u, tit, meta, ic, vt in cartas)
    return (f'<nav class="pasos" aria-labelledby="pasos-tit"><div class="pasos-cab"><h2 class="bloque-grupo" id="pasos-tit">Seguí explorando</h2>'
            f'<a class="enlace" href="{todas[0]}">{e(todas[1])}{FLECHA_SIG}</a></div><div class="pasos-grid">{t}</div></nav>')


def relacionadas(pagina, ya):
    """Las dos tarjetas que acompañan a la anterior y la siguiente: los artículos de la sección y, si faltan, tu provincia, Cruces y
    las páginas que siguen en el recorrido. Nunca la página actual ni una que ya está."""
    # Dato por dato lleva a las secciones de sus piezas, y el laboratorio, a los datos del lugar de cada uno
    propias = {"dato-por-dato": ["politica", "petroleo"], "laboratorio": ["provincia", "departamentos"]}.get(pagina, [])
    candidatas = [i for i, _, sec, _ in NOTAS if sec == pagina] + propias + ["provincia", "cruces"]
    if pagina in ORDEN:
        i = ORDEN.index(pagina)
        candidatas += ORDEN[i + 2:] + ORDEN[:i]
    sale = []
    for c in candidatas:
        if c not in sale and c != pagina and c not in ya and c != "nosotros":
            sale.append(c)
    return sale[:2]


def migas(*partes, prov=True):
    """Migas: Datina, el camino hasta la página y la provincia elegida (la completa datina.js). Desde el 11 de octubre de 2026 (pedido del
    autor: "que no se repita Instituciones políticas o lo que fuese que toque en cada sección") no nombran la página actual, que va justo
    debajo como antetítulo o título: cada parte es (dirección, nombre) de un nivel de arriba, y sin dirección es un nombre sin enlace."""
    li = ['<li><a href="./">Datina</a></li>'] + [f'<li><a href="{u}">{e(t)}</a></li>' if u else f'<li><span>{e(t)}</span></li>' for u, t in partes]
    if prov:
        li.append('<li class="migas-prov" hidden></li>')
    return f'<nav class="migas" aria-label="Ubicación"><ol>{"".join(li)}</ol></nav>'


def pildoras(seccion):
    return '<nav class="pildoras" aria-label="Secciones">' + "".join(
        f'<a href="{url_pagina(s)}"{" aria-current=" + chr(34) + "page" + chr(34) if s == seccion else ""}>{e(TITULO_DE[s])}</a>'
        for s in ORDEN if s != "nosotros") + "</nav>"


def subsecciones(seccion):
    """La fila de una categoría (etapa 36): su nombre y sus secciones, con la actual marcada. Va al final de la entrada de la página, antes
    de "En cifras"."""
    nombre, subs = CATEGORIA[seccion]
    # el nombre de la categoría va adelante salvo que la primera sección se llame igual (Población, Energía)
    cat = "" if TITULO_DE[subs[0]] == nombre else f'<span class="sub-cat">{e(nombre)}</span>'
    return (f'<nav class="subsecciones" aria-label="{e(nombre)}">{cat}' + "".join(
        f'<a href="{url_pagina(s)}"{" aria-current=" + chr(34) + "page" + chr(34) if s == seccion else ""}>{e(TITULO_DE[s])}</a>' for s in subs) + "</nav>")


# La barra lateral de las páginas de tema (rediseño de la navegación, 28 de noviembre de 2026). Estuvo a prueba en Trabajo y Chaco hasta el
# 8 de diciembre de 2026, cuando el autor la vio en capturas y pidió "pasarla a todas": todas las páginas de los cuatro grupos de temas y las
# 24 de provincia. Dos partes separadas: los temas de su grupo, con el actual marcado (adónde ir), y "En esta página", las fichas de la página,
# que escribe datina.js con las preguntas tal como se leen (dónde estoy).
# Desde 1200 píxeles va al costado, fija al bajar y plegable (la preferencia queda guardada). Más angosta no va: siguen las filas de siempre
# Historia de los gobiernos va sin la barra: su tablero se aprobó a todo el ancho (23 de diciembre de 2026)
LATERAL = set(GRUPO_DE) - {"gobiernos"}
_PANEL_ICO = ('<svg class="lat-ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="2.5" y="3.5" width="15" height="13" rx="2"/>'
              '<path d="M7.5 3.5v13"/><path class="lat-flecha" d="M13 8l-2 2 2 2"/></svg>')


def lateral(pagina):
    g, nombre = GRUPO_DE[pagina]
    items = next(items for x, _, items in GRUPOS if x == g)
    temas = _items_tema(items).replace(f'<a href="{url_menu(pagina)}">', f'<a href="{url_menu(pagina)}" aria-current="page">', 1)
    return (f'<aside class="lateral" id="lateral" aria-label="Navegación de {e(nombre)}">'
            f'<div class="lat-pega"><button type="button" class="lat-btn" aria-expanded="true" aria-controls="lat-cont">{_PANEL_ICO}<span class="lat-btn-txt">Ocultar el índice</span></button>'
            f'<div class="lat-cont" id="lat-cont"><nav class="lat-grupo" aria-labelledby="lat-g"><p class="lat-tit" id="lat-g">{e(nombre)}</p><ul>{temas}</ul></nav>'
            f'<nav class="lat-toc" aria-labelledby="lat-t" hidden><p class="lat-tit" id="lat-t">En esta página</p><ul></ul></nav></div></div></aside>')


def navegacion(h, pagina):
    """Piezas que dependen de la página: la fila de secciones del celular, las migas y "Anterior / Siguiente"."""
    if pagina.startswith("a-"):
        nota = f'<article class="nota" id="{pagina}"'
        orden = ORDEN_ARTS  # el de la lista de Artículos (etapa 5 del plan de mejora)
        i = orden.index(pagina)
        art = lambda j: orden[j % len(orden)]
        h = h.replace(nota, pildoras("articulos") + migas(("", MENU_DE["articulos"][1]), ("articulos", "Artículos"), prov=False) + nota, 1)
        fin = h.index("</article>", h.index(nota)) + len("</article>")
        sec = next(sec for a, _, sec, _ in NOTAS if a == pagina)
        return h[:fin] + pasos(art(i - 1), art(i + 1), [sec, "cruces"], ("articulos", "Todos los artículos")) + h[fin:]
    ident = {"provincia": "provincias"}.get(pagina, pagina)
    b = next((b for b in bloques(h) if b["id"] == ident), None)
    if not b or pagina in ("inicio", "404"):
        return h
    # una pieza de Dato por dato (etapa 33): las migas pasan por Dato por dato, y al final cuatro tarjetas sin anterior ni siguiente
    if "pieza" in b["clases"]:
        blo = h[b["ini"]:b["fin"]]
        blo = re.sub(r"^(<section[^>]*>)", lambda m: m.group(1) + migas(("", MENU_DE["dato-por-dato"][1]), ("dato-por-dato", "Dato por dato"),
                                                                     prov=False), blo)
        blo = blo[:-len("</section>")] + pasos(None, None, ["dato-por-dato", "politica", "gobierno", "articulos"],
                                                ("dato-por-dato", "Más gráficos dato por dato")) + "</section>"
        return h[:b["ini"]] + blo + h[b["fin"]:]
    blo = h[b["ini"]:b["fin"]]
    # "Para entender los datos" (etapa 31): al final de la página, después de las fichas y antes de "Seguí explorando"
    final = ""
    m = re.search(r"<!--EXPLICADOR-FINAL:(\w+)-->", blo)
    if m:
        blo = blo.replace(m.group(0), "", 1)
        final = explicador(m.group(1))
    # migas arriba del título y fila de secciones (solo en el celular) arriba de todo
    # el camino: el grupo de la portada y, en una sección que no es la entrada de su categoría, la categoría. Las páginas de los otros
    # menús van bajo su nombre (Provincias, Historias con datos, Herramientas), como en el pie, y Sobre nosotros y Contacto, solo con Datina
    partes = []
    if pagina in GRUPO_DE:
        partes.append(("./#tg-" + GRUPO_DE[pagina][0], GRUPO_DE[pagina][1]))
        if pagina in CATEGORIA and CATEGORIA[pagina][1][0] != pagina:
            partes.append((url_pagina(CATEGORIA[pagina][1][0]), CATEGORIA[pagina][0]))
    elif pagina in MENU_DE:
        partes.append(("./#secciones" if MENU_DE[pagina][0] == "temas" else "", MENU_DE[pagina][1]))
    # (en el laboratorio la provincia se ve y se cambia en su propio selector)
    blo = blo.replace("<h2", migas(*partes, prov=pagina not in ("nosotros", "usar-datos", "contacto", "laboratorio")) + "<h2", 1)
    # la fila de la categoría, después de la entrada (datina.js pone "En cifras" después de ella)
    if pagina in CATEGORIA:
        blo = re.sub(r'(<div class="tema-intro">.*?</div>)', lambda m: m.group(1) + subsecciones(pagina), blo, count=1, flags=re.S)
    # el índice de capítulos (etapa 6 del plan de mejora, decisión del autor del 27 de octubre de 2026): en las páginas con dos capítulos o
    # más (h2.bloque-grupo con un id g-…), debajo de "En cifras". Desde el 28 de octubre de 2026 (pedido del autor: que se parezca a la fila
    # de Población y Migraciones) tiene el aspecto de la fila de la categoría, con "Capítulos" adelante en lugar del nombre de la categoría.
    # Nada queda escondido: cada ficha conserva su enlace y el buscador la encuentra
    caps = re.findall(r'<h2 class="bloque-grupo" id="(g-[\w-]+)">([^<]+)</h2>', blo)
    if len(caps) >= 2:
        indice = ('<nav class="capitulos" aria-label="Capítulos de esta página"><span class="sub-cat">Capítulos</span>' +
                  "".join(f'<a href="#{i}">{t}</a>' for i, t in caps) + "</nav>")
        blo = re.sub(r'(<div class="tema-intro">.*?</div>(?:<nav class="subsecciones".*?</nav>)?)', lambda m: m.group(1) + indice, blo, count=1, flags=re.S)
    # la barra lateral (rediseño de la navegación, 28 de noviembre de 2026, en todos los temas desde el 8 de diciembre de 2026)
    if pagina in LATERAL:
        blo = re.sub(r'^<section class="([^"]*)"', lambda m: f'<section class="{m.group(1)} con-lateral"', blo, count=1)
        blo = re.sub(r"^(<section[^>]*>)", lambda m: m.group(1) + lateral(pagina), blo, count=1)
    # transición entre páginas: el título viaja desde su tarjeta de la portada (mismo nombre en las dos páginas)
    if pagina in [x[0] for x in SECCIONES]:
        blo = re.sub(r"<h2>", f'<h2 style="view-transition-name:t-{pagina}">', blo, count=1)
    if pagina in [x[0] for x in SECCIONES]:
        blo = re.sub(r"^(<section[^>]*>)", lambda m: m.group(1) + pildoras(pagina), blo)
    if pagina in ORDEN:
        i = ORDEN.index(pagina)
        vecino = lambda j: ORDEN[j] if 0 <= j < len(ORDEN) else "inicio"
        ant, sig = vecino(i - 1), vecino(i + 1)
        blo = blo[:-len("</section>")] + final + pasos(ant, sig, relacionadas(pagina, {ant, sig}), ("./#secciones", "Todos los temas")) + "</section>"
    elif final:
        blo = blo[:-len("</section>")] + final + "</section>"
    return h[:b["ini"]] + blo + h[b["fin"]:]


# Mapa del sitio en el pie de todas las páginas, con las mismas partes que la barra (Fase 2, 23 de octubre de 2026): los grupos
# de Temas, Provincias, Historias con datos, Herramientas, Laboratorio y Datina
def lista(items):
    return "<ul>" + "".join(f'<li><a href="{u}">{e(t)}</a></li>' for u, t in items) + "</ul>"


# las páginas de los menús que la plantilla no arma como sección: su nombre en los menús (la pieza de la Corte Suprema). Desde la etapa 6
# del plan de mejora el consultor de pobreza y el Explorador de relaciones ya no están en los menús
NOMBRE_MENU = {"corte-suprema": "La Corte Suprema"}
url_menu = url_pagina
nombre_menu = lambda p: NOMBRE_MENU.get(p) or TITULO_DE[p]
_col = lambda nombre, pares: f'<div class="pie-col"><h2>{e(nombre)}</h2>{lista(pares)}</div>'
# el laboratorio de problemas: sus temas con su pregunta (para el menú), cuántos problemas tiene y lo que se puede hacer además de elegir un tema, con los
# mismos nombres que en la página. Es una sola página: en el pie su columna lleva estos tres enlaces, y no "Laboratorio" debajo de "Laboratorio"
LAB_TEMAS, LAB_PROPIOS = laboratorio_sitio.temas(), len(laboratorio_sitio.json_de("problemas.json"))
LAB_CUANTOS = LAB_PROPIOS + sum(len(t["problemas"]) for t in LAB_TEMAS)
LAB_TODOS, LAB_EJEMPLO, LAB_MIO = [("laboratorio", "Todos los problemas"), ("laboratorio?problema=ejemplo", "Ver un ejemplo terminado"),
                                   ("laboratorio?problema=propio", "Escribir mi problema")]
# en el pie, cada menú con las páginas que son suyas aunque no estén en él (Consultas con IA), y el Explorador de relaciones en Datina
MAPA = ("".join(_col(n, [(url_pagina(s), TITULO_DE[s]) for s in _secs_de(items)]) for _, n, items in GRUPOS)
        + "".join(_col(completo, [LAB_TODOS, LAB_EJEMPLO, LAB_MIO] if m == "laboratorio" else
                       [(url_menu(p), nombre_menu(p)) for p in _secs_de(items) + [q for q, d in FUERA_DE_MENU.items() if d == m]])
                  for m, _, completo, _, items in MENUS)
        + _col("Datina", [("nosotros", "Sobre nosotros"), ("nosotros#como-se-hace", "Cómo se hace"),
                          ("nosotros#fuentes", "De dónde salen los datos"), ("usar-datos", "Usar los datos"),
                          *[(url_menu(p), nombre_menu(p)) for p in TEMAS_EXTRA], ("relaciones", "Explorador de relaciones"),
                          ("contacto", "Contacto")]))
assert "<!--MAPA-->" in base
base = base.replace("<!--MAPA-->", MAPA)
# La barra (Fase 2, 23 de octubre de 2026): Temas, Provincias, Historias, Herramientas y Laboratorio, cada uno con su menú (el mismo código que los
# grupos de la etapa 39). data-secs: las páginas del menú, para marcar el de la página actual. data-ir: adónde lleva donde no hay menú
# (el Explorador de relaciones). Los menús siguen la regla del autor del 4 de octubre de 2026: la letra del texto, un solo tamaño y sin
# negrita. Los nombres de los grupos se ven en gris, con esa misma letra, porque en Temas cuatro columnas sin nombre no se entienden
_FLECHA = '<svg class="mas-flecha" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>'
_boton = lambda m, nombre, secs, ir: (f'<button type="button" class="menu-btn grupo-btn" id="gb-{m}" aria-expanded="false" aria-controls="gm-{m}" '
                                     f'data-secs="{" ".join(secs)}" data-ir="{ir}">{e(nombre)}{_FLECHA}</button>')
_barra = _boton("temas", "Temas", ORDEN_TEMAS + TEMAS_EXTRA, "./#secciones") + "".join(_boton(m, corto, _secs_de(items), ir) for m, corto, _, ir, items in MENUS)
_li = lambda p, cls="": f'<li{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}><a href="{url_menu(p)}">{e(nombre_menu(p))}</a></li>'


def _items_tema(items):
    """Las secciones de un grupo de Temas. Una categoría lleva a su página de entrada y debajo, un poco adentro, van sus otras secciones.
    Si la entrada no se llama como la categoría (Economía: Precios y actividad), la categoría es un rótulo sin enlace y van todas debajo"""
    sale = ""
    for it in items:
        if not isinstance(it, tuple):
            sale += _li(it)
        elif TITULO_DE[it[1][0]] == it[0]:
            sale += _li(it[1][0]) + "".join(_li(s, "sub") for s in it[1][1:])
        else:
            sale += f'<li class="cat"><span>{e(it[0])}</span></li>' + "".join(_li(s, "sub") for s in it[1])
    return sale


# Temas en la barra (rediseño de la navegación, maqueta elegida por el autor el 28 de noviembre de 2026: "me encanta este"): cada grupo con
# su nombre en celeste, sus secciones, la página que cuelga de cada una con una línea fina (Migraciones de Población, Sector privado de
# Precios y actividad: las categorías de GRUPOS, sin el rótulo "Economía") y, un paso más adentro y en gris, los capítulos de cada página,
# los mismos de su nav.capitulos (dos o más h2.bloque-grupo con un id g-…). El grupo con más renglones va en dos columnas debajo de su nombre.
# Desde el mismo día (respuesta del autor: "sí, también") el menú del celular lleva lo mismo, cada grupo plegable. Los grupos van en <div>, no en <section>: bloques() toma toda <section> de primer
# nivel como un bloque de página y el armado la sacaba de las demás páginas
_BLOQUE_TEMA = {b["id"]: b for b in bloques(base) if "tema" in b["clases"]}


def _caps_de(p):
    b = _BLOQUE_TEMA.get(p)
    caps = re.findall(r'<h2 class="bloque-grupo" id="(g-[\w-]+)">([^<]+)</h2>', base[b["ini"]:b["fin"]]) if b else []
    return caps if len(caps) >= 2 else []


def _paginas_item(it):
    return list(it[1]) if isinstance(it, tuple) else [it]


def _tema_barra(it):
    pags = _paginas_item(it)
    caps = lambda p: ('<ul class="tm-caps">' + "".join(f'<li><a class="tm-cap" href="{url_menu(p)}#{i}">{e(t)}</a></li>' for i, t in _caps_de(p))
                      + "</ul>") if _caps_de(p) else ""
    rama = ('<ul class="tm-rama">' + "".join(f'<li><a class="tm-t tm-st" href="{url_menu(s)}">{e(nombre_menu(s))}</a>{caps(s)}</li>' for s in pags[1:])
            + "</ul>") if len(pags) > 1 else ""
    return f'<li class="tm-b"><a class="tm-t" href="{url_menu(pags[0])}">{e(nombre_menu(pags[0]))}</a>{caps(pags[0])}{rama}</li>'


_renglones = lambda items: sum(1 + len(_caps_de(p)) for it in items for p in _paginas_item(it))
_GRUPO_ANCHO = max(GRUPOS, key=lambda g: _renglones(g[2]))[0]


def _grupo(pre, clave, nombre, lis, cls=""):
    """Un grupo de un menú, con su nombre a la vista y su lista (pre distingue los id del menú de la barra y los del celular)"""
    return (f'<div class="menu-grupo"><p class="menu-cab" id="{pre}-{clave}">{e(nombre)}</p>'
            f'<ul{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} aria-labelledby="{pre}-{clave}">{lis}</ul></div>')


_sin_tildes = str.maketrans("ÁÉÍÓÚáéíóúÑñ", "AEIOUaeiouNn")
_PROVS = sorted((c for c in NOMBRE_PROV if c != "00"), key=lambda c: NOMBRE_PROV[c].translate(_sin_tildes))
_li_prov = lambda c: (f'<li><a class="con-bandera" href="{PAG_PROV[c]}"><img class="bandera" src="datos/banderas/{c}.png" alt="" '
                      f'width="24" height="16" loading="lazy" decoding="async">{e(NOMBRE_PROV[c])}</a></li>')


def _preg_pagina(p):
    """La pregunta de entrada de una página (la corta, si tiene): la misma que se lee al llegar a ella"""
    m = re.search(rf'<section[^>]*\sid="{re.escape(p)}"[^>]*>.*?<p class="pregunta"(?: data-corta="([^"]*)")?>(.*?)</p>', base, re.S)
    assert m, f"{p}: el menú necesita la pregunta de entrada de la página"
    return html.unescape(m.group(1)) if m.group(1) else texto(m.group(2))


def _enlace_desc(p, desc, cls="mp-item", ico=None):
    """Un enlace con su nombre y una línea que dice qué hay (Historias y Herramientas): la misma letra, la descripción en gris"""
    i = icono_svg(ico).replace('class="iso ', 'class="iso mp-ico ', 1) if ico else ""
    return (f'<a class="{cls}" href="{url_menu(p)}">{i}<span class="mp-txt"><span class="mp-tit">{e(nombre_menu(p))}</span>'
            f'<span class="mp-desc">{e(desc)}</span></span></a>')


# el artículo que destaca el menú Historias: el primero de la lista de Artículos (el mismo orden de esa página: los del país en el tiempo
# primero), con su ícono, su título y su bajada. Nada inventado: si el artículo cambia, cambia solo
_ART_BLOQUE = dict(re.findall(r'<article class="nota" id="(a-[\w-]+)"[^>]*? data-bloque="(\w+)"', base))
_ART_MENU = next(i for b in ("pais", "provincias") for i, *_ in _ARTS_JS if _ART_BLOQUE.get(i) == b)


# Menús en cajas (elegidos por el autor el 30 de noviembre de 2026 entre sus propias maquetas: "es la que más me gusta"). Reemplaza en la
# barra al vidrio con capítulos del 28 de noviembre: cada grupo en su caja, con un ícono en un cuadrado celeste y su nombre en azul, sus
# páginas en renglones con › a la derecha (la de la página actual marcada: lo hace datina.js con aria-current), una tarjeta a la derecha con
# datos de verdad y una fila de accesos abajo. Los capítulos de cada tema quedan en su página y en el menú del celular, que no cambia.
# Los menús de la barra, "Menú B" (29 de diciembre de 2026, diseño del autor, docs/roadmap/NAVEGACION.md): una lista de enlaces a la izquierda
# y, a la derecha, una ficha blanca que muestra el enlace que se apoya con el mouse o se enfoca con el teclado. Reemplaza a los menús en cajas del 30 de
# noviembre y del 1 de diciembre de 2026. El estilo está en scripts/menu-b.css y el cambio de ficha en scripts/menu-b.js: los pide toda página con la
# barra (pagina(), abajo). Abrir, cerrar y el filtro de provincias siguen en datina.js, que busca .prov-filtro.mx-filtro, #mc-prov-cajas, a[data-cod],
# .mx-tarj, .mx-tarj-t, .mx-pill y .prov-vacio: no cambiar esos nombres. El menú del celular ("mp") no cambia
_MN_LUPA = '<svg class="mx-ir-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/></svg>'


def _r1(v):
    """Un decimal, mitad hacia arriba y con coma, como r1() de datina.js"""
    return str(decimal.Decimal(str(v)).quantize(decimal.Decimal("0.1"), decimal.ROUND_HALF_UP)).replace(".", ",")


def _pct1(v):
    """Un porcentaje como pct() de datina.js: un decimal y sin ",0" si es redondo ("10%", no "10,0%", pedido del autor del 2 de diciembre de 2026)"""
    return re.sub(r",0$", "", _r1(v)) + "%"


_SEC_PREG = lambda p: next(s[7] or s[2] for s in SECCIONES if s[0] == p)


def _mn_fila(href, nombre, sub="", ico="", cls="", ficha="", **datos):
    """Una fila de la lista: el ícono, el nombre y, si tiene, su pregunta. menu-b.js lee de ella lo que muestra la ficha: data-ficha es el id de una ficha
    ya armada y, sin ella, la genérica se arma con el ícono, data-etq (la etiqueta), el nombre, la segunda línea (o data-txt) y data-ver (el botón)"""
    atr = (f' data-ficha="{ficha}"' if ficha else "") + "".join(f' data-{k.replace("_", "-")}="{e(v)}"' for k, v in datos.items() if v)
    return (f'<li><a class="mn-item{cls}" href="{href}"{atr}>{ico}<span class="mn-item__txt"><b>{e(nombre)}</b>'
            f'{f"<span>{e(sub)}</span>" if sub else ""}</span></a></li>')


def _mn_ul(filas, rotulo="", ident=""):
    """Las filas de un grupo, con su rótulo arriba si lo tiene"""
    if not rotulo:
        return f'<ul>{"".join(filas)}</ul>'
    return f'<p class="mn-rot" id="mn-r-{ident}">{e(rotulo)}</p><ul aria-labelledby="mn-r-{ident}">{"".join(filas)}</ul>'


def _mn_panel(clase, titulo, lista, lado, botones=(), pie=""):
    """Las tres franjas de un panel: el título con sus botones, la lista con la columna de la ficha y el pie. El título es un <p>, para no sumar un
    encabezado a cada página"""
    acc = "".join(f'<a class="mn-boton{"" if k else " mn-boton--primario"}" href="{u}">{e(t)}</a>' for k, (u, t) in enumerate(botones))
    return (f'<div class="mn {clase}"><div class="mn-cab"><p class="mn-tit">{e(titulo)}</p>{f"""<div class="mn-acc">{acc}</div>""" if acc else ""}</div>'
            f'<div class="mn-cuerpo">{lista}{lado}</div>{pie}</div>')


_mn_cols = lambda cols: f'<div class="mn-lista mn-lista--{len(cols)}">' + "".join(f'<div class="mn-col">{c}</div>' for c in cols) + "</div>"
# la ficha genérica, vacía: la rellena menu-b.js con lo que trae la fila
_MN_MOLDE = ('<a class="mn-ficha mn-ficha--molde" href="#"><span class="mn-ficha__ico" aria-hidden="true"></span><span class="mn-etq"></span>'
             '<span class="mn-ficha__tit"></span><span class="mn-ficha__txt"></span><span class="mn-boton mn-boton--primario"></span></a>')


def _mn_lado(nombre, fichas, ver="", suelto=False):
    return (f'<aside class="mn-lado{" mn-lado--suelto" if suelto else ""}" aria-label="{e(nombre)}"{f""" data-ver="{e(ver)}" """.rstrip() if ver else ""}>'
            f'{fichas}</aside>')


def _mn_ficha(ident, href, adentro, inicial=False, extra=""):
    return f'<a class="mn-ficha{" es-actual" if inicial else ""}" id="mn-f-{ident}" href="{href}"{" data-inicial" if inicial else ""}{extra}>{adentro}</a>'


def _mn_dato(etq, fecha, preg, cifra, ctx, pie, clase=""):
    """El interior de una ficha de dato: el mismo marcado que el de las fichas de la portada (pb-dato). ctx y pie ya vienen como HTML"""
    return (f'<span class="pb-dato__meta"><span class="pb-etq pb-etq--azul">{e(etq)}</span><span class="pb-etq pb-etq--gris">{e(fecha)}</span></span>'
            f'<p class="pb-dato__preg">{e(preg)}</p><span class="pb-dato__cifra">{cifra}</span><p class="pb-dato__ctx">{ctx}</p>'
            f'<span class="pb-pie{clase}">{pie}</span>')


_mn_pie_tit = lambda t: f'<span class="pb-pie__tit"><span>{e(t)}</span></span>'


def _mn_serie(v, tope):
    """Una línea por año (pares de año y valor), sin textos: los años y el último valor van debajo, en pb-pie__ext"""
    W, H = 240, 84
    (x0, _), (x1, ult) = v[0], v[-1]
    X = lambda a: (a - x0) / (x1 - x0) * (W - 8) + 4
    Y = lambda p: H - 4 - p / tope * (H - 12)
    d = "".join(f'{"L" if i else "M"}{X(a):.1f},{Y(p):.1f}' for i, (a, p) in enumerate(v))
    return (f'<svg class="mn-serie" viewBox="0 6 240 76" aria-hidden="true" focusable="false">'
            f'<path class="area" d="{d}L{X(x1):.1f},{H - 4}L{X(x0):.1f},{H - 4}Z"/><path class="eje" d="M4,{H - 4}H{W - 4}"/><path class="lin" d="{d}"/>'
            f'<circle class="ext" cx="{X(x1):.1f}" cy="{Y(ult):.1f}" r="3.5"/></svg>')


# Datos destacados: fijos, que se pasan a mano (pedido del autor del 6 de noviembre de 2026, que además pidió uno de la Antártida). Son los cuatro que
# eligió el 23 de octubre de 2026 (esperanza de vida, salarios, homicidios y petróleo) y cinco más, y desde el 10 de noviembre de 2026 (pedido del autor:
# cuatro por vista y doce en total) la desocupación, los cargos de juez federal sin titular y la nafta. En la computadora se ven de a cuatro y cada tanda
# lleva los cuatro grupos. La cifra es la cifra destacada de la ficha (CLAVE en datina.js), que se calcula en el navegador: el constructor escribe el
# grupo, la pregunta y el enlace, y deja reservado el lugar de la cifra para que la portada no salte. Nunca una ficha de suicidio ni de muertes violentas
DESTACADOS = [("personas", "f-nacimientos"), ("economia", "f-salarios"), ("estado", "f-homicidios"), ("territorio", "f-petroleo"),
              ("personas", "f-esperanza"), ("economia", "f-inflacion"), ("estado", "f-sin-condena"), ("territorio", "f-ant-bases"),
              ("personas", "f-pobreza"), ("economia", "f-desocupacion"), ("estado", "f-jueces-federales"), ("territorio", "f-combustibles")]
assert len(DESTACADOS) % 4 == 0 and all(len({g for g, _ in DESTACADOS[i:i + 4]}) == 4 for i in range(0, len(DESTACADOS), 4)), \
    "datos destacados: cada tanda de cuatro tiene que llevar los cuatro grupos"
# Temas: los 15 temas en tres columnas, en el orden de la portada. La ficha de cada tema es el primer dato destacado de la portada que sea de ese tema o,
# si no hay, de uno de sus subtemas (Energía: Petróleo y gas). Un tema sin dato muestra la ficha genérica. Las fichas van vacías: texto_en_html.mjs copia
# adentro las de la portada, ya escritas, en todas las páginas (data-mn-dato), así el menú y la portada dicen siempre lo mismo. Los subtemas, en el pie
MN_TEMAS_INICIAL = "f-inflacion"  # la ficha que se ve al abrir


def _mn_dato_de(subs):
    return next((i for s in subs for _, i in DESTACADOS if UBIC[i] == s), None)


def _mn_temas():
    filas, fichas, subtemas = [], [], []
    for _, grupo, items in GRUPOS:
        for it in items:
            nom, subs = it if isinstance(it, tuple) else (None, [it])
            s = next(x for x in SECCIONES if x[0] == subs[0])
            nombre = s[1] if nom and nom != s[1] else nom or s[1]  # el mismo de la portada (_tema_portada)
            dato = _mn_dato_de(subs)
            clave = dato and dato.removeprefix("f-")
            filas.append(_mn_fila(url_menu(subs[0]), nombre, s[7] or s[2], icono_svg(SEC_ICONO[subs[0]]), ficha=dato and f"mn-f-{clave}", etq=grupo))
            if dato:
                fichas.append(_mn_ficha(clave, f"{url_pagina(UBIC[dato])}#{dato}", "", dato == MN_TEMAS_INICIAL, f' data-mn-dato="{dato}"'))
            subtemas += subs[1:]
    assert sum("data-inicial" in f for f in fichas) == 1, f"menú Temas: {MN_TEMAS_INICIAL} no es la ficha de ningún tema"
    alto = math.ceil(len(filas) / 3)
    pie = ('<p class="mn-pie">También: ' + ", ".join(f'<a href="{url_menu(p)}">{e(nombre_menu(p))}</a>' for p in subtemas) + "</p>")
    return _mn_panel("mn-temas", "¿Qué querés saber?", _mn_cols([_mn_ul(filas[i:i + alto]) for i in range(0, len(filas), alto)]),
                     _mn_lado("Dato destacado", "".join(fichas) + _MN_MOLDE, "Ver el tema"),
                     [*[(url_menu(p), nombre_menu(p)) for p in TEMAS_EXTRA], ("./#secciones", "Todos los temas")], pie)


# Provincias: las 24 en orden alfabético, en una sola lista que fluye por columnas. Cada una lleva su región estadística del INDEC, con CABA junto a la
# pampeana (la región Gran Buenos Aires del INDEC parte la provincia de Buenos Aires en dos), aprobadas por el autor el 30 de noviembre de 2026. Una sola
# ficha, con el buscador adentro: datina.js apaga las que no coinciden con lo escrito y, si queda una, el botón lleva a su página (sin JavaScript, el campo
# no se ve y el botón lleva a la página de provincia)
REGIONES = [("CABA y región pampeana", ["02", "06", "14", "30", "42", "82"]), ("Noroeste", ["10", "38", "46", "66", "86", "90"]),
            ("Noreste", ["22", "18", "34", "54"]), ("Cuyo", ["50", "70", "74"]), ("Patagonia", ["26", "58", "62", "78", "94"])]
_REGION_DE = {c: n for n, cs in REGIONES for c in cs}
assert sorted(c for _, cs in REGIONES for c in cs) == sorted(c for c in NOMBRE_PROV if c != "00"), "las regiones no tienen las 24 jurisdicciones"


def _mn_provincias():
    bandera = lambda c: f'<img class="bandera" src="datos/banderas/{c}.png" alt="" width="24" height="16" loading="lazy" decoding="async">'
    filas = [_mn_fila(PAG_PROV[c], NOMBRE_PROV[c], ico=bandera(c), cls=" mn-item--prov", cod=c, etq=_REGION_DE[c]) for c in _PROVS]
    ir = url_menu("provincia")
    ficha = ('<div class="mn-ficha es-actual mx-tarj" data-inicial><img class="mn-ficha__band" alt="" width="45" height="30" hidden><span class="mn-etq" hidden></span>'
             '<p class="mn-ficha__tit mx-tarj-t">Cada provincia frente al país</p><p class="mn-ficha__txt">Sus datos, su puesto entre las 24 y cómo cambió.</p>'
             f'<div class="prov-filtro mx-filtro" hidden><label class="solo-lector" for="mc-prov-q">Buscar provincia</label>{_MN_LUPA}'
             '<input type="search" id="mc-prov-q" placeholder="Buscar provincia" autocomplete="off" spellcheck="false" aria-controls="mc-prov-cajas">'
             '<p class="prov-vacio solo-lector" role="status"></p></div>'
             f'<a class="mn-boton mn-boton--primario mx-pill" href="{ir}" data-ir="{ir}">Ver la provincia</a></div>')
    items = [p for p in next(x[4] for x in MENUS if x[0] == "provincias") if p != "provincia"]
    return _mn_panel("mn-provincias", "Las 24 jurisdicciones", f'<div class="mn-lista mn-lista--flujo" id="mc-prov-cajas">{_mn_ul(filas)}</div>',
                     _mn_lado("Buscar provincia", ficha), [(url_menu(p), nombre_menu(p)) for p in items])


# Historias: las partes de Historias con datos y las piezas de Dato por dato (la de la Corte Suprema, con página propia) en una columna, y ocho artículos en
# la otra. La ficha que se ve al abrir es el último artículo (1 de diciembre de 2026, decisión del autor: "siempre el más nuevo"): su pregunta, su
# respuesta y un gráfico chico de su tabla. La respuesta de cada artículo, la misma de la lista de Artículos, la escribe en cada página
# scripts/texto_en_html.mjs (data-mn-art), en castellano y en inglés. El más nuevo es el primero de la lista de
# artículos (ART_SERIE de scripts/partes/articulos.js), que tiene que ser también el primero de la plantilla. Cada artículo que pueda quedar primero
# declara su gráfico en MINI_ART: "provincias" (la más baja, la más alta y el país) o "serie" (una línea por año, como la de V-Dem en Herramientas), sacado
# de su tabla en sitio/datos/. El gráfico tiene que medir lo mismo que la respuesta del artículo. Si el primero no tiene gráfico, el armado frena
_TITULO_CORTE = texto(re.search(r'<article class="lab-pieza[^"]*" id="l-corte-lab".*?<h2[^>]*>(.*?)</h2>', base, re.S).group(1))
# Desde el 31 de diciembre de 2026 también lo usan las Historias de la portada, que muestran los dos artículos más nuevos: el primero en grande y el otro en la
# lista, con su gráfico chico y "corto", su dato en una frase (con su forma en inglés en _FORMAS de scripts/ingles_listas.py). En una "serie", "ref" es el
# valor de la línea punteada con su rótulo, "anios", los años del eje además del primero y el último, y "notas", lo escrito sobre el gráfico: el año, la
# cifra, a qué período corresponde y dónde va ("abajo" de la línea, con su punto y su guía, o al "fin", arriba del último punto)
_MAD_PER, _MAD_FIN = RESUMEN["maddison"]["per"], RESUMEN["maddison"]["periodo_final"]
_pct0 = lambda v: f"{decimal.Decimal(str(v)).quantize(decimal.Decimal('1'), decimal.ROUND_HALF_UP)}%"
MINI_ART = {
    "a-paises-ricos": {"tipo": "serie", "tabla": "maddison_argentina", "x": "anio", "valor": "argentina_frente_europa_occidental", "desde": 1875,
                       "rotulo": lambda: "PBI por habitante de la Argentina, como % del de Europa occidental",
                       "ref": (100, "Igual que Europa occidental"), "anios": [1950, 1990],
                       "notas": lambda: [(1912, _pct0(_MAD_PER["1911-1913"]["eu"]), "en 1911-1913", "abajo"),
                                         (RESUMEN["maddison"]["ultimo"], _pct0(_MAD_PER[_MAD_FIN]["eu"]), f"en {_MAD_FIN}", "fin")],
                       "corto": lambda: (f"Del {_pct0(_MAD_PER['1911-1913']['eu'])} del PBI por habitante de Europa occidental en 1911-1913 "
                                         f"al {_pct0(_MAD_PER[_MAD_FIN]['eu'])} en {_MAD_FIN}")},
    "a-empleo-mujeres": {"tipo": "provincias", "tabla": "empleo_mujeres_provincias", "valor": "pct_mujeres",
                         "rotulo": lambda: f"Mujeres de 25 a 54 años con empleo en {RESUMEN['empleo_mujeres']['anio']}, por provincia, en %",
                         "corto": lambda: (lambda b, a: (f"Con empleo, del {_pct1(b[1])} en {b[0]} al {_pct1(a[1])} en {a[0]} "
                                                         f"(25 a 54 años, {RESUMEN['empleo_mujeres']['anio']})"))(
                             RESUMEN["empleo_mujeres"]["prov_bajas"][0], RESUMEN["empleo_mujeres"]["prov_top"][0])},
}
_ART_NUEVO = _ARTS_JS[0][0]
assert NOTAS[0][0] == _ART_NUEVO, (f"el artículo más nuevo es el primero de la lista de scripts/partes/articulos.js ({_ART_NUEVO}) y tiene que ser "
                                   f"también el primero de la plantilla ({NOTAS[0][0]})")
assert _ART_NUEVO in MINI_ART, (f"el artículo más nuevo ({_ART_NUEVO}) va en la ficha del menú Historias y necesita su gráfico en MINI_ART "
                                "(03_construir_sitio.py): qué tabla y qué columna, que midan lo mismo que su respuesta")


def _mini_provincias(m):
    """El valor del país (la fila "00" de la tabla) y los de las 24 jurisdicciones, de la más baja a la más alta: pares de código y valor"""
    with open(SITIO / "datos" / f"{m['tabla']}.csv", encoding="utf-8", newline="") as f:
        v = {r["codigo_indec"]: float(r[m["valor"]]) for r in csv.DictReader(f)}
    pais = v.pop("00")
    assert len(v) == 24, f"{m['tabla']}: el gráfico del artículo más nuevo necesita las 24 jurisdicciones"
    return pais, sorted(v.items(), key=lambda x: x[1])


def _mini_serie(m):
    """Los pares de año y valor desde m["desde"], sin huecos"""
    with open(SITIO / "datos" / f"{m['tabla']}.csv", encoding="utf-8", newline="") as f:
        v = [(int(r[m["x"]]), float(r[m["valor"]])) for r in csv.DictReader(f) if r[m["valor"]] and int(r[m["x"]]) >= m["desde"]]
    assert len(v) > 100 and all(b[0] - a[0] == 1 for a, b in zip(v, v[1:])), f"{m['tabla']}: el gráfico del artículo más nuevo necesita {m['valor']} de todos los años"
    return v


def _mn_art_provincias(m):
    """La jurisdicción más baja, la más alta y el país (la fila "00" de la tabla) en una línea, como el rango de los datos destacados de la portada"""
    pais, orden = _mini_provincias(m)
    (c0, bajo), *_, (c1, alto) = orden
    ext = "".join(f"<span>{e(NOMBRE_PROV[c])} <b>{_pct1(x)}</b></span>" for c, x in [(c0, bajo), (c1, alto)])
    return (f'<span class="pb-rango" style="--p:{(pais - bajo) / (alto - bajo) * 100:.1f}%"><span class="pb-rango__prom">País <b>{_pct1(pais)}</b></span>'
            f'<span class="pb-rango__eje"></span><i class="pb-rango__min"></i><i class="pb-rango__med"></i><i class="pb-rango__max"></i></span>'
            f'<span class="pb-pie__ext">{ext}</span>')


def _mn_art_serie(m):
    """Una línea por año desde m["desde"], con el primer y el último año debajo. Sin el último valor escrito: la respuesta del artículo, justo arriba, da
    las cifras (en el de los países ricos, promedios de tres años, que no son el punto del último año)"""
    v = _mini_serie(m)
    return _mn_serie(v, max(p for _, p in v)) + f'<span class="pb-pie__ext"><span>{v[0][0]}</span><span>{v[-1][0]}</span></span>'


def _mn_ultimo():
    m = MINI_ART[_ART_NUEVO]
    graf = {"provincias": _mn_art_provincias, "serie": _mn_art_serie}[m["tipo"]](m)
    return _mn_ficha("ultimo", url_pagina(_ART_NUEVO),
                     f'<span class="mn-etq">El último artículo</span><span class="mn-ficha__tit">{e(_NOTA_DE[_ART_NUEVO][2])}</span>'
                     f'<span class="mn-ficha__txt" data-mn-art="{_ART_NUEVO}"></span><span class="pb-pie">{_mn_pie_tit(m["rotulo"]())}{graf}</span>', True)


# el ícono de cada pieza de Dato por dato, el de la página de su tema. Una pieza nueva sin el suyo lleva el de Dato por dato
MN_LAB_ICONO = {"l-pozos": "petroleo", "l-cruces": "cruces"}


def _mn_historias():
    items, titulo = next((x[4], x[2]) for x in MENUS if x[0] == "historias")
    lab, arts = nombre_menu("dato-por-dato"), nombre_menu("articulos")
    partes = [_mn_fila(url_menu(p), nombre_menu(p), _preg_pagina(p), icono_svg(SEC_ICONO[p]), etq=titulo, ver="Ver la sección") for p in items if p != "corte-suprema"]
    piezas = [("corte-suprema", url_menu("corte-suprema"), _TITULO_CORTE)] + [(i, f'{url_menu("dato-por-dato")}#{i}', t) for i, t in LAB_PIEZAS_IDX]
    piezas = [_mn_fila(u, t, ico=icono_svg(SEC_ICONO[MN_LAB_ICONO.get(i, i if i in SEC_ICONO else "dato-por-dato")]), cls=" mn-item--largo", etq=lab,
                       ver="Ver el gráfico") for i, u, t in piezas]
    notas = [_mn_fila(url_pagina(i), _NOTA_DE[i][2], ico=icono_svg(_NOTA_DE[i][0]), cls=" mn-item--largo",
                      **({"ficha": "mn-f-ultimo"} if i == _ART_NUEVO else {"etq": arts, "mn_art": i})) for i, *_ in _ARTS_JS[:8]]
    return _mn_panel("mn-historias", titulo, _mn_cols([_mn_ul(partes) + _mn_ul(piezas, lab, "lab"), _mn_ul(notas, arts, "art")]),
                     _mn_lado("Destacado", _mn_ultimo() + _MN_MOLDE, "Leer el artículo", True))


# Herramientas: tres grupos, cada herramienta con su ícono y la pregunta de su página. "Datos" es nuevo (29 de diciembre de 2026) y suma Consultas con IA,
# que desde la etapa 6 del plan de mejora no estaba en ningún menú (decisión del autor: vuelve solo a este, no al del celular). La ficha que se ve al
# abrir es la línea de la democracia electoral de V-Dem desde 1810 (Salud democrática), y Rutas comerciales tiene la suya, con sus cuatro destinos
MN_HERRAMIENTAS = [[("mapas", "Mapas", ["mesas", "rutas", "migracion-interna"]), ("datos", "Datos", ["consulta-ia"] * CONSULTA_IA + ["catalogo"])],
                   [("enc", "Encuestas y cruces", ["salud-democratica", "mapa-de-creencias", "cruces"])]]
assert sorted(p for col in MN_HERRAMIENTAS for _, _, ps in col for p in ps) == sorted(
    [*next(x[4] for x in MENUS if x[0] == "herramientas"), *[p for p, m in FUERA_DE_MENU.items() if m == "herramientas"]]), \
    "el menú Herramientas (MN_HERRAMIENTAS) no tiene las mismas páginas que MENUS y FUERA_DE_MENU"


def _mn_democracia():
    p = "salud-democratica"
    with open(SITIO / "datos" / "salud_democratica_vdem.csv", encoding="utf-8", newline="") as f:
        v = [(int(r["anio"]), float(r["valor"])) for r in csv.DictReader(f) if r["variable"] == "v2x_polyarchy"]
    assert len(v) > 100, "salud_democratica_vdem.csv: falta la serie de v2x_polyarchy"
    anio, val = v[-1][0], str(decimal.Decimal(str(v[-1][1])).quantize(decimal.Decimal("0.01"), decimal.ROUND_HALF_UP)).replace(".", ",")
    pie = (_mn_pie_tit("Índice de democracia electoral") + _mn_serie(v, 1)
           + f'<span class="pb-pie__ext"><span>{v[0][0]}</span><span>{anio} <b>{val}</b></span></span>')
    return _mn_ficha("democracia", url_menu(p), _mn_dato(nombre_menu(p), str(anio), _SEC_PREG(p), val,
                                                         f"es el índice de democracia electoral de V-Dem para la Argentina en {anio}, en una escala de 0 a 1", pie), True)


def _mn_rutas():
    """La parte de los cuatro destinos principales de lo exportado, del último año (los mismos datos que tenía la tarjeta del menú Temas)"""
    tope = max(v for *_, v in MUNDO_PARTES)
    barras = "".join(f'<span class="pb-barra{"" if k else " pb-barra--mayor"}" style="--v:{v / tope * 100:.1f}%"><span class="pb-barra__txt"><span>{e(n)}</span>'
                     f'<b>{_pct1(v)}</b></span><span class="pb-barra__pista"><span class="pb-barra__valor"></span></span></span>' for k, (_, n, v) in enumerate(MUNDO_PARTES))
    _, pais, parte = MUNDO_PARTES[0]
    # el país, en su propia etiqueta: así pasa al inglés por su nombre (scripts/ingles.py traduce cada texto entre etiquetas)
    return _mn_ficha("rutas", url_menu("rutas"), _mn_dato(nombre_menu("rutas"), str(MUNDO_ANIO), _SEC_PREG("rutas"), _pct1(parte),
                                                          f"de lo exportado por la Argentina en {MUNDO_ANIO} fue a <span>{e(pais)}</span>",
                                                          _mn_pie_tit(f"De lo exportado en {MUNDO_ANIO}") + barras, " pb-pie--barras"))


def _mn_herramientas():
    fichas = {"salud-democratica": "mn-f-democracia", "rutas": "mn-f-rutas"}
    col = lambda grupos: "".join(_mn_ul([_mn_fila(url_menu(p), nombre_menu(p), _SEC_PREG(p), icono_svg(SEC_ICONO[p]), ficha=fichas.get(p), etq=n)
                                         for p in ps], n, i) for i, n, ps in grupos)
    return _mn_panel("mn-herramientas", next(x[2] for x in MENUS if x[0] == "herramientas"), _mn_cols([col(c) for c in MN_HERRAMIENTAS]),
                     _mn_lado("Herramienta destacada", _mn_democracia() + _mn_rutas() + _MN_MOLDE, "Ver la herramienta"))


# Laboratorio (2 de enero de 2027, pedido del autor: "como temas"): los temas de la entrada en dos columnas, cada uno con su pregunta. Al apoyar uno, la
# ficha genérica dice cuántos problemas tiene y cuáles. La que se ve al abrir es la otra entrada, los problemas propios de cada provincia, con la foto de
# satélite de uno de sus lugares (Río Grande), que se baja recién cuando se abre el menú
MN_LAB_FOTO = "p94b"


def _mn_laboratorio():
    # los problemas de un tema, en una oración: el primero con mayúscula
    cuales = lambda t: ", ".join(x if k == 0 else x[0].lower() + x[1:] for k, x in enumerate(t["problemas"]))
    filas = [_mn_fila(f'{LAB_TODOS[0]}#{t["ancla"]}', t["nombre"], t["pregunta"], icono_svg(t["icono"]), etq=f'{len(t["problemas"])} problemas', txt=cuales(t)) for t in LAB_TEMAS]
    alto = math.ceil(len(filas) / 2)
    foto = f"{MN_LAB_FOTO}-c.webp"
    v = hashlib.sha1((laboratorio_sitio.LAB / "fotos" / foto).read_bytes()).hexdigest()[:10]
    lugares = (f'<img class="mn-ficha__foto" src="img/laboratorio/{foto}?v={v}" alt="" width="360" height="360" loading="lazy" decoding="async">'
               f'<span class="mn-etq">{LAB_PROPIOS} problemas</span><span class="mn-ficha__tit">Dos de cada provincia</span>'
               '<span class="mn-ficha__txt">Uno de una zona amplia y otro de una ciudad, con su foto de satélite.</span>'
               '<span class="mn-boton mn-boton--primario">Elegir provincia</span>')
    return _mn_panel("mn-laboratorio", _SEC_PREG("laboratorio"), _mn_cols([_mn_ul(filas[i:i + alto]) for i in range(0, len(filas), alto)]),
                     _mn_lado("Laboratorio", _mn_ficha("lugares", f"{LAB_TODOS[0]}#donde", lugares, True) + _MN_MOLDE, "Ver los problemas"),
                     [LAB_TODOS, LAB_EJEMPLO], f'<p class="mn-pie">¿No está el tuyo? <a href="{LAB_MIO[0]}">{LAB_MIO[1]}</a></p>')


def contenido_menu(m, pre):
    """Lo que lleva cada menú (rediseño de la navegación, 28 de noviembre de 2026). El de la barra (pre "mc") y la parte del menú del
    celular (pre "mp") llevan los mismos enlaces en el mismo orden: en el celular, los grupos de Temas se pliegan y en Provincias los atajos
    van antes de la lista, para no quedar debajo de 24 nombres"""
    movil = pre == "mp"
    if not movil:
        return {"temas": _mn_temas, "provincias": _mn_provincias, "historias": _mn_historias, "herramientas": _mn_herramientas, "laboratorio": _mn_laboratorio}[m]()
    if m == "temas":
        cols = "".join(f'<details class="menu-sub" name="{pre}-temas"><summary>{e(n)}{_FLECHA}</summary><ul class="tm-lista">{"".join(_tema_barra(it) for it in items)}</ul></details>'
                       for g, n, items in GRUPOS)
        # el pie del menú: la cifra clave de cada tema (Datos destacados) y la entrada de Temas en la portada
        return cols + ('<div class="mp-pie">' + "".join(_enlace_desc(p, "La cifra clave de cada ficha, tema por tema", "mp-pie-a") for p in TEMAS_EXTRA)
                       + _enlace_desc_url("./#secciones", "Todos los temas", TODOS_LOS_GRUPOS, "mp-pie-a") + "</div>")
    items = next(x[4] for x in MENUS if x[0] == m)
    if m == "provincias":
        # un campo filtra la lista mientras se escribe (lo activa datina.js: sin JavaScript no se ve). La lista sigue en orden alfabético
        filtro = (f'<div class="prov-filtro" hidden><label class="solo-lector" for="{pre}-prov-q">Buscar provincia</label>'
                  f'<input type="search" id="{pre}-prov-q" placeholder="Buscar provincia" autocomplete="off" spellcheck="false" aria-controls="{pre}-24">'
                  f'<p class="prov-vacio" role="status"></p></div>')
        lista = (f'<div class="menu-grupo prov-grupo"><p class="menu-cab" id="{pre}-24-t">Las 24 jurisdicciones</p>{filtro}'
                 f'<ul class="prov-lista" id="{pre}-24" aria-labelledby="{pre}-24-t">{"".join(_li_prov(c) for c in _PROVS)}</ul></div>')
        atajos = '<ul class="mp-atajos" aria-label="Para comparar las provincias">' + "".join(_li(p) for p in items) + "</ul>"
        return atajos + lista if movil else lista + atajos
    if m == "historias":
        cats = "".join(f'<li{" class=" + chr(34) + "sub" + chr(34) if p == "corte-suprema" else ""}>'
                       + (_li(p)[4:-5] if p == "corte-suprema" else _enlace_desc(p, _preg_pagina(p))) + "</li>" for p in items)
        i, ico, sec, t = _ART_MENU, *_NOTA_DE[_ART_MENU][:2], _NOTA_DE[_ART_MENU][2]
        dek = next(d for x, _, d in _ARTS_JS if x == i)
        destacada = (f'<a class="mp-destacada" href="{url_pagina(i)}"><span class="mp-dest-ico">{icono_svg(ico)}</span><span class="mp-txt">'
                     f'<span class="mp-tipo">Artículo</span><span class="mp-tit">{e(t)}</span><span class="mp-desc">{e(dek)}</span></span></a>')
        return f'<ul class="mp-cats">{cats}</ul>{destacada}'
    if m == "herramientas":
        # una tarjeta por herramienta, con su ícono y la pregunta de su página. El Catálogo, que no es una herramienta para explorar sino
        # para bajar los datos, va abajo a todo el ancho
        sec = {s[0]: s for s in SECCIONES}
        tarjeta = lambda p, cls: f'<li class="{cls}">' + _enlace_desc(p, sec[p][7] or sec[p][2], "mp-herr", SEC_ICONO[p]) + "</li>"
        return ('<ul class="mp-herrs">' + "".join(tarjeta(p, "") for p in items if p != "catalogo")
                + "".join(tarjeta(p, "mp-ancha") for p in items if p == "catalogo") + "</ul>")
    if m == "laboratorio":
        # primero la página entera y la entrada por provincia, después los temas con su pregunta, y abajo el ejemplo y el problema propio
        enl = lambda u, nombre, desc: f'<li>{_enlace_desc_url(u, nombre, desc, "mp-item")}</li>'
        return ('<ul class="mp-cats">' + enl(*LAB_TODOS, f"{LAB_PROPIOS} de las provincias y {LAB_CUANTOS - LAB_PROPIOS} por tema")
                + enl(f"{LAB_TODOS[0]}#donde", "Dos de cada provincia", "Uno de una zona amplia y otro de una ciudad")
                + "".join(enl(f'{LAB_TODOS[0]}#{t["ancla"]}', t["nombre"], t["pregunta"]) for t in LAB_TEMAS) + '</ul><div class="mp-pie">'
                + _enlace_desc_url(*LAB_EJEMPLO, "El recorrido entero, ya completo", "mp-pie-a")
                + _enlace_desc_url(*LAB_MIO, "Si el tuyo no está en la lista", "mp-pie-a") + "</div>")
    raise ValueError(m)


def _enlace_desc_url(u, nombre, desc, cls):
    return f'<a class="{cls}" href="{u}"><span class="mp-txt"><span class="mp-tit">{e(nombre)}</span><span class="mp-desc">{e(desc)}</span></span></a>'


_PARTES = [("temas", "Temas")] + [(m, corto) for m, corto, *_ in MENUS]
_grupos_menu = "".join(f'<nav class="menu-panel grupo-panel panel-{m}" id="gm-{m}" aria-labelledby="gb-{m}" hidden>{contenido_menu(m, "mc")}</nav>'
                       for m, _ in _PARTES)
# hasta 1080 píxeles la barra no tiene lugar: un botón "Menú" con las mismas partes, plegables
# Desde el rediseño de la navegación (28 de noviembre de 2026) es un panel propio, no una lista debajo del botón: arriba el buscador (abre la
# lupa, el mismo buscador de toda la página) y las partes, de a una abierta por vez (name, y datina.js donde el navegador no lo entiende)
_LUPA_ICO = ('<svg class="ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31'
             'l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg>')
_menu = (f'<button type="button" class="menu-buscar" data-abre-lupa>{_LUPA_ICO}<span>Buscar datos, temas, provincias</span></button>'
         + "".join(f'<details class="menu-parte" name="mp-partes" data-parte="{m}"><summary>{e(n)}{_FLECHA}</summary><div class="menu-parte-cont">{contenido_menu(m, "mp")}</div></details>'
                   for m, n in _PARTES))
# Los temas de la portada: desde el 28 de diciembre de 2026 (portada opción B, diseño del autor), un solo bloque con un riel de pestañas, una por
# grupo, y al lado sus temas (ícono, nombre y pregunta corta). Los enlaces de los cinco grupos están siempre en el HTML: scripts/portada-b.js
# esconde los que no son del grupo elegido, y sin JavaScript se ven todos. El título de cada grupo conserva su id (tg-economia), al que llevan los
# menús y las migas. Los subtemas (Migraciones, Sector privado...) siguen solo en los menús, en el pie y en la fila de su categoría (pedido del
# autor del 2 de diciembre de 2026). Los escribe el constructor: si los pusiera datina.js al llegar, lo de abajo saltaría
_SEC = {s[0]: s for s in SECCIONES}


def _caja_home(ico, grande=False):
    return f'<span class="pb-caja{" pb-caja--g" if grande else ""}">{icono_svg(ico)}</span>'


def _tema_portada(it):
    nom, subs = it if isinstance(it, tuple) else (None, [it])
    s = _SEC[subs[0]]
    # Fase 2, paso 2: si la entrada de la categoría no se llama como ella (Economía: Precios y actividad), el tema lleva el nombre de su
    # página, como en los menús
    cat = bool(nom and nom != s[1])
    return (f'<a class="pb-item" href="{url_pagina(s[0])}">{_caja_home(SEC_ICONO[s[0]], True)}<span class="pb-item__txt">'
            f'<b style="view-transition-name:t-{s[0]}">{e(s[1] if cat else nom or s[1])}</b><span>{e(s[7] or s[2])}</span></span></a>')


def _tab_portada(k, g, n, items):
    return (f'<button class="pb-temas__tab" type="button" role="tab" id="pb-tab-{g}" aria-controls="pb-tema-{g}" aria-selected="{"false" if k else "true"}">'
            f'<span>{e(n)}</span><small aria-hidden="true">{len(items)}</small><span class="solo-lector">{len(items)} tema{"" if len(items) == 1 else "s"}</span></button>')


_temas_portada = ('<div class="pb-temas__riel" role="tablist" aria-labelledby="sec-titulo" aria-orientation="vertical">'
                  + "".join(_tab_portada(k, *x) for k, x in enumerate(GRUPOS)) + '</div><div class="pb-temas__detalle">'
                  + "".join(f'<div class="pb-tema" role="tabpanel" id="pb-tema-{g}" aria-labelledby="pb-tab-{g}"><h3 class="pb-tema__tit" id="tg-{g}">{e(n)}</h3>'
                            f'<div class="pb-tema__lista">{"".join(_tema_portada(it) for it in items)}</div></div>' for g, n, items in GRUPOS) + "</div>")

# ---------- la portada de la Fase 2 (paso 2, diseño aprobado por el autor el 23 de octubre de 2026, docs/rediseno_fase2.md) ----------
# Preguntas de ejemplo del buscador (EJEMPLOS, arriba): cada una lleva a su ficha, y tiene que seguir en la lista del buscador
_preg_js = js[js.index("const PREG = ["):js.index("\n];", js.index("const PREG = ["))]
for _id, _q in EJEMPLOS:
    assert f'["{_q}"' in _preg_js and f'"#{_id}"' in _preg_js, f"la pregunta de ejemplo {_q} ya no está en PREG"
# Datos destacados: cuáles son, en DESTACADOS (arriba: el menú Temas también los usa)
# la pregunta de cada dato destacado (D7 del plan del 26 de octubre de 2026): la cifra es la del país, así que la pregunta también. La de
# la ficha pregunta por las provincias, que muestra su gráfico
_PREG_DEST = {"f-esperanza": "¿Cuántos años se vive en la Argentina?", "f-salarios": "¿Cuánto se gana en un empleo privado registrado?",
              "f-homicidios": "¿Cuántas víctimas de homicidio hay en la Argentina?", "f-petroleo": "¿Cuánto petróleo produce el país?",
              "f-nacimientos": "¿Cuántos chicos nacen por año?", "f-inflacion": "¿Cuánto suben los precios?",
              "f-pobreza": "¿Cuántas personas viven bajo la línea de pobreza?", "f-sin-condena": "¿Qué parte de las personas presas no tiene condena?",
              "f-ant-bases": "¿Cuántas bases tiene la Argentina en la Antártida?", "f-desocupacion": "¿Cuánta gente busca trabajo y no consigue?",
              "f-jueces-federales": "¿Qué parte de los cargos de juez federal no tiene titular?", "f-combustibles": "¿Cuánto cuesta la nafta?"}
_clave_js = js[js.index("const CLAVE = {"):js.index("\n};", js.index("const CLAVE = {"))]
_ficha = {f[0]: f for f in FICHAS}
_nombre_grupo = {g: n for g, n, _ in GRUPOS}
for _g, _id in DESTACADOS:
    assert f'"{_id}":' in _clave_js, f"{_id}: el dato destacado necesita una cifra destacada (CLAVE)"
    assert _id not in TEXTO_ANTES and _ficha[_id][2], f"{_id}: no puede ser un dato destacado o le falta la pregunta fija"
    assert GRUPO_DE[_ficha[_id][1]][0] == _g, f"{_id}: no es del grupo {_g}"
# Desde el 28 de diciembre de 2026 (portada opción B), tres páginas de cuatro fichas con cinco lugares: el grupo y la fecha, la pregunta, la cifra, el
# contexto y el pie, un gráfico chico. La fecha, la cifra, el contexto y el pie los calcula datina.js y los deja escritos texto_en_html.mjs
_destacados = "".join('<div class="pb-tanda">' + "".join(
    f'<a class="pb-dato" href="{url_pagina(UBIC[i])}#{i}" data-clave="{i}"><span class="pb-dato__meta"><span class="pb-etq pb-etq--azul">{e(_nombre_grupo[g])}</span>'
    f'<span class="pb-etq pb-etq--gris pb-dato__fecha"></span></span><h3 class="pb-dato__preg">{e(_PREG_DEST[i])}</h3><span class="pb-dato__cifra"></span>'
    '<p class="pb-dato__ctx"></p><span class="pb-pie"></span></a>' for g, i in DESTACADOS[k:k + 4]) + "</div>" for k in range(0, len(DESTACADOS), 4))
# La página de datos destacados (segunda fase del brief de pulido, 6 de noviembre de 2026): la cifra destacada de cada ficha de los cuatro grupos de temas, en
# el orden de GRUPOS y de la página de cada tema. Respuestas del autor de ese día: una sola columna, sin tarjetas, el grupo una vez como título y en cada dato
# su tema, con la pregunta de su ficha. Los doce de la portada llevan la misma pregunta que allá, para que un dato no tenga dos. Las fichas sin cifra
# destacada (SIN_CIFRA en prueba_cifras.mjs: temas sensibles, Instituciones políticas, encuestas) no están en CLAVE, y Curiosidades no es de ningún grupo. Como
# en la portada, la cifra y su texto los escribe datina.js, y el enlace es la pregunta, para que el lector de pantalla no lea el dato entero
_dd_clave = set(re.findall(r'"(f-[\w-]+)":', _clave_js))
_dd_grupos = [(g, n, [f for s in _secs_de(items) for f in FICHAS if f[1] == s and f[0] in _dd_clave]) for g, n, items in GRUPOS]
_N_DATOS_DEST = sum(len(fs) for _, _, fs in _dd_grupos)
for _, _, _fs in _dd_grupos:
    for _f in _fs:
        assert _f[0] not in TEXTO_ANTES and not _f[6], f"{_f[0]}: una ficha de un tema sensible no puede estar en Datos destacados"
        assert _f[2], f"{_f[0]}: a la ficha le falta la pregunta fija, y la necesita en Datos destacados"
# Desde el 15 de noviembre de 2026, "Pulso": el autor pidió algo radicalmente distinto y eligió, entre cinco bocetos con capturas (después de mirar ONS,
# Our World in Data, USAFacts, Gapminder, The Pudding y el tablero de Alemania), un tablero con un minigráfico en cada dato, "sin el botón de todos, solo
# los filtros, y mucho más lindos, con transiciones más lindas". Los filtros son el conmutador del sitio (la marca se desliza al elegido) con los cuatro
# grupos y nombres cortos, para que entren en el celular. Cada dato es una celda con el ícono y el nombre de su tema, la pregunta (el enlace, que
# cubre la celda), la cifra, qué mide y el minigráfico, que dibuja datina.js con la serie del país o las 24 jurisdicciones (SERIE_CIFRA). Sin
# JavaScript se ven los cuatro grupos, sin minigráficos
_DD_CORTO = {"personas": "Personas", "economia": "Trabajo", "estado": "Estado", "territorio": "Territorio", "cultura": "Deportes"}
assert set(_DD_CORTO) == {g for g, _, _ in _dd_grupos}, "Datos destacados: un grupo nuevo necesita su nombre corto en _DD_CORTO"
_datos_destacados = (f'<div class="conmutador dd-grupos" role="group" aria-label="Grupo de temas" data-propio style="--n:{len(_dd_grupos)}" hidden>'
                     + "".join(f'<button type="button" data-g="{g}" aria-pressed="{"true" if k == 0 else "false"}" title="{e(n)}">{_DD_CORTO[g]}</button>'
                               for k, (g, n, _) in enumerate(_dd_grupos)) + "</div>"
                     + "".join(f'<section class="dd-grupo" data-grupo="{g}" aria-labelledby="dd-{g}"><h2 class="dd-grupo-tit" id="dd-{g}">{e(n)}</h2><ul class="dd-grilla">'
                               + "".join(f'<li class="dd-dato" data-clave="{f[0]}" data-tema="{f[1]}"><span class="dd-tema">{icono_svg(SEC_ICONO[f[1]]) if f[1] in SEC_ICONO else ""}'
                                         f'{e(TITULO_DE[f[1]])}</span><h3 class="dd-preg"><a href="{url_pagina(UBIC[f[0]])}#{f[0]}">{e(_PREG_DEST.get(f[0], f[2]))}</a></h3>'
                                         '<span class="c-num"></span><span class="c-txt"></span><span class="dd-mini"></span></li>' for f in fs) + "</ul></section>"
                               for g, n, fs in _dd_grupos))
# Provincias ya no va en la portada (3 de diciembre de 2026, pedido del autor: "ya está en el mapa, queda muy redundante"). Fue una
# lista de las 24 jurisdicciones con su bandera, del 2 al 3 de diciembre por región y el 3 con la silueta de cada una. A cada perfil se
# llega desde el mapa de la portada y, con el teclado (que saltea el mapa), desde el menú Provincias de la barra
# Historias con datos: seis notas desde el 28 de diciembre de 2026 (portada opción B). Desde el 31 de diciembre de 2026 (el autor eligió la opción C de una
# maqueta con tres) la más nueva va en grande, con su gráfico, y las otras cinco en una lista, cada una con un gráfico chico de sus datos y su dato en
# una frase, sin ícono, sin tema y sin cada cuánto se actualiza. La primera de la lista es el artículo de la relación más marcada (regla aprobada el 5 de
# octubre de 2026), que cambia solo con los datos: la calcula y la dibuja filaHome, en scripts/partes/articulos.js, y la escribe texto_en_html.mjs. Las
# demás se escriben acá: el segundo artículo más nuevo (MINI_ART, arriba), las piezas de Dato por dato con página propia y los dos artículos elegidos por
# el autor (HISTORIAS_FIJAS, que scripts/partes/articulos.js no elige). Los gráficos chicos no llevan texto: la frase de al lado da las cifras
HISTORIAS_FIJAS = ["a-salario-real", "a-nombres-provincias"]


# ---- los gráficos chicos: 72 por 52, sin texto
_mini_svg = lambda dentro: f'<svg viewBox="0 0 72 52" aria-hidden="true" focusable="false">{dentro}</svg>'


def _mini_linea(v, lo, hi, ref=None, area=False):
    """Una línea de 72 por 52 con el último punto marcado. El área va solo si la escala arranca en cero"""
    assert not area or lo == 0
    X, Y = lambda i: 4 + i / (len(v) - 1) * 64, lambda y: 48 - (y - lo) / (hi - lo) * 44
    d = "".join(f'{"L" if i else "M"}{X(i):.1f},{Y(y):.1f}' for i, y in enumerate(v))
    return _mini_svg((f'<path class="area" d="{d}L68,48L4,48Z"/>' if area else "") + (f'<path class="ref" d="M4,{Y(ref):.1f}H68"/>' if ref is not None else "")
                     + f'<path class="lin" d="{d}"/><circle class="f" cx="68" cy="{Y(v[-1]):.1f}" r="3.5"/>')


def _mini_art(m):
    if m["tipo"] == "serie":
        v = [p for _, p in _mini_serie(m)]
        return _mini_linea(v, 0, max(v) * 1.08, m["ref"][0] if "ref" in m else None, True)
    pais, orden = _mini_provincias(m)
    bajo, alto = orden[0][1], orden[-1][1]
    return _mini_svg('<path class="eje" d="M6,26H66"/><circle class="c" cx="6" cy="26" r="6"/><circle class="f" cx="66" cy="26" r="6"/>'
                     f'<circle class="med" cx="{6 + (pais - bajo) / (alto - bajo) * 60:.1f}" cy="26" r="5"/>')


def _mini_corte():
    """Un asiento por lugar de la Corte que fija la ley: llenos los ocupados y punteados los vacantes. Sin colores de partido"""
    n, llenos = RESUMEN["corte"]["ley_hoy"], len(RESUMEN["corte"]["hoy"])
    cols = -(-n // 2)
    s = min(20, (72 - 6 * (cols - 1)) / cols)
    return _mini_svg("".join(f'<rect class="{"f" if i < llenos else "vac"}" x="{i % cols * (s + 6) + 1:.1f}" y="{3 + i // cols * (s + 6) + 1:.1f}" '
                             f'width="{s - 2:.1f}" height="{s - 2:.1f}" rx="3"/>' for i in range(n)))


def _corto_corte():
    """"La Corte desde abril de 2025: dos por Mauricio Macri, uno por Néstor Kirchner y dos lugares vacantes": quién designó a los jueces, de más a menos. La
    fecha es la del último cambio de la tabla, que se carga a mano, y no la de hoy: el 1 de enero diría un año que nadie revisó"""
    with open(RAIZ / "datos" / "manual" / "corte_jueces.csv", encoding="utf-8", newline="") as f:
        ult = max(d for r in csv.DictReader(f) for d in (r["fecha_jura"], r["fecha_cese"]) if d)
    desde = f"{'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()[int(ult[5:7]) - 1]} de {ult[:4]}"
    num = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"]
    por, vac = collections.Counter(j["designado_por"] for j in RESUMEN["corte"]["hoy"]).most_common(), RESUMEN["corte"]["vacantes"]
    partes = [f"{num[k]} por {q}" for q, k in por] + ([f"{num[vac]} lugares vacantes" if vac > 1 else "un lugar vacante"] if vac else [])
    t = " y ".join([", ".join(partes[:-1]), partes[-1]] if len(partes) > 1 else partes)
    return f"La Corte desde {desde}: {t}"


def _mini_nombres():
    """Un cuadrado por jurisdicción: llenos, donde ganó el nombre de varón más elegido"""
    return _mini_svg("".join(f'<rect class="{"f" if i < RESUMEN["curiosidades"]["varon_prov_n"] else "c"}" x="{.5 + i % 6 * 12.4:.1f}" y="{1.5 + i // 6 * 12.4:.1f}" '
                             'width="9" height="9" rx="1.5"/>' for i in range(24)))


def _hist_salario():
    """El salario real del sector privado registrado, mes a mes: el gráfico y la frase, del primer mes de la tabla (= 100) al último"""
    with open(SITIO / "datos" / "salario_real_mensual.csv", encoding="utf-8", newline="") as f:
        v = [(r["periodo"], float(r["privado"])) for r in csv.DictReader(f) if r["privado"]]
    ys = [y for _, y in v]
    assert ys[0] == 100, "salario_real_mensual: el primer mes ya no es la base 100"
    meses = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
    mes = lambda p: f"{meses[int(p[5:7]) - 1]} de {p[:4]}"
    dif = _pct1(abs(ys[-1] - 100))
    compara = f"lo mismo que en {mes(v[0][0])}" if dif in ("0%", "0,0%") else f"{dif} {'menos' if ys[-1] < 100 else 'más'} que en {mes(v[0][0])}"
    aire = (max(ys) - min(ys)) * .08
    return _mini_linea(ys, min(ys) - aire, max(ys) + aire, 100), f"En {mes(v[-1][0])} compra {compara} (sector privado registrado)"


HISTORIAS_MINI = {
    "corte-suprema": lambda: (_mini_corte(), _corto_corte()),
    "a-salario-real": _hist_salario,
    "a-nombres-provincias": lambda: (_mini_nombres(), f"{RESUMEN['curiosidades']['varon_prov']}, el nombre de varón más elegido en "
                                     f"{RESUMEN['curiosidades']['varon_prov_n']} de las 24 jurisdicciones, en {RESUMEN['curiosidades']['nom_anio']}"),
}


def _graf_serie(m):
    """El gráfico de la nota grande: una línea por año desde cero. El dibujo se estira al ancho de la tarjeta y los textos van aparte, en HTML, así miden
    lo mismo en la computadora y en el celular"""
    v = _mini_serie(m)
    (x0, _), (x1, ult), tope = v[0], v[-1], max(p for _, p in v) * 1.12
    X, Y, val = lambda a: (a - x0) / (x1 - x0) * 100, lambda p: 100 - p / tope * 100, dict(v)
    d = "".join(f'{"L" if i else "M"}{X(a):.2f},{Y(p):.2f}' for i, (a, p) in enumerate(v))
    ref, sobre = m.get("ref"), []
    if ref:
        sobre.append(f'<span class="pb-graf__ref" style="bottom:{100 - Y(ref[0]):.1f}%">{e(ref[1])}</span>')
    for anio, cifra, per, lado in m["notas"]():
        texto_ = f"<b>{cifra}</b> <span>{e(per)}</span>"
        if lado == "abajo":
            sobre.append(f'<i class="pb-graf__guia" style="left:{X(anio):.1f}%;top:{Y(val[anio]):.1f}%"></i><i class="pb-graf__punto" style="left:{X(anio):.1f}%;top:{Y(val[anio]):.1f}%"></i>'
                         f'<span class="pb-graf__nota" style="left:{X(anio):.1f}%;top:{Y(val[anio]) + 34:.1f}%">{texto_}</span>')
        else:
            # arriba de lo más alto del último tercio de la línea, que es lo que ocupa el texto en el celular (en 320 píxeles ocupa más y sube con el estilo)
            alto = max(p for a, p in v if a >= x1 - (x1 - x0) / 3)
            sobre.append(f'<i class="pb-graf__guia" style="left:100%;top:{Y(alto) - 1:.1f}%;height:{Y(val[anio]) - Y(alto) + 1:.1f}%"></i>'
                         f'<span class="pb-graf__nota pb-graf__nota--fin" style="bottom:{100 - Y(alto) + 2:.1f}%">{texto_}</span>')
    eje = sorted({x0, x1, *m.get("anios", []), *(a for a, _, _, lado in m["notas"]() if lado == "abajo")})
    return ('<span class="pb-graf"><span class="pb-graf__area"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
            f'<path class="area" d="{d}L100,100L0,100Z"/>' + (f'<path class="ref" d="M0,{Y(ref[0]):.2f}H100"/>' if ref else "") + f'<path class="lin" d="{d}"/></svg>'
            f'<i class="pb-graf__ult" style="top:{Y(ult):.1f}%"></i>{"".join(sobre)}</span><span class="pb-graf__anios" aria-hidden="true">'
            + "".join(f'<span style="left:{X(a):.1f}%">{a}</span>' for a in eje) + "</span></span>")


def _graf_provincias(m):
    """El gráfico de la nota grande cuando es por provincia: un punto por jurisdicción en una línea, con nombre la más baja, la más alta y el país"""
    pais, orden = _mini_provincias(m)
    (c0, bajo), *_, (c1, alto) = orden
    X = lambda p: (p - bajo) / (alto - bajo) * 100
    return (f'<span class="pb-graf pb-graf--tira" style="--p:{X(pais):.1f}%"><span class="pb-rango__prom">País <b>{_pct1(pais)}</b></span><span class="pb-graf__tira">'
            + "".join(f'<i style="left:{X(p):.1f}%"></i>' for _, p in orden) + '<i class="pb-graf__pais" style="left:var(--p)"></i></span><span class="pb-pie__ext">'
            + "".join(f"<span>{e(NOMBRE_PROV[c])} <b>{_pct1(x)}</b></span>" for c, x in [(c0, bajo), (c1, alto)]) + "</span></span>")


def _historia_fila(p, titulo, mini, corto):
    return (f'<a class="pb-historia" href="{url_pagina(p)}"><span class="pb-mini">{mini}</span><span class="pb-historia__txt">'
            f'<b style="view-transition-name:t-{p}">{e(titulo)}</b><small>{e(corto)}</small></span></a>')


def _historia_grande(p):
    m = MINI_ART[p]
    return (f'<a class="pb-historia pb-historia--g" href="{url_pagina(p)}"><span class="pb-historia__txt"><span class="pb-etq pb-etq--azul">{e(_SEC[_NOTA_DE[p][1]][1])}</span>'
            f'<b style="view-transition-name:t-{p}">{e(_NOTA_DE[p][2])}</b><small>{e(m["rotulo"]())}</small></span>'
            f'{ {"serie": _graf_serie, "provincias": _graf_provincias}[m["tipo"]](m)}</a>')


# los dos más nuevos, sin los dos fijos. Tienen que estar en MINI_ART: un artículo nuevo entra con su gráfico y su frase, y el que era el más nuevo ya los tiene
_HIST_NUEVOS = [i for i, *_ in _ARTS_JS if i not in HISTORIAS_FIJAS][:2]
for _i in _HIST_NUEVOS:
    assert _i in MINI_ART and "corto" in MINI_ART[_i], f'{_i} va en las Historias de la portada y necesita su gráfico y su frase ("corto") en MINI_ART'
assert set(HISTORIAS_MINI) == {i for i, *_ in PIEZAS} | set(HISTORIAS_FIJAS), "HISTORIAS_MINI: las piezas con página propia y los artículos fijos de la portada"
_historias_home = (_historia_grande(_HIST_NUEVOS[0]) + '<div class="pb-lista" data-art-fuerte>'
                   + _historia_fila(_HIST_NUEVOS[1], _NOTA_DE[_HIST_NUEVOS[1]][2], _mini_art(MINI_ART[_HIST_NUEVOS[1]]), MINI_ART[_HIST_NUEVOS[1]]["corto"]())
                   + "".join(_historia_fila(i, html.unescape(t), *HISTORIAS_MINI[i]()) for i, _, t, _ in PIEZAS)
                   + "".join(_historia_fila(i, _NOTA_DE[i][2], *HISTORIAS_MINI[i]()) for i in HISTORIAS_FIJAS) + "</div>")
_js_articulos = (RAIZ / "scripts" / "partes" / "articulos.js").read_text(encoding="utf-8")
assert f"const HISTORIAS_FIJAS = {json.dumps(HISTORIAS_FIJAS)};" in _js_articulos, "HISTORIAS_FIJAS no es la misma en 03 y en scripts/partes/articulos.js"


# Herramientas: Consultas con IA y las del menú, en su orden. Desde la etapa 6 del plan de mejora Ordenar las 24 y Departamentos están en Provincias
# (arriba), el Diagnóstico educativo en Educación y el consultor de pobreza en Pobreza y hogares
def _tarjeta_herr(p):
    return (f'<a class="pb-herr" href="{url_menu(p)}">{_caja_home(SEC_ICONO[p])}<b style="view-transition-name:t-{p}">{e(_SEC[p][1])}</b>'
            f'<span>{e(_SEC[p][7] or _SEC[p][2])}</span></a>')


_herramientas_home = "".join(_tarjeta_herr(p) for p in [q for q, m in FUERA_DE_MENU.items() if m == "herramientas"]
                             + _secs_de(next(x[4] for x in MENUS if x[0] == "herramientas")))
for marca, valor in {"<!--TEMAS-BARRA-->": _barra, "<!--TEMAS-MENU-->": _menu, "<!--GRUPOS-MENU-->": _grupos_menu, "<!--CATALOGO-->": _catalogo,
                     "<!--DESTACADOS-->": _destacados, "<!--DATOS-DESTACADOS-->": _datos_destacados,
                     "<!--HISTORIAS-HOME-->": _historias_home, "<!--HERRAMIENTAS-HOME-->": _herramientas_home,
                     "<!--TEMAS-HOME-->": _temas_portada}.items():
    assert base.count(marca) == 1, marca
    base = base.replace(marca, valor)
# Formularios de contacto y suscripción: los recibía Netlify. Desde el 23 de octubre de 2026 el sitio va a Cloudflare Pages, que no los
# recibe, y el autor decidió ocultarlos hasta elegir otro servicio. Con "formularios" vacío en datos/manual/sitio.json, el armado saca la
# suscripción del pie y el formulario de Contacto, que da el correo de "correo_contacto" o dice que todavía no está disponible. Con "netlify", quedan como estaban
SITIO_CONF = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8"))
NOCHE = SITIO_CONF.get("noche", False)  # el modo nocturno (docs/roadmap/NOCHE.md)
FORMULARIOS = SITIO_CONF.get("formularios", "").strip()
assert FORMULARIOS in ("", "netlify"), 'datos/manual/sitio.json: "formularios" tiene que ser "netlify" o quedar vacío'
if not FORMULARIOS:
    base, _n = re.subn(r'\s*<!-- suscripción \(11 de octubre.*?</form>', "", base, count=1, flags=re.S)
    assert _n == 1, "no se encontró la suscripción del pie en la plantilla"
    # con "correo_contacto" (14 de noviembre de 2026, decisión del autor), el correo en lugar del aviso: va al revés en data-correo y datina.js
    # lo arma al cargar, así los robots que juntan correos no lo leen. Sin JavaScript, escrito con "arroba"
    _correo = SITIO_CONF.get("correo_contacto", "").strip()
    assert not _correo or re.fullmatch(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", _correo), 'datos/manual/sitio.json: "correo_contacto" no es un correo'
    # desde el 4 de diciembre de 2026 (decisión del autor), con un solo dato obligatorio: el mensaje sale por /api/contacto (functions/_contacto/) y,
    # si esa función no está configurada o no contesta, se abre el programa de correo de quien escribe con el mensaje armado (datina.js). Sin JavaScript
    # queda oculto y se ve solo la dirección. Los textos no dicen "formulario": la prueba de metadatos (E9) lo reserva para el aviso de cuando no hay correo
    _c_rev = _correo[::-1]
    _contacto = (f'<form class="form-contacto form-correo" id="form-correo" data-correo="{_c_rev}" hidden>'
                 '<p class="form-ficha form-nota" hidden></p>'
                 '<label class="campo"><span>Mensaje</span><textarea name="mensaje" rows="6" required minlength="10" maxlength="4000" '
                 'placeholder="Qué dato está mal y qué fuente muestra otro valor, qué te gustaría ver en Datina, o lo que quieras contarnos"></textarea></label>'
                 '<div class="campos-dos"><label class="campo"><span>Tu correo (opcional)</span><input type="email" name="correo" autocomplete="email"></label>'
                 '<label class="campo"><span>Tu nombre (opcional)</span><input type="text" name="nombre" autocomplete="name"></label></div>'
                 '<div class="campo-web" aria-hidden="true"><label>No completar este campo<input type="text" name="web" tabindex="-1" autocomplete="off"></label></div>'
                 '<p class="form-nota">Solo hace falta el mensaje. Si dejás tu correo, te respondemos ahí.</p>'
                 '<button type="submit" class="boton principal">Enviar</button><span class="form-estado form-nota" role="status"></span>'
                 '<div class="form-respaldo" hidden><p class="form-nota">No pudimos enviarlo desde acá. Se abrió tu programa de correo con el mensaje listo. '
                 f'¿No se abrió? Copiá el mensaje y mandalo a <a data-correo="{_c_rev}" href="contacto">nuestro correo</a>.</p>'
                 '<button type="button" class="boton chico accion" data-copiar>Copiar mensaje</button></div></form>'
                 '<p class="form-gracias" id="correo-gracias" role="status" hidden>Gracias, recibimos tu mensaje. Si dejaste un correo, te respondemos ahí.</p>'
                 f'<p class="form-nota contacto-correo">También podés escribirnos directo a <a data-correo="{_c_rev}" href="contacto">nuestro correo</a>.'
                 f'<noscript> {_correo.replace("@", " arroba ")}</noscript></p>' if _correo else
                 '<p class="form-nota">El formulario de contacto todavía no está disponible.</p>')
    base, _n = re.subn(r'<!-- formulario de Netlify.*?<p class="form-gracias" id="susc-gracias" hidden>[^<]*</p>',
                       lambda m: _contacto, base, count=1, flags=re.S)
    assert _n == 1, "no se encontró el formulario de Contacto en la plantilla"
    # y "Tus datos", en Sobre nosotros, deja de hablar de los formularios (auditoría del 26 de octubre de 2026, E9)
    base, _n = re.subn(r'<p>Los formularios de Contacto y de novedades por correo.*?</p>', "", base, count=1, flags=re.S)
    assert _n == 1, "no se encontró el párrafo de los formularios en Tus datos (Sobre nosotros)"
BLOQUES = bloques(base)
for b in BLOQUES:
    b["pagina"] = pagina_de(b)

# Formas de carga (etapa 6): mientras llegan los datos y el código, cada ficha muestra su silueta y cada gráfico reserva su alto.
# La forma de cada gráfico va en la plantilla (data-forma). Las tarjetas de "En cifras" y del perfil provincial las arma
# datina.js: aca se cuentan para dejar en su lugar la misma cantidad de tarjetas vacías
sin_forma = re.findall(r'<div class="grafico[^"]*" data-g="([\w-]+)"(?![^>]*data-forma)', base)
if sin_forma:
    print("Aviso: gráficos sin data-forma en la plantilla (se ven sin silueta mientras cargan):", ", ".join(sin_forma))
bloque_js = lambda ini, fin: js[js.index(ini):js.index(fin, js.index(ini))]
CON_CLAVE = set(re.findall(r'^\s+"(f-[\w-]+)":\s*\[', bloque_js("const CLAVE = {", "\n};"), re.M))
CON_PERFIL = re.findall(r'\{id:"(f-[\w-]+)"', bloque_js("const INDP = [", "\n];"))
# el perfil por tema (etapa 27): los grupos y el tema de cada indicador salen de datina.js, así la silueta tiene la misma forma. Desde el 25 de
# noviembre de 2026 (plan técnico, fase 5) los grupos (PERFIL_GRUPOS) y la capital (CAP_P) están en la parte del perfil, scripts/partes/provincia.js
_JS_PROV = (RAIZ / "scripts" / "partes" / "provincia.js").read_text(encoding="utf-8")
bloque_prov = lambda ini, fin: _JS_PROV[_JS_PROV.index(ini):_JS_PROV.index(fin, _JS_PROV.index(ini))]
PERFIL_GRUPOS = re.findall(r'\["(\w+)", "([^"]+)"\]', bloque_prov("const PERFIL_GRUPOS = [", "];"))
PERFIL_G = (re.findall(r'\{id:"[\w-]+", g:"(\w+)"', bloque_js("const INDP = [", "\n];")) +
            re.findall(r'\{id:"[\w-]+", g:"(\w+)"', bloque_prov("const CAP_P = [", "\n];")))
assert len(PERFIL_G) >= len(CON_PERFIL) and set(PERFIL_G) <= {g for g, _ in PERFIL_GRUPOS}, "el perfil tiene indicadores sin tema"


def perfil_vacio():
    """Los grupos del perfil con tarjetas vacías, igual a lo que arma datina.js."""
    return "".join(f'<section class="perfil-grupo" id="pg-{g}" aria-labelledby="pg-{g}-t"><div class="perfil-cab"><h2 class="bloque-grupo" '
                   f'id="pg-{g}-t"><span>{t}</span></h2></div>'
                   f'<div class="perfil-tarjetas">{tarjetas_vacias(PERFIL_G.count(g), "dp esqueleto")}</div></section>'
                   for g, t in PERFIL_GRUPOS)


def perfil_menu():
    """El menú de la página de provincia (5 de noviembre de 2026, pedido del autor: la lista numerada "queda horrible", "podría ser un menú
    longitudinal, o tipo hamburguesa"). Tres grupos, separados por una línea fina: lo de arriba de la página, los temas y la historia, en el
    orden en que aparecen. datina.js esconde lo que no se ve con la provincia elegida y copia los títulos de las secciones. Mismo aspecto que
    la fila de capítulos: una letra, un tamaño y sin negrita, con la marca amarilla en lo que se está viendo."""
    grupos = [[("prov-destaca", "Dónde se destaca"), ("prov-compara", "Comparar con otra provincia"), ("prov-puestos", "Cómo cambió su puesto"),
               ("prov-censos", "Cómo cambió entre los censos 2010 y 2022"), ("prov-empresas", "Grandes empresas"), ("prov-establecimientos", "Escuelas y hospitales")],
              [(f"pg-{g}", t) for g, t in PERFIL_GRUPOS],
              [("prov-historia", "Historia")]]
    listas = "".join("<ul>" + "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in g) + "</ul>" for g in grupos)
    return (f'<nav class="prov-indice" id="perfil-indice" aria-label="En esta página">'
            f'<button type="button" class="pi-btn" aria-expanded="false" aria-controls="pi-listas"><span class="pi-txt">En esta página'
            f'<span class="pi-actual"></span></span><span class="desp-signo" aria-hidden="true"></span></button>'
            f'<p class="pi-tit">En esta página</p><div class="pi-listas" id="pi-listas">{listas}</div></nav>')
# secciones con "En cifras": cinco tarjetas en todas (etapa 15)
CON_CIFRAS = set(re.findall(r"^\s+(\w+):\s*\[", bloque_js("const EN_CIFRAS = {", "\n};"), re.M))
tarjetas_vacias = lambda n, cls: "".join(f'<span class="tarjeta {cls}"></span>' for _ in range(n))


def siluetas(h, id_):
    """Barra clara desde el principio fuera de la portada, y tarjetas vacías donde datina.js pone "En cifras" y el perfil."""
    if id_ != "inicio":
        assert '<header class="barra">' in h
        h = h.replace('<header class="barra">', '<header class="barra clara">', 1)
    b = next((b for b in bloques(h) if b["id"] == id_ and "tema" in b["clases"] and "herramienta" not in b["clases"]), None)
    if b:
        blo = h[b["ini"]:b["fin"]]
        ids = set(re.findall(r'<article class="ficha[^"]*" id="(f-[\w-]+)"', blo))
        # la misma cuenta que pintarCifras() sin provincia elegida: una tarjeta por cifra destacada y una que invita a elegirla
        n = 5 if id_ in CON_CIFRAS else 0
        if n:
            vacias = f'<div class="en-cifras esqueleto" aria-hidden="true"><h2>En cifras</h2><div class="cifras-grid">{tarjetas_vacias(n, "cifra")}</div></div>'
            blo = re.sub(r'(<div class="tema-intro">.*?</div>(?:<nav class="subsecciones".*?</nav>)?)', lambda m: m.group(1) + vacias, blo, count=1, flags=re.S)
            h = h[:b["ini"]] + blo + h[b["fin"]:]
    return h.replace('<div class="prov-grid" id="prov-grid"></div>',
                     f'<div class="prov-grid" id="prov-grid">{perfil_vacio()}</div>', 1).replace("<!--PROV-INDICE-->", perfil_menu(), 1)


# Un h1 por página (11 de octubre de 2026, auditoría: 49 de 52 páginas no tenían): el título de la página, que hasta acá es el primer h2
# de <main>, pasa a h1 al final del armado, cuando el constructor ya lo leyó para el índice, los menús y las migas. El aspecto no cambia
# (datina.css estiliza h1 y h2 igual). La portada ya tiene su h1. Los artículos y las piezas de Dato por dato arman su título con
# datina.js, que lo escribe como h1. scripts/prueba_encabezados.py controla el resultado en las páginas armadas.
# En las secciones con la pregunta como título (class="tema con-pregunta", etapa 35) el título grande que se ve es la pregunta: desde el
# 14 de octubre de 2026 es también el h1 (h1.pregunta), y el nombre de la sección, chico arriba, pasa a p.tema-nombre. Así el lector de
# pantalla encuentra como título lo mismo que se ve como título (pendiente de la etapa 37). El aspecto no cambia: datina.css estiliza
# p.tema-nombre como el h2 y h1.pregunta como la p.pregunta
def encabezado_principal(h, id_):
    # el laboratorio dibuja su propio h1, que cambia con cada paso (scripts/laboratorio/pantallas.js)
    if id_ in ("inicio", "laboratorio") or '<article class="nota"' in h or '<section class="pieza"' in h:
        return h
    ini = h.find("<main")
    a = h.find("<h2", ini)
    assert ini >= 0 and a >= 0, f"{id_}: sin <main> o sin título h2"
    b = h.find("</h2>", a)
    seccion = h[h.rfind("<section", ini, a):a]
    if 'class="tema con-pregunta' not in seccion:
        return h[:a] + "<h1" + h[a + 3:b] + "</h1>" + h[b + 5:]
    atrib = h[a + 3:h.find(">", a)]
    nombre = h[h.find(">", a) + 1:b]
    p = h.find('<p class="pregunta"', b)
    q = h.find("</p>", p)
    assert p >= 0 and h[b:p].strip().replace("</h2>", "").strip() == '<div class="tema-intro">' and "<" not in h[h.find(">", p) + 1:q], \
        f"{id_}: la sección con pregunta no sigue con <div class=\"tema-intro\"><p class=\"pregunta\">"
    assert "class=" not in atrib, f"{id_}: el título de la sección ya tiene una clase"
    return (h[:a] + f'<p class="tema-nombre"{atrib}>{nombre}</p>' + h[b + 5:p] + "<h1" + h[p + 2:q] + "</h1>" + h[q + 4:])


# Metadatos para buscadores y redes (11 de octubre de 2026). La dirección pública sale de datos/manual/sitio.json: mientras esté vacía
# no hay canonical absolutos, og:url, sitemap.xml, robots.txt ni Dataset, para no apuntar a un dominio inventado. Las etiquetas
# Open Graph y Twitter van siempre en las páginas que se indexan, con un título que dice algo (en las secciones, el nombre y su
# pregunta). Los artículos y las piezas de Dato por dato llevan además un Article en JSON-LD. scripts/prueba_metadatos.py lo controla
URL_SITIO = SITIO_CONF["url"].strip().rstrip("/")
assert not URL_SITIO or URL_SITIO.startswith("https://"), "datos/manual/sitio.json: la dirección tiene que empezar con https://"
INDEXADAS = []
# el título y la descripción de cada página que se indexa, para llms.txt (plan técnico, fase 1)
PAGINA_INFO = {}
# El dato destacado de la imagen al compartir de cada página (D3): el de su primera ficha o el más representativo. Sale del resumen, y si un dato
# no está (una fuente caída), la imagen sale sin él. Las páginas de política y las que no tienen un dato propio llevan solo la pregunta
_og_n = lambda v, d=0: f"{Decimal(str(v)).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP):,}".replace(",", "#").replace(".", ",").replace("#", ".")
# sin ",0" si es redondo: "10%", no "10,0%" (pedido del autor del 2 de diciembre de 2026)
_og_pct = lambda v: re.sub(r",0$", "", _og_n(v, 1)) + "%"
_R = RESUMEN
OG_DATO = {
    "trabajo": lambda: (_og_n(_R["empleo"]["cada_100_pais"], 1), f"personas asalariadas registradas en el sector privado cada 100 habitantes, {_R['empleo']['mes']}"),
    "economia": lambda: (_og_pct(_R["economia"]["ipc"]["interanual"]), f"subieron los precios al consumidor en los doce meses hasta {_R['economia']['ipc']['mes']}"),
    "empresas": lambda: (_og_n(_R["empleadores"]["total"]), f"empleadores con personal en relación de dependencia en el país, {_R['empleadores']['mes']}"),
    "pobreza": lambda: (_og_pct(_R["pobreza"]["pob"]), f"de las personas de los 31 aglomerados urbanos bajo la línea de pobreza, {_R['pobreza']['sem']}"),
    "salud": lambda: (_og_n(_R["mortalidad"]["tasa"], 1), f"muertes de menores de un año cada 1.000 nacidos vivos en {_R['mortalidad']['anio']}"),
    "seguridad": lambda: (_og_n(_R["seguridad"]["hom_tasa"], 1), f"víctimas de homicidios dolosos cada 100.000 habitantes en {_R['seguridad']['anio']}"),
    "educacion": lambda: (_og_pct(_R["aprender"]["mat"]), f"de los estudiantes de {_R['aprender']['nivel'].replace(' grado', '° grado')} con nivel satisfactorio o avanzado en matemática, Aprender {_R['aprender']['anio']}"),
    "externo": lambda: (f"{_og_n(abs(_R['externo']['balanza']['saldo']))} millones", f"de dólares de {'superávit' if _R['externo']['balanza']['saldo'] >= 0 else 'déficit'} comercial en {_R['externo']['balanza']['anio']}"),
    "poblacion": lambda: (_og_n(_R["nacimientos"]["n_ult"]), f"nacimientos en {_R['nacimientos']['anio_ult']}, {_og_pct(abs(_R['nacimientos']['caida']))} menos que en {_R['nacimientos']['anio_pico']}"),
    "movilidad": lambda: (f"{_og_n(_R['sube']['total_millones'], 2)} millones", f"de tarjetas SUBE usadas en un día hábil típico de {_R['sube']['mes']}"),
    "construccion": lambda: (_og_pct(abs(_R["construccion"]["isac_var"])), f"{'cayó' if _R['construccion']['isac_var'] < 0 else 'creció'} la actividad de la construcción en {_R['construccion']['isac_mes']} frente a un año antes"),
    "energia": lambda: (_og_pct(_R["energia"]["crec_total"]), f"creció la demanda eléctrica entre {_R['energia']['anio_ini']} y {_R['energia']['anio_ult']}"),
    "petroleo": lambda: (f"{_og_n(_R['petroleo']['kbd'])} mil", f"barriles de petróleo por día en {_R['petroleo']['mes']}"),
    "turismo": lambda: (f"{_og_n(_R['turismo']['turistas'] / 1e6, 1)} millones", f"de turistas no residentes llegaron al país en {_R['turismo']['anio']}"),
    "naturaleza": lambda: (_og_pct(_R["naturaleza"]["pct"]), f"del territorio continental en áreas protegidas, {_R['naturaleza']['anio']}"),
    "curiosidades": lambda: (f"{_og_n(_R['curiosidades']['carne_v'], 1)} kg", f"de carne vacuna por habitante en {_R['curiosidades']['carne_anio']}"),
}


def _og_dato(id_):
    try:
        return OG_DATO[id_]() if id_ in OG_DATO else (None, None)
    except (KeyError, TypeError):
        return None, None


_MESES_ISO = {m: i for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
                                          "noviembre", "diciembre"], 1)}


def periodo_iso(p):
    """El período del Catálogo en ISO 8601, para temporalCoverage: "2012 a 2024" -> "2012/2024", "enero de 2020 a agosto de 2026" ->
    "2020-01/2026-08". Lo que no se entiende queda afuera (None)."""
    def uno(x):
        x = x.strip()
        if re.fullmatch(r"\d{4}", x):
            return x
        m = re.fullmatch(r"(?:\d{1,2} de )?([a-z]+) de (\d{4})", x)
        return f"{m.group(2)}-{_MESES_ISO[m.group(1)]:02d}" if m and m.group(1) in _MESES_ISO else None
    partes = [uno(x) for x in p.split(" a ")] if p else []
    return "/".join(partes) if 1 <= len(partes) <= 2 and all(partes) else None


def fuente_corta(f):
    """La fuente del Catálogo solo con el organismo: a veces suma cada cuánto se actualiza y si el dato está atrasado."""
    return re.split(r"\. (?=Se actualiza|El último dato|Último dato)", f.strip())[0].rstrip(".")


def dataset_ld(t, ancla, archivo):
    """El Dataset de una tabla del Catálogo: qué mide, de dónde sale, el período, la licencia y el CSV para descargar."""
    partes = [t["titulo"], t["descripcion"], f'Fuente: {t["fuente"]}', f'Cobertura: {t["cobertura"]}', f'Período: {t["periodo"]}' if t["periodo"] else "",
              t["actualizacion"]]
    partes = [x.strip().rstrip(",:") for x in partes if x and x.strip()]
    ds = {"@type": "Dataset", "name": t["titulo"] if _NOMBRES_DS[t["titulo"]] == 1 else f'{t["titulo"]} ({t["tabla"]}.csv)',
          "description": " ".join(x if x.endswith((".", "?")) else x + "." for x in partes),
          "url": f"{URL_SITIO}/{archivo}" + (f"#{ancla}" if ancla else ""), "inLanguage": "es-AR", "isAccessibleForFree": True,
          "license": "https://creativecommons.org/licenses/by/4.0/", "creator": {"@type": "Organization", "name": "Datina", "url": f"{URL_SITIO}/"},
          "creditText": "Datina, con datos de " + fuente_corta(t["fuente"]),
          "spatialCoverage": "Argentina", "keywords": [t["seccion"]],
          "distribution": [{"@type": "DataDownload", "encodingFormat": "text/csv", "contentUrl": f'{URL_SITIO}/datos/{t["tabla"]}.csv'}]}
    if periodo_iso(t["periodo"]):
        ds["temporalCoverage"] = periodo_iso(t["periodo"])
    return ds


def metadatos(id_, titulo_social, descripcion, tipo):
    # Cloudflare Pages sirve cada página sin el .html (trabajo.html redirige a /trabajo, docs/deploy/CLOUDFLARE.md): las direcciones
    # absolutas (canonical, og:url, JSON-LD y sitemap.xml) van sin él, así los buscadores no pasan por la redirección
    archivo = "" if id_ == "inicio" else id_
    m = [f'<meta property="og:site_name" content="Datina">', '<meta property="og:locale" content="es_AR">',
         f'<meta property="og:type" content="{tipo}">', f'<meta property="og:title" content="{e(titulo_social)}">',
         f'<meta property="og:description" content="{e(descripcion)}">',
         f'<meta name="twitter:card" content="{"summary_large_image" if URL_SITIO else "summary"}">',
         f'<meta name="twitter:title" content="{e(titulo_social)}">', f'<meta name="twitter:description" content="{e(descripcion)}">']
    if URL_SITIO:
        m += [f'<link rel="canonical" href="{URL_SITIO}/{archivo}">', f'<meta property="og:url" content="{URL_SITIO}/{archivo}">']
        # la imagen al compartir: la pregunta sin el nombre de la sección (el título social de una sección es "Trabajo: ¿...?")
        imagen_social.asegurar(SITIO / "og", id_, re.sub(r"^[^¿]*:\s*(?=¿)", "", titulo_social), *_og_dato(id_))
        m += [f'<meta property="og:image" content="{URL_SITIO}/og/{id_}.png">', f'<meta property="og:image:width" content="{imagen_social.ANCHO}">',
              f'<meta property="og:image:height" content="{imagen_social.ALTO}">', f'<meta property="og:image:alt" content="{e(titulo_social)}">',
              f'<meta name="twitter:image" content="{URL_SITIO}/og/{id_}.png">']
    if tipo == "article":
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": titulo_social, "description": descripcion, "inLanguage": "es-AR",
              "author": {"@type": "Organization", "name": "Datina"}, "publisher": {"@type": "Organization", "name": "Datina"}}
        if URL_SITIO:
            ld["url"] = ld["mainEntityOfPage"] = f"{URL_SITIO}/{archivo}"
        m.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    # las tablas de las fichas de esta página (fase 1 del plan técnico). Las 24 páginas fijas de las provincias lo sacan: van solo en provincia.html
    if URL_SITIO and id_ in DATASETS_DE:
        ld = {"@context": "https://schema.org", "@graph": [dataset_ld(t, a, archivo) for t, a in DATASETS_DE[id_]]}
        m.append('<script type="application/ld+json" id="ld-tablas">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    if id_ == "inicio" and URL_SITIO:
        ld = {"@context": "https://schema.org", "@type": "Dataset", "name": "Datina: tabla completa de indicadores por jurisdicción",
              "description": "Todos los indicadores de Datina en una sola tabla: una fila por jurisdicción, período e indicador, con su unidad y su fuente.",
              "inLanguage": "es-AR", "creator": {"@type": "Organization", "name": "Datina"}, "spatialCoverage": "Argentina",
              "license": "https://creativecommons.org/licenses/by/4.0/",
              "distribution": [{"@type": "DataDownload", "encodingFormat": "text/csv", "contentUrl": f"{URL_SITIO}/datos/tabla_larga.csv"}]}
        m.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    INDEXADAS.append(archivo)
    PAGINA_INFO[archivo] = (titulo_social, descripcion)
    return "\n".join(m)


# El título que ve Google (la pestaña y el resultado de búsqueda), con las palabras que la gente escribe (4 de diciembre de 2026, decisión del autor:
# solo el <title>, la pregunta de cada página y el título al compartir quedan como están). Estrategia: docs/roadmap/SEO_Y_CONTACTO.md. Hasta unos 60
# caracteres con " | Datina", que es lo que Google muestra entero. Una página que no está acá conserva su título de siempre
TITULO_IND = {}  # los títulos de Google de las páginas de un indicador en una provincia (seo_indicadores.py), los llena el armado
TITULO_GOOGLE = {
    "inicio": "Datina | Estadísticas de Argentina por provincia",
    "trabajo": "Empleo y salarios por provincia en Argentina | Datina",
    "economia": "Inflación, precios y actividad por provincia | Datina",
    "empresas": "Empresas y sector privado en Argentina | Datina",
    "pobreza": "Pobreza e indigencia por provincia en Argentina | Datina",
    "salud": "Salud en Argentina: mortalidad y cobertura | Datina",
    "seguridad": "Delitos y seguridad por provincia en Argentina | Datina",
    "educacion": "Educación en Argentina: datos por provincia | Datina",
    "poblacion": "Población de Argentina: natalidad y envejecimiento | Datina",
    "migraciones": "Migraciones en Argentina: inmigrantes por provincia | Datina",
    "politica": "Instituciones políticas de Argentina: Congreso y gobiernos | Datina",
    "justicia": "Justicia en Argentina: datos por provincia | Datina",
    "gobierno": "Cuentas públicas de Argentina por provincia | Datina",
    "externo": "Exportaciones e importaciones de Argentina | Datina",
    "movilidad": "Transporte y movilidad en Argentina | Datina",
    "construccion": "Construcción y vivienda en Argentina | Datina",
    "energia": "Energía en Argentina: producción y consumo | Datina",
    "petroleo": "Petróleo y gas en Argentina por provincia | Datina",
    "turismo": "Turismo en Argentina: viajeros por provincia | Datina",
    "naturaleza": "Ambiente y naturaleza en Argentina | Datina",
    "mesas": "Elecciones en Argentina por mesa y circuito | Datina",
    "gobiernos": "Presidentes y gobiernos de Argentina desde 1776 | Datina",
    "rutas": "Exportaciones argentinas por producto y destino | Datina",
    "migracion-interna": "Migración interna en Argentina: a dónde se mudan | Datina",
    "departamentos": "Datos por departamento de Argentina | Datina",
    "catalogo": "Datos abiertos de Argentina en CSV | Datina",
    "dato-por-dato": "La Argentina dato por dato, en gráficos | Datina",
    "laboratorio": "Laboratorio de problemas de cada provincia | Datina",
}


def titulo_google(id_, titulo):
    """El <title> de una página, o None si conserva el suyo. Las 24 páginas de provincia: «Chaco en números: pobreza, empleo y salarios»."""
    if id_ in TITULO_GOOGLE:
        return TITULO_GOOGLE[id_]
    if id_ in TITULO_IND:
        return TITULO_IND[id_]
    if id_.startswith("provincia-") and titulo and titulo.endswith(" en números"):
        return f"{titulo}: pobreza, empleo y salarios | Datina"
    return None


def pagina(id_, titulo, descripcion, quedan, recorte=None, titulo_social=None, tipo="website"):
    """Arma una pagina con los bloques de `quedan` (paginas del indice) y saca el resto del marcado.
    `recorte` saca partes de los bloques que quedan (por ejemplo, el indice de articulos en la pagina de un articulo)."""
    h = base
    for b in sorted(BLOQUES, key=lambda b: -b["ini"]):
        if b["pagina"] not in quedan:
            h = h[:b["ini"]] + h[b["fin"]:]
    if recorte:
        h = recorte(h)
    h = h.replace("<body>", f'<body data-pagina="{id_}">', 1)
    PAGINAS_ARMADAS.add(id_)
    for parte_n in PARTES_DE.get(id_, []):  # sus partes de datina.js, antes: datina.js corre cada una en su lugar
        assert h.count('<script src="datina.js?v=') == 1
        h = h.replace('<script src="datina.js?v=', f'<script src="partes/{parte_n}.js?v={PARTES_V[parte_n]}" defer></script>\n<script src="datina.js?v=', 1)
    # los menús de la barra: sus estilos después de datina.css. Si menu-b.js no llega, los menús andan igual y la ficha de cada uno queda fija
    for _a, _b in [(f'<link rel="stylesheet" href="datina.css?v={huella(css)}">', f'<link rel="stylesheet" href="datina.css?v={huella(css)}">\n'
                    f'<link rel="stylesheet" href="menu-b.css?v={huella(CSS_MENU)}">'),
                   ('<script src="datina.js?v=', f'<script src="menu-b.js?v={huella(JS_MENU)}" defer></script>\n<script src="datina.js?v=')]:
        assert h.count(_a) == 1, f"menús: {_a}"
        h = h.replace(_a, _b, 1)
    if id_ == "inicio":
        # la portada, opción B: <main> a todo el ancho, con sus estilos después de datina.css y sus pestañas. Si portada-b.js no llega, se ven los cinco temas
        for _a, _b in [('<main class="envoltura">', '<main class="pb">'),
                       (f'<link rel="stylesheet" href="datina.css?v={huella(css)}">', f'<link rel="stylesheet" href="datina.css?v={huella(css)}">\n'
                        f'<link rel="stylesheet" href="portada-b.css?v={huella(CSS_PORTADA)}">'),
                       ('<script src="datina.js?v=', f'<script src="portada-b.js?v={huella(JS_PORTADA)}" defer onerror="document.documentElement.classList.add(\'pb-abierto\')"></script>\n'
                        '<script src="datina.js?v=')]:
            assert h.count(_a) == 1, f"portada: {_a}"
            h = h.replace(_a, _b, 1)
    if id_ == "politica":
        _a = f'<link rel="stylesheet" href="datina.css?v={huella(css)}">'
        assert h.count(_a) == 1
        h = h.replace(_a, f'{_a}\n<link rel="stylesheet" href="constitucion.css?v={huella(CSS_CONSTITUCION)}">', 1)
    if id_ == "laboratorio":
        # sus estilos después de datina.css, los datos pedidos desde el principio (el código, que los usa, llega al final) y <main> sin el ancho de
        # siempre: la entrada va de borde a borde y cada parte pone el suyo. data-lab dice en qué pantalla está y el código lo cambia en cada paso
        _a = f'<link rel="stylesheet" href="datina.css?v={huella(css)}">'
        for _x, _y in [(_a, f'{_a}\n<link rel="stylesheet" href="laboratorio.css?v={huella(CSS_LABORATORIO)}">\n'
                            f'<link rel="preload" href="datos/laboratorio.json?v={V_LABORATORIO}" as="fetch" crossorigin>'),
                       ('<main class="envoltura">', "<main>"), ('<html lang="es">', '<html lang="es" data-lab="entrada">')]:
            assert h.count(_x) == 1, f"laboratorio: {_x}"
            h = h.replace(_x, _y, 1)
    if id_ == "404":
        h = h.replace("<head>", '<head>\n<base href="/">\n<meta name="robots" content="noindex">', 1)
        # "Saltar al contenido" (29 de diciembre de 2026): con ese <base>, #contenido a secas es la portada. Con JavaScript lo corrige datina.js, y sin
        # él (o antes de que llegue) el enlace va a /404, que Cloudflare sirve con esta misma página. En inglés, ingles.py lo deja en /en/404
        assert h.count('href="#contenido"') == 1, "404: el enlace para saltar al contenido"
        h = h.replace('href="#contenido"', 'href="404#contenido"', 1)
    if titulo:
        h = h.replace(TITULO, f"<title>{e(titulo)} | Datina</title>", 1)
        h = h.replace(DESCR, f'<meta name="description" content="{e(descripcion)}">', 1)
    _tg = titulo_google(id_, titulo)
    if _tg:
        h = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{e(_tg)}</title>", h, count=1)
    if id_ != "404":
        des = descripcion or html.unescape(re.search(r'content="([^"]*)"', DESCR).group(1))
        soc = titulo_social or titulo or "Datina: las 24 Argentinas en números"
        h = h.replace('<meta name="description"', metadatos(id_, soc, des, tipo) + '\n<meta name="description"', 1)
    # los enlaces a una ficha de otra pagina (cierres de seccion, perfil provincial) llevan a esa pagina
    def destino(m):
        id2 = m.group(1)
        # una ficha unida a otra (R7): su dirección vieja sigue andando, y abre la pestaña que era suya
        p = UBIC.get(id2) or UBIC.get(FICHAS_UNIDAS.get(id2, ""))
        if not p or p == id_:
            return m.group(0)
        return f'href="{url_pagina(p)}{"" if p == id2 else "#" + id2}"'
    h = re.sub(r'href="#([\w-]+)"', destino, h)
    h = navegacion(h, id_)
    if id_ == "laboratorio":
        # el nombre y la pregunta de la sección son para los menús y los buscadores: en la página, la entrada dibuja su título
        h, _n = re.subn(r'<h2 style="view-transition-name:t-laboratorio">Laboratorio</h2>\s*<div class="tema-intro">.*?</div>\s*', "", h, count=1, flags=re.S)
        assert _n == 1, "laboratorio: no se encontró el nombre de la sección, que en la página no va"
    h = siluetas(h, id_)
    h = encabezado_principal(h, id_)
    (SITIO / ("index.html" if id_ == "inicio" else f"{id_}.html")).write_text(h, encoding="utf-8", newline="\n")
    return h


# Portada: la grilla que lleva a cada seccion. Queda en memoria para la edición en inglés (HTML_ES, más abajo)
_h_inicio = pagina("inicio", None, None, {"inicio"})
# Tu provincia: el perfil de la provincia elegida, en su propia pagina (se entra desde el primer destacado)
_h_prov = pagina("provincia", "Tu provincia",
                 "El perfil de cada provincia: sus indicadores frente al total del país, su posición entre las 24 jurisdicciones, su historia y las provincias que más se le parecen.",
                 {"provincia"})
# Las 24 páginas fijas: la misma página, con su título, su descripción, su dirección y su imagen, y la provincia ya elegida (data-prov, que lee datina.js)
_POB_PROV = {f["codigo_indec"]: f["personas_hoy"] for f in json.loads((FICHAS_JSON).read_text(encoding="utf-8"))["datos"]["poblacion_proyectada_provincias"]}
# el título, la línea de arriba y la historia de la provincia ya escritos y a la vista (plan técnico, fase 4, tercera parte, 16 de noviembre de
# 2026): sin JavaScript se leían el título de la página general y las historias de las 24, ocultas, el mismo texto en las 24 páginas. Las
# otras 23 no van: en una página fija, elegir otra provincia lleva a su página
_HIST_TODAS = "".join(historia_prov(c, HISTORIA[c]) for c in sorted(HISTORIA))
_LINEA_TODAS = "".join(linea_prov(c, HISTORIA.get(c, {})) for c in sorted(NOMBRE_PROV) if c != "00")
_TIT_GENERAL = '<span id="prov-titulo-txt">¿Cómo se compara tu provincia con el país?</span>'
assert all(_h_prov.count(x) == 1 for x in (_HIST_TODAS, _LINEA_TODAS, _TIT_GENERAL)), "la página de provincia cambió: revisar las páginas fijas"
# las partes de datina.js de provincia.html (el perfil, plan técnico, fase 5): las 24 páginas fijas las piden igual, porque son copias de ella
_PARTES_PROV = [f'<script src="partes/{_p}.js?v={PARTES_V[_p]}" defer></script>' for _p in PARTES_DE.get("provincia", [])]
assert "provincia" in PARTES_DE.get("provincia", []) and all(_h_prov.count(_s) == 1 for _s in _PARTES_PROV), "provincia.html no pide la parte del perfil"
import seo_indicadores  # noqa: E402


def _ind_prov(c, n):
    """Debajo de la línea de arriba del perfil, los enlaces a sus dos páginas de indicador (por dónde las encuentra Google y quien navega)."""
    return (f'<p class="prov-ind">En números: <a href="{_pag_ind("pobreza", c)}">pobreza en {e(n)}</a>'
            f' · <a href="{_pag_ind("salarios", c)}">salarios en {e(n)}</a></p>')


def _pag_ind(tipo, c):
    """La dirección de la página de un indicador en una jurisdicción: pobreza-en-chaco, salarios-en-chaco."""
    return seo_indicadores.CLAVES[tipo] + PAG_PROV[c][len("provincia-"):]


# las 25 páginas de provincia, también para la edición en inglés (HTML_ES, etapa 5 del inglés, 10 de diciembre de 2026)
_HTML_PROV = {"provincia": _h_prov}
for _c, _a in PAG_PROV.items():
    _n = NOMBRE_PROV[_c]
    _t, _d = f"{_n} en números", (f"El perfil de {_n}: sus indicadores frente al total del país, su posición entre las 24 jurisdicciones, su historia y las jurisdicciones "
                                  "que más se le parecen.")
    _h = _h_prov.replace('<body data-pagina="provincia"', f'<body data-pagina="provincia" data-prov="{_c}"', 1)
    _h = (_h.replace(_TIT_GENERAL, f'<span id="prov-titulo-txt">{e(_t)}</span>', 1)
          .replace(_HIST_TODAS, historia_prov(_c, HISTORIA[_c]).replace(" hidden>", ">", 1) if _c in HISTORIA else "", 1)
          .replace(_LINEA_TODAS, linea_prov(_c, HISTORIA.get(_c, {})).replace(" hidden>", ">", 1) + _ind_prov(_c, _n), 1))
    # rediseño de la navegación, 28 de noviembre de 2026 (a prueba en Chaco, en las 24 desde el 8 de diciembre de 2026): arriba del menú del
    # costado, aparte de "En esta página", la jurisdicción anterior y la siguiente en orden alfabético y el menú con las 24
    _i = _PROVS.index(_c)
    _ant, _sig = _PROVS[_i - 1], _PROVS[(_i + 1) % len(_PROVS)]
    _otra = (f'<div class="pi-otra" role="group" aria-labelledby="pi-otra-t"><p class="pi-tit" id="pi-otra-t">Otra jurisdicción</p><ul>'
             + "".join(f'<li><a class="con-bandera" href="{PAG_PROV[x]}"><img class="bandera" src="datos/banderas/{x}.png" alt="" width="24" height="16" '
                       f'loading="lazy" decoding="async"><span><span class="solo-lector">{q}: </span>{e(NOMBRE_PROV[x])}</span></a></li>' for x, q in ((_ant, "Anterior"), (_sig, "Siguiente")))
             + '<li><button type="button" class="pi-todas" data-abre="gb-provincias">Las 24 jurisdicciones</button></li></ul></div>')
    assert _h.count('<p class="pi-tit">En esta página</p>') == 1
    _h = _h.replace('<p class="pi-tit">En esta página</p>', _otra + '<p class="pi-tit">En esta página</p>', 1)
    _h = re.sub(r"<title>[^<]*</title>", f"<title>{e(titulo_google(_a, _t))}</title>", _h, count=1)
    _h = re.sub(r'\n<script type="application/ld\+json" id="ld-tablas">.*?</script>', "", _h, count=1, flags=re.S)
    for _q, _v in [('name="description"', _d), ('property="og:description"', _d), ('name="twitter:description"', _d), ('property="og:title"', _t), ('name="twitter:title"', _t),
                   ('property="og:image:alt"', _t)]:
        _h, _cu = re.subn(rf'(<meta {_q} content=")[^"]*"', lambda m: m.group(1) + e(_v) + '"', _h, count=1)
        assert _cu == 1, f"{_a}: falta {_q}"
    if URL_SITIO:
        _h = _h.replace(f'<link rel="canonical" href="{URL_SITIO}/provincia">', f'<link rel="canonical" href="{URL_SITIO}/{_a}">', 1)
        _h = _h.replace(f'<meta property="og:url" content="{URL_SITIO}/provincia">', f'<meta property="og:url" content="{URL_SITIO}/{_a}">', 1)
        _h = _h.replace(f'{URL_SITIO}/og/provincia.png', f'{URL_SITIO}/og/{_a}.png')
        imagen_social.asegurar(SITIO / "og", _a, _t, _og_n(_POB_PROV[_c]), f"habitantes en {RESUMEN['poblacion_proy']['anio']}, según las proyecciones del INDEC",
                               SITIO / "datos" / "banderas" / f"{_c}.png")
    assert all(_h.count(_s) == 1 for _s in _PARTES_PROV), f"{_a}: no pide las partes de datina.js de provincia.html"
    (SITIO / f"{_a}.html").write_text(_h, encoding="utf-8", newline="\n")
    _HTML_PROV[_a] = _h
    INDEXADAS.append(_a)
    PAGINA_INFO[_a] = (_t, _d)

# Las páginas de un indicador en una provincia (4 de diciembre de 2026, estrategia de posicionamiento: docs/roadmap/SEO_Y_CONTACTO.md): la pobreza y los
# salarios de cada jurisdicción, con su cifra, su puesto, la comparación con el país y la lista de las 24. Son la página de contacto sin su contenido:
# conservan la barra, el pie y los metadatos, y todo el texto sale escrito en el HTML (seo_indicadores.py)
_FD = json.loads((FICHAS_JSON).read_text(encoding="utf-8"))["datos"]
_IND_SECCION = {"pobreza": ("pobreza", "Pobreza y hogares"), "salarios": ("trabajo", "Trabajo")}
for _tipo, _fn in (("pobreza", seo_indicadores.pobreza), ("salarios", seo_indicadores.salarios)):
    _otro = "salarios" if _tipo == "pobreza" else "pobreza"
    for _c in _PROVS:
        _id, _n = _pag_ind(_tipo, _c), NOMBRE_PROV[_c]
        _sec_id, _sec_nombre = _IND_SECCION[_tipo]
        _ficha = "#f-pobreza-aglomerados" if _tipo == "pobreza" else "#f-salarios"
        _enl = (f'<a href="{PAG_PROV[_c]}">el perfil de {e(_n)}</a>'
                f' · <a href="{_pag_ind(_otro, _c)}">{"salarios" if _otro == "salarios" else "pobreza"} en {e(_n)}</a>'
                f' · <a href="{url_pagina(_sec_id)}{_ficha}">la ficha de {e(_sec_nombre)}</a>'
                + (' · <a href="pobreza/">el consultor de pobreza</a>' if _tipo == "pobreza" else ""))
        _tit, _goog, _desc, _og, _sec = _fn(_c, _FD, RESUMEN, _pag_ind, _enl)
        _sec = _sec.replace("<h2", migas((url_pagina(_sec_id), _sec_nombre), prov=False) + "<h2", 1)
        TITULO_IND[_id] = _goog
        OG_DATO[_id] = lambda og=_og: og
        pagina(_id, _tit, _desc, {"contacto"},
               recorte=lambda h, s=_sec: re.sub(r'<section class="contacto".*?</section>', lambda _: s, h, count=1, flags=re.S), titulo_social=_tit)
# Sobre nosotros: proposito, principios y forma de trabajo de Datina
# (estas, Contacto y la 404 quedan en memoria para la edición en inglés, HTML_ES, desde el 29 de diciembre de 2026)
_HTML_SITIO = {}
_HTML_SITIO["nosotros"] = pagina("nosotros", "Sobre nosotros",
       "Qué es Datina, para qué existe, de dónde salen sus datos y cómo se hace. Estadísticas públicas de las 24 jurisdicciones de la Argentina.",
       {"nosotros"})
# Usar los datos (F2 y F3): la licencia, cómo citar y qué se puede descargar
_HTML_SITIO["usar-datos"] = pagina("usar-datos", "Usar los datos",
       "Cómo reutilizar los datos de Datina: la licencia, cómo citar una ficha, qué tablas y metadatos se pueden descargar y de dónde sale cada dato.",
       {"usar-datos"})
# Dato por dato (etapa 33, hasta el 2 de enero de 2027 Laboratorio): piezas visuales grandes, como The Viz Lab de USAFacts
# (quedan en memoria para la edición en inglés, HTML_ES, desde el 29 de diciembre de 2026)
_HTML_LAB = {"dato-por-dato": pagina("dato-por-dato", "Dato por dato",
       "Piezas visuales con datos públicos: cada juez de la Corte Suprema, cada pozo de Vaca Muerta y las 24 jurisdicciones año por año, con sus fuentes.",
       {"dato-por-dato"})}
for id_, _, titulo, descr in PIEZAS:
    _HTML_LAB[id_] = pagina(id_, html.unescape(titulo), html.unescape(descr), {id_}, tipo="article")
# Contacto: formulario del proyecto (se activa al publicar en Netlify)
_HTML_SITIO["contacto"] = pagina("contacto", "Contacto", "Para avisar de un error en un dato, sugerir una fuente o una pregunta, o contar cómo usás Datina.", {"contacto"})
# Página para las direcciones que no existen
_HTML_SITIO["404"] = pagina("404", "Página no encontrada", "Esta página no existe.", {"404"})
sin_notas = lambda h: re.sub(r'\s*<div class="notas">.*?</div>', "", h, count=1, flags=re.S)


# La lista de Artículos la escribe el constructor desde la Fase 2 (paso 4, 23 de octubre de 2026): la armaba datina.js al cargar, y en la
# computadora "Seguí explorando" y el pie, que se ven antes de que llegue, saltaban hacia abajo (CLS 0,26, y 0,35 con las bajadas). El
# orden es el de ARTS en datina.js (primero los de series, después los de cruces), y cada cuánto se actualiza y la bajada salen de ahí
# (_ARTS_JS, arriba, con el índice del sitio)
# Etapa 5 del plan de mejora (28 de octubre de 2026): la lista en dos bloques, "El país en el tiempo" (series de todo el país) y "Las 24
# comparadas" (provincias, capitales y regiones lado a lado), que dice data-bloque en cada artículo de la plantilla, con filtros por los
# cuatro grupos de temas. "Anterior" y "Siguiente" de cada artículo siguen este mismo orden (navegacion())
BLOQUES_ART = [("pais", "El país en el tiempo", "Series de todo el país, mes a mes o año a año, con lo que pasaba en cada momento."),
               ("provincias", "Las 24 comparadas", "Las provincias, las capitales o las regiones, lado a lado, con un mismo dato.")]
BLOQUE_NOTA = dict(re.findall(r'<article class="nota" id="(a-[\w-]+)"[^>]*? data-bloque="(\w+)"', base))
assert set(BLOQUE_NOTA) == set(_NOTA_DE) and set(BLOQUE_NOTA.values()) <= {b for b, *_ in BLOQUES_ART}, \
    "cada artículo de la plantilla necesita data-bloque, pais o provincias"
# el grupo de cada artículo sale de GRUPO_DE (sección -> (grupo, nombre)), el mismo de las migas
assert all(sec in GRUPO_DE for _, sec, _ in _NOTA_DE.values()), "un artículo es de una sección que no está en los cuatro grupos de temas"
ORDEN_ARTS = [i for b, *_ in BLOQUES_ART for i, *_ in _ARTS_JS if BLOQUE_NOTA[i] == b]


def _tarjeta_art(i, frec, dek):
    ico, sec, tit = _NOTA_DE[i]
    # la respuesta del artículo la escribe datina.js en .art-resp, que reserva su lugar: la tarjeta no salta al llegar
    return (f'<a class="tarjeta art-card" href="{i}" data-grupo="{GRUPO_DE[sec][0]}"><span class="art-ico">{icono_svg(ico)}</span><span class="art-txt">'
            f'<b style="view-transition-name:t-{i}">{e(tit)}</b><span class="art-resp" data-art="{i}"></span><span class="art-dek">{e(dek)}</span>'
            f'<small>{e(_SEC[sec][1])}. {e(frec)}</small></span></a>')


_ART_JS_DE = {i: (frec, dek) for i, frec, dek in _ARTS_JS}
# los filtros se ven solo con JavaScript, que los hace andar
_LISTA_ARTS = ('<div class="art-filtros" role="group" aria-label="Filtrar los artículos por tema" hidden>'
               '<button type="button" class="boton chico" data-grupo="" aria-pressed="true">Todos</button>'
               + "".join(f'<button type="button" class="boton chico" data-grupo="{g}" aria-pressed="false">{e(n)}</button>'
                         for g, n, _ in GRUPOS if any(GRUPO_DE[s][0] == g for _, s, _ in _NOTA_DE.values())) +
               '</div><p class="art-cuenta solo-lector" aria-live="polite"></p>'
               + "".join(f'<section class="art-bloque" aria-labelledby="ab-{b}"><h2 id="ab-{b}">{e(t)}</h2><p class="art-bloque-sub">{e(sub)}</p>'
                         f'<div class="art-grid">{"".join(_tarjeta_art(i, *_ART_JS_DE[i]) for i in ORDEN_ARTS if BLOQUE_NOTA[i] == b)}</div></section>'
                         for b, t, sub in BLOQUES_ART))


def lista_articulos(h):
    vacia = '<div class="art-lista" id="art-grid"></div>'
    assert h.count(vacia) == 1, "falta la lista de Artículos en la plantilla"
    return sin_notas(h).replace(vacia, f'<div class="art-lista" id="art-grid">{_LISTA_ARTS}</div>', 1)


# las páginas que no muestran su pregunta (el autor sacó la de Datos destacados el 16 de noviembre de 2026) la llevan igual en la descripción
# para buscadores y en la imagen al compartir
PREG_SOLO_META = {"datos-destacados": "¿Cuál es la cifra clave de cada tema?"}
HTML_ES = {}  # cada página de sección tal como la arma pagina(), para la edición en inglés (scripts/ingles.py)
HTML_ES["inicio"] = _h_inicio
for id_, titulo, preg, _, es_herr, *_ in SECCIONES:
    preg = preg or PREG_SOLO_META.get(id_, "")
    if preg and not preg.startswith("¿"):  # un título que no es una pregunta (Deportes) sigue a los dos puntos en minúscula
        preg = preg[0].lower() + preg[1:]
    cola = ("Elegí uno de tu provincia o por tema, averiguá por qué pasa, probá una idea y dejá una ficha para quien siga." if id_ == "laboratorio" else
            "Herramienta de Datina con datos públicos de la Argentina y sus 24 jurisdicciones." if es_herr else
            "Cada artículo cruza datos públicos y dice sus fuentes y sus límites." if id_ == "articulos" else
            "Cada dato con su fuente, su período y su tabla para descargar.")
    descr = f"{titulo}: {preg}{'' if preg.endswith('?') else '.'} {cola}" if preg else f"{titulo} en Datina."
    HTML_ES[id_] = pagina(id_, titulo, descr, {id_}, lista_articulos if id_ == "articulos" else None, titulo_social=f"{titulo}: {preg}" if preg else None)
HTML_ES.update(_HTML_PROV)
HTML_ES.update(_HTML_LAB)
HTML_ES.update(_HTML_SITIO)


# Una pagina por articulo (a-....html): solo esa nota, sin el indice de articulos
def solo_nota(id_):
    def recorte(h):
        b = next(b for b in bloques(h) if b["id"] == "articulos")
        s = h[b["ini"]:b["fin"]]
        s = re.sub(r"\s*<h2>.*?</h2>", "", s, count=1)
        s = re.sub(r'\s*<div class="tema-intro">.*?</div>', "", s, count=1, flags=re.S)
        # la lista de Artículos (art-lista desde la Fase 2: el nombre viejo, art-grid, ya no aparecía) y los datos breves (F6, 1 de noviembre
        # de 2026), que van solo en articulos.html: hasta el 2 de noviembre se colaban arriba de cada artículo
        s = re.sub(r'\s*<div class="art-(?:grid|lista)" id="art-grid"></div>', "", s, count=1)
        s = re.sub(r'\s*<!-- F6 .*?-->', "", s, count=1, flags=re.S)
        s = re.sub(r'\s*<div class="breves" id="breves">.*?<div class="breves-lista" id="breves-lista"></div>\s*</div>', "", s, count=1, flags=re.S)
        s = re.sub(r'\s*<article class="nota" id="(a-[\w-]+)"[^>]*></article>', lambda m: m.group(0) if m.group(1) == id_ else "", s)
        return h[:b["ini"]] + s + h[b["fin"]:]
    return recorte


# La descripción de cada artículo dice qué cruza: series del país (ART_SERIE), las 24 capitales (tabla de las capitales en ART)
# o las 24 jurisdicciones (los demás artículos de cruces)
ART_SERIES = set(re.findall(r'^\s+id: "(a-[\w-]+)"', bloque_art("const ART_SERIE = [", "\n}];"), re.M))
ART_CAPITALES = set(re.findall(r'\{id: "(a-[\w-]+)", tabla: "capitales', bloque_art("const ART = [", "\n];")))
assert ART_SERIES and ART_CAPITALES, "no se encontraron los artículos de series o de las capitales en datina.js"
# el de empleo de las mujeres no es de series: son los departamentos del último censo
ART_DEPTOS = {"a-empleo-mujeres"}
# el de los países ricos (1 de diciembre de 2026) compara estimaciones académicas de muchos países, no series oficiales del país
ART_MADDISON = {"a-paises-ricos"}
CRUZA = lambda id_: ("datos oficiales de las 24 jurisdicciones y sus departamentos" if id_ in ART_DEPTOS else
                     "estimaciones históricas de la Argentina y de otros países, de la base de Maddison" if id_ in ART_MADDISON else
                     "series oficiales del país" if id_ in ART_SERIES else
                     "datos oficiales de las 23 capitales de provincia y de CABA" if id_ in ART_CAPITALES else "datos oficiales de las 24 jurisdicciones")
for id_, _, _, titulo in NOTAS:
    descr = f"{html.unescape(titulo)} Compara {CRUZA(id_)} y dice de dónde salen y qué no permiten concluir."
    HTML_ES[id_] = pagina(id_, html.unescape(titulo), descr, {"articulos"}, solo_nota(id_), tipo="article")
# cada página que pide una parte de datina.js se armó (PARTE_EN, arriba): una parte pedida por una página que no existe no correría nunca
_parte_sin_pagina = sorted(set(PARTES_DE) - PAGINAS_ARMADAS)
assert not _parte_sin_pagina, f"partes de datina.js para páginas que no se arman: {[(p, PARTES_DE[p]) for p in _parte_sin_pagina]} (PARTE_EN en 03)"

# Paginas que cambiaron de nombre: la direccion vieja lleva a la nueva, con la ficha y la provincia del enlace
# Etapa 5 del plan de mejora (28 de octubre de 2026): los artículos que se juntaron con otro o se retiraron llevan al que queda
REDIRECCIONES = {"emprendedores": "empresas", "a-empleo-pobreza": "a-pobreza-desocupacion", "a-cobertura-adolescentes": "a-cobertura-esperanza",
                 "a-viviendas-hacinamiento": "a-viviendas-alquiler", "a-recursos-empleo": "a-coparticipacion",
                 # decisión del autor del 27 de octubre de 2026 (E6 del plan de mejora): el del voto a Milei se retira
                 "a-milei-empleo": "a-ganador-provincias"}
for viejo, nuevo in REDIRECCIONES.items():
    (SITIO / f"{viejo}.html").write_text(
        f'<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Datina</title>'
        f'<meta name="robots" content="noindex"><link rel="canonical" href="{nuevo}">'
        f'<script>location.replace("{nuevo}" + location.search + location.hash)</script>'
        f'<noscript><meta http-equiv="refresh" content="0; url={nuevo}"></noscript></head>'
        f'<body><p><a href="{nuevo}">Esta página se mudó</a></p></body></html>\n', encoding="utf-8", newline="\n")

shutil.copy(RAIZ / "datos" / "ordenado" / "tabla_larga.csv", SITIO / "datos" / "tabla_larga.csv")
# Un archivo por indicador de la tabla larga (plan técnico, fase 3, 14 de noviembre de 2026): sitio/datos/indicadores/<variable>.csv, con
# jurisdicción, período y valor, y sitio/datos/indicadores.json, con la unidad, la fuente, los períodos y la ficha de cada uno. Los lee la API
# y el MCP de functions/_datos/: la tabla larga entera (7 MB) no entra en los 10 ms de procesador que Cloudflare da a cada pedido. Las
# variables de suicidio no salen (CLAUDE.md, "Temas sensibles"): ni archivo ni entrada en el índice
SIN_SUICIDIO_RE = re.compile(r"suicid|autoinflig|autolesi", re.I)
_IND_DIR = SITIO / "datos" / "indicadores"
_IND_DIR.mkdir(parents=True, exist_ok=True)
_ind_ficha = {}
for _f, _m in json.loads(relaciones.CATALOGO.read_text(encoding="utf-8")).get("fichas", {}).items():
    for _v in _m.get("variables", []):
        _ind_ficha.setdefault(_v, _f)
_ind_filas = collections.defaultdict(list)
with open(RAIZ / "datos" / "ordenado" / "tabla_larga.csv", encoding="utf-8", newline="") as _fh:
    for _r in csv.DictReader(_fh):
        if not SIN_SUICIDIO_RE.search(f'{_r["variable"]} {_r["unidad"]} {_r["fuente"]}'):
            _ind_filas[_r["variable"]].append(_r)
_ind_indice, _ind_hechos = [], set()
for _v, _filas in sorted(_ind_filas.items()):
    assert re.fullmatch(r"[\w-]+", _v), f"variable con un nombre que no sirve de archivo: {_v!r}"
    with open(_IND_DIR / f"{_v}.csv", "w", encoding="utf-8", newline="") as _fh:
        _w = csv.writer(_fh, lineterminator="\n")
        _w.writerow(["codigo_indec", "territorio", "periodo", "valor"])
        _w.writerows([_r["codigo_indec"], _r["territorio"], _r["periodo"], _r["valor"]] for _r in _filas)
    _ind_hechos.add(f"{_v}.csv")
    _pers = sorted({_r["periodo"] for _r in _filas})
    _fi = _ind_ficha.get(_v)
    _ind_indice.append({"variable": _v, "unidad": _filas[0]["unidad"], "fuente": _filas[0]["fuente"], "desde": _pers[0], "hasta": _pers[-1],
                        "filas": len(_filas), "jurisdicciones": sorted({_r["codigo_indec"] for _r in _filas}),
                        "ficha": (_URL_SITIO + "/" + direccion_ficha(f"#{_fi}", _v).replace("./", "")) if _fi and _fi[0:2] == "f-" and _fi in UBIC else None})
for _f in _IND_DIR.glob("*.csv"):
    if _f.name not in _ind_hechos:
        _f.unlink()
(SITIO / "datos" / "indicadores.json").write_text(json.dumps(
    {"datos_actualizados": RESUMEN["actualizado"], "licencia": LICENCIA, "licencia_url": LICENCIA_URL, "indicadores": _ind_indice},
    ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
# Sitio de consultas de pobreza (Observable Framework). Se construye aparte con "npm run build" dentro de pobreza/ (pobreza/README.md)
# y su resultado se copia a sitio/pobreza/ solo con --con-pobreza (scripts/consultor_pobreza.py): desde el 22 de octubre de 2026 una
# pobreza/dist vieja ya no reemplaza el consultor publicado
AVISO_POBREZA = consultor_pobreza.copiar(DIST_POBREZA, SITIO / "pobreza", CON_POBREZA)
# el armado de Observable Framework pone maximum-scale=1 en el viewport, y eso impide agrandar la página con los dedos en el celular
# (11 de octubre de 2026, WCAG 1.4.4). Se saca acá, sobre lo publicado, así sigue resuelto en cada armado nuevo del consultor
for _pb in (SITIO / "pobreza").glob("*.html"):
    _t = _pb.read_bytes()
    _n = re.sub(rb",\s*maximum-scale=1(\.0)?", b"", _t)
    # y los ejemplos de código (R y Python) cortan la línea en el celular: a 320 píxeles corrían la página de costado
    if b"datina-codigo" not in _n:
        _n = _n.replace(b"</head>", b'<style id="datina-codigo">code{overflow-wrap:anywhere}</style>\n</head>', 1)
    if _n != _t:
        _pb.write_bytes(_n)
# Explorador de relaciones (plan Datina Lab): de dónde sale cada número. Página aparte que arma scripts/relaciones.py desde el catálogo
# datos/manual/relaciones.json. Si el catálogo tiene un error (una relación sin evidencia, una ficha sin origen), el sitio no se arma.
import relaciones  # noqa: E402
import prueba_relaciones  # noqa: E402
# antes, las pruebas del propio validador: el catálogo roto a propósito de varias formas tiene que dar error
_rx = prueba_relaciones.correr(mostrar=False)
if _rx:
    sys.exit("El validador del Explorador de relaciones no marcó un error que debía marcar: el sitio no se armó.\n" + "\n".join(_rx))
_rx = relaciones.construir(plantilla, base, SECCIONES, UBIC, huella(css))
if _rx:
    sys.exit("El catálogo del Explorador de relaciones tiene problemas: el sitio no se armó.\n" + "\n".join(_rx))
# el Explorador de relaciones lo arma relaciones.py: acá recibe los mismos metadatos que las demás páginas
_rxp = SITIO / "relaciones.html"
_rxh = _rxp.read_text(encoding="utf-8")
if 'property="og:title"' not in _rxh:
    _rxd = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', _rxh).group(1))
    _rxh = _rxh.replace('<meta name="description"', metadatos("relaciones", "Explorador de relaciones: ¿de dónde sale cada número?", _rxd, "website") + '\n<meta name="description"', 1)
    _rxp.write_text(_rxh, encoding="utf-8", newline="\n")
HTML_ES["relaciones"] = _rxh  # para la edición en inglés (scripts/ingles.py), desde el 30 de diciembre de 2026
# lastmod (plan técnico, fase 1, 11 de noviembre de 2026): la fecha de la última actualización de los datos, la misma para todas las páginas.
# No la del día del armado: armar otro día tiene que dar los mismos archivos
LASTMOD = "-".join(reversed(RESUMEN["actualizado"].split("/")))
assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", LASTMOD), f"la fecha de actualización no se entiende: {RESUMEN['actualizado']}"
# Caché en Cloudflare Pages (23 de octubre de 2026, decisión del autor): sitio/_headers es el equivalente de los [[headers]] de
# netlify.toml. Los archivos que las páginas piden con su huella en la dirección (?v=...) se guardan un año: cuando cambia el contenido
# cambia la dirección. Los demás (por ejemplo, las tablas que se piden sin huella) quedan con la caché común
CACHE_LARGO = (["/noche.css"] * NOCHE + ["/datina.css", "/datina.js", "/portada-b.css", "/portada-b.js", "/constitucion.css", "/menu-b.css", "/menu-b.js", "/partes/*", "/en/nucleo.js", "/en/comun.js", "/en/partes/*", "/mesas.js", "/rutas.js", "/mudanzas.js", "/salud.js", "/encuestas.js", "/creencias.js", "/gobiernos.js", "/laboratorio.css", "/laboratorio.js", "/datos/laboratorio.json", "/datos/fichas.js", "/datos/relieve/*", "/lib/*", "/fuentes/*", "/img/*", "/relaciones.css", "/relaciones.js", "/datos/relaciones.json", "/en/datos/relaciones.json"]
               + [f"/datos/{n}.json" for n in DIFERIDAS] + ["/consulta-ia.js"] * CONSULTA_IA)
# Las tablas de Elecciones por mesa (4 de noviembre de 2026): Cloudflare comprime el JSON y el texto, pero no el CSV, y Buenos Aires bajaba unos 5 MB. Se sirven como
# texto: el archivo es el mismo y sigue llamándose .csv, y los enlaces de descarga llevan el atributo download
MESAS_TEXTO = "/datos/mesas/*\n  Content-Type: text/plain; charset=utf-8\n"
# lo mismo con las escuelas y los hospitales de cada provincia (9 de noviembre de 2026): Buenos Aires son 1,4 MB de CSV y unos 400 KB comprimidos
EST_TEXTO = "/datos/establecimientos/*\n  Content-Type: text/plain; charset=utf-8\n"
(SITIO / "_headers").write_text("".join(f"{r}\n  Cache-Control: public, max-age=31536000, immutable\n" for r in CACHE_LARGO) + MESAS_TEXTO + EST_TEXTO
                                + "/llms.txt\n  Content-Type: text/plain; charset=utf-8\n"
                                # las hojas para imprimir cambian con los datos y su dirección no lleva huella, así un enlace guardado sigue andando:
                                # el navegador pregunta cada vez si cambiaron
                                + "/hojas/*\n  Cache-Control: public, max-age=0, must-revalidate\n",
                                encoding="utf-8", newline="\n")
# El texto en el HTML (plan técnico, fase 4, 16 de noviembre de 2026): el cuerpo de los artículos y la interpretación de cada ficha los
# escribe datina.js al cargar, y los rastreadores de los buscadores de IA no ejecutan JavaScript. scripts/texto_en_html.mjs abre cada página en
# Chrome sin ventana, con el reloj en la fecha de los datos (armar otro día da los mismos archivos), y deja ese texto escrito en el HTML. Necesita
# Node 22 o más y Chrome, como la prueba de páginas. Va antes de las pruebas de metadatos, encabezados y navegación, que revisan lo que escribe
import subprocess  # noqa: E402
try:
    _txt = subprocess.run(["node", str(RAIZ / "scripts" / "texto_en_html.mjs"), LASTMOD], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8")
except FileNotFoundError:
    sys.exit("Falta Node (22 o más) para escribir el texto en el HTML (scripts/texto_en_html.mjs): el sitio no se dio por armado.")
if _txt.returncode:
    sys.exit("No se pudo escribir el texto en el HTML (scripts/texto_en_html.mjs): el sitio no se dio por armado.\n" + (_txt.stderr or _txt.stdout)[-3000:])
print(_txt.stdout.strip())
# La edición en inglés (docs/roadmap/INGLES.md, etapa 1, 28 de noviembre de 2026): sitio/en/, armada desde las páginas castellanas en memoria
# (HTML_ES) por scripts/ingles.py, y después su texto en el HTML, como el castellano (texto_en_html.mjs --en). Va después de todo el castellano,
# que ya quedó escrito y no cambia. Si falla, el armado frena, salvo con DATINA_INGLES_TOLERANTE (la actualización automática, actualizar.yml):
# ahí sitio/en/ vuelve a como estaba y el castellano se publica igual. Con "ingles" apagado en datos/manual/sitio.json las páginas en inglés
# se arman y se prueban, pero llevan noindex, ninguna página castellana las enlaza y no van al sitemap ni a llms.txt
import ingles, os  # noqa: E402
INGLES_PUBLICADO, _en_bien = SITIO_CONF.get("ingles", False), True
def _escribir_ingles():
    r = subprocess.run(["node", str(RAIZ / "scripts" / "texto_en_html.mjs"), LASTMOD, "--en"], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8")
    if not r.returncode:
        print(r.stdout.strip())
    return r.returncode, r.stderr or r.stdout


try:
    # (con DATINA_INGLES_TOLERANTE, si lo que falla es un artículo, queda en castellano y el resto del inglés se arma igual: ingles.armar)
    _en_pags, _en_fichas, _en_viejos = ingles.armar(HTML_ES, PLANTILLA_CRUDA, RESUMEN, SITIO, frecuencia=FRECUENCIA,
                                                    frase_frecuencia=FRASE_FRECUENCIA, atraso_en=aviso_atraso_en, atraso_es=aviso_atraso, publicar=INGLES_PUBLICADO,
                                                    url_sitio=URL_SITIO or "", codigos={v: k for k, v in PAG_PROV.items()}, escribir=_escribir_ingles)
    print(f"Inglés: {len(_en_pags)} páginas ({', '.join(_en_pags)}), {_en_fichas} fichas" + ("" if INGLES_PUBLICADO else ", sin publicar (noindex)"))
    if _en_viejos:
        # fuera de la actualización automática, el inglés viejo frena: hay que ponerlo al día (y, si es lo que escribe el código, anotar las
        # huellas nuevas con python scripts/ingles.py --anotar). En la actualización, el inglés se publica igual y el aviso queda en el registro
        if not os.environ.get("DATINA_INGLES_TOLERANTE"):
            raise ingles.FallaIngles("inglés viejo (el castellano cambió y el inglés no): " + ", ".join(_en_viejos) +
                                     ". Poné al día el inglés y, si son textos del código, anotá las huellas: python scripts/ingles.py --anotar")
        print("AVISO: inglés viejo (el castellano cambió después): " + ", ".join(_en_viejos))
except Exception as _ex:  # cualquier falla del inglés: el castellano ya está escrito
    if not os.environ.get("DATINA_INGLES_TOLERANTE"):
        sys.exit(f"La edición en inglés no se pudo armar: el sitio no se dio por armado.\n{type(_ex).__name__}: {_ex}")
    respaldo_sitio.reponer(SITIO, "en")
    _en_bien = False
    print(f"AVISO: la edición en inglés no se pudo armar y sitio/en/ quedó como estaba. El castellano se armó igual.\n{type(_ex).__name__}: {_ex}")
# Lo que lleva las páginas en inglés va después de su paso (28 de diciembre de 2026, cuando se publicó la edición en inglés): el botón y los hreflang de
# las castellanas, las imágenes al compartir, el sitemap y llms.txt. Mira las páginas que hay en sitio/en/, también si el paso falló y volvió a la de antes
EN_PUBLICADAS = ingles.enlazar_gemelas(SITIO, URL_SITIO or "") if INGLES_PUBLICADO else []
# La página que hasta el 2 de enero de 2027 se llamaba Laboratorio es Dato por dato, y su nombre quedó para el laboratorio de problemas, que por ahora está
# solo en castellano: en inglés, la dirección de antes lleva a la misma página con su nombre nuevo. En castellano no hace falta: las anclas de sus piezas
# (laboratorio#l-pozos) las lleva datina.js, y sin ancla abre el laboratorio, que es lo que dice la dirección
REDIRECCIONES_EN = {"laboratorio": "dato-por-dato"}
for viejo, nuevo in REDIRECCIONES_EN.items() if EN_PUBLICADAS else ():
    assert (SITIO / "en" / f"{nuevo}.html").exists() and not (SITIO / "en" / f"{viejo}.html").exists(), f"en/{viejo}: la página nueva no está, o la vieja sí"
    (SITIO / "en" / f"{viejo}.html").write_text(
        f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Datina</title>'
        f'<meta name="robots" content="noindex"><link rel="canonical" href="{nuevo}">'
        f'<script>location.replace("{nuevo}" + location.search + location.hash)</script>'
        f'<noscript><meta http-equiv="refresh" content="0; url={nuevo}"></noscript></head>'
        f'<body><p><a href="{nuevo}">This page has moved</a></p></body></html>\n', encoding="utf-8", newline="\n")
# El modo nocturno (28 de diciembre de 2026, docs/roadmap/NOCHE.md), con las páginas ya escritas: su texto sale siempre de las de día. Con "noche" apagado
# en datos/manual/sitio.json las páginas no cambian
import noche  # noqa: E402
_noches = noche.aplicar(SITIO, NOCHE)
if NOCHE:
    print(f"Modo nocturno: en {_noches} páginas")
imagen_social.terminar(conservar="" if _en_bien else "en-")
# sitemap.xml y robots.txt solo con la dirección definitiva (datos/manual/sitio.json). Sin ella se borran, si quedaron de antes
for _f in ("sitemap.xml", "robots.txt"):
    (SITIO / _f).unlink(missing_ok=True)
_en_dirs = ["en/" + ("" if p == "inicio" else p) for p, _, _ in EN_PUBLICADAS]
if URL_SITIO:
    (SITIO / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                                     "".join(f"  <url><loc>{URL_SITIO}/{a}</loc><lastmod>{LASTMOD}</lastmod></url>\n" for a in INDEXADAS + _en_dirs) + "</urlset>\n",
                                     encoding="utf-8", newline="\n")
    (SITIO / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {URL_SITIO}/sitemap.xml\n", encoding="utf-8", newline="\n")
# llms.txt (plan técnico, fase 1, 11 de noviembre de 2026): la guía del sitio para los asistentes de IA (formato de llmstxt.org). Sale de GRUPOS,
# MENUS, los artículos y el Catálogo, con el título y la descripción de cada página, y lista las mismas páginas que el sitemap. Va primero lo
# que se lee sin JavaScript: el Catálogo, las tablas y sus metadatos. Sin las tablas sensibles (decisión 5 del autor) ni las de COMNAP, como
# los Dataset. Solo con la dirección definitiva, como el sitemap
(SITIO / "llms.txt").unlink(missing_ok=True)
if URL_SITIO:
    _llu = lambda a: f"{URL_SITIO}/{a}"
    _llista = []
    def _llpag(a):
        _llista.append(a)
        _t, _d = PAGINA_INFO[a]
        # la descripción de las secciones empieza con el mismo título: no se repite
        _d = _d.removeprefix(_t).lstrip(". ").strip()
        return f"- [{_t}]({_llu(a)})" + (f": {_d}" if _d else "")
    _lltab = [t for t in CATALOGO if not t["sensible"] and t["uso_libre"]]
    _llej = next((t for t in _lltab if t["tabla"] == "empleo_provincias"), _lltab[0])["tabla"]
    _ll = ["# Datina", "",
           f"> Estadísticas públicas de la Argentina y de sus 24 jurisdicciones: cada cifra con qué mide, de qué período es, de dónde sale y su "
           f"tabla para descargar. {len(_lltab)} tablas con licencia Creative Commons Atribución 4.0. Datos actualizados el {RESUMEN['actualizado']}.", "",
           "Datina reúne datos de organismos públicos (el INDEC, los ministerios nacionales, el Banco Central y otros) y los compara entre las "
           "jurisdicciones. El texto de los artículos y la interpretación de cada ficha vienen escritos en cada página. Los gráficos, las tablas de "
           "las fichas y algunas cifras los arma el navegador al cargarla: para leer todos los datos sin ejecutar JavaScript, conviene ir a las tablas. Cada tabla en CSV tiene al lado un archivo .metadata.json con su fuente, su período, sus "
           f"columnas, su licencia y cómo citarla (por ejemplo, {_llu('datos/' + _llej + '.metadata.json')}).", "",
           "Los textos, los gráficos y las tablas de Datina se pueden copiar y adaptar, también con fines comerciales, citando a Datina y a la fuente "
           "de cada dato. Los datos de base son de cada organismo y se rigen por sus condiciones.", "",
           "## Datos para descargar", "", _llpag("catalogo"),
           f"- [Tabla completa de indicadores]({_llu('datos/tabla_larga.csv')}): todos los indicadores en una sola tabla, una fila por jurisdicción, "
           "período e indicador, con su unidad y su fuente.",
           f"- [Catálogo en JSON]({_llu('datos/catalogo.json')}): cada tabla con su fuente, sus organismos, el día en que se bajó o se armó cada "
           "archivo del que sale, su período, sus columnas y su licencia.",
           f"- API de datos, en JSON y de solo lectura: {URL_SITIO}/api/datos (busca tablas e indicadores, los describe y da sus filas "
           "filtradas por jurisdicción y período). Servidor MCP con las mismas consultas, para asistentes de IA: "
           f"{URL_SITIO}/api/mcp (sin clave). Las direcciones de la API no son páginas: por eso van sin enlace.",
           _llpag("usar-datos"), _llpag("relaciones")]
    for _g, _gn, _items in GRUPOS:
        _ll += ["", f"## {_gn}", ""] + [_llpag(a) for a in _secs_de(_items) if a in PAGINA_INFO]
    for _m, _, _mn, _, _items in MENUS:
        _ll += ["", f"## {_mn}", ""] + [_llpag(a) for a in _secs_de(_items) if a in PAGINA_INFO]
        if _m == "provincias":
            _ll += [_llpag(a) for a in PAG_PROV.values()]
        if _m == "historias":
            _ll += [_llpag(a) for a in ORDEN_ARTS if a in PAGINA_INFO]
    # las demás páginas del sitemap (Sobre nosotros, Contacto...), para que llms.txt y el sitemap lleven las mismas
    _llresto = [a for a in INDEXADAS if a and a not in _llista]
    if _llresto:
        _ll += ["", "## Sobre Datina", ""] + [_llpag(a) for a in _llresto]
    if EN_PUBLICADAS:
        # los artículos se pasan al inglés de a poco: los que están en inglés se listan acá, y la frase dice si queda alguno en castellano
        _en_arts = sum(p.startswith("a-") for p, _, _ in EN_PUBLICADAS)
        _en_falta = "The articles, the other tools" if not _en_arts else "Some of the articles, the other tools" if _en_arts < len(ORDEN_ARTS) else "The other tools"
        _en_que = "" if not _en_arts else "some of the articles, " if _en_arts < len(ORDEN_ARTS) else "the articles, "
        _ll += ["", "## In English", "", f"The English edition covers the pages listed below: the home page, the key figures, the topic pages, the profiles of the 24 jurisdictions, {_en_que}some of the tools, and the pages about Datina and its data. {_en_falta} and the downloadable CSV tables are in Spanish.", ""] + [
            f"- [{_t}]({_llu(_a)}): " + _d.removeprefix(_t).lstrip(". ").strip() for (_, _t, _d), _a in zip(EN_PUBLICADAS, _en_dirs)]
    _ll += ["", "## Optional", ""] + [
        f"- [{t['tabla']}.csv]({_llu('datos/' + t['tabla'] + '.csv')}): " + " ".join(
            x if x.endswith((".", "?")) else x + "." for x in (s.strip().rstrip(",:") for s in
            (t["titulo"], t["descripcion"], f"Período: {t['periodo']}" if t["periodo"] else "", f"Fuente: {fuente_corta(t['fuente'])}")) if x)
        for t in _lltab]
    (SITIO / "llms.txt").write_text("\n".join(_ll) + "\n", encoding="utf-8", newline="\n")
# los datos de Elecciones por mesa (scripts/prueba_mesas.py): 03 no los arma, los arma scripts/elecciones_mesas.py, pero si no suman lo que tienen que sumar
# el sitio no se da por armado
import prueba_mesas
_mes = prueba_mesas.revisar()
if _mes:
    sys.exit("Elecciones por mesa con problemas: el sitio no se dio por armado.\n" + "\n".join(_mes[:20]))
# metadatos y enlaces internos (scripts/prueba_metadatos.py): si algo falla, el sitio no se da por armado
# lo que estas pruebas encuentran en las páginas en inglés (en/..., o que nombra el inglés) no frena el castellano en la actualización
# automática (DATINA_INGLES_TOLERANTE): queda como aviso, como cuando el inglés no se arma. Fuera de ella, frena como todo lo demás
def _aviso_ingles(problemas, que):
    if not os.environ.get("DATINA_INGLES_TOLERANTE"):
        return problemas
    en = [x for x in problemas if x.startswith("en/") or "en inglés" in x]
    if en:
        print(f"AVISO: {que} con problemas en las páginas en inglés (el castellano se publica igual):\n  " + "\n  ".join(en))
    return [x for x in problemas if x not in en]

import prueba_metadatos
_met = _aviso_ingles(prueba_metadatos.revisar(URL_SITIO), "metadatos")
if _met:
    sys.exit("Metadatos o enlaces con problemas: el sitio no se dio por armado.\n" + "\n".join(_met))
# un h1 por página (scripts/prueba_encabezados.py): si una página lo pierde, el sitio no se da por armado
import prueba_encabezados
_enc, _, _, _ = prueba_encabezados.revisar()
_enc = _aviso_ingles(_enc, "encabezados")
if _enc:
    sys.exit("Encabezados con problemas: el sitio no se dio por armado.\n" + "\n".join(_enc))
# la navegación (scripts/prueba_navegacion.py, Fase 2): la misma barra, los mismos menús y el mismo pie en todas las páginas, todas las
# direcciones de antes y ninguna página sin enlaces que lleguen a ella
import prueba_navegacion  # noqa: E402
_nav = _aviso_ingles(prueba_navegacion.revisar(), "navegación")
if _nav:
    sys.exit("Navegación con problemas: el sitio no se dio por armado.\n" + "\n".join(_nav))
# Cloudflare Pages rechaza la publicación entera si un archivo pasa de 25 MiB (docs/deploy/CLOUDFLARE.md): la actualización mensual lo
# subiría igual y el sitio publicado quedaría viejo sin aviso
_grandes = [f"{p.relative_to(SITIO).as_posix()} ({p.stat().st_size / 2**20:.1f} MB)" for p in sorted(SITIO.rglob("*"))
            if p.is_file() and p.stat().st_size > 25 * 2**20]
if _grandes:
    sys.exit("Archivos de más de 25 MB, que Cloudflare Pages no publica: el sitio no se dio por armado.\n" + "\n".join(_grandes))
respaldo_sitio.terminado()
print(f"Listo: sitio/index.html, {len(SECCIONES)} paginas de seccion y {len(NOTAS)} articulos")
if ATRASADAS:
    print("Fichas con el dato más atrasado que lo habitual (el pie lo dice): " + ", ".join(dict.fromkeys(ATRASADAS)))
if AVISO_POBREZA:
    print(AVISO_POBREZA)
