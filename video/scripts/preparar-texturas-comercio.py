"""Texturas de los afiches de comercio exterior (20 de diciembre de 2026, pedido del autor: "estilo Vox con texturas").

Todo sale de cuentas con semilla fija: ninguna imagen de las cuentas de referencia entra a un video de Datina.
Uso, desde video/:  python scripts/preparar-texturas-comercio.py
Escribe en public/texturas/: plastico.png (film, solo los brillos), papel.png (hoja arrugada, para multiplicar),
tela.png (pliegues de bandera, para multiplicar), gasto.png (máscara de letra gastada), petroleo.jpg, oro.jpg,
porotos.jpg y kraft.jpg.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SALIDA = Path(__file__).resolve().parent.parent / "public" / "texturas"
W, H = 1080, 1920
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


def ruido(rng, sx, sy=None, ang=0.0, w=W, h=H):
    """Ruido suave de media 0 y desvío 1, estirado en la dirección `ang` (grados)."""
    sy = sx if sy is None else sy
    d = int(np.hypot(w, h)) + 8
    n = rng.standard_normal((d, d)).astype(np.float32)
    n = nd.gaussian_filter(n, (sy, sx), mode="wrap")
    if ang:
        n = nd.rotate(n, ang, reshape=False, order=1, mode="wrap")
    y0, x0 = (d - h) // 2, (d - w) // 2
    n = n[y0:y0 + h, x0:x0 + w]
    return (n - n.mean()) / n.std()


def suave(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def guardar(nombre, a, modo=None):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), modo) if modo else Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    im.save(SALIDA / nombre, **({"quality": 90} if nombre.endswith("jpg") else {"optimize": True}))
    print(nombre, (SALIDA / nombre).stat().st_size // 1024, "KB")


def pliegues(rng, n, radio):
    """Altura de una hoja arrugada: dobleces rectos, cada uno con su zona."""
    alt = np.zeros((H // 2, W // 2), np.float32)
    y, x = np.mgrid[0:H // 2, 0:W // 2].astype(np.float32)
    for _ in range(n):
        cx, cy, a = rng.uniform(0, W / 2), rng.uniform(0, H / 2), rng.uniform(0, np.pi)
        r = radio * rng.uniform(0.5, 1.6)
        d = (x - cx) * np.cos(a) + (y - cy) * np.sin(a)
        l = -(x - cx) * np.sin(a) + (y - cy) * np.cos(a)
        alt += rng.choice([-1, 1]) * rng.uniform(0.4, 1) * np.maximum(0, r - np.abs(d)) * np.exp(-((l / (r * 1.7)) ** 2))
    return nd.zoom(alt, 2, order=1)


def luz(alt, ang=-50):
    gy, gx = np.gradient(nd.gaussian_filter(alt, 0.8))
    a = np.deg2rad(ang)
    return gx * np.cos(a) + gy * np.sin(a)


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(1810)

    # Film: arrugas finas tensas en tres direcciones, cada una en su zona, más reflejos anchos
    brillo = np.zeros((H, W), np.float32)
    for ang, largo, fino, fuerza in ((24, 260, 2.2, 1.0), (33, 340, 5.0, 0.9), (-38, 240, 2.6, 0.75), (12, 300, 9.0, 0.55), (-62, 200, 3.4, 0.5)):
        n = ruido(rng, largo, fino, ang)
        filo = np.exp(-((n / 0.085) ** 2)) * suave(0.0, 1.3, ruido(rng, 150, 70, ang))
        brillo += fuerza * filo * (0.55 + 0.45 * suave(-1, 1, ruido(rng, 60, 12, ang)))
    ancho = suave(1.15, 2.6, ruido(rng, 300, 26, 28)) * 0.5 + suave(1.2, 2.8, ruido(rng, 260, 34, -35)) * 0.35
    a = np.clip(nd.gaussian_filter(brillo, 0.7) * 0.85 + nd.gaussian_filter(brillo, 5) * 0.4 + ancho, 0, 1)
    guardar("plastico.png", np.dstack([np.full((H, W, 3), 255.0), a * 255]), "RGBA")

    # Hoja arrugada: gris cerca del blanco, para multiplicar
    s = luz(pliegues(rng, 150, 130)) + 0.5 * luz(pliegues(rng, 260, 45))
    s = s / s.std()
    guardar("papel.png", 226 + 15 * np.tanh(s / 1.6) + 2.6 * ruido(rng, 0.7) + 3 * ruido(rng, 160))

    # Tela: pliegues largos y trama
    onda = np.sin((X * 0.0125 + Y * 0.0026 + 1.1 * ruido(rng, 170)) * 2.0) * 0.65 + np.sin(X * 0.034 - Y * 0.006 + 1.3 * ruido(rng, 120)) * 0.3
    trama = 2.4 * np.sin(X * np.pi / 1.5) * np.sin(Y * np.pi / 1.5) + 2.0 * ruido(rng, 5, 0.6) + 2.0 * ruido(rng, 0.6, 5)
    guardar("tela.png", 205 + 46 * nd.gaussian_filter(onda, 2) + trama)

    # Letra gastada: blanco donde hay tinta
    falta = suave(1.75, 2.3, ruido(rng, 1.5) + 0.75 * ruido(rng, 34)) + 0.8 * suave(2.1, 2.6, ruido(rng, 26, 0.9, 8) + 0.5 * ruido(rng, 70))
    m = np.clip(1 - falta, 0, 1)
    guardar("gasto.png", np.dstack([np.full((H, W, 3), 255.0), m * 255]), "RGBA")

    # Petróleo: líquido negro con reflejos
    alt = ruido(rng, 70) * 30 + ruido(rng, 190, 60, 20) * 45
    alt = nd.map_coordinates(alt, [Y + 40 * ruido(rng, 120), X + 60 * ruido(rng, 140)], order=1, mode="reflect")
    l = luz(alt); l /= l.std()
    esp = np.exp(-((l - 1.5) / 0.22) ** 2) * 0.9 + np.exp(-((l + 1.1) / 0.5) ** 2) * 0.18
    base = np.array([17, 18, 22]); frio = np.array([176, 196, 214])
    guardar("petroleo.jpg", base + esp[..., None] * frio + 1.5 * ruido(rng, 0.6)[..., None])

    # Oro: lámina arrugada
    s = luz(pliegues(rng, 260, 90)) + 0.7 * luz(pliegues(rng, 420, 34)); s /= s.std()
    t = np.clip(0.48 + 0.23 * s, 0, 1)[..., None]
    osc, med, cla = (np.array(c, float) for c in ((112, 70, 8), (222, 160, 32), (255, 240, 178)))
    guardar("oro.jpg", np.where(t < 0.5, osc + (med - osc) * t * 2, med + (cla - med) * (t - 0.5) * 2) + 3 * ruido(rng, 0.7)[..., None])

    # Kraft
    f = 5 * ruido(rng, 9, 0.8, 5) + 5 * ruido(rng, 0.8, 8, 12) + 4 * ruido(rng, 0.7) + 5 * ruido(rng, 130)
    guardar("kraft.jpg", np.array([196, 158, 112]) + f[..., None] * np.array([1, 0.95, 0.85]))

    # Porotos de soja amontonados: elipsoides con su luz, su sombra y su marca
    im = np.zeros((H, W, 3), np.float32) + np.array([46, 30, 14])
    for capa, (cant, osc) in enumerate(((700, 0.5), (700, 0.76), (620, 1.0))):
        for _ in range(cant):
            cx, cy, a = rng.uniform(-30, W + 30), rng.uniform(-30, H + 30), rng.uniform(0, np.pi)
            ra = rng.uniform(40, 48); rb = ra * rng.uniform(0.8, 0.93); R = int(ra * 1.5)
            x0, x1, y0, y1 = max(0, int(cx) - R), min(W, int(cx) + R), max(0, int(cy) - R), min(H, int(cy) + R)
            if x1 <= x0 or y1 <= y0: continue
            xx, yy = X[y0:y1, x0:x1] - cx, Y[y0:y1, x0:x1] - cy
            u, v = (xx * np.cos(a) + yy * np.sin(a)) / ra, (-xx * np.sin(a) + yy * np.cos(a)) / rb
            r2 = u * u + v * v
            zona = im[y0:y1, x0:x1]
            somb = np.exp(-np.maximum(0, np.sqrt(((xx - 7) / ra) ** 2 + ((yy - 10) / rb) ** 2) - 0.86) * 8)[..., None]
            zona *= 1 - 0.5 * np.clip(somb, 0, 1)
            z = np.sqrt(np.clip(1 - r2, 0, 1))
            nx, ny = u * np.cos(a) - v * np.sin(a), u * np.sin(a) + v * np.cos(a)
            dif = np.clip(-0.42 * nx - 0.55 * ny + 0.72 * z, 0, 1)
            color = np.array([226, 190, 118]) * rng.uniform(0.9, 1.07) * np.array([1, rng.uniform(0.96, 1.02), rng.uniform(0.86, 1.04)])
            c = color * (0.3 + 0.78 * dif)[..., None] + 70 * (np.clip(-0.36 * nx - 0.46 * ny + 0.81 * z, 0, 1) ** 26)[..., None]
            hx, hy = rng.uniform(-0.5, 0.5), rng.uniform(0.25, 0.7)
            marca = np.exp(-(((u - hx) / 0.2) ** 2 + ((v - hy) / 0.065) ** 2) ** 2)[..., None]
            c = c * (1 - 0.62 * marca)
            borde = np.clip((1 - np.sqrt(r2)) * ra / 1.4, 0, 1)[..., None]
            zona[:] = zona * (1 - borde) + c * osc * borde
    guardar("porotos.jpg", im + 2 * ruido(rng, 0.7)[..., None])


main()
