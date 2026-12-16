# Cambia el final del reel de sueldos ya terminado (out/sueldos-cierre/programado.mp4, el que está en Buffer): en lugar de
# "Buscala en datina.com.ar" y el sol, la frase nueva ("Estos y otros datos, encontralos en la página de datina.com.ar").
# Imagen: el video hasta el corte (sin los dos cuadros en que el cartel parpadea), y el cierre de cierre-sueldos.mjs encima del
# último cuadro quieto. Sonido: el del video hasta el corte, la frase ya grabada (la del reel de la región) y el Himno.
# Uso, desde video/: node scripts/cierre-sueldos.mjs && python scripts/cierre-sueldos.py
import json, subprocess, wave
from pathlib import Path
import numpy as np

FS, FPS = 48000, 30
D = Path("out/sueldos-cierre")
m = json.loads(Path("src/videos/sueldos-cierre/montaje.json").read_text(encoding="utf-8"))
pal = json.loads(Path("src/datos/pbi-region-cierre-web-palabras-final.json").read_text(encoding="utf-8"))
corte, estos, (p0, p1) = m["corte"], m["estos"], m["parpadeo"]
cierre = len(list((D / "cuadros").glob("c-*.png")))
total = corte + cierre

def leer(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ruta), "-vn", "-ac", "2", "-ar", str(FS), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
rampa = lambda n: 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
def nivel(x):  # la voz mientras suena, sin las pausas
    e = np.array([np.sqrt((x[i : i + 960] ** 2).mean()) for i in range(0, len(x) - 960, 960)])
    return np.sqrt((e[e > e.max() * 0.1] ** 2).mean())

video, voz, himno = leer(D / "programado.mp4"), leer("public/voz/pbi-region-cierre-web-final.wav"), leer("public/sonidos/himno-frase-final.wav")
mezcla = np.zeros((round(total / FPS * FS), 2))

# 1. Lo de siempre hasta el corte: la voz termina en 64,2 s y la música se apaga antes de la frase nueva
fin, ini = round(corte / FPS * FS), round((corte / FPS - 0.35) * FS)
base = video[:fin].copy()
base[ini:] *= (1 - rampa(fin - ini))[:, None]
mezcla[:fin] += base

# 2. La frase nueva, al volumen de la voz del video
i0 = next(i for i, p in enumerate(pal["palabras"]) if p["texto"] == "Estos")
desde, hasta = pal["palabras"][i0]["inicioMs"] / 1000 - 0.06, pal["duracionMs"] / 1000
frase = voz[round(desde * FS) : round(hasta * FS)].copy()
n = round(0.02 * FS)
frase[:n] *= rampa(n)[:, None]
frase[-n:] *= (1 - rampa(n))[:, None]
g = nivel(video[round(57.7 * FS) : round(62.0 * FS)]) / nivel(frase)
a = round((estos / FPS - 0.06) * FS)
mezcla[a : a + len(frase)] += frase * g
finVoz = a + len(frase)

# 3. El Himno, 3 s antes de que termine la voz y más bajo mientras habla, al volumen que tiene en el video
h0 = 67.301  # dónde empieza en el video programado (medido por correlación)
t = slice(round(3 * FS), round(5 * FS))
trozo = video[round((h0 + 3) * FS) : round((h0 + 3) * FS) + 2 * FS]
k = np.sqrt((trozo**2).mean() / (himno[t] ** 2).mean())
h = finVoz - 3 * FS
env = np.interp(np.arange(len(himno)) + h, [h, h + 0.2 * FS, finVoz, finVoz + 0.3 * FS], [0, 0.22 / 0.6, 0.22 / 0.6, 1])
largo = min(len(himno), len(mezcla) - h)
mezcla[h : h + largo] += (himno * k * env[:, None])[:largo]
print(f"voz x{g:.2f}, himno x{k:.2f}, pico {20*np.log10(np.abs(mezcla).max()):.1f} dB, pico de la frase {20*np.log10(np.abs(mezcla[a:finVoz]).max()):.1f} dB")
assert np.abs(mezcla).max() < 0.89, "El sonido satura"
with wave.open(str(D / "sonido.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(FS)
    w.writeframes((np.clip(mezcla, -1, 1) * 32767).astype("<i2").tobytes())

# Los cuadros sin transparencia salen como rgb y ffmpeg reinicia el montaje a la mitad: antes, todos a rgba
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(D / "cuadros/c-%03d.png"), "-vf", "format=bgra", "-c:v", "ffv1", str(D / "sol.mkv")], check=True)

# La imagen, en una sola pasada. El parpadeo: esos cuadros repiten el anterior. Los colores, con las mismas marcas del video
filtro = (
    f"[0:v]trim=end_frame={corte},select='not(between(n,{p0},{p1}))',setpts=PTS-STARTPTS,fps={FPS},"
    f"tpad=stop_mode=clone:stop={cierre + 5},trim=end_frame={total},setpts=N/({FPS}*TB)[fondo];"
    f"[1:v]setpts=N/({FPS}*TB)+{corte}/({FPS}*TB)[sol];"
    f"[fondo][sol]overlay=format=yuv420:eof_action=pass,scale=in_color_matrix=bt601:out_color_matrix=bt601,format=yuv420p[v]"
)
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-i", str(D / "programado.mp4"), "-i", str(D / "sol.mkv"), "-i", str(D / "sonido.wav"),
     "-filter_complex", filtro, "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-threads", "6", "-colorspace", "bt470bg", "-color_range", "tv",
     "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-frames:v", str(total), str(D / "sueldos-cierre-nuevo.mp4")], check=True)
hechos = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", str(D / "sueldos-cierre-nuevo.mp4")], capture_output=True, text=True).stdout.strip()
assert int(hechos) == total, f"El video tiene {hechos} cuadros y no {total}"
print(f"listo: {total} cuadros, {total / FPS:.1f} s")
