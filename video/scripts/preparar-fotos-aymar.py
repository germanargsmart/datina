"""Fotos del reel de Luciana Aymar (20 de diciembre de 2026): las cinco de la portada enteras, el recorte de Aymar con un filo de
papel y Fangio, recortado de una foto del Archivo General de la Nación. De Wikimedia Commons, dominio público o CC BY, registradas en src/estilo/licencias.ts. No cambia
caras, cuerpos ni acciones: solo recorta, saca el fondo del recorte y achica. Sigue a scripts/preparar-fotos-messi.py.

Uso, desde video/:  python -I scripts/preparar-fotos-aymar.py CARPETA_DE_ORIGINALES [nombre...]
Los originales pesan unos 35 MB y no se suben: se bajan de la dirección de cada uno (licencias.ts). Escribe public/imagenes/aymar-*.webp
y public/imagenes/fangio-1950.webp
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

SALIDA = Path(__file__).resolve().parent.parent / "public" / "imagenes"
PAPEL = np.array([250, 245, 232], np.float32)
# nombre: (comienzo del archivo, caja en partes del ancho y del alto, alto final, puntos que tiene que tocar lo que queda o None si va entera)
FOTOS = {
    "aymar-final-2010-conduce": ("La_Maga", (0, 0, 1, 1), 1920, None),
    "aymar-final-2010-gira": ("Luciana_Aymar_(4816482254)", (0, 0, 1, 1), 1920, None),
    "aymar-final-2010-festejo": ("Argentina_v_Netherlands", (0, 0, 1, 1), 1600, None),
    "aymar-final-2010-saludo": ("Greeting", (0, 0, 1, 1), 1600, None),
    "aymar-final-2010-trofeo": ("Luciana_Aymar_and_Soledad", (0, 0, 1, 1), 2400, None),
    "aymar-corre-2010": ("Luciana_Aymar_(4809446933)", (0.05, 0.0, 0.98, 1), 1300, [(0.55, 0.3), (0.55, 0.6)]),
    "fangio-1950": ("Oscar_G", (0.50, 0.19, 0.79, 0.84), 421, None),
}


def filo(rgb, alfa, borde):
    """Un filo de papel parejo alrededor del recorte, que no corta donde la foto termina"""
    lado = borde + 4
    rgb = np.pad(rgb, ((lado, lado), (lado, lado), (0, 0)), mode="edge")
    alfa = np.pad(alfa, lado)
    papel = np.clip(borde + 0.5 - ndimage.distance_transform_edt(alfa < 0.5), 0, 1)
    color = rgb * alfa[..., None] + PAPEL * (1 - alfa[..., None])
    return np.dstack([color, np.maximum(papel, alfa) * 255]).astype(np.uint8)


def principal():
    originales, pedidas = Path(sys.argv[1]), sys.argv[2:]
    sesion = None
    for nombre, (comienzo, caja, alto, puntos) in FOTOS.items():
        if pedidas and nombre not in pedidas:
            continue
        archivo = next((a for a in originales.iterdir() if a.name.replace(" ", "_").startswith(comienzo)), None)
        if archivo is None:
            print("falta", nombre, comienzo)
            continue
        im = ImageOps.exif_transpose(Image.open(archivo)).convert("RGB")
        im = im.crop((int(caja[0] * im.width), int(caja[1] * im.height), int(caja[2] * im.width), int(caja[3] * im.height)))
        alto = min(alto, im.height)
        im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
        if puntos is None:
            im.save(SALIDA / f"{nombre}.webp", quality=88)
        else:
            from rembg import new_session, remove

            sesion = sesion or new_session("isnet-general-use")
            alfa = np.asarray(remove(im, session=sesion, only_mask=True, post_process_mask=False), np.float32) / 255
            partes, _ = ndimage.label(ndimage.binary_opening(alfa > 0.4, iterations=2))
            quedan = {partes[int(y * alto), int(x * im.width)] for x, y in puntos} - {0}
            if not quedan:
                print("sin figura en los puntos:", nombre)
                continue
            mascara = ndimage.binary_dilation(np.isin(partes, list(quedan)), iterations=4)
            alfa = np.where(mascara, np.clip((alfa - 0.5) * 2 + 0.5, 0, 1), 0)
            sale = Image.fromarray(filo(np.asarray(im, np.float32), alfa, max(5, alto // 130)), "RGBA")
            sale.crop(sale.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()).save(SALIDA / f"{nombre}.webp", quality=90)
        print(nombre, Image.open(SALIDA / f"{nombre}.webp").size)


principal()
