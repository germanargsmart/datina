"""La birome tipo Bic de DocentesRecibo (public/collage/recibo/): capuchón, cuerpo transparente que se estira y tapón, por
color de tinta (azul, negra, roja y verde). Acostada, el capuchón a la derecha. Azar con semilla.
python scripts/texturas-recibo.py, desde video/."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SALE = Path(__file__).resolve().parent.parent / "public/collage/recibo"
SALE.mkdir(parents=True, exist_ok=True)
K, H = 3, 200  # se dibuja al triple y se achica


def rgb(h):
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)


def g(x, c, a):
    return np.exp(-(((x - c) / a) ** 2))


def s(x, a, b):  # paso suave de 0 a 1 entre a y b
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def malla(w):
    Y, X = np.mgrid[0 : H * K, 0 : w * K] / K
    return X, Y - H / 2


def guardar(n, col, al):
    w = col.shape[1] // K
    pre = np.dstack([col * al[..., None], al * 255]).astype(np.float32)
    ch = [np.asarray(Image.fromarray(pre[..., i]).resize((w, H), Image.BOX), float) for i in range(4)]
    a = np.clip(ch[3], 0, 255)
    out = np.dstack([np.clip(c / np.maximum(a / 255, 1e-4), 0, 255) for c in ch[:3]] + [a])
    Image.fromarray(out.astype(np.uint8)).save(SALE / n, optimize=True)
    print(n, (w, H))


COLORES = {"azul": ("#1a3fb0", "#10277e"), "negra": ("#24262c", "#14151a"), "roja": ("#cf1f2b", "#a3101b"), "verde": ("#12834f", "#0b5f38")}
R = 78  # medio ancho del cuerpo
for n, (plast, tinta) in COLORES.items():
    P, T = rgb(plast), rgb(tinta)

    # el cuerpo: poliestireno transparente de seis lados. Tres caras a la vista, con los dos filos que brillan
    X, y = malla(60)
    r = y / R
    dentro = np.clip((R - np.abs(y)) * 1.5 + 0.5, 0, 1)
    vidrio = 0.20 + 0.10 * (r < -0.5) + 0.05 * (r > 0.5) + 0.55 * g(np.abs(r), 0.985, 0.05) + 0.62 * g(r, -0.50, 0.030) + 0.48 * g(r, 0.50, 0.026) + 0.50 * g(r, -0.80, 0.07) + 0.20 * g(r, 0.78, 0.05)
    tono = 1 - 0.55 * g(r, 0.92, 0.06) - 0.32 * g(r, -0.93, 0.045) - 0.45 * g(r, 0.56, 0.03) - 0.30 * g(r, -0.44, 0.03)
    col = np.ones((*r.shape, 3)) * np.array([240, 246, 250.0]) * tono[..., None]
    al = np.clip(vidrio, 0, 1)
    # el tubo de tinta, aumentado por el plástico, y el reflejo del tubo en las caras de los costados
    lad = 0.42 * (g(r, -0.66, 0.05) + g(r, 0.68, 0.055))
    col = col * (1 - lad[..., None]) + T * lad[..., None]
    al = np.maximum(al, lad * 0.9)
    q = r / 0.36
    pared = s(1.18 - np.abs(q), 0, 0.10)
    col = col * (1 - pared[..., None]) + np.array([222, 231, 238.0]) * (0.92 - 0.25 * g(np.abs(q), 1.1, 0.08))[..., None] * pared[..., None]
    al = np.maximum(al, pared * 0.85)
    den = s(1.0 - np.abs(q), 0, 0.08)
    ct = T * (0.86 + 0.40 * g(q, -0.42, 0.28) - 0.30 * np.clip(q, 0, 1))[..., None] + 120 * g(q, -0.46, 0.10)[..., None]
    col = col * (1 - den[..., None]) + ct * den[..., None]
    al = np.maximum(al, den)
    guardar(f"bic-cuerpo-{n}.png", col, al * dentro)

    # el tapón del fondo, chico y del color de la tinta
    X, y = malla(34)
    med = R * np.where(X < 10, 0.80 * np.sqrt(np.clip(1 - ((10 - X) / 11) ** 2, 0.2, 1)), 0.86)
    r = y / med
    lz = 0.82 + 0.55 * g(r, -0.5, 0.22) - 0.42 * np.clip(r, 0, 1) - 0.35 * g(X, 32, 4)
    guardar(f"bic-tapon-{n}.png", P * lz[..., None] + 80 * g(r, -0.52, 0.09)[..., None], np.clip((med - np.abs(y)) * 1.5 + 0.5, 0, 1))

    # el capuchón: abraza el cuerpo, se afina hacia la punta y termina redondeado, con el clip al frente
    w = 830
    X, y = malla(w)
    med = np.interp(X, [0, 5, 26, 30, 560, w], [88, 93, 93, 89, 80, 62])
    fin = w - 6 - 46
    med = med * np.sqrt(np.clip(1 - (np.clip(X - fin, 0, None) / 46) ** 2, 0, 1))
    r = y / np.maximum(med, 1)
    fuera = np.clip((med - np.abs(y)) * 1.5 + 0.5, 0, 1)
    lz = 0.80 + 0.42 * g(r, -0.55, 0.25) - 0.50 * np.clip(r - 0.1, 0, 1) ** 1.2 + 0.16 * g(r, 0.86, 0.07) - 0.30 * g(r, -1.0, 0.10)
    lz -= 0.28 * g(X, 30, 3) - 0.16 * g(X, 9, 5)
    col = P * lz[..., None] + 105 * (g(r, -0.60, 0.085) * s(X, 34, 60) * (1 - s(X, fin - 20, fin + 25)))[..., None]
    # el clip: una lengüeta que nace en la punta y baja hasta un tercio del cuerpo del capuchón, con su sombra
    a, b = 190, w - 34
    an = np.interp(X, [a, a + 60, b], [25, 24, 30])
    pun = np.sqrt(np.clip(1 - (np.clip(a + 24 - X, 0, 24) / 24.5) ** 2, 0, 1)) * (X > a - 1) * (X < b)
    cl = np.clip((an * pun - np.abs(y)) * 1.5 + 0.5, 0, 1) * (X > a)
    som = gaussian_filter(np.roll(cl, (9 * K, -7 * K), (0, 1)), 6 * K) * 0.55
    col = col * (1 - som[..., None])
    c = y / np.maximum(an, 1)
    lc = 1.02 + 0.32 * g(c, -0.62, 0.22) - 0.34 * s(c, 0.45, 1.0) + 0.10 * g(X, a + 22, 16)
    cc = P * lc[..., None] + 95 * g(c, -0.66, 0.13)[..., None]
    col = col * (1 - cl[..., None]) + cc * cl[..., None]
    guardar(f"bic-capuchon-{n}.png", col, fuera)

# ---------- el papel del recibo
rec = []
for sy, sx, k, sem in ((80, 80, 0.012, 21), (0.8, 0.8, 0.010, 22)):
    r = gaussian_filter(np.random.default_rng(sem).standard_normal((1400, 1000)), (sy, sx), mode="wrap")
    rec.append(k * r / r.std())
Image.fromarray(np.clip(rgb("#f4f1e8") * (1 + sum(rec))[..., None], 0, 255).astype(np.uint8)).save(SALE / "papel.jpg", quality=90)
