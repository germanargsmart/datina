# Los golpes de los dos ganchos de prueba del reel de homicidios: dónde y en qué cuadro cae cada uno (golpes.json) y su sonido,
# fabricado con ruido y tonos, sin archivos de terceros. Uso, desde video/: python scripts/golpes-homicidios.py
import json
import wave
from pathlib import Path

import numpy as np

SR, FPS, CUADROS = 48000, 30, 340
rng = np.random.default_rng(2025)
datos = json.loads(Path("src/datos/homicidios.json").read_text(encoding="utf-8"))
tasa = {s["anio"]: s["tasa"] for s in datos["serie"]}
palabras = json.loads(Path("src/datos/homicidios-40s-grave-palabras-final.json").read_text(encoding="utf-8"))["palabras"]


def cuadro(i, texto, cual="inicioMs"):
    assert palabras[i]["texto"].startswith(texto), (i, palabras[i])
    return round(palabras[i][cual] * FPS / 1000)


M = {
    "mas": cuadro(3, "más"), "seguro": cuadro(4, "seguro"), "que": cuadro(5, "que"), "anios": cuadro(8, "años", "finMs"),
    "homicidios": cuadro(10, "homicidios"), "si": cuadro(11, "sí"), "a2000": cuadro(13, "2000"), "hubo": cuadro(14, "hubo"),
    "siete": cuadro(15, "7,6"), "habitantes": cuadro(19, "habitantes"), "en2025": cuadro(20, "En"), "a2025": cuadro(21, "2025"),
    "tres": cuadro(22, "3,6"), "menos": cuadro(23, "menos"),
}


# Diez golpes por cada víctima cada 100.000 habitantes, separados entre sí, en un vidrio de 890 x 860
def tirar(n, desde, hasta):
    pts, d = [], 78.0
    while len(pts) < n:
        for _ in range(4000):
            p = rng.uniform([35, 35], [855, 825])
            if all(np.hypot(*(p - q)) > d for q in pts):
                pts.append(p)
                break
        else:
            d *= 0.93
    f = np.sort(np.round(np.linspace(desde, hasta, n) + rng.uniform(-0.8, 0.8, n)).astype(int))
    return [{"x": round(float(p[0]), 1), "y": round(float(p[1]), 1), "f": int(c)} for p, c in zip(pts, f)]


G0 = tirar(round(tasa[datos["inicio"]] * 10), M["hubo"], M["habitantes"] - 6)
G1 = tirar(round(tasa[datos["anio"]] * 10), M["a2025"] + 2, M["tres"] - 3)
Path("src/videos/homicidios/ganchos/golpes.json").write_text(json.dumps({"marcas": M, "antes": G0, "ahora": G1}) + "\n", encoding="utf-8", newline="\n")


def env(n, tau, ataque=0.001):
    t = np.arange(n) / SR
    return np.minimum(1, t / ataque) * np.exp(-t / tau)


def ruido(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    x = np.fft.irfft(X, n)
    return x / np.abs(x).max()


def grave(dur=0.5, f0=110, f1=42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fase = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / 0.05)) / SR
    return np.tanh(2.2 * np.sin(fase) * env(n, 0.13)) + 0.5 * ruido(n, 80, 2500) * env(n, 0.03)


def tintineo(dur, cuantos, desde=2200, hasta=8500):
    n = int(dur * SR)
    out = np.zeros(n)
    for _ in range(cuantos):
        i = int(rng.beta(1.1, 3) * n * 0.8)
        m = n - i
        t = np.arange(m) / SR
        out[i:] += rng.uniform(0.1, 0.5) * np.sin(2 * np.pi * rng.uniform(desde, hasta) * t) * env(m, rng.uniform(0.02, 0.1))
    return out / max(1, np.abs(out).max())


def grieta(fuerte=1.0):
    n = int(0.3 * SR)
    return fuerte * (0.9 * ruido(n, 1500, 12000) * env(n, 0.018) + 0.4 * tintineo(0.3, 9) + 0.35 * ruido(n, 150, 900) * env(n, 0.03))


def rotura():
    n = int(1.2 * SR)
    a = 0.9 * ruido(n, 900, 13000) * env(n, 0.09) + 0.9 * tintineo(1.2, 90)
    g = grave(0.6)
    a[: len(g)] += g
    return a


def desgarro(dur=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    grano = np.repeat(rng.uniform(0.15, 1, n // 190 + 1), 190)[:n]
    return ruido(n, 700, 9000) * grano * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.6


def pista(eventos, archivo):
    x = np.zeros(int(CUADROS / FPS * SR))
    for f, s, v in eventos:
        i = int(f / FPS * SR)
        s = s[: len(x) - i]
        x[i : i + len(s)] += v * s
    x = np.tanh(x * 0.9) * 0.8
    with wave.open(archivo, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    print(archivo, "pico", round(float(np.abs(x).max()), 2))


rompe = M["anios"] + 2
fin = (M["menos"], grave(0.6, 130, 38), 0.95)
vidrio = [
    (3, grieta(), 0.35), (M["mas"], grave(), 0.45), (M["mas"], grieta(), 0.4), (M["seguro"], grave(), 0.75), (M["seguro"], grieta(1.2), 0.7),
    (rompe, rotura(), 0.95), (M["siete"], grave(), 0.6), (M["tres"], grave(), 0.8), fin,
] + [(g["f"], grieta(float(rng.uniform(0.6, 1))), 0.16) for g in G0 + G1]
papel = [
    (0, grave(0.3), 0.3), (M["mas"], grave(), 0.6), (M["seguro"], grave(), 0.8), (M["que"], grave(0.3), 0.4), (rompe, desgarro(0.5), 0.8),
    (rompe, grave(), 0.35), (M["homicidios"], grave(0.3), 0.4), (M["si"], grave(), 0.6), (M["siete"], grave(), 0.85),
    (M["tres"] - 10, desgarro(0.42), 0.95), (M["tres"], grave(), 0.6), fin,
]
salida = Path("out/homicidios/ganchos/.publico")
salida.mkdir(parents=True, exist_ok=True)
pista(vidrio, str(salida / "golpes-vidrio.wav"))
pista(papel, str(salida / "golpes-papel.wav"))
fotos = [
    (0, rotura(), 0.3), (0, grave(0.6, 130, 38), 0.6), (M["mas"], grave(), 0.75), (M["seguro"], grave(0.6, 130, 38), 1.0), (M["que"], grave(0.3), 0.35),
    (rompe, grave(0.6, 130, 38), 0.9), (rompe, desgarro(0.35), 0.4), (M["homicidios"], grave(0.3), 0.4), (M["si"], grave(), 0.8), (M["a2000"] - 2, desgarro(0.4), 0.5),
    (M["siete"], grave(), 0.85), (M["tres"] - 7, desgarro(0.4), 0.8), (M["tres"] + 1, grave(0.7, 140, 34), 1.1), fin,
]
pista(fotos, str(salida / "golpes-fotos.wav"))


def lluvia():
    n = int(CUADROS / FPS * SR)
    return 0.6 * ruido(n, 900, 7000) + 0.25 * ruido(n, 150, 600)


def trueno(dur=2.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return (0.9 * ruido(n, 25, 160) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t) ** 2) + 0.35 * ruido(n, 160, 1800) * np.exp(-t / 0.18)) * env(n, 0.75, 0.004)


def interruptor(dur=1.6):
    # una llave de fábrica que cae y el zumbido de la lámpara que queda
    n = int(dur * SR)
    t = np.arange(n) / SR
    chapa = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, q in ((310, 0.09), (743, 0.12), (1190, 0.07), (2380, 0.04)))
    zumbido = (np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.3 * np.sin(2 * np.pi * 300 * t)) * np.exp(-t / 0.6)
    return 0.35 * chapa + 0.8 * ruido(n, 300, 6000) * env(n, 0.012) + 0.1 * zumbido


noche = [
    (0, lluvia(), 0.14), (0, trueno(1.6), 0.7), (0, grave(0.6, 130, 38), 0.5), (M["mas"], grave(), 0.75), (M["seguro"], trueno(), 1.3), (M["seguro"], grave(0.6, 130, 38), 1.0),
    (rompe, interruptor(0.5), 0.6), (rompe, grave(0.7, 140, 34), 1.0), (M["homicidios"], grave(0.3), 0.35), (M["si"], interruptor(), 1.0), (M["si"], grave(), 0.8),
    (M["a2000"] - 2, interruptor(0.4), 0.3), (M["siete"], grave(), 0.85), (M["tres"] - 9, interruptor(0.4), 0.7), (M["tres"], interruptor(), 1.0),
    (M["tres"], grave(0.7, 140, 34), 1.1), (M["tres"], trueno(2.2), 0.6), fin,
]
pista(noche, str(salida / "golpes-noche.wav"))
print(M, len(G0), len(G1))
