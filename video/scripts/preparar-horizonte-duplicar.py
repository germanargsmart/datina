# Para el reel del sol (ReelSol.tsx) y las maquetas: el horizonte de Buenos Aires (licencias.ts, "buenos-aires-horizonte") y sus edificios aparte,
# así el sol puede ir por detrás. Uso, desde video/: python scripts/preparar-horizonte-duplicar.py public/duplicar
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

im = Image.open("public/imagenes/buenos-aires-horizonte.jpg").convert("RGB").crop((780, 0, 1965, 2106)).resize((1080, 1920), Image.LANCZOS)
v = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2))).astype(float)
edificio = v[..., 2] > v[..., 0] * 1.02
edificio[:900] = False
# De la primera parte firme para abajo, todo es ciudad
firme = np.asarray(Image.fromarray((edificio * 255).astype("uint8")).filter(ImageFilter.MedianFilter(5))) > 0
mascara = np.maximum.accumulate(firme, axis=0)
# El cielo solo, sin la ciudad: lo que hay arriba del edificio más alto, estirado hasta abajo. Así la ciudad puede correrse
alto = int(np.argmax(mascara.sum(axis=1) > 25)) - 12
im.crop((0, 0, 1080, alto)).resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)).save(f"{sys.argv[1]}/cielo.jpg", quality=93)
m = Image.fromarray((mascara * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))
im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.8)).enhance(0.42)
im.putalpha(m)
im.save(f"{sys.argv[1]}/edificios.png")
