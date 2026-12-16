"""Cambia, en la voz del reel de duplicar, las frases de los países por las grabadas el 23 de diciembre de 2026 (Chile, Uruguay,
Colombia y la Argentina). La misma voz, velocidad y estabilidad. El resto es la voz que le gustó al autor. No gasta créditos.
Uso, desde video/, después de editar-voz.mjs pbi-duplicar-paises-40s-grave y antes de pausar-voz.py pbi-duplicar grave:
  python scripts/empalmar-paises-duplicar.py out/pbi-duplicar/version-fitito/voz   (la carpeta con la voz anterior)
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR, N = 48000, "pbi-duplicar-40s-grave"

def leer(voz, datos, nombre):
    with wave.open(str(Path(voz) / f"{nombre}-editada.wav")) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2)
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    return x, json.loads((Path(datos) / f"{nombre}-palabras-editadas.json").read_text(encoding="utf-8"))

def corte(x, p, i):
    """El punto más callado antes de la palabra i, en ventanas de 10 ms"""
    a, b = p[i - 1]["finMs"], p[i]["inicioMs"]
    return min(range(int(a) - 60, int(b) + 1, 5), key=lambda t: np.abs(x[t * 48 : (t + 10) * 48]).mean()) + 5

x, d = leer(sys.argv[1], sys.argv[1], N)
y, e = leer("public/voz", "src/datos", "pbi-duplicar-paises-40s-grave")
p, q = d["palabras"], e["palabras"]
textos = [w["texto"] for w in p]
i, j = next(k for k in range(len(p)) if textos[k : k + 3] == ["A", "su", "propio"]), textos.index("Entonces:")
c1, c2 = corte(x, p, i), corte(x, p, j)
rms = lambda s: np.sqrt((s[np.abs(s) > 300] ** 2).mean())
viejo, resto = x[c1 * 48 : c2 * 48], np.concatenate([x[: c1 * 48], x[c2 * 48 :]])
g = rms(viejo) / rms(y)
partes = [x[: c1 * 48].copy(), y * g, x[c2 * 48 :].copy()]
f = int(0.015 * SR)
for k, s in enumerate(partes):
    if k < 2: s[-f:] *= np.linspace(1, 0, f)
    if k > 0: s[:f] *= np.linspace(0, 1, f)
z = np.concatenate(partes)
assert np.abs(z).max() < 32767
largo = len(y) / 48
mover = lambda ws, m: [{**w, "inicioMs": round(w["inicioMs"] + m), "finMs": round(w["finMs"] + m)} for w in ws]
d["palabras"] = p[:i] + mover(q, c1) + mover(p[j:], c1 + largo - c2)
d["duracionMs"] = round(len(z) / 48)
with wave.open(f"public/voz/{N}-editada.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(z.astype(np.int16).tobytes())
Path(f"src/datos/{N}-palabras-editadas.json").write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
print(f"Sale de {c1} a {c2} ms, entran {largo:.0f} ms, {20 * np.log10(g):+.1f} dB. Total {len(z) / SR:.1f} s")
