# Pone "futbolista" en el título del reel de Messi sin grabar de nuevo (21 de diciembre de 2026). El autor pidió que el
# comienzo diga "el mejor futbolista de la historia": la palabra sale de la frase siguiente de la misma toma ("ningún
# futbolista juntó tantos"). No gasta créditos.
#
# Uso, desde video/:  python scripts/injertar-messi.py    y después editar-voz.mjs y pausar-voz.py, como siempre
# Lee:     la toma original, que guarda una sola vez con "-original" (public/voz/ y src/datos/)
# Escribe: public/voz/messi-microdata-40s-grave.wav y src/datos/messi-microdata-40s-grave-palabras.json
import json
import shutil
import wave
from pathlib import Path

import numpy as np

video = Path(__file__).resolve().parent.parent
BASE = "messi-microdata-40s-grave"
wav, wav0 = (video / "public/voz" / f"{BASE}{s}.wav" for s in ("", "-original"))
pal, pal0 = (video / "src/datos" / f"{BASE}{s}-palabras.json" for s in ("", "-original"))
for a, b in ((wav, wav0), (pal, pal0)):
    if not b.exists():
        shutil.copy2(a, b)

with wave.open(str(wav0)) as w:
    params, sr = w.getparams(), w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
palabras = json.loads(pal0.read_text(encoding="utf-8"))
if [p["text"] for p in palabras[5:10]] != ["el", "mejor", "de", "la", "historia?"] or palabras[17]["text"] != "futbolista":
    raise SystemExit("La toma original no es la del 20 de diciembre de 2026")


# El punto más callado de cada tramo, en ventanas de 6 ms: ahí se corta
def valle(desde, hasta):
    n = int(0.006 * sr)
    ts = range(int(desde * sr / 1000), int(hasta * sr / 1000), sr // 1000)
    return min(ts, key=lambda t: (x[t - n // 2 : t + n // 2] ** 2).mean())


corte = valle(1135, 1170)  # entre "mejor" y "de"
ini, fin = valle(4965, 5005), valle(5415, 5460)  # "futbolista", entera
F = int(0.008 * sr)  # 8 ms de fundido cruzado en cada unión
sube = np.sin(np.linspace(0, np.pi / 2, F)) ** 2


def unir(a, b):
    return np.concatenate([a[:-F], a[-F:] * (1 - sube) + b[:F] * sube, b[F:]])


y = unir(unir(x[:corte], x[ini:fin]), x[corte:])
with wave.open(str(wav), "wb") as w:
    w.setparams(params)
    w.writeframes(np.clip(np.round(y), -32768, 32767).astype(np.int16).tobytes())

ms = lambda n: round(n * 1000 / sr)
corrida = ms(len(y) - len(x))
nueva = {"text": "futbolista", "startMs": ms(corte), "endMs": ms(corte) + corrida, "timestampMs": ms(corte), "confidence": 1}
palabras[6]["endMs"] = min(palabras[6]["endMs"], ms(corte))
for p in palabras[7:]:
    for k in ("startMs", "endMs", "timestampMs"):
        p[k] += corrida
pal.write_text(json.dumps(palabras[:7] + [nueva] + palabras[7:], ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
print(f"Corte en {ms(corte)} ms, palabra de {ms(ini)} a {ms(fin)} ms, {corrida} ms más de voz")
