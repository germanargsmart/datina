"""El mapa del mundo de la tarjeta de Rutas comerciales en el menú Temas (rediseño de los menús en cajas, elegido por el autor el 30 de
noviembre de 2026): un SVG fijo que arma 03 en cada armado y piden todas las páginas con su huella, sin JavaScript ni D3.

Los países salen del mapa del mundo de Rutas comerciales (scripts/lib/world-atlas-2.0.2-countries-50m.json, Natural Earth), proyectados con
Natural Earth I y simplificados al tamaño de la tarjeta. Las Malvinas y las Georgias del Sur van con la Argentina, como en rutas.js. Los
recorridos son los de sitio/datos/rutas.json (scripts/rutas_sitio.py): el camino principal de cada uno de los cinco países con más
exportaciones del último año, con su destino marcado. Devuelve los cuatro primeros con su parte, para el texto de la tarjeta."""
import json
import math
from collections import defaultdict

ANCHO, ALTO = 280, 170
# lo que se ve: de Alaska a Japón y de la Patagonia a Escandinavia
CAJA = (-130.0, 150.0, -56.0, 64.0)
ARG = {"032", "238", "239"}   # la Argentina, las Malvinas y las Georgias del Sur
ANTARTIDA = "010"


def _ne1(lon, lat):
    """Natural Earth I (la misma de d3.geoNaturalEarth1), en radianes"""
    l, p = math.radians(lon), math.radians(lat)
    p2 = p * p
    p4 = p2 * p2
    x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return x, y


def _escala():
    xs, ys = zip(*(_ne1(lon, lat) for lon in CAJA[:2] for lat in CAJA[2:]))
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    k = min((ANCHO - 8) / (x1 - x0), (ALTO - 8) / (y1 - y0))
    dx, dy = (ANCHO - k * (x1 - x0)) / 2, (ALTO - k * (y1 - y0)) / 2
    return lambda lon, lat: (dx + k * (_ne1(lon, lat)[0] - x0), dy + k * (y1 - _ne1(lon, lat)[1]))


def _arcos(topo):
    sx, sy = topo["transform"]["scale"]
    tx, ty = topo["transform"]["translate"]
    salida = []
    for arco in topo["arcs"]:
        x = y = 0
        pts = []
        for a, b in arco:
            x += a
            y += b
            pts.append((x * sx + tx, y * sy + ty))
        salida.append(pts)
    return salida


def _anillo(indices, arcos):
    pts = []
    for i in indices:
        tramo = arcos[i] if i >= 0 else arcos[~i][::-1]
        pts.extend(tramo if not pts else tramo[1:])
    return pts


def _camino(pts, pr, cerrar):
    """Proyecta, descarta los puntos a menos de 1,5 píxeles del anterior y las islas de menos de 2 píxeles, y escribe el camino en enteros"""
    sale = []
    pts = list(pts)
    for lon, lat in pts:
        x, y = pr(lon, lat)
        if not sale or abs(x - sale[-1][0]) + abs(y - sale[-1][1]) >= 1.5:
            sale.append((x, y))
    if cerrar and (len(sale) < 4 or max(x for x, _ in sale) - min(x for x, _ in sale) + max(y for _, y in sale) - min(y for _, y in sale) < 2):
        return ""
    # las tierras en píxeles enteros (pesan un tercio) y los recorridos, que son líneas finas, con un decimal
    fmt = (lambda v: f"{round(v)}") if cerrar else (lambda v: f"{v:.1f}")
    return "M" + "L".join(f"{fmt(x)},{fmt(y)}" for x, y in sale) + ("Z" if cerrar else "")


def armar(mundo_json, rutas_json, destino):
    topo = json.loads(mundo_json.read_text(encoding="utf-8"))
    arcos = _arcos(topo)
    pr = _escala()
    # los cinco países con más exportaciones del último año y el camino que más pesa de cada uno
    r = json.loads(rutas_json.read_text(encoding="utf-8"))
    total, por, lin = 0.0, defaultdict(float), defaultdict(lambda: defaultdict(float))
    for i, v in r["valores"][str(r["anio"])]:
        c = r["caminos"][i]
        total += v
        por[c[0]] += v
        if c[6]:
            lin[c[0]][c[6]] += v
    top = [k for k, _ in sorted(por.items(), key=lambda x: -x[1]) if k in lin][:5]
    # los cinco destinos se pintan con el amarillo del sol (1 de diciembre de 2026, pedido del autor: "más color a los mapas")
    destinos = {r["iso"][k] for k in top if k in r["iso"]}
    fuera = lambda pts: all(lon < CAJA[0] - 5 or lon > CAJA[1] + 5 or lat < CAJA[2] - 2 for lon, lat in pts)
    suelo, argentina, pintados = [], [], []
    for g in topo["objects"]["countries"]["geometries"]:
        if g.get("id") == ANTARTIDA or g["type"] not in ("Polygon", "MultiPolygon"):
            continue
        polis = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
        for pol in polis:
            pts = _anillo(pol[0], arcos)
            # los anillos que cruzan la línea de cambio de fecha (Rusia, Fiyi) o quedan fuera del recuadro no se dibujan
            if fuera(pts) or any(abs(a[0] - b[0]) > 180 for a, b in zip(pts, pts[1:])):
                continue
            d = _camino(pts, pr, True)
            if d:
                (argentina if g.get("id") in ARG else pintados if g.get("id") in destinos else suelo).append(d)
    rutas, puntos = [], []
    for k in top:
        linea = r["lineas"][max(lin[k].items(), key=lambda x: x[1])[0]]
        rutas.append(_camino(linea, pr, False))
        x, y = pr(*linea[-1])
        puntos.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6"/>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ANCHO} {ALTO}" width="{ANCHO}" height="{ALTO}">'
           # los colores de :root en datina.css: la tierra entre --celeste-suave-2 y --celeste, los destinos en --sol, la Argentina en --azul
           # y los recorridos en --azul-hondo
           f'<path fill="#B3D2EF" stroke="#EAF3FB" stroke-width=".4" d="{"".join(suelo)}"/>'
           f'<path fill="#F6B40E" stroke="#EAF3FB" stroke-width=".4" d="{"".join(pintados)}"/>'
           f'<path fill="#2C74B5" d="{"".join(argentina)}"/>'
           f'<path fill="none" stroke="#1F5E97" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="{"".join(rutas)}"/>'
           f'<g fill="#fff" stroke="#1F5E97" stroke-width="1.4">{"".join(puntos)}</g></svg>\n')
    destino.write_text(svg, encoding="utf-8", newline="\n")
    partes = [(k, r["paises"][k], 100 * por[k] / total) for k in top[:4]]
    return r["anio"], partes, f"{destino.name}: {len(suelo) + len(pintados)} tierras, {len(top)} recorridos y {len(destinos)} destinos pintados, {destino.stat().st_size // 1024} KB"
