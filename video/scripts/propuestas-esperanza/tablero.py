"""5. Tablero de Retiro: paletas que giran, las 24 jurisdicciones como destinos."""
import sys
from base import *
C24 = {q["territorio"]: q["con"] for q in json.loads((RAIZ / "src/datos/cobertura-24.json").read_text(encoding="utf-8"))}
CW, CH, X0, Y0, N = 36, 51, 82, 476, 22
def nom(t): return "CIUDAD DE BUENOS AIRES" if t == "CABA" else t.upper()
FU = "InstrumentSans-Bold"; HU, AM = (246, 243, 232), (255, 205, 44); _cache = {}
def cara(c, color, luz):
    """Una paleta con su letra, ya iluminada"""
    k = (c, color, luz)
    if k in _cache: return _cache[k]
    w, h = (CW - 3) * S, (CH - 4) * S; y = np.linspace(0, 1, h)[:, None]; a = np.ones((h, w, 3), np.float32) * .115; a *= np.where(y < .5, 1.28 - .35 * y * 2, .98 - .22 * (y - .5) * 2)[..., None]
    im = img(a); f = F(FU, 36); an = max(4, int(f.getlength(c)) + 8); l = Image.new("L", (an, h), 0); ImageDraw.Draw(l).text((an / 2, h * .80), c, font=f, fill=255, anchor="ms"); t = min(an, int(w * .88)); l = l.resize((t, h), Image.LANCZOS)  # la letra ancha se angosta, no se achica
    im.paste(tuple(int(v * luz) for v in color), ((w - t) // 2, 0), l); b = arr(im); b[: h // 2] *= 1.0; b[h // 2:] *= .90; b[h // 2 - 2:h // 2 + 2] = .012; m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], 4 * S, fill=255); _cache[k] = (img(b), m); return _cache[k]
def paleta(im, x, y, c, color, luz=1.0, giro=0.0, otra=" "):
    q, m = cara(c, color, luz); im.paste(q, (int(x * S), int(y * S)), m)
    if giro:  # a mitad de camino: la hoja de arriba baja con la letra anterior
        v, _ = cara(otra, color, luz); w, h = q.size; k = abs(math.cos(giro * math.pi)); alto = max(3, int(h / 2 * k)); sup = giro < .5; p = v.crop((0, 0, w, h // 2)) if sup else q.crop((0, h // 2, w, h)); p = p.resize((w, alto), Image.LANCZOS); b = arr(p) * (1.6 if sup else .62) + .05; Y = int(y * S) + (h // 2 - alto if sup else h // 2); im.paste(img(b), (int(x * S), Y)); ImageDraw.Draw(im).line([(int(x * S), Y if sup else Y + alto), (int(x * S) + w, Y if sup else Y + alto)], fill=(190, 188, 180), width=2)
def chapa():
    n = ruido(W * S, H * S, (1200, 2), 3); y = np.linspace(0, 1, H * S)[:, None]; a = np.ones((H * S, W * S, 3), np.float32) * hexa("#8fc7ea") * (1.06 - .30 * y + .03 * (n - .5))[..., None]; return img(a)
def tabla(filas, resalta, giros, n):
    im = chapa(); d = ImageDraw.Draw(im); d.rounded_rectangle([(X0 - 22) * S, (Y0 - 20) * S, (X0 + N * CW + 2 * CW + 40) * S, (Y0 + 24 * 43 + 22) * S], 10 * S, fill=(9, 9, 10), outline=(40, 70, 92), width=3 * S); r = np.random.default_rng(n)
    for i, (t, v) in enumerate(filas):
        y = Y0 + i * 43; luz = 1.0 if resalta is None or t in resalta else .44; col = AM if resalta and t in resalta else HU
        for j, c in enumerate(nom(t).ljust(N)): paleta(im, X0 + j * CW, y, c, col, luz, giro=float(r.uniform(.12, .88)) if giros and c != " " and r.random() < .06 else 0, otra=chr(65 + int(r.integers(26))))
        for j, c in enumerate(f"{red(v):02d}"): paleta(im, X0 + (N + .5 + j) * CW, y, c, AM, luz)
    return im
CH = 43; CW = 33
def pie(d, a, b): f = F("RedHatMono-Regular", 22); pon(d, X0 - 8, 1566, a, f, "#10151c"); pon(d, X0 - 8, 1596, b, f, "#10151c")
def portada():
    im = tabla(TODAS, None, False, 5); d = ImageDraw.Draw(im); n = "InstrumentSans-Bold"; pon(d, 62, 296, "El lugar donde nacés puede definir", justa(n, "El lugar donde nacés puede definir", 850), "#10151c"); pon(d, 58, 400, "cuántos años vivís", justa(n, "cuántos años vivís", 850), "#10151c"); guarda(im, "5-tablero-a", "#10151c")
def anios():
    im = tabla(TODAS, ("CABA", "Chaco"), False, 5); d = ImageDraw.Draw(im); n = "InstrumentSans-Bold"; pon(d, 62, 296, "La diferencia llega a", F(n, 60), "#10151c"); pon(d, 58, 408, f"más de {MENOS} años", justa(n, f"más de {MENOS} años", 850), "#10151c"); pie(d, SI, FUENTE); guarda(im, "5-tablero-b", "#10151c")
def cobertura():
    fs = sorted(C24.items(), key=lambda q: -q[1]); im = tabla(fs, ("CABA", "Chaco"), False, 9); d = ImageDraw.Draw(im); n = "InstrumentSans-Bold"; pon(d, 60, 316, "La cobertura de salud", justa(n, "La cobertura de salud", 850), "#10151c"); pon(d, 62, 400, "La tienen, de cada 100 personas:", F(n, 46), "#10151c"); pie(d, "Obra social, prepaga o plan estatal", FUENTE_C); guarda(im, "5-tablero-c", "#10151c")
if __name__ == "__main__": {"a": portada, "b": anios, "c": cobertura}[sys.argv[1]]()
