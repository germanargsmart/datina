"""La urna del reel del voto (21 de diciembre de 2026): la foto de Wikimedia Commons (CC0), recortada por sus aristas y sin nada
más de la foto (atrás hay una persona, que no queda). La foto está sacada casi a la altura de la tapa, así que la ranura no se ve:
cada cara se corre un poco para verla desde más arriba y la tapa se arma con el mismo cartón de la foto, con su ranura y su faja.
Se le borra el número de mesa y la localidad: ahí el video imprime el mapa del país.

Uso, desde video/:  python -I scripts/preparar-urna-voto.py ORIGINAL.jpg
Escribe public/imagenes/urna-2019.webp y muestra dónde quedaron la ranura y la etiqueta (van en papeles.tsx)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

SALIDA = Path(__file__).resolve().parent.parent / "public" / "imagenes" / "urna-2019.webp"
PAPEL = np.array([250, 245, 232], np.float32)
# Las dos caras de la foto, en píxeles del original: las aristas de arriba, el contorno y la etiqueta de la mesa
I, E, D = (1084, 928), (1706, 952), (2519, 956)  # izquierda, la de adelante y derecha, justo debajo de los dobleces de la tapa
CONTORNO = [I, E, D, (2506, 1250), (2474, 1900), (2453, 2300), (2440, 2850), (2438, 2930), (2424, 2962), (1790, 3168), (1662, 3204), (1540, 3166), (1072, 3012), (1056, 2998), (1064, 2500)]
ETIQUETA = [(1810, 1772), (2360, 1696), (2331, 2366), (1792, 2484)]
FIRMA = (1462, 900, 1530, 1084)  # "Firma de Fiscal", cortada por el doblez
CARTON = (1730, 2640, 2400, 2900)  # cartón sin nada impreso, para la tapa
BAJA = 130  # cuánto baja la arista de adelante: la cámara, más arriba
APRIETA = 0.92  # desde más arriba, lo vertical se ve más corto
RANURA = (0.17, 0.9, 0.44, 0.56)  # en partes de la tapa: a lo largo de la cara derecha y hacia atrás
X0, Y0, ANCHO, ALTO = 1020, 770, 1540, 2420  # el cuadro de salida, en píxeles del original
ESCALA = 0.74  # el doble del tamaño con que se ve en el video


def poligono(tam, puntos, suave=1.0):
    im = Image.new("L", tam, 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in puntos], fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(suave)), np.float32) / 255


def borrar(a, mascara):
    """Cubre lo impreso con el papel de alrededor: se queda con lo claro, lo difumina y le devuelve el grano"""
    luz = a.mean(2)
    piso = ndimage.percentile_filter(luz[::4, ::4], 75, size=31)
    piso = ndimage.zoom(piso, 4, order=1)
    piso = np.pad(piso, ((0, max(0, luz.shape[0] - piso.shape[0])), (0, max(0, luz.shape[1] - piso.shape[1]))), mode="edge")[: luz.shape[0], : luz.shape[1]]
    limpio = ((luz > piso - 7) & (mascara > 0.5)).astype(np.float32)
    limpio = ndimage.binary_erosion(limpio > 0.5, iterations=2).astype(np.float32)
    peso = ndimage.gaussian_filter(limpio, 26) + 1e-4
    fondo = np.dstack([ndimage.gaussian_filter(a[..., c] * limpio, 26) / peso for c in range(3)])
    grano = ndimage.gaussian_filter(np.random.default_rng(3).normal(0, 1, luz.shape), 1.3) * 4
    m = ndimage.gaussian_filter(mascara, 2)[..., None]
    return a * (1 - m) + (fondo + grano[..., None]) * m


def principal():
    foto = Image.open(sys.argv[1]).convert("RGB")
    a = np.asarray(foto, np.float32)
    alfa = poligono(foto.size, CONTORNO)
    for puntos in (ETIQUETA, [(FIRMA[0], FIRMA[1]), (FIRMA[2], FIRMA[1]), (FIRMA[2], FIRMA[3]), (FIRMA[0], FIRMA[3])]):
        xs, ys = [p[0] for p in puntos], [p[1] for p in puntos]
        corte = np.s_[min(ys) - 60 : max(ys) + 60, min(xs) - 60 : max(xs) + 60]
        dentro = poligono((corte[1].stop - corte[1].start, corte[0].stop - corte[0].start), [(x - corte[1].start, y - corte[0].start) for x, y in puntos], 0.5)
        a = a.copy()
        a[corte] = borrar(a[corte], dentro)

    # Desde acá alcanza con el pedazo de la urna: menos memoria
    a, alfa = a[Y0:3300, X0:2700], alfa[Y0:3300, X0:2700]

    # Las caras: cada columna baja lo que le toca, más cuanto más cerca de la arista de adelante
    y, x = np.mgrid[0:ALTO, 0:ANCHO].astype(np.float32)
    x, y = x + X0, y + Y0
    e2 = (E[0], E[1] + BAJA)
    arriba = np.interp(x[0], [I[0], E[0], D[0]], [I[1], E[1], D[1]])
    nueva = np.interp(x[0], [I[0], E[0], D[0]], [I[1], e2[1], D[1]])
    fuente = arriba + (y - nueva) / APRIETA
    capas = [ndimage.map_coordinates(a[..., c], [fuente - Y0, x - X0], order=1, mode="nearest") for c in range(3)]
    caras = np.dstack(capas)
    acara = ndimage.map_coordinates(alfa, [fuente - Y0, x - X0], order=1)
    derecha = np.clip((x - E[0] + (y - e2[1]) * 0.0205) / 3 + 0.5, 0, 1)  # la arista de adelante no es vertical en la foto
    caras *= (1 - 0.13 * derecha)[..., None]
    caras *= (1 - 0.2 * np.exp(-np.clip(y - nueva, 0, None) / 9))[..., None]  # el doblez de arriba

    # La tapa: un paralelogramo que cierra las dos aristas, apenas más angosto atrás
    atras = (I[0] + D[0] - e2[0] - 12, I[1] + D[1] - e2[1] + 12)
    destino = [(0, 0), (1, 0), (1, 1), (0, 1)]
    A, b = [], []
    for (px, py), (u, v) in zip([e2, D, atras, I], destino):
        A += [[px, py, 1, 0, 0, 0, -u * px, -u * py], [0, 0, 0, px, py, 1, -v * px, -v * py]]
        b += [u, v]
    h = np.linalg.solve(np.array(A, float), np.array(b, float))
    den = h[6] * x + h[7] * y + 1
    u, v = (h[0] * x + h[1] * y + h[2]) / den, (h[3] * x + h[4] * y + h[5]) / den
    # las inversas, para saber dónde quedó cada punto de la tapa
    H = np.linalg.inv(np.array([[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]]))
    punto = lambda uu, vv: (H @ [uu, vv, 1])[:2] / (H @ [uu, vv, 1])[2]
    atapa = poligono((ANCHO, ALTO), [(px - X0, py - Y0) for px, py in (e2, D, atras, I)])
    cx0, cy0, cx1, cy1 = CARTON
    tapa = np.dstack([ndimage.map_coordinates(a[..., c], [cy1 - Y0 - np.clip(v, 0, 1) * (cy1 - cy0), cx0 - X0 + np.clip(u, 0, 1) * (cx1 - cx0)], order=1) for c in range(3)])
    tapa = tapa * 1.22 + 6
    faja = np.clip((0.1 - u) * 260, 0, 1) * np.clip((0.945 - v) * 260, 0, 1)
    sombra = np.clip(1 - np.abs(u - 0.108) * 70, 0, 1) * (v < 0.945) * 0.25
    tapa = tapa * (1 - sombra)[..., None]
    papel = np.array([233, 234, 228], np.float32) + (ndimage.gaussian_filter(np.random.default_rng(5).normal(0, 1, u.shape), 1.2) * 5)[..., None]
    tapa = tapa * (1 - faja)[..., None] + papel * faja[..., None]
    borde = np.minimum.reduce([u, v, 1 - u, 1 - v])
    tapa *= (1 - 0.22 * np.exp(-np.clip(borde, 0, None) * 60))[..., None]
    u0, u1, v0, v1 = RANURA
    esq = [punto(u0, v0), punto(u1, v0), punto(u1, v1), punto(u0, v1)]
    loc = lambda ps, dy=0: [(px - X0, py - Y0 + dy) for px, py in ps]
    labio = poligono((ANCHO, ALTO), loc(esq, 6), 1.5)
    hueco = poligono((ANCHO, ALTO), loc(esq), 1.0)
    tapa = tapa * (1 - labio * 0.55)[..., None] + np.array([238, 205, 160]) * (labio * 0.55)[..., None]
    tapa = tapa * (1 - hueco)[..., None] + np.array([14, 9, 5]) * hueco[..., None]

    rgb = caras * acara[..., None] + tapa * (1 - acara)[..., None]
    rgb = 255 * (np.clip(rgb, 0, 255) / 255) ** 0.86 * np.array([1.03, 1.0, 0.95], np.float32)  # el aula estaba oscura
    total = np.maximum(acara, atapa)
    # un filo de papel parejo, como el de las fotos de los otros reels
    dentro = ndimage.gaussian_filter(total, 1)
    filo = np.clip(15.5 - ndimage.distance_transform_edt(total < 0.5), 0, 1)
    rgb = rgb * total[..., None] + PAPEL * (1 - total[..., None])
    sale = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.maximum(filo, dentro * (total > 0.5)) * 255]).astype(np.uint8), "RGBA")
    sale = sale.resize((round(ANCHO * ESCALA), round(ALTO * ESCALA)), Image.LANCZOS)
    sale.save(SALIDA, quality=92)
    nueva_y = lambda px, py: np.interp(px, [I[0], E[0], D[0]], [I[1], e2[1], D[1]]) + (py - np.interp(px, [I[0], E[0], D[0]], [I[1], E[1], D[1]])) * APRIETA
    red = lambda ps: [(round(float(px - X0) / ANCHO, 4), round(float(py - Y0) / ANCHO, 4)) for px, py in ps]
    print("tamaño", sale.size, "alto/ancho", round(ALTO / ANCHO, 4), "(todo lo que sigue, en partes del ancho)")
    print("ranura", red(esq))
    print("etiqueta", red([(px, nueva_y(px, py)) for px, py in ETIQUETA]))


principal()
