# El sonido del reel de homicidios con la cinta: lluvia, un fondo grave, la cinta que se estira y se corta, y el trueno de Santa Fe.
# Todo fabricado, sin archivos de terceros. Uso, desde video/: python scripts/sonido-homicidios-cinta.py
import json
import runpy
import wave
from pathlib import Path

import numpy as np

g = runpy.run_path("scripts/golpes-homicidios.py")  # de ahí salen el trueno, el golpe grave y el desgarro
SR, FPS, ruido, env, grave, desgarro = (g[k] for k in ("SR", "FPS", "ruido", "env", "grave", "desgarro"))
D = Path("src/datos")
ws = json.loads((D / "homicidios-v6-40s-grave-palabras-final.json").read_text("utf-8"))["palabras"]
F, i = {}, 0
for fr in json.loads((D / "homicidios-v6-voz.json").read_text("utf-8"))["frases"]:
    F[fr["id"]] = [(w, round(ws[i + k]["inicioMs"] * FPS / 1000)) for k, w in enumerate(fr["texto"].split())]
    i += len(F[fr["id"]])


def di(frase, palabra=None):
    return next(f for w, f in F[frase] if palabra in (None, w))


FIN = di("datina")  # acá empieza el cierre, con el Himno
n = int((FIN + 40) / FPS * SR)
t = np.arange(n) / SR
x = np.zeros(n)
rampa = lambda a, b: np.clip((t * FPS - a) / (b - a), 0, 1)  # noqa: E731


def suma(f, s, v):
    k = max(0, int(f / FPS * SR))
    s = s[: n - k]
    x[k : k + len(s)] += v * s


def estira(dur=0.28):  # la cinta de plástico que se tensa: ruido que sube de tono, a tirones
    m = int(dur * SR)
    u = np.arange(m) / m
    grano = np.repeat(np.random.default_rng(7).uniform(0.3, 1, m // 260 + 1), 260)[:m]
    return (ruido(m, 600, 3500) * (1 - u) + ruido(m, 2500, 9000) * u) * grano * np.sin(np.pi * u) ** 0.5


def corta(f, v=1.0):
    chasquido = ruido(int(0.12 * SR), 1200, 14000) * env(int(0.12 * SR), 0.012)
    suma(f, chasquido, 0.9 * v)
    suma(f, desgarro(0.3), 0.55 * v)
    suma(f, grave(0.6, 130, 38), 0.75 * v)


sale = 1 - rampa(FIN - 60, FIN + 20)
x += 0.14 * (0.6 * ruido(n, 900, 7000) + 0.25 * ruido(n, 150, 600)) * sale
fondo = sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * v * t)) for f, a, v in ((73.4, 1, 0.07), (110.0, 0.6, 0.11), (146.8, 0.45, 0.05), (174.6, 0.3, 0.09)))
x += 0.055 * fondo * (0.75 + 0.25 * np.sin(2 * np.pi * 0.125 * t)) * rampa(0, 40) * sale
suma(0, g["trueno"](1.6), 0.6)
for f in (0, di("robos", "873") - 3, di("cambio") - 1, di("corrientes", "5,5") - 3, di("baires"), di("cierre") - 2, di("cierre", "casi")):
    suma(f, estira(), 0.3)
for f, v in ((di("gancho", "mitad"), 1.0), (di("robos", "778"), 0.4), (di("baja", "3,6."), 0.9), (di("corrientes", "0,9."), 0.7), (di("baires", "hoy") + 8, 0.4), (di("cierre") + 9, 0.6), (di("cierre", "casi") + 12, 0.3)):
    corta(f, v)
golpe = grave(0.4)
for f, v in ((di("gancho", "menos"), 0.6), (di("siente", "uno"), 0.5), (di("casi") + 4, 0.45), (di("casi", "casi"), 0.55), (di("todas", "23"), 0.4), (di("regancho", "algo"), 0.45), (di("hoy", "segunda,"), 0.3), (di("pregunta", "más"), 0.45)):
    suma(f, golpe, v)
suma(di("siente", "uno"), g["interruptor"](0.9), 0.35)
for k in range(9):  # las nueve tiras, una atrás de otra
    suma(di("nueve") - 1 + k * 2, estira(0.1), 0.2)
caida = di("sf2024", "desplomó") + 6
suma(caida, g["trueno"](2.6), 0.9)
suma(caida, grave(0.7, 140, 34), 0.9)
x = np.tanh(x * 0.9) * 0.8
with wave.open("out/homicidios/ganchos/.publico/reel-cinta.wav", "wb") as w:
    w.setparams((1, 2, SR, 0, "NONE", ""))
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
print("reel-cinta.wav", round(n / SR, 1), "s, pico", round(float(np.abs(x).max()), 2))
