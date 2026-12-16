"""1. Anillos: cada año que vivís es un anillo. La corteza es la cobertura."""
from base import *
from scipy.ndimage import gaussian_filter, shift
VERDE = "#0f3a30"
def corte(cx, cy, paso, anillos, claros=0, corteza=None, semilla=3, partido=None, grueso=30):
    """Un corte de tronco. paso: ancho medio de un anillo. anillos: uno o (izquierda, derecha). claros: los últimos anillos, de madera joven.
    corteza: parte del contorno con corteza. Devuelve color y transparencia, al doble de tamaño"""
    w, h = W * S, H * S; y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = x / S - cx; y = y / S - cy
    an = np.arctan2(y, x); r = np.hypot(x, y); rg = np.random.default_rng(semilla)
    forma = np.zeros_like(r)
    for k, a in ((2, .030), (3, .022), (5, .011), (7, .006), (11, .003)): forma += a * np.sin(k * an + rg.random() * 6.28)
    n1 = ruido(w, h, (420, 210, 90), semilla) - .5; q = r / (1 + forma * np.clip(r / (paso * 60), 0, 1)) + n1 * paso * 2.2 * np.clip(r / (paso * 30), 0, 1)
    anchos = np.clip(1 + .42 * np.convolve(rg.normal(size=140), np.ones(3) / 3, "same"), .45, 1.7); anchos[:4] *= 1.3; anchos[:72] *= 72 / anchos[:72].sum(); anchos[72:79] *= 7 / anchos[72:79].sum()
    borde = np.concatenate([[0], np.cumsum(anchos)]) * paso; i = np.clip(np.searchsorted(borde, q) - 1, 0, 138); t = np.clip((q - borde[i]) / (borde[i + 1] - borde[i]), 0, 1)
    tope = np.where(x < 0, anillos[0], anillos[1]) if isinstance(anillos, tuple) else np.full_like(i, anillos); fin = borde[tope]
    tono = rg.normal(0, .07, 140).astype(np.float32)[i]; tarde = np.clip((t - .45) / .5, 0, 1) ** 2.2
    nucleo, joven, osc = hexa("#b9552b"), hexa("#f0c383"), hexa("#4c1a0e"); es_joven = (i >= tope - claros).astype(np.float32) if claros else np.zeros_like(r); es_joven = np.where(tope == 79, es_joven, 0)
    base = nucleo * (1 - es_joven[..., None]) + joven * es_joven[..., None]; col = base * (1.06 + tono + (.16 * np.clip(1 - r / (paso * 72), 0, 1) - .06))[..., None]
    col = col * (1 - tarde[..., None] * .74) + (osc * (1 - es_joven[..., None]) + hexa("#a5652f") * es_joven[..., None]) * tarde[..., None] * .74
    # radios, vetas finas y la marca de la sierra
    rad = np.random.default_rng(semilla + 1).random(4096).astype(np.float32); rad = np.convolve(rad, [.25, .5, .25], "same"); u = ((an + np.pi) / 6.2832 * 4095).astype(int); col *= (1 + (rad[u] - .5) * .20 * np.clip(r / 160, 0, 1))[..., None]
    fino = np.random.default_rng(semilla + 2).random((h, w)).astype(np.float32); fino = gaussian_filter(fino, 1.1); col *= (1 + (fino - fino.mean()) * 1.1)[..., None]
    sierra = np.sin((x * .94 + y * .34) * .55 + ruido(w, h, (300, 80), semilla + 5) * 9); col *= (1 + sierra * .022)[..., None]
    # rajaduras que salen del centro
    for k in range(7):
        a0 = rg.random() * 6.28; largo = paso * rg.uniform(20, 66); dif = (an - a0 - (ruido(w, h, (260, 60), 50 + k) - .5) * .16 + np.pi) % (2 * np.pi) - np.pi; ancho = np.clip(1 - r / largo, 0, 1) * rg.uniform(2.6, 5.5); raja = np.clip(1 - np.abs(dif) * r / np.maximum(ancho, .01), 0, 1) * (r < largo) * (r > paso * 2); col *= (1 - raja * .86)[..., None]
    col *= (1 - .5 * np.exp(-(r / (paso * .9)) ** 2))[..., None]
    alfa = np.clip((fin - q) * S / 1.6, 0, 1)
    if corteza is not None:
        parte = ((an + np.pi / 2) % (2 * np.pi)) / (2 * np.pi); rug = ruido(w, h, (90, 34, 14, 6), semilla + 9); borde2 = fin + grueso * (.72 + .55 * rug); es = (q >= fin) & (parte <= corteza); k = np.clip((borde2 - q) * S / 2, 0, 1) * es
        gx, gy = np.gradient(rug); luz = np.clip(.62 + (gx * 1.0 + gy * .8) * 34, .12, 1.8); bc = hexa("#6d5a45") * (luz * (.55 + .8 * rug))[..., None]; bc = bc * .82 + hexa("#7f9a6b") * (.18 * (rug > .56))[..., None]
        col = np.where(es[..., None], bc, col); alfa = np.maximum(alfa, k); col *= (1 - .55 * np.exp(-((q - fin) / 3.2) ** 2) * (parte <= corteza))[..., None]
    else: col *= (1 - .45 * np.clip(1 - (fin - q) / 7, 0, 1))[..., None]
    luz = 1.08 - .16 * (x + y) / 1400; return col * luz[..., None], alfa.astype(np.float32)
def fondo():
    a = np.ones((H * S, W * S, 3), np.float32) * hexa(VERDE); g = np.random.default_rng(8).random((H * S, W * S)).astype(np.float32); return a * (1 + (g - .5) * .07)[..., None] * (1.12 - .3 * np.linspace(0, 1, H * S))[:, None, None]
def monta(a, col, alfa, dx=16, dy=26, b=22, f=.62):
    s = np.asarray(Image.fromarray((alfa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(b * S)), np.float32) / 255; s = shift(s, (dy * S, dx * S), order=0, mode='nearest'); a = a * (1 - f * s)[..., None]; return a * (1 - alfa[..., None]) + col * alfa[..., None]
CL, AM = "#fbf3e2", "#ffc65c"
def portada():
    im = img(monta(fondo(), *corte(600, 1530, 8.9, CABA, claros=7))); d = ImageDraw.Draw(im); n = "NationalPark-Bold"
    pon(d, 64, 318, "El lugar donde nacés", F(n, 76), CL); pon(d, 64, 396, "puede definir", F(n, 76), CL); pon(d, 58, 550, "cuántos", F(n, 176), AM, junta=-5); pon(d, 58, 706, "años vivís", F(n, 176), AM, junta=-5); guarda(im, "1-anillos-a", CL)
def anios():
    col, alfa = corte(540, 1560, 12.2, (CABA, CHACO), claros=7); a = monta(fondo(), col, alfa); dentro = np.maximum(alfa[:, W * S // 2 - 8], alfa[:, W * S // 2 + 8])[:, None]; sombra = np.clip((np.linspace(0, H, H * S) - 1440) / 130, 0, 1)[:, None, None] * .86; a = a * (1 - sombra) + hexa("#071d18") * sombra; x = np.abs(np.linspace(0, W, W * S) - 540); a *= (1 - .75 * np.clip(1 - x / 2.2, 0, 1)[None, :] * dentro)[..., None]
    im = img(a); d = ImageDraw.Draw(im); n = "NationalPark-Bold"
    pon(d, 64, 300, "La diferencia llega a más de "+str(MENOS)+" años", F(n, 50), CL)
    pon(d, 58, 480, str(CABA), F(n, 200), "#f3cf95", junta=-6); pon(d, 290, 420, "Ciudad de", F(n, 36), CL); pon(d, 290, 464, "Buenos Aires", F(n, 36), CL); pon(d, 600, 480, str(CHACO), F(n, 200), "#f08a55", junta=-6); pon(d, 600, 536, "Chaco", F(n, 40), CL)
    f = F("RedHatMono-Regular", 23); pon(d, 64, 1550, SI, f, CL); pon(d, 64, 1582, FUENTE, f, CL); guarda(im, "1-anillos-b", CL)
def corteza():
    a = monta(fondo(), *corte(330, 720, 4.39, 50, corteza=CON_CABA / 100, semilla=3, grueso=46)); a = monta(a, *corte(646, 1240, 4.39, 50, corteza=CON_CHACO / 100, semilla=12, grueso=46)); im = img(a); d = ImageDraw.Draw(im); n = "NationalPark-Bold"
    pon(d, 64, 316, "La cobertura de salud", F(n, 72), CL); pon(d, 64, 384, "La tienen, de cada 100 personas,", F(n, 42), AM)
    pon(d, 640, 730, str(CON_CABA), F(n, 200), CL, junta=-6); pon(d, 644, 786, "Ciudad de", F(n, 40), CL); pon(d, 644, 832, "Buenos Aires", F(n, 40), CL); pon(d, 64, 1290, str(CON_CHACO), F(n, 200), CL, junta=-6); pon(d, 68, 1346, "Chaco", F(n, 40), CL)
    f = F("RedHatMono-Regular", 23); pon(d, 64, 1560, "Obra social, prepaga o plan estatal", f, CL); pon(d, 64, 1592, FUENTE_C, f, CL); guarda(im, "1-anillos-c", CL)
if __name__ == "__main__":
    import sys; {"a": portada, "b": anios, "c": corteza}[sys.argv[1]]()
