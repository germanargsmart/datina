"""
Escudos de los clubes de Primera División, en miniatura (Deportes, 14 de diciembre de 2026, pedido del autor: "los escudos lindos como
en Rutas comerciales y Migración interna").

Cada club va con el artículo de la Wikipedia en castellano que lo describe (CLUBES, escrito a mano y revisado a ojo con la hoja de
control: un escudo equivocado es peor que ninguno). Del artículo sale su elemento de Wikidata, y el escudo es el logo de Wikidata
(propiedad P154) o, si no lo tiene, la imagen libre del artículo, siempre un archivo de Wikimedia Commons. Se dibuja con Chrome
entero (sin recortar) en un cuadrado transparente de 64 x 64 píxeles, y se guarda en datos/manual/escudos/{club}.png, con fuentes.csv:
artículo, Wikidata, archivo, autor, licencia y página de cada uno. 03 los copia al sitio y pone los créditos en Sobre nosotros.

Los escudos son marcas registradas de cada club: Commons los tiene como dominio público por ser dibujos simples o con una licencia
libre (algunas piden citar al autor), y no tienen la licencia de Datina. Un club que no está en CLUBES o no tiene escudo en Commons se
muestra con sus iniciales en el mismo círculo.

Se corre una sola vez, o cuando un club cambia su escudo o asciende uno nuevo. Requiere Google Chrome.
Uso: python scripts/escudos.py --cache CARPETA [clubes]   (con clubes, rehace solo esos y conserva los demás en fuentes.csv. Sin clubes, dibuja
     solo los que faltan, y con --redibujar, todos)
     python scripts/escudos.py --cache CARPETA --hoja ARCHIVO.html   (la hoja de control: cada escudo junto a su club)
La carpeta guarda lo bajado, fuera del repositorio.
"""
import argparse, csv, hashlib, html, json, os, pathlib, re, subprocess, sys, tempfile, time, unicodedata, urllib.error, urllib.parse, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[1]
SALIDA = RAIZ / "datos" / "manual" / "escudos"
CHROME = os.environ.get("CHROME") or {"win32": "C:/Program Files/Google/Chrome/Application/chrome.exe",
                                      "darwin": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}.get(sys.platform, "google-chrome")
UA = {"User-Agent": "Datina/1.0 (estadisticas publicas de la Argentina)"}
LADO = 64

# El club (como en datos/manual/futbol_clubes.csv) y su artículo de la Wikipedia en castellano. Son los clubes con 150 partidos o más
# en Primera, los que jugaron desde 2020 y los que ganaron tres títulos o más (los del gráfico de títulos)
CLUBES = {
    "River Plate": "Club Atlético River Plate",
    "Independiente": "Club Atlético Independiente",
    "Boca Juniors": "Club Atlético Boca Juniors",
    "San Lorenzo": "Club Atlético San Lorenzo de Almagro",
    "Racing Club": "Racing Club",
    "Estudiantes de La Plata": "Club Estudiantes de La Plata",
    "Vélez Sarsfield": "Club Atlético Vélez Sarsfield",
    "Gimnasia y Esgrima La Plata": "Club de Gimnasia y Esgrima La Plata",
    "Huracán": "Club Atlético Huracán",
    "Newell's Old Boys": "Club Atlético Newell's Old Boys",
    "Rosario Central": "Club Atlético Rosario Central",
    "Argentinos Juniors": "Asociación Atlética Argentinos Juniors",
    "Lanús": "Club Atlético Lanús",
    "Ferro Carril Oeste": "Club Ferro Carril Oeste",
    "Platense": "Club Atlético Platense",
    "Banfield": "Club Atlético Banfield",
    "Chacarita Juniors": "Club Atlético Chacarita Juniors",
    "Atlanta": "Club Atlético Atlanta",
    "Tigre": "Club Atlético Tigre",
    "Quilmes": "Quilmes Atlético Club",
    "Colón": "Club Atlético Colón",
    "Unión de Santa Fe": "Club Atlético Unión",
    "Talleres de Córdoba": "Club Atlético Talleres (Córdoba)",
    "Belgrano de Córdoba": "Club Atlético Belgrano",
    "Estudiantes de Buenos Aires": "Club Atlético Estudiantes",
    "Arsenal": "Arsenal Fútbol Club",
    "Instituto": "Instituto Atlético Central Córdoba",
    "Almagro": "Club Almagro",
    "Godoy Cruz": "Club Deportivo Godoy Cruz Antonio Tomba",
    "All Boys": "Club Atlético All Boys",
    "Barracas Central": "Club Atlético Barracas Central",
    "San Isidro": "Club Atlético San Isidro",
    "Deportivo Español": "Club Deportivo Español de Buenos Aires",
    "Estudiantil Porteño": "Club Atlético Estudiantil Porteño",
    "Atlético Tucumán": "Club Atlético Tucumán",
    "Argentino de Quilmes": "Club Atlético Argentino de Quilmes",
    "Nueva Chicago": "Club Atlético Nueva Chicago",
    "Gimnasia y Esgrima de Jujuy": "Club Atlético Gimnasia y Esgrima (Jujuy)",
    "Temperley": "Club Atlético Temperley",
    "Defensores de Belgrano": "Club Atlético Defensores de Belgrano",
    "Olimpo": "Club Olimpo",
    "Porteño": "Club Atlético Porteño",
    "Sportivo Buenos Aires": "Club Sportivo Buenos Aires",
    "Racing de Córdoba": "Club Atlético Racing",
    "Defensa y Justicia": "Club Social y Deportivo Defensa y Justicia",
    "Sarmiento de Junín": "Club Atlético Sarmiento (Junín)",
    "Sportivo Barracas": "Club Sportivo Barracas",
    "San Martín de Tucumán": "Club Atlético San Martín (Tucumán)",
    "Talleres de Remedios de Escalada": "Club Atlético Talleres (Remedios de Escalada)",
    "Aldosivi": "Club Atlético Aldosivi",
    "Sportivo Palermo": "Sportivo Palermo",
    "San Martín de San Juan": "Club Atlético San Martín (San Juan)",
    "Central Córdoba de Santiago del Estero": "Club Atlético Central Córdoba (Santiago del Estero)",
    "Deportivo Mandiyú": "Club Deportivo Mandiyú",
    "El Porvenir": "Club El Porvenir",
    "Belgrano Athletic": "Belgrano Athletic Club",
    "Colegiales": "Club Atlético Colegiales (Munro)",
    "Excursionistas": "Club Atlético Excursionistas",
    "Atlético de Rafaela": "Asociación Mutual Social y Deportiva Atlético de Rafaela",
    "San Fernando": "Club Atlético San Fernando",
    "Los Andes": "Club Atlético Los Andes",
    "Patronato": "Club Atlético Patronato de la Juventud Católica",
    "Argentino del Sud": "Club Atlético Argentino del Sud",
    "Liberal Argentino": "Club Atlético Liberal Argentino",
    "Independiente Rivadavia": "Club Sportivo Independiente Rivadavia",
    "Lomas Athletic": "Lomas Athletic Club",
    "Argentino de Banfield": "Club Argentino de Banfield",
    "Atlético Palermo": "Club Atlético Palermo",
    "Alumni": "Alumni Athletic Club",
    "Chaco For Ever": "Club Atlético Chaco For Ever",
    "San Lorenzo de Mar del Plata": "Club Atlético San Lorenzo (Mar del Plata)",
    "Gimnasia y Esgrima de Mendoza": "Club Atlético Gimnasia y Esgrima (Mendoza)",
    "Deportivo Riestra": "Deportivo Riestra Asociación de Fomento Barrio Colón",
    "Deportivo Madryn": "Club Social y Deportivo Madryn",
    "Estudiantes de Río Cuarto": "Asociación Atlética Estudiantes",
}

# Imágenes de Commons que no son el escudo o no se ven: el club va con sus iniciales (revisado en la hoja de control el 14 de diciembre de 2026)
NO_USAR = {
    "Argentino de Banfield": "la imagen del artículo es una foto del equipo de 1926, no el escudo",
    "Alumni": "el escudo está desteñido y casi no se ve sobre el blanco",
}


def nombre_archivo(club):
    """El nombre del archivo de cada club: sin tildes ni signos, en minúsculas ("estudiantes-de-la-plata")."""
    s = unicodedata.normalize("NFKD", club).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def pedir(url, cache, nombre, binario=False):
    """Un pedido a Wikipedia, Wikidata o Commons, guardado en la carpeta de lo bajado. Los servidores limitan los pedidos seguidos:
    se espera entre uno y otro y, si piden más tiempo, lo que piden."""
    f = cache / nombre
    if f.exists():
        return f.read_bytes() if binario else json.loads(f.read_text(encoding="utf-8"))
    for intento in range(6):
        time.sleep(1.5 + 8 * intento)
        try:
            datos = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
            break
        except urllib.error.HTTPError as err:
            if err.code != 429:
                raise
            time.sleep(int(err.headers.get("Retry-After") or 0))
    else:
        raise RuntimeError(f"no dejaron bajar {url}")
    f.write_bytes(datos)
    return datos if binario else json.loads(datos.decode("utf-8"))


# lo bajado se guarda con la huella de lo que se pidió: con otra lista de clubes, otro archivo
huella = lambda u: hashlib.sha1(u.encode("utf-8")).hexdigest()[:12]
limpio = lambda t: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t or ""))).strip()


def autor(t):
    """El campo de autor de Commons trae notas de la página (como en scripts/banderas.py)."""
    t = re.sub(r"\[\s*\d+\s*\]", " ", limpio(t))
    t = re.sub(r"This W3C-unspecified vector image was created with Inkscape\s*\.?", " ", t)
    t = re.sub(r"\(\s*talk\s*·\s*contribs\s*\)", " ", t)
    return re.sub(r"\s+", " ", re.sub(r"\s+([),.])", r"\1", t)).strip(" .")


def articulos(cache, titulos):
    """El elemento de Wikidata y la imagen libre de cada artículo, de a 50 por pedido."""
    res = {}
    lista = sorted(set(titulos))
    for i in range(0, len(lista), 50):
        u = ("https://es.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops"
             "&ppprop=wikibase_item|page_image_free&titles=" + urllib.parse.quote("|".join(lista[i:i + 50])))
        r = pedir(u, cache, f"articulos-{huella(u)}.json")["query"]
        destino = {x["from"]: x["to"] for x in r.get("normalized", []) + r.get("redirects", [])}
        paginas = {p["title"]: p for p in r["pages"]}
        for t in lista[i:i + 50]:
            final = destino.get(destino.get(t, t), destino.get(t, t))
            p = paginas.get(final, {})
            if "missing" in p or not p:
                res[t] = None
            else:
                pp = p.get("pageprops", {})
                res[t] = {"titulo": final, "wikidata": pp.get("wikibase_item", ""), "imagen": pp.get("page_image_free", "")}
    return res


def logos(cache, qids):
    """El logo (P154) de cada elemento de Wikidata, de a 50 por pedido."""
    res = {}
    lista = sorted(q for q in set(qids) if q)
    for i in range(0, len(lista), 50):
        u = ("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=" + "|".join(lista[i:i + 50]))
        r = pedir(u, cache, f"wikidata-{huella(u)}.json")
        for q, ent in r["entities"].items():
            v = [c["mainsnak"].get("datavalue", {}).get("value") for c in ent.get("claims", {}).get("P154", [])
                 if c.get("rank") != "deprecated"]
            res[q] = next((x for x in v if x), "")
    return res


def datos_commons(cache, archivos):
    """Dirección, autor y licencia de cada archivo de Commons (como en scripts/banderas.py), de a 20 por pedido."""
    res = {}
    lista = sorted(set(archivos))
    for i in range(0, len(lista), 20):
        u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime"
             "&titles=" + urllib.parse.quote("|".join("File:" + a for a in lista[i:i + 20])))
        r = pedir(u, cache, f"commons-{huella(u)}.json")["query"]
        normal = {n["to"]: n["from"] for n in r.get("normalized", [])}
        for pg in r["pages"].values():
            nombre = normal.get(pg["title"], pg["title"])[5:]
            if "missing" in pg or "imageinfo" not in pg:
                res[nombre] = None
                continue
            ii = pg["imageinfo"][0]
            m = ii["extmetadata"]
            v = lambda k: limpio(m.get(k, {}).get("value", ""))
            res[nombre] = {"url": ii["url"], "mime": ii.get("mime", ""), "pagina": ii["descriptionurl"],
                           "autor": autor(m.get("Artist", {}).get("value", "")), "licencia": v("LicenseShortName"),
                           "url_licencia": m.get("LicenseUrl", {}).get("value", ""), "restricciones": v("Restrictions")}
    return res


def dibujar(origen, destino, cache):
    """El escudo entero, centrado en un cuadrado transparente de LADO píxeles. Lo bajado se muestra como imagen (img), que no corre
    nada de lo que traiga el archivo."""
    if origen.suffix == ".svg":
        t = origen.read_text(encoding="utf-8", errors="replace")
        raiz = re.search(r"<svg\b[^>]*>", t)
        # algunos archivos no traen viewBox: sin él, el navegador no escala el dibujo (como en scripts/banderas.py)
        if raiz and "viewBox" not in raiz.group(0) and re.search(r'\swidth="[\d.]+', raiz.group(0)) and re.search(r'\sheight="[\d.]+', raiz.group(0)):
            num = lambda k: float(re.search(rf'\s{k}="([\d.]+)', raiz.group(0)).group(1))
            r0 = raiz.group(0)
            t = t.replace(r0, r0[:-1].rstrip("/") + f' viewBox="0 0 {num("width"):g} {num("height"):g}"' + ("/>" if r0.endswith("/>") else ">"), 1)
            origen = origen.with_name(origen.stem + "-vb.svg")
            origen.write_text(t, encoding="utf-8")
    pag = cache / f"dibujo-{destino.stem}.html"
    pag.write_text(f'<!doctype html><style>html,body{{margin:0;background:transparent}}img{{display:block;width:{LADO}px;height:{LADO}px;'
                   f'object-fit:contain}}</style><img src="{origen.as_uri()}">', encoding="utf-8")
    # cada vez con un perfil propio, y hasta tres intentos: el 14 de diciembre de 2026 Chrome se quedó colgado con un escudo y no con los demás
    for intento in range(3):
        with tempfile.TemporaryDirectory() as perfil:
            try:
                subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                                f"--user-data-dir={perfil}", "--no-first-run", f"--window-size={LADO},{LADO}", "--allow-file-access-from-files",
                                "--default-background-color=00000000", f"--screenshot={destino}", pag.as_uri()],
                               capture_output=True, timeout=45, check=True)
                break
            except subprocess.TimeoutExpired:
                print(f"  Chrome no terminó con {destino.stem}: otra vez")
    assert destino.exists(), f"no se dibujó {destino.name}"


def sin_fondo(png):
    """Un JPG no tiene transparencia: el blanco que rodea al escudo, desde las cuatro esquinas, pasa a transparente (Lomas Athletic, el 14 de
    diciembre de 2026). El blanco de adentro del escudo no se toca: no está unido a las esquinas."""
    from PIL import Image, ImageDraw
    im = Image.open(png).convert("RGBA")
    for xy in ((0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)):
        if im.getpixel(xy)[3] and min(im.getpixel(xy)[:3]) > 225:
            ImageDraw.floodfill(im, xy, (255, 255, 255, 0), thresh=40)
    im.save(png)


def hoja(destino):
    """La hoja de control: cada escudo guardado junto a su club, su artículo y su archivo, para revisarlos a ojo."""
    filas = list(csv.DictReader(open(SALIDA / "fuentes.csv", encoding="utf-8")))
    cajas = "".join(f'<figure><img src="{(SALIDA / (nombre_archivo(f["club"]) + ".png")).as_uri()}" alt=""><figcaption><b>{html.escape(f["club"])}</b>'
                    f'<span>{html.escape(f["articulo"])}</span><span>{html.escape(f["wikidata"])} · {html.escape(f["archivo"][:46])}</span>'
                    f'<span>{html.escape(f["licencia"])}</span></figcaption></figure>' for f in filas)
    faltan = [c for c in CLUBES if c not in {f["club"] for f in filas}]
    destino.write_text('<!doctype html><meta charset="utf-8"><style>body{font:12px system-ui;margin:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}'
                       'figure{margin:0;display:flex;gap:8px;align-items:center;border:1px solid #ddd;border-radius:8px;padding:6px}'
                       'img{width:48px;height:48px;flex:none;background:#f3f5f7;border-radius:50%;padding:4px}figcaption{display:flex;flex-direction:column}'
                       'span{color:#667;font-size:10px}h2{grid-column:1/-1;margin:8px 0 0}</style>'
                       f'{cajas}<h2>Sin escudo ({len(faltan)}): {html.escape(", ".join(faltan))}</h2>', encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=pathlib.Path)
    ap.add_argument("--hoja", type=pathlib.Path)
    ap.add_argument("--redibujar", action="store_true", help="vuelve a dibujar los escudos que ya están (con clubes, solo esos se redibujan)")
    ap.add_argument("clubes", nargs="*")
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    if a.hoja:
        hoja(a.hoja)
        return
    pedidos = {c: t for c, t in CLUBES.items() if not a.clubes or c in a.clubes}
    art = articulos(a.cache, pedidos.values())
    sin_articulo = [f"{c} ({t})" for c, t in pedidos.items() if not art.get(t)]
    lg = logos(a.cache, [art[t]["wikidata"] for t in pedidos.values() if art.get(t)])
    elegido = {}
    for c, t in pedidos.items():
        d = art.get(t)
        if d and c not in NO_USAR:
            arch = lg.get(d["wikidata"]) or d["imagen"]
            if arch:
                elegido[c] = (d, arch.replace("_", " "), "logo de Wikidata" if lg.get(d["wikidata"]) else "imagen del artículo")
    info = datos_commons(a.cache, [x[1] for x in elegido.values()])
    SALIDA.mkdir(parents=True, exist_ok=True)
    (a.cache / "archivos").mkdir(exist_ok=True)
    previas = {}
    if a.clubes and (SALIDA / "fuentes.csv").exists():
        previas = {r["club"]: r for r in csv.DictReader(open(SALIDA / "fuentes.csv", encoding="utf-8"))}
    nuevas, sin_escudo = {}, []
    for c, (d, arch, origen) in elegido.items():
        i = info.get(arch)
        if not i:
            sin_escudo.append(f"{c} ({arch}: no está en Commons)")
            continue
        ext = {"image/svg+xml": ".svg", "image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp"}.get(i["mime"])
        if not ext:
            sin_escudo.append(f"{c} ({arch}: {i['mime']})")
            continue
        bajado = a.cache / "archivos" / f"{nombre_archivo(c)}-{huella(arch)}{ext}"
        if not bajado.exists():
            bajado.write_bytes(pedir(i["url"], a.cache / "archivos", bajado.name, binario=True))
        if a.redibujar or a.clubes or not (SALIDA / (nombre_archivo(c) + ".png")).exists():
            dibujar(bajado, SALIDA / (nombre_archivo(c) + ".png"), a.cache)
            if ext == ".jpg":
                sin_fondo(SALIDA / (nombre_archivo(c) + ".png"))
        nuevas[c] = {"club": c, "articulo": d["titulo"], "wikidata": d["wikidata"], "archivo": arch, "origen": origen,
                     "autor": i["autor"], "licencia": i["licencia"], "url_licencia": i["url_licencia"], "restricciones": i["restricciones"],
                     "pagina": i["pagina"]}
        print(f"{c}: {arch} ({i['licencia']})")
    filas = [nuevas.get(c) or previas[c] for c in CLUBES if c in nuevas or c in previas]
    with open(SALIDA / "fuentes.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(filas[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(filas)
    sin_escudo += [f"{c} ({NO_USAR[c]})" if c in NO_USAR else c for c in pedidos if c not in elegido and art.get(pedidos[c])]
    for c in NO_USAR:
        (SALIDA / (nombre_archivo(c) + ".png")).unlink(missing_ok=True)
    print(f"Listo: {len(filas)} escudos en {SALIDA}")
    if sin_articulo:
        print("Sin artículo (revisar el título):", "; ".join(sin_articulo))
    if sin_escudo:
        print("Sin escudo en Commons:", "; ".join(sin_escudo))


if __name__ == "__main__":
    main()
