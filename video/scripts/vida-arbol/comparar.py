"""Compara el final de cada escena del reel, con la cámara quieta, con su cuadro aprobado (rec-c-NN.png). python scripts/vida-arbol/comparar.py 137,356,..."""
import sys; from PIL import Image; import numpy as np; from scipy.ndimage import gaussian_filter
F = [int(x) for x in sys.argv[1].split(',')]; B = Image.new('RGB', (330*6, 1170), 'white')
for i, f in enumerate(F):
    a, b = (Image.open(q).convert('RGB') for q in (f'out/vida-arbol/reel-vida/q{f:04d}.png', f'out/vida-arbol/rec-c-{i+1:02d}.png')); d = np.abs(np.asarray(a, float)-np.asarray(b, float)).max(-1); s = gaussian_filter(d, 6); ys, xs = np.where(s > 14)
    print(i+1, f, 'diferencia media', round(d.mean(), 2), 'de 255. Zonas distintas:', (xs.min(), ys.min(), xs.max(), ys.max()) if len(ys) else 'ninguna'); B.paste(a.resize((324, 576), Image.LANCZOS), (330*(i % 6), 585*(i//6)))
B.save('out/vida-arbol/reel-vida/finales.png')
