# Los recortes de los dos reels sobre separaciones: muñequitos y torta, mochila y dos puertas porteñas, y la torta
# vista desde arriba (foto de Cup of Couple, Pexels), con la cara del corte hecha por código. Autores y licencias: src/videos/divorcio/IMAGENES.md
# Uso, desde video/: python scripts/preparar-recortes-divorcio.py <carpeta con las fotos originales> [torta|mochila|puertas|arriba]
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ORIGEN, SALIDA = sys.argv[1], "public/comercio-fotos/divorcio"
QUE = sys.argv[2:] or ["torta", "mochila", "puertas", "arriba"]


def puntos(s):
    return [tuple(float(v) for v in p.split(",")) for p in s.split()]


def mascara(tam, contorno, blur=1.0, k=3):
    m = Image.new("L", (tam[0] * k, tam[1] * k), 0)
    ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in contorno], fill=255)
    return m.resize(tam, Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))


def desenfoca(a, s):
    k = np.exp(-(np.arange(-int(3 * s) - 1, int(3 * s) + 2) ** 2) / (2 * s * s))
    k /= k.sum()
    p = len(k) // 2
    for eje in (0, 1):  # por la transformada, que es rápida con números con decimales
        a = np.moveaxis(a, eje, 0)
        b = np.pad(a, ((p, p), (0, 0)), mode="edge")
        n = b.shape[0] + -b.shape[0] % 256  # un largo que la transformada resuelve rápido
        a = np.fft.irfft(np.fft.rfft(b, n, axis=0) * np.fft.rfft(k, n)[:, None], n, axis=0)[2 * p:2 * p + a.shape[0]]
        a = np.moveaxis(a, 0, eje)
    return a


def guardar(im, alfa, nombre, caja=None):
    im = im.convert("RGB").copy()
    im.putalpha(alfa)
    im = im.crop(caja or alfa.point(lambda v: 255 if v > 4 else 0).getbbox())
    im.save(f"{SALIDA}/{nombre}.png")
    print(nombre, im.size)


mas, menos = (lambda a, b: Image.fromarray(np.maximum(np.asarray(a), np.asarray(b)))), (lambda a, b: Image.fromarray(np.minimum(np.asarray(a), 255 - np.asarray(b))))
NOVIA = puntos("868,150 885,146 900,152 940,156 975,155 984,170 986,190 1003,199 1018,206 1021,222 1014,232 1021,245 1018,262 1025,274 1015,283 990,295 977,315 978,345 985,365 1010,368 1030,385 1036,410 1032,450 1028,480 1020,510 1028,540 1039,575 1039,600 1020,620 1005,640 992,642 990,665 1000,690 1030,715 1060,740 1080,765 1095,810 1112,850 1125,890 1145,920 1170,940 1180,962 1165,980 1145,1000 1160,1015 1180,1035 1200,1055 1206,1070 1195,1080 1160,1082 1130,1072 1105,1060 1080,1085 1040,1100 1010,1110 1000,1130 995,1180 990,1200 965,1210 930,1210 915,1195 880,1195 840,1190 800,1170 760,1140 730,1090 732,1065 770,1030 795,1000 808,960 812,900 805,860 790,820 774,770 765,740 750,700 742,640 740,600 730,560 740,530 742,480 755,400 765,340 790,270 820,235 828,228 826,200 840,190 845,165")
NOVIO = puntos("1396,142 1402,126 1415,118 1435,121 1456,131 1478,140 1500,152 1518,174 1528,200 1529,228 1519,262 1492,292 1475,302 1478,322 1495,340 1520,360 1560,376 1572,400 1580,450 1585,520 1588,600 1587,730 1610,745 1635,775 1648,810 1650,870 1655,950 1660,990 1668,1028 1640,1032 1645,1070 1660,1120 1680,1155 1675,1185 1650,1200 1620,1195 1605,1170 1600,1120 1582,1080 1580,1032 1550,1030 1552,1000 1550,900 1535,840 1505,835 1500,900 1498,990 1500,1020 1475,1030 1465,1060 1480,1100 1505,1140 1512,1170 1500,1185 1460,1175 1430,1150 1410,1110 1395,1070 1400,1030 1375,1010 1380,985 1388,940 1388,830 1380,815 1350,810 1300,805 1265,780 1240,755 1210,765 1160,762 1200,740 1220,735 1205,712 1215,660 1240,570 1260,480 1280,400 1300,362 1360,345 1395,322 1403,305 1400,285 1380,270 1374,250 1378,235 1374,215 1390,195 1395,165 1398,145")
ATRAS = "560,185 600,190 640,165 665,135 690,128 715,135 745,165 780,185 800,170 830,165 880,130 920,108 955,102 985,112 1015,150 1050,180 1085,150 1115,136 1145,142 1165,175 1200,175 1235,135 1270,122 1310,130 1345,165 1375,180 1450,190 1500,160 1535,142 1575,150 1605,185 1630,205 1660,195 1690,215 1730,235 1780,215 1820,170 1870,155 1919,165"
ABAJO = "1919,1158 1800,1180 1680,1203 1540,1222 1400,1236 1203,1242 960,1232 720,1210 640,1190 560,1170"

if "torta" in QUE:
    f = Image.open(f"{ORIGEN}/39.jpg").convert("RGB")
    fondo = mascara(f.size, puntos(ATRAS + " " + ABAJO), 1)
    a = np.asarray(fondo.filter(ImageFilter.GaussianBlur(8)), float)
    b = np.asarray(fondo, float)
    Y = np.arange(f.height)[:, None]
    cuerpo = Image.fromarray(np.where(Y < 420, np.clip((a - 90) * 1.7, 0, 255), b).astype("uint8"))
    novia, novio = mascara(f.size, NOVIA), mascara(f.size, NOVIO)
    izq = mascara(f.size, puntos("400,0 1092,0 1100,830 1112,1280 400,1280"), 0.7)
    der = mascara(f.size, puntos("1122,0 1919,0 1919,1280 1216,1280 1216,1000 1188,900 1134,830"), 0.7)
    guardar(f, mas(Image.fromarray(np.minimum(np.asarray(cuerpo), np.asarray(izq))), novia), "torta-novia", (560, 90, 1220, 1250))
    guardar(f, menos(mas(Image.fromarray(np.minimum(np.asarray(cuerpo), np.asarray(der))), novio), novia), "torta-novio", (1110, 90, 1920, 1250))
    guardar(f, novia, "novia")
    guardar(f, novio, "novio")
    fr = mascara(f.size, puntos("640,655 665,648 700,655 735,680 755,715 762,760 755,800 735,825 700,832 660,825 620,812 598,790 594,750 600,710 615,675"), 1.2)
    guardar(f, fr, "frambuesa")

if "mochila" in QUE:
    f = Image.open(f"{ORIGEN}/60.jpg").convert("RGB")
    cont = puntos("1060,316 1110,285 1150,245 1200,215 1260,188 1310,181 1350,190 1385,220 1410,262 1440,293 1500,333 1560,374 1605,415 1640,468 1665,520 1678,575 1682,640 1682,690 1690,725 1712,770 1739,810 1737,822 1715,831 1712,850 1728,920 1735,1000 1725,1060 1717,1076 1744,1105 1754,1150 1744,1185 1712,1205 1698,1218 1688,1245 1670,1260 1600,1265 1300,1262 1000,1257 915,1250 895,1225 872,1180 850,1080 842,1000 840,900 847,830 850,790 874,762 882,740 878,600 885,540 905,480 940,430 975,375 1020,337")
    m = np.asarray(mascara(f.size, cont, 1.2), float)
    x = np.asarray(f, float)
    lum = x.max(2)
    hueco = np.zeros(lum.shape, bool)
    hueco[205:272, 1150:1395] = True
    hueco[1100:1200, 1712:1748] = True
    m = np.where(hueco & (np.asarray(f.convert("L").filter(ImageFilter.GaussianBlur(1)), float) < 7), 0, m)
    # la marca estampada: se rellena con lo que la rodea
    y0, y1, x0, x1 = 415, 560, 1200, 1360
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    s = np.linspace(0, 1, y1 - y0)[:, None, None]
    suave = np.asarray(f.filter(ImageFilter.GaussianBlur(6)), float)
    rel = ((1 - t) * suave[y0:y1, x0 - 1][:, None] + t * suave[y0:y1, x1][:, None] + (1 - s) * suave[y0 - 1, x0:x1][None] + s * suave[y1, x0:x1][None]) / 2
    pl = Image.new("L", (x1 - x0, y1 - y0), 0)
    ImageDraw.Draw(pl).rounded_rectangle((14, 14, x1 - x0 - 15, y1 - y0 - 15), 20, fill=255)
    pl = np.asarray(pl.filter(ImageFilter.GaussianBlur(7)), float)[..., None] / 255
    rng = np.random.default_rng(4)
    x[y0:y1, x0:x1] = x[y0:y1, x0:x1] * (1 - pl) + (rel + rng.normal(0, 2.2, rel.shape)) * pl
    luz = x @ [0.35, 0.4, 0.25] / 255
    luz = 0.2 + 0.8 * np.clip(luz * 2.0, 0, 1) ** 0.62  # el bolsillo de abajo estaba en sombra
    cuero = 1 - np.clip((desenfoca(x[..., 2] - x[..., 0], 1.5) - 2) / 8, 0, 1)[..., None]  # lo azul (el cierre) no se tiñe
    for nombre, color in {"roja": (222, 58, 46), "azul": (52, 128, 196), "amarilla": (246, 180, 14), "verde": (64, 146, 96)}.items():
        c = np.array(color, float)
        l = luz[..., None]
        base = np.where(l < 0.62, c * (0.16 + l / 0.62 * 0.84), c + (255 - c) * (l - 0.62) / 0.38 * 0.5)
        sin = np.array([34, 36, 44.0]) + 190 * l
        guardar(Image.fromarray(np.clip(base * cuero + sin * (1 - cuero), 0, 255).astype("uint8")), Image.fromarray(m.astype("uint8")), f"mochila-{nombre}")
        chica = Image.open(f"{SALIDA}/mochila-{nombre}.png")
        chica.thumbnail((150, 178), Image.LANCZOS)  # para las cien de la pila, que en grande tardan mucho en dibujarse
        chica.save(f"{SALIDA}/mochila-{nombre}-chica.png")

if "puertas" in QUE:
    f = Image.open(f"{ORIGEN}/76.jpg").convert("RGB")
    im = np.asarray(f).copy()
    # un aviso comercial con teléfono pegado en la puerta: se tapa con la chapa de abajo, a la luz de su altura
    limpia = lambda y: im[y, 985:1026].astype(float).mean(0)
    for y in range(1258, 1346):
        im[y, 1028:1132] = np.clip(im[y + 137, 1028:1132] * (limpia(y) / limpia(y + 137)), 0, 255)
    f = Image.fromarray(im)
    guardar(f, mascara(f.size, puntos("616,528 1128,528 1128,1850 616,1850"), 0.8), "puerta-turquesa")
    f = np.asarray(Image.open(f"{ORIGEN}/89.jpg").convert("RGB"))
    Y, X = np.mgrid[0:f.shape[0], 0:f.shape[1]]
    # la foto está tomada de costado: se endereza la base, y el arco se corta con una curva y no a mano
    baja = np.clip((Y - 1000) / 1050, 0, 1.1) * 80 * (1 - (X - 496) / 704)
    f = Image.fromarray(f[np.clip(np.round(Y + baja).astype(int), 0, f.shape[0] - 1), X])
    u = np.abs((X - 846) / 350)
    techo = 906 + 300 * (1 - np.sqrt(np.clip(1 - np.clip(u, 0, 1) ** 2.1, 0, 1)))
    arco = 255 * np.clip(np.minimum(np.minimum(Y - techo, 2008 - Y), (1 - u) * 350), 0, 1)
    guardar(f, Image.fromarray(np.uint8(arco)), "puerta-madera")

if "arriba" in QUE:
    # La torta vista desde arriba: la cara de crema, recortada en un círculo de radio 640. Las grosellas se tapan con crema
    # del mismo anillo, girada desde el medio entre dos racimos: los surcos de la espátula son redondos y empalman.
    N, R = 1400, 640
    f = Image.open(f"{ORIGEN}/torta-8015235.jpg").convert("RGB")
    k = f.size[0] / 1400  # los puntos de abajo están medidos sobre la foto a 1400 de ancho
    CX, CY, RR = 696, 469, 317
    lado = RR * N / R * k  # lo que entra en la pieza, en puntos de la foto
    f = f.resize((N, N), Image.LANCZOS, box=(CX * k - lado / 2, CY * k - lado / 2, CX * k + lado / 2, CY * k + lado / 2))
    base = np.asarray(f, float)
    Y, X = np.mgrid[0:N, 0:N].astype(float) - N / 2
    e = R / RR  # de la foto a 1400 a la pieza
    racimos = [(492, 271), (858, 257), (957, 549), (715, 757), (427, 581)]
    ang = sorted(np.degrees(np.arctan2(y - CY, x - CX)) % 360 for x, y in racimos)
    sale = base.copy()
    for x, y in racimos:
        px, py = (x - CX) * e, (y - CY) * e
        a = np.degrees(np.arctan2(py, px)) % 360
        sig = min((b - a) % 360 for b in ang if (b - a) % 360 > 1)
        parche = np.asarray(f.rotate(sig / 2, Image.BICUBIC), float)  # trae la crema que está medio paso más adelante
        d = np.hypot(X - px, Y - py)
        m = np.clip((172 - d) / 40, 0, 1)[..., None]
        m = m * m * (3 - 2 * m)
        # la luz de la foto cae hacia un lado: el parche toma el tono de lo que rodea al racimo
        aro = (d > 172) & (d < 215) & (np.hypot(X, Y) < R - 8)
        parche += sale[aro].mean(0) - parche[aro].mean(0)
        sale = sale * (1 - m) + parche * m
    # las miguitas oscuras, tapadas con la crema de al lado, girada unos grados sobre el mismo anillo
    for x, y in [(645, 219), (340, 376), (245, 455), (775, 309), (628, 165), (895, 67)]:
        px, py = x - N / 2, y - N / 2
        giro = np.degrees(44 / np.hypot(px, py))
        parche = np.asarray(Image.fromarray(sale.clip(0, 255).astype("uint8")).rotate(giro, Image.BICUBIC), float)
        d = np.hypot(X - px, Y - py)
        aro = (d > 20) & (d < 28)
        m = np.clip((20 - d) / 8, 0, 1)[..., None]
        sale = sale * (1 - m) + (parche + sale[aro].mean(0) - parche[aro].mean(0)) * m
    gris = sale.mean(2)
    dentro = np.hypot(X, Y) < R - 10
    p1, p99 = np.percentile(gris[dentro], [1, 99])
    sale = np.clip(np.array([255, 251, 242.0]) - (p99 - gris)[..., None] * 1.5 * np.array([0.92, 1.0, 1.1]), 0, 255)
    alfa = np.clip((R - np.hypot(X, Y)) * 0.8, 0, 1) * 255
    guardar(Image.fromarray(sale.astype("uint8")), Image.fromarray(alfa.astype("uint8")), "torta-arriba", (0, 0, N, N))
    # la cara del corte, del centro (izquierda) al borde (derecha): baño, bizcochuelo, crema, bizcochuelo
    rng = np.random.default_rng(11)
    W, H = 900, 240
    ruido = lambda b: (lambda a: (a - a.mean()) / a.std())(desenfoca(rng.random((W, W)), b)[:H])
    n1, n2, n3 = ruido(3), ruido(7), ruido(1)
    poros = np.clip(n1 * 0.6 + n2 * 0.5 - 0.75, 0, 1)
    miga = np.array([238, 196, 122.0]) * (1 + 0.035 * n3 + 0.05 * n2)[..., None] - np.array([92, 88, 70.0]) * poros[..., None]
    y, x = np.mgrid[0:H, 0:W].astype(float)
    ola = ruido(26) * 2.5
    capa = lambda a, b: np.clip(np.minimum(y + ola - a, b - y - ola) / 2 + 0.5, 0, 1)
    crema = np.maximum.reduce([capa(-20, 25), capa(112, 134), np.clip((x + ola - (W - 22)) / 2, 0, 1)])[..., None]
    corte = miga * (1 - crema) + np.array([253, 247, 235.0]) * (1 + 0.012 * n2)[..., None] * crema
    Image.fromarray(np.clip(corte, 0, 255).astype("uint8")).save(f"{SALIDA}/corte.png")
