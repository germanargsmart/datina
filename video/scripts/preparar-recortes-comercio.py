"""Recortes para los reels de comercio exterior, de las fotos que pasó el autor el 20 de diciembre de 2026.

Las fotos no tienen licencia verificada: ni los originales ni los recortes se suben al repositorio (.gitignore). Las tres con
marca de agua (soja, carne y aceite) no se usan, ni se les borra la marca. Los recortes van a mano, con polígonos medidos en
cada foto, porque son chicas y con fondos confusos. Se tapan los nombres de marca de los vehículos.

Todas reciben el mismo tratamiento de impreso (más contraste, trama de puntos y grano) y un borde de papel, para que las
fotos chicas se vean del mismo material.

Uso, desde video/:  python -I scripts/preparar-recortes-comercio.py
Lee: datos/comercio-fotos/originales/   Escribe: public/comercio-fotos/
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "datos" / "comercio-fotos" / "originales"
SALIDA = RAIZ / "public" / "comercio-fotos"
PAPEL = np.array([250, 245, 232], np.float32)


def abrir(n):
    return Image.open(ENTRADA / n).convert("RGB")


def impreso(im, escala, semilla, color=1.18, contraste=1.12, trama=0.10):
    """Agranda y le da textura de impreso: enfoque, trama de puntos a 45 grados y grano."""
    g = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    g = g.filter(ImageFilter.UnsharpMask(3.2, 110, 2))
    g = ImageEnhance.Contrast(ImageEnhance.Color(g).enhance(color)).enhance(contraste)
    a = np.asarray(g, np.float32) / 255
    y, x = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    u, v = (x + y) / 1.4142, (x - y) / 1.4142
    puntos = np.cos(u * 2 * np.pi / 7) * np.cos(v * 2 * np.pi / 7)
    grano = np.random.default_rng(semilla).normal(0, 0.028, a.shape[:2])
    return np.clip(a + (puntos * trama * (0.35 + 0.65 * (1 - a.mean(2))) + grano)[..., None], 0, 1) * 255


def mascara(tam, poligonos, escala, suave=1.2):
    m = Image.new("L", (round(tam[0] * escala), round(tam[1] * escala)), 0)
    for p in poligonos:
        ImageDraw.Draw(m).polygon([(x * escala, y * escala) for x, y in p], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(suave * escala)), np.float32) / 255


def guardar(nombre, rgb, alfa, borde, semilla, margen=24):
    """Suma el borde de papel, con el filo un poco irregular, y recorta la hoja."""
    alto, ancho = alfa.shape
    lado = borde + margen
    rgb = np.pad(rgb, ((lado, lado), (lado, lado), (0, 0)), mode="edge")
    alfa = np.clip((np.pad(alfa, lado) - 0.5) * 3 + 0.5, 0, 1)
    if borde:
        dist = ndimage.distance_transform_edt(alfa < 0.5)
        ruido = ndimage.gaussian_filter(np.random.default_rng(semilla).normal(0, 1, alfa.shape), 9)
        papel = np.clip(borde + ruido / ruido.std() * borde * 0.18 - dist, 0, 1)
    else:
        papel = alfa
    color = PAPEL + (rgb - PAPEL) * alfa[..., None]
    sale = np.dstack([color, np.maximum(papel, alfa) * 255]).clip(0, 255).astype(np.uint8)
    ys, xs = np.nonzero(sale[..., 3] > 4)
    im = Image.fromarray(sale[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1])
    im.save(SALIDA / f"{nombre}.png", optimize=True)
    print(nombre, im.size)


def tapar(im, poligono, color):
    """Tapa un nombre de marca con el color de al lado, con un filo suave."""
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).polygon(poligono, fill=255)
    im.paste(Image.new("RGB", im.size, color), mask=m.filter(ImageFilter.GaussianBlur(1.2)))


def div(puntos, k):
    return [(x / k, y / k) for x, y in puntos]


SALIDA.mkdir(parents=True, exist_ok=True)

# ─── La camioneta (puntos medidos en la foto agrandada tres veces) ───────────────────────────────────────────────
cam = abrir("camioneta.png")
tapar(cam, div([(655, 655), (726, 655), (724, 690), (652, 690)], 3), cam.getpixel((205, 236)))
tapar(cam, div([(1362, 690), (1408, 690), (1410, 750), (1362, 750)], 3), (26, 26, 30))
CAMIONETA = [(98, 655), (108, 616), (318, 606), (345, 560), (365, 502), (392, 480), (470, 468), (560, 461), (680, 466), (760, 478), (860, 496), (930, 525), (1000, 566), (1052, 602), (1180, 624), (1300, 647), (1385, 666), (1412, 692), (1424, 742), (1452, 766), (1455, 830), (1447, 886), (1400, 910), (1296, 946), (1288, 978), (1240, 1010), (1190, 1016), (1130, 1002), (1118, 984), (1032, 975), (1025, 1032), (1000, 1076), (950, 1106), (900, 1113), (850, 1100), (800, 1060), (768, 990), (758, 962), (731, 966), (727, 926), (700, 905), (615, 893), (590, 913), (550, 913), (515, 892), (508, 874), (430, 870), (345, 866), (325, 882), (315, 926), (285, 956), (240, 966), (205, 946), (185, 902), (180, 868), (160, 869), (162, 812), (112, 790), (98, 752)]
guardar("camioneta", impreso(cam, 2.6, 1, color=0.9), mascara(cam.size, [div(CAMIONETA, 3)], 2.6, 0.5), 13, 11)

# ─── El buque (dos veces) ────────────────────────────────────────────────────────────────────────────────────────
buque = abrir("buque.png")
BUQUE = [(149, 682), (160, 650), (178, 614), (200, 611), (204, 584), (240, 580), (243, 553), (259, 549), (267, 576), (310, 577), (319, 628), (335, 622), (1003, 625), (1013, 600), (1028, 601), (1033, 625), (1074, 634), (1078, 658), (1072, 703), (1040, 736), (975, 753), (600, 747), (270, 740), (190, 716), (153, 697)]
guardar("buque", impreso(buque, 2.6, 2, color=1.3), mascara(buque.size, [div(BUQUE, 2)], 2.6, 0.5), 13, 12)

# ─── Los lingotes (dos veces) ────────────────────────────────────────────────────────────────────────────────────
oro = abrir("lingotes.png")
ORO = [[(640, 153), (834, 183), (929, 319), (921, 333), (313, 841), (296, 845), (77, 755), (67, 582)], [(842, 402), (1099, 531), (1139, 691), (1134, 705), (880, 784), (864, 784), (592, 612), (760, 470)]]
guardar("lingotes", impreso(oro, 1.7, 3, color=1.25), mascara(oro.size, [div(p, 2) for p in ORO], 1.7, 0.4), 13, 13)

# ─── La cosechadora ──────────────────────────────────────────────────────────────────────────────────────────────
cos = abrir("cosechadora.webp")
tapar(cos, [(700, 331), (735, 334), (735, 353), (700, 350)], (228, 230, 232))
tapar(cos, [(740, 396), (768, 398), (768, 418), (740, 416)], cos.getpixel((735, 425)))
tapar(cos, [(524, 388), (556, 391), (556, 401), (524, 398)], (30, 30, 34))
COSECHADORA = [(126, 378), (152, 370), (168, 378), (445, 399), (482, 404), (489, 385), (491, 322), (472, 318), (473, 296), (490, 285), (510, 279), (508, 250), (558, 238), (566, 226), (576, 232), (640, 231), (755, 270), (752, 286), (735, 306), (733, 333), (835, 374), (838, 396), (832, 408), (817, 406), (796, 388), (796, 433), (911, 446), (916, 468), (941, 464), (946, 494), (970, 504), (970, 534), (936, 540), (905, 533), (880, 526), (640, 494), (420, 462), (200, 436), (150, 433), (128, 424)]
guardar("cosechadora", impreso(cos, 1.35, 4, color=1.15), mascara(cos.size, [COSECHADORA], 1.35, 0.6), 12, 14)

# ─── Las vacas: el contorno de arriba del rodeo. Abajo queda el borde de la foto, que tapa la etiqueta ───────────
vacas = abrir("vacas.png")
VACAS = [(0, 126), (45, 100), (70, 92), (130, 97), (180, 92), (238, 88), (268, 70), (312, 70), (350, 92), (386, 92), (425, 64), (450, 41), (485, 37), (516, 56), (560, 66), (655, 68), (655, 455), (0, 455)]
guardar("vacas", impreso(vacas, 2.1, 5, color=1.2, contraste=1.08), mascara(vacas.size, [VACAS], 2.1, 0.8), 14, 15)

# ─── Los autos sobre el camión: solo el acoplado, sin la cabina, que lleva la marca y la patente ─────────────────
autos = abrir("camion-autos.webp")
AUTOS = [(176, 318), (200, 290), (250, 284), (262, 262), (300, 253), (360, 256), (372, 240), (420, 225), (500, 232), (512, 206), (580, 180), (640, 178), (712, 196), (712, 214), (626, 262), (626, 408), (604, 412), (500, 420), (498, 486), (340, 470), (146, 458), (146, 436), (164, 420), (164, 340)]
guardar("autos", impreso(autos, 1.9, 6, color=1.15), mascara(autos.size, [AUTOS], 1.9, 0.5), 13, 16)

# ─── Fotos enteras, para rellenar una silueta o imprimir en un papel ─────────────────────────────────────────────
torre = abrir("torre.webp").crop((330, 40, 900, 560))
Image.fromarray(impreso(torre, 1.9, 7, color=1.25).astype(np.uint8)).save(SALIDA / "torre.jpg", quality=92)
puerto = abrir("puerto-1.png")
Image.fromarray(impreso(puerto, 1.9, 8, color=1.15).astype(np.uint8)).save(SALIDA / "puerto.jpg", quality=92)

# ─── La cigüeña: es una silueta a contraluz. Se separa en la base y la viga, que se mueve (puntos, dos veces) ────
cig = abrir("ciguena.png")
K = 4
lum = np.asarray(cig.convert("L").resize((cig.width * K, cig.height * K), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2)), np.float32)
dentro = mascara(cig.size, [div([(455, 355), (500, 325), (918, 222), (918, 102), (944, 100), (988, 145), (1014, 215), (1014, 250), (1012, 405), (955, 400), (945, 560), (965, 640), (965, 742), (455, 742)], 2)], K, 0.2) > 0.5
corte = mascara(cig.size, [div([(455, 742), (965, 742), (965, 832), (455, 832)], 2)], K, 0.1) > 0.5
nube = mascara(cig.size, [div([(662, 355), (1012, 400), (1012, 560), (950, 566), (840, 566), (826, 592), (652, 452)], 2), div([(455, 330), (500, 330), (500, 364), (455, 364)], 2)], K, 0.1) > 0.5
figura = np.clip((np.where(np.arange(lum.shape[0])[:, None] > 690 / 2 * K, 34, 58) - lum) / 14, 0, 1) * dentro * ~corte
VIGA = [(455, 366), (498, 366), (500, 325), (918, 218), (918, 100), (944, 98), (990, 143), (1018, 215), (1020, 250), (1020, 405), (965, 402), (945, 318), (848, 306), (700, 345), (540, 384), (462, 384)]
viga = mascara(cig.size, [div(VIGA, 2)], K, 0.1) > 0.5
BIELAS = [(842, 312), (944, 322), (936, 565), (838, 565)]
bielas = mascara(cig.size, [div(BIELAS, 2)], K, 0.1) > 0.5
x0, y0, x1, y1 = [round(v / 2 * K) for v in (440, 85, 1040, 742)]
for nombre, m in (("ciguena-viga", viga), ("ciguena-base", ~viga & ~bielas & ~nube)):
    a = figura * m
    piezas, n = ndimage.label(a > 0.5)
    chicas = 1 + np.nonzero(ndimage.sum(a > 0.5, piezas, range(1, n + 1)) < 1500)[0]
    a = (a * ~np.isin(piezas, chicas) * (ndimage.maximum_filter(a * ~np.isin(piezas, chicas), 5) > 0.5))[y0:y1, x0:x1]
    Image.fromarray(np.dstack([np.full(a.shape, c, np.float32) for c in (17, 18, 22)] + [a * 255]).astype(np.uint8)).save(SALIDA / f"{nombre}.png", optimize=True)
# el cielo: los colores de cada renglón, lejos de la máquina, con grano
a = np.asarray(cig, np.float32)
filas = np.median(np.concatenate([a[40:372, 20:210], a[40:372, 560:730]], 1), 1)
filas = ndimage.gaussian_filter1d(filas, 26, axis=0)
cielo = np.repeat(np.asarray(Image.fromarray(filas[:, None].astype(np.uint8)).resize((1, 900), Image.BICUBIC)), 1000, 1)
Image.fromarray(impreso(ImageEnhance.Brightness(Image.fromarray(cielo)).enhance(1.25), 1, 9, color=1.3).astype(np.uint8)).save(SALIDA / "cielo.jpg", quality=92)
