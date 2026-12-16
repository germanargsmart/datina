"""Mide si cada palabra y cada cifra del reel de los arbolitos aparece cuando la voz la dice. Desde video/: python scripts/vida-arbol/sincronia.py VIDEO SALIDA.md [ladrillo]
La voz: busca cada tramo en el sonido del video y le suma el lugar de la palabra. La imagen: el primer cuadro en que las letras de esa zona ya están (la mitad de su tinta, y en las cifras, el número final)."""
import json, subprocess, sys, av, numpy as np
from scipy.signal import correlate
VIDEO, SALIDA = sys.argv[1:3]; SR = 8000
FUERTE = (0xa8, 0x40, 0x1c) if len(sys.argv) > 3 else (0x1a, 0x56, 0x32); TINTA, CREMA = (0x1d, 0x2a, 0x40), (0xff, 0xf8, 0xe8)
T = json.load(open('src/datos/vida-arbol-trozos.json', encoding='utf8'))
# escena (desde 0), palabra que se dice, lo que se ve, zona, color, si es cifra
E = [(1, 'No', 'No es una exageración', (62, 250, 840, 330), TINTA, 0), (1, 'diferencia', 'La diferencia llega a', (62, 250, 780, 330), TINTA, 0), (1, 'esperanza', 'de esperanza de vida al nacer', (62, 655, 780, 705), TINTA, 0), (1, 'más', 'MÁS DE 7 AÑOS', (64, 430, 910, 620), FUERTE, 0),
     (2, 'Una', 'Una persona nacida en la', (62, 250, 840, 305), TINTA, 0), (2, 'Ciudad', 'Ciudad de Buenos Aires', (62, 250, 720, 305), TINTA, 0), (2, '79', '79', (64, 335, 318, 532), TINTA, 1),
     (3, 'Córdoba', 'Córdoba', (62, 250, 300, 300), TINTA, 0), (3, '77', '77', (64, 335, 318, 532), TINTA, 1), (4, 'Chaco', 'Chaco', (62, 250, 250, 300), TINTA, 0), (4, '72', '72', (64, 335, 318, 532), TINTA, 1),
     (5, 'Por', '¿Por qué', (62, 250, 360, 330), TINTA, 0), (5, 'tanta', 'TANTA DIFERENCIA?', (64, 360, 910, 476), FUERTE, 0), (6, 'Una', 'Una explicación posible', (62, 245, 800, 295), TINTA, 0), (6, 'la', 'la cobertura', (62, 312, 560, 378), TINTA, 0), (6, 'de', 'DE SALUD', (64, 396, 910, 572), FUERTE, 0),
     (6, 'obra', 'obra social', (62, 612, 330, 652), TINTA, 0), (6, 'prepaga', 'prepaga', (372, 612, 540, 652), TINTA, 0), (6, 'o', 'o plan estatal', (592, 612, 900, 652), TINTA, 0),
     (7, 'Ciudad', 'Ciudad de Buenos Aires (cobertura)', (62, 240, 720, 296), TINTA, 0), (7, 'tienen', 'tienen obra social...', (62, 505, 840, 545), TINTA, 0), (7, '84', '84', (64, 325, 262, 474), FUERTE if len(sys.argv) > 3 else TINTA, 1),
     (8, 'Córdoba', 'Córdoba (cobertura)', (62, 240, 300, 296), TINTA, 0), (8, '66', '66', (64, 325, 262, 474), (0x56, 0x64, 0x0f), 1), (9, 'Chaco', 'Chaco (cobertura)', (62, 240, 250, 296), TINTA, 0), (9, '48', '48', (64, 325, 262, 474), (0x17, 0x63, 0x3f), 1),
     (10, 'Tres', 'TRES REALIDADES', (64, 270, 910, 410), CREMA, 0), (10, 'muy', 'muy distintas dentro del', (62, 430, 850, 490), CREMA, 0), (10, 'mismo', 'MISMO PAÍS', (64, 555, 664, 680), CREMA, 0),
     (11, 'Contame', 'Contame de qué', (62, 245, 700, 316), CREMA, 0), (11, 'otra', 'OTRA PROVINCIA', (64, 365, 910, 492), CREMA, 0), (11, 'querés', 'querés saber', (62, 530, 600, 596), CREMA, 0), (12, 'datina.com.ar', 'DATINA y datina.com.ar', (380, 1180, 700, 1400), (255, 255, 255), 0)]
def suena(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
todo, en, desde = suena(VIDEO), {}, 0
for t in T:   # cada tramo, después del anterior
    x = suena('out/vida-arbol/pinturas/'+t['archivo']); w = todo[desde:desde+SR*15]; k = correlate(w, x, 'valid', method='fft'); c = np.concatenate([[0], np.cumsum(w**2)]); pot = np.maximum(c[len(x):]-c[:-len(x)], 0)**.5+1; i = int((k/pot).argmax())
    for p in t['palabras']: en.setdefault((t['escena'], p['texto'].strip('¿?.,:')), (desde+i)/SR+p['ms']/1000)
    desde += i+len(x)-400
# Del video se guardan solo las zonas que hacen falta, desde 7 segundos antes de cada palabra (a media resolución, que alcanza)
Z, ULT = {}, 0; VENT = [(max(0, round(en[(e, p)]*30)-210), round(en[(e, p)]*30)+22, c) for e, p, _, c, _, _ in E]; v = av.open(VIDEO); v.streams.video[0].thread_type = 'AUTO'
for n, f in enumerate(v.decode(video=0)):
    ULT = n; hay = [c for a, b, c in VENT if a <= n <= b]
    if hay:
        a = f.to_ndarray(format='rgb24')
        for c in hay: Z[(n, c)] = a[c[1]:c[3]:2, c[0]:c[2]:2].copy()
zona = lambda n, c: Z[(n, c)].astype(int)
filas, peor = [], 0
for e, pal, ve, caja, color, cifra in E:
    s = en[(e, pal)]; n = round(s*30); ref = min(ULT, n+22); final = zona(ref, caja); tinta = (np.abs(final-color).sum(2) < 90)
    if tinta.sum() < 75: filas.append((ve, s, None, None)); continue
    # el fondo de cada letra se mide contra ese mismo color: cuánta tinta del dibujo final ya está
    parte = lambda k: (np.abs(zona(k, caja)[tinta]-color).sum(1) < (90 if cifra else 120 if min(color) > 200 else 260)).mean()
    base = parte(ref); k = ref
    while k > max(0, n-210) and parte(k-1) >= base*(.97 if cifra else .5): k -= 1
    d = k/30-s; filas.append((ve, s, k/30, d)); peor = max(peor, abs(d))
coma = lambda v, m=2: f'{v:.{m}f}'.replace('.', ',')
tabla = '| Lo que se ve | Se dice (s) | Aparece (s) | Diferencia (s) |\n|---|---|---|---|\n'+'\n'.join(f'| {v} | {coma(s)} | '+(f'{coma(i)} | {"+" if d > 0 else ""}{coma(d)} |' if i is not None else 'no está | |') for v, s, i, d in filas)
open(SALIDA, 'w', encoding='utf8', newline='\n').write(tabla+f'\n\nMayor diferencia: {coma(peor)} s\n'); sys.stdout.reconfigure(encoding='utf8'); print(tabla); print('mayor diferencia', coma(peor))
