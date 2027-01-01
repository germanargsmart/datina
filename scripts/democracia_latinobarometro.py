"""Latinobarómetro para Democracia y creencias: los porcentajes de la Argentina en cada oleada, y de sus regiones, desde los microdatos.

Se corre una vez por oleada nueva y deja en datos/manual/ dos tablas:

democracia_latinobarometro.csv: la Argentina, una fila por oleada, pregunta y respuesta, con el porcentaje ponderado, los casos
sin ponderar de la respuesta y los del país: anio, territorio, indicador, respuesta, porcentaje, casos, casos_territorio.
- El porcentaje se calcula sobre todas las personas encuestadas, con "no sabe" y "no contesta" dentro del denominador, como el
  Informe Latinobarómetro (la tabla de la Argentina de 2023 da 61,6% de apoyo, publicado 62).
- Ponderador: el de cada oleada (wt, pondera o WT). La Argentina es el país 32.
- Qué pregunta es cada variable en cada oleada: el diccionario oficial de la serie de tiempo (latinobarometro-serie-de-tiempo-
  1995-2024.xlsx), por su clave: A_001_001 apoyo, A_003_031 satisfacción, S_700 religión, H_002_101 confianza en la Iglesia.

democracia_latinobarometro_regiones.csv: las seis regiones del INDEC (Gran Buenos Aires, que es la CABA y los 24 partidos del
conurbano, Pampeana, Noroeste, Noreste, Cuyo y Patagonia) y el país, en cinco períodos de cuatro o cinco oleadas fijados antes de
mirar los resultados (PERIODOS): periodo, oleadas, territorio, indicador, porcentaje, casos, casos_territorio,
pais_mismas_oleadas, provincias, casos_sin_region.
- Cada persona va a la región de su provincia. La variable de región de la encuesta (REG) manda cuando nombra una región o una
  provincia. La ciudad (CIUDAD) separa el conurbano del resto de Buenos Aires, resuelve las etiquetas que no dicen región
  ("Capital Federal", "Interior del País") y da la provincia.
- La provincia de cada ciudad, y si es del conurbano, salen de datos/manual/democracia_latinobarometro_lugares.csv. Una ciudad con
  casos que no está ahí frena el programa.
- Cuando la ciudad y la región de la encuesta no coinciden (casi siempre un homónimo: Rawson de San Juan, Mercedes de Corrientes),
  la persona va a la región y la provincia (si se sabe) que dice datos/manual/democracia_latinobarometro_correcciones.csv, con su motivo. Sin una fila ahí, frena.
- 1995, 1996 y 2020 quedan fuera de las regiones (OLEADAS_SIN_REGION, con su motivo).
- Al juntar oleadas, el ponderador de cada una se divide por su promedio en la Argentina: cada oleada pesa por sus casos.
- Una celda con menos de MINIMO casos sin ponderar no lleva cifra.
- Cada pregunta se resume en una sola proporción, igual en todas las oleadas: apoyo (la democracia es preferible), satisfacción
  (muy y más bien satisfecho), católicos, evangélicos y sin religión (clase_religion) y confianza en la Iglesia (mucha y algo).
- La muestra de Latinobarómetro no está diseñada por región, y las ciudades sorteadas cambian en cada oleada: cada fila dice de
  qué oleadas y de qué provincias salen sus casos.
- Una región puede no tener casos en todas las oleadas de su período: pais_mismas_oleadas es el país en las oleadas de esa región,
  con el mismo peso de cada oleada. Es la cifra contra la que se compara la región.

democracia_latinobarometro_paises.csv (21 de diciembre de 2026, la vista Países de Mapa de creencias): los católicos y los que no contestan en
los ocho países de la primera oleada, en la primera y en la última con microdatos (OLEADAS_PAISES): anio, codigo, territorio, indicador,
porcentaje, casos, casos_territorio. Se arma sola con --solo-paises, sin volver a leer las otras oleadas.

Los microdatos no se suben al repositorio ni al sitio (decisión del autor del 28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md):
quedan en la carpeta de --fuentes, fuera del repositorio. Lo que sale de acá son agregados.

Uso: python scripts/democracia_latinobarometro.py --fuentes CARPETA
CARPETA tiene diccionario.xlsx y una carpeta lbAAAA por oleada con su .dta descomprimido (el de castellano). Así se bajaron el
28 de noviembre de 2026, de la página de cada oleada (https://www.latinobarometro.org/latinobarometro-AAAA), en Stata.
El control final compara apoyo y satisfacción con las 24 cifras del Informe 2024 (datos/manual/democracia_encuestas.csv).
"""
import argparse
import csv
import re
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
MANUAL = RAIZ / "datos" / "manual"
SALIDA = MANUAL / "democracia_latinobarometro.csv"
SALIDA_REGIONES = MANUAL / "democracia_latinobarometro_regiones.csv"
SALIDA_ZONAS = MANUAL / "democracia_latinobarometro_zonas.csv"
SALIDA_PAISES = MANUAL / "democracia_latinobarometro_paises.csv"
LUGARES = MANUAL / "democracia_latinobarometro_lugares.csv"
CORRECCIONES = MANUAL / "democracia_latinobarometro_correcciones.csv"
PUBLICADAS = MANUAL / "democracia_encuestas.csv"
OLEADAS = [1995, 1996, 1997, 1998, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2013, 2015, 2016, 2017,
           2018, 2020, 2023, 2024]
PREGUNTAS = {"A_001_001": "apoyo_democracia", "A_003_031": "satisfaccion_democracia", "S_700": "religion", "H_002_101": "confianza_iglesia"}
ARGENTINA = 32
# los países de la primera oleada, con el código que usa la encuesta (ISO 3166-1): el control mira que sean esos y no otros
PAISES = {32: "Argentina", 76: "Brasil", 152: "Chile", 484: "México", 600: "Paraguay", 604: "Perú", 858: "Uruguay", 862: "Venezuela"}
OLEADAS_PAISES = [OLEADAS[0], OLEADAS[-1]]
# diferencia máxima aceptada contra lo publicado, en puntos. Las que pasan de 1 van con su motivo
TOLERANCIA = 1.0
DIFERENCIAS = {
    (2000, "apoyo_democracia"): "da 69,9 y el Informe 2024 publica 71",
    (2016, "apoyo_democracia"): "da 69,8 y el Informe 2024 publica 71",
    (2017, "apoyo_democracia"): "da 66,5 y el Informe 2024 publica 68",
}

# regiones: fijadas el 28 de noviembre de 2026, de a cuatro oleadas (cinco la primera), sin mirar los resultados
PERIODOS = {"1997-2002": [1997, 1998, 2000, 2001, 2002], "2003-2006": [2003, 2004, 2005, 2006], "2007-2010": [2007, 2008, 2009, 2010],
            "2011-2016": [2011, 2013, 2015, 2016], "2017-2024": [2017, 2018, 2023, 2024]}
OLEADAS_SIN_REGION = {
    1995: "la base no trae región ni ciudad",
    1996: "la región y la ciudad dicen No documentado",
    2020: "la región y la ciudad no coinciden en 180 de los 1.200 casos, y en bloques enteros (personas del Gran Buenos Aires "
          "anotadas en Cuyo o en Santa Cruz): con lo que trae la base no se pudo determinar cuál de las dos está bien",
}
MINIMO = 100
ENCABEZADO_REGIONES = ["periodo", "oleadas", "territorio", "indicador", "porcentaje", "casos", "casos_territorio", "pais_mismas_oleadas",
                       "provincias", "casos_sin_region"]
REGIONES = ["Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"]
# las cuatro zonas de Pew, para mostrar las tres encuestas en el mismo mapa (democracia_pew.py): el Norte junta el Noroeste y el
# Noreste, y el Sur, Cuyo y la Patagonia
ZONAS = ["AMBA", "Centro", "Norte", "Sur"]
ZONA_DE_REGION = {"Gran Buenos Aires": "AMBA", "Pampeana": "Centro", "Noroeste": "Norte", "Noreste": "Norte", "Cuyo": "Sur",
                  "Patagonia": "Sur"}
# las regiones del INDEC (EPH). El Gran Buenos Aires es la CABA y los 24 partidos del conurbano: el resto de Buenos Aires es Pampeana
REGION_DE = {"CABA": "Gran Buenos Aires", "Buenos Aires": "Pampeana", "Córdoba": "Pampeana", "Entre Ríos": "Pampeana", "La Pampa": "Pampeana",
             "Santa Fe": "Pampeana", "Catamarca": "Noroeste", "Jujuy": "Noroeste", "La Rioja": "Noroeste", "Salta": "Noroeste",
             "Santiago del Estero": "Noroeste", "Tucumán": "Noroeste", "Chaco": "Noreste", "Corrientes": "Noreste", "Formosa": "Noreste",
             "Misiones": "Noreste", "Mendoza": "Cuyo", "San Juan": "Cuyo", "San Luis": "Cuyo", "Chubut": "Patagonia", "Neuquén": "Patagonia",
             "Río Negro": "Patagonia", "Santa Cruz": "Patagonia", "Tierra del Fuego": "Patagonia"}
# región de la encuesta (lo que va antes de la barra) -> regiones del INDEC que puede tener. Latinobarómetro pone Entre Ríos en el Noreste
COMPATIBLES = {"capitalfederal": {"Gran Buenos Aires", "Pampeana"}, "metropolitana": {"Gran Buenos Aires", "Pampeana"},
               "pampeana": {"Gran Buenos Aires", "Pampeana"}, "cuyo": {"Cuyo"}, "noroeste": {"Noroeste"}, "noreste": {"Noreste"},
               "nordeste": {"Noreste"}, "patagonica": {"Patagonia"}}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower().translate(str.maketrans("áéíóúü", "aeiouu")))


def limpiar(etiqueta):
    """Las etiquetas de varias oleadas vienen con la codificación rota ("mã¡s"): se arreglan para poder compararlas."""
    t = str(etiqueta)
    try:
        t = t.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        pass
    return " ".join(t.split())


def es_apoyo(t):
    return "democracia es preferible" in t.lower()


def es_satisfecho(t):
    t = t.lower()
    return "satisf" in t and not re.search(r"no muy|nada|insatisf|no satisf|no est|no sabe|no contesta|no responde", t)


def clase_religion(t):
    """El grupo de cada respuesta de religión (29 de noviembre de 2026, Mapa de creencias). Las etiquetas cambian de una oleada a otra:
    una que no esté acá frena el programa. Sin religión es "ninguna", ateos y agnósticos, como en LAPOP (códigos 4 y 11) y en Pew (ateos,
    agnósticos y "nada en particular"). El informe 2024 de Latinobarómetro cuenta solo "ninguna" (20%): la tabla del sitio lo aclara.
    Evangélicos son las iglesias evangélicas de cada oleada (sin especificar, bautista, metodista y pentecostal), sin los protestantes, los
    adventistas, los mormones ni los testigos de Jehová, que van en otras: da el 9% que publica el informe 2024."""
    n = norm(t)
    if n.startswith("catol"):
        return "catolica"
    if n.startswith("evang"):
        return "evangelica"
    if n.startswith(("ningun", "ateo", "agnost")):
        return "sin_religion"
    if n.startswith(("nocontesta", "noresponde", "nosabe", "nan")):
        return "no_contesta"
    if n.startswith(("adventista", "creyente", "cultos", "judi", "mormon", "otra", "otro", "protestante", "tdejehova", "testigos")):
        return "otra"
    return None


def es_catolico(t):
    return clase_religion(t) == "catolica"


def es_evangelico(t):
    return clase_religion(t) == "evangelica"


def es_sin_religion(t):
    return clase_religion(t) == "sin_religion"


def confia(t):
    return bool(re.match(r"(mucha|mucho|algo)", t.lower()))


# la proporción que resume cada pregunta en las regiones, y su nombre en la tabla: (variable, qué cuenta como sí, indicador)
RESUMEN = [("apoyo_democracia", es_apoyo, "apoyo_democracia"), ("satisfaccion_democracia", es_satisfecho, "satisfaccion_democracia"),
           ("religion", es_catolico, "catolicos"), ("religion", es_evangelico, "evangelicos"), ("religion", es_sin_religion, "sin_religion"),
           ("confianza_iglesia", confia, "confianza_iglesia")]


def leer_oleada(carpeta: Path, anio: int, diccionario):
    dtas = sorted(carpeta.glob(f"lb{anio}/*.dta"))
    esp = [d for d in dtas if re.search(r"esp", d.name, re.I)] or [d for d in dtas if not re.search(r"eng", d.name, re.I)]
    if not esp:
        sys.exit(f"No está el .dta en castellano de {anio} en {carpeta / f'lb{anio}'}")
    archivo = esp[0]
    crudo = pd.read_stata(archivo, convert_categoricals=False)
    cols = {norm(c): c for c in crudo.columns}
    nombre = lambda clave: cols.get(norm(diccionario[clave][anio])) if diccionario[clave].get(anio) else None
    pais = nombre("X_001")
    peso = next((cols[c] for c in ("wt", "pondera") if c in cols), None)
    region = nombre("X_004")
    ciudad = next((cols[c] for c in ("ciudad", "ciu") if c in cols), None)
    assert pais and peso, f"{anio}: no encuentro el país o el ponderador"
    preguntas = {ind: nombre(clave) for clave, ind in PREGUNTAS.items() if nombre(clave)}
    lugares = [v for v in (region, ciudad) if v]
    etiquetadas = pd.read_stata(archivo, columns=list(preguntas.values()) + lugares, convert_categoricals=True)
    arg = crudo[pais] == ARGENTINA
    datos = pd.DataFrame({"peso": crudo.loc[arg, peso]})
    datos["region_encuesta"] = etiquetadas.loc[arg, region].astype(str).map(limpiar) if region else ""
    datos["ciudad"] = etiquetadas.loc[arg, ciudad].astype(str).map(limpiar) if ciudad else ""
    for ind, var in preguntas.items():
        datos[ind] = etiquetadas.loc[arg, var].map(limpiar)
    return datos, archivo.name


def por_pais(carpeta, anio, diccionario):
    """Los católicos y los que no contestan su religión en los países de PAISES, con el ponderador de la oleada."""
    dtas = sorted(carpeta.glob(f"lb{anio}/*.dta"))
    archivo = ([d for d in dtas if re.search(r"esp", d.name, re.I)] or [d for d in dtas if not re.search(r"eng", d.name, re.I)])[0]
    with pd.read_stata(archivo, iterator=True) as lector:
        cols = {norm(c): c for c in lector.variable_labels()}
    pais, religion = cols[norm(diccionario["X_001"][anio])], cols[norm(diccionario["S_700"][anio])]
    peso = next(cols[c] for c in ("wt", "pondera") if c in cols)
    numeros = pd.read_stata(archivo, columns=[pais, peso], convert_categoricals=False)
    datos = pd.DataFrame({"pais": numeros[pais], "peso": numeros[peso].astype("float64")})
    datos["respuesta"] = pd.read_stata(archivo, columns=[religion])[religion].astype(str).map(limpiar)
    if anio == OLEADAS[0] and set(datos.pais) != set(PAISES):
        sys.exit(f"{anio}: los países de la oleada no son los de PAISES")
    filas = []
    for codigo, nombre in PAISES.items():
        g = datos[datos.pais == codigo]
        clases = g.respuesta.map(clase_religion)
        if clases.isna().any():
            sys.exit(f"{anio} {nombre}: respuestas de religión sin grupo en clase_religion: {sorted(set(g.respuesta[clases.isna()]))}")
        for indicador, clase in (("catolicos", "catolica"), ("no_contesta", "no_contesta")):
            si = clases == clase
            filas.append([anio, codigo, nombre, indicador, round(100 * g.peso[si].sum() / g.peso.sum(), 4), int(si.sum()), len(g)])
    return filas


def escribir_paises(carpeta, diccionario):
    filas = [f for a in OLEADAS_PAISES for f in por_pais(carpeta, a, diccionario)]
    with open(SALIDA_PAISES, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "codigo", "territorio", "indicador", "porcentaje", "casos", "casos_territorio"])
        w.writerows(filas)
    print(f"{SALIDA_PAISES.name}: {len(filas)} filas, {len(PAISES)} países en {OLEADAS_PAISES}")


def porcentajes(datos, anio):
    filas = []
    for ind in PREGUNTAS.values():
        if ind not in datos:
            continue
        total = datos.peso.sum()
        for respuesta, h in datos.groupby(ind):
            filas.append([anio, "Argentina", ind, respuesta, round(100 * h.peso.sum() / total, 4), len(h), len(datos)])
    return filas


def leer_tablas():
    with open(LUGARES, encoding="utf-8", newline="") as f:
        lugares = {r["ciudad"]: r for r in csv.DictReader(f)}
    assert {r["provincia"] for r in lugares.values()} <= set(REGION_DE), f"{LUGARES.name} nombra una provincia que no conozco"
    with open(CORRECCIONES, encoding="utf-8", newline="") as f:
        correcciones = {(int(r["anio"]), r["region_encuesta"], r["ciudad"]): (r["region"], r["provincia"]) for r in csv.DictReader(f)}
    for region, prov in correcciones.values():
        assert region in REGIONES, f"{CORRECCIONES.name} nombra una región que no es del INDEC: {region}"
        assert prov == "" or REGION_DE[prov] == region, f"{CORRECCIONES.name}: {prov} no es de {region}"
    return lugares, correcciones


def asignar_regiones(datos, anio, lugares, correcciones, usadas):
    """La región del INDEC y la provincia de cada persona ("" si no tiene). Frena si no puede decidir."""
    if anio in OLEADAS_SIN_REGION:
        return [""] * len(datos), [""] * len(datos)
    provincias_norm = {norm(p): p for p in REGION_DE}
    regiones, provincias, problemas = [], [], set()
    for reg, ciu in zip(datos.region_encuesta, datos.ciudad):
        clave = (anio, reg, ciu)
        lugar = lugares.get(ciu)
        if clave in correcciones:
            usadas.add(clave)
            regiones.append(correcciones[clave][0])
            provincias.append(correcciones[clave][1])
            continue
        if lugar is None:
            if ciu.startswith("AR:"):
                problemas.add(f"{anio}: la ciudad {ciu!r} no está en {LUGARES.name}")
            regiones.append("")
            provincias.append("")
            continue
        prov = lugar["provincia"]
        region = "Gran Buenos Aires" if prov == "Buenos Aires" and lugar["conurbano"] == "si" else REGION_DE[prov]
        partes = reg.removeprefix("AR: ").split("/")
        macro = norm(partes[0])
        if macro in COMPATIBLES and region not in COMPATIBLES[macro] and not (macro in ("noreste", "nordeste") and prov == "Entre Ríos"):
            problemas.add(f"{anio}: la región {reg!r} y la ciudad {ciu!r} no coinciden: falta una fila en {CORRECCIONES.name}")
        # si la región de la encuesta nombra otra provincia de la misma región (Villa Manzano anotada en Neuquén y no en Río Negro),
        # manda la provincia de la encuesta. Si es de otra región, hace falta una corrección
        nombrada = provincias_norm.get(norm(partes[-1])) if len(partes) == 2 else None
        if nombrada and nombrada != prov and not (nombrada == "Buenos Aires" and prov == "CABA"):
            if REGION_DE[nombrada] != region:
                problemas.add(f"{anio}: la región {reg!r} nombra una provincia de otra región que la ciudad {ciu!r}: falta una fila en {CORRECCIONES.name}")
            prov = nombrada
        regiones.append(region)
        provincias.append(prov)
    if problemas:
        sys.exit("\n".join(sorted(problemas)))
    return regiones, provincias


def por_region(oleadas, zonas=False):
    """Junta las oleadas de cada período: una fila por período, territorio y pregunta, con la proporción que la resume.

    Una región puede no tener casos en todas las oleadas de su período (el Noreste de 1997-2002 sale de 2001 y 2002). Por eso cada
    región lleva también el país en las mismas oleadas y con el mismo peso de cada oleada que ella (pais_mismas_oleadas): la
    comparación con el país se hace contra esa cifra, no contra la fila Argentina del período.
    """
    filas, sin_cifra = [], []
    for periodo, anios in PERIODOS.items():
        todas = pd.concat([oleadas[a].assign(anio=a, peso=oleadas[a].peso / oleadas[a].peso.mean()) for a in anios])
        if zonas:
            todas = todas.assign(region=todas.region.map(lambda r: ZONA_DE_REGION.get(r, "")))
        for ind, es, nombre in RESUMEN:
            con = todas[todas.anio.isin([a for a in anios if ind in oleadas[a]])]
            if con.empty:
                continue
            con = con.assign(si=con[ind].map(es))
            sin_region = int((con.region == "").sum())
            pais_oleada = {a: h.peso[h.si].sum() / h.peso.sum() for a, h in con.groupby("anio")}
            for territorio in ["Argentina"] + (ZONAS if zonas else REGIONES):
                g = con if territorio == "Argentina" else con[con.region == territorio]
                if len(g) < MINIMO:
                    sin_cifra.append(f"{periodo} {territorio} {nombre}: {len(g)} casos")
                    continue
                provincias, comparacion = "", ""
                if territorio != "Argentina":
                    provincias = ", ".join(f"{p} {n}" for p, n in sorted(g.provincia.replace("", "sin provincia").value_counts().items()))
                    pesos = g.groupby("anio").peso.sum()
                    comparacion = round(100 * sum(pesos[a] * pais_oleada[a] for a in pesos.index) / pesos.sum(), 4)
                filas.append([periodo, " ".join(str(a) for a in sorted(g.anio.unique())), territorio, nombre,
                              round(100 * g.peso[g.si].sum() / g.peso.sum(), 4), int(g.si.sum()), len(g), comparacion, provincias,
                              sin_region])
    return filas, sin_cifra


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--fuentes", required=True, type=Path)
    ap.add_argument("--solo-paises", action="store_true", help="solo la tabla por país")
    opciones = ap.parse_args()
    carpeta = opciones.fuentes.resolve()
    if carpeta == RAIZ or RAIZ in carpeta.parents:
        sys.exit("Los microdatos van fuera del repositorio")
    dic = pd.read_excel(carpeta / "diccionario.xlsx", header=0)
    dic.columns = [str(c) for c in dic.columns]
    diccionario = {}
    for clave in list(PREGUNTAS) + ["X_001", "X_004"]:
        fila = dic[dic.iloc[:, 0] == clave].iloc[0]
        diccionario[clave] = {a: fila[f"LAT{a}"] for a in OLEADAS if isinstance(fila[f"LAT{a}"], str)}
    if opciones.solo_paises:
        escribir_paises(carpeta, diccionario)
        return
    lugares, correcciones = leer_tablas()

    filas, problemas, oleadas, usadas = [], [], {}, set()
    publicadas = {(int(r["anio"]), r["indicador"]): float(r["valor"]) for r in csv.DictReader(open(PUBLICADAS, encoding="utf-8"))
                  if r["fuente"] == "Latinobarómetro" and r["territorio"] == "Argentina"}
    for anio in OLEADAS:
        datos, archivo = leer_oleada(carpeta, anio, diccionario)
        datos["region"], datos["provincia"] = asignar_regiones(datos, anio, lugares, correcciones, usadas)
        oleadas[anio] = datos
        suyas = porcentajes(datos, anio)
        filas += suyas
        calc = {"apoyo_democracia": sum(f[4] for f in suyas if f[2] == "apoyo_democracia" and es_apoyo(f[3])),
                "satisfaccion_democracia": sum(f[4] for f in suyas if f[2] == "satisfaccion_democracia" and es_satisfecho(f[3]))}
        for ind, valor in calc.items():
            dif = abs(valor - publicadas[(anio, ind)])
            if dif > TOLERANCIA and (anio, ind) not in DIFERENCIAS:
                problemas.append(f"{anio} {ind}: da {valor:.1f} y el Informe 2024 publica {publicadas[(anio, ind)]:.0f}")
        sin = (datos.region == "").sum()
        print(f"{anio} {archivo}: {len(datos)} casos ({sin} sin región), apoyo {calc['apoyo_democracia']:.1f}, "
              f"satisfacción {calc['satisfaccion_democracia']:.1f}")
    sin_clase = sorted({f[3] for f in filas if f[2] == "religion" and clase_religion(f[3]) is None})
    if sin_clase:
        problemas.append(f"Respuestas de religión sin grupo en clase_religion: {sin_clase}")
    if problemas:
        sys.exit("No coincide con lo publicado:\n" + "\n".join(problemas))
    sobran = set(correcciones) - usadas
    if sobran:
        sys.exit(f"{CORRECCIONES.name} tiene filas que no corresponden a ningún caso: {sorted(sobran)}")
    regionales, sin_cifra = por_region(oleadas)
    zonales, sin_cifra_zonas = por_region(oleadas, zonas=True)

    with open(SALIDA, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "territorio", "indicador", "respuesta", "porcentaje", "casos", "casos_territorio"])
        w.writerows(filas)
    with open(SALIDA_REGIONES, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(ENCABEZADO_REGIONES)
        w.writerows(regionales)
    print(f"{SALIDA.name}: {len(filas)} filas. Las 24 oleadas coinciden con el Informe 2024, salvo {len(DIFERENCIAS)} anotadas en DIFERENCIAS")
    print(f"{SALIDA_REGIONES.name}: {len(regionales)} filas en {len(PERIODOS)} períodos")
    with open(SALIDA_ZONAS, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(ENCABEZADO_REGIONES)
        w.writerows(zonales)
    print(f"{SALIDA_ZONAS.name}: {len(zonales)} filas, en las cuatro zonas de Pew")
    escribir_paises(carpeta, diccionario)
    for s in sin_cifra_zonas:
        print(f"  zonas, sin cifra, menos de {MINIMO} casos: {s}")
    for s in sin_cifra:
        print(f"  sin cifra, menos de {MINIMO} casos: {s}")


if __name__ == "__main__":
    main()
