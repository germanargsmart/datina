"""Tiras de un video y saltos bruscos entre cuadros. python scripts/vida-arbol/mirar.py VIDEO SALIDA CADA COLUMNAS"""
import sys, av, numpy as np; from PIL import Image
v, sal, cada, col = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); T, D, ant = [], [], None
c = av.open(v); st = c.streams.video[0]; st.thread_type = "AUTO"
for i, f in enumerate(c.decode(st)):
    g = f.reformat(width=54, height=96, format="gray").to_ndarray().astype(float); D.append(0 if ant is None else np.abs(g-ant).mean()); ant = g
    if i % cada == 0: T.append(f.reformat(width=150, height=267, format="rgb24").to_image())
B = Image.new("RGB", (col*154, -(-len(T)//col)*271), "white")
for i, t in enumerate(T): B.paste(t, ((i % col)*154, (i//col)*271))
B.save(sal); D = np.array(D); print(v, len(D), "cuadros. Los diez cambios más grandes:", [(int(i), round(float(D[i]), 1)) for i in np.argsort(-D)[:10]])
