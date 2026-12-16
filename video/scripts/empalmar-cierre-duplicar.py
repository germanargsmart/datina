"""Pone el cierre de la primera grabación del reel de duplicar ("Estos y otros datos...") en la segunda (23 de diciembre de 2026).
La misma voz y la misma frase: en la segunda toma "encontralos" se oía "encontraros" (Whisper, dos veces). No gasta créditos.
Uso, desde video/, después de editar-voz.mjs y antes de pausar-voz.py:  python scripts/empalmar-cierre-duplicar.py CARPETA_ANTERIOR
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

N = "pbi-duplicar-40s-grave"
ant = Path(sys.argv[1])
rutas = {"nueva": (Path("public/voz"), Path("src/datos")), "anterior": (ant, ant)}
SR = 48000

def leer(cual):
    voz, datos = rutas[cual]
    with wave.open(str(voz / f"{N}-editada.wav")) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2)
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    d = json.loads((datos / f"{N}-palabras-editadas.json").read_text(encoding="utf-8"))
    i = max(k for k, p in enumerate(d["palabras"]) if p["texto"] == "Estos")
    a, b = d["palabras"][i - 1]["finMs"], d["palabras"][i]["inicioMs"]
    # el punto más callado entre las dos frases, en ventanas de 10 ms
    ms = min(range(int(a) - 60, int(b) + 1, 5), key=lambda t: np.abs(x[t * 48:(t + 10) * 48]).mean()) + 5
    return x, d, i, ms

x, d, i, corte = leer("nueva")
y, e, j, corte2 = leer("anterior")
assert [p["texto"] for p in d["palabras"][i:]] == [p["texto"] for p in e["palabras"][j:]], "la frase del cierre no es la misma"
cola = y[corte2 * 48:]
rms = lambda s: np.sqrt((s[np.abs(s) > 300] ** 2).mean())
ganancia = rms(x[corte * 48:]) / rms(cola)
cola = cola * ganancia
cabeza = x[: corte * 48].copy()
f = int(0.015 * SR)
cabeza[-f:] *= np.linspace(1, 0, f)
cola[:f] *= np.linspace(0, 1, f)
z = np.concatenate([cabeza, cola])
assert np.abs(z).max() < 32767
with wave.open(f"public/voz/{N}-editada.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(z.astype(np.int16).tobytes())
mueve = corte - corte2
d["palabras"] = d["palabras"][:i] + [{**p, "inicioMs": p["inicioMs"] + mueve, "finMs": p["finMs"] + mueve} for p in e["palabras"][j:]]
if "duracionMs" in d:
    d["duracionMs"] = round(len(z) / 48)
Path(f"src/datos/{N}-palabras-editadas.json").write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
print(f"Corte en {corte} ms (nueva) y {corte2} ms (anterior), {20 * np.log10(ganancia):+.1f} dB, {len(z) / SR:.1f} s")
