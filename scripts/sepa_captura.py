"""
Captura de los precios de supermercados de SEPA (Precios Claros, Secretaría de Comercio Interior), desde el 29 de noviembre de 2026.
Plan y decisiones del autor: docs/roadmap/SEPA.md.

SEPA publica en datos.produccion.gob.ar siete ZIP, uno por día de la semana (sepa_lunes.zip ... sepa_domingo.zip, unos 320 MB cada uno),
y cada uno se pisa a los siete días: la historia que no se guarda se pierde. Este programa baja los siete, los lee y guarda de cada día
un resumen reducido, que el flujo .github/workflows/sepa.yml sube a una release de GitHub por semana (sepa-AAAA-Www). En el repositorio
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
--ya: un archivo con las fechas ya guardadas (una por línea): esos días se cuentan, para el control de filas, pero no se escriben.
--zip: lee ZIP de la computadora en lugar de bajarlos (lo usa scripts/prueba_sepa_captura.py).
Termina con 1 si algún día quedó sin guardar (trajo menos del 70% de las filas de la mediana de los días leídos, o no se pudo bajar).
"""
import argparse, csv, io, json, pathlib, re, statistics, sys, tempfile, time, urllib.request, zipfile

import pandas as pd

CKAN = "https://datos.produccion.gob.ar/api/3/action/package_show?id=sepa-precios"
DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
AGENTE = {"User-Agent": "datina-sepa/1.0 (datos abiertos)"}
MINIMO = 0.7  # un día con menos del 70% de las filas de la mediana no se guarda
REINTENTOS, ESPERA = 3, 30

# código ISO 3166-2 de cada provincia (como lo informa SEPA en sucursales_provincia) -> código INDEC de dos dígitos.
# scripts/prueba_sepa_captura.py lo controla contra maestro-provincias.xlsx del mismo conjunto, si está a mano
ISO_INDEC = {"AR-C": "02", "AR-B": "06", "AR-K": "10", "AR-X": "14", "AR-W": "18", "AR-H": "22", "AR-U": "26", "AR-E": "30",
             "AR-P": "34", "AR-Y": "38", "AR-L": "42", "AR-F": "46", "AR-M": "50", "AR-N": "54", "AR-Q": "58", "AR-R": "62",
             "AR-A": "66", "AR-J": "70", "AR-D": "74", "AR-Z": "78", "AR-S": "82", "AR-G": "86", "AR-T": "90", "AR-V": "94"}

CLAVE = ["id_comercio", "id_bandera", "codigo_indec", "id_producto", "es_ean"]
COLS_PROD = ["id_comercio", "id_bandera", "id_sucursal", "id_producto", "productos_ean", "productos_descripcion",
             "productos_cantidad_presentacion", "productos_unidad_medida_presentacion", "productos_marca", "productos_precio_lista",
             "productos_cantidad_referencia", "productos_unidad_medida_referencia", "productos_precio_unitario_promo1"]
COLS_SUC = ["id_comercio", "id_bandera", "id_sucursal", "sucursales_nombre", "sucursales_tipo", "sucursales_latitud",
            "sucursales_longitud", "sucursales_localidad", "sucursales_provincia"]
COLS_COM = ["id_comercio", "id_bandera", "comercio_cuit", "comercio_razon_social", "comercio_bandera_nombre",
            "comercio_ultima_actualizacion"]
FECHA = re.compile(r"(\d{4}-\d{2}-\d{2})")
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


def resumir(suc, prod):
    """Un precio por producto, bandera y jurisdicción. Devuelve (precios, productos, descartadas)."""
    suc = suc.assign(codigo_indec=suc.sucursales_provincia.str.upper().map(ISO_INDEC).fillna(""))
    p = prod.merge(suc[["id_comercio", "id_bandera", "id_sucursal", "codigo_indec"]].drop_duplicates(["id_comercio", "id_bandera", "id_sucursal"]),
                   on=["id_comercio", "id_bandera", "id_sucursal"], how="left")
    p["codigo_indec"] = p.codigo_indec.fillna("")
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
    return precios, productos, descartadas


def leer_dia(ruta, solo_contar=False):
    """Lee el ZIP de un día. Devuelve un dict con la fecha, las filas crudas y, si no es solo_contar, las tablas y la cobertura."""
    z = zipfile.ZipFile(ruta)
    fechas = {m.group(1) for i in z.infolist() if (m := FECHA.match(i.filename))}
    if len(fechas) != 1:
        raise SystemExit(f"{ruta.name}: se esperaba una carpeta con una fecha y hay {sorted(fechas) or 'ninguna'}")
    fecha = fechas.pop()
    internos = sorted((i for i in z.infolist() if i.filename.lower().endswith(".zip")), key=lambda i: i.filename)
    vacios = sum(1 for i in internos if i.file_size == 0)
    if solo_contar:
        return {"fecha": fecha, "filas": sum(contar_interno(z.read(i)) for i in internos if i.file_size)}
    precios, productos, sucursales, comercios = [], [], [], []
    filas = descartadas = rotos = 0
    for orden, info in enumerate(internos):
        if not info.file_size:
            continue
        leido = leer_interno(z.read(info))
        if leido is None:
            rotos += 1
            continue
        com, suc, prod, crudas = leido
        filas += crudas
        pr, pd_, desc = resumir(suc, prod)
        descartadas += desc + (crudas - len(prod))
        # si un comercio aparece en dos archivos del mismo día, vale el último (los nombres llevan la hora): orden lo recuerda
        precios.append(pr.assign(_orden=orden))
        productos.append(pd_.assign(_orden=orden))
        sucursales.append(suc.assign(codigo_indec=suc.sucursales_provincia.str.upper().map(ISO_INDEC).fillna(""), _orden=orden))
        comercios.append(com.assign(_orden=orden))

    def unir(partes, clave):
        if not partes:
            return pd.DataFrame()
        d = pd.concat(partes, ignore_index=True).sort_values("_orden", kind="stable")
        return d.drop_duplicates(clave, keep="last").drop(columns="_orden").sort_values(clave, kind="stable").reset_index(drop=True)

    precios = unir(precios, CLAVE)
    productos = unir(productos, ["id_comercio", "id_producto"])
    sucursales = unir(sucursales, ["id_comercio", "id_bandera", "id_sucursal"])
    comercios = unir(comercios, ["id_comercio", "id_bandera"])
    for c in ("sucursales_latitud", "sucursales_longitud"):
        if c in sucursales:
            sucursales[c] = numero(sucursales[c])
    por_prov = {}
    if len(sucursales):
        for cod, s in sucursales[sucursales.codigo_indec.ne("")].groupby("codigo_indec"):
            por_prov[cod] = {"sucursales": int(len(s)), "comercios": int(s.id_comercio.nunique()),
                             "banderas": int(s[["id_comercio", "id_bandera"]].drop_duplicates().shape[0]),
                             "precios": int(precios.codigo_indec.eq(cod).sum()) if len(precios) else 0}
    sin_prov = sorted(set(sucursales.sucursales_provincia[sucursales.codigo_indec.eq("")])) if len(sucursales) else []
    cobertura = {"fecha": fecha, "archivo": ruta.name, "zips_internos": len(internos), "zips_vacios": vacios, "zips_rotos": rotos,
                 "comercios": int(comercios.id_comercio.nunique()) if len(comercios) else 0,
                 "banderas": int(len(comercios)), "sucursales": int(len(sucursales)),
                 "filas_productos": filas, "filas_descartadas": descartadas, "precios": int(len(precios)),
                 "productos_ean": int(precios.es_ean.sum()) if len(precios) else 0,
                 "provincias_sin_codigo": sin_prov, "por_jurisdiccion": por_prov}
    return {"fecha": fecha, "filas": filas, "precios": precios, "productos": productos, "sucursales": sucursales,
            "comercios": comercios, "cobertura": cobertura}


def recursos():
    """Los siete ZIP de SEPA según la API del portal: [(dia, url, bytes)]."""
    with urllib.request.urlopen(urllib.request.Request(CKAN, headers=AGENTE), timeout=60) as r:
        paquete = json.load(r)["result"]
    sin_tilde = str.maketrans("áéíóú", "aeiou")
    salida = []
    for rec in paquete["resources"]:
        dia = rec.get("name", "").strip().lower().translate(sin_tilde)
        if dia in DIAS and rec.get("url", "").lower().endswith(".zip"):
            salida.append((dia, rec["url"], int(rec.get("size") or 0)))
    faltan = set(DIAS) - {d for d, _, _ in salida}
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


def escribir(dia, salida):
    f = dia["fecha"]
    opciones = {"index": False, "compression": "zstd"}
    dia["precios"].to_parquet(salida / f"precios_{f}.parquet", **opciones)
    dia["productos"].to_parquet(salida / f"productos_{f}.parquet", **opciones)
    dia["sucursales"].to_parquet(salida / f"sucursales_{f}.parquet", **opciones)
    dia["comercios"].to_parquet(salida / f"comercios_{f}.parquet", **opciones)
    with open(salida / f"cobertura_{f}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(dia["cobertura"], fh, ensure_ascii=False, indent=1, sort_keys=True)
        fh.write("\n")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--salida", required=True, type=pathlib.Path)
    ap.add_argument("--ya", type=pathlib.Path, help="fechas ya guardadas, una por línea")
    ap.add_argument("--solo", action="append", choices=DIAS, help="solo estos días (para probar)")
    ap.add_argument("--zip", action="append", type=pathlib.Path, help="ZIP de la computadora en lugar de bajarlos")
    a = ap.parse_args(argv)
    a.salida.mkdir(parents=True, exist_ok=True)
    ya = set(a.ya.read_text(encoding="utf-8").split()) if a.ya and a.ya.exists() else set()
    leidos, fallas = [], []
    with tempfile.TemporaryDirectory(prefix="sepa_") as tmp:
        if a.zip:
            fuentes = [(p.stem, p, None) for p in a.zip]
        else:
            fuentes = [(d, u, t) for d, u, t in recursos() if not a.solo or d in a.solo]
        for nombre, origen, tam in fuentes:
            print(f"{nombre}:", flush=True)
            if isinstance(origen, pathlib.Path):
                ruta = origen
            else:
                ruta = pathlib.Path(tmp) / f"sepa_{nombre}.zip"
                if not bajar(origen, ruta, tam):
                    fallas.append(f"{nombre}: no se pudo bajar")
                    continue
            # primero la fecha, para no leer entero un día que ya está guardado
            with zipfile.ZipFile(ruta) as z:
                fecha = next((m.group(1) for i in z.infolist() if (m := FECHA.match(i.filename))), None)
            t0 = time.time()
            dia = leer_dia(ruta, solo_contar=fecha in ya)
            dia["nombre"] = nombre
            print(f"  {dia['fecha']}: {dia['filas']:,} filas{' (ya guardado, solo se cuenta)' if fecha in ya else ''}"
                  f" en {time.time() - t0:.0f} s", flush=True)
            leidos.append(dia)
            if ruta.parent == pathlib.Path(tmp):
                ruta.unlink()
    fechas = [d["fecha"] for d in leidos]
    repetidas = {f for f in fechas if fechas.count(f) > 1}
    if repetidas:
        fallas.append(f"dos archivos con la misma fecha: {sorted(repetidas)}")
    mediana = statistics.median(d["filas"] for d in leidos) if len(leidos) > 1 else 0
    escritos = []
    for dia in leidos:
        if "precios" not in dia or dia["fecha"] in repetidas:
            continue
        if mediana and dia["filas"] < MINIMO * mediana:
            fallas.append(f"{dia['fecha']} ({dia['nombre']}): {dia['filas']:,} filas, menos del {MINIMO:.0%} de la mediana ({mediana:,.0f})")
            continue
        escribir(dia, a.salida)
        escritos.append(dia["fecha"])
    print(f"\nEscritos: {', '.join(escritos) or 'ninguno'}")
    for f in fallas:
        print(f"Sin guardar: {f}")
    return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
