"""Pasa "Se mide con el PBI por persona..." a después de "La Argentina, todavía no.", para los dos reels del 24 de diciembre de 2026
(el autor: "correlo en los dos"). Las mismas palabras y la misma grabación: no gasta créditos. La voz anterior no se toca.
Uso, desde video/:  python scripts/reordenar-voz-duplicar.py  y después  python scripts/pausar-voz.py pbi-duplicar-orden grave
Lee la voz editada y el guion de pbi-duplicar. Escribe los mismos archivos con el nombre pbi-duplicar-orden."""
import json
import wave
from pathlib import Path

import numpy as np

SR, A, B = 48000, "pbi-duplicar", "pbi-duplicar-orden"
datos, voz = Path("src/datos"), Path("public/voz")
guion = json.loads((datos / f"{A}-voz.json").read_text(encoding="utf-8"))
d = json.loads((datos / f"{A}-40s-grave-palabras-editadas.json").read_text(encoding="utf-8"))
with wave.open(str(voz / f"{A}-40s-grave-editada.wav")) as w:
    assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2)
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
p, frases = d["palabras"], guion["frases"]

# Dónde empieza cada frase, en palabras y en ms: el punto más callado entre las dos
inicio, k = {}, 0
for f in frases:
    inicio[f["id"]] = k
    k += len(f["texto"].split())
def corte(i):
    a, b = int(p[i - 1]["finMs"]), int(p[i]["inicioMs"])
    return min(range(a - 220, b + 60, 5), key=lambda t: np.abs(x[t * 48 : (t + 20) * 48]).mean()) + 10
i, j, m = inicio["medida"], inicio["vecinos"], inicio["entonces"]
ci, cj, cm = corte(i), corte(j), corte(m)
for c in (ci, cj, cm):
    db = 20 * np.log10(np.sqrt((x[(c - 15) * 48 : (c + 15) * 48] ** 2).mean()) / 32768 + 1e-9)
    print(f"corte en {c} ms: {db:.0f} dB")
    assert db < -35, "Un corte cae sobre sonido"
partes = [x[: ci * 48], x[cj * 48 : cm * 48], x[ci * 48 : cj * 48], x[cm * 48 :]]
partes = [s.copy() for s in partes]
n = int(0.015 * SR)
for q, s in enumerate(partes):
    if q < 3: s[-n:] *= np.linspace(1, 0, n)
    if q > 0: s[:n] *= np.linspace(0, 1, n)
z = np.concatenate(partes)
mover = lambda ws, ms: [{**w, "inicioMs": w["inicioMs"] + ms, "finMs": w["finMs"] + ms} for w in ws]
d["palabras"] = p[:i] + mover(p[j:m], ci - cj) + mover(p[i:j], cm - cj) + p[m:]
# Las pausas: después de los países hay una más corta que antes de "Entonces"
pausa = {"todavia": 1200, "medida": 1000}
fr = {f["id"]: {**f, "pausa": pausa.get(f["id"], f["pausa"])} for f in frases}
orden = [f["id"] for f in frases if f["id"] != "medida"]
orden.insert(orden.index("entonces"), "medida")
guion["frases"] = [fr[o] for o in orden]
guion["frases"] = [{**f, "ve": ""} for f in guion["frases"]]
assert [w["texto"] for w in d["palabras"]] == [t for f in guion["frases"] for t in f["texto"].split()]
escribe = lambda nombre, dato: (datos / nombre).write_text(json.dumps(dato, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
escribe(f"{B}-voz.json", guion)
escribe(f"{B}-40s-grave-palabras-editadas.json", d)
with wave.open(str(voz / f"{B}-40s-grave-editada.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(np.round(z).astype(np.int16).tobytes())
