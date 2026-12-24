"""Los materiales de las opciones para reemplazar los lápices del sueldo docente (public/collage/opciones/): la birome
transparente (el cuerpo, la tinta y los brillos por separado, para que la tinta baje), la hoja de cuaderno, el grano de la
tiza y el papel del recibo. Azar con semilla. python scripts/texturas-opciones-docentes.py, desde video/."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SALE = Path(__file__).resolve().parent.parent / "public/collage/opciones"
SALE.mkdir(parents=True, exist_ok=True)


def ruido(h, w, sy, sx, s):
    n = gaussian_filter(np.random.default_rng(s).standard_normal((h, w)), (sy, sx), mode="wrap")
    return n / n.std()


def rgb(h):
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)


def g(x, c, a):
    return np.exp(-(((x - c) / a) ** 2))


def guardar(n, col, al=None):
    a = np.clip(col, 0, 255)
    if al is not None:
        a = np.dstack([a, np.clip(al, 0, 1) * 255])
    Image.fromarray(a.astype(np.uint8)).save(SALE / n, **({"quality": 90} if n.endswith("jpg") else {"optimize": True}))
    print(n, a.shape)


# ---------- la birome acostada, la punta a la izquierda: 1200 x 170. La tinta va de x=190 a x=1130
W, H, K = 1200, 170, 2
Y, X = np.mgrid[0 : H * K, 0 : W * K] / K
v = Y / H
P0, C0, B0, B1 = 14, 74, 176, 1150  # bolilla, cono, cuerpo, tapón
# el perfil: medio alto en cada x
medio = np.interp(X, [P0, P0 + 9, 30, 34, C0, C0 + 2, B0, B0 + 3, B1, B1 + 4, W - 16, W - 4], [0.012, 0.03, 0.042, 0.075, 0.125, 0.165, 0.30, 0.44, 0.44, 0.42, 0.42, 0.33])
adentro = np.clip((medio * H - np.abs(Y - H / 2)) * 1.2 + 0.5, 0, 1) * (X > P0) * (X < W - 4)
r = (v - 0.5) / medio
col, al = np.zeros((H * K, W * K, 3)), np.zeros((H * K, W * K))
# el cuerpo: plástico transparente de seis lados
cuerpo = (X >= B0) & (X < B1)
luz = 0.10 + 0.55 * g(np.abs(r), 1, 0.07) + 0.16 * (r < -0.5) + 0.07 * (r > 0.5) + 0.30 * g(r, -0.5, 0.025) + 0.22 * g(r, 0.5, 0.02)
col[cuerpo] = rgb("#e9f1f5")
al = np.where(cuerpo, luz + 0.10, al)
oscuro = g(r, 0.93, 0.05) * 0.7 + g(r, -0.96, 0.03) * 0.35 + g(r, 0.54, 0.02) * 0.4
col = np.where(cuerpo[..., None], col * (1 - oscuro[..., None] * 0.75), col)
# el tubo de adentro, vacío
tubo = cuerpo & (np.abs(v - 0.5) < 0.135)
rt = (v - 0.5) / 0.135
col = np.where(tubo[..., None], rgb("#dfe8ec") * (0.80 + 0.25 * g(rt, -0.45, 0.25) - 0.35 * g(np.abs(rt), 1, 0.10))[..., None], col)
al = np.where(tubo, 0.62, al)
# el cono de plástico azul, la punta de metal y el tapón
az = rgb("#1b3fa8")
cono = (X >= C0) & (X < B0)
lz = 0.75 + 0.55 * g(r, -0.45, 0.22) - 0.45 * np.clip(r - 0.2, 0, 1) + 0.25 * g(r, 0.72, 0.08)
col = np.where(cono[..., None], az * lz[..., None] + 90 * g(r, -0.45, 0.10)[..., None], col)
al = np.where(cono, 1, al)
met = X < C0
lm = 0.55 + 0.75 * g(r, -0.35, 0.28) - 0.3 * np.clip(r, 0, 1) + 0.25 * g(r, 0.75, 0.12) - 0.25 * g(X, 32, 2)
col = np.where(met[..., None], rgb("#cfa75c") * lm[..., None], col)
al = np.where(met, 1, al)
tap = X >= B1
col = np.where(tap[..., None], az * (0.8 + 0.5 * g(r, -0.5, 0.2) - 0.4 * np.clip(r, 0, 1) - 0.4 * g(X, B1 + 5, 3))[..., None], col)
al = np.where(tap, 1, al)
al = al * adentro


def chico(a):
    return np.asarray(Image.fromarray(a.astype(np.float32)).resize((W, H), Image.LANCZOS), float)


guardar("birome.png", np.dstack([chico(col[..., i]) for i in range(3)]), chico(al))
# la tinta: se recorta al largo que haga falta
for n, c in (("azul", "#0f2a86"), ("roja", "#a5121c")):
    t = (np.abs(v - 0.5) < 0.108) & (X >= B0 - 2) & (X < B1)
    q = (v - 0.5) / 0.108
    lt = 0.85 + 0.6 * g(q, -0.5, 0.2) - 0.35 * np.clip(q, 0, 1)
    ct = rgb(c) * lt[..., None] + 60 * g(q, -0.52, 0.10)[..., None]
    guardar(f"tinta-{n}.png", np.dstack([chico(ct[..., i]) for i in range(3)]), chico(t * 1.0))
# el brillo de encima, que cruza la tinta: es lo que la mete adentro del plástico
b = cuerpo * adentro * (0.55 * g(r, -0.53, 0.035) + 0.30 * g(r, -0.30, 0.10) * (0.6 + 0.4 * np.sin(X / 70)) + 0.35 * g(r, 0.52, 0.02) + 0.10)
guardar("birome-brillo.png", np.ones((H, W, 3)) * 255, chico(b))

# ---------- la hoja de cuaderno, a sangre
h, w = 1920, 1080
hoja = rgb("#f6f1e2") * (1 + 0.010 * ruido(h, w, 60, 60, 1) + 0.012 * ruido(h, w, 0.8, 0.8, 2) + 0.012 * ruido(h, w, 2, 9, 3))[..., None]
for y in range(96, h, 62):
    k = 0.42 + 0.10 * ruido(3, w, 1, 30, y)[..., None]
    hoja[y : y + 3] = hoja[y : y + 3] * (1 - k) + rgb("#6fa3d0") * k
hoja[:, 40:44] = hoja[:, 40:44] * 0.4 + rgb("#d5454d") * 0.6
guardar("hoja.jpg", hoja)
# ---------- el grano de la tiza (lo opaco se ve): los huecos del pizarrón que la tiza no llena
n = 0.8 * ruido(1400, 1400, 1.3, 1.3, 11) + 0.5 * ruido(1400, 1400, 0.7, 5, 12) + 0.45 * ruido(1400, 1400, 30, 30, 13)
guardar("tiza.png", np.zeros((1400, 1400, 3)), np.clip((n + 0.95) * 0.9, 0.05, 0.96))
# ---------- el papel del recibo
rec = rgb("#f4f1e8") * (1 + 0.012 * ruido(1400, 1000, 80, 80, 21) + 0.010 * ruido(1400, 1000, 0.8, 0.8, 22) + 0.02 * g(np.arange(1400)[:, None] * np.ones(1000), 700, 5))[..., None]
guardar("papel.jpg", rec)
