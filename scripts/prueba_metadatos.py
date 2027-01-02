"""Controla los metadatos y los enlaces internos de las páginas armadas en sitio/ (11 de octubre de 2026).

Revisa:
- Cada página tiene <title> y descripción propios (sin repetir los de otra página). Las redirecciones (alias de direcciones viejas) no
  necesitan descripción: llevan noindex y un canonical a su página nueva.
- Las páginas que se indexan (sin noindex) tienen og:title, og:description, og:type, og:site_name, og:locale y twitter:card.
- Ningún canonical, og:url, sitemap ni JSON-LD apunta a una dirección distinta de la de datos/manual/sitio.json. Sin dirección
  definitiva, no hay canonical absolutos, og:url, sitemap.xml ni robots.txt.
- El JSON-LD se puede leer y los artículos llevan un Article.
- Los enlaces internos (href y src que no van a otro sitio) llevan a archivos que existen, y los #anclas de la misma página existen
  (desde el 16 de noviembre de 2026, los de las páginas sin el .html: /trabajo es trabajo.html)
  en el HTML (las que arma datina.js al cargar, como las de las notas, no se pueden revisar acá).

- Con los formularios apagados ("formularios" vacío en datos/manual/sitio.json), ninguna página tiene uno de Netlify ni habla de
  formularios o de suscribirse, salvo el aviso de Contacto (E9 del plan de mejora, 27 de octubre de 2026).

Uso: python scripts/prueba_metadatos.py. Devuelve 1 si hay problemas. 03_construir_sitio.py la corre al final.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlsplit

# el comienzo de la licencia de Datina (LICENCIA en 03): una tabla con otra licencia no lleva Dataset ni va en llms.txt
LICENCIA_DATINA = "Creative Commons Atribución 4.0 (CC BY 4.0)"

RAIZ = Path(__file__).resolve().parent.parent
SITIO = RAIZ / "sitio"
OG = ("og:title", "og:description", "og:type", "og:site_name", "og:locale")


def _nodos(x):
    """Todos los objetos de un JSON-LD, también los de un @graph o los anidados."""
    if isinstance(x, dict):
        yield x
        for v in x.values():
            yield from _nodos(v)
    elif isinstance(x, list):
        for v in x:
            yield from _nodos(v)


def _sin_licencia(x):
    """El JSON-LD sin las licencias: la de Creative Commons va afuera del sitio a propósito."""
    if isinstance(x, dict):
        return {k: _sin_licencia(v) for k, v in x.items() if k != "license"}
    if isinstance(x, list):
        return [_sin_licencia(v) for v in x]
    return x


# una dirección vieja que lleva a otra página: sin contenido propio
def _redirige(h):
    return "location.replace(" in h and "<main" not in h


def revisar(url_sitio=None):
    if url_sitio is None:
        url_sitio = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8"))["url"].strip().rstrip("/")
    problemas = []
    datasets = []
    paginas = sorted(SITIO.glob("*.html"))
    textos = {p.name: p.read_text(encoding="utf-8") for p in paginas}
    titulos = Counter(re.search(r"<title>(.*?)</title>", h, re.S).group(1) if "<title>" in h else None for h in textos.values())
    descrs = Counter(m.group(1) for h in textos.values() if (m := re.search(r'<meta name="description" content="([^"]*)"', h)))
    for nombre, h in textos.items():
        alias = _redirige(h)
        noindex = re.search(r'<meta name="robots" content="[^"]*noindex', h) is not None
        t = re.search(r"<title>(.*?)</title>", h, re.S)
        if not t or not t.group(1).strip():
            problemas.append(f"{nombre}: sin <title>")
        elif titulos[t.group(1)] > 1 and not alias:
            problemas.append(f"{nombre}: el <title> se repite en otra página: {t.group(1)}")
        d = re.search(r'<meta name="description" content="([^"]*)"', h)
        if not alias:
            if not d or len(d.group(1)) < 20:
                problemas.append(f"{nombre}: sin descripción o demasiado corta")
            elif descrs[d.group(1)] > 1:
                problemas.append(f"{nombre}: la descripción se repite en otra página")
        if alias:
            if not noindex or 'rel="canonical"' not in h:
                problemas.append(f"{nombre}: redirección sin noindex o sin canonical")
            continue
        if not noindex:
            for k in OG:
                if f'property="{k}"' not in h:
                    problemas.append(f"{nombre}: falta {k}")
            if 'name="twitter:card"' not in h:
                problemas.append(f"{nombre}: falta twitter:card")
            # la imagen al compartir (D3): existe y mide 1200 x 630
            if url_sitio:
                img = re.search(r'property="og:image" content="([^"]+)"', h)
                if not img:
                    problemas.append(f"{nombre}: falta og:image")
                else:
                    arch = SITIO / img.group(1).removeprefix(url_sitio + "/")
                    if not arch.exists():
                        problemas.append(f"{nombre}: la imagen {arch.name} no existe")
                    elif (int.from_bytes(arch.read_bytes()[16:20], "big"), int.from_bytes(arch.read_bytes()[20:24], "big")) != (1200, 630):
                        problemas.append(f"{nombre}: la imagen {arch.name} no mide 1200 x 630")
        # direcciones absolutas propias: solo la definitiva, y solo si existe
        for donde, u in re.findall(r'(rel="canonical" href|property="og:url" content)="([^"]+)"', h):
            if u.startswith("http") and (not url_sitio or not u.startswith(url_sitio + "/")):
                problemas.append(f"{nombre}: {donde.split('=')[0]} apunta a {u}, que no es la dirección definitiva")
        for bloque in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S):
            try:
                ld = json.loads(bloque)
            except ValueError:
                problemas.append(f"{nombre}: JSON-LD que no se puede leer")
                continue
            datasets += [(nombre, n) for n in _nodos(ld) if n.get("@type") == "Dataset"]
            # la licencia de los Dataset es la página de Creative Commons: va afuera a propósito
            for u in re.findall(r'"(https?://[^"]+)"', json.dumps(_sin_licencia(ld))):
                if not u.startswith("https://schema.org") and (not url_sitio or not u.startswith(url_sitio + "/")):
                    problemas.append(f"{nombre}: el JSON-LD apunta a {u}")
        if nombre.startswith("a-") and '"@type": "Article"' not in h:
            problemas.append(f"{nombre}: el artículo no lleva su Article en JSON-LD")
        # enlaces internos
        ids = set(re.findall(r'\bid="([^"]+)"', h))
        for attr, u in re.findall(r'\b(href|src)="([^"]+)"', h):
            if u.startswith(("http:", "https:", "mailto:", "tel:", "data:", "javascript:", "//")) or "${" in u:
                continue
            partes = urlsplit(u)
            if not partes.path:
                if partes.fragment and partes.fragment not in ids and not nombre.startswith("a-"):
                    problemas.append(f"{nombre}: el ancla #{partes.fragment} no existe en la página")
                continue
            ruta = unquote(partes.path)
            destino = (SITIO / ruta.lstrip("/")) if ruta.startswith("/") else (SITIO / ruta)
            if ruta.endswith("/"):
                destino = destino / "index.html"
            # desde el 16 de noviembre de 2026 los enlaces a las páginas van sin el .html, como las sirve Cloudflare Pages (/trabajo es trabajo.html)
            elif not destino.suffix:
                destino = destino.with_name(destino.name + ".html")
            elif destino.suffix == ".html" and "/" not in ruta:
                problemas.append(f"{nombre}: {attr} a {u}, con el .html (los enlaces a las páginas van sin él)")
            if not destino.exists():
                problemas.append(f"{nombre}: {attr} a {u}, que no existe")
    for f in ("sitemap.xml", "robots.txt", "llms.txt"):
        existe = (SITIO / f).exists()
        if url_sitio and not existe:
            problemas.append(f"falta {f} con la dirección definitiva")
        if not url_sitio and existe:
            problemas.append(f"{f} existe sin dirección definitiva en datos/manual/sitio.json")
    # Dataset de cada tabla del Catálogo (plan técnico, fase 1, 11 de noviembre de 2026): uno solo en todo el sitio, con su CSV, salvo las
    # tablas sensibles (decisión 5 del autor) y las que no tienen la licencia de Datina (COMNAP y Salud democrática), que no llevan. La regla de lo sensible se
    # escribe acá otra vez a propósito: la prueba no usa la de 03
    if url_sitio:
        sens = re.compile(r"suicid|autoinflig|autolesi|muertes_violentas", re.I)
        por_csv = Counter()
        for pag, ds in datasets:
            if sens.search(json.dumps(ds, ensure_ascii=False)):
                problemas.append(f"{pag}: el Dataset «{ds.get('name')}» es de un tema sensible")
            if len(ds.get("description", "")) < 50:
                problemas.append(f"{pag}: el Dataset «{ds.get('name')}» tiene una descripción de menos de 50 caracteres")
            for dist in ds.get("distribution", []):
                arch = dist.get("contentUrl", "").removeprefix(url_sitio + "/")
                por_csv[arch] += 1
                if not (SITIO / arch).exists():
                    problemas.append(f"{pag}: el Dataset «{ds.get('name')}» apunta a {arch}, que no existe")
        for n, k in Counter(ds.get("name") for _, ds in datasets).items():
            if k > 1:
                problemas.append(f"el nombre de Dataset «{n}» se repite {k} veces")
        for p in sorted((SITIO / "datos").glob("*.metadata.json")):
            md = json.loads(p.read_text(encoding="utf-8"))
            no_va = sens.search(f'{md["tabla"]} {md["titulo"]} {md["descripcion"]}') or not md["licencia"].startswith(LICENCIA_DATINA)
            k = por_csv["datos/" + md["tabla"]]
            if no_va and k:
                problemas.append(f"{md['tabla']}: no tiene que tener Dataset (tema sensible o licencia de COMNAP)")
            elif not no_va and k != 1:
                problemas.append(f"{md['tabla']}: tiene {k} Dataset en el sitio y tiene que tener uno")
    # llms.txt (plan técnico, fase 1, 11 de noviembre de 2026): cada enlace lleva a un archivo que existe, están todas las páginas del
    # sitemap y todas las tablas que llevan Dataset, y nada de temas sensibles
    if url_sitio and (SITIO / "llms.txt").exists():
        ll = (SITIO / "llms.txt").read_text(encoding="utf-8")
        if not ll.startswith("# Datina\n\n> "):
            problemas.append("llms.txt: no empieza con el título y el resumen (formato de llmstxt.org)")
        if re.search(r"suicid|autoinflig|autolesi|muertes_violentas", ll, re.I):
            problemas.append("llms.txt: nombra un tema sensible")
        if ";" in ll:
            problemas.append("llms.txt: tiene punto y coma")
        enlaces = re.findall(r"\]\((https?://[^)]+)\)", ll)
        for u in enlaces:
            if not u.startswith(url_sitio + "/"):
                problemas.append(f"llms.txt: enlaza {u}, fuera de la dirección definitiva")
                continue
            r = u.removeprefix(url_sitio + "/")
            if not ((SITIO / r).is_file() or (SITIO / f"{r}.html").exists() or (r in ("", "en/") and (SITIO / r / "index.html").exists())):
                problemas.append(f"llms.txt: enlaza {u}, que no existe")
        if (SITIO / "sitemap.xml").exists():
            for u in re.findall(r"<loc>(.*?)</loc>", (SITIO / "sitemap.xml").read_text(encoding="utf-8")):
                if u != url_sitio + "/" and u not in enlaces:
                    problemas.append(f"llms.txt: falta {u}, que está en el sitemap")
        for p in sorted((SITIO / "datos").glob("*.metadata.json")):
            md = json.loads(p.read_text(encoding="utf-8"))
            sensible = re.search(r"suicid|autoinflig|autolesi|muertes_violentas", f'{md["tabla"]} {md["titulo"]} {md["descripcion"]}', re.I)
            if not sensible and md["licencia"].startswith(LICENCIA_DATINA) and f'{url_sitio}/datos/{md["tabla"]}' not in enlaces:
                problemas.append(f"llms.txt: falta la tabla {md['tabla']}")
    # lastmod (plan técnico, fase 1, 11 de noviembre de 2026): cada dirección del sitemap lleva la fecha de la última actualización de los
    # datos, la misma que dicen los metadatos de las tablas (no la del día del armado)
    if url_sitio and (SITIO / "sitemap.xml").exists():
        sm = (SITIO / "sitemap.xml").read_text(encoding="utf-8")
        fechas = {json.loads(p.read_text(encoding="utf-8"))["datos_actualizados"] for p in (SITIO / "datos").glob("*.metadata.json")}
        esperada = "-".join(reversed(fechas.pop().split("/"))) if len(fechas) == 1 else None
        if esperada is None:
            problemas.append(f"los metadatos de las tablas no dicen una sola fecha de actualización: {sorted(fechas)}")
        for u in re.findall(r"<url>(.*?)</url>", sm):
            lm = re.search(r"<lastmod>(.*?)</lastmod>", u)
            if not lm or (esperada and lm.group(1) != esperada):
                problemas.append(f"sitemap.xml: {re.sub(r'</?loc>', '', u.split('<lastmod>')[0])} sin lastmod o con otra fecha que {esperada}")
    # E9 (27 de octubre de 2026): con "formularios" vacío en datos/manual/sitio.json, el armado saca el formulario de Contacto y la
    # suscripción del pie, y ningún texto a la vista puede describirlos como si existieran (Sobre nosotros hablaba de "los formularios de
    # Contacto y de novedades por correo"). Queda solo el aviso de Contacto. Los buscadores también son <form> y no cuentan
    if not json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8")).get("formularios", "").strip():
        for nombre, h in textos.items():
            if re.search(r'<form\b[^>]*(netlify|form-suscripcion|name="contacto")', h):
                problemas.append(f"{nombre}: tiene un formulario de Netlify con los formularios apagados")
            visible = re.sub(r"<[^>]+>", " ", re.sub(r"<!--.*?-->|<(script|style)\b[^>]*>.*?</\1>", " ", h, flags=re.S))
            for m in re.finditer(r"[^.]{0,60}\b(formularios?|suscrib\w*|suscripci\w*|novedades por correo)\b[^.]{0,60}", visible, re.I):
                frase = " ".join(m.group(0).split())
                # la "TV por suscripción" del ENACOM (ficha de la TV paga, 14 de noviembre de 2026) y los nombres de columna del catálogo no
                # hablan de suscribirse a nada
                if re.search(r"TV por suscripci|suscripcion_", m.group(0), re.I) and not re.search(r"suscrib|formulario|novedades", m.group(0), re.I):
                    continue
                if frase != "El formulario de contacto todavía no está disponible":
                    problemas.append(f"{nombre}: habla de formularios que están apagados: «{frase}»")
    problemas += revisar_ingles(textos)
    return sorted(set(problemas))


def revisar_ingles(textos_es):
    """Las páginas en inglés (sitio/en/, docs/roadmap/INGLES.md, desde el 28 de noviembre de 2026), aparte de las castellanas: su idioma, su
    título y su descripción propios, y los enlaces internos resueltos desde su carpeta. Con "ingles" apagado en datos/manual/sitio.json:
    noindex, sin etiquetas para compartir ni canonical ni JSON-LD, y nada del sitio que las nombre (el sitemap, llms.txt ni un enlace de una
    página castellana). Prendido (28 de diciembre de 2026): se indexan, con su canonical, sus etiquetas para compartir en inglés, su imagen, los
    hreflang iguales en las dos versiones, el sitemap y llms.txt, y el botón en las páginas castellanas que tienen gemela y en ninguna otra."""
    problemas = []
    carpeta = SITIO / "en"
    if not carpeta.exists():
        return problemas
    publicado = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8")).get("ingles", False)
    tit_es = {m.group(1) for h in textos_es.values() if (m := re.search(r"<title>(.*?)</title>", h, re.S))}
    des_es = {m.group(1) for h in textos_es.values() if (m := re.search(r'<meta name="description" content="([^"]*)"', h))}
    for p in sorted(carpeta.glob("*.html")):
        nombre, h = f"en/{p.name}", p.read_text(encoding="utf-8")
        if '<html lang="en">' not in h:
            problemas.append(f'{nombre}: sin <html lang="en">')
        if _redirige(h):
            # una página que cambió de nombre (en/laboratorio, desde el 2 de enero de 2027): no se indexa, lleva a una que existe y no la nombran ni el
            # sitemap ni llms.txt
            destino = re.search(r'<link rel="canonical" href="([\w-]+)">', h)
            if not re.search(r'<meta name="robots" content="[^"]*noindex', h) or not destino or not (carpeta / f"{destino.group(1)}.html").exists():
                problemas.append(f"{nombre}: redirección sin noindex o a una página que no existe")
            if any(re.search(rf"/en/{p.stem}(?![\w-])", (SITIO / f).read_text(encoding="utf-8")) for f in ("sitemap.xml", "llms.txt") if (SITIO / f).exists()):
                problemas.append(f"{nombre}: el sitemap o llms.txt nombran una dirección que cambió")
            continue
        t = re.search(r"<title>(.*?)</title>", h, re.S)
        if not t or not t.group(1).strip() or t.group(1) in tit_es:
            problemas.append(f"{nombre}: sin <title> propio en inglés")
        d = re.search(r'<meta name="description" content="([^"]*)"', h)
        if not d or len(d.group(1)) < 20 or d.group(1) in des_es:
            problemas.append(f"{nombre}: sin descripción propia en inglés")
        if not publicado:
            if not re.search(r'<meta name="robots" content="[^"]*noindex', h):
                problemas.append(f"{nombre}: sin noindex con el inglés sin publicar")
            if re.search(r'property="og:|name="twitter:|rel="canonical"|application/ld\+json', h):
                problemas.append(f"{nombre}: con etiquetas para compartir, canonical o JSON-LD con el inglés sin publicar")
        # el botón del idioma: uno, junto a la lupa, a su gemela castellana
        # (el de la 404, a la portada castellana: la página que se buscaba no existe en ningún idioma)
        gemela = "../" + ("" if p.name in ("index.html", "404.html") else p.stem)
        if re.findall(r'<a class="idioma-btn" href="([^"]*)"', h) != [gemela]:
            problemas.append(f"{nombre}: sin el botón del idioma a {gemela}, o con más de uno")
        ids = set(re.findall(r'\bid="([^"]+)"', h))
        for attr, u in re.findall(r'\b(href|src)="([^"]+)"', h):
            if u.startswith(("http:", "https:", "mailto:", "tel:", "data:", "javascript:", "//")) or "${" in u:
                continue
            partes = urlsplit(u)
            if not partes.path:
                if partes.fragment and partes.fragment not in ids:
                    problemas.append(f"{nombre}: el ancla #{partes.fragment} no existe en la página")
                continue
            ruta = unquote(partes.path)
            destino = (SITIO / ruta.lstrip("/")) if ruta.startswith("/") else (carpeta / ruta).resolve()
            if ruta.endswith("/"):
                destino = destino / "index.html"
            elif not destino.suffix:
                destino = destino.with_name(destino.name + ".html")
            if not destino.exists():
                problemas.append(f"{nombre}: {attr} a {u}, que no existe (desde sitio/en/)")
    if publicado:
        problemas += _ingles_publicado(textos_es)
    else:
        for f in ("sitemap.xml", "llms.txt"):
            if (SITIO / f).exists() and re.search(r"/en/", (SITIO / f).read_text(encoding="utf-8")):
                problemas.append(f"{f}: nombra páginas en inglés con el inglés sin publicar")
        for nombre, h in textos_es.items():
            if 'class="idioma-btn"' in h:
                problemas.append(f"{nombre}: tiene el botón del idioma con el inglés sin publicar")
            if re.search(r'\bhref="(?:\./|/)?en/', h):
                problemas.append(f"{nombre}: enlaza una página en inglés con el inglés sin publicar")
    return problemas


def _ingles_publicado(textos_es):
    problemas = []
    url = json.loads((RAIZ / "datos" / "manual" / "sitio.json").read_text(encoding="utf-8")).get("url", "").rstrip("/")
    alternas = lambda h: dict(re.findall(r'<link rel="alternate" hreflang="(\w+)" href="([^"]*)">', h))
    meta = lambda h, q: (re.search(rf'<meta {q} content="([^"]*)"', h) or [None, ""])[1]
    mapa = (SITIO / "sitemap.xml").read_text(encoding="utf-8") if (SITIO / "sitemap.xml").exists() else ""
    guia = (SITIO / "llms.txt").read_text(encoding="utf-8") if (SITIO / "llms.txt").exists() else ""
    gemelas, titulos = set(), Counter()
    for p in sorted((SITIO / "en").glob("*.html")):
        nombre, h = f"en/{p.name}", p.read_text(encoding="utf-8")
        if _redirige(h):
            continue
        if p.name == "404.html":
            # la de las direcciones que no existen debajo de /en/ (29 de diciembre de 2026), como la castellana: no se indexa, no se comparte y no la
            # nombran el sitemap ni llms.txt. Se ve en cualquier dirección, así que sus enlaces parten de /en/
            if not re.search(r'<head>\s*<base href="/en/">', h) or 'name="robots" content="noindex' not in h:
                problemas.append(f'{nombre}: sin <base href="/en/"> al comienzo o sin noindex')
            if re.search(r'property="og:|name="twitter:|rel="canonical"|rel="alternate" hreflang|application/ld\+json', h):
                problemas.append(f"{nombre}: con etiquetas para compartir, canonical, hreflang o JSON-LD")
            if "/en/404" in mapa or "/en/404" in guia:
                problemas.append(f"{nombre}: la nombran el sitemap o llms.txt")
            continue
        gemelas.add(p.name)
        pid = "inicio" if p.name == "index.html" else p.stem
        resto = "" if pid == "inicio" else pid
        es, en = f"{url}/{resto}", f"{url}/en/{resto}"
        titulos[re.search(r"<title>(.*?)</title>", h, re.S)[1]] += 1
        if 'name="robots"' in h:
            problemas.append(f"{nombre}: con una etiqueta robots con el inglés publicado")
        if re.findall(r'<link rel="canonical" href="([^"]*)">', h) != [en] or meta(h, 'property="og:url"') != en:
            problemas.append(f"{nombre}: su canonical o su og:url no son {en}")
        for q in ('property="og:title"', 'property="og:description"', 'name="twitter:title"', 'name="twitter:description"'):
            v = meta(h, q)
            if h.count(f"<meta {q}") != 1 or not v or v in {meta(x, q) for x in textos_es.values()}:
                problemas.append(f"{nombre}: {q} falta, se repite o está en castellano")
        if meta(h, 'property="og:locale"') != "en_US":
            problemas.append(f"{nombre}: og:locale no es en_US")
        if meta(h, 'property="og:image"') != f"{url}/og/en-{pid}.png" or meta(h, 'name="twitter:image"') != f"{url}/og/en-{pid}.png":
            problemas.append(f"{nombre}: no lleva su imagen al compartir (og/en-{pid}.png)")
        img = SITIO / "og" / f"en-{pid}.png"
        if not img.exists() or (int.from_bytes(img.read_bytes()[16:20], "big"), int.from_bytes(img.read_bytes()[20:24], "big")) != (1200, 630):
            problemas.append(f"{nombre}: la imagen {img.name} no existe o no mide 1200 x 630")
        castellana = textos_es.get(p.name, "")
        if alternas(h) != {"es": es, "en": en} or alternas(castellana) != {"es": es, "en": en}:
            problemas.append(f"{nombre}: los hreflang no son los mismos en las dos versiones")
        if f"<loc>{en}</loc>" not in mapa:
            problemas.append(f"sitemap.xml: falta {en}")
        if f"]({en})" not in guia:
            problemas.append(f"llms.txt: falta {en}")
        for a in re.findall(r"<a\b[^>]*>", h):
            u = re.search(r'href="\.\./([\w-]+)(?=["#?])', a)
            if u and (SITIO / f"{u[1]}.html").exists() and 'hreflang="es"' not in a:
                problemas.append(f"{nombre}: el enlace a {u[1]}, que sigue en castellano, no lo dice")
    for t, n in titulos.items():
        if n > 1:
            problemas.append(f"en/: el título «{t}» se repite en {n} páginas")
    for nombre, h in textos_es.items():
        esperado = [f"en/{'' if nombre == 'index.html' else nombre.removesuffix('.html')}"] if nombre in gemelas else []
        if re.findall(r'<a class="idioma-btn" href="([^"]*)"', h) != esperado:
            problemas.append(f"{nombre}: el botón del idioma no es el que corresponde ({esperado or 'ninguno'}) con el inglés publicado")
    return problemas


if __name__ == "__main__":
    pr = revisar()
    n = len(list(SITIO.glob("*.html")))
    if pr:
        print(f"Metadatos: {n} páginas revisadas, {len(pr)} problemas:\n  " + "\n  ".join(pr))
        sys.exit(1)
    print(f"Metadatos y enlaces internos: {n} páginas revisadas, en orden.")
