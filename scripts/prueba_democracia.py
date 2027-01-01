"""Controla las tablas a mano de Democracia y creencias (datos/manual/democracia_*.csv), sin red.

- democracia_encuestas.csv: las cifras que las encuestas publicaron en sus informes, transcriptas a mano el 28 de noviembre de
  2026 desde la investigación (docs/investigacion/reports/Democracia y religión en Argentina.md), solo las de estado "Primaria".
  Cada fila tiene que decir de qué documento sale, en qué lugar (página, tabla o gráfico) y su dirección.
- democracia_vdem.csv: la Argentina de V-Dem, que escribe scripts/democracia_vdem.py.
- democracia_latinobarometro.csv: los porcentajes de la Argentina en cada oleada, que escribe scripts/democracia_latinobarometro.py.
- democracia_latinobarometro_regiones.csv: el país y las seis regiones del INDEC por período, del mismo programa.
- democracia_lapop.csv y democracia_lapop_regiones.csv: lo mismo de LAPOP, que escribe scripts/democracia_lapop.py.
- democracia_latinobarometro_zonas.csv y democracia_lapop_zonas.csv: las mismas dos encuestas en las cuatro zonas de Pew.
- democracia_pew.csv y democracia_pew_regiones.csv: la Argentina en cada encuesta de Pew y sus cuatro zonas por período, que
  escribe scripts/democracia_pew.py.
- Las tablas de Mapa de creencias que arma scripts/democracia_sitio.py (desde el 29 de noviembre de 2026): cada serie con su pregunta,
  sin filas repetidas, Latinobarómetro 2020 hueco solo en religión y con su nota, las cifras del informe 2024 de Latinobarómetro, todas
  las respuestas de religión con su grupo, las seis regiones del CONICET y la libertad de religión de V-Dem en la escala de 0 a 4.
- La vista Países de Mapa de creencias (desde el 21 de diciembre de 2026): los ocho países, la Argentina igual que en su propia tabla, y la primera
  oleada a menos de un punto de lo que publica el informe de religión de Latinobarómetro (p. 10).

Uso: python scripts/prueba_democracia.py (termina con 1 y dice qué falla).
"""
import csv
import sys
from collections import Counter
from pathlib import Path

MANUAL = Path(__file__).resolve().parent.parent / "datos" / "manual"
COLUMNAS = ["fuente", "anio", "campo", "territorio", "indicador", "valor", "unidad", "universo", "documento", "lugar", "url", "nota"]
FUENTES = {"Latinobarómetro", "Pew", "LAPOP", "CONICET"}
# las 24 oleadas con microdatos (Informe 2024) y la medición de 2026
OLEADAS_LB = {1995, 1996, 1997, 1998, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2013, 2015, 2016, 2017,
              2018, 2020, 2023, 2024, 2026}
REGIONES_CONICET = {"AMBA", "Centro", "NEA", "NOA", "Cuyo", "Patagonia"}
# Pew: solo la identidad, la creencia en Dios y la reencarnación se comparan entre 2013-14 y 2024 (Informe 2026, nota 15)
PEW_COMPARABLES = {"religion_catolica", "religion_evangelica", "sin_religion", "cree_en_dios", "cree_reencarnacion", "pentecostales_entre_evangelicos"}
PEW_RELIGION = PEW_COMPARABLES | {"religion_muy_importante", "reza_a_diario"}
# las regiones de democracia_latinobarometro_regiones.csv, sus períodos y el mínimo de casos (los de scripts/democracia_latinobarometro.py)
REGIONES_LB = {"Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"}
PERIODOS_LB = {"1997-2002", "2003-2006", "2007-2010", "2011-2016", "2017-2024"}
INDICADORES_LB = {"apoyo_democracia", "satisfaccion_democracia", "catolicos", "evangelicos", "sin_religion", "confianza_iglesia"}
MINIMO_LB = 100
# Pew por zona (scripts/democracia_pew.py): las cuatro zonas de Pew, no las regiones del INDEC
ZONAS_PEW = ["AMBA", "Centro", "Norte", "Sur"]
PERIODOS_PEW = {"2009-2015", "2017-2019", "2023-2025"}
INDICADORES_PEW_REG = {"satisfaccion_democracia", "religion_muy_importante", "religion_catolica", "sin_religion",
                       "libertad_decir_muy_importante"}
SIN_DATOS_PEW = {("2009-2015", "satisfaccion_democracia"), ("2009-2015", "libertad_decir_muy_importante")}
# LAPOP (scripts/democracia_lapop.py): las rondas, las preguntas, los períodos de las regiones y las celdas con menos de 100 casos
RONDAS_LAPOP = {2008, 2010, 2012, 2014, 2017, 2019, 2021, 2023, 2026}
INDICADORES_LAPOP = {"apoyo_democracia", "satisfaccion_democracia", "derechos_basicos_protegidos", "confianza_elecciones",
                     "confianza_iglesia", "catolicos", "sin_religion"}
PERIODOS_LAPOP = {"2008-2012", "2014-2019", "2023-2026"}
FALTAN_LAPOP = {("2008-2012", "confianza_elecciones", "Patagonia"), ("2023-2026", "confianza_iglesia", "Patagonia"),
                ("2023-2026", "catolicos", "Patagonia"), ("2023-2026", "sin_religion", "Patagonia")}
# sumas de la tabla 7 del CONICET que pasan de 100 y se aceptan con su motivo (la fila lo dice en su nota)
ACEPTADAS = {("2019", "Patagonia"): "51,3 + 24,4 + 24,4 = 100,1 en la tabla 7. La tabla 5 da 51,0 y 24,3. Se consulta a los autores"}


def controlar_encuestas(filas):
    problemas = []
    if not filas or list(filas[0].keys()) != COLUMNAS:
        return ["democracia_encuestas.csv no tiene las columnas esperadas"]
    for i, r in enumerate(filas, start=2):
        donde = f"fila {i} ({r['fuente']} {r['anio']} {r['territorio']} {r['indicador']})"
        if r["fuente"] not in FUENTES:
            problemas.append(f"{donde}: fuente desconocida")
        for c in ("documento", "lugar", "url", "unidad", "universo"):
            if not r[c].strip():
                problemas.append(f"{donde}: falta {c}")
        if not r["url"].startswith("https://"):
            problemas.append(f"{donde}: la dirección no es https")
        if ";" in r["nota"]:
            problemas.append(f"{donde}: la nota tiene punto y coma")
        try:
            valor = float(r["valor"])
        except ValueError:
            problemas.append(f"{donde}: el valor no es un número")
            continue
        if r["unidad"].startswith("%") and not 0 <= valor <= 100:
            problemas.append(f"{donde}: un porcentaje fuera de 0 a 100")
        if r["fuente"] == "LAPOP" and r["anio"] == "2021" and "telefónica" not in r["nota"]:
            problemas.append(f"{donde}: LAPOP 2021 fue telefónica y la fila no lo avisa")
        if r["fuente"] == "Pew" and r["indicador"] in PEW_RELIGION - PEW_COMPARABLES and "no se puede comparar" not in r["nota"]:
            problemas.append(f"{donde}: Pew dice que esta pregunta no se compara entre 2013-14 y 2024 y la fila no lo avisa")
    claves = Counter((r["fuente"], r["anio"], r["territorio"], r["indicador"]) for r in filas)
    problemas += [f"repetida: {k}" for k, n in claves.items() if n > 1]
    for ind in ("apoyo_democracia", "satisfaccion_democracia"):
        anios = {int(r["anio"]) for r in filas if r["fuente"] == "Latinobarómetro" and r["indicador"] == ind}
        esperados = OLEADAS_LB if ind == "apoyo_democracia" else OLEADAS_LB - {2026}
        if anios != esperados:
            problemas.append(f"Latinobarómetro {ind}: faltan {sorted(esperados - anios)} y sobran {sorted(anios - esperados)}")
    for anio in ("2008", "2019"):
        regiones = {r["territorio"] for r in filas if r["fuente"] == "CONICET" and r["anio"] == anio and r["territorio"] != "Argentina"}
        if regiones != REGIONES_CONICET:
            problemas.append(f"CONICET {anio}: las regiones no son las seis de la tabla 7")
        for reg in REGIONES_CONICET:
            suma = sum(float(r["valor"]) for r in filas if r["fuente"] == "CONICET" and r["anio"] == anio and r["territorio"] == reg)
            if suma > 100.05 and (anio, reg) not in ACEPTADAS:
                problemas.append(f"CONICET {anio} {reg}: católicos, evangélicos y sin filiación suman {suma}")
    return problemas


def controlar_vdem(filas):
    problemas = []
    for r in filas:
        if r["bajo"] and not float(r["bajo"]) <= float(r["valor"]) <= float(r["alto"]):
            problemas.append(f"V-Dem {r['variable']} {r['anio']}: el valor queda fuera de su banda")
    claves = Counter((r["anio"], r["variable"]) for r in filas)
    problemas += [f"V-Dem repetida: {k}" for k, n in claves.items() if n > 1]
    anios = sorted({int(r["anio"]) for r in filas})
    if anios != list(range(1789, anios[-1] + 1)):
        problemas.append("V-Dem: los años no son seguidos desde 1789")
    return problemas


def controlar_latinobarometro(filas):
    """Los porcentajes de cada oleada, territorio y pregunta suman 100 (con no sabe y no contesta dentro)."""
    problemas, sumas = [], Counter()
    for r in filas:
        sumas[(r["anio"], r["territorio"], r["indicador"])] += float(r["porcentaje"])
    problemas += [f"Latinobarómetro {k}: los porcentajes suman {s:.2f}" for k, s in sumas.items() if abs(s - 100) > 0.01]
    anios = {int(r["anio"]) for r in filas if r["territorio"] == "Argentina" and r["indicador"] == "apoyo_democracia"}
    if anios != OLEADAS_LB - {2026}:
        problemas.append(f"Latinobarómetro: las oleadas calculadas no son las 24 ({sorted(anios)})")
    if {r["territorio"] for r in filas} != {"Argentina"}:
        problemas.append("Latinobarómetro: la tabla por oleada tiene que ser solo de la Argentina (las regiones van en la tabla por período)")
    return problemas


def controlar_lapop(filas):
    """La Argentina de LAPOP por ronda: las nueve rondas, casos que cierran, margen y de dónde sale cada fila."""
    problemas = []
    claves = Counter((r["anio"], r["indicador"]) for r in filas)
    problemas += [f"LAPOP repetida: {k}" for k, n in claves.items() if n > 1]
    anios = {int(r["anio"]) for r in filas if r["indicador"] == "apoyo_democracia"}
    if anios != RONDAS_LAPOP:
        problemas.append(f"LAPOP: las rondas con apoyo a la democracia no son las nueve ({sorted(anios)})")
    for r in filas:
        donde = f"LAPOP {r['anio']} {r['indicador']}"
        if r["indicador"] not in INDICADORES_LAPOP or r["territorio"] != "Argentina":
            problemas.append(f"{donde}: pregunta o territorio desconocido")
        if not 0 <= float(r["porcentaje"]) <= 100 or not int(r["casos"]) <= int(r["casos_validos"]) <= int(r["casos_ronda"]):
            problemas.append(f"{donde}: porcentaje o casos fuera de lugar")
        if not 0 < float(r["margen"]) < 15:
            problemas.append(f"{donde}: el margen no es razonable ({r['margen']})")
        if not r["universo"] or not r["modo"] or not r["archivo"] or (not r["doi"] and r["anio"] != "2026"):
            problemas.append(f"{donde}: falta el universo, el modo, el archivo o el DOI")
        if r["anio"] == "2021" and "telefónica" not in r["modo"]:
            problemas.append(f"{donde}: 2021 fue telefónica y la fila no lo dice")
    return problemas


def controlar_pew(filas):
    """Pew por encuesta: sin repetidas, la cifra publicada a menos de un punto y nada de composición religiosa en 2024 y 2025."""
    problemas = []
    claves = Counter((r["anio"], r["encuesta"], r["indicador"]) for r in filas)
    problemas += [f"Pew repetida: {k}" for k, n in claves.items() if n > 1]
    for r in filas:
        donde = f"Pew {r['anio']} {r['encuesta']} {r['indicador']}"
        if r["encuesta"] not in ("Global Attitudes", "Religion in Latin America") or r["territorio"] != "Argentina":
            problemas.append(f"{donde}: encuesta o territorio desconocido")
        if not 0 <= float(r["porcentaje"]) <= 100 or not int(r["casos"]) <= int(r["casos_encuesta"]):
            problemas.append(f"{donde}: porcentaje o casos fuera de lugar")
        if r["publicado"] and abs(float(r["porcentaje"]) - float(r["publicado"])) > 1:
            problemas.append(f"{donde}: da {r['porcentaje']} y Pew publica {r['publicado']}")
        if r["anio"] in ("2024", "2025") and r["indicador"] in ("religion_catolica", "religion_evangelica", "sin_religion"):
            problemas.append(f"{donde}: Pew marca la religión de esa base como NOT FOR POINT ESTIMATES")
        if not r["universo"] or not r["archivo"]:
            problemas.append(f"{donde}: falta el universo o el archivo")
        if not r["publicado"] and r["indicador"] in ("religion_catolica", "religion_evangelica", "sin_religion") and not r["nota"]:
            problemas.append(f"{donde}: una composición religiosa que Pew no publicó tiene que decirlo en la nota")
    if sum(1 for r in filas if r["publicado"]) < 19:
        problemas.append("Pew: hay menos de 19 cifras comparadas con lo publicado")
    return problemas


def controlar_regiones(filas, fuente="Latinobarómetro", periodos=PERIODOS_LB, indicadores=INDICADORES_LB, faltan=frozenset(),
                       regiones_esperadas=REGIONES_LB, sin_datos=frozenset()):
    """Las seis regiones y el país en cada período y pregunta, con su mínimo de casos, y los casos que cierran con el país.

    faltan: las celdas que el programa deja sin cifra por tener menos del mínimo de casos (período, pregunta, región). Una pregunta
    que no está en ningún caso de un período (LAPOP no preguntó B47A en 2008 ni en 2010, pero sí en 2012) se controla igual.
    regiones_esperadas: las seis del INDEC, o las cuatro zonas de Pew. sin_datos: (período, pregunta) que la fuente no preguntó en
    ningún año del período."""
    problemas = []
    celdas = {(r["periodo"], r["indicador"], r["territorio"]): r for r in filas}
    if len(celdas) != len(filas):
        problemas.append(f"{fuente} por región: hay filas repetidas")
    for periodo in periodos:
        for ind in indicadores:
            if (periodo, ind) in sin_datos:
                if any(k[:2] == (periodo, ind) for k in celdas):
                    problemas.append(f"{fuente} por región: {periodo} {ind} no tendría que tener datos")
                continue
            pais = celdas.get((periodo, ind, "Argentina"))
            if not pais:
                problemas.append(f"{fuente} por región: falta la Argentina en {periodo} {ind}")
                continue
            esperadas = [t for t in regiones_esperadas if (periodo, ind, t) not in faltan]
            regiones = [celdas[(periodo, ind, t)] for t in esperadas if (periodo, ind, t) in celdas]
            if len(regiones) != len(esperadas):
                problemas.append(f"{fuente} por región: {periodo} {ind} no tiene las seis regiones")
            suma = sum(int(r["casos_territorio"]) for r in regiones) + int(pais["casos_sin_region"])
            if len(regiones) == len(regiones_esperadas) and suma != int(pais["casos_territorio"]):
                problemas.append(f"{fuente} por región: {periodo} {ind}, las regiones y los casos sin región suman {suma} y el país tiene {pais['casos_territorio']}")
    for r in filas:
        donde = f"{fuente} por región {r['periodo']} {r['territorio']} {r['indicador']}"
        if r["periodo"] not in periodos or r["indicador"] not in indicadores or r["territorio"] not in set(regiones_esperadas) | {"Argentina"}:
            problemas.append(f"{donde}: período, pregunta o territorio desconocido")
            continue
        if (r["periodo"], r["indicador"], r["territorio"]) in faltan:
            problemas.append(f"{donde}: tendría que estar sin cifra")
        if not 0 <= float(r["porcentaje"]) <= 100 or int(r["casos"]) > int(r["casos_territorio"]):
            problemas.append(f"{donde}: porcentaje o casos fuera de lugar")
        if int(r["casos_territorio"]) < MINIMO_LB:
            problemas.append(f"{donde}: menos de {MINIMO_LB} casos")
        if r["territorio"] == "Argentina":
            if r["pais_mismas_oleadas"]:
                problemas.append(f"{donde}: el país no lleva comparación con el país")
        else:
            # la región se compara con el país en sus mismas oleadas: tiene que estar
            if not r["pais_mismas_oleadas"] or not 0 <= float(r["pais_mismas_oleadas"]) <= 100:
                problemas.append(f"{donde}: falta el país en las mismas oleadas")
            provincias = sum(int(p.rsplit(" ", 1)[1]) for p in r["provincias"].split(", "))
            if provincias != int(r["casos_territorio"]):
                problemas.append(f"{donde}: las provincias suman {provincias} casos y la región tiene {r['casos_territorio']}")
    return problemas


def controlar_creencias(enc, lb, conicet, libertad):
    """Las tablas de Mapa de creencias (democracia_sitio.creencias_tablas): enc, conicet y libertad son las del sitio, lb la de oleadas."""
    import democracia_latinobarometro as dlb
    import democracia_sitio as ds
    problemas = []
    claves = Counter((r["serie"], r["anio"], r["indicador"]) for r in enc)
    problemas += [f"Mapa de creencias repetida: {k}" for k, n in claves.items() if n > 1]
    for r in enc:
        donde = f"Mapa de creencias {r['serie']} {r['anio']} {r['indicador']}"
        if (r["serie"], r["indicador"]) not in ds.PREGUNTAS_CREENCIAS:
            problemas.append(f"{donde}: la serie no tiene su pregunta en PREGUNTAS_CREENCIAS")
        if not 0 <= r["porcentaje"] <= 100:
            problemas.append(f"{donde}: porcentaje fuera de lugar")
        duda = r["serie"] == "Latinobarómetro" and r["anio"] == ds.LB_EN_DUDA and r["indicador"] in ("catolicos", "evangelicos", "sin_religion")
        if bool(r["en_duda"]) != duda:
            problemas.append(f"{donde}: {'tendría que ir hueco' if duda else 'no tendría que ir hueco'}")
        if r["en_duda"] and "en duda" not in r["nota"]:
            problemas.append(f"{donde}: un punto hueco tiene que decir por qué en su nota")
        if r["margen"] == "" and r["serie"] not in ("CONICET", "Pew (religión)"):
            problemas.append(f"{donde}: sin margen")
        if ";" in r["nota"]:
            problemas.append(f"{donde}: la nota tiene punto y coma")
    # lo que publicó el informe 2024 de Latinobarómetro: a menos de un punto, o la nota lo dice
    pub = {"catolicos": 63, "evangelicos": 9, "confianza_iglesia": 49}
    for ind, v in pub.items():
        r = next((x for x in enc if x["serie"] == "Latinobarómetro" and x["anio"] == 2024 and x["indicador"] == ind), None)
        if not r or (abs(r["porcentaje"] - v) > 1 and "informe" not in r["nota"]):
            problemas.append(f"Mapa de creencias Latinobarómetro 2024 {ind}: no da {v}% ni lo aclara")
    sin = next((x for x in enc if x["serie"] == "Latinobarómetro" and x["anio"] == 2024 and x["indicador"] == "sin_religion"), None)
    if not sin or "ninguna" not in sin["nota"]:
        problemas.append("Mapa de creencias: Latinobarómetro 2024 sin religión tiene que aclarar que el informe cuenta solo \"ninguna\"")
    sin_grupo = sorted({r["respuesta"] for r in lb if r["indicador"] == "religion" and dlb.clase_religion(r["respuesta"]) is None})
    if sin_grupo:
        problemas.append(f"Latinobarómetro: respuestas de religión sin grupo en clase_religion: {sin_grupo}")
    # el CONICET: el país y las seis regiones en cada año y pregunta
    for a in (2008, 2019):
        for ind in ("catolicos", "evangelicos", "sin_religion"):
            t = {r["region"] for r in conicet if r["anio"] == a and r["indicador"] == ind}
            if t != REGIONES_CONICET | {"Argentina"}:
                problemas.append(f"Mapa de creencias CONICET {a} {ind}: no tiene el país y las seis regiones")
    # la libertad de religión de V-Dem en la escala de la pregunta, de 0 a 4, y los dos índices de Pew
    for r in libertad:
        if r["variable"] == "v2clrelig_osp" and not (0 <= r["bajo"] <= r["valor"] <= r["alto"] <= 4):
            problemas.append(f"Mapa de creencias V-Dem {r['anio']}: fuera de la escala de 0 a 4 o de su banda")
    if {r["variable"] for r in libertad if r["fuente"] == "Pew"} != set(ds.RESTRICCIONES):
        problemas.append("Mapa de creencias: faltan los dos índices de restricciones de Pew")
    return problemas


# los católicos de la primera oleada en el informe de religión de Latinobarómetro (2026), p. 10
INFORME_PRIMERA = {"Argentina": 87, "Brasil": 78, "Chile": 74, "México": 77, "Paraguay": 93, "Perú": 90, "Uruguay": 60, "Venezuela": 88}


def controlar_paises(d, lb):
    """La vista Países (democracia_sitio.creencias_paises) contra el informe y contra la tabla de la Argentina."""
    import democracia_latinobarometro as dlb
    problemas = []
    if sorted(p[0] for p in d["paises"]) != sorted(INFORME_PRIMERA):
        return ["Países de Mapa de creencias: no son los ocho de la primera oleada"]
    for t, _, olas, inf in d["paises"]:
        if abs(olas[0][0] - INFORME_PRIMERA[t]) > 1:
            problemas.append(f"Países de Mapa de creencias, {t}: la primera oleada da {olas[0][0]} y el informe publica {INFORME_PRIMERA[t]}")
        if not all(0 < o[0] < 100 and o[1] > 0 and o[2] >= 500 for o in olas):
            problemas.append(f"Países de Mapa de creencias, {t}: un porcentaje, un margen o los casos fuera de lugar")
        if not 0 < sum(inf) <= 101:
            problemas.append(f"Países de Mapa de creencias, {t}: las tres respuestas del informe suman {sum(inf)}")
        if t == "Argentina":
            for a, o in zip(d["anios"], olas):
                v = sum(float(r["porcentaje"]) for r in lb if r["indicador"] == "religion" and int(r["anio"]) == a and dlb.es_catolico(r["respuesta"]))
                if abs(v - o[0]) > 0.05:
                    problemas.append(f"Países de Mapa de creencias: la Argentina de {a} da {o[0]} y en su tabla {v:.2f}")
    return problemas


def leer(nombre):
    with open(MANUAL / nombre, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    problemas = (controlar_encuestas(leer("democracia_encuestas.csv")) + controlar_vdem(leer("democracia_vdem.csv"))
                 + controlar_latinobarometro(leer("democracia_latinobarometro.csv"))
                 + controlar_regiones(leer("democracia_latinobarometro_regiones.csv"))
                 + controlar_lapop(leer("democracia_lapop.csv")) + controlar_pew(leer("democracia_pew.csv"))
                 + controlar_regiones(leer("democracia_pew_regiones.csv"), "Pew", PERIODOS_PEW, INDICADORES_PEW_REG,
                                      regiones_esperadas=ZONAS_PEW, sin_datos=SIN_DATOS_PEW)
                 + controlar_regiones(leer("democracia_latinobarometro_zonas.csv"), "Latinobarómetro por zona",
                                      regiones_esperadas=ZONAS_PEW)
                 + controlar_regiones(leer("democracia_lapop_zonas.csv"), "LAPOP por zona", PERIODOS_LAPOP, INDICADORES_LAPOP,
                                      regiones_esperadas=ZONAS_PEW)
                 + controlar_regiones(leer("democracia_lapop_regiones.csv"), "LAPOP", PERIODOS_LAPOP, INDICADORES_LAPOP, FALTAN_LAPOP))
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import democracia_sitio as ds
    t = ds.creencias_tablas()
    cr = (t["mapa_creencias_encuestas"], leer("democracia_latinobarometro.csv"), t["mapa_creencias_conicet"], t["mapa_creencias_libertad"])
    problemas += controlar_creencias(*cr)
    pa = ds.creencias_paises()
    problemas += controlar_paises(pa, cr[1])
    # y tiene que marcar un país que falta y una cifra corrida
    corrida = dict(pa, paises=[[t, b, [[o[0] - 5, *o[1:]] for o in olas], inf] for t, b, olas, inf in pa["paises"]])
    if not controlar_paises(dict(pa, paises=pa["paises"][1:]), cr[1]) or len(controlar_paises(corrida, cr[1])) < 10:
        problemas.append("el control de Países no marca un país que falta ni una cifra corrida")
    # el control de Mapa de creencias tiene que marcar un hueco sin nota, una respuesta de religión sin grupo y una región del CONICET que falta
    enc = [dict(r, nota="") if r["en_duda"] else r for r in cr[0]]
    lb = cr[1] + [dict(cr[1][0], indicador="religion", respuesta="Espiritista")]
    con = [r for r in cr[2] if r["region"] != "NOA"]
    if len(controlar_creencias(enc, lb, con, cr[3])) < 3:
        problemas.append("el control de Mapa de creencias no marca un hueco sin nota, una respuesta sin grupo ni una región que falta")
    # el control tiene que marcar una tabla rota: una fila sin documento y una repetida
    rota = leer("democracia_encuestas.csv")
    rota[0] = dict(rota[0], documento="")
    rota.append(dict(rota[1]))
    if len(controlar_encuestas(rota)) < 2:
        problemas.append("el control no marca una fila sin documento ni una repetida")
    # y una tabla por región sin una región ni con una celda chica
    rota = [r for r in leer("democracia_latinobarometro_regiones.csv") if not (r["periodo"] == "2003-2006" and r["territorio"] == "Cuyo")]
    rota[0] = dict(rota[0], casos_territorio="12")
    rota[1] = dict(rota[1], pais_mismas_oleadas="")
    if len(controlar_regiones(rota)) < 3:
        problemas.append("el control no marca una región que falta, una celda con pocos casos ni una región sin su comparación")
    # y una tabla de LAPOP sin la ronda telefónica marcada ni con un margen roto
    rota = leer("democracia_lapop.csv")
    rota = [dict(r, modo="cara a cara") if r["anio"] == "2021" else r for r in rota]
    rota[0] = dict(rota[0], margen="0")
    if len(controlar_lapop(rota)) < 2:
        problemas.append("el control de LAPOP no marca la ronda telefónica sin aviso ni un margen roto")
    # y una de Pew con una cifra lejos de lo publicado y la religión de 2024
    rota = leer("democracia_pew.csv")
    con_publicado = next(i for i, r in enumerate(rota) if r["publicado"])
    rota[con_publicado] = dict(rota[con_publicado], porcentaje=str(float(rota[con_publicado]["publicado"]) + 3))
    rota.append(dict(rota[0], anio="2024", encuesta="Global Attitudes", indicador="sin_religion"))
    if len(controlar_pew(rota)) < 2:
        problemas.append("el control de Pew no marca una cifra lejos de lo publicado ni la religión de 2024")
    for p in problemas:
        print(p)
    print("Democracia y creencias:", "bien" if not problemas else f"{len(problemas)} problemas")
    sys.exit(1 if problemas else 0)


if __name__ == "__main__":
    main()
