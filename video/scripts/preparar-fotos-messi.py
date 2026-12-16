"""Fotos del reel de Messi (20 de diciembre de 2026): recortes con un filo de papel parejo y fotos enteras, de Wikimedia Commons
(dominio público o CC BY, registradas en src/estilo/licencias.ts). No cambia caras, cuerpos ni acciones: solo saca el fondo y achica.

Uso, desde video/:  python -I scripts/preparar-fotos-messi.py CARPETA_DE_ORIGINALES [nombre...]
Los originales pesan 80 MB y no se suben: se bajan de la dirección de cada uno. Escribe public/imagenes/messi-*.webp
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage

SALIDA = Path(__file__).resolve().parent.parent / "public" / "imagenes"
PAPEL = np.array([250, 245, 232], np.float32)
# nombre: (comienzo del archivo, caja en partes del ancho y del alto, alto final, puntos que tiene que tocar lo que queda o None si va entera)
FOTOS = {
    "messi-juegos-2008": ("Messi_olympics", (0.36, 0.2, 0.8, 0.95), 1100, [(0.5, 0.4), (0.83, 0.85)]),
    "messi-seleccion-2011": ("Lionel_Messi_Portugal", (0.0, 0.02, 1, 1), 1300, [(0.5, 0.4), (0.9, 0.9)]),
    "messi-barcelona-2014": ("Leo_Messi_v", (0.06, 0.04, 0.58, 0.95), 1300, [(0.5, 0.45)]),
    "messi-mundial-2010": ("Lionel_Messi_Lukas", (0.2, 0.05, 0.75, 0.8), 800, None),
    "messi-mundial-2014": ("Iran_vs", (0, 0, 1, 1), 529, None),
    "messi-mundial-2018": ("Argentina_vs_France_2018_World_Cup_30", (0.1, 0, 1, 1), 1000, None),
    "messi-parado-2018": ("Argentina_vs_France_2018_World_Cup_19", (0.18, 0.0, 0.55, 1), 1300, [(0.5, 0.4)]),
    "messi-mundial-2022": ("Argentina_vs_mexico_messi_vs_jesus", (0, 0, 1, 1), 529, None),
    "messi-qatar-2022": ("Lionel-Messi-Argentina", (0, 0, 1, 1), 1198, [(0.5, 0.5)]),
    "messi-mundial-2026": ("P20260719", (0.08, 0.08, 0.42, 0.9), 1200, [(0.4, 0.4)]),
    "messi-miami-2025": ("Messi_2025", (0.1, 0.05, 0.95, 1), 1200, [(0.5, 0.5)]),
    "argentina-equipo-2022": ("Argentina_vs_mexico_arg", (0, 0, 1, 1), 534, None),
    "klose-2014": ("Miroslav_Klose", (0, 0, 1, 1), 1200, [(0.4, 0.3), (0.62, 0.32)]),
    "mbappe-2018": ("Argentina_vs_France_2018_World_Cup_35", (0.6, 0.0, 1, 0.95), 1200, [(0.5, 0.4)]),
    "cristiano-2018": ("Cristiano", (0.2, 0, 0.85, 1), 853, [(0.5, 0.45), (0.3, 0.94)]),
    "pele-1970": ("Pele_con", (0, 0.1, 1, 1), 900, [(0.5, 0.6)]),
    "maradona-copa-1986": ("Diego_Maradona_on", (0, 0, 1, 1), 1200, [(0.6, 0.65)]),
    "pelota-1970": ("1970_Telstar", (0.13, 0.095, 0.88, 0.705), 400, "circulo"),
    "camiseta-2006": ("ArgentinaShirt", (0, 0, 1, 1), 1000, [(0.5, 0.5)]),
}

# Lo que el modelo deja pegado y no es de la persona: un compañero que pasa por atrás. En píxeles del recorte ya guardado
FUERA = {
    "messi-barcelona-2014": [(150, 505), (202, 474), (262, 422), (286, 424), (322, 392), (340, 378), (352, 420), (336, 495), (302, 550), (286, 625), (264, 640), (284, 678), (278, 745), (256, 822), (262, 835), (210, 862), (130, 862), (130, 505)],
    "maradona-copa-1986": [(316, 858), (354, 878), (378, 892), (390, 930), (395, 1000), (390, 1080), (387, 1210), (200, 1210), (200, 858)],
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
    from rembg import new_session, remove

    originales, pedidas = Path(sys.argv[1]), sys.argv[2:]
    sesion = new_session("isnet-general-use")
    for nombre, (comienzo, caja, alto, puntos) in FOTOS.items():
        if pedidas and nombre not in pedidas:
            continue
        archivo = next((a for a in originales.iterdir() if a.name.startswith(comienzo)), None)
        if archivo is None:
            print("falta", nombre, comienzo)
            continue
        im = ImageOps.exif_transpose(Image.open(archivo)).convert("RGB")
        im = im.crop((int(caja[0] * im.width), int(caja[1] * im.height), int(caja[2] * im.width), int(caja[3] * im.height)))
        im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
        if puntos == "circulo":
            y, x = np.mgrid[0:alto, 0 : im.width]
            alfa = np.clip((1 - np.hypot((x - im.width / 2) / (im.width / 2), (y - alto / 2) / (alto / 2))) * alto / 2, 0, 1)
            Image.fromarray(filo(np.asarray(im, np.float32), alfa.astype(np.float32), 6), "RGBA").save(SALIDA / f"{nombre}.webp", quality=90)
        elif puntos is None:
            im.save(SALIDA / f"{nombre}.webp", quality=90)
        else:
            alfa = np.asarray(remove(im, session=sesion, only_mask=True, post_process_mask=False), np.float32) / 255
            partes, _ = ndimage.label(ndimage.binary_opening(alfa > 0.4, iterations=2))
            quedan = {partes[int(y * alto), int(x * im.width)] for x, y in puntos} - {0}
            if not quedan:
                print("sin figura en los puntos:", nombre)
                continue
            mascara = ndimage.binary_dilation(np.isin(partes, list(quedan)), iterations=4)
            alfa = np.where(mascara, np.clip((alfa - 0.5) * 2 + 0.5, 0, 1), 0)
            if nombre in FUERA:
                y0, x0 = (np.argwhere(filo(np.asarray(im, np.float32), alfa, max(5, alto // 130))[..., 3] > 20).min(0) - max(5, alto // 130) - 4)
                tapa = Image.new("L", im.size, 255)
                ImageDraw.Draw(tapa).polygon([(x + int(x0), y + int(y0)) for x, y in FUERA[nombre]], fill=0)
                alfa = alfa * (np.asarray(tapa.filter(ImageFilter.GaussianBlur(1)), np.float32) / 255)
            sale = Image.fromarray(filo(np.asarray(im, np.float32), alfa, max(5, alto // 130)), "RGBA")
            sale.crop(sale.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()).save(SALIDA / f"{nombre}.webp", quality=90)
        print(nombre, Image.open(SALIDA / f"{nombre}.webp").size)


principal()
