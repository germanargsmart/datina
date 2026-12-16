# La voz del reel de homicidios con el guion del autor del 26/12/2026: el comienzo nuevo (homicidios-comienzo) hasta "casi no bajó." y, desde
# "En el año 2000", la toma con su texto (homicidios-v4). Uso, desde video/: python scripts/empalmar-voz-homicidios-v5.py
# y después: python scripts/pausar-voz.py homicidios-v5 grave
import json
import wave
from pathlib import Path

import numpy as np

V, D, T = Path("public/voz"), Path("src/datos"), 48000
m = lambda ms: int(ms * 48)  # noqa: E731


def leer(n):
    with wave.open(str(V / f"{n}-40s-grave-editada.wav")) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (T, 1, 2)
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
    return x, json.loads((D / f"{n}-40s-grave-palabras-editadas.json").read_text("utf-8"))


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


def corte(x, ws):
    """El medio del silencio antes de "En el año 2000", y la palabra donde empieza"""
    t = [w["texto"] for w in ws]
    i = next(k for k in range(len(t)) if t[k:k + 4] == ["En", "el", "año", "2000"])
    k = range(int((ws[i - 1]["inicioMs"] + 100) / 10), int((ws[i]["inicioMs"] + 150) / 10))
    quieto = [np.sqrt(np.mean(x[q * 480:(q + 1) * 480] ** 2)) < 10 ** (-35 / 20) for q in k]
    mejor, a = (0, 0), None
    for q, c in enumerate([*quieto, False]):
        if c and a is None:
            a = q
        if not c and a is not None:
            mejor, a = max(mejor, (a, q), key=lambda s: s[1] - s[0]), None
    assert mejor[1] - mejor[0] >= 8, "no hay silencio donde cortar"
    return (k[0] + (mejor[0] + mejor[1]) / 2) * 10, i


(a, da), (b, db) = leer("homicidios-comienzo"), leer("homicidios-v4")
(ca, ia), (cb, ib) = corte(a, da["palabras"]), corte(b, db["palabras"])
pa, pb = da["palabras"][:ia], db["palabras"][ib:]


def oracion(x, ws, i):  # "Mientras un delito ... casi no bajó.", que está en las dos tomas
    k = next(q for q, w in enumerate(ws) if w["texto"] == "Mientras")
    return x[m(ws[k]["inicioMs"]):m(ws[i - 1]["finMs"])]


ra, rb = oracion(a, da["palabras"], ia), oracion(b, db["palabras"], ib)
g = nivel(rb) - nivel(ra)
print(f"la misma frase en las dos tomas: {nivel(ra):.1f} y {nivel(rb):.1f} dB, {tono(ra):.0f} y {tono(rb):.0f} Hz. Comienzo {g:+.1f} dB")
x = a[: m(ca)] * 10 ** (g / 20)
y = b[m(cb):].copy()
n = 720
x[-n:] *= np.linspace(1, 0, n)
y[:n] *= np.linspace(0, 1, n)
todo = np.concatenate([x, y])
ws = pa + [{**w, "inicioMs": round(w["inicioMs"] - cb + ca), "finMs": round(w["finMs"] - cb + ca)} for w in pb]
assert [w["texto"] for w in ws] == " ".join(f["texto"] for f in json.loads((D / "homicidios-v5-voz.json").read_text("utf-8"))["frases"]).split()
assert np.abs(todo).max() < 0.99
with wave.open(str(V / "homicidios-v5-40s-grave-editada.wav"), "wb") as w:
    w.setparams((1, 2, T, 0, "NONE", ""))
    w.writeframes((todo * 32767).round().astype("<i2").tobytes())
db.update(duracionMs=round(len(todo) / 48), palabras=ws)
(D / "homicidios-v5-40s-grave-palabras-editadas.json").write_bytes((json.dumps(db, ensure_ascii=False, indent=1) + "\n").encode())
