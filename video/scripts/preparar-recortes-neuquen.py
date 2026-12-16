# Los dos recortes del reel de Neuquén, a partir de fotos que ya están en public/imagenes con su licencia:
# la barda sin su cielo (para que el título quede detrás de la roca) y el Obelisco solo, con borde de papel.
# Uso, desde video/: python scripts/preparar-recortes-neuquen.py
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

D = "public/imagenes/"

# ── La barda: cada columna es cielo hasta el primer píxel que no lo parece ──
im = Image.open(D + "anelo-bardas.jpg").convert("RGB")
a = np.asarray(im).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
tierra = ~((b > 150) & (b >= r - 12))
# el borde: el primer tramo de 14 píxeles seguidos de tierra
seguidos = np.cumsum(tierra, 0)
seguidos = np.vstack([seguidos[14:] - seguidos[:-14], np.zeros((14, a.shape[1]), int)]) >= 13
borde = np.argmax(seguidos, 0)
borde = np.where(borde < 400, np.median(borde), borde)
y = np.arange(a.shape[0])[:, None]
alfa = Image.fromarray(((y >= borde[None]) * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
im.putalpha(alfa)
im.save(D + "recorte-anelo-bardas.webp", quality=88)
print("barda: borde entre", int(borde.min()), "y", int(borde.max()), im.size)

# ── El Obelisco: a la altura de cada fila, desde el eje hasta donde se corta la luz ──
ob = Image.open(D + "gotica-corrientes.webp").convert("L")
o = np.asarray(ob.filter(ImageFilter.GaussianBlur(2))).astype(int)
izq, der, filas = [], [], []
for fila in range(690, 1720, 10):
    f = o[fila]
    c = 594
    i = c
    while i > 500 and f[i] > 70: i -= 1
    d = c
    while d < 700 and f[d] > 70: d += 1
    izq.append(i); der.append(d); filas.append(fila)
pi, pd = np.polyfit(filas, izq, 1), np.polyfit(filas, der, 1)
print("obelisco:", np.polyval(pi, [690, 1770]), np.polyval(pd, [690, 1770]), "desvío", np.abs(np.polyval(pi, filas) - izq).max(), np.abs(np.polyval(pd, filas) - der).max())


# ── Los dos monumentos, con borde de papel ──
def con_borde(img, mascara, borde, archivo):
    lado = borde * 2 + 6
    lienzo = Image.new("L", (img.width + 2 * lado, img.height + 2 * lado), 0)
    lienzo.paste(mascara, (lado, lado))
    papel = lienzo.filter(ImageFilter.MaxFilter(borde * 2 + 1)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: min(255, max(0, (v - 90) * 4)))
    fuera = Image.new("RGB", lienzo.size, "#f6eedb")
    fuera.paste(img, (lado, lado), mascara)
    fuera.putalpha(papel)
    fuera = fuera.crop(papel.getbbox())
    fuera.save(D + archivo, quality=90)
    print(archivo, fuera.size)


ESC = 3.24  # los puntos se midieron en una copia de 1000 px de ancho
# un corte casi recto, a tijera: siguiendo el borde de la piedra parecía un vestido
puntos = [(270, 225), (396, 225), (399, 300), (396, 360), (400, 430), (398, 484), (350, 487), (310, 485), (268, 489), (270, 420), (266, 350), (270, 290)]
barda = Image.open(D + "anelo-bardas.jpg").convert("RGB")
caja = tuple(int(v * ESC) for v in (260, 222, 406, 494))
m = Image.new("L", barda.size, 0)
ImageDraw.Draw(m).polygon([(x * ESC, y * ESC) for x, y in puntos], fill=255)
m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(alfa)))
con_borde(barda.crop(caja), m.crop(caja), 9, "recorte-columna-anelo.webp")

ANCHO = 2  # el Obelisco se agranda al doble: el original es chico
corr = Image.open(D + "gotica-corrientes.webp").convert("RGB")
Y0, Y1 = 595, 1745
izq0, der0, izq1, der1 = np.polyval(pi, 684), np.polyval(pd, 684), np.polyval(pi, Y1), np.polyval(pd, Y1)
m = Image.new("L", corr.size, 0)
ImageDraw.Draw(m).polygon([(594, 600), (der0 + 1, 682), (der1, Y1), (izq1, Y1), (izq0 - 1, 682)], fill=255)
caja = (510, Y0, 680, Y1)
t = (170 * ANCHO, (Y1 - Y0) * ANCHO)
gris = corr.crop(caja).resize(t, Image.LANCZOS).point(lambda v: min(255, int(v * 1.25 + 14)))
con_borde(gris, m.crop(caja).resize(t, Image.LANCZOS), 16, "recorte-obelisco.webp")
