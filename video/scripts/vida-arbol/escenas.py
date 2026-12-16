# Las escenas de los mock ups. Cada una se pinta aparte: python escenas.py NOMBRE CARPETA
import sys, json, math
from pathlib import Path
from paisaje import *
from scipy.ndimage import gaussian_filter
_D = Path(__file__).resolve().parents[2]/"src/datos"
VIDA = {j["codigo"]: j["anios"] for j in json.loads((_D/"esperanza-vida.json").read_text(encoding="utf8"))["jurisdicciones"]}
ANIOS = {k: int(VIDA[c]+.5) for k, c in dict(caba="02", cordoba="14", chaco="22").items()}
CIELO = {"caba": "manana", "cordoba": "tarde", "chaco": "ocaso"}; PROV = ("caba", "cordoba", "chaco")
CIELO3 = {"caba": "ocaso", "cordoba": "tarde", "chaco": "manana"}   # con las tres juntas, la luz no sigue el orden de los años

def banda(prov, sem, h=640, hor=.62): 
    return Lienzo(w=W, h=h, semilla=sem)
def apilar(ls):
    L = Lienzo(); y = 0
    for l in ls: L.im[y:y+l.h] = l.im; L.al[y:y+l.h] = l.al; y += l.h
    return L

# ---------- 1. Las siete flores
def semilla_alada(L, x, y, R, th, sem=0):
    """La semilla del lapacho: chata, con un ala de papel a cada lado."""
    r = np.random.default_rng(sem); c, s = np.cos(th), np.sin(th); C = np.stack([hexa(q) for q in ("#9c6f45", "#cfa673", "#ecd3a4", "#fbf0d2", "#fffdf5")])
    borde = lambda a: 1-.30*np.abs(a)**2.4+.03*np.sin(a*8+sem)+.012*np.sin(a*31)
    def P(lado, a, q): ab = .30+.10*np.sin(np.clip(q, 0, 1)*np.pi*.75); u = lado*(.13+.87*q)*R*borde(a); v = a*R*ab*(.55+.45*np.sin(np.clip(q*1.9+.25, 0, np.pi/2)))-R*.05*q**2; return x+u*c-v*s, y+u*s+v*c
    for lado in (-1, 1):
        for n, an, op, az in ((520, .055, .80, .05), (900, .016, .50, .13)):
            a = r.uniform(-1, 1, n); q = r.random(n); px, py = P(lado, a, q); qx, qy = P(lado, a, q+.05); d = np.arctan2(qy-py, qx-px)
            t = .80-.42*np.exp(-q*5)-.20*a+.10*np.sin(q*9+a*3)+r.normal(0, az, n); L.trazos(px, py, R*r.uniform(.10, .26, n)*np.clip(1.25-q, .3, 1), R*an+1, d, rampa(C, t), op=op, seco=.4)
        k = 60; e = np.linspace(-1, 1, k); bx, by = P(lado, e, np.ones(k)); L.trazos(bx, by, np.hypot(np.gradient(bx), np.gradient(by))*2.6, R*.011+.8, np.arctan2(np.gradient(by), np.gradient(bx)), rampa(C, np.full(k, .98)), op=.85, punta=0, seco=.2)
        for w_ in (-1, 1): q = np.linspace(0, 1, 30); bx, by = P(lado, np.full(30, float(w_)), q); L.trazos(bx, by, np.hypot(np.gradient(bx), np.gradient(by))*2.4, R*.012+.8, np.arctan2(np.gradient(by), np.gradient(bx)), rampa(C, np.full(30, .92 if w_ < 0 else .22)), op=.8, punta=0, seco=.2)
    K = np.stack([hexa(q_) for q_ in ("#43241b", "#74452d", "#a86f45", "#e0b47e")]); n = 420; a = r.uniform(0, 2*np.pi, n); q = np.sqrt(r.random(n)); u, v = np.cos(a)*q*R*.17, np.sin(a)*q*R*.215*(1-.18*np.cos(a)**2)-R*.01
    L.trazos(x+u*c-v*s, y+u*s+v*c, R*.075, R*.022+.8, th+np.pi/2+u/(R*.17)*-.5*np.sign(v+.01)+r.normal(0, .12, n), rampa(K, .52-v/(R*.215)*.34-u/(R*.17)*.14-.22*q**6+r.normal(0, .07, n)), op=.93, seco=.3)
    v = np.linspace(-.19, .18, 12)*R; L.trazos(x-v*s, y+v*c, R*.05, R*.014+.6, th+np.pi/2, hexa("#43241b")[None], op=.75, punta=0, seco=.2)

def flores_inicio():
    L = Lienzo(semilla=2); cielo(L, "manana", 1700, 21, .55); hor = 1630
    loma(L, hor-30, 40, 420, "#8fae9c", "#a9bf8c", 5); arboleda(L, hor+16, 6, ("#55806a", "#a3b981"), 70, 26); suelo(L, hor+26, ["#b7c878", "#87a857", "#55803f"], 7, foco=(540, 4000))
    r = np.random.default_rng(3)
    for x, y, R, t in ((850, 1240, 66, .7), (200, 1390, 44, -.5), (930, 760, 38, .2)): semilla_alada(L, x, y, R, t, int(x))
    semilla_alada(L, 520, 1010, 330, -.33, 1); return L

def lap(prov, L, e, raiz, sem, hor, n, foco, rx, ry, alto, arb=None):
    campo(L, prov, hor, sem, raiz, alto); lapacho(L, raiz, raiz[0]-45*e, raiz[1]-630*e, 445*e, 430*e, arb or sem+4, e=e, n=1150); flores_caidas(L, n, sem, foco, rx, ry, e=max(e, .5), evita=24); return L
def flores_medio():
    L = Lienzo(semilla=4); cielo(L, "manana", 1500, 11); return lap("caba", L, 1., (540, 1590), 3, 1440, ANIOS["caba"], (540, 1735), 505, 165, 1., 5)
def flores_cob(): return flores_tres(False)   # la cobertura, sin flores caídas: ahí cada flor es un año
def flores_tres(caidas=True):
    out = []
    for i, p in enumerate(PROV):
        L = Lienzo(h=640, semilla=6+i); cielo(L, CIELO3[p], 520, 31+i, .4); out.append(lap(p, L, .44, (745, 505), (3, 16, 22)[i], 455, ANIOS[p] if caidas else 0, (560, 572), 490, 56, .42, (5, 13, 19)[i]))
    return apilar(out)
def flores_final():
    L = Lienzo(semilla=8); cielo(L, "ocaso", 1560, 41, .6); lap("chaco", L, .56, (560, 1590), 22, 1500, ANIOS["chaco"], (540, 1735), 505, 150, .62, 19)
    for i, (x, y, R, t, k) in enumerate(((215, 640, 104, .45, .78), (850, 590, 92, -.7, .60), (530, 770, 128, .12, .86), (905, 850, 78, .95, .70), (165, 905, 86, -.5, .55), (560, 545, 66, .8, .66), (735, 985, 70, -.25, .82))):
        flor(L, x, y, R, t, k, 70+i, luz=.03)
    return L

# ---------- 2. Boca arriba
def yuyos(L, sem, n=1500, tupido=1., C=("#173528", "#2f6b3a", "#6f9f45", "#cfe07a")):
    """El pasto alrededor de quien mira acostado: sale de los bordes hacia el centro, mas alto en las esquinas de abajo."""
    r = np.random.default_rng(sem); C = np.stack([hexa(c) for c in C]); w, h = L.w, L.h; foco = np.array([w*.5, h*.36]); a0 = r.uniform(-.62, np.pi+.62, n); a0 = np.where(r.random(n) < .22, r.uniform(-np.pi*.93, -.07, n), a0)
    dx, dy = np.cos(a0), np.sin(a0); t = np.minimum(np.where(dx > 0, w+40-foco[0], foco[0]+40)/np.maximum(np.abs(dx), 1e-6), np.where(dy > 0, h+40-foco[1], foco[1]+40)/np.maximum(np.abs(dy), 1e-6)); x, y = foco[0]+dx*t, foco[1]+dy*t
    ond = .55+.45*np.sin(a0*7+sem)*np.sin(a0*3.1+1); lar = r.gamma(5, 1/5, n)*(150+430*np.clip(dy, 0, 1)**1.5*(.5+.5*np.abs(dx)**.3))*(.55+.75*ond)*tupido; a = a0+np.pi+r.normal(0, .22, n)+.30*np.sign(dx)*np.clip(dy, 0, 1)*r.random(n)
    px, py = x+np.cos(a)*lar*.46, y+np.sin(a)*lar*.46; o = np.argsort(lar+r.normal(0, 60, n))[::-1]; tt = np.clip(r.beta(2, 2.4, n)+.10-.25*(lar < 130), 0, 1); A = r.uniform(9, 24, n)*(.6+lar/600)
    L.trazos(px[o], py[o], lar[o], A[o], a[o], rampa(C, tt[o]), k=(r.normal(0, .5, n)/lar)[o], punta=2, seco=.2, op=.98); q = o[r.random(n) < .5]; L.trazos(px[q], py[q], lar[q]*.95, A[q]*.2+1, a[q], rampa(C, tt[q]+.28), k=0, punta=2, seco=.4, op=.55)

def hojita(L, x, y, R, th, C, r, ancho=.42, t=.6):
    n = int(50+R*2.2); u = r.uniform(-1, 1, n); v = r.uniform(-1, 1, n); w_ = np.clip(1-np.abs(u)**2.1, 0, 1)**.75*(1-.28*u); c, s = np.cos(th), np.sin(th); a, b = u*R, v*w_*R*ancho; o = np.argsort(np.abs(v)+r.normal(0, .2, n)); u, v, a, b = u[o], v[o], a[o], b[o]
    e = np.linspace(-.93, .93, 22); w3 = np.clip(1-np.abs(e)**2.1, 0, 1)**.75*(1-.28*e)*R*ancho; L.trazos(x+e*R*c, y+e*R*s, w3*2.02, R*.17, th+np.pi/2, rampa(C, np.full(22, t-.04)), punta=0, seco=0)
    L.trazos(x+a*c-b*s, y+a*s+b*c, R*.26*np.clip(1.15-np.abs(u), .3, 1), R*.055+1, th+np.sign(v)*.45*(1-np.abs(v)), rampa(C, t-.16*v+.06*np.cos(u*16+np.abs(v)*6)+.06*u+r.normal(0, .04, n)), seco=.3)
    k = 24
    for sg in (-1, 1):
        e = np.linspace(-1, 1, k); w2 = np.clip(1-np.abs(e)**2.1, 0, 1)**.75*(1-.28*e)*sg*R*ancho; bx, by = x+e*R*c-w2*s, y+e*R*s+w2*c; L.trazos(bx, by, np.hypot(np.gradient(bx), np.gradient(by))*2.3, R*.028+.8, np.arctan2(np.gradient(by), np.gradient(bx)), rampa(C, np.full(k, t-sg*.20)), punta=0, op=.85, seco=.2)
        for e_ in np.linspace(-.7, .6, 6): L.trazos([x+(e_+.14)*R*c-sg*R*ancho*.32*s], [y+(e_+.14)*R*s+sg*R*ancho*.32*c], R*.42, R*.014+.6, th+sg*.85, rampa(C, np.array([t+.2])), op=.5, seco=.5)
    L.trazos([x], [y], R*2, R*.04+1, th, rampa(C, np.array([t+.30])), op=.9, seco=.2)

VERDE = np.stack([hexa(c) for c in ("#17402f", "#2f7340", "#6fa844", "#c4d95c", "#f4f3a8")])
def brote(L, x, y, h, sem=0):
    r = np.random.default_rng(sem); t = np.linspace(0, 1, 16); cx = x+30*np.sin(t*2.6); cy = y-h*t
    L.trazos(cx, cy, h/16*2.2, 26*(1.1-.45*t), np.arctan2(np.gradient(cy), np.gradient(cx)), rampa(VERDE, .58+.2*t), punta=0, seco=.1); tx, ty = cx[-1], cy[-1]
    for a, R, tt in ((-2.62, 150, .66), (-.50, 165, .74), (-1.95, 82, .84), (-1.15, 88, .88)): hojita(L, tx+np.cos(a)*R*.95, ty+np.sin(a)*R*.95, R, a, VERDE, r, .40, tt)

HOJAS = {"caba": ["#3c2f6b", "#6a58a8", "#9b8bd0", "#c9bdec", "#f1eafd"], "cordoba": ["#3b4a22", "#6f7f2e", "#a9ab3f", "#dccb5c", "#fbeeb0"], "chaco": ["#123f35", "#1f6e4c", "#4ea35a", "#a8d364", "#eef6ae"]}
def copa_arriba(L, sem, prov="chaco", e=1., hojas=1., raiz=None, claro=(540, 700, 250, 330), corteza_c=None):
    """Un arbol visto desde el suelo: el tronco sube, se abre en ramas y entre las hojas pasa el cielo."""
    r = np.random.default_rng(sem); w, h = L.w, L.h; raiz = raiz or (w*.5, h+60*e); cx, cy, crx, cry = claro
    def pts(rr, n):
        p = np.column_stack([rr.uniform(-140*e, w+140*e, n*3), rr.uniform(-140*e, h*.80, n*3)]); d = ((p[:, 0]-cx)/crx)**2+((p[:, 1]-cy)/cry)**2; return p[(d > 1.05) & (rr.random(len(p)) < np.clip(d*.55, .05, 1))][:n]
    P, pa, g, hij = crecer(raiz, pts, n=800, paso=17*e, infl=300*e, mata=36*e, semilla=sem, tronco=h*.24, sube=0., veda=lambda p: ((p[0]-cx)/crx)**2+((p[1]-cy)/cry)**2 < 1); fr = (g/g[0]); dist = np.hypot(P[:, 0]-raiz[0], P[:, 1]-raiz[1])/h
    A = np.maximum(2.2*e, 210*e*fr**1.25*(1-.35*np.clip(dist, 0, 1))); i = np.arange(1, len(P)); a, b = P[pa[i]], P[i]; th = np.arctan2(*(b-a).T[::-1]); m = (a+b)/2; seg = np.hypot(*(b-a).T); C = np.stack([hexa(c) for c in HOJAS[prov]])
    alto_ = np.zeros(len(P))
    for j in range(len(P)-1, 0, -1): alto_[pa[j]] = max(alto_[pa[j]], alto_[j]+1)
    ve = np.ones(len(P), bool)
    for j in range(1, len(P)):   # fuera los tocones: ramas cortas que salen de una gruesa
        if not ve[pa[j]] or (A[pa[j]] > 15*e and A[j] < A[pa[j]]*.55 and alto_[j] < 7): ve[j] = False
    vi = ve[i]; m, seg, th, i = m[vi], seg[vi], th[vi], i[vi]
    aire = fbm(h, w, r, 210*e, 3); aire = (aire-aire.mean())/aire.std()
    def tanda(n, tono, tam, corte, disp):
        ti = np.where((g < 4) & ve)[0]; j = ti[r.integers(0, len(ti), n)]; c = P[j]+r.normal(0, disp*e, (n, 2)); xi, yi = np.clip(c[:, 0], 0, w-1).astype(int), np.clip(c[:, 1], 0, h-1).astype(int); d = ((c[:, 0]-cx)/crx)**2+((c[:, 1]-cy)/cry)**2; ok = (aire[yi, xi] > corte-np.clip(d-1, 0, 3)*.28+np.clip(1-d, 0, 1)*.75); c, d = c[ok], d[ok]; n = len(c)
        t = tono-.05*np.clip(d-1, 0, 5)+r.normal(0, .13, n); an = np.arctan2(c[:, 1]-cy, c[:, 0]-cx)+r.normal(0, .75, n); R = tam*e*r.uniform(.6, 1.35, n); L.trazos(c[:, 0], c[:, 1], R*2, R*.80, an, rampa(C, t), k=r.normal(0, .25, n)/R, seco=.25, op=.93)
    N = int(5200*hojas)
    if hojas > 0: tanda(N, .80, 20, .05, 46)
    q = A[i] < 9*e; L.trazos(m[q, 0], m[q, 1], seg[q]*2.3, A[i][q], th[q], rampa(CORTEZA, .25+r.normal(0, .08, q.sum())), punta=0, seco=.05)
    if hojas > 0: tanda(N, .60, 24, .25, 40)
    q = ~q; corteza(L, m[q], seg[q], th[q], A[i][q], e, r, corteza_c)
    if hojas > 0: tanda(int(N*.55), .34, 28, .55, 40)
    return P, g
def aves(L, pts, col="#2c3550"):
    for x, y, R, t in pts:
        for s_ in (-1, 1): L.trazos([x+s_*R*.45], [y-R*.12], R, R*.17, t+s_*-.38, hexa(col)[None], k=s_*0+.012, punta=1, seco=.1)
def boca_inicio():
    L = Lienzo(semilla=3); cielo(L, "manana", 2700, 52, .72); aves(L, ((620, 900, 34, .1), (705, 845, 26, .05), (560, 835, 22, .1))); yuyos(L, 4); brote(L, 520, 1790, 600, 2); return L
def boca_medio():
    L = Lienzo(semilla=3); cielo(L, "manana", 2700, 52, .72); copa_arriba(L, 5, "chaco", claro=(560, 640, 320, 300)); aves(L, ((640, 960, 30, .1), (560, 915, 24, .05))); return L
def boca_tres():
    out = []
    for i, p in enumerate(PROV): L = Lienzo(h=640, semilla=6+i); cielo(L, ("tarde", "lluvia", "manana")[i], 1000, 61+i, .5); copa_arriba(L, 21+i*3, p, .52, claro=(320, 270, 330, 220), raiz=(800, 680)); out.append(L)
    return apilar(out)
def boca_final():
    L = Lienzo(semilla=3); cielo(L, "ocaso", 2300, 71, .6); P, g = copa_arriba(L, 5, "cordoba", hojas=.22, claro=(560, 640, 300, 330)); r = np.random.default_rng(8); C = np.stack([hexa(c) for c in ("#8a3b22", "#c46a2c", "#e9a53f", "#f8d884")])
    for x, y, R in ((300, 700, 58), (600, 920, 84), (800, 660, 50), (470, 1120, 56), (800, 1270, 70), (520, 560, 42), (720, 1010, 40)): hojita(L, x, y, R, r.uniform(-3, 3), C, r, .46, r.uniform(.45, .75))
    yuyos(L, 4, 1000, .72); brote(L, 285, 1800, 400, 2); return L

if __name__ == "__main__":
    import objetos, especies, cobertura  # las escenas del patio y del panadero
    n, sal = sys.argv[1], Path(sys.argv[2]); f = globals().get(n) or getattr(objetos, n, None) or getattr(especies, n, None) or getattr(cobertura, n); f().terminar().save(sal/f"{n}.png"); print(n)
