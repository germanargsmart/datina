# La cobertura de salud, tercera vuelta (27 de diciembre de 2026): que se entienda en dos segundos. Tres clases de imagen: barra, sombrillas y silueta.
from especies import *
from PIL import Image, ImageDraw
VERDE_ = pal("#0f4a35", "#1b6e49", "#2f9159", "#74bd68", "#d8eb9c"); FONDO = [(0, "#8cc4d8"), (.45, "#c6dfdc"), (1, "#f1ead0")]
def fondo(sem=3): L = Lienzo(semilla=sem); suave(L, FONDO, sem); return L
def forma(L, mask, C, ang=0., capas=((40, 150, .45), (18, 70, .5), (8, 30, .6)), t=(.35, .7), sem=1):
    """Una forma pintada con borde limpio: C, la rampa de color."""
    n = fbm(L.h, L.w, np.random.default_rng(sem), 120, 4, 2.); y = np.mgrid[0:L.h, 0:L.w][0]; f = np.where(mask.any(1))[0]; q = 1-np.clip((y-f[0])/max(1, f[-1]-f[0]), 0, 1)
    L.pintar(rampa(C, t[0]+(t[1]-t[0])*q+(n-.5)*.35).astype(np.float32), mask.astype(np.float32), np.full((L.h, L.w), ang), capas, var=.014, umbral=.02, recorte=True)
CLARO = pal("#d9d2ba", "#ebe5d0", "#f6f1e0", "#fdfaf0", "#ffffff")

# A. La barra: el largo entero son todas las personas
YA, XA, WA, HA = (670, 950, 1230), 64, 846, 116   # hasta 910 y 1440: lo que Instagram no tapa
def cob_barra():
    L = fondo(3)
    for i, p in enumerate(PROV):
        def caja(w):
            im = Image.new("L", (L.w, L.h)); ImageDraw.Draw(im).rounded_rectangle([XA, YA[i], XA+w, YA[i]+HA], 26, fill=255); return np.asarray(im) > 128
        forma(L, caja(WA), CLARO, sem=i); m = caja(WA); m &= np.mgrid[0:L.h, 0:L.w][1] < XA+WA*CON[p]/100; forma(L, m, VERDE_, sem=9+i, t=(.30, .55))
    return L

# B. Cien lugares al sol, vistos desde arriba: los que tienen cobertura están bajo una sombrilla
def lona(L, x, y, R, r):
    c = hexa("#fff6df")*r.uniform(.96, 1.03); L.trazos([x+R*.10], [y+R*.12], R*2.0, R*1.16, np.pi/2, hexa("#3f6b3c")[None], punta=0, op=.35, seco=0); L.trazos([x], [y], R*2.0, R*1.10, np.pi/2, c[None], punta=0, seco=.05)
    for s in (-.55, -.2, .2, .55): L.trazos([x+s*R*.5], [y], R*1.9, R*.09, np.pi/2, hexa("#8fc3d6")[None], punta=0, op=.8, seco=.1)
def sombrilla(L, x, y, R, r):
    g = r.uniform(0, np.pi/4); L.trazos([x+R*.20], [y+R*.26], R*2.1, R*2.1, .8, hexa("#1f4a30")[None], punta=.5, op=.42, seco=0); n = 8; k = max(5, int(R/3.2))
    for i in range(n):
        a = g+2*np.pi*i/n; b = np.linspace(-.5, .5, k)*2*np.pi/n; lu = .5-.32*np.sin(a+b)-.18*np.cos(a+b); c = mezcla(hexa("#c93f2d"), hexa("#f4744f"), lu) if i % 2 else mezcla(hexa("#e2573c"), hexa("#ff9a70"), lu)
        L.trazos(x+np.cos(a+b)*R*.5, y+np.sin(a+b)*R*.5, R*1.02*np.cos(b)**.5, R*.98*np.pi/n/k*2.2+1, a+b, c, punta=0, seco=.08)
        L.trazos([x+np.cos(a+np.pi/n)*R*.5], [y+np.sin(a+np.pi/n)*R*.5], R*.98, max(1, R*.035), a+np.pi/n, hexa("#8f2a20")[None], op=.55, punta=0, seco=0)
    L.trazos([x], [y], R*.24, R*.24, 0, hexa("#fff3dc")[None], punta=.5, seco=0)
def pasto(sem):
    L = Lienzo(semilla=sem); n = fbm(H, W, np.random.default_rng(sem), 420, 4); B = mezcla(hexa("#6aa65a"), hexa("#a5cc74"), np.clip((n-.3)*2.2, 0, 1)); L.pintar(B, ang=(fbm(H, W, np.random.default_rng(sem+1), 500, 2)-.5)*3, capas=((70, 220, .5), (30, 110, .5)), var=.012, umbral=.03)
    r = np.random.default_rng(sem); k = 5200; x, y = r.uniform(0, W, k), r.uniform(0, H, k); c = L.im[y.astype(int), x.astype(int)]*r.uniform(.88, 1.16, (k, 1)); L.trazos(x, y, 26*r.uniform(.6, 1.4, k), 3.5, -np.pi/2+r.normal(0, .5, k), c, punta=2, seco=.2, op=.8); return L
def lugares(L, n, x0, y0, col, fil, dx, dy, R, porcol):
    r = np.random.default_rng(4); q = [(c, f) for c in range(col) for f in range(fil)] if porcol else [(c, f) for f in range(fil) for c in range(col)]; assert len(q) == 100
    for j, (c, f) in enumerate(q):
        x, y = x0+c*dx, y0+f*dy
        if j < n: sombrilla(L, x, y, R, r)
        else: lona(L, x, y, R*.80, r)
YB2 = (742, 1012, 1282)
def clave(L, y): r = np.random.default_rng(2); sombrilla(L, 86, y, 23, r); lona(L, 366, y, 20, r)
def cob_sombra():
    L = pasto(5); clave(L, 566)
    for y, p in zip(YB2, PROV): lugares(L, CON[p], 81, y, 25, 4, 33.9, 36, 16, True)
    return L
def cob_sombra_uno(p="caba"): L = pasto(5); clave(L, 588); lugares(L, CON[p], 103, 690, 10, 10, 85.5, 79, 36.5, False); return L

# C. La silueta de cada lugar se llena: el área pintada es la parte con cobertura
CX, CY, TAM = 700, (665, 975, 1285), (380, 280)
def contorno(cod, cx, cy, an, al):
    g = E.json.loads((E._D.parents[2]/"sitio/datos/provincias.geojson").read_text(encoding="utf8")); f = next(f for f in g["features"] if cod in [str(v).zfill(2) for v in f["properties"].values() if v is not None])
    c = f["geometry"]["coordinates"]; pols = [c] if f["geometry"]["type"] == "Polygon" else c; a = max((np.array(q[0], float) for q in pols), key=len); k = np.cos(np.radians(a[:, 1].mean())); x, y = a[:, 0]*k, -a[:, 1]; e = min(an/np.ptp(x), al/np.ptp(y)); x = (x-(x.min()+x.max())/2)*e+cx; y = (y-(y.min()+y.max())/2)*e+cy
    im = Image.new("L", (W*3, H*3)); ImageDraw.Draw(im).polygon([(u*3, v*3) for u, v in zip(x, y)], fill=255); return np.asarray(im.resize((W, H), Image.LANCZOS)) > 128
def cob_silueta():
    L = fondo(7)
    for i, (p, cod) in enumerate(zip(PROV, ("02", "14", "22"))):
        m = contorno(cod, CX, CY[i], *TAM); forma(L, m, CLARO, sem=i); yy = np.mgrid[0:H, 0:W][0]; fil = m.sum(1)[::-1].cumsum(); corte = H-1-np.searchsorted(fil, fil[-1]*CON[p]/100); ll = m & (yy >= corte); print(p, CON[p], round(100*ll.sum()/m.sum(), 1)); forma(L, ll, VERDE_, sem=9+i, t=(.28, .60))
    return L

# ---------- Después de la primera prueba con lectores: el rótulo adentro y objetos que se reconocen de frente
GRIS = pal("#b9b39c", "#cfc9b4", "#e0dbc9", "#eeeadd", "#fbf9f2")
YR, HR = (640, 920, 1200), 150
def rect(L, x0, y0, x1, y1, rad=0): im = Image.new("L", (L.w, L.h)); ImageDraw.Draw(im).rounded_rectangle([x0, y0, x1, y1], rad, fill=255); return np.asarray(im) > 128
def cob2_barra():
    L = fondo(3)
    for i, p in enumerate(PROV):
        m = rect(L, XA, YR[i], XA+WA, YR[i]+HR, 28); forma(L, m, GRIS, sem=i, t=(.35, .65)); forma(L, m & (np.mgrid[0:H, 0:W][1] < XA+WA*CON[p]/100), VERDE_, sem=9+i, t=(.25, .50))
    return L
MURO = pal("#d3a878", "#e6c497", "#f4dcb4", "#fbecd0", "#fff8e8"); SOMBRA = pal("#7a6a78", "#927f86", "#aa9692", "#c4aea2", "#dccabb")
YT = (660, 944, 1228)
def cob2_toldo():
    """Un toldo que se despliega: lo que queda abajo está cubierto. El largo entero son 100 personas."""
    L = fondo(5)
    for i, p in enumerate(PROV):
        y = YT[i]; w = WA*CON[p]/100; forma(L, rect(L, XA, y, XA+WA, y+160, 6), MURO, sem=i, t=(.45, .75)); xx, yy = np.mgrid[0:H, 0:W][::-1]
        forma(L, (xx >= XA) & (xx < XA+w) & (yy > y+30) & (yy < y+160), SOMBRA, sem=4+i, t=(.42, .62))
        n = max(3, int(round(w/47))); a = w/n
        for k in range(n):
            im = Image.new("L", (W, H)); d = ImageDraw.Draw(im); x0, x1 = XA-10+k*(w+10)/n, XA-10+(k+1)*(w+10)/n; d.rectangle([x0, y-22, x1, y+40], fill=255); d.pieslice([x0, y+40-a*.42, x1, y+40+a*.42], 0, 180, fill=255)
            forma(L, np.asarray(im) > 128, VERDE_ if k % 2 == 0 else CLARO, ang=np.pi/2, capas=((14, 50, .5), (7, 24, .6)), t=(.30, .62) if k % 2 == 0 else (.55, .85), sem=k)
        L.trazos([XA-10+(w+10)/2], [y-24], w+26, 13, 0, hexa("#6b4a34")[None], punta=0, seco=0)
    return L
def credencial(L, x, y, w, r):
    h = w*.63; t = r.uniform(-.03, .03); L.trazos([x+3], [y+5], w, h, t, hexa("#2c5a72")[None], punta=0, op=.30, seco=0); L.trazos([x], [y], w, h, t, hexa("#fffdf4")[None], punta=0, seco=0)
    L.trazos([x], [y-h*.34], w, h*.30, t, hexa("#1f7a50")[None]*r.uniform(.94, 1.08), punta=0, seco=0); L.trazos([x-w*.29], [y+h*.14], w*.24, h*.48, t, hexa("#e8b28c")[None], punta=0, seco=0); L.trazos([x-w*.29], [y+h*.06], w*.13, w*.13, 0, hexa("#7a4b34")[None], punta=.5, seco=0)
    for j, l in enumerate((.46, .38, .28)): L.trazos([x-w*.08+w*l/2], [y+h*(.02+j*.15)], w*l, h*.075, t, hexa("#7f9aa6")[None], punta=0, seco=0)
    for a in (0, np.pi/2): L.trazos([x+w*.36], [y-h*.34], h*.20, h*.065, a, hexa("#ffffff")[None], punta=0, seco=0)
def hueco(L, x, y, w, col="#5f8ea6"):
    h = w*.63; c = hexa(col)[None]
    for dx, dy, l, a in ((0, -h/2, w, 0), (0, h/2, w, 0), (-w/2, 0, h, np.pi/2), (w/2, 0, h, np.pi/2)):
        n = 5 if a == 0 else 3
        for k in range(n): u = (k+.5)/n-.5; L.trazos([x+dx+(l*u if a == 0 else 0)], [y+dy+(l*u if a else 0)], l/n*.60, 3.4, a, c, punta=0, seco=0)
def cob2_carnet(p="caba"):
    L = fondo(7); r = np.random.default_rng(3)
    for j in range(100): x, y = 106+(j % 10)*84.8, 668+(j//10)*66; credencial(L, x, y, 78, r) if j < CON[p] else hueco(L, x, y, 72)
    return L
def cob2_carnet_cordoba(): return cob2_carnet("cordoba")
def cob2_carnet_chaco(): return cob2_carnet("chaco")

# ---------- El recorrido completo (27 de diciembre de 2026): árboles más credenciales, cada una en el cielo de su lugar
LUZ = {"caba": "manana", "cordoba": "tarde", "chaco": "manana"}
def semilla_jac(L, x, y, R, th, sem=0):
    """La semilla del jacarandá: una lenteja chata con un ala de papel todo alrededor."""
    r = np.random.default_rng(sem); c, s = np.cos(th), np.sin(th); C = pal("#94683c", "#c99d68", "#e6c791", "#f7e6c0", "#fffaf0")
    b = lambda a: (.50+.50*np.abs(np.cos(a))**.55)*(1+.035*np.sin(a*3+sem)+.022*np.sin(a*9+1)+.012*np.sin(a*23))   # dos lóbulos, con la membrana entera alrededor
    def P(a, q): u, v = np.cos(a)*q*R*b(a), np.sin(a)*q*R*.66*b(a); return x+u*c-v*s, y+u*s+v*c
    for n, an, op, az in ((620, .060, .80, .05), (1500, .015, .50, .12)):
        a = r.uniform(0, 2*np.pi, n); q = np.sqrt(r.uniform(.04, 1, n)); px, py = P(a, q); qx, qy = P(a, q+.05); t = .84-.50*np.exp(-(q-.18)*6)-.16*np.sin(a)+.05*np.sin(a*23)+r.normal(0, az, n)
        L.trazos(px, py, R*r.uniform(.10, .22, n)*np.clip(1.35-q, .35, 1), R*an+1, np.arctan2(qy-py, qx-px), rampa(C, t), op=op, seco=.4)
    e = np.linspace(0, 2*np.pi, 130); bx, by = P(e, np.ones(130)); L.trazos(bx, by, np.hypot(np.gradient(bx), np.gradient(by))*2.6, R*.012+.8, np.arctan2(np.gradient(by), np.gradient(bx)), rampa(C, .72-.28*np.sin(e)), op=.8, punta=0, seco=.2)
    K = pal("#3c2219", "#6d422c", "#a06a43", "#dcb07c"); n = 460; a = r.uniform(0, 2*np.pi, n); q = np.sqrt(r.random(n)); u, v = np.cos(a)*q*R*.155, np.sin(a)*q*R*.19
    L.trazos(x+u*c-v*s, y+u*s+v*c, R*.07, R*.020+.8, th+np.pi/2+r.normal(0, .2, n), rampa(K, .52-v/(R*.19)*.32-u/(R*.155)*.12-.24*q**6+r.normal(0, .07, n)), op=.93, seco=.3)
def rec_inicio():
    L = Lienzo(semilla=2); cielo(L, "manana", 1700, 21, .55); hor = 1630
    loma(L, hor-30, 40, 420, "#8fae9c", "#a9bf8c", 5); arboleda(L, hor+16, 6, ("#55806a", "#a3b981"), 70, 26); suelo(L, hor+26, ["#b7c878", "#87a857", "#55803f"], 7, foco=(540, 4000))
    for x, y, R, t in ((850, 1270, 62, .7), (190, 1420, 44, -.5), (930, 770, 38, .2)): semilla_jac(L, x, y, R, t, int(x))
    semilla_jac(L, 520, 1020, 335, -.33, 1); return L
def rec_semillas():
    L = Lienzo(semilla=9); panorama(L, "manana", 1310, .62, xs=(.30, .60))
    for x, t in zip(XR, (-.35, .3, -.2)): semilla_jac(L, x, 1010, 138, t, 4)   # la misma semilla en los tres lugares
    return L
def lugar(p, hor=1650, a=.60): L = Lienzo(semilla=14); cielo(L, LUZ[p], hor+60, 11+len(p), .45); campo(L, p, hor, 7, (540, 9000), a); return L
def rec_cred(p):
    L = lugar(p); r = np.random.default_rng(3)
    for j in range(100): x, y = 106+(j % 10)*84.8, 668+(j//10)*66; credencial(L, x, y, 78, r) if j < CON[p] else hueco(L, x, y, 72, "#3f6480")
    return L
def rec_cred_caba(): return rec_cred("caba")
def rec_cred_cordoba(): return rec_cred("cordoba")
def rec_cred_chaco(): return rec_cred("chaco")
def rec_carnet():
    """Una sola credencial, grande: qué es, antes de ver cien."""
    L = lugar("caba"); x0, y0, x1, y1 = 130, 690, 850, 1144; so = gaussian_filter(rect(L, x0+10, y0+22, x1+10, y1+22, 34).astype(np.float32), 20)[..., None]*.38; L.im[:] = L.im*(1-so)+hexa("#2c5a72")*so
    B = pal("#e6dfca", "#f3eedd", "#fcf9ee", "#ffffff"); forma(L, rect(L, x0, y0, x1, y1, 34), B, sem=1, t=(.55, .85)); yy, xx = np.mgrid[0:H, 0:W]; forma(L, rect(L, x0, y0, x1, y1, 34) & (yy < y0+122), VERDE_, sem=2, t=(.30, .52))
    f = rect(L, x0+46, y0+166, x0+246, y1-44, 14); forma(L, f, pal("#8fb9cc", "#b5d3dd", "#d6e8ea"), sem=3); cx = x0+146
    forma(L, f & (((xx-cx)/92)**2+((yy-(y1-34))/92)**2 < 1), pal("#8a3f2e", "#c25f41", "#e58a62"), sem=4); forma(L, ((xx-cx)/44)**2+((yy-(y0+252))/54)**2 < 1, pal("#a8694a", "#cf9168", "#ecba92"), sem=5); forma(L, (((xx-cx)/52)**2+((yy-(y0+236))/58)**2 < 1) & (yy < y0+232), pal("#33211c", "#5a3b2f", "#80594a"), sem=6)
    for j, l in enumerate((330, 270, 300, 190)): forma(L, rect(L, x0+296, y0+180+j*56, x0+296+l, y0+202+j*56, 10), pal("#6f8d9b", "#8ea9b5", "#b0c5cd"), sem=7+j)
    cr = rect(L, x1-116, y0+49, x1-46, y0+73) | rect(L, x1-93, y0+26, x1-69, y0+96); forma(L, cr, B, sem=12, t=(.8, 1.)); return L
XR = (172, 492, 806)   # los tres árboles con sus números adentro de lo que Instagram no tapa (hasta 950)
AUM = 4   # la diferencia de altura entre los árboles, ampliada: "más exagerada" (el autor, 28 de diciembre de 2026). El mismo número va en guion.ts, y el video lo dice
def rec_tres(luz="tarde", n=3):
    L = Lienzo(semilla=9); panorama(L, luz, 1310, .62, xs=(.30, .60))
    for x, p in list(zip(XR, PROV))[:n]: arbol(L, p, (x, 1450), alto(p, 730, AUM), SEM[p], .45)
    return L
def rec_tres_1(): return rec_tres(n=1)   # cada árbol llega a su lugar y se queda
def rec_tres_2(): return rec_tres(n=2)
def rec_final(): return rec_tres("ocaso")
def rec_inicio_c():
    """La portada con la letra de afiche: el mismo cielo, con la semilla más abajo."""
    L = Lienzo(semilla=2); cielo(L, "manana", 1700, 21, .55); hor = 1630
    loma(L, hor-30, 40, 420, "#8fae9c", "#a9bf8c", 5); arboleda(L, hor+16, 6, ("#55806a", "#a3b981"), 70, 26); suelo(L, hor+26, ["#b7c878", "#87a857", "#55803f"], 7, foco=(540, 4000))
    for x, y, R, t in ((880, 1420, 60, .7), (190, 1480, 44, -.5), (930, 1010, 38, .2)): semilla_jac(L, x, y, R, t, int(x))
    semilla_jac(L, 500, 1200, 335, -.33, 1); return L

# ---------- La copa que se llena (27 de diciembre de 2026, idea del autor): un mismo árbol para los tres lugares, y la parte de la copa con color
# intenso es la parte de la gente con cobertura. Se mide en superficie: hojas intensas / copa entera. Lo demás es la misma copa, transparente.
from arbol import crecer
COPA = np.array([(0, .80, .27, .165), (-.25, .69, .20, .155), (.25, .70, .20, .155), (-.33, .55, .145, .115), (.33, .56, .145, .115), (0, .60, .30, .15), (-.18, .47, .15, .085), (.18, .47, .15, .085)])
TONO = {"verde": pal("#0b3f2c", "#146044", "#229056", "#6cc463", "#dcf29a"), "rosa": pal("#6d1746", "#a72c69", "#dc5a92", "#f59cbf", "#ffe3ee")}
CORT = pal("#2b2422", "#574840", "#8d7a6a", "#cfbda2")
def capa(n, dibuja):
    """Lo pintado, aparte del fondo: el mismo trazo sobre negro y sobre blanco da el color y la transparencia."""
    out = []
    for f in ("#000000", "#ffffff"): Q = Lienzo(fondo=f, semilla=n); dibuja(Q); out.append((Q.im, Q.al))
    a = np.clip(1-(out[1][0]-out[0][0]).mean(-1), 0, 1); return out[0][0]/np.maximum(a, 1e-3)[..., None], a, out[0][1]
def poner(L, c, op=1.): col, a, al = c; a = a*op; L.im[:] = L.im*(1-a[..., None])+col*a[..., None]; L.al[:] = L.al*(1-a)+al*a
def copa_llena(L, raiz, H_, pct, tono="rosa", sem=5, hueco=.40, ancho=1.):
    r = np.random.default_rng(sem); raiz = np.array(raiz, float); G = COPA*np.array([ancho, 1, ancho, 1]); w = G[:, 2]*G[:, 3]; C = TONO[tono]
    def pts(rr, n): j = rr.choice(len(G), n, p=w/w.sum()); a, q = rr.uniform(0, 2*np.pi, n), np.sqrt(rr.random(n)); return np.column_stack([raiz[0]+(G[j, 0]+np.cos(a)*q*G[j, 2])*H_, raiz[1]-(G[j, 1]+np.sin(a)*q*G[j, 3])*H_])
    P, pa, g, _ = crecer(raiz, pts, n=1100, paso=.0115*H_, infl=.17*H_, mata=.021*H_, semilla=sem, tronco=.27*H_, inclina=.04, sube=.12)
    A = np.maximum(1.4, .088*H_*(g/g[0])**1.05); i = np.arange(1, len(P)); a, b = P[pa[i]], P[i]; th = np.arctan2(*(b-a).T[::-1]); m = (a+b)/2; seg = np.hypot(*(b-a).T)
    yy, xx = np.mgrid[0:L.h, 0:L.w]; so = np.exp(-(((xx-raiz[0]-.04*H_)/(.30*H_*ancho**.5))**2+((yy-raiz[1]-.012*H_)/(.024*H_))**2)*1.6)[..., None]*.42; L.im[:] = L.im*(1-so)+hexa("#24472f")*so
    for s_ in (-1.25, -.75, -.3, .35, .8, 1.3): L.trazos(raiz[0]+s_*.046*H_, raiz[1]+.006*H_, .119*H_, .032*H_, np.pi/2-s_*.72, CORT[1][None]*(1-.18*s_), punta=2, seco=.2)
    tronco = capa(4, lambda Q: corteza(Q, m, seg, th, A[i], H_/1060, np.random.default_rng(9), CORT)); n = 1500; c = pts(r, n); y0, y1 = c[:, 1].min(), c[:, 1].max(); R = .030*H_*r.uniform(.75, 1.25, n); k = 16
    gl = .74-(c[:, 1]-y0)/(y1-y0)*.42-(c[:, 0]-raiz[0])/(H_*.45)*.10+r.normal(0, .10, n); X = []
    for j in np.argsort(-c[:, 1]+r.normal(0, .05*H_, n)):
        ta, q = r.uniform(0, 2*np.pi, k), np.sqrt(r.random(k)); dx, dy = np.cos(ta)*q, np.sin(ta)*q; X.append(np.column_stack([c[j, 0]+dx*R[j]*1.15, c[j, 1]+dy*R[j]*.9, gl[j]-dy*.24-dx*.11+r.normal(0, .06, k), np.full(k, R[j])])[np.argsort(-dy)])
    X = np.concatenate(X); N = len(X); lar, anc = X[:, 3]*.80*r.uniform(.8, 1.3, N), X[:, 3]*.36*r.uniform(.8, 1.25, N)+.6; ang = .5*np.sign(r.random(N)-.5)+r.normal(0, .8, N); col = rampa(C, X[:, 2])+r.normal(0, .015, (N, 3))
    ho = lambda ok: (lambda Q: Q.trazos(X[ok, 0], X[ok, 1], lar[ok], anc[ok], ang[ok], col[ok], op=.97, seco=.25))
    onda = .010*H_*np.sin(X[:, 0]/(.045*H_))+r.normal(0, .006*H_, N)   # el borde del color, de hojas y no de regla
    todo = capa(3, ho(np.ones(N, bool))); ent = todo[1] > .5; lo, hi = X[:, 1].min(), X[:, 1].max()
    y, Q = hi+1, None
    for _ in range(11 if pct else 0):   # se busca la altura en la que la superficie intensa da justo el porcentaje
        y = (lo+hi)/2; Q = capa(3, ho(X[:, 1]+onda > y)); v = 100*(Q[1] > .5).sum()/ent.sum(); lo, hi = (y, hi) if v > pct else (lo, y)
        if abs(v-pct) < .05: break
    if pct: print("copa", pct, "medido", round(float(v), 2), "corte", round(float(y)))
    poner(L, tronco, .30+.70*np.clip((yy-(y if pct else raiz[1]-.38*H_))/(.02*H_ if pct else .09*H_), 0, 1)); poner(L, todo, hueco)
    b = gaussian_filter(ent.astype(np.float32), 7) > .5; bo = np.clip(gaussian_filter(np.abs(np.gradient(b.astype(np.float32))[0])+np.abs(np.gradient(b.astype(np.float32))[1]), 1.0)*1.6, 0, 1)*.55
    poner(L, (np.ones_like(L.im)*C[1], bo, L.al))
    if pct: poner(L, Q)
    return y
XC, YC, HC = 487, 1540, 850
def rec_copa(p, pct=None, tono="rosa"): L = lugar(p, 1500, .55); copa_llena(L, (XC, YC), HC, CON[p] if pct is None else pct, tono); return L
def rec_copa_caba(): return rec_copa("caba")
def rec_copa_cordoba(): return rec_copa("cordoba")
def rec_copa_chaco(): return rec_copa("chaco")
def rec_copa_vacia(): return rec_copa("caba", 0)
def rec_copa_tres():
    """Las tres copas juntas: el mismo árbol, del mismo tamaño, y cambia solo hasta dónde llega el color."""
    L = Lienzo(semilla=9); panorama(L, "manana", 1310, .62, xs=(.30, .60))
    for x, p in zip(XR, PROV): copa_llena(L, (x, 1450), 700, CON[p], ancho=.41)
    return L
def rec_portada():
    """La portada: solo el paisaje (el autor sacó la semilla)."""
    L = Lienzo(semilla=2); cielo(L, "manana", 1700, 21, .55); hor = 1630
    loma(L, hor-30, 40, 420, "#8fae9c", "#a9bf8c", 5); arboleda(L, hor+16, 6, ("#55806a", "#a3b981"), 70, 26); suelo(L, hor+26, ["#b7c878", "#87a857", "#55803f"], 7, foco=(540, 4000)); return L
def rec_lugares(): L = Lienzo(semilla=9); panorama(L, "manana", 1310, .62, xs=(.30, .60)); return L

# ---------- Los cien arbolitos (video): el campo de cada lugar, más ancho que la pantalla, y el arbolito prendido o apagado
APAGADO = pal("#0d111b", "#171d2b", "#232b3c", "#333d50", "#4a5568")
def campo_cien(p): L = Lienzo(w=2110, h=1920, semilla=14); cielo(L, LUZ[p], 680, 11+len(p), .45); campo(L, p, 640, 7, (1510, 9000), .40); return L
def cien_caba(): return campo_cien("caba")
def cien_cordoba(): return campo_cien("cordoba")
def cien_chaco(): return campo_cien("chaco")
def arbolito(sem, prendido):
    """Un arbolito suelto, con fondo transparente. El mismo dibujo prendido y apagado: solo cambia la luz."""
    w, h, x0, y0 = 340, 400, 170, 372; C = TONO["rosa"] if prendido else APAGADO; K = CORT if prendido else pal("#0b0e16", "#141a26", "#1f2736", "#2e384a")
    def dib(Q):
        r = np.random.default_rng(sem); t = np.linspace(0, 1, 16); inc = r.normal(0, 9)
        for v in np.linspace(-.8, .8, 6): Q.trazos(x0+inc*t+v*(17-8*t), y0-t*170, 34, 9, -np.pi/2, rampa(K, np.full(16, .42-v*.30)), punta=0, seco=.1)
        for a, l in ((-.75, 90), (.7, 90)): Q.trazos([x0+inc*.7+np.sin(a)*l*.45], [y0-140-np.cos(a)*l*.45], l, 13, -np.pi/2+a, rampa(K, np.array([.4])), punta=0, seco=.1)
        G = np.array([(0, 250, 92, 74), (-66, 212, 66, 54), (66, 214, 66, 54), (0, 300, 62, 46)])*np.array([1, 1, r.uniform(.94, 1.06), r.uniform(.94, 1.06)]); n = 150; j = r.choice(4, n, p=G[:, 2]*G[:, 3]/(G[:, 2]*G[:, 3]).sum()); a, q = r.uniform(0, 2*np.pi, n), np.sqrt(r.random(n))
        cx, cy = x0+inc+G[j, 0]+np.cos(a)*q*G[j, 2], y0-G[j, 1]-np.sin(a)*q*G[j, 3]; o = np.argsort(-cy+r.normal(0, 14, n)); cx, cy = cx[o], cy[o]; k = 9; gx, gy = np.repeat(cx, k)+r.normal(0, 13, n*k), np.repeat(cy, k)+r.normal(0, 10, n*k)
        tt = .80-(gy-(y0-345))/190*.55-(gx-x0)/130*.12+np.repeat(r.normal(0, .09, n), k)+r.normal(0, .06, n*k); Q.trazos(gx, gy, 25*r.uniform(.8, 1.3, n*k), 13*r.uniform(.8, 1.2, n*k), r.normal(0, .9, n*k), rampa(C, tt), op=.97, seco=.2)
    out = []
    for f in ("#000000", "#ffffff"): Q = Lienzo(fondo=f, w=w, h=h, semilla=3); dib(Q); out.append(Q.im)
    a = np.clip(1-(out[1]-out[0]).mean(-1), 0, 1); c = out[0]/np.maximum(a, 1e-3)[..., None]
    return Image.fromarray((np.clip(np.dstack([c, a]), 0, 1)*255+.5).astype(np.uint8), "RGBA")
class _Hecha:
    def __init__(s, im): s.im = im
    def terminar(s): return s.im
def arbolitos():
    """Seis dibujos, prendidos arriba y apagados abajo, en una sola lámina."""
    im = Image.new("RGBA", (340*6, 800))
    for i in range(6):
        for j in (0, 1): im.paste(arbolito(20+i, j == 0), (340*i, 400*j))
    return _Hecha(im)

# ---------- La copa que se llena, con el árbol de cada provincia (lo pidió el autor: "cada árbol debe ser el mismo de su provincia")
class Anota:
    """Hace de lienzo y anota las pinceladas de arbol(): así el árbol es exactamente el mismo que el de los años."""
    def __init__(s): s.w, s.h, s.t = W, H, []
    def trazos(s, *a, **k): s.t.append((a, k))
def _corta(tr, ok):
    a, k = tr; n = len(ok); f = lambda v: v[ok] if isinstance(v, np.ndarray) and v.ndim and len(v) == n else v; return tuple(f(v) for v in a), {q: f(v) for q, v in k.items()}
def copa_propia(L, p, raiz, H_, pct, ancho=1.):
    A = Anota(); arbol(A, p, raiz, H_, SEM[p], ancho, alfombra=False); largo = [len(np.atleast_1d(a[0])) for a, _ in A.t]; atras, frente = [i for i in range(len(A.t)) if i >= 6 and (i == 6 or i == len(A.t)-1)]; assert min(largo[atras], largo[frente]) > 2000
    madera = [t for i, t in enumerate(A.t) if i not in (atras, frente)]; pinta = lambda ts: (lambda Q: [Q.trazos(*a, **k) for a, k in ts]); r = np.random.default_rng(1); ys = [np.asarray(A.t[i][0][1]) for i in (atras, frente)]; ond = [.010*H_*np.sin(np.asarray(A.t[i][0][0])/(.045*H_))+r.normal(0, .006*H_, largo[i]) for i in (atras, frente)]
    hojas = lambda y: [_corta(A.t[i], q+o > y) for i, q, o in zip((atras, frente), ys, ond)]; F = capa(3, pinta(hojas(-1e9))); ent = F[1] > .5; todas = np.concatenate(ys); lo, hi = todas.min(), todas.max(); y = np.percentile(todas, 97); hecho = None
    for _ in range(11 if pct else 0):
        y = (lo+hi)/2; hecho = hojas(y); v = 100*(capa(3, pinta(hecho))[1] > .5).sum()/ent.sum(); lo, hi = (y, hi) if v > pct else (lo, y)
        if abs(v-pct) < .05: break
    if pct: print(p, "cobertura", pct, "copa medida", round(float(v), 2))
    yy, xx = np.mgrid[0:L.h, 0:L.w]; so = np.exp(-(((xx-raiz[0]-.04*H_)/(.30*H_*ancho**.5))**2+((yy-raiz[1]-.012*H_)/(.024*H_))**2)*1.6)[..., None]*.42; L.im[:] = L.im*(1-so)+hexa("#24472f")*so
    M = capa(4, pinta(madera)); ram = np.clip((yy-y)/(.03*H_), 0, 1); C = ESP[p]["C"]
    poner(L, M, .22*(1-ram)); poner(L, F, .42); b = (gaussian_filter(ent.astype(np.float32), 8) > .45).astype(np.float32); g = np.gradient(b); poner(L, (np.ones_like(L.im)*C[1], np.clip(gaussian_filter(np.abs(g[0])+np.abs(g[1]), 1.0)*1.6, 0, 1)*.60, L.al))
    if hecho: poner(L, capa(3, pinta(hecho[:1])))
    poner(L, M, ram)
    if hecho: poner(L, capa(3, pinta(hecho[1:])))
def pro_uno(p, pct=None): L = lugar(p, 1500, .55); copa_propia(L, p, (540, 1550), 890, CON[p] if pct is None else pct); return L
def pro_caba(): return pro_uno("caba")
def pro_cordoba(): return pro_uno("cordoba")
def pro_chaco(): return pro_uno("chaco")
def pro_vacia(): return pro_uno("caba", 0)
XP = (232, 540, 848)   # centrados en la pantalla y a la misma distancia
def pro_tres():
    L = Lienzo(semilla=9); panorama(L, "manana", 1310, .62, xs=(.36, .66))
    for x, p in zip(XP, PROV): copa_propia(L, p, (x, 1470), 700, CON[p], .43)
    return L

# Los arbolitos del video también son los de cada provincia: el mismo árbol de los años, chico, y apagado (el mismo dibujo, a oscuras)
def arbolitos_de(p):

    for i in range(4):
        w, h = 340, 400; dib = lambda Q: arbol(Q, p, (170, 384), 366, SEM[p]+31*i, .86, alfombra=False); out = []
        for f in ("#000000", "#ffffff"): Q = Lienzo(fondo=f, w=w, h=h, semilla=3); dib(Q); out.append(Q.im)
        a = np.clip(1-(out[1]-out[0]).mean(-1), 0, 1); c = np.clip(out[0]/np.maximum(a, 1e-3)[..., None], 0, 1); lu = np.clip((c@np.array([.3, .59, .11])-.08)/.75, 0, 1); a = np.clip(a*1.15, 0, 1)
        for n, col in (("si", np.clip((c-.5)*1.05+.56, 0, 1)), ("no", rampa(APAGADO, lu*.85))):
            im = Image.fromarray((np.clip(np.dstack([col, a]), 0, 1)*255+.5).astype(np.uint8), "RGBA"); im.save(Path_sal/f"arbolito-{p}-{n}-{i}.png"); im.resize((153, 180), Image.LANCZOS).save(Path_sal/f"arbolito-{p}-{n}-{i}-ch.png")
    return _Hecha(im)
import sys as _s
from pathlib import Path as _P
Path_sal = _P(_s.argv[2]) if len(_s.argv) > 2 else _P(".")
def chicos_caba(): return arbolitos_de("caba")
def chicos_cordoba(): return arbolitos_de("cordoba")
def chicos_chaco(): return arbolitos_de("chaco")
