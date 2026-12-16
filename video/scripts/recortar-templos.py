# Recorta la mezquita y el templo budista de "¿En qué creemos los argentinos?" con la misma trama y el mismo borde que los
# demás templos. Las dos fotos son de Turismo de la Ciudad (CC BY 2.5 Argentina), bajadas el 22/12/2026. El registro está en
# src/videos/en-que-creemos/IMAGENES.md. Uso, desde video/: python scripts/recortar-templos.py <carpeta con las fotos originales>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ORIGEN, SALIDA, ANCHO, MARGEN = sys.argv[1], "public/comercio-fotos/templos-ciudad", 900, 26
# El contorno, en píxeles de la foto original
PIEZAS = {
    "mezquita": ("centro-cultural-islamico-dos-mezquitas-rey-fahd2-1500x610.jpg", "662,482 662,305 692,303 690,187 673,175 690,153 712,147 712,103 701,94 701,69 710,47 720,31 725,0 728,0 734,31 746,45 759,74 759,97 750,103 751,142 775,166 791,190 781,195 786,309 807,309 809,284 797,273 811,259 819,250 817,216 809,209 809,194 812,181 819,162 819,128 824,128 829,162 837,180 845,195 845,214 840,220 843,255 865,275 861,284 861,300 876,302 877,320 937,317 937,291 956,291 959,304 970,289 995,272 1019,265 1017,228 1025,228 1030,265 1076,272 1126,286 1134,286 1134,264 1154,262 1162,284 1170,282 1170,481"),
    # Se corta arriba de la puerta: abajo hay personas
    "budista": ("Templo-Monasterio-Fo-Guang-Sha1500x610.jpg", "526,468 526,100 512,62 498,34 484,3 520,16 560,14 610,0 830,0 875,17 930,13 969,1 955,30 940,62 928,100 928,468"),
}
for nombre, (archivo, contorno) in PIEZAS.items():
    foto = Image.open(f"{ORIGEN}/{archivo}").convert("RGB")
    foto = foto.getchannel("B") if nombre == "budista" else foto.convert("L")  # el canal azul oscurece el techo naranja
    pts = [tuple(float(v) for v in q.split(",")) for q in contorno.split()]
    x0, x1, y0, y1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)
    e = ANCHO / (x1 - x0)
    alto = int((y1 - y0) * e)
    gris = foto.crop((int(x0), int(y0), int(x1), int(y1))).resize((ANCHO, alto), Image.LANCZOS)
    masc = Image.new("L", (ANCHO * 2, alto * 2), 0)
    ImageDraw.Draw(masc).polygon([((x - x0) * e * 2, (y - y0) * e * 2) for x, y in pts], fill=255)
    masc = masc.resize((ANCHO, alto), Image.LANCZOS)
    a = np.asarray(gris, float)
    lo, hi = np.percentile(a[np.asarray(masc) > 128], [3, 95])
    a = np.clip((a - lo) / (hi - lo), 0, 1) ** 0.8
    b = np.asarray(Image.fromarray((a * 255).astype("uint8")).filter(ImageFilter.UnsharpMask(6, 160, 2)), float) / 255
    Y, X = np.mgrid[0:alto, 0:ANCHO]
    u, v = (X + Y) / 2**0.5, (X - Y) / 2**0.5
    trama = (np.cos(2 * np.pi * u / 9) + np.cos(2 * np.pi * v / 9)) / 4 + 0.5
    k = np.clip((trama * 0.62 + 0.19 - (1 - b)) * 5 + 0.5, 0, 1) * 0.78 + b * 0.22
    tinta, papel = np.array([21, 23, 27.0]), np.array([246, 238, 219.0])
    rgb = (tinta + (papel - tinta) * k[..., None]).astype("uint8")
    T = (ANCHO + 2 * MARGEN, alto + 2 * MARGEN)
    m = Image.new("L", T, 0)
    m.paste(masc, (MARGEN, MARGEN))
    borde = m.filter(ImageFilter.GaussianBlur(9)).point(lambda v: max(0, min(255, (v - 22) * 9)))
    o = Image.new("RGBA", T, (253, 250, 242, 0))
    o.putalpha(borde)
    o.paste(Image.fromarray(rgb), (MARGEN, MARGEN), masc)
    o = o.crop((0, 0, T[0], T[1] - MARGEN + 2))
    o.save(f"{SALIDA}/{nombre}.png")
    print(nombre, o.size)
