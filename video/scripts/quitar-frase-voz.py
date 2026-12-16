# Saca una frase entera de una voz ya grabada y editada, sin volver a grabarla: no gasta créditos. Es recortar-voz.mjs para cualquier voz y sin
# un segundo guion. Pedido del autor del 26 de diciembre de 2026: el reel del empleo en blanco sin "Y van cuatro presidentes".
#
# Uso, desde video/:  python scripts/quitar-frase-voz.py <tema> <voz> <copia> <primera palabra> <última palabra>
# Lee y escribe: public/voz/<tema>-40s-<voz>-editada.wav y src/datos/<tema>-40s-<voz>-palabras-editadas.json. Los anteriores (y los -final) quedan
# guardados con "-<copia>" al final del nombre. Después: el programa del guion y python scripts/pausar-voz.py <tema> <voz>
# Corta en el punto más callado de cada uno de los dos huecos, con fundidos de 15 ms.
import json
import shutil
import sys
import wave
from pathlib import Path

import numpy as np

tema, voz, copia, primera, ultima = sys.argv[1:6]
base = f"{tema}-40s-{voz}"
wav, datos = Path(f"public/voz/{base}-editada.wav"), Path(f"src/datos/{base}-palabras-editadas.json")
d = json.loads(datos.read_text("utf8"))
p = d["palabras"]
b = next(i for i, x in enumerate(p) if x["texto"] == ultima)
a = max(i for i in range(b) if p[i]["texto"] == primera)
with wave.open(str(wav)) as w:
    par, x = w.getparams(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
assert par.nchannels == 1 and par.sampwidth == 2
R = par.framerate


def callado(desde, hasta):
    """El centro de la ventana de 20 ms con menos volumen entre el final de una palabra y el comienzo de la otra (con 90 ms de margen)"""
    n, i0, i1 = int(R * 0.02), int((desde - 90) * R / 1000), int((hasta + 90) * R / 1000)
    c = min(range(i0, i1 - n, n // 4), key=lambda i: np.sqrt((x[i : i + n] ** 2).mean()))
    print(f"corte en {(c + n / 2) / R:.3f} s, {20 * np.log10(max(1, np.sqrt((x[c : c + n] ** 2).mean())) / 32768):.0f} dB")
    return c + n // 2


c1, c2 = callado(p[a - 1]["finMs"], p[a]["inicioMs"]), callado(p[b]["finMs"], p[b + 1]["inicioMs"])
f = int(R * 0.015)
izq, der, r = x[:c1].copy(), x[c2:].copy(), np.linspace(0, 1, f)
izq[-f:] *= r[::-1]
der[:f] *= r
for o in (wav, datos, Path(f"public/voz/{base}-final.wav"), Path(f"src/datos/{base}-palabras-final.json")):
    g = o.with_name(f"{o.stem}-{copia}{o.suffix}")
    if o.exists() and not g.exists():
        shutil.copy2(o, g)
with wave.open(str(wav), "wb") as w:
    w.setparams(par)
    w.writeframes(np.concatenate([izq, der]).astype(np.int16).tobytes())
fuera = (c2 - c1) * 1000 / R
d["palabras"] = p[:a] + [{**q, "inicioMs": round(q["inicioMs"] - fuera), "finMs": round(q["finMs"] - fuera)} for q in p[b + 1 :]]
d["duracionMs"] = round(d["duracionMs"] - fuera)
d["tramos"] = [[0, d["duracionMs"]]]
datos.write_bytes((json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode("utf8"))
print("Sale:", " ".join(q["texto"] for q in p[a : b + 1]), f"({fuera:.0f} ms)")
