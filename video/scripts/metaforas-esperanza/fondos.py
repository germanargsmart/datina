"""Los fondos de las metáforas del reel de la esperanza de vida (27 de diciembre de 2026). Sin letras: los textos los pone Remotion
con Piazzolla y Chivo Mono, las del reel. Las fotos son de public/imagenes/, con su licencia en LICENCIAS.md."""
import json, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, shift
RAIZ = pathlib.Path(__file__).resolve().parents[2]; FO = RAIZ / "public/imagenes"; SALE = RAIZ / "out/esperanza-vida/metaforas/fondos"; W, H = 1080, 1920
_v = json.loads((RAIZ / "src/datos/esperanza-vida.json").read_text(encoding="utf-8"))["fin"]; CABA, CHACO = (math.floor(_v[k] + .5) for k in ("caba", "chaco")); FALTAN = CABA - CHACO
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
def sal(a, n): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(SALE / f"{n}.png"); print(n)
def arr(i): return np.asarray(i.convert("RGB"), np.float32) / 255
def ruido(w, h, oct_, sem):
    r = np.random.default_rng(sem); s = np.zeros((h, w), np.float32); a = 1.
    for o in oct_: s += np.asarray(Image.fromarray(r.random((max(2, h // o + 2), max(2, w // o + 2))).astype(np.float32)).resize((w, h), Image.BICUBIC)) * a; a *= .55
    return (s - s.min()) / (s.max() - s.min())
def mez(a, b, m): return a * (1 - m) + b * m
def rampa(y, *ps):
    """Degradé vertical entre colores: (altura, color)"""
    ys = [p[0] for p in ps]; cs = np.array([hexa(p[1]) for p in ps]); return np.stack([np.interp(y, ys, cs[:, k]) for k in range(3)], -1).astype(np.float32)
HP = 905  # el horizonte en la foto de la llanura, en píxeles
def campo(hor, x0=900, k=.78):
    """La llanura con el horizonte a esa altura: el pasto a escala y el cielo estirado. Devuelve la foto y su luz"""
    im = Image.open(FO / "llanura-pampeana.jpg").convert("RGB"); an = int(W / k); alto = int((H - hor) / k)
    abajo = im.crop((x0, HP - 120, x0 + an, min(2160, HP + alto))); y1 = hor - int(120 * k); abajo = abajo.resize((W, int(abajo.height * k)), Image.LANCZOS); cielo = im.crop((x0, 0, x0 + an, HP - 120)).resize((W, y1), Image.LANCZOS)
    s = Image.new("RGB", (W, H)); s.paste(cielo, (0, 0)); s.paste(abajo, (0, y1)); a = arr(s); a = mez(a, np.stack([gaussian_filter(a[..., i], 7) for i in range(3)], -1), .30); return a, a @ np.array([.3, .59, .11], np.float32)
def suelo(hor, l, sem=0):
    """Dónde hay tierra: debajo del horizonte, más los árboles oscuros que lo pasan"""
    m = np.clip((Y - hor) / 4 + .5, 0, 1); ar = np.clip((.42 - gaussian_filter(l, 1)) * 8, 0, 1) * (Y > hor - 92) * (Y <= hor + 4); return np.maximum(m, ar)
def grano(a, k=.022, sem=5): return a + (np.random.default_rng(sem).normal(size=(H, W, 1)) * k).astype(np.float32)
def pinta(a, poli, color, s=3, blur=0, alfa=1.):
    """Un polígono con borde suave"""
    m = Image.new("L", (W * s, H * s), 0); ImageDraw.Draw(m).polygon([(x * s, y * s) for x, y in poli], fill=255); m = np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255
    if blur: m = gaussian_filter(m, blur)
    m = (m * alfa)[..., None]; c = hexa(color) if isinstance(color, str) else color; return mez(a, c, m)

# ─── 1. La puerta ───────────────────────────────────────────────────────────────────────────────────────────────
def dia(hor, x0=900):
    a, l = campo(hor, x0); s = suelo(hor, l)[..., None]; n = gaussian_filter(l, 1.5); nub = np.clip((n - .52) * 1.7, 0, 1)
    c = rampa(Y, (0, "#0f4f8c"), (hor * .55, "#2a86c4"), (hor * .9, "#9fd3ec"), (hor, "#f3ead0")); cielo = mez(c, np.ones(3, np.float32), (nub * np.interp(Y, [0, hor * .5, hor], [.18, .42, .75]))[..., None])
    v = a * np.array([1.02, 1.05, .80], np.float32); v = (v - .5) * 1.02 + .5; v = v * 1.12 + np.array([.05, .05, 0], np.float32) * np.exp(-((Y - hor) / 160) ** 2)[..., None]; return mez(cielo, v, s), l
def madera(w, h, color, sem=2):
    r = ruido(w, h, (90, 26, 7), sem); vet = ruido(w, 4, (5, 2), sem)[0][None] * .5 + np.asarray(Image.fromarray(ruido(w, max(4, h // 30), (3, 2), sem + 1)).resize((w, h), Image.BICUBIC)) * .5; return hexa(color) * (.84 + .22 * vet + .10 * r)[..., None]
def hoja(w, h, color):
    """La hoja de la puerta, de frente, con sus cuatro paneles"""
    a = madera(w, h, color); y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for px, py, pw, ph in ((.13, .07, .32, .40), (.55, .07, .32, .40), (.13, .56, .32, .36), (.55, .56, .32, .36)):
        x0, y0, x1, y1 = px * w, py * h, (px + pw) * w, (py + ph) * h; d = np.minimum.reduce([x - x0, x1 - x, y - y0, y1 - y]); b = w * .035; m = (d > 0) & (d < b); lado = np.argmin(np.stack([x - x0, x1 - x, y - y0, y1 - y]), 0); luz = np.array([.62, 1.32, .55, 1.40], np.float32)[lado]; a = np.where(m[..., None], a * luz[..., None], a); a = np.where(((d >= b) & (d < b + 3))[..., None], a * .8, a)
    k = np.hypot(x - w * .92, (y - h * .52)); r = w * .042; a = np.where((k < r)[..., None], hexa("#f3c454") * np.clip(1.25 - .8 * np.hypot(x - w * .91, y - h * .515) / r, .4, 1.3)[..., None], a); return a
def deforma(a, img_, q):
    """Pega una imagen en un cuadrilátero (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda)"""
    h, w = img_.shape[:2]; A = []; B = []
    for (u, v), (x, y) in zip(((0, 0), (w, 0), (w, h), (0, h)), q): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    c = np.linalg.solve(np.array(A, float), np.array(B, float)); t = Image.fromarray((np.clip(img_, 0, 1) * 255).astype(np.uint8)).transform((W, H), Image.PERSPECTIVE, c, Image.BICUBIC); m = Image.new("L", (W * 3, H * 3), 0); ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in q], fill=255); m = np.asarray(m.resize((W, H), Image.LANCZOS), np.float32)[..., None] / 255; return mez(a, arr(t), m)
def puerta(a, x, base, h, color, dentro=None):
    """Una puerta abierta, parada sola en el campo. dentro: lo que se ve por el vano"""
    w = h * .47; g = h * .045; x0, x1, y0 = x - w / 2, x + w / 2, base - h
    a = pinta(a, [(x0 - g, base - 4), (x1 + g, base - 4), (x1 + g + h * .62, base + h * .13), (x0 + h * .50, base + h * .13)], "#0c1d10", blur=9, alfa=.55)
    if dentro is not None:
        m = ((X >= x0) & (X <= x1) & (Y >= y0) & (Y <= base))[..., None]; a = np.where(m, dentro, a); luz = np.array([1., .93, .70], np.float32); p = [(x0, base), (x1, base), (x1 + w * .50, base + h * .30), (x0 - w * .10, base + h * .30)]; m2 = Image.new("L", (W, H), 0); ImageDraw.Draw(m2).polygon(p, fill=255); m2 = gaussian_filter(np.asarray(m2, np.float32) / 255, 7) * np.clip(1 - (Y - base) / (h * .32), 0, 1); a = a + a * luz * (m2 * 1.35)[..., None]
    f = madera(W, 40, "#fbf6ea", 7); cw = "#fbf6ea"
    for p, k in (([(x0 - g, base), (x0 - g, y0 - g), (x0, y0), (x0, base)], .97), ([(x0 - g, y0 - g), (x1 + g, y0 - g), (x1, y0), (x0, y0)], 1.), ([(x1, base), (x1, y0), (x1 + g, y0 - g), (x1 + g, base)], .86)): a = pinta(a, p, hexa(cw) * k)
    e = h * .022; a = pinta(a, [(x0, y0), (x1, y0), (x1, y0 + e), (x0, y0 + e)], hexa(cw) * .62); a = pinta(a, [(x0, y0), (x0 + e, y0 + e), (x0 + e, base), (x0, base)], hexa(cw) * .7)
    s = hoja(300, 640, color) * np.linspace(1.08, .80, 300, dtype=np.float32)[None, :, None]; ax = x0 - w * .62; return deforma(a, s[:, ::-1], [(ax, y0 - h * .055), (x0 + 2, y0 + 2), (x0 + 2, base), (ax, base + h * .075)])
def puerta_a():
    a, l = dia(1120); g = rampa(Y, (900, "#ffb35a"), (1180, "#ffd98a"), (1330, "#fff4cf"), (1700, "#ffe6a6")); a = puerta(a, 610, 1690, 690, "#d8432b", g); sal(grano(a), "puerta-a")
def camino(a, l, pts, hasta, hor):
    """Un sendero que se aleja: se angosta hacia el horizonte y se corta en la parte `hasta` de su largo, medido en la pantalla"""
    P = np.array(pts, float); t = np.linspace(0, len(P) - 1, 900); c = np.stack([gaussian_filter(np.interp(t, range(len(P)), P[:, j]), 60, mode="nearest") for j in (0, 1)], 1); s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; s /= s[-1]; m = Image.new("L", (W * 2, H * 2), 0); d = ImageDraw.Draw(m)
    for (x, y), q in zip(c, s):
        if q <= hasta: r = ( 3.5 + 43 * ((y - hor) / 480) ** 1.05); d.ellipse([(x - r) * 2, (y - r * .34) * 2, (x + r) * 2, (y + r * .34) * 2], fill=255)
    m = gaussian_filter(np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255, 1.6); m = np.clip(m * 1.25 - .25 * ruido(W, H, (16, 6, 3), 4), 0, 1); tierra = hexa("#f0d3a0") * (.62 + .55 * gaussian_filter(l, 1.2))[..., None]; return mez(a, tierra, (m * .94)[..., None])
def puerta_b():
    hor = 960; a, l = dia(hor, 700); sol = np.exp(-(((X - 540) / 420) ** 2 + ((Y - hor + 10) / 120) ** 2)); a = a + np.array([.42, .30, .08], np.float32) * sol[..., None] * np.clip((hor + 150 - Y) / 150, 0, 1)[..., None]
    for x, f, col, esp in ((300, 1., "#1f6fb5", 1), (800, CHACO / CABA, "#d8432b", 1)): a = camino(a, l, [(x, 1432), (x, 1380), (x + 4, 1310), (x + 14, 1245), (x + 92, 1190), (x + 40, 1140), (x - 80, 1088), (x - 30, 1046), (x + 44, 1012), (x + 22, 984), (x, hor + 6)], f, hor)
    for x, col in ((300, "#1f6fb5"), (800, "#d8432b")): a = puerta(a, x, 1440, 250, col)
    sal(grano(a), "puerta-b")

# ─── 2. El día ──────────────────────────────────────────────────────────────────────────────────────────────────
def tarde(hor, sx, alto):
    a, l = campo(hor, 1500); s = suelo(hor, l)[..., None]; ls = gaussian_filter(l, (7, 4)); nub = np.clip((ls - .42) * 1.6, 0, 1); c = rampa(Y, (0, "#2b3f8f"), (hor * .35, "#8a5aa8"), (hor * .62, "#ef7d5e"), (hor * .86, "#ffb347"), (hor, "#ffe08a")); borde = np.clip((ls - gaussian_filter(l, 30)) * 3.2, -.5, .6)
    cielo = c * (.86 + .24 * nub)[..., None] + np.array([1., .55, .30], np.float32) * (np.clip(borde, 0, 1) * .55 * np.interp(Y, [0, hor * .4, hor], [.35, 1, .5]))[..., None] - np.array([.10, .12, .06], np.float32) * np.clip(-borde, 0, 1)[..., None]
    r = np.hypot(X - sx, Y - (hor - alto)); cielo = cielo + np.array([1., .72, .30], np.float32) * (np.exp(-(r / 210) ** 1.2) * .46)[..., None]; cielo = mez(cielo, hexa("#fff7d8"), np.clip((74 - r) / 2, 0, 1)[..., None])
    luz = np.exp(-((X - sx) / 330) ** 2) * np.clip(1.15 - (Y - hor) / 800, 0, 1); v = l[..., None] * np.array([1.35, .92, .40], np.float32) * .95 + np.array([.10, .035, .02], np.float32); v = v * (1 + .85 * luz)[..., None]; ar = np.clip((.42 - gaussian_filter(l, 1)) * 8, 0, 1)[..., None] * (Y < hor + 10)[..., None]; v = mez(v, hexa("#3a1a22"), ar); return mez(cielo, v, s), l
def noche(hor):
    a, l = campo(hor, 1500); s = suelo(hor, l)[..., None]; nub = np.clip((gaussian_filter(l, (7, 4)) - .42) * 1.5, 0, 1); c = rampa(Y, (0, "#0d1538"), (hor * .42, "#2a2a66"), (hor * .74, "#6d4482"), (hor * .92, "#c96a62"), (hor, "#f0a05c")); cielo = c * (.80 + .34 * nub)[..., None]; v = l[..., None] * np.array([.44, .32, .40], np.float32) + np.array([.02, .012, .04], np.float32); return mez(cielo, v, s), l
def dia_a(): a, l = tarde(1290, 700, 150); sal(grano(a), "dia-a")
def dia_b():
    t, _ = tarde(1150, 285, 150); n, _ = noche(1150); m = np.clip((X - 540) / 1.4 + .5, 0, 1)[..., None]; sal(grano(mez(t, n, m)), "dia-b")

# ─── 3. El álbum ────────────────────────────────────────────────────────────────────────────────────────────────
FOTOS = ["mar-del-plata", "cerro-fitz-roy", "cataratas-del-iguazu", "sierras-chicas", "aconcagua", "glaciar-perito-moreno", "quebrada-de-humahuaca", "buenos-aires-horizonte", "llanura-pampeana", "obelisco"]
def copia(n, w, h, sem):
    """La foto como copia vieja en papel: margen crema, color corrido y algo de desgaste"""
    im = Image.open(FO / f"{n}.jpg").convert("RGB"); r = max(w / im.width, h / im.height); im = im.resize((int(im.width * r) + 1, int(im.height * r) + 1), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; a = arr(im.crop((x, y, x + w, y + h))); g = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = mez(g, a, .80); a = a * np.array([.92, .84, .70], np.float32) + np.array([.10, .08, .09], np.float32); yy, xx = np.mgrid[0:h, 0:w]; a *= (1 - .22 * (((xx / w - .5) * 2) ** 2 + ((yy / h - .5) * 2) ** 2) / 2)[..., None]
    b = max(9, int(w * .045)); p = np.ones((h + 2 * b, w + 2 * b, 3), np.float32) * hexa("#f7eedb") * (.95 + .07 * ruido(w + 2 * b, h + 2 * b, (60, 5), sem))[..., None]; p[b:b + h, b:b + w] = a; return p + (np.random.default_rng(sem).normal(size=(*p.shape[:2], 1)) * .018).astype(np.float32)
def pega(a, p, cx, cy, giro=0., sombra=.55):
    im = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).convert("RGBA"); g = Image.new("RGBA", (im.width + 12, im.height + 12), (247, 238, 219, 0)); g.paste(im, (6, 6)); g = g.resize((g.width * 3, g.height * 3), Image.BICUBIC).rotate(giro, Image.BICUBIC, expand=True); im = g.resize((g.width // 3, g.height // 3), Image.LANCZOS); c = Image.new("RGBA", (W, H), (0, 0, 0, 0)); c.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2))); q = np.asarray(c, np.float32) / 255; m = q[..., 3:]; s = gaussian_filter(shift(m[..., 0], (9, 5), order=0), 9)[..., None]; a = a * (1 - sombra * s); return mez(a, q[..., :3], m)
def esquineros(a, cx, cy, w, h, giro, t=30, color="#d9c9a4"):
    c, s = math.cos(math.radians(-giro)), math.sin(math.radians(-giro)); g = lambda x, y: (cx + x * c - y * s, cy + x * s + y * c)
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = sx * w / 2, sy * h / 2; p = [g(x + sx * 4, y + sy * 4), g(x - sx * t, y + sy * 4), g(x + sx * 4, y - sy * t)]; a = pinta(a, [(u + 2, v + 4) for u, v in p], "#000000", s=2, blur=2, alfa=.4); a = pinta(a, p, color, s=2); a = pinta(a, [g(x - sx * (t - 7), y + sy * 1), g(x + sx * 1, y - sy * (t - 7)), g(x + sx * 1, y - sy * (t - 11)), g(x - sx * (t - 11), y + sy * 1)], "#a8946a", s=2, alfa=.7)
    return a
def carton(color, sem=9): return np.ones((H, W, 3), np.float32) * hexa(color) * (.86 + .13 * ruido(W, H, (300, 80), sem) + .16 * ruido(W, H, (4, 2), sem + 1))[..., None]
def album_a():
    a = carton("#24463c"); P = [("sierras-chicas", 170, 1090, 8, 330, 240), ("cerro-fitz-roy", 930, 1060, -9, 340, 250), ("glaciar-perito-moreno", 150, 1690, -7, 360, 260), ("buenos-aires-horizonte", 960, 1650, 7, 360, 250), ("aconcagua", 520, 1770, 3, 370, 260), ("cataratas-del-iguazu", 820, 1370, 5, 330, 330), ("quebrada-de-humahuaca", 230, 1400, -4, 370, 260), ("mar-del-plata", 540, 1230, -2, 440, 330)]
    for i, (n, x, y, g, w, h) in enumerate(P): a = pega(a, copia(n, w, h, i), x, y, g)
    sal(a, "album-a")
def album_b():
    a = carton("#24463c"); lomo = 500; d = np.abs(X - lomo); a = a * (1 - .62 * np.exp(-(d / 26) ** 2) - .22 * np.exp(-(d / 90) ** 2))[..., None] + .035 * np.exp(-((d - 62) / 26) ** 2)[..., None]
    r = np.random.default_rng(3); TODAS = FOTOS + ["anelo-estepa", "ruta-victoria-entre-rios"]; w, h = 164, 112
    for lado, x0 in ((0, 64), (1, 499)):
        for i, n in enumerate(TODAS):
            f, c = divmod(i, 2); cx, cy = x0 + 102 + c * 205, 655 + f * 151; hay = lado == 0 or i < len(TODAS) - FALTAN; g = float(r.uniform(-2.5, 2.5)) if hay else 0.
            if hay: a = pega(a, copia(n, w, h, i), cx, cy, g)
            else: a = pinta(a, [(cx - w / 2 - 8, cy - h / 2 - 8), (cx + w / 2 + 8, cy - h / 2 - 8), (cx + w / 2 + 8, cy + h / 2 + 8), (cx - w / 2 - 8, cy + h / 2 + 8)], "#1a352d", s=2, alfa=.85)
            a = esquineros(a, cx, cy, w + 16, h + 16, g, t=24)
    sal(a, "album-b")

# ─── 4. El telón ────────────────────────────────────────────────────────────────────────────────────────────────
def tela(w, h, sem, prieto=1.):
    """Terciopelo con pliegues: ondas de ancho desparejo que caen casi derecho"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); n = np.interp(x[0], np.linspace(0, w, 14), np.cumsum(np.random.default_rng(sem).uniform(.6, 1.5, 14))).astype(np.float32); f = n * 2 * np.pi * w / 620 * prieto / 1.05; onda = ruido(w, h, (420, 160), sem) * 1.5; t = f[None] + onda * (.35 + .65 * y / h); z = np.sin(t) + .32 * np.sin(2.3 * t + 1.1) + .12 * np.sin(5.1 * t); p = np.cos(t) + .5 * np.cos(2.3 * t + 1.1); br = np.clip(.42 + .30 * z + .20 * p, .02, 1.3)
    c = np.stack([np.interp(br, [0, .3, .65, 1, 1.3], v) for v in ([.07, .33, .64, .86, 1.], [.005, .02, .055, .15, .36], [.02, .04, .07, .12, .28])], -1).astype(np.float32); pelo = np.random.default_rng(sem).normal(size=(h, w)).astype(np.float32); return c * (1 + .05 * gaussian_filter(pelo, (1.6, .5)) / .4)[..., None]
def fleco(a, x0, x1, y, sem=1):
    r = np.random.default_rng(sem); y0 = int(y); g = hexa("#e9b13f"); a[y0 - 26:y0 - 6, x0:x1] = g * (.75 + .3 * np.sin(np.arange(x0, x1) * .55))[None, :, None]; l = (34 + r.integers(-3, 5, x1 - x0)); s = (.55 + .5 * np.abs(np.sin(np.arange(x0, x1) * .9 + r.normal(0, .3, x1 - x0))))
    for i, x in enumerate(range(x0, x1)): a[y0 - 6:min(H, y0 + l[i]), x] = g * s[i] * np.linspace(1.05, .7, min(H, y0 + l[i]) - y0 + 6, dtype=np.float32)[:, None]
    return a
def tablas(a, x0, x1, y, foco):
    h = H - y; yy = np.arange(h, dtype=np.float32); xx = np.arange(x0, x1, dtype=np.float32); q = (xx[None] - (x0 + x1) / 2) / (1 + yy[:, None] / 260); t = np.floor(q / 46); b = (.8 + .3 * (np.sin(t * 12.9) * 43758 % 1)) * np.where(np.abs(q / 46 - t) < .035, .4, 1); l = np.exp(-(((xx[None] - foco[0]) / foco[1]) ** 2 + ((yy[:, None] + y - foco[2]) / foco[3]) ** 2)); a[y:, x0:x1] = hexa("#7a4522") * (b * (.22 + foco[4] * l))[..., None]; return a
def telon_a():
    a = tela(W, H, 4); luz = np.exp(-(((X - 470) / 560) ** 2 + ((Y - 640) / 620) ** 2)); a = a * (.42 + .78 * luz)[..., None]; a = tablas(a, 0, W, 1700, (540, 520, 1710, 150, 1.5)); b = np.exp(-((Y - 1697) / 16) ** 2); a = a + np.array([1., .80, .42], np.float32) * (b * .9 * np.exp(-((X - 540) / 520) ** 2))[..., None]; m = a[:1660].copy(); a = fleco(a, 0, W, 1650); a[1690:1700] *= .8; sal(grano(a, .012), "telon-a")
def telon_b():
    piso = 1420; a = np.zeros((H, W, 3), np.float32); f = Image.open(FO / "cerro-fitz-roy.jpg").convert("RGB").crop((900, 0, 2196, 2160)).resize((540, 900), Image.LANCZOS); a[piso - 900:piso, 0:540] = arr(f); a[piso - 900:piso, 540:] = arr(f)
    a = tablas(a, 0, W, piso, (270, 330, piso + 60, 230, 1.7))
    t = tela(W, H, 4); sombra = .80 + .2 * np.clip((Y - 200) / 700, 0, 1); borde = 150 - 80 * np.sin(np.clip((Y - 560) / 860, 0, 1) * np.pi) * .9; izq = np.clip((borde - X) / 1.5 + .5, 0, 1) * (Y < piso + 26); vano = 34 + 22 * np.clip((Y - 560) / 860, 0, 1); der = np.clip((np.abs(X - 800) - vano) / 1.5 + .5, 0, 1) * (X >= 540) * (Y < piso + 26); de2 = np.clip((X - (540 - borde * .72)) / 1.5 + .5, 0, 1) * (X < 540) * (Y < piso + 26)
    for m, k in ((izq, .75), (de2, .7), (der, .62)): so = gaussian_filter(m.astype(np.float32), 16); a = a * (1 - .5 * so * (1 - m))[..., None]; a = mez(a, t * k, m[..., None])
    c = np.clip((660 + 44 * np.abs(np.sin(X / 172)) - Y) / 1.5 + .5, 0, 1); a = a * (1 - .5 * gaussian_filter(np.roll(c, 18, 0), 14) * (1 - c))[..., None]; a = mez(a, tela(W, H, 9, 1.25) * .60, c[..., None]); f = np.abs(Y - (664 + 44 * np.abs(np.sin(X / 172)))); a = np.where((f < 9)[..., None], hexa("#e9b13f") * (.8 + .3 * np.sin(X * .6))[..., None], a); a = a + np.array([1., .8, .42], np.float32) * (np.exp(-((Y - piso - 27) / 7) ** 2) * (X > 540) * .55)[..., None]; a[:, 536:544] *= .25; sal(grano(a, .012), "telon-b")
if __name__ == "__main__":
    for n in sys.argv[1:]: globals()[n]()
