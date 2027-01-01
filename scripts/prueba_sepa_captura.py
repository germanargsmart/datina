"""
Prueba de la captura de SEPA (scripts/sepa_captura.py, 29 de noviembre de 2026), sin red: arma ZIP de juguete con la misma forma que los
del portal (una carpeta con la fecha, un ZIP por comercio adentro, uno vacío, BOM, la línea final de "Última actualización" y un salto
de línea dentro de la latitud) y controla lo que se guarda. Uso: python scripts/prueba_sepa_captura.py. La corre pruebas.yml.
"""
import io, json, pathlib, sys, tempfile, zipfile

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sepa_captura as sc

sys.stdout.reconfigure(encoding="utf-8")

BOM = "﻿"
ENC_COM = "id_comercio|id_bandera|comercio_cuit|comercio_razon_social|comercio_bandera_nombre|comercio_bandera_url|comercio_ultima_actualizacion|comercio_version_sepa"
ENC_SUC = ("id_comercio|id_bandera|id_sucursal|sucursales_nombre|sucursales_tipo|sucursales_calle|sucursales_numero|sucursales_latitud|"
           "sucursales_longitud|sucursales_observaciones|sucursales_barrio|sucursales_codigo_postal|sucursales_localidad|sucursales_provincia|"
           "sucursales_lunes_horario_atencion")
ENC_PROD = ("id_comercio|id_bandera|id_sucursal|id_producto|productos_ean|productos_descripcion|productos_cantidad_presentacion|"
            "productos_unidad_medida_presentacion|productos_marca|productos_precio_lista|productos_precio_referencia|productos_cantidad_referencia|"
            "productos_unidad_medida_referencia|productos_precio_unitario_promo1|productos_leyenda_promo1|productos_precio_unitario_promo2|"
            "productos_leyenda_promo2")
PIE = "\n \nÚltima actualización: 2026-11-29T09:30:00-03:00\n"


def csv(enc, filas, bom=True, pie=PIE):
    return ((BOM if bom else "") + enc + "\n" + "\n".join(filas) + pie).encode("utf-8")


def interno(com, suc, prod):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("comercio.csv", com)
        z.writestr("sucursales.csv", suc)
        z.writestr("productos.csv", prod)
    return b.getvalue()


def comercio6(precio_coca="6518.65"):
    """Comercio 6: dos sucursales en Jujuy (una con la latitud partida en dos líneas) y una en Salta."""
    com = csv(ENC_COM, ["6|1|30578411174|Alberdi S.A.|Supermercados Comodin|http://x|2026-11-29T09:30:00-03:00|1.0"])
    suc = csv(ENC_SUC, ["6|1|1|Comodin 1|Hipermercado|Necochea|445|-24.183838\n|-65.304235\n| |Centro|4600|San Salvador de Jujuy|AR-Y|08:00 a 22:00",
                        "6|1|2|Comodin 2|Supermercado|Güemes|1178|-24.18|-65.30||Centro|4600|San Salvador de Jujuy|ar-y|08:00 a 22:00",
                        "6|1|3|Comodin 3|Supermercado|Belgrano|10|-24.79|-65.41||Centro|4400|Salta|AR-A|08:00 a 22:00",
                        "6|1|4|Comodin 4|Supermercado|X|1|0|0||||Ninguna|ZZ|08:00 a 22:00"])
    prod = csv(ENC_PROD, [f"6|1|1|7790895006418|1|Gaseosa Coca Cola x 3 Lt|3|L|COCA COLA|{precio_coca}|2172.88|1|L||||",
                          "6|1|2|7790895006418|1|Gaseosa Coca Cola x 3 Lt|3|L|COCA COLA|7000.00|2333.33|1|L|5000.00|2x1|4000|Tarjeta",
                          "6|1|3|7790895006418|1|Gaseosa Coca Cola x 3 Lt|3|L|COCA COLA|6800.00|2266.66|1|L||||",
                          "6|1|1|0000000023897|0|AFEITADORA BIC\nCOMFORT 3|1.00|unidad| |820.00|820.00|1|unidad||||",
                          "6|1|1|7791293043814|1|Deo Axe Apollo x 97 Gr|97|GR|AXE|0|0|1|KG||||",
                          "6|1|4|7791293043814|1|Deo Axe Apollo x 97 Gr|97|GR|AXE|3799.99|39175.15|1|KG||||",
                          "6|1|1|7791293043814|1|fila con un campo de más|97|GR|AXE|1|1|1|KG|||||||"])
    return interno(com, suc, prod)


def comercio4(precio="5000.00", hora="09"):
    com = csv(ENC_COM, [f"4|1|30537679855|ESTACION LIMA S.A.|ESTACION LIMA S.A.||2026-11-28T{hora}:00:04-03:00|1.0"], pie="\n \nUltima actualizacion: x\n")
    suc = csv(ENC_SUC, ["4|1|289|LIMA|Autoservicio|LIMA|899|-34.617902|-58.38147||Monserrat|C1073AAQ|CAPITAL FEDERAL|AR-C|00:00 a 24:00"], bom=False)
    prod = csv(ENC_PROD, [f"4|1|289|7791813434412|1|7UP FREE PET X 1.5L|1.00|unidad| |{precio}|{precio}|1|unidad||||"])
    return interno(com, suc, prod)


def comercio7():
    """Comercio 7: una sucursal en La Matanza (Gran Buenos Aires), una en Mar del Plata (resto de la provincia) y una sin ubicación."""
    com = csv(ENC_COM, ["7|1|30000000007|Siete S.A.|Siete|http://x|2026-11-29T09:30:00-03:00|1.0"])
    suc = csv(ENC_SUC, ["7|1|1|San Justo|Supermercado|Arieta|3000|-34.6833|-58.5615||San Justo|1754|San Justo|AR-B|08:00 a 22:00",
                        "7|1|2|Mar del Plata|Supermercado|Colón|2000|-38.0055|-57.5426||Centro|7600|Mar del Plata|AR-B|08:00 a 22:00",
                        "7|1|3|Sin ubicar|Supermercado|X|1|||||||AR-B|08:00 a 22:00"])
    prod = csv(ENC_PROD, ["7|1|1|7790895006418|1|Coca Cola x 3 Lt|3|L|COCA COLA|6000|2000|1|L||||",
                          "7|1|2|7790895006418|1|Coca Cola x 3 Lt|3|L|COCA COLA|6600|2200|1|L||||",
                          "7|1|3|7790895006418|1|Coca Cola x 3 Lt|3|L|COCA COLA|6900|2300|1|L||||"])
    return interno(com, suc, prod)


def comercio8():
    """Comercio 8: 1200 filas, todas con precio 0 (pierde todo: alerta)."""
    com = csv(ENC_COM, ["8|1|30000000008|Ocho S.A.|Ocho|http://x|2026-11-29T09:30:00-03:00|1.0"])
    suc = csv(ENC_SUC, ["8|1|1|Ocho|Supermercado|X|1|-34.6037|-58.3816||||CABA|AR-C|08:00 a 22:00"])
    prod = csv(ENC_PROD, [f"8|1|1|77900000{i:05d}|1|Producto {i}|1|UN|X|0|0|1|UN||||" for i in range(1200)])
    return interno(com, suc, prod)


def dia(ruta, fecha, internos):
    with zipfile.ZipFile(ruta, "w", zipfile.ZIP_STORED) as z:
        z.writestr(f"{fecha}/", b"")
        for nombre, datos in internos:
            z.writestr(f"{fecha}/{nombre}", datos)


fallas = []


def control(cond, que):
    print(("ok    " if cond else "FALLA ") + que)
    if not cond:
        fallas.append(que)


with tempfile.TemporaryDirectory() as tmp:
    t = pathlib.Path(tmp)
    # día bueno: un ZIP vacío, el comercio 6 y el comercio 4 dos veces (vale el último archivo, que trae otro precio)
    dia(t / "domingo.zip", "2026-11-29", [("sepa_2_comercio-sepa-36_2026-11-29_01-05-07.zip", b""),
                                          ("sepa_2_comercio-sepa-6_2026-11-29_01-05-07.zip", comercio6()),
                                          ("sepa_2_comercio-sepa-4_2026-11-29_08-05-10.zip", comercio4("4000.00", "08")),
                                          ("sepa_1_comercio-sepa-4_2026-11-29_09-05-10.zip", comercio4("5000.00", "09")),
                                          ("sepa_1_comercio-sepa-7_2026-11-29_09-05-10.zip", comercio7())])
    dia(t / "sabado.zip", "2026-11-28", [("sepa_2_comercio-sepa-6_2026-11-28_01-05-07.zip", comercio6("6000.00")),
                                         ("sepa_1_comercio-sepa-4_2026-11-28_09-05-10.zip", comercio4())])
    # día corto: solo el comercio 4 (una fila contra las nueve de los otros dos días)
    dia(t / "viernes.zip", "2026-11-27", [("sepa_1_comercio-sepa-4_2026-11-27_09-05-10.zip", comercio4())])

    salida = t / "salida"
    codigo = sc.main(["--sin-georef", "--salida", str(salida), "--zip", str(t / "domingo.zip"), "--zip", str(t / "sabado.zip"),
                      "--zip", str(t / "viernes.zip")])
    control(codigo == 1, "un día corto deja la corrida en rojo")
    control(not (salida / "precios_2026-11-27.parquet").exists(), "el día corto no se guarda")
    control((salida / "precios_2026-11-28.parquet").exists(), "los días buenos se guardan aunque haya uno corto")

    p = pd.read_parquet(salida / "precios_2026-11-29.parquet")
    coca = p[(p.id_producto == "7790895006418") & (p.codigo_indec == "38")]
    control(len(coca) == 1 and abs(coca.precio_lista.iloc[0] - (6518.65 + 7000) / 2) < 1e-6,
            "la mediana de las sucursales de Jujuy (AR-Y y ar-y son Jujuy, 38)")
    control(len(coca) == 1 and coca.precio_lista_min.iloc[0] == 6518.65 and coca.precio_lista_max.iloc[0] == 7000 and coca.sucursales.iloc[0] == 2,
            "el mínimo, el máximo y las sucursales")
    control(len(coca) == 1 and coca.promo1.iloc[0] == 5000 and coca.sucursales_promo1.iloc[0] == 1, "promo1 solo donde la hay")
    control(set(p.columns) >= {"precio_lista", "promo1"} and "promo2" not in " ".join(p.columns), "promo2 no se guarda")
    control(p[(p.id_producto == "7790895006418") & (p.codigo_indec == "66")].precio_lista.tolist() == [6800.0], "Salta (AR-A) es 66")
    bic = p[p.id_producto == "0000000023897"]
    control(len(bic) == 1 and not bic.es_ean.iloc[0], "un código propio del comercio queda con es_ean falso")
    control(p[p.id_producto == "7791293043814"].empty, "un precio 0 y una sucursal sin provincia conocida no entran")
    lima = p[p.id_comercio == "4"]
    control(lima.codigo_indec.tolist() == ["02"] and lima.precio_lista.tolist() == [5000.0],
            "CABA es 02 y, con un comercio en dos archivos, vale el de hora más tarde aunque su nombre vaya antes")
    siete = p[p.id_comercio == "7"].set_index("zona").precio_lista.to_dict()
    control(siete == {"gba": 6000.0, "resto": 6600.0, "": 6900.0},
            f"Buenos Aires se parte en el Gran Buenos Aires, el resto y sin ubicar (dio {siete})")
    control(set(p.zona[p.codigo_indec != "06"]) == {""}, "las demás jurisdicciones no llevan zona")
    control(not p.duplicated(sc.CLAVE).any(), "ninguna clave repetida")

    s = pd.read_parquet(salida / "sucursales_2026-11-29.parquet")
    uno = s[(s.id_comercio == "6") & (s.id_sucursal == "1")]
    control(len(uno) == 1 and abs(uno.sucursales_latitud.iloc[0] + 24.183838) < 1e-9 and abs(uno.sucursales_longitud.iloc[0] + 65.304235) < 1e-9,
            "la latitud partida en dos líneas se une y la longitud queda en su columna")
    prods = pd.read_parquet(salida / "productos_2026-11-29.parquet")
    control(prods[prods.id_producto == "0000000023897"].descripcion.tolist() == ["AFEITADORA BICCOMFORT 3"],
            "una descripción partida queda en una sola fila")
    control(not prods.descripcion.str.contains("ltima actualizaci").any(), "la línea final no entra como producto")
    com = pd.read_parquet(salida / "comercios_2026-11-29.parquet")
    control(sorted(com.id_comercio) == ["4", "6", "7"] and not com.id_comercio.str.startswith(BOM).any(),
            "los comercios, sin BOM en la primera columna")

    cob = json.loads((salida / "cobertura_2026-11-29.json").read_text(encoding="utf-8"))
    control(cob["zips_vacios"] == 1 and cob["zips_internos"] == 5, "la cobertura cuenta el ZIP vacío")
    control(cob["comercios_repetidos"] == ["4-1"], "la cobertura dice qué comercio vino en dos archivos")
    control(cob["por_jurisdiccion"]["06"]["sucursales_por_zona"] == {"gba": 1, "resto": 1, "sin_ubicar": 1}, "la cobertura cuenta las zonas de Buenos Aires")
    control(cob["por_archivo"]["sepa_2_comercio-sepa-6_2026-11-29_01-05-07.zip"]["filas"] == 7, "la cobertura cuenta las filas de cada archivo")
    control(uno.codigo_depto.iloc[0] == "38021", "cada sucursal con su departamento")
    control(cob["provincias_sin_codigo"] == ["ZZ"], "la cobertura dice qué provincia no se reconoció")
    control(set(cob["por_jurisdiccion"]) == {"02", "06", "38", "66"} and cob["por_jurisdiccion"]["38"]["sucursales"] == 2, "la cobertura por jurisdicción")
    control(cob["filas_descartadas"] == 3, f"las filas descartadas: precio 0, sin provincia y un campo de más (dio {cob['filas_descartadas']})")

    # un día ya guardado se cuenta para el control de filas pero no se vuelve a escribir
    otra = t / "otra"
    (t / "ya.txt").write_text("2026-11-29\n", encoding="utf-8")
    codigo = sc.main(["--sin-georef", "--salida", str(otra), "--ya", str(t / "ya.txt"), "--zip", str(t / "domingo.zip"), "--zip", str(t / "sabado.zip")])
    control(codigo == 0 and not (otra / "precios_2026-11-29.parquet").exists() and (otra / "precios_2026-11-28.parquet").exists(),
            "un día ya guardado no se vuelve a escribir")

    # dos archivos con la misma fecha: no se guarda ninguno de los dos
    otra2 = t / "otra2"
    codigo = sc.main(["--sin-georef", "--salida", str(otra2), "--zip", str(t / "domingo.zip"), "--zip", str(t / "domingo.zip")])
    control(codigo == 1 and not list(otra2.glob("precios_*")), "dos días con la misma fecha frenan")

    # un comercio que pierde casi todas sus filas: el día se guarda, pero la corrida queda en rojo
    dia(t / "lunes.zip", "2026-11-23", [("sepa_1_comercio-sepa-8_2026-11-23_09-05-10.zip", comercio8()),
                                        ("sepa_1_comercio-sepa-4_2026-11-23_09-05-10.zip", comercio4())])
    otra3 = t / "otra3"
    codigo = sc.main(["--sin-georef", "--salida", str(otra3), "--zip", str(t / "lunes.zip")])
    cob = json.loads((otra3 / "cobertura_2026-11-23.json").read_text(encoding="utf-8"))
    control(codigo == 1 and (otra3 / "precios_2026-11-23.parquet").exists() and len(cob["alertas"]) == 1,
            "un comercio que pierde más de la mitad de sus filas deja la corrida en rojo y se guarda igual")

    # un ZIP roto no frena a los demás días
    (t / "martes.zip").write_bytes(b"no es un zip")
    otra4 = t / "otra4"
    codigo = sc.main(["--sin-georef", "--salida", str(otra4), "--zip", str(t / "martes.zip"), "--zip", str(t / "sabado.zip")])
    control(codigo == 1 and (otra4 / "precios_2026-11-28.parquet").exists() and not list(otra4.glob(".parcial_*")),
            "un día roto no frena a los demás ni deja nada a medio escribir")

    # la tabla por sucursal, si se pide
    otra5 = t / "otra5"
    sc.main(["--sin-georef", "--salida", str(otra5), "--zip", str(t / "sabado.zip"), "--por-sucursal"])
    ps = pd.read_parquet(otra5 / "por_sucursal_2026-11-28.parquet")
    control(len(ps) == 5 and set(ps.id_sucursal) == {"1", "2", "3", "289"}, "la tabla por sucursal: un precio por producto y sucursal")

    # la ubicación: con lo que contestó Georef (guardado en el archivo, sin red) y, sin eso, con el mapa del sitio
    ubic = t / "ubicaciones.json"
    ubic.write_text(json.dumps({"-36.610397,-64.281612": ["42", "42021"], "-31.418132,-64.192626": ["14", "14014"]}), encoding="utf-8")
    com9 = csv(ENC_COM, ["9|1|30000000009|Nueve S.A.|Nueve|http://x|2026-11-29T09:30:00-03:00|1.0"])
    suc9 = csv(ENC_SUC, ["9|1|1|Santa Rosa|Super|X|1|-36.610397|-64.281612||||La Pampa|AR-B|08:00 a 22:00",
                         "9|1|2|Córdoba|Super|X|1|-31.418132|-64.192626||||CORDOBA||08:00 a 22:00",
                         "9|1|3|Olivos|Super|X|1|-34.505|-58.470||||Olivos|Buenos Aires|08:00 a 22:00",
                         "9|1|4|Sin nada|Super|X|1||||||||08:00 a 22:00"])
    prod9 = csv(ENC_PROD, [f"9|1|{i}|7790895006418|1|Coca Cola x 3 Lt|3|L|COCA COLA|{6000 + i}|2000|1|L||||" for i in range(1, 5)])
    dia(t / "jueves.zip", "2026-11-26", [("sepa_1_comercio-sepa-9_2026-11-26_09-05-10.zip", interno(com9, suc9, prod9))])
    otra7 = t / "otra7"
    sc.main(["--sin-georef", "--salida", str(otra7), "--zip", str(t / "jueves.zip"), "--ubicaciones", str(ubic)])
    s9 = pd.read_parquet(otra7 / "sucursales_2026-11-26.parquet").set_index("id_sucursal")
    control(s9.loc["1", "codigo_indec"] == "42" and s9.loc["1", "provincia_informada"] == "06",
            "una sucursal que dice Buenos Aires pero está en La Pampa va a La Pampa")
    control(s9.loc["2", "codigo_indec"] == "14" and s9.loc["2", "codigo_depto"] == "14014", "una sucursal sin provincia se ubica por sus coordenadas")
    control(s9.loc["3", "codigo_indec"] == "06" and s9.loc["3", "zona"] == "gba" and s9.loc["3", "ubicada_con"] == "mapa",
            "la provincia escrita con su nombre, y un punto en la costa de Olivos va al partido más cercano (Gran Buenos Aires)")
    control(s9.loc["4", "codigo_indec"] == "" and s9.loc["4", "ubicada_con"] == "sin_ubicacion", "sin provincia ni coordenadas no entra")
    cob = json.loads((otra7 / "cobertura_2026-11-26.json").read_text(encoding="utf-8"))
    control(cob["provincia_por_ubicacion"] == 1 and cob["provincia_sin_informar_ubicada"] == 1, "la cobertura cuenta las provincias corregidas")

    # la referencia: un solo día nuevo se compara con las coberturas de los días ya guardados
    ref = t / "ref"
    ref.mkdir()
    for f in ("2026-11-20", "2026-11-21"):
        (ref / f"cobertura_{f}.json").write_text(json.dumps({"fecha": f, "filas_productos": 100}), encoding="utf-8")
    otra6 = t / "otra6"
    codigo = sc.main(["--sin-georef", "--salida", str(otra6), "--zip", str(t / "viernes.zip"), "--referencia", str(ref)])
    control(codigo == 1 and not list(otra6.glob("precios_*")), "un día nuevo y corto frente a los ya guardados no se guarda")
    codigo = sc.main(["--sin-georef", "--salida", str(otra6), "--zip", str(t / "viernes.zip")])
    control(codigo == 0 and (otra6 / "precios_2026-11-27.parquet").exists(), "sin referencia, un solo día no tiene con qué compararse")

# la corrida de la computadora (scripts/sepa_local.py): con el portal caído sube igual lo ya guardado y termina con 1, y con GitHub sin
# contestar no sube nada (1 de enero de 2027)
import sepa_local as sl  # noqa: E402
with tempfile.TemporaryDirectory() as tl:
    tl = pathlib.Path(tl)
    (tl / "captura").mkdir()
    for f in ("2026-12-01", "2026-12-02"):
        (tl / "captura" / f"cobertura_{f}.json").write_text("{}", encoding="utf-8")
    de_verdad, subidos = (sl.en_github, sl.subir, sl.sc.main), []


    def caido(*_):
        raise OSError("el portal no responde")


    try:
        sl.en_github, sl.sc.main = lambda: ({"2026-12-01"}, {"sepa-2026-W49"}), caido
        sl.subir = lambda fecha, *_: subidos.append(fecha) or "sepa-2026-W49"
        codigo = sl.main(["--carpeta", str(tl)])
        control(codigo == 1 and subidos == ["2026-12-02"], "con el portal caído se sube igual el día guardado que falta")
        subidos.clear()
        sl.en_github, sl.sc.main = caido, lambda *_: 0
        codigo = sl.main(["--carpeta", str(tl)])
        control(codigo == 1 and not subidos, "sin saber qué hay en GitHub no se sube nada, y la corrida termina con 1")
    finally:
        sl.en_github, sl.subir, sl.sc.main = de_verdad

# el código de cada provincia: 24 distintos, los del INDEC
INDEC = {"02", "06", "10", "14", "18", "22", "26", "30", "34", "38", "42", "46", "50", "54", "58", "62", "66", "70", "74", "78", "82", "86",
         "90", "94"}
control(set(sc.ISO_INDEC.values()) == INDEC and len(sc.ISO_INDEC) == 24, "las 24 jurisdicciones, cada una con su código INDEC")

print(f"\n{len(fallas)} fallas" if fallas else "\nTodo bien")
sys.exit(1 if fallas else 0)
