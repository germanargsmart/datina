"""
Los retratos de Historia de los gobiernos (23 de diciembre de 2026, docs/roadmap/GOBIERNOS.md), de Wikimedia Commons.

Lee datos/manual/gobiernos/retratos.csv: una fila por persona con el archivo de Commons elegido a mano (la identidad de cada uno se revisó
antes: ver GOBIERNOS.md). Baja cada archivo, lo recorta alrededor de la cara, con el mismo detector que las caras de Deportes
(scripts/caras.py), y completa la fila con su página, autor, licencia y recorte. El recorte a mano va en las columnas x, y y lado (el centro y
el lado de la cara, en partes del ancho de la foto) con a_mano = si, y el programa lo respeta.

Guarda dos imágenes por persona en datos/manual/gobiernos/retratos/: el retrato de la ficha (288 x 360) y la cara de la lista (96 x 96, "-c").
03 las copia a sitio/img/gobiernos/. Muchas licencias (CC BY-SA) piden citar al autor y decir que la foto se recortó: la página lo dice debajo
de cada biografía. Estas fotos no tienen la licencia de Datina.

Se corre a mano cuando cambia un retrato. Necesita OpenCV 5 y Pillow, instalados aparte.
Uso: python scripts/gobiernos_retratos.py --cache CARPETA [personas]   (la carpeta guarda lo bajado, fuera del repositorio)
"""
import argparse, csv, pathlib, re, unicodedata

import caras

DIR = caras.MANUAL / "gobiernos"
COLS = ["persona", "archivo", "pagina", "autor", "licencia", "licencia_url", "foto", "x", "y", "lado", "a_mano"]
LIBRE = re.compile(r"^(dominio público|CC0|CC BY(-SA)? \d.*)$")


def nombre_archivo(persona):
    s = unicodedata.normalize("NFD", persona.lower())
    return re.sub(r"[^a-z]+", "-", "".join(c for c in s if not unicodedata.combining(c))).strip("-") + ".webp"


def recortes(im, x, y, lado):
    from PIL import Image
    w, h = im.size
    cx, cy, l = x * w, y * w, lado * w / 1.62          # l: el lado de la cara, sin el margen que le suma caras.buscar_cara
    alto = min(h, l * 3, w * 1.25)
    ancho = alto * .8
    x0, y0 = min(max(0, cx - ancho / 2), w - ancho), min(max(0, cy - alto * .42), h - alto)
    grande = im.resize((288, 360), Image.LANCZOS, box=(x0, y0, x0 + ancho, y0 + alto))
    m = min(l * 1.9, w, h)
    x1, y1 = min(max(0, cx - m / 2), w - m), min(max(0, cy - m * .5), h - m)
    return grande, im.resize((96, 96), Image.LANCZOS, box=(x1, y1, x1 + m, y1 + m))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=pathlib.Path)
    ap.add_argument("personas", nargs="*")
    a = ap.parse_args()
    (a.cache / "fotos").mkdir(parents=True, exist_ok=True)
    (DIR / "retratos").mkdir(exist_ok=True)
    filas = list(csv.DictReader(open(DIR / "retratos.csv", encoding="utf-8")))
    hacer = [f for f in filas if not a.personas or f["persona"] in a.personas]
    info = caras.datos_commons(a.cache, [f["archivo"] for f in hacer])
    for f in hacer:
        if f["archivo"] not in info:
            print("NO ESTÁ EN COMMONS", f["persona"], f["archivo"])
            continue
        i = info[f["archivo"]]
        nom = caras.huella(f["archivo"]) + ".img"
        caras.pedir(i["url"], a.cache / "fotos", nom, binario=True)
        im = caras.abrir(a.cache / "fotos" / nom)
        r = tuple(float(f[k]) for k in ("x", "y", "lado")) if f.get("a_mano") == "si" else caras.buscar_cara(im, a.cache)
        if not r:
            print("SIN CARA", f["persona"], f["archivo"])
            continue
        autor = "autor desconocido" if re.match(r"^(unknown|unidentified|sin datos|not credited|anonymous|desconocido|autor desconocido)", i["autor"], re.I) else i["autor"]
        autor = re.sub(r"^Attributed to ", "atribuido a ", re.sub(r"^https?://www\.flickr\.com/photos/([^/]+)/?$", r"\1 (Flickr)", autor))
        lic = {"Public domain": "dominio público", "CC0 1.0": "CC0"}.get(i["licencia"], i["licencia"])
        if not LIBRE.match(lic):
            print("LICENCIA", f["persona"], lic)
        f.update(pagina=i["pagina"], autor=autor, licencia=lic, licencia_url=i["url_licencia"], foto=nombre_archivo(f["persona"]), **{k: f"{v:.4f}" for k, v in zip(("x", "y", "lado"), r)}, a_mano=f.get("a_mano") or "")
        for im2, fin in zip(recortes(im, *r), ("", "-c")):
            im2.save(DIR / "retratos" / f["foto"].replace(".webp", fin + ".webp"), "WEBP", quality=70, method=6)
    with open(DIR / "retratos.csv", "w", encoding="utf-8", newline="") as s:
        w = csv.DictWriter(s, COLS, lineterminator="\n", restval="")
        w.writeheader()
        w.writerows(filas)
    usados = {f["foto"] for f in filas if f["foto"]}
    for x in (DIR / "retratos").glob("*.webp"):
        if x.name.replace("-c.webp", ".webp") not in usados:
            x.unlink()
    print(len(usados), "retratos,", round(sum(x.stat().st_size for x in (DIR / "retratos").glob("*.webp")) / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
