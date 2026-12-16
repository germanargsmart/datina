"""3. Tejido: una vuelta por año, el título tejido en la lana y la cobertura como una manta que no alcanza."""
import sys
from base import *
from scipy.ndimage import gaussian_filter
def lana(col, pw, ph, semilla=1):
    """Teje una grilla de puntos (filas, columnas, 3) con cada punto de pw x ph píxeles al doble. Devuelve color y altura"""
    f, c = col.shape[:2]; h, w = f * ph, c * pw; y, x = np.mgrid[0:h, 0:w].astype(np.float32); rg = np.random.default_rng(semilla)
    dx = (gaussian_filter(rg.normal(size=(h // 8 + 1, w // 8 + 1)), 5) * 26); dx = np.asarray(Image.fromarray(dx.astype(np.float32)).resize((w, h), Image.BICUBIC)); x2, y2 = x + dx, y + dx[:, ::-1] * .6
    alto = np.full((h, w), -1.0, np.float32); sale = np.zeros((h, w, 3), np.float32); desp = rg.normal(0, .05, (f + 2, c + 1)).astype(np.float32); tono = rg.normal(1, .055, (f + 2, c + 1)).astype(np.float32)
    ci = np.clip((x2 // pw).astype(int), 0, c - 1); u = x2 / pw - ci
    for k in (-1, 0, 1):  # cada punto es una V más alta que su fila: se pisa con la de arriba y la de abajo
        fi = (y2 // ph).astype(int) + k; ok = (fi >= 0) & (fi < f); fj = np.clip(fi, 0, f - 1); v = (y2 / ph - fi - .5) / 1.02 + desp[fj, ci]
        for lado in (0, 1):
            uu = u if lado == 0 else 1 - u; eje = .29 + .17 * v; d = (uu - eje) / .235; e = v / .98; q = 1 - d ** 2 - np.abs(e) ** 3.2; z = np.sqrt(np.clip(q, 0, 1)) - .13 * v; z = np.where(ok & (q > 0), z, -1)
            hebra = .5 + .5 * np.sin((d * 1.5 + e * 5.2) * 3.1); luz = .50 + .62 * z - .20 * d * (1 if lado == 0 else -1) * .8 - .18 * v + .13 * hebra; m = z > alto
            alto = np.where(m, z, alto); sale = np.where(m[..., None], col[fj, ci] * (luz * tono[fj, ci])[..., None], sale)
    pelo = gaussian_filter(rg.random((h, w)).astype(np.float32), (.6, 1.6)); pelo = (pelo - pelo.mean()) / pelo.std(); sale *= (1 + .05 * pelo)[..., None]; sale = np.where((alto <= -1)[..., None], col[np.clip((y2 // ph).astype(int), 0, f - 1), ci] * .16, sale)
    return sale, alto
def letras(g, texto, x, y, t, color, fuente="PixelifySans-Medium", ancla="ls"):
    """Un texto como puntos tejidos: cada píxel de la letra es un punto"""
    m = Image.new("L", (g.shape[1], g.shape[0]), 0); ImageDraw.Draw(m).text((x, y), texto, font=ImageFont.truetype(f"{LETRAS}/{fuente}.ttf", t), fill=255, anchor=ancla); g[np.asarray(m) > 118] = hexa(color)
CIFRAS = {"7": ["#######", "#######", ".....##", "....##.", "....##.", "...##..", "...##..", "..##...", "..##...", "..##...", "..##..."], "9": [".#####.", "#######", "##...##", "##...##", "##...##", "#######", ".######", ".....##", "##...##", "#######", ".#####."],
          "2": [".#####.", "#######", "##...##", ".....##", "....##.", "...##..", "..##...", ".##....", "##.....", "#######", "#######"]}
def cifra(g, n, y, color):
    """El número dibujado punto por punto, centrado: once filas de alto"""
    x = (g.shape[1] - (8 * len(n) + 1)) // 2
    for k, c in enumerate(n):
        for i, l in enumerate(CIFRAS[c]):
            for j, v in enumerate(l):
                if v == "#": g[y + i, x + k * 9 + j] = hexa(color)
GUARDA = ["#...........#", "##.........##", "###..###..###", ".###.###.###.", "..#########..", "...#######...", "..#########..", ".###.###.###.", "###..###..###", "##.........##", "#...........#"]
def guarda_pampa(g, y, c1, c2, fondo):
    g[y - 2:y - 1] = hexa(c2); g[y + 12:y + 13] = hexa(c2)
    for i, l in enumerate(GUARDA):
        for x in range(g.shape[1]): g[y + i, x] = hexa(c1 if l[(x + 3) % 12] == "#" else fondo)
FU = "WorkSans-Bold"
AZ, CR, RO, MO = "#1b3fae", "#fbeed6", "#ff5b3a", "#ffb629"
def portada():
    pw, ph = 24, 20; f, c = H * S // ph, W * S // pw; g = np.ones((f, c, 3), np.float32) * hexa(AZ)
    guarda_pampa(g, 6, CR, RO, AZ); guarda_pampa(g, f - 24, CR, RO, AZ)
    for i, (t, y, k, col) in enumerate([("El lugar", 36, 16, CR), ("donde", 52, 16, CR), ("nacés", 67, 16, CR), ("puede", 82, 16, CR), ("definir", 98, 16, CR), ("cuántos", 118, 26, MO), ("años", 138, 26, MO), ("vivís", 158, 26, MO)]):
        ft = ImageFont.truetype(f"{LETRAS}/{FU}.ttf", k); q = k
        while ft.getlength(t) > 69: q -= 1; ft = ImageFont.truetype(f"{LETRAS}/{FU}.ttf", q)
        letras(g, t, 6, y, q, col, fuente=FU)
    a, _ = lana(g, pw, ph); guarda(img(a), "3-tejido-a", CR)
def base_mesa(color, sem):
    n = ruido(W * S, H * S, (700, 300, 6, 3), sem); return np.ones((H * S, W * S, 3), np.float32) * hexa(color) * (.9 + .16 * n)[..., None]
def apoya(a, t, x, y, b=16, f=.5):
    h, w = t.shape[:2]; x, y = int(x * S), int(y * S); m = np.zeros(a.shape[:2], np.float32); m[y + 14:y + h + 26, x + 10:x + w + 20] = 1; m = gaussian_filter(m[::4, ::4], b / 2); m = np.asarray(Image.fromarray(m).resize((a.shape[1], a.shape[0]), Image.BILINEAR)); a = a * (1 - f * m)[..., None]; a[y:y + h, x:x + w] = t; return a
def aguja(im, x0, x1, y, r=11):
    d = ImageDraw.Draw(im)
    for k in range(r * S, 0, -1): q = 1 - k / (r * S); c = tuple(int(v) for v in (np.array([150, 92, 44]) * (1 - q) + np.array([246, 205, 142]) * q)); d.line([(x0 * S, (y - q * 4) * S), (x1 * S, (y - q * 4) * S)], fill=c, width=k * 2)
    for k in range(24 * S, 0, -1): q = 1 - k / (24 * S); c = tuple(int(v) for v in (np.array([190, 50, 24]) * (1 - q) + np.array([255, 150, 110]) * q)); X, Y = x0 * S - q * 12, y * S - q * 16; d.ellipse([X - k, Y - k, X + k, Y + k], fill=c)
def anios():
    a = base_mesa("#f3dcc0", 4); pw, ph, C, y0, xs = 26, 25, 27, 474, (72, 540)
    for (n, c1, c2, t), x in zip(((CABA, AZ, CR, str(CABA)), (CHACO, RO, CR, str(CHACO))), xs):
        g = np.ones((n, C, 3), np.float32) * hexa(c1)
        for k in range(10, n, 10): g[k - 1:k] = hexa(MO)
        g[-14:-1] = hexa(c1); cifra(g, t, n - 13, c2)
        # lo tejido crece hacia abajo: una fila por año
        q, _ = lana(g, pw, ph, semilla=n); a = apoya(a, q, x, y0)
    im = img(a); aguja(im, 60, 985, y0 - 2); d = ImageDraw.Draw(im); n = "WorkSans-Bold"; t = "#1d2350"; pon(d, 64, 316, "La diferencia llega", F(n, 72), t); pon(d, 64, 392, f"a más de {MENOS} años", F(n, 72), "#d63a18")
    yb, yc = y0 + CABA * ph / S, y0 + CHACO * ph / S; X = xs[1] + C * pw / S + 14; d.line([X * S, yc * S, X * S, yb * S], fill="#d63a18", width=5 * S); d.line([(xs[0] + C * pw / S + 6) * S, yb * S, X * S, yb * S], fill="#d63a18", width=3 * S)
    pon(d, 72, yb + 44, "Ciudad de Buenos Aires", F(n, 30), t); pon(d, 540, yb + 44, "Chaco", F(n, 30), t); f = F("RedHatMono-Regular", 22); pon(d, 64, 1558, SI, f, t); pon(d, 64, 1588, FUENTE, f, t); guarda(im, "3-tejido-b", t)
def hebra(a, y, x0, x1, color, sem, grosor=9):
    """Un hilo suelto, ondulado, con volumen"""
    r = np.random.default_rng(sem); X = np.arange(int(x0), int(x1)); t = (X - x0) / 60; am = 5 + 16 * np.clip((X - x0) / 300, 0, 1); Y = y + am * np.sin(t * r.uniform(.8, 1.3) + r.random() * 6) * .6 + gaussian_filter(r.normal(size=len(X)), 40) * 90 * np.clip((X - x0) / 200, 0, 1); c = hexa(color)
    for j in range(-grosor - 8, grosor + 12):
        e = j / grosor; yy = np.clip((Y + j).astype(int), 0, a.shape[0] - 1)
        if abs(e) <= 1: a[yy, X] = c * (.45 + .62 * math.sqrt(1 - e * e) - .16 * e + .12 * np.sin(X * .30 + e * 2.4))[:, None]
        elif e > 0: a[yy, X] *= .86
def manta():
    a = base_mesa("#20274f", 7); pw, ph = 17, 17; x0, C, filas = 64, 100, 42
    for n, c1, y, sem in ((CON_CABA, CR, 560, 3), (CON_CHACO, MO, 1080, 5)):
        g = np.ones((filas, n, 3), np.float32) * hexa(c1); g[3:5] = hexa(RO); g[-5:-3] = hexa(RO); letras(g, str(n), 5, 33, 32, AZ)
        for i in range(filas // 2): hebra(a, (y + (i + .5) * 2 * ph / S) * S, (x0 + n * pw / S) * S - 8, (x0 + C * pw / S) * S - (i * 37 % 50), RO if i in (1, 2, 18, 19) and i % 2 else c1, sem * 100 + i)
        q, _ = lana(g, pw, ph, semilla=sem); a = apoya(a, q, x0, y, f=.4)
    im = img(a); d = ImageDraw.Draw(im); n = "WorkSans-Bold"; pon(d, 64, 314, "La cobertura de salud", F(n, 76), CR); pon(d, 64, 376, "La tienen, de cada 100 personas,", F(n, 42), MO); pon(d, 64, 530, "Ciudad de Buenos Aires", F(n, 40), CR); pon(d, 64, 1050, "Chaco", F(n, 40), CR)
    f = F("RedHatMono-Regular", 22); pon(d, 64, 1556, "Obra social, prepaga o plan estatal", f, CR); pon(d, 64, 1586, FUENTE_C, f, CR); guarda(im, "3-tejido-c", CR)
if __name__ == "__main__": {"a": portada, "b": anios, "c": manta}[sys.argv[1]]()
