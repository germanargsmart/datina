# Cambia una frase de una voz ya editada por otra grabada aparte con los mismos ajustes (el empalme de empalmar-voz-neuquen.py, para cualquier voz).
# Uso, desde video/:  python scripts/cambiar-frase-voz.py <tema> <voz> <tema de la frase nueva> <copia> "<frase vieja completa>"
# Lee y escribe: public/voz/<tema>-40s-<voz>-editada.wav y src/datos/<tema>-40s-<voz>-palabras-editadas.json. Los anteriores (y los -final) quedan
# guardados con "-<copia>" al final del nombre. Después: python scripts/pausar-voz.py <tema> <voz>
# Corta en el punto más callado de cada hueco, con fundidos de 15 ms, y lleva la frase nueva al volumen de lo que la rodea.
import json
import shutil
import sys
import wave
from pathlib import Path

import numpy as np

tema, voz, nuevo, copia, frase = sys.argv[1:6]
V, D, T = Path("public/voz"), Path("src/datos"), 48000
base = f"{tema}-40s-{voz}"
wav, datos = V / f"{base}-editada.wav", D / f"{base}-palabras-editadas.json"


def oir(n):
    with wave.open(str(n)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (T, 1, 2)
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768


def nivel(x):
    m = np.array([np.sqrt(np.mean(x[i : i + 960] ** 2)) for i in range(0, len(x) - 960, 960)])
    return 20 * np.log10(np.sqrt(np.mean(m[m > 0.02] ** 2)))


def tono(x):
    r = []
    for k in range(0, len(x) - 2400, 1200):
        y = x[k : k + 2400]
        if np.sqrt(np.mean(y**2)) < 0.04:
            continue
        a = np.correlate(y - y.mean(), y - y.mean(), "full")[2399:]
        q = 150 + int(np.argmax(a[150:800]))
        if a[q] > 0.5 * a[0]:
            r.append(T / q)
    return np.median(r)


def callado(x, desde, hasta):
    n, i0, i1 = T // 50, int((desde - 90) * 48), int((hasta + 90) * 48)
    c = min(range(i0, i1 - n, n // 4), key=lambda i: np.mean(x[i : i + n] ** 2))
    db = 20 * np.log10(np.sqrt(np.mean(x[c : c + n] ** 2)) + 1e-9)
    assert db < -35, f"el corte en {c / T:.3f} s cae sobre sonido ({db:.0f} dB)"
    print(f"corte en {(c + n / 2) / T:.3f} s, {db:.0f} dB")
    return c + n // 2


x, y = oir(wav), oir(V / f"{nuevo}-40s-{voz}-editada.wav")
d = json.loads(datos.read_text("utf8"))
p, n = d["palabras"], json.loads((D / f"{nuevo}-40s-{voz}-palabras-editadas.json").read_text("utf8"))["palabras"]
f = frase.split()
donde = [i for i in range(len(p)) if [q["texto"] for q in p[i : i + len(f)]] == f]
assert len(donde) == 1, f"la frase vieja está {len(donde)} veces"
a, b = donde[0], donde[0] + len(f)
c1, c2 = callado(x, p[a - 1]["finMs"], p[a]["inicioMs"]), callado(x, p[b - 1]["finMs"], p[b]["inicioMs"])
fuerte = np.flatnonzero(np.abs(y) > 0.02)
ini, fin = max(0, fuerte[0] - 40 * 48), min(len(y), fuerte[-1] + 120 * 48)
cerca = np.concatenate([x[max(0, c1 - 8 * T) : c1], x[c2 : c2 + 8 * T]])
g = nivel(cerca) - nivel(y)
z = y[ini:fin] * 10 ** (g / 20)
assert np.abs(z).max() < 0.99, "la frase satura"
partes = [x[:c1].copy(), z, x[c2:].copy()]
nf = T * 15 // 1000
for q in partes[:2]:
    q[-nf:] *= np.linspace(1, 0, nf)
for q in partes[1:]:
    q[:nf] *= np.linspace(0, 1, nf)
for o in (wav, datos, V / f"{base}-final.wav", D / f"{base}-palabras-final.json"):
    h = o.with_name(f"{o.stem}-{copia}{o.suffix}")
    if o.exists() and not h.exists():
        shutil.copy2(o, h)
todo = np.concatenate(partes)
ms1, corre = (c1 - ini) / 48, (c1 + fin - ini - c2) / 48
mueve = lambda q, k, piso=0: {**q, "inicioMs": round(max(piso, q["inicioMs"] + k)), "finMs": round(q["finMs"] + k)}
d["palabras"] = p[:a] + [mueve(q, ms1, c1 / 48) for q in n] + [mueve(q, corre) for q in p[b:]]
assert all(i["inicioMs"] <= j["inicioMs"] for i, j in zip(d["palabras"], d["palabras"][1:]))
d["duracionMs"] = round(len(todo) / 48)
d["tramos"] = [[0, d["duracionMs"]]]
with wave.open(str(wav), "wb") as w:
    w.setnchannels(1), w.setsampwidth(2), w.setframerate(T)
    w.writeframes((todo * 32767).round().astype("<i2").tobytes())
datos.write_bytes((json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode("utf8"))
ritmo = lambda l: sum(len(q["texto"]) for q in l) / (l[-1]["finMs"] - l[0]["inicioMs"]) * 1000
print(f"volumen {g:+.1f} dB, dura {d['duracionMs'] / 1000:.1f} s ({corre / 1000:+.1f})")
print(f"tono: alrededor {tono(cerca):.0f} Hz, frase vieja {tono(x[c1:c2]):.0f} Hz, frase nueva {tono(z):.0f} Hz")
