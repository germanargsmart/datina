# Mide lo que sostiene o pierde la atención en un video con voz (ATENCION.md, 15 de diciembre de 2026): cuándo termina la
# pregunta del título, cuándo llega la primera cifra, la velocidad y las pausas de la voz, la cola sin datos al final y
# cuánto se mueve la imagen. Sirve para comparar una versión con la anterior: los números no tienen una referencia de afuera.
#
# Uso, desde video/:  python scripts/medir-atencion.py natalidad-preguntas out/otros-datos/natalidad-preguntas-v2-master.mp4
# Lee src/datos/<nombre>-40s-claudio-palabras-editadas.json y public/voz/<nombre>-40s-claudio-editada.wav.
# Un video de otro (una referencia), sin los tiempos de su voz:  python scripts/medir-atencion.py --solo-imagen <video>
# El video se lleva a 30 cuadros por segundo y a 108 x 192, también si es apaisado: sirve para comparar el ritmo, no la imagen.
#
# - Las pausas se miden en el audio de la voz (silencedetect a -35 dB, desde 0,12 s): los tiempos de las palabras meten el
#   silencio dentro de la última palabra de cada frase y no sirven para eso.
# - Las palabras por minuto cuentan cada cifra como una palabra: la velocidad real es algo mayor.
# - La imagen: cada cuadro, a un décimo de su tamaño y en color, contra el de 200 ms antes. Un punto cambia si alguno de
#   sus tres colores se mueve más de 25 sobre 255 (en grises, el mapa que pasa de gris a amarillo casi no contaba:
#   prueba del 15 de diciembre de 2026). "Cambio grande" es más del 2% de la pantalla. "Algún cambio", más del 0,3%. "Corte", más de un tercio de
#   la pantalla de un cuadro al siguiente (los que caen a menos de medio segundo cuentan como uno).
import json, re, subprocess, sys, statistics as st
import numpy as np

SOLO_IMAGEN = sys.argv[1] == "--solo-imagen"
nombre, video = (sys.argv[2], sys.argv[2]) if SOLO_IMAGEN else (sys.argv[1], sys.argv[2])
FPS, ATRAS, W, H = 30, 6, 108, 192
s = lambda ms: ms / 1000
if not SOLO_IMAGEN:
    voz = json.load(open(f"src/datos/{nombre}-40s-claudio-palabras-editadas.json", encoding="utf-8"))
    p = voz["palabras"]

# La voz
def medir_voz():
  global fin_pregunta, cifra, cierre, largo_voz, pausas
  fin_pregunta = next(w for w in p if w["texto"].endswith("?"))
  es_anio = lambda t: re.fullmatch(r"\d{4}[,.:]?", t)
  cifra = next((w for w in p if re.search(r"\d", w["texto"]) and not es_anio(w["texto"])), None)
  cierre = next((i for i, w in enumerate(p) if i > len(p) * 0.75 and w["texto"].startswith("¿")), None)
  # el final: la pregunta para los comentarios, o "Contanos en los comentarios..." (el final 2 del 15/12/2026), o "Conocé..."
  cierre = cierre if cierre is not None else next((i for i, w in enumerate(p) if i > len(p) * 0.75 and w["texto"].lower().startswith(("contanos", "conocé"))), len(p))
  largo_voz = s(p[-1]["finMs"] - p[0]["inicioMs"])
  wav = f"public/voz/{nombre}-40s-claudio-editada.wav"
  salida = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "silencedetect=noise=-35dB:d=0.12", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
  inicios = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", salida)]
  duraciones = [float(x) for x in re.findall(r"silence_duration: ([0-9.]+)", salida)]
  pausas = [d for i, d in zip(inicios, duraciones) if i > 0.05 and i + d < s(voz["duracionMs"]) - 0.05]

# La imagen
crudo = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={FPS},scale={W}:{H},format=rgb24", "-f", "rawvideo", "-"],
                       capture_output=True, check=True).stdout
v = np.frombuffer(crudo, dtype=np.uint8).reshape(-1, H, W, 3).astype(np.int16)
n = len(v)
cambia = lambda a, b: np.mean(np.abs(a - b).max(axis=2) > 25)
parte = np.zeros(n)
for i in range(ATRAS, n):
    parte[i] = cambia(v[i], v[i - ATRAS])
salto = np.zeros(n)
for i in range(1, n):
    salto[i] = cambia(v[i], v[i - 1])

def tramo_quieto(mov):
    mayor, desde, largo = 0, 0, 0
    for i, m in enumerate(mov):
        largo = 0 if m else largo + 1
        if largo > mayor:
            mayor, desde = largo, i - largo + 1
    return mayor / FPS, desde / FPS

cortes = []
for i in np.where(salto > 0.35)[0]:  # una transición de varios cuadros cuenta una sola vez
    if not cortes or i - cortes[-1] > FPS // 2:
        cortes.append(i)
grande, algo = parte > 0.02, parte > 0.003
largo_video = n / FPS
print(f"{nombre} ({video}): {largo_video:.1f} s")
if SOLO_IMAGEN:
    primero = np.where(grande)[0]
    print(f"  primer cambio grande: " + (f"{primero[0] / FPS:.1f} s" if len(primero) else "ninguno"))
    print(f"  primer corte: " + (f"{cortes[0] / FPS:.1f} s" if cortes else "ninguno") + f", {len(cortes) / largo_video * 60:.0f} cortes por minuto")
    print(f"  imagen: cambio grande el {grande.mean():.0%} del tiempo, algún cambio el {algo.mean():.0%}, {len(cortes)} cortes")
    print(f"  sin cambio grande: el tramo más largo, %.1f s desde %.1f s" % tramo_quieto(grande))
    print(f"  sin ningún cambio: el tramo más largo, %.1f s desde %.1f s" % tramo_quieto(algo))
    sys.exit()
medir_voz()
print(f"  termina la pregunta del título: {s(fin_pregunta['finMs']):.1f} s")
print(f"  primera cifra dicha, sin contar años: " + (f"{s(cifra['inicioMs']):.1f} s ({cifra['texto']})" if cifra else "ninguna"))
print(f"  voz: {len(p) / largo_voz * 60:.0f} palabras por minuto")
print(f"  pausas en el audio: mediana {st.median(pausas):.2f} s, la más larga {max(pausas):.2f} s, de medio segundo o más: "
      f"{sum(d >= 0.5 for d in pausas)}, silencio {sum(pausas) / largo_voz:.0%} de la voz")
print(f"  desde la última frase con dato hasta el final: {largo_video - s(p[cierre - 1]['finMs']):.1f} s "
      f"({(largo_video - s(p[cierre - 1]['finMs'])) / largo_video:.0%} del video)")
print(f"  imagen: cambio grande el {grande.mean():.0%} del tiempo, algún cambio el {algo.mean():.0%}, {len(cortes)} cortes")
print(f"  sin cambio grande: el tramo más largo, %.1f s desde %.1f s" % tramo_quieto(grande))
print(f"  sin ningún cambio: el tramo más largo, %.1f s desde %.1f s" % tramo_quieto(algo))
