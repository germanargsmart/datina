# Pone las pausas de la partitura en una voz ya grabada y editada, sin volver a grabarla: no gasta créditos.
# Pedido del autor del 16 de diciembre de 2026: la cadencia de la voz tiene que acompañar lo que se ve. eleven_v4 no
# hace caso a los "..." ni a menos estabilidad (15/12/2026) y las mayúsculas no cambian la lectura (muestra del
# 16/12/2026): las pausas se ponen después, con la medida exacta que pide cada imagen.
#
# Uso, desde video/:  python scripts/pausar-voz.py <tema>
# Lee:     src/datos/<tema>-voz.json (cada frase con su `pausa`: el silencio total, en ms, que tiene que quedar
#          después de ella), public/voz/<tema>-40s-claudio-editada.wav y src/datos/<tema>-40s-claudio-palabras-editadas.json
# Escribe: public/voz/<tema>-40s-claudio-final.wav y src/datos/<tema>-40s-claudio-palabras-final.json
#
# La pausa se mide como medir-atencion.py y recortar-voz.mjs: silencio por debajo de −35 dB. Se busca desde el medio
# del hueco entre las dos frases hacia los dos lados, y el silencio que falta se agrega en el medio de ese tramo, con
# fundidos de 15 ms en cada unión, como editar-voz.mjs. Nunca corta una palabra. Una pausa que ya es más larga que la
# pedida no se acorta. Se puede correr las veces que haga falta: siempre parte de la voz editada.
import json
import sys
import wave
from pathlib import Path

import numpy as np

VENTANA = 0.010  # s
UMBRAL = -35.0  # dB, el de silencedetect en medir-atencion.py y recortar-voz.mjs
FUNDIDO = 0.015  # s
video = Path(__file__).resolve().parent.parent
tema = sys.argv[1] if len(sys.argv) > 1 else None
# la voz: la segunda palabra (python scripts/pausar-voz.py petroleo-reel grave). Sin ella, claudio
VOZ = sys.argv[2] if len(sys.argv) > 2 else "claudio"
if not tema:
    sys.exit("Uso: python scripts/pausar-voz.py <tema>")
datos = video / "src" / "datos"
voz = video / "public" / "voz"
frases = json.loads((datos / f"{tema}-voz.json").read_text(encoding="utf-8"))["frases"]
editada = json.loads((datos / f"{tema}-40s-{VOZ}-palabras-editadas.json").read_text(encoding="utf-8"))
palabras = editada["palabras"]  # {texto, inicioMs, finMs}, como lo escribe editar-voz.mjs

with wave.open(str(voz / f"{tema}-40s-{VOZ}-editada.wav")) as w:
    sr = w.getframerate()
    params = w.getparams()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).copy()

n = int(VENTANA * sr)
v = x[: len(x) // n * n].astype(float).reshape(-1, n) / 32768
db = 20 * np.log10(np.sqrt((v**2).mean(axis=1)) + 1e-9)
quieta = db < UMBRAL

# La última palabra de cada frase, por posición
escritas = sum((f["texto"].split() for f in frases), [])
if [p["texto"] for p in palabras] != escritas:
    sys.exit("Las palabras de la voz no son las del guion: grabar de nuevo o revisar el guion")
fin_de_frase = []
i = 0
for f in frases:
    i += len(f["texto"].split())
    fin_de_frase.append(i - 1)


def silencio(fin_ms, inicio_ms):
    """El tramo quieto alrededor del hueco entre dos palabras, en ventanas: (comienzo, final).
    Los tiempos por carácter no marcan bien dónde termina el sonido: se parte de la ventana más quieta del hueco y
    se extiende hacia los dos lados mientras siga quieto (hasta 600 ms para cada lado)."""
    # los tiempos por carácter a veces ponen el final de la palabra después del silencio: se mira desde 300 ms antes
    a, b = int((fin_ms - 300) / 1000 / VENTANA), int((inicio_ms + 100) / 1000 / VENTANA) + 1
    c = a + int(np.argmin(db[a:b])) if b > a else a
    if not quieta[c]:
        return (c, c)
    tope = int(0.6 / VENTANA)
    ini = c
    while ini > max(0, c - tope) and quieta[ini - 1]:
        ini -= 1
    fin = c + 1
    while fin < min(len(quieta), c + tope) and quieta[fin]:
        fin += 1
    return (ini, fin)


cortes = []  # (muestra donde se agrega, ms que se agregan, índice de la primera palabra que se corre)
informe = []
for k, f in enumerate(frases[:-1]):
    ult = fin_de_frase[k]
    sig = palabras[ult + 1]
    # se busca desde un poco antes del final de la palabra (los tiempos por carácter cortan antes de que suene el final)
    a, b = silencio(palabras[ult]["finMs"], sig["inicioMs"])
    hay = (b - a) * VENTANA * 1000
    falta = max(0, f["pausa"] - hay)
    if falta > 0:
        medio = int((a + b) / 2 * n)
        cortes.append((medio, int(round(falta)), ult + 1))
    informe.append((f["id"], f["pausa"], round(hay), round(hay + falta)))

# Se agregan de atrás para adelante, para que las posiciones no se corran
y = x.astype(float)
nf = int(FUNDIDO * sr)
rampa = np.linspace(1, 0, nf)
picos = []
for muestra, ms, _ in sorted(cortes, reverse=True):
    tramo = x[muestra - nf : muestra + nf].astype(float) / 32768
    picos.append(20 * np.log10(np.sqrt((tramo**2).mean()) + 1e-9))
    antes, despues = y[:muestra].copy(), y[muestra:].copy()
    antes[-nf:] *= rampa
    despues[:nf] *= rampa[::-1]
    y = np.concatenate([antes, np.zeros(int(ms / 1000 * sr)), despues])
y = np.round(y).astype(np.int16)
# En cada unión la voz tiene que estar en silencio: los 30 ms alrededor del corte, por debajo de −35 dB
if max(picos, default=-99) > UMBRAL:
    sys.exit(f"Un corte cae sobre sonido ({max(picos):.1f} dB): revisar")
salida = [dict(p) for p in palabras]
for _, ms, desde in cortes:
    for p in salida[desde:]:
        for c in ("inicioMs", "finMs"):
            p[c] += ms

with wave.open(str(voz / f"{tema}-40s-{VOZ}-final.wav"), "wb") as w:
    w.setparams(params)
    w.writeframes(y.tobytes())
# Mismo formato que la voz editada. `tramos` sigue en el tiempo de la grabación original y `pausas` dice dónde se
# agregó silencio en la voz editada (ms desde el comienzo, ms agregados)
final = {
    "duracionMs": round(len(y) / sr * 1000),
    "tramos": editada["tramos"],
    "pausas": [[round(m / sr * 1000), ms] for m, ms, _ in sorted(cortes)],
    "palabras": salida,
}
(datos / f"{tema}-40s-{VOZ}-palabras-final.json").write_text(
    json.dumps(final, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
)

print(f"De {len(x) / sr:.1f} s a {len(y) / sr:.1f} s. El corte más fuerte: {max(picos, default=-99):.1f} dB (tope -35)")
print(f"{'frase':12s} pedida  había  queda (ms)")
for id_, pedida, hay, queda in informe:
    print(f"{id_:12s} {pedida:6d} {hay:6d} {queda:6d}")
