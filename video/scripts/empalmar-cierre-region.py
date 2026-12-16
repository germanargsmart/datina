# Pone otra frase final en la voz ya grabada del reel de la región (PbiReelRegion), sin volver a grabar el resto.
# Pedido del autor del 22 de diciembre de 2026: dos pruebas de cierre, "Estos y otros datos, encontralos en la página de
# datina.com.ar" (web) y la misma con "en el link de mi perfil" (perfil), en lugar de "Más datos, en Datina."
#
# Uso, desde video/:  python scripts/empalmar-cierre-region.py
# Lee:     la voz final del reel (pbi-reel-region-40s-grave-final) y cada toma nueva (pbi-region-cierre-<id>-40s-grave), que
#          dice "Te leemos en los comentarios." adelante para que el tono sea el mismo: esa parte se descarta
# Escribe: public/voz/pbi-region-cierre-<id>-final.wav y src/datos/pbi-region-cierre-<id>-palabras-final.json
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

PAUSA = 0.5  # s de silencio entre "comentarios." y la frase nueva
FUNDIDO = 0.015
UMBRAL = -35.0
video = Path(__file__).resolve().parent.parent
voz, datos = video / "public" / "voz", video / "src" / "datos"


def leer(p):
    with wave.open(str(p)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (48000, 1, 2)
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768


SR = 48000
N = SR // 100


def quieto(x, cerca):
    """El tramo por debajo de -35 dB más largo a menos de 0,4 s de `cerca`: (comienzo, final) en segundos."""
    v = x[: len(x) // N * N].reshape(-1, N)
    q = 20 * np.log10(np.sqrt((v**2).mean(axis=1)) + 1e-9) < UMBRAL
    tramos, ini = [], None
    for i, s in enumerate(np.append(q, False)):
        if s and ini is None:
            ini = i
        if not s and ini is not None:
            tramos.append((ini / 100, i / 100))
            ini = None
    cerca_de = [t for t in tramos if t[0] - 0.4 < cerca < t[1] + 0.4]
    a, b = max(cerca_de, key=lambda t: t[1] - t[0])
    if b - a < 0.15:
        raise SystemExit(f"No hay un silencio para cortar cerca de {cerca:.2f} s")
    return a, b


def tratar(p):
    """El mismo pasaaltos y la misma compresión suave que editar-voz.mjs le puso a la voz del reel. No cambia la duración."""
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(p), "-af", "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=60:makeup=2", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, dtype=np.float32).astype(float)


def nivel(x):
    y = x[np.abs(x) > 0.01]
    return 20 * np.log10(np.sqrt((y**2).mean()))


base = leer(voz / "pbi-reel-region-40s-grave-final.wav")
tb = json.loads((datos / "pbi-reel-region-40s-grave-palabras-final.json").read_text(encoding="utf-8"))
corte = next(i for i, p in enumerate(tb["palabras"]) if p["texto"] == "Más" and tb["palabras"][i + 1]["texto"] == "datos,")
a0, b0 = quieto(base, tb["palabras"][corte]["inicioMs"] / 1000)
te = next(i for i, p in enumerate(tb["palabras"]) if p["texto"] == "Te")
frase_base = base[int((tb["palabras"][te]["inicioMs"] / 1000 - 0.05) * SR) : int(a0 * SR)]

for id_ in ("web", "perfil"):
    x = tratar(voz / f"pbi-region-cierre-{id_}-40s-grave.wav")
    ps = json.loads((datos / f"pbi-region-cierre-{id_}-40s-grave-palabras.json").read_text(encoding="utf-8"))
    k = next(i for i, p in enumerate(ps) if p["text"] == "Estos")
    a1, b1 = quieto(x, ps[k]["startMs"] / 1000)
    # el mismo volumen que la voz del reel, medido sobre la misma frase en las dos tomas
    ganancia = nivel(frase_base) - nivel(x[: int(a1 * SR)])
    cola = x[int((b1 - 0.06) * SR) :] * 10 ** (ganancia / 20)
    pico = np.abs(cola).max()
    # los pocos picos que pasan de -1,5 dB se redondean, sin bajar toda la frase
    alto = 0.7
    fuera = np.abs(cola) > alto
    cola[fuera] = np.sign(cola[fuera]) * (alto + (0.84 - alto) * np.tanh((np.abs(cola[fuera]) - alto) / (0.84 - alto)))
    cabeza = base[: int((a0 + 0.12) * SR)].copy()
    nf = int(FUNDIDO * SR)
    cabeza[-nf:] *= np.linspace(1, 0, nf)
    cola[:nf] *= np.linspace(0, 1, nf)
    aire = PAUSA - 0.12 - 0.06
    y = np.concatenate([cabeza, np.zeros(int(aire * SR)), cola])
    corre = (len(cabeza) / SR + aire - (b1 - 0.06)) * 1000
    palabras = tb["palabras"][:corte] + [
        {"texto": p["text"], "inicioMs": round(max(p["startMs"], b1 * 1000 if i == 0 else 0) + corre), "finMs": round(p["endMs"] + corre)}
        for i, p in enumerate(ps[k:])
    ]
    dur = round(len(y) / SR * 1000)
    palabras[-1]["finMs"] = min(palabras[-1]["finMs"], dur)
    with wave.open(str(voz / f"pbi-region-cierre-{id_}-final.wav"), "wb") as w:
        w.setparams((1, 2, SR, 0, "NONE", ""))
        w.writeframes(np.round(y * 32767).astype(np.int16).tobytes())
    (datos / f"pbi-region-cierre-{id_}-palabras-final.json").write_text(
        json.dumps({"duracionMs": dur, "tramos": tb["tramos"], "pausas": tb["pausas"], "palabras": palabras}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"{id_}: {dur / 1000:.2f} s, ganancia {ganancia:+.1f} dB, pico {pico:.2f} ({100 * fuera.mean():.2f}% redondeado), nivel de la frase nueva {nivel(cola):.1f} dB (la anterior, {nivel(frase_base):.1f})")
    print("  " + " ".join(f"{p['texto']}@{p['inicioMs']}" for p in palabras[corte - 1 :]))
