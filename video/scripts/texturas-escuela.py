"""Los materiales del reel del sueldo docente (public/collage/escuela/), hechos con ruido y sin fotos de nadie:
el lápiz en tres partes (goma, cuerpo y punta, para que cambie de largo sin deformarse), la viruta, la regla de madera,
el pizarrón, la bolsa del almacén, los rayones del afiche y el gastado de la letra.
Se corre una sola vez: python scripts/texturas-escuela.py (desde video/). Azar con semilla: da siempre lo mismo."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, zoom

SALE = Path(__file__).resolve().parent.parent / "public/collage/escuela"
R = np.random.default_rng(24)


def ruido(h, w, sy, sx, semilla):
    n = gaussian_filter(np.random.default_rng(semilla).standard_normal((h, w)), (sy, sx), mode="wrap")
    return n / (n.std() + 1e-9)


def rgb(h):
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)


def guardar(nombre, a, alfa=None):
    a = np.clip(a, 0, 255)
    if alfa is not None:
        a = np.dstack([a, np.clip(alfa, 0, 1) * 255])
    im = Image.fromarray(a.astype(np.uint8))
    im.save(SALE / nombre, optimize=True)
    print(nombre, im.size, (SALE / nombre).stat().st_size // 1024, "KB")


# ---------- el lápiz: acostado, la punta a la derecha. ALTO es el grosor con el borde de papel recortado (B)
ALTO, B = 260, 12
G = ALTO - 2 * B
CREMA = rgb("#fbf6e8")
yy = (np.arange(G) + 0.5) / G


def luz_hexagono(y):
    """Tres caras a la vista: la de arriba con luz, la del medio plena y la de abajo en sombra, con el filo entre caras"""
    v = np.where(y < 0.27, 1.13 + 0.10 * (y / 0.27), np.where(y < 0.73, 1.0 - 0.05 * (y - 0.27) / 0.46, 0.74 - 0.20 * (y - 0.73) / 0.27))
    v += 0.30 * np.exp(-(((y - 0.275) / 0.016) ** 2)) + 0.12 * np.exp(-(((y - 0.735) / 0.012) ** 2))
    v += 0.20 * np.exp(-(((y - 0.15) / 0.035) ** 2))
    v -= 0.35 * np.exp(-((y / 0.03) ** 2)) + 0.25 * np.exp(-(((1 - y) / 0.05) ** 2))
    return v


def con_borde(cuerpo, forma, sup=True, inf=True):
    """El recorte de papel alrededor de la forma, como las figuras de los otros reels"""
    h, w = forma.shape
    grande = np.zeros((h + 2 * B, w + 2 * B))
    grande[B : B + h, B : B + w] = forma
    borde = np.asarray(Image.fromarray((grande * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * B - 3)).filter(ImageFilter.GaussianBlur(1.2)), float) / 255
    a = np.ones((*grande.shape, 3)) * CREMA
    m = grande[..., None]
    c = np.zeros((*grande.shape, 3))
    c[B : B + h, B : B + w] = cuerpo
    return a * (1 - m) + c * m, borde


def cuerpo(color, w, semilla):
    base = rgb(color)
    v = luz_hexagono(yy)[:, None] * (1 + 0.018 * ruido(G, w, 1.2, 60, semilla) + 0.012 * ruido(G, w, 0.8, 0.8, semilla + 1))
    a = base * v[..., None]
    return a + 255 * np.clip(v - 1.12, 0, 1)[..., None] * 0.55


COLORES = {"amarillo": "#f2ab0c", "celeste": "#4a9fd6", "rojo": "#c0282f", "verde": "#1f8a5b"}
for i, (n, c) in enumerate(COLORES.items()):
    # el cuerpo: 1200 px que se estiran a lo largo (la veta va a lo largo, no se nota)
    a, m = con_borde(cuerpo(c, 1200, 10 * i), np.ones((G, 1200)))
    guardar(f"lapiz-cuerpo-{n}.png", a[:, B:-B], np.repeat(m[:, 600:601], 1200, 1))

    # la punta: el cono de madera con el borde festoneado del sacapuntas, y el grafito
    w = 430
    X, Y = np.meshgrid(np.arange(w), yy)
    pinta = 118 + 40 * np.abs(np.cos(np.pi * 3 * (Y - 0.0) * 0.98 + 0.10)) ** 0.7  # hasta dónde llega la pintura
    medio = 0.5 - 0.5 * np.clip((X - 95) / (w - 95), 0, 1)
    forma = (np.abs(Y - 0.5) <= np.maximum(medio, 0.012 * (X < w - 4))).astype(float)
    rel = (Y - 0.5) / np.maximum(medio, 0.02)  # la altura dentro del cono, de -1 a 1
    lz = 1.10 - 0.42 * np.clip((rel + 0.35), 0, 1.4) ** 1.5 - 0.10 * np.clip(-rel - 0.7, 0, 1)
    veta = 1 + 0.05 * ruido(G, w, 1.6, 40, 77 + i) + 0.03 * ruido(G, w, 0.8, 6, 78 + i)
    madera = rgb("#e6bd87") * (lz * veta)[..., None]
    mina = X > 338 + 5 * np.sin(Y * 40)
    graf = rgb("#3a3a40") * (lz * (1 + 0.06 * ruido(G, w, 1, 4, 79)))[..., None] + 60 * np.exp(-(((rel + 0.35) / 0.16) ** 2))[..., None]
    col = np.where(mina[..., None], graf, madera)
    pint = cuerpo(c, w, 10 * i + 5)
    borde_p = np.clip((pinta - X) / 2.0, 0, 1)[..., None]
    col = pint * borde_p + col * (1 - borde_p) * (1 - 0.28 * np.exp(-np.clip(X - pinta, 0, None) / 6))[..., None]
    a, m = con_borde(np.clip(col, 0, 255), np.asarray(Image.fromarray((forma * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255)
    m[:, : B + 2] = m[:, B + 3 : B + 4]
    guardar(f"lapiz-punta-{n}.png", a[:, B:], m[:, B:])

# la goma y la virola de metal (el cero de la regla)
w = 250
X, Y = np.meshgrid(np.arange(w), yy)
cil = 0.55 + 0.75 * np.sin(np.pi * np.clip(Y * 0.94 + 0.02, 0, 1)) ** 0.8 - 0.35 * Y
goma = rgb("#e58f8c") * (cil * (1 + 0.03 * ruido(G, w, 1, 1, 90)))[..., None]
anillos = 1 + 0.22 * np.sin((X - 100) / 150 * np.pi * 2 * 5) * ((X > 118) & (X < 232))
brillo = 0.9 * np.exp(-(((Y - 0.25) / 0.07) ** 2)) + 0.35 * np.exp(-(((Y - 0.8) / 0.05) ** 2))
virola = rgb("#a9b1b5") * ((cil * 0.85 + brillo * 0.6) * anillos)[..., None]
col = np.where((X > 100)[..., None], virola, goma) * (1 - 0.35 * np.exp(-(((X - 100) / 3.5) ** 2)))[..., None]
r = 44
forma = np.ones((G, w))
for yi in range(G):
    d = min(yi, G - 1 - yi)
    if d < r:
        forma[yi, : int(r - np.sqrt(r * r - (r - d) ** 2))] = 0
a, m = con_borde(np.clip(col, 0, 255), forma)
m[:, -B - 2 :] = m[:, -B - 4 : -B - 3]
guardar("lapiz-goma.png", a[:, :-B], m[:, :-B])

# las virutas: una cinta de madera en abanico, con el canto pintado
for k, c in enumerate(["#f2ab0c", "#c0282f", "#4a9fd6"]):
    S = 420
    Y, X = np.mgrid[0:S, 0:S]
    cx, cy = S / 2, S * 0.62
    d, an = np.hypot(X - cx, Y - cy), np.arctan2(cy - Y, X - cx)
    onda = 11 * np.sin(an * 15 + k)
    ext, inte = 178 + onda, 66 + 5 * np.sin(an * 7)
    lim = (an > -0.25 + 0.2 * k) & (an < 2.75 + 0.15 * k)
    forma = ((d < ext) & (d > inte) & lim).astype(float)
    lz = 1.0 + 0.13 * np.sin(an * 15 + k + 0.8) + 0.04 * ruido(S, S, 1, 1, 100 + k) + 0.05 * np.sin(d / 3.3)
    col = rgb("#e9c594") * lz[..., None]
    col = np.where((d > ext - 15)[..., None], rgb(c) * lz[..., None], col)
    a, m = con_borde(np.clip(col, 0, 255), np.asarray(Image.fromarray((forma * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255)
    guardar(f"viruta-{k + 1}.png", a, m)

# ---------- la madera de la regla y del marco (2000x240, se corta al largo que haga falta)
h, w = 240, 2000
veta = 0.10 * ruido(h, w, 2.2, 160, 200) + 0.05 * ruido(h, w, 0.9, 50, 201) + 0.03 * ruido(h, w, 0.7, 0.7, 202)
Y = np.linspace(0, 1, h)[:, None]
lz = 1.05 - 0.16 * Y + 0.16 * np.exp(-((Y / 0.03) ** 2)) - 0.3 * np.exp(-(((1 - Y) / 0.03) ** 2))
guardar("madera.jpg", rgb("#d9a765") * (lz + veta)[..., None])
guardar("madera-oscura.jpg", rgb("#8a5a33") * (lz + 1.2 * veta)[..., None])

# ---------- el pizarrón: verde, con las pasadas del borrador y polvo de tiza
h, w = 1920, 1080
base = rgb("#1d5a45") * (1 + 0.04 * ruido(h, w, 220, 160, 300) + 0.02 * ruido(h, w, 1, 1, 301))[..., None]
tiza = np.zeros((h, w))
for k in range(26):
    x0, y0, an = R.uniform(-150, w), R.uniform(0, h), R.uniform(-0.5, 0.35) + (0 if k % 4 else 1.1)
    largo, gros = R.uniform(350, 900), R.uniform(55, 120)
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).line([(x0, y0), (x0 + largo * np.cos(an), y0 + largo * np.sin(an))], fill=255, width=int(gros))
    tiza += np.asarray(im.filter(ImageFilter.GaussianBlur(16)), float) / 255 * R.uniform(0.02, 0.055)
pol = np.clip(0.6 + 0.5 * ruido(h, w, 3, 26, 302) + 0.25 * ruido(h, w, 1, 1, 303), 0, 2)
base = base + (255 - base) * np.clip(tiza * pol + 0.022 * np.clip(ruido(h, w, 60, 90, 304), 0, 3), 0, 0.3)[..., None]
Y, X = np.mgrid[0:h, 0:w]
vin = 1 - 0.30 * np.clip(np.hypot((X - w / 2) / (w * 0.75), (Y - h / 2) / (h * 0.72)), 0, 1.4) ** 3
Image.fromarray(np.clip(base * vin[..., None], 0, 255).astype(np.uint8)).save(SALE / "pizarron.jpg", quality=90)

# ---------- los rayones de encima (plástico de afiche): líneas finas en diagonal y pliegues anchos y suaves
raya = Image.new("L", (w * 2, h * 2), 0)
d = ImageDraw.Draw(raya)
for k in range(430):
    fam = R.choice([-0.62, -0.5, 0.55, 0.38], p=[0.42, 0.28, 0.18, 0.12])
    an, largo = fam + R.normal(0, 0.10), R.gamma(2.0, 150) + 60
    x0, y0 = R.uniform(-200, 2 * w), R.uniform(-100, 2 * h)
    pts, curva = [], R.normal(0, 0.00035)
    x, y, aa = x0, y0, an
    for s in range(int(largo / 12)):
        pts.append((x, y))
        x, y, aa = x + 12 * np.cos(aa), y + 12 * np.sin(aa), aa + curva * 12
    if len(pts) > 1:
        d.line(pts, fill=int(R.uniform(40, 170)), width=int(R.choice([2, 2, 3, 4])))
raya = np.asarray(raya.resize((w, h), Image.LANCZOS), float) / 255
plieg = Image.new("L", (w, h), 0)
d = ImageDraw.Draw(plieg)
for k in range(9):
    x0, y0, an = R.uniform(-300, w), R.uniform(0, h), R.choice([-0.6, -0.52, 0.5]) + R.normal(0, 0.06)
    lar, g = R.uniform(500, 1300), R.uniform(16, 60)
    d.polygon([(x0, y0), (x0 + lar * np.cos(an), y0 + lar * np.sin(an) - g), (x0 + lar * np.cos(an), y0 + lar * np.sin(an) + g)], fill=int(R.uniform(90, 200)))
plieg = np.asarray(plieg.filter(ImageFilter.GaussianBlur(9)), float) / 255
al = np.clip(raya * 0.55 * (0.5 + 0.5 * np.clip(ruido(h, w, 120, 120, 310) + 0.6, 0, 2)) + plieg * 0.16, 0, 0.6)
guardar("rayones.png", np.ones((h, w, 3)) * 255, al)

# ---------- el gastado de la letra: manchas de tinta que falta y rayas, por zonas (lo opaco se ve)
h2, w2 = 1400, 1400
zona = np.clip(0.5 + 0.55 * ruido(h2, w2, 55, 55, 320), 0, 1.5)
n = 0.75 * ruido(h2, w2, 3.6, 3.6, 321) + 0.55 * ruido(h2, w2, 1.6, 1.6, 322)
falta = np.clip((n - (2.4 - 1.15 * zona)) * 5, 0, 1)
im = Image.new("L", (w2, h2), 0)
d = ImageDraw.Draw(im)
for k in range(150):
    x0, y0, an, lar = R.uniform(-100, w2), R.uniform(0, h2), -0.45 + R.normal(0, 0.12), R.gamma(2, 60) + 30
    d.line([(x0, y0), (x0 + lar * np.cos(an), y0 + lar * np.sin(an))], fill=int(R.uniform(150, 255)), width=int(R.choice([2, 3, 4])))
raya2 = np.asarray(im, float) / 255 * np.clip(0.7 + 0.8 * ruido(h2, w2, 2, 2, 323), 0, 1)
guardar("gastado.png", np.zeros((h2, w2, 3)), 1 - np.clip(falta + raya2, 0, 1))

# ---------- la bolsa del almacén: papel madera con sus pliegues, y arriba pan, verdura y un cartón de leche
h, w = 900, 640


def capa():
    im = Image.new("L", (w, h), 0)
    return im, ImageDraw.Draw(im)


lienzo, tapa = np.zeros((h, w, 3)), np.zeros((h, w))


def pegar(mascara, color):
    m = np.asarray(mascara.filter(ImageFilter.GaussianBlur(1)), float) / 255
    sombra = gaussian_filter(np.roll(m, (6, 5), (0, 1)), 9) * 0.35 * tapa
    lienzo[:] = lienzo * (1 - sombra[..., None])
    lienzo[:] = lienzo * (1 - m[..., None]) + np.clip(color, 0, 255) * m[..., None]
    np.maximum(tapa, m, out=tapa)


Y, X = np.mgrid[0:h, 0:w].astype(float)
fino = ruido(h, w, 1, 1, 400)
# dos panes
for x0, y0, x1, y1, g in [(150, 60, 235, 420, 74), (262, 62, 285, 420, 70)]:
    im, d = capa()
    d.line([(x0, y0), (x1, y1)], fill=255, width=g)
    d.ellipse([x0 - g / 2, y0 - g / 2 - 6, x0 + g / 2, y0 + g / 2], fill=255)
    lado = ((X - x0) * (y1 - y0) - (Y - y0) * (x1 - x0)) / np.hypot(x1 - x0, y1 - y0) / (g / 2)
    lz = 1.05 - 0.35 * np.abs(lado + 0.25) ** 1.6 + 0.03 * fino
    corte = 0.35 * np.clip(np.sin((Y + 0.55 * (X - x0)) / 11.5) - 0.55, 0, 1) * (np.abs(lado) < 0.65)
    pegar(im, rgb("#cf8a3f") * lz[..., None] + 255 * corte[..., None] * np.array([0.9, 0.7, 0.4]))
# el cartón de leche
im, d = capa()
d.polygon([(405, 130), (560, 130), (560, 440), (405, 440)], fill=255)
d.polygon([(405, 132), (430, 62), (535, 62), (560, 132)], fill=255)
d.rectangle([426, 38, 539, 66], fill=255)
col = np.where((X > 505)[..., None], rgb("#d8dee0"), rgb("#fbfaf4")) * (1 + 0.02 * fino)[..., None]
col = np.where(((Y > 190) & (Y < 300))[..., None], rgb("#2467a6") * np.where(X > 505, 0.8, 1)[..., None], col)
pegar(im, col * np.where(Y < 132, 0.93, 1)[..., None])
# la verdura: hojas en capas
for k in range(22):
    cx, cy, rr = 330 + R.uniform(-105, 95), 215 + R.uniform(-55, 90) + 0, R.uniform(48, 80)
    im, d = capa()
    an = np.linspace(0, 2 * np.pi, 90)
    rad = rr * (1 + 0.10 * np.sin(an * 9 + k) + 0.05 * np.sin(an * 17 + 2 * k))
    d.polygon(list(zip(cx + rad * np.cos(an), cy + rad * np.sin(an))), fill=255)
    dd = np.hypot(X - cx, Y - cy) / rr
    nerv = 0.18 * np.exp(-((np.sin((np.arctan2(Y - cy, X - cx) - k) * 3.5) / 0.12) ** 2)) * (dd < 0.9)
    pegar(im, rgb(["#4d9a3a", "#6db24a", "#3b8233"][k % 3]) * (0.78 + 0.35 * dd + nerv + 0.03 * fino)[..., None])
# la bolsa
im, d = capa()
pts = [(50, 880), (590, 880), (606, 330)]
n = 34
for i in range(n + 1):
    pts.append((606 - i * (572 / n), 322 + (0 if i % 2 else 15)))
d.polygon([*pts, (34, 330)], fill=255)
arr = 0.05 * ruido(h, w, 34, 14, 410) + 0.05 * np.abs(ruido(h, w, 18, 26, 411)) + 0.03 * ruido(h, w, 0.7, 5, 412)
lz = 1.0 + arr - 0.05
lz = np.where(X > 505, lz * 0.80, lz) + 0.10 * np.exp(-(((X - 505) / 4) ** 2)) - 0.09 * np.exp(-(((X - 556) / 5) ** 2))
lz *= 1 - 0.18 * np.clip((Y - 760) / 130, 0, 1) - 0.10 * np.exp(-(((Y - 372) / 3) ** 2))
pegar(im, rgb("#c99b62") * lz[..., None])
f2 = Image.fromarray((np.clip(tapa, 0, 1) * 255).astype(np.uint8))
a2 = np.asarray(f2.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(1.3)), float) / 255
col = CREMA * (1 - tapa[..., None]) + lienzo
guardar("bolsa.png", col, a2)
