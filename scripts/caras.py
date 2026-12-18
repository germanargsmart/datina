"""
Las caras de los jugadores y de los medallistas, en miniatura (Deportes, 18 de diciembre de 2026, pedido del autor: "mini caras de cada
jugador que aparezca en una tabla").

Quiénes: los que hicieron un gol o dieron una asistencia en un Mundial (datos/manual/futbol_mundiales_goles.csv y
futbol_mundiales_asistencias.csv) y los que ganaron una medalla olímpica solos, en un equipo de hasta seis o más de una vez
(olimpicos_medallas.csv). Cada persona se identifica por su elemento de Wikidata, no por su nombre: Daniel Passarella, Roberto Ayala y
Luis Monti tienen homónimos. El elemento sale del artículo de la Wikipedia en castellano (el del mismo nombre, o el de ARTICULOS), y la foto es
la de ese elemento (propiedad P18) o la de ARCHIVOS, siempre un archivo de Wikimedia Commons con licencia libre. La cara se busca con un
detector (YuNet, de OpenCV) y se corrige a mano en RECORTES donde hace falta: foto por foto, con la hoja de control. Una cara equivocada es peor
que ninguna: quien no tiene foto libre va con sus iniciales en el mismo círculo.

Guarda datos/manual/caras/{elemento}.webp (LADO x LADO píxeles) y fuentes.csv: un renglón por persona con su archivo, autor, licencia y
recorte, o sin archivo si no tiene foto. 03 copia las miniaturas al sitio sin tocarlas y pone los créditos en Sobre nosotros. Muchas licencias
(CC BY-SA) piden citar al autor y decir que la foto se recortó: los créditos lo dicen. Estas fotos no tienen la licencia de Datina.

Se corre una vez, o cuando aparece un goleador o un medallista nuevo. Necesita OpenCV 5 y Pillow, instalados aparte (no los usa nada más).
Uso: python scripts/caras.py --cache CARPETA [personas]   (con personas, rehace solo esas)
     python scripts/caras.py --cache CARPETA --hoja ARCHIVO.html   (la hoja de control: cada cara junto a la foto entera)
La carpeta guarda lo bajado, fuera del repositorio.
"""
import argparse, collections, csv, hashlib, html, json, pathlib, re, time, urllib.error, urllib.parse, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
SALIDA = MANUAL / "caras"
UA = {"User-Agent": "Datina/1.0 (estadisticas publicas de la Argentina)"}
LADO = 128
YUNET = "https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx"
EQUIPO_MAX = 6

# El artículo de cada persona cuyo nombre es el de otra o lleva a una página de desambiguación
ARTICULOS = {
    "Agos Alonso": "Agostina Alonso", "Arturo Rodríguez": "Arturo Rodríguez Jurado", "Carlos Espínola": "Carlos Mauricio Espínola",
    "Claudio López": "Claudio Javier López", "Héctor Méndez": "Héctor Méndez (boxeador)", "Julián Álvarez": "Julián Alvarez",
    "Majo Granatto": "María José Granatto", "Mariana González": "Mariana González Oliva", "María Paz Hernández": "María de la Paz Hernández",
    "Poy Toccalino": "Sofía Toccalino", "Ramón Díaz": "Ramón Díaz (entrenador argentino)", "Óscar Casanovas": "Oscar Casanovas",
    "Vicky Sauze": "Victoria Sauze", "Nicolás González": "Nicolás Iván González", "Alberto González": "Alberto Mario González",
    "Eduardo Guerrero": "Eduardo Guerrero (remero)", "José Manuel López": "Flaco López", "Oscar Ortiz": "Oscar Alberto Ortiz", "Jorge Solari": "Jorge Solari (futbolista)",
}
# La foto de Commons que se usa en lugar de la de Wikidata (la de Wikidata no muestra bien la cara o es de otra persona)
ARCHIVOS = {"Eduardo Guerrero": "Guerrero-Capozzo.jpg"}   # a la izquierda, con Tranquilo Capozzo
# Los que van sin foto aunque Wikidata tenga una, con su motivo
NO_USAR = {
    "Agustina Gorzelany": "en la foto del equipo está de espaldas", "Alfredo Copello": "la foto no dice cuál de los dos boxeadores es",
    "Guillermo Lovell": "la foto de la final no dice cuál de los dos es", "Héctor Facundo": "la cara no se ve", "Héctor Lucchetti": "la foto del equipo no dice quién es",
    "Horacio Podestá": "la tapa no dice cuál de los dos remeros es", "Julio Curatella": "la tapa no dice cuál de los dos remeros es",
    "Luis Lucchetti": "la tapa dice Alberto Luchetti", "Arturo Kenny": "a caballo y con casco, la cara no se distingue",
    "Enrique Padilla": "a caballo y con casco, la cara no se distingue", "Luis Duggan": "a caballo y con casco, la cara no se distingue",
    "Carlos Moratorio": "a caballo y de lejos, la cara no se distingue",
}
# El recorte a mano, donde el detector no encuentra la cara o elige la de otro: centro (x, y) y lado, en partes del ancho de la foto
RECORTES = {
    "Carmelo Robledo": (.665, .235, .32), "Mario Evaristo": (.785, .325, .13), "Rafael Iglesias": (.31, .085, .19), "René Houseman": (.782, .165, .17),
    "Roberto Cavanagh": (.73, .15, .30), "Vanina Oneto": (.485, .245, .30), "Eduardo Guerrero": (.318, .175, .24), "Héctor Méndez": (.53, .27, .26),
}
# Los nombres con los que se conoce a algunas medallistas, como en OLIM_NOMBRE de 02_procesar.py
APODOS = {"Lucha Aymar": "Luciana Aymar", "Sole García": "Soledad García", "Maripi Hernández": "María Paz Hernández",
          "Mechi Margalot": "Mercedes Margalot", "Ceci Rognoni": "Cecilia Rognoni", "Rocío Sánchez": "Rocío Sánchez Moccia"}

huella = lambda u: hashlib.sha1(u.encode("utf-8")).hexdigest()[:12]
limpio = lambda t: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t or ""))).strip()
lee = lambda n: list(csv.DictReader(open(MANUAL / n, encoding="utf-8")))


def personas():
    """Quiénes van, en orden alfabético."""
    res = {g["goleador"] for g in lee("futbol_mundiales_goles.csv") if g["goleador"]}
    res |= {a["asistente"] for a in lee("futbol_mundiales_asistencias.csv") if a["asistente"]}
    veces = collections.Counter()
    for m in lee("olimpicos_medallas.csv"):
        quienes = [q.strip() for q in m["integrantes"].split(" · ")] if m["equipo"] == "sí" else [m["ganador"]]
        quienes = [APODOS.get(q, q) for q in quienes if not q.endswith("(no jugó)")]
        veces.update(quienes)
        if len(quienes) <= EQUIPO_MAX:
            res |= set(quienes)
    return sorted(res | {q for q, n in veces.items() if n > 1})


def pedir(url, cache, nombre, binario=False):
    """Un pedido a Wikipedia, Wikidata o Commons, guardado en la carpeta de lo bajado (como en scripts/escudos.py)."""
    f = cache / nombre
    if not f.exists():
        for intento in range(6):
            time.sleep(1.2 + 8 * intento)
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
    return f.read_bytes() if binario else json.loads(f.read_text(encoding="utf-8"))


def de_a(lista, n):
    lista = sorted(set(x for x in lista if x))
    return [lista[i:i + n] for i in range(0, len(lista), n)]


def elementos(cache, titulos):
    """El elemento de Wikidata de cada artículo, o None si no existe o es una página de desambiguación."""
    res = {}
    for grupo in de_a(titulos, 50):
        u = ("https://es.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops"
             "&ppprop=wikibase_item|disambiguation&titles=" + urllib.parse.quote("|".join(grupo)))
        r = pedir(u, cache, f"articulos-{huella(u)}.json")["query"]
        destino = {x["from"]: x["to"] for x in r.get("normalized", []) + r.get("redirects", [])}
        paginas = {p["title"]: p for p in r["pages"]}
        for t in grupo:
            pp = paginas.get(destino.get(destino.get(t, t), destino.get(t, t)), {}).get("pageprops", {})
            res[t] = None if "disambiguation" in pp else pp.get("wikibase_item")
    return res


def fotos(cache, qids):
    """La foto (P18) y la descripción de cada elemento."""
    res = {}
    for grupo in de_a(qids, 50):
        u = "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims|descriptions&languages=es|en&ids=" + "|".join(grupo)
        for q, e in pedir(u, cache, f"wikidata-{huella(u)}.json")["entities"].items():
            v = [c["mainsnak"].get("datavalue", {}).get("value") for c in e.get("claims", {}).get("P18", []) if c.get("rank") != "deprecated"]
            d = e.get("descriptions", {})
            res[q] = (next((x for x in v if x), ""), (d.get("es") or d.get("en") or {}).get("value", ""))
    return res


def achicada(url, ancho):
    """La foto en uno de los tamaños fijos de Wikimedia (w.wiki/GHai): a quien baja las originales le pide usar estos y lo frena (18 de
    diciembre de 2026, un 429 con ese mensaje). Una foto más chica que el menor va como está."""
    url = url.split("?")[0]
    n = next((x for x in (1280, 960, 500, 330, 250) if x < ancho), None)
    if not n or not url.lower().endswith((".jpg", ".jpeg", ".png")):
        return url
    return url.replace("/commons/", "/commons/thumb/", 1) + f"/{n}px-" + url.rsplit("/", 1)[1]


def datos_commons(cache, archivos):
    """Dirección, autor y licencia de cada archivo de Commons."""
    res = {}
    for grupo in de_a(archivos, 20):
        u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata"
             "&titles=" + urllib.parse.quote("|".join("File:" + a for a in grupo)))
        r = pedir(u, cache, f"commons-{huella(u)}.json")["query"]
        normal = {n["to"]: n["from"] for n in r.get("normalized", [])}
        for pg in r["pages"].values():
            ii = (pg.get("imageinfo") or [None])[0]
            if ii:
                m = ii["extmetadata"]
                v = lambda k: limpio(m.get(k, {}).get("value", ""))
                a = re.sub(r"\[\s*\d+\s*\]|\(\s*talk\s*·\s*contribs\s*\)", " ", v("Artist"))
                res[normal.get(pg["title"], pg["title"])[5:]] = {
                    "url": achicada(ii["url"], ii["width"]), "pagina": ii["descriptionurl"], "autor": re.sub(r"\s+", " ", a).strip(" .") or "autor desconocido",
                    "licencia": v("LicenseShortName"), "url_licencia": m.get("LicenseUrl", {}).get("value", "")}
    return res


def abrir(f):
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(f))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        fondo = Image.new("RGBA", im.size, (238, 241, 244, 255))
        im = Image.alpha_composite(fondo, im)
    return im.convert("RGB")


def buscar_cara(im, cache):
    """El recorte alrededor de la cara más grande: centro y lado, en partes del ancho. None si no hay ninguna."""
    import cv2, numpy
    modelo = cache / "yunet.onnx"
    if not modelo.exists():
        pedir(YUNET, cache, modelo.name, binario=True)
    mejor = None
    for lado in (640, 1280):   # una cara que ocupa casi toda la foto se encuentra mejor en chico
        k = min(1, lado / max(im.size))
        chica = im.resize((round(im.width * k), round(im.height * k)))
        d = cv2.FaceDetectorYN.create(str(modelo), "", chica.size, score_threshold=.6)
        _, caras = d.detect(cv2.cvtColor(numpy.array(chica), cv2.COLOR_RGB2BGR))
        for x, y, w, h, *_, seguro in (caras if caras is not None else []):
            if mejor is None or w * h / k / k > mejor[0] * 1.2:
                mejor = (w * h / k / k, (x + w / 2) / k, (y + h / 2) / k, max(w, h) / k)
    if not mejor:
        return None
    _, cx, cy, l = mejor
    return cx / im.width, (cy - l * .04) / im.width, l * 1.62 / im.width


def recortar(im, r):
    """El cuadrado alrededor de la cara. Si se sale de la foto se corre hacia adentro, y si no entra se achica."""
    from PIL import Image
    cx, cy, l = (v * im.width for v in r)
    l = min(l, im.width, im.height)
    x, y = min(max(cx - l / 2, 0), im.width - l), min(max(cy - l / 2, 0), im.height - l)
    return im.resize((LADO, LADO), Image.LANCZOS, box=(x, y, x + l, y + l))


def hoja(destino, cache):
    """La hoja de control: la miniatura junto a la foto entera, para ver que la cara sea la de esa persona."""
    filas = lee("caras/fuentes.csv")
    con = [f for f in filas if f["archivo"]]
    cajas = "".join(
        f'<figure><img class="c" src="{(SALIDA / (f["elemento"] + ".webp")).as_uri()}"><img class="e" src="{(cache / "fotos" / f["bajado"]).as_uri()}">'
        f'<figcaption><b>{html.escape(f["persona"])}</b><span>{html.escape(f["descripcion"])} · {f["elemento"]}</span><span>{html.escape(f["archivo"][:70])}</span>'
        f'<span>{html.escape(f["licencia"])} · {html.escape(f["autor"][:40])}</span></figcaption></figure>'
        for f in ({**f, "bajado": huella(f["archivo"]) + ".img"} for f in con))
    destino.write_text('<!doctype html><meta charset="utf-8"><style>body{font:11px system-ui;margin:10px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px}'
                       'figure{margin:0;display:grid;grid-template-columns:72px 1fr;gap:6px;align-items:center;border:1px solid #ddd;border-radius:8px;padding:5px}'
                       '.c{width:72px;height:72px;border-radius:50%}.e{height:96px;max-width:100%;object-fit:contain}figcaption{grid-column:1/-1;display:flex;flex-direction:column}'
                       'span{color:#667;font-size:9px}b{font-size:13px}h2{grid-column:1/-1}</style>'
                       f'{cajas}<h2>Sin foto ({len(filas) - len(con)}): {html.escape(", ".join(f["persona"] for f in filas if not f["archivo"]))}</h2>', encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=pathlib.Path)
    ap.add_argument("--hoja", type=pathlib.Path)
    ap.add_argument("personas", nargs="*")
    a = ap.parse_args()
    (a.cache / "fotos").mkdir(parents=True, exist_ok=True)
    SALIDA.mkdir(parents=True, exist_ok=True)
    if a.hoja:
        return hoja(a.hoja, a.cache)
    todas = personas()
    previas = {f["persona"]: f for f in lee("caras/fuentes.csv")} if (SALIDA / "fuentes.csv").exists() else {}
    hacer = [p for p in todas if p in a.personas] if a.personas else todas
    q = elementos(a.cache, [ARTICULOS.get(p, p) for p in hacer])
    q = {p: q[ARTICULOS.get(p, p)] for p in hacer}
    f = fotos(a.cache, q.values())
    archivo = {p: "" if p in NO_USAR else ARCHIVOS.get(p) or (f[q[p]][0] if q[p] else "") for p in hacer}
    info = datos_commons(a.cache, archivo.values())
    nuevas, sin_cara = {}, []
    for p in hacer:
        fila = dict.fromkeys(["persona", "elemento", "descripcion", "archivo", "autor", "licencia", "url_licencia", "pagina", "x", "y", "lado"], "")
        fila.update(persona=p, elemento=q[p] or "", descripcion=f[q[p]][1] if q[p] else "")
        arch = archivo[p].replace("_", " ")
        i = info.get(archivo[p]) or info.get(arch)
        if arch and not i:
            sin_cara.append(f"{p} ({arch}: no está en Commons)")
        if i and q[p]:
            pedir(i["url"], a.cache / "fotos", huella(arch) + ".img", binario=True)
            im = abrir(a.cache / "fotos" / (huella(arch) + ".img"))
            r = RECORTES.get(p) or buscar_cara(im, a.cache)
            if r:
                recortar(im, r).save(SALIDA / f"{q[p]}.webp", quality=82, method=6)
                fila.update(archivo=arch, autor=i["autor"], licencia=i["licencia"], url_licencia=i["url_licencia"], pagina=i["pagina"],
                            x=f"{r[0]:.4f}", y=f"{r[1]:.4f}", lado=f"{r[2]:.4f}")
            else:
                sin_cara.append(f"{p} ({arch}: {im.width} x {im.height}, sin cara)")
        nuevas[p] = fila
    filas = [nuevas.get(p) or previas[p] for p in todas if p in nuevas or p in previas]
    repetidos = [k for k, n in collections.Counter(x["elemento"] for x in filas if x["elemento"]).items() if n > 1]
    assert not repetidos, f"dos personas con el mismo elemento: {[(x['persona'], x['elemento']) for x in filas if x['elemento'] in repetidos]}"
    usadas = {x["elemento"] for x in filas if x["archivo"]}
    for v in SALIDA.glob("*.webp"):
        if v.stem not in usadas:
            v.unlink()
    with open(SALIDA / "fuentes.csv", "w", newline="", encoding="utf-8") as s:
        w = csv.DictWriter(s, fieldnames=list(filas[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(filas)
    print(f"Listo: {len(usadas)} caras de {len(filas)} personas")
    print("Sin artículo o de desambiguación:", ", ".join(p for p in hacer if not q[p]))
    print("Con artículo y sin foto:", ", ".join(p for p in hacer if q[p] and not archivo[p]))
    print("Sin cara en la foto o sin la foto:", "; ".join(sin_cara))


if __name__ == "__main__":
    main()
