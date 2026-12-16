# El sonido del reel de homicidios: el del gancho aprobado, igual, y después lluvia, un fondo grave, el interruptor de cada luz y
# un solo golpe, la caída de Santa Fe. Todo fabricado, sin archivos de terceros. Uso, desde video/: python scripts/sonido-homicidios.py
import json
import runpy
import wave
from pathlib import Path

import numpy as np

g = runpy.run_path("scripts/golpes-homicidios.py")  # rehace los sonidos de los ganchos, que siempre dan lo mismo
SR, FPS, ruido = g["SR"], g["FPS"], g["ruido"]
palabras = json.loads(Path("src/datos/homicidios-v3-40s-grave-palabras-final.json").read_text(encoding="utf-8"))["palabras"]


def cuadro(i, texto):
    assert palabras[i]["texto"].startswith(texto), (i, palabras[i])
    return round(palabras[i]["inicioMs"] * FPS / 1000)


FIN = cuadro(140, "Estos")  # acá empieza el cierre del sol, con el Himno
n = int((FIN + 40) / FPS * SR)
t = np.arange(n) / SR
x = np.zeros(n)
rampa = lambda a, b: np.clip((t * FPS - a) / (b - a), 0, 1)  # noqa: E731


def suma(f, s, v):
    i = int(f / FPS * SR)
    s = s[: n - i]
    x[i : i + len(s)] += v * s


# Lluvia, igual de fuerte que en el gancho, y un fondo de tres notas graves que se abre de a poco
sale = 1 - rampa(FIN - 60, FIN + 20)
x += 0.14 * (0.6 * ruido(n, 900, 7000) + 0.25 * ruido(n, 150, 600)) * rampa(326, 338) * sale
fondo = sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * v * t)) for f, a, v in ((73.4, 1, 0.07), (110.0, 0.6, 0.11), (146.8, 0.45, 0.05), (174.6, 0.3, 0.09)))
x += 0.055 * fondo * (0.75 + 0.25 * np.sin(2 * np.pi * 0.125 * t)) * rampa(330, 420) * sale
luz = g["interruptor"](0.9)
for f, v in [
    (cuadro(34, "873"), 0.3), (cuadro(36, "778"), 0.3), (cuadro(40, "homicidios"), 0.25), (cuadro(41, "En"), 0.2), (cuadro(50, "3"), 0.3), (cuadro(66, "5,5"), 0.3), (cuadro(68, "0,9"), 0.3),
    (cuadro(79, "ahora"), 0.25), (cuadro(115, "Hoy"), 0.25), (cuadro(120, "detrás"), 0.2),
]:
    suma(f, luz, v)
llave = g["interruptor"](0.12)
for i in range(9):  # las nueve luces, una atrás de otra
    suma(cuadro(103, "Nueve") + i * 2.5, llave, 0.16)
golpe = cuadro(97, "golpe") + 6
suma(golpe, g["trueno"](2.6), 0.9)
suma(golpe, g["grave"](0.7, 140, 34), 0.9)
x = np.tanh(x * 0.9) * 0.8
with wave.open("out/homicidios/ganchos/.publico/golpes-noche.wav") as w:
    gancho = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32767
m = int(336 / FPS * SR)
cola = int(4 / FPS * SR)
g0 = gancho[: m + cola].copy()
g0[m:] *= np.linspace(1, 0, cola)
x[: m + cola] += g0
with wave.open("out/homicidios/ganchos/.publico/reel-noche.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
print("reel-noche.wav", round(n / SR, 1), "s, pico", round(float(np.abs(x).max()), 2))
