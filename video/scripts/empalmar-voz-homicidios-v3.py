# Cambia cuatro partes de la voz del reel de homicidios por otras grabadas aparte (con el sí del autor, 25/12/2026): "homicidios" vuelve a
# decirse al pasar a las provincias, en Corrientes y en Buenos Aires, y el final ya no dice "Entonces". Lo demás es la voz de antes, sin tocar.
# Uso, desde video/:  python scripts/empalmar-voz-homicidios-v3.py
# Lee:     homicidios-v2-40s-grave-final (de empalmar-voz-homicidios.py) y las tomas homicidios-provincias y homicidios-mejoramos (editadas).
#          Cada toma lleva las frases vecinas, para que el tono sea el mismo: esas partes se descartan
# Escribe: public/voz/homicidios-v3-40s-grave-final.wav y src/datos/homicidios-v3-40s-grave-palabras-final.json
import json
import wave
from pathlib import Path

import numpy as np

V, D, T = Path("public/voz"), Path("src/datos"), 48000
m = lambda ms: int(ms * 48)  # noqa: E731


def oir(n):
    with wave.open(str(V / f"{n}.wav")) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (T, 1, 2)
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768


def leer(n):
    return json.loads((D / f"{n}.json").read_text("utf-8"))


def silencio(x, ws, i, minimo=80):
    """Los bordes, en ms, del silencio (-35 dB) más largo antes de la palabra i"""
    if i == len(ws):
        fin = int(np.flatnonzero(np.abs(x) > 0.02)[-1]) / 48
        return fin, len(x) / 48
    k = range(int((ws[i - 1]["inicioMs"] + 60) / 10), min(int((ws[i]["inicioMs"] + 150) / 10), len(x) // 480))
    callado = [20 * np.log10(np.sqrt(np.mean(x[q * 480:(q + 1) * 480] ** 2)) + 1e-9) < -35 for q in k]
    mejor, desde = (0, 0), None
    for q, c in enumerate([*callado, False]):
        if c and desde is None:
            desde = q
        if not c and desde is not None:
            mejor = max(mejor, (desde, q), key=lambda t: t[1] - t[0])
            desde = None
    largo = (mejor[1] - mejor[0]) * 10
    assert largo >= minimo, f"antes de {ws[i]['texto']} hay {largo} ms de silencio"
    return k[0] * 10 + mejor[0] * 10, k[0] * 10 + mejor[1] * 10


def nivel(x):
    r = np.array([np.sqrt(np.mean(x[i:i + 960] ** 2)) for i in range(0, len(x) - 960, 960)])
    return 20 * np.log10(np.sqrt(np.mean(r[r > 0.02] ** 2)))


def tono(x):
    r = []
    for k in range(0, len(x) - 2400, 1200):
        y = x[k:k + 2400]
        if np.sqrt(np.mean(y**2)) < 0.04:
            continue
        a = np.correlate(y - y.mean(), y - y.mean(), "full")[2399:]
        q = 150 + int(np.argmax(a[150:800]))
        if a[q] > 0.5 * a[0]:
            r.append(T / q)
    return np.median(r)


def donde(ws, frase):
    """El lugar de la frase entera en la lista de palabras: la primera y la que sigue a la última"""
    f, t = frase.split(), [w["texto"] for w in ws]
    q = [i for i in range(len(t) - len(f) + 1) if t[i:i + len(f)] == f]
    assert len(q) == 1, (frase, q)
    return q[0], q[0] + len(f)


base, d = oir("homicidios-v2-40s-grave-final"), leer("homicidios-v2-40s-grave-palabras-final")
p = d["palabras"]
TOMAS = {n: (oir(f"homicidios-{n}-40s-grave-editada"), leer(f"homicidios-{n}-40s-grave-palabras-editadas")["palabras"]) for n in ("provincias", "mejoramos")}


def recorte(x, ws, i, j):
    """De la palabra i a la j, sin incluirla: 50 ms antes de que empiece y 100 ms después de que termine"""
    a, b = silencio(x, ws, i)[1] - 50 if i else 0, min(silencio(x, ws, j)[0] + 100, len(x) / 48)
    return x[m(a):m(b)].copy(), [{**w, "inicioMs": max(0, w["inicioMs"] - a), "finMs": w["finMs"] - a} for w in ws[i:j]]


# (toma, lo que decía, lo que dice: una o más frases, con la pausa que va entre ellas en ms)
VECINA = {"provincias": "En robos, el cambio es menor: de 873 a 778.", "mejoramos": "Hoy, por habitante, está segunda, detrás de Neuquén."}
CAMBIOS = [
    ("provincias", "En las provincias, el promedio de homicidios pasó de 6,4 a 3.", ["Volvamos a los homicidios.", "En las provincias, el promedio pasó de 6,4 a 3."], 450),
    ("provincias", "La mayor caída, en Corrientes: de 5,5 a 0,9.", ["La mayor caída de homicidios, en Corrientes: de 5,5 a 0,9."], 0),
    ("provincias", "Buenos Aires encabezaba la lista, y ahora está cuarta.", ["Buenos Aires tenía la tasa de homicidios más alta, y ahora está cuarta."], 0),
    ("mejoramos", "Entonces: en homicidios mejoramos, pero la seguridad no termina ahí.", ["En homicidios mejoramos.", "Pero la seguridad no termina ahí."], 350),
]
ganancia = {}
for n, frase in VECINA.items():
    x, ws = TOMAS[n]
    ganancia[n] = nivel(recorte(base, p, *donde(p, frase))[0]) - nivel(recorte(x, ws, *donde(ws, frase))[0])

partes, sigue, ms = [], 0, 0.0  # (sonido, palabras, si lleva fundidos); de la voz de antes, la palabra y el ms por donde sigue
for n, vieja, nuevas, pausa in CAMBIOS:
    i, j = donde(p, vieja)
    (a0, a1), (b0, b1) = silencio(base, p, i), silencio(base, p, j)
    partes.append((base[m(ms):m(a1 - 50)].copy(), [{**w, "inicioMs": w["inicioMs"] - ms, "finMs": w["finMs"] - ms} for w in p[sigue:i]]))
    for k, frase in enumerate(nuevas):
        x, ws = TOMAS[n]
        y, wy = recorte(x, ws, *donde(ws, frase))
        y *= 10 ** (ganancia[n] / 20)
        fuera = np.abs(y) > 0.7  # los picos se redondean, sin bajar la frase
        y[fuera] = np.sign(y[fuera]) * (0.7 + 0.14 * np.tanh((np.abs(y[fuera]) - 0.7) / 0.14))
        print(f"{frase}\n   volumen {ganancia[n]:+.1f} dB, nivel {nivel(base[m(a1):m(b0)]):.1f} antes y {nivel(y):.1f} ahora, tono {tono(base[m(a1):m(b0)]):.0f} y {tono(y):.0f} Hz")
        partes += [(y, wy)] + ([(np.zeros(m(pausa - 150)), [])] if k + 1 < len(nuevas) else [])
    partes.append((np.zeros(m(max(0, b1 - b0 - 150))), []))  # la pausa de antes
    sigue, ms = j, b1 - 50
partes.append((base[m(ms):].copy(), [{**w, "inicioMs": w["inicioMs"] - ms, "finMs": w["finMs"] - ms} for w in p[sigue:]]))

n, sonido, palabras, t = 720, [], [], 0.0  # 720 muestras: fundidos de 15 ms
for q, (x, ws) in enumerate(partes):
    if len(ws):
        if q:
            x[:n] *= np.linspace(0, 1, n)
        if q + 1 < len(partes):
            x[-n:] *= np.linspace(1, 0, n)
    palabras += [{**w, "inicioMs": round(max(t, w["inicioMs"] + t)), "finMs": round(w["finMs"] + t)} for w in ws]
    sonido.append(x)
    t += len(x) / 48
todo = np.concatenate(sonido)
assert all(a["inicioMs"] <= b["inicioMs"] for a, b in zip(palabras, palabras[1:]))
guion = " ".join(f["texto"] for f in leer("homicidios-voz")["frases"]).split()
assert [w["texto"] for w in palabras] == guion, "la voz y el guion no dicen lo mismo"
with wave.open(str(V / "homicidios-v3-40s-grave-final.wav"), "wb") as w:
    w.setparams((1, 2, T, 0, "NONE", ""))
    w.writeframes((np.clip(todo, -1, 1) * 32767).round().astype("<i2").tobytes())
d.update(duracionMs=round(t), palabras=palabras)
(D / "homicidios-v3-40s-grave-palabras-final.json").write_bytes((json.dumps(d, ensure_ascii=False, indent=1) + "\n").encode())
print(f"dura {t / 1000:.2f} s (antes {len(base) / 48000:.2f})")
print(" ".join(f"{q}:{w['texto']}@{w['inicioMs']}" for q, w in enumerate(palabras) if q > 26))
