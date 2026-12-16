# El patio y el panadero.
import numpy as np, math
from paisaje import *
import escenas as E

# ---------- 3. El arbol del patio
def dibujo(L, f, capas=((22, 70, .45), (11, 34, .5), (5, 16, .6)), ang=0., var=.016, umbral=.02):
    im = Image.new("RGB", (L.w, L.h)); ms = Image.new("L", (L.w, L.h)); f(ImageDraw.Draw(im), ImageDraw.Draw(ms)); B = np.asarray(im, np.float32)/255
    L.pintar(B, np.asarray(ms)/255, np.full((L.h, L.w), ang), capas, var=var, umbral=umbral, recorte=True)
def rgb(c, k=1.): return tuple(int(min(1, v*k)*255) for v in hexa(c))
def linea(L, pts, A, col, sem=0, seco=.15):
    r = np.random.default_rng(abs(sem)); p = np.array(pts, float)
    for a, b in zip(p[:-1], p[1:]):
        d = np.hypot(*(b-a)); n = max(1, int(d/60)); t = (np.arange(n)+.5)/n; L.trazos(a[0]+(b-a)[0]*t, a[1]+(b-a)[1]*t, d/n*1.35, A, math.atan2(*(b-a)[::-1]), hexa(col)[None]*r.uniform(.92, 1.08, (n, 1)), punta=0, seco=seco)
def maceta(L, x, y, e, col, sem, planta="#4f8a4c"):
    r = np.random.default_rng(sem); n = 34
    dibujo(L, lambda d, m: [q.polygon([(x-42*e, y-70*e), (x+42*e, y-70*e), (x+30*e, y), (x-30*e, y)], fill=c) for q, c in ((d, rgb(col)), (m, 255))], ((14*e, 44*e, .5), (7*e, 22*e, .6)), ang=1.5)
    L.trazos([x], [y-70*e], 96*e, 15*e, 0, hexa(col)[None]*1.2, punta=0, seco=.1); a = r.uniform(-2.9, -.25, n); R = r.uniform(60, 130, n)*e
    L.trazos(x+np.cos(a)*R*.5, y-72*e+np.sin(a)*R*.55, R, 17*e, a, mezcla(hexa(planta)*.6, hexa(planta)*1.5, r.random(n)), k=.006*np.sign(np.cos(a))/e, punta=2)

def patio(L, prov, sem, e=1., piso=1380, cx0=0., ci=None):
    """El fondo: medianera, casa y piso, distintos en cada jurisdiccion. Todo con luz de tarde."""
    r = np.random.default_rng(sem); w, h = L.w, L.h; f = lambda v: v*e
    hz = piso-f(330); cielo(L, ci or E.CIELO[prov], piso, 80+sem, .5)
    if prov == "caba": edificios(L, hz+f(40), sem, alto=.8*e)
    elif prov == "cordoba": loma(L, hz-f(120), 70*e, 420*e, "#8fa3c2", "#b3bccb", sem); loma(L, hz-f(40), 50*e, 330*e, "#7388aa", "#a6adb3", sem+1); arboleda(L, hz+f(10), sem+4, ("#566f4a", "#a7a65c"), 40, 34*e)
    else:
        for i in range(7): palmera(L, r.uniform(0, w), hz+f(60), f(r.uniform(260, 420)), sem+i)
        arboleda(L, hz+f(10), sem, ("#4b7a5c", "#9dbd84"), 50, 40*e)
    mur = {"caba": ("#e3cdb0", "#c9a98a"), "cordoba": ("#c9b79f", "#a08d7c"), "chaco": ("#e8a882", "#c98062")}[prov]; pi = {"caba": ("#b5654a", "#d08a66"), "cordoba": ("#b59f82", "#cfbd9d"), "chaco": ("#b8714e", "#d79870")}[prov]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); n = fbm(h, w, r, 160*e, 5); M = (yy > hz) & (yy < piso); B = mezcla(hexa(mur[1])[None, None], hexa(mur[0])[None, None], np.clip(1.15-(yy-hz)/f(420)*.55+(n-.5)*1.1-(xx/w)*.25, 0, 1))
    if prov == "cordoba":
        J = Image.new("L", (w, h), 0); d = ImageDraw.Draw(J); y = hz; fila = 0
        while y < piso:
            x = -f(60)*(fila % 2)-f(20); al = f(r.uniform(44, 62))
            while x < w: an = f(r.uniform(60, 130)); d.rounded_rectangle([x+3, y+3, x+an-3, y+al-3], f(16), fill=int(r.uniform(120, 255))); x += an
            y += al; fila += 1
        j = np.asarray(J, np.float32)[..., None]/255; B = B*(.55+.55*j)
    L.pintar(B, M, np.full((h, w), .05), ((40*e, 120*e, .4), (18*e, 60*e, .45), (8*e+1, 26*e, .55)), var=.02, umbral=.03)
    linea(L, [(0, hz), (w, hz)], f(20), mur[0], sem)
    # piso en perspectiva
    P = Image.new("RGB", (w, h), rgb(pi[0], .62)); d = ImageDraw.Draw(P); fy = lambda k: piso+(h-piso)*(k/9)**1.55; vx = w*(.5+cx0)
    for a in range(9):
        y0, y1 = fy(a), fy(a+1); s0, s1 = .34+(y0-piso)/(h-piso)*1.1, .34+(y1-piso)/(h-piso)*1.1
        for b in range(-13, 14):
            X = lambda q, s_: vx+q*f(118)*s_*1.35
            d.polygon([(X(b, s0)+2, y0+2), (X(b+1, s0)-2, y0+2), (X(b+1, s1)-2, y1-2), (X(b, s1)+2, y1-2)], fill=tuple(int(255*v) for v in np.clip(mezcla(hexa(pi[0]), hexa(pi[1]), r.random())*(1.12 if (a+b) % 2 else .94), 0, 1)))
    B = np.asarray(P, np.float32)/255; L.pintar(B, yy >= piso, np.zeros((h, w)), ((30*e, 90*e, .4), (12*e+1, 40*e, .45), (6*e+1, 18*e, .55)), var=.018, umbral=.025); return hz

def sombra(L, cx, cy, rx, ry, sem, n=900, op=.30):
    r = np.random.default_rng(sem); a = r.uniform(0, 2*np.pi, n); q = np.sqrt(r.random(n)); L.trazos(cx+np.cos(a)*q*rx, cy+np.sin(a)*q*ry, r.uniform(26, 66, n)*rx/500, r.uniform(12, 24, n)*rx/500, r.normal(0, .3, n), hexa("#4a3350")[None]*np.ones((n, 1)), op=op, seco=.3)

COPA = np.stack([hexa(c) for c in ("#1d4635", "#37713f", "#6fa04a", "#b7c95d", "#f0eba0")])
def arbol_patio(L, raiz, e, sem, copa=(0, -760, 560, 430), C=COPA):
    lapacho(L, raiz, raiz[0]+copa[0]*e, raiz[1]+copa[1]*e, copa[2]*e, copa[3]*e, sem, e=e, C=C, tronco=330*e, n=1250)
def cantero(L, x, y, e):
    dibujo(L, lambda d, m: [q.ellipse([x-150*e, y-34*e, x+150*e, y+42*e], fill=c) for q, c in ((d, rgb("#5a4032")), (m, 255))], ((16*e, 50*e, .5), (8*e, 24*e, .6)), var=.05)
    a = np.linspace(0, 2*np.pi, 30); L.trazos(x+np.cos(a)*158*e, y+4*e+np.sin(a)*42*e, 34*e, 20*e, a+np.pi/2, hexa("#d8c3a3")[None]*np.random.default_rng(1).uniform(.8, 1.05, (30, 1)), punta=0)
def hamaca(L, x, y0, y1, e, inc=0.):
    dx = (y1-y0)*math.tan(inc)
    for s_ in (-46, 46): linea(L, [(x+s_*e, y0), (x+dx+s_*e, y1)], 7*e+1, "#a87a4a")
    linea(L, [(x+dx-66*e, y1), (x+dx+66*e, y1+8*e)], 20*e, "#a8552f"); linea(L, [(x+dx-64*e, y1-7*e), (x+dx+64*e, y1+1*e)], 6*e, "#e79a63")
def bici(L, x, y, e, col="#c8452f"):
    for cx in (x, x+190*e):
        a = np.linspace(0, 2*np.pi, 34); L.trazos(cx+np.cos(a)*66*e, y-66*e+np.sin(a)*66*e, 17*e, 7.5*e, a+np.pi/2, hexa("#2b2a35")[None], punta=0, seco=0)
        for q in np.linspace(0, np.pi, 8)[:-1]: L.trazos([cx], [y-66*e], 126*e, 1.6, q, hexa("#d9d4c8")[None], op=.8)
    p = dict(a=(x, y-66*e), b=(x+84*e, y-60*e), s=(x+56*e, y-150*e), m=(x+160*e, y-156*e), r=(x+190*e, y-66*e))
    for q in ("asb", "ab", "sm", "bm", "mr"): linea(L, [p[c] for c in q], 9*e, col)
    linea(L, [p["s"], (x+48*e, y-178*e)], 7*e, "#2b2a35"); linea(L, [(x+24*e, y-182*e), (x+76*e, y-180*e)], 15*e, "#3a2a28"); linea(L, [p["m"], (x+152*e, y-196*e), (x+186*e, y-200*e)], 7*e, "#2b2a35")
def silla(L, x, y, e, col, esp=1):
    for a, b in (((-34, -230), (-34, 0)), ((34, -230), (34, 0))): linea(L, [(x+a[0]*e, y+a[1]*e), (x+b[0]*e, y+b[1]*e)], 11*e, col)
    for k in (-222, -188, -154): linea(L, [(x-38*e, y+k*e), (x+38*e, y+k*e)], 17*e, col, k)
    linea(L, [(x-44*e, y-104*e), (x+44*e, y-104*e)], 22*e, "#e6c98d")
def mesa(L, x, y, an, e, sem=0, servida=True):
    r = np.random.default_rng(sem); hh, pf, cai = 170*e, 74*e, 62*e; T = [(x-an/2+46*e, y-hh-pf), (x+an/2-46*e, y-hh-pf), (x+an/2, y-hh), (x-an/2, y-hh)]
    for s_ in (-1, 1): linea(L, [(x+s_*(an/2-46*e), y-hh+20*e), (x+s_*(an/2-46*e), y)], 17*e, "#6b4632")
    dibujo(L, lambda d, m: [q.polygon([T[3], T[2], (T[2][0]-4*e, T[2][1]+cai), (T[3][0]+4*e, T[3][1]+cai)], fill=c) for q, c in ((d, rgb("#cfd6e2")), (m, 255))], ((16*e, 40*e, .45), (8*e, 24*e, .5)), ang=1.5, var=.03)
    dibujo(L, lambda d, m: [q.polygon(T, fill=c) for q, c in ((d, rgb("#fbf6ea")), (m, 255))], ((18*e, 70*e, .4), (9*e, 34*e, .5)), var=.02); linea(L, [T[3], T[2]], 5*e, "#ffffff"); linea(L, [(T[3][0], T[3][1]+cai-12*e), (T[2][0], T[2][1]+cai-12*e)], 7*e, "#5b93c4")
    if not servida: return
    n = int(an/(150*e))
    for i in range(n):
        for fila, dy in ((0, -58), (1, -18)):
            px, py = x-an/2+an*(i+.5)/n+(12*e if fila else 0), y-hh+dy*e; a = np.linspace(0, 2*np.pi, 14); k = .8+.2*fila; L.trazos([px], [py], 62*e*k, 25*e*k, 0, hexa("#dfe6ee")[None], seco=0); L.trazos([px], [py-1*e], 42*e*k, 15*e*k, 0, hexa("#ffffff")[None], seco=0)
            L.trazos([px+44*e], [py-22*e], 36*e*k, 13*e, -np.pi/2, hexa("#a7cfe0")[None], op=.85, seco=0, punta=0); L.trazos([px+44*e], [py-12*e], 17*e*k, 12*e, -np.pi/2, hexa("#9c2f4b")[None], op=.9, seco=0, punta=0)
    for q, c in ((-.18, "#e0a83e"), (.22, "#5a9a57")): L.trazos([x+an*q], [y-hh-44*e], 86*e, 30*e, 0, hexa("#8c4a32")[None], seco=0); L.trazos(x+an*q+r.normal(0, 18*e, 16), y-hh-58*e+r.normal(0, 7*e, 16), 26*e, 18*e, r.uniform(-1, 1, 16), hexa(c)[None]*r.uniform(.8, 1.2, (16, 1)))
def guirnalda(L, pts, n=7):
    yy, xx = np.mgrid[0:L.h, 0:L.w].astype(np.float32)
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        t = np.linspace(0, 1, 40); x = x0+(x1-x0)*t; y = y0+(y1-y0)*t+np.sin(t*np.pi)*90; L.trazos(x, y, np.hypot(np.gradient(x), np.gradient(y))*1.8, 3.4, np.arctan2(np.gradient(y), np.gradient(x)), hexa("#3a2b3a")[None], punta=0, seco=0)
        for j in np.linspace(2, 37, n).astype(int):
            bx, by = x[j], y[j]+17; d = (xx-bx)**2+(yy-by)**2; L.im += (hexa("#ffb95a")-.25)[None, None]*(.55*np.exp(-d/900)+.20*np.exp(-d/9000))[..., None]; L.trazos([bx], [by], 27, 20, np.pi/2, hexa("#fff2c2")[None], seco=0); L.trazos([bx], [by-14], 11, 9, np.pi/2, hexa("#3a2b3a")[None], seco=0, punta=0)
    L.im = np.clip(L.im, 0, 1)
def pala(L, x, y, e):
    linea(L, [(x+70*e, y-430*e), (x+8*e, y-96*e)], 15*e, "#b98455"); linea(L, [(x+42*e, y-440*e), (x+100*e, y-428*e)], 17*e, "#8a5a38")
    dibujo(L, lambda d, m: [q.polygon([(x-44*e, y-120*e), (x+48*e, y-104*e), (x+34*e, y-14*e), (x-16*e, y+22*e), (x-52*e, y-28*e)], fill=c) for q, c in ((d, rgb("#8d97a3")), (m, 255))], ((14*e, 40*e, .5), (7*e, 22*e, .6)), ang=1.4, var=.03); linea(L, [(x-38*e, y-112*e), (x-44*e, y-30*e)], 6*e, "#dfe6ea")

def patio_inicio():
    L = Lienzo(semilla=12); patio(L, "cordoba", 5); x, y = 500, 1560; r = np.random.default_rng(3)
    maceta(L, 930, 1420, 1.1, "#c26a45", 1); maceta(L, 110, 1415, .9, "#5d8fb3", 2, "#7ea052"); sombra(L, x+60, y+34, 230, 40, 4, 160, .25); cantero(L, x, y, 1.15)
    n = 60; L.trazos(x+190+r.normal(0, 60, n), y+50+r.normal(0, 16, n), 44, 26, r.uniform(-.6, .6, n), hexa("#6b4a38")[None]*r.uniform(.75, 1.25, (n, 1))); pala(L, x+290, y+40, 1.2)
    L.trazos(np.full(12, x)+np.linspace(0, 14, 12), np.linspace(y-6, y-420, 12), 62, np.linspace(17, 7, 12), -np.pi/2, hexa("#7a5847")[None]*r.uniform(.85, 1.15, (12, 1)), punta=0, seco=.1)
    for i in range(26):
        t = r.uniform(.45, 1.05); a = r.uniform(-2.9, -.2); R = r.uniform(34, 58); q = r.uniform(30, 90); bx, by = x+14*t, y-415*t; L.trazos([bx+np.cos(a)*q*.5], [by+np.sin(a)*q*.5], q, 4, a, hexa("#7a5847")[None], seco=0); E.hojita(L, bx+np.cos(a)*(q+R*.7), by+np.sin(a)*(q+R*.7), R, a, E.VERDE, r, .42, r.uniform(.45, .8))
    return L
def patio_medio():
    L = Lienzo(semilla=13); patio(L, "caba", 5); maceta(L, 1000, 1420, 1., "#c26a45", 1); bici(L, 95, 1412, 1.05); sombra(L, 480, 1610, 600, 190, 3); cantero(L, 500, 1490, 1.1)
    arbol_patio(L, (500, 1480), .82, 9, (20, -770, 600, 390)); hamaca(L, 790, 1040, 1300, 1.05, .14); 
    for i in range(4): silla(L, 265+i*196, 1665, 1.32, ("#5d8fb3", "#d9a441", "#7a9a5a", "#c8653f")[i])
    mesa(L, 560, 1800, 880, 1.15, 2); return L
def patio_tres():
    out = []; Cs = [COPA, np.stack([hexa(c) for c in ("#3b4a22", "#6f7f2e", "#a3a83f", "#d6c95c", "#fbeeb0")]), np.stack([hexa(c) for c in ("#154a38", "#24794c", "#58a856", "#a8d364", "#eef6ae")])]
    for i, p in enumerate(E.PROV):
        L = Lienzo(h=640, semilla=16+i); e = .46; patio(L, p, 5+i, e, 470, ci=E.CIELO3[p]); sombra(L, 700, 545, 330, 60, 3, 500); cantero(L, 720, 505, .5); arbol_patio(L, (720, 502), .46, 9+i*5, (0, -760, 640, 400), Cs[i]); hamaca(L, 850, 250, 486, .5, (.12, -.1, .16)[i])
        for k in range(3): silla(L, 500+k*108, 572, .62, ("#5d8fb3", "#d9a441", "#c8653f")[(k+i) % 3])
        mesa(L, 610, 622, 390, .52, i); out.append(L)
    return E.apilar(out)
def patio_final():
    L = Lienzo(semilla=15); patio(L, "chaco", 7); maceta(L, 960, 1425, 1.1, "#5d8fb3", 3); sombra(L, 560, 1620, 640, 200, 3); cantero(L, 700, 1490, 1.1); arbol_patio(L, (690, 1480), .86, 14, (-120, -790, 640, 400), np.stack([hexa(c) for c in ("#154a38", "#24794c", "#58a856", "#a8d364", "#eef6ae")]))
    hamaca(L, 370, 1020, 1300, 1.15, -.22); guirnalda(L, [(-20, 1130), (330, 1010), (690, 1090), (1100, 960)])
    for i in range(5): silla(L, 200+i*172, 1665, 1.26, ("#d9a441", "#5d8fb3", "#c8653f", "#7a9a5a", "#e6e0d0")[i])
    mesa(L, 545, 1805, 960, 1.15, 5); return L

# ---------- 4. El panadero
def vilano(L, x, y, R, th, r, col="#fff6e2", col2="#f2c98f", n=22, op=.9):
    """Una semilla de panadero: el grano, el hilo y el paraguas. th: hacia donde mira el paraguas."""
    c, s = np.cos(th), np.sin(th); bx, by = x-c*R*1.25, y-s*R*1.25; n = max(n, int(R*.22)); gr = max(1.1, R*.022 if R < 100 else 1.5+R*.0065)
    L.trazos([(x+bx)/2], [(y+by)/2], R*1.27, gr*1.25, th, hexa(col2)[None], punta=0, op=op, seco=0); L.trazos([bx-c*R*.14], [by-s*R*.14], R*.40, R*.095+1, th, hexa("#7b4a2c")[None], seco=.1, op=op); L.trazos([bx-c*R*.12-s*R*.015], [by-s*R*.12+c*R*.015], R*.28, R*.03+.6, th, hexa("#d99b5e")[None], op=op)
    a = np.linspace(-1, 1, n)*1.45+r.normal(0, .05, n); ab = th+a; lar = R*(.78+.22*np.cos(a))*r.uniform(.9, 1.08, n); lx, ly = np.cos(ab)*lar, np.sin(ab)*lar
    L.trazos(x+lx*.5, y+ly*.5, lar, gr*1.5, ab, mezcla(hexa(col2), hexa(col), r.uniform(.4, 1, n)), k=np.sign(a)*.10/R, punta=0, op=op*.9, seco=0)
    m = n*(5 if R < 100 else 11); i = r.integers(0, n, m); q = r.uniform(.35, 1, m); L.trazos(x+lx[i]*q, y+ly[i]*q, R*(.13 if R < 100 else .085), gr, ab[i]+r.choice((-.75, .75), m), hexa(col)[None], op=op*.6, punta=0, seco=0); L.trazos([x], [y], R*.09, R*.09, 0, hexa(col)[None], op=op, seco=0)
def tallo(L, x, y, x2, y2, A, r):
    t = np.linspace(0, 1, 30); cx = x+(x2-x)*t+np.sin(t*np.pi)*(x-x2)*.35; cy = y+(y2-y)*t; L.trazos(cx, cy, np.hypot(x2-x, y2-y)/30*2.2, A, np.arctan2(np.gradient(cy), np.gradient(cx)), mezcla(hexa("#6e7f4a"), hexa("#c9a271"), t), punta=0, seco=.1)
    L.trazos(cx-A*.25, cy, np.hypot(x2-x, y2-y)/30*2.2, A*.25, np.arctan2(np.gradient(cy), np.gradient(cx)), hexa("#f3d79f")[None], punta=0, op=.7)
def panadero(L, x, y, R, r, falta=None, n=150, op=.92):
    i = np.arange(n)+.5; ph = np.arccos(1-2*i/n); ga = np.pi*(1+5**.5)*i; px, py, pz = np.sin(ph)*np.cos(ga), np.cos(ph), np.sin(ph)*np.sin(ga); o = np.argsort(pz)
    for j in o:
        if falta and falta(px[j], py[j], pz[j]): continue
        d = np.hypot(px[j], py[j]); th = math.atan2(py[j], px[j]); k = R*.40*(.55+.45*d); q = R*(.30+.42*d) if d > .08 else R*.3; cx, cy = x+np.cos(th)*R*.72*d, y+np.sin(th)*R*.72*d; luz = .5+.5*pz[j]
        vilano(L, cx, cy, k, th, r, col="#fffaf0" if luz > .5 else "#f3d9c4", col2="#e8b47c", n=15 if R > 200 else 9, op=op*(.45+.5*luz))
    b = 60; a, q = r.uniform(0, 2*np.pi, b), np.sqrt(r.random(b)); L.trazos(x+np.cos(a)*q*R*.12, y+np.sin(a)*q*R*.12, R*.06, R*.03+1, a, hexa("#a8743f")[None]*r.uniform(.7, 1.4, (b, 1)))
def pan_inicio():
    L = Lienzo(semilla=21); cielo(L, "ocaso", 2050, 91, .35); r = np.random.default_rng(4); loma(L, 1690, 60, 500, "#8a7d8e", "#6f7a5c", 3); suelo(L, 1770, ["#8c8a55", "#5d6e42", "#33492f"], 4, foco=(0, 5000))
    x, y = 430, 1080; tallo(L, 520, 1960, x, y, 30, r); panadero(L, x, y, 370, r, lambda a, b, c: a > .25 and b < .35 and r.random() < .72)
    for px, py, R, t in ((800, 900, 92, -.55), (930, 700, 74, -.25), (700, 690, 80, -.95), (880, 1120, 66, -.1), (985, 520, 48, -.5), (770, 520, 52, -.8)): vilano(L, px, py, R, t, r)
    return L
def pan_medio():
    L = Lienzo(semilla=22); cielo(L, "ocaso", 1560, 95, .7); campo(L, "caba", 1490, 9, (540, 5000), .9); r = np.random.default_rng(6)
    vilano(L, 600, 850, 300, -1.25, r, n=34)
    for px, py, R, t in ((210, 1180, 70, -1.5), (890, 1230, 54, -1.1), (930, 700, 40, -1.3), (170, 800, 34, -1.), (380, 1330, 30, -1.4)): vilano(L, px, py, R, t, r)
    return L
def pan_tres():
    out = []
    for i, p in enumerate(E.PROV):
        L = Lienzo(h=640, semilla=26+i); cielo(L, E.CIELO3[p], 540, 101+i, .5); campo(L, p, 500, 9+i, (540, 5000), .5); r = np.random.default_rng(6+i); vilano(L, 790, 235, 130, -1.2+i*.1, r, n=28)
        for px, py, R, t in ((960, 390, 32, -1.2), (640, 420, 24, -1.), (930, 120, 22, -1.4)): vilano(L, px, py, R, t, r)
        out.append(L)
    return E.apilar(out)
def pan_final():
    L = Lienzo(semilla=24); cielo(L, "ocaso", 1330, 111, .6); hor = 1240; loma(L, hor-40, 46, 420, "#8f86a4", "#a39a94", 3); arboleda(L, hor+4, 6, ("#5c6f5a", "#a99f68"), 70, 26); suelo(L, hor+14, ["#c9b06a", "#8f9450", "#54713f", "#2f5233"], 8, foco=(0, 5000)); r = np.random.default_rng(5); q = []
    for i in range(74): t = r.random()**1.5; q.append((r.uniform(-20, 1100), hor+50+t*640, 13+t*104))
    for x, y, R in sorted(q, key=lambda a: a[1]):
        h = R*2.5; tx = x+r.normal(0, R*.25)
        tallo(L, x, y, tx, y-h, max(2, R*.075), r)
        if r.random() < .74: panadero(L, tx, y-h, R, r, n=int(30+R*.75))
        else: k = 60; a, u = r.uniform(0, 2*np.pi, k), r.uniform(.1, 1, k)**.7; o = np.argsort(-u); a, u = a[o], u[o]; L.trazos(tx+np.cos(a)*u*R*.52, y-h+np.sin(a)*u*R*.36, R*.3, R*.08+1, a, mezcla(hexa("#d98a1c"), hexa("#ffdd55"), 1-u*.7))
    vilano(L, 640, 800, 120, -1.3, r, n=28); vilano(L, 300, 960, 54, -1.1, r); vilano(L, 860, 600, 44, -1.35, r); return L
