"""Billetes que pasó el autor el 16/12/2026 para las maquetas del video de la inflación, solo en esta computadora.

Son imágenes de internet sin origen conocido: no van a public/imagenes ni a licencias.ts. Este programa las corta y
las deja en public/local/ (ignorada por git), para que las maquetas de Remotion las puedan leer. Para publicar el video
hace falta la decisión del autor como excepción y revisar las reglas del BCRA sobre la reproducción de billetes
(BITACORA.md, "Inflación: los ceros de la moneda", punto 15).

Uso, desde video/:  python -I scripts/preparar-billetes-local.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "datos" / "billetes"
SALIDA = RAIZ / "public" / "local"
SALIDA.mkdir(parents=True, exist_ok=True)
(SALIDA / ".gitignore").write_text("*\n", encoding="utf8")


def recortar_blanco(im, umbral=238):
    """Saca los márgenes blancos de alrededor."""
    a = np.asarray(im.convert("L"))
    filas = np.where((a < umbral).mean(axis=1) > 0.05)[0]
    cols = np.where((a < umbral).mean(axis=0) > 0.05)[0]
    return im.crop((cols[0], filas[0], cols[-1] + 1, filas[-1] + 1))


def guardar(im, nombre):
    im.convert("RGB").save(SALIDA / nombre, quality=95)
    print(nombre, im.size)


for origen, destino in [
    ("austral-10000.png", "austral-10000.png"),
    ("peso-hoy-10000.png", "peso-hoy-10000.png"),
    ("peso-ley-1.png", "peso-ley-1.png"),
    ("edificio-bcra-autor.png", "edificio-bcra-autor.png"),
]:
    im = Image.open(ORIGEN / origen).convert("RGB")
    guardar(im if destino.startswith("edificio") else recortar_blanco(im), destino)

# La lámina de los cuatro australes: se corta por las franjas más claras entre billete y billete
lamina = Image.open(ORIGEN / "australes-4.webp").convert("RGB")
a = np.asarray(lamina.convert("L")).astype(float)
claridad = a.mean(axis=1)
alto = lamina.size[1]
cortes = [0]
for k in (1, 2, 3):
    centro = alto * k // 4
    ventana = range(centro - 25, centro + 25)
    cortes.append(max(ventana, key=lambda y: claridad[y]))
cortes.append(alto)
for i, valor in enumerate(["10000", "50000", "100000", "500000"]):
    pieza = lamina.crop((0, cortes[i], lamina.size[0], cortes[i + 1]))
    guardar(recortar_blanco(pieza), f"austral-{valor}-lamina.png")

# La grilla de la serie actual (frente y dorso en dos columnas): cada billete mide unos 190 px, solo para el fondo de
# la lluvia (16/12/2026: "mejorá la lluvia"). Las filas se separan donde la grilla tiene sus franjas lisas (medidas a
# mano sobre esta imagen). La primera fila (200) está cortada arriba y no se usa.
grilla = Image.open(ORIGEN / "pesos-serie-actual.png").convert("RGB")
gw, gh = grilla.size
FILAS = [("500", 33, 111), ("1000", 111, 189), ("5", 189, 270), ("10", 270, 350), ("50", 350, 428), ("100", 428, gh)]
for valor, y0, y1 in FILAS:
    for cara, x0, x1 in [("frente", 0, gw // 2), ("dorso", gw // 2, gw)]:
        guardar(grilla.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)), f"serie-{valor}-{cara}.png")

# Los dos billetes de pesos argentinos (1983 a 1985) y la foto de la hiperinflación de 1989 que pasó el autor el
# 16/12/2026 para los reels de la inflación. Tampoco tienen origen conocido: solo para las maquetas de esta computadora.
for origen, destino in [
    ("peso-argentino-1000.png", "peso-argentino-1000.png"),
    ("peso-argentino-5000.png", "peso-argentino.png"),
]:
    guardar(recortar_blanco(Image.open(ORIGEN / origen).convert("RGB")), destino)
foto = Image.open(ORIGEN / "hiperinflacion-1989.webp").convert("RGB")
foto.save(SALIDA / "hiperinflacion-1989.jpg", quality=92)
print("hiperinflacion-1989.jpg", foto.size)
