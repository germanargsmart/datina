"""Los autos de Chile, Uruguay y Colombia del reel de duplicar (23 de diciembre de 2026): fotos de Wikimedia Commons recortadas y,
si hace falta, espejadas para que todos miren a la derecha, como el Fitito (preparar-fitito.py). La del Renault 4 queda lisa, sin letras.
Uso, desde video/:  python -I scripts/preparar-autos-duplicar.py out/pbi-duplicar/fotos-originales   [auto ...]  (escribe public/duplicar/)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from rembg import new_session, remove
from scipy import ndimage

SALIDA = Path(__file__).resolve().parent.parent / "public" / "duplicar"
# Hasta dónde puede llegar cada auto, con holgura, en puntos de una copia de 1400 px de ancho
AUTOS = {
    "citroen": (True, [(150, 430), (205, 350), (260, 345), (520, 210), (600, 130), (720, 85), (1000, 90), (1120, 150), (1150, 270), (1195, 360), (1185, 410), (1155, 420), (1140, 525), (1060, 530), (1000, 480), (700, 570), (690, 700), (560, 740), (470, 690), (370, 705), (150, 580)]),
    "mehari": (True, [(40, 540), (60, 420), (85, 380), (340, 300), (350, 195), (440, 130), (700, 98), (1215, 135), (1232, 200), (1232, 390), (1205, 470), (1200, 545), (1130, 635), (1040, 610), (770, 712), (712, 700), (690, 850), (560, 925), (440, 860), (440, 800), (290, 825), (110, 690)]),
    "renault4": (False, [(196, 262), (196, 172), (292, 134), (412, 108), (505, 84), (585, 82), (815, 184), (874, 246), (916, 326), (972, 322), (978, 380), (950, 400), (1045, 456), (1146, 526), (1184, 598), (1186, 690), (1208, 700), (1206, 744), (1186, 762), (1184, 800), (1124, 832), (1060, 820), (936, 838), (892, 866), (734, 882), (728, 944), (692, 958), (622, 906), (588, 806), (340, 664), (304, 652), (280, 698), (230, 708), (166, 638), (160, 534), (122, 506), (122, 450), (138, 368)]),
}
# La chapa del Renault 4, en puntos de la foto entera: se pinta de su mismo amarillo
PATENTE = [(3478, 2902), (3862, 2788), (3868, 2944), (3474, 3066)]
sesion = new_session("isnet-general-use")
for nombre, (espejar, contorno) in AUTOS.items():
    if sys.argv[2:] and nombre not in sys.argv[2:]:
        continue
    foto = Image.open(Path(sys.argv[1]) / f"{nombre}.jpg").convert("RGB")
    k = foto.width / 1400
    if nombre == "renault4":
        chapa = Image.new("L", foto.size, 0)
        ImageDraw.Draw(chapa).polygon(PATENTE, fill=255)
        foto.paste((206, 152, 34), mask=chapa.filter(ImageFilter.GaussianBlur(5)))
    alfa = np.asarray(remove(foto, session=sesion, only_mask=True), np.float32) / 255
    borde = Image.new("L", foto.size, 0)
    ImageDraw.Draw(borde).polygon([(x * k, y * k) for x, y in contorno], fill=255)
    alfa *= np.asarray(borde.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
    # Se queda con la pieza más grande, sin agujeros (los vidrios son parte del auto)
    marcas, n = ndimage.label(alfa > 0.5)
    auto = marcas == 1 + np.argmax(ndimage.sum(alfa > 0.5, marcas, range(1, n + 1)))
    lleno = ndimage.binary_fill_holes(auto)
    alfa = np.where(lleno & ~auto, 1, alfa) * ndimage.binary_dilation(lleno, iterations=3)
    alfa = np.clip((alfa - 0.25) / 0.6, 0, 1)
    im = Image.fromarray(np.dstack([np.asarray(foto), alfa * 255]).astype("uint8"), "RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
    if espejar:
        im = ImageOps.mirror(im)
    for ancho, final in ((1100, f"{nombre}.webp"), (420, f"{nombre}-chico.webp")):
        im.resize((ancho, round(ancho * im.height / im.width)), Image.LANCZOS).save(SALIDA / final, quality=92)
    print(nombre, im.size, round(im.height / im.width, 4), flush=True)
