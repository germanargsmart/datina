"""Las capas para animar el reel aprobado: el árbol que crece, la copa que se llena y los arbolitos sacados del árbol grande.
   python animar.py crece|tres|copa|vacia|chico LUGAR CARPETA     (desde scripts/vida-arbol, con las pinturas aprobadas ya en CARPETA)
Cada serie termina exactamente en la pintura aprobada: solo cambia cuánto se ve."""
import sys, json
from pathlib import Path
que, p, sal = sys.argv[1], sys.argv[2], Path(sys.argv[3]); sys.argv = [sys.argv[0], "x", str(sal)]
from cobertura import *
N = 24
img = lambda L: np.asarray(L.terminar(), np.float32)/255
lee = lambda n: np.asarray(Image.open(sal/f"{n}.png").convert("RGB"), np.float32)/255
def jpg(a, n): Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).save(sal/f"{n}.jpg", quality=95, subsampling=0)
def webp(rgb, a, n): Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1)*255+.5).astype(np.uint8), "RGBA").save(sal/f"{n}.webp", quality=92, method=2)
suavizar = lambda t: np.clip(t, 0, 1)**2*(3-2*np.clip(t, 0, 1))

def nacer(tr, raiz, H_, q, alf, r):
    """A cada pincelada, el momento en que aparece: sube por el tronco, se abre por las ramas y después las hojas."""
    F = np.array([raiz[0]+ESP[q]["inc"]*.5*ESP[q]["tronco"]*H_, raiz[1]-ESP[q]["tronco"]*H_]); tr_ = ESP[q]["tronco"]*H_; S = tr_+.80*H_; out = []; prim, ult = 6+alf, len(tr)-1
    for i, (a, k) in enumerate(tr):
        x, y = np.atleast_1d(np.asarray(a[0], float)), np.atleast_1d(np.asarray(a[1], float)); n = len(x)
        t = np.where(y > F[1], (raiz[1]-y)/S, (tr_+np.hypot(x-F[0], y-F[1]))/S)
        if alf and i == 0: t = .80+.18*r.random(n)
        elif i in (prim, ult): t = .10+t*.98+.035*np.sin(x/(.035*H_))*np.cos(y/(.031*H_))+r.normal(0, .02, n)
        t = np.clip(t, .01, .93); out.append((a[:5]+(np.repeat(t[:, None], 3, 1),)+a[6:], k))
    return out
def mapa(tr, w=1080, h=1920):
    c = []
    for f in ("#000000", "#ffffff"):
        Q = Lienzo(fondo=f, w=w, h=h, semilla=3)
        for a, k in tr: Q.trazos(*a, **k)
        c.append(Q.im)
    al = np.clip(1-(c[1]-c[0]).mean(-1), 0, 1); return c[0][..., 0]/np.maximum(al, 1e-3), al
def serie(final, fondo, t, al, nombre, n=N):
    al = np.maximum(al, suavizar(np.abs(final-fondo).max(-1)/.05-.3)); fuera = (al > 0) & (t <= 0); t = np.where(fuera, 0, t)   # la sombra del pie crece con el árbol
    rgb = np.where(al[..., None] > .12, np.clip((final-fondo*(1-al[..., None]))/np.maximum(al, .12)[..., None], 0, 1), final)
    for k in range(n): u = .66+.34*(k+1)/n; webp(rgb,   # nace como un arbolito entero, no como un tronco: la altura la da la escala en reel.tsx
        al*(1 if k == n-1 else suavizar((u-t)/.05)), f"{nombre}-{k:02d}")
    print(nombre, "diferencia con la aprobada:", round(float(np.abs(fondo*(1-al[..., None])+rgb*al[..., None]-final).max()), 3))

def crece():
    luz, raiz, H_ = {"caba": "manana", "cordoba": "tarde", "chaco": "manana"}[p], (540, 1660), alto(p, 1130)
    L = Lienzo(semilla=4); cielo(L, luz, 1560, 11+len(p), .45); campo(L, p, 1500, 7, (540, 9000), .9); fondo = img(L); jpg(fondo, f"anim-fondo-{p}")
    A = Anota(); arbol(A, p, raiz, H_, SEM[p], 1.); t, al = mapa(nacer(A.t, raiz, H_, p, p != "chaco", np.random.default_rng(1))); serie(lee(f"arb_{p}"), fondo, t, al, f"anim-crece-{p}")
def tres():
    L = Lienzo(semilla=9); panorama(L, "tarde", 1310, .62, xs=(.30, .60)); fondo = img(L); jpg(fondo, "anim-fondo-tres"); T = []
    for x, q in zip(XR, PROV): A = Anota(); arbol(A, q, (x, 1450), alto(q, 730), SEM[q], .45); T += nacer(A.t, (x, 1450), alto(q, 730), q, q != "chaco", np.random.default_rng(1))
    t, al = mapa(T); serie(lee("rec_tres"), fondo, t, al, "anim-tres", 18)
def niveles(raiz=(540, 1550), H_=890):
    """Para cada punto de la copa, hasta dónde tiene que subir el color para alcanzarlo (en píxeles, con el mismo borde ondulado de la pintura)."""
    A = Anota(); arbol(A, p, raiz, H_, SEM[p], 1., alfombra=False); r = np.random.default_rng(1); V = []
    for i in (6, len(A.t)-1): a, k = A.t[i]; x, y = np.asarray(a[0]), np.asarray(a[1]); V.append((a, k, y+.010*H_*np.sin(x/(.045*H_))+r.normal(0, .006*H_, len(y))))
    tr = []
    for a, k, v in V: tr.append((a, k, v))
    pint = []   # las de más abajo se pintan últimas: en cada punto queda la primera que se prende
    for a, k, v in tr: o = np.argsort(v); f = lambda z: z[o] if isinstance(z, np.ndarray) and z.ndim and len(z) == len(o) else z; b = tuple(f(z) for z in a); pint.append((b[:5]+(np.repeat((v[o]/1920)[:, None], 3, 1),)+b[6:], {q: f(z) for q, z in k.items()}))
    (v1, a1), (v2, a2) = mapa(pint[:1]), mapa(pint[1:]); hoja = np.maximum(a1, a2) > .5; return np.maximum(np.where(a1 > .5, v1, 0), np.where(a2 > .5, v2, 0))*1920, hoja
def copa():
    vac = "pro_vacia" if p == "caba" else f"pro_vacia_{p}"
    if p != "caba": pro_uno(p, 0).terminar().save(sal/f"{vac}.png")
    E_, F = lee(vac), lee(f"pro_{p}"); jpg(E_, f"anim-copa-{p}-vacia"); v, hoja = niveles(); yy = np.mgrid[0:1920, 0:1080][0].astype(np.float32); orden = np.sort(v[hoja])[::-1]; val = np.where(hoja, v, yy); C = CON[p]; niv = []
    for k in range(N):
        u = (k+1)/N; pct = C if k == N-1 else int(round(C*(1-(1-u)**1.7))); corte = orden[min(len(orden)-1, int(len(orden)*pct/100))]; niv.append(pct)
        m = np.ones_like(val) if k == N-1 else np.clip((val-corte)/5+.5, 0, 1)
        webp(F, m*suavizar(np.abs(F-E_).max(-1)/.03) if k < N-1 else m, f"anim-copa-{p}-{k:02d}")
        if k in (8, N-2): print(p, "nivel", pct, "copa con color", round(100*float((val[hoja] > corte).mean()), 1))
    (sal/f"anim-copa-{p}.json").write_text(json.dumps(niv))
def vacia():
    L = lugar("caba", 1500, .55); fondo = img(L); jpg(fondo, "anim-fondo-vacia"); A = Anota(); arbol(A, "caba", (540, 1550), 890, SEM["caba"], 1., alfombra=False); t, al = mapa(nacer(A.t, (540, 1550), 890, "caba", False, np.random.default_rng(1))); F = lee("pro_vacia"); d = suavizar(np.abs(F-fondo).max(-1)/.03); t = np.where(al > .3, t, np.where(d > 0, .9, 0))
    for k in range(12): webp(F, d*(1 if k == 11 else suavizar(((k+1)/12-t)/.08)), f"anim-vacia-{k:02d}")
def chico():
    """El arbolito es el árbol grande de los años, achicado: mismas ramas y misma copa."""
    H_ = 1130; w, h = 1180, 1200; C = []
    for f in ("#000000", "#ffffff"): Q = Lienzo(fondo=f, w=w, h=h, semilla=3); arbol(Q, p, (590, 1150), H_, SEM[p], 1., alfombra=False); C.append(Q.im)
    a = np.clip(1-(C[1]-C[0]).mean(-1), 0, 1); c = np.clip(C[0]/np.maximum(a, 1e-3)[..., None], 0, 1); a = np.clip(a*1.1, 0, 1); lu = np.clip((c@np.array([.3, .59, .11])-.08)/.75, 0, 1)
    AP = {"caba": pal("#120d1c", "#1d162d", "#2b2241", "#3c3158", "#54477a"), "cordoba": pal("#12130b", "#1e2011", "#2d301a", "#414525", "#5b6034"), "chaco": pal("#08140f", "#0e2119", "#163226", "#214636", "#30604b")}[p]
    webp(c, a, f"anim-grande-{p}")
    for n, col in (("si", np.clip((c-.5)*1.06+.545, 0, 1)), ("no", rampa(AP, lu*.85))):
        pm = np.dstack([col*a[..., None], a]); im = [Image.fromarray(pm[..., j].astype(np.float32)) for j in range(4)]
        for t_, suf in ((400, ""), (200, "-ch")):
            q = np.dstack([np.asarray(i.resize((round(t_*w/h), t_), Image.LANCZOS)) for i in im]); aa = np.clip(q[..., 3], 0, 1); cc = np.clip(q[..., :3]/np.maximum(aa, 1e-3)[..., None], 0, 1)
            for d in (0, 1): e = slice(None, None, -1 if d else 1); Image.fromarray((np.dstack([cc, aa])[:, e]*255+.5).astype(np.uint8), "RGBA").save(sal/f"arbolito-{p}-{n}-{d}{suf}.png")
    r = np.random.default_rng(4)   # pétalos y hojas sueltas, para el aire
    for i in range(5):
        C = []; an, tt = r.normal(0, .4), r.uniform(.5, .9)
        for f in ("#000000", "#ffffff"): Q = Lienzo(fondo=f, w=72, h=72, semilla=i); [Q.trazos(36+j*5, 36+j*4, 34, 17-abs(j)*4, an+j*.3, rampa(ESP[p]["C"], np.array([tt-j*.12])), punta=1, seco=.3) for j in (-1, 1, 0)]; C.append(Q.im)
        a = np.clip(1-(C[1]-C[0]).mean(-1), 0, 1); webp(C[0]/np.maximum(a, 1e-3)[..., None], a, f"anim-hoja-{p}-{i}")
globals()[que](); print("listo", que, p)
