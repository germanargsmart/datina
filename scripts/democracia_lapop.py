"""LAPOP (Barómetro de las Américas) para Democracia y creencias: la Argentina en cada ronda, y sus regiones, desde los microdatos.

Se corre una vez por ronda nueva y deja en datos/manual/ dos tablas:

democracia_lapop.csv: la Argentina, una fila por ronda y pregunta: anio, indicador, porcentaje, promedio, margen, casos,
casos_validos, casos_ronda, universo, modo, archivo, doi.
- Cada pregunta se resume en una proporción (RESUMEN): apoyo a la democracia (ING4, 5 a 7 en la escala de 1 a 7), satisfacción
  (PN4, muy satisfecho y satisfecho), derechos básicos protegidos (B3, 5 a 7), confianza en las elecciones (B47A, 5 a 7),
  confianza en la Iglesia Católica (B20, 5 a 7), católicos y sin religión (Q3C, que en 2019 y 2023 se llama Q3CN).
- La base son las respuestas válidas: "no sabe" y "no contesta" quedan fuera, como en los informes de LAPOP. Es otra base que la de
  Latinobarómetro (que los deja en el denominador): las dos fuentes no se comparan en nivel.
- promedio: el de la escala de 1 a 7, en las preguntas que la tienen.
- margen: la mitad del intervalo de 95%, en puntos, con el diseño de la muestra (estratos `estratopri` y unidades primarias `upm`,
  por linealización). Sin el diseño, un margen de muestreo simple da menos.
- Ponderador: `wt` de cada ronda. 2008 y 2010 no lo traen: son autoponderadas.
- El control final compara las 13 cifras que LAPOP publicó para la Argentina (democracia_encuestas.csv: B3 de 2008 a 2021, B47A
  de 2012 a 2021 y el promedio de ING4 de 2026) y frena si alguna se separa más de TOLERANCIA.

democracia_lapop_regiones.csv: las seis regiones del INDEC y el país, en tres períodos fijados antes de mirar los resultados
(PERIODOS): periodo, oleadas, territorio, indicador, porcentaje, margen, casos, casos_territorio, pais_mismas_oleadas, provincias,
casos_sin_region. Mismas columnas y mismas reglas que democracia_latinobarometro_regiones.csv.
- La provincia sale de `prov` (en 2026, `level1`). Las etiquetas "AMBA" de 2010 a 2019 reúnen la CABA y el conurbano: la
  separa el municipio. En 2008 la base no trae la CABA, y el municipio Avellaneda tiene 134 casos: casi seguro reúne a la Capital,
  pero no hay cómo separarla. Va en el Gran Buenos Aires con la provincia "CABA o Avellaneda".
- En Buenos Aires, el municipio dice si es de los 24 partidos del Gran Buenos Aires (datos/manual/democracia_lapop_lugares.csv).
  Un municipio de Buenos Aires con casos que no está ahí frena el programa.
- La región sale de la provincia, no del estrato de LAPOP, que cambia entre rondas (La Pampa está en el estrato de Buenos Aires en
  2012 y en Centro en 2014, y La Rioja en Cuyo en 2008). El estrato se usa como control: si no es compatible con la región, frena.
- 2021 queda fuera de las regiones (RONDAS_SIN_REGION).
- Al juntar rondas, el ponderador de cada una se divide por su promedio: cada ronda pesa por sus casos. Una celda con menos de
  MINIMO casos no lleva cifra.

Los microdatos no se suben al repositorio ni al sitio: quedan en la carpeta de --fuentes, fuera del repositorio. El acuerdo de uso de
LAPOP prohíbe pasar los archivos a otros. Lo que sale de acá son agregados.

Uso: python scripts/democracia_lapop.py --fuentes CARPETA
CARPETA tiene los .dta de cada ronda tal como se bajaron el 28 de noviembre de 2026: de 2008 a 2021 de
https://lapop.app.vanderbilt.edu/datasets/ y 2023 y 2026 de https://www.vanderbilt.edu/center-for-global-democracy/data/ (usuario
gratis). El de 2026 es el archivo de los 21 países de esa ronda: se toma la Argentina (país 17).
"""
import argparse
import csv
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
MANUAL = RAIZ / "datos" / "manual"
SALIDA = MANUAL / "democracia_lapop.csv"
SALIDA_REGIONES = MANUAL / "democracia_lapop_regiones.csv"
SALIDA_ZONAS = MANUAL / "democracia_lapop_zonas.csv"
LUGARES = MANUAL / "democracia_lapop_lugares.csv"
PUBLICADAS = MANUAL / "democracia_encuestas.csv"
ARGENTINA = 17
TOLERANCIA = 0.15

# año de campo -> (archivo, modo, universo, DOI del archivo en la página de donde se bajó). El universo es la edad de votar: 18 años
# hasta 2012 y 16 desde la ley de noviembre de 2012 (las bases de 2014 en adelante tienen decenas de casos de 16 y 17 años, la de
# 2012 tiene dos de 17). 2026: cara a cara con una muestra nueva (informe técnico general de la ronda, versión 4.0, p. 1)
RONDAS = {
    2008: ("arg_2008_*.dta", "cara a cara", "18 años o más", "10.15695/lapop/IOQN8319"),
    2010: ("arg_2010_*.dta", "cara a cara", "18 años o más", "10.15695/lapop/FZZF6480"),
    2012: ("arg_2012_*.dta", "cara a cara", "18 años o más", "10.15695/lapop/JHCF2512"),
    2014: ("arg_2014_*.dta", "cara a cara", "16 años o más", "10.15695/lapop/AUSZ4909"),
    2017: ("arg_2017_*.dta", "cara a cara", "16 años o más", "10.15695/lapop/FZGC9840"),
    2019: ("arg_2019_*.dta", "cara a cara", "16 años o más", "10.15695/lapop/GBHH6752"),
    2021: ("arg_2021_*.dta", "telefónica, a celulares", "16 años o más, con celular", "10.15695/lapop/FWAN2243"),
    2023: ("ARG_2023_*.dta", "cara a cara", "16 años o más", "10.15695/lapop/CGD1439"),
    2026: ("2026_merge_*.dta", "cara a cara, con una muestra nueva sobre el último censo y menos casos", "16 años o más", ""),
}
RONDAS_SIN_REGION = {
    2021: "fue telefónica, a celulares, con otro marco muestral, y la base no trae la provincia",
}
# fijados el 28 de noviembre de 2026, de a tres rondas cara a cara (dos la última), sin mirar los resultados
PERIODOS = {"2008-2012": [2008, 2010, 2012], "2014-2019": [2014, 2017, 2019], "2023-2026": [2023, 2026]}
MINIMO = 100
ENCABEZADO_REGIONES = ["periodo", "oleadas", "territorio", "indicador", "porcentaje", "margen", "casos", "casos_territorio",
                       "pais_mismas_oleadas", "provincias", "casos_sin_region"]
REGIONES = ["Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"]
# las cuatro zonas de Pew, para mostrar las tres encuestas en el mismo mapa (democracia_pew.py): el Norte junta el Noroeste y el
# Noreste, y el Sur, Cuyo y la Patagonia
ZONAS = ["AMBA", "Centro", "Norte", "Sur"]
ZONA_DE_REGION = {"Gran Buenos Aires": "AMBA", "Pampeana": "Centro", "Noroeste": "Norte", "Noreste": "Norte", "Cuyo": "Sur",
                  "Patagonia": "Sur"}
REGION_DE = {"CABA": "Gran Buenos Aires", "Buenos Aires": "Pampeana", "Córdoba": "Pampeana", "Entre Ríos": "Pampeana", "La Pampa": "Pampeana",
             "Santa Fe": "Pampeana", "Catamarca": "Noroeste", "Jujuy": "Noroeste", "La Rioja": "Noroeste", "Salta": "Noroeste",
             "Santiago del Estero": "Noroeste", "Tucumán": "Noroeste", "Chaco": "Noreste", "Corrientes": "Noreste", "Formosa": "Noreste",
             "Misiones": "Noreste", "Mendoza": "Cuyo", "San Juan": "Cuyo", "San Luis": "Cuyo", "Chubut": "Patagonia", "Neuquén": "Patagonia",
             "Río Negro": "Patagonia", "Santa Cruz": "Patagonia", "Tierra del Fuego": "Patagonia"}

# variable -> (indicador, qué cuenta como sí, si tiene escala de 1 a 7)
RESUMEN = {
    "ing4": ("apoyo_democracia", lambda v: v >= 5, True),
    "pn4": ("satisfaccion_democracia", lambda v: v <= 2, False),
    "b3": ("derechos_basicos_protegidos", lambda v: v >= 5, True),
    "b47a": ("confianza_elecciones", lambda v: v >= 5, True),
    "b20": ("confianza_iglesia", lambda v: v >= 5, True),
    "religion_cat": ("catolicos", lambda v: v == 1, False),
    "religion_sin": ("sin_religion", lambda v: v.isin([4, 11]), False),
}
# lo que LAPOP publicó (democracia_encuestas.csv) -> (variable, porcentaje o promedio)
PUBLICADO = {"derechos_basicos_protegidos": ("b3", "porcentaje"), "confianza_elecciones": ("b47a", "porcentaje"),
             "apoyo_democracia_promedio": ("ing4", "promedio")}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower().translate(str.maketrans("áéíóúüñ", "aeiouun")))


PROVINCIA_NORM = {norm(p): p for p in REGION_DE} | {"cordova": "Córdoba"}


def compatibles(estrato):
    """Las regiones del INDEC que puede tener cada estrato de LAPOP (sirve de control, no decide)."""
    n = norm(estrato)
    if n.startswith("ambay"):  # 2008 y 2010: "AMBA y Provincia de Buenos Aires"
        return {"Gran Buenos Aires", "Pampeana"}
    if n.startswith("amba") or n in ("gba", "capitalfederal", "metropolitanarea", "caba"):
        return {"Gran Buenos Aires"}
    if n.startswith("prov") or n == "pampeana":
        return {"Pampeana"}
    if n == "centro":  # en 2026 el Centro reúne el interior de Buenos Aires, la Pampeana y Cuyo
        return {"Pampeana", "Cuyo"}
    if n.startswith("noreste") or n == "nea":
        return {"Noreste"}
    if n.startswith("noroeste") or n == "noa":
        return {"Noroeste"}
    if n == "norte":
        return {"Noroeste", "Noreste"}
    if n == "cuyo":  # en 2008 La Rioja está en el estrato de Cuyo
        return {"Cuyo", "Noroeste"}
    if n in ("patagonia", "sur"):
        return {"Patagonia"}
    sys.exit(f"Estrato de LAPOP que no conozco: {estrato!r}")


def leer_ronda(carpeta: Path, anio: int):
    patron = RONDAS[anio][0]
    archivos = sorted(carpeta.glob(patron))
    if len(archivos) != 1:
        sys.exit(f"{anio}: tiene que haber un solo {patron} en {carpeta}, hay {len(archivos)}")
    archivo = archivos[0]
    it = pd.read_stata(archivo, iterator=True)
    etiquetas_var = it.variable_labels()
    valores = it.value_labels()
    etiqueta_de = dict(zip(etiquetas_var, it._lbllist))
    cols = {c.lower(): c for c in etiquetas_var}
    pedidas = ["pais", "wt", "estratopri", "strata", "region", "upm", "prov", "level1", "municipio", "level2",
               "ing4", "pn4", "b3", "b47a", "b20", "q3c", "q3cn"]
    crudo = pd.read_stata(archivo, columns=[cols[c] for c in pedidas if c in cols], convert_categoricals=False)
    crudo.columns = [c.lower() for c in crudo.columns]
    crudo = crudo[crudo.pais == ARGENTINA].reset_index(drop=True)

    def etiqueta(var, v):
        return str(valores.get(etiqueta_de[cols[var]], {}).get(v, "")).strip() if pd.notna(v) else ""

    datos = pd.DataFrame({"peso": crudo["wt"].astype(float) if "wt" in crudo else 1.0}, index=crudo.index)
    for v in ("ing4", "pn4", "b3", "b47a", "b20"):
        if v in crudo and crudo[v].notna().any():
            datos[v] = crudo[v]
    rel = next((v for v in ("q3c", "q3cn") if v in crudo and crudo[v].notna().any()), None)
    if rel:
        datos["religion_cat"] = crudo[rel]
        datos["religion_sin"] = crudo[rel]
    # diseño: estrato y unidad primaria de la ronda
    estrato = "estratopri" if "estratopri" in crudo else "strata"
    datos["estrato"] = crudo[estrato].astype(str)
    datos["upm"] = crudo["upm"].astype(str)
    # lugar
    vprov = "prov" if "prov" in crudo and crudo["prov"].notna().any() else "level1"
    vmuni = "municipio" if "municipio" in crudo else ("level2" if "level2" in crudo else None)
    vest = "estratopri" if "estratopri" in crudo else "region"
    datos["prov_lapop"] = [etiqueta(vprov, v) for v in crudo[vprov]] if vprov in crudo else ""
    datos["municipio"] = [etiqueta(vmuni, v) for v in crudo[vmuni]] if vmuni else ""
    datos["estrato_lapop"] = [etiqueta(vest, v) for v in crudo[vest]]
    return datos, archivo.name


def leer_lugares():
    with open(LUGARES, encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert all(r["conurbano"] in ("si", "no") for r in filas), f"{LUGARES.name}: conurbano tiene que ser si o no"
    assert len({r["municipio"] for r in filas}) == len(filas), f"{LUGARES.name}: hay municipios repetidos"
    return {r["municipio"]: r for r in filas}


def asignar_regiones(datos, anio, lugares, usados):
    """La región del INDEC y la provincia de cada persona. Frena si no puede decidir o si no coincide con el estrato."""
    if anio in RONDAS_SIN_REGION:
        return [""] * len(datos), [""] * len(datos)
    regiones, provincias, problemas = [], [], set()
    for prov_l, muni, est in zip(datos.prov_lapop, datos.municipio, datos.estrato_lapop):
        n = norm(prov_l)
        if anio == 2008 and muni == "Avellaneda":
            # 134 casos, unas diez veces lo que le toca al partido, y la base no trae la CABA: casi seguro reúne a la Capital,
            # pero no hay cómo separarla (el tamaño del lugar no coincide). Es Gran Buenos Aires en los dos casos
            usados.add(muni)
            regiones.append("Gran Buenos Aires")
            provincias.append("CABA o Avellaneda")
            continue
        if norm(muni) == "caba" or norm(muni).startswith("comuna") or n == "caba":
            prov = "CABA"
        elif n.startswith("amba") or n.startswith("prov") or n == "buenosaires":
            prov = "Buenos Aires"
        elif n in PROVINCIA_NORM:
            prov = PROVINCIA_NORM[n]
        else:
            problemas.add(f"{anio}: provincia de LAPOP que no conozco: {prov_l!r}")
            regiones.append("")
            provincias.append("")
            continue
        region = REGION_DE[prov]
        if prov == "Buenos Aires":
            lugar = lugares.get(muni)
            if lugar is None:
                problemas.add(f"{anio}: el municipio {muni!r} de Buenos Aires no está en {LUGARES.name}")
            else:
                usados.add(muni)
                region = "Gran Buenos Aires" if lugar["conurbano"] == "si" else "Pampeana"
        if region not in compatibles(est):
            problemas.add(f"{anio}: {prov_l!r}, {muni!r} da {region} y el estrato de LAPOP es {est!r}")
        regiones.append(region)
        provincias.append(prov)
    if problemas:
        sys.exit("\n".join(sorted(problemas)))
    return regiones, provincias


def proporcion(g, si, estratos, upms):
    """Proporción ponderada y la mitad del intervalo de 95% con el diseño (linealización de un cociente, con conglomerados en
    estratos). g es todo el conjunto, con dominio = 1 en las personas que cuentan: así la varianza tiene en cuenta que el tamaño
    del dominio también es aleatorio. Un estrato con una sola unidad primaria no aporta varianza."""
    w = g.peso.to_numpy() * g.dominio.to_numpy()
    y = si.to_numpy().astype(float)
    total = w.sum()
    p = (w * y).sum() / total
    z = pd.Series(w * (y - p) / total, index=g.index)
    por_upm = z.groupby([estratos, upms]).sum()
    var = 0.0
    for _, zs in por_upm.groupby(level=0):
        n = len(zs)
        if n > 1:
            var += n / (n - 1) * ((zs - zs.mean()) ** 2).sum()
    return 100 * p, 196 * np.sqrt(var)


def por_ronda(datos, anio, archivo):
    filas, calc = [], {}
    for var, (ind, es, escala) in RESUMEN.items():
        if var not in datos:
            continue
        g = datos.assign(dominio=datos[var].notna().astype(int))
        validos = g[g.dominio == 1]
        si = es(g[var].fillna(-1)) & (g.dominio == 1)
        p, margen = proporcion(g, si, g.estrato, g.upm)
        promedio = round((validos.peso * validos[var]).sum() / validos.peso.sum(), 4) if escala else ""
        calc[var] = {"porcentaje": p, "promedio": promedio}
        filas.append([anio, "Argentina", ind, round(p, 4), promedio, round(margen, 4), int(si.sum()), len(validos), len(datos),
                      RONDAS[anio][2], RONDAS[anio][1], archivo, RONDAS[anio][3]])
    return filas, calc


def por_region(rondas, zonas=False):
    """Como en Latinobarómetro: una fila por período, territorio y pregunta, y cada región con el país en sus mismas rondas."""
    filas, sin_cifra = [], []
    for periodo, anios in PERIODOS.items():
        todas = pd.concat([rondas[a].assign(anio=a, peso=rondas[a].peso / rondas[a].peso.mean(),
                                            estrato=f"{a}-" + rondas[a].estrato, upm=f"{a}-" + rondas[a].upm) for a in anios],
                          ignore_index=True)
        if zonas:
            todas = todas.assign(region=todas.region.map(lambda r: ZONA_DE_REGION.get(r, "")))
        for var, (ind, es, _) in RESUMEN.items():
            if var not in todas:
                continue
            con = todas[todas[var].notna()]
            if con.empty:
                continue
            con = con.assign(si=es(con[var]))
            sin_region = int((con.region == "").sum())
            pais_ronda = {a: h.peso[h.si].sum() / h.peso.sum() for a, h in con.groupby("anio")}
            for territorio in ["Argentina"] + (ZONAS if zonas else REGIONES):
                dominio = (con.region == territorio) if territorio != "Argentina" else pd.Series(True, index=con.index)
                g = con[dominio]
                if len(g) < MINIMO:
                    sin_cifra.append(f"{periodo} {territorio} {ind}: {len(g)} casos")
                    continue
                p, margen = proporcion(con.assign(dominio=dominio.astype(int)), con.si & dominio, con.estrato, con.upm)
                provincias, comparacion = "", ""
                if territorio != "Argentina":
                    provincias = ", ".join(f"{pr} {n}" for pr, n in sorted(g.provincia.value_counts().items()))
                    pesos = g.groupby("anio").peso.sum()
                    comparacion = round(100 * sum(pesos[a] * pais_ronda[a] for a in pesos.index) / pesos.sum(), 4)
                filas.append([periodo, " ".join(str(a) for a in sorted(g.anio.unique())), territorio, ind, round(p, 4),
                              round(margen, 4), int(g.si.sum()), len(g), comparacion, provincias, sin_region])
    return filas, sin_cifra


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--fuentes", required=True, type=Path)
    carpeta = ap.parse_args().fuentes.resolve()
    if carpeta == RAIZ or RAIZ in carpeta.parents:
        sys.exit("Los microdatos van fuera del repositorio")
    lugares = leer_lugares()
    publicadas = {(int(r["anio"]), r["indicador"]): float(r["valor"]) for r in csv.DictReader(open(PUBLICADAS, encoding="utf-8"))
                  if r["fuente"] == "LAPOP" and r["territorio"] == "Argentina"}
    filas, problemas, rondas, usados = [], [], {}, set()
    for anio in RONDAS:
        datos, archivo = leer_ronda(carpeta, anio)
        datos["region"], datos["provincia"] = asignar_regiones(datos, anio, lugares, usados)
        rondas[anio] = datos
        suyas, calc = por_ronda(datos, anio, archivo)
        filas += suyas
        for (a, ind), valor in publicadas.items():
            if a != anio or ind not in PUBLICADO:
                continue
            var, cual = PUBLICADO[ind]
            if var not in calc:
                problemas.append(f"{anio} {ind}: LAPOP lo publica y la base no trae {var}")
                continue
            dif = abs(calc[var][cual] - valor)
            if dif > TOLERANCIA:
                problemas.append(f"{anio} {ind}: da {calc[var][cual]:.2f} y LAPOP publica {valor}")
        sin = (datos.region == "").sum()
        print(f"{anio} {archivo}: {len(datos)} casos ({sin} sin región), "
              + ", ".join(f"{RESUMEN[v][0]} {c['porcentaje']:.1f}" for v, c in calc.items()))
    if problemas:
        sys.exit("No coincide con lo publicado por LAPOP:\n" + "\n".join(problemas))
    sobran = set(lugares) - usados
    if sobran:
        sys.exit(f"{LUGARES.name} tiene municipios sin casos: {sorted(sobran)}")
    con_region = {a: rondas[a] for a in sorted({a for v in PERIODOS.values() for a in v})}
    regionales, sin_cifra = por_region(con_region)
    zonales, sin_cifra_zonas = por_region(con_region, zonas=True)

    with open(SALIDA, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "territorio", "indicador", "porcentaje", "promedio", "margen", "casos", "casos_validos", "casos_ronda",
                    "universo", "modo", "archivo", "doi"])
        w.writerows(filas)
    with open(SALIDA_REGIONES, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(ENCABEZADO_REGIONES)
        w.writerows(regionales)
    print(f"{SALIDA.name}: {len(filas)} filas. Las {sum(1 for k in publicadas if k[1] in PUBLICADO)} cifras publicadas por LAPOP coinciden")
    print(f"{SALIDA_REGIONES.name}: {len(regionales)} filas en {len(PERIODOS)} períodos")
    with open(SALIDA_ZONAS, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(ENCABEZADO_REGIONES)
        w.writerows(zonales)
    print(f"{SALIDA_ZONAS.name}: {len(zonales)} filas, en las cuatro zonas de Pew")
    for s in sin_cifra_zonas:
        print(f"  zonas, sin cifra, menos de {MINIMO} casos: {s}")
    for s in sin_cifra:
        print(f"  sin cifra, menos de {MINIMO} casos: {s}")


if __name__ == "__main__":
    main()
