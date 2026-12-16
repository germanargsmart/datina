"""Corta la voz editada en tramos (una frase, o media, para que el número caiga cuando llega el contador), sin cortar ninguna palabra. Desde video/: python scripts/vida-arbol/trozos.py
Lee public/voz/vida-arbol-40s-grave-editada.wav, sus palabras y src/datos/vida-arbol-voz.json. Escribe out/vida-arbol/pinturas/voz-NN.wav y src/datos/vida-arbol-trozos.json"""
import json, wave, numpy as np
D = 'src/datos/vida-arbol-'
P = json.load(open(D+'40s-grave-palabras-editadas.json', encoding='utf8'))['palabras']; F = [f['texto'] for f in json.load(open(D+'voz.json', encoding='utf8'))['frases']]
with wave.open('public/voz/vida-arbol-40s-grave-editada.wav') as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)/32768
n = int(sr*.01); db = 20*np.log10(np.sqrt((x[:len(x)//n*n].reshape(-1, n)**2).mean(1))+1e-6)
PARTE = {3: 2, 4: 2, 8: 2, 9: 2}   # escena (desde 0): en qué palabra empieza el segundo tramo
T, k = [], 0
for e, t in enumerate(F):
    m = len(t.split()); c = PARTE.get(e)
    for a, b in ([(0, m)] if c is None else [(0, c % m), (c % m, m)]): T.append([e, k+a, k+b])
    k += m
assert k == len(P)
def corte(i):   # el punto más callado entre la palabra i-1 y la i: el medio del tramo por debajo de -35 dB más cercano a la unión
    if i == 0: return 0
    if i == len(P): return len(db)
    u = (P[i-1]['finMs']+P[i]['inicioMs'])/20; v = np.arange(int(u-28), int(u+28)); v = v[(v >= 0) & (v < len(db))]; j = v[np.argmin(db[v]+abs(v-u)*.25)]; a = b = j
    while a > 0 and db[a-1] < -35: a -= 1
    while b < len(db)-1 and db[b+1] < -35: b += 1
    print(f'unión {P[i-1]["texto"]} | {P[i]["texto"]}: silencio de {(b-a+1)*10} ms, {db[j]:.0f} dB'); return (a+b+1)/2
S = []
for q, (e, a, b) in enumerate(T):
    i, j = int(corte(a)*n), int(corte(b)*n); y = x[i:j].copy(); s = np.where(db[i//n:j//n] > -35)[0]; y = y[max(0, s[0]*n-int(.03*sr)):min(len(y), (s[-1]+1)*n+int(.09*sr))]; ini = i+max(0, s[0]*n-int(.03*sr)); r = int(.012*sr); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    with wave.open(f'out/vida-arbol/pinturas/voz-{q:02d}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes())
    S.append({'escena': e, 'archivo': f'voz-{q:02d}.wav', 'ms': round(len(y)/sr*1000), 'palabras': [{'texto': p['texto'], 'ms': max(0, round(p['inicioMs']-ini/sr*1000))} for p in P[a:b]]})
json.dump(S, open(D+'trozos.json', 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=1)
for s in S: print(s['escena']+1, s['ms'], ' '.join(p['texto'] for p in s['palabras']))
