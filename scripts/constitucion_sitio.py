"""
El libro de la Constitución de Instituciones políticas (31 de diciembre de 2026, docs/roadmap/CONSTITUCION.md). 03 lo corre en cada armado:

  marcado(plantilla)  pone en <!--CONSTITUCION--> lo que dice cada versión (nombre, fecha, cambios, tapa), desde
                      datos/manual/constitucion/versiones.json. Sin JavaScript se lee como una lista, y scripts/partes/constitucion.js lo pasa al libro
  escribir()          publica los textos completos (sitio/datos/constitucion/<año>.json, uno por versión, que la página pide al abrirlos) y las
                      imágenes (sitio/img/constitucion/)
Los dos frenan el armado si falta un archivo o si un texto no tiene la forma esperada.
"""
import hashlib
import html
import json
import pathlib
import shutil

RAIZ = pathlib.Path(__file__).resolve().parents[1]
DIR = RAIZ / "datos" / "manual" / "constitucion"
SITIO = RAIZ / "sitio"
# cuántos artículos tiene cada texto (con los bis contados aparte): si un archivo se corta, el armado frena
ARTICULOS = {"1853": 107, "1860": 110, "1866": 110, "1898": 110, "1949": 103, "1957": 111, "1994": 130}


def leer():
    v = json.loads((DIR / "versiones.json").read_text(encoding="utf-8"))
    anios = [x["anio"] for x in v["versiones"]]
    if anios != sorted(ARTICULOS):
        raise SystemExit(f"Constitución: versiones.json tiene {anios}, y se esperaban {sorted(ARTICULOS)}")
    return v


def texto_de(anio):
    t = json.loads((DIR / f"{anio}.json").read_text(encoding="utf-8"))
    n = [b["n"] for b in t["b"] if b["t"] == "a"]
    if len(n) != ARTICULOS[anio] or len(set(n)) != len(n):
        raise SystemExit(f"Constitución: el texto de {anio} tiene {len(n)} artículos ({len(set(n))} distintos), y se esperaban {ARTICULOS[anio]}")
    if not t["pre"] or any(b["t"] not in "ahpf" or not b.get("x") for b in t["b"]):
        raise SystemExit(f"Constitución: el texto de {anio} tiene una parte vacía o de un tipo que no se conoce")
    return t


def _huella(f):
    return hashlib.sha1(f.read_bytes()).hexdigest()[:6]


def marcado(plantilla):
    e = lambda s: html.escape(s, quote=False)
    v = leer()
    out = [f'<h2 class="cons-tit">{e(v["titulo"])}</h2>', f'<p class="cons-sub">{e(v["sub"])}</p>', '<div class="cons-lista">']
    for x in v["versiones"]:
        y = x["anio"]
        img = {k: _huella(DIR / f"{k}_{y}.webp") for k in ("tapa", "mini", "documento") if (DIR / f"{k}_{y}.webp").exists()}
        if not {"tapa", "mini"} <= set(img):
            raise SystemExit(f"Constitución: falta la imagen de la tapa de {y}")
        out.append(f'<div class="cons-ver" data-y="{y}" data-img="{html.escape(json.dumps(img))}"><h3>{e(x["nombre"])}</h3><p class="cons-fe">{e(x["fecha"])}</p><p class="cons-r">{e(x["resumen"])}</p><dl>'
                   + "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in x["cambios"]) + "</dl>"
                   + (f'<p class="cons-no">{e(x["nota"])}</p>' if x.get("nota") else "") + f'<p class="cons-pie">{e(x["tapa"])}</p></div>')
    # el artículo 14 bis, entero: en 1957 va en lugar de la foto del documento
    b = texto_de("1957")["b"]
    i = next(k for k, z in enumerate(b) if z.get("n") == "14 bis")
    bis = b[i:i + 1]
    for z in b[i + 1:]:
        if z["t"] != "p":
            break
        bis.append(z)
    out += ["</div>", f'<script type="application/json" class="cons-14bis">{json.dumps(bis, ensure_ascii=False).replace("</", "<\\/")}</script>']
    if plantilla.count("<!--CONSTITUCION-->") != 1:
        raise SystemExit("Constitución: la plantilla tiene que tener <!--CONSTITUCION--> una vez")
    return plantilla.replace("<!--CONSTITUCION-->", f'<div class="cons" id="constitucion"><div class="cons-hoja">{"".join(out)}</div><p class="cons-nota">{e(v["nota"])}</p></div>')


def _copiar(origenes, carpeta, escribe):
    carpeta.mkdir(parents=True, exist_ok=True)
    for f in origenes:
        escribe(f, carpeta / f.name)
    for f in carpeta.iterdir():
        if f.name not in {o.name for o in origenes}:
            f.unlink()


def escribir():
    anios = [x["anio"] for x in leer()["versiones"]]
    _copiar([DIR / f"{y}.json" for y in anios], SITIO / "datos" / "constitucion",
            lambda a, b: b.write_text(json.dumps(texto_de(a.stem), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n"))
    _copiar(sorted(DIR.glob("*.webp")), SITIO / "img" / "constitucion", shutil.copyfile)
    return len(anios)
