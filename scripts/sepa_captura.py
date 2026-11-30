"""
Captura de los precios de supermercados de SEPA (Precios Claros, Secretaría de Comercio Interior), desde el 29 de noviembre de 2026.
Plan y decisiones del autor: docs/roadmap/SEPA.md.

SEPA publica en datos.produccion.gob.ar siete ZIP, uno por día de la semana (sepa_lunes.zip ... sepa_domingo.zip, unos 320 MB cada uno),
y cada uno se pisa a los siete días: la historia que no se guarda se pierde. Este programa baja los siete, los lee y guarda de cada día
un resumen reducido, que scripts/sepa_local.py sube a una release de GitHub por semana (sepa-AAAA-Www). En el repositorio
no queda nada de esto: los ZIP se borran al terminar.

Qué guarda de cada día (fecha = la de la carpeta de adentro del ZIP):
- precios_<fecha>.parquet: un precio por producto, bandera (cadena) y jurisdicción: la mediana, el mínimo y el máximo de precio_lista
  entre las sucursales, la mediana de promo1 (promoción de alcance general) y cuántas sucursales lo informan. promo2 no se guarda:
  depende de tarjetas, medios de pago y tipo de cliente (Anexo II de la Res. 678/2020).
- productos_<fecha>.parquet: descripción, marca, presentación y unidad de referencia de cada producto de cada comercio.
- sucursales_<fecha>.parquet y comercios_<fecha>.parquet: las sucursales (con su jurisdicción y su ubicación) y las banderas.
- cobertura_<fecha>.json: cuántos comercios, sucursales y filas hubo, por jurisdicción, y lo que se descartó.

Cómo viene cada ZIP: una carpeta con la fecha y un ZIP por comercio (algunos vacíos), con comercio.csv, sucursales.csv y productos.csv
separados por "|", con BOM, una última línea "Última actualización: ..." y, a veces, saltos de línea dentro de un campo.

Uso:
  python scripts/sepa_captura.py --salida CARPETA [--ya FECHAS.txt] [--solo domingo] [--zip ARCHIVO.zip ...]
--ya: un archivo con las fechas ya guardadas (una por línea): esos días no se bajan ni se escriben.
--referencia: una carpeta con las coberturas de días anteriores, que entran en la mediana del control de filas.
--zip: lee ZIP de la computadora en lugar de bajarlos (lo usa scripts/prueba_sepa_captura.py).
Termina con 1 si algún día quedó sin guardar (trajo menos del 70% de las filas de la mediana de los días leídos, o no se pudo bajar).
"""
import argparse, csv, io, json, pathlib, re, statistics, sys, tempfile, time, traceback, urllib.error, urllib.request, zipfile

import pandas as pd

CKAN = "https://datos.produccion.gob.ar/api/3/action/package_show?id=sepa-precios"
DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
# el mismo que usa 01_descargar.py para los demás portales del Estado
AGENTE = {"User-Agent": "Mozilla/5.0 (argentina-en-datos)", "Accept": "*/*"}
MINIMO = 0.7  # un día con menos del 70% de las filas de la mediana no se guarda
REINTENTOS, ESPERA = 3, 30

# código ISO 3166-2 de cada provincia (como lo informa SEPA en sucursales_provincia) -> código INDEC de dos dígitos.
# scripts/prueba_sepa_captura.py lo controla contra maestro-provincias.xlsx del mismo conjunto, si está a mano
ISO_INDEC = {"AR-C": "02", "AR-B": "06", "AR-K": "10", "AR-X": "14", "AR-W": "18", "AR-H": "22", "AR-U": "26", "AR-E": "30",
             "AR-P": "34", "AR-Y": "38", "AR-L": "42", "AR-F": "46", "AR-M": "50", "AR-N": "54", "AR-Q": "58", "AR-R": "62",
             "AR-A": "66", "AR-J": "70", "AR-D": "74", "AR-Z": "78", "AR-S": "82", "AR-G": "86", "AR-T": "90", "AR-V": "94"}

# zona: solo en Buenos Aires (06), "gba" para los 24 partidos del Gran Buenos Aires y "resto" para los demás, porque el IPC del INDEC
# los pone en regiones distintas (GBA con CABA, el resto en Pampeana). Sale de la ubicación de la sucursal en el mapa de departamentos
# del sitio. Vacía en las demás jurisdicciones y en una sucursal de Buenos Aires sin ubicación que caiga en un partido
CLAVE = ["id_comercio", "id_bandera", "codigo_indec", "zona", "id_producto", "es_ean"]
DEPARTAMENTOS = pathlib.Path(__file__).resolve().parent.parent / "sitio" / "datos" / "departamentos.topo.json"
# los mismos 24 partidos que PARTIDOS_GBA de 02_procesar.py
PARTIDOS_GBA = ["Almirante Brown", "Avellaneda", "Berazategui", "Esteban Echeverría", "Ezeiza", "Florencio Varela", "General San Martín",
                "Hurlingham", "Ituzaingó", "José C. Paz", "La Matanza", "Lanús", "Lomas de Zamora", "Malvinas Argentinas", "Merlo", "Moreno",
                "Morón", "Quilmes", "San Fernando", "San Isidro", "San Miguel", "Tigre", "Tres de Febrero", "Vicente López"]
ALERTA_FILAS, ALERTA_PARTE = 1000, 0.5  # un comercio con 1000 filas o más que conserva menos de la mitad deja la corrida en rojo
COLS_PROD = ["id_comercio", "id_bandera", "id_sucursal", "id_producto", "productos_ean", "productos_descripcion",
             "productos_cantidad_presentacion", "productos_unidad_medida_presentacion", "productos_marca", "productos_precio_lista",
             "productos_cantidad_referencia", "productos_unidad_medida_referencia", "productos_precio_unitario_promo1"]
COLS_SUC = ["id_comercio", "id_bandera", "id_sucursal", "sucursales_nombre", "sucursales_tipo", "sucursales_latitud",
            "sucursales_longitud", "sucursales_localidad", "sucursales_provincia"]
COLS_COM = ["id_comercio", "id_bandera", "comercio_cuit", "comercio_razon_social", "comercio_bandera_nombre",
            "comercio_ultima_actualizacion"]
FECHA = re.compile(r"(\d{4}-\d{2}-\d{2})")
HORA = re.compile(r"_(\d{4}-\d{2}-\d{2})_(\d{2}-\d{2}-\d{2})\.zip$")
SEGUIDA = re.compile(r"\n(?!\d+\|)")  # un salto de línea que no empieza una fila (id_comercio|...) es de adentro de un campo


def texto_limpio(b):
    """El CSV como texto: sin BOM, sin la línea final de "Última actualización" y con cada fila en una sola línea.
    Devuelve (encabezado, cuerpo, filas_crudas)."""
    try:
        t = b.decode("utf-8")
    except UnicodeDecodeError:
        t = b.decode("cp1252", errors="replace")
    t = t.lstrip("﻿").replace("\r\n", "\n").replace("\r", "\n")
    i = t.rfind("ltima actualizaci")
    if i != -1:
        t = t[:max(t.rfind("\n", 0, i), 0)]
    enc, _, cuerpo = t.partition("\n")
    cuerpo = SEGUIDA.sub("", "\n" + cuerpo).strip("\n")
    return enc.strip(), cuerpo, (cuerpo.count("\n") + 1 if cuerpo else 0)


def leer_csv(b, columnas):
    enc, cuerpo, crudas = texto_limpio(b)
    nombres = [c.strip().lstrip("﻿") for c in enc.split("|")]
    if not cuerpo:
        return pd.DataFrame(columns=columnas), 0
    # una fila con un "|" de más o de menos (una descripción con una barra) correría las columnas: no entra
    separadores = len(nombres) - 1
    cuerpo = "\n".join(f for f in cuerpo.split("\n") if f.count("|") == separadores)
    d = pd.read_csv(io.StringIO(cuerpo), sep="|", header=None, names=nombres, dtype=str, keep_default_na=False,
                    quoting=csv.QUOTE_NONE, usecols=lambda c: c in columnas, engine="c")
    for c in columnas:
        if c not in d.columns:
            d[c] = ""
    return d[columnas].apply(lambda s: s.str.strip()), crudas


def numero(s):
    return pd.to_numeric(s.str.replace(",", ".", regex=False), errors="coerce")


def leer_interno(datos):
    """Lee el ZIP de un comercio. Devuelve (comercios, sucursales, productos, filas_crudas) o None si viene vacío o roto."""
    try:
        z = zipfile.ZipFile(io.BytesIO(datos))
    except zipfile.BadZipFile:
        return None
    archivos = {pathlib.PurePosixPath(i.filename).name.lower(): i for i in z.infolist() if not i.is_dir()}
    if "productos.csv" not in archivos or "sucursales.csv" not in archivos:
        return None
    com, _ = leer_csv(z.read(archivos["comercio.csv"]), COLS_COM) if "comercio.csv" in archivos else (pd.DataFrame(columns=COLS_COM), 0)
    suc, _ = leer_csv(z.read(archivos["sucursales.csv"]), COLS_SUC)
    prod, crudas = leer_csv(z.read(archivos["productos.csv"]), COLS_PROD)
    return com, suc, prod, crudas


def contar_interno(datos):
    try:
        z = zipfile.ZipFile(io.BytesIO(datos))
    except zipfile.BadZipFile:
        return 0
    i = next((i for i in z.infolist() if pathlib.PurePosixPath(i.filename).name.lower() == "productos.csv"), None)
    return texto_limpio(z.read(i))[2] if i else 0


def cargar_departamentos(ruta=DEPARTAMENTOS):
    """Los departamentos del mapa del sitio (TopoJSON), por jurisdicción: {prov: [(id, nombre, caja, anillos)]}."""
    t = json.loads(pathlib.Path(ruta).read_text(encoding="utf-8"))
    (sx, sy), (tx, ty) = t["transform"]["scale"], t["transform"]["translate"]
    arcos = []
    for arco in t["arcs"]:
        x = y = 0
        puntos = []
        for dx, dy in arco:
            x, y = x + dx, y + dy
            puntos.append((x * sx + tx, y * sy + ty))
        arcos.append(puntos)

    def anillo(indices):
        puntos = []
        for i in indices:
            a = arcos[i] if i >= 0 else arcos[~i][::-1]
            puntos.extend(a if not puntos else a[1:])
        return puntos

    salida = {}
    for g in next(iter(t["objects"].values()))["geometries"]:
        if g.get("type") not in ("Polygon", "MultiPolygon"):
            continue
        poligonos = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
        anillos = [anillo(r) for pol in poligonos for r in pol]
        xs = [x for a in anillos for x, _ in a]
        ys = [y for a in anillos for _, y in a]
        pr = g["properties"]
        salida.setdefault(pr["prov"], []).append((pr["id"], pr["nombre"], (min(xs), min(ys), max(xs), max(ys)), anillos))
    return salida


def adentro(x, y, anillos):
    """Par e impar sobre todos los anillos: adentro del borde y fuera de los huecos."""
    dentro = False
    for a in anillos:
        for (x1, y1), (x2, y2) in zip(a, a[1:] + a[:1]):
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                dentro = not dentro
    return dentro


def departamento(deptos, prov, lat, lon):
    """El departamento de la jurisdicción que contiene el punto, o "" si no cae en ninguno (o no tiene ubicación)."""
    if not (lat == lat and lon == lon) or (lat == 0 and lon == 0):
        return ""
    for id_, _, (x0, y0, x1, y1), anillos in deptos.get(prov, []):
        if x0 <= lon <= x1 and y0 <= lat <= y1 and adentro(lon, lat, anillos):
            return id_
    return ""


def ids_gba(deptos):
    nombres = {n: i for i, n, _, _ in deptos.get("06", [])}
    faltan = [n for n in PARTIDOS_GBA if n not in nombres]
    if faltan:
        raise SystemExit(f"El mapa de departamentos no tiene estos partidos del Gran Buenos Aires: {faltan}")
    return {nombres[n] for n in PARTIDOS_GBA}


def _sin_tildes(t):
    return str(t).strip().lower().translate(str.maketrans("áéíóúü", "aeiouu"))


# la provincia escrita con su nombre en lugar del código ISO (pasa: "Buenos Aires"). Los nombres, de maestro-provincias.xlsx
NOMBRE_INDEC = {_sin_tildes(n): c for n, c in {
    "CABA": "02", "Ciudad Autónoma de Buenos Aires": "02", "Capital Federal": "02", "Buenos Aires": "06", "Catamarca": "10",
    "Córdoba": "14", "Corrientes": "18", "Chaco": "22", "Chubut": "26", "Entre Ríos": "30", "Formosa": "34", "Jujuy": "38",
    "La Pampa": "42", "La Rioja": "46", "Mendoza": "50", "Misiones": "54", "Neuquén": "58", "Río Negro": "62", "Salta": "66",
    "San Juan": "70", "San Luis": "74", "Santa Cruz": "78", "Santa Fe": "82", "Santiago del Estero": "86", "Tucumán": "90",
    "Tierra del Fuego": "94"}.items()}
GEOREF = "https://apis.datos.gob.ar/georef/api/ubicacion"
LOTE_GEOREF = 1000
CERCA_KM = 10  # el mapa del sitio está simplificado (la costa puede quedar a más de 5 km). Un punto que no cae en ningún departamento (en el río, en la costa) va al más cercano si está a menos de esto


def _km(lat, lon, a, b):
    """Distancia aproximada en km del punto al segmento a-b (coordenadas en grados, lon y lat)."""
    import math
    k = math.cos(math.radians(lat))
    px, py = lon * k, lat
    ax, ay, bx, by = a[0] * k, a[1], b[0] * k, b[1]
    dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy) * 111.2


def cercano(deptos, prov, lat, lon, km=CERCA_KM):
    """El departamento de la jurisdicción más cercano al punto, si está a menos de km, o ""."""
    margen = km / 80
    mejor, dist = "", km
    for id_, _, (x0, y0, x1, y1), anillos in deptos.get(prov, []):
        if not (x0 - margen <= lon <= x1 + margen and y0 - margen <= lat <= y1 + margen):
            continue
        for a in anillos:
            for p1, p2 in zip(a, a[1:] + a[:1]):
                d = _km(lat, lon, p1, p2)
                if d < dist:
                    mejor, dist = id_, d
    return mejor


class Ubicador:
    """Dónde está cada sucursal: la provincia y el departamento de su latitud y su longitud, según Georef (con los límites completos
    del IGN), guardados en un archivo para no volver a preguntar. Sin Georef, con el mapa simplificado del sitio."""

    def __init__(self, deptos, archivo=None, red=True):
        self.deptos, self.archivo, self.red = deptos, archivo, red
        self.cache = json.loads(archivo.read_text(encoding="utf-8")) if archivo and archivo.exists() else {}
        self.consultas = 0

    @staticmethod
    def clave(lat, lon):
        return f"{lat:.6f},{lon:.6f}"

    def preparar(self, puntos):
        """Pregunta a Georef por los puntos que no están en el archivo."""
        faltan = sorted({self.clave(la, lo) for la, lo in puntos if la == la and lo == lo and not (la == 0 and lo == 0)} - set(self.cache))
        if not faltan or not self.red:
            return
        for i in range(0, len(faltan), LOTE_GEOREF):
            lote = faltan[i:i + LOTE_GEOREF]
            cuerpo = json.dumps({"ubicaciones": [{"lat": float(k.split(",")[0]), "lon": float(k.split(",")[1]), "aplanar": True,
                                                  "campos": "provincia.id,departamento.id"} for k in lote]}).encode()
            for intento in range(4):  # Georef contesta 429 si se le pide mucho seguido
                try:
                    req = urllib.request.Request(GEOREF, data=cuerpo, headers={**AGENTE, "Content-Type": "application/json"})
                    with urllib.request.urlopen(req, timeout=120) as r:
                        resultados = json.load(r)["resultados"]
                    break
                except Exception as e:  # noqa: BLE001
                    print(f"  Georef, intento {intento + 1}: {e}")
                    resultados = None
                    time.sleep(10 * (intento + 1))
            if resultados is None:
                print("  Georef no contestó: esas sucursales se ubican con el mapa del sitio y se vuelve a preguntar la próxima vez")
                return
            for k, r in zip(lote, resultados):
                u = r.get("ubicacion") or {}
                self.cache[k] = [u.get("provincia_id") or "", u.get("departamento_id") or ""]
            self.consultas += len(lote)
            time.sleep(1)
        if self.archivo:
            self.archivo.write_text(json.dumps(self.cache, sort_keys=True, separators=(",", ":")), encoding="utf-8")

    def donde(self, prov_informada, lat, lon):
        """(provincia, departamento, cómo): Georef, o el mapa del sitio dentro de la provincia informada, o nada."""
        if not (lat == lat and lon == lon) or (lat == 0 and lon == 0):
            return prov_informada, "", "sin_ubicacion"
        prov, depto = self.cache.get(self.clave(lat, lon), ["", ""])
        if prov and depto:
            return prov, depto, "georef"
        if prov_informada:
            d = departamento(self.deptos, prov_informada, lat, lon) or cercano(self.deptos, prov_informada, lat, lon)
            return prov_informada, d, "mapa" if d else "fuera"
        return prov or "", "", "fuera"


def ubicar(suc, ubicador, gba):
    """Suma a las sucursales su código INDEC, su departamento y, en Buenos Aires, su zona.
    La provincia es la de su ubicación cuando se la conoce (las cadenas a veces informan otra, o ninguna), y si no, la informada."""
    suc = suc.assign(sucursales_latitud=numero(suc.sucursales_latitud), sucursales_longitud=numero(suc.sucursales_longitud))
    informada = suc.sucursales_provincia.str.upper().map(ISO_INDEC)
    informada = informada.fillna(suc.sucursales_provincia.map(lambda t: NOMBRE_INDEC.get(_sin_tildes(t), ""))).fillna("")
    ubicador.preparar(zip(suc.sucursales_latitud, suc.sucursales_longitud))
    donde = [ubicador.donde(p, la, lo) for p, la, lo in zip(informada, suc.sucursales_latitud, suc.sucursales_longitud)]
    suc["provincia_informada"] = informada
    suc["codigo_indec"] = [d[0] for d in donde]
    suc["codigo_depto"] = [d[1] for d in donde]
    suc["ubicada_con"] = [d[2] for d in donde]
    suc["zona"] = ""
    ba = suc.codigo_indec.eq("06") & suc.codigo_depto.ne("")
    suc.loc[ba, "zona"] = suc.loc[ba, "codigo_depto"].map(lambda d: "gba" if d in gba else "resto")
    return suc


def resumir(suc, prod):
    """Un precio por producto, bandera, jurisdicción y zona. Devuelve (precios, productos, descartadas, por sucursal)."""
    p = prod.merge(suc[["id_comercio", "id_bandera", "id_sucursal", "codigo_indec", "zona"]].drop_duplicates(["id_comercio", "id_bandera", "id_sucursal"]),
                   on=["id_comercio", "id_bandera", "id_sucursal"], how="left")
    p["codigo_indec"] = p.codigo_indec.fillna("")
    p["zona"] = p.zona.fillna("")
    p["precio_lista"] = numero(p.productos_precio_lista)
    p["promo1"] = numero(p.productos_precio_unitario_promo1)
    p["es_ean"] = p.productos_ean.eq("1")
    ok = p.precio_lista.gt(0) & p.codigo_indec.ne("") & p.id_producto.ne("")
    descartadas = int((~ok).sum())
    p = p[ok].copy()
    p.loc[~p.promo1.gt(0), "promo1"] = float("nan")
    g = p.groupby(CLAVE, sort=False)
    precios = g.agg(precio_lista=("precio_lista", "median"), precio_lista_min=("precio_lista", "min"),
                    precio_lista_max=("precio_lista", "max"), promo1=("promo1", "median"), sucursales_promo1=("promo1", "count"),
                    sucursales=("id_sucursal", "nunique")).reset_index()
    productos = (p.drop_duplicates(["id_comercio", "id_producto"])
                 [["id_comercio", "id_producto", "es_ean", "productos_descripcion", "productos_marca", "productos_cantidad_presentacion",
                   "productos_unidad_medida_presentacion", "productos_cantidad_referencia", "productos_unidad_medida_referencia"]]
                 .rename(columns=lambda c: c.removeprefix("productos_")))
    por_sucursal = p[["id_comercio", "id_bandera", "id_sucursal", "id_producto", "precio_lista", "promo1"]]
    return precios, productos, descartadas, por_sucursal


def orden_archivo(info):
    """Para elegir entre dos archivos del mismo comercio el mismo día: vale el de hora más tarde (y, a igual hora, el último nombre)."""
    m = HORA.search(info.filename)
    return ((m.group(1), m.group(2)) if m else ("", ""), info.filename)


def fecha_de(ruta):
    with zipfile.ZipFile(ruta) as z:
        fechas = {m.group(1) for i in z.infolist() if (m := FECHA.match(i.filename))}
    if len(fechas) != 1:
        raise ValueError(f"{ruta.name}: se esperaba una carpeta con una fecha y hay {sorted(fechas) or 'ninguna'}")
    return fechas.pop()


def leer_dia(ruta, ubicador, gba, por_sucursal=False):
    """Lee el ZIP de un día. Devuelve un dict con la fecha, las filas crudas, las tablas y la cobertura.
    por_sucursal: devolver también la tabla por sucursal (un precio por producto y sucursal), que no se sube: queda en la computadora
    para poder rehacer el resumen si cambia cómo se ubican las sucursales."""
    fecha = fecha_de(ruta)
    z = zipfile.ZipFile(ruta)
    internos = sorted((i for i in z.infolist() if i.filename.lower().endswith(".zip")), key=orden_archivo)
    vacios = sum(1 for i in internos if i.file_size == 0)
    precios, productos, sucursales, comercios, sueltos = [], [], [], [], []
    filas = descartadas = rotos = 0
    por_archivo, alertas = {}, []
    for orden, info in enumerate(internos):
        if not info.file_size:
            continue
        nombre = pathlib.PurePosixPath(info.filename).name
        leido = leer_interno(z.read(info))
        if leido is None:
            rotos += 1
            por_archivo[nombre] = {"roto": True}
            continue
        com, suc, prod, crudas = leido
        filas += crudas
        suc = ubicar(suc, ubicador, gba)
        pr, pd_, desc, ps = resumir(suc, prod)
        validas = len(prod) - desc
        descartadas += desc + (crudas - len(prod))
        ids = sorted(set(com.id_comercio) | set(suc.id_comercio))
        por_archivo[nombre] = {"comercio": ",".join(ids), "bandera": " / ".join(sorted(set(com.comercio_bandera_nombre))),
                               "filas": crudas, "validas": validas, "precios": int(len(pr)),
                               "sucursales": int(len(suc)), "sucursales_sin_ubicar": int((suc.codigo_indec.eq("06") & suc.zona.eq("")).sum())}
        if crudas >= ALERTA_FILAS and validas < ALERTA_PARTE * crudas:
            alertas.append(f"{nombre}: conserva {validas:,} de {crudas:,} filas")
        # si un comercio aparece en dos archivos del mismo día, vale el último en orden_archivo: orden lo recuerda
        precios.append(pr.assign(_orden=orden))
        productos.append(pd_.assign(_orden=orden))
        sucursales.append(suc.assign(_orden=orden))
        comercios.append(com.assign(_orden=orden))
        if por_sucursal:
            sueltos.append(ps.assign(_orden=orden))
    z.close()

    def unir(partes, clave):
        if not partes:
            return pd.DataFrame()
        d = pd.concat(partes, ignore_index=True).sort_values("_orden", kind="stable")
        return d.drop_duplicates(clave, keep="last").drop(columns="_orden").sort_values(clave, kind="stable").reset_index(drop=True)

    repetidos = []
    if comercios:
        todos = pd.concat(comercios, ignore_index=True)
        veces = todos.groupby(["id_comercio", "id_bandera"])._orden.nunique()
        repetidos = sorted(f"{c}-{b}" for (c, b), n in veces.items() if n > 1)
    precios = unir(precios, CLAVE)
    productos = unir(productos, ["id_comercio", "id_producto"])
    sucursales = unir(sucursales, ["id_comercio", "id_bandera", "id_sucursal"])
    comercios = unir(comercios, ["id_comercio", "id_bandera"])
    tabla_sucursal = unir(sueltos, ["id_comercio", "id_bandera", "id_sucursal", "id_producto"]) if por_sucursal and sueltos else None
    del sueltos
    por_prov = {}
    if len(sucursales):
        for cod, s in sucursales[sucursales.codigo_indec.ne("")].groupby("codigo_indec"):
            por_prov[cod] = {"sucursales": int(len(s)), "comercios": int(s.id_comercio.nunique()),
                             "banderas": int(s[["id_comercio", "id_bandera"]].drop_duplicates().shape[0]),
                             "precios": int(precios.codigo_indec.eq(cod).sum()) if len(precios) else 0}
        ba = sucursales[sucursales.codigo_indec.eq("06")]
        if len(ba):
            por_prov["06"]["sucursales_por_zona"] = {z or "sin_ubicar": int(n) for z, n in ba.zona.value_counts().items()}
    sin_prov = sorted(set(sucursales.sucursales_provincia[sucursales.codigo_indec.eq("")])) if len(sucursales) else []
    cobertura = {"fecha": fecha, "archivo": ruta.name, "zips_internos": len(internos), "zips_vacios": vacios, "zips_rotos": rotos,
                 "comercios": int(comercios.id_comercio.nunique()) if len(comercios) else 0,
                 "banderas": int(len(comercios)), "sucursales": int(len(sucursales)),
                 "filas_productos": filas, "filas_descartadas": descartadas, "precios": int(len(precios)),
                 "productos_ean": int(precios.es_ean.sum()) if len(precios) else 0,
                 "provincias_sin_codigo": sin_prov, "comercios_repetidos": repetidos, "alertas": alertas,
                 "por_jurisdiccion": por_prov, "por_archivo": por_archivo}
    if len(sucursales):
        cobertura["sucursales_ubicadas_con"] = {k: int(v) for k, v in sucursales.ubicada_con.value_counts().sort_index().items()}
        otra = sucursales[sucursales.provincia_informada.ne("") & sucursales.codigo_indec.ne(sucursales.provincia_informada)]
        cobertura["provincia_por_ubicacion"] = int(len(otra))
        cobertura["provincia_sin_informar_ubicada"] = int((sucursales.provincia_informada.eq("") & sucursales.codigo_indec.ne("")).sum())
    return {"fecha": fecha, "filas": filas, "precios": precios, "productos": productos, "sucursales": sucursales,
            "comercios": comercios, "cobertura": cobertura, "por_sucursal": tabla_sucursal}


def recursos():
    """Los siete ZIP de SEPA según la API del portal: [(dia, url, bytes, fecha)]. La fecha sale de la descripción de cada uno
    ("2026-11-23"): sirve para no bajar un día ya guardado, y después se controla contra la carpeta de adentro del ZIP."""
    try:
        with urllib.request.urlopen(urllib.request.Request(CKAN, headers=AGENTE), timeout=60) as r:
            paquete = json.load(r)["result"]
    except urllib.error.HTTPError as e:
        # quién contesta y con qué, para saber si el portal frena por la dirección de la máquina o por el pedido
        print(f"El portal contestó {e.code} a {CKAN}")
        for k in ("Server", "Via", "X-Cache", "CF-RAY", "X-Iinfo", "Content-Type"):
            if e.headers.get(k):
                print(f"  {k}: {e.headers[k]}")
        print("  " + e.read(400).decode("utf-8", "replace").replace("\n", " "))
        raise
    sin_tilde = str.maketrans("áéíóú", "aeiou")
    salida = []
    for rec in paquete["resources"]:
        dia = rec.get("name", "").strip().lower().translate(sin_tilde)
        if dia in DIAS and rec.get("url", "").lower().endswith(".zip"):
            m = FECHA.search(rec.get("description") or "")
            salida.append((dia, rec["url"], int(rec.get("size") or 0), m.group(1) if m else None))
    faltan = set(DIAS) - {r[0] for r in salida}
    if faltan:
        print(f"Aviso: el portal no tiene los días {sorted(faltan)}")
    return sorted(salida, key=lambda r: DIAS.index(r[0]))


def bajar(url, destino, tam):
    for intento in range(1, REINTENTOS + 1):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=300) as r, open(destino, "wb") as f:
                while bloque := r.read(1 << 20):
                    f.write(bloque)
            if tam and destino.stat().st_size != tam:
                raise OSError(f"bajó {destino.stat().st_size} bytes y el portal dice {tam}")
            return True
        except OSError as e:
            print(f"  intento {intento} de {REINTENTOS}: {e}")
            if intento < REINTENTOS:
                time.sleep(ESPERA)
    return False


ARCHIVOS = ["precios", "productos", "sucursales", "comercios"]


def escribir(dia, salida):
    """Escribe el día en una carpeta aparte y la mueve al final: un día a medio escribir no queda en la salida."""
    f = dia["fecha"]
    parcial = salida / f".parcial_{f}"
    parcial.mkdir(exist_ok=True)
    for nombre in ARCHIVOS:
        dia[nombre].to_parquet(parcial / f"{nombre}_{f}.parquet", index=False, compression="zstd")
    if dia.get("por_sucursal") is not None:
        dia["por_sucursal"].to_parquet(parcial / f"por_sucursal_{f}.parquet", index=False, compression="zstd")
    with open(parcial / f"cobertura_{f}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(dia["cobertura"], fh, ensure_ascii=False, indent=1, sort_keys=True)
        fh.write("\n")
    for archivo in parcial.iterdir():
        archivo.replace(salida / archivo.name)
    parcial.rmdir()
    escritos = [salida / f"{n}_{f}.parquet" for n in ARCHIVOS] + [salida / f"cobertura_{f}.json"]
    return escritos + ([salida / f"por_sucursal_{f}.parquet"] if dia.get("por_sucursal") is not None else [])


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--salida", required=True, type=pathlib.Path)
    ap.add_argument("--ya", type=pathlib.Path, help="fechas ya guardadas, una por línea")
    ap.add_argument("--solo", action="append", choices=DIAS, help="solo estos días (para probar)")
    ap.add_argument("--zip", action="append", type=pathlib.Path, help="ZIP de la computadora en lugar de bajarlos")
    ap.add_argument("--por-sucursal", action="store_true", help="guardar también la tabla por sucursal (no se sube)")
    ap.add_argument("--ubicaciones", type=pathlib.Path, help="archivo donde guardar lo que contesta Georef de cada sucursal")
    ap.add_argument("--sin-georef", action="store_true", help="ubicar las sucursales solo con el mapa del sitio (sin red)")
    ap.add_argument("--referencia", type=pathlib.Path, help="carpeta con coberturas de días anteriores, para el control de filas")
    a = ap.parse_args(argv)
    a.salida.mkdir(parents=True, exist_ok=True)
    ya = set(a.ya.read_text(encoding="utf-8").split()) if a.ya and a.ya.exists() else set()
    deptos = cargar_departamentos()
    gba = ids_gba(deptos)
    ubicador = Ubicador(deptos, a.ubicaciones, red=not a.sin_georef)
    leidos, fallas, alertas = [], [], []
    with tempfile.TemporaryDirectory(prefix="sepa_") as tmp:
        fuentes = [(p.stem, p, None, None) for p in a.zip] if a.zip else [r for r in recursos() if not a.solo or r[0] in a.solo]
        for nombre, origen, tam, fecha_portal in fuentes:
            print(f"{nombre}:", flush=True)
            if fecha_portal in ya:
                print(f"  {fecha_portal}: ya guardado, no se baja", flush=True)
                continue
            ruta = origen if isinstance(origen, pathlib.Path) else pathlib.Path(tmp) / f"sepa_{nombre}.zip"
            # cada día por separado: un día que no se puede bajar o leer no frena a los demás
            try:
                if not isinstance(origen, pathlib.Path) and not bajar(origen, ruta, tam):
                    fallas.append(f"{nombre}: no se pudo bajar")
                    continue
                fecha = fecha_de(ruta)
                if fecha_portal and fecha != fecha_portal:
                    print(f"  Aviso: el portal dice {fecha_portal} y la carpeta del ZIP, {fecha}: vale la carpeta")
                if fecha in ya:
                    print(f"  {fecha}: ya guardado", flush=True)
                    continue
                t0 = time.time()
                dia = leer_dia(ruta, ubicador, gba, por_sucursal=a.por_sucursal)
                archivos = escribir(dia, a.salida)
                cob = dia["cobertura"]
                leidos.append({"nombre": nombre, "fecha": fecha, "filas": dia["filas"], "archivos": archivos})
                alertas += [f"{fecha}: {x}" for x in cob["alertas"]]
                peso = sum(p.stat().st_size for p in archivos)
                print(f"  {fecha}: {dia['filas']:,} filas, {cob['precios']:,} precios, {cob['comercios']} comercios, "
                      f"{cob['sucursales']:,} sucursales, {peso / 1e6:.1f} MB"
                      + f", ubicadas: {cob.get('sucursales_ubicadas_con', {})}"
                      + f" en {time.time() - t0:.0f} s", flush=True)
                del dia
            except Exception as e:  # noqa: BLE001 (cualquier error de un día queda anotado y la corrida sigue)
                traceback.print_exc()
                fallas.append(f"{nombre}: {type(e).__name__}: {e}")
            finally:
                if ruta.parent == pathlib.Path(tmp) and ruta.exists():
                    ruta.unlink()
    fechas = [d["fecha"] for d in leidos]
    repetidas = {f for f in fechas if fechas.count(f) > 1}
    if repetidas:
        fallas.append(f"dos archivos con la misma fecha: {sorted(repetidas)}")
    # la mediana de las filas de los días leídos y de los últimos 14 ya guardados (si hay una carpeta de referencia)
    previas = []
    if a.referencia and a.referencia.exists():
        for f in sorted(a.referencia.glob("cobertura_*.json"))[-14:]:
            c = json.loads(f.read_text(encoding="utf-8"))
            if c["fecha"] not in fechas:
                previas.append(c["filas_productos"])
    cuentas = [d["filas"] for d in leidos] + previas
    mediana = statistics.median(cuentas) if len(cuentas) > 1 else 0
    escritos = []
    for d in leidos:
        if not d["archivos"]:
            continue
        corto = mediana and d["filas"] < MINIMO * mediana
        if corto:
            fallas.append(f"{d['fecha']} ({d['nombre']}): {d['filas']:,} filas, menos del {MINIMO:.0%} de la mediana ({mediana:,.0f})")
        if corto or d["fecha"] in repetidas:
            for p in d["archivos"]:
                p.unlink(missing_ok=True)
            continue
        escritos.append(d["fecha"])
    print(f"\nEscritos: {', '.join(escritos) or 'ninguno'}")
    for f in fallas:
        print(f"Sin guardar: {f}")
    for x in alertas:
        print(f"Alerta (guardado igual): {x}")
    return 1 if fallas or alertas else 0


if __name__ == "__main__":
    sys.exit(main())
