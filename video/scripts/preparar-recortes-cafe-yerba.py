# Los recortes del reel de café y yerba (29 de diciembre de 2026): el termo, el mate de calabaza con su bombilla, la pila de granos y el Café Tortoni.
# Fotos de Wikimedia Commons, con el permiso del autor para bajarlas. Autores y licencias: src/videos/cafe-yerba/IMAGENES.md
# Uso, desde video/: python scripts/preparar-recortes-cafe-yerba.py <carpeta con las fotos originales>
import random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

O, D = sys.argv[1], "public/comercio-fotos/cafe-yerba"
P = lambda s: [tuple(float(v) for v in p.split(",")) for p in s.split()]
abrir = lambda n: ImageOps.exif_transpose(Image.open(f"{O}/{n}.jpg")).convert("RGB")


def mascara(tam, pts, blur=1.6, k=2):
    m = Image.new("L", (tam[0] * k, tam[1] * k), 0)
    ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255)
    return m.resize(tam, Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))


def recorta(im, m):
    im = im.convert("RGB").copy(); im.putalpha(m)
    return im.crop(m.point(lambda v: 255 if v > 4 else 0).getbbox())


def gris(im, contraste=1.25, brillo=1.0):
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=0.5)
    return ImageEnhance.Brightness(ImageEnhance.Contrast(g).enhance(contraste)).enhance(brillo).convert("RGB")


# el termo: contorno sobre la foto a la mitad
T = P("657,183 675,172 690,182 716,213 760,213 805,218 818,228 820,250 815,266 819,285 818,312 826,332 836,360 841,374 862,378 867,392 868,411 885,410 915,409 940,415 960,432 971,460 974,500 974,735 967,751 950,755 937,748 934,735 933,490 927,466 914,449 896,445 883,456 872,474 "
      "872,520 879,700 885,900 890,1100 892,1195 880,1211 840,1225 760,1233 690,1233 630,1223 594,1209 587,1195 585,1100 579,900 573,700 567,500 565,480 566,400 572,386 596,378 604,350 611,325 613,310 615,290 612,270 614,250 613,235 625,222 655,215 686,213")
f = abrir("mate-uruguayo")
a = np.asarray(f).astype(float)
y0, y1 = 2196, 2310  # la marca grabada en el acero, alisada
k = np.linspace(0, 1, y1 - y0)[:, None, None]
a[y0:y1, 1240:1700] = a[y0 - 6:y0, 1240:1700].mean(0)[None] * (1 - k) + a[y1:y1 + 6, 1240:1700].mean(0)[None] * k + np.random.default_rng(3).normal(0, 3, (y1 - y0, 460, 1))
f = Image.fromarray(a.clip(0, 255).astype("uint8"))
termo = recorta(f, mascara(f.size, [(x * 2, y * 2) for x, y in T]))
alfa = termo.getchannel("A")
g = gris(termo.convert("RGB"), 1.2, 1.12)
rojo = np.asarray(termo.convert("RGB")).astype(int)
es = (rojo[..., 0] - rojo[..., 1] > 70) & (np.arange(rojo.shape[0])[:, None] < 100)
g = np.where(es[..., None], np.asarray(ImageEnhance.Color(termo.convert("RGB")).enhance(1.5)), np.asarray(g)).astype("uint8")
termo = Image.fromarray(g); termo.putalpha(alfa); termo.save(f"{D}/termo.png"); print("termo", termo.size)

# el mate y la bombilla: contornos sobre el pedazo de la foto que empieza en (400, 450), a la mitad
f, q = abrir("mate-calabaza"), lambda s: [(400 + 2 * x, 450 + 2 * y) for x, y in P(s)]
f = gris(f, 1.3, 1.05)
mate = recorta(f, mascara(f.size, q("447,112 446,88 460,66 490,53 540,48 590,50 619,59 634,78 641,105 655,130 675,170 700,215 721,255 733,300 737,350 733,400 721,438 703,466 680,484 650,493 626,502 600,507 520,512 442,509 417,494 391,460 373,420 363,380 361,330 368,290 385,245 405,200 425,155")))
bomb = recorta(f, mascara(f.size, q("285,530 330,522 480,516 630,508 640,494 660,494 668,500 720,495 765,490 830,482 870,480 920,486 985,478 1030,468 1062,472 1068,480 1130,470 1188,462 1194,485 1192,512 1130,514 1066,516 1062,528 1035,530 1000,522 930,528 870,538 838,540 800,534 720,542 668,548 655,556 640,554 633,546 480,558 325,572 285,575"), 1.2))
b = bomb.resize((int(bomb.width * .62), int(bomb.height * .62)), Image.LANCZOS).rotate(66, expand=True, resample=Image.BICUBIC)
L = Image.new("RGBA", (mate.width + 260, mate.height + 760), (0, 0, 0, 0))
mx, my = 30, 740
L.alpha_composite(mate, (mx, my))
boca = (mx + 208, my + 44)  # el centro de la boca, donde entra la bombilla
capa = Image.new("RGBA", L.size, (0, 0, 0, 0)); capa.alpha_composite(b, (boca[0] - 40, max(0, boca[1] - b.height + 60)))
tapa = Image.new("L", L.size, 0); dr = ImageDraw.Draw(tapa); dr.rectangle((0, 0, L.width, boca[1]), fill=255); dr.ellipse((mx + 60, my + 8, mx + 350, my + 66), fill=255)
capa.putalpha(Image.fromarray(np.minimum(np.asarray(capa.getchannel("A")), np.asarray(tapa.filter(ImageFilter.GaussianBlur(1.2))))))
L.alpha_composite(capa); L = L.crop(L.getbbox()); L.save(f"{D}/mate.png"); print("mate", L.size)

# los granos: el fondo es blanco puro
f = abrir("cafe-granos"); a = np.asarray(f).astype(float)
m = np.clip((235 - a.min(2)) / 45, 0, 1); m = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
pila = f.copy(); pila.putalpha(m); pila = pila.crop(m.point(lambda v: 255 if v > 40 else 0).getbbox()); pila = pila.resize((pila.width // 2, pila.height // 2), Image.LANCZOS); pila.save(f"{D}/pila.png"); print("pila", pila.size)
# y una pared de granos, para llenar columnas y franjas: el centro de la pila, repetido y girado
W, H = 1500, 1500
pared, az = Image.new("RGBA", (W, H), (38, 20, 13, 255)), random.Random(7)
centro = pila.crop((int(pila.width * .2), int(pila.height * .12), int(pila.width * .8), int(pila.height * .8)))
for _ in range(34):
    c = centro.rotate(az.choice([0, 180]) + az.uniform(-25, 25), expand=True, resample=Image.BICUBIC)
    pared.alpha_composite(c, (az.randint(0, W - 200), az.randint(0, H - 200))) if False else pared.paste(c, (az.randint(-c.width // 2, W - c.width // 2), az.randint(-c.height // 2, H - c.height // 2)), c)
pared.convert("RGB").save(f"{D}/pared.jpg", quality=90); print("pared", pared.size)

t = abrir("cafe-tortoni"); t = t.resize((1280, 1920), Image.LANCZOS); t = ImageEnhance.Brightness(t).enhance(1.35); t.save(f"{D}/tortoni.jpg", quality=90); print("tortoni", t.size)
