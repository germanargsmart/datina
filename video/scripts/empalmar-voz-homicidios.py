# Cambia dos frases de la voz del reel de homicidios por otras grabadas aparte (pedido del autor del 22/12/2026): "Hoy, por habitante,
# está segunda, detrás de Neuquén." y el cierre "Estos y otros datos, encontralos en la página de datina.com.ar."
# Uso, desde video/:  python scripts/empalmar-voz-homicidios.py
# Lee:     homicidios-40s-grave-final y las tomas homicidios-santafe-40s-grave y homicidios-cierre-40s-grave (editadas), con sus
#          palabras. Cada toma empieza con la frase anterior, para que el tono sea el mismo: esa parte se descarta
# Escribe: public/voz/homicidios-v2-40s-grave-final.wav y src/datos/homicidios-v2-40s-grave-palabras-final.json
import json
import wave
from pathlib import Path

import numpy as np

V, D, T = Path("public/voz"), Path("src/datos"), 48000
m = lambda ms: int(ms * 48)  # noqa: E731


def oir(n):
    with wave.open(str(V / n)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (T, 1, 2)
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768


def silencio(x, a, b):
    """Los bordes, en ms, del tramo por debajo de -35 dB más largo entre a y b"""
    k = range(int(a / 10), min(int(b / 10), len(x) // 480))
    callado = [20 * np.log10(np.sqrt(np.mean(x[i * 480:(i + 1) * 480] ** 2)) + 1e-9) < -35 for i in k]
    mejor, desde = (0, 0), None
    for i, c in enumerate([*callado, False]):
        if c and desde is None:
            desde = i
        if not c and desde is not None:
            mejor = max(mejor, (desde, i), key=lambda t: t[1] - t[0])
            desde = None
    assert mejor[1] - mejor[0] >= 8, "no hay un silencio de 80 ms donde cortar"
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


base = oir("homicidios-40s-grave-final.wav")
d = json.loads((D / "homicidios-40s-grave-palabras-final.json").read_text("utf-8"))
p = d["palabras"]


def busca(ws, texto):
    q = [i for i, w in enumerate(ws) if w["texto"] == texto]
    assert len(q) == 1, (texto, q)
    return q[0]


def antes_de(x, ws, i):
    return silencio(x, ws[i - 1]["inicioMs"] + 60, ws[i]["inicioMs"] + 150)


def toma(id_, primera, vecina):
    """La frase nueva desde `primera`, al volumen de `vecina` (el tramo de la voz de antes que dice lo mismo que su comienzo)"""
    x = oir(f"homicidios-{id_}-40s-grave-editada.wav")
    ws = json.loads((D / f"homicidios-{id_}-40s-grave-palabras-editadas.json").read_text("utf-8"))["palabras"]
    k = busca(ws, primera)
    s = antes_de(x, ws, k)
    fin = min(len(x), int(np.flatnonzero(np.abs(x) > 0.02)[-1]) + m(150))
    g = nivel(vecina) - nivel(x[: m(s[0])])
    y = x[m(s[1] - 50):fin] * 10 ** (g / 20)
    fuera = np.abs(y) > 0.7  # los picos se redondean, sin bajar la frase
    y[fuera] = np.sign(y[fuera]) * (0.7 + 0.14 * np.tanh((np.abs(y[fuera]) - 0.7) / 0.14))
    print(f"{id_}: volumen {g:+.1f} dB, tono {tono(vecina):.0f} Hz antes y {tono(y):.0f} Hz ahora, nivel {nivel(vecina):.1f} y {nivel(y):.1f} dB")
    return y, [{**w, "inicioMs": max(0, w["inicioMs"] - (s[1] - 50)), "finMs": w["finMs"] - (s[1] - 50)} for w in ws[k:]]


hoy, entonces, nueve, como, mas = (busca(p, t) for t in ("Hoy,", "Entonces:", "Nueve", "¿Cómo", "Más"))
sh, se, sm = (antes_de(base, p, i) for i in (hoy, entonces, mas))
frase, wf = toma("santafe", "Hoy,", base[m(p[nueve]["inicioMs"]):m(sh[0])])
fin_frase, wc = toma("cierre", "Estos", base[m(p[como]["inicioMs"]):m(sm[0])])
vieja = base[m(sh[1] - 50):m(se[0])]
print(f"la frase vieja de Santa Fe: tono {tono(vieja):.0f} Hz")

PAUSA = 500  # entre "Te leemos." y el cierre, como en el reel de la región
partes = [
    (base[:m(sh[1] - 50)], p[:hoy], 0),
    (frase, wf, 0),
    (np.zeros(m(max(0, (se[1] - se[0]) - 150 - 50))), [], 0),
    (base[m(se[1] - 50):m(sm[0] + 100)], p[entonces:mas], -(se[1] - 50)),
    (np.zeros(m(PAUSA - 100 - 50)), [], 0),
    (fin_frase, wc, 0),
]
n, sonido, palabras = 720, [], []  # 720 muestras: fundidos de 15 ms
t = 0.0
for x, ws, corre in partes:
    x = x.copy()
    if len(ws):
        if t:
            x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
    palabras += [{**w, "inicioMs": round(max(t, w["inicioMs"] + corre + t)), "finMs": round(w["finMs"] + corre + t)} for w in ws]
    sonido.append(x)
    t += len(x) / 48
todo = np.concatenate(sonido)
palabras[-1]["finMs"] = min(palabras[-1]["finMs"], round(t))
assert all(a["inicioMs"] <= b["inicioMs"] for a, b in zip(palabras, palabras[1:]))
guion = " ".join(f["texto"] for f in json.loads((D / "homicidios-voz.json").read_text("utf-8"))["frases"]).split()
assert [w["texto"] for w in palabras] == guion, "la voz y el guion no dicen lo mismo"
assert np.array_equal(sonido[0][: -n], base[: len(sonido[0]) - n]), "cambió la voz de antes"
with wave.open(str(V / "homicidios-v2-40s-grave-final.wav"), "wb") as w:
    w.setparams((1, 2, T, 0, "NONE", ""))
    w.writeframes((np.clip(todo, -1, 1) * 32767).round().astype("<i2").tobytes())
d.update(duracionMs=round(t), palabras=palabras)
(D / "homicidios-v2-40s-grave-palabras-final.json").write_bytes((json.dumps(d, ensure_ascii=False, indent=1) + "\n").encode())
print(f"silencios {sh} {se} {sm}, dura {t / 1000:.2f} s (antes {len(base) / 48000:.2f})")
print(" ".join(f"{w['texto']}@{w['inicioMs']}" for w in palabras[hoy - 1:]))
