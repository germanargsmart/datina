# Saca del reel de sueldos el tramo "¿Se gana más que antes?" (compara con 1996 y 2013, que el sitio no muestra), sin grabar nada.
# Imagen: hasta el cuadro 1469 (el papel amarillo que sube, antes de que aparezca el título), unos cuadros del fondo solo, y desde el
# 1890 (el cartel "¿Cuánto se gana en tu provincia?" sin restos del gráfico). Sonido: lo mismo, con un fundido corto.
# Uso, desde video/: python scripts/recorte-sueldos.py   (después de cierre-sueldos.py)
import subprocess, wave
from pathlib import Path
import numpy as np

FS, FPS, D = 48000, 30, Path("out/sueldos-cierre")
A, B, N = 1470, 1890, 8  # primer cuadro que se saca, primero que vuelve, cuadros de fondo solo
orig = D / "sueldos-cierre-nuevo.mp4"
r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(orig), "-vn", "-ac", "2", "-ar", str(FS), "-f", "f32le", "-"], capture_output=True, check=True)
x = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
salto = round((B - A - N) / FPS * FS)
f0, f1 = round(48.80 * FS), round(49.02 * FS)  # la voz de lo que se saca empieza en 49,1 s
t = np.linspace(0, np.pi / 2, f1 - f0)[:, None]
y = np.vstack([x[:f0], x[f0:f1] * np.cos(t) + x[f0 + salto : f1 + salto] * np.sin(t), x[f1 + salto :]])
with wave.open(str(D / "sonido-corto.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(FS)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
# El fondo solo: la parte de arriba del cuadro 1890 y la de abajo del 1469
filtro = (
    f"[0:v]split=4[a][b][c][d];[a]trim=end_frame={A},setpts=PTS-STARTPTS[p1];[b]trim=start_frame={B},setpts=PTS-STARTPTS[p3];"
    f"[c]trim=start_frame={B}:end_frame={B+1},setpts=PTS-STARTPTS,crop=1080:690:0:0[arr];[d]trim=start_frame={A-1}:end_frame={A},setpts=PTS-STARTPTS,crop=1080:1230:0:690[aba];"
    f"[arr][aba]vstack,loop={N-1}:1:0,setpts=N/({FPS}*TB)[p2];[p1][p2][p3]concat=n=3:v=1:a=0,setpts=N/({FPS}*TB),format=yuv420p[v]"
)
sal = D / "sueldos-sin-antes.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(orig), "-i", str(D / "sonido-corto.wav"), "-filter_complex", filtro, "-map", "[v]", "-map", "1:a",
    "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-threads", "6", "-colorspace", "bt470bg", "-color_range", "tv", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(sal)], check=True)
cuadros = lambda f: int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout)
assert cuadros(sal) == cuadros(orig) - (B - A) + N, cuadros(sal)
print(f"listo: {cuadros(sal)} cuadros, {cuadros(sal) / FPS:.1f} s, sonido {len(y) / FS:.1f} s")
