"""La iglesia San Francisco de Salta en capas, para que el número quede detrás de la torre (23 de diciembre de 2026: el autor vio la
primera maqueta "pegada como rookie"). Escribe public/duplicar/iglesia-fondo.jpg (la foto entera, con el cielo y la calle estirados
hasta llenar la pantalla) y iglesia-frente.webp (el edificio y la calle, sin el cielo). También la ruta de Entre Ríos (ruta-campo.jpg).
Uso, desde video/:  python scripts/preparar-iglesia-duplicar.py out/pbi-duplicar/fotos-originales
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove
from scipy import ndimage

ORIGEN, SAL = Path(sys.argv[1]), Path("public/duplicar")
W, H = 1188, 2112  # la pantalla más un 10%, como las otras fotos
ANCHO, IZQ, ARRIBA = 1480, -76, 566  # dónde va la foto en ese lienzo

foto = Image.open(ORIGEN / "iglesia.jpg").convert("RGB")
fw, fh = foto.size
sesion = new_session("isnet-general-use")
m = np.asarray(remove(foto, session=sesion, only_mask=True), float) / 255
# La torre de arriba, otra vez y de cerca: el borde sale más fino
x0, y0, x1, y1 = (int(v) for v in (0.52 * fw, 0.03 * fh, 0.86 * fw, 0.62 * fh))
torre = np.asarray(remove(foto.crop((x0, y0, x1, y1)), session=sesion, only_mask=True), float) / 255
m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], torre)
m = np.clip((m - 0.35) / 0.45, 0, 1)
# Lo de adentro del edificio es edificio, aunque el recorte lo haya visto transparente: cierra los huecos y de los zócalos para abajo, todo
duro = ndimage.binary_fill_holes(ndimage.binary_closing(m > 0.5, iterations=14))
m = np.maximum(m, ndimage.gaussian_filter(ndimage.binary_erosion(duro, iterations=9).astype(float), 3))
suelo = Image.new("L", (fw, fh), 0)
P = [(0, .735), (.1, .77), (.145, .80), (.17, .64), (.55, .69), (.57, .62), (.80, .62), (.81, .77), (.89, .71), (1, .73), (1, 1), (0, 1)]
ImageDraw.Draw(suelo).polygon([(x * fw, y * fh) for x, y in P], fill=255)
m = np.maximum(m, np.asarray(suelo.filter(ImageFilter.GaussianBlur(3)), float) / 255)

alto = round(ANCHO * fh / fw)
chica = foto.resize((ANCHO, alto), Image.LANCZOS)
fondo = Image.new("RGB", (W, H))
cielo = foto.crop((0, 0, int(0.5 * fw), int(0.3 * fh))).resize((W, ARRIBA + 130), Image.LANCZOS)
fondo.paste(cielo, (0, 0))
pie = chica.crop((0, alto - 60, ANCHO, alto)).transpose(Image.FLIP_TOP_BOTTOM).resize((ANCHO, H - ARRIBA - alto), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6))
fondo.paste(pie, (IZQ, ARRIBA + alto))
funde = np.ones((alto, ANCHO)); funde[:75] = np.linspace(0, 1, 75)[:, None] ** 1.5
fondo.paste(chica, (IZQ, ARRIBA), Image.fromarray((funde * 255).astype("uint8")))
fondo.save(SAL / "iglesia-fondo.jpg", quality=92)

mascara = Image.new("L", (W, H), 0)
mascara.paste(Image.fromarray((m * 255).astype("uint8")).resize((ANCHO, alto), Image.LANCZOS), (IZQ, ARRIBA))
ImageDraw.Draw(mascara).rectangle((0, ARRIBA + alto - 2, W, H), fill=255)
frente = fondo.convert("RGBA"); frente.putalpha(mascara)
frente.save(SAL / "iglesia-frente.webp", quality=92)

ruta = Image.open(ORIGEN / "victoria.jpg").convert("RGB")
k = ruta.height / 2400  # más grande, para que los autos entren en el asfalto
ruta.crop((int(1520 * k), 0, int(3980 * k), ruta.height)).resize((2460, 2400), Image.LANCZOS).save(SAL / "ruta-campo.jpg", quality=92)
