"""Lo común de las seis propuestas del reel de la esperanza de vida (27 de diciembre de 2026): datos, letras, papel y ruido.
Las cifras salen de src/datos/. Las letras son las de la habilidad canvas-design (todas de uso libre, SIL Open Font License)."""
import glob, json, math, os, pathlib
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
RAIZ = pathlib.Path(__file__).resolve().parents[2]
SALE = RAIZ / "out/esperanza-vida/propuestas"; SALE.mkdir(parents=True, exist_ok=True)
W, H, S = 1080, 1920, 2  # todo se dibuja al doble y se achica al final
_v = json.loads((RAIZ / "src/datos/esperanza-vida.json").read_text(encoding="utf-8")); _c = json.loads((RAIZ / "src/datos/cobertura-salud.json").read_text(encoding="utf-8"))
red = lambda v: math.floor(v + 0.5)
CABA, CHACO, MENOS = red(_v["fin"]["caba"]), red(_v["fin"]["chaco"]), math.floor(_v["fin"]["caba"] - _v["fin"]["chaco"])
CON_CABA, CON_CHACO = red(_c["con"]["caba"]), red(_c["con"]["chaco"])
TODAS = sorted(((q["territorio"], q["anios"]) for q in _v["jurisdicciones"]), key=lambda q: -q[1])
SI = f"Si la mortalidad se mantuviera como en {_v['fin']['periodo']}"; FUENTE = f"Fuente: INDEC, {_v['fin']['periodo']}, por jurisdicción de residencia"; FUENTE_C = "Fuente: INDEC, Censo 2022"
LETRAS = glob.glob(os.path.expanduser("~/AppData/Local/Claude-Data/**/canvas-design/canvas-fonts"), recursive=True)[0]
def F(n, t): return ImageFont.truetype(f"{LETRAS}/{n}.ttf", int(round(t * S)))
def nuevo(color, modo="RGB"): return Image.new(modo, (W * S, H * S), color)
def pon(d, x, y, s, f, color, ancla="ls", junta=0):
    """Texto con la línea de base en (x, y), en píxeles del video. junta: separación entre letras, en píxeles"""
    if not junta: d.text((x * S, y * S), s, font=f, fill=color, anchor=ancla); return d.textlength(s, font=f) / S
    ancho = sum(d.textlength(c, font=f) for c in s) / S + junta * (len(s) - 1); X = x - (ancho if ancla[0] == "r" else ancho / 2 if ancla[0] == "m" else 0)
    for c in s: d.text((X * S, y * S), c, font=f, fill=color, anchor="l" + ancla[1]); X += d.textlength(c, font=f) / S + junta
    return ancho
def justa(n, s, ancho):
    """La letra del tamaño justo para que el texto mida ese ancho"""
    f = F(n, 100); return F(n, 100 * ancho * S / f.getlength(s))
def ruido(w, h, octavas, semilla, exp=1.0):
    """Ruido de nubes entre 0 y 1: varias capas de azar agrandado"""
    r = np.random.default_rng(semilla); s = np.zeros((h, w), np.float32); a = 1.0
    for o in octavas:
        g = Image.fromarray(r.random((max(2, h // o + 2), max(2, w // o + 2))).astype(np.float32)).resize((w, h), Image.BICUBIC); s += np.asarray(g) * a; a *= 0.55 ** exp
    return (s - s.min()) / (s.max() - s.min())
def arr(i): return np.asarray(i.convert("RGB"), np.float32) / 255
def img(a): return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
def hexa(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def firma(im, color):
    """El logo de Datina, en su lugar de siempre"""
    p = SALE / "firma.png"
    if p.exists():
        l = Image.open(p).convert("RGBA").resize((W * S, H * S), Image.LANCZOS); a = np.asarray(l).copy()
        claro = (a[..., 0] > 150) & (a[..., 1] > 150); a[claro, :3] = [int(color[i:i + 2], 16) for i in (1, 3, 5)]; l = Image.fromarray(a); im.paste(l, (0, 0), l)
def guarda(im, n, color="#ffffff"):
    im = im.convert("RGB"); im = im if im.size == (W * S, H * S) else im.resize((W * S, H * S), Image.LANCZOS); firma(im, color)
    im.resize((W, H), Image.LANCZOS).save(SALE / f"{n}.png"); print(n)
