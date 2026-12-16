# Cambia una frase de la voz de Neuquén por otra grabada aparte (22/12/2026: "pero no llega igual a todos los bolsillos").
# Uso, desde video/:  python scripts/empalmar-voz-neuquen.py
# Lee:     public/voz/neuquen-40s-grave-final.wav y neuquen-bolsillos-40s-grave-editada.wav, con sus palabras en src/datos/
# Escribe: public/voz/neuquen-v2-40s-grave-final.wav y src/datos/neuquen-v2-40s-grave-palabras-final.json. La voz anterior no se toca.
# Los dos cortes caen en el silencio de antes de "Entonces" y de antes de "¿Y en tu provincia", con fundidos de 15 ms.
import json, wave
from pathlib import Path
import numpy as np

V, D, T = Path("public/voz"), Path("src/datos"), 48000


def oir(n):
    with wave.open(str(V / n)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (T, 1, 2)
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768


def silencio(x, a, b):
    """Los bordes del tramo por debajo de -35 dB más largo entre a y b, en ms"""
    n = T // 100
    k = range(int(a / 10), int(b / 10))
    callado = [20 * np.log10(np.sqrt(np.mean(x[i * n:(i + 1) * n] ** 2)) + 1e-9) < -35 for i in k]
    mejor, desde = (0, 0), None
    for i, c in enumerate([*callado, False]):
        if c and desde is None: desde = i
        if not c and desde is not None:
            if i - desde > mejor[1] - mejor[0]: mejor = (desde, i)
            desde = None
    assert mejor[1] - mejor[0] >= 20, "no hay un silencio de 200 ms donde cortar"
    return a + mejor[0] * 10, a + mejor[1] * 10


def nivel(x):
    m = np.array([np.sqrt(np.mean(x[i:i + 960] ** 2)) for i in range(0, len(x) - 960, 960)])
    return 20 * np.log10(np.sqrt(np.mean(m[m > 0.02] ** 2)))


vieja, nueva = oir("neuquen-40s-grave-final.wav"), oir("neuquen-bolsillos-40s-grave-editada.wav")
d = json.loads((D / "neuquen-40s-grave-palabras-final.json").read_text("utf-8"))
p = d["palabras"]
n = json.loads((D / "neuquen-bolsillos-40s-grave-palabras-editadas.json").read_text("utf-8"))["palabras"]
i = next(k for k, w in enumerate(p) if w["texto"] == "Entonces:")
j = next(k for k, w in enumerate(p) if k > i and w["texto"] == "¿Y")
s1 = silencio(vieja, p[i - 1]["inicioMs"], p[i]["inicioMs"] + 150)
s2 = silencio(vieja, p[j - 1]["inicioMs"], p[j]["inicioMs"] + 150)
c1, c2 = round(s1[1] - 60), round(s2[1] - 60)
fuerte = np.flatnonzero(np.abs(nueva) > 0.02)
ini, fin = max(0, round(fuerte[0] / 48) - 40), min(len(nueva) // 48, round(fuerte[-1] / 48) + 120)
m = lambda t: int(t * 48)
g = nivel(vieja[m(s1[1]) - 48 * 8000:m(s1[0])]) - nivel(nueva)
frase = nueva[m(ini):m(fin)] * 10 ** (g / 20)
assert np.abs(frase).max() < 0.99, "la frase satura"
silencio_final = np.zeros(m(max(0, 1300 - 60 - 120)))
partes = [vieja[:m(c1)].copy(), frase, vieja[m(c2):].copy()]
f = T * 15 // 1000
for x in partes[:2]: x[-f:] *= np.linspace(1, 0, f)
for x in partes[1:]: x[:f] *= np.linspace(0, 1, f)
todo = np.concatenate([partes[0], partes[1], silencio_final, partes[2]])
corre = c1 + (fin - ini) + len(silencio_final) / 48 - c2
palabras = p[:i] + [{**w, "inicioMs": round(max(c1, w["inicioMs"] - ini + c1)), "finMs": round(w["finMs"] - ini + c1)} for w in n] + [{**w, "inicioMs": round(w["inicioMs"] + corre), "finMs": round(w["finMs"] + corre)} for w in p[j:]]
assert all(a["inicioMs"] <= b["inicioMs"] for a, b in zip(palabras, palabras[1:]))
with wave.open(str(V / "neuquen-v2-40s-grave-final.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(T)
    w.writeframes((todo * 32767).round().astype("<i2").tobytes())
d.update(duracionMs=round(len(todo) / 48), palabras=palabras)
(D / "neuquen-v2-40s-grave-palabras-final.json").write_bytes((json.dumps(d, ensure_ascii=False, indent=1) + "\n").encode())


def tono(x):
    r = []
    for k in range(0, len(x) - 2400, 1200):
        y = x[k:k + 2400]
        if np.sqrt(np.mean(y ** 2)) < 0.04: continue
        a = np.correlate(y - y.mean(), y - y.mean(), "full")[2399:]
        q = 150 + int(np.argmax(a[150:800]))
        if a[q] > 0.5 * a[0]: r.append(T / q)
    return np.median(r)


print(f"cortes en {c1} y {c2} ms, silencios {s1} y {s2}, volumen {g:+.1f} dB, el resto se corre {corre:+.0f} ms")
print(f"tono: antes {tono(vieja[m(s1[0]) - 48 * 8000:m(s1[0])]):.0f} Hz, frase vieja {tono(vieja[m(c1):m(c2)]):.0f} Hz, frase nueva {tono(frase):.0f} Hz")
print("dura", d["duracionMs"], [(w["texto"], w["inicioMs"]) for w in palabras[i:]])
