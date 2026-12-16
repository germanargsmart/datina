"""Recorta los pares de muñequitos de cada grupo para la torta del reel de los separados.

Uso, desde video/: python scripts/preparar-munecos-divorcio.py [carpeta donde guardar los recortes automáticos]
Lee las tres imágenes que pasó el autor el 22 de diciembre de 2026 (public/comercio-fotos/divorcio/originales/autor-*.webp,
que no se suben) y los novios ya recortados, y escribe par-<grupo>.png en public/comercio-fotos/divorcio/.
Tarda unos dos minutos. Con la carpeta, la segunda vez usa los recortes ya hechos.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

D = "public/comercio-fotos/divorcio"
X = 2  # se trabaja al doble, para que el borde salga más suave
# imagen, recuadro y cuánto se corre hacia la izquierda, para que el par quede más junto
PIEZAS = {
    "solteros": {"soltera": ((130, 30, 370, 640), 0), "soltero": ((405, 20, 610, 635), 62)},
    "separados": {"separada": ((115, 60, 310, 630), 0), "separado": ((370, 45, 550, 625), 76), "corazon": ((270, 30, 400, 140), 38)},
    "conviven": {"conviven": ((130, 40, 610, 620), 0)},
}
# Lo claro que el recorte automático confunde con la crema, marcado a mano sobre cada imagen
A_MANO = {
    "soltero": [[(437, 511), (445, 507), (458, 504), (462, 500), (471, 527), (482, 540), (487, 560), (491, 572), (489, 585), (480, 587), (468, 581), (456, 562), (444, 535), (436, 518)]],
    "conviven": [
        [(148, 326), (151, 310), (160, 304), (180, 301), (181, 262), (185, 249), (197, 242), (240, 240), (540, 240), (556, 243), (566, 253), (569, 303), (582, 306), (592, 316), (593, 332), (589, 452), (584, 462), (574, 465), (160, 459), (151, 452)],
        [(173, 455), (198, 455), (180, 521), (170, 525), (163, 519)],
        [(553, 460), (570, 460), (577, 522), (568, 530), (560, 525)],
    ],
}


def alfa_de(nombre, im, cache, sesion):
    ruta = cache and f"{cache}/r-{nombre}.png"
    if ruta and os.path.exists(ruta):
        return np.asarray(Image.open(ruta).getchannel("A")).astype(float)
    from rembg import new_session, remove
    sesion[0] = sesion[0] or new_session("isnet-general-use")
    r = remove(im, session=sesion[0])
    if ruta:
        r.save(ruta)
    return np.asarray(r.getchannel("A")).astype(float)


def principal(cache=None):
    sesion = [None]
    for grupo, piezas in PIEZAS.items():
        foto = Image.open(f"{D}/originales/autor-{grupo}.webp").convert("RGB")
        lienzo = Image.new("RGBA", (foto.width * X, foto.height * X))
        for nombre, ((x0, y0, x1, y1), corre) in piezas.items():
            im = foto.crop((x0, y0, x1, y1)).resize(((x1 - x0) * X, (y1 - y0) * X), Image.LANCZOS)
            a = alfa_de(nombre, im, cache, sesion)
            # adentro del muñeco no hay transparencias: se rellena lo que quedó a medias, y no los huecos de verdad
            firme = a > 150
            dentro = ndimage.binary_fill_holes(firme) & (a > 25)
            a = np.where(dentro, 255, np.clip((a - 90) * 1.9, 0, 255))
            if nombre in A_MANO:
                m = Image.new("L", im.size)
                for forma in A_MANO[nombre]:
                    ImageDraw.Draw(m).polygon([((x - x0) * X, (y - y0) * X) for x, y in forma], fill=255)
                m = m.filter(ImageFilter.GaussianBlur(4)).point(lambda v: max(0, min(255, (v - 96) * 4)))
                a = np.maximum(a, np.asarray(m))
            marcas, n = ndimage.label(a > 60)
            if n > 1 and nombre != "corazon":
                tam = ndimage.sum(a > 60, marcas, range(1, n + 1))
                a = np.where(ndimage.binary_dilation(marcas == 1 + int(np.argmax(tam)), iterations=3), a, 0)
            alfa = Image.fromarray(a.clip(0, 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
            # un poco más de contraste: van sobre glaseado de color y chicos
            pieza = Image.merge("RGBA", (*im.point(lambda v: max(0, min(255, round((v - 128) * 1.08 + 128)))).split(), alfa))
            capa = Image.new("RGBA", lienzo.size)
            capa.paste(pieza, ((x0 - corre) * X, y0 * X))
            lienzo = Image.alpha_composite(lienzo, capa)
        guardar(lienzo, grupo)
    # los novios, como en la primera escena: ella un poco más chica y él apenas atrás
    novia, novio = (Image.open(f"{D}/{n}.png").convert("RGBA") for n in ("novia", "novio"))
    w = 420
    novia = novia.resize((round(w * 0.92), round(novia.height * w * 0.92 / novia.width)), Image.LANCZOS)
    novio = novio.resize((w, round(novio.height * w / novio.width)), Image.LANCZOS)
    par = Image.new("RGBA", (round(w * 1.76), max(novia.height, novio.height)))
    par.alpha_composite(novia, (0, 0))
    par.alpha_composite(novio, (round(w * 0.76), 0))
    guardar(par, "casados")


def guardar(im, grupo):
    im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
    im = im.resize((round(im.width * 620 / im.height), 620), Image.LANCZOS)
    if grupo == "separados":
        # van de negro sobre el chocolate: un borde claro, como de papel recortado, los despega
        a = Image.new("L", (im.width + 24, im.height + 24))
        a.paste(im.getchannel("A"), (12, 12))
        borde = a.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1.5))
        papel = Image.merge("RGBA", (*Image.new("RGB", a.size, (249, 240, 222)).split(), borde))
        papel.alpha_composite(im, (12, 12))
        im = papel
    im.save(f"{D}/par-{grupo}.png")
    print(grupo, im.size)


if __name__ == "__main__":
    principal(sys.argv[1] if len(sys.argv) > 1 else None)
