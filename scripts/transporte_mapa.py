"""
El mapa de las rutas nacionales y de las vías de tren de Movilidad, y sus medidas (23 de diciembre de 2026, pedido del autor:
"primero armá la página de datina", con la investigación de rutas y trenes). Se corre una sola vez, o cuando cambien las capas.

Tres capas oficiales, sin clave:
- las rutas nacionales de Vialidad Nacional, en el servidor de mapas de la Secretaría de Transporte (sentido ascendente: cada ruta una sola vez)
- las líneas de transporte ferroviario del Instituto Geográfico Nacional (IGN), con su estado: activo, abandonado o desmantelado
- las provincias del IGN, para saber por dónde pasa cada una

Escribe:
- datos/manual/transporte/rutas_nacionales.csv: los kilómetros de cada ruta en cada provincia, en el orden en que la ruta las cruza por primera vez
- datos/manual/transporte/vias_provincias.csv: los kilómetros de vía de cada provincia por estado
- sitio/datos/transporte.topo.json: el trazado simplificado de las dos, para el mapa (03 no lo toca, como antartida.topo.json)
Las medidas salen del trazado entero, no del simplificado. Necesita Node (mapshaper con npx) y curl.
Uso: python scripts/transporte_mapa.py [--cache CARPETA]   (la carpeta, fuera del repositorio: con las capas ya bajadas no las vuelve a pedir)
"""
import argparse, bisect, collections, csv, json, math, pathlib, subprocess, sys, tempfile

RAIZ = pathlib.Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual" / "transporte"
SALIDA = RAIZ / "sitio" / "datos" / "transporte.topo.json"
IGN = "https://wms.ign.gob.ar/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&srsName=EPSG:4326&typeNames=ign:"
CAPAS = {
    "rutas_nacionales.json": "https://ide.transporte.gob.ar/geoserver/idera/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=idera:Rutas_Nacionales&outputFormat=application%2Fjson",
    "ign_vias.json": IGN + "lineas_de_transporte_ferroviario_AN010",
    "ign_provincias.json": IGN + "provincia",
}
# el campo "fun" de la capa de vías, según el catálogo de objetos del IGN
ESTADO = {2: "abandonada", 4: "desmantelada", 6: "activa"}
CORTO = {"02": "CABA", "94": "Tierra del Fuego"}
MAPSHAPER = "mapshaper@0.6.102"


def km(a, b):
    f1, f2 = math.radians(a[1]), math.radians(b[1])
    x = math.sin((f2 - f1) / 2) ** 2 + math.cos(f1) * math.cos(f2) * math.sin(math.radians(b[0] - a[0]) / 2) ** 2
    return 12742.018 * math.asin(math.sqrt(x))


def lineas(f):
    g = f["geometry"]
    return g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]


def en_provincia(provincias):
    """Una función que da el código de la provincia de un punto: cada contorno cortado en franjas de una centésima de grado."""
    franjas = {}
    for f in provincias:
        g, d = f["geometry"], collections.defaultdict(list)
        for poligono in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
            for anillo in poligono:
                for a, b in zip(anillo, anillo[1:]):
                    y0, y1 = sorted((a[1], b[1]))
                    if y1 < -56 or y0 == y1:  # el sector antártico no tiene rutas ni vías
                        continue
                    for k in range(math.ceil(y0 * 100 - .5), math.ceil(y1 * 100 - .5)):
                        d[k].append(a[0] + ((k + .5) / 100 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
        for k in d:
            d[k].sort()
        franjas[f["properties"]["in1"]] = d

    def donde(x, y):
        k = math.floor(y * 100)
        return next((c for c, d in franjas.items() if k in d and bisect.bisect(d[k], x) % 2), None)
    return donde


def escribir(nombre, cabeza, filas):
    MANUAL.mkdir(parents=True, exist_ok=True)
    with open(MANUAL / nombre, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(cabeza)
        w.writerows(filas)
    print(f"{nombre}: {len(filas)} filas")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--cache")
    cache = a.parse_args().cache
    with tempfile.TemporaryDirectory() as tmp:
        carpeta = pathlib.Path(cache or tmp)
        for archivo, url in CAPAS.items():
            if not (carpeta / archivo).exists():
                subprocess.run(["curl", "-sSf", "-m", "300", "-o", str(carpeta / archivo), url], check=True)
        capas = {k: json.loads((carpeta / k).read_text(encoding="utf-8"))["features"] for k in CAPAS}
    provincias = capas["ign_provincias.json"]
    assert len(provincias) == 24, "la capa de provincias no trae las 24"
    nombre = {f["properties"]["in1"]: CORTO.get(f["properties"]["in1"], f["properties"]["nam"]) for f in provincias}
    donde = en_provincia(provincias)

    # las rutas: las que tienen solo un número son las numeradas. Las demás son accesos (A001) y variantes (1V03)
    rutas = [f for f in capas["rutas_nacionales.json"] if f["properties"]["Sentido"] == "A"]
    codigo = lambda f: f["properties"]["RTN"].lstrip("0") if f["properties"]["RTN"].isdigit() else f["properties"]["RTN"]
    assert len({codigo(f) for f in rutas}) == len(rutas) >= 130, "cambió la forma de la capa de rutas nacionales"
    largo = {}
    for f in rutas:
        d = largo[codigo(f)] = {}  # en el orden en que la ruta cruza cada provincia
        for l in lineas(f):
            for p, q in zip(l, l[1:]):
                c = donde((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
                d[c] = d.get(c, 0) + km(p, q)
    afuera = sum(d.pop(None, 0) for d in largo.values())  # puntos sobre el límite de un país o en el agua
    total = sum(sum(d.values()) for d in largo.values())
    assert afuera < .005 * total, f"{afuera:.0f} km de rutas caen fuera de las provincias"
    orden = sorted(largo, key=lambda r: -sum(largo[r].values()))
    tipo = lambda r: "numerada" if r.isdigit() else "acceso" if r.startswith("A") else "variante"
    # menos de 1 km en una provincia es el borde del trazado, no un paso por ella, salvo en las rutas que son así de cortas
    escribir("rutas_nacionales.csv", ["ruta", "tipo", "orden", "codigo_indec", "territorio", "km"],
             [(r, tipo(r), i, c, nombre[c], round(v, 1)) for r in orden
              for i, (c, v) in enumerate([(c, v) for c, v in largo[r].items() if v >= 1 or len(largo[r]) == 1 or v >= .2 * sum(largo[r].values())], 1)])

    vias = capas["ign_vias.json"]
    assert {f["properties"]["fun"] for f in vias} <= set(ESTADO), "la capa de vías trae un estado nuevo"
    medida = collections.defaultdict(float)
    for f in vias:
        for l in lineas(f):
            for p, q in zip(l, l[1:]):
                medida[donde((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), ESTADO[f["properties"]["fun"]]] += km(p, q)
    afuera = sum(v for (c, _), v in medida.items() if c is None)
    assert afuera < .005 * sum(medida.values()), f"{afuera:.0f} km de vías caen fuera de las provincias"
    escribir("vias_provincias.csv", ["codigo_indec", "territorio", *(f"km_{e}s" for e in ESTADO.values())],
             [(c, nombre[c], *(round(medida[c, e], 1) for e in ESTADO.values())) for c in sorted(nombre)])

    with tempfile.TemporaryDirectory() as tmp:
        t = pathlib.Path(tmp)
        for n, rasgos in (("rutas", [({"r": codigo(f)}, f) for f in rutas]), ("vias", [({"e": ESTADO[f["properties"]["fun"]]}, f) for f in vias])):
            (t / f"{n}.json").write_text(json.dumps({"type": "FeatureCollection", "features": [
                {"type": "Feature", "properties": p, "geometry": f["geometry"]} for p, f in rasgos]}), encoding="utf-8")
        # 600 metros: el mapa entero se ve a unos 5 km por píxel
        subprocess.run(["npx", "--yes", MAPSHAPER, "-i", str(t / "rutas.json"), str(t / "vias.json"), "combine-files", "-simplify", "interval=600", "keep-shapes",
                        "-dissolve", "e", "target=vias", "-o", "format=topojson", "quantization=2e4", "target=rutas,vias", str(SALIDA)], check=True, shell=sys.platform == "win32")
    print(f"{SALIDA.name}: {SALIDA.stat().st_size // 1024} KB. Rutas: {len(rutas)}, {total:.0f} km. Vías: {sum(medida.values()):.0f} km")


if __name__ == "__main__":
    main()
