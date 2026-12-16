# La voz del reel de homicidios, tercera vuelta del 26/12/2026: "los robos casi no bajaron" dicho directamente. Toma la voz v5 y le pone
# las frases de homicidios-pista en lugar de "Los números dan una pista... bajaron a 3,6." y le saca "¿Pero los robos?...".
# Uso, desde video/: python scripts/empalmar-voz-homicidios-v6.py y después python scripts/pausar-voz.py homicidios-v6 grave
import json
import runpy
import wave
from pathlib import Path

import numpy as np

g = runpy.run_path("scripts/empalmar-voz-homicidios-v5.py")  # rehace la v5, que siempre da lo mismo, y presta sus medidas
leer, nivel, tono, m = (g[k] for k in ("leer", "nivel", "tono", "m"))
(a, da), (b, db) = leer("homicidios-v5"), leer("homicidios-pista")


def corte(x, ws, frase):
    """El medio del silencio que hay antes de la frase, en ms, y el número de su primera palabra"""
    p = frase.split()
    i = next(k for k in range(len(ws)) if [w["texto"] for w in ws[k:k + len(p)]] == p)
    k = range(int((ws[i - 1]["inicioMs"] + 100) / 10), int((ws[i]["inicioMs"] + 150) / 10))
    mejor, ini = (0, 0), None
    for q, c in enumerate([*(np.sqrt(np.mean(x[r * 480:(r + 1) * 480] ** 2)) < 10 ** (-35 / 20) for r in k), False]):
        if c and ini is None:
            ini = q
        if not c and ini is not None:
            mejor, ini = max(mejor, (ini, q), key=lambda s: s[1] - s[0]), None
    assert mejor[1] - mejor[0] >= 8, f"no hay silencio antes de {frase}"
    return (k[0] + (mejor[0] + mejor[1]) / 2) * 10, i


wa, wb = da["palabras"], db["palabras"]
fin = (len(a) / 48, len(wa))
A = [corte(a, wa, f) for f in ("Los números", "Cayeron en", "¿Pero los", "Y en el mapa")]
B = [corte(b, wb, f) for f in ("Una pista:", "Cayeron en")]
for nombre, x, y in (("antes", a[m(corte(a, wa, "Pero solo")[0]):m(A[0][0])], b[: m(B[0][0])]), ("después", a[m(A[1][0]):m(A[2][0])], b[m(B[1][0]):])):
    print(f"la frase de {nombre}: v5 {nivel(x):.1f} dB y {tono(x):.0f} Hz, toma nueva {nivel(y):.1f} dB y {tono(y):.0f} Hz")
g = nivel(a) - nivel(b)
tramos = [(a, wa, (0, 0), A[0], 0), (b, wb, B[0], B[1], g), (a, wa, A[1], A[2], 0), (a, wa, A[3], fin, 0)]
audio, ws, ms = [], [], 0.0
for x, w, (t0, i0), (t1, i1), db_ in tramos:
    y = x[m(t0):m(t1)] * 10 ** (db_ / 20)
    y[:720] *= np.linspace(0, 1, 720)
    y[-720:] *= np.linspace(1, 0, 720)
    audio.append(y)
    ws += [{**p, "inicioMs": round(p["inicioMs"] - t0 + ms), "finMs": round(p["finMs"] - t0 + ms)} for p in w[i0:i1]]
    ms += len(y) / 48
todo = np.concatenate(audio)
assert [w["texto"] for w in ws] == " ".join(f["texto"] for f in json.loads(Path("src/datos/homicidios-v6-voz.json").read_text("utf-8"))["frases"]).split()
assert np.abs(todo).max() < 0.99
with wave.open("public/voz/homicidios-v6-40s-grave-editada.wav", "wb") as w:
    w.setparams((1, 2, 48000, 0, "NONE", ""))
    w.writeframes((todo * 32767).round().astype("<i2").tobytes())
da.update(duracionMs=round(ms), palabras=ws)
Path("src/datos/homicidios-v6-40s-grave-palabras-editadas.json").write_bytes((json.dumps(da, ensure_ascii=False, indent=1) + "\n").encode())
