"""El camión con autos y las camionetas del reel "¿Quién es el mayor socio comercial de la Argentina?" (20 de diciembre de 2026).

El autor, sobre los recortes anteriores: "mejorá las imagenes de autos y camiones, son feísimas". Salen de las mismas dos
fotos que pasó, sin licencia verificada (no se suben, .gitignore). Cambia el recorte: el camión va entero, con su cabina, el
filo sigue la forma, el borde de papel es parejo y fino, y no lleva la trama de puntos ni el enfoque fuerte.
Se tapan marcas, número interno y patente.

Uso, desde video/:  python -I scripts/preparar-vehiculos-socio.py
Lee: datos/comercio-fotos/originales/   Escribe: public/comercio-fotos/camion-entero.png y camioneta-blanca, -celeste.png
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "datos" / "comercio-fotos" / "originales"
SALIDA = RAIZ / "public" / "comercio-fotos"
PAPEL = np.array([250, 245, 232], np.float32)


def redondear(p, veces=2):
    """Chaikin: los puntos medidos a mano pasan a ser una curva."""
    p = np.array(p, float)
    for _ in range(veces):
        q = np.roll(p, -1, 0)
        p = np.stack([0.8 * p + 0.2 * q, 0.2 * p + 0.8 * q], 1).reshape(-1, 2)
    return [tuple(x) for x in p]


def forma(tam, puntos, suave):
    m = Image.new("L", (tam[0] * 2, tam[1] * 2), 0)
    ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in puntos], fill=255)
    return m.resize(tam, Image.LANCZOS).filter(ImageFilter.GaussianBlur(suave))


def tapar(im, caja, color):
    x0, y0, x1, y1 = caja
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).polygon([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], fill=255)
    im.paste(Image.new("RGB", im.size, color), mask=m.filter(ImageFilter.GaussianBlur(2)))


def tono(im, caja):
    return tuple(int(v) for v in np.median(np.asarray(im.crop(caja)).reshape(-1, 3), 0))


def guardar(nombre, im, puntos, borde, ancho):
    alfa = np.asarray(forma(im.size, redondear(puntos), 1.2), np.float32) / 255
    lado = borde + 8
    rgb = np.pad(np.asarray(im, np.float32), ((lado, lado), (lado, lado), (0, 0)), mode="edge")
    alfa = np.pad(alfa, lado)
    dist = ndimage.distance_transform_edt(alfa < 0.5)
    papel = ndimage.gaussian_filter(np.clip(borde - dist + 0.5, 0, 1), 1.4)
    sale = np.dstack([PAPEL + (rgb - PAPEL) * alfa[..., None], np.maximum(papel, alfa) * 255]).clip(0, 255).astype(np.uint8)
    ys, xs = np.nonzero(sale[..., 3] > 4)
    r = Image.fromarray(sale[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1])
    r = r.resize((ancho, round(r.height * ancho / r.width)), Image.LANCZOS)
    r.save(SALIDA / f"{nombre}.png", optimize=True)
    print(nombre, r.size)


def abrir(n, caja, k):
    im = Image.open(ENTRADA / n).convert("RGB").crop(caja)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(4, 45, 2))
    return ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.1)).enhance(1.05)


# ─── El camión (puntos medidos en el recorte agrandado 2,5 veces) ────────────────────────────────────────────────
camion = abrir("camion-autos.webp", (140, 160, 940, 560), 2.5)
tapar(camion, (1628, 498, 1784, 538), tono(camion, (1600, 500, 1624, 536)))
tapar(camion, (1824, 568, 1848, 594), (38, 30, 34))
tapar(camion, (1636, 818, 1796, 842), tono(camion, (1560, 822, 1625, 838)))
tapar(camion, (1422, 608, 1450, 690), (188, 34, 28))
tapar(camion, (1546, 742, 1602, 768), (48, 40, 42))
tapar(camion, (1806, 742, 1862, 768), (48, 40, 42))
tapar(camion, (1668, 854, 1754, 880), (236, 230, 218))
tapar(camion, (76, 526, 108, 590), (86, 84, 86))
CAMION = [(82, 432), (84, 412), (100, 388), (135, 352), (160, 328), (195, 319), (240, 319), (276, 326), (290, 314), (330, 278), (370, 250), (410, 236), (450, 234), (500, 238), (552, 248), (568, 242), (600, 214), (640, 186), (690, 168), (745, 162), (800, 166), (860, 179), (905, 190), (925, 165), (960, 140), (1010, 108), (1070, 75), (1130, 54), (1180, 48), (1240, 51), (1300, 60), (1350, 74), (1400, 92), (1470, 100), (1530, 116), (1558, 132), (1564, 160), (1688, 174), (1692, 152), (1766, 160), (1774, 184), (1785, 200), (1780, 213), (1815, 216), (1850, 230), (1874, 262), (1910, 270), (1915, 312), (1902, 320), (1905, 372), (1945, 375), (1959, 392), (1956, 475), (1938, 488), (1914, 484), (1926, 500), (1929, 608), (1937, 620), (1935, 690), (1923, 708), (1925, 790), (1937, 800), (1937, 845), (1930, 880), (1900, 889), (1818, 893), (1812, 908), (1795, 918), (1748, 918), (1730, 904), (1724, 893), (1500, 893), (1400, 887), (1385, 908), (1345, 917), (1310, 912), (1290, 900), (1256, 900), (1252, 846), (1200, 840), (1190, 858), (1150, 870), (1085, 871), (1052, 850), (1037, 814), (900, 816), (225, 756), (218, 782), (192, 789), (176, 778), (160, 785), (136, 780), (121, 756), (25, 736), (12, 714), (12, 690), (60, 662), (57, 640), (56, 420), (62, 392), (78, 392)]
guardar("camion-entero", camion, CAMION, 15, 1500)

# ─── La camioneta (agrandada 4 veces) ────────────────────────────────────────────────────────────────────────────
cam = abrir("camioneta.png", (20, 140, 500, 385), 4)
tapar(cam, (798, 320, 888, 352), cam.getpixel((780, 372)))
tapar(cam, (1732, 364, 1792, 442), tono(cam, (1650, 370, 1725, 430)))
CAMIONETA = [(62, 264), (82, 250), (345, 248), (352, 218), (372, 165), (400, 110), (430, 82), (480, 67), (600, 57), (700, 53), (800, 57), (860, 66), (960, 78), (1060, 98), (1150, 132), (1230, 180), (1300, 222), (1338, 244), (1450, 261), (1560, 284), (1680, 309), (1770, 329), (1800, 345), (1815, 380), (1828, 425), (1834, 448), (1857, 468), (1862, 520), (1858, 590), (1850, 626), (1800, 650), (1650, 700), (1645, 735), (1610, 770), (1550, 793), (1480, 796), (1440, 783), (1415, 766), (1345, 772), (1335, 758), (1292, 742), (1290, 800), (1262, 850), (1215, 895), (1150, 922), (1090, 921), (1030, 896), (985, 846), (955, 790), (940, 728), (905, 728), (893, 712), (893, 680), (870, 668), (866, 646), (745, 627), (735, 645), (700, 660), (650, 658), (615, 640), (605, 608), (500, 598), (480, 611), (450, 605), (430, 592), (380, 592), (375, 615), (352, 615), (345, 650), (320, 695), (280, 722), (240, 726), (205, 710), (180, 675), (165, 630), (160, 598), (135, 598), (133, 575), (138, 520), (100, 505), (75, 480), (62, 440), (50, 395), (52, 310)]
guardar("camioneta-blanca", cam, CAMIONETA, 15, 1000)
# La misma, pintada de celeste: solo la chapa (clara y sin color), sin ruedas, faro, rejilla ni patente
a = np.asarray(cam, np.float32) / 255
chapa = np.clip((a.mean(2) - 0.34) / 0.2, 0, 1) * np.clip((0.3 - (a.max(2) - a.min(2))) / 0.15, 0, 1)
fuera = Image.new("L", cam.size, 0)
d = ImageDraw.Draw(fuera)
d.ellipse((176, 500, 290, 690), fill=255)
d.ellipse((965, 585, 1200, 870), fill=255)
for p in ([(930, 480), (1130, 440), (1180, 500), (960, 620)], [(1200, 300), (1590, 350), (1590, 445), (1330, 430), (1240, 390)], [(1730, 565), (1812, 560), (1812, 632), (1735, 636)], [(415, 80), (605, 80), (580, 250), (415, 240)], [(640, 75), (800, 75), (890, 200), (880, 260), (620, 250)], [(835, 72), (1000, 85), (1150, 135), (1335, 244), (1020, 232), (940, 200)]):
    d.polygon(p, fill=255)
chapa *= 1 - np.asarray(fuera.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
tinta = np.array([0.36, 0.69, 0.91], np.float32)
pintada = a * (1 - chapa[..., None]) + np.clip(a * 1.12, 0, 1) * tinta * chapa[..., None]
guardar("camioneta-celeste", Image.fromarray((pintada.clip(0, 1) * 255).astype(np.uint8)), CAMIONETA, 15, 1000)
