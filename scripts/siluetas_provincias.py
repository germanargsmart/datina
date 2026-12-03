"""La silueta de cada una de las 24 jurisdicciones para la sección Provincias de la portada (3 de diciembre de 2026, decisión del autor entre
tres maquetas: "B: siluetas"). Las arma 03 en cada armado y las escribe en el HTML, sin JavaScript ni D3.

Salen de sitio/datos/provincias.geojson, el mismo mapa de la portada (IGN simplificado, con las Malvinas en Tierra del Fuego, como en los
otros mapas del sitio). Cada provincia se proyecta por su cuenta (la longitud por el coseno de su latitud media, que alcanza a esta escala),
se lleva a 100 unidades en su lado más largo, se dejan afuera las islas que no se verían (menos de 1,2 unidades cuadradas y del 0,2% de la
provincia) y se simplifica con Douglas-Peucker. Las 24 suman unos 17 KB en el HTML de la portada, 6 KB comprimidos.

Uso suelto, para ver cuánto pesa cada una: python scripts/siluetas_provincias.py"""
import json
import math
import pathlib

LADO = 100        # unidades del lado más largo de cada silueta
TOLERANCIA = 0.8  # de la simplificación, en esas unidades
CAJA = (38, 32)   # el ancho y el alto máximos en píxeles: Tierra del Fuego, ancha por las Malvinas, usa el ancho
MARGEN = 2        # unidades alrededor, para que el borde no se corte


def _simplificar(pts, eps):
    """Douglas-Peucker, sin recursión (Tierra del Fuego tiene anillos largos)"""
    if len(pts) < 3:
        return pts
    guardar = [False] * len(pts)
    guardar[0] = guardar[-1] = True
    pila = [(0, len(pts) - 1)]
    while pila:
        a, b = pila.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        largo = math.hypot(dx, dy)
        dmax, idx = 0.0, None
        for i in range(a + 1, b):
            x, y = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / largo if largo else math.hypot(x - x1, y - y1)
            if d > dmax:
                dmax, idx = d, i
        if idx is not None and dmax > eps:
            guardar[idx] = True
            pila += [(a, idx), (idx, b)]
    return [p for p, g in zip(pts, guardar) if g]


def _area(anillo):
    return abs(sum(anillo[i][0] * anillo[i - 1][1] - anillo[i - 1][0] * anillo[i][1] for i in range(len(anillo)))) / 2


def armar(geojson):
    """{código INDEC: '<svg ...><path d="..."/></svg>'} para las 24 jurisdicciones. Solo el borde de afuera de cada polígono."""
    salida = {}
    for f in json.loads(pathlib.Path(geojson).read_text(encoding="utf-8"))["features"]:
        g = f["geometry"]
        poligonos = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        lats = [p[1] for pol in poligonos for anillo in pol for p in anillo]
        k = math.cos(math.radians((min(lats) + max(lats)) / 2))
        anillos = [[(p[0] * k, -p[1]) for p in pol[0]] for pol in poligonos]
        xs = [x for a in anillos for x, _ in a]
        ys = [y for a in anillos for _, y in a]
        x0, y0 = min(xs), min(ys)
        s = LADO / max(max(xs) - x0, max(ys) - y0)
        anillos = [[((x - x0) * s, (y - y0) * s) for x, y in a] for a in anillos]
        total = sum(_area(a) for a in anillos)
        partes = []
        for a in anillos:
            if _area(a) < max(1.2, total * 0.002):
                continue
            a2 = _simplificar(a, TOLERANCIA)
            if len(a2) >= 4:
                partes.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in a2[:-1]) + "Z")
        assert partes, f"la silueta de {f['properties']['codigo_indec']} quedó vacía"
        vw, vh = (max(xs) - x0) * s + 2 * MARGEN, (max(ys) - y0) * s + 2 * MARGEN
        esc = min(CAJA[0] / vw, CAJA[1] / vh)
        salida[f["properties"]["codigo_indec"]] = (
            f'<svg viewBox="{-MARGEN} {-MARGEN} {vw:.1f} {vh:.1f}" width="{round(vw * esc)}" height="{round(vh * esc)}" aria-hidden="true" '
            f'focusable="false"><path d="{"".join(partes)}"/></svg>')
    return salida


if __name__ == "__main__":
    import gzip
    sil = armar(pathlib.Path(__file__).resolve().parent.parent / "sitio" / "datos" / "provincias.geojson")
    todo = "".join(sil.values())
    print(f"{len(sil)} siluetas, {len(todo):,} caracteres, {len(gzip.compress(todo.encode(), 9)):,} comprimidos")
    for c, v in sorted(sil.items(), key=lambda x: -len(x[1])):
        print(c, len(v))
