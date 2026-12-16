# El tono de la voz, frase por frase: sirve para saber si una frase empalmada desentona con el resto.
# Uso, desde video/:  python scripts/tono-voz.py <tema> [final | editada] [copia]
import json, sys, wave
from pathlib import Path
import numpy as np
tema, cual, copia = sys.argv[1], (sys.argv[2:] + ["final"])[0], (sys.argv[3:] + [""])[0]
T, fin = 48000, f"-{copia}" if copia else ""
b = f"{tema}-40s-grave"
with wave.open(str(Path("public/voz") / f"{b}-{cual}{fin}.wav")) as w:
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
p = json.loads((Path("src/datos") / f"{b}-palabras-{'final' if cual == 'final' else 'editadas'}{fin}.json").read_text("utf8"))["palabras"]
def tono(s):
    r = []
    for k in range(0, len(s) - 2400, 960):
        y = s[k:k + 2400]
        if np.sqrt(np.mean(y ** 2)) < 0.03: continue
        n = np.fft.irfft(np.abs(np.fft.rfft(y - y.mean(), 8192)) ** 2)[:800]
        q = 150 + int(np.argmax(n[150:]))
        if n[q] > 0.5 * n[0]: r.append(T / q)
    return np.array(r)
i = 0
for j, q in enumerate(p):
    if q["texto"][-1] in ".?:,!" and (j - i >= 1 or q["texto"][-1] in ".?"):
        s = x[int(p[i]["inicioMs"] * 48):int(q["finMs"] * 48)]; r = tono(s)
        db = 20 * np.log10(np.sqrt(np.mean(s ** 2)))
        if len(r): print(f"{p[i]['inicioMs'] / 1000:6.1f} s  {np.median(r):4.0f} Hz ({np.percentile(r, 15):.0f} a {np.percentile(r, 85):.0f})  {db:5.1f} dB  {' '.join(w['texto'] for w in p[i:j + 1])}")
        i = j + 1
