"""Recortes tipo sticker para el carrusel de Cuba: la figura sola, en blanco y negro con trama de diario y un filo blanco grueso.
No se cambia nada de la persona: solo se saca el fondo y se unifica la tinta. La banda presidencial queda en su color (pedido del autor, 30/12/2026). Uso, desde video/: python scripts/preparar-fotos-cuba.py [nombre ...]
Lee: datos/cuba/originales/ (scripts/bajar-fotos-cuba.py)   Escribe: public/imagenes/cuba-*.webp"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from rembg import new_session, remove
from scipy import ndimage

ENTRADA, SALIDA = Path("datos/cuba/originales"), Path("public/imagenes")
# caja (en partes del original), alto de salida, puntos que tienen que quedar adentro (en partes de la caja), polígonos que se tapan
FOTOS = {
    "fidel-1979": ((0.21, 0.05, 0.64, 0.83), 1300, [(0.55, 0.45)], [[(0, .70), (.1, .712), (.25, .715), (.32, .735), (.315, .83), (.25, .88), (.215, 1), (0, 1)]]),
    "fidel-brazo-2003": ((0.36, 0.04, 1.0, 1.0), 1400, [(0.62, 0.55)], []),
    "lastiri-1973": ((0.2, 0.0, 0.8, 0.425), 1000, [(0.5, 0.45)], [[(0, 0), (.62, 0), (.60, .104), (.53, .108), (.485, .118), (.452, .15), (.432, .19), (.415, .27), (.41, .4), (.36, .455), (.25, .475), (.2, .54), (.13, .66), (0, .66)]]),
    "alfonsin-1986": ((0.44, 0.09, 1.0, 0.92), 1200, [(0.45, 0.4)], [[(0.000, 0.000), (0.262, 0.000), (0.262, 0.135), (0.241, 0.249), (0.241, 0.290), (0.262, 0.348), (0.280, 0.416), (0.308, 0.482), (0.182, 0.515), (0.140, 0.549), (0.107, 0.682), (0.048, 0.865), (0.003, 0.986), (0.000, 0.989)], [(0.601, 0.000), (0.601, 0.378), (0.702, 0.442), (0.866, 0.482), (0.911, 0.512), (0.940, 0.682), (1.000, 0.941), (1.000, 0.000)]]),
    "menem-1995": ((0.0, 0.0, 1.0, 1.0), 1300, [(0.5, 0.4)], []),
    "kirchner-2003": ((0.26, 0.1, 0.9, 0.9), 1000, [(0.5, 0.4)], []),
    "macri-2015": ((0.30, 0.2, 0.80, 0.8), 1200, [(0.5, 0.3)], []),
    "fernandez-2019": ((0.10, 0.05, 0.62, 1.0), 1450, [(0.5, 0.25)], []),
}

# Donde el programa no separa el cuerpo del fondo (el uniforme verde sobre plantas verdes, un saco sobre otros sacos), el contorno va a mano
SUMAR = {"alfonsin-1986": [(0.308, 0.482), (0.182, 0.515), (0.140, 0.549), (0.107, 0.682), (0.048, 0.865), (0.003, 0.986), (0.000, 1.000), (1.000, 1.000), (1.000, 0.944), (0.940, 0.682), (0.911, 0.512), (0.866, 0.482), (0.702, 0.442), (0.592, 0.397), (0.554, 0.546), (0.405, 0.546)], "fidel-brazo-2003": [(.0495,.3138),(.0537,.308),(.075,.302),(.095,.298),(.098,.290),(.1025,.2863),(.11,.29),(.12,.2955),(.14,.3025),(.16,.3188),(.176,.3325),(.188,.338),(.20,.342),(.22,.348),(.25,.356),(.30,.364),(.35,.374),(.375,.390),(.40,.398),(.445,.384),(.475,.355),(.491,.333),(.55,.39),(.70,.36),(.745,.25),(.77,.30),(.87,.335),(.925,.36),(.945,.40),(.962,.43),(.958,.49),(.945,.505),(.955,.57),(.985,.62),(.99,.70),(.98,.77),(.945,.80),(.925,.845),(.925,.875),(.885,.92),(.87,1),(.465,1),(.48,.84),(.465,.78),(.465,.73),(.455,.62),(.455,.545),(.437,.542),(.43,.51),(.435,.49),(.40,.48),(.35,.468),(.30,.45),(.26,.43),(.21,.40),(.171,.373),(.1475,.3663),(.125,.356),(.115,.3538),(.0925,.3605),(.0775,.3638),(.0688,.361),(.0658,.356),(.07,.352),(.0575,.3538),(.0505,.3495),(.0525,.3438),(.06,.3388),(.05,.337),(.0455,.3325),(.047,.3263),(.0525,.322),(.0538,.3188)],
    "macri-2015": [(.86,.615),(.80,.625),(.74,.655),(.69,.71),(.655,.77),(.63,.85),(.62,.93),(.61,1),(.10,1),(.115,.92),(.15,.80),(.155,.77),(.14,.755),(.13,.735),(.055,.61),(.01,.565),(.005,.535),(.02,.51),(.055,.502),(.075,.525),(.105,.58),(.13,.63),(.165,.68),(.25,.63),(.31,.605),(.315,.59),(.39,.55),(.425,.522),(.52,.60),(.64,.50),(.66,.525),(.77,.575)],
    "fernandez-2019": [(.70,.48),(.79,.53),(.815,.56),(.82,.65),(.825,.8),(.82,1),(0,1),(0,.585),(.04,.53),(.06,.49),(.10,.447),(.23,.425),(.30,.40),(.35,.388),(.40,.40),(.50,.46),(.60,.445)]}
# Donde hay otra gente pegada a la figura, lo que queda afuera de este contorno se tira
DENTRO = {"fidel-brazo-2003": [(.0495,.3138),(.0537,.308),(.075,.302),(.095,.298),(.098,.290),(.1025,.2863),(.11,.29),(.12,.2955),(.14,.3025),(.16,.3188),(.176,.3325),(.188,.338),(.20,.342),(.22,.348),(.25,.356),(.30,.364),(.35,.374),(.375,.390),(.40,.398),(.445,.384),(.475,.355),(.491,.333),(.515,.314),(.51,.27),(.50,.20),(.50,.175),(.51,.15),(.515,.12),(.55,.08),(.56,.04),(.64,.03),(.73,.045),(.775,.11),(.775,.17),(.76,.25),(.77,.30),(.87,.335),(.925,.36),(.945,.40),(.962,.43),(.958,.49),(.945,.505),(.955,.57),(.985,.62),(.99,.70),(.98,.77),(.945,.80),(.925,.845),(.925,.875),(.885,.92),(.87,1),(.465,1),(.48,.84),(.465,.78),(.465,.73),(.455,.62),(.455,.545),(.437,.542),(.43,.51),(.435,.49),(.40,.48),(.35,.468),(.30,.45),(.26,.43),(.21,.40),(.171,.373),(.1475,.3663),(.125,.356),(.115,.3538),(.0925,.3605),(.0775,.3638),(.0688,.361),(.0658,.356),(.07,.352),(.0575,.3538),(.0505,.3495),(.0525,.3438),(.06,.3388),(.05,.337),(.0455,.3325),(.047,.3263),(.0525,.322),(.0538,.3188)],
    "macri-2015": [(.86,.615),(.80,.625),(.74,.655),(.69,.71),(.655,.77),(.63,.85),(.62,.93),(.61,1),(.10,1),(.115,.92),(.15,.80),(.155,.77),(.14,.755),(.13,.735),(.055,.61),(.01,.565),(.005,.535),(.02,.51),(.055,.502),(.075,.525),(.105,.58),(.13,.63),(.165,.68),(.25,.63),(.31,.605),(.315,.59),(.39,.55),(.425,.522),(.42,.48),(.40,.45),(.385,.40),(.375,.35),(.36,.25),(.35,.20),(.355,.12),(.39,.07),(.44,.025),(.56,.025),(.64,.075),(.69,.15),(.70,.25),(.70,.31),(.68,.40),(.645,.405),(.63,.49),(.66,.525),(.77,.575)],
    "fernandez-2019": [(.70,.48),(.79,.53),(.815,.56),(.82,.65),(.825,.8),(.82,1),(0,1),(0,.585),(.04,.53),(.06,.49),(.10,.447),(.23,.425),(.30,.40),(.35,.388),(.375,.383),(.345,.36),(.33,.30),(.34,.22),(.35,.15),(.40,.08),(.47,.035),(.60,.035),(.70,.07),(.72,.15),(.74,.23),(.705,.26),(.695,.32),(.65,.39),(.605,.435),(.60,.445)]}
# La banda presidencial, en su color: el contorno y cuánto se corrige la luz de cada foto (rojo, verde, azul)
MENEM = lambda q: [(0.2 + x * 0.0007, 0.25 + y / 1437 * 0.75) for x, y in q]
COLOR = {"menem-1995": ([MENEM([(92,213),(150,165),(215,130),(278,108),(300,150),(360,235),(430,345),(570,525),(660,650),(740,790),(780,895),(775,940),(650,1042),(580,930),(430,720),(285,520),(140,290)]), MENEM([(775,1237),(870,1148),(900,1200),(912,1350),(912,1437),(855,1437),(820,1345)])], (0.95, 1.0, 1.08)),
    "macri-2015": ([[(.312,.615),(.315,.595),(.36,.575),(.39,.555),(.42,.525),(.43,.525),(.44,.57),(.475,.65),(.53,.75),(.60,.87),(.615,.90),(.65,.96),(.65,1),(.46,1),(.40,.87),(.35,.76),(.315,.67)]], (0.95, 1.03, 1.12)),
    "fernandez-2019": ([[(.23,.425),(.30,.405),(.35,.390),(.385,.395),(.405,.415),(.45,.47),(.50,.53),(.55,.60),(.60,.67),(.625,.705),(.66,.77),(.70,.85),(.72,.92),(.722,1),(.625,1),(.595,.95),(.55,.865),(.51,.79),(.48,.735),(.475,.70),(.47,.67),(.43,.655),(.40,.61),(.35,.54),(.30,.475),(.26,.445)]], (1, 1, 1))}
SUAVE = {"lastiri-1973": 3.2}


def tinta(im):
    """Blanco y negro con contraste parejo, trama de puntos suave y grano, con semilla fija"""
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=(1, 1))
    a = np.asarray(g, np.float32) / 255
    a = np.clip((a - 0.5) * 1.18 + 0.54, 0, 1)
    y, x = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    p, c = 5.2, np.cos(np.pi / 4)
    u, v = (x * c + y * c) / p, (-x * c + y * c) / p
    trama = (np.cos(2 * np.pi * u) + np.cos(2 * np.pi * v)) / 4
    a = np.clip(a + trama * 0.2 * (1 - np.abs(a - 0.5) * 1.2) + np.random.default_rng(1973).normal(0, 0.02, a.shape), 0, 1)
    negro, blanco = np.array([20, 22, 28]), np.array([250, 246, 236])
    return negro + (blanco - negro) * a[..., None]


def en_color(im, bn, polis, luz):
    """La tinta en blanco y negro, con el color de la foto adentro de los contornos y la misma trama"""
    t = Image.new("L", im.size, 0)
    for q in polis:
        ImageDraw.Draw(t).polygon([(x * im.width, y * im.height) for x, y in q], fill=255)
    m = (np.asarray(t.filter(ImageFilter.GaussianBlur(1.0)), np.float32) / 255)[..., None]
    a = np.asarray(im, np.float32) * np.array(luz)
    gris = a.mean(2, keepdims=True)
    a = np.clip(gris + (a - gris) * 1.3, 0, 255) * (0.86 + 0.14 * bn.mean(2, keepdims=True) / 240)
    return bn * (1 - m) + np.clip(a * 1.06, 0, 255) * m


def filo(rgb, alfa, borde):
    lado = borde + 6
    rgb, alfa = np.pad(rgb, ((lado, lado), (lado, lado), (0, 0)), mode="edge"), np.pad(alfa, lado)
    suave = ndimage.gaussian_filter((ndimage.distance_transform_edt(alfa < 0.5) < borde).astype(np.float32), 5) # el filo redondeado de un sticker
    papel = np.clip((suave - 0.5) * 5 + 0.5, 0, 1)
    return np.dstack([rgb * alfa[..., None] + 255 * (1 - alfa[..., None]), np.maximum(papel, alfa) * 255]).astype(np.uint8)


sesion = new_session("isnet-general-use")
for nombre, (caja, alto, puntos, tapar) in FOTOS.items():
    if sys.argv[1:] and nombre not in sys.argv[1:]:
        continue
    im = ImageOps.exif_transpose(Image.open(next(ENTRADA.glob(nombre + ".*")))).convert("RGB")
    im = im.crop(tuple(int(c * m) for c, m in zip(caja, (im.width, im.height) * 2)))
    im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
    alfa = np.asarray(remove(im, session=sesion, only_mask=True), np.float32) / 255
    if nombre in SUMAR:
        t = Image.new("L", im.size, 0)
        ImageDraw.Draw(t).polygon([(x * im.width, y * im.height) for x, y in SUMAR[nombre]], fill=255)
        alfa = np.maximum(alfa, np.asarray(t.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255)
    if nombre in DENTRO:
        t = Image.new("L", im.size, 0)
        ImageDraw.Draw(t).polygon([(x * im.width, y * im.height) for x, y in DENTRO[nombre]], fill=255)
        alfa = alfa * (np.asarray(t.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255)
    if tapar:
        t = Image.new("L", im.size, 255)
        for q in tapar:
            ImageDraw.Draw(t).polygon([(x * im.width, y * im.height) for x, y in q], fill=0)
        alfa = alfa * (np.asarray(t.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255)
    partes, _ = ndimage.label(ndimage.binary_opening(alfa > 0.4, iterations=2))
    quedan = {partes[int(y * alto), int(x * im.width)] for x, y in puntos} - {0}
    if not quedan:
        raise SystemExit(f"{nombre}: los puntos no caen en la figura")
    mascara = ndimage.binary_fill_holes(ndimage.binary_dilation(np.isin(partes, list(quedan)), iterations=4))
    alfa = np.where(mascara, np.clip((alfa - 0.5) * 2 + 0.5, 0, 1), 0)
    if nombre in SUAVE:
        im = im.filter(ImageFilter.GaussianBlur(SUAVE[nombre]))
    sale = Image.fromarray(filo(en_color(im, tinta(im), *COLOR[nombre]) if nombre in COLOR else tinta(im), alfa, alto // 85), "RGBA")
    sale = sale.crop(sale.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    sale.save(SALIDA / f"cuba-{nombre}.webp", quality=92)
    print(nombre, sale.size)
fab = Image.open(next(ENTRADA.glob("falcon-pacheco.*"))).convert("RGB")
fab = fab.resize((1500, round(1500 * fab.height / fab.width)), Image.LANCZOS)
Image.fromarray(tinta(fab).astype(np.uint8)).save(SALIDA / "cuba-falcon-pacheco.webp", quality=90)
