# Cielos y paisajes de las tres jurisdicciones, y el lapacho.
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
from pincel import *
from arbol import crecer

def mezcla(a, b, t):
    t = np.asarray(t, np.float32)
    if t.ndim: t = t[..., None]
    return a*(1-t)+b*t

CIELOS = {
 "manana": dict(p=[(0, "#5fa9c9"), (.35, "#93c9d3"), (.62, "#cfe0d2"), (.8, "#f3dfbd"), (1, "#f2c9a4")], luz="#fff3dc", som="#a9bccb"),
 "tarde":  dict(p=[(0, "#4d8fb8"), (.3, "#86bccb"), (.55, "#d3d6bf"), (.74, "#f4cf97"), (1, "#ec9f73")], luz="#ffe9c4", som="#b59bab"),
 "ocaso":  dict(p=[(0, "#3f6c9c"), (.28, "#7a93b8"), (.5, "#c8a4b4"), (.7, "#f0ae8f"), (.88, "#f6c98c"), (1, "#f3d29b")], luz="#ffd9b0", som="#8a7ea6"),
 "lluvia": dict(p=[(0, "#56889f"), (.4, "#8fb5b9"), (.7, "#c7d8c4"), (1, "#e9e2bd")], luz="#f6f3de", som="#7f9aa8"),
}
def cielo(L, cual, hor, semilla=1, nubes=.5):
    c = CIELOS[cual]; r = np.random.default_rng(semilla); h, w = L.h, L.w
    esc = h/1920
    b = degrade(c["p"], h=max(2, int(hor)), w=w, wob=(fbm(max(2, int(hor)), w, r, 500*esc, 3, 2.5)-.5)*.10)
    k_ = min(h, len(b)); B = np.zeros((h, w, 3), np.float32); B[:k_] = b[:k_]; B[k_:] = b[k_-1]
    n = fbm(h, w, r, 330*esc, 5, 2.3, .52); m = fbm(h, w, r, 800*esc, 2, 1.8)
    d = np.clip((n*.7+m*.5-.60+nubes*.10)*5.5, 0, 1); d = d*d*(3-2*d)
    lz = np.clip((n-np.roll(n, (int(26*esc), int(18*esc)), (0, 1)))*9+.55, 0, 1)
    nub = mezcla(hexa(c["som"])[None, None]*.5+B*.5, hexa(c["luz"])[None, None], lz)
    B = mezcla(B, nub, d*.85)
    ang = (gaussian_filter(m, 30)-.5)*2.2-.08
    L.pintar(B, ang=ang, capas=((84*max(esc, .5), 260*max(esc, .5), .5), (40, 150, .45), (20, 80, .5)), var=.016, tono=.010, umbral=.05)
    return B

def loma(L, y, amp, esc, col, col2, semilla, detalle=.0, capas=((30, 110, .45), (13, 48, .5)), ang=None):
    r = np.random.default_rng(semilla); w = L.w
    p = (fbm(4, w, r, esc, 5)[1]-.5)*2*amp+y; yy = np.mgrid[0:L.h, 0:w][0]
    M = (yy > p).astype(np.float32); t = np.clip((yy-p[None])/max(60, amp*2.5), 0, 1)
    n = fbm(L.h, w, r, 90, 4, 2.)
    B = mezcla(hexa(col)[None, None], hexa(col2)[None, None], np.clip(t+(n-.5)*.9, 0, 1)).astype(np.float32)
    pend = np.gradient(gaussian_filter(p, 12)); A = np.broadcast_to(np.arctan(pend)[None], (L.h, w)) if ang is None else np.full((L.h, w), ang)
    L.pintar(B, M, A, capas, var=.022, umbral=.03)
    return p

def suelo(L, y0, cols, semilla, pasto=True, foco=(540, 1560), alto=1.):
    r = np.random.default_rng(semilla); h, w = L.h, L.w; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    bor = y0+(fbm(4, w, r, 300, 3)[1]-.5)*26*alto
    M = yy > bor; t = np.clip((yy-y0)/(h-y0), 0, 1); n = fbm(h, w, r, 120*alto, 4, 3.5)
    p = np.linspace(0, 1, len(cols)); C = np.stack([hexa(c) for c in cols]); q = np.clip(t+(n-.5)*.55, 0, 1)
    B = np.stack([np.interp(q, p, C[:, i]) for i in range(3)], -1).astype(np.float32)
    s = np.exp(-(((xx-foco[0]-40*alto)/(400*alto))**2+((yy-foco[1]-26*alto)/(62*alto))**2)); B *= (1-.42*np.clip(s*1.5, 0, 1))[..., None]
    L.pintar(B, M, np.full((h, w), -.03), ((36*alto, 170*alto, .4), (17*alto, 80*alto, .45), (8, 36, .6)), var=.028, umbral=.03)
    if pasto:
        k = int(9000*alto); y = y0+(h-y0)*r.random(k)**.8; x = r.uniform(0, w, k); e = .35+1.3*(y-y0)/(h-y0); o = np.argsort(y); x, y, e = x[o], y[o], e[o]
        c = B[np.clip(y, 0, h-1).astype(int), np.clip(x, 0, w-1).astype(int)]*r.uniform(.86, 1.28, (k, 1))+r.normal(0, .015, (k, 3))
        L.trazos(x, y, 34*e*alto*r.uniform(.6, 1.5, k), 4.2*e*alto+.8, -np.pi/2+r.normal(.08, .3, k), c, k=r.normal(0, .5, k)/(30*e*alto), punta=2, op=.85, seco=.2)
    return B

def edificios(L, y, semilla, col="#a9b9c4", col2="#d9d3c4", alto=1.):
    """Horizonte de la Ciudad: casas, torres, cupulas y el Obelisco, lejos y en la bruma."""
    r = np.random.default_rng(semilla); im = Image.new("RGB", (L.w, L.h)); ms = Image.new("L", (L.w, L.h)); d = ImageDraw.Draw(im); m = ImageDraw.Draw(ms)
    for cap in range(2):
        x = -20
        while x < L.w:
            an = r.uniform(26, 74)*alto; al = (r.uniform(40, 120) if r.random() < .75 else r.uniform(130, 235))*alto*(1 if cap else 1.12)
            t = r.uniform(0, .5)+(0 if cap else .45); c = tuple(int(255*v) for v in mezcla(hexa(col), hexa(col2), t)); lu = tuple(min(255, int(v*1.12)) for v in c)
            d.rectangle([x, y-al, x+an, y+30], fill=c); d.rectangle([x, y-al, x+an*.32, y+30], fill=lu); m.rectangle([x, y-al, x+an, y+30], fill=255)
            if r.random() < .16: d.pieslice([x, y-al-an*.6, x+an, y-al+an*.6], 180, 360, fill=c); m.pieslice([x, y-al-an*.6, x+an, y-al+an*.6], 180, 360, fill=255)
            for _ in range(int(al*an/700/alto**2)):
                a, b = x+r.uniform(.1, .85)*an, y-r.uniform(.08, .94)*al; d.rectangle([a, b, a+4*alto, b+8*alto], fill=tuple(int(v*.86) for v in c))
            x += an*r.uniform(.8, 1.05)
    ox = L.w*.17; oh = 262*alto; pol = [(ox-13*alto, y+20), (ox-9*alto, y-oh), (ox, y-oh-22*alto), (ox+9*alto, y-oh), (ox+13*alto, y+20)]
    d.polygon(pol, fill=(226, 222, 211)); d.polygon([(ox+2*alto, y+20), (ox+1*alto, y-oh), (ox, y-oh-22*alto), (ox+9*alto, y-oh), (ox+13*alto, y+20)], fill=(176, 178, 186)); m.polygon(pol, fill=255)
    B = np.asarray(im, np.float32)/255; L.pintar(B, np.asarray(ms)/255, np.full((L.h, L.w), -np.pi/2), ((13*alto+2, 40*alto, .42), (7*alto+1, 20*alto, .5), (4, 11, .7)), var=.014, umbral=.02, recorte=True)

def arboleda(L, y, semilla, col=("#4f7a5b", "#8fae6c"), n=60, tam=46, x=(0, 1)):
    r = np.random.default_rng(semilla); a, b = hexa(col[0]), hexa(col[1])
    for i in range(n):
        cx, cy, R = r.uniform(x[0], x[1])*L.w, y+r.uniform(-.25, .25)*tam, tam*r.uniform(.5, 1.2); k = int(26+R)
        th, rr = r.uniform(0, 2*np.pi, k), R*np.sqrt(r.random(k)); px, py = cx+rr*np.cos(th)*1.15, cy+rr*np.sin(th)*.75-R*.4; o = np.argsort(-py); px, py = px[o], py[o]
        t = np.clip(.5-(py-cy+R*.4)/R*.5-(px-cx)/R*.18+r.normal(0, .14, k), 0, 1)
        L.trazos(px, py, R*.42, R*.24, r.uniform(-.7, .7, k), mezcla(a, b, t), op=.95)

def palmera(L, x, y, h, semilla, col=("#3e6b4e", "#9fb765")):
    r = np.random.default_rng(semilla); inc = r.normal(0, .09); n = 14; t = np.linspace(0, 1, n)
    L.trazos(x+inc*h*t**2, y-h*t, h/n*1.9, h*.035*(1.15-.4*t), -np.pi/2+inc, np.tile(hexa("#7d6a58"), (n, 1))*r.uniform(.85, 1.15, (n, 1)), punta=0, seco=.1)
    tx, ty = x+inc*h, y-h; R = h*.27
    for a in np.concatenate([r.uniform(.25, np.pi-.25, 12), -r.uniform(-.25, np.pi+.25, 24)]):
        pe = R*r.uniform(.18, .55); hx, hy = tx+np.cos(a)*pe, ty+np.sin(a)*pe; m = 9; ab = a+np.linspace(-.95, .95, m); lg = R*.74*(1-.25*np.abs(np.linspace(-1, 1, m)))
        L.trazos([(tx+hx)/2], [(ty+hy)/2], pe*1.2, 2.2, a, hexa(col[0])[None], punta=0, seco=0)
        li = np.clip(.42-np.sin(ab)*.40-np.cos(ab)*.22+r.normal(0, .1, m), 0, 1)
        L.trazos(hx+np.cos(ab)*lg*.45, hy+np.sin(ab)*lg*.45+R*.04, lg, R*.055+1, ab+.06, mezcla(hexa(col[0]), hexa(col[1]), li), k=.0015*np.sign(np.cos(ab)), punta=2, op=.95, seco=.1)

def campo(L, prov, hor, semilla=3, foco=(540, 1560), alto=1.):
    """El paisaje de cada jurisdiccion desde el horizonte hacia abajo. Las tres, igual de lindas."""
    if prov == "caba":
        edificios(L, hor+8*alto, semilla, alto=alto); arboleda(L, hor+14*alto, semilla+1, ("#55806a", "#a3b981"), int(80), 34*alto); arboleda(L, hor+34*alto, semilla+2, ("#3f6d50", "#93b065"), 50, 44*alto)
        suelo(L, hor+40*alto, ["#a9bd6c", "#87a857", "#5f8a4a", "#446f42"], semilla+3, foco=foco, alto=alto)
    elif prov == "cordoba":
        loma(L, hor-170*alto, 80*alto, 420*alto, "#8fa3c2", "#b3bccb", semilla); loma(L, hor-85*alto, 58*alto, 330*alto, "#7388aa", "#a6adb3", semilla+1); loma(L, hor-14*alto, 40*alto, 260*alto, "#6f8a78", "#a9ad78", semilla+2)
        arboleda(L, hor+28*alto, semilla+4, ("#566f4a", "#a7a65c"), 46, 28*alto)
        suelo(L, hor+34*alto, ["#dcc078", "#c9ad62", "#a59a55", "#74804a"], semilla+3, foco=foco, alto=alto)
    else:
        arboleda(L, hor+4*alto, semilla, ("#5b8a72", "#9dbd84"), 90, 30*alto); r = np.random.default_rng(semilla+5)
        for i in range(17): palmera(L, r.uniform(0, L.w), hor+r.uniform(14, 44)*alto, r.uniform(120, 230)*alto, semilla+i)
        suelo(L, hor+30*alto, ["#a7c56a", "#7fb05a", "#4f9150", "#2f7348"], semilla+3, foco=foco, alto=alto)
        for i in range(3): palmera(L, [.08, .9, .8][i]*L.w, hor+[120, 104, 70][i]*alto, [400, 350, 270][i]*alto, semilla+30+i)

ROSAS = np.stack([hexa(c) for c in ("#7d3166", "#b34b86", "#dd7ba6", "#f2a9bf", "#fde0dc")])
def rampa(C, t):
    p = np.linspace(0, 1, len(C)); t = np.clip(t, 0, 1); return np.stack([np.interp(t, p, C[:, i]) for i in range(3)], -1)

def copa_oval(cx, cy, rx, ry, aire=.0):
    def f(r, n):
        th = r.uniform(0, 2*np.pi, n*3); q = np.sqrt(r.random(n*3)); b = 1+.13*np.sin(3*th+1)+.09*np.sin(5*th+2)+.05*np.sin(9*th)
        x, y = np.cos(th)*q*b, np.sin(th)*q*b; ok = y < .55+.25*np.cos(x*3); return np.stack([cx+x[ok]*rx, cy+y[ok]*ry], 1)[:n]
    return f

CORTEZA = np.stack([hexa(c) for c in ("#2e2130", "#54394a", "#86635f", "#c9a18a")])
def corteza(L, m, seg, th, A, e, r, C=None, lado=-1):
    C = CORTEZA if C is None else C; f = A <= 7*e
    L.trazos(m[f, 0], m[f, 1], seg[f]*2.3, A[f], th[f], rampa(C, .28+r.normal(0, .08, f.sum())), punta=0, seco=.05)
    q = np.where(~f)[0]; L.trazos(m[q, 0], m[q, 1], seg[q]*2.4, A[q], th[q], rampa(C, np.full(len(q), .22)), punta=0, seco=0)
    if not len(q): return
    nh = 9; q = np.repeat(q, nh); v = r.uniform(-.92, .92, len(q)); nx, ny = -np.sin(th[q]), np.cos(th[q]); lu = (nx*v*.8+ny*v*.6)*lado*-1
    t = .36-lu*.42+r.normal(0, .09, len(q)); o = r.permutation(len(q)); q, v, nx, ny, t = q[o], v[o], nx[o], ny[o], t[o]
    L.trazos(m[q, 0]+nx*v*A[q]*.46, m[q, 1]+ny*v*A[q]*.46, seg[q]*r.uniform(2.2, 4.5, len(q)), np.clip(A[q]*.17, 2, 15*e), th[q]+r.normal(0, .06, len(q)), rampa(C, t), op=.8, seco=.6)

def lapacho(L, raiz, cx, cy, rx, ry, semilla, e=1., flor=1., C=ROSAS, tronco=None, n=1000):
    r = np.random.default_rng(semilla+100)
    P, pa, g, hij = crecer(raiz, copa_oval(cx, cy, rx, ry), n=n, paso=13*e, infl=170*e, mata=24*e, semilla=semilla, tronco=tronco or 230*e, inclina=.05)
    A = np.maximum(1.4, 74*e*g/g[0]); i = np.arange(1, len(P)); a, b = P[pa[i]], P[i]; th = np.arctan2(*(b-a).T[::-1]); m = (a+b)/2
    n_ = len(i); base = np.tile(hexa("#4a3340"), (n_, 1))*r.uniform(.85, 1.2, (n_, 1))
    # raices
    for s_ in (-1, -.55, .2, .6, 1): L.trazos(raiz[0]+s_*34*e, raiz[1]+6*e, 95*e, 24*e, np.pi/2-s_*.75, hexa("#4a3340")[None], punta=2, seco=.2)
    grande = A[i] > 7*e
    def copa(frac, atras):
        ti = np.where((g < 2.6) | (np.arange(len(g)) > len(g)*.8))[0]; ti = ti[r.random(len(ti)) < frac]; c = P[ti]+r.normal(0, 9*e, (len(ti), 2)); k = 17
        gl = np.clip(.52-(c[:, 1]-cy)/ry*.30-(c[:, 0]-cx)/rx*.16+r.normal(0, .08, len(c)), 0, 1); o = np.argsort(-c[:, 1]+r.normal(0, 60*e, len(c))); 
        R = 31*e*r.uniform(.6, 1.35, len(c)); X = []; 
        for j in o:
            ta, q = r.uniform(0, 2*np.pi, k), np.sqrt(r.random(k)); dx, dy = np.cos(ta)*q, np.sin(ta)*q; oo = np.argsort(-dy)
            t = gl[j]-dy*.26-dx*.12+r.normal(0, .07, k)-(.24 if atras else 0); X.append(np.column_stack([c[j, 0]+dx*R[j]*1.15, c[j, 1]+dy*R[j]*.9, t, np.full(k, R[j])])[oo])
        X = np.concatenate(X); m_ = len(X)
        L.trazos(X[:, 0], X[:, 1], X[:, 3]*r.uniform(.42, .8, m_), X[:, 3]*r.uniform(.26, .44, m_), r.uniform(-1.3, 1.3, m_), rampa(C, X[:, 2])+r.normal(0, .02, (m_, 3)), op=.96, seco=.35)
    if flor: copa(.8*flor, True)
    seg = np.hypot(*(b-a).T)
    corteza(L, m, seg, th, A[i], e, r)
    if flor: copa(.8*flor, False)
    return P, A

def flor(L, x, y, R, th, incl=.75, semilla=0, C=ROSAS, luz=0.):
    """Una flor de lapacho: trompeta de cinco lobulos sueltos, con garganta amarilla. incl: cuanto se ve de frente."""
    r = np.random.default_rng(semilla); c, s = np.cos(th), np.sin(th)
    def pos(a, q):
        u, v = np.cos(a)*q*R, np.sin(a)*q*R*incl; return x+u*c-v*s, y+u*s+v*c
    tb = R*1.55*(1.15-incl*.62); dx, dy = s, -c; fino = max(.8, R*.02)
    n = max(8, int(R/4)); q = r.uniform(-1, 1, n); f = np.linspace(.12, 1, 4)   # el tubo se afina hacia el caliz
    for j, k in enumerate(f):
        an = R*(.42-.24*k); L.trazos(x+dx*tb*k+c*q*an, y+dy*tb*k+s*q*an, tb*.42, R*.085+1, th-np.pi/2-q*.22, rampa(C, .34-q*.24+luz+r.normal(0, .05, n)), punta=1, seco=.3)
    for w_ in (-.5, 0, .5): L.trazos([x+dx*tb*1.10+c*w_*R*.13], [y+dy*tb*1.10+s*w_*R*.13], R*.34, R*.13, th-np.pi/2+w_*.3, hexa(("#7c5a3c", "#6a7a44", "#55402f")[int(w_*2+1)])[None], seco=.1)
    a00 = r.uniform(0, 1.2); orden = np.argsort([np.sin(2*np.pi*i/5+a00) for i in range(5)])
    for i in orden:
        a0 = 2*np.pi*i/5+a00+r.normal(0, .08); gira = r.normal(0, .22); lg = r.uniform(.94, 1.06); m = int(60+R*3.2); an = r.uniform(-1, 1, m); q = r.uniform(.22, 1, m); o = np.argsort(q+r.normal(0, .1, m)); an, q = an[o], q[o]
        anc = .30+.40*np.sin(np.clip((q-.12)*1.75, 0, np.pi/2)); bor = lg*(1.02-.20*np.abs(an)**2.6+.035*np.sin(an*9+i)-.05*np.exp(-(an/.16)**2)); ax = a0+an*anc+gira*(q-.3)*.5
        px, py = pos(ax, q*bor); qx, qy = pos(ax-an*anc*.10, q*bor+.08); d = np.arctan2(qy-py, qx-px); caida = .10*np.sin(ax+th)
        li = .30+.50*q**.8-.10*np.abs(an)**2-caida*1.3+.10*np.cos(an*6)*q+luz+r.normal(0, .045, m); li = np.where(np.abs(an) > .93, li-.13, li)
        L.trazos(px, py, R*r.uniform(.16, .30, m), R*.055+1.2, d, rampa(C, li), k=r.normal(0, .5, m)/(R*.4), seco=.35)
        k = 13; e_ = np.linspace(-.97, .97, k); ab = a0+e_*.70+gira*.35; bx, by = pos(ab, lg*(1.0-.20*np.abs(e_)**2.6+.035*np.sin(e_*9+i)-.05*np.exp(-(e_/.16)**2))); L.trazos(bx, by, R*.17, R*.03+.8, np.arctan2(np.gradient(by), np.gradient(bx)), rampa(C, .92+luz+r.normal(0, .06, k)), op=.8, seco=.5)
        for e_ in (-.45, -.15, .15, .45): p0, p1 = pos(a0+e_*.42, .24), pos(a0+e_*.62+gira*.2, .66); L.trazos([(p0[0]+p1[0])/2], [(p0[1]+p1[1])/2], np.hypot(p1[0]-p0[0], p1[1]-p0[1])*1.1, fino*1.3, np.arctan2(p1[1]-p0[1], p1[0]-p0[0]), rampa(C, np.array([.12])), op=.6, seco=.7)
    m = 40; a, q = r.uniform(0, 2*np.pi, m), np.sqrt(r.random(m))*.25; gx, gy = pos(a, q); L.trazos(gx, gy, R*.13, R*.05+1, th+a, mezcla(hexa("#f7cf4f"), hexa("#d98a2b"), np.clip(1-q*4+r.normal(0, .15, m), 0, 1)), seco=.2)
    gx, gy = x+dx*R*.035, y+dy*R*.035; L.trazos([gx], [gy], R*.22, R*.14*incl+1, th, hexa("#7b2f3a")[None], op=.8, seco=.1); L.trazos(gx+r.normal(0, R*.045, 4), gy+r.normal(0, R*.03, 4), R*.11, R*.03+1, -dx+r.normal(1.4, .4, 4), hexa("#fff0b8")[None], op=.9, seco=.1)

def flores_caidas(L, n, semilla, foco, rx, ry, e=1., evita=26):
    """Exactamente n flores sobre el pasto, sin encimarse."""
    r = np.random.default_rng(semilla); pts = []; it = 0; dm = 1.
    while len(pts) < n:
        it += 1
        if it % 4000 == 0: dm *= .93
        a, q = r.uniform(0, 2*np.pi), np.sqrt(r.random()); x, y = foco[0]+np.cos(a)*q*rx, foco[1]+np.sin(a)*q*ry
        t = e*(.62+.75*(y-(foco[1]-ry))/(2*ry))
        if abs(x-foco[0]) < 60*e and y < foco[1]-ry*.35: continue
        if all(((x-u)/1.35)**2+((y-v)/.8)**2 > (evita*dm*(t+w_)*.72)**2 for u, v, w_ in pts): pts.append((x, y, t))
    for i, (x, y, t) in enumerate(sorted(pts, key=lambda p: p[1])):
        L.trazos([x+5*t], [y+11*t], 54*t, 15*t, 0., hexa("#2d4a33")[None], op=.38, seco=.1); flor(L, x, y, 21*t, r.uniform(-2.9, 2.9), r.uniform(.38, .8), semilla*1000+i, luz=r.uniform(-.06, .08))
    return len(pts)
