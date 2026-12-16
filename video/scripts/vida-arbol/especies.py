# Segunda vuelta (27 de diciembre de 2026): tres árboles, uno de cada lugar, y tres panaderos, con el tamaño a escala de los años.
# La regla es una sola: alto = años x K, con el mismo K para los tres (alto()). La versión ampliada multiplica por 3 la distancia con la Ciudad.
from paisaje import *
import escenas as E, objetos as O
from escenas import ANIOS, PROV, hojita
CON = {k: int({j["codigo"]: j["con"] for j in E.json.loads((E._D/"cobertura-24.json").read_text(encoding="utf8"))}[c]+.5) for k, c in dict(caba="02", cordoba="14", chaco="22").items()}
def alto(p, H, aum=1): return H*(1-aum*(1-ANIOS[p]/ANIOS["caba"]))
pal = lambda *c: np.stack([hexa(q) for q in c])

# Cada especie: globos de la copa (x, y, radio x, radio y) en fracciones del alto, tronco, grosor, corteza y hoja
ESP = {
 "caba": dict(g=((-.02, .84, .20, .13), (-.21, .72, .17, .12), (.20, .74, .18, .13), (-.30, .56, .15, .10), (.31, .57, .15, .10), (.0, .66, .22, .13), (-.12, .52, .14, .08), (.14, .50, .14, .08)), tronco=.27, gr=.088, inc=.10, sube=.14,
   C=pal("#33265f", "#5f4aa0", "#8f7bcf", "#bfb0ec", "#f0e8ff"), corteza=pal("#2a2433", "#4f4550", "#857677", "#cdb9a6"), hoja=(.62, .36, 0., 1.3), R=.026, aire=.72),
 "cordoba": dict(g=((0, .82, .24, .15), (-.24, .70, .20, .15), (.24, .72, .20, .15), (-.32, .57, .15, .11), (.33, .58, .15, .11), (0, .64, .24, .13), (-.17, .51, .14, .08), (.18, .51, .14, .08)), tronco=.24, gr=.088, inc=-.16, sube=.05,
   C=pal("#33441f", "#5d7a2c", "#95aa3e", "#cdd063", "#f7f0b0"), corteza=pal("#2b231f", "#574a3f", "#8d7c69", "#cfbf9f"), hoja=(1.15, .20, 1.45, .42), R=.027, aire=.80),
 "chaco": dict(g=((0, .86, .21, .12), (-.22, .83, .17, .12), (.22, .84, .17, .12), (-.31, .72, .13, .10), (.31, .73, .13, .10), (0, .70, .22, .13), (-.13, .58, .13, .09), (.13, .59, .13, .09)), tronco=.40, gr=.088, inc=.02, sube=.20,
   C=pal("#0f3a2e", "#1c6844", "#439a4e", "#93cc58", "#eaf4a4"), corteza=pal("#2a2426", "#5a4c49", "#92807a", "#d2bfae"), hoja=(.80, .34, .2, .9), R=.025, aire=.78),
}
def arbol(L, p, raiz, H, sem, ancho=1., alfombra=True):
    s = ESP[p]; r = np.random.default_rng(sem+100); C = s["C"]; raiz = np.array(raiz, float); G = np.array(s["g"]); G[:, (0, 2)] *= ancho*.46/(np.abs(G[:, 0])+G[:, 2]).max()   # la misma proporción de copa para los tres: solo cambia el tamaño
    def pts(rr, n):
        w = G[:, 2]*G[:, 3]; j = rr.choice(len(G), n, p=w/w.sum()); a, q = rr.uniform(0, 2*np.pi, n), np.sqrt(rr.random(n)); return np.column_stack([raiz[0]+(G[j, 0]+np.cos(a)*q*G[j, 2])*H, raiz[1]-(G[j, 1]+np.sin(a)*q*G[j, 3])*H])
    P, pa, g, hij = crecer(raiz, pts, n=1300, paso=.0115*H, infl=.17*H, mata=.019*H, semilla=sem, tronco=s["tronco"]*H, inclina=s["inc"], sube=s["sube"])
    R0 = s["R"]*H; P = raiz+(P-raiz)*(H-R0*.9)/(raiz[1]-P[:, 1].min())   # el alto es exacto
    e = H/1060; A = np.maximum(1.3, s["gr"]*H*(g/g[0])**1.05); i = np.arange(1, len(P)); a, b = P[pa[i]], P[i]; th = np.arctan2(*(b-a).T[::-1]); m = (a+b)/2; seg = np.hypot(*(b-a).T); y0, y1 = P[g < 3][:, 1].min(), P[g < 3][:, 1].max()
    if alfombra:
        n = int(1500*e*min(1, ancho+.2)); x = raiz[0]+r.normal(0, .20*ancho, n)*H; y = raiz[1]+r.gamma(1.6, .022, n)*H-.012*H; L.trazos(x, y, 15*e*r.uniform(.6, 1.4, n), 7*e*r.uniform(.6, 1.2, n)+.6, r.normal(0, .5, n), rampa(C, r.uniform(.35, .95, n)) if p != "cordoba" else rampa(pal("#a9822f", "#e0bd55", "#f7e6a0"), r.random(n)), op=.85, seco=.3) if p != "chaco" else None
    for s_ in (-1.25, -.75, -.3, .35, .8, 1.3): L.trazos(raiz[0]+s_*s["gr"]*H*.52, raiz[1]+.006*H, s["gr"]*H*1.35, s["gr"]*H*.36, np.pi/2-s_*.72, s["corteza"][1][None]*(1-.18*s_), punta=2, seco=.2)
    lar, anc, am, asd = s["hoja"]
    def copa(frac, atras):
        ti = np.where(g < 2.4)[0]; ti = ti[r.random(len(ti)) < frac]; c = P[ti]+r.normal(0, .008*H, (len(ti), 2)); c[:, 1] = np.maximum(c[:, 1], y0+R0*.1); k = 17
        gl = np.clip(.80-(c[:, 1]-y0)/(y1-y0)*.52-(c[:, 0]-raiz[0])/(H*.4*ancho)*.12+r.normal(0, .09, len(c)), 0, 1); o = np.argsort(-c[:, 1]+r.normal(0, .05*H, len(c))); R = R0*r.uniform(.65, 1.3, len(c)); X = []
        for j in o:
            ta, q = r.uniform(0, 2*np.pi, k), np.sqrt(r.random(k)); dx, dy = np.cos(ta)*q, np.sin(ta)*q; t = gl[j]-dy*.24-dx*.11+r.normal(0, .07, k)-(.24 if atras else 0); X.append(np.column_stack([c[j, 0]+dx*R[j]*1.2, c[j, 1]+dy*R[j]*.85, t, np.full(k, R[j])])[np.argsort(-dy)])
        X = np.concatenate(X); n = len(X); L.trazos(X[:, 0], X[:, 1], X[:, 3]*lar*r.uniform(.8, 1.3, n), X[:, 3]*anc*r.uniform(.8, 1.25, n)+.5, am*np.sign(r.random(n)-.15)+r.normal(0, asd, n), rampa(C, X[:, 2])+r.normal(0, .02, (n, 3)), op=.96, seco=.3)
    copa(s["aire"], True); corteza(L, m, seg, th, A[i], e, r, s["corteza"]); copa(s["aire"]*.62, False)

def panorama(L, cual, hor, e, sem=5, xs=(.30, .66)):
    """Un solo paisaje continuo: la Ciudad a la izquierda, las sierras en el medio y el palmar a la derecha."""
    cielo(L, cual, hor+90, sem, .5); im, al = [], []
    for i, p in enumerate(PROV): M = Lienzo(w=L.w, h=L.h, semilla=sem+i); M.im[:] = L.im; M.al[:] = L.al; campo(M, p, hor, sem+3*i, (540, 9000), e); im.append(M.im); al.append(M.al)
    x = np.linspace(0, 1, L.w)[None]+(fbm(L.h, L.w, np.random.default_rng(3), 260, 3)-.5)*.10; f = lambda c: 1/(1+np.exp(-(x-c)*34)); a, b = f(xs[0]), f(xs[1]); q = (1-a, a*(1-b), a*b); L.im[:] = sum(i*w[..., None] for i, w in zip(im, q)); L.al[:] = sum(i*w for i, w in zip(al, q))
    y = np.mgrid[0:L.h, 0:L.w][0]; w = np.clip((y-hor-34*e)/(16*e), 0, 1); L.im[:] = L.im*(1-w[..., None])+im[0]*w[..., None]; L.al[:] = L.al*(1-w)+al[0]*w
XS = (192, 543, 890); SEM = dict(caba=5, cordoba=8, chaco=3)

def arb_solo(p, luz, HB=1130):
    L = Lienzo(semilla=4); cielo(L, luz, 1560, 11+len(p), .45); campo(L, p, 1500, 7, (540, 1660), .9); arbol(L, p, (540, 1660), alto(p, HB), SEM[p], 1.); return L
def arb_caba(): return arb_solo("caba", "manana")
def arb_cordoba(): return arb_solo("cordoba", "tarde")
def arb_chaco(): return arb_solo("chaco", "manana")
def arb_tres(aum=1, luz="tarde"):
    L = Lienzo(semilla=9); panorama(L, luz, 1310, .62); 
    for x, p in zip(XS, PROV): arbol(L, p, (x, 1450), alto(p, 730, aum), SEM[p], .45)
    return L
def arb_amp(): return arb_tres(3)
def arb_final(): return arb_tres(1, "ocaso")

# ---------- El panadero: una semilla por año
def planta(L, p, x, piso, H, sem, cab=.235):
    """H: del suelo a la punta. La cabeza tiene exactamente una semilla por cada año."""
    r = np.random.default_rng(sem); R = H*cab; cy = piso-H+R*1.12; n = ANIOS[p]; O.tallo(L, x+H*.03, piso, x, cy, H*.021, r)
    a = np.concatenate([-r.uniform(.15, 1.15, 5), np.pi+r.uniform(.15, 1.15, 5)]); lg = H*r.uniform(.075, .125, 10)
    for ai, li in zip(a, lg): hojita(L, x+H*.03+np.cos(ai)*li*.86, piso+np.sin(ai)*li*.86, li, ai, pal("#23452d", "#3f7440", "#7ba64c", "#c5d872", "#eef0b4"), r, .19, r.uniform(.4, .65))
    k = int(260*H/1000); xx = x+H*.03+r.normal(0, .10, k)*H; yy = piso+r.uniform(-.004, .02, k)*H; c = L.im[np.clip(yy+40, 0, L.h-1).astype(int), np.clip(xx, 0, L.w-1).astype(int)]; L.trazos(xx, yy, .045*H*r.uniform(.6, 1.4, k), 4, -np.pi/2+r.normal(0, .3, k), c*r.uniform(.85, 1.25, (k, 1)), punta=2, seco=.2)   # el pasto tapa la base
    O.panadero(L, x, cy, R, r, n=n, op=.97); return cy, R
def vil_solo(p, luz):
    L = Lienzo(semilla=21); cielo(L, luz, 1700, 91+len(p), .4); campo(L, p, 1590, 9, (540, 5000), .8); planta(L, p, 540, 1740, alto(p, 1230), 6); return L
def vil_caba(): return vil_solo("caba", "ocaso")
def vil_cordoba(): return vil_solo("cordoba", "ocaso")
def vil_chaco(): return vil_solo("chaco", "ocaso")
def vil_tres(aum=1):
    L = Lienzo(semilla=23); panorama(L, "ocaso", 1330, .6)
    for x, p in zip(XS, PROV): planta(L, p, x, 1500, alto(p, 800, aum), 6, .185)
    return L
def vil_amp(): return vil_tres(3)
def vil_final():
    L = Lienzo(semilla=24); cielo(L, "ocaso", 1700, 97, .5); campo(L, "chaco", 1590, 9, (540, 5000), .8); planta(L, "chaco", 400, 1760, alto("chaco", 1000), 6); r = np.random.default_rng(8)
    for x, y, R, t in ((760, 1130, 92, -.9), (930, 960, 78, -.7), (700, 830, 84, -1.1), (900, 720, 66, -.8), (560, 640, 58, -1.2), (980, 1240, 62, -.5), (300, 700, 50, -1.4)): O.vilano(L, x, y, R, t, r, n=26)   # los 7 años de diferencia
    return L

# ---------- La cobertura, suave: cien hojas o cien semillas, y las que tienen cobertura toman color
def suave(L, paradas, sem):
    B = degrade(paradas, wob=(fbm(H, W, np.random.default_rng(sem), 600, 3)-.5)*.16); L.pintar(B, ang=(fbm(H, W, np.random.default_rng(sem+1), 700, 2)-.5)*2.4, capas=((90, 300, .5), (44, 170, .5)), var=.007, tono=.004, umbral=.03)
VIVA = {"caba": pal("#17402f", "#2c7a4c", "#5fae5a", "#b5dc78", "#f1f6bd"), "cordoba": pal("#33441f", "#66862c", "#9cb440", "#d3d768", "#f8f2b8"), "chaco": pal("#0f3a2e", "#17644a", "#2f9460", "#86cd84", "#e2f4c0")}
PALIDA = pal("#6fa3bb", "#8fbccf", "#b3d5e1", "#d3e8ef", "#f2fafb")
def rama(L, p, x, y, S, sem):
    """Cien hojas exactas de cada árbol. Desde la base, las que tienen cobertura van en verde vivo."""
    r = np.random.default_rng(sem); D = []; ej = lambda t: (x-S*.5+S*t, y+S*(.13-.30*t+.20*t*t)); td = np.linspace(0, 1, 26)
    def tl(pts, A, col="#7d6a4c"): q = np.array(pts); d = np.hypot(np.gradient(q[:, 0]), np.gradient(q[:, 1])); L.trazos(q[:, 0], q[:, 1], d*2.3, np.linspace(A, A*.45, len(q)), np.arctan2(np.gradient(q[:, 1]), np.gradient(q[:, 0])), hexa(col)[None], punta=0, seco=.1)
    if p == "cordoba":   # una hoja de algarrobo: dos ramitas de 25 pares
        tl([(x-S*.56, y+S*.02), (x-S*.52, y+S*.01), (x-S*.46, y)], S*.020)
        for sg in (-1, 1):
            q = [(x-S*.46+S*.84*t, y+sg*S*(.04+.27*np.sin(t*1.9)*.62)) for t in td]; tl(q, S*.013); q = np.array(q)
            for j in range(25):
                t = .06+.94*(j/24); cx, cy = np.interp(t, td, q[:, 0]), np.interp(t, td, q[:, 1]); th = math_atan(q, t, td)
                for l_ in (-1, 1): R = S*.056*(1-.35*t**3); an = th+l_*1.12; D.append((t, cx+np.cos(an)*R, cy+np.sin(an)*R, R, an, .20))
    else:
        tl([ej(t) for t in np.linspace(0, .74, 40)], S*.017); K = 5
        for k in range(K):
            for l_ in (-1, 1):
                t = .06+.60*k/(K-1)+(.035 if l_ > 0 else 0); bx, by = ej(t); an = -.12+l_*(1.02-.30*t); lg = S*(.36-.10*abs(t-.3)); q = [(bx+np.cos(an-l_*.25*u)*lg*u, by+np.sin(an-l_*.25*u)*lg*u) for u in np.linspace(0, 1, 25)]; tl(q, S*.009); q = np.array(q); tt = np.linspace(0, 1, 25)
                for j in range(10):
                    u = 1. if j == 9 else .20+.76*(j//2)/4.4; cx, cy = np.interp(u, tt, q[:, 0]), np.interp(u, tt, q[:, 1]); th = math_atan(q, u, tt); s2 = 0 if j == 9 else (1 if j % 2 else -1); R = S*(.050 if p == "caba" else .047)*(1-.2*u); a2 = th+s2*.95; D.append((t+.10*u, cx+np.cos(a2)*R, cy+np.sin(a2)*R, R, a2, .34 if p == "caba" else .27))
    assert len(D) == 100; D.sort(key=lambda d: d[0]+r.normal(0, .012)); n = CON[p]
    for j, (_, a, b, R, th, an) in enumerate(D): hojita(L, a, b, R, th, VIVA[p] if j < n else PALIDA, r, an, r.uniform(.42, .66) if j < n else .5)
def math_atan(q, t, td): a = np.interp(min(1, t+.05), td, q[:, 0])-np.interp(t-.05, td, q[:, 0]); b = np.interp(min(1, t+.05), td, q[:, 1])-np.interp(t-.05, td, q[:, 1]); return float(np.arctan2(b, a))
YB = (570, 990, 1400)
def arb_cob():
    L = Lienzo(semilla=31); suave(L, [(0, "#dcebe6"), (.45, "#f3efdc"), (1, "#e6ecd2")], 3)
    for y, p in zip(YB, PROV): rama(L, p, 735 if p != "cordoba" else 775, y, 590, 4)
    return L
def vil_cob():
    L = Lienzo(semilla=32); suave(L, [(0, "#8f9cc9"), (.5, "#c3a9c4"), (1, "#e7b9a6")], 5)
    for y, p in zip(YB, PROV):
        r = np.random.default_rng(12); i = np.arange(100)+.5; rad = np.sqrt(i/100); ga = np.pi*(1+5**.5)*i; x_, y_ = 770+np.cos(ga)*rad*180, y+np.sin(ga)*rad*180; o = np.argsort(-(y_-y)*.8+(x_-770)*.6+r.normal(0, 8, 100)); n = CON[p]   # la luz entra desde abajo a la izquierda
        for k, j in sorted(enumerate(o), key=lambda q: q[0] < n):
            si = k < n; O.vilano(L, x_[j], y_[j], 28, ga[j] % (2*np.pi) if rad[j] > .12 else -1.2, r, col="#fffaf0" if si else "#6f79b6", col2="#ffd27a" if si else "#5a63a3", n=15, op=1. if si else .95)
    return L
