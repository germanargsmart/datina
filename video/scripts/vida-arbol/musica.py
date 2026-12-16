"""Le pone música al reel ya exportado, sin volver a dibujarlo. Desde video/: python scripts/vida-arbol/musica.py ENTRADA.mp4 PIEZA SALIDA.mp4 (PIEZA: el archivo de public/sonidos/musica-PIEZA.wav)
El video solo trae la voz: donde habla, la música baja a la mitad. Entra suave y se apaga con el cierre. Después va masterizar.mjs."""
import subprocess, sys, os, tempfile, wave, numpy as np
from scipy.ndimage import binary_closing, binary_dilation, gaussian_filter1d
ENT, PIEZA, SAL = sys.argv[1:4]; SR = 48000; NIVEL, BAJO_VOZ = 0.28, 0.5
def lee(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def lufs(p, *f):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-vn', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(t[t.rindex('Summary:'):].split('I:')[1].split('LUFS')[0])
voz = lee(ENT); mus = lee(f'public/sonidos/musica-{PIEZA}.wav'); n = len(voz); assert len(mus) >= n, 'la pieza es más corta que el video'
mus = mus[:n]*10**((lufs(ENT)-lufs(f'public/sonidos/musica-{PIEZA}.wav'))/20)   # al mismo volumen que la voz, y de ahí para abajo
P = SR//100; m = n//P; e = np.sqrt((voz[:m*P].reshape(m, P)**2).mean(1)); habla = binary_dilation(binary_closing(np.pad(e > .012, 60), np.ones(50))[60:-60], np.ones(31))
c = 1-(1-BAJO_VOZ)*gaussian_filter1d(habla.astype(float), 14); t = np.arange(m)/100; fin = n/SR
c *= np.clip(t/1.2, 0, 1)**1.2*np.clip((fin-.1-t)/2.6, 0, 1)**1.3
mezcla = voz+mus*NIVEL*np.interp(np.arange(n)/P, np.arange(m)+.5, c); w = os.path.join(tempfile.gettempdir(), 'vida-mezcla.wav')
with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mezcla, -1, 1)*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ENT, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ac', '2', '-shortest', SAL], check=True)
db = lambda x: round(20*np.log10(np.sqrt((x**2).mean())+1e-9), 1); H = np.repeat(habla, P); M = (mezcla-voz)[:m*P]; V = voz[:m*P]
print('hablando: voz', db(V[H]), 'dB, música', db(M[H]), 'dB. En las pausas: música', db(M[~H]), 'dB'); print('música cada 5 s', [db(M[i*SR*5:(i+1)*SR*5]) for i in range(-(-m//500))]); print('habla el', round(100*habla.mean()), '% del tiempo')
