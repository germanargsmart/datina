"""4. Letra y 6. Tinta: acá se dibujan las planchas, y src/videos/esperanza-vida/propuestas.tsx las imprime con @remotion/effects."""
import sys
from base import *
from scipy.ndimage import gaussian_filter, minimum_filter
PL = SALE / "planchas"; PL.mkdir(exist_ok=True)
def alfa(m, n): z = np.zeros((*m.shape, 4), np.uint8); z[..., 3] = (np.clip(m, 0, 1) * 255).astype(np.uint8); Image.fromarray(z).resize((W, H), Image.LANCZOS).save(PL / f"{n}.png")
def capa(): return Image.new("L", (W * S, H * S), 0)
def signo(c, x, y, w, h, t):
    """Un signo de trazo parejo que se estira sin engordar: (x, y) es la base izquierda"""
    m = capa(); d = ImageDraw.Draw(m); T, B, L, R = y - h, y, x, x + w; md = T + (h - t) * .52; b = lambda x0, y0, x1, y1: d.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], fill=255); arr_, ab, iz, de, me = (L, T, R, T + t), (L, B - t, R, B), (L, T, L + t, B), (R - t, T, R, B), (L, md, R, md + t); si, ii, sd, id_ = (L, T, L + t, md + t), (L, md, L + t, B), (R - t, T, R, md + t), (R - t, md, R, B)
    for q in {"7": [arr_], "9": [arr_, me, si, de, ab], "2": [arr_, sd, me, ii, ab], "8": [arr_, me, ab, iz, de], "4": [si, me, de], "I": [((L + R - t) / 2, T, (L + R + t) / 2, B)], "Í": [((L + R - t) / 2, T, (L + R + t) / 2, B)], "S": [arr_, si, me, id_, ab], "V": []}[c]: b(*q)
    if c == "V": k = t * 1.08; d.polygon([(p * S, q * S) for p, q in ((L, T), (L + k, T), ((L + R) / 2, B - t * 1.9), (R - k, T), (R, T), ((L + R) / 2 + k * .52, B), ((L + R) / 2 - k * .52, B))], fill=255)
    if c == "7": d.polygon([(p * S, q * S) for p, q in ((R - t * 1.02, T + t * .5), (R, T + t * .5), (R, T + t), (L + w * .20 + t * 1.04, B), (L + w * .20, B))], fill=255)
    if c == "Í": d.polygon([(p * S, q * S) for p, q in (((L + R) / 2 - t * .1, T - 26), ((L + R) / 2 + t * .10, T - 124), ((L + R) / 2 + t * .80, T - 124), ((L + R) / 2 + t * .50, T - 26))], fill=255)
    a = gaussian_filter(np.asarray(m, np.float32) / 255, 9 * S); return np.clip((a - .5) * 14 + .5, 0, 1)
def texto(*ls):
    m = capa(); d = ImageDraw.Draw(m)
    for x, y, s, f in ls: pon(d, x, y, s, f, 255)
    return np.asarray(m, np.float32) / 255
def letra(k):
    n = "BigShoulders-Bold"; mono = lambda t: F("RedHatMono-Regular", t); u = np.maximum
    if k == "a":
        az = np.zeros((H * S, W * S), np.float32); ro = az.copy(); base = 1590
        for i, (c, w, h) in enumerate((("V", 200, 930), ("I", 72, 1010), ("V", 200, 740), ("Í", 72, 640), ("S", 164, 960))): x = 62 + sum((200, 72, 200, 72)[:i]) + 34 * i; (az, ro) = (u(az, signo(c, x, base, w, h, 68)), ro) if i % 2 == 0 else (az, u(ro, signo(c, x, base, w, h, 68)))
        t = texto((60, 334, "El lugar donde nacés", justa(n, "El lugar donde nacés", 850)), (60, 430, "puede definir cuántos años", justa(n, "puede definir cuántos años", 850))); alfa(u(az, t), "letra-a-azul"); alfa(ro, "letra-a-rojo"); alfa(ro * 0, "letra-a-trama")
    if k == "b":
        p, base, t, w = 12.4, 1462, 62, 184; az = u(signo("7", 60, base, w, CABA * p, t), signo("9", 264, base, w, CABA * p, t)); ro = u(signo("7", 490, base, w, CHACO * p, t), signo("2", 694, base, w, CHACO * p, t)); tr = capa(); ImageDraw.Draw(tr).rectangle([490 * S, (base - CABA * p) * S, 878 * S, (base - CHACO * p - 8) * S], fill=255)
        ti = texto((60, 310, "La diferencia llega a", justa(n, "La diferencia llega a", 560)), (60, 450, f"más de {MENOS} años", F(n, 150)), (62, 1514, "Ciudad de Buenos Aires", F(n, 44)), (60, 1562, SI, mono(22)), (60, 1592, FUENTE, mono(22))); alfa(u(az, ti), "letra-b-azul"); alfa(u(ro, texto((492, 1514, "Chaco", F(n, 44)))), "letra-b-rojo"); alfa(np.asarray(tr, np.float32) / 255, "letra-b-trama")
    if k == "c":
        def lleno(m, q):  # la tinta sube hasta cubrir esa parte del área del número, no de su altura
            f = m.sum(1)[::-1].cumsum(); y = H * S - np.searchsorted(f, f[-1] * q / 100); z = m.copy(); z[:y] = 0; return z
        o = u(signo("8", 60, 948, 400, 480, 124), signo("4", 510, 948, 400, 480, 124)); c = u(signo("4", 60, 1500, 400, 480, 124), signo("8", 510, 1500, 400, 480, 124)); ti = texto((60, 330, "La cobertura de salud", justa(n, "La cobertura de salud", 850)), (60, 392, "La tienen, de cada 100 personas,", F(n, 56)), (62, 444, "en la Ciudad de Buenos Aires", F(n, 48)), (60, 1560, "Obra social, prepaga o plan estatal", mono(22)), (60, 1590, FUENTE_C, mono(22)))
        bo = lambda m: np.clip(m - minimum_filter(m, 7 * S), 0, 1)  # el contorno, para que el número se lea entero
        alfa(u(u(lleno(o, CON_CABA), bo(o)), ti), "letra-c-azul"); alfa(u(u(lleno(c, CON_CHACO), bo(c)), texto((62, 1004, "en Chaco", F(n, 48)))), "letra-c-rojo"); alfa(np.clip(u(o, c) - u(lleno(o, CON_CABA), lleno(c, CON_CHACO)), 0, 1), "letra-c-trama")
    print("letra", k)
def pincel(pts, ancho, sem, carga=1.0, seco=.62):
    """Una pincelada: cada cerda sale cargada y se va quedando sin tinta. pts: la curva, en píxeles"""
    P = np.array(pts, float); r = np.random.default_rng(sem); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; L = seg[-1]; n = int(L * S * 1.5); s = np.linspace(0, 1, n); X = np.interp(s * L, seg, P[:, 0]); Y = np.interp(s * L, seg, P[:, 1]); X, Y = gaussian_filter(X, n / 60, mode="nearest"), gaussian_filter(Y, n / 60, mode="nearest"); tx, ty = np.gradient(X), np.gradient(Y); l = np.hypot(tx, ty) + 1e-9; nx, ny = -ty / l, tx / l
    m = int(ancho * S * 1.4); v = np.linspace(-1, 1, m); q = gaussian_filter(r.normal(size=m), 2.2); q = q / q.std(); q2 = gaussian_filter(r.normal(size=m), 16); q2 /= q2.std(); tinta = 1 + .24 * q + .20 * q2 - .30 * np.abs(v) ** 5
    g = gaussian_filter(r.normal(size=(m, n // 6 + 1)), (1.3, 26)); g /= g.std(); g = np.asarray(Image.fromarray(g.astype(np.float32)).resize((n, m), Image.BICUBIC)); gasto = np.clip((s - seco * .55) / (1 - seco * .55), 0, 1) ** 1.5
    a = tinta[:, None] * carga - gasto[None] * 1.42 + g * (.05 + .30 * gasto[None]); a = np.clip((a - .28) * 5, 0, 1); punta = (s[None] * L) - (14 + 16 * q2[:, None] * .5 + 8 * q[:, None] + 46 * v[:, None] ** 2 * .5); a *= np.clip(punta / 4, 0, 1); a *= np.clip((1 - s[None]) * L / 3 - (.6 + .5 * q[:, None]), 0, 1); charco = .82 + .18 * np.clip(1 - s[None] * 3, 0, 1) + .08 * g; a = a * np.clip(charco, 0, 1)
    an = ancho / 2 * (1 + .035 * gaussian_filter(r.normal(size=n), n / 26) * 8); xx = ((X + nx * an * v[:, None]) * S).astype(int); yy = ((Y + ny * an * v[:, None]) * S).astype(int); z = np.zeros((H * S, W * S), np.float32); ok = (xx >= 0) & (xx < W * S) & (yy >= 0) & (yy < H * S); np.maximum.at(z, (yy[ok], xx[ok]), a[ok].astype(np.float32)); return gaussian_filter(z, .7)
def tinta(k):
    n = "Gloock-Regular"; mono = lambda t: F("DMMono-Regular", t); az = lambda *l: alfa(texto(*l), f"tinta-{k}-texto")
    if k == "a":
        t = np.linspace(0, 1, 60); x = 540 + 330 * np.cos(math.pi * (1.02 + t * 1.75)) * (1 - .10 * t) + 130 * t; y = 1340 + 330 * np.sin(math.pi * (1.02 + t * 1.75)) * -1 * (1 - .15 * t) - 250 * t
        P = [(110, 1010), (250, 930), (520, 900), (800, 960), (880, 1100), (760, 1230), (480, 1280), (230, 1370), (190, 1510), (360, 1620), (650, 1630), (960, 1540), (1060, 1470)]; q = np.array(P); tt = np.linspace(0, len(P) - 1, 400); c = [(gaussian_filter(np.interp(tt, range(len(P)), q[:, j]), 26, mode="nearest")) for j in (0, 1)]
        alfa(pincel(np.c_[c[0], c[1]], 215, 11, seco=.75), "tinta-a-pincel"); az((58, 326, "El lugar donde nacés", F(n, 78)), (58, 410, "puede definir", F(n, 78)), (52, 578, "cuántos", F(n, 170)), (52, 744, "años vivís", F(n, 170)))
    if k == "b":
        p, base = 12.4, 1490; a = pincel([(250, base), (252, base - CABA * p / 2), (250, base - CABA * p)], 300, 4); b = pincel([(690, base), (688, base - CHACO * p / 2), (690, base - CHACO * p)], 300, 9); alfa(np.maximum(a, b), "tinta-b-pincel")
        m = capa(); d = ImageDraw.Draw(m)
        for x0, x1, v in ((92, 408, CABA), (532, 848, CHACO)): y = base - v * p; [d.line([(q * S, y * S), ((q + 9) * S, y * S)], fill=255, width=2 * S) for q in range(x0, x1, 18)]
        d.line([(880 * S, (base - CABA * p) * S), (880 * S, (base - CHACO * p) * S)], fill=255, width=3 * S)
        for z in (CABA, CHACO): d.line([(868 * S, (base - z * p) * S), (892 * S, (base - z * p) * S)], fill=255, width=3 * S)
        t = texto((58, 322, "La diferencia llega", F(n, 74)), (58, 402, f"a más de {MENOS} años", F(n, 74)), (100, 1532, "Ciudad de Buenos Aires", F(n, 33)), (540, 1532, "Chaco", F(n, 33)), (60, 1570, SI, mono(21)), (60, 1598, FUENTE, mono(21))); alfa(np.maximum(t, np.asarray(m, np.float32) / 255), f"tinta-{k}-texto"); alfa(texto((132, 1440, str(CABA), F(n, 190)), (572, 1440, str(CHACO), F(n, 190))), "tinta-b-blanco")
    if k == "c":
        x0, w = 64, 846; f = lambda y, v, s: pincel([(x0, y), (x0 + w * v / 200, y - 3), (x0 + w * v / 100, y)], 330, s, seco=.7); alfa(np.maximum(f(780, CON_CABA, 21), f(1280, CON_CHACO, 22)), "tinta-c-pincel"); m = capa(); d = ImageDraw.Draw(m)
        for y in (780, 1280):
            for q in range(x0, x0 + w, 18): d.line([(q * S, (y - 172) * S), ((q + 9) * S, (y - 172) * S)], fill=255, width=2 * S); d.line([(q * S, (y + 172) * S), ((q + 9) * S, (y + 172) * S)], fill=255, width=2 * S)
            for q in range(y - 172, y + 172, 18): d.line([((x0 + w) * S, q * S), ((x0 + w) * S, (q + 9) * S)], fill=255, width=2 * S)
        t = texto((58, 330, "La cobertura de salud", F(n, 84)), (60, 396, "La tienen, de cada 100 personas,", F(n, 46)), (62, 582, "en la Ciudad de Buenos Aires", F(n, 42)), (62, 1082, "en Chaco", F(n, 42)), (60, 1540, "Obra social, prepaga o plan estatal", mono(22)), (60, 1570, FUENTE_C, mono(22))); alfa(np.maximum(t, np.asarray(m, np.float32) / 255), f"tinta-{k}-texto"); alfa(texto((104, 850, str(CON_CABA), F(n, 210)), (104, 1350, str(CON_CHACO), F(n, 210))), "tinta-c-blanco")
    print("tinta", k)
if __name__ == "__main__": {"letra": letra, "tinta": tinta}[sys.argv[1]](sys.argv[2])
