"""El Fitito del reel de duplicar (22 de diciembre de 2026): foto de Wikimedia Commons (RoRo, CC0), recortada, con la patente tapada.
Uso, desde video/:  python -I scripts/preparar-fitito.py ORIGINAL.jpg   (escribe public/duplicar/fitito-celeste.webp)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove
from scipy import ndimage

SALIDA = Path(__file__).resolve().parent.parent / "public" / "duplicar" / "fitito-celeste.webp"
K = 2816 / 1400  # los puntos están medidos en una copia de 1400 px de ancho
CONTORNO = [(196, 495), (225, 445), (262, 330), (300, 262), (400, 215), (560, 196), (780, 200), (850, 225), (925, 330), (930, 368), (1180, 440), (1200, 480), (1220, 565), (1206, 660), (1150, 690), (1130, 740), (930, 812), (850, 812), (850, 890), (810, 912), (760, 902), (690, 770), (640, 745), (360, 660), (320, 664), (255, 600), (250, 560), (200, 527)]
PATENTE = [(1064, 716), (1126, 682), (1128, 712), (1068, 752)]

foto = Image.open(sys.argv[1]).convert("RGB")
d = ImageDraw.Draw(foto)
d.polygon([(x * K, y * K) for x, y in PATENTE], fill=(28, 29, 31))
alfa = np.asarray(remove(foto, session=new_session("isnet-general-use"), only_mask=True), np.float32) / 255
borde = Image.new("L", foto.size, 0)
ImageDraw.Draw(borde).polygon([(x * K, y * K) for x, y in CONTORNO], fill=255)
alfa *= np.asarray(borde.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
# Se queda con la pieza más grande, sin agujeros (los vidrios son parte del auto)
marcas, n = ndimage.label(alfa > 0.5)
auto = marcas == 1 + np.argmax(ndimage.sum(alfa > 0.5, marcas, range(1, n + 1)))
lleno = ndimage.binary_fill_holes(auto)
alfa = np.where(lleno & ~auto, 1, alfa) * ndimage.binary_dilation(lleno, iterations=3)
alfa = np.clip((alfa - 0.25) / 0.6, 0, 1)
a = np.asarray(foto, np.float32)
a = np.clip((a - 128) * 1.06 + 131, 0, 255)
im = Image.fromarray(np.dstack([a, alfa * 255]).astype("uint8"), "RGBA")
im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
im.thumbnail((2000, 2000), Image.LANCZOS)
im.save(SALIDA, quality=93)
print(im.size)
