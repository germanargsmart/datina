"""2. Dominó: una ficha por año. Luz de verdad: cada píxel sigue rayos que rebotan (trazado de rayos con numba)."""
import sys
from base import *
from numba import njit, prange
@njit(fastmath=True, cache=True)
def choque(o, d, C, R, M, n, corto):
    """El primer objeto que toca el rayo: -2 nada, -1 el piso, k una ficha"""
    t = 1e9; k = -2; nx = ny = nz = 0.0
    if d[1] < -1e-6:
        q = -o[1] / d[1]
        if q > 1e-3: t = q; k = -1; ny = 1.0
    for i in range(n):
        ax = C[i, 0] - o[0]; ay = C[i, 1] - o[1]; az = C[i, 2] - o[2]; b = ax * d[0] + ay * d[1] + az * d[2]; rr = ax * ax + ay * ay + az * az - b * b
        if rr > R[i, 3] or b < -1.6: continue
        t0 = -1e9; t1 = 1e9; e = 0; sg = 1.0
        for j in range(3):
            p = M[i, j, 0] * ax + M[i, j, 1] * ay + M[i, j, 2] * az; v = M[i, j, 0] * d[0] + M[i, j, 1] * d[1] + M[i, j, 2] * d[2]
            if abs(v) < 1e-9: v = 1e-9
            u = (p - R[i, j]) / v; w = (p + R[i, j]) / v; s = -1.0
            if u > w: u, w = w, u; s = 1.0
            if u > t0: t0 = u; e = j; sg = s
            if w < t1: t1 = w
        if t0 < t1 and t0 > 1e-3 and t0 < t:
            t = t0; k = i; nx = M[i, e, 0] * sg; ny = M[i, e, 1] * sg; nz = M[i, e, 2] * sg
            if corto: return t, k, nx, ny, nz
            # el canto redondeado: cerca del borde la normal se inclina hacia la cara de al lado
            hx = o[0] + d[0] * t - C[i, 0]; hy = o[1] + d[1] * t - C[i, 1]; hz = o[2] + d[2] * t - C[i, 2]
            for j in range(3):
                if j == e: continue
                p = M[i, j, 0] * hx + M[i, j, 1] * hy + M[i, j, 2] * hz; g = (abs(p) - (R[i, j] - .055)) / .055
                if g > 0: s = (g * g) * (1.0 if p > 0 else -1.0) * .9; nx += M[i, j, 0] * s; ny += M[i, j, 1] * s; nz += M[i, j, 2] * s
            l = math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l
    return t, k, nx, ny, nz
@njit(fastmath=True, cache=True)
def cielo(d, L):
    """Un estudio: cúpula suave, una ventana de luz grande y otra chica del otro lado"""
    v = .34 + .30 * max(0.0, d[1]); r = g = b = v; c = d[0] * L[0] + d[1] * L[1] + d[2] * L[2]
    if d[1] > .05 and abs(d[0] / d[1] + .75) < .42 and abs(d[2] / d[1] - .15) < .7: r += 5.0; g += 4.7; b += 4.2
    if d[1] > .05 and abs(d[0] / d[1] - 1.6) < .22 and abs(d[2] / d[1] + .5) < 1.1: r += 1.5; g += 1.7; b += 2.1
    return r, g, b
@njit(parallel=True, fastmath=True, cache=True)
def traza(w, h, spp, cam, F_, D_, A_, foco, dof, foc, C, R, M, col, piso, marcas, L):
    sale = np.zeros((h, w, 3), np.float32); n = len(C)
    for y in prange(h):
        np.random.seed(y * 7919 + 13); o = np.zeros(3); d = np.zeros(3); ld = np.zeros(3); po = np.zeros(3)
        for x in range(w):
            sr = sg = sb = 0.0
            for s in range(spp):
                px = (x + np.random.random() - w / 2) / foco; py = (h / 2 - y - np.random.random()) / foco
                a = 6.2832 * np.random.random(); q = dof * math.sqrt(np.random.random()); la = q * math.cos(a); lb = q * math.sin(a)
                for j in range(3): o[j] = cam[j] + D_[j] * la + A_[j] * lb; d[j] = (F_[j] + D_[j] * px + A_[j] * py) * foc - D_[j] * la - A_[j] * lb
                l = math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2); d /= l; tr = tg = tb = 1.0
                for reb in range(4):
                    t, k, nx, ny, nz = choque(o, d, C, R, M, n, False)
                    if k == -2:
                        r, g, b = cielo(d, L); f = 1.0 if reb else 0.0; m = min(1.0, 1.0); sr += tr * r * f * m; sg += tg * g * f * m; sb += tb * b * f * m
                        if not reb: sr += piso[0] * .8; sg += piso[1] * .8; sb += piso[2] * .8
                        break
                    for j in range(3): po[j] = o[j] + d[j] * t
                    if k == -1:
                        cr, cg, cb = piso[0], piso[1], piso[2]; br = .02
                        for m in range(len(marcas)):
                            ux = abs(po[0] - marcas[m, 0]); uz = abs(po[2] - marcas[m, 1]); ax = marcas[m, 2]; az = marcas[m, 3]
                            if ux < ax and uz < az and (ux > ax - .045 or uz > az - .045): cr = cg = cb = .93
                    else: cr, cg, cb = col[k, 0], col[k, 1], col[k, 2]; br = .045
                    co = -(d[0] * nx + d[1] * ny + d[2] * nz); fr = br + (1 - br) * max(0.0, 1 - co) ** 5
                    if k == -1: fr *= .25
                    for j in range(3): o[j] = po[j]
                    o[0] += nx * 1e-3; o[1] += ny * 1e-3; o[2] += nz * 1e-3
                    if np.random.random() < fr:
                        ru = .02 if k >= 0 else .25; d[0] += 2 * co * nx + ru * (np.random.random() - .5); d[1] += 2 * co * ny + ru * (np.random.random() - .5); d[2] += 2 * co * nz + ru * (np.random.random() - .5)
                    else:
                        tr *= cr; tg *= cg; tb *= cb; a = 6.2832 * np.random.random(); z = 2 * np.random.random() - 1; q = math.sqrt(1 - z * z); d[0] = nx + q * math.cos(a); d[1] = ny + z; d[2] = nz + q * math.sin(a)
                    l = math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) + 1e-9; d[0] /= l; d[1] /= l; d[2] /= l
            sale[y, x, 0] = sr / spp; sale[y, x, 1] = sg / spp; sale[y, x, 2] = sb / spp
    return sale
AN, AL, GR = 1.0, 2.0, .30
def ficha(x, z, rumbo, cae=0.0):
    """Una ficha parada en (x, z) que mira hacia rumbo, caída cae radianes hacia adelante, apoyada en su canto"""
    ad = np.array([math.sin(rumbo), 0, math.cos(rumbo)]); la = np.array([math.cos(rumbo), 0, -math.sin(rumbo)]); up = np.array([0, 1.0, 0]); f = ad * math.cos(cae) - up * math.sin(cae); u = up * math.cos(cae) + ad * math.sin(cae)
    piv = np.array([x, 0, z]) + ad * GR / 2; c = piv - f * GR / 2 + u * AL / 2; return c, np.stack([la, u, f])
def arma(fs, cols):
    C = np.array([f[0] for f in fs]); M = np.array([f[1] for f in fs]); R = np.tile(np.array([AN / 2, AL / 2, GR / 2, (AN ** 2 + AL ** 2 + GR ** 2) / 4 + .01]), (len(fs), 1)); return C, R, M, np.array(cols, np.float64)
def camara(p, m): p, m = np.array(p, float), np.array(m, float); f = m - p; f /= np.linalg.norm(f); d = np.cross(f, [0, 1.0, 0]); d /= np.linalg.norm(d); return p, f, d, np.cross(d, f)
def limpia(a):
    """Saca el grano que queda de los rayos, sin borrar los bordes"""
    from skimage.restoration import denoise_nl_means
    b = np.clip(a / (a + .85) * 1.62, 0, 1) ** (1 / 2.0); return np.clip(denoise_nl_means(b, patch_size=5, patch_distance=6, h=.075, sigma=.05, fast_mode=True, channel_axis=-1), 0, 1)
lin = lambda h: hexa(h).astype(np.float64) ** 2.2
ROJO, MARFIL, NEGRO, ORO = lin("#e23a1e"), lin("#fff6e2"), lin("#16151a"), lin("#ffc21a")
SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 48; L0 = np.array([-.5, .8, .1])
def portada():
    fs, cols, a, frente = [], [], 1.2, 26
    for i in range(CABA):
        r = 1.9 + .60 * a; x, z = r * math.cos(a), r * math.sin(a) * 1.0; rum = math.atan2(-math.sin(a) + .6 / r * math.cos(a), math.cos(a) + .6 / r * math.sin(a)); k = i - frente; cae = math.radians(70) if k < -7 else math.radians(70) * max(0, -k / 7) ** 1.35 if k < 0 else 0
        fs.append(ficha(x, z, rum, cae)); cols.append(ORO if i >= CHACO else MARFIL); a += .92 / r
    p, f, d, u = camara((2.6, 27, 17), (1.3, 0, -2.6)); foc = 30.0
    im = img(limpia(traza(W, H, SPP, p, f, d, u, 1400., .10, foc, *arma(fs, cols), ROJO, np.zeros((0, 4)), L0))).resize((W * S, H * S), Image.LANCZOS); dd = ImageDraw.Draw(im); n = "BricolageGrotesque-Bold"
    pon(dd, 60, 320, "El lugar donde nacés puede definir", justa(n, "El lugar donde nacés puede definir", 846), "#fff6e2"); f1 = justa(n, "cuántos años", 850); pon(dd, 56, 456, "cuántos años", f1, "#fff6e2"); pon(dd, 56, 590, "vivís", f1, "#fff6e2"); guarda(im, "2-domino-a", "#fff6e2")
PX, PZ = .74, 1.75  # entre fichas y entre filas
def bloque(x0, z0, n, tope, color, fs, cols, marcas):
    """Filas de diez fichas, de atrás hacia adelante. Las que faltan hasta el tope quedan marcadas en el piso"""
    for i in range(tope):
        x, z = x0 + (i % 10) * PX, z0 + (i // 10) * PZ
        if i < n: fs.append(ficha(x, z, math.pi / 2)); cols.append(color)
        else: marcas.append((x, z, GR / 2 + .05, AN / 2 + .03))
def escena(n1, n2, tope, filas, zm):
    fs, cols, marcas = [], [], []; bloque(-8.05, 0, n1, tope, MARFIL, fs, cols, marcas); bloque(1.35, 0, n2, tope, ORO, fs, cols, marcas); zc = (filas - 1) * PZ / 2
    p, f, d, u = camara((1.0, 46, zc + 40), (1.0, .4, zc + zm)); lado = lambda x, z: [float(np.dot(np.array([x, 1.0, z]) - p, v)) for v in (d, u, f)]
    im = img(limpia(traza(W, H, SPP, p, f, d, u, 2780., .05, 60., *arma(fs, cols), ROJO, np.array(marcas), L0))).resize((W * S, H * S), Image.LANCZOS); a, b = lado(-8.05, zc), lado(1.35, zc); print("escala izquierda contra derecha", round(a[2] / b[2], 3)); return im
CR, OR = "#fff6e2", "#ffd84a"
def anios():
    im = escena(CABA, CHACO, CABA, 8, 3.0); dd = ImageDraw.Draw(im); n = "BricolageGrotesque-Bold"; pon(dd, 60, 296, "La diferencia llega a", F(n, 62), CR); pon(dd, 58, 392, f"más de {MENOS} años", F(n, 104), CR, junta=-1)
    pon(dd, 54, 1440, str(CABA), F(n, 200), CR, junta=-8); pon(dd, 62, 1492, "Ciudad de Buenos Aires", F(n, 36), CR); pon(dd, 574, 1440, str(CHACO), F(n, 200), OR, junta=-8); pon(dd, 580, 1492, "Chaco", F(n, 36), OR)
    ff = F("DMMono-Regular", 23); pon(dd, 62, 1560, SI, ff, CR); pon(dd, 62, 1592, FUENTE, ff, CR); guarda(im, "2-domino-b", CR)
def cobertura():
    im = escena(CON_CABA, CON_CHACO, 100, 10, 3.0); dd = ImageDraw.Draw(im); n = "BricolageGrotesque-Bold"; pon(dd, 60, 296, "La cobertura de salud", F(n, 76), CR); pon(dd, 60, 356, "La tienen, de cada 100 personas,", F(n, 40), CR)
    pon(dd, 54, 1440, str(CON_CABA), F(n, 200), CR, junta=-8); pon(dd, 62, 1492, "Ciudad de Buenos Aires", F(n, 36), CR); pon(dd, 574, 1440, str(CON_CHACO), F(n, 200), OR, junta=-8); pon(dd, 580, 1492, "Chaco", F(n, 36), OR)
    ff = F("DMMono-Regular", 23); pon(dd, 62, 1560, "Obra social, prepaga o plan estatal", ff, CR); pon(dd, 62, 1592, FUENTE_C, ff, CR); guarda(im, "2-domino-c", CR)
if __name__ == "__main__": {"a": portada, "b": anios, "c": cobertura}[sys.argv[1]]()
