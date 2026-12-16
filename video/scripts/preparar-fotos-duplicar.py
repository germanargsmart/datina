"""Las fotos del reel de duplicar, recortadas al tamaño en que se ven (23 de diciembre de 2026): así el video se arma más rápido.
Las del Congreso y el campo se bajaron de Wikimedia Commons (out/pbi-duplicar/fotos-originales/origen.json). La iglesia y la
ruta, en preparar-iglesia-duplicar.py. El satélite sale de public/imagenes/ (su licencia está en src/estilo/licencias.ts), y el Fitito, de preparar-fitito.py.
Uso, desde video/:  python -I scripts/preparar-fotos-duplicar.py out/pbi-duplicar/fotos-originales   (escribe public/duplicar/)
"""
import sys
from pathlib import Path

from PIL import Image

IM, SAL = Path("public/imagenes"), Path("public/duplicar")
NUEVAS = Path(sys.argv[1])
ALTO = 2112  # un 10% más que la pantalla, para que la cámara avance

def ciudad(origen, izquierda, ancho, salida, alto=1920):
    """`izquierda`, `ancho` y `alto`: qué parte se ve, desde arriba, con la foto llevada a 1920 de alto"""
    im = Image.open(origen).convert("RGB")
    k = im.height / 1920
    im = im.crop((int(izquierda * k), 0, int((izquierda + ancho) * k), int(alto * k)))
    im.resize((round(ancho * ALTO / alto), ALTO), Image.LANCZOS).save(SAL / salida, quality=90)

ciudad(NUEVAS / "tractor.jpg", 660, 1380, "campo.jpg")  # más ancha que la pantalla: la cámara va del tractor a los pájaros
ciudad(NUEVAS / "congreso.jpg", 1277, 864, "congreso.jpg", 1536)  # sin el pasto de adelante: la cúpula queda debajo del número
ciudad(NUEVAS / "colectivo.jpg", 122, 1080, "colectivo.jpg")

# El satélite: 45 px por grado, desde 130 Oeste y 12 Norte. En pantalla, 19 px por grado de longitud y 24 de latitud, con el
# meridiano 64 Oeste en x = 500 y el paralelo 21 Sur en y = 740 (los mismos números que MAPA en ReelDuplicar.tsx)
im = Image.open(IM / "satelite-argentina.jpg").convert("RGB")
lon, lat = lambda x: -64 + (x - 500) / 19, lambda y: -21 - (y - 740) / 24
caja = tuple(round(45 * v) for v in (lon(0) + 130, 12 - lat(0), lon(1080) + 130, 12 - lat(1920)))
assert caja[1] >= 0 and caja[3] <= im.height, caja
im.crop(caja).resize((1080, 1920), Image.LANCZOS).save(SAL / "pais-desde-arriba.jpg", quality=91)

auto = Image.open(SAL / "fitito-celeste.webp")
for ancho, nombre in ((1100, "fitito.webp"), (420, "fitito-chico.webp")):
    auto.resize((ancho, round(ancho * auto.height / auto.width)), Image.LANCZOS).save(SAL / nombre, quality=92)
