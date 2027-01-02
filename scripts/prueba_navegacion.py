"""
Prueba de la navegación (Fase 2 del rediseño, paso 1, 23 de octubre de 2026). Revisa las páginas armadas de sitio/ y controla que:
- todas tengan la misma barra: Temas, Provincias, Historias, Herramientas y Laboratorio, en ese orden, cada uno con su menú, y "Menú" (el
  del celular) con las mismas cinco partes. Laboratorio es la quinta desde el 2 de enero de 2027 (pedido del autor). El Explorador de relaciones, que no carga datina.js, las tiene como enlaces;
- cada sección de tema esté una sola vez en los menús, y estén todas las herramientas, Tu provincia, Dato por dato (hasta el 2 de enero de
  2027, "Laboratorio"), la Corte Suprema y el laboratorio de problemas.
  Desde la etapa 6 del plan de mejora (menú simplificado, decisión del autor del 27 de octubre de 2026), el Diagnóstico educativo va en
  Educación, Consultas con IA en el pie (y la ofrece el Catálogo), el consultor de pobreza en Pobreza y hogares, y el Explorador de
  relaciones fuera de los menús, enlazado desde Sobre nosotros, el pie y el Catálogo. Desde el 29 de diciembre de 2026 ("Menú B", decisión
  del autor) Consultas con IA vuelve al menú Herramientas de la barra, y no al del celular;
- el pie tenga las mismas partes que la barra, más Datina;
- sigan existiendo las 52 direcciones del 22 de octubre de 2026 y el consultor, y ninguna página quede sin enlaces que lleguen a ella.
La corre 03_construir_sitio.py al final. Sola: python scripts/prueba_navegacion.py
"""
import json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parents[1]
SITIO = RAIZ / "sitio"
BARRA = ["temas", "provincias", "historias", "herramientas", "laboratorio"]
NOMBRES = ["Temas", "Provincias", "Historias", "Herramientas", "Laboratorio"]
PIE = ["Personas y bienestar", "Trabajo y economía", "Estado y sociedad", "Territorio y recursos", "Cultura y deportes", "Provincias", "Historias con datos",
       "Herramientas", "Laboratorio", "Datina"]
# las direcciones que el sitio tenía el 22 de octubre de 2026, antes del rediseño: ninguna puede desaparecer
DIRECCIONES = """404 a-alquiler-pobreza a-atn-presupuesto a-cloacas-mortalidad a-cobertura-adolescentes a-cobertura-esperanza a-dolar-inversion
a-empleo-pobreza a-exportaciones-dolar a-exportaciones-empleo a-internet-aprender a-inversion-aprender a-milei-empleo a-nafta-dolares
a-pobreza-desocupacion a-recursos-empleo a-turismo-dolar a-viviendas-alquiler a-viviendas-hacinamiento articulos catalogo construccion
contacto corte-suprema cruces curiosidades departamentos diagnostico economia educacion emprendedores empresas energia externo gobierno
index indice laboratorio migraciones movilidad naturaleza nosotros petroleo poblacion pobreza politica provincia relaciones salud seguridad
trabajo turismo""".split()
# las que no llevan la barra común: el Explorador (que la tiene como enlaces) y las redirecciones (REDIRECCIONES de 03_construir_sitio.py:
# las páginas que cambiaron de nombre y, desde la etapa 5 del plan de mejora, los artículos que se juntaron con otro o se retiraron)
SIN_BARRA = {"relaciones.html"}
# las páginas que son de un menú sin estar en el del celular (FUERA_DE_MENU en 03_construir_sitio.py): en la barra están en su menú
FUERA_DE_MENU = {"consulta-ia"}
es_redireccion = lambda h: '<meta name="robots" content="noindex">' in h and "Esta página se mudó" in h


def tramo(h, inicio, fin):
    i = h.find(inicio)
    return h[i:h.index(fin, i) + len(fin)] if i >= 0 else ""


def archivo(href):
    """El archivo al que lleva un enlace interno: "trabajo#f-x" -> "trabajo.html", "./#tg-x" -> "index.html", "pobreza/" queda igual."""
    d = re.split(r"[#?]", href)[0].removeprefix("./")
    return "index.html" if d == "" else d if d.endswith(("/", ".html")) or ":" in d else d + ".html"


def revisar():
    """Devuelve la lista de problemas (vacía si la navegación está en orden)."""
    problemas = []
    paginas = sorted(SITIO.glob("*.html"))
    html = {p.name: p.read_text(encoding="utf-8") for p in paginas}
    t = (SITIO / "datos" / "fichas.js").read_text(encoding="utf-8")
    indice = json.loads(t[t.index("{"):t.rindex("}") + 1])["indice"]

    # 1. las direcciones de antes y el consultor
    faltan = [d for d in DIRECCIONES if f"{d}.html" not in html]
    if faltan:
        problemas.append("faltan direcciones que existían el 22 de octubre de 2026: " + ", ".join(faltan))
    if not (SITIO / "pobreza" / "index.html").exists():
        problemas.append("falta el consultor de pobreza (sitio/pobreza/index.html)")

    # 2. la misma barra, los mismos menús y el mismo pie en todas las páginas
    ref = html["index.html"]
    barra_ref = tramo(ref, '<nav class="temas"', "</nav>")
    menus_ref = tramo(ref, '<nav class="menu-panel" id="menu-panel"', "<section")
    pie_ref = tramo(ref, '<nav class="pie-mapa"', "</nav>")
    botones = re.findall(r'<button type="button" class="menu-btn grupo-btn" id="gb-(\w+)"[^>]*>([^<]+)<', barra_ref)
    if [b[0] for b in botones] != BARRA or [b[1] for b in botones] != NOMBRES:
        problemas.append(f"la barra no es {', '.join(NOMBRES)}: {botones}")
    for m in BARRA:
        if f'id="gm-{m}"' not in menus_ref:
            problemas.append(f"falta el menú de {m}")
    partes = re.findall(r'<details class="menu-parte"[^>]*><summary>([^<]+)<', menus_ref)
    if partes != NOMBRES:
        problemas.append(f'"Menú" no tiene las partes de la barra: {partes}')
    if not re.search(r'id="menu-btn"[^>]*>Menú<', barra_ref):
        problemas.append('falta el botón "Menú"')
    cols = re.findall(r"<h2>([^<]+)</h2>", pie_ref)
    if cols != PIE:
        problemas.append(f"el pie no tiene las partes de la barra: {cols}")
    redirecciones = {n for n, h in html.items() if es_redireccion(h)}
    if "emprendedores.html" not in redirecciones:
        problemas.append("emprendedores.html ya no es la redirección a empresas.html")
    for nombre, h in html.items():
        if nombre in SIN_BARRA | redirecciones:
            continue
        if tramo(h, '<nav class="temas"', "</nav>") != barra_ref:
            problemas.append(f"{nombre}: la barra no es la misma que en la portada")
        if tramo(h, '<nav class="menu-panel" id="menu-panel"', "</nav>") != tramo(ref, '<nav class="menu-panel" id="menu-panel"', "</nav>"):
            problemas.append(f'{nombre}: "Menú" no es el mismo que en la portada')
        for m in BARRA:
            if tramo(h, f'<nav class="menu-panel grupo-panel panel-{m}"', "</nav>") != tramo(ref, f'<nav class="menu-panel grupo-panel panel-{m}"', "</nav>"):
                problemas.append(f"{nombre}: el menú de {m} no es el mismo que en la portada")
        if tramo(h, '<nav class="pie-mapa"', "</nav>") != pie_ref:
            problemas.append(f"{nombre}: el pie no es el mismo que en la portada")
    rx = tramo(html.get("relaciones.html", ""), '<nav class="temas"', "</nav>")
    enlaces_rx = re.findall(r"<a href=\"[^\"]+\">([^<]+)</a>", rx)
    if enlaces_rx != NOMBRES:
        problemas.append(f"relaciones.html: la barra no tiene {', '.join(NOMBRES)} como enlaces: {enlaces_rx}")

    # 3. qué hay en los menús
    menus = "".join(tramo(ref, f'<nav class="menu-panel grupo-panel panel-{m}"', "</nav>") for m in BARRA)
    # desde el 16 de noviembre de 2026 los enlaces van sin el .html ("trabajo" es trabajo.html): se comparan como archivos
    # los capítulos del menú Temas (28 de noviembre de 2026) llevan a una parte de su página (#g-…): no cuentan como otra entrada de la sección
    destinos = [archivo(d) for d in re.findall(r'<a(?: class="[^"]*")? href="([^"]+)"', menus) if "#g-" not in d]
    en_temas = [s for g in indice["grupos"] for it in g[2] for s in (it[1] if isinstance(it, list) else [it])]
    temas = [s[0] for s in indice["secciones"] if (not s[4] or s[0] in en_temas) and s[0] != "articulos"]
    for s in temas:
        n = destinos.count(f"{s}.html")
        if n != 1:
            problemas.append(f"la sección {s} aparece {n} veces en los menús (va una)")
    for d in [f"{s[0]}.html" for s in indice["secciones"] if s[4] and s[0] not in FUERA_DE_MENU] + ["provincia.html", "articulos.html",
                                                                                                  "dato-por-dato.html", "corte-suprema.html"]:
        if d not in destinos:
            problemas.append(f"{d} no está en ningún menú")
    # lo que salió de los menús: no vuelve a ellos y se llega desde donde dice la decisión
    for d in ["relaciones.html", "pobreza/"]:
        if d in destinos:
            problemas.append(f"{d} está en un menú (desde la etapa 6 del plan de mejora va fuera)")
    # Consultas con IA: en el menú Herramientas de la barra una vez, y fuera del menú del celular
    for p in FUERA_DE_MENU:
        if f"{p}.html" in html and (destinos.count(f"{p}.html") != 1 or f'href="{p}"' in tramo(ref, '<nav class="menu-panel" id="menu-panel"', "</nav>")):
            problemas.append(f"{p}.html tiene que estar una vez en el menú de la barra y no en el del celular")
    for d, donde in [("relaciones.html", ["pie", "nosotros.html", "catalogo.html"]), ("pobreza/", ["pobreza.html"]),
                     *[(f"{p}.html", ["pie", "catalogo.html"]) for p in FUERA_DE_MENU if f"{p}.html" in html]]:
        for x in donde:
            if f'href="{d.removesuffix(".html")}' not in (pie_ref if x == "pie" else html.get(x, "")):
                problemas.append(f"{d}: no lo enlaza {'el pie' if x == 'pie' else x}")
    # el rediseño de la navegación (28 de noviembre de 2026): Datos destacados va en el menú Temas, la Corte Suprema primera entre las
    # piezas de Dato por dato, en Historias, y Provincias y Temas tienen su entrada a la vista (Tu provincia, Todos los temas)
    panel = lambda m: tramo(ref, f'<nav class="menu-panel grupo-panel panel-{m}"', "</nav>")
    if 'href="datos-destacados"' not in tramo(panel("temas"), '<div class="mn-cab">', "</div></div>"):
        problemas.append("Datos destacados no está arriba del menú Temas")
    if 'href="datos-destacados"' in panel("historias"):
        problemas.append("Datos destacados sigue en Historias (desde el 28 de noviembre de 2026 va en Temas)")
    if not re.search(r'id="mn-r-lab">[^<]+</p><ul aria-labelledby="mn-r-lab"><li><a class="[^"]*" href="corte-suprema"', panel("historias")):
        problemas.append("la Corte Suprema no va primera entre las piezas de Dato por dato en Historias")
    # "Menú B" (29 de diciembre de 2026): en cada menú, una sola ficha a la vista al abrir, y cada fila con su ficha (data-ficha) la tiene armada
    for m in BARRA:
        x = panel(m)
        if x.count("data-inicial") != 1 or x.count("es-actual") != 1:
            problemas.append(f"el menú {m} no tiene una sola ficha inicial")
        for f in re.findall(r'data-ficha="([\w-]+)"', x):
            if x.count(f'id="{f}"') != 1:
                problemas.append(f"el menú {m} pide la ficha {f}, que no está")
    # cada capítulo de una sección (nav.capitulos de su página) está en el menú Temas del celular ("Menú"), debajo de ella, y cada capítulo
    # del menú existe. Desde los menús en cajas (30 de noviembre de 2026, elegidos por el autor) el menú Temas de la barra no lleva capítulos
    caps_menu = re.findall(r'<a class="tm-cap" href="([\w-]+)#(g-[\w-]+)"', tramo(ref, '<nav class="menu-panel" id="menu-panel"', "</nav>"))
    for pag, cap in caps_menu:
        if f'id="{cap}"' not in html.get(f"{pag}.html", ""):
            problemas.append(f"el menú Temas lleva a {pag}#{cap}, que no existe")
    for s in temas:
        idx = tramo(html.get(f"{s}.html", ""), '<nav class="capitulos"', "</nav>")
        for cap in re.findall(r'href="#(g-[\w-]+)"', idx):
            if (s, cap) not in caps_menu:
                problemas.append(f"el capítulo {s}#{cap} no está en el menú Temas del celular")
    if 'href="./#secciones"' not in panel("temas") or 'href="provincia"' not in panel("provincias"):
        problemas.append("Temas o Provincias no llevan a su página de entrada desde su menú")
    # desde los menús en cajas (30 de noviembre de 2026) las 24 van por región, con el mapa, y el campo que las filtra queda en el menú del celular
    if '<div class="prov-filtro" hidden>' not in tramo(ref, '<nav class="menu-panel" id="menu-panel"', "</nav>"):
        problemas.append("falta el campo que filtra las provincias en el menú del celular")
    provincias = re.findall(r'href="provincia-([a-z-]+)"', tramo(ref, '<nav class="menu-panel grupo-panel panel-provincias"', "</nav>"))
    for x in provincias:
        if f"provincia-{x}.html" not in html:
            problemas.append(f"el menú Provincias enlaza provincia-{x}.html, que no existe")
    if len(set(provincias)) != 24:
        problemas.append(f"el menú Provincias tiene {len(set(provincias))} jurisdicciones y no 24")

    # 4. ninguna página sin enlaces que lleguen a ella (salvo la 404 y las redirecciones)
    llegan = {n: set() for n in html}
    for nombre, h in html.items():
        # la portada se enlaza como "./" (la marca de la barra) o "./#…"
        destinos_h = {d + ".html" for d in re.findall(r'href="(?:\./)?([\w-]+)(?=["#?])', h)} | ({"index.html"} if re.search(r'href="\./(?:#[^"]*)?"', h) else set())
        for d in destinos_h:
            if d in llegan and d != nombre:
                llegan[d].add(nombre)
    for nombre, desde in llegan.items():
        if not desde and nombre != "404.html" and nombre not in redirecciones:
            problemas.append(f"{nombre}: ninguna página la enlaza")
    if not any('href="pobreza/"' in h for h in html.values()):
        problemas.append("ninguna página enlaza al consultor de pobreza")

    # 5. las migas: cada paso con su nombre entero y, si lleva a un grupo de la portada, a uno que existe (en la etapa 5 del plan de mejora
    #    un nombre repetido en el constructor dejó "c" como nombre del grupo en todas las páginas, y nada lo marcaba)
    grupos = {g[0] for g in indice["grupos"]}
    for nombre, h in html.items():
        for href, txt in re.findall(r'<a href="([^"]*)">([^<]*)</a>', tramo(h, '<nav class="migas"', "</nav>")):
            if len(txt.strip()) < 3 or (href.startswith("./#tg-") and href[len("./#tg-"):] not in grupos):
                problemas.append(f"{nombre}: un paso de las migas está mal ({href} «{txt}»)")
    problemas += revisar_ingles(html)
    return problemas


def revisar_ingles(html_es):
    """Las páginas en inglés (sitio/en/, desde el 28 de noviembre de 2026): la barra, los menús y el pie llevan a los mismos lugares que en su
    gemela castellana, en el mismo orden. Desde sitio/en/, "../trabajo" es la castellana y "trabajo" la inglesa: las dos son "trabajo"."""
    problemas = []
    carpeta = SITIO / "en"
    if not carpeta.exists():
        return problemas

    def enlaces(h, desde_en):
        partes = [tramo(h, '<header class="barra', "</header>"), tramo(h, '<nav class="menu-panel" id="menu-panel"', "</nav>"),
                  *re.findall(r'<nav class="menu-panel grupo-panel.*?</nav>', h, re.S), tramo(h, '<nav class="pie-mapa"', "</nav>")]
        out = []
        for parte in partes:
            # el botón del idioma no es parte de los menús: lleva a la otra versión de la misma página
            parte = re.sub(r'<a class="idioma-btn".*?</a>', "", parte, flags=re.S)
            for u in re.findall(r'href="([^"]*)"', parte):
                if desde_en and u.startswith("../"):
                    u = u[3:] or "./"
                    u = "./" + u if u.startswith("#") else u
                out.append(u)
        return out
    for p in sorted(carpeta.glob("*.html")):
        h = p.read_text(encoding="utf-8")
        if "location.replace(" in h and "<main" not in h:  # una página que cambió de nombre: no tiene barra
            continue
        gemela = html_es.get(p.name)
        if gemela is None:
            problemas.append(f"en/{p.name}: no tiene su página en castellano")
            continue
        a, b = enlaces(gemela, False), enlaces(h, True)
        if not a or a != b:
            dif = [f"{x} / {y}" for x, y in zip(a, b) if x != y][:4]
            problemas.append(f"en/{p.name}: la barra, los menús o el pie no llevan a lo mismo que en castellano ({len(a)} y {len(b)} enlaces: {dif})")
    return problemas


if __name__ == "__main__":
    p = revisar()
    if p:
        sys.exit("Navegación con problemas:\n" + "\n".join(p))
    print(f"Navegación en orden: {len(list(SITIO.glob('*.html')))} páginas con la misma barra, los mismos menús y el mismo pie")
