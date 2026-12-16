# Un arbol que crece hacia la luz: colonizacion del espacio (Runions, 2007). Las ramas buscan puntos libres de la copa.
import numpy as np
from scipy.spatial import cKDTree

def crecer(raiz, copa, n=900, paso=14, infl=150, mata=26, semilla=1, inclina=0., tronco=None, sube=.12, veda=None):
    """copa: funcion (rng, n) -> puntos. Devuelve nodos, padre y grosor relativo (modelo de canos)."""
    r = np.random.default_rng(semilla); at = copa(r, n)
    P = [np.array(raiz, float)]; pa = [-1]; tronco = tronco or 200
    d = np.array([inclina, -1.]); d /= np.linalg.norm(d); w = 0
    for i in range(int(tronco/paso)):
        w = w*.8+r.normal(0, .07); q = d+np.array([w, 0]); P.append(P[-1]+q/np.linalg.norm(q)*paso); pa.append(len(P)-2)
    for it in range(400):
        t = cKDTree(np.array(P)); di, ix = t.query(at); v = di < infl if it > 25 else di < 1e9
        if not v.any(): break
        dirs = {}
        for a, j, dd in zip(at[v], ix[v], di[v]): dirs.setdefault(j, []).append((a-P[j])/max(dd, 1e-6))
        nuevo = 0
        for j, ds in dirs.items():
            q = np.sum(ds, 0); m = np.linalg.norm(q)
            if m < 1e-3: continue
            q = q/m+r.normal(0, .22, 2)+np.array([0, -sube]); q /= np.linalg.norm(q); p = P[j]+q*paso
            if veda and veda(p): continue
            if t.query(p)[0] < paso*.45: continue
            P.append(p); pa.append(j); nuevo += 1
        at = at[cKDTree(np.array(P)).query(at)[0] > mata]
        if not nuevo or not len(at): break
    P = np.array(P); pa = np.array(pa); g = np.zeros(len(P)); hijos = np.bincount(pa[1:], minlength=len(P)); g[hijos == 0] = 1.
    for i in range(len(P)-1, 0, -1): g[pa[i]] += g[i]
    return P, pa, g**.46, hijos
