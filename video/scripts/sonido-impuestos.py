# La música y los efectos de "¿Cuántos días del año trabajás para el Estado?" (29 de diciembre de 2026). El autor: "de fondo debería ir una canción
# o sonido tipo pacman o mario bross". Las de esos juegos tienen dueño: estas dos melodías se escribieron para este video y se fabrican acá, con
# las cuatro voces de las consolas de los 80 (dos ondas cuadradas, un bajo triangular y ruido). Ningún archivo ni melodía de terceros.
# Uso, desde video/:  python scripts/sonido-impuestos.py laberinto|plataformas [autor|recorte]
# Escribe: src/datos/impuestos-<versión>-marcas.json (los momentos, en cuadros: el video los lee de ahí y no los vuelve a calcular) y
#          out/impuestos-dias/.sonido/<tema>-<versión>.wav (la mezcla con la voz) y -fondo.wav (solo música y efectos)
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
tema, v = sys.argv[1], (sys.argv[2:] or ["autor"])[0]
leer = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)  # noqa: E731
voz, himno = leer(f"public/voz/impuestos-{v}-40s-grave-final.wav"), leer("public/sonidos/himno-frase-final.wav")
ws = json.loads(Path(f"src/datos/impuestos-{v}-40s-grave-palabras-final.json").read_text("utf-8"))["palabras"]
F, i = {}, 0
for fr in json.loads(Path(f"src/datos/impuestos-{v}-voz.json").read_text("utf-8"))["frases"]:
    k = len(fr["texto"].split())
    F[fr["id"]], i = ws[i : i + k], i + k
en = lambda f, p=None, c="inicioMs": next(w for w in F[f] if p is None or w["texto"].startswith(p))[c] / 1000  # noqa: E731
fin = lambda f: F[f][-1]["finMs"] / 1000  # noqa: E731
CIERRE = en("datina")
N = int((CIERRE + 7.3) * SR)
musica, efectos = np.zeros(N), np.zeros(N)

NOTAS = {n: k for k, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
hz = lambda n: 440 * 2 ** ((NOTAS[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)  # noqa: E731


def poner(pista, s, x, vol):
    k = int(s * SR)
    if 0 <= k < N:
        x = x[: N - k]
        pista[k : k + len(x)] += vol * x


def nota(f0, dur, onda=0.25, f1=None, cae=6.0, vib=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.full(n, f0) if f1 is None else f0 * (f1 / f0) ** (t / dur)
    fase = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 6 * t))) / SR % 1
    x = 4 * np.abs(fase - 0.5) - 1 if onda == "tri" else np.where(fase < onda, 1.0, -1.0) - (2 * onda - 1)
    if onda == "tri":
        x = np.round(x * 7.5) / 7.5  # los escalones del bajo de la consola
    return x * np.exp(-cae * t) * np.minimum(1, t / 0.002) * np.minimum(1, (dur - t) / 0.006)


def ruido(dur, cae, paso, semilla=3):
    n = int(dur * SR)
    return np.repeat(np.random.default_rng(semilla).choice([-1.0, 1.0], n // paso + 1), paso)[:n] * np.exp(-cae * np.arange(n) / SR)


TEMAS = {
    "laberinto": dict(bpm=148, acordes=[("A2", "A3 C4 E4"), ("F2", "A3 C4 F4"), ("D2", "A3 D4 F4"), ("E2", "G#3 B3 E4")], melodia=[
        "A4 . E5 . D5 C5 . A4 . . C5 . B4 . A4 .", "A4 . F4 . A4 C5 . F5 . . E5 . C5 . A4 .",
        "D5 . A4 . F4 A4 . D5 . . F5 . E5 . D5 .", "E5 . B4 . G#4 B4 . E5 . . D5 . B4 . G#4 ."]),
    "plataformas": dict(bpm=166, acordes=[("F2", "A3 C4 F4"), ("A#2", "A#3 D4 F4"), ("C3", "G3 C4 E4"), ("F2", "A3 C4 F4"), ("D2", "A3 D4 F4"), ("A#2", "A#3 D4 F4"), ("G2", "A#3 D4 G4"), ("C3", "G3 C4 E4")], melodia=[
        "C5 . . A4 . . F4 . A4 . C5 . F5 . . .", "D5 . . A#4 . . D5 . F5 . D5 . A#4 . . .", "E5 . . C5 . . G4 . C5 . E5 . G5 . . .", "F5 . A5 . . . F5 . C5 . . . - . . .",
        "A4 . D5 . . . F5 . E5 . D5 . A4 . . .", "A#4 . D5 . . . F5 . D5 . . . A#4 . . .", "G4 . A#4 . . . D5 . F5 . D5 . G5 . . .", "E5 . . . C5 . . . G5 . E5 . C5 . - ."]),
}
T = TEMAS[tema]
paso = 60 / T["bpm"] / 4
# Qué suena en cada parte: la melodía se calla donde el Estado come y en el reparto, y todo se corta en "180" y en la pausa de los bolsillos
COME = [(en("meses"), en("meses", "cobres", "finMs") + 0.35), (en("mayo"), en("mayo", "IVA", "finMs"))]
dentro = lambda s, tramos: any(a <= s < b for a, b in tramos)  # noqa: E731
CORTES = [(en("total", "180") - 0.25, en("total", "180") + 0.55), (fin("junio") - 0.02, en("parece"))]
c, s = 0, 0.0
while s < CIERRE - 0.12:
    compas, p = divmod(c, 16)
    bajo, notas = T["acordes"][compas % len(T["acordes"])]
    notas, linea = notas.split(), T["melodia"][compas % len(T["melodia"])].split()
    if not dentro(s, CORTES):
        calma = dentro(s, COME) or en("nacion") <= s < en("junio")
        if tema == "laberinto":
            if p % 2 == 0:
                poner(musica, s, nota(hz(bajo) * [1, 2, 1.5, 2][p // 2 % 4], paso * 1.8, "tri", cae=3), 0.55)
            poner(musica, s, nota(hz(notas[[0, 1, 2, 1][p % 4]]), paso * 0.9, 0.125, cae=14), 0.13)
        else:
            if p % 4 == 0:
                poner(musica, s, nota(hz(bajo) * [1, 1.5, 2, 1.5][p // 4], paso * 3, "tri", cae=4), 0.6)
            if p % 4 == 2:
                for h in notas:
                    poner(musica, s, nota(hz(h), paso * 1.3, 0.5, cae=16), 0.09)
        if linea[p] not in ".-" and not calma:
            largo = next((k for k in range(1, 16 - p) if linea[p + k] != "."), 16 - p)
            poner(musica, s, nota(hz(linea[p]), min(largo, 4) * paso * 0.92, 0.25, cae=5, vib=0.004), 0.24)
        if s >= en("fichas"):  # la batería entra después de la pregunta
            if p % 8 == 0:
                poner(musica, s, nota(150, 0.09, "tri", 45, cae=18), 0.7)
            if p % 8 == 4:
                poner(musica, s, ruido(0.1, 38, 5), 0.2)
            if p % 2 == 0:
                poner(musica, s, ruido(0.03, 130, 1), 0.07)
    c, s = c + 1, s + paso

# Los efectos, cada uno con lo que se ve
BASE = 220 if tema == "laberinto" else 262
for a, b in COME:  # el Estado que come: dos mordiscos que se alternan y suben de a poco
    k, s = 0, a
    while s < b:
        f = BASE * (1 + 0.5 * (s - a) / (b - a))
        poner(efectos, s, nota(f, 0.075, "tri", f * 2.1, cae=5) if k % 2 == 0 else nota(f * 1.9, 0.075, "tri", f * 0.9, cae=5), 0.42)
        poner(efectos, s, ruido(0.02, 160, 7, k), 0.13)
        k, s = k + 1, s + 0.135
def moneda(s, vol=0.26):
    poner(efectos, s, nota(hz(arpegio[2]), 0.06, 0.5, cae=4), vol)
    poner(efectos, s + 0.06, nota(hz(arpegio[3]), 0.28, 0.5, cae=11), vol)


arpegio = ["A4", "C5", "E5", "A5"] if tema == "laberinto" else ["F4", "A4", "C5", "F5"]
for k, n in enumerate(arpegio):  # "180": el puntaje
    poner(efectos, en("total", "180") + k * 0.07, nota(hz(n), 0.3 if k == 3 else 0.08, 0.5, cae=7), 0.3)
for q, w in (("nacion", "Nación"), ("resto", "provincias"), ("resto", "municipios")):  # la plata que se reparte
    moneda(en(q, w))
for k, n in enumerate(["E5", "D#5", "D5", "C#5"]):  # los bolsillos vacíos: cuatro notas que se caen, en la pausa
    f = hz(n) / 2
    poner(efectos, fin("junio") + 0.03 + k * 0.15, nota(f, 0.14 if k < 3 else 0.42, 0.5, None if k < 3 else f * 0.6, cae=3, vib=0.02), 0.34)

for q, w in (("mayo", "IVA"), ("resto", "escuelas"), ("resto", "hospitales")):
    moneda(en(q, w), 0.15)
a, b = en("fichas", "laberinto"), en("fichas", "365", "finMs")
for k in range(int((b - a) / 0.07)):  # el laberinto que se llena de fichas
    poner(efectos, a + k * 0.07, nota(hz(arpegio[k % 4]) * (1 if k < (b - a) / 0.14 else 2), 0.04, 0.5, cae=20), 0.13)
# El Estado que pasa por arriba de los trabajadores y se come los seis últimos $: de X0 a X1, y muerde cuando la boca llega a cada uno
X0, X1, PESOS = -150, 752, [92 + 88 * k for k in range(6)]
va, viene = en("junio") + 0.1, fin("junio") - 0.1
mordidas = [va + (viene - va) * (x - 45 - X0) / (X1 - X0) for x in PESOS]
for k, s in enumerate(mordidas):
    f = BASE * (1 + 0.08 * k)
    poner(efectos, s, nota(f, 0.09, "tri", f * 2.1, cae=5), 0.36)
    poner(efectos, s + 0.09, nota(f * 1.9, 0.09, "tri", f * 0.9, cae=5), 0.36)
cuadro = lambda s: round(s * 30)  # noqa: E731
Path(f"src/datos/impuestos-{v}-marcas.json").write_text(json.dumps({
    "nota": "Lo escribe scripts/sonido-impuestos.py: cuadros a 30 por segundo", "duracion": N * 30 // SR,
    "palabras": {q: [[w["texto"], cuadro(w["inicioMs"] / 1000)] for w in p] for q, p in F.items()}, "fines": {q: cuadro(fin(q)) for q in F},
    "come": [[cuadro(a), cuadro(b)] for a, b in COME], "barrido": {"desde": cuadro(va), "hasta": cuadro(viene), "x0": X0, "x1": X1, "pesos": PESOS, "mordidas": [cuadro(s) for s in mordidas]},
    "bolsillos": [cuadro(fin("junio") + 0.03 + k * 0.15) for k in range(4)],
}, ensure_ascii=False, indent=1) + "\n", "utf-8", newline="\n")

# La mezcla: la voz manda. La música baja sola cuando la voz habla y se corta para el Himno, que es el cierre de siempre
V = np.zeros(N)
V[: min(N, len(voz))] = voz[:N]
rms = np.sqrt(np.convolve(V**2, np.ones(4800) / 4800, "same"))
habla = np.convolve(np.clip(rms / 0.03, 0, 1), np.ones(9600) / 9600, "same")
suave = lambda x: np.convolve(x, [0.25, 0.5, 0.25], "same")  # le saca filo a la onda cuadrada  # noqa: E731
t = np.arange(N) / SR
musica = suave(musica) * (1 - 0.5 * habla) * np.clip((CIERRE - t) / 0.35, 0, 1)
efectos = suave(efectos) * (1 - 0.3 * habla)
H = np.zeros(N)
k = int(CIERRE * SR)
H[k:] = himno[: N - k][: len(H[k:])] if len(himno) >= N - k else np.pad(himno, (0, N - k - len(himno)))
H *= 1 - 0.75 * np.clip(habla, 0, 1)
fuerza = lambda x: np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean())  # noqa: E731
ref = fuerza(V)
musica *= ref * 10 ** ((-14 if tema == "laberinto" else -12) / 20) / fuerza(musica)  # el arpegio del laberinto tapaba consonantes
efectos *= ref * 10 ** (-12 / 20) / fuerza(efectos)
H *= ref * 10 ** (-3 / 20) / fuerza(H)
sale = Path("out/impuestos-dias/.sonido")
sale.mkdir(parents=True, exist_ok=True)
for nombre, x in ((f"{tema}-{v}", V + musica + efectos + H), (f"{tema}-{v}-fondo", musica + efectos + H)):
    x = x * min(1, 0.95 / np.abs(x).max())  # sin recortar los picos: el volumen final lo pone masterizar.mjs
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(sale / f"{nombre}.wav")], input=x.astype("<f4").tobytes(), check=True)
print(tema, v, f"{N / SR:.1f} s, cierre en {CIERRE:.1f}, pico {np.abs(V + musica + efectos + H).max():.2f}")
