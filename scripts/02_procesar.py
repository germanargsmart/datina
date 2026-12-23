"""
Paso 2. Ordena los datos y arma las fichas.
Lee datos/crudo/, escribe:
  datos/ordenado/tabla_larga.csv   todas las series en un solo formato
  datos/ordenado/fichas.json       lo que dibuja el sitio (03 lo pasa a sitio/datos/fichas.js)
  sitio/datos/<ficha>.csv          la tabla de cada ficha, para descargar
Uso: python scripts/02_procesar.py
"""
import datetime, io, json, pathlib, re, unicodedata, zipfile
from decimal import Decimal, ROUND_HALF_UP
import numpy as np
import pandas as pd


def r1(x):
    """Un decimal, redondeando la mitad hacia arriba sobre el valor exacto, igual que el navegador (round() de Python lleva los
    empates al par: 8,25 daba 8,2 y el gráfico mostraba 8,3)."""
    return float(Decimal(float(x)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))



RAIZ = pathlib.Path(__file__).resolve().parents[1]
CRUDO = RAIZ / "datos" / "crudo"
ORDEN = RAIZ / "datos" / "ordenado"
SITIO = RAIZ / "sitio" / "datos"
ORDEN.mkdir(parents=True, exist_ok=True)
SITIO.mkdir(parents=True, exist_ok=True)

largo = []  # filas: codigo_indec, territorio, periodo, variable, valor, unidad, fuente


# Unidades y fuentes con sus tildes y escritas siempre igual (plan de mejora, R14): la tabla larga que se descarga traía "millones de
# dolares" y "millones de dólares", "anios" y "años", "Secretaria de Energia". Se arreglan acá, al sumar cada serie, y
# pruebas_datos.py controla que cada unidad sea una de las conocidas (UNIDADES) y que no quede ninguna de estas palabras sin tilde
LG_TILDES = {"anio": "año", "anios": "años", "capitulo": "capítulo", "coordinacion": "coordinación", "dia": "día", "direccion": "dirección",
             "dolares": "dólares", "economia": "economía", "economica": "económica", "educacion": "educación", "energia": "energía",
             "estadisticas": "estadísticas", "estimacion": "estimación", "evaluacion": "evaluación", "gestion": "gestión", "indice": "índice",
             "indices": "índices", "informacion": "información", "meteorologico": "meteorológico", "ocupacion": "ocupación",
             "perforacion": "perforación", "petroleo": "petróleo", "poblacion": "población", "produccion": "producción",
             "secretaria": "secretaría", "subsecretaria": "subsecretaría", "tramites": "trámites", "vehiculos": "vehículos", "via": "vía"}
LG_IGUAL = {"índice 2004=100": "índice, 2004 = 100", "grados C": "grados Celsius", "ha": "hectáreas", "kg por habitante por año": "kilos por habitante por año",
            "INDEC, intercambio comercial argentino": "INDEC, Intercambio Comercial Argentino",
            # un organismo con un solo nombre (R4), el que documenta datos/manual/relaciones.json
            "SNIC, Ministerio de Seguridad": "SNIC, Ministerio de Seguridad Nacional", "OEDE, Ministerio de Capital Humano (SIPA)": "OEDE, Secretaría de Trabajo (SIPA)",
            "OEDE, Ministerio de Capital Humano, en base al SIPA": "OEDE, Secretaría de Trabajo (SIPA)"}


def lg_texto(s):
    """"millones de dolares" -> "millones de dólares", "Secretaria de Energia" -> "Secretaría de Energía", "m3" -> "m³"."""
    s = re.sub(r"[^\W\d_]+", lambda m: (lambda t: t[:1].upper() + t[1:] if m.group(0)[0].isupper() else t)(LG_TILDES.get(m.group(0).lower(), m.group(0).lower()))
               if m.group(0).lower() in LG_TILDES else m.group(0), str(s))
    s = re.sub(r"\bm([23])\b", lambda m: "m" + "²³"[int(m.group(1)) - 2], s)
    return LG_IGUAL.get(s, s)


def agregar(df, variable, unidad, fuente):
    d = df.copy()
    d["variable"], d["unidad"], d["fuente"] = variable, lg_texto(unidad), lg_texto(fuente)
    largo.append(d[["codigo_indec", "territorio", "periodo", "variable", "valor", "unidad", "fuente"]])


# Los CSV del SNIC (Ministerio de Seguridad) llegaban en UTF-8, y en la actualización del 23 de octubre de 2026 snic_provincias.csv llegó
# en la codificación de Windows (la "ó" en un solo byte) y 02 se cortó en la línea de abajo. Se leen en UTF-8 y, si no lo son, en
# Windows-1252, la de los organismos que no publican en UTF-8 (como el índice de salarios del INDEC, más abajo). Los valores son los mismos
# El 24 de octubre de 2026 llegó además snic_pais.csv separado con comas, sin comillas (las mismas columnas): si un archivo que se lee con
# punto y coma no lo tiene en el encabezado, se lee con comas y punto decimal. Las cantidades y las tasas tienen que quedar como números
def leer_csv_snic(ruta, **kw):
    with open(ruta, "rb") as f:
        cab = f.readline()
    if kw.get("sep") == ";" and b";" not in cab and b"," in cab:
        print(f"  aviso: {ruta.name} viene separado con comas: se lee así")
        kw = {**kw, "sep": ",", "decimal": "."}
    try:
        d = pd.read_csv(ruta, encoding="utf-8", **kw)
    except UnicodeDecodeError:
        print(f"  aviso: {ruta.name} no está en UTF-8: se lee en Windows-1252")
        d = pd.read_csv(ruta, encoding="cp1252", **kw)
    for c in [c for c in d.columns if c.startswith(("cantidad_", "tasa_")) and not pd.api.types.is_numeric_dtype(d[c])]:
        # una tasa con coma decimal entre comillas en un archivo separado con comas: se pasa a número
        num = pd.to_numeric(d[c].astype(str).str.replace(",", ".", regex=False).replace({"nan": None, "": None}), errors="coerce")
        assert num.notna().sum() == d[c].notna().sum(), f"{ruta.name}: la columna {c} no se puede leer como número"
        d[c] = num
    return d


# Nombres y codigos INDEC de provincia (tomados del SNIC, que usa la codificacion oficial)
snic_prov = leer_csv_snic(CRUDO / "snic_provincias.csv", sep=";", decimal=",", dtype={"provincia_id": str})
NOMBRE = (snic_prov[["provincia_id", "provincia_nombre"]].drop_duplicates()
          .set_index("provincia_id").provincia_nombre.to_dict())
NOMBRE["94"] = "Tierra del Fuego"
CORTO = {**NOMBRE, "02": "CABA"}  # el nombre de la columna territorio de la tabla larga (decisión 3 del autor del 11 de noviembre de 2026, regla R5)
# Casos que el lugar de registro o un error de la fuente distorsionan (datos/manual/distorsiones.json): los textos los aclaran
# en la misma oración o los dejan fuera del máximo, con el motivo
DIST = {k: v for k, v in json.loads((CRUDO.parent / "manual" / "distorsiones.json").read_text(encoding="utf-8")).items() if not k.startswith("_")}
EXCLUIR = lambda clave: [c for c, x in DIST.get(clave, {}).items() if x["accion"] == "excluir"]

# ---------------------------------------------------------------- poblacion
# Un solo modulo de poblacion (regla del autor, octubre de 2026): toda tasa por habitante que arma el sitio usa las proyecciones
# del INDEC 2022 a 2040 (base Censo 2022), por provincia. Antes se deducia de las tasas de hurtos del SNIC
# (cantidad / tasa x 100.000), que dan exactamente los mismos valores porque el SNIC usa esas proyecciones (verificado en las 24).
# Del mismo año que el dato (decisión 4 del autor del 12 de noviembre de 2026, docs/roadmap/CAPA_DE_DATOS.md, que reemplaza la
# regla del 2 de octubre de 2026, "del año 2025"): cada tasa pide la suya con pob_anio(año del dato, tabla). Lo que no tiene año
# propio (las bancas por ley, los ministros desde 1983, la población y la densidad de Cruces y del perfil) usa la del año en
# curso, ANIO_POB, que es el de la fecha de la actualización (pd.Timestamp.now(), que correr_02_con_fecha.py fija en la del
# resumen) y no el del día del armado: armar otro día da los mismos archivos.
# Excepciones, declaradas en cada ficha: las tasas que publica la fuente (SNIC, DEIS, ENACOM) se usan tal cual, y las series
# por provincia anteriores a 2022 (transferencias y cruces animados) usan la poblacion implicita en las tasas del SNIC de cada
# anio, que sale de las proyecciones del INDEC vigentes en ese momento.
_pr = pd.read_csv(CRUDO / "indec_proyecciones_provincias.csv", sep=";")
_pr.columns = [c.strip() for c in _pr.columns]
_pr["Poblacion"] = pd.to_numeric(_pr.Poblacion.astype(str).str.replace(".", "", regex=False), errors="coerce")
# la población de cada jurisdicción y de cada año de las proyecciones (2022 a 2040)
POB_POR_ANIO = {(f"{int(j):02d}", int(a)): float(v) for (j, a), v in _pr.groupby(["Jurisdiccion", "Fecha"]).Poblacion.sum().items()}
ANIO_POB = int(pd.Timestamp.now().year)
POB = {j: v for (j, a), v in POB_POR_ANIO.items() if a == ANIO_POB}
assert len(POB) == 24, f"faltan provincias en las proyecciones del INDEC de {ANIO_POB}"
# tabla publicada -> año de la población que usa: lo leen las notas de las fichas (resumen["anio_pob_ficha"]) y pruebas_datos.py
ANIO_POB_FICHA = {}


def pob_anio(anio, tabla):
    """La población de las 24 jurisdicciones del año del dato (decisión 4 del autor), y la anota para la tabla publicada."""
    anio = int(anio)
    assert ("02", anio) in POB_POR_ANIO, f"{tabla}: no hay proyección del INDEC para {anio} (hay de 2022 a 2040)"
    assert ANIO_POB_FICHA.setdefault(tabla, anio) == anio, f"{tabla}: pidió la población de dos años, {ANIO_POB_FICHA[tabla]} y {anio}"
    return {c: POB_POR_ANIO[(c, anio)] for c in POB}

# Proyecciones del INDEC por provincia, sexo y edad (base Censo 2022): envejecimiento y relacion de dependencia
proy = pd.read_csv(CRUDO / "indec_proyecciones_provincias.csv", sep=";")
proy.columns = [c.strip() for c in proy.columns]
proy = proy.rename(columns={"Jurisdiccion": "prov", "Edad(q)": "edad", "Poblacion": "pob", "Fecha": "anio"})
proy["pob"] = pd.to_numeric(proy.pob.astype(str).str.strip().replace("-", "0"), errors="coerce").fillna(0)
proy["codigo_indec"] = proy.prov.map(lambda x: f"{int(x):02d}")
proy["grupo"] = pd.cut(proy.edad, [-1, 14, 64, 200], labels=["menores", "activos", "mayores"])
_pv = proy.groupby(["codigo_indec", "anio", "grupo"], observed=True).pob.sum().unstack()
_pv = pd.concat([_pv, _pv.groupby(level="anio").sum().assign(codigo_indec="00").set_index("codigo_indec", append=True).reorder_levels([1, 0])])
_pv["vejez"] = _pv.mayores / _pv.activos * 100  # personas de 65 y mas cada 100 de 15 a 64
_pv["pct_mayores"] = _pv.mayores / _pv[["menores", "activos", "mayores"]].sum(axis=1) * 100
ANIO_PROY = int(pd.Timestamp.now().year)
# Fin de las proyecciones del INDEC (2022 a 2040): las tablas lo llevan en el nombre de la columna y los textos lo leen del resumen
# ("anio_fin"). Si el INDEC publica otras proyecciones con otro final, este control avisa antes de que algo quede mal
ANIO_FIN_PROY = 2040
assert int(proy.anio.max()) == ANIO_FIN_PROY, f"las proyecciones del INDEC terminan en {int(proy.anio.max())}: revisar envejecimiento y pirámide"
envejec = _pv.vejez.unstack("anio").reset_index()
envejec = envejec[envejec.codigo_indec != "00"][["codigo_indec", ANIO_PROY, 2040]].rename(columns={ANIO_PROY: "vejez_hoy", 2040: "vejez_2040"})
envejec["territorio"] = envejec.codigo_indec.map(CORTO)
envejec_pais = _pv.xs("00", level="codigo_indec")[["vejez", "pct_mayores"]].reset_index().round(2)
_ep = envejec_pais.set_index("anio")
_eo = envejec.sort_values("vejez_hoy")
# el gráfico ordena por el último año de las proyecciones: el texto nombra también sus extremos (PENDIENTES.md, Personas 10)
_eo_fin = envejec.sort_values("vejez_2040")
env_res = {"anio": ANIO_PROY, "hoy": r1(_ep.vejez[ANIO_PROY]), "ini": r1(_ep.vejez[2022]), "fin": r1(_ep.vejez[2040]),
           "trab_hoy": round(100 / float(_ep.vejez[ANIO_PROY]), 1), "trab_fin": round(100 / float(_ep.vejez[2040]), 1),
           "max": _eo.iloc[-1].territorio, "max_v": r1(_eo.vejez_hoy.max()), "min": _eo.iloc[0].territorio, "min_v": r1(_eo.vejez_hoy.min()),
           "pct_mayores_hoy": r1(_ep.pct_mayores[ANIO_PROY]), "pct_mayores_fin": r1(_ep.pct_mayores[2040]), "anio_fin": ANIO_FIN_PROY,
           "max_fin": _eo_fin.iloc[-1].territorio, "max_fin_v": r1(_eo_fin.vejez_2040.max()),
           "min_fin": _eo_fin.iloc[0].territorio, "min_fin_v": r1(_eo_fin.vejez_2040.min())}
envejec = envejec.round({"vejez_hoy": 1, "vejez_2040": 1})
# Personas de 65 años o más por cada 100 menores de 15 y el primer año de las proyecciones con tantos mayores como chicos (pedido del
# autor del 3 de noviembre de 2026). Si no pasa hasta el final de las proyecciones el año queda vacío: no se extrapola. 2022 es el primer
# año de las proyecciones, así que una provincia con 2022 ya tenía más mayores que chicos ese año o antes
_pv["mayores_100_chicos"] = _pv.mayores / _pv.menores * 100
_env_ic = _pv.mayores_100_chicos.unstack("anio")
_env_cruce = _env_ic.apply(lambda f: float(f[f >= 100].index.min()) if (f >= 100).any() else np.nan, axis=1)
envejec["mayores_chicos_hoy"] = envejec.codigo_indec.map(_env_ic[ANIO_PROY]).round(1)
envejec["mayores_chicos_2040"] = envejec.codigo_indec.map(_env_ic[ANIO_FIN_PROY]).round(1)
envejec["anio_cruce"] = envejec.codigo_indec.map(_env_cruce).astype("Int64")
_env_c = envejec.dropna(subset=["anio_cruce"]).sort_values(["anio_cruce", "mayores_chicos_hoy"], ascending=[True, False])
env_res.update({"mch_hoy": r1(_env_ic.loc["00", ANIO_PROY]), "mch_fin": r1(_env_ic.loc["00", ANIO_FIN_PROY]),
                "cruce_pais": None if pd.isna(_env_cruce["00"]) else int(_env_cruce["00"]), "cruce_desde": int(_env_ic.columns.min()),
                "ya": [[r.territorio, int(r.anio_cruce)] for r in _env_c.itertuples() if r.anio_cruce <= ANIO_PROY],
                "cruzan": [[r.territorio, int(r.anio_cruce)] for r in _env_c.itertuples() if r.anio_cruce > ANIO_PROY],
                "no_cruzan": envejec[envejec.anio_cruce.isna()].sort_values("mayores_chicos_2040").territorio.tolist()})
d = _pv.reset_index()
d = d[d.codigo_indec != "00"].rename(columns={"anio": "periodo", "vejez": "valor"}); d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "personas_65_mas_cada_100_de_15_a_64", "personas", "INDEC, proyecciones de poblacion 2022 a 2040")

# Piramide de poblacion: personas por sexo y grupo de edad quinquenal, anio en curso y 2040, por provincia y pais.
# En el archivo del INDEC el sexo 1 son mujeres y el 2 varones: al nacer hay mas del 2 (unos 104 cada 100, como en todas
# las poblaciones) y entre las personas mayores y en el total hay mas del 1.
_pi = proy[proy.anio.isin([ANIO_PROY, 2040])].copy()
_pi["sexo"] = _pi.Sexo.map({1: "mujeres", 2: "varones"})
_pi["edad"] = _pi.edad.clip(upper=90)  # 90 y mas en un solo grupo
_pi = _pi.groupby(["codigo_indec", "anio", "sexo", "edad"]).pob.sum().reset_index()
_pi = pd.concat([_pi, _pi.groupby(["anio", "sexo", "edad"]).pob.sum().reset_index().assign(codigo_indec="00")])
piramide = _pi.pivot_table(index=["codigo_indec", "edad", "sexo"], columns="anio", values="pob").reset_index()
piramide.columns = ["codigo_indec", "edad", "sexo", "personas_hoy", "personas_2040"]
piramide["territorio"] = piramide.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
piramide = piramide[["codigo_indec", "territorio", "sexo", "edad", "personas_hoy", "personas_2040"]].round(0)
_pp = piramide[piramide.codigo_indec == "00"]
_med = lambda col: float(np.interp(_pp.groupby("edad")[col].sum().sum() / 2, _pp.groupby("edad")[col].sum().cumsum().values, _pp.groupby("edad")[col].sum().index.values + 5))
pir_res = {"anio": ANIO_PROY, "edad_mediana_hoy": round(_med("personas_hoy")), "anio_fin": ANIO_FIN_PROY, "edad_mediana_fin": round(_med("personas_2040")),
           "menores15_hoy": r1(_pp[_pp.edad < 15].personas_hoy.sum() / _pp.personas_hoy.sum() * 100),
           "menores15_fin": r1(_pp[_pp.edad < 15].personas_2040.sum() / _pp.personas_2040.sum() * 100)}

# Poblacion de cada provincia hasta el final de las proyecciones (etapa 40): habitantes del anio en curso y del ultimo anio,
# la variacion en personas y en %, y el anio con mas habitantes dentro del periodo (el de la Ciudad es el primero, 2022)
_ppv = proy.groupby(["codigo_indec", "anio"]).pob.sum().unstack()
_ppv.loc["00"] = _ppv.sum()
pob_proy = pd.DataFrame({"codigo_indec": _ppv.index, "personas_hoy": _ppv[ANIO_PROY].values, "personas_2040": _ppv[ANIO_FIN_PROY].values,
                         "anio_maximo": _ppv.idxmax(axis=1).values.astype(int)})
pob_proy["var_personas"] = pob_proy.personas_2040 - pob_proy.personas_hoy
pob_proy["var_pct"] = (pob_proy.personas_2040 / pob_proy.personas_hoy - 1) * 100
pob_proy["territorio"] = pob_proy.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
pob_proy = pob_proy[["codigo_indec", "territorio", "personas_hoy", "personas_2040", "var_personas", "var_pct", "anio_maximo"]].sort_values("codigo_indec").reset_index(drop=True)
pob_proy[["personas_hoy", "personas_2040", "var_personas"]] = pob_proy[["personas_hoy", "personas_2040", "var_personas"]].round(0).astype(int)
pob_proy["var_pct"] = pob_proy.var_pct.round(4)
# toda la serie anual por provincia va a la tabla larga
d = _ppv.drop("00").stack().rename("valor").reset_index().rename(columns={"anio": "periodo"})
d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "poblacion_proyectada", "personas", "INDEC, proyecciones de poblacion 2022 a 2040")
_ppp = pob_proy[pob_proy.codigo_indec != "00"].sort_values("var_pct")
_ppa = pob_proy.set_index("codigo_indec").loc["00"]
pob_proy_res = {"anio": ANIO_PROY, "anio_fin": ANIO_FIN_PROY, "hoy": int(_ppa.personas_hoy), "fin": int(_ppa.personas_2040),
                "var": int(_ppa.var_personas), "var_pct": r1(_ppa.var_pct),
                "max": _ppp.iloc[-1].territorio, "max_v": r1(_ppp.iloc[-1].var_pct),
                "min": _ppp.iloc[0].territorio, "min_v": r1(_ppp.iloc[0].var_pct), "min_personas": int(_ppp.iloc[0].var_personas),
                # las que pierden habitantes y las que crecen menos que el pais (pierden peso en el total)
                "pierden": _ppp[_ppp.var_personas < 0].territorio.tolist(),
                "debajo": _ppp[(_ppp.var_personas >= 0) & (_ppp.var_pct < _ppa.var_pct)].territorio.tolist(),
                # las que tienen su maximo antes del final de las proyecciones: [nombre, anio]
                "max_antes": [[r.territorio, int(r.anio_maximo)] for r in _ppp.itertuples() if r.anio_maximo < ANIO_FIN_PROY],
                "pba_pct_hoy": r1(_ppv.loc["06", ANIO_PROY] / _ppv.loc["00", ANIO_PROY] * 100),
                "pba_pct_fin": r1(_ppv.loc["06", ANIO_FIN_PROY] / _ppv.loc["00", ANIO_FIN_PROY] * 100)}

# Chicos de 5 a 14 años por provincia hasta el final de las proyecciones (pedido del autor del 3 de noviembre de 2026). Las proyecciones
# vienen en grupos de cinco años: 5 a 14 son los grupos que empiezan en 5 y en 10 (la sala de 5, la primaria y los primeros años de la
# secundaria). La edad escolar obligatoria (de 4 años al final de la secundaria) no se puede armar con esos grupos
ESC_EDADES = (5, 10)
_esc_v = proy[proy.edad.isin(ESC_EDADES)].groupby(["codigo_indec", "anio"]).pob.sum().unstack()
_esc_v.loc["00"] = _esc_v.sum()
assert set(proy.edad.unique()) >= set(ESC_EDADES) and len(_esc_v) == 25, "faltan grupos de edad o provincias en los chicos de 5 a 14 años"
chicos_escuela = pd.DataFrame({"codigo_indec": _esc_v.index, "chicos_hoy": _esc_v[ANIO_PROY].values, "chicos_fin": _esc_v[ANIO_FIN_PROY].values,
                               "pct_poblacion_hoy": (_esc_v[ANIO_PROY] / _ppv[ANIO_PROY] * 100).values,
                               "pct_poblacion_fin": (_esc_v[ANIO_FIN_PROY] / _ppv[ANIO_FIN_PROY] * 100).values})
chicos_escuela["var_chicos"] = chicos_escuela.chicos_fin - chicos_escuela.chicos_hoy
chicos_escuela["var_pct"] = (chicos_escuela.chicos_fin / chicos_escuela.chicos_hoy - 1) * 100
chicos_escuela["territorio"] = chicos_escuela.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
chicos_escuela = chicos_escuela[["codigo_indec", "territorio", "chicos_hoy", "chicos_fin", "var_chicos", "var_pct", "pct_poblacion_hoy",
                                 "pct_poblacion_fin"]].sort_values("codigo_indec").reset_index(drop=True)
chicos_escuela[["chicos_hoy", "chicos_fin", "var_chicos"]] = chicos_escuela[["chicos_hoy", "chicos_fin", "var_chicos"]].round(0).astype(int)
chicos_escuela = chicos_escuela.round({"var_pct": 4, "pct_poblacion_hoy": 4, "pct_poblacion_fin": 4})
d = _esc_v.drop("00").stack().rename("valor").reset_index().rename(columns={"anio": "periodo"})
d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "poblacion_5_a_14_anios", "personas", "INDEC, proyecciones de poblacion 2022 a 2040")
_esc_p = chicos_escuela[chicos_escuela.codigo_indec != "00"].sort_values("var_pct")
_esc_a = chicos_escuela.set_index("codigo_indec").loc["00"]
_esc_pico = _esc_v.loc["00"]
esc_res = {"anio": ANIO_PROY, "anio_fin": ANIO_FIN_PROY, "hoy": int(_esc_a.chicos_hoy), "fin": int(_esc_a.chicos_fin),
           "var": int(_esc_a.var_chicos), "var_pct": r1(_esc_a.var_pct),
           "pct_hoy": r1(_esc_a.pct_poblacion_hoy), "pct_fin": r1(_esc_a.pct_poblacion_fin),
           # el año con más chicos de 5 a 14 en el país dentro de las proyecciones
           "pico_anio": int(_esc_pico.idxmax()), "pico": int(_esc_pico.max()),
           "max": _esc_p.iloc[-1].territorio, "max_v": r1(_esc_p.iloc[-1].var_pct),
           "min": _esc_p.iloc[0].territorio, "min_v": r1(_esc_p.iloc[0].var_pct),
           "suben": _esc_p[_esc_p.var_chicos > 0].territorio.tolist(), "n_bajan": int((_esc_p.var_chicos < 0).sum()),
           # los chicos de 5 a 14 del último año de las proyecciones nacen en estos años
           "nacen_desde": ANIO_FIN_PROY - 14, "nacen_hasta": ANIO_FIN_PROY - 5}

# Aportantes por beneficio previsional (Boletin Estadistico de la Seguridad Social, cuadro 4.1.1.1): regimenes de ANSES,
# promedio anual, el ultimo anio es el ultimo mes disponible. No se compara entre provincias: trece provincias tienen su
# propia caja previsional fuera de ANSES.
jub_res, jubil = None, None
if (CRUDO / "bess_indicadores.xlsx").exists():
    t = pd.read_excel(CRUDO / "bess_indicadores.xlsx", sheet_name="4.1.1.1", header=None)
    filas = []
    for i in range(len(t)):
        v0 = t.iat[i, 0]
        anio = v0.year if isinstance(v0, (pd.Timestamp, datetime.datetime)) else (int(v0) if isinstance(v0, (int, float, np.integer)) and not pd.isna(v0) and 1990 < v0 < 2100 else None)
        if anio and pd.notna(t.iat[i, 1]) and pd.notna(t.iat[i, 2]):
            mes = v0.month if isinstance(v0, (pd.Timestamp, datetime.datetime)) else None
            filas.append({"anio": anio, "mes": mes, "aportantes": round(float(t.iat[i, 1])), "beneficios": round(float(t.iat[i, 2]))})
    jubil = pd.DataFrame(filas)
    jubil["aportantes_por_beneficio"] = (jubil.aportantes / jubil.beneficios).round(3)
    _u, _i = jubil.iloc[-1], jubil.iloc[0]
    _mx = jubil.loc[jubil.aportantes_por_beneficio.idxmax()]
    _mn = jubil.loc[jubil.aportantes_por_beneficio.idxmin()]
    jub_res = {"anio": int(_u.anio), "mes": None if pd.isna(_u.mes) else int(_u.mes), "ratio": round(float(_u.aportantes_por_beneficio), 2),
               "aportantes": int(_u.aportantes), "beneficios": int(_u.beneficios), "ini": int(_i.anio), "ini_ratio": round(float(_i.aportantes_por_beneficio), 2),
               "max_anio": int(_mx.anio), "max": round(float(_mx.aportantes_por_beneficio), 2), "min_anio": int(_mn.anio), "min": round(float(_mn.aportantes_por_beneficio), 2)}
    d = jubil[["anio", "aportantes_por_beneficio"]].rename(columns={"anio": "periodo", "aportantes_por_beneficio": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "aportantes_por_beneficio_previsional", "aportantes por beneficio", "Secretaria de Seguridad Social, BESS")

# ---------------------------------------------------------------- energia
e = pd.read_csv(CRUDO / "energia_emae.csv", parse_dates=["indice_tiempo"])
e["anio"] = e.indice_tiempo.dt.year
# el último año con los doce meses de las tres series (antes el corte en 2025 estaba escrito a mano)
_meses_e = e.dropna(subset=["demanda_total", "demanda_residencial", "emae_original"]).groupby("anio").indice_tiempo.nunique()
ULT_E = int(_meses_e[_meses_e == 12].index.max())
anual = (e[e.anio.between(2005, ULT_E)].groupby("anio")
         .agg(total=("demanda_total", "sum"), residencial=("demanda_residencial", "sum"),
              emae=("emae_original", "mean")).reset_index())
anual["resto"] = anual.total - anual.residencial
anual["pct_residencial"] = anual.residencial / anual.total * 100
base = anual.iloc[0]
anual["idx_demanda"] = anual.total / base.total * 100
anual["idx_emae"] = anual.emae / base.emae * 100
anual["idx_residencial"] = anual.residencial / base.residencial * 100
anual["idx_resto"] = anual.resto / base.resto * 100

for col, var, uni in [("total", "demanda_electrica_total", "GWh"),
                      ("residencial", "demanda_electrica_residencial", "GWh"),
                      ("emae", "emae_promedio_anual", "indice 2004=100")]:
    d = anual[["anio", col]].rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, uni, "Secretaria de Energia / INDEC, API Series de Tiempo")

ult = e.dropna(subset=["demanda_total"]).iloc[-1]
perfil = (e[e.anio.between(ULT_E - 2, ULT_E)].groupby(e.indice_tiempo.dt.month)
          .demanda_total.mean().reset_index().rename(columns={"indice_tiempo": "mes", "demanda_total": "gwh"}))

# ---------------------------------------------------------------- nacimientos
# Nacidos vivos de la DEIS (estadísticas vitales, por jurisdicción de residencia de la madre y edad de la madre), un archivo
# por año desde 2012. La suma de cada archivo coincide con el total oficial del anuario "Estadísticas vitales" (verificado el
# 2 de octubre de 2026 en los 13 años: 777.012 en 2014, 460.902 en 2023 y 413.135 en 2024). Reemplaza al RENAPER, que
# registraba menos nacimientos (entre 1,3% y 3,9% menos según el año). El RENAPER queda para los nombres.
def leer_deis(f):
    raw = (CRUDO / f).read_bytes()
    try:
        txt = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        txt = raw.decode("latin1")
    x = pd.read_csv(io.StringIO(txt), sep=";" if ";" in txt.split("\n")[0] else ",", dtype=str)
    x.columns = [c.strip().strip('"') for c in x.columns]
    return x


ANIOS_NAC = sorted(int(m.group(1)) for f in CRUDO.glob("deis_nacidos_*.csv") if (m := re.match(r"deis_nacidos_(\d{4})\.csv", f.name)))
_nd = []
for a in ANIOS_NAC:
    x = leer_deis(f"deis_nacidos_{a}.csv")
    _nd.append(pd.DataFrame({"anio": a, "prov": x.PROVRES.str.strip().str.zfill(2), "c": pd.to_numeric(x.CUENTA.str.strip(), errors="coerce"),
                             "ado": x.IMEDAD.str.strip().str.match(r"^[12]\.")}))   # 1.Menor de 15 y 2.15 a 19
nd = pd.concat(_nd)
assert set(range(2012, ANIOS_NAC[-1] + 1)) <= set(ANIOS_NAC), "faltan años de nacidos vivos de la DEIS"
nac = nd.groupby("anio").c.sum()                     # el total del país incluye a las madres que viven en otro país o sin dato
nac_ado = nd[nd.ado].groupby("anio").c.sum()
nac_df = pd.DataFrame({"anio": nac.index, "nacimientos": nac.values, "madres_menores_20": nac_ado.reindex(nac.index).values})
nac_df["pct_madres_menores_20"] = nac_df.madres_menores_20 / nac_df.nacimientos * 100

_n24 = nd[nd.prov.isin([c for c in CORTO if c != "00"])]
tot_p = _n24.groupby(["prov", "anio"]).c.sum()
ado_p = _n24[_n24.ado].groupby(["prov", "anio"]).c.sum()
pp = (ado_p / tot_p * 100).rename("pct").reset_index().rename(columns={"prov": "provincia_id"})
# primer y último año de la DEIS (antes 2012 y 2024 escritos a mano). Las columnas llevan el año, y datina.js arma su nombre con el resumen
NAC_INI, NAC_ULT = ANIOS_NAC[0], ANIOS_NAC[-1]
ado_prov = pp.pivot(index="provincia_id", columns="anio", values="pct")[[NAC_INI, NAC_ULT]].reset_index()
ado_prov.columns = ["codigo_indec", f"pct_{NAC_INI}", f"pct_{NAC_ULT}"]
ado_prov["territorio"] = ado_prov.codigo_indec.map(CORTO)

d = nac_df.rename(columns={"anio": "periodo", "nacimientos": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "nacimientos", "personas", "DEIS, Ministerio de Salud")
d = pp.rename(columns={"provincia_id": "codigo_indec", "anio": "periodo", "pct": "valor"})
d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "pct_nacimientos_madres_menores_20", "%", "DEIS, Ministerio de Salud")

# ---------------------------------------------------------------- SNIC
sp = leer_csv_snic(CRUDO / "snic_pais.csv", sep=";", decimal=",")
MAP = {"Suicidios (consumados)": "suicidios", "Homicidios dolosos": "homicidios",
       "Muertes en accidentes viales": "siniestros_viales"}
sp = sp[sp.codigo_delito_snic_nombre.isin(MAP)].copy()
sp["k"] = sp.codigo_delito_snic_nombre.map(MAP)
muertes = sp.pivot(index="anio", columns="k", values="cantidad_victimas").reset_index()
tasa_sui = sp[sp.k == "suicidios"][["anio", "tasa_victimas", "tasa_victimas_masc", "tasa_victimas_fem",
                                     "cantidad_victimas"]].rename(columns={
    "tasa_victimas": "tasa", "tasa_victimas_masc": "tasa_varones",
    "tasa_victimas_fem": "tasa_mujeres", "cantidad_victimas": "casos"})
# Antes de 2017 el SNIC no registra el sexo de las victimas de forma completa: esas tasas quedan vacias.
tasa_sui.loc[tasa_sui.anio < 2017, ["tasa_varones", "tasa_mujeres"]] = None
for k in MAP.values():
    d = muertes[["anio", k]].rename(columns={"anio": "periodo", k: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, f"victimas_{k}", "personas", "SNIC, Ministerio de Seguridad Nacional")

sui_p = snic_prov[snic_prov.codigo_delito_snic_nombre == "Suicidios (consumados)"]
ANIO_SNIC = int(sui_p.anio.max())
sui_prov = (sui_p[sui_p.anio == ANIO_SNIC][["provincia_id", "cantidad_victimas", "tasa_victimas"]]
            .rename(columns={"provincia_id": "codigo_indec", "cantidad_victimas": "casos", "tasa_victimas": "tasa"}))
sui_prov["territorio"] = sui_prov.codigo_indec.map(CORTO)
d = sui_p[["provincia_id", "anio", "tasa_victimas"]].rename(
    columns={"provincia_id": "codigo_indec", "anio": "periodo", "tasa_victimas": "valor"})
d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "tasa_suicidios_100mil_5_anios_y_mas", "por 100.000 habitantes de 5 años y más", "SNIC, Ministerio de Seguridad Nacional")

# Edad y sexo. Deliberadamente solo se leen estas columnas de la base SAT.
sat = leer_csv_snic(CRUDO / "snic_sat_suicidios.csv", sep=None, engine="python",
                  usecols=["anio", "suicida_sexo", "suicida_tr_edad"])
sat = sat[sat.suicida_tr_edad != "Sin determinar"]
sat["edad"] = sat.suicida_tr_edad.replace({"5-9": "Menos de 15", "10-14": "Menos de 15",
                                           "80-84": "80 y más", "85-89": "80 y más", "90 y más": "80 y más"})
ORDEN_EDAD = ["Menos de 15", "15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54",
              "55-59", "60-64", "65-69", "70-74", "75-79", "80 y más"]
sat = sat[sat.suicida_sexo.isin(["Masculino", "Femenino"])]
edad = pd.crosstab(sat.edad, sat.suicida_sexo).reindex(ORDEN_EDAD).reset_index()
edad.columns = ["edad", "mujeres", "varones"]
n_sat = int(edad[["mujeres", "varones"]].sum().sum())
edad["pct_mujeres"] = edad.mujeres / n_sat * 100
edad["pct_varones"] = edad.varones / n_sat * 100
pct_jovenes = edad[edad.edad.isin(["15-19", "20-24", "25-29"])][["mujeres", "varones"]].sum().sum() / n_sat * 100
pct_varones = edad.varones.sum() / n_sat * 100

# ---------------------------------------------------------------- empleo
s = pd.read_csv(CRUDO / "sipa_provincias.csv", parse_dates=["indice_tiempo"])
COL = {"caba": "02", "buenos_aires": "06", "catamarca": "10", "chaco": "22", "chubut": "26",
       "cordoba": "14", "corrientes": "18", "entre_rios": "30", "formosa": "34", "jujuy": "38",
       "la_pampa": "42", "la_rioja": "46", "mendoza": "50", "misiones": "54", "neuquen": "58",
       "rio_negro": "62", "salta": "66", "san_juan": "70", "san_luis": "74", "santa_cruz": "78",
       "santa_fe": "82", "santiago_estero": "86", "tierra_fuego": "94", "tucuman": "90"}
s = s.rename(columns={c: COL[c.replace("asalariados_priv_", "")] for c in s.columns if c != "indice_tiempo"})
# el último mes con dato en todas las provincias (si el más nuevo llega incompleto, el gráfico tendría barras vacías)
s = s.dropna(how="any", subset=list(COL.values()))
fin = s.indice_tiempo.max()
hace12 = fin - pd.DateOffset(years=1)
emp = pd.DataFrame({"codigo_indec": list(COL.values())})
emp["miles"] = emp.codigo_indec.map(s.set_index("indice_tiempo").loc[fin])
emp["miles_hace12"] = emp.codigo_indec.map(s.set_index("indice_tiempo").loc[hace12])
emp["poblacion"] = emp.codigo_indec.map(pob_anio(fin.year, "empleo_provincias"))
emp["cada_100"] = emp.miles * 1000 / emp.poblacion * 100
emp["var_12m"] = (emp.miles / emp.miles_hace12 - 1) * 100
emp["territorio"] = emp.codigo_indec.map(CORTO)
tot_emp = emp.miles.sum() * 1000
tot_pob = emp.poblacion.sum()
var_nac = (emp.miles.sum() / emp.miles_hace12.sum() - 1) * 100

sl = s.melt(id_vars="indice_tiempo", var_name="codigo_indec", value_name="valor")
sl["periodo"] = sl.indice_tiempo.dt.strftime("%Y-%m")
sl["territorio"] = sl.codigo_indec.map(CORTO)
agregar(sl, "asalariados_privados_registrados", "miles", "SIPA, SSPM, API Series de Tiempo")

# ---------------------------------------------------------------- mortalidad infantil
# Defunciones de menores de un anio por cada 1.000 nacidos vivos (DEIS). Una columna por jurisdiccion.
mi = pd.read_csv(CRUDO / "deis_mortalidad_infantil.csv", encoding="utf-8-sig")
mi["anio"] = mi.indice_tiempo.astype(str).str[-4:].astype(int)
COL_MI = {"argentina": "00", "caba": "02", "buenosaires": "06", "catamarca": "10", "cordoba": "14",
          "corrientes": "18", "chaco": "22", "chubut": "26", "entrerios": "30", "formosa": "34", "jujuy": "38",
          "lapampa": "42", "larioja": "46", "mendoza": "50", "misiones": "54", "neuquen": "58", "rionegro": "62",
          "salta": "66", "sanjuan": "70", "sanluis": "74", "santacruz": "78", "santafe": "82",
          "santiagodelestero": "86", "tucuman": "90", "tierradelfuego": "94"}
mi = mi.rename(columns={c: COL_MI[c.replace("mortalidad_infantil_", "")] for c in mi.columns
                        if c.startswith("mortalidad_infantil_")})
assert set(COL_MI.values()) <= set(mi.columns), "Falta alguna jurisdiccion en el archivo de la DEIS"
mil = mi.melt(id_vars="anio", value_vars=list(COL_MI.values()), var_name="codigo_indec", value_name="valor").dropna()
mil["periodo"] = mil.anio
mil["territorio"] = mil.codigo_indec.map({**CORTO, "00": "Argentina"})
agregar(mil, "tasa_mortalidad_infantil", "por 1.000 nacidos vivos", "DEIS, Ministerio de Salud")

# En provincias con pocos nacimientos la tasa anual salta mucho de un anio a otro.
# Por eso la comparacion provincial usa el promedio de tres anios (como hace la DEIS).
ANIO_MI = int(mi.anio.max())
TRI_ACT, TRI_BASE = [ANIO_MI - 2, ANIO_MI], [ANIO_MI - 12, ANIO_MI - 10]
prom = lambda a, b: mi[mi.anio.between(a, b)][list(COL_MI.values())].mean()
p_act, p_base = prom(*TRI_ACT), prom(*TRI_BASE)
mi_prov = pd.DataFrame({"codigo_indec": [c for c in COL_MI.values() if c != "00"]})
mi_prov["territorio"] = mi_prov.codigo_indec.map(CORTO)
mi_prov["tmi_base"] = mi_prov.codigo_indec.map(p_base)
mi_prov["tmi_actual"] = mi_prov.codigo_indec.map(p_act)
mi_prov["tmi_ultimo_anio"] = mi_prov.codigo_indec.map(mi.set_index("anio").loc[ANIO_MI])
mi_pais = mi.set_index("anio")["00"]

PROV24 = [c for c in CORTO if c != "00"]

# ---------------------------------------------------------------- por que: causas de muerte infantil y nivel socioeconomico
# Nivel socioeconomico por provincia, Censo 2022 (INDEC): NBI (serie_nbi_2022.xlsx), cobertura de salud (c2022_tp_salud_c1.xlsx,
# que tiene invertidos los codigos de Tucuman y Tierra del Fuego: se unio por nombre), maximo nivel educativo, cloacas y agua
# (cuadros por provincia). Tabla armada una sola vez: datos/manual/nse_censo2022_provincias.csv.
nse = pd.read_csv(RAIZ / "datos" / "manual" / "nse_censo2022_provincias.csv")
nse["codigo_indec"] = nse.prov_indec.map(lambda x: f"{int(x):02d}")
NSE_IND = {"pct_pob_solo_cobertura_publica": "Población sin obra social, prepaga ni plan estatal", "pct_hog_nbi_2022": "Hogares con necesidades básicas insatisfechas",
           "pct_25mas_secundario_completo_o_mas": "Adultos de 25 años o más con secundario completo", "pct_hog_cloaca": "Hogares con desagüe a red cloacal"}
nse = nse[["codigo_indec"] + list(NSE_IND)]
spearman = lambda a, b: round(float(pd.Series(a).rank().corr(pd.Series(b).rank())), 2)
nse_ado = nse.merge(ado_prov[["codigo_indec", "territorio", f"pct_{NAC_ULT}"]], on="codigo_indec")
ado_nse_res = {"anio": NAC_ULT, "indicadores": [{"k": k, "lab": v, "r": spearman(nse_ado[k].values, nse_ado[f"pct_{NAC_ULT}"].values)} for k, v in NSE_IND.items()]}

# Muertes de menores de un anio por grupo de causa (DEIS, defunciones por causa CIE-10 y provincia de residencia).
# Tres anios juntos, porque en las provincias chicas hay pocas muertes por anio. Nacimientos de la misma fuente.
GRUPOS_MI = [("perinatales", "Afecciones perinatales", r"^P"), ("malformaciones", "Malformaciones congénitas", r"^Q"),
             ("respiratorias", "Enfermedades respiratorias", r"^J"), ("infecciosas", "Enfermedades infecciosas y parasitarias", r"^[AB]"),
             ("externas", "Causas externas", r"^[VWXY]"), ("mal_definidas", "Mal definidas", r"^R"), ("otras", "Otras causas", r".")]
# Reducibilidad (DEIS, Anuario de Estadisticas Vitales 2023, cuadros 36 y 37): solo se publica para el total del pais y en PDF.
# Con los codigos de 3 caracteres de los datos abiertos no se puede calcular por provincia.
REDUCIBLES_PAIS = {"anio": 2023, "neonatal": 68.4, "posneonatal": 68.0}


def deis_csv(f):
    raw = (CRUDO / f).read_bytes()
    try:
        txt = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        txt = raw.decode("latin1")
    return pd.read_csv(io.StringIO(txt), sep=";" if ";" in txt.split("\n")[0] else ",", dtype=str)


_def, _nac = [], []
ANIOS_CAUSA = [a for a in range(TRI_ACT[0], TRI_ACT[1] + 1) if (CRUDO / f"deis_defunciones_{a}.csv").exists()]
for a in ANIOS_CAUSA:
    d = deis_csv(f"deis_defunciones_{a}.csv")
    d = d[d.GRUPEDAD.str.match(r"^01_|^0[123]\.|^031")].copy()  # menores de un anio (desde 2024 separados en tramos)
    d["anio"] = a
    _def.append(d)
    n = deis_csv(f"deis_nacidos_{a}.csv")
    n["anio"] = a
    _nac.append(n)
dmi = pd.concat(_def)
dmi["cuenta"] = dmi.CUENTA.astype(int)
dmi["codigo_indec"] = dmi.PROVRES.str.strip().str.zfill(2)
dmi["causa"] = dmi.CAUSA.str.strip().str.upper()
dmi["grupo"] = dmi.causa.map(lambda c: next(k for k, _, rx in GRUPOS_MI if re.match(rx, c)))
nmi = pd.concat(_nac)
nmi["codigo_indec"] = nmi.PROVRES.str.strip().str.zfill(2)
nac_prov = nmi.assign(c=nmi.CUENTA.astype(int)).groupby("codigo_indec").c.sum()
causas = dmi[dmi.codigo_indec.isin(PROV24)].pivot_table(index="codigo_indec", columns="grupo", values="cuenta", aggfunc="sum", fill_value=0)
causas.loc["00"] = dmi.pivot_table(index="grupo", values="cuenta", aggfunc="sum").cuenta  # pais, incluye residencia sin dato
causas = causas[[k for k, _, _ in GRUPOS_MI]]
_tot_mi = causas.sum(axis=1)
causas_pct = causas.div(_tot_mi, axis=0) * 100
causas_tasa = causas.div(pd.Series({**nac_prov[nac_prov.index.isin(PROV24)].to_dict(), "00": nac_prov.sum()}), axis=0) * 1000
mi_causas = causas_pct.round(1).reset_index()
mi_causas["territorio"] = mi_causas.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
mi_causas["tasa"] = mi_causas.codigo_indec.map((_tot_mi / pd.Series({**nac_prov.to_dict(), "00": nac_prov.sum()}) * 1000).round(1))
mi_causas["muertes"] = mi_causas.codigo_indec.map(_tot_mi)
for k, _, _ in GRUPOS_MI:
    mi_causas[f"tasa_{k}"] = mi_causas.codigo_indec.map(causas_tasa[k].round(2))
# cruce: tasa de cada grupo de causas contra la poblacion sin obra social ni prepaga
_cz = causas_tasa.drop("00").join(nse.set_index("codigo_indec"))
_pp = causas_pct.loc["00"]
mi_causas_res = {
    # desde y hasta van también sueltos, para el título de la ficha en la plantilla ({{mi_causas.desde}}), que no lee listas
    "anios": [ANIOS_CAUSA[0], ANIOS_CAUSA[-1]], "desde": ANIOS_CAUSA[0], "hasta": ANIOS_CAUSA[-1], "muertes": int(_tot_mi["00"]),
    "grupos": [{"k": k, "lab": lab, "pct": r1(_pp[k]),
                "r_cobertura": spearman(_cz[k].values, _cz.pct_pob_solo_cobertura_publica.values),
                "max": CORTO[causas_tasa[k].drop("00").idxmax()], "max_v": round(float(causas_tasa[k].drop("00").max()), 2),
                "min": CORTO[causas_tasa[k].drop("00").idxmin()], "min_v": round(float(causas_tasa[k].drop("00").min()), 2)} for k, lab, _ in GRUPOS_MI],
    "reducibles": REDUCIBLES_PAIS,
}
mi_causas = mi_causas.sort_values("codigo_indec").reset_index(drop=True)

# Causas de muerte por provincia, todas las edades (etapa 40): defunciones de la DEIS de los mismos tres anios por grupo de causa
# (capitulos de la CIE-10) y provincia de residencia, con tasas cada 100.000 habitantes ajustadas por edad (metodo directo):
# la tasa de cada grupo de edad de la provincia se pondera con la estructura por edad del pais en el anio del medio, asi la
# comparacion no depende de que una provincia tenga mas personas mayores. Poblacion: proyecciones del INDEC de cada anio.
# Las causas externas van juntas (accidentes, agresiones y lesiones intencionales), sin separar ninguna (regla del autor).
# Las muertes sin edad registrada se reparten en proporcion. Residencia en otro pais (98): fuera. Sin provincia (99): solo en el pais.
GRUPOS_CM = [("circulatorias", "Enfermedades del corazón y la circulación", r"^I"), ("tumores", "Tumores", r"^(C|D[0-4])"),
             ("respiratorias", "Enfermedades respiratorias", r"^J"), ("infecciosas", "Enfermedades infecciosas y parasitarias", r"^[AB]"),
             ("covid", "COVID-19", r"^U(0[7-9]|10)"), ("endocrinas", "Diabetes y otras endocrinas y metabólicas", r"^E"),
             ("digestivas", "Enfermedades digestivas", r"^K"), ("externas", "Causas externas", r"^[VWXY]"),
             ("mal_definidas", "Mal definidas", r"^R"), ("otras", "Otras causas", r".")]


def cm_edad(g):  # grupo de edad de la DEIS a su grupo comun: 0 (menores de 10), 10, 15... 75 y 80 (80 y mas)
    s = re.sub(r"^\s*\d+[._]\s*", "", str(g)).strip().lower()
    if "menor" in s or "día" in s or "mes" in s or re.match(r"^\d+ años?$", s) or re.match(r"^[15] a 9", s):
        return 0
    if "especif" in s:
        return None
    return min(int(re.match(r"\d+", s).group()), 80)


_cmd = pd.concat([deis_csv(f"deis_defunciones_{a}.csv") for a in ANIOS_CAUSA])
_cmd["n"] = _cmd.CUENTA.astype(int)
_cmd["codigo_indec"] = _cmd.PROVRES.str.strip().str.zfill(2)
_cmd["grupo"] = _cmd.CAUSA.str.strip().str.upper().map(lambda c: next(k for k, _, rx in GRUPOS_CM if re.match(rx, c)))
_cmd["edad"] = _cmd.GRUPEDAD.map(cm_edad)
assert _cmd[_cmd.edad.isna()].n.sum() / _cmd.n.sum() < .01, "más del 1% de las defunciones sin edad: revisar los grupos de edad de la DEIS"
_cmd = _cmd[_cmd.codigo_indec != "98"]
_cmp = proy[proy.anio.isin(ANIOS_CAUSA)].assign(edad=lambda x: x.edad.map(lambda e: 0 if e < 10 else min(e, 80)))
_cmpob = _cmp.groupby(["codigo_indec", "edad"]).pob.sum()            # personas por anio, sumadas en los tres anios
_cmpob = pd.concat([_cmpob, _cmp.groupby("edad").pob.sum().to_frame().assign(codigo_indec="00").set_index("codigo_indec", append=True).pob.reorder_levels([1, 0])])
CM_ANIO_STD = ANIOS_CAUSA[len(ANIOS_CAUSA) // 2]
_cmw = _cmp[_cmp.anio == CM_ANIO_STD].groupby("edad").pob.sum()
_cmw = _cmw / _cmw.sum()


def cm_tasa(d, c):  # tasa ajustada por edad y tasa bruta cada 100.000 habitantes por anio
    pob = _cmpob.loc[c]
    if d.n.sum() == 0:
        return 0.0, 0.0
    m = d.dropna(subset=["edad"]).groupby("edad").n.sum().reindex(_cmw.index, fill_value=0)
    f = d.n.sum() / max(m.sum(), 1)
    return float((m / pob * _cmw).sum() * 1e5 * f), float(d.n.sum() / pob.sum() * 1e5)


_cmf = []
for c in PROV24 + ["00"]:
    d = _cmd if c == "00" else _cmd[_cmd.codigo_indec == c]
    fila = {"codigo_indec": c, "territorio": "Total del país" if c == "00" else CORTO[c], "muertes": int(d.n.sum())}
    fila["tasa_total"], fila["tasa_bruta"] = cm_tasa(d, c)
    for k, _, _ in GRUPOS_CM:
        fila[f"tasa_{k}"] = cm_tasa(d[d.grupo == k], c)[0]
        fila[f"muertes_{k}"] = int(d[d.grupo == k].n.sum())
    _cmf.append(fila)
causas_muerte = pd.DataFrame(_cmf).round(4)
causas_muerte["pct_mal_definidas"] = (causas_muerte.muertes_mal_definidas / causas_muerte.muertes * 100).round(4)
_cmv = causas_muerte.set_index("codigo_indec")
_cm24 = _cmv.drop("00")
causas_muerte_res = {
    "desde": ANIOS_CAUSA[0], "hasta": ANIOS_CAUSA[-1], "anio_std": CM_ANIO_STD, "muertes": int(_cmv.muertes["00"]),
    "muertes_anio": int(round(_cmv.muertes["00"] / len(ANIOS_CAUSA))), "pais": r1(_cmv.tasa_total["00"]),
    "max": CORTO[_cm24.tasa_total.idxmax()], "max_v": r1(_cm24.tasa_total.max()), "min": CORTO[_cm24.tasa_total.idxmin()], "min_v": r1(_cm24.tasa_total.min()),
    "bruta_max": CORTO[_cm24.tasa_bruta.idxmax()], "bruta_max_v": r1(_cm24.tasa_bruta.max()),
    "bruta_min": CORTO[_cm24.tasa_bruta.idxmin()], "bruta_min_v": r1(_cm24.tasa_bruta.min()),
    "mal_def_pais": r1(_cmv.pct_mal_definidas["00"]), "mal_def_max": CORTO[_cm24.pct_mal_definidas.idxmax()],
    "mal_def_max_v": r1(_cm24.pct_mal_definidas.max()), "mal_def_min": CORTO[_cm24.pct_mal_definidas.idxmin()],
    "mal_def_min_v": r1(_cm24.pct_mal_definidas.min()),
    "sin_edad_pct": r1(_cmd[_cmd.edad.isna()].n.sum() / _cmd.n.sum() * 100),
    "grupos": [{"k": k, "lab": lab, "pct": r1(_cmv[f"muertes_{k}"]["00"] / _cmv.muertes["00"] * 100), "pais": r1(_cmv[f"tasa_{k}"]["00"]),
                "max": CORTO[_cm24[f"tasa_{k}"].idxmax()], "max_v": r1(_cm24[f"tasa_{k}"].max()),
                "min": CORTO[_cm24[f"tasa_{k}"].idxmin()], "min_v": r1(_cm24[f"tasa_{k}"].min())} for k, lab, _ in GRUPOS_CM],
}

# ---------------------------------------------------------------- de qué se muere (capítulo de Salud, 7 de diciembre de 2026)
# Pedido del autor: las causas de muerte más frecuentes desde el primer año disponible. Plan, fuentes, bibliografía y decisiones en
# docs/roadmap/CAUSAS_MUERTE.md. Defunciones de la DEIS de 2005 al último año (CIE-10 a 3 caracteres, provincia de residencia, sexo y
# edad) y, de 1979 a 2004, la Base de Mortalidad de la OMS (excepción declarada del autor: lo que la DEIS informó a la OMS, solo el país,
# armada una vez por scripts/oms_mortalidad.py). Población por edad antes de 2022: estimaciones del INDEC de base Censo 2001 y 2010
# (scripts/poblacion_historica.py, otra excepción declarada). Prefijo dm_.
# Reglas: las causas externas van juntas (regla del autor de la etapa 39, como GRUPOS_CM), nunca se publica una tabla por código (tendría
# las lesiones autoinfligidas) y las causas poco precisas se cuentan aparte, sin puesto en el ranking (OPS 2017, Lineamientos básicos para
# el análisis de la mortalidad, pp. 56 a 62: un ranking con códigos sueltos o con causas residuales sube lo que no informa).
DM_ANIOS = [a for a in range(2005, 2100) if (CRUDO / f"deis_defunciones_{a}.csv").exists()]
assert DM_ANIOS == list(range(2005, DM_ANIOS[-1] + 1)), f"faltan años de defunciones de la DEIS: {DM_ANIOS}"
DM_ULT = DM_ANIOS[-1]
DM_TRI = [DM_ULT - 2, DM_ULT - 1, DM_ULT]


def dm_edad(g):
    """Grupo de edad de la DEIS a su límite inferior común con la OMS: 0 (menores de 1), 1 (de 1 a 9), 10, 15... 75 y 80 (80 y más)."""
    s = re.sub(r"^\s*\d+[._]\s*", "", str(g)).strip().lower()
    if "menor" in s or "día" in s or "mes" in s:
        return 0
    if "especif" in s:
        return None
    n = int(re.match(r"\d+", s).group())
    return 0 if n == 0 else 1 if n < 10 else min(n, 80)


_dm = []
for a in DM_ANIOS:
    d = deis_csv(f"deis_defunciones_{a}.csv")
    d.columns = [c.strip().upper() for c in d.columns]
    _dm.append(pd.DataFrame({"anio": a, "codigo_indec": d.PROVRES.str.strip().str.zfill(2), "sexo": d.SEXO.str.strip(),
                             "causa": d.CAUSA.str.strip().str.upper(), "edad": d.GRUPEDAD.map(dm_edad), "n": d.CUENTA.astype(int)}))
_dm = pd.concat(_dm, ignore_index=True)
assert _dm.causa.str.fullmatch(r"[A-Z]\d\d").all(), "un código de causa de la DEIS no tiene tres caracteres"
_dm_tot = _dm.groupby("anio").n.sum()
assert _dm_tot.between(250000, 500000).all(), f"un año de defunciones fuera de rango: {_dm_tot.to_dict()}"
assert (_dm[_dm.edad.isna()].groupby("anio").n.sum() / _dm_tot).max() < .01, "más del 1% de las defunciones de un año sin edad"

# la OMS, 1979 a 2004 (scripts/oms_mortalidad.py). En 1980 y 1981 el último grupo de edad es 75 y más ("75+")
_dmo = pd.read_csv(RAIZ / "datos" / "manual" / "oms_mortalidad_argentina.csv", dtype={"causa": str, "sexo": str, "edad": str})
_dmo["edad"] = _dmo.edad.map(lambda e: None if e == "99" else 75 if e == "75+" else int(e))
_dmo9 = _dmo[(_dmo.cie == 9) & _dmo.causa.str.fullmatch(r"B\d\d") & (_dmo.causa != "B00")].copy()
_dmo10 = _dmo[_dmo.cie == 10].copy()
assert sorted(set(_dmo9.anio)) == list(range(1979, 1997)) and sorted(set(_dmo10.anio)) == list(range(1997, DM_ANIOS[0])), "años de la OMS"
assert _dmo9.groupby("anio").muertes.sum().to_dict() == _dmo[(_dmo.cie == 9) & (_dmo.causa == "B00")].groupby("anio").muertes.sum().to_dict(), \
    "las causas de la CIE-9 de la OMS no suman el total de cada año"

# Grupos de la serie larga: los de GRUPOS_CM (capítulos de la CIE-10) y su equivalente en la lista básica de tabulación de la CIE-9 (B01 a
# B07 infecciosas, B08 a B17 tumores, B18 y B19 endocrinas, nutricionales y metabólicas, B25 a B30 circulatorias, B31 y B32 respiratorias,
# B33 y B34 digestivas, B46 síntomas y mal definidas, B47 a B56 causas externas). En la CIE-9 el VIH iba con la inmunidad (B19).
DM_CIE9 = {"infecciosas": range(1, 8), "tumores": range(8, 18), "endocrinas": range(18, 20), "circulatorias": range(25, 31),
           "respiratorias": range(31, 33), "digestivas": range(33, 35), "mal_definidas": [46], "externas": range(47, 57)}
DM_DE_CIE9 = {f"B{i:02d}": k for k, v in DM_CIE9.items() for i in v}


def dm_grupo10(c):
    return next(k for k, _, rx in GRUPOS_CM if re.match(rx, c))


_dmo9["grupo"] = _dmo9.causa.map(lambda c: DM_DE_CIE9.get(c, "otras"))
_dmo10["grupo"] = _dmo10.causa.map(dm_grupo10)
_dm["grupo"] = _dm.causa.map(dm_grupo10)

# Causas poco precisas: dicen cómo terminó la vida (el corazón o la respiración que fallan, una infección generalizada) o nada, y no la
# enfermedad que empezó todo: síntomas y causas mal definidas (R00 a R99), paro cardíaco (I46), insuficiencia cardíaca (I50), enfermedades
# del corazón mal definidas (I51), insuficiencia respiratoria (J96) y sepsis (A40 y A41), las que la OPS (2017, pp. 39-40, y su lista 6/67)
# y la lista de causas de la DEIS dejan en rubros propios. Es un criterio más estrecho que las "causas poco útiles" de la OPS y que el de la
# Academia Nacional de Medicina (2026), que cuentan más.
DM_POCO = r"^(R|I46|I5[01]|J96|A4[01])"

# La lista del ranking (adaptada de la OPS y de Becker y otros, 2006, "A method for deriving leading causes of death", Bulletin of the
# World Health Organization 84(4)): causas que no se superponen, sin rubros residuales ni capítulos enteros, y las externas juntas. Se toma
# la primera que coincide: las poco precisas antes que todo y "otras" (sin puesto) al final.
DM_LISTA = [
    ("poco_precisas", "Causas poco precisas", DM_POCO),
    ("isquemicas", "Infarto y otras enfermedades isquémicas del corazón", r"^I2[0-5]"),
    ("cerebrovasculares", "Accidente cerebrovascular", r"^I6"),
    ("hipertensivas", "Enfermedades hipertensivas", r"^I1[0-5]"),
    ("arritmias", "Arritmias", r"^I4[7-9]"),
    ("miocardiopatias", "Miocardiopatías", r"^I4[23]"),
    ("valvulas", "Enfermedades de las válvulas del corazón", r"^(I0[5-9]|I3[4-8])"),
    ("arterias", "Aterosclerosis y aneurismas", r"^I7[0-2]"),
    ("neumonia", "Neumonía e influenza", r"^J(09|1[0-8])"),
    ("epoc", "EPOC, asma y otras enfermedades crónicas de los pulmones", r"^J4[0-7]"),
    ("covid", "COVID-19", r"^U(0[7-9]|10)"),
    ("c_pulmon", "Cáncer de pulmón", r"^C3[34]"),
    ("c_colorrectal", "Cáncer colorrectal", r"^C(1[89]|2[01])"),
    ("c_mama", "Cáncer de mama", r"^C50"),
    ("c_prostata", "Cáncer de próstata", r"^C61"),
    ("c_pancreas", "Cáncer de páncreas", r"^C25"),
    ("c_estomago", "Cáncer de estómago", r"^C16"),
    ("c_higado", "Cáncer de hígado", r"^C22"),
    ("c_vesicula", "Cáncer de vesícula y vías biliares", r"^C2[34]"),
    ("c_utero", "Cáncer de cuello del útero", r"^C53"),
    ("c_ovario", "Cáncer de ovario", r"^C56"),
    ("c_rinon_vejiga", "Cáncer de riñón y de vejiga", r"^C6[4-7]"),
    ("c_esofago", "Cáncer de esófago", r"^C15"),
    ("c_cerebro", "Cáncer de cerebro", r"^C7[01]"),
    ("leucemias", "Leucemias", r"^C9[1-5]"),
    ("linfomas", "Linfomas y mieloma", r"^(C8[1-9]|C90)"),
    ("diabetes", "Diabetes", r"^E1[0-4]"),
    ("desnutricion", "Desnutrición", r"^E4[0-6]"),
    ("renales", "Enfermedades de los riñones", r"^N(0|1)"),
    ("urinarias", "Infecciones urinarias y otras de las vías urinarias", r"^N[23]"),
    ("higado", "Cirrosis y otras enfermedades del hígado", r"^K7[0-7]"),
    ("demencias", "Alzheimer y otras demencias", r"^(F0[0-3]|G3[01])"),
    ("parkinson", "Parkinson", r"^G2[01]"),
    ("tuberculosis", "Tuberculosis", r"^A1[5-9]"),
    ("vih", "VIH y sida", r"^B2[0-4]"),
    ("diarreas", "Diarreas infecciosas", r"^A0"),
    ("chagas", "Chagas", r"^B57"),
    ("maternas", "Causas del embarazo, el parto y el puerperio", r"^O"),
    ("perinatales", "Afecciones del período perinatal", r"^P"),
    ("congenitas", "Malformaciones congénitas", r"^Q"),
    ("externas", "Causas externas: accidentes, agresiones y lesiones intencionales", r"^[VWXY]"),
    ("otras", "Otras causas", r"."),
]
DM_SIN_PUESTO = {"poco_precisas", "otras"}
_dm["lista"] = _dm.causa.map(lambda c: next(k for k, _, rx in DM_LISTA if re.match(rx, c)))

# Ranking del último año por sexo y edad, con la tasa cada 100.000 personas de ese sexo y esa edad (población del INDEC del mismo año)
DM_EDADES = [("todas", "Todas las edades", 0, 200), ("0_14", "Menores de 15", 0, 14), ("15_34", "De 15 a 34", 15, 34),
             ("35_64", "De 35 a 64", 35, 64), ("65_79", "De 65 a 79", 65, 79), ("80", "80 y más", 80, 200)]
DM_SEXOS = [("todos", "Todos", None), ("varones", "Varones", 1), ("mujeres", "Mujeres", 2)]
pob_anio(DM_ULT, "causas_muerte_ranking")   # anota el año de la población para la nota de la ficha
_dm_py = proy[proy.anio == DM_ULT]
_dm_sx = [c for c in proy.columns if c.strip().lower() == "sexo"][0]
_dm_u = _dm[_dm.anio == DM_ULT]
_dmr = []
for ks, ls, sx in DM_SEXOS:
    for ke, le, e0, e1 in DM_EDADES:
        d = _dm_u if sx is None else _dm_u[_dm_u.sexo == str(sx)]
        p = _dm_py if sx is None else _dm_py[_dm_py[_dm_sx] == sx]
        if ke != "todas":
            d = d[d.edad.between(e0, e1)]
            p = p[p.edad.between(e0, e1)]
        tot, pob = d.n.sum(), p.pob.sum()
        g = d.groupby("lista").n.sum()
        orden = g.drop([k for k in DM_SIN_PUESTO if k in g.index]).sort_values(ascending=False)
        puesto = {k: i + 1 for i, k in enumerate(orden.index)}
        for k, lab, _ in DM_LISTA:
            _dmr.append({"sexo": ls, "edad": le, "puesto": puesto.get(k), "causa": lab, "muertes": int(g.get(k, 0)),
                         "pct": g.get(k, 0) / tot * 100, "cada_100000": g.get(k, 0) / pob * 1e5, "clave": k, "k_sexo": ks, "k_edad": ke})
causas_muerte_ranking = pd.DataFrame(_dmr)
causas_muerte_ranking["puesto"] = causas_muerte_ranking.puesto.astype("Int64")
causas_muerte_ranking = causas_muerte_ranking.round(4)
assert (causas_muerte_ranking.groupby(["k_sexo", "k_edad"]).pct.sum().round(2) == 100).all(), "el ranking no suma 100% en algún grupo"

# Población por año, sexo y edad (0, 5... 80 y más) del país: INDEC base Censo 2001 interpolada (1979 a 2009) y base 2010 (2010 a 2021)
# de scripts/poblacion_historica.py, y base 2022 desde 2022 (la del sitio)
_dmp = pd.read_csv(RAIZ / "datos" / "manual" / "indec_poblacion_edad_1979_2021.csv")
_dmp22 = (proy[proy.anio >= 2022].assign(edad=lambda x: x.edad.clip(upper=80), sexo=lambda x: x[_dm_sx], base="2022")
          .groupby(["anio", "sexo", "edad", "base"]).pob.sum().reset_index())
_dmp = pd.concat([_dmp, _dmp22], ignore_index=True)
assert set(range(1979, DM_ULT + 1)) <= set(_dmp.anio), "falta la población de algún año de la serie"
DM_BASE_POB = _dmp.groupby("anio").base.first().to_dict()
# Ajuste por edad (método directo) con la población del país de 2022 (base Censo 2022) como estándar, en grupos que todos los años tienen:
# de 0 a 9, de 10 a 14... de 70 a 74 y 75 y más (en 1980 y 1981 la OMS no separa los de 80 y más). Las muertes sin edad se reparten
# en proporción. Grushka (2014, p. 101) y la OPS (2017, pp. 69-72): la distribución en bruto cambia con la edad de la población.
DM_ANIO_STD = 2022


def dm_gedad(e):
    return None if pd.isna(e) else 0 if e < 10 else min(int(e), 75)


_dmp["ge"] = _dmp.edad.map(dm_gedad)
_dm_pobge = _dmp.groupby(["anio", "ge"]).pob.sum()
_dm_w = _dm_pobge.loc[DM_ANIO_STD] / _dm_pobge.loc[DM_ANIO_STD].sum()
DM_STD_TOTAL = int(_dmp[_dmp.anio == DM_ANIO_STD].pob.sum())

# serie de todas las fuentes en un formato: anio, cie, grupo, edad, n
_dm_serie_base = pd.concat([
    _dmo9.rename(columns={"muertes": "n"}).assign(cie=9)[["anio", "cie", "grupo", "edad", "n"]],
    _dmo10.rename(columns={"muertes": "n"}).assign(cie=10)[["anio", "cie", "grupo", "edad", "n"]],
    _dm.assign(cie=10)[["anio", "cie", "grupo", "edad", "n"]]], ignore_index=True)
_dm_serie_base["ge"] = _dm_serie_base.edad.map(dm_gedad)


def dm_ajustada(d, anio):
    m = d.dropna(subset=["ge"]).groupby("ge").n.sum().reindex(_dm_w.index, fill_value=0)
    f = d.n.sum() / max(m.sum(), 1)
    return float((m / _dm_pobge.loc[anio] * _dm_w).sum() * 1e5 * f)


_dms = []
_dm_labs = {k: lab for k, lab, _ in GRUPOS_CM}
for (anio, cie), d in _dm_serie_base.groupby(["anio", "cie"]):
    tot = d.n.sum()
    _dms.append({"anio": anio, "grupo": "total", "causa": "Todas las causas", "muertes": int(tot), "pct": 100.0,
                 "tasa_ajustada": dm_ajustada(d, anio), "cie": cie, "base_poblacion": DM_BASE_POB[anio]})
    for k, lab, _ in GRUPOS_CM:
        dk = d[d.grupo == k]
        if cie == 9 and k == "covid":
            continue
        _dms.append({"anio": anio, "grupo": k, "causa": lab, "muertes": int(dk.n.sum()), "pct": dk.n.sum() / tot * 100,
                     "tasa_ajustada": dm_ajustada(dk, anio) if len(dk) else 0.0, "cie": cie, "base_poblacion": DM_BASE_POB[anio]})
causas_muerte_serie = pd.DataFrame(_dms).round(4)
assert causas_muerte_serie.anio.min() == 1979 and causas_muerte_serie.anio.max() == DM_ULT
assert (causas_muerte_serie[causas_muerte_serie.grupo != "total"].groupby("anio").muertes.sum()
        == causas_muerte_serie[causas_muerte_serie.grupo == "total"].set_index("anio").muertes).all(), "los grupos no suman el total de un año"

# De qué se muere a cada edad: los grupos de causa en cada grupo de edad, suma de los tres últimos años
DM_EDAD_LAB = {0: "Menores de 1", 1: "De 1 a 9", **{e: f"De {e} a {e + 4}" for e in range(10, 80, 5)}, 80: "80 y más"}
_dme = _dm[_dm.anio.isin(DM_TRI) & _dm.edad.notna()].groupby(["edad", "grupo"]).n.sum().unstack(fill_value=0)
_dme = _dme[[k for k, _, _ in GRUPOS_CM]]
# las afecciones perinatales y las malformaciones congenitas (P y Q), que en GRUPOS_CM van en "otras", aparte y juntas: son la mayor parte
# de las muertes de los bebes
_dme_pq = _dm[_dm.anio.isin(DM_TRI) & _dm.edad.notna() & _dm.causa.str.match(r"^[PQ]")].groupby("edad").n.sum().reindex(_dme.index, fill_value=0)
_dme.insert(len(_dme.columns) - 1, "perinatales_malformaciones", _dme_pq)
_dme["otras"] = _dme["otras"] - _dme_pq
assert (_dme["otras"] >= 0).all()
causas_muerte_edades = (_dme.div(_dme.sum(axis=1), axis=0) * 100).round(4)
causas_muerte_edades.columns = [f"pct_{c}" for c in causas_muerte_edades.columns]
causas_muerte_edades.insert(0, "muertes", _dme.sum(axis=1))
causas_muerte_edades.insert(0, "edad", [DM_EDAD_LAB[int(e)] for e in causas_muerte_edades.index])
causas_muerte_edades = causas_muerte_edades.reset_index(drop=True)
# la causa (de la lista del ranking) que más muertes da en cada grupo de edad, sin las poco precisas ni "otras"
_dmel = _dm[_dm.anio.isin(DM_TRI) & _dm.edad.notna() & ~_dm.lista.isin(DM_SIN_PUESTO)].groupby(["edad", "lista"]).n.sum()
causas_muerte_edades["principal"] = [{k: lab for k, lab, _ in DM_LISTA}[_dmel.loc[e].idxmax()] for e in sorted(_dme.index)]
causas_muerte_edades["principal_pct"] = [round(float(_dmel.loc[e].max() / _dme.loc[e].sum() * 100), 4) for e in sorted(_dme.index)]

# Causas poco precisas por provincia (tres últimos años) y del país por año desde 1997 (la CIE-10: en la CIE-9 la lista no las separa)
_dm["poco"] = _dm.causa.str.match(DM_POCO)
_dm["mal_def"] = _dm.causa.str.startswith("R")
_dmq = _dm[_dm.anio.isin(DM_TRI) & (_dm.codigo_indec != "98")]
_dmqp = []
for c in PROV24 + ["00"]:
    d = _dmq if c == "00" else _dmq[_dmq.codigo_indec == c]
    _dmqp.append({"codigo_indec": c, "territorio": "Total del país" if c == "00" else CORTO[c], "muertes": int(d.n.sum()),
                  "poco_precisas": int(d[d.poco].n.sum()), "pct_poco_precisas": d[d.poco].n.sum() / d.n.sum() * 100,
                  "pct_mal_definidas": d[d.mal_def].n.sum() / d.n.sum() * 100})
causas_poco_precisas_provincias = pd.DataFrame(_dmqp).round(4)
_dmo10["poco"] = _dmo10.causa.str.match(DM_POCO)
_dmqa = pd.concat([_dmo10.rename(columns={"muertes": "n"})[["anio", "causa", "poco", "n"]], _dm[["anio", "causa", "poco", "n"]]])
causas_poco_precisas_pais = pd.DataFrame([{
    "anio": a, "muertes": int(d.n.sum()), "poco_precisas": int(d[d.poco].n.sum()), "pct_poco_precisas": d[d.poco].n.sum() / d.n.sum() * 100,
    "pct_mal_definidas": d[d.causa.str.startswith("R")].n.sum() / d.n.sum() * 100,
    **{f"pct_{k}": d[d.causa.str.match(rx)].n.sum() / d.n.sum() * 100 for k, rx in
       [("insuficiencia_cardiaca", r"^I5[01]"), ("insuficiencia_respiratoria", r"^J96"), ("sepsis", r"^A4[01]"), ("paro_cardiaco", r"^I46")]}}
    for a, d in _dmqa.groupby("anio")]).round(4)

# Total de muertes por año desde 1914 (DEIS, serie histórica por jurisdicción de ocurrencia, sin causa). De 1971 a 1974 vienen en cero:
# faltan, no son cero
_dmh = pd.read_csv(CRUDO / "deis_defunciones_1914.csv", encoding="utf-8-sig")
_dmh["anio"] = _dmh.indice_tiempo.str[:4].astype(int)
defunciones_1914 = _dmh[["anio", "republica_argentina"]].rename(columns={"republica_argentina": "muertes"})
defunciones_1914["muertes"] = defunciones_1914.muertes.where(defunciones_1914.muertes > 0).astype("Int64")
assert defunciones_1914.anio.min() == 1914 and set(defunciones_1914[defunciones_1914.muertes.isna()].anio) <= set(range(1971, 1975)), \
    "la serie de muertes desde 1914 tiene años vacíos que no son los de 1971 a 1974"
DM_HUECO = sorted(defunciones_1914[defunciones_1914.muertes.isna()].anio.tolist())
# los años que la serie histórica todavía no trae salen de las defunciones por causa de la DEIS, que dan lo mismo en los años que comparten
# desde 2005 (el mismo total del país): si dejan de coincidir, frena
_dmh_c = defunciones_1914[defunciones_1914.anio >= DM_ANIOS[0]].set_index("anio").muertes
assert all(int(_dmh_c[a]) == int(_dm_tot[a]) for a in _dmh_c.index), "la serie histórica de muertes y las defunciones por causa no dan lo mismo"
defunciones_1914 = pd.concat([defunciones_1914, pd.DataFrame({"anio": [a for a in DM_ANIOS if a > defunciones_1914.anio.max()],
    "muertes": pd.array([int(_dm_tot[a]) for a in DM_ANIOS if a > defunciones_1914.anio.max()], dtype="Int64")})], ignore_index=True)
DM_HIST_SERIE = int(_dmh.anio.max())   # el último año de la serie histórica: los siguientes, de las defunciones por causa

# Lo anterior a 1979, de la bibliografía (decisión 3 del autor): una fila por cifra, con su obra y su página (datos/manual/mortalidad_historica.csv)
mortalidad_historica = pd.read_csv(RAIZ / "datos" / "manual" / "mortalidad_historica.csv")
assert mortalidad_historica.fuente.notna().all() and mortalidad_historica.pagina.notna().all(), "una cifra histórica sin su fuente"
DM_HIST = {r.clave: (int(r.valor) if float(r.valor).is_integer() else float(r.valor)) for r in mortalidad_historica.itertuples()}

_dms_t = causas_muerte_serie[causas_muerte_serie.grupo == "total"].set_index("anio")
_dms_g = causas_muerte_serie.set_index(["grupo", "anio"])
_dm_r0 = causas_muerte_ranking[(causas_muerte_ranking.k_sexo == "todos") & (causas_muerte_ranking.k_edad == "todas")].set_index("clave")
_dm_top = _dm_r0.dropna(subset=["puesto"]).sort_values("puesto")
_dm_mayor = max([k for k, _, _ in GRUPOS_CM if k not in ("otras", "mal_definidas")], key=lambda k: _dms_g.loc[(k, DM_ULT), "muertes"])
_dm_qp = causas_poco_precisas_provincias.set_index("codigo_indec")
_dm_q24 = _dm_qp.drop("00")
_dm_qa = causas_poco_precisas_pais.set_index("anio")
_dm_e = causas_muerte_edades.set_index("edad")
causas_muerte_res = {**causas_muerte_res, "dm": {
    "ult": DM_ULT, "tri_desde": DM_TRI[0], "desde": 1979, "deis_desde": DM_ANIOS[0], "cie10_desde": 1997, "anio_std": DM_ANIO_STD,
    "muertes_ult": int(_dms_t.muertes[DM_ULT]), "muertes_1979": int(_dms_t.muertes[1979]),
    "tasa_ult": r1(_dms_t.tasa_ajustada[DM_ULT]), "tasa_1979": r1(_dms_t.tasa_ajustada[1979]),
    "tasa_cambio": r1((_dms_t.tasa_ajustada[DM_ULT] / _dms_t.tasa_ajustada[1979] - 1) * 100),
    "top": [{"k": k, "lab": r.causa, "muertes": int(r.muertes), "pct": r1(r.pct)} for k, r in _dm_top.head(5).iterrows()],
    "poco_pct": r1(_dm_r0.pct["poco_precisas"]), "poco_muertes": int(_dm_r0.muertes["poco_precisas"]),
    "otras_pct": r1(_dm_r0.pct["otras"]), "externas_puesto": int(_dm_r0.puesto["externas"]),
    "grupos_ult": {k: {"pct": r1(_dms_g.loc[(k, DM_ULT), "pct"]), "tasa": r1(_dms_g.loc[(k, DM_ULT), "tasa_ajustada"])} for k, _, _ in GRUPOS_CM},
    "grupos_1979": {k: {"pct": r1(_dms_g.loc[(k, 1979), "pct"]), "tasa": r1(_dms_g.loc[(k, 1979), "tasa_ajustada"])}
                    for k, _, _ in GRUPOS_CM if k != "covid"},
    "corte": {k: {"antes": r1(_dms_g.loc[(k, 1996), "pct"]), "despues": r1(_dms_g.loc[(k, 1997), "pct"])}
              for k in ("circulatorias", "tumores", "respiratorias", "mal_definidas", "externas", "infecciosas")},
    "mayor": _dm_mayor, "mayor_lab": _dm_labs[_dm_mayor],
    "covid_max_anio": int(_dms_g.loc["covid"].muertes.idxmax()), "covid_max": int(_dms_g.loc["covid"].muertes.max()),
    "covid_max_pct": r1(_dms_g.loc["covid"].pct.max()),
    # la tasa ajustada del año con más muertes por COVID-19 y la del año anterior a la pandemia (el anterior al primero con muertes por COVID-19)
    "covid_tasa": r1(_dms_t.tasa_ajustada[int(_dms_g.loc["covid"].muertes.idxmax())]),
    "antes_covid": int(_dms_g.loc["covid"].query("muertes > 0").index.min()) - 1,
    "antes_tasa": r1(_dms_t.tasa_ajustada[int(_dms_g.loc["covid"].query("muertes > 0").index.min()) - 1]),
    "edades": {e: {"principal": r.principal, "pct": r1(r.principal_pct)} for e, r in _dm_e.iterrows()},
    "poco_pais": r1(_dm_qp.pct_poco_precisas["00"]), "poco_max": CORTO[_dm_q24.pct_poco_precisas.idxmax()],
    "poco_max_v": r1(_dm_q24.pct_poco_precisas.max()), "poco_min": CORTO[_dm_q24.pct_poco_precisas.idxmin()],
    "poco_min_v": r1(_dm_q24.pct_poco_precisas.min()),
    "poco_1997": r1(_dm_qa.pct_poco_precisas[1997]), "poco_ult": r1(_dm_qa.pct_poco_precisas[DM_ULT]),
    "mal_def_ult": r1(_dm_qa.pct_mal_definidas[DM_ULT]),
    "hist_desde": int(defunciones_1914.anio.min()), "hist_hasta": int(defunciones_1914.anio.max()), "hist_serie": DM_HIST_SERIE, "hueco": DM_HUECO,
    "hist_primero": int(defunciones_1914.muertes.iloc[0]), "hist_ultimo": int(defunciones_1914.muertes.dropna().iloc[-1]),
    "hist": DM_HIST,
}}

# muertes en el tránsito (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): las víctimas fatales de siniestros viales del
# SNIC (Ministerio de Seguridad), por provincia donde ocurrió el hecho. No se usan las defunciones de la DEIS: en CABA y en Buenos Aires
# la mayoría de las muertes por causas externas quedan como de intención no determinada o accidente sin especificar (Y10 a Y34 y X59), sin
# decir si fue en el tránsito, y en las demás provincias no, así que las provincias no se pueden comparar con esa fuente (en CABA darían
# 0,6 muertes cada 100.000 habitantes). Por provincia, el promedio de los tres últimos años, cada 100.000 habitantes con la población del año
# del medio, para que una provincia chica no salte de un año a otro. Del país, la serie desde 2000. Prefijo trn_
_trn = snic_prov[snic_prov.codigo_delito_snic_nombre == "Muertes en accidentes viales"].copy()
_trn["codigo_indec"] = _trn.provincia_id.astype(str).str.zfill(2)
TRN_ULT = int(_trn.anio.max())
TRN_ANIOS = [TRN_ULT - 2, TRN_ULT - 1, TRN_ULT]
_trn_u = _trn[_trn.anio.isin(TRN_ANIOS)].pivot_table(index="codigo_indec", columns="anio", values="cantidad_victimas", aggfunc="sum")
assert set(_trn_u.index) == set(PROV24) and _trn_u.notna().all().all(), "faltan provincias o años en las muertes viales del SNIC"
_trn_pob = pob_anio(TRN_ANIOS[1], "transito_provincias")
transito_provincias = pd.DataFrame({"codigo_indec": PROV24, "territorio": [CORTO[c] for c in PROV24],
                                    **{f"muertes_{a}": [int(_trn_u.at[c, a]) for c in PROV24] for a in TRN_ANIOS}})
transito_provincias["muertes_por_anio"] = transito_provincias[[f"muertes_{a}" for a in TRN_ANIOS]].mean(axis=1)
transito_provincias["cada_100000"] = transito_provincias.muertes_por_anio / transito_provincias.codigo_indec.map(_trn_pob) * 1e5
_trn_pais = transito_provincias.muertes_por_anio.sum() / sum(_trn_pob[c] for c in PROV24) * 1e5
transito_provincias = pd.concat([transito_provincias, pd.DataFrame([{"codigo_indec": "00", "territorio": "Total del país",
    **{f"muertes_{a}": int(_trn_u[a].sum()) for a in TRN_ANIOS}, "muertes_por_anio": _trn_u.sum().mean(), "cada_100000": _trn_pais}])],
    ignore_index=True).round(4)
# el país por año, del archivo nacional del SNIC (de 2009 a 2013 completa lo que falta de Buenos Aires y Córdoba)
transito_pais = muertes[["anio", "siniestros_viales"]].dropna().rename(columns={"siniestros_viales": "muertes"}).astype({"anio": int, "muertes": int})
assert int(transito_pais.anio.max()) == TRN_ULT and transito_pais[transito_pais.anio.isin(TRN_ANIOS)].muertes.sum() == int(_trn_u.sum().sum()), \
    "las muertes viales del país no coinciden con la suma de las provincias"
_trn_24 = transito_provincias[transito_provincias.codigo_indec != "00"].set_index("codigo_indec")
_trn_tp = transito_pais.set_index("anio").muertes
TRN_RES = {"desde": TRN_ANIOS[0], "hasta": TRN_ULT, "anio_pob": TRN_ANIOS[1], "por_anio": int(round(_trn_u.sum().mean())), "pais": r1(_trn_pais),
           # las que empatan con la más alta al redondear van todas, de la más alta a la más baja
           "max": [CORTO[c] for c, v in _trn_24.cada_100000.sort_values(ascending=False).items() if r1(v) == r1(_trn_24.cada_100000.max())],
           "max_v": r1(_trn_24.cada_100000.max()),
           "min": CORTO[_trn_24.cada_100000.idxmin()], "min_v": r1(_trn_24.cada_100000.min()),
           "veces": r1(_trn_24.cada_100000.max() / _trn_24.cada_100000.min()), "ult": TRN_ULT, "ult_v": int(_trn_tp[TRN_ULT]),
           "serie_desde": int(_trn_tp.index.min()), "serie_max": int(_trn_tp.idxmax()), "serie_max_v": int(_trn_tp.max()),
           "serie_min": int(_trn_tp.idxmin()), "serie_min_v": int(_trn_tp.min())}

# ---------------------------------------------------------------- SUBE
# Tarjetas distintas que registraron al menos un viaje cada dia (Ministerio de Transporte).
sube = pd.read_csv(CRUDO / "sube_usuarios_dia.csv", parse_dates=["indice_tiempo"])
sube = sube[sube.indice_tiempo.dt.dayofweek < 5].copy()  # solo dias habiles (lunes a viernes)
sube["mes"] = sube.indice_tiempo.dt.to_period("M")
ULT_DIA = pd.read_csv(CRUDO / "sube_usuarios_dia.csv", parse_dates=["indice_tiempo"]).indice_tiempo.max()
# Solo meses completos: si el ultimo mes todavia no termino, queda afuera
if ULT_DIA < ULT_DIA + pd.offsets.MonthEnd(0):
    sube = sube[sube.mes < ULT_DIA.to_period("M")]
# La mediana de los dias habiles evita que feriados o paros bajen el promedio
MODOS = ["total", "colectivo", "tren", "subte", "lancha"]
sube_m = sube.groupby("mes")[MODOS].median()
# meses sin ningún día en la fuente (agosto de 2022 y enero de 2024): quedan vacíos, así el gráfico muestra el hueco
SUBE_FALTAN = [m for m in pd.period_range(sube_m.index.min(), sube_m.index.max(), freq="M") if m not in sube_m.index]
sube_m = sube_m.reindex(pd.period_range(sube_m.index.min(), sube_m.index.max(), freq="M")).rename_axis("mes").reset_index()
# lanchas: el primer mes en que la serie pasa a más de diez veces la mediana de los seis meses anteriores (la fuente no explica el salto)
_l = sube_m.set_index("mes").lancha
SUBE_LANCHA = next((m for i, m in enumerate(_l.index) if i >= 6 and _l.iloc[i] > 10 * _l.iloc[i - 6:i].median()), None)
sube_m["anio"], sube_m["n_mes"] = sube_m.mes.dt.year, sube_m.mes.dt.month
sube_m["t"] = sube_m.anio + (sube_m.n_mes - 1) / 12
sube_m["periodo"] = sube_m.mes.astype(str)
# Referencia previa a la pandemia: dias habiles del 2 al 13 de marzo de 2020, antes del aislamiento
pre_modos = sube[sube.indice_tiempo.between("2020-03-02", "2020-03-13")][MODOS].median()
pre = pre_modos.total
d = sube_m[["periodo", "total"]].dropna().rename(columns={"total": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "tarjetas_sube_dia_habil_mediana", "tarjetas", "Secretaria de Transporte, datos abiertos")
su, su_prev = sube_m.iloc[-1], sube_m[sube_m.mes == sube_m.mes.iloc[-1] - 12]

# ---------------------------------------------------------------- educacion
# Las fuentes educativas identifican a las provincias solo por nombre, con grafias variables
def norm(t):
    t = unicodedata.normalize("NFKD", str(t)).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", t).strip()
COD_NOMBRE = {norm(v): k for k, v in NOMBRE.items()}
COD_NOMBRE.update({"ciudad de buenos aires": "02", "ciudad autonoma de buenos aires": "02", "caba": "02",
                   "tierra del fuego": "94", "tierra del fuego, antartida e islas del atlantico sur": "94",
                   "total pais": "00", "capital federal": "02"})
codigo = lambda t: COD_NOMBRE.get(norm(t))

# PISA: Argentina y promedio de los paises de la OCDE (OCDE, via Our World in Data)
pz = pd.read_csv(CRUDO / "pisa_owid.csv")
AREAS = {"pisa_math_all_average": "mat", "pisa_reading_all_average": "lec", "pisa_science_all_average": "cie"}
arg_p = pz[pz.code == "ARG"].set_index("year")[list(AREAS)].rename(columns=AREAS)
# En diciembre de 2026, con los resultados de 2025, Our World in Data renombró "OECD average" como "OECD countries"
# (mismos valores en 2022): se aceptan los dos nombres, y sin ninguno frena con un mensaje claro
_pisa_ocde = [n for n in ("OECD countries", "OECD average") if (pz.entity == n).any()]
if not _pisa_ocde:
    raise SystemExit("PISA: pisa_owid.csv no trae el promedio de la OCDE ('OECD countries' ni 'OECD average')")
ocde_p = pz[pz.entity == _pisa_ocde[0]].set_index("year")[list(AREAS)].rename(columns=AREAS)
pisa = arg_p.add_prefix("arg_").join(ocde_p.add_prefix("ocde_"), how="left").reset_index().rename(columns={"year": "anio"})
# La OCDE excluyo de las comparaciones el resultado nacional de 2015 por la cobertura de la muestra
pisa["arg_comparable"] = pisa.anio != 2015
for area in AREAS.values():
    pisa[f"arg_{area}_grafico"] = pisa[f"arg_{area}"].where(pisa.arg_comparable)
for area, nombre_area in [("mat", "matematica"), ("lec", "lectura"), ("cie", "ciencias")]:
    d = pisa[["anio", f"arg_{area}"]].rename(columns={"anio": "periodo", f"arg_{area}": "valor"}).dropna()
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, f"pisa_puntaje_{nombre_area}", "puntos", "OCDE PISA, via Our World in Data")
ANIO_PISA = int(pisa.anio.max())
pu, pp_prev = pisa[pisa.anio == ANIO_PISA].iloc[0], pisa[pisa.arg_comparable & (pisa.anio < ANIO_PISA)].iloc[-1]

# Tasa neta de escolarizacion secundaria por provincia (Ministerio de Educacion, DiNIEE)
with zipfile.ZipFile(CRUDO / "educ_escolarizacion.zip") as z:
    xl = next(n for n in z.namelist() if n.lower().endswith(".xlsx"))
    hoja = pd.read_excel(io.BytesIO(z.read(xl)), sheet_name="Tasa neta escol Secun", header=None)
fila_anios = hoja.index[hoja[0].astype(str).str.contains("Territorial", na=False)][0]
anios = hoja.loc[fila_anios, 2:].dropna().astype(int)
esc = hoja.loc[fila_anios + 1:, [0] + list(anios.index)].copy()
esc.columns = ["nombre"] + anios.tolist()
esc["codigo_indec"] = esc.nombre.map(codigo)
esc = esc.dropna(subset=["codigo_indec"])
assert esc.codigo_indec.nunique() == 25, "Faltan jurisdicciones en la tasa de escolarizacion"
esc_l = esc.melt(id_vars=["nombre", "codigo_indec"], var_name="periodo", value_name="valor").dropna(subset=["valor"])
esc_l["valor"] = esc_l.valor.astype(float)
esc_l["territorio"] = esc_l.codigo_indec.map({**CORTO, "00": "Argentina"})
agregar(esc_l, "tasa_neta_escolarizacion_secundaria", "%", "Ministerio de Educacion, DiNIEE")
ESC_INI, ESC_FIN = int(anios.min()), int(anios.max())
esc_prov = esc[esc.codigo_indec != "00"][["codigo_indec", ESC_INI, ESC_FIN]].rename(columns={ESC_INI: "tasa_inicio", ESC_FIN: "tasa_final"})
esc_prov[["tasa_inicio", "tasa_final"]] = esc_prov[["tasa_inicio", "tasa_final"]].astype(float)
esc_prov["territorio"] = esc_prov.codigo_indec.map(CORTO)
esc_pais = esc[esc.codigo_indec == "00"].iloc[0]

# Abandono interanual y repitencia en la secundaria por provincia (Secretaría de Educación, DiNIEE, plan de mejora, sección 10, aprobada por
# el autor el 28 de octubre de 2026). Una hoja por ciclo desde 2012: el abandono "2024-2025" son los alumnos de 2024 que no se matriculan en
# 2025, y la repitencia "2024", los de 2024 que en 2025 se matriculan en el mismo año de estudio. Las dos salen de los Relevamientos Anuales
# de dos años seguidos, con la división político-territorial de hoy: el archivo con la "estructura nacional homogénea" (2003 a 2016) es otra
# serie y no se usa. Se toma el total de la secundaria. El modelo supone un sistema cerrado y una tasa puede dar negativa (hoja "Limitaciones").
# Desde el ciclo 2024-2025, Buenos Aires cuenta a sus alumnos con el régimen académico nuevo de la Resolución 1650/2024: sus repitientes pasan a
# ser los que no acreditaron ninguna materia, así que su repitencia no se compara con la de las demás ni con sus años anteriores, y la fuente
# avisa que el cambio también puede incidir en el abandono y en el total del país
def aban_leer(ruta):
    with zipfile.ZipFile(ruta) as z:
        n = next(n for n in z.namelist() if n.lower().endswith(".xlsx") and "territorial" in norm(n))
        x = pd.ExcelFile(io.BytesIO(z.read(n)))
    filas = []
    for h in x.sheet_names:
        m = re.match(r"(\d{4})", h)
        if not m:
            continue
        d = pd.read_excel(x, sheet_name=h, header=None)
        cab = [i for i in range(len(d)) if any(str(v).strip() == "Secundaria" for v in d.iloc[i])]
        assert len(cab) == 1, f"{ruta.name}: la hoja {h} cambió de formato"
        j = next(j for j in range(d.shape[1]) if str(d.iat[cab[0], j]).strip() == "Secundaria")
        for i in range(cab[0] + 2, len(d)):
            nom = str(d.iat[i, 0]).strip()
            if nom in ("", "nan"):
                break
            if codigo(nom) is not None:  # sin el Conurbano y el resto de Buenos Aires, que son partes de la provincia
                filas.append({"anio": int(m.group(1)), "codigo_indec": codigo(nom), "valor": float(pd.to_numeric(d.iat[i, j]))})
    d = pd.DataFrame(filas)
    assert (d.groupby("anio").codigo_indec.agg(["size", "nunique"]) == 25).all().all(), f"{ruta.name}: faltan o se repiten jurisdicciones"
    return d


_aban_a, _aban_r = aban_leer(CRUDO / "educ_abandono.zip"), aban_leer(CRUDO / "educ_repitencia.zip")
ABN_ULT, ABN_INI = int(_aban_a.anio.max()), int(_aban_a.anio.min())
ABN_REP_ULT = int(_aban_r.anio.max())
# jurisdicciones con el régimen académico nuevo en el último ciclo: su repitencia no se compara y no se nombran entre las más bajas
ABN_REGIMEN = ["06"] if ABN_ULT >= 2024 else []
abandono_pais = (_aban_a[_aban_a.codigo_indec == "00"].set_index("anio").valor.rename("abandono").to_frame()
                 .join(_aban_r[_aban_r.codigo_indec == "00"].set_index("anio").valor.rename("repitencia"), how="outer").reset_index())
abandono_pais.insert(1, "ciclo", abandono_pais.anio.map(lambda a: f"{a}-{a + 1}"))
_aban_av = _aban_a.pivot(index="codigo_indec", columns="anio", values="valor")
_aban_rv = _aban_r.pivot(index="codigo_indec", columns="anio", values="valor")
abandono_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
abandono_provincias["abandono"] = abandono_provincias.codigo_indec.map(_aban_av[ABN_ULT])
abandono_provincias["abandono_anterior"] = abandono_provincias.codigo_indec.map(_aban_av[ABN_ULT - 1])
abandono_provincias[f"abandono_{ABN_INI}"] = abandono_provincias.codigo_indec.map(_aban_av[ABN_INI])
abandono_provincias["repitencia"] = abandono_provincias.codigo_indec.map(_aban_rv[ABN_REP_ULT])
abandono_provincias["regimen_nuevo"] = abandono_provincias.codigo_indec.isin(ABN_REGIMEN)
_aban_cmp = abandono_provincias[~abandono_provincias.regimen_nuevo]
_aban_o, _aban_ro = _aban_cmp.sort_values("abandono"), _aban_cmp.sort_values("repitencia")
_aban_p = abandono_pais.set_index("anio")
ABN_RES = {
    "anio": ABN_ULT, "sig": ABN_ULT + 1, "ini": ABN_INI, "rep_anio": ABN_REP_ULT, "rep_sig": ABN_REP_ULT + 1,
    "pais": r1(_aban_p.at[ABN_ULT, "abandono"]), "pais_ant": r1(_aban_p.at[ABN_ULT - 1, "abandono"]), "pais_ini": r1(_aban_p.at[ABN_INI, "abandono"]),
    "rep_pais": r1(_aban_p.at[ABN_REP_ULT, "repitencia"]), "rep_pais_ant": r1(_aban_p.at[ABN_REP_ULT - 1, "repitencia"]),
    "rep_pais_ini": r1(_aban_p.at[ABN_INI, "repitencia"]),
    # el ciclo de la pandemia: en 2020 la escuela fue a distancia y casi nadie repitió
    "pandemia": r1(_aban_p.at[2020, "abandono"]), "rep_pandemia": r1(_aban_p.at[2020, "repitencia"]),
    "top": [_aban_o.iloc[-1].territorio, r1(_aban_o.iloc[-1].abandono)], "top2": [_aban_o.iloc[-2].territorio, r1(_aban_o.iloc[-2].abandono)],
    "bajo": [_aban_o.iloc[0].territorio, r1(_aban_o.iloc[0].abandono)],
    "rep_top": [_aban_ro.iloc[-1].territorio, r1(_aban_ro.iloc[-1].repitencia)], "rep_bajo": [_aban_ro.iloc[0].territorio, r1(_aban_ro.iloc[0].repitencia)],
    "arriba_10": [r.territorio for r in _aban_cmp.sort_values("abandono", ascending=False).itertuples() if r.abandono >= 10],
    "regimen": [CORTO[c] for c in ABN_REGIMEN],
    "regimen_v": [[CORTO[c], r1(_aban_av.at[c, ABN_ULT]), r1(_aban_av.at[c, ABN_ULT - 1]), r1(_aban_rv.at[c, ABN_REP_ULT]),
                   r1(_aban_rv.at[c, ABN_REP_ULT - 1])] for c in ABN_REGIMEN],
}
for _aban_d, _aban_v in ((_aban_a, "abandono_interanual_secundaria"), (_aban_r, "repitencia_secundaria")):
    agregar(_aban_d.assign(periodo=_aban_d.anio.astype(str), territorio=_aban_d.codigo_indec.map({**CORTO, "00": "Argentina"})), _aban_v,
            "%", "Secretaría de Educación, DiNIEE")

# Aprender: estudiantes de 6 grado por nivel de desempeno (Ministerio de Educacion)
meta_ap = json.loads((CRUDO / "aprender_meta.json").read_text(encoding="utf-8"))
def aprender(archivo, pref):
    d = pd.read_csv(CRUDO / archivo, sep=";", encoding="utf-8-sig", low_memory=False)
    cols = [c for c in d.columns if c.startswith(pref + "desemp_")]
    for c in cols:  # decimales con coma y celdas vacias con un espacio
        d[c] = pd.to_numeric(d[c].astype(str).str.strip().str.replace(",", "."), errors="coerce")
    g = d.groupby("jurisdiccion")[cols].sum()
    g.loc["Total pais"] = g.sum()
    niv = {c: norm(c.split("desemp_")[1].replace("_", " ")) for c in cols}
    logra = [c for c in cols if niv[c] in ("satisfactorio", "avanzado")]
    debajo = [c for c in cols if niv[c].startswith("por debajo")]
    assert len(logra) == 2 and len(debajo) == 1, "Cambiaron los niveles de desempeno de Aprender"
    t = g.sum(axis=1)
    return pd.DataFrame({"logra": g[logra].sum(axis=1) / t * 100, "debajo": g[debajo].sum(axis=1) / t * 100})
ap_m, ap_l = aprender("aprender_primaria_matematica.csv", "m"), aprender("aprender_primaria_lengua.csv", "l")
ap = ap_m.add_prefix("mat_").join(ap_l.add_prefix("len_")).reset_index().rename(columns={"jurisdiccion": "nombre"})
ap["codigo_indec"] = ap.nombre.map(codigo)
assert ap.codigo_indec.notna().all() and len(ap) == 25, "Hay jurisdicciones de Aprender sin codigo INDEC"
ap["territorio"] = ap.codigo_indec.map({**CORTO, "00": "Argentina"})
for col, var in [("mat_logra", "aprender_matematica_satisfactorio_o_avanzado"), ("len_logra", "aprender_lengua_satisfactorio_o_avanzado")]:
    d = ap[["codigo_indec", "territorio", col]].rename(columns={col: "valor"})
    d["periodo"] = meta_ap["anio"]
    agregar(d, var, "% de estudiantes de 6 grado", "Ministerio de Educacion, Aprender")
ap_pais = ap[ap.codigo_indec == "00"].iloc[0]
ap_prov = ap[ap.codigo_indec != "00"][["codigo_indec", "territorio", "mat_logra", "mat_debajo", "len_logra", "len_debajo"]]

# Diagnóstico educativo (etapa 10, octubre de 2026): la misma base de Aprender trae, para cada combinación de jurisdicción,
# departamento, sector (estatal o privado) y ámbito (urbano o rural), cuántos estudiantes hay en cada nivel de desempeño, en
# cada situación de edad y en cada quinto del nivel socioeconómico del país (conteos expandidos). Un grupo de menos de MIN_DIAG
# estudiantes no lleva porcentajes. Los departamentos que la fuente oculta ("Enmascarado") cuentan en su provincia y no en la lista.
MIN_DIAG = 300
def aprender_base(archivo, pref):
    d = pd.read_csv(CRUDO / archivo, sep=";", encoding="utf-8-sig", low_memory=False)
    num = [c for c in d.columns if c.startswith((pref + "desemp_", "sobreedad_", "NSE_nivel_"))]
    d = pd.concat([d[["jurisdiccion", "departamento", "sector", "ambito"]],
                   d[num].apply(lambda c: pd.to_numeric(c.astype(str).str.strip().str.replace(",", "."), errors="coerce")).fillna(0)], axis=1)
    des = [c for c in num if c.startswith(pref + "desemp_")]
    niv = {c: norm(c.split("desemp_")[1].replace("_", " ")) for c in des}
    sob = [c for c in num if c.startswith("sobreedad_")]
    atraso = [c for c in sob if c.endswith("_de_sobreedad")]
    nse = [c for c in num if c.startswith("NSE_nivel_")]
    assert len(atraso) == 3 and len(nse) == 5 and sum("Q1" in c for c in nse) == 1, "Cambiaron las columnas de edad o nivel socioeconomico de Aprender"
    d["n"] = d[des].sum(axis=1)
    d["logra"] = d[[c for c in des if niv[c] in ("satisfactorio", "avanzado")]].sum(axis=1)
    d["debajo"] = d[[c for c in des if niv[c].startswith("por debajo")]].sum(axis=1)
    d["edad_n"], d["sobreedad"] = d[sob].sum(axis=1), d[atraso].sum(axis=1)
    d["nse_n"], d["nse_q1"] = d[nse].sum(axis=1), d[[c for c in nse if "Q1" in c]].sum(axis=1)
    d["codigo_indec"] = d.jurisdiccion.map(codigo)
    assert d.codigo_indec.notna().all(), "Hay jurisdicciones de Aprender sin codigo INDEC"
    return d
dx_m, dx_l = aprender_base("aprender_primaria_matematica.csv", "m"), aprender_base("aprender_primaria_lengua.csv", "l")
def dx_resumir(fm, fl, por):
    m = fm.groupby(por)[["n", "logra", "debajo", "edad_n", "sobreedad", "nse_n", "nse_q1"]].sum()
    l = fl.groupby(por)[["n", "logra", "debajo"]].sum().reindex(m.index)
    pct = lambda a, b: (a / b * 100).where(b >= MIN_DIAG)
    return pd.DataFrame({"n": m.n, "mat_logra": pct(m.logra, m.n), "mat_debajo": pct(m.debajo, m.n), "mat_debajo_n": m.debajo,
                         "len_logra": pct(l.logra, l.n), "len_debajo": pct(l.debajo, l.n), "len_debajo_n": l.debajo,
                         "sobreedad": pct(m.sobreedad, m.edad_n), "nse_q1": pct(m.nse_q1, m.nse_n)})
def dx_provincias(fm, fl):
    r = dx_resumir(fm, fl, "codigo_indec")
    r.loc["00"] = dx_resumir(fm.assign(t="00"), fl.assign(t="00"), "t").iloc[0]
    return r
dx = dx_provincias(dx_m, dx_l)
for col, grupos in (("sector", {"Estatal": "estatal", "Privado": "privado"}), ("ambito", {"Urbano": "urbano", "Rural": "rural"})):
    assert set(dx_m[col]) == set(grupos), f"Cambiaron los grupos de {col} en Aprender"
    for k, suf in grupos.items():
        r = dx_provincias(dx_m[dx_m[col] == k], dx_l[dx_l[col] == k]).reindex(dx.index)
        dx[f"n_{suf}"] = r.n.fillna(0)
        for c in ("mat_logra", "len_logra", "sobreedad", "nse_q1"):
            dx[f"{c}_{suf}"] = r[c]
assert abs(dx.loc["00", "mat_logra"] - ap_pais.mat_logra) < .01 and abs(dx.loc["00", "len_logra"] - ap_pais.len_logra) < .01
# escolarización con el mismo denominador: desde 2022 (proyecciones del Censo 2022) hasta el último año
ESC_DESDE = 2022
_esc = esc.set_index("codigo_indec")
dx["esc_desde"], dx["esc_hasta"] = _esc[ESC_DESDE].astype(float), _esc[ESC_FIN].astype(float)
dx = dx.reset_index().rename(columns={"index": "codigo_indec"})
dx.insert(1, "territorio", dx.codigo_indec.map({**CORTO, "00": "Argentina"}))
dx = dx.sort_values("codigo_indec").reset_index(drop=True)
# departamentos: el nombre con tildes de Georef (la base de Aprender trae muchos en mayúsculas y sin tilde)
_geo = list(json.loads((SITIO / "departamentos.topo.json").read_text(encoding="utf-8"))["objects"].values())[0]["geometries"]
NOMBRE_DEP = {(g["properties"]["prov"], norm(g["properties"]["nombre"])): g["properties"]["nombre"] for g in _geo}
# los que Aprender abrevia distinto que Georef
ALIAS_DEP = {("06", "coronel de marina l rosales"): "coronel de marina leonardo rosales", ("22", "mayor luis j fontana"): "mayor luis j. fontana",
             ("22", "o higgins"): "o'higgins", ("38", "doctor manuel belgrano"): "dr. manuel belgrano",
             ("46", "coronel felipe varela"): "general felipe varela", ("46", "general angel v penaloza"): "angel vicente penaloza",
             ("46", "general juan f quiroga"): "general juan facundo quiroga", ("46", "general ocampo"): "general ortiz de ocampo",
             ("54", "libertador grl san martin"): "libertador general san martin", ("74", "libertador grl san martin"): "libertador general san martin",
             ("74", "general juan martin de pueyrredon"): "juan martin de pueyrredon", ("86", "juan f ibarra"): "juan felipe ibarra",
             ("90", "juan b alberdi"): "juan bautista alberdi"}
def nombre_dep(c, n):
    n_alias = ALIAS_DEP.get((c, norm(n)))
    if n_alias and (c, n_alias) in NOMBRE_DEP:
        return NOMBRE_DEP[(c, n_alias)]
    if (c, norm(n)) in NOMBRE_DEP:
        return NOMBRE_DEP[(c, norm(n))]
    if not n.isupper():
        return n
    return " ".join(w if w in ("de", "del", "la", "las", "los", "y", "el") and i else w.capitalize() for i, w in enumerate(n.lower().split()))
_enm = dx_m.departamento == "Enmascarado"
dx_dep = dx_resumir(dx_m[~_enm], dx_l[dx_l.departamento != "Enmascarado"], ["codigo_indec", "departamento"]).reset_index()
dx_dep["departamento"] = [nombre_dep(c, n) for c, n in zip(dx_dep.codigo_indec, dx_dep.departamento)]
dx_dep.insert(1, "provincia", dx_dep.codigo_indec.map(CORTO))
dx_dep = dx_dep[["codigo_indec", "provincia", "departamento", "n", "mat_logra", "mat_debajo", "len_logra", "len_debajo"]]
dx_dep = dx_dep.sort_values(["codigo_indec", "departamento"]).reset_index(drop=True)
_nse25 = pd.read_csv(RAIZ / "datos" / "manual" / "nse_censo2022_provincias.csv")
DX_ENMASCARADOS = {"alumnos": round(float(dx_m[_enm].n.sum())), "provincias": int(dx_m[_enm].codigo_indec.nunique())}

# ---------------------------------------------------------------- naturaleza
COD_NOMBRE.update({"ciudad a. de buenos aires": "02", "total": "00"})

# Superficie protegida por provincia: nacional, provincial y con designacion internacional (Ministerio de Ambiente, CIAM)
anio_ap = json.loads((CRUDO / "ciam_meta.json").read_text(encoding="utf-8"))["anio"]
apr = pd.read_csv(CRUDO / "ciam_areas_protegidas_provincias.csv", sep=";", dtype=str).dropna(how="all")
apr["codigo_indec"] = apr.jurisdicciones.map(codigo)
apr = apr.dropna(subset=["codigo_indec"])
for c in ["total_cantidad", "terrestre_ha", "porcentaje_terrestre_protegido"]:
    apr[c] = pd.to_numeric(apr[c], errors="coerce")
assert apr.codigo_indec.nunique() == 25, "Faltan jurisdicciones en las areas protegidas"
area = apr[apr.codigo_indec != "00"].rename(columns={"total_cantidad": "areas", "terrestre_ha": "ha_terrestres",
                                                     "porcentaje_terrestre_protegido": "pct_territorio"})
POB_AP = pob_anio(anio_ap, "areas_protegidas_provincias")
area["m2_por_habitante"] = area.ha_terrestres * 1e4 / area.codigo_indec.map(POB_AP)
area["territorio"] = area.codigo_indec.map(CORTO)
area = area[["codigo_indec", "territorio", "areas", "ha_terrestres", "pct_territorio", "m2_por_habitante"]]
ap_tot = apr[apr.codigo_indec == "00"].iloc[0]
m2_pais = ap_tot.terrestre_ha * 1e4 / sum(POB_AP.values())
for col, var, uni in [("pct_territorio", "pct_territorio_protegido", "% de la superficie continental"),
                      ("m2_por_habitante", "m2_protegidos_por_habitante", "m2 por habitante")]:
    d = area[["codigo_indec", "territorio", col]].rename(columns={col: "valor"}); d["periodo"] = anio_ap
    agregar(d, var, uni, "Secretaría de Turismo y Ambiente, CIAM")

# Areas protegidas nacionales con anio de creacion, superficie y especies (Sistema de Informacion de Biodiversidad)
sib = pd.DataFrame(json.loads((CRUDO / "sib_areas_protegidas.json").read_text(encoding="utf-8")))
apn = sib[sib.jurisdiccion == "APN"].copy()
apn["superficie"] = pd.to_numeric(apn.superficie, errors="coerce")
apn["anio"] = pd.to_numeric(apn.ano_creacion, errors="coerce").astype("Int64")
apn["marina"] = pd.to_numeric(apn.is_marina, errors="coerce").fillna(0).astype(int) == 1
apn["animales"] = apn.cant_especies.map(lambda x: (x or {}).get("animales", 0))
apn["plantas"] = apn.cant_especies.map(lambda x: (x or {}).get("plantas", 0))
apn["especies"] = apn.cant_especies.map(lambda x: (x or {}).get("total", 0))
apn = apn.dropna(subset=["anio", "superficie"])
anios_pn = range(int(apn.anio.min()), int(apn.anio.max()) + 1)
por_anio = apn.groupby(["anio", "marina"]).superficie.sum().unstack(fill_value=0).reindex(anios_pn, fill_value=0)
pn_hist = pd.DataFrame({"anio": list(anios_pn),
                        "ha_terrestres": por_anio.get(False, 0).cumsum().values,
                        "ha_marinas": por_anio.get(True, 0).cumsum().values,
                        "areas": apn.groupby("anio").size().reindex(anios_pn, fill_value=0).cumsum().values})
d = pn_hist[["anio", "ha_terrestres"]].rename(columns={"anio": "periodo", "ha_terrestres": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "ha_terrestres_areas_protegidas_nacionales_acumuladas", "ha", "Sistema de Informacion de Biodiversidad (APN)")
terr = apn[~apn.marina]
mayor, primera, ultima = terr.sort_values("superficie").iloc[-1], apn.sort_values("anio").iloc[0], apn.sort_values("anio").iloc[-1]
def lugar(u, prov):
    """Provincias donde esta el area, con nombres oficiales (la fuente las escribe de formas distintas)."""
    partes = [codigo(x) for x in re.split(r"\s+y\s+|,", str(u or "")) if x.strip()]
    nombres = [CORTO[c] for c in partes if c and c != "00"]
    if not nombres and codigo(prov):
        nombres = [CORTO[codigo(prov)]]
    return " y ".join(dict.fromkeys(nombres)) or "Mar Argentino"
apn["lugar"] = [lugar(u, pv) for u, pv in zip(apn.ubicacion, apn.provincia)]
apn.loc[apn.marina, "lugar"] = "Mar Argentino"
terr = apn[~apn.marina]
pn_lista = (apn.sort_values(["anio", "nombre"])[["nombre", "caracter", "lugar", "anio", "superficie", "marina", "lat", "lng"]]
            .rename(columns={"superficie": "hectareas"}))
pn_lista["anio"] = pn_lista.anio.astype(int)
pn_lista["lat"], pn_lista["lng"] = pd.to_numeric(pn_lista.lat, errors="coerce"), pd.to_numeric(pn_lista.lng, errors="coerce")
esp = (terr.assign(nombre=terr.nombre.str.strip() + " (" + terr.lugar + ")").sort_values("animales", ascending=False).head(15)
       .rename(columns={"slug": "codigo_indec", "nombre": "territorio"})
       [["codigo_indec", "territorio", "caracter", "anio", "animales", "plantas", "especies"]])
esp["anio"] = esp.anio.astype(int)

# Visitas a parques nacionales (SINTA): solo anios completos
vp = pd.read_csv(CRUDO / "sinta_visitas_parques.csv", encoding="utf-8-sig")
vp["fecha"] = pd.to_datetime(vp.indice_tiempo, format="%Y-%m-%d")
vp["anio"], vp["mes"] = vp.fecha.dt.year, vp.fecha.dt.month
vt = vp.pivot_table(index=["anio", "mes"], columns="origen_visitantes", values="visitas", aggfunc="sum").reset_index()
completos = vt.groupby("anio").mes.count().pipe(lambda x: x[x == 12].index)
visitas = (vt[vt.anio.isin(completos)].groupby("anio")[["residentes", "no residentes", "total"]].sum().reset_index()
           .rename(columns={"no residentes": "no_residentes"}))
ult_vp = vt.iloc[-1]
meses_vp = int(ult_vp.mes)
ytd = vt[(vt.anio == ult_vp.anio) & (vt.mes <= meses_vp)].total.sum()
ytd_prev = vt[(vt.anio == ult_vp.anio - 1) & (vt.mes <= meses_vp)].total.sum()
d = visitas[["anio", "total"]].rename(columns={"anio": "periodo", "total": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "visitas_parques_nacionales", "visitas", "SINTA, Secretaria de Turismo y Ambiente")

# ---------------------------------------------------------------- turismo
# Turistas no residentes que llegan al pais (SINTA)
tr = pd.read_csv(CRUDO / "sinta_turistas_no_residentes.csv", encoding="utf-8-sig", parse_dates=["indice_tiempo"])
trm = tr.groupby("indice_tiempo").viajes_de_turistas_no_residentes.sum()
tra = trm.groupby(trm.index.year).agg(["sum", "count"])
receptivo = tra[tra["count"] == 12]["sum"].rename("turistas").reset_index().rename(columns={"indice_tiempo": "anio"})
ult_tr = trm.index.max()
doce, doce_prev = trm.iloc[-12:].sum(), trm.iloc[-24:-12].sum()
provisorio = tr[tr.indice_tiempo == ult_tr].observaciones.astype(str).str.contains("provisorio", case=False).any()
d = receptivo.rename(columns={"anio": "periodo", "turistas": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "turistas_no_residentes", "viajes de turistas", "SINTA, Secretaria de Turismo y Ambiente")

# Viajeros hospedados en hoteles y parahoteles por region (Encuesta de Ocupacion Hotelera)
eoh = pd.read_csv(CRUDO / "sinta_eoh_viajeros_region.csv", encoding="utf-8-sig", parse_dates=["indice_tiempo"])
eoh["anio"] = eoh.indice_tiempo.dt.year
meses_eoh = eoh.groupby("anio").indice_tiempo.nunique()
eoh_c = eoh[eoh.anio.isin(meses_eoh[meses_eoh == 12].index)]
hoteles = eoh_c.pivot_table(index="anio", columns="origen_viajeros", values="viajeros", aggfunc="sum").reset_index()
hoteles = hoteles.rename(columns={"Residentes": "residentes", "No residentes": "no_residentes"})
hoteles["total"] = hoteles.residentes + hoteles.no_residentes
ANIO_EOH = int(hoteles.anio.max())
reg = eoh_c[eoh_c.anio == ANIO_EOH].groupby("region_de_destino").viajeros.sum().sort_values(ascending=False)
ult_eoh = eoh.indice_tiempo.max()
d = hoteles[["anio", "total"]].rename(columns={"anio": "periodo", "total": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "viajeros_hospedados_hoteles", "viajeros", "Encuesta de Ocupacion Hotelera, INDEC y SINTA")

# Turistas extranjeros que salen por Ezeiza y Aeroparque, segun la provincia que visitaron (Encuesta de Turismo Internacional)
eti = pd.read_csv(CRUDO / "sinta_eti_provincias.csv", encoding="utf-8-sig", parse_dates=["indice_tiempo"])
eti["anio"] = eti.indice_tiempo.dt.year
meses_eti = eti.groupby("anio").indice_tiempo.nunique()
ANIO_ETI = int(meses_eti[meses_eti == 12].index.max())
e_ = eti[(eti.anio == ANIO_ETI) & eti.destinos_visitados.isin(["Solo provincia", "Provincia y resto"])]
etp = e_.groupby("provincia_de_destino").turistas_no_residentes.sum().reset_index()
etp["codigo_indec"] = etp.provincia_de_destino.map(codigo)
etp = etp.dropna(subset=["codigo_indec"]).rename(columns={"turistas_no_residentes": "turistas"})
assert len(etp) == 24, "Faltan provincias en la Encuesta de Turismo Internacional"
etp["cada_1000"] = etp.turistas / etp.codigo_indec.map(pob_anio(ANIO_ETI, "turistas_extranjeros_provincias")) * 1000
etp["territorio"] = etp.codigo_indec.map(CORTO)
etp = etp[["codigo_indec", "territorio", "turistas", "cada_1000"]]
d = etp[["codigo_indec", "territorio", "turistas"]].rename(columns={"turistas": "valor"}); d["periodo"] = ANIO_ETI
agregar(d, "turistas_extranjeros_ezeiza_aeroparque_por_provincia", "turistas", "Encuesta de Turismo Internacional, INDEC y SINTA")

# ---------------------------------------------------------------- pobreza
# Serie semestral de pobreza e indigencia de los 31 aglomerados urbanos (INDEC, EPH).
# Sale del mismo archivo que alimenta el sitio de consultas en pobreza/ (se actualiza a mano cada semestre).
todo_pob = json.loads((RAIZ / "pobreza" / "datos" / "crudo" / "ALL.json").read_text(encoding="utf-8"))["pais"]
ps = todo_pob["serie_nacional"]
pobreza = pd.DataFrame({"periodo": todo_pob["periodos"], "pobreza_personas": ps["pobreza_personas"],
                        "indigencia_personas": ps["indigencia_personas"],
                        "pobreza_hogares": ps["pobreza_hogares"], "indigencia_hogares": ps["indigencia_hogares"]})
pobreza["semestre"] = pobreza.periodo.str[0].astype(int)
pobreza["anio"] = pobreza.periodo.str[-4:].astype(int)
pobreza["t"] = pobreza.anio + (pobreza.semestre - 1) / 2
for col, var in [("pobreza_personas", "pobreza_personas_31_aglomerados"), ("indigencia_personas", "indigencia_personas_31_aglomerados")]:
    d = pobreza[["periodo", col]].rename(columns={col: "valor"})
    d["codigo_indec"], d["territorio"] = "AGLO", "31 aglomerados urbanos"  # no "00", que es el país (decisión 2 del autor del 11 de noviembre de 2026)
    agregar(d, var, "% de personas", "INDEC, Encuesta Permanente de Hogares")
SEM = {1: "primer", 2: "segundo"}
sem_txt = lambda f: f"{SEM[int(f.semestre)]} semestre de {int(f.anio)}"
pu_, pp_ = pobreza.iloc[-1], pobreza.iloc[-3]
pmax = pobreza.loc[pobreza.pobreza_personas.idxmax()]
# chicos en hogares pobres (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): la pobreza y la indigencia de las personas
# de 0 a 17 años y de cada tramo de edad, del mismo archivo (los cuadros por edad del INDEC). Prefijo pnz_
_pnz_n, _pnz_e = todo_pob["edad_ninos"], todo_pob["edad"]
assert set(_pnz_n) == {"Total 0-17", "0-5", "6-11", "12-17"} and {"Total", "65 y más"} <= set(_pnz_e), "cambiaron los grupos de edad de la pobreza"
assert all(len(v[k]) == len(pobreza) for v in [*_pnz_n.values(), *_pnz_e.values()] for k in ("pobres", "indigentes")), "la pobreza por edad no tiene todos los semestres"
PNZ_COL = {"0_17": _pnz_n["Total 0-17"], "0_5": _pnz_n["0-5"], "6_11": _pnz_n["6-11"], "12_17": _pnz_n["12-17"], "65_y_mas": _pnz_e["65 y más"], "total": _pnz_e["Total"]}
pobreza_ninez = pd.DataFrame({"periodo": pobreza.periodo, "anio": pobreza.anio, "semestre": pobreza.semestre, "t": pobreza.t,
                              **{f"pobreza_{k}": v["pobres"] for k, v in PNZ_COL.items()}, **{f"indigencia_{k}": v["indigentes"] for k, v in PNZ_COL.items()}}).round(4)
# el total por edad es la serie de la ficha de pobreza
assert (pobreza_ninez.pobreza_total - pobreza.pobreza_personas).abs().max() < .15, "la pobreza por edad no coincide con la serie del país"
_pnz_u, _pnz_a = pobreza_ninez.iloc[-1], pobreza_ninez.iloc[-3]
_pnz_mx, _pnz_mn = pobreza_ninez.loc[pobreza_ninez.pobreza_0_17.idxmax()], pobreza_ninez.loc[pobreza_ninez.pobreza_0_17.idxmin()]
PNZ_RES = {"ini": sem_txt(pobreza_ninez.iloc[0]), "fin": sem_txt(_pnz_u), "anterior": sem_txt(_pnz_a),
           **{f"p{k}": r1(_pnz_u[f"pobreza_{k}"]) for k in PNZ_COL}, **{f"i{k}": r1(_pnz_u[f"indigencia_{k}"]) for k in PNZ_COL},
           "p0_17_ant": r1(_pnz_a.pobreza_0_17), "max": sem_txt(_pnz_mx), "max_v": r1(_pnz_mx.pobreza_0_17), "min": sem_txt(_pnz_mn),
           "min_v": r1(_pnz_mn.pobreza_0_17), "veces": r1(_pnz_u.pobreza_0_17 / _pnz_u.pobreza_total),
           "siempre_mas": bool((pobreza_ninez.pobreza_0_17 > pobreza_ninez.pobreza_total).all())}
d = pobreza_ninez[["periodo", "pobreza_0_17"]].rename(columns={"pobreza_0_17": "valor"})
d["codigo_indec"], d["territorio"] = "AGLO", "31 aglomerados urbanos"
agregar(d, "pobreza_0_17_31_aglomerados", "% de personas de 0 a 17 años", "INDEC, Encuesta Permanente de Hogares")

# ---------------------------------------------------------------- autos y motos nuevos (DNRPA)
def patentes(archivo, nombre):
    d = pd.read_csv(CRUDO / archivo, encoding="utf-8-sig", dtype={"provincia_id": str})
    d = d.rename(columns={"anio_inscripcion_inicial": "anio", "mes_inscripcion_inicial": "mes",
                          "cantidad_inscripciones_iniciales": nombre, "provincia_id": "codigo_indec"})
    d["codigo_indec"] = d.codigo_indec.str.zfill(2)
    return d[["anio", "mes", "codigo_indec", nombre]]
au, mo_ = patentes("dnrpa_autos_nuevos.csv", "autos"), patentes("dnrpa_motos_nuevas.csv", "motos")
meses_au = au.groupby("anio").mes.nunique()
ANIO_AU = int(meses_au[meses_au == 12].index.max())
patent = (au.groupby("anio").autos.sum().to_frame().join(mo_.groupby("anio").motos.sum(), how="left")
          .loc[lambda x: x.index <= ANIO_AU].reset_index())
patent["motos"] = patent.motos.where(patent.anio >= int(mo_.anio.min()))
ult_au = au[au.anio == au.anio.max()].mes.max()
ytd_au = au[(au.anio == au.anio.max()) & (au.mes <= ult_au)].autos.sum()
ytd_au_prev = au[(au.anio == au.anio.max() - 1) & (au.mes <= ult_au)].autos.sum()
pat_prov = (au[au.anio == ANIO_AU].groupby("codigo_indec").autos.sum().to_frame()
            .join(mo_[mo_.anio == ANIO_AU].groupby("codigo_indec").motos.sum()).reset_index())
POB_AU = pob_anio(ANIO_AU, "patentamientos_provincias")
pat_prov["autos_1000"] = pat_prov.autos / pat_prov.codigo_indec.map(POB_AU) * 1000
pat_prov["motos_1000"] = pat_prov.motos / pat_prov.codigo_indec.map(POB_AU) * 1000
pat_prov["territorio"] = pat_prov.codigo_indec.map(CORTO)
assert pat_prov.territorio.notna().all() and len(pat_prov) == 24, "Faltan provincias en los patentamientos"
# Las motos de las jurisdicciones marcadas "excluir" en datos/manual/distorsiones.json (E3 de docs/roadmap/PLAN_MEJORA.md, 26 de octubre
# de 2026): el dato de Tierra del Fuego de 2025 es decenas de veces el de los otros años, probablemente un error del dato abierto. El
# total del país del año de la ficha (ANIO_AU) y su tasa van sin ellas, como el gráfico por provincia. La marca es manual y vale para
# ANIO_AU: cuando el año completo más reciente ya no tenga el error, hay que sacarla de distorsiones.json
MOTOS_EXCL = EXCLUIR("patentamientos_provincias.motos_1000")
_motos_excl = pat_prov.codigo_indec.isin(MOTOS_EXCL)
patent.loc[patent.anio == ANIO_AU, "motos"] -= float(pat_prov[_motos_excl].motos.sum())
MOTOS_PAIS_1000 = pat_prov[~_motos_excl].motos.sum() / (sum(POB_AU.values()) - sum(POB_AU[c] for c in MOTOS_EXCL)) * 1000
for col, var in [("autos", "autos_nuevos_inscriptos"), ("motos", "motos_nuevas_inscriptas")]:
    d = patent[["anio", col]].dropna().rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, "vehiculos", "DNRPA, Ministerio de Justicia")
pa_max = patent.loc[patent.autos.idxmax()]; pa_min = patent.loc[patent.autos.idxmin()]

# ---------------------------------------------------------------- femicidios
# Victimas directas de femicidio por anio (Registro Nacional de Femicidios de la Justicia Argentina, Corte Suprema).
# La figura se incorporo al Codigo Penal en diciembre de 2012 (Ley 26.791). Los datos abiertos empiezan en 2017.
import pyreadstat
fem = []
for f in sorted(CRUDO.glob("csjn_femicidios_*.sav")):
    d, _ = pyreadstat.read_sav(f, encoding="latin1")
    col = {c.lower(): c for c in d.columns}
    tipo = next(col[c] for c in col if c.startswith("tipo_victima") or c == "tipo_victima")
    anio = int(re.search(r"(20\d{2})", f.name).group(1))
    directas = d[pd.to_numeric(d[tipo], errors="coerce") == 1]
    juris = next((col[c] for c in col if c.startswith("jurisdic")), None)
    fem.append({"anio": anio, "femicidios": int(len(directas)),
                "provincias": directas[juris].map(lambda x: f"{int(x):02d}" if pd.notna(x) else None).value_counts().to_dict() if juris else {}})
femi = pd.DataFrame(fem)[["anio", "femicidios"]].sort_values("anio")
muertes = muertes.merge(femi, on="anio", how="left")
d = femi.rename(columns={"anio": "periodo", "femicidios": "valor"}); d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "victimas_directas_femicidio", "personas", "Registro Nacional de Femicidios de la Justicia Argentina (CSJN)")
fe_u = femi.iloc[-1]

# ---------------------------------------------------------------- peces y pesca
# Desembarques de pesca maritima por especie (toneladas), formato ancho con una columna por anio
ds = pd.read_csv(CRUDO / "ciam_desembarques_especie.csv", sep=";", dtype=str).dropna(how="all").drop_duplicates()
ds["especies"] = ds.especies.str.strip()
anios_ds = [c for c in ds.columns if c.startswith("año_")]
for c in anios_ds:
    ds[c] = pd.to_numeric(ds[c].str.replace(".", "", regex=False), errors="coerce")
dl = ds.melt(id_vars="especies", value_vars=anios_ds, var_name="anio", value_name="toneladas")
dl["anio"] = dl.anio.str[-4:].astype(int)
tot_ds = dl[dl.especies == "Total"].set_index("anio").toneladas
ANIO_DS = int(tot_ds.dropna().index.max())
esp_ds = dl[(dl.especies != "Total") & (dl.anio == ANIO_DS)].sort_values("toneladas", ascending=False)
top3 = esp_ds.especies.head(3).tolist()
pesca = dl[dl.especies.isin(top3 + ["Total"])].pivot(index="anio", columns="especies", values="toneladas").reset_index()
pesca.columns = ["anio"] + [c for c in pesca.columns[1:]]
pesca_top = esp_ds.head(10).rename(columns={"especies": "territorio"}).assign(codigo_indec=lambda x: x.territorio)[["codigo_indec", "territorio", "toneladas"]]
d = tot_ds.rename("valor").reset_index().rename(columns={"anio": "periodo"}); d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "desembarques_pesca_maritima", "toneladas", "Secretaria de Turismo y Ambiente, CIAM (datos de la Subsecretaria de Pesca)")

# Pesca continental comercial por especie y provincia
pc = pd.read_csv(CRUDO / "ciam_pesca_continental.csv", sep=";", dtype=str).dropna(how="all").drop_duplicates()
pc["toneladas"] = pd.to_numeric(pc.toneladas.str.replace(".", "", regex=False), errors="coerce")
pc = pc[~pc.especie.str.lower().str.startswith("total") & pc.provincia.fillna("").str.strip().ne("")]
pc["especie"] = pc.especie.str.strip()
anio_pc = json.loads((CRUDO / "ciam_meta.json").read_text(encoding="utf-8")).get("pesca_continental")
pc_esp = pc.groupby("especie").toneladas.sum().sort_values(ascending=False)
pc_prov = pc.groupby("provincia").toneladas.sum().sort_values(ascending=False)
rio = pc_esp.rename("toneladas").reset_index().rename(columns={"especie": "territorio"}).assign(codigo_indec=lambda x: x.territorio)[["codigo_indec", "territorio", "toneladas"]]
pesca_rio_prov = pc.pivot_table(index="especie", columns="provincia", values="toneladas", aggfunc="sum").fillna(0).reset_index()

# ---------------------------------------------------------------- dengue (Sistema Nacional de Vigilancia de la Salud)
# Casos confirmados de dengue por departamento de residencia, semana epidemiológica y grupo de edad, del Sistema Nacional de Vigilancia de la
# Salud (SNVS 2.0, Ministerio de Salud). Fuente nueva del plan de mejora (sección 10, aprobada por el autor el 28 de octubre de 2026), para
# "¿Dónde hubo más casos de dengue?". Un archivo por año, cada uno con sus columnas: el de 2018 trae también zika (se deja afuera), en el de
# 2020 hay filas con la semana y el evento cambiados de lugar y en el de 2021 el código y el nombre de la provincia. Cada semana se toma del
# archivo más nuevo que la trae (el último, que el Ministerio vuelve a publicar con otro nombre, va primero): el último de octubre de 2026
# no traía las semanas 31 a 53 de 2025, que salen del archivo de 2025. La temporada va de la semana 31 de un año a la 30 del siguiente, como
# en los boletines del Ministerio: la 2023/24 es la de la epidemia más grande. "Dengue durante la gestación" es el mismo evento en
# embarazadas y se suma
def dg_norm(s):
    return unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode().lower().strip()


def dg_leer(ruta):
    b = ruta.read_bytes()
    if b[:2] == b"PK":
        d = pd.read_excel(ruta, dtype=str)
    else:
        cab = b.split(b"\n", 1)[0]
        d = pd.read_csv(ruta, sep=";" if cab.count(b";") > cab.count(b",") else ",", dtype=str,
                        encoding="utf-8-sig" if b[:3] == b"\xef\xbb\xbf" else "cp1252")
    d.columns = [dg_norm(c) for c in d.columns]
    d = d.rename(columns={"ano": "anio", "anio_min": "anio", "semanas_epidemiologicas": "semana", "sepi_min": "semana", "evento_nombre": "evento",
                          "cantidad_casos": "cantidad", "id_prov_indec_residencia": "provincia_id", "provincia_residencia": "provincia_nombre"})
    # 2020: en algunas filas la semana y el evento están cambiados de lugar
    cambio = d.semana.astype(str).str.contains("engue")
    d.loc[cambio, ["semana", "evento"]] = d.loc[cambio, ["evento", "semana"]].values
    # 2021: el código de la provincia está en la columna del nombre y al revés
    if not d.provincia_id.astype(str).str.fullmatch(r"\d+").any():
        d = d.rename(columns={"provincia_id": "provincia_nombre", "provincia_nombre": "provincia_id"})
    d = d[d.evento.astype(str).str.contains("engue")].copy()
    d["anio"] = pd.to_numeric(d.anio, errors="coerce")
    d["semana"] = pd.to_numeric(d.semana, errors="coerce")
    d["cantidad"] = pd.to_numeric(d.cantidad, errors="coerce").fillna(0)
    d["codigo_indec"] = pd.to_numeric(d.provincia_id, errors="coerce").map(lambda x: f"{int(x):02d}" if pd.notna(x) else "99")
    d.loc[~d.codigo_indec.isin(POB), "codigo_indec"] = "99"  # sin dato o desconocida
    d = d.dropna(subset=["anio", "semana"])
    d["anio"], d["semana"] = d.anio.astype(int), d.semana.astype(int)
    return d[["anio", "semana", "codigo_indec", "cantidad"]]


_dg_partes, _dg_vistas = [], set()
for _dg_r in sorted(CRUDO.glob("salud_dengue_*"), key=lambda p: (0, 0) if p.stem.endswith("ultimo") else (1, -int(p.stem[-4:]))):
    _dg = dg_leer(_dg_r)
    _dg_sem = list(zip(_dg.anio, _dg.semana))
    _dg_partes.append(_dg[[s not in _dg_vistas for s in _dg_sem]])
    _dg_vistas |= set(_dg_sem)
dg = pd.concat(_dg_partes, ignore_index=True)
dg["temp_ini"] = dg.anio - (dg.semana < 31).astype(int)
dg_temp = lambda a: f"{a}/{(a + 1) % 100:02d}"
_dg_ult_anio = int(dg.anio.max())
_dg_ult_sem = int(dg[dg.anio == _dg_ult_anio].semana.max())
# temporadas enteras: desde la que empieza en el primer año con datos hasta la última que llegó a la semana 30 del año en que termina
DG_TEMP = [a for a in range(int(dg.anio.min()), int(dg.temp_ini.max()) + 1) if (_dg_ult_anio, _dg_ult_sem) >= (a + 1, 30)]
dengue_pais = (dg[dg.temp_ini.isin(DG_TEMP)].groupby("temp_ini").cantidad.sum().reset_index()
               .rename(columns={"temp_ini": "anio_inicio", "cantidad": "casos"}))
dengue_pais.insert(0, "temporada", dengue_pais.anio_inicio.map(dg_temp))
# la tasa, donde hay población de las proyecciones del INDEC (base Censo 2022) para el año en que termina la temporada
_dg_pob = lambda a: sum(POB_POR_ANIO[(c, a + 1)] for c in POB) if (next(iter(POB)), a + 1) in POB_POR_ANIO else np.nan
dengue_pais["cada_100000"] = dengue_pais.casos / dengue_pais.anio_inicio.map(_dg_pob) * 1e5
# por provincia, desde la temporada 2022/23 (la primera que termina con la población del Censo 2022 ya proyectada): una fila por provincia y
# temporada, y al final las temporadas juntas, sobre la población promedio de los años en que terminan
DG_TEMP_PROV = [a for a in DG_TEMP if a >= 2022]
_dg_pv = (dg[dg.temp_ini.isin(DG_TEMP_PROV) & (dg.codigo_indec != "99")].groupby(["codigo_indec", "temp_ini"]).cantidad.sum()
          .unstack(fill_value=0).reindex(index=sorted(POB), columns=DG_TEMP_PROV, fill_value=0))
DG_JUNTAS = f"{dg_temp(DG_TEMP_PROV[0])} a {dg_temp(DG_TEMP_PROV[-1])}"
dengue_provincias = pd.concat(
    [pd.DataFrame({"temporada": dg_temp(a), "codigo_indec": _dg_pv.index, "casos": _dg_pv[a].values,
                   "poblacion": [POB_POR_ANIO[(c, a + 1)] for c in _dg_pv.index]}) for a in DG_TEMP_PROV]
    + [pd.DataFrame({"temporada": DG_JUNTAS, "codigo_indec": _dg_pv.index, "casos": _dg_pv.sum(axis=1).values,
                     "poblacion": [np.mean([POB_POR_ANIO[(c, a + 1)] for a in DG_TEMP_PROV]) for c in _dg_pv.index]})], ignore_index=True)
dengue_provincias.insert(2, "territorio", dengue_provincias.codigo_indec.map(CORTO))
dengue_provincias["cada_100000"] = dengue_provincias.casos / dengue_provincias.poblacion * 1e5
dengue_provincias["poblacion"] = dengue_provincias.poblacion.round(0).astype(int)
_dg_u = DG_TEMP[-1]
_dg_j = dengue_provincias[dengue_provincias.temporada == DG_JUNTAS].sort_values("cada_100000")
_dg_mx = dengue_pais.loc[dengue_pais.casos.idxmax()]
_dg_pp = dengue_pais[dengue_pais.anio_inicio.isin(DG_TEMP_PROV)]
dengue_res = {"temp": dg_temp(_dg_u), "ini": dengue_pais.temporada.iloc[0], "casos": int(dengue_pais.casos.iloc[-1]),
              "casos_ant": int(dengue_pais.casos.iloc[-2]), "temp_ant": dengue_pais.temporada.iloc[-2],
              "max_temp": _dg_mx.temporada, "max_casos": int(_dg_mx.casos), "pais_100000": r1(dengue_pais.cada_100000.iloc[-1]),
              "temps_prov": [dg_temp(a) for a in DG_TEMP_PROV], "prov_desde": dg_temp(DG_TEMP_PROV[0]), "juntas": DG_JUNTAS,
              "casos_juntas": int(_dg_pp.casos.sum()),
              "max_pct_juntas": r1(_dg_mx.casos / _dg_pp.casos.sum() * 100) if _dg_mx.anio_inicio in DG_TEMP_PROV else None,
              "pais_100000_juntas": r1(_dg_pp.casos.sum() / np.mean([_dg_pob(a) for a in DG_TEMP_PROV]) * 1e5),
              "top": _dg_j.territorio.iloc[-1], "top_v": r1(_dg_j.cada_100000.iloc[-1]),
              "top2": _dg_j.territorio.iloc[-2], "top2_v": r1(_dg_j.cada_100000.iloc[-2]),
              "low": _dg_j.territorio.iloc[0], "low_v": r1(_dg_j.cada_100000.iloc[0]),
              "sin_casos_ult": int((dengue_provincias[dengue_provincias.temporada == dg_temp(_dg_u)].casos == 0).sum()),
              "sem_ult": _dg_ult_sem, "anio_ult": _dg_ult_anio}
d = dengue_pais.rename(columns={"temporada": "periodo", "casos": "valor"})[["periodo", "valor"]]
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "casos_dengue_temporada", "casos", "Ministerio de Salud, Sistema Nacional de Vigilancia de la Salud")
d = pd.concat([dengue_provincias[dengue_provincias.temporada != DG_JUNTAS].rename(columns={"temporada": "periodo", "cada_100000": "valor"}),
               _dg_pp.assign(codigo_indec="00", territorio="Argentina", periodo=_dg_pp.temporada, valor=_dg_pp.cada_100000)])
agregar(d[["codigo_indec", "territorio", "periodo", "valor"]], "casos_dengue_cada_100000", "casos cada 100.000 habitantes",
        "Ministerio de Salud, Sistema Nacional de Vigilancia de la Salud")

# ---------------------------------------------------------------- vacuna triple viral (DICEI)
# Cobertura de la vacuna triple viral (sarampión, paperas y rubéola) por jurisdicción: primera dosis a los 12 meses y segunda al ingreso
# escolar, desde 2009 (Dirección de Control de Enfermedades Inmunoprevenibles del Ministerio de Salud), para "¿Dónde se vacuna menos a los
# chicos?". Es una cobertura administrativa: dosis aplicadas sobre la población estimada de esa edad, así que puede pasar de 100%. El archivo
# no trae el total del país: la serie muestra la mediana de las 24 jurisdicciones y cuántas quedan debajo del 95%, la cobertura que la
# Organización Panamericana de la Salud recomienda para frenar el sarampión
vc = pd.read_excel(CRUDO / "salud_vacuna_triple_viral.xls", dtype=str)
vc.columns = [str(c).strip() for c in vc.columns]
_vc_l = []
for _vc_c in vc.columns:
    _vc_m = re.match(r"(\d{4})_cob_\s*(\d)_", _vc_c)
    if _vc_m:
        _vc_l.append(vc[["jurisdiccion_id", _vc_c]].rename(columns={_vc_c: "valor"}).assign(anio=int(_vc_m.group(1)), dosis=int(_vc_m.group(2))))
vacunas = pd.concat(_vc_l, ignore_index=True)
vacunas["codigo_indec"] = vacunas.jurisdiccion_id.map(lambda x: f"{int(float(x)):02d}")
vacunas["valor"] = pd.to_numeric(vacunas.valor.str.replace(",", ".", regex=False), errors="coerce")
vacunas = vacunas.dropna(subset=["valor"])
assert set(vacunas.codigo_indec) == set(POB), "vacuna triple viral: las jurisdicciones no son las 24"
VC_ANIO = int(vacunas.anio.max())
vacunas_provincias = vacunas.pivot_table(index="codigo_indec", columns=["dosis", "anio"], values="valor").sort_index(axis=1)
vacunas_provincias.columns = [f"dosis{d}_{a}" for d, a in vacunas_provincias.columns]
vacunas_provincias = vacunas_provincias.reset_index()
vacunas_provincias.insert(1, "territorio", vacunas_provincias.codigo_indec.map(CORTO))
vacunas_provincias.insert(2, "dosis1", vacunas_provincias[f"dosis1_{VC_ANIO}"])
vacunas_provincias.insert(3, "dosis2", vacunas_provincias[f"dosis2_{VC_ANIO}"])
vacunas_serie = (vacunas.groupby(["anio", "dosis"]).valor.agg(mediana="median", bajo_95=lambda v: int((v < 95).sum()), jurisdicciones="count")
                 .unstack("dosis"))
vacunas_serie.columns = [f"{k}_dosis{d}" for k, d in vacunas_serie.columns]
# con los cuatro decimales de la tabla, así el texto y el gráfico redondean el mismo número (54,15 daba 54,2 en el texto y 54,1 en el gráfico)
vacunas_serie = vacunas_serie.reset_index().round(4)
_vc_1, _vc_2 = vacunas_provincias.sort_values("dosis1"), vacunas_provincias.sort_values("dosis2")
_vc_s = vacunas_serie.set_index("anio")
vacunas_res = {"anio": VC_ANIO, "ini": int(vacunas.anio.min()), "bajo95_1": int((vacunas_provincias.dosis1 < 95).sum()),
               "bajo95_2": int((vacunas_provincias.dosis2 < 95).sum()),
               "low": _vc_1.territorio.iloc[0], "low_v": r1(_vc_1.dosis1.iloc[0]), "low_b": _vc_1.territorio.iloc[1], "low_b_v": r1(_vc_1.dosis1.iloc[1]),
               "top": _vc_1.territorio.iloc[-1], "top_v": r1(_vc_1.dosis1.iloc[-1]),
               "low2": _vc_2.territorio.iloc[0], "low2_v": r1(_vc_2.dosis2.iloc[0]), "top2": _vc_2.territorio.iloc[-1], "top2_v": r1(_vc_2.dosis2.iloc[-1]),
               "mediana1": r1(_vc_s.loc[VC_ANIO, "mediana_dosis1"]), "mediana2": r1(_vc_s.loc[VC_ANIO, "mediana_dosis2"]),
               "mediana1_2019": r1(_vc_s.loc[2019, "mediana_dosis1"]), "mediana2_2019": r1(_vc_s.loc[2019, "mediana_dosis2"]),
               "bajo95_1_2019": int(_vc_s.loc[2019, "bajo_95_dosis1"]),
               "mediana1_ini": r1(_vc_s.mediana_dosis1.iloc[0]), "bajo95_1_ini": int(_vc_s.bajo_95_dosis1.iloc[0])}
for _vc_d in (1, 2):
    d = vacunas[vacunas.dosis == _vc_d].rename(columns={"anio": "periodo"})
    d["territorio"] = d.codigo_indec.map(CORTO)
    agregar(d[["codigo_indec", "territorio", "periodo", "valor"]], f"cobertura_triple_viral_dosis{_vc_d}", "% de los chicos de la edad",
            "Ministerio de Salud, Dirección de Control de Enfermedades Inmunoprevenibles")

# ---------------------------------------------------------------- médicos por provincia (OFETHuS)
# Médicos habilitados (matriculados en la REFEPS) y médicos activos (los que seis fuentes administrativas muestran trabajando) por provincia de
# residencia, a fines de 2025, del Observatorio Federal de Talento Humano en Salud del Ministerio de Salud (plan de mejora, sección 10, aprobada
# por el autor el 28 de octubre de 2026). Sale en un PDF: scripts/medicos_ofethus.py guarda la tabla en datos/manual. Cada 10.000 habitantes,
# con la población del INDEC de ese año, la misma que usa el informe
medi_d = pd.read_csv(RAIZ / "datos" / "manual" / "medicos_ofethus.csv")
medi_d["codigo_indec"] = medi_d.jurisdiccion.map(codigo)
assert set(medi_d.codigo_indec) == set(POB) and len(medi_d) == 24, "medicos: las jurisdicciones no son las 24"
MEDI_ANIO = int(medi_d.anio.max())
medicos_provincias = medi_d.sort_values("codigo_indec")[["codigo_indec", "habilitados", "activos"]].reset_index(drop=True)
medicos_provincias.insert(1, "territorio", medicos_provincias.codigo_indec.map(CORTO))
medicos_provincias["poblacion"] = medicos_provincias.codigo_indec.map(pob_anio(MEDI_ANIO, "medicos_provincias"))
medicos_provincias["activos_cada_10000"] = medicos_provincias.activos / medicos_provincias.poblacion * 1e4
medicos_provincias["habilitados_cada_10000"] = medicos_provincias.habilitados / medicos_provincias.poblacion * 1e4
medicos_provincias["pct_activos"] = medicos_provincias.activos / medicos_provincias.habilitados * 100
_medi_o = medicos_provincias.sort_values("activos_cada_10000")
_medi_t = medicos_provincias[["habilitados", "activos", "poblacion"]].sum()
MEDI_RES = {
    "anio": MEDI_ANIO, "activos": int(_medi_t.activos), "habilitados": int(_medi_t.habilitados),
    "pais": r1(_medi_t.activos / _medi_t.poblacion * 1e4), "pais_hab": r1(_medi_t.habilitados / _medi_t.poblacion * 1e4),
    "pct_activos": r1(_medi_t.activos / _medi_t.habilitados * 100),
    "top": [_medi_o.iloc[-1].territorio, r1(_medi_o.iloc[-1].activos_cada_10000)], "top2": [_medi_o.iloc[-2].territorio, r1(_medi_o.iloc[-2].activos_cada_10000)],
    "bajo": [_medi_o.iloc[0].territorio, r1(_medi_o.iloc[0].activos_cada_10000)], "bajo2": [_medi_o.iloc[1].territorio, r1(_medi_o.iloc[1].activos_cada_10000)],
    "inactivos_max": [(r := medicos_provincias.sort_values("pct_activos").iloc[0]).territorio, r1(100 - r.pct_activos)],
}
agregar(medicos_provincias.assign(periodo=str(MEDI_ANIO), valor=medicos_provincias.activos_cada_10000), "medicos_activos_cada_10000_habitantes",
        "médicos cada 10.000 habitantes", "Ministerio de Salud, OFETHuS, e INDEC")

# ---------------------------------------------------------------- hospitales públicos por provincia (REFES)
# Los hospitales públicos con internación de cada provincia (nacionales, provinciales, municipales, universitarios y mixtos, sin las residencias
# para personas mayores) y, entre ellos, los que el registro clasifica como de alto riesgo con terapia intensiva, del Registro Federal de
# Establecimientos de Salud del Ministerio de Salud, tal como los deja scripts/establecimientos.py en datos/manual/establecimientos/ (fase 3 de
# docs/roadmap/ESTABLECIMIENTOS.md, 9 de noviembre de 2026). Cada 100.000 habitantes, con la población del INDEC del año del registro. Cuenta
# establecimientos, no camas, y solo públicos: las clínicas y los sanatorios privados no están
_hosp_dir = RAIZ / "datos" / "manual" / "establecimientos"
_hosp_d = pd.read_csv(_hosp_dir / "hospitales.csv", dtype={"codigo_indec": str, "refes_id": str})
_hosp_fuentes = json.loads((_hosp_dir / "control.json").read_text(encoding="utf-8"))["fuentes"]
_HOSP_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
_hosp_mes = lambda iso: f"{_HOSP_MESES[int(iso[5:7]) - 1]} de {iso[:4]}"
HOSP_ANIO = int(_hosp_fuentes["refes"]["actualizado"][:4])
_hosp_d["terapia"] = _hosp_d.complejidad.str.contains("terapia intensiva", case=False)
hospitales_provincias = (_hosp_d.groupby("codigo_indec").agg(hospitales=("refes_id", "size"), con_terapia_intensiva=("terapia", "sum"))
                         .reset_index().sort_values("codigo_indec").reset_index(drop=True))
assert set(hospitales_provincias.codigo_indec) == set(POB) and len(hospitales_provincias) == 24, "hospitales: las jurisdicciones no son las 24"
hospitales_provincias.insert(1, "territorio", hospitales_provincias.codigo_indec.map(CORTO))
hospitales_provincias["poblacion"] = hospitales_provincias.codigo_indec.map(pob_anio(HOSP_ANIO, "hospitales_provincias"))
hospitales_provincias["hospitales_cada_100000"] = hospitales_provincias.hospitales / hospitales_provincias.poblacion * 1e5
hospitales_provincias["terapia_cada_100000"] = hospitales_provincias.con_terapia_intensiva / hospitales_provincias.poblacion * 1e5
hospitales_provincias["pct_terapia"] = hospitales_provincias.con_terapia_intensiva / hospitales_provincias.hospitales * 100
_hosp_t = hospitales_provincias[["hospitales", "con_terapia_intensiva", "poblacion"]].sum()
_hosp_o, _hosp_ot = hospitales_provincias.sort_values("hospitales_cada_100000"), hospitales_provincias.sort_values("terapia_cada_100000")
_hosp_par = lambda d, k, i: [d.iloc[i].territorio, r1(d.iloc[i][k])]
HOSP_RES = {
    "fecha": _hosp_mes(_hosp_fuentes["refes"]["actualizado"]), "padron": _hosp_mes(_hosp_fuentes["padron"]["actualizado"]), "anio": HOSP_ANIO,
    "hospitales": int(_hosp_t.hospitales), "con_terapia": int(_hosp_t.con_terapia_intensiva),
    "pais": r1(_hosp_t.hospitales / _hosp_t.poblacion * 1e5), "pais_ti": r1(_hosp_t.con_terapia_intensiva / _hosp_t.poblacion * 1e5),
    "pct_terapia": r1(_hosp_t.con_terapia_intensiva / _hosp_t.hospitales * 100),
    "top": _hosp_par(_hosp_o, "hospitales_cada_100000", -1), "top2": _hosp_par(_hosp_o, "hospitales_cada_100000", -2),
    "bajo": _hosp_par(_hosp_o, "hospitales_cada_100000", 0), "bajo2": _hosp_par(_hosp_o, "hospitales_cada_100000", 1),
    "top_ti": _hosp_par(_hosp_ot, "terapia_cada_100000", -1), "bajo_ti": _hosp_par(_hosp_ot, "terapia_cada_100000", 0),
}
agregar(hospitales_provincias.assign(periodo=str(HOSP_ANIO), valor=hospitales_provincias.hospitales_cada_100000),
        "hospitales_publicos_internacion_cada_100000_habitantes", "hospitales cada 100.000 habitantes", "Ministerio de Salud, REFES, e INDEC")
agregar(hospitales_provincias.assign(periodo=str(HOSP_ANIO), valor=hospitales_provincias.terapia_cada_100000),
        "hospitales_publicos_terapia_intensiva_cada_100000_habitantes", "hospitales cada 100.000 habitantes", "Ministerio de Salud, REFES, e INDEC")

# ---------------------------------------------------------------- distancia de las escuelas rurales al hospital público más cercano
# La distancia en línea recta de cada escuela rural (primaria o secundaria común, del padrón) al hospital público con internación más cercano y
# al más cercano con terapia intensiva, de cualquier provincia. La calcula scripts/establecimientos.py (km_hospital y km_terapia en
# escuelas.csv): acá solo se agrega por provincia. Las escuelas sirven de marca de dónde vive la gente en el campo. La mediana dice a cuánto
# queda la mitad de las escuelas rurales de cada provincia (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, 9 de noviembre de 2026)
_dist_e = pd.read_csv(_hosp_dir / "escuelas.csv", dtype={"codigo_indec": str, "cueanexo": str}, usecols=["codigo_indec", "ambito", "km_hospital", "km_terapia"])
_dist_r = _dist_e[(_dist_e.ambito == "Rural") & _dist_e.km_hospital.notna()]
distancia_hospital_provincias = (_dist_r.groupby("codigo_indec").agg(
    escuelas_rurales=("km_hospital", "size"), mediana_km_hospital=("km_hospital", "median"), mediana_km_terapia=("km_terapia", "median"),
    pct_mas_20_km=("km_hospital", lambda s: (s > 20).mean() * 100), pct_terapia_mas_100_km=("km_terapia", lambda s: (s > 100).mean() * 100))
    .reset_index().sort_values("codigo_indec").reset_index(drop=True))
# CABA no tiene escuelas rurales: quedan las otras 23
assert set(distancia_hospital_provincias.codigo_indec) == set(POB) - {"02"}, "distancia: faltan jurisdicciones con escuelas rurales"
distancia_hospital_provincias.insert(1, "territorio", distancia_hospital_provincias.codigo_indec.map(CORTO))
DIST_POCAS = 30   # con menos escuelas rurales, la mediana cambia mucho con una sola: no entran en los extremos del texto y el texto lo avisa
_dist_m = distancia_hospital_provincias[distancia_hospital_provincias.escuelas_rurales >= DIST_POCAS]
_dist_o, _dist_ot = _dist_m.sort_values("mediana_km_hospital"), _dist_m.sort_values("mediana_km_terapia")
DIST_RES = {
    "fecha": HOSP_RES["fecha"], "rurales": int(len(_dist_r)),
    "pais": r1(_dist_r.km_hospital.median()), "pais_ti": r1(_dist_r.km_terapia.median()),
    "pct_20": r1((_dist_r.km_hospital > 20).mean() * 100), "pct_ti_100": r1((_dist_r.km_terapia > 100).mean() * 100),
    "top": _hosp_par(_dist_o, "mediana_km_hospital", -1), "top2": _hosp_par(_dist_o, "mediana_km_hospital", -2),
    "bajo": _hosp_par(_dist_o, "mediana_km_hospital", 0),
    "top_ti": _hosp_par(_dist_ot, "mediana_km_terapia", -1), "top2_ti": _hosp_par(_dist_ot, "mediana_km_terapia", -2),
    "bajo_ti": _hosp_par(_dist_ot, "mediana_km_terapia", 0),
    "pocas": [[r.territorio, int(r.escuelas_rurales)] for r in distancia_hospital_provincias.itertuples() if r.escuelas_rurales < DIST_POCAS],
}
agregar(distancia_hospital_provincias.assign(periodo=str(HOSP_ANIO), valor=distancia_hospital_provincias.mediana_km_hospital),
        "mediana_km_escuelas_rurales_a_hospital_publico", "km", "Ministerio de Capital Humano, padrón de escuelas, y Ministerio de Salud, REFES")
agregar(distancia_hospital_provincias.assign(periodo=str(HOSP_ANIO), valor=distancia_hospital_provincias.mediana_km_terapia),
        "mediana_km_escuelas_rurales_a_terapia_intensiva_publica", "km", "Ministerio de Capital Humano, padrón de escuelas, y Ministerio de Salud, REFES")

# ---------------------------------------------------------------- escuelas primarias cada 1.000 chicos de 5 a 14 años
# Las escuelas primarias comunes del padrón oficial por provincia (estatales, privadas y de gestión social o cooperativa, cada sede con su
# CUE-anexo, también las que no se dibujan en el mapa), tal como las deja scripts/establecimientos.py, cada 1.000 chicos de 5 a 14 años de las
# proyecciones del INDEC del año del padrón (_esc_v, de la ficha de los chicos en edad escolar). Las proyecciones vienen en grupos de cinco
# años y la primaria dura seis o siete según la provincia: 5 a 14 son los dos grupos que contienen sus edades. La secundaria no entra: ningún
# par de grupos le calza, y cuántas secundarias hay depende de cómo registra cada provincia las rurales (en San Luis hay más secundarias que
# primarias). Cuenta escuelas, no alumnos ni vacantes (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, 9 de noviembre de 2026)
_escp_e = pd.read_csv(_hosp_dir / "escuelas.csv", dtype={"codigo_indec": str, "cueanexo": str},
                      usecols=["cueanexo", "codigo_indec", "sector", "ambito", "primaria"])
_escp_p = _escp_e[_escp_e.primaria == 1]
assert _escp_p.cueanexo.is_unique, "escuelas primarias: hay un CUE-anexo repetido"
ESCP_ANIO = int(_hosp_fuentes["padron"]["actualizado"][:4])
assert ESCP_ANIO in _esc_v.columns, "escuelas primarias: el año del padrón no está en las proyecciones del INDEC"
escuelas_primarias_provincias = (_escp_p.groupby("codigo_indec").agg(
    escuelas_primarias=("cueanexo", "size"), estatales=("sector", lambda s: int((s == "Estatal").sum())),
    privadas=("sector", lambda s: int((s == "Privado").sum())), gestion_social=("sector", lambda s: int((s == "Social/cooperativa").sum())),
    rurales=("ambito", lambda s: int((s == "Rural").sum())))
    .reset_index().sort_values("codigo_indec").reset_index(drop=True))
assert set(escuelas_primarias_provincias.codigo_indec) == set(POB) and len(escuelas_primarias_provincias) == 24, \
    "escuelas primarias: las jurisdicciones no son las 24"
assert (escuelas_primarias_provincias[["estatales", "privadas", "gestion_social"]].sum(axis=1) == escuelas_primarias_provincias.escuelas_primarias).all(), \
    "escuelas primarias: hay un sector que no es estatal, privado ni de gestión social"
escuelas_primarias_provincias.insert(1, "territorio", escuelas_primarias_provincias.codigo_indec.map(CORTO))
escuelas_primarias_provincias["chicos_5_14"] = escuelas_primarias_provincias.codigo_indec.map(lambda c: _esc_v.loc[c, ESCP_ANIO]).round(0).astype(int)
escuelas_primarias_provincias["primarias_cada_1000_chicos"] = (
    escuelas_primarias_provincias.escuelas_primarias / escuelas_primarias_provincias.chicos_5_14 * 1000).round(4)
escuelas_primarias_provincias["pct_rurales"] = (escuelas_primarias_provincias.rurales / escuelas_primarias_provincias.escuelas_primarias * 100).round(4)
_escp_t = escuelas_primarias_provincias[["escuelas_primarias", "rurales", "chicos_5_14"]].sum()
_escp_o = escuelas_primarias_provincias.sort_values(["primarias_cada_1000_chicos", "codigo_indec"])
_escp_rur = lambda i: [_escp_o.iloc[i].territorio, r1(_escp_o.iloc[i].pct_rurales)]
ESCP_RES = {
    "fecha": _hosp_mes(_hosp_fuentes["padron"]["actualizado"]), "anio": ESCP_ANIO,
    "primarias": int(_escp_t.escuelas_primarias), "pais": r1(_escp_t.escuelas_primarias / _escp_t.chicos_5_14 * 1000),
    "pct_rurales": r1(_escp_t.rurales / _escp_t.escuelas_primarias * 100),
    "top": _hosp_par(_escp_o, "primarias_cada_1000_chicos", -1), "top2": _hosp_par(_escp_o, "primarias_cada_1000_chicos", -2),
    "bajo": _hosp_par(_escp_o, "primarias_cada_1000_chicos", 0), "bajo2": _hosp_par(_escp_o, "primarias_cada_1000_chicos", 1),
    # la parte rural de las primarias de la provincia con más escuelas por chico y de la que tiene menos, y la correlación entre las dos
    # medidas en las 24 jurisdicciones (el texto la nombra con fuerza() de datina.js)
    "rural_top": _escp_rur(-1), "rural_bajo": _escp_rur(0),
    "r": round(float(escuelas_primarias_provincias.primarias_cada_1000_chicos.corr(escuelas_primarias_provincias.pct_rurales)), 2),
}
agregar(escuelas_primarias_provincias.assign(periodo=str(ESCP_ANIO), valor=escuelas_primarias_provincias.primarias_cada_1000_chicos),
        "escuelas_primarias_cada_1000_chicos_5_14", "escuelas primarias cada 1.000 chicos de 5 a 14 años",
        "Ministerio de Capital Humano, padrón de escuelas, e INDEC")

# ---------------------------------------------------------------- escuelas secundarias cada 1.000 chicos de 12 a 17 años
# Pedido del autor del 14 de noviembre de 2026 ("Súmalo"): lo mismo que las primarias, con las escuelas con secundaria común del padrón.
# Las proyecciones del INDEC vienen en grupos de cinco años: los chicos de 12 a 17 son tres quintos del grupo de 10 a 14 y tres quintos del
# de 15 a 19, como en la AUH (cada edad del grupo pesa lo mismo). Cuántas secundarias hay depende también de cómo registra cada provincia las
# rurales (en San Luis hay más secundarias que primarias): la tabla trae las secundarias por cada primaria y la nota lo dice. Prefijo escs_
ESCS_EDADES = (10, 15)
_escs_v = (proy[proy.edad.isin(ESCS_EDADES)].groupby(["codigo_indec", "anio"]).pob.sum() * 3 / 5).unstack()
_escs_v.loc["00"] = _escs_v.sum()
assert ESCP_ANIO in _escs_v.columns and len(_escs_v) == 25, "escuelas secundarias: faltan provincias o el año del padrón en las proyecciones"
_escs_e = pd.read_csv(_hosp_dir / "escuelas.csv", dtype={"codigo_indec": str, "cueanexo": str},
                      usecols=["cueanexo", "codigo_indec", "sector", "ambito", "secundaria"])
_escs_s = _escs_e[_escs_e.secundaria == 1]
assert _escs_s.cueanexo.is_unique, "escuelas secundarias: hay un CUE-anexo repetido"
escuelas_secundarias_provincias = (_escs_s.groupby("codigo_indec").agg(
    escuelas_secundarias=("cueanexo", "size"), estatales=("sector", lambda s: int((s == "Estatal").sum())),
    privadas=("sector", lambda s: int((s == "Privado").sum())), gestion_social=("sector", lambda s: int((s == "Social/cooperativa").sum())),
    rurales=("ambito", lambda s: int((s == "Rural").sum())))
    .reset_index().sort_values("codigo_indec").reset_index(drop=True))
assert set(escuelas_secundarias_provincias.codigo_indec) == set(POB) and len(escuelas_secundarias_provincias) == 24, \
    "escuelas secundarias: las jurisdicciones no son las 24"
assert (escuelas_secundarias_provincias[["estatales", "privadas", "gestion_social"]].sum(axis=1) == escuelas_secundarias_provincias.escuelas_secundarias).all(), \
    "escuelas secundarias: hay un sector que no es estatal, privado ni de gestión social"
escuelas_secundarias_provincias.insert(1, "territorio", escuelas_secundarias_provincias.codigo_indec.map(CORTO))
escuelas_secundarias_provincias["chicos_12_17"] = escuelas_secundarias_provincias.codigo_indec.map(lambda c: _escs_v.loc[c, ESCP_ANIO]).round(0).astype(int)
escuelas_secundarias_provincias["secundarias_cada_1000_chicos"] = (
    escuelas_secundarias_provincias.escuelas_secundarias / escuelas_secundarias_provincias.chicos_12_17 * 1000).round(4)
escuelas_secundarias_provincias["pct_rurales"] = (escuelas_secundarias_provincias.rurales / escuelas_secundarias_provincias.escuelas_secundarias * 100).round(4)
escuelas_secundarias_provincias["secundarias_por_primaria"] = (escuelas_secundarias_provincias.escuelas_secundarias /
    escuelas_secundarias_provincias.codigo_indec.map(escuelas_primarias_provincias.set_index("codigo_indec").escuelas_primarias)).round(4)
_escs_t = escuelas_secundarias_provincias[["escuelas_secundarias", "rurales", "chicos_12_17"]].sum()
_escs_o = escuelas_secundarias_provincias.sort_values(["secundarias_cada_1000_chicos", "codigo_indec"])
_escs_r = escuelas_secundarias_provincias.sort_values(["secundarias_por_primaria", "codigo_indec"])
ESCS_RES = {
    "fecha": ESCP_RES["fecha"], "anio": ESCP_ANIO, "secundarias": int(_escs_t.escuelas_secundarias),
    "pais": r1(_escs_t.escuelas_secundarias / _escs_t.chicos_12_17 * 1000), "pct_rurales": r1(_escs_t.rurales / _escs_t.escuelas_secundarias * 100),
    "top": _hosp_par(_escs_o, "secundarias_cada_1000_chicos", -1), "top2": _hosp_par(_escs_o, "secundarias_cada_1000_chicos", -2),
    "bajo": _hosp_par(_escs_o, "secundarias_cada_1000_chicos", 0), "bajo2": _hosp_par(_escs_o, "secundarias_cada_1000_chicos", 1),
    "por_primaria": r1(_escs_t.escuelas_secundarias / ESCP_RES["primarias"]),
    "por_primaria_max": [_escs_r.iloc[-1].territorio, round(float(_escs_r.iloc[-1].secundarias_por_primaria), 2)],
    "por_primaria_min": [_escs_r.iloc[0].territorio, round(float(_escs_r.iloc[0].secundarias_por_primaria), 2)],
    "r": round(float(escuelas_secundarias_provincias.secundarias_cada_1000_chicos.corr(escuelas_secundarias_provincias.pct_rurales)), 2),
}
agregar(escuelas_secundarias_provincias.assign(periodo=str(ESCP_ANIO), valor=escuelas_secundarias_provincias.secundarias_cada_1000_chicos),
        "escuelas_secundarias_cada_1000_chicos_12_17", "escuelas secundarias cada 1.000 chicos de 12 a 17 años",
        "Ministerio de Capital Humano, padrón de escuelas, e INDEC")

# Escuelas primarias privadas y resultados de Aprender por departamento (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, el último de sus cruces,
# 24 de noviembre de 2026): qué parte de las primarias comunes del padrón es privada en cada departamento (sin las de gestión social o
# cooperativa) y qué parte de los alumnos de 6.º grado alcanzó el nivel satisfactorio o avanzado en Aprender (aprender_departamentos, del
# Diagnóstico). Solo los departamentos con al menos MIN_DIAG alumnos evaluados, como en el Diagnóstico. Los departamentos de Aprender ya
# llevan el nombre de Georef, así que se unen con el mapa por provincia y nombre. Es una relación entre promedios de departamentos: el texto
# dice también qué pasa dentro de la provincia con más departamentos, porque buena parte de la relación es entre provincias
_pap_geo = {(g["properties"]["prov"], g["properties"]["nombre"]): g["properties"]["id"]
            for g in list(json.loads((SITIO / "departamentos.topo.json").read_text(encoding="utf-8"))["objects"].values())[0]["geometries"]}
_pap_e = pd.read_csv(_hosp_dir / "escuelas.csv", dtype={"codigo_dep": str, "cueanexo": str}, usecols=["codigo_dep", "sector", "primaria"])
_pap_e = _pap_e[_pap_e.primaria == 1].groupby("codigo_dep").sector.agg(primarias="size", privadas=lambda s: int((s == "Privado").sum()))
privadas_aprender = dx_dep.assign(codigo_dep=[_pap_geo.get((c, n)) for c, n in zip(dx_dep.codigo_indec, dx_dep.departamento)])
assert privadas_aprender.codigo_dep.notna().all(), \
    f"departamentos de Aprender sin su lugar en el mapa: {privadas_aprender[privadas_aprender.codigo_dep.isna()].departamento.tolist()[:5]}"
privadas_aprender = privadas_aprender[privadas_aprender.mat_logra.notna()].copy()
privadas_aprender["primarias"] = privadas_aprender.codigo_dep.map(_pap_e.primarias)
privadas_aprender["primarias_privadas"] = privadas_aprender.codigo_dep.map(_pap_e.privadas)
assert privadas_aprender.primarias.notna().all(), "departamentos de Aprender sin escuelas primarias en el padrón"
privadas_aprender["pct_privadas"] = (privadas_aprender.primarias_privadas / privadas_aprender.primarias * 100).round(4)
privadas_aprender = privadas_aprender.rename(columns={"n": "alumnos"})[
    ["codigo_indec", "provincia", "codigo_dep", "departamento", "primarias", "primarias_privadas", "pct_privadas", "alumnos", "mat_logra", "len_logra"]]
privadas_aprender = privadas_aprender.round({"alumnos": 0, "mat_logra": 4, "len_logra": 4}).astype({"primarias": int, "primarias_privadas": int, "alumnos": int})
_pap_pv = privadas_aprender.codigo_indec.value_counts()
_pap_pv = _pap_pv[_pap_pv == _pap_pv.max()].index.sort_values()[0]  # la provincia con más departamentos con dato
_pap_x = privadas_aprender[privadas_aprender.codigo_indec == _pap_pv]
_pap_d = dx.set_index("codigo_indec").loc["00"]
PAP_RES = {"fecha": ESCP_RES["fecha"], "anio": meta_ap["anio"], "deps": int(len(privadas_aprender)), "min": MIN_DIAG,
           "r_mat": spearman(privadas_aprender.pct_privadas.values, privadas_aprender.mat_logra.values),
           "r_len": spearman(privadas_aprender.pct_privadas.values, privadas_aprender.len_logra.values),
           "prov": CORTO[_pap_pv], "prov_deps": int(len(_pap_x)), "prov_r_mat": spearman(_pap_x.pct_privadas.values, _pap_x.mat_logra.values),
           # en todo el país, los alumnos de las escuelas privadas y de las estatales (Aprender por sector)
           "mat_privado": r1(_pap_d.mat_logra_privado), "mat_estatal": r1(_pap_d.mat_logra_estatal),
           # la parte de los alumnos de cada sector en el 20% del país con menor nivel socioeconómico (el cuestionario de Aprender)
           "nse_q1_privado": r1(_pap_d.nse_q1_privado), "nse_q1_estatal": r1(_pap_d.nse_q1_estatal),
           "mediana_privadas": r1(privadas_aprender.pct_privadas.median())}
assert 200 <= PAP_RES["deps"] <= 514, f"departamentos raros en el cruce de privadas y Aprender: {PAP_RES['deps']}"

# ---------------------------------------------------------------- soja por departamento (estimaciones agrícolas)
# Estimaciones agrícolas de la Secretaría de Agricultura, Ganadería y Pesca (datos.magyp.gob.ar): superficie sembrada y cosechada,
# producción y rendimiento de cada cultivo, por campaña y departamento, desde la campaña 1969/70. Es la primera fuente nueva del plan de
# mejora (tanda 3 de decisiones del autor, 28 de octubre de 2026), para "¿Dónde se siembra más soja?". "soja total" es la de primera más
# la de segunda (la que se siembra después del trigo). La columna "anio" es el año en que empieza la campaña (2024 para la 2024/25).
# El organismo actualiza el archivo cada seis meses, así que puede traer una campaña en curso, con la siembra estimada y la cosecha sin
# terminar: la última campaña que se usa es la última con producción y al menos el 75% de lo sembrado cosechado (la menor parte desde
# 1969/70 fue el 84%, en 1988/89).
# Chascomús figura con su código de antes de que se creara Lezama (06217): el mapa usa el del Censo 2022 (06218), y Lezama ya viene aparte
sj_ea = pd.read_csv(CRUDO / "magyp_estimaciones_agricolas.csv", dtype={"provincia_id": str, "departamento_id": str})
sj_ea = sj_ea[sj_ea.cultivo.str.strip().str.lower() == "soja total"].copy()
sj_ea["departamento_id"] = sj_ea.departamento_id.replace({"06217": "06218"})
sj_camp = lambda a: f"{a}/{(a + 1) % 100:02d}"  # 2024 -> "2024/25"
sj_pais = sj_ea.groupby("anio")[["superficie_sembrada_ha", "superficie_cosechada_ha", "produccion_tm"]].sum().reset_index()
sj_pais = sj_pais[sj_pais.superficie_sembrada_ha > 0]
SJ_ANIO = int(sj_pais[(sj_pais.produccion_tm > 0) & (sj_pais.superficie_cosechada_ha >= .75 * sj_pais.superficie_sembrada_ha)].anio.max())
sj_pais = sj_pais[sj_pais.anio <= SJ_ANIO].rename(columns={"superficie_sembrada_ha": "sembrada_ha", "superficie_cosechada_ha": "cosechada_ha",
                                                          "produccion_tm": "produccion_t"})
sj_pais["rendimiento_kg_ha"] = (sj_pais.produccion_t / sj_pais.cosechada_ha * 1000).where(sj_pais.cosechada_ha > 0)
sj_pais.insert(1, "campania", sj_pais.anio.map(sj_camp))
_sj_u = sj_ea[(sj_ea.anio == SJ_ANIO) & (sj_ea.superficie_sembrada_ha > 0)]
_sj_tot = float(_sj_u.superficie_sembrada_ha.sum())
assert _sj_u.departamento_id.is_unique, "estimaciones agrícolas: un departamento aparece dos veces en la misma campaña"
assert _sj_u.provincia_id.isin(POB).all(), "estimaciones agrícolas: una provincia sin código INDEC"
assert abs(_sj_tot - float(sj_pais.set_index("anio").sembrada_ha[SJ_ANIO])) < 1
soja_departamentos = pd.DataFrame({
    "codigo_dep": _sj_u.departamento_id, "codigo_indec": _sj_u.provincia_id, "provincia": _sj_u.provincia_id.map(CORTO),
    "departamento": _sj_u.departamento.str.strip(), "sembrada_ha": _sj_u.superficie_sembrada_ha, "cosechada_ha": _sj_u.superficie_cosechada_ha,
    "produccion_t": _sj_u.produccion_tm, "pct_pais": _sj_u.superficie_sembrada_ha / _sj_tot * 100,
    "rendimiento_kg_ha": (_sj_u.produccion_tm / _sj_u.superficie_cosechada_ha * 1000).where(_sj_u.superficie_cosechada_ha > 0),
# con desempate por departamento (como P2-1): los departamentos con la misma superficie salían en otro orden en Windows y en Linux
}).sort_values(["sembrada_ha", "codigo_dep"], ascending=[False, True], kind="stable").reset_index(drop=True)
_sj_ant = sj_ea[sj_ea.anio == SJ_ANIO - 1].groupby("provincia_id").superficie_sembrada_ha.sum()
soja_provincias = (_sj_u.groupby("provincia_id")[["superficie_sembrada_ha", "superficie_cosechada_ha", "produccion_tm"]].sum().reset_index()
                   .rename(columns={"provincia_id": "codigo_indec", "superficie_sembrada_ha": "sembrada_ha", "superficie_cosechada_ha": "cosechada_ha",
                                    "produccion_tm": "produccion_t"}))
soja_provincias["departamentos"] = soja_provincias.codigo_indec.map(_sj_u.groupby("provincia_id").size())
soja_provincias["sembrada_ha_campania_anterior"] = soja_provincias.codigo_indec.map(_sj_ant)
_sj_00 = sj_pais.set_index("anio").loc[SJ_ANIO]
soja_provincias = pd.concat([pd.DataFrame([{"codigo_indec": "00", "sembrada_ha": _sj_00.sembrada_ha, "cosechada_ha": _sj_00.cosechada_ha,
                                            "produccion_t": _sj_00.produccion_t, "departamentos": len(_sj_u),
                                            "sembrada_ha_campania_anterior": float(sj_pais.set_index("anio").sembrada_ha.get(SJ_ANIO - 1, np.nan))}]),
                             soja_provincias.sort_values("sembrada_ha", ascending=False)], ignore_index=True)
soja_provincias.insert(1, "territorio", soja_provincias.codigo_indec.map({**CORTO, "00": "Argentina"}))
soja_provincias["pct_pais"] = soja_provincias.sembrada_ha / _sj_tot * 100
soja_provincias["rendimiento_kg_ha"] = (soja_provincias.produccion_t / soja_provincias.cosechada_ha * 1000).where(soja_provincias.cosechada_ha > 0)
soja_provincias["var_campania_anterior"] = (soja_provincias.sembrada_ha / soja_provincias.sembrada_ha_campania_anterior - 1) * 100
_sj_p = soja_provincias[soja_provincias.codigo_indec != "00"]
_sj_mx = sj_pais.loc[sj_pais.sembrada_ha.idxmax()]
_sj_d = soja_departamentos.iloc[0]
soja_res = {"campania": sj_camp(SJ_ANIO), "ini": sj_camp(int(sj_pais.anio.min())), "ini_ha": round(float(sj_pais.sembrada_ha.iloc[0])),
            "ha": round(_sj_tot), "millones_ha": r1(_sj_tot / 1e6), "cosechada_millones_ha": r1(_sj_00.cosechada_ha / 1e6),
            "produccion_millones_t": r1(_sj_00.produccion_t / 1e6), "rendimiento_kg_ha": round(float(_sj_00.produccion_t / _sj_00.cosechada_ha * 1000)),
            "anterior": sj_camp(SJ_ANIO - 1), "millones_ha_anterior": r1(float(sj_pais.set_index("anio").sembrada_ha[SJ_ANIO - 1]) / 1e6),
            "max_campania": sj_camp(int(_sj_mx.anio)), "max_millones_ha": r1(_sj_mx.sembrada_ha / 1e6),
            "n_prov": len(_sj_p), "n_dep": len(soja_departamentos),
            "top": list(_sj_p.territorio.head(3)), "top_pct": [r1(x) for x in _sj_p.pct_pais.head(3)], "top3_pct": r1(_sj_p.pct_pais.head(3).sum()),
            "dep": _sj_d.departamento, "dep_prov": _sj_d.provincia, "dep_ha": round(float(_sj_d.sembrada_ha)),
            "dep10_pct": r1(soja_departamentos.pct_pais.head(10).sum())}
d = sj_pais[["campania", "sembrada_ha"]].rename(columns={"campania": "periodo", "sembrada_ha": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "superficie_sembrada_soja", "hectáreas", "Secretaría de Agricultura, Ganadería y Pesca, Estimaciones agrícolas")
d = (sj_ea[(sj_ea.anio <= SJ_ANIO) & (sj_ea.superficie_sembrada_ha > 0)].groupby(["provincia_id", "anio"]).superficie_sembrada_ha.sum()
     .reset_index().rename(columns={"provincia_id": "codigo_indec", "superficie_sembrada_ha": "valor"}))
d["periodo"], d["territorio"] = d.anio.map(sj_camp), d.codigo_indec.map(CORTO)
agregar(d, "superficie_sembrada_soja", "hectáreas", "Secretaría de Agricultura, Ganadería y Pesca, Estimaciones agrícolas")

# ---------------------------------------------------------------- visitas por parque nacional
# Tablero de areas protegidas de la Secretaria de Turismo (tableros.yvera.tur.ar/tablero_areas_protegidas), visitas
# mensuales por parque desde 2008. Es una aplicacion interactiva sin enlace fijo: la exportacion completa se guarda a mano
# en datos/manual/visitas_parques_nacionales_mensual.csv (agrupamiento por anio, mes, provincia y area protegida).
vpm = pd.read_csv(RAIZ / "datos" / "manual" / "visitas_parques_nacionales_mensual.csv")
vpm.columns = ["anio", "mes", "provincia", "area", "total", "residentes", "no_residentes"]
MES_N = {m: i + 1 for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"])}
vpm["m"] = vpm.mes.str.strip().str.lower().map(MES_N)
assert vpm.m.notna().all()
_meses = vpm.groupby("anio").m.nunique()
VP_ULT = int(_meses[_meses == 12].index.max())  # ultimo anio completo
VP_PAR = int(vpm.anio.max()) if vpm.anio.max() > VP_ULT else None  # anio en curso
VP_MES = int(vpm[vpm.anio == VP_PAR].m.max()) if VP_PAR else 12
sin_esp = lambda t: re.sub(r"[^a-z]", "", norm(t))
lugares = {sin_esp(n): l for n, l in zip(pn_lista.nombre, pn_lista.lugar)}
def lugar_parque(n):
    k = sin_esp(n)
    return next((l for c, l in lugares.items() if k and (k in c or c in k)), "")
_vp = vpm.groupby(["area", "anio"]).total.sum().unstack()
_vpp = vpm[vpm.m <= VP_MES].groupby(["area", "anio"]).total.sum().unstack()  # mismos meses que el anio en curso
_vnr = vpm[vpm.anio == VP_ULT].groupby("area").no_residentes.sum()
vpp = pd.DataFrame({"area": _vp.index, "visitas_ult": _vp[VP_ULT].values, "visitas_pre": _vp.get(2019).values,
                    "visitas_par": _vpp[VP_PAR].values if VP_PAR else None, "visitas_par_ant": _vpp[VP_PAR - 1].values if VP_PAR else None})
vpp["no_residentes_ult"] = vpp.area.map(_vnr)
vpp = vpp[vpp.visitas_ult.fillna(0) > 0]
vpp["lugar"] = vpp.area.map(lugar_parque)
vpp["territorio"] = vpp.area + vpp.lugar.map(lambda l: f" ({l})" if l else "")
vpp["codigo_indec"] = vpp.area
visitas_parque = vpp[["codigo_indec", "territorio", "visitas_ult", "visitas_par", "visitas_pre", "no_residentes_ult"]]
vp_top = vpp.sort_values("visitas_ult", ascending=False).iloc[0]; vp_2 = vpp.sort_values("visitas_ult", ascending=False).iloc[1]
vp_tot = vpp.visitas_ult.sum()

# ---------------------------------------------------------------- curiosidades
# Nombres mas frecuentes (RENAPER): 20 nombres por provincia, anio y sexo. El codigo 99 es el total del pais.
nom = pd.read_csv(CRUDO / "renaper_nombres_frecuentes.csv", encoding="utf-8-sig")
nom["codigo_indec"] = nom.provincia_id.map(lambda x: "00" if int(x) == 99 else f"{int(x):02d}")
ANIO_N = int(nom.anio.max())
nom["nombre"] = nom.nombre.str.strip().str.title()
# El RENAPER publica los nombres sin tildes. Para mostrarlos se usa una tabla de equivalencias (datos/manual/nombres_con_tilde.csv):
# el dato y el CSV conservan el nombre como lo publica la fuente
TILDES = dict(pd.read_csv(RAIZ / "datos" / "manual" / "nombres_con_tilde.csv").values)
nom["mostrar"] = nom.nombre.map(lambda n: TILDES.get(n, n))
# orden estable con desempate por nombre (plan de estabilización, P2-1): sin él, los empates salían en otro orden en cada corrida
nombres_top = (nom[nom.anio == ANIO_N].sort_values(["cantidad", "nombre"], ascending=[False, True], kind="stable")
               .groupby(["codigo_indec", "sexo"]).head(10)[["codigo_indec", "sexo", "nombre", "mostrar", "cantidad"]])
pais_n = nom[nom.codigo_indec == "00"]
top_f = pais_n[(pais_n.anio == ANIO_N) & (pais_n.sexo == "F")].sort_values("cantidad").iloc[-1]
top_m = pais_n[(pais_n.anio == ANIO_N) & (pais_n.sexo == "M")].sort_values("cantidad").iloc[-1]
ini_n = int(nom.anio.min())
top_f0 = pais_n[(pais_n.anio == ini_n) & (pais_n.sexo == "F")].sort_values("cantidad").iloc[-1]
top_m0 = pais_n[(pais_n.anio == ini_n) & (pais_n.sexo == "M")].sort_values("cantidad").iloc[-1]
lionel = pais_n[pais_n.nombre == "Lionel"].set_index("anio").cantidad
lio_max = int(lionel.idxmax()) if len(lionel) else None
prov_top_m = nom[(nom.anio == ANIO_N) & (nom.codigo_indec != "00") & (nom.sexo == "M")].sort_values("cantidad").groupby("codigo_indec").tail(1)
# los diez nombres más inscriptos del país en cada año y sexo (reescritura del artículo de los nombres, 2 de noviembre de 2026): cómo cambian
# las modas. Mismo orden estable que nombres_top
nombres_serie = (pais_n.sort_values(["anio", "sexo", "cantidad", "nombre"], ascending=[True, True, False, True], kind="stable")
                 .groupby(["anio", "sexo"]).head(10)[["anio", "sexo", "nombre", "mostrar", "cantidad"]])
_nms_1 = nombres_serie.groupby(["anio", "sexo"]).head(1).pivot(index="anio", columns="sexo", values="mostrar")

# Carne vacuna, vino y yerba mate: indicadores sectoriales del Ministerio de Economia (formato largo)
def sspmi(archivo):
    d = pd.read_csv(CRUDO / archivo, encoding="latin-1", low_memory=False, parse_dates=["indice_tiempo"])
    d["anio"] = d.indice_tiempo.dt.year
    return d
def anual_completo(d, como="sum"):
    """Agrega por anio solo los anios con los 12 meses."""
    m = d.groupby("anio").indice_tiempo.nunique()
    return d[d.anio.isin(m[m == 12].index)].groupby("anio").valor.agg(como)
cv = sspmi("sspmi_carne_vacuna.csv")
cons = cv[cv.indicador.str.startswith("Consumo per c") & (cv.alcance_tipo == "PAIS")]
carne = anual_completo(cons, "mean").rename("kg_por_habitante").reset_index()
ult_cons = cons.indice_tiempo.max()
cons_ytd = cons[cons.anio == ult_cons.year].valor.mean()
asado = cv[cv.indicador.str.contains("Asado-Pollo", na=False)].sort_values("indice_tiempo")
vi = sspmi("sspmi_vitivinicultura.csv")
mi_v = vi[(vi.indicador == "Mercado interno") & (vi.unidad_de_medida == "hl")]
vino_a = mi_v[(mi_v.frecuencia_nombre == "Anual") & (mi_v.anio <= 2000)].groupby("anio").valor.sum()
vino_m = anual_completo(mi_v[mi_v.frecuencia_nombre == "Mensual"].groupby(["anio", "indice_tiempo"]).valor.sum().reset_index())
vino = pd.concat([vino_a, vino_m[vino_m.index > 2000]]).rename("hl").reset_index()
vino["millones_litros"] = vino.hl * 100 / 1e6
ANIO_V = int(vino.anio.max())
mza = mi_v[(mi_v.frecuencia_nombre == "Mensual") & (mi_v.anio == ANIO_V)]
mza_pct = mza[mza.alcance_nombre == "MENDOZA"].valor.sum() / mza.valor.sum() * 100
ym = sspmi("sspmi_yerba_mate.csv")
molino = ym[(ym.indicador == "Salida de molino") & (ym.alcance_tipo == "PAIS")]
yerba = (anual_completo(molino) / 1e6).rename("millones_kg").reset_index()


def en_lo_que_va(fechas, valores):
    """Variacion de lo que va del ultimo anio contra los mismos meses del anio anterior."""
    s_ = pd.Series(valores.values, index=pd.to_datetime(fechas.values)).groupby(level=0).sum()
    u = s_.index.max()
    cur = s_[(s_.index.year == u.year) & (s_.index.month <= u.month)].sum()
    ant = s_[(s_.index.year == u.year - 1) & (s_.index.month <= u.month)].sum()
    return {"anio": int(u.year), "mes": int(u.month), "var": r1((cur / ant - 1) * 100)}


_vm = mi_v[mi_v.frecuencia_nombre == "Mensual"]
YTD = {"vino": en_lo_que_va(_vm.indice_tiempo, _vm.valor), "yerba": en_lo_que_va(molino.indice_tiempo, molino.valor),
       "demanda": en_lo_que_va(e.indice_tiempo, e.demanda_total), "residencial": en_lo_que_va(e.indice_tiempo, e.demanda_residencial)}
for tabla_, col, var, uni in [(carne, "kg_por_habitante", "consumo_carne_vacuna_por_habitante", "kg por habitante por anio"),
                               (vino, "millones_litros", "vino_mercado_interno", "millones de litros"),
                               (yerba, "millones_kg", "yerba_mate_salida_de_molino", "millones de kg")]:
    d = tabla_[["anio", col]].rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, uni, "Ministerio de Economia, SSPMI")

# Glaciares por provincia (Inventario Nacional de Glaciares, IANIGLA, via CIAM). El archivo repite las filas.
gl = pd.read_csv(CRUDO / "ciam_glaciares.csv", sep=";", dtype=str).dropna(how="all").drop_duplicates()
gl["codigo_indec"] = gl.provincia.map(codigo)
gl["glaciares"] = pd.to_numeric(gl.cantidad_de_glaciares, errors="coerce")
glaciares = gl.dropna(subset=["codigo_indec", "glaciares"]).groupby("codigo_indec").glaciares.max().reset_index()
glaciares["territorio"] = glaciares.codigo_indec.map(CORTO)
# El archivo del CIAM no trae su fecha. Sus cifras son las de la tabla por provincia del resumen ejecutivo del primer Inventario Nacional
# de Glaciares (IANIGLA, mayo de 2018: 16.968 cuerpos de hielo, https://www.glaciaresargentinos.gob.ar/?page_id=2571). Tierra del Fuego
# suma la Isla Grande y las islas Georgias del Sur y Sandwich del Sur. Al 27 de noviembre de 2026 la actualización (ING 2) publicó solo los
# Andes Desérticos, sin un total nacional nuevo. Si el total cambia, pruebas_datos.py lo marca: ver de qué inventario es, anotarlo acá y cambiar "primer" en la descripción de f-glaciares
GL_ING = {16968: 2018}

# Las cumbres más altas del país (pedido del autor del 9 de noviembre de 2026, ficha f-cumbres): la tabla "Máximas alturas" del IGN, en
# metros, armada una sola vez por scripts/cumbres_relieve.py. El relieve y los glaciares de cada cumbre no pasan por acá: los copia 03 de
# datos/manual/relieve/ a sitio/datos/relieve/. El IGN no publica la fecha de la tabla, por eso la ficha no tiene año
cumbres = pd.read_csv(RAIZ / "datos" / "manual" / "cumbres_ign.csv", dtype={"codigo_indec": str})
cumbres = cumbres.sort_values("altura_m", ascending=False, kind="stable").reset_index(drop=True)
assert cumbres.id.is_unique and cumbres.codigo_indec.isin(CORTO.keys()).all(), "cumbres_ign.csv: ids repetidos o provincias sin código"
cu_prov = cumbres.groupby("provincia").size().sort_values(ascending=False, kind="stable")

# Cobertura del suelo por provincia, de 1985 a 2025 (MapBiomas Argentina, Colección 3, CC BY 4.0, plan de mejora, sección 10, aprobada por el
# autor el 28 de octubre de 2026). Una hoja "Hist" por provincia con las hectáreas de cada clase por año, clasificadas con imágenes satelitales
# Landsat. Es una red de instituciones y organizaciones, no un organismo oficial. La vegetación natural son los bosques, los arbustales,
# los pastizales (herbáceas) y las turberas, y lo demás es agropecuario, urbano, sin vegetación o agua. En % de la superficie de cada provincia,
# que es la misma todos los años
MB_NATURAL = {norm(c) for c in ["Bosques cerrados", "Bosques abiertos", "Bosques inundables", "Arbustales cerrados", "Arbustales abiertos",
                                "Mosaicos de arbustos y herbáceas", "Herbáceas", "Herbáceas inundables", "Turberas"]}
MB_BOSQUE = {norm(c) for c in ["Bosques cerrados", "Bosques abiertos", "Bosques inundables"]}
with zipfile.ZipFile(CRUDO / "mapbiomas_provincias.zip") as z:
    _mb_x = pd.ExcelFile(io.BytesIO(z.read(next(n for n in z.namelist() if n.lower().endswith(".xlsx")))))
_mb_f = []
for _mb_h in _mb_x.sheet_names:
    if not _mb_h.endswith(" Hist"):
        continue
    _mb_d = _mb_x.parse(_mb_h)
    _mb_d = _mb_d[_mb_d.iloc[:, 0].notna()]
    _mb_cl = _mb_d.iloc[:, 0].map(norm)
    assert MB_NATURAL & set(_mb_cl), f"MapBiomas: la hoja {_mb_h} no tiene las clases conocidas"
    for _mb_a in [c for c in _mb_d.columns if isinstance(c, int)]:
        _mb_f.append({"codigo_indec": codigo(_mb_h[:-5]), "anio": _mb_a, "total": _mb_d[_mb_a].sum(),
                      "natural": _mb_d.loc[_mb_cl.isin(MB_NATURAL), _mb_a].sum(), "bosque": _mb_d.loc[_mb_cl.isin(MB_BOSQUE), _mb_a].sum()})
_mb = pd.DataFrame(_mb_f)
assert _mb.codigo_indec.notna().all() and _mb.codigo_indec.nunique() == 24, "MapBiomas: faltan provincias o una no tiene codigo"
MB_INI, MB_FIN = int(_mb.anio.min()), int(_mb.anio.max())
_mb_p = _mb[_mb.anio.isin([MB_INI, MB_FIN])].pivot(index="codigo_indec", columns="anio")
cobertura_suelo_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
_mb_m = lambda k, a: cobertura_suelo_provincias.codigo_indec.map(_mb_p[k][a])
cobertura_suelo_provincias["superficie_ha"] = _mb_m("total", MB_FIN)
for _mb_k in ("natural", "bosque"):
    cobertura_suelo_provincias[f"{_mb_k}_ha_{MB_INI}"] = _mb_m(_mb_k, MB_INI)
    cobertura_suelo_provincias[f"{_mb_k}_ha_{MB_FIN}"] = _mb_m(_mb_k, MB_FIN)
    cobertura_suelo_provincias[f"pct_{_mb_k}_inicio"] = _mb_m(_mb_k, MB_INI) / _mb_m("total", MB_INI) * 100
    cobertura_suelo_provincias[f"pct_{_mb_k}_final"] = _mb_m(_mb_k, MB_FIN) / _mb_m("total", MB_FIN) * 100
cobertura_suelo_provincias["puntos_natural"] = cobertura_suelo_provincias.pct_natural_final - cobertura_suelo_provincias.pct_natural_inicio
cobertura_suelo_pais = _mb.groupby("anio")[["total", "natural", "bosque"]].sum().reset_index()
cobertura_suelo_pais["pct_natural"] = cobertura_suelo_pais.natural / cobertura_suelo_pais.total * 100
cobertura_suelo_pais["pct_bosque"] = cobertura_suelo_pais.bosque / cobertura_suelo_pais.total * 100
cobertura_suelo_pais = cobertura_suelo_pais.rename(columns={"total": "superficie_ha", "natural": "natural_ha", "bosque": "bosque_ha"})
_mb_pi, _mb_pf = cobertura_suelo_pais.iloc[0], cobertura_suelo_pais.iloc[-1]
_mb_o = cobertura_suelo_provincias.sort_values("puntos_natural")
_mb_b = cobertura_suelo_provincias.assign(perdida=lambda t: t[f"bosque_ha_{MB_INI}"] - t[f"bosque_ha_{MB_FIN}"]).sort_values("perdida")
MB_RES = {
    "ini": MB_INI, "fin": MB_FIN, "nat_ini": r1(_mb_pi.pct_natural), "nat": r1(_mb_pf.pct_natural),
    "bos_ini": r1(_mb_pi.pct_bosque), "bos": r1(_mb_pf.pct_bosque),
    "nat_perdida_mha": r1((_mb_pi.natural_ha - _mb_pf.natural_ha) / 1e6), "bos_perdida_mha": r1((_mb_pi.bosque_ha - _mb_pf.bosque_ha) / 1e6),
    "top": [[r.territorio, r1(r.pct_natural_inicio), r1(r.pct_natural_final), r1(-r.puntos_natural)] for r in _mb_o.head(2).itertuples()],
    "ganaron": [r.territorio for r in _mb_o.itertuples() if r.puntos_natural > 0],
    "bos_top": [_mb_b.iloc[-1].territorio, r1(_mb_b.iloc[-1].perdida / 1e6), r1((1 - _mb_b.iloc[-1][f"bosque_ha_{MB_FIN}"] / _mb_b.iloc[-1][f"bosque_ha_{MB_INI}"]) * 100)],
}
for _mb_k, _mb_v in (("natural", "vegetacion_natural_pct_superficie"), ("bosque", "bosques_pct_superficie")):
    agregar(_mb.assign(periodo=_mb.anio.astype(str), valor=_mb[_mb_k] / _mb.total * 100, territorio=_mb.codigo_indec.map(CORTO)), _mb_v,
            "% de la superficie continental", "MapBiomas Argentina")
    agregar(cobertura_suelo_pais.assign(periodo=cobertura_suelo_pais.anio.astype(str), valor=cobertura_suelo_pais[f"pct_{_mb_k}"], codigo_indec="00",
                                        territorio="Argentina"), _mb_v, "% de la superficie continental", "MapBiomas Argentina")

# Emisiones de gases de efecto invernadero (Inventario Nacional de Gases de Efecto Invernadero, Subsecretaría de Ambiente), aprobadas por el
# autor el 1 de diciembre de 2026 (docs/roadmap/ARGENDATA.md, lista corta 1). Dos archivos: la serie del país desde 1990 en formato largo
# (año, sector, actividad, categoría, gas y valor) y la desagregación por jurisdicción desde 2010, una hoja por jurisdicción con los cinco
# sectores y sus categorías. Todo en millones de toneladas de CO2 equivalente, con los potenciales de calentamiento a 100 años del Quinto
# Informe del IPCC. Son emisiones netas: el uso de la tierra resta lo que absorben los bosques y los suelos, y en algunas jurisdicciones da
# negativo. Cada emisión cuenta donde ocurre (una central eléctrica, en la provincia donde está), y lo que no se puede ubicar o es del Estado
# nacional queda en la hoja "0_Sin Asignar": las provincias suman menos que el país. Por habitante, solo el último año del inventario, con
# la población de las proyecciones del INDEC de ese año (pob_anio)
GEI_SECTORES = ["energia", "agro", "tierra", "procesos", "residuos"]
GEI_DE_NUMERO = {"1": "energia", "2": "procesos", "3": "agro", "4": "tierra", "5": "residuos"}
GEI_FUENTE = "Subsecretaría de Ambiente, Inventario Nacional de Gases de Efecto Invernadero"
_gei_px = pd.ExcelFile(CRUDO / "ingei_provincias.xlsx")
_gei_f = []  # (jurisdicción, año, total o sector, millones de toneladas)
for _gei_h in _gei_px.sheet_names:
    _gei_d = _gei_px.parse(_gei_h, header=None)
    _gei_c0 = _gei_d.iloc[:, 0].astype(str).map(norm)
    _gei_cab = _gei_d.index[_gei_c0.isin(["sector / categoria", "jurisdiccion"])]
    assert len(_gei_cab) == 1, f"INGEI por jurisdicción: la hoja {_gei_h} no tiene la fila de los años"
    _gei_anios = {j: int(v) for j, v in _gei_d.loc[_gei_cab[0]].items() if j > 0 and pd.notna(v)}
    if norm(_gei_h) == "total pais":
        _gei_fi = _gei_d.index[_gei_c0 == "total pais"]
        assert len(_gei_fi) == 1, "INGEI por jurisdicción: falta el total del país"
        _gei_f += [("00", a, "total", float(_gei_d.at[_gei_fi[0], j])) for j, a in _gei_anios.items()]
        continue
    _gei_j = _gei_h.split("_")[0].zfill(2)
    _gei_j = "sin" if _gei_j == "00" else _gei_j  # la hoja "0_Sin Asignar": no es el país
    for _gei_i, _gei_t in _gei_c0.items():
        _gei_m = re.match(r"(\d)\. sector", _gei_t)
        if _gei_t.startswith("total jurisdiccion") or _gei_m:
            _gei_k = "total" if not _gei_m else GEI_DE_NUMERO[_gei_m.group(1)]
            _gei_f += [(_gei_j, a, _gei_k, float(_gei_d.at[_gei_i, j])) for j, a in _gei_anios.items()]
_gei = pd.DataFrame(_gei_f, columns=["codigo_indec", "anio", "k", "mt"]).pivot_table(index=["codigo_indec", "anio"], columns="k", values="mt").reset_index()
assert set(_gei.codigo_indec) - {"00", "sin"} == set(POB), f"INGEI por jurisdicción: las hojas no son las 24 jurisdicciones ({sorted(set(_gei.codigo_indec))})"
_gei_j = _gei[_gei.codigo_indec != "00"]
assert _gei_j[GEI_SECTORES].notna().all().all(), "INGEI por jurisdicción: falta un sector en alguna hoja"
# la fuente tiene una diferencia chica: en CABA 2012 los sectores suman 0,009 millones de toneladas menos que el total (el inventario del 26/3/2025)
assert (_gei_j[GEI_SECTORES].sum(axis=1) - _gei_j.total).abs().max() < 1e-2, "INGEI por jurisdicción: los cinco sectores no suman el total de una jurisdicción"
_gei_tp = _gei[_gei.codigo_indec == "00"].set_index("anio").total
assert (_gei_j.groupby("anio").total.sum() - _gei_tp).abs().max() < 1e-3, "INGEI por jurisdicción: las 24 y lo sin asignar no suman el total del país"
# los sectores del país, sumando las 24 jurisdicciones y lo sin asignar (dan su total, controlado arriba)
_gei = pd.concat([_gei_j, _gei_j.groupby("anio")[GEI_SECTORES + ["total"]].sum().reset_index().assign(codigo_indec="00")], ignore_index=True)
GEI_ANIO, GEI_INI_PROV = int(_gei.anio.max()), int(_gei.anio.min())
# la serie del país desde 1990, del archivo nacional en formato largo
_gei_n = pd.read_excel(CRUDO / "ingei_pais.xlsx", sheet_name=0, header=1)
_gei_n.columns = [norm(c) for c in _gei_n.columns]
_gei_sec = {norm(s): next((k for p, k in [("energia", "energia"), ("procesos", "procesos"), ("agricultura", "agro"), ("usos de la tierra", "tierra"),
                                          ("residuos", "residuos")] if norm(s).startswith(p)), None) for s in _gei_n.sector.dropna().unique()}
assert all(_gei_sec.values()) and set(_gei_sec.values()) == set(GEI_SECTORES), f"INGEI del país: sectores que no se conocen ({_gei_sec})"
assert set(_gei_n["u.m."].dropna().unique()) == {"MtCO2e"}, "INGEI del país: el archivo no viene en millones de toneladas de CO2 equivalente"
_gei_n = _gei_n.dropna(subset=["ano", "valor"]).assign(anio=lambda t: t.ano.astype(int), k=lambda t: t.sector.map(norm).map(_gei_sec))
emisiones_pais = _gei_n.pivot_table(index="anio", columns="k", values="valor", aggfunc="sum").reset_index()
emisiones_pais["total"] = emisiones_pais[GEI_SECTORES].sum(axis=1)
emisiones_pais = emisiones_pais[["anio", "total"] + GEI_SECTORES].rename(columns={k: f"{k}_mt" for k in ["total"] + GEI_SECTORES})
emisiones_pais.columns.name = None
GEI_INI = int(emisiones_pais.anio.min())
_gei_cmp = emisiones_pais.set_index("anio").total_mt.reindex(_gei_tp.index)
if int(emisiones_pais.anio.max()) == GEI_ANIO:
    assert (_gei_cmp - _gei_tp).abs().max() < 1e-2, "INGEI: el total del país del archivo nacional no es el de la desagregación por jurisdicción"
else:  # salió el inventario de un año más en un solo archivo: cada tabla queda con el suyo
    print(f"  aviso: el inventario del país llega a {int(emisiones_pais.anio.max())} y el de las jurisdicciones a {GEI_ANIO}")
_gei_cols = {k: f"{k}_mt" for k in ["total"] + GEI_SECTORES}
emisiones_provincias_serie = (_gei[_gei.codigo_indec.isin(POB)].assign(territorio=lambda t: t.codigo_indec.map(CORTO)).rename(columns=_gei_cols)
                              [["codigo_indec", "territorio", "anio"] + list(_gei_cols.values())].sort_values(["codigo_indec", "anio"]).reset_index(drop=True))
emisiones_provincias_serie.columns.name = None
_gei_u = _gei[_gei.anio == GEI_ANIO].set_index("codigo_indec")
_gei_pob = pob_anio(GEI_ANIO, "emisiones_provincias")
emisiones_provincias = pd.DataFrame({"codigo_indec": ["00"] + sorted(POB)})
emisiones_provincias["territorio"] = emisiones_provincias.codigo_indec.map({**CORTO, "00": "Argentina"})
emisiones_provincias["anio"] = GEI_ANIO
emisiones_provincias["poblacion"] = emisiones_provincias.codigo_indec.map({**_gei_pob, "00": sum(_gei_pob.values())})
for _gei_k, _gei_c in _gei_cols.items():
    emisiones_provincias[_gei_c] = emisiones_provincias.codigo_indec.map(_gei_u[_gei_k])
emisiones_provincias["t_hab"] = emisiones_provincias.total_mt * 1e6 / emisiones_provincias.poblacion
emisiones_provincias["pct_pais"] = emisiones_provincias.total_mt / _gei_u.at["00", "total"] * 100
_gei_pr = emisiones_provincias[emisiones_provincias.codigo_indec != "00"].sort_values("t_hab", ascending=False)
_gei_pa = emisiones_provincias.iloc[0]
_gei_sin = _gei_u.loc["sin"]
_gei_principal = lambda r: max(GEI_SECTORES, key=lambda k: r[f"{k}_mt"])
_gei_p0, _gei_pmax = emisiones_pais.iloc[0], emisiones_pais.loc[emisiones_pais.total_mt.idxmax()]
GEI_RES = {
    "anio": GEI_ANIO, "ini": GEI_INI, "ini_prov": GEI_INI_PROV, "anio_pais": int(emisiones_pais.anio.max()),
    "pais_mt": r1(_gei_pa.total_mt), "pais_t_hab": r1(_gei_pa.t_hab),
    "sin_mt": r1(_gei_sin.total), "sin_pct": r1(_gei_sin.total / _gei_pa.total_mt * 100),
    "sector_pct": {k: r1(_gei_pa[f"{k}_mt"] / _gei_pa.total_mt * 100) for k in GEI_SECTORES},
    "ini_mt": r1(_gei_p0.total_mt), "max_anio": int(_gei_pmax.anio), "max_mt": r1(_gei_pmax.total_mt),
    "top": [[r["territorio"], r1(r["t_hab"]), _gei_principal(r)] for _, r in _gei_pr.head(3).iterrows()],
    "bajo": [[r["territorio"], r1(r["t_hab"])] for _, r in _gei_pr.tail(2).iloc[::-1].iterrows()],
    "n_arriba": int((_gei_pr.t_hab.map(r1) > r1(_gei_pa.t_hab)).sum()),
    "absorben": [r["territorio"] for _, r in _gei_pr.sort_values("territorio").iterrows() if r["tierra_mt"] < 0],
}
agregar(emisiones_provincias_serie.assign(periodo=emisiones_provincias_serie.anio.astype(str), valor=emisiones_provincias_serie.total_mt), "emisiones_gei",
        "millones de toneladas de CO2 equivalente", GEI_FUENTE)
agregar(emisiones_pais.assign(periodo=emisiones_pais.anio.astype(str), valor=emisiones_pais.total_mt, codigo_indec="00", territorio="Argentina"), "emisiones_gei",
        "millones de toneladas de CO2 equivalente", GEI_FUENTE)
agregar(emisiones_provincias.assign(periodo=str(GEI_ANIO), valor=emisiones_provincias.t_hab), "emisiones_gei_por_habitante",
        "toneladas de CO2 equivalente por habitante", GEI_FUENTE)

# Diferencia de la temperatura media anual del pais con el valor de referencia (SMN, via CIAM)
cl = pd.read_csv(CRUDO / "ciam_anomalia_temperatura.csv", sep=";", dtype=str).dropna(how="all").drop_duplicates()
cl.columns = ["anio", "desvio_temperatura", "desvio_precipitacion"]
cl = cl.apply(pd.to_numeric, errors="coerce").dropna(subset=["anio"]).astype({"anio": int}).sort_values("anio")
clima = cl[["anio", "desvio_temperatura", "desvio_precipitacion"]]
d = clima[["anio", "desvio_temperatura"]].rename(columns={"anio": "periodo", "desvio_temperatura": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "desvio_temperatura_media_anual", "grados C", "Servicio Meteorologico Nacional, via CIAM")
cal = clima.sort_values("desvio_temperatura").iloc[-1]; fri_ = clima.sort_values("desvio_temperatura").iloc[0]

# ---------------------------------------------------------------- comparacion con la OCDE
# Indicadores del Desarrollo Mundial (Banco Mundial) para la Argentina y los 38 paises miembros.
# El promedio OCDE es el promedio simple de los miembros con dato ese anio, como en los informes de la OCDE.
# Solo se usan los anios con dato para al menos 29 de los 38 miembros (tres cuartos).
def bm(serie):
    filas = json.loads((CRUDO / f"bm_{serie}.json").read_text(encoding="utf-8"))[1]
    d = pd.DataFrame([{"pais": x["countryiso3code"], "anio": int(x["date"]), "valor": x["value"]} for x in filas])
    return d.dropna(subset=["valor"])


bm_pob = bm("SP.POP.TOTL").rename(columns={"valor": "pob"})


def por_habitante(serie, factor):
    d = bm(serie).merge(bm_pob, on=["pais", "anio"])
    d["valor"] = d.valor / d.pob * factor
    return d[["pais", "anio", "valor"]]


# id: (serie, frase para el texto, unidad, decimales, fuente original)
OCDE_META = {
    "fecundidad": ("SP.DYN.TFRT.IN", "la tasa global de fecundidad", "hijos por mujer", 2, "División de Población de las Naciones Unidas"),
    "fecundidad_adolescente": ("SP.ADO.TFRT", "la tasa de fecundidad adolescente", "nacimientos por cada 1.000 mujeres de 15 a 19 años", 1, "División de Población de las Naciones Unidas"),
    "mortalidad_infantil": ("SP.DYN.IMRT.IN", "la tasa de mortalidad infantil", "muertes de menores de un año por cada 1.000 nacidos vivos", 1, "Grupo Interinstitucional de las Naciones Unidas para la Estimación de la Mortalidad Infantil"),
    "esperanza_vida": ("SP.DYN.LE00.IN", "la esperanza de vida al nacer", "años", 1, "División de Población de las Naciones Unidas"),
    "gasto_salud": ("SH.XPD.CHEX.GD.ZS", "el gasto corriente en salud", "% del producto interno bruto", 1, "Organización Mundial de la Salud"),
    "suicidio": ("SH.STA.SUIC.P5", "la tasa de suicidios ajustada por edad", "por cada 100.000 habitantes", 1, "Organización Mundial de la Salud"),
    "homicidios": ("VC.IHR.PSRC.P5", "la tasa de homicidios intencionales", "por cada 100.000 habitantes", 1, "Oficina de las Naciones Unidas contra la Droga y el Delito"),
    "viales": ("SH.STA.TRAF.P5", "la tasa de muertes en siniestros viales", "por cada 100.000 habitantes", 1, "Organización Mundial de la Salud"),
    "desocupacion": ("SL.UEM.TOTL.ZS", "la tasa de desocupación", "% de la población económicamente activa", 1, "Organización Internacional del Trabajo, estimación modelada"),
    "empleo": ("SL.EMP.TOTL.SP.ZS", "la tasa de empleo", "% de la población de 15 años o más", 1, "Organización Internacional del Trabajo, estimación modelada"),
    "electricidad": ("EG.USE.ELEC.KH.PC", "el consumo de electricidad por habitante", "kilovatios hora por año", 0, "Agencia Internacional de Energía"),
    "co2": ("EN.GHG.CO2.PC.CE.AR5", "la emisión de dióxido de carbono por habitante (sin contar el cambio de uso del suelo)", "toneladas por año", 1, "Base EDGAR de la Comisión Europea"),
    "protegida": ("ER.LND.PTLD.ZS", "la superficie terrestre protegida", "% del territorio", 1, "Base Mundial de Áreas Protegidas (PNUMA-WCMC)"),
    "turistas": ("ST.INT.ARVL", "la llegada de turistas internacionales", "turistas por cada 100 habitantes", 0, "ONU Turismo"),
    "pesca": ("ER.FSH.CAPT.MT", "la pesca de captura", "kilos por habitante por año", 1, "Organización de las Naciones Unidas para la Alimentación y la Agricultura"),
    "pobreza_relativa": ("SI.DST.50MD", "la proporción de personas con ingresos por debajo de la mitad de la mediana", "% de la población", 1, "Plataforma de Pobreza y Desigualdad del Banco Mundial"),
    "gini": ("SI.POV.GINI", "el índice de Gini (0 es igualdad total y 100 desigualdad máxima)", "puntos", 1, "Plataforma de Pobreza y Desigualdad del Banco Mundial"),
    "secundaria": ("SE.SEC.CMPT.LO.ZS", "la tasa de finalización del ciclo básico de la secundaria", "% de la población en edad de terminarlo", 1, "Instituto de Estadística de la UNESCO"),
    "internet": ("IT.NET.USER.ZS", "el uso de internet", "% de la población", 1, "Unión Internacional de Telecomunicaciones"),
    "credito_hogares": ("WS_TC", "el crédito a los hogares", "% del producto interno bruto", 1, "Banco de Pagos Internacionales"),
    "eolica_solar": ("owid_energy", "la participación de la energía eólica y la solar", "% de la electricidad generada", 1, "Ember"),
}
# Crédito a los hogares (% del PBI) del Banco de Pagos Internacionales, al cuarto trimestre de cada año, para la ficha de créditos
# hipotecarios (etapa 20). Publica 31 de los 38 miembros de la OCDE: el promedio es el de los que tienen dato.
# Desde el 28 de octubre de 2026 (plan de mejora, D6) ninguna ficha muestra el empleo, el Gini, la secundaria, internet, la electricidad,
# el crédito a los hogares ni la eólica y la solar de esta lista, porque miden otra cosa que su ficha: quedan en ocde_comparacion.csv
BIS_ISO3 = {"AR": "ARG", "AT": "AUT", "AU": "AUS", "BE": "BEL", "CA": "CAN", "CH": "CHE", "CL": "CHL", "CO": "COL", "CZ": "CZE", "DE": "DEU",
            "DK": "DNK", "ES": "ESP", "FI": "FIN", "FR": "FRA", "GB": "GBR", "GR": "GRC", "HU": "HUN", "IE": "IRL", "IL": "ISR", "IT": "ITA",
            "JP": "JPN", "KR": "KOR", "LU": "LUX", "MX": "MEX", "NL": "NLD", "NO": "NOR", "NZ": "NZL", "PL": "POL", "PT": "PRT", "SE": "SWE",
            "TR": "TUR", "US": "USA"}


def bis_hogares():
    b = pd.read_csv(CRUDO / "bis_credito_hogares.csv")
    b = b[b.periodo.str.endswith("Q4") & b.pais.isin(BIS_ISO3)]
    return pd.DataFrame({"pais": b.pais.map(BIS_ISO3), "anio": b.periodo.str[:4].astype(int), "valor": b.pct_pbi})




def ember_eolica_solar():  # participación de la eólica y la solar en la electricidad generada (Ember, vía Our World in Data), etapa 20
    o = pd.read_csv(CRUDO / "owid_electricidad.csv")
    return pd.DataFrame({"pais": o.pais, "anio": o.anio, "valor": o.eolica.fillna(0) + o.solar.fillna(0)})


OCDE_FUENTE = {"credito_hogares": "Banco de Pagos Internacionales, crédito al sector privado no financiero (serie de crédito a los hogares)",
               "eolica_solar": "Ember, datos anuales de electricidad, publicados por Our World in Data"}
OCDE_VAR = {"credito_hogares": "bis_credito_hogares", "eolica_solar": "ember_eolica_solar"}
OCDE_DERIVADO = {"turistas": lambda: por_habitante("ST.INT.ARVL", 100), "pesca": lambda: por_habitante("ER.FSH.CAPT.MT", 1000),
                 "credito_hogares": bis_hogares, "eolica_solar": ember_eolica_solar}
ocde_filas, ocde_res = [], {}
for k, (o_serie, frase, unidad, dec, origen) in OCDE_META.items():
    o_d = OCDE_DERIVADO[k]() if k in OCDE_DERIVADO else bm(o_serie)
    o_arg = o_d[o_d.pais == "ARG"].set_index("anio").valor
    o_mie = o_d[o_d.pais != "ARG"]
    o_g = o_mie.groupby("anio").valor
    o_est = pd.DataFrame({"ocde_promedio": o_g.mean(), "ocde_p25": o_g.quantile(.25), "ocde_p75": o_g.quantile(.75),
                          "ocde_mediana": o_g.median(), "ocde_paises": o_g.count()})
    o_est = o_est[(o_est.ocde_paises >= 29) & (o_est.index >= 1995)]
    o_est["argentina"] = o_arg.reindex(o_est.index)
    o_est = o_est.reset_index()
    o_est.insert(0, "indicador", k)
    ocde_filas.append(o_est)
    o_comun = o_est.dropna(subset=["argentina"])
    o_u, o_p = o_comun.iloc[-1], o_comun.iloc[0]
    o_ult = o_mie[o_mie.anio == o_u.anio]
    ocde_res[k] = {
        "serie": o_serie, "frase": frase, "unidad": unidad, "dec": dec, "origen": origen, "fuente": OCDE_FUENTE.get(k),
        "anio": int(o_u.anio), "arg": round(float(o_u.argentina), dec), "ocde": round(float(o_u.ocde_promedio), dec),
        "p25": round(float(o_u.ocde_p25), dec), "p75": round(float(o_u.ocde_p75), dec),
        "mediana": round(float(o_u.ocde_mediana), dec), "n": int(o_u.ocde_paises),
        "mas_alto": int((o_ult.valor > o_u.argentina).sum()),
        "ini": int(o_p.anio), "arg_ini": round(float(o_p.argentina), dec), "ocde_ini": round(float(o_p.ocde_promedio), dec),
    }
    o_a = o_arg.reset_index().rename(columns={"anio": "periodo"})
    o_a["codigo_indec"], o_a["territorio"] = "00", "Argentina"
    agregar(o_a, OCDE_VAR.get(k, f"bm_{k}"), unidad, OCDE_FUENTE.get(k, f"Banco Mundial ({o_serie}), {origen}"))
ocde_tabla = pd.concat(ocde_filas, ignore_index=True)
ocde_tabla = ocde_tabla[["indicador", "anio", "argentina", "ocde_promedio", "ocde_mediana", "ocde_p25", "ocde_p75", "ocde_paises"]]
ocde_tabla[["argentina", "ocde_promedio", "ocde_mediana", "ocde_p25", "ocde_p75"]] = ocde_tabla[["argentina", "ocde_promedio", "ocde_mediana", "ocde_p25", "ocde_p75"]].round(2)

# Nacimientos del conjunto de la OCDE: tasa bruta de natalidad por poblacion, sumado sobre los 38 miembros.
# Se pasa a indice con base en el primer anio de la serie de la DEIS para ponerlo en el mismo grafico.
o_nac = bm("SP.DYN.CBRT.IN").merge(bm_pob, on=["pais", "anio"])
o_nac = o_nac[o_nac.pais != "ARG"]
o_nac["nac"] = o_nac.valor * o_nac.pob / 1000
o_nac = o_nac.groupby("anio").agg(nac=("nac", "sum"), n=("pais", "count"))
o_nac = o_nac[o_nac.n == 38].nac  # solo anios con dato para los 38 miembros
NAC_BASE = int(nac_df.anio.min())
nac_df["idx_argentina"] = nac_df.nacimientos / nac_df.set_index("anio").nacimientos[NAC_BASE] * 100
nac_df["idx_ocde"] = nac_df.anio.map(o_nac / o_nac[NAC_BASE] * 100)
nac_df["nacimientos_ocde"] = nac_df.anio.map(o_nac).round(0)

MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
       "septiembre", "octubre", "noviembre", "diciembre"]

# ---------------------------------------------------------------- indicadores provinciales nuevos
# Datos por provincia que no estan en Argendata (Fundar): esperanza de vida, censo 2022, internet, exportaciones y
# poblacion nacida en otro pais.

# Esperanza de vida al nacer por provincia y sexo (tablas de mortalidad del INDEC)
tm = pd.read_csv(CRUDO / "indec_tablas_mortalidad.csv", sep=";", decimal=",", encoding="utf-8-sig")
tm = tm[tm.Edad == 0]
ANIO_EV = int(tm["Año"].max())
ev = (tm[tm["Año"] == ANIO_EV].pivot_table(index="Jurisdiccion_cod", columns="Sexo", values="e")
      .rename(columns={"A": "total", "M": "mujeres", "V": "varones"}).reset_index())
ev["codigo_indec"] = ev.Jurisdiccion_cod.map(lambda x: f"{int(x):02d}")
ev_pais = ev[ev.codigo_indec == "00"].iloc[0]
ev = ev[ev.codigo_indec != "00"].copy()
ev["territorio"] = ev.codigo_indec.map(CORTO)
ev = ev[["codigo_indec", "territorio", "total", "mujeres", "varones"]]
d = ev.rename(columns={"total": "valor"}); d["periodo"] = ANIO_EV
agregar(d, "esperanza_vida_al_nacer", "anios", "INDEC, tablas de mortalidad")

# Censo 2022: servicios, equipamiento y cobertura de salud (resumen hecho por scripts/censo_2022.py)
censo = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_provincias.csv", dtype={"codigo_indec": str})
censo["territorio"] = censo.codigo_indec.map(CORTO)
CENSO_COLS = ["agua_red", "cloaca", "internet", "computadora", "nbi", "sin_cobertura"]
censo_pais = {c: float((censo[c] * censo[f"{c}_base"]).sum() / censo[f"{c}_base"].sum()) for c in CENSO_COLS}
for c in CENSO_COLS:
    d = censo[["codigo_indec", "territorio", c]].rename(columns={c: "valor"}); d["periodo"] = 2022
    agregar(d, f"censo2022_{c}", "% de hogares" if c != "sin_cobertura" else "% de personas", "INDEC, Censo 2022")

# La cobertura de salud por tipo (14 de noviembre de 2026, fuentes nuevas aprobadas por el autor): las tres respuestas de la pregunta del censo
# (obra social o prepaga, incluido el PAMI, programas o planes estatales de salud, o ninguna), sumadas por scripts/censo_2022_cobertura.py
# desde los resultados por radio censal. La parte sin cobertura tiene que dar lo mismo que la de arriba. Prefijo de este bloque: cbs_
cbs_ = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_cobertura.csv", dtype={"codigo_indec": str, "codigo_dep": str})
cbs_p = cbs_[cbs_.codigo_dep.isna()].set_index("codigo_indec")
assert set(cbs_p.index) == set(POB), "la cobertura por tipo no trae las 24 jurisdicciones"
assert (cbs_p.sin_cobertura_pct - censo.set_index("codigo_indec").sin_cobertura).abs().max() < .01, "la cobertura por tipo no coincide con el censo"
CBS_TIPOS = ["obra_social_prepaga", "plan_estatal", "sin_cobertura"]
cobertura_tipo_provincias = pd.DataFrame({"codigo_indec": cbs_p.index, "territorio": cbs_p.index.map(CORTO), "personas": cbs_p.personas.values,
                                          **{t: cbs_p[f"{t}_pct"].values for t in CBS_TIPOS}}).sort_values("obra_social_prepaga", ascending=False)
cbs_pais = {t: float(cbs_p[t].sum() / cbs_p.personas.sum() * 100) for t in CBS_TIPOS}
cbs_o = cobertura_tipo_provincias.sort_values("plan_estatal")
cbs_res = {"pais": cbs_pais, "os_max": [cobertura_tipo_provincias.iloc[0].territorio, float(cobertura_tipo_provincias.iloc[0].obra_social_prepaga)],
           "os_min": [cobertura_tipo_provincias.iloc[-1].territorio, float(cobertura_tipo_provincias.iloc[-1].obra_social_prepaga)],
           "plan_max": [cbs_o.iloc[-1].territorio, float(cbs_o.iloc[-1].plan_estatal)], "plan_min": [cbs_o.iloc[0].territorio, float(cbs_o.iloc[0].plan_estatal)]}
for _cbs_c, _cbs_v in [("obra_social_prepaga", "censo2022_obra_social_prepaga"), ("plan_estatal", "censo2022_plan_estatal_salud")]:
    agregar(cobertura_tipo_provincias[["codigo_indec", "territorio", _cbs_c]].rename(columns={_cbs_c: "valor"}).assign(periodo=2022),
            _cbs_v, "% de personas", "INDEC, Censo 2022")

# Cómo cambió cada provincia entre los censos 2010 y 2022 (F12 del plan de mejora, aprobado por el autor el 28 de octubre de 2026). Los valores
# de 2010 los arma una sola vez scripts/censo_2010.py desde los cuadros del INDEC (datos/manual/censo2010_provincias.csv), con las mismas
# definiciones que los de 2022 de arriba. El país de 2010 suma las provincias, pesadas por sus hogares o por su población en viviendas
# particulares. 2010 fue un censo de hecho y 2022 de derecho, y en 2022 la computadora incluye notebook y tableta (lo dice la nota)
CZ_IND = {"agua_red": ("Agua de red", "% de los hogares", "hogares_2010"),
          "cloaca": ("Cloacas", "% de los hogares con desagüe a red cloacal", "hogares_2010"),
          "computadora": ("Computadora", "% de los hogares", "hogares_2010"),
          "nbi": ("Necesidades básicas insatisfechas", "% de los hogares", "hogares_2010"),
          "sin_cobertura": ("Sin obra social, prepaga ni plan estatal", "% de las personas en viviendas particulares", "poblacion_viviendas_particulares_2010")}
_cz10 = pd.read_csv(RAIZ / "datos" / "manual" / "censo2010_provincias.csv", dtype={"codigo_indec": str}).set_index("codigo_indec")
_cz22 = censo.set_index("codigo_indec")
assert set(_cz10.index) == set(POB), "censo 2010: las jurisdicciones no son las 24"
censos_provincias = pd.DataFrame([{"codigo_indec": c, "territorio": CORTO[c], "indicador": k, "nombre": lab, "unidad": uni,
                                   "valor_2010": float(_cz10.at[c, f"{k}_2010"]), "valor_2022": float(_cz22.at[c, k])}
                                  for c in sorted(POB) for k, (lab, uni, _) in CZ_IND.items()])
# la diferencia entre las cifras que se muestran, redondeadas a un decimal (R12): "de 53,0% a 62,3%" da 9,3 puntos y no 9,2
censos_provincias["cambio"] = (censos_provincias.valor_2022.map(r1) - censos_provincias.valor_2010.map(r1)).round(1)
# las tres diferencias más grandes de cada provincia, en puntos y sin importar el signo (que una suba sea buena o mala depende del indicador)
censos_provincias["orden"] = censos_provincias.groupby("codigo_indec").cambio.transform(lambda s: s.abs().rank(ascending=False, method="first")).astype(int)
_cz_pais = {k: [float((_cz10[f"{k}_2010"] * _cz10[peso]).sum() / _cz10[peso].sum()), censo_pais[k]] for k, (_, _, peso) in CZ_IND.items()}
censos_pais = pd.DataFrame([{"indicador": k, "nombre": CZ_IND[k][0], "unidad": CZ_IND[k][1], "valor_2010": v[0], "valor_2022": v[1], "cambio": round(r1(v[1]) - r1(v[0]), 1)}
                            for k, v in _cz_pais.items()])
_cz_pob = _cz10[["poblacion_2010", "poblacion_2022"]].assign(var=lambda t: (t.poblacion_2022 / t.poblacion_2010 - 1) * 100)
CZ_RES = {
    "pais": {k: [r1(v[0]), r1(v[1])] for k, v in _cz_pais.items()},
    "pob": [int(_cz_pob.poblacion_2010.sum()), int(_cz_pob.poblacion_2022.sum())],
    "pob_var": r1((_cz_pob.poblacion_2022.sum() / _cz_pob.poblacion_2010.sum() - 1) * 100),
    "pob_var_prov": {c: r1(v) for c, v in _cz_pob["var"].items()},
}
censo = censo[["codigo_indec", "territorio"] + CENSO_COLS]

# Internet fijo: accesos cada 100 hogares y velocidad media de bajada (ENACOM), ultimo trimestre
ALIAS = {"santiago del estero": "86", "tierra del fuego": "94"}
cod2 = lambda t: codigo(t) or ALIAS.get(norm(t))
ia = pd.read_csv(CRUDO / "enacom_internet_accesos.csv")
iv = pd.read_csv(CRUDO / "enacom_internet_velocidad.csv")
for t in (ia, iv):
    t["codigo_indec"] = t.provincia.map(cod2)
    assert t.codigo_indec.notna().all(), "Hay provincias de ENACOM sin codigo"
ult_ia = ia[["anio", "trimestre"]].drop_duplicates().sort_values(["anio", "trimestre"]).iloc[-1]
TRIM_ENACOM = f"{int(ult_ia.trimestre)}.º trimestre de {int(ult_ia.anio)}"
sel = lambda t: t[(t.anio == ult_ia.anio) & (t.trimestre == ult_ia.trimestre)].set_index("codigo_indec")
internet_fijo = pd.DataFrame({"codigo_indec": sorted(CORTO)}).query("codigo_indec != '00'")
internet_fijo = internet_fijo[internet_fijo.codigo_indec.isin(ia.codigo_indec)].copy()
internet_fijo["territorio"] = internet_fijo.codigo_indec.map(CORTO)
internet_fijo["accesos_100_hogares"] = internet_fijo.codigo_indec.map(sel(ia).accesos_cada_100_hogares)
internet_fijo["mbps"] = internet_fijo.codigo_indec.map(sel(iv).Mbps)

# Telefonía fija: accesos cada 100 hogares y cada 100 habitantes (ENACOM), por provincia en el último trimestre y del país desde 2014 (plan de
# mejora, sección 10, aprobada por el autor el 28 de octubre de 2026). Son líneas, no hogares: cuentan también las de comercios, gobierno y
# otros usos, así que una provincia puede pasar de 100 cada 100 hogares
tf_p = pd.read_csv(CRUDO / "enacom_telefonia_fija_provincias.csv")
tf_p["codigo_indec"] = tf_p.provincia.map(cod2)
assert tf_p.codigo_indec.notna().all(), "Hay provincias de ENACOM sin codigo en la telefonia fija"
tf_n = pd.read_csv(CRUDO / "enacom_telefonia_fija_pais.csv").sort_values(["anio", "trimestre"]).reset_index(drop=True)
_tf_u, _tf_0 = tf_n.iloc[-1], tf_n.iloc[0]
TF_ANIO, TF_TRIM, TF_INI = int(_tf_u.anio), int(_tf_u.trimestre), int(_tf_0.anio)
_tf_sel = lambda a, t: tf_p[(tf_p.anio == a) & (tf_p.trimestre == t)].set_index("codigo_indec")
_tf_ult, _tf_pri = _tf_sel(TF_ANIO, TF_TRIM), _tf_sel(TF_INI, int(_tf_0.trimestre))
assert len(_tf_ult) == 24 and len(_tf_pri) == 24, "faltan provincias en la telefonia fija"
telefonia_fija_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
telefonia_fija_provincias["accesos_100_hogares"] = telefonia_fija_provincias.codigo_indec.map(_tf_ult.accesos_100_hog)
telefonia_fija_provincias["accesos_100_habitantes"] = telefonia_fija_provincias.codigo_indec.map(_tf_ult.accesos_100_hab)
telefonia_fija_provincias[f"accesos_100_hogares_{TF_INI}"] = telefonia_fija_provincias.codigo_indec.map(_tf_pri.accesos_100_hog)
telefonia_fija_pais = pd.DataFrame({"periodo": [f"{t}T{a}" for a, t in zip(tf_n.anio, tf_n.trimestre)], "x": tf_n.anio + (tf_n.trimestre - 1) / 4,
                                    "accesos_100_hogares": tf_n.accesos_100_hog, "accesos_100_habitantes": tf_n.accesos_100_hab})
_tf_o = telefonia_fija_provincias.sort_values("accesos_100_hogares")
TF_RES = {
    "trim": f"{TF_TRIM}.º trimestre de {TF_ANIO}", "ini_trim": f"{int(_tf_0.trimestre)}.º trimestre de {TF_INI}", "ini": TF_INI,
    "pais": r1(_tf_u.accesos_100_hog), "pais_ini": r1(_tf_0.accesos_100_hog), "pais_hab": r1(_tf_u.accesos_100_hab),
    "pais_hab_ini": r1(_tf_0.accesos_100_hab),
    "top": [_tf_o.iloc[-1].territorio, r1(_tf_o.iloc[-1].accesos_100_hogares)], "top2": [_tf_o.iloc[-2].territorio, r1(_tf_o.iloc[-2].accesos_100_hogares)],
    "bajo": [_tf_o.iloc[0].territorio, r1(_tf_o.iloc[0].accesos_100_hogares)],
    "bajaron": int((telefonia_fija_provincias.accesos_100_hogares < telefonia_fija_provincias[f"accesos_100_hogares_{TF_INI}"]).sum()),
}
agregar(tf_p.assign(periodo=[f"{t}T{a}" for a, t in zip(tf_p.anio, tf_p.trimestre)], valor=tf_p.accesos_100_hog, territorio=tf_p.codigo_indec.map(CORTO)),
        "telefonia_fija_accesos_cada_100_hogares", "accesos cada 100 hogares", "ENACOM")
agregar(telefonia_fija_pais.assign(valor=telefonia_fija_pais.accesos_100_hogares, codigo_indec="00", territorio="Argentina"),
        "telefonia_fija_accesos_cada_100_hogares", "accesos cada 100 hogares", "ENACOM")

# TV paga (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): accesos de TV por suscripción (cable y fibra) cada 100 hogares
# por provincia en el último trimestre (ENACOM), y del país desde 2014 con la satelital, que el ENACOM no publica por provincia. Como la
# telefonía fija, son abonos, no hogares: cuentan también los de comercios y otros usos. Prefijo tvp_
tvp_p = pd.read_csv(CRUDO / "enacom_tv_provincias.csv")
tvp_p["codigo_indec"] = tvp_p.provincia.map(cod2)
assert tvp_p.codigo_indec.notna().all(), "Hay provincias de ENACOM sin codigo en la TV paga"
tvp_n = pd.read_csv(CRUDO / "enacom_tv_pais.csv").sort_values(["anio", "trimestre"]).reset_index(drop=True)
_tvp_u, _tvp_0 = tvp_n.iloc[-1], tvp_n.iloc[0]
TVP_ANIO, TVP_TRIM = int(_tvp_u.anio), int(_tvp_u.trimestre)
_tvp_ult = tvp_p[(tvp_p.anio == TVP_ANIO) & (tvp_p.trimestre == TVP_TRIM)].set_index("codigo_indec")
# el primer trimestre con las 24 jurisdicciones (el de comienzo de 2014 trae solo 16)
_tvp_n24 = tvp_p.groupby(["anio", "trimestre"]).codigo_indec.nunique()
_tvp_p0 = pd.Series(dict(zip(["anio", "trimestre"], _tvp_n24[_tvp_n24 == 24].index[0])))
# el país desde el mismo trimestre: antes faltan provincias y la serie salta de golpe
tvp_n = tvp_n[tvp_n.anio * 10 + tvp_n.trimestre >= _tvp_p0.anio * 10 + _tvp_p0.trimestre].reset_index(drop=True)
_tvp_0 = tvp_n.iloc[0]
_tvp_pri = tvp_p[(tvp_p.anio == _tvp_p0.anio) & (tvp_p.trimestre == _tvp_p0.trimestre)].set_index("codigo_indec")
assert len(_tvp_ult) == 24 and len(_tvp_pri) == 24, "faltan provincias en la TV paga"
TVP_INI = int(_tvp_p0.anio)
tv_paga_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
tv_paga_provincias["accesos_100_hogares"] = tv_paga_provincias.codigo_indec.map(_tvp_ult.tv_suscripcion_100hogares)
tv_paga_provincias["accesos_100_habitantes"] = tv_paga_provincias.codigo_indec.map(_tvp_ult.tv_suscripcion_100habitantes)
tv_paga_provincias[f"accesos_100_hogares_{TVP_INI}"] = tv_paga_provincias.codigo_indec.map(_tvp_pri.tv_suscripcion_100hogares)
tv_paga_pais = pd.DataFrame({"periodo": [f"{t}T{a}" for a, t in zip(tvp_n.anio, tvp_n.trimestre)], "x": tvp_n.anio + (tvp_n.trimestre - 1) / 4,
                             "suscripcion_100_hogares": tvp_n.tv_suscripcion_100_hogares, "satelital_100_hogares": tvp_n.tv_satelital_100_hogares})
_tvp_o = tv_paga_provincias.sort_values("accesos_100_hogares")
TVP_RES = {
    "trim": f"{TVP_TRIM}.º trimestre de {TVP_ANIO}", "ini_trim": f"{int(_tvp_0.trimestre)}.º trimestre de {int(_tvp_0.anio)}", "ini": int(_tvp_0.anio),
    "ini_prov_trim": f"{int(_tvp_p0.trimestre)}.º trimestre de {TVP_INI}", "ini_prov": TVP_INI,
    "pais": r1(_tvp_u.tv_suscripcion_100_hogares), "pais_ini": r1(_tvp_0.tv_suscripcion_100_hogares),
    "sat": r1(_tvp_u.tv_satelital_100_hogares), "sat_ini": r1(_tvp_0.tv_satelital_100_hogares),
    "top": [_tvp_o.iloc[-1].territorio, r1(_tvp_o.iloc[-1].accesos_100_hogares)], "top2": [_tvp_o.iloc[-2].territorio, r1(_tvp_o.iloc[-2].accesos_100_hogares)],
    "bajo": [_tvp_o.iloc[0].territorio, r1(_tvp_o.iloc[0].accesos_100_hogares)],
    "bajaron": int((tv_paga_provincias.accesos_100_hogares < tv_paga_provincias[f"accesos_100_hogares_{TVP_INI}"]).sum()),
}
agregar(tvp_p.assign(periodo=[f"{t}T{a}" for a, t in zip(tvp_p.anio, tvp_p.trimestre)], valor=tvp_p.tv_suscripcion_100hogares, territorio=tvp_p.codigo_indec.map(CORTO)),
        "tv_suscripcion_accesos_cada_100_hogares", "accesos cada 100 hogares", "ENACOM")
agregar(tv_paga_pais.assign(valor=tv_paga_pais.suscripcion_100_hogares, codigo_indec="00", territorio="Argentina"),
        "tv_suscripcion_accesos_cada_100_hogares", "accesos cada 100 hogares", "ENACOM")

# Exportaciones por provincia de origen, en dolares por habitante (INDEC, Origen Provincial de las Exportaciones).
# Planilla con una hoja por bloque de anios: provincias en filas y, por cada rubro (total, PP, MOA, MOI, CyE), una columna por anio.
# Las hojas de antes de 2017 nombran los rubros sin la sigla ("Productos primarios"): hasta el 2 de noviembre de 2026 solo se reconocía la
# sigla, y en esos años el total de cada provincia quedaba pisado por el último rubro (combustibles y energía)
RUBROS = {"Total": "millones_usd", "Productos primarios": "primarios", "origen agropecuario": "manufacturas_agro",
          "origen industrial": "manufacturas_industriales", "Combustibles y energ": "combustibles_energia"}
_filas_ex = []
_xe = pd.ExcelFile(CRUDO / "exportaciones_provincias.xls")
for hoja in _xe.sheet_names:
    t = _xe.parse(hoja, header=None)
    f_rub = t.index[t.apply(lambda r: r.astype(str).str.strip().eq("Total").any(), axis=1)][0]
    f_anio = f_rub + 2
    rubro = None
    cols = {}
    for j in range(2, t.shape[1]):
        h = str(t.iat[f_rub, j])
        rubro = next((v for k, v in RUBROS.items() if k in h), rubro) if h != "nan" else rubro
        m = re.match(r"(\d{4})", str(t.iat[f_anio, j]))
        if m and rubro:
            cols[(rubro, int(m.group(1)))] = j
    for i in range(f_anio + 1, len(t)):
        cod = codigo(str(t.iat[i, 1]).replace(", Antártida e Islas del Atlántico Sur", "")) if pd.notna(t.iat[i, 1]) else None
        es_total = str(t.iat[i, 1]).strip() == "Total"
        if not cod and not es_total:
            continue
        for (rub, anio), j in cols.items():
            v = pd.to_numeric(t.iat[i, j], errors="coerce")
            _filas_ex.append({"codigo_indec": "00" if es_total else cod, "anio": anio, "rubro": rub, "valor": 0.0 if pd.isna(v) else float(v)})
ex = pd.DataFrame(_filas_ex).drop_duplicates(["codigo_indec", "anio", "rubro"], keep="last")
ex = ex.pivot_table(index=["codigo_indec", "anio"], columns="rubro", values="valor").reset_index()
ANIO_EX = int(ex.anio.max())
assert ex[ex.anio == ANIO_EX].codigo_indec.nunique() == 25, "Faltan provincias en las exportaciones"
RUB_EX = ["primarios", "manufacturas_agro", "manufacturas_industriales", "combustibles_energia"]
exp_prov = ex[(ex.anio == ANIO_EX) & (ex.codigo_indec != "00")].copy()
exp_prov["territorio"] = exp_prov.codigo_indec.map(CORTO)
POB_EX = pob_anio(ANIO_EX, "exportaciones_provincias")
exp_prov["usd_por_habitante"] = exp_prov.millones_usd * 1e6 / exp_prov.codigo_indec.map(POB_EX)
exp_prov["rubro_principal"] = exp_prov[RUB_EX].idxmax(axis=1)
exp_prov = exp_prov[["codigo_indec", "territorio", "millones_usd", "usd_por_habitante", "rubro_principal"] + RUB_EX]
EXP_TOTAL = float(ex[(ex.anio == ANIO_EX) & (ex.codigo_indec == "00")].millones_usd.iloc[0])
d = exp_prov[["codigo_indec", "territorio", "usd_por_habitante"]].rename(columns={"usd_por_habitante": "valor"}); d["periodo"] = ANIO_EX
agregar(d, "exportaciones_usd_por_habitante", "dolares por habitante", "INDEC, Origen Provincial de las Exportaciones")

# Ultimo semestre publicado contra el mismo semestre del anio anterior (anexo del OPEX, ver opex_semestre() en 01_descargar.py).
# Los valores son provisorios. Si el anexo es de un anio ya completo en la serie anual, no agrega nada.
EX_SEM = None
if (CRUDO / "exportaciones_semestre.xls").exists():
    _xs = pd.ExcelFile(CRUDO / "exportaciones_semestre.xls")
    _hoja = next((h for h in _xs.sheet_names if h.lower().startswith("region-prov") and "semestre" in h.lower()), None)
    if _hoja:
        t = _xs.parse(_hoja, header=None)
        f_anio = t.index[t.apply(lambda r: r.astype(str).str.match(r"^20\d\d").sum() >= 3, axis=1)][0]
        anios = {j: int(str(t.iat[f_anio, j])[:4]) for j in range(2, t.shape[1]) if re.match(r"^20\d\d", str(t.iat[f_anio, j]))}
        u = max(anios.values())
        ju, ja = [j for j, a in anios.items() if a == u][0], [j for j, a in anios.items() if a == u - 1][0]
        filas = []
        for i in range(f_anio + 1, len(t)):
            nom = str(t.iat[i, 1]).strip()
            cod = "00" if nom == "Total general" else (codigo(nom.replace(", Antártida e Islas del Atlántico Sur", "")) if nom != "nan" else None)
            if cod:
                filas.append({"codigo_indec": cod, "actual": float(t.iat[i, ju]), "anterior": float(t.iat[i, ja])})
        sem = pd.DataFrame(filas).drop_duplicates("codigo_indec")
        sem["var"] = (sem.actual / sem.anterior - 1) * 100
        if u > ANIO_EX and sem.codigo_indec.nunique() == 25:
            _p = sem[sem.codigo_indec == "00"].iloc[0]
            _pr = sem[sem.codigo_indec != "00"].assign(territorio=lambda x: x.codigo_indec.map(CORTO))
            _sube = int((_pr["var"] > 0).sum())
            _t, _b = _pr.sort_values("var").iloc[-1], _pr.sort_values("var").iloc[0]
            EX_SEM = {"anio": u, "total": round(_p.actual), "var": r1(_p["var"]), "suben": _sube,
                      "top": _t.territorio, "top_v": r1(_t["var"]), "low": _b.territorio, "low_v": r1(_b["var"])}
            exp_prov = exp_prov.merge(sem[["codigo_indec", "actual", "var"]].rename(columns={
                "actual": f"millones_usd_1er_semestre_{u}", "var": f"variacion_1er_semestre_{u}_vs_{u - 1}"}), on="codigo_indec", how="left")


# ---------------------------------------------------------------- sector externo (etapa 41)
# Pedido del autor del 11 de octubre de 2026: una categoría "Sector externo" en Trabajo y economía. Del anexo del Origen Provincial de las
# Exportaciones (el último semestre publicado, ver opex_semestre() en 01_descargar.py) salen adónde exporta cada provincia (zonas económicas y
# países seleccionados, en grupos que no se superponen: las zonas del INDEC incluyen a sus países) y los complejos exportadores del país.
# Los valores del último año son provisorios.
SE_DEST = [("brasil", "Brasil", ["Brasil"]), ("chile", "Chile", ["Chile"]), ("china", "China", ["China"]), ("eeuu", "Estados Unidos", ["Estados Unidos"]),
           ("ue", "Unión Europea", ["Unión Europea"]), ("india", "India", ["India"]), ("vietnam", "Vietnam", ["Viet Nam"]), ("peru", "Perú", ["Perú"]),
           ("uruguay", "Uruguay", ["Uruguay"]), ("paraguay", "Paraguay", ["Paraguay"]), ("tailandia", "Tailandia", ["Tailandia"]),
           ("malasia", "Malasia", ["Malasia"]), ("indonesia", "Indonesia", ["Indonesia"]),
           ("resto_mercosur", "Resto del Mercosur", ["Mercosur", "-Brasil", "-Paraguay", "-Uruguay"]),
           ("resto_aladi", "Resto de América Latina", ["Resto de ALADI", "-Chile", "-Perú"]),
           ("mexico_canada", "México y Canadá", ["USMCA", "-Estados Unidos"]),
           ("resto_asean", "Resto del Sudeste Asiático", ["ASEAN", "-Indonesia", "-Malasia", "-Tailandia", "-Viet Nam"]),
           ("medio_oriente", "Medio Oriente", ["Medio Oriente"]), ("magreb_egipto", "Magreb y Egipto", ["Magreb y Egipto"]),
           ("africa_sur", "África austral (SACU)", ["SACU"]), ("oceania", "Oceanía", ["Oceania"]), ("resto_mundo", "Resto del mundo", ["Resto del mundo"])]
se_destinos, se_complejos, SE_RES = None, None, {}
if (CRUDO / "exportaciones_semestre.xls").exists():
    _sx = pd.ExcelFile(CRUDO / "exportaciones_semestre.xls")

    def se_periodo(titulo):  # "Primer semestre de 2026" o "Año 2025" en el título del cuadro
        m = re.search(r"(primer|segundo) semestre de (\d{4})", titulo, re.I)
        if m:
            return f"{m.group(1).lower()} semestre de {m.group(2)}", int(m.group(2))
        m = re.search(r"año (\d{4})", titulo, re.I)
        return (f"{m.group(1)}", int(m.group(1))) if m else (None, None)

    def se_zonas(hoja):
        t = _sx.parse(hoja, header=None)
        fc = t.index[t.apply(lambda r: r.astype(str).str.strip().eq("Brasil").any(), axis=1)][0]
        cab = [re.sub(r"\s*\(\d\)\s*$", "", str(v)).strip() for v in t.iloc[fc]]
        filas = []
        for i in range(fc + 1, len(t)):
            nom = str(t.iat[i, 1]).strip()
            cod = "00" if nom == "Total" else (codigo(nom.replace(", Antártida e Islas del Atlántico Sur", "")) if nom != "nan" else None)
            if not cod:
                continue
            # "-" es cero y "s" es secreto estadístico: un destino que depende de una celda con secreto queda sin dato, y lo que no se
            # puede asignar a ningún destino va a "reservado"
            val = {}
            for j, c in enumerate(cab[2:], start=2):
                x = str(t.iat[i, j]).strip()
                val[c] = None if x == "s" else 0.0 if x in ("-", "nan", "") else float(x)
            fila = {"codigo_indec": cod, "total": val["Total"]}
            for k, _, partes in SE_DEST:
                xs = [val[p.lstrip("-")] for p in partes]
                fila[k] = None if any(x is None for x in xs) else sum(-x if p.startswith("-") else x for p, x in zip(partes, xs))
            fila["reservado"] = max(0.0, fila["total"] - sum(fila[k] or 0 for k, _, _ in SE_DEST))
            filas.append(fila)
        d = pd.DataFrame(filas).drop_duplicates("codigo_indec")
        assert (d[[k for k, _, _ in SE_DEST]].fillna(0).sum(axis=1) + d.reservado - d.total).abs().max() < .5, f"los destinos de {hoja} no suman el total"
        assert d.set_index("codigo_indec").reservado.get("00", 1) < .5, f"el total del país de {hoja} tiene destinos con secreto estadístico"
        assert d.codigo_indec.nunique() == 25, f"faltan provincias en {hoja}"
        return d, se_periodo(str(t.iat[0, 0]))

    _sz = sorted((int(m.group(1)), h) for h in _sx.sheet_names for m in [re.match(r"OP-Zonas (\d{4})$", h.strip())] if m)
    if len(_sz) >= 2:
        (_szd, (_szp, _sza)), (_szd0, _) = se_zonas(_sz[-1][1]), se_zonas(_sz[-2][1])
        _szl = _szd.melt(id_vars=["codigo_indec", "total"], var_name="destino", value_name="millones_usd")
        _szl0 = _szd0.melt(id_vars=["codigo_indec", "total"], var_name="destino", value_name="millones_usd_anterior").drop(columns="total")
        se_destinos = _szl.merge(_szl0, on=["codigo_indec", "destino"], how="left")
        se_destinos["pct"] = se_destinos.millones_usd / se_destinos.total * 100
        se_destinos["destino_nombre"] = se_destinos.destino.map({**{k: n for k, n, _ in SE_DEST}, "reservado": "Sin detalle por secreto estadístico"})
        se_destinos["territorio"] = se_destinos.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
        se_destinos = se_destinos[["codigo_indec", "territorio", "destino", "destino_nombre", "millones_usd", "pct", "millones_usd_anterior"]].round(4)
        # los países y zonas principales del país, sin los "resto" que juntan varios países
        _sdp = se_destinos[(se_destinos.codigo_indec == "00") & ~se_destinos.destino.str.startswith("resto") & (se_destinos.destino != "reservado")]
        _sdp = _sdp.sort_values("millones_usd", ascending=False)
        # la primera provincia de destino para cada país principal
        SE_RES["destinos"] = {"periodo": _szp, "anio": _sza, "total": round(float(_szd.set_index("codigo_indec").total["00"])),
                              "top": [{"k": r.destino, "n": r.destino_nombre, "v": round(r.millones_usd), "pct": r1(r.pct),
                                       "var": r1(float((r.millones_usd / r.millones_usd_anterior - 1) * 100)) if r.millones_usd_anterior > 0 else None}
                                      for r in _sdp.head(6).itertuples()],
                              # cuántas provincias tienen a cada país como primer destino (sin las zonas que agrupan varios países)
                              "primero": se_destinos[(se_destinos.codigo_indec != "00") & ~se_destinos.destino.str.startswith("resto") & (se_destinos.destino != "reservado")]
                                  .sort_values("millones_usd").groupby("codigo_indec").tail(1).destino_nombre.value_counts().head(4).to_dict()}

    # complejos exportadores (cuadro 5 del anexo): los sectores y complejos del primer nivel, con sus partes para el cuadro del gráfico.
    # El anexo no marca el nivel: un "Sector" agrupa los complejos que lo siguen hasta sumar su valor, y un complejo, las partes que no
    # se llaman "Complejo" (petróleo, gas, vehículos). Se controla que el primer nivel sume el total.
    _sc = next((h for h in _sx.sheet_names if h.strip().lower() == "cuadro5"), None)
    if _sc:
        t = _sx.parse(_sc, header=None)
        _scp, _sca = se_periodo(str(t.iat[0, 0]))
        _sct = t.index[t.iloc[:, 0].astype(str).str.strip().eq("Total de exportaciones")][0]
        _total = float(t.iat[_sct, 1])
        items, padre, resto = [], None, 0.0
        for i in range(_sct + 1, len(t)):
            nom, v = str(t.iat[i, 0]).strip(), pd.to_numeric(t.iat[i, 1], errors="coerce")
            if nom in ("nan", "Principales complejos") or pd.isna(v):
                continue
            var = pd.to_numeric(t.iat[i, 2], errors="coerce")
            fila = {"complejo": nom, "millones_usd": float(v), "variacion": None if pd.isna(var) else float(var), "pct": float(v) / _total * 100}
            hijo = (padre is not None and resto > padre["millones_usd"] * .005 and v <= resto + .5
                    and not nom.startswith("Sector ") and not nom.startswith("Resto de exportaciones")
                    and (padre["complejo"].startswith("Sector ") or not nom.startswith("Complejo")))
            if hijo:
                padre["partes"].append(fila)
                resto -= float(v)
            else:
                padre, resto = {**fila, "partes": []}, float(v)
                items.append(padre)
        assert abs(sum(x["millones_usd"] for x in items) / _total - 1) < .005, "los complejos exportadores no suman el total"
        se_complejos = pd.DataFrame([{**{k: v for k, v in x.items() if k != "partes"}, "nivel": 1, "grupo": x["complejo"]} for x in items] +
                                    [{**p, "nivel": 2, "grupo": x["complejo"]} for x in items for p in x["partes"]]).round(4)
        _scs = [x for x in items if not x["complejo"].startswith("Resto")]
        _scs = sorted(_scs, key=lambda x: -x["millones_usd"])
        SE_RES["complejos"] = {"periodo": _scp, "anio": _sca, "total": round(_total), "n": len(_scs),
                               "top": [{"n": x["complejo"], "v": round(x["millones_usd"]), "pct": r1(x["pct"]), "var": r1(x["variacion"]) if x["variacion"] is not None else None} for x in _scs[:5]],
                               "crece": max(({"n": p["complejo"], "var": r1(p["variacion"]), "v": round(p["millones_usd"])} for x in items for p in [x] + x["partes"]
                                             if p["variacion"] is not None and p["millones_usd"] >= 500), key=lambda z: z["var"])}

# exportaciones del país por gran rubro y por año, en millones de dólares (intercambio comercial argentino del INDEC, vía la API de Series de
# Tiempo, el mismo archivo que usa el artículo del dólar y las exportaciones): los años completos y, aparte, lo que va del año en curso
_se_r = pd.read_csv(CRUDO / "exportaciones_rubros.csv")
_se_r.columns = ["t", "total", "primarios", "moa", "moi", "combustibles"]
_se_r["t"] = pd.to_datetime(_se_r.t)
_se_r = _se_r.dropna()
_se_ra = _se_r.groupby(_se_r.t.dt.year).agg(meses=("total", "size"), **{k: (k, "sum") for k in ("total", "primarios", "moa", "moi", "combustibles")})
se_rubros = _se_ra[_se_ra.meses == 12].drop(columns="meses").rename_axis("anio").reset_index().round(1)
_se_ult = _se_r.t.max()
_se_ytd = _se_r[_se_r.t.dt.year == _se_ult.year]
_se_ytd0 = _se_r[(_se_r.t.dt.year == _se_ult.year - 1) & (_se_r.t.dt.month <= _se_ult.month)]
_se_u = se_rubros.iloc[-1]
SE_RES["rubros"] = {"desde": int(se_rubros.anio.min()), "anio": int(_se_u.anio), "total": round(float(_se_u.total)),
                    "pct": {k: r1(float(_se_u[k] / _se_u.total * 100)) for k in ("primarios", "moa", "moi", "combustibles")},
                    "max_anio": int(se_rubros.loc[se_rubros.total.idxmax(), "anio"]), "max": round(float(se_rubros.total.max())),
                    "comb_ini": r1(float(se_rubros.combustibles.iloc[0] / se_rubros.total.iloc[0] * 100)),
                    "ytd_mes": int(_se_ult.month), "ytd_anio": int(_se_ult.year), "ytd": round(float(_se_ytd.total.sum())),
                    "ytd_var": r1(float((_se_ytd.total.sum() / _se_ytd0.total.sum() - 1) * 100)) if len(_se_ytd) < 12 else None}
# la parte de cada rubro en lo que exporta cada provincia, el último año completo del OPEX (tabla de las exportaciones por provincia)
_sep = ex[(ex.anio == ANIO_EX) & (ex.codigo_indec == "00")].iloc[0]
SE_RES["provincias"] = {"anio": ANIO_EX, "rubros_pais": {k: r1(float(_sep[k] / _sep.millones_usd * 100)) for k in RUB_EX},
                        "principal": exp_prov.rubro_principal.value_counts().to_dict(),
                        "top3_pct": r1(float(exp_prov.nlargest(3, "millones_usd").millones_usd.sum() / EXP_TOTAL * 100)),
                        "top3": exp_prov.nlargest(3, "millones_usd").territorio.tolist()}
# claves sueltas para las descripciones de las fichas en la plantilla ({{externo.rubros_anio}}), que no leen listas
SE_RES.update({"rubros_desde": SE_RES["rubros"]["desde"], "rubros_anio": SE_RES["rubros"]["anio"], "provincias_anio": ANIO_EX,
               **({"destinos_periodo": SE_RES["destinos"]["periodo"]} if "destinos" in SE_RES else {}),
               **({"complejos_periodo": SE_RES["complejos"]["periodo"]} if "complejos" in SE_RES else {})})


# Sector externo, segunda parte (etapa 41), con la descarga nueva (01_descargar.py: series_sector_externo, ica_cuadros y bcra_monetarias).
# Intercambio comercial e importaciones por uso económico: series mensuales del INDEC en la API de Series de Tiempo, desde 1992, en millones
# de dólares (exportaciones FOB, importaciones CIF). Se controla que los usos sumen el total de cada año.
ICE_ID = {"exportaciones": "74.3_IET_0_M_16", "importaciones": "74.3_IIT_0_M_25", "saldo": "74.3_ISC_0_M_19"}
ICE_USOS = [("intermedios", "Bienes intermedios", "74.3_IIBI_0_M_36"), ("piezas", "Piezas y accesorios para bienes de capital", "74.3_IIPABC_0_M_50"),
            ("capital", "Bienes de capital", "74.3_IIBCA_0_M_32"), ("consumo", "Bienes de consumo", "74.3_IIBCO_0_M_32"),
            ("combustibles", "Combustibles y lubricantes", "74.3_IICL_0_M_42"), ("vehiculos", "Vehículos de pasajeros", "74.3_IIVAP_0_M_49"),
            ("resto", "Resto", "74.3_IIR_0_M_23")]
balanza_comercial, importaciones_usos, importaciones_origen, cuenta_corriente, reservas_bcra, reservas_factores, bcra_variables, bcra_variables_lista, reservas_netas = (None,) * 9
if (CRUDO / "series_sector_externo_M.csv").exists():
    _ice = pd.read_csv(CRUDO / "series_sector_externo_M.csv")
    _ice_c = list(ICE_ID.values()) + [i for _, _, i in ICE_USOS]
    assert set(_ice_c) <= set(_ice.columns), f"faltan series del intercambio comercial: {sorted(set(_ice_c) - set(_ice.columns))}"
    _ice = _ice[["indice_tiempo"] + _ice_c].rename(columns={**{v: k for k, v in ICE_ID.items()}, **{i: k for k, _, i in ICE_USOS}})
    _ice["t"] = pd.to_datetime(_ice.indice_tiempo)
    # solo los meses con todo: con un uso vacío, el año no sumaría las importaciones (y queda incompleto, fuera del gráfico)
    _ice = _ice.dropna(subset=["exportaciones", "importaciones", "saldo"] + [k for k, _, _ in ICE_USOS]).sort_values("t")
    _ice_a = _ice.groupby(_ice.t.dt.year).agg(meses=("exportaciones", "size"), **{k: (k, "sum") for k in ["exportaciones", "importaciones", "saldo"] + [k for k, _, _ in ICE_USOS]})
    _ice_a = _ice_a[_ice_a.meses == 12].drop(columns="meses").rename_axis("anio").reset_index()
    assert len(_ice_a) >= 20, f"el intercambio comercial tiene {len(_ice_a)} años completos (la planilla de la API de Series de Tiempo vino incompleta)"
    _ice_dif = (_ice_a[[k for k, _, _ in ICE_USOS]].sum(axis=1) / _ice_a.importaciones - 1).abs()
    assert (_ice_dif < .005).all(), f"los usos no suman las importaciones en {list(_ice_a.anio[_ice_dif >= .005])}"
    balanza_comercial = _ice_a[["anio", "exportaciones", "importaciones", "saldo"]].round(1)
    importaciones_usos = _ice_a[["anio"] + [k for k, _, _ in ICE_USOS]].round(1)
    _ice_u = _ice.t.max()
    _ice_y, _ice_y0 = _ice[_ice.t.dt.year == _ice_u.year], _ice[(_ice.t.dt.year == _ice_u.year - 1) & (_ice.t.dt.month <= _ice_u.month)]
    _ice_ua = _ice_a.iloc[-1]
    _ice_s = _ice_a.set_index("anio").saldo
    SE_RES["balanza"] = {"desde": int(_ice_a.anio.min()), "anio": int(_ice_ua.anio), "expo": round(float(_ice_ua.exportaciones)), "impo": round(float(_ice_ua.importaciones)),
                         "saldo": round(float(_ice_ua.saldo)), "deficit_anios": [int(a) for a in _ice_s[_ice_s < 0].index],
                         "saldo_max_anio": int(_ice_s.idxmax()), "saldo_max": round(float(_ice_s.max())),
                         "ytd_mes": int(_ice_u.month), "ytd_anio": int(_ice_u.year), "ytd_saldo": round(float(_ice_y.saldo.sum())),
                         "ytd_saldo_ant": round(float(_ice_y0.saldo.sum())), "ytd_expo": round(float(_ice_y.exportaciones.sum())),
                         "ytd_impo": round(float(_ice_y.importaciones.sum())),
                         "ytd_expo_var": r1(float((_ice_y.exportaciones.sum() / _ice_y0.exportaciones.sum() - 1) * 100)),
                         "ytd_impo_var": r1(float((_ice_y.importaciones.sum() / _ice_y0.importaciones.sum() - 1) * 100))}
    _ice_p = {k: r1(float(_ice_ua[k] / _ice_ua.importaciones * 100)) for k, _, _ in ICE_USOS}
    SE_RES["importaciones"] = {"desde": int(_ice_a.anio.min()), "anio": int(_ice_ua.anio), "total": round(float(_ice_ua.importaciones)), "pct": _ice_p,
                               "usos": [{"k": k, "lab": lab} for k, lab, _ in ICE_USOS],
                               "comb_max_anio": int(_ice_a.set_index("anio").combustibles.idxmax()), "comb_max": round(float(_ice_a.combustibles.max())),
                               "consumo_var": r1(float((_ice_ua.consumo / _ice_a.iloc[-2].consumo - 1) * 100)),
                               "vehiculos_var": r1(float((_ice_ua.vehiculos / _ice_a.iloc[-2].vehiculos - 1) * 100))}
    for _ice_k, _ice_v in (("exportaciones", "exportaciones_bienes_usd"), ("importaciones", "importaciones_bienes_usd"), ("saldo", "saldo_comercial_usd")):
        agregar(_ice.assign(codigo_indec="00", territorio="Argentina", periodo=_ice.t.dt.strftime("%Y-%m"), valor=_ice[_ice_k])[["codigo_indec", "territorio", "periodo", "valor"]],
                _ice_v, "millones de dolares", "INDEC, intercambio comercial argentino")

# Importaciones por zona económica y país de origen en lo que va del año, contra los mismos meses del año anterior (cuadro 37 del anexo del
# intercambio comercial). Como en los destinos de las exportaciones, las zonas se separan en grupos que no se superponen.
ICE_ORIG = [("brasil", "Brasil", ["Brasil"]), ("china", "China", ["China"]), ("eeuu", "Estados Unidos", ["Estados Unidos"]),
            ("paraguay", "Paraguay", ["Paraguay"]), ("alemania", "Alemania", ["Alemania"]), ("italia", "Italia", ["Italia"]),
            ("tailandia", "Tailandia", ["Tailandia"]), ("india", "India", ["India"]), ("espana", "España", ["España"]), ("vietnam", "Vietnam", ["Viet Nam"]),
            ("chile", "Chile", ["Chile"]), ("uruguay", "Uruguay", ["Uruguay"]), ("paises_bajos", "Países Bajos", ["Países Bajos"]),
            ("indonesia", "Indonesia", ["Indonesia"]), ("peru", "Perú", ["Perú"]), ("malasia", "Malasia", ["Malasia"]),
            ("resto_ue", "Resto de la Unión Europea", ["Unión Europea", "-Alemania", "-España", "-Italia", "-Países Bajos"]),
            ("mexico_canada", "México y Canadá", ["USMCA", "-Estados Unidos"]),
            ("resto_mercosur", "Resto del Mercosur", ["Mercosur", "-Brasil", "-Paraguay", "-Uruguay"]),
            ("resto_aladi", "Resto de América Latina", ["Resto de ALADI", "-Chile", "-Perú"]),
            ("resto_asean", "Resto del Sudeste Asiático", ["ASEAN", "-Indonesia", "-Malasia", "-Tailandia", "-Viet Nam"]),
            ("medio_oriente", "Medio Oriente", ["Medio Oriente"]), ("magreb_egipto", "Magreb y Egipto", ["Magreb y Egipto"]),
            ("africa_sur", "África austral (SACU)", ["SACU"]), ("oceania", "Oceanía", ["Oceanía"]), ("resto_mundo", "Resto del mundo", ["Resto del mundo"])]
if (CRUDO / "indec_ica_cuadros.xls").exists():
    # el cuadro se busca por su título: el número cambió (el 37 hasta octubre de 2026, el 30 desde el informe del 19 de noviembre de 2026)
    _ico_x = pd.read_excel(CRUDO / "indec_ica_cuadros.xls", sheet_name=None, header=None)
    _ico_h = [h for h, d in _ico_x.items() if re.match(r"Cuadro \d+\. Importaciones por usos económicos, según zonas económicas y países seleccionados\. Acumulado hasta",
                                                     str(d.iat[0, 0]) if d.size else "")]
    assert len(_ico_h) == 1, f"no se encontró un solo cuadro de importaciones acumuladas por país en el intercambio comercial: {_ico_h}"
    _ico = _ico_x[_ico_h[0]]
    _ico_t = str(_ico.iat[0, 0])
    _ico_m = re.search(r"Acumulado hasta (\w+) de (\d{4})", _ico_t)
    assert _ico_m, "cambió el título del cuadro de importaciones acumuladas por país del intercambio comercial"
    _ico_f = _ico.index[_ico.iloc[:, 0].astype(str).str.strip().eq("Total")][0]
    _ico_v = {}
    for i in range(_ico_f, len(_ico)):
        n = str(_ico.iat[i, 0]).strip()
        if n in ("nan", ""):
            break
        _ico_v[n] = (float(_ico.iat[i, 1]), float(_ico.iat[i, 2]))
    _ico_tot = _ico_v.pop("Total")
    _ico_r = []
    for k, n, partes in ICE_ORIG:
        act = sum(-_ico_v[p[1:]][0] if p.startswith("-") else _ico_v[p][0] for p in partes)
        ant = sum(-_ico_v[p[1:]][1] if p.startswith("-") else _ico_v[p][1] for p in partes)
        _ico_r.append({"origen": k, "origen_nombre": n, "millones_usd": act, "millones_usd_anterior": ant})
    importaciones_origen = pd.DataFrame(_ico_r)
    assert abs(importaciones_origen.millones_usd.sum() / _ico_tot[0] - 1) < .005, "los orígenes de las importaciones no suman el total"
    importaciones_origen["pct"] = importaciones_origen.millones_usd / _ico_tot[0] * 100
    importaciones_origen["variacion"] = (importaciones_origen.millones_usd / importaciones_origen.millones_usd_anterior - 1) * 100
    importaciones_origen = importaciones_origen.round(4)
    _ico_n = importaciones_origen[~importaciones_origen.origen.str.startswith("resto")].sort_values("millones_usd", ascending=False)
    SE_RES["origen"] = {"periodo": f"enero a {_ico_m.group(1).lower()} de {_ico_m.group(2)}" if _ico_m.group(1).lower() != "enero" else f"enero de {_ico_m.group(2)}",
                        "anio": int(_ico_m.group(2)), "total": round(_ico_tot[0]), "var": r1((_ico_tot[0] / _ico_tot[1] - 1) * 100),
                        "top": [{"k": r.origen, "n": r.origen_nombre, "v": round(r.millones_usd), "pct": r1(r.pct), "var": r1(r.variacion)} for r in _ico_n.head(5).itertuples()]}

# Cuenta corriente del balance de pagos (INDEC, sexto manual del FMI), trimestral desde 2006, en millones de dólares: el saldo de bienes, de
# servicios, del ingreso primario (rentas de la inversión, como intereses y utilidades, y remuneración de empleados) y del ingreso secundario
# (transferencias). El total de la cuenta corriente se calcula sumando las partes, que llegan completas: el total que publica la API tiene
# trimestres vacíos, y donde está coincide con la suma.
BDP_ID = {"bienes": "160.2_CTA_CORNES_0_T_46", "servicios": "160.2_CTA_CORIOS_0_T_49", "rentas": "160.2_CTA_CORION_0_T_58",
          "remuneraciones": "160.2_CTA_CORDOS_0_T_49", "secundario": "160.2_CTA_CORIOS_0_T_37", "total_api": "160.2_TL_CUENNTE_0_T_22"}
if (CRUDO / "series_sector_externo_Q.csv").exists():
    _bdp = pd.read_csv(CRUDO / "series_sector_externo_Q.csv")
    assert set(BDP_ID.values()) <= set(_bdp.columns), "faltan series del balance de pagos"
    _bdp = _bdp[["indice_tiempo"] + list(BDP_ID.values())].rename(columns={v: k for k, v in BDP_ID.items()})
    _bdp["t"] = pd.to_datetime(_bdp.indice_tiempo)
    _bdp = _bdp.sort_values("t").dropna(subset=["bienes", "servicios", "rentas", "remuneraciones", "secundario"])
    _bdp["primario"] = _bdp.rentas + _bdp.remuneraciones
    _bdp["cuenta_corriente"] = _bdp.bienes + _bdp.servicios + _bdp.primario + _bdp.secundario
    _bdp_chk = _bdp.dropna(subset=["total_api"])
    assert ((_bdp_chk.cuenta_corriente - _bdp_chk.total_api).abs() < 2).all(), "la cuenta corriente no coincide con la suma de sus partes"
    _bdp_a = _bdp.groupby(_bdp.t.dt.year).agg(trimestres=("bienes", "size"), **{k: (k, "sum") for k in ("bienes", "servicios", "primario", "secundario", "cuenta_corriente")})
    cuenta_corriente = _bdp_a[_bdp_a.trimestres == 4].drop(columns="trimestres").rename_axis("anio").reset_index().round(1)
    _bdp_u = cuenta_corriente.iloc[-1]
    _bdp_cc = cuenta_corriente.set_index("anio").cuenta_corriente
    _bdp_q = _bdp.iloc[-1]
    SE_RES["cuenta_corriente"] = {"desde": int(cuenta_corriente.anio.min()), "anio": int(_bdp_u.anio), "total": round(float(_bdp_u.cuenta_corriente)),
                                  **{k: round(float(_bdp_u[k])) for k in ("bienes", "servicios", "primario", "secundario")},
                                  "superavit_anios": [int(a) for a in _bdp_cc[_bdp_cc > 0].index], "rentas": round(float(_bdp[_bdp.t.dt.year == _bdp_u.anio].rentas.sum())),
                                  "trim": f"{_bdp_q.t.quarter}T{_bdp_q.t.year}", "trim_total": round(float(_bdp_q.cuenta_corriente))}
    agregar(_bdp.assign(codigo_indec="00", territorio="Argentina", periodo=_bdp.t.map(lambda x: f"{x.quarter}T{x.year}"), valor=_bdp.cuenta_corriente)[
        ["codigo_indec", "territorio", "periodo", "valor"]], "cuenta_corriente_usd", "millones de dolares", "INDEC, balance de pagos")

# Reservas internacionales y demás variables de la API de Estadísticas Monetarias del BCRA. Las reservas, de cada día desde 1996: para el
# gráfico, el último dato de cada mes. Los factores que las mueven (compras de divisas, organismos internacionales, otras operaciones del sector
# público, efectivo mínimo y otras), por año desde 2003 y lo que va del año en curso. Las demás variables principales, con el último dato de
# cada mes, van a una tabla larga para el selector de la ficha.
BCR_FACT = [(78, "compras", "Compras de divisas"), (79, "organismos", "Organismos internacionales"), (80, "sector_publico", "Otras operaciones del sector público"),
            (81, "efectivo_minimo", "Efectivo mínimo de los bancos"), (82, "otras", "Otras operaciones")]
BCR_RESERVAS = {1, 74, 77, 78, 79, 80, 81, 82, 1226, 1244, 1245, 1605}
# Grupo, nombre corto y tipo de cada variable principal para el selector, y la unidad si la de la API no alcanza. El tipo dice cómo se muestra y
# cómo se deflacta (más abajo, después del IPC): dolar (pesos por dólar), tna y tea (tasas nominales o efectivas anuales), var (variación
# interanual), rem (inflación esperada), millones (de pesos), indice y pesos (unidades que se actualizan) y acum. Las tres tasas para juicios
# (43, 1197 y 1198, acum) no son tasas anuales: son valores acumulados desde el comienzo de cada serie (en 2026 pasan de 27.000%). La inflación mensual e
# interanual (27 y 28) es la del INDEC y no se repite: toda la inflación del sitio sale de sus archivos. Una variable principal nueva que no
# esté acá entra con el nombre de la API en "Otras variables".
BCR_SEL = {4: ("Tipo de cambio", "Dólar minorista, promedio vendedor", "dolar"), 5: ("Tipo de cambio", "Dólar mayorista de referencia (A3500)", "dolar"),
           1187: ("Tipo de cambio", "Banda cambiaria, límite inferior", "dolar"), 1188: ("Tipo de cambio", "Banda cambiaria, límite superior", "dolar"),
           12: ("Tasas de interés", "Plazo fijo a 30 días", "tna"), 1193: ("Tasas de interés", "Plazo fijo en dólares", "tasa_usd"), 7: ("Tasas de interés", "BADLAR de bancos privados, nominal anual", "tna"),
           35: ("Tasas de interés", "BADLAR de bancos privados, efectiva anual", "tea"), 44: ("Tasas de interés", "TAMAR de bancos privados, nominal anual", "tna"),
           45: ("Tasas de interés", "TAMAR de bancos privados, efectiva anual", "tea"), 8: ("Tasas de interés", "TM20 de bancos privados", "tna"),
           11: ("Tasas de interés", "Préstamos entre bancos privados (BAIBAR)", "tna"), 13: ("Tasas de interés", "Adelantos en cuenta corriente", "tna"),
           14: ("Tasas de interés", "Préstamos personales", "tna"),
           15: ("Dinero", "Base monetaria", "millones"), 16: ("Dinero", "Circulación monetaria", "millones"),
           17: ("Dinero", "Billetes y monedas en poder del público", "millones"), 18: ("Dinero", "Efectivo en los bancos", "millones"),
           19: ("Dinero", "Cuentas corrientes de los bancos en el BCRA", "millones"), 25: ("Dinero", "M2 privado, variación interanual", "var"),
           21: ("Depósitos y préstamos", "Depósitos en los bancos", "millones"), 22: ("Depósitos y préstamos", "Depósitos en cuenta corriente", "millones"),
           23: ("Depósitos y préstamos", "Depósitos en caja de ahorro", "millones"), 24: ("Depósitos y préstamos", "Depósitos a plazo", "millones"),
           26: ("Depósitos y préstamos", "Préstamos al sector privado", "millones"),
           1350: ("Préstamos por tipo", "Personales en pesos", "millones"), 1351: ("Préstamos por tipo", "Tarjetas de crédito en pesos", "millones"),
           1348: ("Préstamos por tipo", "Hipotecarios en pesos", "millones"), 1349: ("Préstamos por tipo", "Prendarios en pesos", "millones"),
           1343: ("Préstamos por tipo", "Adelantos en cuenta corriente en pesos", "millones"), 1345: ("Préstamos por tipo", "Documentos a sola firma en pesos", "millones"),
           1564: ("Dólares en los bancos", "Depósitos en dólares del sector privado", "usd"), 1569: ("Dólares en los bancos", "Cajas de ahorro en dólares del sector privado", "usd"),
           1571: ("Dólares en los bancos", "Plazos fijos en dólares del sector privado", "usd"), 1356: ("Dólares en los bancos", "Préstamos en dólares al sector privado", "usd"),
           1606: ("Dinero, serie histórica", "Base monetaria, serie histórica", "millones"), 1612: ("Dinero, serie histórica", "M1 en pesos (efectivo y cuentas a la vista)", "millones"),
           1618: ("Dinero, serie histórica", "M2 en pesos (M1 y cajas de ahorro)", "millones"), 1624: ("Dinero, serie histórica", "M3 en pesos (todos los depósitos y el efectivo)", "millones"),
           1623: ("Dinero, serie histórica", "M3 en pesos y en moneda extranjera", "millones"),
           9001: ("Dinero, serie histórica", "Parte del M3 en moneda extranjera", "pct", "% del M3 total"),
           29: ("Precios", "Inflación esperada para los próximos 12 meses (REM)", "rem"),
           30: ("Índices de actualización", "CER (coeficiente de estabilización de referencia)", "indice"), 31: ("Índices de actualización", "UVA (unidad de valor adquisitivo)", "pesos"),
           32: ("Índices de actualización", "UVI (unidad de vivienda)", "pesos"), 40: ("Índices de actualización", "ICL (índice para contratos de alquiler)", "indice"),
           43: ("Tasas acumuladas para juicios", "Tasa pasiva para uso de la justicia (Comunicación P 14.290)", "acum", "acumulado, en %"),
           1197: ("Tasas acumuladas para juicios", "Intereses moratorios del Código Civil y Comercial (art. 768 c)", "acum", "acumulado, en %"),
           1198: ("Tasas acumuladas para juicios", "Tasa pasiva de la Ley 27.802 (art. 55 a)", "acum", "acumulado, en %")}
BCR_FUERA = {27, 28}
BCR_UNIDAD = {"en porcentaje nominal anual": "% nominal anual", "en porcentaje efectivo anual": "% efectivo anual", "en porcentaje": "%",
              "en millones de ars": "millones de pesos", "pesos argentinos por dólar estadounidense": "pesos por dólar", "en ars": "pesos",
              "índice base 2.2.02=1": "índice, 2 de febrero de 2002 = 1", "índice base 30.6.20=1": "índice, 30 de junio de 2020 = 1",
              "en miles de ars": "millones de pesos", "en millones de usd": "millones de dólares"}  # los agregados en miles pasan a millones
# la parte del M3 en moneda extranjera (9001) no viene de la API: la calcula Datina con el M3 total (1623) y el M3 en pesos (1624)
BCR_CALCULADAS = {9001: "Cálculo de Datina: (M3 en pesos y en moneda extranjera - M3 en pesos) / M3 en pesos y en moneda extranjera"}
if (CRUDO / "bcra_series.csv").exists() and (CRUDO / "bcra_variables.json").exists():
    _bcr = pd.read_csv(CRUDO / "bcra_series.csv", parse_dates=["fecha"])
    _bcr_v = {v["idVariable"]: v for v in json.loads((CRUDO / "bcra_variables.json").read_text(encoding="utf-8"))}
    assert _bcr_v[1]["descripcion"].lower().startswith("reservas internacionales") and _bcr_v[78]["descripcion"].lower().startswith("variación de reservas internacionales por compra"), \
        "cambiaron las variables de reservas de la API del BCRA"
    _bcr_r = _bcr[_bcr.id == 1].sort_values("fecha")
    assert len(_bcr_r) > 5000 and _bcr_r.fecha.max() >= pd.Timestamp.now().normalize() - pd.Timedelta(days=30), "las reservas del BCRA vinieron incompletas o viejas"
    # antes de la serie diaria, la mensual de fin de mes (1605), que coincide con ella en los meses que comparten
    _bcr_rm = _bcr[(_bcr.id == 1605) & (_bcr.fecha < _bcr_r.fecha.min())].sort_values("fecha")
    reservas_bcra = pd.concat([_bcr_rm, _bcr_r.groupby(_bcr_r.fecha.dt.to_period("M")).tail(1)]).assign(mes=lambda x: x.fecha.dt.strftime("%Y-%m"))[["mes", "valor"]]
    reservas_bcra = reservas_bcra.rename(columns={"valor": "millones_usd"}).reset_index(drop=True)
    assert reservas_bcra.mes.is_unique and list(reservas_bcra.mes) == sorted(reservas_bcra.mes), "las dos series de reservas se superponen"
    # en meses de importaciones: las reservas de fin de cada mes divididas por el promedio mensual de lo importado en los doce meses que terminan
    # en ese mes, una medida clásica de cuánto cubren (no dice cuántas son de libre disponibilidad)
    if balanza_comercial is not None:
        _bcr_imp = _ice.set_index(_ice.t.dt.strftime("%Y-%m")).importaciones.rolling(12).mean()
        reservas_bcra["meses_importaciones"] = (reservas_bcra.millones_usd / reservas_bcra.mes.map(_bcr_imp)).round(2)
    _bcr_u, _bcr_mx = _bcr_r.iloc[-1], _bcr_r.loc[_bcr_r.valor.idxmax()]
    _bcr_ha = _bcr_r[_bcr_r.fecha <= _bcr_u.fecha - pd.DateOffset(years=1)].iloc[-1]
    _bcr_ini = _bcr_r[_bcr_r.fecha.dt.year == _bcr_u.fecha.year].iloc[0]
    _bcr_f = _bcr[_bcr.id.isin([i for i, _, _ in BCR_FACT])]
    reservas_factores = _bcr_f.pivot_table(index=_bcr_f.fecha.dt.year, columns="id", values="valor", aggfunc="sum").rename(columns={i: k for i, k, _ in BCR_FACT})
    reservas_factores = reservas_factores.rename_axis("anio").reset_index().round(1)
    _bcr_fu = reservas_factores.iloc[-1]
    SE_RES["reservas"] = {"fecha": _bcr_u.fecha.strftime("%d/%m/%Y"), "valor": round(float(_bcr_u.valor)), "hace_un_anio": round(float(_bcr_ha.valor)),
                          "ini_anio": round(float(_bcr_ini.valor)), "anio": int(_bcr_u.fecha.year), "desde": int(reservas_bcra.mes.min()[:4]),
                          "max": round(float(_bcr_mx.valor)), "max_fecha": _bcr_mx.fecha.strftime("%m/%Y"),
                          "factores": [{"k": k, "lab": lab, "v": round(float(_bcr_fu[k]))} for _, k, lab in BCR_FACT], "factores_desde": int(reservas_factores.anio.min()),
                          "factores_hasta": _bcr_f.fecha.max().strftime("%d/%m/%Y")}
    if "meses_importaciones" in reservas_bcra:
        _bcr_mi = reservas_bcra.dropna(subset=["meses_importaciones"]).set_index("mes").meses_importaciones
        SE_RES["reservas"]["meses_imp"] = {"mes": _bcr_mi.index[-1], "v": float(_bcr_mi.iloc[-1]), "hace_un_anio": float(_bcr_mi.iloc[-13]),
                                           "desde": _bcr_mi.index[0], "max": float(_bcr_mi.max()), "max_mes": _bcr_mi.idxmax(),
                                           "min": float(_bcr_mi.min()), "min_mes": _bcr_mi.idxmin()}
    # Reservas netas (etapa 42, pedido del autor del 12 de octubre de 2026: "de las reservas internacionales desagregá porque en general tenés
    # DEGs, swaps, oro, etc. La liquidez no es del monto que hablas, y antes había negativas"). Sale de la planilla de reservas internacionales
    # y liquidez en moneda extranjera que el BCRA publica cada mes con el formato del FMI (01 la lee desde 2007): la composición de las brutas
    # y lo que el propio BCRA tiene que pagar o devolver en moneda extranjera dentro de un año (sección II): los depósitos en dólares de los
    # bancos y del Tesoro en el BCRA y otras deudas, el tramo a término de los canjes de monedas (el de China) y los pases con bancos del
    # exterior. Hasta 2021 la planilla anotaba el canje con China entre los "otros" pagos, junto con los pases: la suma es la misma. Las netas
    # son las brutas menos todo eso, un criterio entre varios (otros no restan los depósitos del Tesoro o restan otras deudas), que la ficha dice.
    reservas_netas = None
    if (CRUDO / "bcra_planilla_reservas.csv").exists():
        _rn = pd.read_csv(CRUDO / "bcra_planilla_reservas.csv").sort_values("mes").reset_index(drop=True)
        assert len(_rn) >= 12 and _rn.mes.is_unique, "la planilla de reservas vino incompleta"
        assert (abs(_rn.divisas + _rn.posicion_fmi + _rn.deg + _rn.oro + _rn.otros_activos - _rn.brutas) < 2).all(), "planilla de reservas: las partes no suman las brutas"
        # las brutas de la planilla son las mismas que las de la API del BCRA a fin de mes: se controla que coincidan en casi todos los meses
        _rn_api = reservas_bcra.set_index("mes").millones_usd.reindex(_rn.mes).values
        assert (abs(_rn.brutas.values - _rn_api) / _rn_api < .01).mean() >= .9, "la planilla de reservas no coincide con las reservas de la API del BCRA"
        reservas_netas = pd.DataFrame({"mes": _rn.mes, "brutas": _rn.brutas, "divisas": _rn.divisas, "oro": _rn.oro, "deg": _rn.deg,
                                       "otros_activos": _rn.posicion_fmi + _rn.otros_activos, "depositos_y_deudas": -_rn.pagos_un_anio,
                                       "canje_china": -_rn.canjes, "pases_y_otros": -_rn.otros_pagos,
                                       "depositos_bancos": _rn.depositos_bancos, "depositos_tesoro": _rn.depositos_tesoro})
        reservas_netas["netas"] = reservas_netas.brutas - reservas_netas.depositos_y_deudas - reservas_netas.canje_china - reservas_netas.pases_y_otros
        # meses en los que la sección II (lo que hay que pagar a un año) no se leyó: toda en cero (enero a octubre de 2007 y abril de 2009,
        # cuando antes y después son miles de millones) o el total en cero con sus partes llenas (febrero, abril y agosto de 2024). Las brutas y
        # su composición quedan, las netas y las deudas no: con un cero, las netas eran iguales a las brutas y daban un máximo falso
        _rn_sin2 = (((_rn.pagos_un_anio == 0) & (_rn.canjes == 0) & (_rn.otros_pagos == 0)) | ((_rn.pagos_un_anio == 0) & (_rn.depositos_bancos.fillna(0) > 0))).values
        reservas_netas.loc[_rn_sin2, ["depositos_y_deudas", "canje_china", "pases_y_otros", "depositos_bancos", "depositos_tesoro", "netas"]] = np.nan
        reservas_netas = reservas_netas.round(1)
        # los meses que el BCRA no publica en la dirección de los demás quedan vacíos en la tabla: el gráfico corta la línea ahí en lugar de unir
        # los vecinos (de julio de 2023 a mayo de 2024 faltan once seguidos)
        _rn_todos = pd.period_range(reservas_netas.mes.iloc[0], reservas_netas.mes.iloc[-1], freq="M").strftime("%Y-%m")
        _rn_faltan = [m for m in _rn_todos if m not in set(reservas_netas.mes)]
        _rn_tramos = []
        for m in _rn_faltan:
            if _rn_tramos and (pd.Period(m, "M") - pd.Period(_rn_tramos[-1]["hasta"], "M")).n == 1:
                _rn_tramos[-1]["hasta"] = m
            else:
                _rn_tramos.append({"desde": m, "hasta": m})
        _rn_largo = max(_rn_tramos, key=lambda t: (pd.Period(t["hasta"], "M") - pd.Period(t["desde"], "M")).n, default=None)
        _rn_publicada = reservas_netas.copy()
        reservas_netas = reservas_netas.set_index("mes").reindex(_rn_todos).rename_axis("mes").reset_index()
        assert _rn_publicada.netas.notna().iloc[-1], "la planilla de reservas del último mes no tiene la sección II"
        _rn_u, _rn_i = _rn_publicada.iloc[-1], _rn_publicada.set_index("mes")
        _rn_mn, _rn_mx = _rn_publicada.loc[_rn_publicada.netas.idxmin()], _rn_publicada.loc[_rn_publicada.netas.idxmax()]
        _rn_ha = (pd.Period(_rn_u.mes, "M") - 12).strftime("%Y-%m")
        _rn_neg = _rn_publicada[_rn_publicada.netas < 0]
        _rn_r = lambda v: None if pd.isna(v) else round(float(v))
        SE_RES["reservas_netas"] = {"desde": reservas_netas.mes.iloc[0], "desde_anio": int(reservas_netas.mes.iloc[0][:4]), "mes": _rn_u.mes, "n_meses": len(_rn_publicada),
                                    "n_faltan": len(_rn_faltan), "n_sin_netas": len(_rn_faltan) + int(_rn_sin2.sum()), "faltan_largo": _rn_largo, "n_faltan_largo": (pd.Period(_rn_largo["hasta"], "M") - pd.Period(_rn_largo["desde"], "M")).n + 1 if _rn_largo else 0,
                                    **{k: _rn_r(_rn_u[k]) for k in ("brutas", "netas", "divisas", "oro", "deg", "otros_activos", "depositos_y_deudas",
                                                                     "canje_china", "pases_y_otros", "depositos_bancos", "depositos_tesoro")},
                                    "oro_onzas": None if pd.isna(_rn.oro_onzas.iloc[-1]) else round(float(_rn.oro_onzas.iloc[-1]), 2),
                                    "min": {"mes": _rn_mn.mes, "v": round(float(_rn_mn.netas))}, "max": {"mes": _rn_mx.mes, "v": round(float(_rn_mx.netas))},
                                    "hace_un_anio": _rn_r(_rn_i.netas.get(_rn_ha)), "ult_negativa": None if _rn_neg.empty else _rn_neg.mes.iloc[-1],
                                    "pct_netas": r1(_rn_u.netas / _rn_u.brutas * 100)}
        d = _rn_publicada.dropna(subset=["netas"])[["mes", "netas"]].rename(columns={"mes": "periodo", "netas": "valor"})
        d["codigo_indec"], d["territorio"] = "00", "Argentina"
        agregar(d, "reservas_netas_bcra", "millones de dólares", "BCRA, planilla de reservas internacionales y liquidez en moneda extranjera")
    # las demás variables principales: la tabla larga del selector (el último dato de cada mes) y la lista con el nombre, el grupo y la unidad
    _bcr_p = sorted(i for i in _bcr.id.unique() if i not in BCR_RESERVAS | BCR_FUERA and (_bcr_v.get(i, {}).get("categoria") == "Principales Variables" or i in BCR_SEL))
    _bcr_l = _bcr[_bcr.id.isin(_bcr_p)].assign(mes=lambda x: x.fecha.dt.strftime("%Y-%m"))
    _bcr_miles = [i for i in _bcr_p if _bcr_v[i].get("unidadExpresion", "").strip().lower() == "en miles de ars"]
    # los agregados desde 1940 vienen en miles de pesos de hoy con cuatro decimales: antes de mediados de los sesenta dan cero y hasta mediados
    # de los setenta son escalones del redondeo. Cada uno empieza en el primer mes desde el que vale al menos 0,01 (el redondeo pesa menos de 0,5%)
    _bcr_hist = {}
    for _bcr_i in _bcr_miles:
        _bcr_x = _bcr_l[_bcr_l.id == _bcr_i].sort_values("fecha")
        _bcr_bajo = _bcr_x[_bcr_x.valor < .01]
        if len(_bcr_bajo):
            _bcr_l = _bcr_l[~((_bcr_l.id == _bcr_i) & (_bcr_l.fecha <= _bcr_bajo.fecha.max()))]
        _bcr_hist[_bcr_i] = _bcr_l[_bcr_l.id == _bcr_i].fecha.min().year
    _bcr_l = _bcr_l.assign(valor=_bcr_l.valor.where(~_bcr_l.id.isin(_bcr_miles), _bcr_l.valor / 1000))
    bcra_variables = _bcr_l.groupby(["id", "mes"]).valor.last().reset_index()
    # en las series que empiezan hace décadas, los primeros valores en pesos de hoy son ínfimos (se le sacaron 13 ceros a la moneda): los menores
    # que un centésimo se guardan con seis cifras significativas, no con cuatro decimales, que los volverían cero
    bcra_variables["valor"] = bcra_variables.valor.map(lambda x: round(x, 4) if abs(x) >= .01 else float(f"{x:.6g}"))
    # la parte del M3 en moneda extranjera, si están los dos M3
    if {1623, 1624} <= set(_bcr_p):
        _bcr_m3 = bcra_variables[bcra_variables.id.isin([1623, 1624])].pivot(index="mes", columns="id", values="valor").dropna()
        _bcr_m3 = _bcr_m3[_bcr_m3[1623] > 0]
        bcra_variables = pd.concat([bcra_variables, pd.DataFrame({"id": 9001, "mes": _bcr_m3.index, "valor": ((_bcr_m3[1623] - _bcr_m3[1624]) / _bcr_m3[1623] * 100).round(2).values})],
                                   ignore_index=True)
        _bcr_p.append(9001)
        _bcr_v[9001] = {"descripcion": BCR_CALCULADAS[9001], "unidadExpresion": "%", "ultFechaInformada": _bcr_m3.index[-1]}
    # la inflación esperada: solo el tramo continuo más reciente, el del REM actual, que empieza en 2016. La API trae además datos de 2004 a
    # 2012 de un relevamiento anterior, que no es comparable con el actual
    _bcr_viejo = {}
    for _bcr_i in [i for i in _bcr_p if BCR_SEL.get(i, ("", "", ""))[2] == "rem"]:
        _bcr_pm = pd.PeriodIndex(bcra_variables.mes[bcra_variables.id == _bcr_i], freq="M")
        _bcr_salto = pd.Series(_bcr_pm.asi8).diff().gt(1).to_numpy().nonzero()[0]
        if len(_bcr_salto):
            _bcr_corte = _bcr_pm[_bcr_salto[-1]].strftime("%Y-%m")
            _bcr_viejo[_bcr_i] = [str(_bcr_pm[0].year), str(_bcr_pm[_bcr_salto[-1] - 1].year)]
            bcra_variables = bcra_variables[~((bcra_variables.id == _bcr_i) & (bcra_variables.mes < _bcr_corte))].reset_index(drop=True)
    _bcr_g = list(dict.fromkeys(v[0] for v in BCR_SEL.values()))
    _bcr_d = lambda i: re.sub(r"\s+", " ", _bcr_v[i]["descripcion"]).strip().rstrip(".")
    bcra_variables_lista = pd.DataFrame([{"id": int(i), "grupo": BCR_SEL.get(i, ("Otras variables",))[0], "nombre": BCR_SEL[i][1] if i in BCR_SEL else _bcr_d(i),
                                          "tipo": BCR_SEL.get(i, ("", "", "otro"))[2], "nombre_bcra": _bcr_d(i),
                                          "unidad": BCR_SEL[i][3] if len(BCR_SEL.get(i, ())) > 3 else
                                          BCR_UNIDAD.get(_bcr_v[i].get("unidadExpresion", "").strip().lower(), _bcr_v[i].get("unidadExpresion", "").strip()),
                                          "ultimo_dato": _bcr_v[i].get("ultFechaInformada", "")} for i in _bcr_p])
    bcra_variables_lista = bcra_variables_lista.assign(_o=bcra_variables_lista.grupo.map(lambda g: _bcr_g.index(g) if g in _bcr_g else len(_bcr_g)),
                                                       _p=bcra_variables_lista.id.map(lambda i: list(BCR_SEL).index(i) if i in BCR_SEL else 99))
    bcra_variables_lista = bcra_variables_lista.sort_values(["_o", "_p", "id"]).drop(columns=["_o", "_p"]).reset_index(drop=True)
    # con el último dato publicado de cada una (día y valor), para las cifras de la ficha
    _bcr_ud = _bcr_l.sort_values("fecha").groupby("id").tail(1).set_index("id")
    if 9001 in _bcr_p:
        _bcr_ud.loc[9001, ["fecha", "valor"]] = [pd.Timestamp(_bcr_m3.index[-1] + "-01") + pd.offsets.MonthEnd(0), float(bcra_variables[bcra_variables.id == 9001].valor.iloc[-1])]
    SE_RES["bcra"] = {"n": len(bcra_variables_lista), "variables": [{"id": r.id, "g": r.grupo, "n": r.nombre, "u": r.unidad, "t": r.tipo,
                                                                     "f": _bcr_ud.at[r.id, "fecha"].strftime("%d/%m/%Y"), "v": float(_bcr_ud.at[r.id, "valor"])}
                                                                    for r in bcra_variables_lista.itertuples()]}
SE_RES.update({k: v for k, v in {
    "balanza_desde": SE_RES.get("balanza", {}).get("desde"), "balanza_anio": SE_RES.get("balanza", {}).get("anio"),
    "imp_desde": SE_RES.get("importaciones", {}).get("desde"), "imp_anio": SE_RES.get("importaciones", {}).get("anio"),
    "origen_periodo": SE_RES.get("origen", {}).get("periodo"), "cc_desde": SE_RES.get("cuenta_corriente", {}).get("desde"),
    "cc_anio": SE_RES.get("cuenta_corriente", {}).get("anio"), "reservas_desde": SE_RES.get("reservas", {}).get("desde"),
    "reservas_fecha": SE_RES.get("reservas", {}).get("fecha")}.items() if v is not None})

# Riesgo país (4 de diciembre de 2026, decisión del autor: BCRP de Perú y ArgentinaDatos). El spread del EMBIG de JP Morgan sobre los bonos del
# Tesoro de los Estados Unidos, en puntos básicos. Se usa la serie diaria del BCRP (Perú) donde existe y la de ArgentinaDatos solo después del
# último día del BCRP, que atrasa unos meses (el último día se calcula, no se escribe). Entre 2001 y 2005 las dos series difieren mucho (el BCRP
# es la que se usa); desde 2013 son casi iguales. Control: en los últimos 60 días hábiles que comparten, la diferencia media tiene que ser de
# hasta 15 puntos. Si no, solo se publica la serie del BCRP. Se publica el promedio de cada mes y el último día, no cada día (el índice es de
# JP Morgan: ver docs/roadmap/BCRA_Y_RIESGO_PAIS.md). Prefijo propio: _rp_
riesgo_pais = None
if (CRUDO / "riesgo_pais_bcrp.csv").exists() and (CRUDO / "riesgo_pais_argentinadatos.csv").exists():
    _rp_b = pd.read_csv(CRUDO / "riesgo_pais_bcrp.csv", parse_dates=["fecha"]).set_index("fecha").spread_pb
    _rp_a = pd.read_csv(CRUDO / "riesgo_pais_argentinadatos.csv", parse_dates=["fecha"]).set_index("fecha").spread_pb
    assert _rp_b.index.is_unique and _rp_a.index.is_unique and len(_rp_b) > 5000 and len(_rp_a) > 5000, "las series del riesgo país vinieron incompletas"
    assert (_rp_b > 0).all() and (_rp_a > 0).all() and _rp_b.max() < 20000 and _rp_a.max() < 20000, "el riesgo país tiene valores imposibles"
    _rp_comun = _rp_b.index.intersection(_rp_a.index)[-60:]
    _rp_dif = float((_rp_b[_rp_comun] - _rp_a[_rp_comun]).abs().mean())
    _rp_ok = len(_rp_comun) >= 30 and _rp_dif <= 15
    _rp_diario = pd.concat([_rp_b.rename("v").to_frame().assign(fuente="BCRP")] +
                           ([_rp_a[_rp_a.index > _rp_b.index.max()].rename("v").to_frame().assign(fuente="ArgentinaDatos")] if _rp_ok else []))
    _rp_diario = _rp_diario.sort_index()
    assert _rp_diario.index.is_unique and _rp_diario.index.max() >= pd.Timestamp.now().normalize() - pd.Timedelta(days=500), "el riesgo país quedó muy viejo"
    _rp_m = _rp_diario.groupby(_rp_diario.index.strftime("%Y-%m")).agg(spread_pb=("v", "mean"), dias=("v", "size"), fuente=("fuente", "last"))
    _rp_m.index.name = "mes"
    riesgo_pais = _rp_m.reset_index().assign(spread_pb=lambda x: x.spread_pb.round(0).astype(int))[["mes", "spread_pb", "dias", "fuente"]]
    _rp_u, _rp_mx = _rp_diario.iloc[-1], _rp_diario.v.idxmax()
    _rp_ha = _rp_diario[_rp_diario.index <= _rp_diario.index[-1] - pd.DateOffset(years=1)].iloc[-1]
    # el último mes completo: el del último día si ese día es el último hábil del mes, y si no el anterior (el mes en curso es un promedio parcial)
    _rp_ult = _rp_diario.index[-1]
    _rp_mc = _rp_ult.strftime("%Y-%m") if (_rp_ult + pd.offsets.BDay(1)).month != _rp_ult.month else (_rp_ult.replace(day=1) - pd.Timedelta(days=1)).strftime("%Y-%m")
    _rp_mn = _rp_diario[_rp_diario.index >= "2007-01-01"].v
    SE_RES["riesgo_pais"] = {"fecha": _rp_diario.index[-1].strftime("%d/%m/%Y"), "valor": round(float(_rp_u.v)), "fuente": _rp_u.fuente,
                             "hace_un_anio": round(float(_rp_ha.v)), "fecha_hace_un_anio": _rp_ha.name.strftime("%d/%m/%Y"),
                             "max": round(float(_rp_diario.v[_rp_mx])), "max_fecha": _rp_mx.strftime("%d/%m/%Y"),
                             "min_desde_2007": round(float(_rp_mn.min())), "min_desde_2007_fecha": _rp_mn.idxmin().strftime("%d/%m/%Y"),
                             "desde": int(riesgo_pais.mes.iloc[0][:4]), "hasta": int(_rp_ult.year),
                             "mes_completo": _rp_mc, "mes_completo_valor": int(riesgo_pais.set_index("mes").spread_pb[_rp_mc]), "bcrp_hasta": _rp_b.index.max().strftime("%d/%m/%Y"),
                             "empalme": "bcrp_y_argentinadatos" if _rp_ok else "bcrp_solo", "dif_empalme": round(_rp_dif, 1)}
    # el mes más nuevo primero: "Ver tabla" muestra las primeras 300 filas y la serie tiene más de 340 meses (el gráfico la da vuelta)
    riesgo_pais = riesgo_pais.sort_values("mes", ascending=False).reset_index(drop=True)
    _rp_d = riesgo_pais.rename(columns={"mes": "periodo", "spread_pb": "valor"})[["periodo", "valor"]]
    _rp_d["codigo_indec"], _rp_d["territorio"] = "00", "Argentina"
    agregar(_rp_d, "riesgo_pais_pb", "puntos básicos", "JP Morgan (EMBIG), vía el Banco Central de Reserva del Perú y ArgentinaDatos")

# Empresas privadas empleadoras (OEDE, en base al SIPA). Una empresa con personal en varias provincias se cuenta en cada
# una (cuadro 1). La apertura y el cierre usan las empresas locales: cada empresa es local en la provincia donde declara
# la mayor parte de su empleo, asi que las provincias suman el total del pais (cuadros 6 y 7). La provincia de Buenos
# Aires viene separada en partidos del GBA y resto: se suman las cantidades y las tasas se recalculan con el denominador
# implicito (aperturas / tasa de entrada).
empresas, empresas_serie, emp_res = None, None, None
if (CRUDO / "oede_empresas_provincias.xlsx").exists():
    _xo = pd.ExcelFile(CRUDO / "oede_empresas_provincias.xlsx")
    def _cod_oede(t):
        t = norm(str(t))
        c = "06" if t in ("partidos de gba", "resto de buenos aires") else ("02" if t == "capital federal" else codigo(t))
        return None if c == "00" else c
    _t1 = _xo.parse("T1", header=None)
    _anio_emp = int(re.search(r"(20\d\d)", " ".join(_xo.parse("Indice", header=None)[0].dropna().astype(str))).group(1))
    _fila_tit = _t1.index[_t1[0].astype(str).str.strip() == "Provincia"][0]
    _col_tot = [j for j in range(_t1.shape[1]) if str(_t1.iat[_fila_tit, j]).strip() == "Total"][0]
    _cant = {}
    for i in range(_fila_tit + 1, len(_t1)):
        c = _cod_oede(_t1.iat[i, 0])
        if c and pd.notna(_t1.iat[i, _col_tot]):
            _cant[c] = _cant.get(c, 0) + float(_t1.iat[i, _col_tot])
    _filas = []
    for hoja, tipo in [("T6", "cantidad"), ("T7", "tasa")]:
        t = _xo.parse(hoja, header=None)
        f_anio = t.index[t.apply(lambda r: pd.to_numeric(r, errors="coerce").between(1990, 2100).sum() > 10, axis=1)][0]
        anios = {j: int(t.iat[f_anio, j]) for j in range(t.shape[1]) if pd.notna(pd.to_numeric(t.iat[f_anio, j], errors="coerce")) and 1990 < float(t.iat[f_anio, j]) < 2100}
        prov, sector = None, None
        for i in range(f_anio + 1, len(t)):
            v0 = t.iat[i, 0]
            if pd.notna(v0) and norm(str(v0)) == "total":
                sector = "Total"
            elif pd.notna(v0):
                c = _cod_oede(v0)
                if c:
                    prov = c if norm(str(v0)) not in ("partidos de gba", "resto de buenos aires") else norm(str(v0))
                    sector = None
                    continue
                sector = str(v0).strip()
            med = str(t.iat[i, 1]).strip().lower()
            if prov and sector == "Total" and med in ("aperturas", "cierres"):
                for j, a_ in anios.items():
                    _filas.append({"prov": prov, "anio": a_, "tipo": tipo, "medida": med, "valor": pd.to_numeric(t.iat[i, j], errors="coerce")})
    _m = pd.DataFrame(_filas).pivot_table(index=["prov", "anio"], columns=["tipo", "medida"], values="valor").reset_index()
    _m.columns = ["prov", "anio", "aperturas", "cierres", "tasa_entrada", "tasa_salida"]
    _m["base"] = _m.aperturas / _m.tasa_entrada
    _m["codigo_indec"] = _m.prov.map(lambda x: "06" if x in ("partidos de gba", "resto de buenos aires") else x)
    _m = _m.groupby(["codigo_indec", "anio"])[["aperturas", "cierres", "base"]].sum().reset_index()
    empresas_serie = _m.groupby("anio")[["aperturas", "cierres", "base"]].sum().reset_index()
    for d_ in (_m, empresas_serie):
        d_["tasa_entrada"] = d_.aperturas / d_.base * 100
        d_["tasa_salida"] = d_.cierres / d_.base * 100
        d_["tasa_neta"] = d_.tasa_entrada - d_.tasa_salida
    _ult = int(_m.anio.max())
    _u = _m[_m.anio == _ult].set_index("codigo_indec")
    _c5 = _m[_m.anio > _ult - 5].groupby("codigo_indec")[["aperturas", "cierres", "base"]].sum()
    empresas = pd.DataFrame({"codigo_indec": sorted(_cant)})
    assert len(empresas) == 24, "Faltan provincias en las empresas del OEDE"
    empresas["territorio"] = empresas.codigo_indec.map(CORTO)
    empresas["empresas"] = empresas.codigo_indec.map(_cant).round(0)
    POB_EMP = pob_anio(_anio_emp, "empresas_provincias")  # la de la cantidad de empresas (2024), no la de las tasas de entrada y salida
    empresas["cada_1000_hab"] = empresas.empresas / empresas.codigo_indec.map(POB_EMP) * 1000
    for k in ("aperturas", "cierres", "tasa_entrada", "tasa_salida", "tasa_neta"):
        empresas[f"{k}_{_ult}"] = empresas.codigo_indec.map(_u[k])
    empresas[f"tasa_neta_{_ult - 4}_{_ult}"] = empresas.codigo_indec.map((_c5.aperturas - _c5.cierres) / _c5.base * 100)
    empresas = empresas.round(2)
    empresas_serie = empresas_serie.drop(columns="base").round(2)
    _es = empresas_serie.set_index("anio")
    _e = empresas.sort_values("cada_1000_hab")
    _n = empresas.sort_values(f"tasa_neta_{_ult}")
    _neg = [int(a_) for a_ in _es.index if _es.tasa_neta[a_] < 0]
    # El total del país sin doble conteo (E2 de docs/roadmap/PLAN_MEJORA.md, 26 de octubre de 2026). La fila Total del cuadro 1 suma las
    # provincias, y una empresa con personal en varias cuenta en cada una. Según la nota metodológica del OEDE, cada empresa es "local"
    # en una sola provincia, la de más empleo: el total de las empresas locales del cuadro 2 es la cantidad de empresas del país
    _t2 = _xo.parse("T2", header=None)
    _f_loc = _t2.index[_t2.apply(lambda r: r.astype(str).str.strip().eq("Locales").any(), axis=1)][0]
    _c_loc = [j for j in range(_t2.shape[1]) if str(_t2.iat[_f_loc, j]).strip() == "Locales"][0]
    _c_tot2 = [j for j in range(_c_loc, _t2.shape[1]) if str(_t2.iat[_f_loc + 1, j]).strip() == "Total"][0]
    EMP_PAIS = int(float(_t2[_t2[0].astype(str).str.strip() == "Total"].iloc[0, _c_tot2]))
    EMP_SUMA = int(float(_t1[_t1[0].astype(str).str.strip() == "Total"].iloc[0, _col_tot]))
    assert EMP_PAIS < EMP_SUMA, f"OEDE: las empresas locales del país ({EMP_PAIS}) no dan menos que la suma de las provincias ({EMP_SUMA})"
    emp_res = {"anio": _anio_emp, "ult": _ult, "total_pais": EMP_PAIS, "suma_provincias": EMP_SUMA,
               "top": _e.iloc[-1].territorio, "top_v": r1(_e.cada_1000_hab.max()), "low": _e.iloc[0].territorio, "low_v": r1(_e.cada_1000_hab.min()),
               "pais_1000": round(EMP_PAIS / sum(POB_EMP.values()) * 1000, 1),
               "ap": int(_es.aperturas[_ult]), "ci": int(_es.cierres[_ult]), "te": r1(_es.tasa_entrada[_ult]), "ts": r1(_es.tasa_salida[_ult]),
               "neta": r1(_es.tasa_neta[_ult]), "neta_top": _n.iloc[-1].territorio, "neta_top_v": r1(_n[f"tasa_neta_{_ult}"].max()),
               "neta_low": _n.iloc[0].territorio, "neta_low_v": r1(_n[f"tasa_neta_{_ult}"].min()),
               "positivas": int((empresas[f"tasa_neta_{_ult}"] > 0).sum()), "ini": int(_es.index.min()),
               "te_max_anio": int(_es.tasa_entrada.idxmax()), "te_max": r1(_es.tasa_entrada.max()),
               "anios_negativos": len(_neg), "ultimos_negativos": [a_ for a_ in _neg if a_ > _ult - 5]}
    d = empresas[["codigo_indec", "territorio", "cada_1000_hab"]].rename(columns={"cada_1000_hab": "valor"}); d["periodo"] = _anio_emp
    agregar(d, "empresas_privadas_cada_1000_habitantes", "empresas", "OEDE, Ministerio de Capital Humano, en base al SIPA")
    # Por sector y por tamaño (plan de mejora, etapa 4, 27 de octubre de 2026): los cuadros 1 (siete sectores) y 3 (tamaño, solo de industria,
    # comercio y servicios, los sectores que el OEDE clasifica por tamaño). Buenos Aires suma sus tres filas (partidos del conurbano, resto
    # de la provincia y, en el cuadro 1, su total). El país suma las provincias: una empresa con personal en varias cuenta en cada una
    EMP_SEC = {"agricultura, ganaderia y pesca": "agro", "mineria y petroleo": "mineria", "industria": "industria", "electricidad, gas y agua": "energia",
               "construccion": "construccion", "comercio": "comercio", "servicios": "servicios"}
    emt_sec = {j: EMP_SEC[norm(str(_t1.iat[_fila_tit, j])).strip()] for j in range(1, _col_tot)}
    assert sorted(emt_sec.values()) == sorted(EMP_SEC.values()), "OEDE: cambiaron los sectores del cuadro 1"
    emt = {}
    for i in range(_fila_tit + 1, len(_t1)):
        c = _cod_oede(_t1.iat[i, 0])
        if c:
            for j, k in emt_sec.items():
                emt.setdefault(c, {}).setdefault(k, 0)
                emt[c][k] += float(pd.to_numeric(_t1.iat[i, j], errors="coerce") or 0)
    _t3 = _xo.parse("T3", header=None)
    emt_col = {j: _cod_oede(_t3.iat[1, j]) for j in range(1, _t3.shape[1]) if pd.notna(_t3.iat[1, j]) and _cod_oede(_t3.iat[1, j])}
    emt_fila = {norm(str(v)).strip(): i for i, v in _t3[0].items() if pd.notna(v)}
    emt_tot = _t3[0].astype(str).str.strip().eq("Total").idxmax()
    EMP_TAM = {"microempresas": "micro", "pequenas": "pequenas", "medianas": "medianas", "grandes": "grandes"}
    for k_t, k in EMP_TAM.items():
        i = next(i for i in range(emt_tot + 1, emt_tot + 5) if norm(str(_t3.iat[i, 0])).strip() == k_t)
        for j, c in emt_col.items():
            emt[c].setdefault(k, 0)
            emt[c][k] += float(pd.to_numeric(_t3.iat[i, j], errors="coerce") or 0)
    empresas_tamano_sector = pd.DataFrame([{"codigo_indec": c, "territorio": CORTO[c], **v} for c, v in sorted(emt.items())])
    assert len(empresas_tamano_sector) == 24, "OEDE: faltan provincias en los cuadros 1 y 3"
    empresas_tamano_sector = pd.concat([pd.DataFrame([{"codigo_indec": "00", "territorio": "Todo el país",
                                                       **empresas_tamano_sector.drop(columns=["codigo_indec", "territorio"]).sum().to_dict()}]),
                                        empresas_tamano_sector], ignore_index=True)
    empresas_tamano_sector["total"] = empresas_tamano_sector[list(EMP_SEC.values())].sum(axis=1)
    empresas_tamano_sector["con_tamano"] = empresas_tamano_sector[list(EMP_TAM.values())].sum(axis=1)
    # el cuadro 3 tiene que sumar lo mismo que industria, comercio y servicios del cuadro 1
    assert (empresas_tamano_sector.con_tamano - empresas_tamano_sector[["industria", "comercio", "servicios"]].sum(axis=1)).abs().max() < 1, \
        "OEDE: el cuadro 3 no suma lo mismo que el cuadro 1"
    for k in EMP_TAM.values():
        empresas_tamano_sector[f"pct_{k}"] = empresas_tamano_sector[k] / empresas_tamano_sector.con_tamano * 100
    empresas_tamano_sector["pct_agro"] = empresas_tamano_sector.agro / empresas_tamano_sector.total * 100
    empresas_tamano_sector["pct_industria_mineria_energia"] = empresas_tamano_sector[["industria", "mineria", "energia"]].sum(axis=1) / empresas_tamano_sector.total * 100
    for k in ("construccion", "comercio", "servicios"):
        empresas_tamano_sector[f"pct_{k}"] = empresas_tamano_sector[k] / empresas_tamano_sector.total * 100
    empresas_tamano_sector = empresas_tamano_sector.round(2)
    emt_p = empresas_tamano_sector[empresas_tamano_sector.codigo_indec == "00"].iloc[0]
    emt_v = empresas_tamano_sector[empresas_tamano_sector.codigo_indec != "00"]
    emt_x = lambda k: [[emt_v.sort_values(k).iloc[-1].territorio, r1(emt_v[k].max())], [emt_v.sort_values(k).iloc[0].territorio, r1(emt_v[k].min())]]
    emp_res.update({
        "tam_micro": r1(emt_p.pct_micro), "tam_pequenas": r1(emt_p.pct_pequenas), "tam_medianas": r1(emt_p.pct_medianas), "tam_grandes": r1(emt_p.pct_grandes),
        "tam_cubre": r1(emt_p.con_tamano / emt_p.total * 100), "micro_ext": emt_x("pct_micro"), "grandes_ext": emt_x("pct_grandes"),
        "sec_servicios": r1(emt_p.pct_servicios), "sec_comercio": r1(emt_p.pct_comercio), "sec_agro": r1(emt_p.pct_agro),
        "sec_industria": r1(emt_p.pct_industria_mineria_energia), "sec_construccion": r1(emt_p.pct_construccion),
        "agro_ext": emt_x("pct_agro"), "servicios_ext": emt_x("pct_servicios"),
    })
    d = emt_v[["codigo_indec", "territorio", "pct_micro"]].rename(columns={"pct_micro": "valor"}); d["periodo"] = _anio_emp
    agregar(d, "microempresas_pct_empresas_industria_comercio_servicios", "% de las empresas", "OEDE, Ministerio de Capital Humano, en base al SIPA")

# Antiguedad en el empleo de los asalariados (EPH, cuatro ultimos trimestres, resumen armado en 01_descargar.py)
rotacion, rot_res = None, None
if (CRUDO / "eph_antiguedad_resumen.csv").exists():
    rotacion = pd.read_csv(CRUDO / "eph_antiguedad_resumen.csv")
    _tr = json.loads((CRUDO / "eph_antiguedad_meta.json").read_text(encoding="utf-8"))["trimestres"]
    _g = lambda dim, grupo, col="pct_un_anio_o_menos": float(rotacion[(rotacion.dimension == dim) & (rotacion.grupo == grupo)][col].iloc[0])
    # los años de los trimestres, para el título de la ficha ("2025 y 2026" o un solo año), que la plantilla completa al armar el sitio
    rot_res = {"desde": _tr[0], "hasta": _tr[-1], "anios": str(_tr[-1][0]) if _tr[0][0] == _tr[-1][0] else f"{_tr[0][0]} y {_tr[-1][0]}",
               # el período en palabras, para la descripción de la ficha (PENDIENTES.md, Trabajo 14): "del segundo trimestre de 2025 al primer trimestre de 2026"
               "periodo": "del {} trimestre de {} al {} trimestre de {}".format(["primer", "segundo", "tercer", "cuarto"][_tr[0][1] - 1], _tr[0][0],
                                                                             ["primer", "segundo", "tercer", "cuarto"][_tr[-1][1] - 1], _tr[-1][0]),
               "total": _g("total", "Total de asalariados"), "total_largo": _g("total", "Total de asalariados", "pct_mas_de_cinco_anios"),
               "jovenes": _g("edad", "Hasta 24 años"), "e45": _g("edad", "45 a 54"), "sin_desc": _g("registro", "Sin descuento jubilatorio"),
               "con_desc": _g("registro", "Con descuento jubilatorio"), "q1": _g("ingreso", "Quintil 1"), "q5": _g("ingreso", "Quintil 5"),
               "sec_inc": _g("educacion", "Secundaria incompleta"), "sup_comp": _g("educacion", "Superior completo"),
               # tipo de trabajo (desde octubre de 2026)
               "estatal": _g("sector", "Estatal"), "privado": _g("sector", "Privado"), "chico": _g("tamano", "Hasta 5 personas"),
               "grande": _g("tamano", "Más de 40 personas"), "no_calif": _g("calificacion", "No calificada"), "profesional": _g("calificacion", "Profesional"),
               "casos": int(rotacion[rotacion.dimension == "total"].casos.iloc[0])}

# Personas nacidas en otro pais identificadas por el RENAPER, cada 100 habitantes
# Corte del archivo del RENAPER que baja 01_descargar.py (el nombre del archivo lo dice). Cuando se cambie el archivo, cambiar este texto:
# los títulos, las tarjetas y Cruces lo leen de acá
RENAPER_CORTE = "junio de 2026"
rx = pd.read_csv(CRUDO / "renaper_extranjeros.csv")
rx["codigo_indec"] = rx.provincia_id.map(lambda x: f"{int(x):02d}")
extranjeros = rx.groupby("codigo_indec").cantidad.sum().rename("personas").reset_index()
extranjeros["territorio"] = extranjeros.codigo_indec.map(CORTO)
POB_XT = pob_anio(re.search(r"\d{4}", RENAPER_CORTE).group(), "extranjeros_provincias")
extranjeros["cada_100"] = extranjeros.personas / extranjeros.codigo_indec.map(POB_XT) * 100
top_origen = rx.groupby("pais_nacimiento").cantidad.sum().sort_values(ascending=False)

# ---------------------------------------------------------------- cuentas fiscales provinciales
# Esquema ahorro-inversion-financiamiento de cada provincia (Ministerio de Economia), millones de pesos corrientes.
# Recursos propios = ingresos corrientes menos tributos de origen nacional y transferencias, mas recursos propios de capital.
xl = pd.ExcelFile(CRUDO / "aif_provincias.xlsx")
fisc = []
for hoja in xl.sheet_names[1:]:
    cod = codigo(hoja.replace("Ciudad", "CABA").replace("  ", " "))
    t = pd.read_excel(xl, hoja, header=None)
    fila_anios = t.index[t[0].astype(str).str.strip().str.upper() == "CONCEPTO"][0]
    anios_f = {j: int(v) for j, v in t.loc[fila_anios].items() if j > 0 and pd.notna(v)}
    etiqueta = t[0].astype(str).map(lambda x: norm(x).strip(" .-"))
    def fila(texto, desde=0):
        i = [k for k in t.index[desde:] if etiqueta[k].startswith(texto)][0]
        return t.loc[i], i
    ic, i_ic = fila("i. ingresos corrientes")
    nac, _ = fila("de origen nacional", i_ic)
    cpa_sub, _ = fila("sub - total", i_ic)  # la coparticipación federal, con la parte que la Ley 26.075 destina a educación
    trc, _ = fila("transferencias corrientes", i_ic)
    rpc, _ = fila("recursos propios de capital")
    tot, _ = fila("vi. ingresos totales")
    gas, _ = fila("vii. gastos totales")
    per, _ = fila("personal")
    res, _ = fila("viii. resultado financiero")
    reg_f, _ = fila("regalias", i_ic)
    ird_f, _ = fila("inversion real directa")
    for j, a in anios_f.items():
        v = lambda r: float(r[j])
        if not v(tot) > 0:  # anios sin datos en la planilla
            continue
        fisc.append({"codigo_indec": cod, "anio": a, "autonomia": (v(ic) - v(nac) - v(trc) + v(rpc)) / v(tot) * 100,
                     "resultado": v(res) / v(tot) * 100, "personal": v(per) / v(gas) * 100,
                     "regalias": v(reg_f) / v(tot) * 100, "regalias_millones": v(reg_f), "ird_millones": v(ird_f), "ingresos_millones": v(tot),
                     "propios_millones": v(ic) - v(nac) - v(trc) + v(rpc), "nacional_millones": v(nac), "cpa_millones": v(cpa_sub)})
fisc = pd.DataFrame(fisc)
assert fisc.codigo_indec.nunique() == 24, "Faltan provincias en las cuentas fiscales"
# ultimo anio con dato para al menos 20 provincias. Las que todavia no lo publicaron van con su ultimo anio disponible
ANIO_FISC = int(fisc.groupby("anio").codigo_indec.nunique().loc[lambda x: x >= 20].index.max())
# orden estable con desempate por provincia (P2-1): con el mismo año, las filas salían en otro orden en cada corrida
fiscal = fisc[fisc.anio <= ANIO_FISC].sort_values(["anio", "codigo_indec"], kind="stable").drop_duplicates("codigo_indec", keep="last").copy()
FISC_ATRASADAS = {CORTO[c]: int(a) for c, a in zip(fiscal.codigo_indec, fiscal.anio) if a < ANIO_FISC}
fiscal["territorio"] = fiscal.codigo_indec.map(CORTO)
fiscal = fiscal[["codigo_indec", "territorio", "anio", "autonomia", "resultado", "personal"]]
for col, var in [("autonomia", "recursos_propios_pct_ingresos"), ("resultado", "resultado_financiero_pct_ingresos"), ("personal", "gasto_personal_pct_gasto")]:
    d = fisc[["codigo_indec", "anio", col]].rename(columns={"anio": "periodo", col: "valor"}); d["territorio"] = d.codigo_indec.map(CORTO)
    agregar(d, var, "%", "Ministerio de Economia, cuentas provinciales (esquema AIF)")

# Coparticipación (plan de mejora, etapa 4, 27 de octubre de 2026): los tributos de origen nacional de cada provincia en el mismo
# esquema AIF, que son la coparticipación federal (Ley 23.548, con la parte que la Ley 26.075 destina a educación) y otros impuestos
# nacionales que se reparten por ley. No son las transferencias "por ley o por fallo" de Presupuesto Abierto (f-atn), que
# pasan por el presupuesto nacional. Cada provincia con su último año, como las demás cuentas fiscales, y por habitante con la
# población del INDEC de ese año. En pesos de cada año: el país y la vista por habitante solo con las que tienen ANIO_FISC
cpa_ini = fisc[fisc.anio == fisc.anio.min()].set_index("codigo_indec")
coparticipacion = fiscal[["codigo_indec", "territorio", "anio"]].merge(
    fisc[["codigo_indec", "anio", "nacional_millones", "cpa_millones", "ingresos_millones"]], on=["codigo_indec", "anio"], validate="1:1")
assert len(coparticipacion) == 24 and all((c, a) in POB_POR_ANIO for c, a in zip(coparticipacion.codigo_indec, coparticipacion.anio)), \
    "faltan provincias o población en la coparticipación"
coparticipacion["por_habitante"] = coparticipacion.nacional_millones * 1e6 / [POB_POR_ANIO[(c, a)] for c, a in zip(coparticipacion.codigo_indec, coparticipacion.anio)]
coparticipacion["pct_ingresos"] = coparticipacion.nacional_millones / coparticipacion.ingresos_millones * 100
coparticipacion["pct_coparticipacion_federal"] = coparticipacion.cpa_millones / coparticipacion.nacional_millones * 100
coparticipacion["pct_ingresos_ini"] = coparticipacion.codigo_indec.map(cpa_ini.nacional_millones / cpa_ini.ingresos_millones * 100)
cpa_fed = coparticipacion[coparticipacion.anio == ANIO_FISC]
cpa_fed = r1(cpa_fed.cpa_millones.sum() / cpa_fed.nacional_millones.sum() * 100)
coparticipacion = coparticipacion.rename(columns={"nacional_millones": "millones", "ingresos_millones": "ingresos_totales_millones"}).drop(columns="cpa_millones")
cpa_u = coparticipacion[coparticipacion.anio == ANIO_FISC]
cpa_pais_hab = cpa_u.millones.sum() * 1e6 / sum(POB_POR_ANIO[(c, ANIO_FISC)] for c in cpa_u.codigo_indec)
cpa_h, cpa_p = cpa_u.sort_values("por_habitante"), coparticipacion.sort_values("pct_ingresos")
cpa_res = {
    "anio": ANIO_FISC, "ini": int(fisc.anio.min()), "atrasadas": FISC_ATRASADAS,
    "anio_txt": f"{ANIO_FISC}" + (" (" + ", ".join(f"{p}, {a}" for p, a in FISC_ATRASADAS.items()) + ")" if FISC_ATRASADAS else ""),
    "pais_hab": float(cpa_pais_hab), "millones": float(cpa_u.millones.sum()),
    "top_hab": [cpa_h.iloc[-1].territorio, float(cpa_h.iloc[-1].por_habitante)], "bajo_hab": [cpa_h.iloc[0].territorio, float(cpa_h.iloc[0].por_habitante)],
    "pct_pais": r1(cpa_u.millones.sum() / cpa_u.ingresos_totales_millones.sum() * 100),
    "pct_pais_ini": r1(cpa_ini.nacional_millones.sum() / cpa_ini.ingresos_millones.sum() * 100),
    "top_pct": [cpa_p.iloc[-1].territorio, r1(cpa_p.iloc[-1].pct_ingresos)], "bajo_pct": [cpa_p.iloc[0].territorio, r1(cpa_p.iloc[0].pct_ingresos)],
    "mas_mitad": int((coparticipacion.pct_ingresos > 50).sum()),
    "federal": cpa_fed,
}
agregar(coparticipacion.assign(periodo=coparticipacion.anio.astype(str), valor=coparticipacion.por_habitante), "tributos_origen_nacional_por_habitante",
        "pesos por habitante", "Ministerio de Economia, cuentas provinciales (esquema AIF), e INDEC")
agregar(coparticipacion.assign(periodo=coparticipacion.anio.astype(str), valor=coparticipacion.pct_ingresos), "tributos_origen_nacional_pct_ingresos",
        "% de los ingresos totales", "Ministerio de Economia, cuentas provinciales (esquema AIF)")

# Deuda de cada provincia (plan de mejora, sección 10, aprobada por el autor el 28 de octubre de 2026): el stock de deuda al último trimestre,
# por acreedor, en millones de pesos, de la Subsecretaría de Coordinación Fiscal Provincial. Sin la deuda flotante ni la contingente, y los bonos
# a valor residual (las notas de la planilla). Una provincia que no informó viene con total 0 y sin acreedores (La Pampa en junio de 2026): queda
# sin dato. Los acreedores se juntan en cuatro grupos: los fondos fiduciarios FFFIR (Fondo Fiduciario Federal de Infraestructura Regional) y
# FFDP (Fondo Fiduciario para el Desarrollo Provincial) son de la Nación, y la columna "Deuda consolidada" va con los bancos. Por habitante,
# con la población del INDEC del año del trimestre
_dp_h = pd.read_excel(CRUDO / "cfp_stock_deuda_provincial.xlsx", header=None)
_dp_txt = " ".join(str(x) for x in _dp_h.iloc[:12].values.ravel())
_dp_f = re.search(r"AL (\d{1,2}) DE ([A-ZÁÉÍÓÚ]+) DE (\d{4})", _dp_txt.upper())
_dp_cab = _dp_h.index[_dp_h.iloc[:, 0].map(norm).eq("jurisdiccion")]
assert _dp_f and len(_dp_cab) == 1 and "millones de pesos" in norm(_dp_txt), "la planilla del stock de deuda provincial cambió de formato"
_dp_col = {norm(str(v)).split("(")[0].strip(): j for j, v in enumerate(_dp_h.iloc[_dp_cab[0]])}
DP_ACREEDORES = {"gobierno_nacional": "gobierno nacional", "fffir": "fffir", "ffdp": "ffdp", "bancos": "bancos", "deuda_consolidada": "deuda consolidada",
                 "bonos": "bonos", "organismos_internacionales": "organismos internacionales"}
assert {"total sin deuda flotante", *DP_ACREEDORES.values()} <= set(_dp_col), f"faltan columnas en el stock de deuda provincial: {sorted(_dp_col)}"
_dp_filas = {}
for _dp_i in range(_dp_cab[0] + 1, len(_dp_h)):
    _dp_c = codigo(_dp_h.iat[_dp_i, 0])
    if _dp_c in POB:
        _dp_filas[_dp_c] = {k: pd.to_numeric(_dp_h.iat[_dp_i, _dp_col[n]], errors="coerce") for k, n in {"millones": "total sin deuda flotante", **DP_ACREEDORES}.items()}
assert set(_dp_filas) == set(POB), f"faltan provincias en el stock de deuda provincial: {sorted(set(POB) - set(_dp_filas))}"
_dp_mes = {"MARZO": 1, "JUNIO": 2, "SEPTIEMBRE": 3, "SETIEMBRE": 3, "DICIEMBRE": 4}[_dp_f.group(2)]
DP_ANIO, DP_PERIODO = int(_dp_f.group(3)), f"{_dp_mes}T{_dp_f.group(3)}"
deuda_provincias = pd.DataFrame([{"codigo_indec": c, "territorio": CORTO[c], **_dp_filas[c]} for c in sorted(POB)])
# sin dato: total 0 o sin ningún acreedor
_dp_sin = (deuda_provincias.millones.fillna(0) <= 0) | deuda_provincias[list(DP_ACREEDORES)].isna().all(axis=1)
deuda_provincias.loc[_dp_sin, ["millones", *DP_ACREEDORES]] = np.nan
deuda_provincias.loc[~_dp_sin, list(DP_ACREEDORES)] = deuda_provincias.loc[~_dp_sin, list(DP_ACREEDORES)].fillna(0)
assert ((deuda_provincias[list(DP_ACREEDORES)].sum(axis=1) - deuda_provincias.millones).abs()[~_dp_sin] < 1).all(), \
    "los acreedores no suman el total del stock de deuda provincial"
deuda_provincias.insert(2, "fecha", f"{DP_ANIO}-{_dp_mes * 3:02d}-{int(_dp_f.group(1)):02d}")
deuda_provincias["poblacion"] = deuda_provincias.codigo_indec.map(pob_anio(DP_ANIO, "deuda_provincias"))
deuda_provincias["por_habitante"] = deuda_provincias.millones * 1e6 / deuda_provincias.poblacion
DP_GRUPOS = {"bonos": ["bonos"], "organismos": ["organismos_internacionales"], "nacion": ["gobierno_nacional", "fffir", "ffdp"],
             "bancos_otros": ["bancos", "deuda_consolidada"]}
for _dp_g, _dp_k in DP_GRUPOS.items():
    deuda_provincias[f"pct_{_dp_g}"] = deuda_provincias[_dp_k].sum(axis=1, min_count=1) / deuda_provincias.millones * 100
_dp_t = deuda_provincias.dropna(subset=["millones"])
_dp_o = _dp_t.sort_values("por_habitante")
_dp_m = _dp_t.sort_values("millones")
_dp_pais_hab = _dp_t.millones.sum() * 1e6 / _dp_t.poblacion.sum()
DP_RES = {
    "fecha_txt": f"{int(_dp_f.group(1))} de {_dp_f.group(2).lower()} de {DP_ANIO}", "anio": DP_ANIO, "periodo": DP_PERIODO,
    "faltan": [CORTO[c] for c in deuda_provincias[_dp_sin].codigo_indec],
    "millones": float(_dp_t.millones.sum()), "pais_hab": float(_dp_pais_hab),
    "top": [_dp_o.iloc[-1].territorio, float(_dp_o.iloc[-1].por_habitante)], "top2": [_dp_o.iloc[-2].territorio, float(_dp_o.iloc[-2].por_habitante)],
    "bajo": [_dp_o.iloc[0].territorio, float(_dp_o.iloc[0].por_habitante)],
    "mayor": [_dp_m.iloc[-1].territorio, r1(_dp_m.iloc[-1].millones / _dp_t.millones.sum() * 100)],
    "arriba_pais": int((_dp_t.por_habitante > _dp_pais_hab).sum()),
    **{f"pct_{g}": r1(_dp_t[k].sum().sum() / _dp_t.millones.sum() * 100) for g, k in DP_GRUPOS.items()},
    "bonos_mitad": int((_dp_t.pct_bonos > 50).sum()), "sin_bonos": [r.territorio for r in _dp_t.itertuples() if r.bonos == 0],
    "nacion_mitad": [r.territorio for r in _dp_t.sort_values("pct_nacion", ascending=False).itertuples() if r.pct_nacion > 50],
}
agregar(_dp_t.assign(periodo=DP_PERIODO, valor=_dp_t.por_habitante), "deuda_provincial_por_habitante", "pesos por habitante",
        "Subsecretaría de Coordinación Fiscal Provincial e INDEC")

# Sociedades comerciales constituidas por año y provincia del domicilio fiscal (Registro Nacional de Sociedades, Ministerio de Justicia, plan de
# mejora, sección 10, aprobada por el autor el 28 de octubre de 2026). 01 recorre el registro entero del año más nuevo y guarda cuántos CUIT
# hay por año del contrato social, provincia y tipo (jus_sociedades_resumen.csv). El último año completo es el anterior al del registro. Es el
# registro de hoy: una sociedad que se dio de baja puede no estar, así que los años viejos pueden quedar cortos. Cada 100.000 habitantes, con la
# población del INDEC de ese año. Las sociedades por acciones simplificadas (SAS) existen desde la Ley 27.349, de 2017
soc_d = pd.read_csv(CRUDO / "jus_sociedades_resumen.csv")
soc_d["anio"] = pd.to_numeric(soc_d.anio_contrato, errors="coerce")
SOC_REG = int(soc_d.registro.max())
SOC_ULT = SOC_REG - 1
soc_d = soc_d[soc_d.anio.between(2010, SOC_ULT)].copy()
soc_d["codigo_indec"] = soc_d.provincia_fiscal.map(lambda n: "02" if norm(n) == "ciudad autonoma buenos aires" else codigo(n))
soc_d["sas"] = soc_d.tipo_societario.eq("SOCIEDAD POR ACCION SIMPLIFICADA") * soc_d.sociedades
_soc_u = soc_d[soc_d.anio == SOC_ULT]
assert set(_soc_u.codigo_indec.dropna()) == set(POB), "sociedades: faltan provincias en el último año"
sociedades_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
_soc_g = lambda a, k="sociedades": soc_d[soc_d.anio == a].groupby("codigo_indec")[k].sum()
sociedades_provincias["sociedades"] = sociedades_provincias.codigo_indec.map(_soc_g(SOC_ULT))
sociedades_provincias["sociedades_anterior"] = sociedades_provincias.codigo_indec.map(_soc_g(SOC_ULT - 1)).fillna(0)
sociedades_provincias["pct_sas"] = sociedades_provincias.codigo_indec.map(_soc_g(SOC_ULT, "sas")) / sociedades_provincias.sociedades * 100
sociedades_provincias["poblacion"] = sociedades_provincias.codigo_indec.map(pob_anio(SOC_ULT, "sociedades_provincias"))
sociedades_provincias["cada_100000"] = sociedades_provincias.sociedades / sociedades_provincias.poblacion * 1e5
sociedades_pais = soc_d.groupby("anio").agg(sociedades=("sociedades", "sum"), sas=("sas", "sum")).reset_index().astype(int)
sociedades_pais["otras"] = sociedades_pais.sociedades - sociedades_pais.sas
_soc_o = sociedades_provincias.sort_values("cada_100000")
_soc_p = sociedades_pais.set_index("anio")
SOC_RES = {
    "anio": SOC_ULT, "registro": SOC_REG, "ini": int(sociedades_pais.anio.min()),
    "total": int(_soc_p.at[SOC_ULT, "sociedades"]), "total_ant": int(_soc_p.at[SOC_ULT - 1, "sociedades"]),
    "pais": r1(_soc_p.at[SOC_ULT, "sociedades"] / sum(POB_POR_ANIO[(c, SOC_ULT)] for c in POB) * 1e5),
    "pct_sas": r1(_soc_p.at[SOC_ULT, "sas"] / _soc_p.at[SOC_ULT, "sociedades"] * 100),
    "max": [int(_soc_p.sociedades.idxmax()), int(_soc_p.sociedades.max())],
    "top": [_soc_o.iloc[-1].territorio, r1(_soc_o.iloc[-1].cada_100000)], "top2": [_soc_o.iloc[-2].territorio, r1(_soc_o.iloc[-2].cada_100000)],
    "bajo": [_soc_o.iloc[0].territorio, r1(_soc_o.iloc[0].cada_100000)],
    "caba_pct": r1(sociedades_provincias.set_index("codigo_indec").at["02", "sociedades"] / _soc_p.at[SOC_ULT, "sociedades"] * 100),
}
agregar(sociedades_provincias.assign(periodo=str(SOC_ULT), valor=sociedades_provincias.cada_100000), "sociedades_comerciales_constituidas_cada_100000",
        "sociedades cada 100.000 habitantes", "Ministerio de Justicia, Registro Nacional de Sociedades, e INDEC")

# Tasa de natalidad por provincia (DEIS), nacidos vivos cada 1.000 habitantes
na = pd.read_csv(CRUDO / "deis_natalidad.csv", encoding="utf-8-sig")
na["anio"] = na.indice_tiempo.astype(str).str[-4:].astype(int)
na = na.melt(id_vars="anio", value_vars=[c for c in na.columns if c.startswith("natalidad_")], var_name="k", value_name="valor").dropna()
na["codigo_indec"] = na.k.str.replace("natalidad_", "").map(lambda x: "00" if x == "argentina" else codigo(x.replace("_", " ")))
assert na.codigo_indec.notna().all(), "Hay provincias de natalidad sin codigo"
ANIO_NAT = int(na.anio.max())
natalidad = na[na.anio == ANIO_NAT].set_index("codigo_indec").valor

# ---------------------------------------------------------------- petróleo y gas (etapa 18, octubre de 2026)
# Capítulo IV de la Resolución SE 319/1993: las empresas declaran cada mes la producción de cada pozo (Secretaría de Energía).
# El país sale de la serie mensual por cuenca y tipo de recurso que publica la Secretaría, la más al día. Provincias, empresas y
# Vaca Muerta salen del archivo agrupado por yacimiento y formación y los pozos de los archivos por pozo (resumidos en
# 01_descargar.py), que suman lo mismo que esa serie (verificado mes a mes en octubre de 2026). Las declaraciones llegan con atraso:
# en esos archivos un mes cuenta solo si suma al menos el 99% de la serie del país. Petróleo en m3 y gas en miles de m3; los
# barriles usan el mismo factor que la Secretaría aplica en su serie (se lee de la serie, no se escribe a mano).
sp_ = pd.read_csv(CRUDO / "se_petroleo_cuenca.csv", encoding="utf-8-sig")
sg_ = pd.read_csv(CRUDO / "se_gas_cuenca.csv", encoding="utf-8-sig")
BBL = float((sp_.kbbl_diario * 1000 / sp_.total_diario).median())  # barriles por metro cúbico
assert 6.28 < BBL < 6.30, f"factor de barriles inesperado: {BBL}"
sp_ = sp_.rename(columns=lambda c: c if c == "indice_tiempo" else c + "_p")
sg_ = sg_.rename(columns=lambda c: c if c == "indice_tiempo" else c.replace("produccion_gas_natural_", "").replace("produccion_", "").replace("_gas", "") + "_g")
hm = sp_.merge(sg_, on="indice_tiempo")
hm["fecha"] = pd.to_datetime(hm.indice_tiempo + "-01")
hm["dias"] = hm.fecha.dt.days_in_month
CUENCAS = {"neuquina": "Neuquina", "gsj": "Golfo San Jorge", "austral": "Austral", "noroeste": "Noroeste", "cuyana": "Cuyana"}
hidro_m = pd.DataFrame({"periodo": hm.indice_tiempo, "anio": hm.fecha.dt.year, "mes": hm.fecha.dt.month})
kbd = lambda m3: m3 / hm.dias * BBL / 1000          # m3 en el mes -> miles de barriles por día
mmd = lambda km3: km3 / hm.dias / 1000              # miles de m3 en el mes -> millones de m3 por día
hidro_m["pet_conv"] = kbd(hm.total_p - hm.shale_p - hm.tight_p)
hidro_m["pet_shale"], hidro_m["pet_tight"], hidro_m["pet_total"] = kbd(hm.shale_p), kbd(hm.tight_p), kbd(hm.total_p)
hidro_m["gas_conv"] = mmd(hm.total_g - hm.shale_g - hm.tight_g)
hidro_m["gas_shale"], hidro_m["gas_tight"], hidro_m["gas_total"] = mmd(hm.shale_g), mmd(hm.tight_g), mmd(hm.total_g)
for k in CUENCAS:
    hidro_m[f"pet_{k}"], hidro_m[f"gas_{k}"] = kbd(hm[f"cuenca_{k}_p"]), mmd(hm[f"cuenca_{k}_g"])
hidro_m["pct_pet_nc"] = (hidro_m.pet_shale + hidro_m.pet_tight) / hidro_m.pet_total * 100
hidro_m["pct_gas_nc"] = (hidro_m.gas_shale + hidro_m.gas_tight) / hidro_m.gas_total * 100
# el último mes cuenta si su total llega al 90% del promedio de los tres anteriores (las declaraciones llegan con atraso).
# Solo se miran los últimos meses: una caída real en el medio de la serie, como la de 2020, no se toca
while len(hidro_m) > 4 and any(hidro_m[k].iloc[-1] < .9 * hidro_m[k].iloc[-4:-1].mean() for k in ("pet_total", "gas_total")):
    hidro_m = hidro_m.iloc[:-1]
HM_ULT = hidro_m.iloc[-1]
_cols_h = ["pet_conv", "pet_shale", "pet_tight", "pet_total", "gas_conv", "gas_shale", "gas_tight", "gas_total"]
_dias_m = hidro_m.periodo.map(hm.set_index("indice_tiempo").dias)
_pond = hidro_m[_cols_h].mul(_dias_m, axis=0).assign(dias=_dias_m, anio=hidro_m.anio).groupby("anio").sum()
_n_meses = hidro_m.groupby("anio").size()
hidro_a = _pond[_cols_h].div(_pond.dias, axis=0)[_n_meses == 12].reset_index()
hidro_a["pct_pet_nc"] = (hidro_a.pet_shale + hidro_a.pet_tight) / hidro_a.pet_total * 100
hidro_a["pct_gas_nc"] = (hidro_a.gas_shale + hidro_a.gas_tight) / hidro_a.gas_total * 100
HA_ULT, HA_INI = hidro_a.iloc[-1], hidro_a.iloc[0]
_ha_min_p, _ha_min_g = hidro_a.loc[hidro_a.pet_total.idxmin()], hidro_a.loc[hidro_a.gas_total.idxmin()]
_pm = hidro_m.set_index("periodo")
_max_previo = hidro_m.iloc[:-1].loc[hidro_m.iloc[:-1].pet_total.idxmax()]
_hc = hm[hm.indice_tiempo.isin(hidro_m.periodo)]
YTD_H = {"pet": en_lo_que_va(_hc.fecha, _hc.total_p), "gas": en_lo_que_va(_hc.fecha, _hc.total_g)}
for col, var, uni in [("pet_total", "produccion_petroleo", "miles de barriles por dia"), ("gas_total", "produccion_gas_natural", "millones de m3 por dia"),
                      ("pct_pet_nc", "petroleo_no_convencional", "% de la produccion de petroleo"), ("pct_gas_nc", "gas_no_convencional", "% de la produccion de gas")]:
    d = hidro_a[["anio", col]].rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, uni, "Secretaria de Energia, Capitulo IV (Res. SE 319/1993)")

# Provincias, empresas y Vaca Muerta: los doce meses completos más recientes del archivo agrupado
pr_ = pd.read_csv(CRUDO / "se_produccion_resumen.csv")
pr_["periodo"] = pr_.anio.astype(str) + "-" + pr_.mes.astype(str).str.zfill(2)
_tot = pr_.groupby("periodo")[["prod_pet", "prod_gas"]].sum()
_ref = hm.set_index("indice_tiempo")[["total_p", "total_g"]]
_comp = [p for p in _tot.index if p in _ref.index and _tot.prod_pet[p] >= .99 * _ref.total_p[p] and _tot.prod_gas[p] >= .99 * _ref.total_g[p]]
AG_ULT = max(_comp)
VENTANA = [str(x) for x in pd.period_range(end=AG_ULT, periods=12, freq="M")]
assert all(p in _comp for p in VENTANA), "faltan meses completos en el archivo agrupado de producción"
VENTANA_10 = [str(x) for x in pd.period_range(end=pd.Period(AG_ULT, "M") - 120, periods=12, freq="M")]
_dias_v = sum(pd.Period(p, "M").days_in_month for p in VENTANA)
MAR = "mar"  # yacimientos en el mar a más de 12 millas: jurisdicción nacional ("Estado Nacional" en la fuente)
pr_["codigo_indec"] = pr_.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t))
assert pr_.codigo_indec.notna().all(), f"provincias sin código en la producción: {pr_[pr_.codigo_indec.isna()].provincia.unique()}"
pr_["nc"] = pr_.tipo.isin(["shale", "tight"])


def ventana(d, meses):
    x = d[d.periodo.isin(meses)]
    dias = sum(pd.Period(p, "M").days_in_month for p in meses)
    g = x.groupby("codigo_indec")
    out = pd.DataFrame({"pet_kbd": g.prod_pet.sum() / dias * BBL / 1000, "gas_mmm3d": g.prod_gas.sum() / dias / 1000,
                        "pet_nc": x[x.nc].groupby("codigo_indec").prod_pet.sum() / dias * BBL / 1000,
                        "gas_nc": x[x.nc].groupby("codigo_indec").prod_gas.sum() / dias / 1000,
                        "pet_vm": x[x.vaca_muerta].groupby("codigo_indec").prod_pet.sum() / dias * BBL / 1000}).fillna(0)
    return out


_v, _v10 = ventana(pr_, VENTANA), ventana(pr_, VENTANA_10)
hidro_prov = _v.join(_v10[["pet_kbd", "gas_mmm3d"]].rename(columns=lambda c: c + "_antes"), how="outer").fillna(0).reset_index()
hidro_prov = hidro_prov[(hidro_prov.pet_kbd + hidro_prov.gas_mmm3d + hidro_prov.pet_kbd_antes + hidro_prov.gas_mmm3d_antes) > .05]
hidro_prov["territorio"] = hidro_prov.codigo_indec.map(lambda c: "Mar argentino" if c == MAR else CORTO[c])
hidro_prov["pct_pet_pais"] = hidro_prov.pet_kbd / hidro_prov.pet_kbd.sum() * 100
hidro_prov["pct_gas_pais"] = hidro_prov.gas_mmm3d / hidro_prov.gas_mmm3d.sum() * 100
hidro_prov["pct_pet_nc"] = (hidro_prov.pet_nc / hidro_prov.pet_kbd * 100).where(hidro_prov.pet_kbd > 0)
hidro_prov["pct_gas_nc"] = (hidro_prov.gas_nc / hidro_prov.gas_mmm3d * 100).where(hidro_prov.gas_mmm3d > 0)
hidro_prov = hidro_prov[["codigo_indec", "territorio", "pet_kbd", "gas_mmm3d", "pct_pet_pais", "pct_gas_pais", "pct_pet_nc", "pct_gas_nc",
                         "pet_vm", "pet_kbd_antes", "gas_mmm3d_antes"]].sort_values("pet_kbd", ascending=False)
_vm_kbd = float(hidro_prov.pet_vm.sum())
# producción anual de cada provincia (años completos del archivo agrupado), para "si Neuquén fuera un país"
_pa = pr_[pr_.periodo.isin(_comp)].groupby(["anio", "codigo_indec"])[["prod_pet", "prod_gas"]].sum().reset_index()
_meses_pa = pr_[pr_.periodo.isin(_comp)].groupby("anio").periodo.nunique()
_pa = _pa[_pa.anio.map(_meses_pa) == 12]
_pa["dias"] = _pa.anio.map(lambda a: 366 if pd.Timestamp(f"{a}-12-31").is_leap_year else 365)
_pa["pet_kbd"], _pa["gas_mmm3d"] = _pa.prod_pet / _pa.dias * BBL / 1000, _pa.prod_gas / _pa.dias / 1000
# La serie anual por provincia no va a la tabla larga: el archivo agrupado tiene algunos meses viejos incompletos (enero de 2007,
# junio de 2015, enero de 2019 y septiembre de 2024 suman entre 84% y 96% de la serie del país) y esos años quedarían con huecos


FORMA_SOC = re.compile(r"[\s,]*(\(?sucursal[^)]*\)?|ltd\.?|s\.?\s?a\.?\s?u\.?|s\.?\s?a\.?\s?p\.?\s?e\.?\s?m\.?|s\.?\s?a\.?|s\.?\s?r\.?\s?l\.?"
                       r"|s\.?\s?l\.?|sau|sas|s\.\s?e\.?|-)$", re.I)
SIGLAS_EMP = {"YPF", "CGC", "PCR", "GYP"}
# la fuente escribe los nombres en mayúsculas y sin tildes (plan de mejora, R10): "PAMPA ENERGIA S.A." se lee "Pampa Energía"
TILDES_EMP = {"energia": "Energía", "ingenieria": "Ingeniería", "petroleos": "Petróleos", "petroquimica": "Petroquímica", "trebol": "Trébol",
              "quimica": "Química", "compania": "Compañía"}
# sociedades de un mismo grupo que se muestran juntas (decisión del autor del 3 de noviembre de 2026): Pluspetrol Cuenca Neuquina es la
# sociedad con la que Pluspetrol compró en 2024 las áreas de ExxonMobil en Neuquén. La columna "empresa" conserva el nombre de cada sociedad
GRUPO_EMP = {"Pluspetrol Cuenca Neuquina": "Pluspetrol"}


def nombre_empresa(n):
    """Nombre corto de una empresa para los gráficos, sin la forma societaria (la tabla conserva el nombre de la fuente)."""
    t, antes = str(n).strip(), None
    while t != antes:
        antes, t = t, FORMA_SOC.sub("", t).strip(" .,")
    t = " ".join(w if w.upper() in SIGLAS_EMP or not w.isalpha() else w.lower() if i and w.lower() in ("de", "del", "la", "las", "los", "y")
                 else TILDES_EMP.get(w.lower(), w.capitalize()) for i, w in enumerate(t.split()))
    return GRUPO_EMP.get(t, t)


emp_h = pd.read_csv(CRUDO / "se_produccion_empresas.csv")
emp_h["periodo"] = emp_h.anio.astype(str) + "-" + emp_h.mes.astype(str).str.zfill(2)
# las cuotas van por grupo (GRUPO_EMP): "empresa" lista las sociedades de la fuente que suma cada nombre
_eh = emp_h[emp_h.periodo.isin(VENTANA)].assign(nombre=lambda x: x.empresa.map(nombre_empresa))
_e = _eh.groupby("nombre")[["prod_pet", "prod_gas"]].sum()
_e["empresa"] = _eh.groupby("nombre").empresa.agg(lambda x: " y ".join(sorted(set(x))))
_e["pct_pet"], _e["pct_gas"] = _e.prod_pet / _e.prod_pet.sum() * 100, _e.prod_gas / _e.prod_gas.sum() * 100
_top = sorted(set(_e.nlargest(8, "prod_pet").index) | set(_e.nlargest(8, "prod_gas").index), key=lambda x: -_e.loc[x, "prod_pet"])
hidro_emp = _e.loc[_top].reset_index()
_resto = _e.drop(_top)[["prod_pet", "prod_gas", "pct_pet", "pct_gas"]].sum()
hidro_emp = pd.concat([hidro_emp, pd.DataFrame([{"nombre": "Otras empresas", "empresa": "Otras empresas",
                                                  **_resto[["prod_pet", "prod_gas", "pct_pet", "pct_gas"]].to_dict()}])], ignore_index=True)
hidro_emp["pet_kbd"], hidro_emp["gas_mmm3d"] = hidro_emp.prod_pet / _dias_v * BBL / 1000, hidro_emp.prod_gas / _dias_v / 1000
hidro_emp = hidro_emp[["nombre", "empresa", "pet_kbd", "pct_pet", "gas_mmm3d", "pct_gas"]]
_n_emp_pet = int((_e.prod_pet > 0).sum())

# Pozos que produjeron petróleo o gas: el último mes completo de los archivos por pozo. La producción por pozo es la del mes
# dividida por los días del mes, contando solo los pozos que produjeron (no por los días efectivos de cada pozo)
po_ = pd.read_csv(CRUDO / "se_pozos_resumen.csv")
po_["periodo"] = po_.anio.astype(str) + "-" + po_.mes.astype(str).str.zfill(2)
_tp = po_.groupby("periodo")[["prod_pet", "prod_gas"]].sum()
_pc = [p for p in _tp.index if p in _ref.index and _tp.prod_pet[p] >= .99 * _ref.total_p[p] and _tp.prod_gas[p] >= .99 * _ref.total_g[p]]
PO_ULT = max(_pc)
_dpo = pd.Period(PO_ULT, "M").days_in_month
_u = po_[po_.periodo == PO_ULT]
TIPOS_H = {"convencional": "Convencionales", "shale": "Shale", "tight": "Tight"}
pozos_tipo = _u[_u.tipo.isin(TIPOS_H)].groupby("tipo")[["pozos", "pozos_pet", "pozos_gas", "prod_pet", "prod_gas"]].sum().reindex(list(TIPOS_H)).reset_index()
pozos_tipo["nombre"] = pozos_tipo.tipo.map(TIPOS_H)
pozos_tipo["m3d_pozo_pet"] = pozos_tipo.prod_pet / pozos_tipo.pozos_pet / _dpo
pozos_tipo["bpd_pozo_pet"] = pozos_tipo.m3d_pozo_pet * BBL
pozos_tipo["miles_m3d_pozo_gas"] = pozos_tipo.prod_gas / pozos_tipo.pozos_gas / _dpo
pozos_tipo["pct_pozos"] = pozos_tipo.pozos / pozos_tipo.pozos.sum() * 100
pozos_tipo["pct_pet"] = pozos_tipo.prod_pet / _u.prod_pet.sum() * 100
pozos_tipo["pct_gas"] = pozos_tipo.prod_gas / _u.prod_gas.sum() * 100
pozos_tipo = pozos_tipo[["tipo", "nombre", "pozos", "pozos_pet", "pozos_gas", "m3d_pozo_pet", "bpd_pozo_pet", "miles_m3d_pozo_gas", "pct_pozos", "pct_pet", "pct_gas"]]
_u = _u.assign(codigo_indec=_u.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t)))
pozos_prov = _u.pivot_table(index="codigo_indec", columns="tipo", values="pozos", aggfunc="sum").reindex(columns=list(TIPOS_H)).fillna(0).astype(int)
pozos_prov["total"] = pozos_prov.sum(axis=1)
pozos_prov = pozos_prov[pozos_prov.total > 0].reset_index()
pozos_prov["territorio"] = pozos_prov.codigo_indec.map(lambda c: "Mar argentino" if c == MAR else CORTO[c])
pozos_prov = pozos_prov[["codigo_indec", "territorio", "convencional", "shale", "tight", "total"]].sort_values("total", ascending=False)
_pt = pozos_tipo.set_index("tipo")

# Fracturas de pozos (Adjunto IV de la Secretaría de Energía, etapa 19): una fila por fractura informada, con la fecha de inicio, las
# etapas, la rama horizontal, la arena y el agua. Se cuentan las de formaciones no convencionales (shale y tight) por el año en que
# empezó la fractura, desde 2013: desde ese año las fracturas informadas cubren casi todos los pozos de Vaca Muerta que empiezan a
# producir. Las empresas las informan con demora (en 2022 a 2025, a los cuatro meses de terminado el mes estaba cargado cerca del 60%
# de sus etapas y al año, cerca del 85%): por eso van años completos y no meses, y el último año completo puede subir. Las fechas
# posteriores a la última carga son errores de la fuente y no se usan.
fr_ = pd.read_csv(CRUDO / "se_fracturas.csv", low_memory=False)
fr_["ini"] = pd.to_datetime(fr_.fecha_inicio_fractura, errors="coerce")
_carga_fr = pd.to_datetime(fr_.fecha_data, errors="coerce").max()
fr_ = fr_[fr_.ini.notna() & (fr_.ini <= _carga_fr) & fr_.tipo_reservorio.eq("NO CONVENCIONAL")].copy()
fr_["anio"] = fr_.ini.dt.year
fr_["vm"] = fr_.formacion_productiva.fillna("").str.strip().str.lower().eq("vaca muerta")
fr_["arena_tn"] = fr_.arena_bombeada_nacional_tn.fillna(0) + fr_.arena_bombeada_importada_tn.fillna(0)
# un año cuenta recién cuando pasó medio año de carga: a los seis meses ya llegó la mayor parte de sus fracturas
FR_INI, FR_ULT = 2013, int(_carga_fr.year) - (1 if _carga_fr.month >= 7 else 2)
assert FR_ULT >= 2024, "los datos de fracturas no llegan al último año completo"
_fra = fr_[fr_.anio.between(FR_INI, FR_ULT)]
fracturas = _fra.groupby("anio").agg(etapas=("cantidad_fracturas", "sum"), pozos=("idpozo", "nunique"), arena_tn=("arena_tn", "sum"),
                                    agua_m3=("agua_inyectada_m3", "sum"))
fracturas["etapas_vm"] = _fra[_fra.vm].groupby("anio").cantidad_fracturas.sum()
fracturas = fracturas.reindex(range(FR_INI, FR_ULT + 1)).fillna(0)
fracturas["etapas_otras"] = fracturas.etapas - fracturas.etapas_vm
fracturas = fracturas.reset_index()[["anio", "etapas", "etapas_vm", "etapas_otras", "pozos", "arena_tn", "agua_m3"]]
for c in ["etapas", "etapas_vm", "etapas_otras", "pozos"]:
    fracturas[c] = fracturas[c].astype(int)
# Diseño de los pozos de Vaca Muerta por año: cada pozo una vez (algunos tienen más de una fractura informada), en el año de su
# primera fractura. Rama horizontal: la más larga informada para el pozo, solo si es mayor que cero (los verticales informan cero)
_pvm = fr_[fr_.vm].groupby("idpozo").agg(anio=("anio", "min"), etapas=("cantidad_fracturas", "sum"), rama=("longitud_rama_horizontal_m", "max"),
                                         arena_tn=("arena_tn", "sum"))
_pvm = _pvm[_pvm.anio.between(FR_INI, FR_ULT)]
diseno_vm = _pvm.groupby("anio").agg(pozos=("etapas", "size"), etapas_pozo=("etapas", "mean"), arena_pozo_tn=("arena_tn", "mean")).join(
    _pvm[_pvm.rama > 0].groupby("anio").rama.mean().rename("rama_m")).reset_index()
diseno_vm = diseno_vm[["anio", "pozos", "rama_m", "etapas_pozo", "arena_pozo_tn"]]
_dv = diseno_vm.set_index("anio")
DV_INI = int(diseno_vm[diseno_vm.pozos >= 50].anio.min())  # el primer año con al menos 50 pozos, para no comparar con un puñado
FR_U, FR_A = fracturas.set_index("anio").loc[FR_ULT], fracturas.set_index("anio").loc[FR_ULT - 1]
agregar(fracturas.rename(columns={"anio": "periodo", "etapas": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "etapas_fractura_no_convencional", "etapas de fractura por año", "Secretaria de Energia, datos de fractura de pozos (Adjunto IV)")

# Pozos terminados por mes, tipo y provincia (Secretaría de Energía, desde 2009): por año completo y, por provincia, los doce meses
# más recientes ("Estado Nacional" es el mar a más de 12 millas, como en la producción)
pt_ = pd.read_csv(CRUDO / "se_pozos_terminados.csv")
pt_["periodo"] = pt_.anio.astype(str) + "-" + pt_.mes.astype(str).str.zfill(2)
pt_["codigo_indec"] = pt_.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t))
assert pt_.codigo_indec.notna().all(), f"provincias sin código en los pozos terminados: {pt_[pt_.codigo_indec.isna()].provincia.unique()}"
TIPOS_PT = {"Explotación": "explotacion", "Exploración": "exploracion", "Avanzada": "avanzada", "Servicio": "servicio"}
assert set(pt_.tipo_pozo) <= set(TIPOS_PT), set(pt_.tipo_pozo) - set(TIPOS_PT)
pt_["tipo"] = pt_.tipo_pozo.map(TIPOS_PT)
PT_ULT_M = pt_.periodo.max()
PT_ULT = int(PT_ULT_M[:4]) - (0 if PT_ULT_M.endswith("-12") else 1)  # último año completo
pozos_term = pt_[pt_.anio <= PT_ULT].pivot_table(index="anio", columns="tipo", values="cantidad_pozos", aggfunc="sum").reindex(
    columns=list(TIPOS_PT.values())).fillna(0).astype(int)
pozos_term["total"] = pozos_term.sum(axis=1)
pozos_term = pozos_term.reset_index()
_v12 = [str(p) for p in pd.period_range(end=pd.Period(PT_ULT_M, "M"), periods=12, freq="M")]
_v12a = [str(p) for p in pd.period_range(end=pd.Period(PT_ULT_M, "M") - 12, periods=12, freq="M")]
pozos_term_prov = pt_[pt_.periodo.isin(_v12)].pivot_table(index="codigo_indec", columns="tipo", values="cantidad_pozos", aggfunc="sum").reindex(
    columns=list(TIPOS_PT.values())).fillna(0).astype(int)
pozos_term_prov["total"] = pozos_term_prov.sum(axis=1)
pozos_term_prov["total_antes"] = pt_[pt_.periodo.isin(_v12a)].groupby("codigo_indec").cantidad_pozos.sum().reindex(pozos_term_prov.index).fillna(0).astype(int)
pozos_term_prov = pozos_term_prov[pozos_term_prov.total > 0].reset_index()
pozos_term_prov["territorio"] = pozos_term_prov.codigo_indec.map(lambda c: "Mar argentino" if c == MAR else CORTO[c])
pozos_term_prov["pct"] = pozos_term_prov.total / pozos_term_prov.total.sum() * 100
pozos_term_prov = pozos_term_prov[["codigo_indec", "territorio", "explotacion", "exploracion", "avanzada", "servicio", "total", "total_antes", "pct"]].sort_values("total", ascending=False)
_ptu, _pta = pozos_term.set_index("anio").loc[PT_ULT], pozos_term.set_index("anio")
_pt_max = pozos_term.loc[pozos_term.total.idxmax()]
agregar(pozos_term.rename(columns={"anio": "periodo", "total": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "pozos_terminados", "pozos terminados por año", "Secretaria de Energia, perforacion de pozos de petroleo y gas")

# Productividad de los pozos de shale de Vaca Muerta según el año en que empezaron a producir (etapa 19, como la infografía de la
# Secretaría de Energía): producción del primer año de los pozos petrolíferos (doce meses calendario desde el primer mes con
# producción, los meses sin declaración cuentan cero), por pozo y por cada 1.000 metros de rama horizontal (la rama sale de las
# fracturas), y las curvas de producción acumulada por año de inicio. Solo años de inicio completos: los que tienen a todos sus
# pozos con doce meses de historia (los de diciembre necesitan datos hasta noviembre del año siguiente).
pnc_ = pd.read_csv(CRUDO / "se_pozos_nc.csv")
cos_ = pd.read_csv(CRUDO / "se_pozos_nc_cosechas.csv")
_ult_nc = pd.Period(pnc_.ultimo_mes.max(), "M")
COS_ULT = (_ult_nc - 11).year - (0 if (_ult_nc - 11).month == 12 else 1)
_vmo = pnc_[pnc_.formacion.str.upper().eq("VMUT") & pnc_.subtipo.eq("SHALE") & pnc_.tipo_pozo.eq("Petrolífero") & pnc_.pet_12m_m3.notna()].copy()
_vmo["anio"] = _vmo.inicio.str[:4].astype(int)
_vmo["rama"] = _vmo.idpozo.map(fr_.groupby("idpozo").longitud_rama_horizontal_m.max())
_porp = _vmo.groupby("anio").agg(pozos=("idpozo", "size"), pet_12m_m3=("pet_12m_m3", "mean"))
COS_INI = int(_porp[_porp.pozos >= 30].index.min())  # el primer año con al menos 30 pozos, para no comparar con un puñado
_conr = _vmo[_vmo.rama > 100]
_porm = _conr.groupby("anio").agg(pozos_rama=("idpozo", "size"), rama_m=("rama", "mean"))
_porm["m3_por_1000m"] = (_conr.pet_12m_m3 / _conr.rama * 1000).groupby(_conr.anio).mean()
RAMA_DESDE = int(_porm[_porm.pozos_rama >= 50].index.min())  # desde ahí casi todos los pozos informan la rama
productividad_vm = _porp.join(_porm).loc[COS_INI:COS_ULT].reset_index()
productividad_vm["pet_12m_kbbl"] = productividad_vm.pet_12m_m3 * BBL / 1000
productividad_vm["bbl_por_1000m"] = (productividad_vm.m3_por_1000m * BBL).where(productividad_vm.anio >= RAMA_DESDE)
productividad_vm.loc[productividad_vm.anio < RAMA_DESDE, ["pozos_rama", "rama_m"]] = None
productividad_vm = productividad_vm[["anio", "pozos", "pet_12m_kbbl", "pozos_rama", "rama_m", "bbl_por_1000m"]]
_pvd = productividad_vm.set_index("anio")
_pvd_m = _pvd.dropna(subset=["bbl_por_1000m"])
# curvas de producción acumulada (miles de barriles por pozo) de un año de inicio cada dos, terminando en el último completo
_c = cos_[cos_.tipo_pozo.eq("Petrolífero") & cos_.cosecha.between(COS_INI, COS_ULT)]
COS_CURVAS = [a for a in range(COS_ULT, COS_INI - 1, -2)][::-1]
curvas_vm = _c[_c.cosecha.isin(COS_CURVAS)].pivot_table(index="mes", columns="cosecha", values="acum_pet_m3").mul(BBL / 1000)
curvas_vm.columns = [f"c{a}" for a in curvas_vm.columns]
curvas_vm = curvas_vm.reset_index()
_cv = curvas_vm.set_index("mes")
agregar(productividad_vm.rename(columns={"anio": "periodo", "pet_12m_kbbl": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "petroleo_primer_anio_pozo_vaca_muerta", "miles de barriles por pozo en sus primeros doce meses", "Secretaria de Energia, produccion por pozo (Capitulo IV)")

# Mapa de los pozos no convencionales (etapa 19): cada pozo que produjo alguna vez, con su ubicación, su empresa, su área, el año en
# que empezó y lo que produjo el último mes de datos. Las áreas de concesión (sitio/datos/concesiones.topo.json, de
# scripts/geometria_concesiones.py) llevan la producción del último año completo de la producción por área, unida por el código SESCO.
pozos_nc = pnc_.copy()
pozos_nc["empresa"] = pozos_nc.empresa.map(nombre_empresa)
pozos_nc["tipo"] = pozos_nc.tipo_pozo.map({"Petrolífero": "Petróleo", "Gasífero": "Gas"}).fillna("Otro")
pozos_nc["recurso"] = pozos_nc.subtipo.str.capitalize()
_dias_u = _ult_nc.days_in_month
pozos_nc["pet_bpd"] = pozos_nc.pet_ult_m3 * BBL / _dias_u
pozos_nc["gas_miles_m3d"] = pozos_nc.gas_ult_miles_m3 / _dias_u
pozos_nc["area"] = pozos_nc.area.str.strip()
pozos_nc = pozos_nc[["sigla", "empresa", "area", "area_id", "provincia", "recurso", "tipo", "inicio", "x", "y", "pet_bpd", "gas_miles_m3d"]].round(
    {"x": 4, "y": 4, "pet_bpd": 1, "gas_miles_m3d": 1})
_activo = (pozos_nc.pet_bpd > 0) | (pozos_nc.gas_miles_m3d > 0)
_act_nq = pozos_nc[_activo].provincia.map(lambda t: codigo(t)).eq("58")
MAP_CORTES = [2015, 2018, 2021, _ult_nc.year - 2]  # cinco grupos por año de inicio: hasta 2015, 2016 a 2018, ...
assert MAP_CORTES[2] < MAP_CORTES[3], "los grupos de años del mapa se superponen"
_top_areas = pozos_nc[_activo].groupby("area").size().sort_values(ascending=False).head(3)
# Los pozos no convencionales en producción que cuentan los textos (E13 de docs/roadmap/PLAN_MEJORA.md, 26 de octubre de 2026). El listado
# con ubicación (se_pozos_nc.csv) y el resumen por tipo (se_pozos_resumen.csv) se bajan por separado y, si se bajan en días distintos,
# para el mismo mes cuentan unos pozos más o menos: con agosto de 2026, 2.918 y 2.922 de shale. Si llegan al mismo mes, las cantidades
# de las dos fichas salen del resumen, el mismo de la ficha de pozos. Los puntos y las áreas del mapa siguen saliendo del listado
_nc_prov = pozos_prov.set_index("codigo_indec")[["shale", "tight"]].sum(axis=1)
if str(_ult_nc) == PO_ULT:
    MAP_CUENTA = {"activos": int(_pt.pozos[["shale", "tight"]].sum()), "shale": int(_pt.pozos["shale"]), "tight": int(_pt.pozos["tight"]),
                  "pct_nq": r1(_nc_prov.get("58", 0) / _nc_prov.sum() * 100),
                  "otras": [[CORTO[c], int(n)] for c, n in _nc_prov[_nc_prov > 0].sort_values(ascending=False).items() if c not in ("58", "62", "50", "42", MAR)]}
else:
    MAP_CUENTA = {"activos": int(_activo.sum()), "shale": int((pozos_nc[_activo].recurso == "Shale").sum()),
                  "tight": int((pozos_nc[_activo].recurso == "Tight").sum()), "pct_nq": r1(_act_nq.mean() * 100),
                  "otras": [[CORTO[c], int(n)] for c, n in pozos_nc[_activo].provincia.map(lambda t: codigo(t)).value_counts().items()
                            if c not in ("58", "62", "50", "42")]}
_ap = pd.read_csv(CRUDO / "se_produccion_areas.csv")
AREAS_ANIO = int(_ap.anio.max()) - 1  # el último año completo
# Producción por área de concesión (etapa 21, como las páginas por yacimiento de Norsk Petroleum): las áreas que produjeron petróleo o gas
# en el último año completo, con su provincia, su cuenca y la empresa que más produjo en ellas, y lo que produjo cada una cada año desde el
# primero del archivo, convencional y no convencional (shale y tight; lo convencional incluye lo poco que la fuente no clasifica). Sale del
# archivo agrupado por yacimiento y formación, que tiene algunos meses incompletos (ver la producción anual por provincia, más arriba): en
# esos años la producción de cada área puede quedar algo por debajo, la nota los nombra y la serie por área no va a la tabla larga. El mapa
# de los pozos usa la misma tabla de áreas.
CUENCA_AREA = {"NEUQUINA": "Neuquina", "GOLFO SAN JORGE": "Golfo San Jorge", "AUSTRAL": "Austral", "CUYANA": "Cuyana", "NOROESTE": "Noroeste",
               "NORESTE": "Noreste"}
_ar = _ap[_ap.anio <= AREAS_ANIO].copy()
_ar["codigo_indec"] = _ar.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t))
assert _ar.codigo_indec.notna().all(), f"provincias sin código en las áreas de concesión: {_ar[_ar.codigo_indec.isna()].provincia.unique()}"
assert set(_ar.cuenca.dropna()) <= set(CUENCA_AREA), f"cuencas nuevas en las áreas de concesión: {set(_ar.cuenca.dropna()) - set(CUENCA_AREA)}"
_ar_d = _ar.anio.map(lambda a: 366 if pd.Timestamp(f"{a}-12-31").is_leap_year else 365)
_ar["pet_kbd"], _ar["gas_mmm3d"] = _ar.prod_pet / _ar_d * BBL / 1000, _ar.prod_gas / _ar_d / 1000
_ar["pet_nc_kbd"], _ar["gas_nc_mmm3d"] = _ar.pet_nc / _ar_d * BBL / 1000, _ar.gas_nc / _ar_d / 1000
_ar["pet_conv"], _ar["gas_conv"] = (_ar.pet_kbd - _ar.pet_nc_kbd).clip(lower=0), (_ar.gas_mmm3d - _ar.gas_nc_mmm3d).clip(lower=0)
_aru = _ar[_ar.anio == AREAS_ANIO].set_index("idareapermisoconcesion")
assert _aru.index.is_unique and _aru.empresa.notna().all(), "áreas repetidas o sin empresa en el último año completo"
_ar10 = _ar[_ar.anio == AREAS_ANIO - 10].set_index("idareapermisoconcesion")
areas_prod = pd.DataFrame({
    "codigo": _aru.index, "nombre": _aru.area.str.strip().values, "codigo_indec": _aru.codigo_indec.values,
    "territorio": [("Mar argentino" if c == MAR else CORTO[c]) for c in _aru.codigo_indec], "cuenca": _aru.cuenca.map(CUENCA_AREA).values,
    "empresa": _aru.empresa.map(nombre_empresa).values,
    "pet_kbd": _aru.pet_kbd.values, "pct_pet_pais": (_aru.pet_kbd / _aru.pet_kbd.sum() * 100).values,
    "pct_pet_nc": (_aru.pet_nc_kbd / _aru.pet_kbd.where(_aru.pet_kbd > 0) * 100).values,
    "pet_kbd_antes": _ar10.pet_kbd.reindex(_aru.index).fillna(0).values,
    "gas_mmm3d": _aru.gas_mmm3d.values, "pct_gas_pais": (_aru.gas_mmm3d / _aru.gas_mmm3d.sum() * 100).values,
    "pct_gas_nc": (_aru.gas_nc_mmm3d / _aru.gas_mmm3d.where(_aru.gas_mmm3d > 0) * 100).values,
    "gas_mmm3d_antes": _ar10.gas_mmm3d.reindex(_aru.index).fillna(0).values,
}).round(4).sort_values("pet_kbd", ascending=False)
# lo que produjo cada área cada año (solo las que produjeron en el último año completo y los años en que produjeron algo)
areas_serie = _ar.loc[_ar.idareapermisoconcesion.isin(_aru.index), ["idareapermisoconcesion", "anio", "pet_conv", "pet_nc_kbd", "gas_conv", "gas_nc_mmm3d"]].set_axis(
    ["codigo", "anio", "pet_conv", "pet_nc", "gas_conv", "gas_nc"], axis=1).round(4)
areas_serie = areas_serie[areas_serie[["pet_conv", "pet_nc", "gas_conv", "gas_nc"]].sum(axis=1) > 0].sort_values(["codigo", "anio"])
# años con algún mes incompleto en el archivo agrupado: menos del 99% del total del país en petróleo o en gas
AR_INC = sorted({int(p[:4]) for p in _tot.index if p in _ref.index and p not in _comp and int(_ar.anio.min()) <= int(p[:4]) <= AREAS_ANIO})


def _ar_top(k, pct, nc, antes):  # el área que más produjo de un producto en el último año completo
    r = areas_prod.sort_values(k, ascending=False).iloc[0]
    return {"nombre": r.nombre, "territorio": r.territorio, "empresa": r.empresa, "v": float(r[k]), "pct": r1(r[pct]),
            "nc": r1(r[nc]), "antes": float(r[antes])}


def _ar_n50(s):  # cuántas áreas, de mayor a menor, hacen falta para llegar a la mitad del país
    return int((s.sort_values(ascending=False).cumsum() / s.sum() < .5).sum() + 1)


AR_RES = {"areas_ini": int(_ar.anio.min()), "areas_n": int(len(areas_prod)), "areas_n_nc": int(((_aru.pet_nc_kbd > 0) | (_aru.gas_nc_mmm3d > 0)).sum()),
          "areas_top10_pet": r1(areas_prod.pct_pet_pais.nlargest(10).sum()), "areas_top10_gas": r1(areas_prod.pct_gas_pais.nlargest(10).sum()),
          "areas_n50_pet": _ar_n50(_aru.pet_kbd), "areas_n50_gas": _ar_n50(_aru.gas_mmm3d),
          "areas_pet_top": _ar_top("pet_kbd", "pct_pet_pais", "pct_pet_nc", "pet_kbd_antes"),
          "areas_gas_top": _ar_top("gas_mmm3d", "pct_gas_pais", "pct_gas_nc", "gas_mmm3d_antes"), "areas_incompletos": AR_INC}

# Centrales eléctricas (etapa 19): el listado de la Secretaría de Energía, con datos de CAMMESA, trae cada central con su tecnología,
# potencia, provincia y ubicación, pero 177 de 474 no informan potencia (102 de ellas en el mercado mayorista): por eso el mapa las
# muestra sin tamaño y la potencia del país sale de la serie anual de CAMMESA por tecnología. Las tecnologías se agrupan en seis.
cen_ = pd.read_csv(CRUDO / "se_centrales.csv")
cen_["nombre"] = cen_.nombre.map(lambda s: s.encode("latin-1").decode("utf-8") if isinstance(s, str) and "Ã" in s else s)  # doble codificación
GRUPO_CEN = {"Térmica": "Térmica", "Hidroeléctrica": "Hidroeléctrica", "Hidroeléctrica (Menor a 50 Mw)": "Hidroeléctrica", "Nuclear": "Nuclear",
             "Eólica": "Eólica", "Fotovoltaica": "Solar", "Biogas": "Biomasa y biogás", "Biomasa": "Biomasa y biogás"}
assert set(cen_.tecnologia_etiqueta) <= set(GRUPO_CEN), set(cen_.tecnologia_etiqueta) - set(GRUPO_CEN)
cen_["codigo_indec"] = cen_.provincia.map(lambda t: None if pd.isna(t) else "02" if norm(t).startswith("ciudad autonoma") else codigo(t))
# alguna central viene sin provincia en la fuente: queda en el mapa, sin provincia
assert cen_[cen_.provincia.notna()].codigo_indec.notna().all(), f"provincias sin código en las centrales: {cen_[cen_.provincia.notna() & cen_.codigo_indec.isna()].provincia.unique()}"
_xy = cen_.geojson.map(lambda g: json.loads(g)["coordinates"])
centrales = pd.DataFrame({"nombre": cen_.nombre.str.strip(), "tecnologia": cen_.tecnologia_etiqueta.map(GRUPO_CEN), "detalle": cen_.tecnologia_etiqueta,
                          "potencia_mw": cen_.potencia_instalada_mw, "codigo_indec": cen_.codigo_indec, "provincia": cen_.codigo_indec.map(CORTO),
                          "departamento": cen_.departamento, "sistema": cen_.sistema, "x": _xy.str[0].round(4), "y": _xy.str[1].round(4)})
CEN_FECHA = json.loads((CRUDO / "se_centrales_meta.json").read_text(encoding="utf-8"))["actualizado"]
_cn = centrales.tecnologia.value_counts()
# las nucleares del listado y su potencia, frente a la nuclear de CAMMESA (PENDIENTES.md, Territorio 18): CAMMESA cuenta Atucha I (362 MW, parada desde
# 2024 para extender su vida útil) y el listado no la tiene. El texto lo dice solo si la diferencia es justo esa central
_cen_nuc = centrales[centrales.tecnologia == "Nuclear"]
CEN_NUC = [" ".join(w if set(w) <= set("IVX") else w.capitalize() for w in n.split()) for n in _cen_nuc.sort_values("potencia_mw").nombre]
_cen_top = {t: centrales[centrales.tecnologia == t].provincia.value_counts() for t in ("Eólica", "Solar")}
# Potencia instalada del país por tecnología (CAMMESA vía API de Series de Tiempo), MW al cierre de cada año
pot_ = pd.read_csv(CRUDO / "potencia_instalada.csv")
pot_["anio"] = pot_.indice_tiempo.str[:4].astype(int)
potencia = pd.DataFrame({"anio": pot_.anio,
    "termica": pot_.potencia_instalada_ciclos_combinados + pot_.potencia_instalada_turbina_a_gas + pot_.potencia_instalada_turbovapor + pot_.potencia_instalada_motor_diesel,
    "hidraulica": pot_.potencia_instalada_hidraulica + pot_.potencia_instalada_hidraulica_renovable, "nuclear": pot_.potencia_instalada_nuclear,
    "eolica": pot_.potencia_instalada_eolica, "solar": pot_.potencia_instalada_solar, "biogas": pot_.potencia_instalada_biogas, "total": pot_.potencia_instalada_total}).fillna(0)
assert (potencia[["termica", "hidraulica", "nuclear", "eolica", "solar", "biogas"]].sum(axis=1) - potencia.total).abs().max() < 1, "las tecnologías no suman la potencia total"
POT_U = potencia.iloc[-1]
POT_I = potencia[potencia.anio == int(POT_U.anio) - 10].iloc[0]  # diez años antes
agregar(potencia.rename(columns={"anio": "periodo", "total": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "potencia_instalada", "MW", "CAMMESA, via API de Series de Tiempo")

# Consumo de gas por usuario residencial (ENARGAS, etapa 20): gas entregado a los usuarios domiciliarios de las distribuidoras y cantidad
# de esos usuarios, por provincia y mes (cuadro I.10 de los datos operativos). El consumo de un año divide el gas de sus doce meses por el
# promedio de usuarios del año. Las provincias con menos de GAS_MIN usuarios residenciales (redes que recién empiezan) no se comparan.
gas_ = pd.read_csv(CRUDO / "enargas_gas_residencial.csv")
gas_["codigo_indec"] = gas_.provincia.map(codigo)
assert gas_.codigo_indec.notna().all(), gas_[gas_.codigo_indec.isna()].provincia.unique()
gas_["anio"] = gas_.periodo.str[:4].astype(int)
GAS_MIN = 1000
_gas_meses = gas_.groupby("anio").periodo.nunique()
GAS_ULT = int(_gas_meses[_gas_meses == 12].index.max())  # último año completo
GAS_INI = int(gas_.anio.min())
GAS_UM = gas_.periodo.max()  # último mes publicado


def gas_anual(g):  # gas de los meses del año (miles de m³) y promedio de usuarios
    return pd.Series({"usuarios": g.usuarios.mean(), "miles_m3": g.miles_m3.sum()})


_gas_pm = gas_.groupby("periodo")[["usuarios", "miles_m3"]].sum().reset_index()
_gas_pm["anio"] = _gas_pm.periodo.str[:4].astype(int)
gas_pais_a = _gas_pm[_gas_pm.anio <= GAS_ULT].groupby("anio").apply(gas_anual)
gas_pais_a["m3_usuario"] = gas_pais_a.miles_m3 / gas_pais_a.usuarios * 1000
gas_prov_a = gas_[gas_.anio <= GAS_ULT].groupby(["codigo_indec", "anio"]).apply(gas_anual).reset_index()
gas_prov_a["m3_usuario"] = gas_prov_a.miles_m3 / gas_prov_a.usuarios * 1000
GAS_PAIS = gas_pais_a.loc[GAS_ULT]
_gas_u = gas_prov_a[gas_prov_a.anio == GAS_ULT].set_index("codigo_indec")
_gas_ok = _gas_u[_gas_u.usuarios >= GAS_MIN]
_gas_10 = gas_prov_a[(gas_prov_a.anio == GAS_ULT - 10) & (gas_prov_a.usuarios >= GAS_MIN)].set_index("codigo_indec").m3_usuario
gas_usuario_provincias = pd.DataFrame({
    "codigo_indec": _gas_ok.index, "territorio": _gas_ok.index.map(CORTO), "usuarios": _gas_ok.usuarios.round(0).astype(int).values,
    "millones_m3": (_gas_ok.miles_m3 / 1000).round(1).values, "m3_usuario": _gas_ok.m3_usuario.round(1).values,
    "veces_pais": (_gas_ok.m3_usuario / GAS_PAIS.m3_usuario).round(2).values,
    "m3_usuario_10": _gas_ok.index.map(_gas_10).values.round(1),
}).sort_values("m3_usuario", ascending=False).reset_index(drop=True)
gas_usuario_provincias = gas_usuario_provincias.rename(columns={"m3_usuario_10": f"m3_usuario_{GAS_ULT - 10}"})
# serie anual del país y de cada provincia (solo los años con al menos GAS_MIN usuarios), y meses de los últimos cinco años
_gas_s = gas_prov_a[gas_prov_a.usuarios >= GAS_MIN][["anio", "codigo_indec", "m3_usuario"]]
gas_usuario_serie = pd.concat([gas_pais_a.reset_index()[["anio", "m3_usuario"]].assign(codigo_indec="00"), _gas_s], ignore_index=True)
gas_usuario_serie["territorio"] = gas_usuario_serie.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c])
gas_usuario_serie = gas_usuario_serie[["anio", "codigo_indec", "territorio", "m3_usuario"]].round({"m3_usuario": 1})
GAS_MES_DESDE = f"{GAS_ULT - 4}-01"
gas_usuario_mensual = pd.concat([_gas_pm[_gas_pm.periodo >= GAS_MES_DESDE].assign(codigo_indec="00"),
                                 gas_[(gas_.periodo >= GAS_MES_DESDE) & gas_.codigo_indec.isin(_gas_ok.index)]], ignore_index=True)
gas_usuario_mensual["m3_usuario"] = (gas_usuario_mensual.miles_m3 / gas_usuario_mensual.usuarios * 1000).round(2)
gas_usuario_mensual = gas_usuario_mensual[["periodo", "codigo_indec", "m3_usuario"]]
# mes de mayor y de menor consumo, en promedio de los tres últimos años completos
_gas_3 = _gas_pm[(_gas_pm.anio > GAS_ULT - 3) & (_gas_pm.anio <= GAS_ULT)]
_gas_est = (_gas_3.miles_m3 / _gas_3.usuarios * 1000).groupby(_gas_3.periodo.str[5:7].astype(int)).mean()


def gas_hasta_mes(anio, mes):  # m³ por usuario entre enero y ese mes
    x = _gas_pm[(_gas_pm.anio == anio) & (_gas_pm.periodo.str[5:7].astype(int) <= mes)]
    return x.miles_m3.sum() / x.usuarios.mean() * 1000


_gas_ua, _gas_umes = int(GAS_UM[:4]), int(GAS_UM[5:7])
GAS_YTD = None if _gas_ua == GAS_ULT else {
    "anio": _gas_ua, "mes": _gas_umes, "m3": r1(gas_hasta_mes(_gas_ua, _gas_umes)), "m3_ant": r1(gas_hasta_mes(_gas_ua - 1, _gas_umes)),
    "var": r1((gas_hasta_mes(_gas_ua, _gas_umes) / gas_hasta_mes(_gas_ua - 1, _gas_umes) - 1) * 100)}
_gas_pat = _gas_u.loc[[c for c in ("26", "58", "62", "78", "94") if c in _gas_u.index]]  # las cinco provincias patagónicas
# Gran Bretaña (DESNZ): consumo medio por medidor doméstico, corregido por clima, en kWh. Un m³ de 9.300 kilocalorías son unos 10,82 kWh
gas_ru_ = pd.read_csv(CRUDO / "desnz_gas_domestico.csv").iloc[-1]
GAS_KWH_M3 = 9300 * 4.1868 / 3600
for _gas_t, _gas_var, _gas_uni in [(gas_prov_a[gas_prov_a.usuarios >= GAS_MIN].assign(valor=lambda x: x.m3_usuario), "gas_consumo_usuario_residencial", "m³ por usuario por año"),
                                   (gas_pais_a.reset_index().assign(codigo_indec="00", valor=lambda x: x.m3_usuario), "gas_consumo_usuario_residencial", "m³ por usuario por año"),
                                   (gas_pais_a.reset_index().assign(codigo_indec="00", valor=lambda x: x.miles_m3 / 1000), "gas_residencial_entregado", "millones de m³")]:
    _gas_d = _gas_t.assign(territorio=_gas_t.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]), periodo=_gas_t.anio.astype(str))
    agregar(_gas_d[["codigo_indec", "territorio", "periodo", "valor"]], _gas_var, _gas_uni, "ENARGAS, datos operativos de gas natural (cuadro I.10)")
GAS_RES = {
    "gas_anio": GAS_ULT, "gas_ini": GAS_INI, "gas_hasta": f"{MES[int(GAS_UM[5:7]) - 1]} de {GAS_UM[:4]}", "gas_mes_desde": int(GAS_MES_DESDE[:4]),
    "gas_pais": r1(GAS_PAIS.m3_usuario), "gas_pais_ini": r1(gas_pais_a.loc[GAS_INI].m3_usuario),
    "gas_max": r1(gas_pais_a.m3_usuario.max()), "gas_max_anio": int(gas_pais_a.m3_usuario.idxmax()),
    "gas_min": r1(gas_pais_a.m3_usuario.min()), "gas_min_anio": int(gas_pais_a.m3_usuario.idxmin()),
    "gas_usuarios": round(float(GAS_PAIS.usuarios)), "gas_usuarios_ini": round(float(gas_pais_a.loc[GAS_INI].usuarios)),
    "gas_usuarios_ult": int(_gas_pm[_gas_pm.periodo == GAS_UM].usuarios.iloc[0]),
    "gas_top": [[r.territorio, r1(r.m3_usuario)] for r in gas_usuario_provincias.head(3).itertuples()],
    "gas_bajo": [gas_usuario_provincias.iloc[-1].territorio, r1(gas_usuario_provincias.iloc[-1].m3_usuario)],
    "gas_veces_top": r1(gas_usuario_provincias.iloc[0].m3_usuario / GAS_PAIS.m3_usuario),
    "gas_pat_usuarios": r1(_gas_pat.usuarios.sum() / _gas_u.usuarios.sum() * 100), "gas_pat_gas": r1(_gas_pat.miles_m3.sum() / _gas_u.miles_m3.sum() * 100),
    "gas_est_desde": GAS_ULT - 2, "gas_est_hasta": GAS_ULT,
    "gas_mes_max": MES[int(_gas_est.idxmax()) - 1], "gas_mes_max_m3": r1(_gas_est.max()),
    "gas_mes_min": MES[int(_gas_est.idxmin()) - 1], "gas_mes_min_m3": r1(_gas_est.min()),
    "gas_ytd": GAS_YTD, "gas_min_usuarios": GAS_MIN,
    "gas_chicas": [[CORTO[c], int(round(u))] for c, u in _gas_u[_gas_u.usuarios < GAS_MIN].usuarios.items()],
    "gas_sin": [NOMBRE[c] for c in NOMBRE if c not in set(gas_.codigo_indec)],
    "gas_ru": {"anio": int(gas_ru_.anio), "kwh": round(float(gas_ru_.kwh_medidor)), "m3": round(float(gas_ru_.kwh_medidor) / GAS_KWH_M3),
               "ar": r1(gas_pais_a.loc[int(gas_ru_.anio)].m3_usuario) if int(gas_ru_.anio) in gas_pais_a.index else None},
}

# Reservas comprobadas al 31 de diciembre (hasta el final de la vida útil de los yacimientos), con el horizonte: cuántos años
# alcanzarían al ritmo de producción de ese año. Desde 2017 la fuente separa convencional y no convencional, y trae la provincia
rv_ = pd.read_csv(CRUDO / "se_reservas_resumen.csv")
_rt = rv_.groupby("anio")[["pet_comprobadas", "gas_comprobadas"]].sum()
_rnc = rv_[rv_.tipo == "no_convencional"].groupby("anio")[["pet_comprobadas", "gas_comprobadas"]].sum()
_prod_anual = hm.groupby(hm.fecha.dt.year)[["total_p", "total_g"]].sum()
reservas = pd.DataFrame({"anio": _rt.index, "pet_millones_m3": _rt.pet_comprobadas.values / 1000, "gas_miles_millones_m3": _rt.gas_comprobadas.values / 1000})
reservas["pet_miles_millones_bbl"] = reservas.pet_millones_m3 * BBL / 1000
reservas["pct_pet_nc"] = reservas.anio.map(_rnc.pet_comprobadas / _rt.pet_comprobadas * 100)
reservas["pct_gas_nc"] = reservas.anio.map(_rnc.gas_comprobadas / _rt.gas_comprobadas * 100)
reservas["horizonte_pet"] = reservas.anio.map(_rt.pet_comprobadas * 1000 / _prod_anual.total_p)
reservas["horizonte_gas"] = reservas.anio.map(_rt.gas_comprobadas * 1e6 / (_prod_anual.total_g * 1000))
_meses_h = hm.groupby(hm.fecha.dt.year).size()
reservas = reservas[reservas.anio.isin(_meses_h[_meses_h == 12].index)]
RV_ULT, RV_INI = reservas.iloc[-1], reservas.iloc[0]
_rp = rv_[rv_.anio == int(RV_ULT.anio)].copy()
_rp["codigo_indec"] = _rp.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t))
assert _rp.codigo_indec.notna().all(), f"provincias sin código en reservas: {_rp[_rp.codigo_indec.isna()].provincia.unique()}"
reservas_prov = _rp.groupby("codigo_indec")[["pet_comprobadas", "gas_comprobadas"]].sum()
reservas_prov = (reservas_prov / reservas_prov.sum() * 100).rename(columns={"pet_comprobadas": "pct_pet", "gas_comprobadas": "pct_gas"}).reset_index()
reservas_prov["territorio"] = reservas_prov.codigo_indec.map(lambda c: "Mar argentino" if c == MAR else CORTO[c])
for col, var, uni in [("pet_millones_m3", "reservas_comprobadas_petroleo", "millones de m3"), ("gas_miles_millones_m3", "reservas_comprobadas_gas", "miles de millones de m3")]:
    d = reservas[["anio", col]].rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, uni, "Secretaria de Energia, reservas al 31 de diciembre (Res. SE 324/2006)")

# Regalías: (1) el peso de todas las regalías (petróleo, gas, minería e hidroelectricidad) en los ingresos totales de cada provincia,
# del esquema ahorro-inversión-financiamiento (pesos sobre pesos, las 24); (2) las regalías de petróleo crudo en dólares que publica la
# Secretaría de Energía por provincia. Las de gas se publican en pesos y no se suman con las de crudo.
reg_prov = fisc[["codigo_indec", "anio", "regalias"]].copy()
reg_hist = reg_prov.copy()
reg_prov = reg_prov[reg_prov.anio <= ANIO_FISC].sort_values(["anio", "codigo_indec"], kind="stable").drop_duplicates("codigo_indec", keep="last")
reg_prov["territorio"] = reg_prov.codigo_indec.map(CORTO)
_zr = zipfile.ZipFile(CRUDO / "se_regalias_crudo.zip")
_rx = pd.read_excel(io.BytesIO(_zr.read(_zr.namelist()[0])), "Tabla regalías", header=None)
_fila_enc = next(i for i in _rx.index if str(_rx.iat[i, 0]).strip().upper() in ("AÑO", "ANO"))
_rx.columns = [str(c).strip() for c in _rx.iloc[_fila_enc]]
_rx = _rx.iloc[_fila_enc + 1:]
_rx["AÑO"] = pd.to_numeric(_rx["AÑO"], errors="coerce").ffill()
_rx["MES"] = pd.to_numeric(_rx["MES"], errors="coerce")
_rx = _rx.dropna(subset=["MES"])
_cols_r = [c for c in _rx.columns if c not in ("AÑO", "MES", "TOTAL PROVINCIA", "nan")]
_rl = _rx.melt(id_vars=["AÑO", "MES"], value_vars=_cols_r, var_name="provincia", value_name="usd")
_rl["usd"] = pd.to_numeric(_rl.usd, errors="coerce").fillna(0)
_meses_r = _rl[_rl.usd > 0].groupby("AÑO").MES.nunique()
REG_ULT = int(_meses_r[_meses_r == 12].index.max())
_rl["codigo_indec"] = _rl.provincia.map(lambda t: MAR if norm(t) == "estado nacional" else codigo(t))
assert _rl.codigo_indec.notna().all(), f"provincias sin código en regalías: {_rl[_rl.codigo_indec.isna()].provincia.unique()}"
reg_crudo = _rl[_rl["AÑO"] == REG_ULT].groupby("codigo_indec").usd.sum()
reg_prov["usd_crudo_millones"] = reg_prov.codigo_indec.map(reg_crudo / 1e6).fillna(0)
reg_prov["usd_crudo_hab"] = reg_prov.codigo_indec.map(reg_crudo).fillna(0) / reg_prov.codigo_indec.map(pob_anio(REG_ULT, "regalias_provincias"))
reg_prov = reg_prov.rename(columns={"regalias": "pct_regalias", "anio": "anio_aif"})[["codigo_indec", "territorio", "anio_aif", "pct_regalias", "usd_crudo_millones", "usd_crudo_hab"]]
regalias_serie = (_rl[_rl["AÑO"] <= REG_ULT].groupby("AÑO").usd.sum() / 1e6).rename("usd_crudo_millones").reset_index().rename(columns={"AÑO": "anio"})
regalias_serie["anio"] = regalias_serie.anio.astype(int)
_reg_mar = float(reg_crudo.get(MAR, 0) / 1e6)
d = reg_hist.rename(columns={"anio": "periodo", "regalias": "valor"})
d["territorio"] = d.codigo_indec.map(CORTO)
agregar(d, "regalias_pct_ingresos", "% de los ingresos totales", "Ministerio de Economia, cuentas provinciales (esquema AIF)")

# Comercio exterior de energía (INDEC, Intercambio Comercial Argentino): exportaciones de combustibles y energía e importaciones
# de combustibles y lubricantes, millones de dólares. Años completos y lo que va del año
ica = pd.read_csv(CRUDO / "indec_ica_energia.csv", parse_dates=["indice_tiempo"]).dropna()
ica["anio"] = ica.indice_tiempo.dt.year
_mi = ica.groupby("anio").size()
balanza = ica[ica.anio.isin(_mi[_mi == 12].index)].groupby("anio")[["ica_exportacion_combustible_energia", "ica_importaciones_combustibles_lubricantes"]].sum()
balanza.columns = ["exportaciones", "importaciones"]
balanza["saldo"] = balanza.exportaciones - balanza.importaciones
balanza = balanza.reset_index()
YTD_BAL = {"expo": en_lo_que_va(ica.indice_tiempo, ica.ica_exportacion_combustible_energia),
           "impo": en_lo_que_va(ica.indice_tiempo, ica.ica_importaciones_combustibles_lubricantes)}
_u_ica = ica[ica.anio == ica.anio.max()]
_bal_ytd = {"anio": int(_u_ica.anio.max()), "mes": int(_u_ica.indice_tiempo.dt.month.max()),
            "saldo": round(float(_u_ica.ica_exportacion_combustible_energia.sum() - _u_ica.ica_importaciones_combustibles_lubricantes.sum()))}
BA_ULT = balanza.iloc[-1]
_bal_def = balanza[balanza.saldo < 0]
for col, var in [("exportaciones", "exportaciones_combustibles_energia"), ("importaciones", "importaciones_combustibles_lubricantes")]:
    d = balanza[["anio", col]].rename(columns={"anio": "periodo", col: "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, var, "millones de dolares", "INDEC, Intercambio Comercial Argentino")

# La Argentina entre los productores del mundo: Administración de Información Energética de los Estados Unidos (EIA), petróleo crudo
# con condensado (miles de barriles por día) y gas natural seco (miles de millones de m3). Último año con dato para al menos el 95% de
# los países productores de los años anteriores (unos 100).
# Es una estimación propia de la EIA: para la Argentina difiere apenas de la serie de la Secretaría de Energía (se compara en las pruebas)
eia = pd.read_csv(CRUDO / "eia_produccion_paises.csv", keep_default_na=False, na_values=[""])
eia = eia[eia.valor > 0]
# nombres en español del Banco Mundial, sin la forma de gobierno ("Irán, República Islámica del" -> "Irán")
NOMBRE_PAIS_ES = {x["id"]: {"Federación de Rusia": "Rusia"}.get(x["name"].split(",")[0], x["name"].split(",")[0])
                  for x in json.loads((CRUDO / "bm_paises.json").read_text(encoding="utf-8"))[1]}
RANKING, MUNDO = {}, {}
for var in ("crudo_kbd", "gas_bcm"):
    x = eia[eia.variable == var]
    n_anio = x.groupby("anio").iso3.nunique()
    anio = int(n_anio[n_anio >= .95 * n_anio.max()].index.max())
    x = x[x.anio == anio].sort_values("valor", ascending=False).reset_index(drop=True)
    x["puesto"] = x.index + 1
    x["pais"] = x.iso3.map(NOMBRE_PAIS_ES).fillna(x.nombre)
    arg = x[x.iso3 == "ARG"].iloc[0]
    MUNDO[var] = {"anio": anio, "arg": float(arg.valor), "puesto": int(arg.puesto), "n": int(len(x)), "mundo": float(x.valor.sum()),
                  "pct": float(arg.valor / x.valor.sum() * 100)}
    RANKING[var] = x
# "Si Neuquén fuera un país": su producción de petróleo del mismo año que la EIA, en el ranking de países
_nq = _pa[(_pa.codigo_indec == "58") & (_pa.anio == MUNDO["crudo_kbd"]["anio"])]
_xc = eia[(eia.variable == "crudo_kbd") & (eia.anio == MUNDO["crudo_kbd"]["anio"])].sort_values("valor", ascending=False).reset_index(drop=True)
if len(_nq):
    _nqv = float(_nq.pet_kbd.iloc[0])
    _pos = int((_xc.valor > _nqv).sum())
    MUNDO["neuquen"] = {"anio": MUNDO["crudo_kbd"]["anio"], "kbd": round(_nqv), "puesto": _pos + 1,
                        "arriba": NOMBRE_PAIS_ES.get(_xc.iso3[_pos - 1], _xc.nombre[_pos - 1]) if _pos > 0 else None,
                        "abajo": NOMBRE_PAIS_ES.get(_xc.iso3[_pos], _xc.nombre[_pos]) if _pos < len(_xc) else None}
d = eia[(eia.iso3 == "ARG") & (eia.variable == "crudo_kbd")][["anio", "valor"]].rename(columns={"anio": "periodo"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "eia_produccion_crudo", "miles de barriles por dia", "EIA, estadisticas internacionales de energia (estimacion)")
# el gráfico muestra los países que producen más que la Argentina, algunos de los que siguen y, en petróleo, los dos entre los que
# quedaría Neuquén
_lim = {"crudo_kbd": max(20, MUNDO["crudo_kbd"]["puesto"] + 4, MUNDO.get("neuquen", {}).get("puesto", 0)), "gas_bcm": max(20, MUNDO["gas_bcm"]["puesto"] + 4)}
mundo_hidro = pd.concat([x[x.puesto <= _lim[v]].assign(variable=v)[["variable", "anio", "puesto", "iso3", "pais", "valor"]] for v, x in RANKING.items()], ignore_index=True)

# Empleo registrado en la construcción y en la extracción de petróleo y gas, por provincia (OEDE, SIPA): asalariados del sector
# privado, último trimestre con las 24 provincias, contra el mismo trimestre del año anterior. Buenos Aires suma los partidos del
# GBA y el resto de la provincia. Las celdas en secreto estadístico ("s.d.") quedan sin dato
oe = pd.read_csv(CRUDO / "oede_empleo_ramas.csv")
oe["codigo_indec"] = oe.hoja.map(lambda h: "06" if norm(h) in ("partidos de gba", "resto de buenos aires") else codigo(h))
assert oe.codigo_indec.notna().all(), f"hojas del OEDE sin provincia: {oe[oe.codigo_indec.isna()].hoja.unique()}"
oe = oe.groupby(["codigo_indec", "rama", "anio", "trimestre"], as_index=False).valor.sum(min_count=1)
oe["t"] = oe.anio * 10 + oe.trimestre
_tc = oe[oe.rama == "construccion"].groupby("t").valor.count()
OE_T = int(_tc[_tc == 24].index.max())
OE_ANT = OE_T - 10
_w = oe.pivot_table(index=["codigo_indec", "t"], columns="rama", values="valor").reset_index()
_wu, _wa = _w[_w.t == OE_T].set_index("codigo_indec"), _w[_w.t == OE_ANT].set_index("codigo_indec")
empleo_sec = pd.DataFrame({"codigo_indec": sorted(_wu.index)})
empleo_sec["territorio"] = empleo_sec.codigo_indec.map(CORTO)
empleo_sec["construccion"] = empleo_sec.codigo_indec.map(_wu.construccion)
POB_OE = pob_anio(OE_T // 10, "empleo_construccion_provincias")
empleo_sec["construccion_cada_1000"] = empleo_sec.construccion / empleo_sec.codigo_indec.map(POB_OE) * 1000
empleo_sec["pct_construccion"] = empleo_sec.construccion / empleo_sec.codigo_indec.map(_wu.total) * 100
empleo_sec["var_construccion"] = (empleo_sec.construccion / empleo_sec.codigo_indec.map(_wa.construccion) - 1) * 100
empleo_sec["petroleo_gas"] = empleo_sec.codigo_indec.map(_wu.petroleo_gas)
empleo_sec["petroleo_gas_cada_1000"] = empleo_sec.petroleo_gas / empleo_sec.codigo_indec.map(POB_OE) * 1000
_ser_c = oe[oe.rama.isin(["construccion", "petroleo_gas", "total"])].groupby(["t", "anio", "trimestre", "rama"]).valor.sum().unstack().reset_index()
empleo_constr_serie = _ser_c[_ser_c.t <= OE_T][["anio", "trimestre", "construccion", "petroleo_gas", "total"]]
_ec_u = empleo_constr_serie.iloc[-1]
_ec_a = empleo_constr_serie[(empleo_constr_serie.anio == _ec_u.anio - 1) & (empleo_constr_serie.trimestre == _ec_u.trimestre)].iloc[0]
_ec_max = empleo_constr_serie.loc[empleo_constr_serie.construccion.idxmax()]
TRIM_TXT = ["primer", "segundo", "tercer", "cuarto"]
# variación del empleo en petróleo y gas: solo las provincias con dato en los dos trimestres (algunas tienen celdas en secreto estadístico)
_pe = oe[(oe.rama == "petroleo_gas") & oe.t.isin([OE_T, OE_ANT])].pivot_table(index="codigo_indec", columns="t", values="valor").dropna()
PET_EMP_VAR = float((_pe[OE_T].sum() / _pe[OE_ANT].sum() - 1) * 100)
for col, var, uni in [("construccion_cada_1000", "empleo_construccion_cada_1000_hab", "asalariados registrados cada 1.000 habitantes")]:
    d = empleo_sec[["codigo_indec", "territorio", col]].rename(columns={col: "valor"})
    d["periodo"] = str(OE_T // 10)
    agregar(d, var, uni, "OEDE, Ministerio de Capital Humano (SIPA)")

# Actividad de la construcción (ISAC, INDEC): índice base 2004 = 100, serie original y desestacionalizada, mensual desde 2012
isac = pd.read_csv(CRUDO / "isac.csv", parse_dates=["indice_tiempo"]).dropna(subset=["isac_nivel_general"])
isac_m = pd.DataFrame({"periodo": isac.indice_tiempo.dt.strftime("%Y-%m"), "original": isac.isac_nivel_general,
                       "desestacionalizada": isac.isac_sin_estacionalidad, "var_interanual": isac.isac_variacion_interanual * 100})
IS_ULT = isac_m.iloc[-1]
_is_max = isac_m.loc[isac_m.desestacionalizada.idxmax()]
YTD_IS = en_lo_que_va(isac.indice_tiempo, isac.isac_nivel_general)
isac["anio"] = isac.indice_tiempo.dt.year
_ia = isac.groupby("anio").isac_nivel_general.agg(["mean", "size"])
isac_anual = _ia[_ia["size"] == 12]["mean"].rename("isac").reset_index()
d = isac_anual.rename(columns={"anio": "periodo", "isac": "valor"})
d["codigo_indec"], d["territorio"] = "00", "Argentina"
agregar(d, "isac_promedio_anual", "indice 2004=100", "INDEC, ISAC")
# Insumos: el consumo aparente (despachos de producción nacional más importaciones) de los últimos doce meses contra los doce anteriores (variación del índice de cada insumo)
ins = pd.read_csv(CRUDO / "isac_insumos.csv", parse_dates=["indice_tiempo"]).set_index("indice_tiempo")
INSUMOS = {"isac_cemento_portland": "Cemento portland", "isac_hierro_redondo_y_aceros_para_la_construccion": "Hierro redondo y aceros",
           "isac_hormigon_elaborado": "Hormigón elaborado", "isac_ladrillos_huecos": "Ladrillos huecos", "isac_asfalto": "Asfalto",
           "isac_pinturas_para_construccion": "Pinturas", "isac_placas_de_yeso": "Placas de yeso", "isac_yeso": "Yeso", "isac_cales": "Cales",
           "isac_pisos_y_revestimientos_ceramicos": "Pisos y revestimientos cerámicos", "isac_articulos_sanitarios_de_ceramica": "Sanitarios de cerámica",
           "isac_mosaicos_graniticos_y_calcareos": "Mosaicos graníticos y calcáreos", "isac_resto": "Resto (grifería, tubos y vidrio)"}
INS_ULT = ins[list(INSUMOS)].dropna(how="all").index.max()
_ins = []
for k, v in INSUMOS.items():
    s = ins[k].dropna()
    if s.index.max() != INS_ULT:  # un insumo que dejó de publicarse no se compara con meses distintos
        continue
    _ins.append({"codigo_indec": k.replace("isac_", ""), "territorio": v, "var_12m": (s.iloc[-12:].sum() / s.iloc[-24:-12].sum() - 1) * 100,
                 "var_ytd": en_lo_que_va(pd.Series(s.index), s)["var"]})
isac_insumos = pd.DataFrame(_ins)

# Costo de la construcción (ICC, INDEC, Gran Buenos Aires) contra los precios al consumidor (IPC nacional, INDEC). El ICC se publica
# como variación mensual desde noviembre de 2015 (y como índice desde enero de 2022): se encadenan las variaciones y se pasa a
# diciembre de 2016 = 100, la base del IPC. El cociente muestra si construir se encareció más o menos que el resto de los precios
_icc = pd.read_excel(CRUDO / "indec_icc.xls", "Nivel general y capítulos_var%", header=None)
_fa = next(i for i in _icc.index if any(str(v).strip().isdigit() and len(str(v).strip()) == 4 for v in _icc.loc[i, 1:]))
_anios = _icc.loc[_fa].ffill()
def _mes_num(v):
    m = re.sub(r"[^a-záéíóúñ]", "", str(v).lower())
    return MES.index(m) + 1 if m in MES else None


_meses = _icc.loc[_fa + 1].map(_mes_num)
_cap = {"nivel general": "icc", "materiales": "materiales", "mano de obra": "mano_obra", "gastos generales": "gastos_generales"}
es_fila = lambda celda, k: re.fullmatch(re.escape(k) + r"(\s*\(\d\))?", norm(str(celda))) is not None  # "Mano de obra (1)"
_filas_icc = {v: next(i for i in _icc.index if es_fila(_icc.iat[i, 0], k)) for k, v in _cap.items()}
_icc_l = [{"fecha": pd.Timestamp(int(float(_anios[j])), int(_meses[j]), 1), **{v: float(pd.to_numeric(_icc.loc[i, j], errors="coerce")) for v, i in _filas_icc.items()}}
          for j in _icc.columns[1:] if pd.notna(_meses[j]) and pd.notna(pd.to_numeric(_icc.loc[_filas_icc["icc"], j], errors="coerce"))]
icc = pd.DataFrame(_icc_l).sort_values("fecha").set_index("fecha")
assert icc.index.is_unique and len(icc) > 100, "ICC: meses repetidos o faltantes"
icc = (1 + icc / 100).cumprod()
# Índice de precios al consumidor del INDEC, base diciembre de 2016 = 100, del país y de sus seis regiones, con sus divisiones, categorías y
# bienes y servicios. Desde la etapa 25 sale del archivo que publica el propio INDEC (serie_ipc_divisiones.csv, en windows-1252, con coma
# decimal), el mismo de la sección Economía y precios: la copia de la API de Series de Tiempo (148.3) que se usaba antes difería en abril de
# 2019. El nivel general del país es el que pasa a pesos de igual valor los salarios, los créditos, los subsidios y los precios del sitio
_ipc_b = (CRUDO / "indec_ipc_divisiones.csv").read_bytes()
try:
    _ipc_t = _ipc_b.decode("utf-8-sig")
except UnicodeDecodeError:
    _ipc_t = _ipc_b.decode("cp1252")
IPC_INDEC = pd.read_csv(io.StringIO(_ipc_t), sep=";", decimal=",", na_values="NA", dtype={"Codigo": str, "Periodo": str})
assert list(IPC_INDEC.columns) == ["Codigo", "Descripcion", "Clasificador", "Periodo", "Indice_IPC", "v_m_IPC", "v_i_a_IPC", "Region"], \
    "cambiaron las columnas del IPC del INDEC"
IPC_INDEC["periodo"] = IPC_INDEC.Periodo.str[:4] + "-" + IPC_INDEC.Periodo.str[4:6]
_ipc_ng = IPC_INDEC[(IPC_INDEC.Region == "Nacional") & (IPC_INDEC.Codigo == "0")].set_index("periodo").Indice_IPC.sort_index()
assert _ipc_ng.index.is_unique and _ipc_ng.index[0] == "2016-12" and abs(_ipc_ng.iloc[0] - 100) < 1e-9, "el IPC del INDEC no empieza en diciembre de 2016 = 100"
assert list(_ipc_ng.index) == list(pd.period_range(_ipc_ng.index[0], _ipc_ng.index[-1], freq="M").strftime("%Y-%m")), "faltan meses en el IPC del INDEC"
ipc = pd.Series(_ipc_ng.values, index=pd.to_datetime(_ipc_ng.index + "-01"))
# Tu inflación personal (F10 del plan de mejora, aprobado por el autor el 28 de octubre de 2026): para cada región y rubro, la ponderación
# oficial y el índice del último mes y de doce meses antes. Las ponderaciones son las de la Metodología del IPC (INDEC, 2019, Anexo II, cuadro
# 7, de la ENGHo 2004/05 a precios de diciembre de 2016), que siguen vigentes en 2026 (datos/manual/ponderaciones_ipc.csv). Como el índice es
# un Laspeyres de base fija, el peso efectivo de un rubro en un período es su ponderación por su índice al empezar el período: con esos pesos
# la calculadora da la inflación oficial de cada región, y cada persona los cambia por lo que gasta
_infp_w = pd.read_csv(RAIZ / "datos" / "manual" / "ponderaciones_ipc.csv", dtype={"division": str}).set_index("division")
_infp_reg = {"GBA": "gba", "Pampeana": "pampeana", "Noreste": "noreste", "Noroeste": "noroeste", "Cuyo": "cuyo", "Patagonia": "patagonia"}
INFP_FIN = _ipc_ng.index[-1]
INFP_INI = (pd.Period(INFP_FIN, freq="M") - 12).strftime("%Y-%m")
_infp_d = IPC_INDEC[IPC_INDEC.Region.isin(_infp_reg) & IPC_INDEC.Codigo.isin(_infp_w.index) & IPC_INDEC.periodo.isin([INFP_INI, INFP_FIN])]
_infp_f = []
for _infp_r, _infp_k in _infp_reg.items():
    _infp_x = _infp_d[_infp_d.Region == _infp_r].pivot(index="Codigo", columns="periodo", values="Indice_IPC").reindex(_infp_w.index)
    assert _infp_x.notna().all().all(), f"tu inflación: faltan rubros en {_infp_r}"
    _infp_ef = _infp_w[_infp_k] * _infp_x[INFP_INI]
    _infp_ef = _infp_ef / _infp_ef.sum() * 100
    # control: con los pesos efectivos, la variación de doce meses tiene que dar la del nivel general de la región que publica el INDEC
    _infp_ng = IPC_INDEC[(IPC_INDEC.Region == _infp_r) & (IPC_INDEC.Codigo == "0")].set_index("periodo").Indice_IPC
    _infp_of = (_infp_ng[INFP_FIN] / _infp_ng[INFP_INI] - 1) * 100
    _infp_ca = ((_infp_ef / 100) * (_infp_x[INFP_FIN] / _infp_x[INFP_INI])).sum() * 100 - 100
    assert abs(_infp_ca - _infp_of) < 0.3, f"tu inflación: con las ponderaciones de {_infp_r} da {_infp_ca:.2f}% y el INDEC publica {_infp_of:.2f}%"
    _infp_f += [{"region": _infp_k, "division": c, "rubro": _infp_w.at[c, "nombre"], "ponderacion_2016": float(_infp_w.at[c, _infp_k]),
                 "peso_efectivo": float(_infp_ef[c]), "indice_inicio": float(_infp_x.at[c, INFP_INI]), "indice_final": float(_infp_x.at[c, INFP_FIN]),
                 "variacion_12m": float((_infp_x.at[c, INFP_FIN] / _infp_x.at[c, INFP_INI] - 1) * 100)} for c in _infp_w.index]
inflacion_personal = pd.DataFrame(_infp_f)
INFP_RES = {"ini": INFP_INI, "fin": INFP_FIN}
# Calendario de próximos datos (F5 del plan de mejora, aprobado por el autor el 28 de octubre de 2026): de los informes que el INDEC anuncia en
# su calendario de difusión para el mes de la descarga y los dos siguientes (indec_calendario.csv, de 01), los que alimentan una ficha de
# Datina, con esa ficha. El comienzo del título de cada informe dice cuál es (sin mayúsculas). Cubre solo al INDEC
CAL_INFORMES = [("índice de precios al consumidor (ipc)", "f-inflacion"), ("valorización mensual de la canasta básica alimentaria", "f-canastas"),
                ("estimador mensual de actividad económica", "f-emae"), ("mercado de trabajo. tasas e indicadores socioeconómicos", "f-desocupacion"),
                ("incidencia de la pobreza", "f-pobreza"), ("bases de microdatos de la encuesta permanente de hogares", "f-ingresos-aglomerados"),
                ("índice de salarios", "f-salario-real"), ("intercambio comercial argentino", "f-balanza"), ("balanza de pagos", "f-cuenta-corriente"),
                ("encuesta de supermercados", "f-supermercados"), ("indicadores de coyuntura de la actividad de la construcción", "f-permisos"),
                ("índice del costo de la construcción", "f-costo"), ("estadísticas de turismo internacional", "f-eti"),
                ("encuesta de ocupación hotelera", "f-hoteles")]
calendario_indec, CAL_RES = None, None
if (CRUDO / "indec_calendario.csv").exists():
    _cal_d = pd.read_csv(CRUDO / "indec_calendario.csv", dtype=str)
    _cal_d["ficha"] = _cal_d.informe.map(lambda t: next((f for pre, f in CAL_INFORMES if t.lower().startswith(pre)), None))
    calendario_indec = _cal_d.dropna(subset=["ficha"]).sort_values(["fecha", "informe"], kind="stable").reset_index(drop=True)
    # el INDEC publica el IPC todos los meses: si no está, cambiaron los títulos o el calendario vino incompleto
    assert (calendario_indec.ficha == "f-inflacion").any(), "calendario del INDEC: no está el IPC (¿cambiaron los títulos?)"
    CAL_RES = {"desde": calendario_indec.fecha.iloc[0], "hasta": calendario_indec.fecha.iloc[-1], "n": int(len(calendario_indec))}
# Haberes previsionales frente al salario (etapa 42, pedido del autor del 12 de octubre de 2026: "animate a pensar qué más podemos sumar"):
# el haber mínimo de la Ley 24.241, el mínimo con los adicionales que se pagaron varios meses seguidos (el subsidio de 2002 y 2003 y los
# refuerzos desde septiembre de 2022), la jubilación y la pensión promedio y el haber promedio de ANSES, promedio de cada año, y el salario
# promedio de los asalariados registrados sujeto a aportes, sin aguinaldo (BESS, cuadro 4.1.1.3). El cociente no depende de ningún índice
# de precios, así que va desde 1994. Los montos van también en pesos del último mes del IPC del INDEC, desde 2017 (con el promedio del índice
# en los mismos meses). El último año puede estar incompleto: el BESS lo informa con la fecha de su último mes.
hab_res, haberes = None, None
if (CRUDO / "bess_indicadores.xlsx").exists():
    _hb = pd.read_excel(CRUDO / "bess_indicadores.xlsx", sheet_name="4.1.1.3", header=None)
    _hb_pos = [(i, j) for i in range(min(15, len(_hb))) for j in range(_hb.shape[1]) if str(_hb.iat[i, j]).strip() == "Periodo"]
    assert _hb_pos, "BESS 4.1.1.3: no está la columna Periodo"
    _hb_f, _hb_c = _hb_pos[0]
    _hb_cab = " | ".join(str(_hb.iat[_hb_f + 1, _hb_c + k]) for k in range(1, 6)) + " | " + str(_hb.iat[_hb_f, _hb_c + 6])
    assert all(x in _hb_cab for x in ("Haber mínimo", "adicionales", "Jubilación promedio", "Pensión promedio", "Haber total promedio", "Salario")), \
        f"BESS 4.1.1.3 cambió de formato: {_hb_cab}"
    _hb_filas = []
    for i in range(_hb_f + 2, len(_hb)):
        v0 = _hb.iat[i, _hb_c]
        if isinstance(v0, (pd.Timestamp, datetime.datetime)):
            anio, meses = v0.year, v0.month
        elif isinstance(v0, (int, float, np.integer, np.floating)) and not pd.isna(v0) and 1990 < v0 < 2100 and float(v0).is_integer():
            anio, meses = int(v0), 12
        else:
            continue
        vals = [float(_hb.iat[i, _hb_c + k]) for k in range(1, 7)]
        if any(pd.isna(v) for v in vals):
            continue
        _hb_filas.append({"anio": anio, "meses": meses, "haber_minimo": vals[0], "haber_minimo_adicionales": vals[1], "jubilacion_promedio": vals[2],
                          "pension_promedio": vals[3], "haber_promedio": vals[4], "salario_promedio": vals[5]})
    haberes = pd.DataFrame(_hb_filas)
    assert len(haberes) > 25 and haberes.anio.is_unique and (haberes.anio.diff().dropna() == 1).all(), "BESS 4.1.1.3: años faltantes o repetidos"
    assert (haberes.meses.iloc[:-1] == 12).all(), "BESS 4.1.1.3: un año incompleto que no es el último"
    for _k, _c in (("pct_minimo", "haber_minimo"), ("pct_minimo_adicionales", "haber_minimo_adicionales"), ("pct_jubilacion", "jubilacion_promedio"),
                   ("pct_pension", "pension_promedio"), ("pct_haber", "haber_promedio")):
        haberes[_k] = haberes[_c] / haberes.salario_promedio * 100
    # el mismo cociente que publica el BESS en las columnas de la derecha
    _hb_bess = pd.to_numeric(_hb.iloc[[i for i in range(_hb_f + 2, len(_hb)) if pd.notna(_hb.iat[i, _hb_c + 7])], _hb_c + 8], errors="coerce").dropna()
    assert len(_hb_bess) >= len(haberes) and np.allclose(_hb_bess.values[:len(haberes)] * 100, haberes.pct_minimo_adicionales.values, atol=.05), \
        "BESS 4.1.1.3: el haber mínimo con adicionales sobre el salario no coincide con el que publica el boletín"
    # a pesos del último mes del IPC, con el promedio del índice en los meses de cada año (el último puede estar incompleto)
    _hb_ult = ipc.index[-1]
    _hb_ipc = {a: (m, ipc[(ipc.index.year == a) & (ipc.index.month <= m)]) for a, m in zip(haberes.anio, haberes.meses)}
    _hb_fac = {a: float(ipc.iloc[-1] / s.mean()) for a, (m, s) in _hb_ipc.items() if len(s) == m}
    for _c in ("haber_minimo", "haber_minimo_adicionales", "jubilacion_promedio", "haber_promedio", "salario_promedio"):
        haberes[_c + "_real"] = [v * _hb_fac[a] if a in _hb_fac else np.nan for a, v in zip(haberes.anio, haberes[_c])]
    _hb_u, _hb_c0 = haberes.iloc[-1], haberes[haberes.meses == 12]
    _hb_r = haberes.dropna(subset=["haber_minimo_adicionales_real"])
    _hb_mx = _hb_c0.loc[_hb_c0.pct_minimo_adicionales.idxmax()]
    _hb_mn = _hb_c0.loc[_hb_c0.pct_minimo_adicionales.idxmin()]
    _hb_rmx = _hb_r.loc[_hb_r.haber_minimo_adicionales_real.idxmax()]
    hab_res = {"ini": int(haberes.anio.iloc[0]), "anio": int(_hb_u.anio), "meses": int(_hb_u.meses), "ini_real": int(_hb_r.anio.iloc[0]),
               "mes_real": _hb_ult.strftime("%Y-%m"),
               "pct_min": r1(_hb_u.pct_minimo), "pct_min_ad": r1(_hb_u.pct_minimo_adicionales), "pct_jub": r1(_hb_u.pct_jubilacion), "pct_haber": r1(_hb_u.pct_haber),
               "ini_pct_min_ad": r1(haberes.pct_minimo_adicionales.iloc[0]), "ini_pct_jub": r1(haberes.pct_jubilacion.iloc[0]),
               "max_pct": {"anio": int(_hb_mx.anio), "v": r1(_hb_mx.pct_minimo_adicionales)}, "min_pct": {"anio": int(_hb_mn.anio), "v": r1(_hb_mn.pct_minimo_adicionales)},
               "min_ad_real": round(float(_hb_u.haber_minimo_adicionales_real)), "min_ad_real_ini": round(float(_hb_r.haber_minimo_adicionales_real.iloc[0])),
               "min_ad_real_max": {"anio": int(_hb_rmx.anio), "v": round(float(_hb_rmx.haber_minimo_adicionales_real))},
               "var_real_min_ad": r1((_hb_u.haber_minimo_adicionales_real / _hb_r.haber_minimo_adicionales_real.iloc[0] - 1) * 100),
               "var_real_jub": r1((_hb_u.jubilacion_promedio_real / _hb_r.jubilacion_promedio_real.iloc[0] - 1) * 100),
               "var_real_sal": r1((_hb_u.salario_promedio_real / _hb_r.salario_promedio_real.iloc[0] - 1) * 100)}
    d = haberes[["anio", "pct_minimo_adicionales"]].rename(columns={"anio": "periodo", "pct_minimo_adicionales": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "haber_minimo_pct_salario", "% del salario promedio registrado", "Secretaria de Seguridad Social, BESS")
    d = haberes[["anio", "pct_jubilacion"]].rename(columns={"anio": "periodo", "pct_jubilacion": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "jubilacion_promedio_pct_salario", "% del salario promedio registrado", "Secretaria de Seguridad Social, BESS")

# Pensiones no contributivas por invalidez, las que se conocen como pensiones por discapacidad (etapa 42, pedido del autor del 12 de octubre
# de 2026: "cantidad de pensiones por discapacidad, pensiones por discapacidad por provincia, hacer un mapa"). BESS, capítulo III: del país,
# el promedio mensual de cada año desde 2001 y el último mes (cuadro 3.1, con los beneficios no suspendidos desde 2019), y por jurisdicción
# (edición por provincia, cuadro 3.6), el promedio de cada año y el último mes, que puede ser anterior al del país. Cada 1.000 habitantes con
# la población del mismo año (pob_anio). Las otorga la Agencia Nacional de Discapacidad y las paga ANSES.
pinv_res, pinv_pais, pinv_prov = None, None, None
if (CRUDO / "bess_pnc.xlsx").exists() and (CRUDO / "bess_provincias_pnc.xlsx").exists():
    def _pinv_periodo(v):
        """Año y meses de una fila: un año completo (promedio mensual) o la fecha del último mes informado."""
        if isinstance(v, (pd.Timestamp, datetime.datetime)):
            return v.year, v.month
        if isinstance(v, (int, float, np.integer, np.floating)) and not pd.isna(v) and float(v).is_integer() and 2000 < v < 2100:
            return int(v), 12
        return None, None
    _pi = pd.read_excel(CRUDO / "bess_pnc.xlsx", sheet_name="3.1", header=None)
    _pi_col = [j for i in range(min(10, len(_pi))) for j in range(_pi.shape[1]) if str(_pi.iat[i, j]).strip() == "Invalidez"]
    assert len(_pi_col) == 2, f"BESS 3.1: se esperaban dos columnas de invalidez (total y no suspendidos), hay {len(_pi_col)}"
    _pi_filas = []
    for i in range(len(_pi)):
        anio, meses = _pinv_periodo(_pi.iat[i, 0])
        if anio and pd.notna(_pi.iat[i, _pi_col[0]]):
            no_susp = pd.to_numeric(_pi.iat[i, _pi_col[1]], errors="coerce")
            _pi_filas.append({"anio": anio, "meses": meses, "pensiones": float(_pi.iat[i, _pi_col[0]]),
                              "pensiones_no_suspendidas": None if pd.isna(no_susp) else float(no_susp)})
    pinv_pais = pd.DataFrame(_pi_filas)
    assert len(pinv_pais) > 20 and pinv_pais.anio.is_unique and (pinv_pais.anio.diff().dropna() == 1).all(), "BESS 3.1: años faltantes o repetidos"
    assert (pinv_pais.meses.iloc[:-1] == 12).all() and pinv_pais.pensiones.between(5e4, 3e6).all(), "BESS 3.1: valores fuera de lo esperado"
    # por jurisdicción: la fila de los años está debajo de la de "Jurisdicción"
    _pp = pd.read_excel(CRUDO / "bess_provincias_pnc.xlsx", sheet_name="3.6", header=None)
    _pp_f = next(i for i in range(len(_pp)) if str(_pp.iat[i, 0]).strip() == "Jurisdicción")
    _pp_a = {j: _pinv_periodo(_pp.iat[_pp_f + 1, j]) for j in range(1, _pp.shape[1])}
    _pp_a = {j: p for j, p in _pp_a.items() if p[0]}
    _pp_ult = max(_pp_a, key=lambda j: _pp_a[j])
    _pp_ant = max((j for j, p in _pp_a.items() if p[1] == 12), key=lambda j: _pp_a[j])
    _pp_filas = []
    for i in range(_pp_f + 2, len(_pp)):
        c = codigo(_pp.iat[i, 0])
        if c and pd.notna(_pp.iat[i, _pp_ult]):
            _pp_filas.append({"codigo_indec": c, "pensiones": float(_pp.iat[i, _pp_ult]), "pensiones_anio_ant": float(_pp.iat[i, _pp_ant]),
                              **{f"promedio_{_pp_a[j][0]}": float(_pp.iat[i, j]) for j in sorted(_pp_a) if _pp_a[j][1] == 12}})
    pinv_prov = pd.DataFrame(_pp_filas)
    assert sorted(pinv_prov.codigo_indec) == sorted(["00", *POB]), "BESS 3.6: faltan jurisdicciones o hay de más"
    _pp_pais = pinv_prov.set_index("codigo_indec").pensiones["00"]
    assert abs(pinv_prov[pinv_prov.codigo_indec != "00"].pensiones.sum() - _pp_pais) / _pp_pais < .01, "BESS 3.6: las provincias no suman el total"
    pinv_prov["territorio"] = pinv_prov.codigo_indec.map({**CORTO, "00": "Argentina"})
    pinv_prov["cada_1000"] = pinv_prov.pensiones / pinv_prov.codigo_indec.map((lambda p: {**p, "00": sum(p.values())})(pob_anio(_pp_a[_pp_ult][0], "pensiones_invalidez_provincias"))) * 1000
    pinv_prov["pct_pais"] = pinv_prov.pensiones / _pp_pais * 100
    pinv_prov["var_anio_ant"] = (pinv_prov.pensiones / pinv_prov.pensiones_anio_ant - 1) * 100
    pinv_prov = pinv_prov[["codigo_indec", "territorio", "pensiones", "cada_1000", "pct_pais", "pensiones_anio_ant", "var_anio_ant",
                           *[c for c in pinv_prov.columns if c.startswith("promedio_")]]]
    _pi_u, _pi_c = pinv_pais.iloc[-1], pinv_pais[pinv_pais.meses == 12]
    _pi_mx = _pi_c.loc[_pi_c.pensiones.idxmax()]
    _pv_p = pinv_prov[pinv_prov.codigo_indec != "00"].sort_values("cada_1000")
    pinv_res = {"ini": int(pinv_pais.anio.iloc[0]), "ini_v": round(float(pinv_pais.pensiones.iloc[0])), "anio": int(_pi_u.anio), "mes": int(_pi_u.meses),
                "v": round(float(_pi_u.pensiones)), "v_no_susp": None if pd.isna(_pi_u.pensiones_no_suspendidas) else round(float(_pi_u.pensiones_no_suspendidas)),
                "max_anio": int(_pi_mx.anio), "max": round(float(_pi_mx.pensiones)), "anio_ant": int(_pi_c.anio.iloc[-1]), "v_anio_ant": round(float(_pi_c.pensiones.iloc[-1])),
                "prov_anio": _pp_a[_pp_ult][0], "prov_mes": _pp_a[_pp_ult][1], "prov_anio_ant": _pp_a[_pp_ant][0],
                "pais_cada_1000": r1(pinv_prov.set_index("codigo_indec").cada_1000["00"]),
                "top": _pv_p.iloc[-1].territorio, "top_v": r1(_pv_p.cada_1000.iloc[-1]), "low": _pv_p.iloc[0].territorio, "low_v": r1(_pv_p.cada_1000.iloc[0]),
                "pba_pct": r1(pinv_prov.set_index("codigo_indec").pct_pais["06"])}
    d = _pi_c[["anio", "pensiones"]].rename(columns={"anio": "periodo", "pensiones": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "pensiones_no_contributivas_invalidez", "pensiones (promedio mensual)", "Secretaria de Seguridad Social, BESS")
    d = pinv_prov[pinv_prov.codigo_indec != "00"][["codigo_indec", "territorio", "cada_1000"]].rename(columns={"cada_1000": "valor"})
    d["periodo"] = f"{_pp_a[_pp_ult][0]}-{_pp_a[_pp_ult][1]:02d}"
    agregar(d, "pensiones_invalidez_cada_1000_habitantes", "pensiones cada 1.000 habitantes", "Secretaria de Seguridad Social, BESS")

# Asignación Universal por Hijo por provincia (etapa 42, pedido del autor del 12 de octubre de 2026: "auh, planes sociales"). BESS, edición
# por provincia, cuadro 5.8: los beneficios (uno por cada hijo, con los de hijo con discapacidad) del último mes, que sale de la fecha de corte
# del cuadro (el mes anterior). Cada 100 menores de 18 años de la población del mismo año (decisión 4 del autor): las proyecciones vienen en grupos de cinco
# años, así que se toman los de 0 a 14 y tres quintos del de 15 a 19. Del país, el cuadro 6.8 de la edición nacional: qué parte de los
# menores de 18 cobra alguna asignación familiar y por qué vía (la AUH o la de sus padres asalariados, monotributistas, jubilados, etc.).
auh_res, auh_prov, auh_cob = None, None, None
if (CRUDO / "bess_provincias_aaff.xlsx").exists() and (CRUDO / "bess_aaff.xlsx").exists():
    _auh = pd.read_excel(CRUDO / "bess_provincias_aaff.xlsx", sheet_name="5.8", header=None)
    assert "AUH" in str(_auh.iat[0, 0]), "BESS 5.8 ya no es el cuadro de la AUH"
    _auh_corte = next((re.search(r"(\d{2})/(\d{2})/(\d{4})", str(_auh.iat[i, 0])) for i in range(6) if re.search(r"corte al \d{2}/\d{2}/\d{4}", str(_auh.iat[i, 0]))), None)
    assert _auh_corte, "BESS 5.8: no está la fecha de corte"
    _auh_mes = (pd.Timestamp(int(_auh_corte.group(3)), int(_auh_corte.group(2)), 1) - pd.DateOffset(months=1))
    _auh_filas = [{"codigo_indec": codigo(_auh.iat[i, 0]), "beneficios": float(_auh.iat[i, 1]), "hijo": float(_auh.iat[i, 2]), "hijo_discapacidad": float(_auh.iat[i, 3])}
                  for i in range(len(_auh)) if codigo(_auh.iat[i, 0]) and pd.notna(pd.to_numeric(_auh.iat[i, 1], errors="coerce"))]
    auh_prov = pd.DataFrame(_auh_filas)
    assert sorted(auh_prov.codigo_indec) == sorted(["00", *POB]), "BESS 5.8: faltan jurisdicciones o hay de más"
    _auh_pais = auh_prov.set_index("codigo_indec").beneficios["00"]
    assert abs(auh_prov[auh_prov.codigo_indec != "00"].beneficios.sum() - _auh_pais) / _auh_pais < .01, "BESS 5.8: las provincias no suman el total"
    _auh_anio = _auh_mes.year
    pob_anio(_auh_anio, "auh_provincias")  # solo lo anota: los menores salen de las proyecciones por edad del mismo año
    _auh_men = proy[(proy.anio == _auh_anio) & (proy.edad <= 15)].assign(m=lambda x: np.where(x.edad == 15, x.pob * .6, x.pob)).groupby("codigo_indec").m.sum()
    _auh_men["00"] = _auh_men.sum()
    auh_prov["territorio"] = auh_prov.codigo_indec.map({**CORTO, "00": "Argentina"})
    auh_prov["menores"] = auh_prov.codigo_indec.map(_auh_men).round()
    auh_prov["cada_100_menores"] = auh_prov.beneficios / auh_prov.menores * 100
    auh_prov["pct_pais"] = auh_prov.beneficios / _auh_pais * 100
    auh_prov = auh_prov[["codigo_indec", "territorio", "beneficios", "hijo", "hijo_discapacidad", "menores", "cada_100_menores", "pct_pais"]]
    # cobertura de los menores de 18 en el país, por vía (cuadro 6.8, fila del total)
    _cb = pd.read_excel(CRUDO / "bess_aaff.xlsx", sheet_name="6.8", header=None)
    _cb_mes = re.search(r"(ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE) (\d{4})", str(_cb.iat[0, 0]))
    _cb_f = next(i for i in range(len(_cb)) if str(_cb.iat[i, 1]).strip() == "Total" and str(_cb.iat[i, 2]).strip() == "RD")
    _cb_t = next(i for i in range(_cb_f + 1, len(_cb)) if str(_cb.iat[i, 0]).strip() == "Total")
    _cb_v = {str(_cb.iat[_cb_f, j]).strip(): float(_cb.iat[_cb_t, j]) * 100 for j in range(1, _cb.shape[1]) if pd.notna(_cb.iat[_cb_f, j]) and pd.notna(_cb.iat[_cb_t, j])}
    assert {"Total", "RD", "AUH"} <= set(_cb_v) and abs(sum(v for k, v in _cb_v.items() if k != "Total") - _cb_v["Total"]) < .1, f"BESS 6.8 cambió de formato: {_cb_v}"
    _cb_nombre = {"AUH": "Asignación Universal por Hijo", "RD": "Padre o madre asalariado registrado", "Monotributo": "Padre o madre monotributista",
                  "PNC": "Padre o madre con pensión no contributiva", "SIPA": "Padre o madre jubilado o pensionado", "Desempleo": "Padre o madre con seguro de desempleo"}
    auh_cob = pd.DataFrame([{"via": k, "nombre": _cb_nombre.get(k, k), "pct_menores": v} for k, v in _cb_v.items() if k != "Total"]
                           + [{"via": "ninguna", "nombre": "Ninguna asignación familiar", "pct_menores": 100 - _cb_v["Total"]}])
    _auh_p = auh_prov[auh_prov.codigo_indec != "00"].sort_values("cada_100_menores")
    _auh_tit = pd.read_excel(CRUDO / "bess_provincias_aaff.xlsx", sheet_name="5.9", header=None)
    _auh_tc = next(j for j in range(_auh_tit.shape[1]) for i in range(8) if str(_auh_tit.iat[i, j]).strip() == "AUH")
    _auh_ti = next(i for i in range(len(_auh_tit)) if str(_auh_tit.iat[i, 0]).strip().upper() == "TOTAL")
    auh_res = {"anio": int(_auh_mes.year), "mes": int(_auh_mes.month), "beneficios": round(float(_auh_pais)),
               "discapacidad": round(float(auh_prov.set_index("codigo_indec").hijo_discapacidad["00"])),
               "titulares": round(float(_auh_tit.iat[_auh_ti, _auh_tc])), "pais_100": r1(auh_prov.set_index("codigo_indec").cada_100_menores["00"]),
               "top": _auh_p.iloc[-1].territorio, "top_v": r1(_auh_p.cada_100_menores.iloc[-1]), "low": _auh_p.iloc[0].territorio, "low_v": r1(_auh_p.cada_100_menores.iloc[0]),
               "cob_mes": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"].index(_cb_mes.group(1).lower()) + 1 if _cb_mes else None, "cob_anio": int(_cb_mes.group(2)) if _cb_mes else None,
               "cob_total": r1(_cb_v["Total"]), "cob_auh": r1(_cb_v["AUH"]), "cob_rd": r1(_cb_v["RD"])}
    d = auh_prov[auh_prov.codigo_indec != "00"][["codigo_indec", "territorio", "cada_100_menores"]].rename(columns={"cada_100_menores": "valor"})
    d["periodo"] = _auh_mes.strftime("%Y-%m")
    agregar(d, "auh_cada_100_menores", "hijos con AUH cada 100 menores de 18 años", "Secretaria de Seguridad Social, BESS")

# Prestación por desempleo, el seguro de desempleo de la Ley 24.013 (etapa 42, idea propia para el pedido del autor del 12 de octubre de 2026:
# "animate a pensar qué más podemos sumar"). BESS, capítulo de desempleo: del país, el promedio mensual de beneficiarios de cada año desde 2001
# y los meses del año en curso (cuadro 5.1), y por jurisdicción de cobro, el promedio de cada año desde 2011 y el último mes (edición por
# provincia, cuadro 4.2). La tasa es cada 100 asalariados privados registrados del mismo mes (SIPA): la prestación cubre a los asalariados
# de la Ley de Contrato de Trabajo y de la construcción. Los trabajadores rurales tienen un sistema aparte, que no está.
dsm_res, dsm_pais, dsm_prov = None, None, None
if (CRUDO / "bess_desempleo.xlsx").exists() and (CRUDO / "bess_provincias_desempleo.xlsx").exists():
    def _dsm_periodo(v):
        """Año y mes de una fila: un año completo (mes 12, promedio mensual) o la fecha de un mes."""
        if isinstance(v, (pd.Timestamp, datetime.datetime)):
            return v.year, v.month, False
        if isinstance(v, (int, float, np.integer, np.floating)) and not pd.isna(v) and float(v).is_integer() and 2000 < v < 2100:
            return int(v), 12, True
        return None, None, None
    _dsm = pd.read_excel(CRUDO / "bess_desempleo.xlsx", sheet_name="5.1", header=None)
    _dsm_f = next(i for i in range(min(12, len(_dsm))) if str(_dsm.iat[i, 0]).strip() == "Año")
    _dsm_c = next(j for j in range(_dsm.shape[1]) if str(_dsm.iat[_dsm_f, j]).strip().startswith("Beneficiarios"))
    _dsm_filas = []
    for i in range(_dsm_f + 1, len(_dsm)):
        _dsm_an, _dsm_me, _dsm_es = _dsm_periodo(_dsm.iat[i, 0])
        _dsm_v = pd.to_numeric(_dsm.iat[i, _dsm_c], errors="coerce")
        if _dsm_an and pd.notna(_dsm_v):
            _dsm_filas.append({"anio": _dsm_an, "mes": _dsm_me, "anual": _dsm_es, "beneficiarios": float(_dsm_v)})
    dsm_pais = pd.DataFrame(_dsm_filas)
    _dsm_a = dsm_pais[dsm_pais.anual]
    assert len(_dsm_a) > 20 and _dsm_a.anio.is_unique and (_dsm_a.anio.diff().dropna() == 1).all(), "BESS 5.1 (desempleo): años faltantes o repetidos"
    assert dsm_pais.beneficiarios.between(2e4, 1e6).all(), "BESS 5.1 (desempleo): valores fuera de lo esperado"
    _dsm_m = dsm_pais[~dsm_pais.anual]
    assert _dsm_m.empty or (_dsm_m.anio.min() > _dsm_a.anio.max()), "BESS 5.1 (desempleo): hay meses de un año que ya figura completo"
    # por jurisdicción de cobro: la fila de los años está debajo de la de "Jurisdicción"
    _dsp = pd.read_excel(CRUDO / "bess_provincias_desempleo.xlsx", sheet_name="4.2", header=None)
    _dsp_f = next(i for i in range(len(_dsp)) if str(_dsp.iat[i, 0]).strip() == "Jurisdicción")
    _dsp_a = {j: _dsm_periodo(_dsp.iat[_dsp_f + 1, j]) for j in range(1, _dsp.shape[1])}
    _dsp_a = {j: p for j, p in _dsp_a.items() if p[0]}
    _dsp_ult = max(_dsp_a, key=lambda j: _dsp_a[j][:2])
    _dsp_filas = []
    for i in range(_dsp_f + 2, len(_dsp)):
        c = codigo(_dsp.iat[i, 0])
        if c and pd.notna(_dsp.iat[i, _dsp_ult]):
            _dsp_filas.append({"codigo_indec": c, "beneficiarios": float(_dsp.iat[i, _dsp_ult]),
                               **{f"promedio_{_dsp_a[j][0]}": float(_dsp.iat[i, j]) for j in sorted(_dsp_a) if _dsp_a[j][2]}})
    dsm_prov = pd.DataFrame(_dsp_filas)
    assert sorted(dsm_prov.codigo_indec) == sorted(["00", *POB]), "BESS 4.2 (desempleo): faltan jurisdicciones o hay de más"
    _dsp_pais = dsm_prov.set_index("codigo_indec").beneficiarios["00"]
    assert abs(dsm_prov[dsm_prov.codigo_indec != "00"].beneficiarios.sum() - _dsp_pais) / _dsp_pais < .01, "BESS 4.2 (desempleo): las provincias no suman el total"
    # asalariados privados registrados del mismo mes (o el último que haya, si el SIPA todavía no llega)
    _dsm_s = pd.read_csv(CRUDO / "sipa_provincias.csv", parse_dates=["indice_tiempo"])
    _dsm_s = _dsm_s.rename(columns={c: COL[c.replace("asalariados_priv_", "")] for c in _dsm_s.columns if c != "indice_tiempo"})
    _dsm_s = _dsm_s.dropna(how="any", subset=list(COL.values())).set_index("indice_tiempo")
    _dsm_mes = pd.Timestamp(_dsp_a[_dsp_ult][0], _dsp_a[_dsp_ult][1], 1)
    _dsm_sm = _dsm_mes if _dsm_mes in _dsm_s.index else _dsm_s.index.max()
    _dsm_asal = {**(_dsm_s.loc[_dsm_sm] * 1000).to_dict(), "00": float(_dsm_s.loc[_dsm_sm].sum() * 1000)}
    dsm_prov["territorio"] = dsm_prov.codigo_indec.map({**CORTO, "00": "Argentina"})
    dsm_prov["asalariados_privados"] = dsm_prov.codigo_indec.map(_dsm_asal).round()
    dsm_prov["cada_100_asalariados"] = dsm_prov.beneficiarios / dsm_prov.asalariados_privados * 100
    dsm_prov["cada_1000_habitantes"] = dsm_prov.beneficiarios / dsm_prov.codigo_indec.map((lambda p: {**p, "00": sum(p.values())})(pob_anio(_dsp_a[_dsp_ult][0], "prestacion_desempleo_provincias"))) * 1000
    dsm_prov["pct_pais"] = dsm_prov.beneficiarios / _dsp_pais * 100
    dsm_prov = dsm_prov[["codigo_indec", "territorio", "beneficiarios", "asalariados_privados", "cada_100_asalariados", "cada_1000_habitantes", "pct_pais",
                         *[c for c in dsm_prov.columns if c.startswith("promedio_")]]]
    dsm_pais = pd.concat([_dsm_a, dsm_pais.tail(1)]) if not dsm_pais.iloc[-1].anual else _dsm_a
    dsm_pais = dsm_pais.rename(columns={"mes": "meses"})[["anio", "meses", "beneficiarios"]].reset_index(drop=True)
    _dsm_u = dsm_pais.iloc[-1]
    _dsm_mx = _dsm_a.loc[_dsm_a.beneficiarios.idxmax()]
    _dsm_mn = _dsm_a.loc[_dsm_a.beneficiarios.idxmin()]
    _dsm_p = dsm_prov[dsm_prov.codigo_indec != "00"].sort_values("cada_1000_habitantes")
    # frente al empleo registrado, sin CABA ni Buenos Aires: el SIPA asigna cada puesto a donde declara el empleador y la prestación se cuenta
    # donde se cobra, así que CABA queda muy abajo y Buenos Aires arriba por los que viven en el conurbano y trabajan en la Ciudad
    _dsm_q = dsm_prov[~dsm_prov.codigo_indec.isin(["00", "02", "06"])].sort_values("cada_100_asalariados")
    dsm_res = {"ini": int(_dsm_a.anio.iloc[0]), "ini_v": round(float(_dsm_a.beneficiarios.iloc[0])), "anio": int(_dsm_u.anio), "mes": int(_dsm_u.meses),
               "v": round(float(_dsm_u.beneficiarios)), "anio_ant": int(_dsm_a.anio.iloc[-1]), "v_anio_ant": round(float(_dsm_a.beneficiarios.iloc[-1])),
               "max_anio": int(_dsm_mx.anio), "max": round(float(_dsm_mx.beneficiarios)), "min_anio": int(_dsm_mn.anio), "min": round(float(_dsm_mn.beneficiarios)),
               "prov_anio": _dsp_a[_dsp_ult][0], "prov_mes": _dsp_a[_dsp_ult][1], "prov_desde": min(p[0] for p in _dsp_a.values()),
               "sipa_anio": int(_dsm_sm.year), "sipa_mes": int(_dsm_sm.month),
               "pais_1000": r1(dsm_prov.set_index("codigo_indec").cada_1000_habitantes["00"]),
               "top": _dsm_p.iloc[-1].territorio, "top_v": r1(_dsm_p.cada_1000_habitantes.iloc[-1]), "low": _dsm_p.iloc[0].territorio, "low_v": r1(_dsm_p.cada_1000_habitantes.iloc[0]),
               "pais_100": r1(dsm_prov.set_index("codigo_indec").cada_100_asalariados["00"]),
               "top_a": _dsm_q.iloc[-1].territorio, "top_a_v": r1(_dsm_q.cada_100_asalariados.iloc[-1]), "low_a": _dsm_q.iloc[0].territorio, "low_a_v": r1(_dsm_q.cada_100_asalariados.iloc[0]),
               "caba_a_v": r1(dsm_prov.set_index("codigo_indec").cada_100_asalariados["02"]), "pba_a_v": r1(dsm_prov.set_index("codigo_indec").cada_100_asalariados["06"]),
               "pba_pct": r1(dsm_prov.set_index("codigo_indec").pct_pais["06"])}
    d = _dsm_a[["anio", "beneficiarios"]].rename(columns={"anio": "periodo", "beneficiarios": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "beneficiarios_prestacion_desempleo", "personas (promedio mensual)", "Secretaria de Seguridad Social, BESS")
    d = dsm_prov[dsm_prov.codigo_indec != "00"][["codigo_indec", "territorio", "cada_100_asalariados"]].rename(columns={"cada_100_asalariados": "valor"})
    d["periodo"] = _dsm_mes.strftime("%Y-%m")
    agregar(d, "desempleo_cada_100_asalariados_privados", "beneficiarios cada 100 asalariados privados registrados", "Secretaria de Seguridad Social, BESS")
    d = dsm_prov[dsm_prov.codigo_indec != "00"][["codigo_indec", "territorio", "cada_1000_habitantes"]].rename(columns={"cada_1000_habitantes": "valor"})
    d["periodo"] = _dsm_mes.strftime("%Y-%m")
    agregar(d, "desempleo_cada_1000_habitantes", "beneficiarios de la prestación por desempleo cada 1.000 habitantes", "Secretaria de Seguridad Social, BESS")

# Las variables del BCRA con criterio económico (pedido del autor del 11 de octubre de 2026: "usá tu criterio económico y econométrico para
# deflactar lo que haya que deflactar, mostrá series largas que haya"). Cada serie va completa, desde que empieza, y según su tipo suma:
# - usd (depósitos y préstamos en dólares): pct_pbi, pasados a pesos con el A3500 de fin de mes, desde 2004.
# - millones (dinero, depósitos y préstamos en pesos): valor_real, en pesos del último mes con el IPC del INDEC (desde diciembre de 2016, cuando
#   empieza el índice nacional), y pct_pbi, en % del PBI a precios corrientes del INDEC (el promedio de los cuatro trimestres que terminan en el
#   del mes, porque la serie viene anualizada), desde 2004. El PBI no depende de los índices de precios de 2007 a 2015, que el INDEC revisó.
# - dolar: valor_real, en pesos de hoy y descontada también la inflación de los Estados Unidos, con el tipo de cambio real bilateral del BCRA
#   (ITCRB Estados Unidos, promedio mensual) y el A3500 promedio del mes: valor x (ITCRB / A3500) / (ITCRB / A3500 del último mes con los dos).
#   Antes de 2004, el A3500 promedio es el de los dos fines de mes. Es el criterio del BCRA para su tipo de cambio real.
# - tna y tea (tasas): tasa_real_mensual, lo que rindió (o costó) a 30 días contra la inflación del mes siguiente del IPC del INDEC (ex post).
#   La tasa nominal anual pasa a 30 días con 30/365 y la efectiva, con su potencia.
# - var (variación interanual del M2): variacion_real_12m, descontada la inflación interanual.
# - indice, pesos y acum: variacion_12m, junto a inflacion_12m, la del IPC del INDEC en los mismos doce meses. Las acumuladas, como coeficiente.
# - rem (inflación esperada): inflacion_12m_siguientes, la que hubo en los doce meses siguientes según el INDEC.
if bcra_variables is not None:
    _bcr_P = pd.Series(_ipc_ng.values, index=pd.PeriodIndex(_ipc_ng.index, freq="M"))
    _bcr_inf = {"sig": (_bcr_P.shift(-1) / _bcr_P - 1) * 100, "12": (_bcr_P / _bcr_P.shift(12) - 1) * 100, "12s": (_bcr_P.shift(-12) / _bcr_P - 1) * 100}
    _bcr_pib = pd.read_csv(CRUDO / "pib_corriente.csv").dropna()
    _bcr_pib = pd.Series(_bcr_pib.oferta_global_pib.values, index=pd.PeriodIndex(_bcr_pib.indice_tiempo, freq="Q"))
    assert (pd.Series(_bcr_pib.index.asi8).diff().dropna() == 1).all(), "faltan trimestres en el PBI a precios corrientes"
    # el PBI anual que termina en cada trimestre, mes a mes con interpolación logarítmica: con el del trimestre fijo, en los años de inflación
    # alta el cociente saltaba al empezar cada trimestre
    _bcr_pib = _bcr_pib.rolling(4).mean().dropna()
    _bcr_pibm = pd.Series(_bcr_pib.values, index=_bcr_pib.index.asfreq("M", how="end"))
    _bcr_pibm = np.exp(np.log(_bcr_pibm.reindex(pd.period_range(_bcr_pibm.index[0], _bcr_pibm.index[-1], freq="M"))).interpolate())
    _bcr_tcr = pd.read_csv(CRUDO / "bcra_itcrm.csv").dropna(subset=["eeuu"])
    _bcr_tcr = pd.Series(_bcr_tcr.eeuu.values, index=pd.PeriodIndex(_bcr_tcr.mes, freq="M"))
    _bcr_a35 = pd.read_csv(CRUDO / "tipo_cambio_a3500.csv").dropna()
    _bcr_a35 = pd.Series(_bcr_a35.tipo_cambio_a3500.values, index=pd.PeriodIndex(_bcr_a35.indice_tiempo, freq="M"))
    _bcr_fm = bcra_variables[bcra_variables.id == 5].set_index(pd.PeriodIndex(bcra_variables[bcra_variables.id == 5].mes, freq="M")).valor
    _bcr_a35 = _bcr_a35.combine_first(((_bcr_fm + _bcr_fm.shift(1)) / 2).where(pd.Series(_bcr_fm.index.asi8, index=_bcr_fm.index).diff().eq(1)).dropna())
    _bcr_rel = (_bcr_tcr / _bcr_a35).dropna()  # precios de los Estados Unidos sobre los de la Argentina, salvo una constante
    _bcr_t = bcra_variables.id.map(bcra_variables_lista.set_index("id").tipo)
    _bcr_m = pd.PeriodIndex(bcra_variables.mes, freq="M")
    _bcr_s = pd.Series(range(len(bcra_variables)), index=pd.MultiIndex.from_arrays([bcra_variables.id, _bcr_m]))
    _bcr_v = pd.Series(bcra_variables.valor.values, index=_bcr_s.index)
    _bcr_ant = _bcr_v.reindex(pd.MultiIndex.from_arrays([bcra_variables.id, _bcr_m - 12])).values  # el mismo mes del año anterior
    _bcr_en = lambda serie: _bcr_m.map(lambda p: serie.get(p, float("nan"))).to_numpy(dtype=float)
    _bcr_i30 = (bcra_variables.valor / 100 * 30 / 365).where(_bcr_t == "tna", (1 + bcra_variables.valor / 100) ** (30 / 365) - 1)
    _bcr_d = {
        "valor_real": (bcra_variables.valor * _bcr_P.iloc[-1] / _bcr_en(_bcr_P)).where(_bcr_t == "millones",
                                                                                    (bcra_variables.valor * _bcr_en(_bcr_rel) / _bcr_rel.iloc[-1]).where(_bcr_t == "dolar")),
        "pct_pbi": (bcra_variables.valor / _bcr_en(_bcr_pibm) * 100).where(_bcr_t == "millones",
                                                                            (bcra_variables.valor * _bcr_en(_bcr_fm) / _bcr_en(_bcr_pibm) * 100).where(_bcr_t == "usd")),
        "tasa_real_mensual": (((1 + _bcr_i30) / (1 + _bcr_en(_bcr_inf["sig"]) / 100) - 1) * 100).where(_bcr_t.isin(["tna", "tea"])),
        "inflacion_mes_siguiente": pd.Series(_bcr_en(_bcr_inf["sig"]), index=bcra_variables.index).where(_bcr_t.isin(["tna", "tea"])),
        "variacion_12m": ((bcra_variables.valor / _bcr_ant - 1) * 100).where(_bcr_t.isin(["indice", "pesos"]),
                                                                            (((1 + bcra_variables.valor / 100) / (1 + _bcr_ant / 100) - 1) * 100).where(_bcr_t == "acum")),
        "variacion_real_12m": (((1 + bcra_variables.valor / 100) / (1 + _bcr_en(_bcr_inf["12"]) / 100) - 1) * 100).where(_bcr_t == "var"),
        "inflacion_12m": pd.Series(_bcr_en(_bcr_inf["12"]), index=bcra_variables.index).where(_bcr_t.isin(["indice", "pesos", "acum", "var"])),
        "inflacion_12m_siguientes": pd.Series(_bcr_en(_bcr_inf["12s"]), index=bcra_variables.index).where(_bcr_t == "rem"),
    }
    for _bcr_k, _bcr_c in _bcr_d.items():
        bcra_variables[_bcr_k] = _bcr_c.round(2)
    # los valores ínfimos de las series desde 1940 (menos de un centésimo de millón) se volverían cero con los cuatro decimales de todas las
    # tablas: van también como logaritmo en base diez, que datina.js usa para dibujarlos
    bcra_variables["log10_valor"] = np.log10(bcra_variables.valor.where((bcra_variables.valor > 0) & (bcra_variables.valor < .01)))
    bcra_variables["valor_real"] = bcra_variables.valor_real.where(_bcr_t != "millones", bcra_variables.valor_real.round(0))
    # controles: las medidas reales en un rango posible
    _bcr_fuera = bcra_variables[bcra_variables.pct_pbi.notna() & ~bcra_variables.pct_pbi.between(0, 100)]
    assert _bcr_fuera.empty, f"un monto del BCRA da más del PBI: {_bcr_fuera.groupby('id').mes.agg(['min', 'max']).to_dict('index')}"
    assert bcra_variables.tasa_real_mensual.dropna().between(-30, 30).all(), "una tasa real mensual del BCRA fuera de rango"
    _bcr_l2 = bcra_variables.groupby("id").mes.agg(["min", "max"])
    SE_RES["bcra"].update({"ipc_mes": _ipc_ng.index[-1], "ipc_desde": _ipc_ng.index[0], "pib_desde": str(_bcr_pib.index[0].year),
                           "pib_hasta": f"{_bcr_pib.index[-1].quarter}T{_bcr_pib.index[-1].year}", "tcr_mes": _bcr_rel.index[-1].strftime("%Y-%m"),
                           "inicio": {int(i): r["min"] for i, r in _bcr_l2.iterrows()}, "rem_viejo": next(iter(_bcr_viejo.values()), None),
                           "hist_desde": min(_bcr_hist.values()) if _bcr_hist else None})
    SE_RES["bcra_inicio"] = str(bcra_variables.mes.min()[:4])
_base = pd.Timestamp("2016-12-01")
costo = icc.div(icc.loc[_base]).mul(100).join(ipc.rename("ipc"), how="inner")
costo = costo[costo.index >= _base]
for c in ("icc", "materiales", "mano_obra"):
    costo[f"{c}_real"] = costo[c] / costo.ipc * 100
costo = costo.reset_index().rename(columns={"index": "fecha", "indice_tiempo": "fecha"})
costo["periodo"] = costo.fecha.dt.strftime("%Y-%m")
costo = costo[["periodo", "icc", "materiales", "mano_obra", "ipc", "icc_real", "materiales_real", "mano_obra_real"]]
CO_ULT = costo.iloc[-1]
# para el minigráfico de "En cifras": diciembre de cada año y el último mes publicado
costo_anual = costo[costo.periodo.str.endswith("-12") | (costo.index == costo.index[-1])][["periodo", "icc_real"]]
CO_12 = costo.iloc[-13]
# control: el índice encadenado reproduce el índice que publica el INDEC (enero de 2022 = 100)
_ind = pd.read_excel(CRUDO / "indec_icc.xls", "Nivel general y capítulos_ind", header=None)
_fi = next(i for i in _ind.index if es_fila(_ind.iat[i, 0], "nivel general"))
_ult_ind = pd.to_numeric(_ind.loc[_fi, 1:], errors="coerce").dropna().iloc[-1]
_icc22 = icc.icc / icc.icc.loc[pd.Timestamp("2022-01-01")] * 100
assert abs(_icc22.iloc[-1] / _ult_ind - 1) < .005, f"ICC encadenado {_icc22.iloc[-1]:.2f} contra el índice del INDEC {_ult_ind:.2f}"

# Vivienda y combustible para cocinar (Censo 2022, INDEC), por provincia y departamento: resumen por radio censal armado una sola vez
# con scripts/censo_2022_vivienda.py. "Sin personas presentes" incluye las viviendas cuyos residentes no estaban el día del censo
# (una de las categorías del motivo): por eso los textos usan los motivos por separado
cv = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_departamentos.csv", dtype={"codigo_dep": str, "codigo_indec": str})


def vivienda(g):
    con_rama = g.ocupados - g.ocupados_sin_respuesta - g.ocupados_sin_codificar
    return pd.DataFrame({
        "hogares": g.hogares, "viviendas": g.viviendas,
        "pct_gas_red": g.cocina_gas_red / g.hogares * 100, "pct_garrafa": g.cocina_garrafa / g.hogares * 100,
        "pct_zeppelin": g.cocina_zeppelin / g.hogares * 100, "pct_electricidad": g.cocina_electricidad / g.hogares * 100,
        "pct_lena": g.cocina_lena / g.hogares * 100,
        "pct_alquila": g.alquilada / g.hogares * 100, "pct_propia": g.propia / g.hogares * 100,
        "pct_hacinamiento": g.hac_mas_3 / g.hogares * 100,
        "pct_materiales_4": g.materiales_4 / (g.hogares - g.materiales_ignorado) * 100,
        "pct_sin_personas": g.sin_personas / g.viviendas * 100,
        "pct_uso_temporal": g.uso_temporal / g.viviendas * 100, "pct_alquiler_venta": g.alquiler_venta / g.viviendas * 100,
        "construccion_cada_1000": g.en_construccion / g.viviendas * 1000,
        "pct_ocupados_construccion": g.ocupados_construccion / con_rama * 100,
        "pct_ocupados_minas": g.ocupados_minas / con_rama * 100,
        "pct_sin_rama": (g.ocupados_sin_respuesta + g.ocupados_sin_codificar) / g.ocupados * 100,
    })


_cvp = cv.drop(columns=["codigo_dep"]).groupby("codigo_indec").sum()
vivienda_prov = vivienda(_cvp).reset_index()
vivienda_prov.insert(1, "territorio", vivienda_prov.codigo_indec.map(CORTO))
VIV_PAIS = vivienda(_cvp.sum().to_frame().T).iloc[0]
vivienda_dep = vivienda(cv.set_index("codigo_dep")).reset_index()
vivienda_dep = vivienda_dep[["codigo_dep", "hogares", "pct_gas_red", "pct_garrafa", "pct_lena", "pct_alquila", "pct_hacinamiento", "pct_materiales_4",
                             "pct_uso_temporal", "pct_alquiler_venta", "construccion_cada_1000", "pct_ocupados_construccion", "pct_ocupados_minas"]]
VIV_ABS = {"hogares": int(_cvp.hogares.sum()), "viviendas": int(_cvp.viviendas.sum()), "gas_red": int(_cvp.cocina_gas_red.sum()),
           "en_construccion": int(_cvp.en_construccion.sum()), "alquilan": int(_cvp.alquilada.sum()), "garrafa": int(_cvp.cocina_garrafa.sum()),
           "ausentes": int(_cvp.residentes_ausentes.sum()), "sin_personas": int(_cvp.sin_personas.sum()),
           "constructores": int(_cvp.ocupados_construccion.sum())}
for col, var in [("pct_gas_red", "hogares_gas_de_red_cocina"), ("pct_alquila", "hogares_alquilan"), ("pct_hacinamiento", "hogares_hacinamiento_critico"),
                 ("pct_ocupados_construccion", "ocupados_construccion_censo")]:
    d = vivienda_prov[["codigo_indec", "territorio", col]].rename(columns={col: "valor"})
    d["periodo"] = "2022"
    agregar(d, var, "% de los hogares" if col != "pct_ocupados_construccion" else "% de las personas ocupadas", "INDEC, Censo 2022")

# ---------------------------------------------------------------- departamentos
# Indicadores de los 527 departamentos para el mapa. Los codigos de la Ciudad (comunas), Chascomus, Quilmes,
# Rio Grande y Ushuaia difieren entre el SNIC y la geometria de Georef: se traducen aca.
sd = pd.read_csv(CRUDO / "snic_departamentos_resumen.csv", dtype={"departamento_id": str, "provincia_id": str})
TRADUCE = {"06217": "06218", "06058": "06658", "94007": "94008", "94014": "94015",
           **{f"02{n:03d}": f"02{7 * n:03d}" for n in range(1, 16)}}
sd["id"] = sd.departamento_id.replace(TRADUCE)
sd = sd[~sd.id.str.endswith("999")]
ANIO_DEP = int(sd.anio.max())
def tasa_dep(nombre, col, anios):
    d = sd[(sd.codigo_delito_snic_nombre == nombre) & sd.anio.isin(anios)]
    return d.groupby("id")[col].mean()
dep = pd.DataFrame({"id": sorted(sd.id.unique())})
dep["homicidios"] = dep.id.map(tasa_dep("Homicidios dolosos", "tasa_victimas", range(ANIO_DEP - 2, ANIO_DEP + 1)))
dep["viales"] = dep.id.map(tasa_dep("Muertes en accidentes viales", "tasa_victimas", range(ANIO_DEP - 2, ANIO_DEP + 1)))
dep["robos"] = dep.id.map(tasa_dep("Robos (excluye los agravados por el resultado de lesiones y/o muertes)", "tasa_hechos", [ANIO_DEP]))
nombres_dep = sd.drop_duplicates("id").set_index("id").departamento_nombre
rd = pd.read_csv(CRUDO / "renaper_departamentos_resumen.csv")
rd["id"] = rd.departamento_id.map(lambda x: f"{int(x):05d}")
rd.loc[rd.id.str.startswith("02"), "id"] = "02000"
edad_ini = rd.edad_quinquenal.str.extract(r"^(\d+)")[0].astype(int)
por_dep = rd.groupby("id").cantidad.sum()
ren_dep = pd.DataFrame({
    "poblacion_identificada": por_dep,
    "mayores_65": rd[edad_ini >= 65].groupby("id").cantidad.sum() / por_dep * 100,
    "menores_15": rd[edad_ini < 15].groupby("id").cantidad.sum() / por_dep * 100,
})
geo_ids = [g["properties"]["id"] for g in list(json.loads((SITIO / "departamentos.topo.json").read_text(encoding="utf-8"))["objects"].values())[0]["geometries"]]
departamentos = pd.DataFrame({"id": geo_ids})
departamentos = departamentos.merge(dep, on="id", how="left")
clave_ren = departamentos.id.where(~departamentos.id.str.startswith("02"), "02000")
for c in ren_dep.columns:
    departamentos[c] = clave_ren.map(ren_dep[c])
departamentos["provincia"] = departamentos.id.str[:2].map(CORTO)
# Censo 2022 (INDEC): los códigos de departamento del censo coinciden con los de Georef, y a diferencia del RENAPER separa las comunas
_dep_censo = vivienda_dep.set_index("codigo_dep")
for c in ["hogares", "pct_alquila", "pct_hacinamiento", "pct_materiales_4", "pct_gas_red", "pct_lena", "pct_uso_temporal"]:
    departamentos[c] = departamentos.id.map(_dep_censo[c])
# lugar de nacimiento por departamento (Censo 2022, cuadros de migraciones de cada provincia: scripts/censo_2022_migraciones.py, una sola vez).
# Desde la etapa 26 reemplaza a los nacidos en otro país del RENAPER: el censo cuenta a cada persona donde vive y separa las comunas de la
# Ciudad. El origen más frecuente de cada departamento se calcula sin quienes no declararon su país y solo donde lo declararon 100 personas o más
mig_dep = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_migraciones_departamentos.csv", dtype={"codigo_dep": str, "codigo_indec": str})
mig_dep["pct_otro_pais"] = mig_dep.en_otro_pais / mig_dep.poblacion_vp * 100
mig_dep["pct_otra_provincia"] = mig_dep.en_otra_provincia / mig_dep.poblacion_vp * 100
_MD_PAIS = {"bolivia": "Bolivia", "brasil": "Brasil", "chile": "Chile", "paraguay": "Paraguay", "uruguay": "Uruguay", "colombia": "Colombia",
            "peru": "Perú", "venezuela": "Venezuela", "resto_america": "otros países de América", "espana": "España", "italia": "Italia",
            "resto_europa": "otros países de Europa", "asia": "Asia", "africa": "África", "oceania": "Oceanía"}
_mdp = mig_dep[list(_MD_PAIS)]
mig_dep["declarado"] = mig_dep.en_otro_pais - mig_dep.ignorado
mig_dep["primer_pais"] = _mdp.idxmax(axis=1).map(_MD_PAIS).where(mig_dep.declarado >= 100)
mig_dep["pct_primer_pais"] = (_mdp.max(axis=1) / mig_dep.declarado * 100).where(mig_dep.declarado >= 100)
mig_dep["pct_no_declarado"] = (mig_dep.ignorado / mig_dep.en_otro_pais * 100).where(mig_dep.en_otro_pais > 0)
assert len(mig_dep) == 527 and mig_dep.en_otro_pais.sum() == 1933463
_md = mig_dep.set_index("codigo_dep")
departamentos["nacidos_otro_pais"] = departamentos.id.map(_md.pct_otro_pais)
departamentos["nacidos_otra_provincia"] = departamentos.id.map(_md.pct_otra_provincia)
assert departamentos.nacidos_otro_pais.notna().all(), "hay departamentos del mapa sin el lugar de nacimiento del censo"
migraciones_departamentos = mig_dep[["codigo_dep", "codigo_indec", "departamento", "poblacion_vp", "en_otro_pais", "pct_otro_pais", "en_otra_provincia",
                                     "pct_otra_provincia", "primer_pais", "pct_primer_pais", "pct_no_declarado"]]
# población estimada por departamento y sexo (INDEC, API, desde el 2 de noviembre de 2026: scripts/indec_api.py): la de cada departamento en el
# primer y en el último año, y el crecimiento proyectado entre los dos. Los códigos coinciden con los de Georef. La API trae también la
# Antártida Argentina (94028), que el mapa no dibuja
_ped = pd.DataFrame(json.loads((CRUDO / "indec_api_estimaciones_poblacion_departamento_2022_2035.json").read_text(encoding="utf-8")))
_ped = _ped.assign(poblacion=pd.to_numeric(_ped.poblacion), fecha=_ped.fecha.astype(int)).groupby(["departamento_cod", "fecha"]).poblacion.sum().unstack()
PED_INI, PED_FIN = int(_ped.columns.min()), int(_ped.columns.max())
departamentos["pob_ini"] = departamentos.id.map(_ped[PED_INI])
departamentos["pob_fin"] = departamentos.id.map(_ped[PED_FIN])
departamentos["crec_pob"] = (departamentos.pob_fin / departamentos.pob_ini - 1) * 100
assert departamentos.crec_pob.notna().all(), "hay departamentos del mapa sin la población estimada del INDEC"
# qué parte de las escuelas es privada en cada departamento (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, 24 de noviembre de 2026): las sedes
# con primaria o secundaria común del padrón (datos/manual/establecimientos/escuelas.csv). Las de gestión social o cooperativa no cuentan como
# privadas. Cuenta escuelas, no alumnos. Los códigos de departamento coinciden con los de Georef, comunas de CABA incluidas
_dpe = pd.read_csv(_hosp_dir / "escuelas.csv", dtype={"codigo_dep": str, "cueanexo": str}, usecols=["codigo_dep", "sector"])
_dpe = _dpe.groupby("codigo_dep").sector.agg(n="size", privadas=lambda s: int((s == "Privado").sum()))
departamentos["escuelas"] = departamentos.id.map(_dpe.n)
departamentos["escuelas_privadas"] = departamentos.id.map(_dpe.privadas / _dpe.n * 100)
assert departamentos.escuelas.notna().all(), "hay departamentos del mapa sin escuelas en el padrón"
DEP_PADRON = json.loads((_hosp_dir / "control.json").read_text(encoding="utf-8"))["fuentes"]["padron"]["actualizado"]
departamentos = departamentos.round(2)
DEP_META = {
    "homicidios": ("Homicidios dolosos", f"víctimas cada 100.000 habitantes, promedio {ANIO_DEP - 2} a {ANIO_DEP}", "SNIC, Ministerio de Seguridad Nacional"),
    "robos": ("Robos", f"hechos cada 100.000 habitantes, {ANIO_DEP}", "SNIC, Ministerio de Seguridad Nacional"),
    "viales": ("Muertes viales", f"víctimas cada 100.000 habitantes, promedio {ANIO_DEP - 2} a {ANIO_DEP}", "SNIC, Ministerio de Seguridad Nacional"),
    "mayores_65": ("Personas de 65 años o más", "% de la población identificada, junio de 2026", "RENAPER"),
    "menores_15": ("Menores de 15 años", "% de la población identificada, junio de 2026", "RENAPER"),
    "nacidos_otro_pais": ("Nacidos en otro país", "% de la población en viviendas particulares, Censo 2022", "INDEC, Censo 2022"),
    "nacidos_otra_provincia": ("Nacidos en otra provincia", "% de la población en viviendas particulares, Censo 2022", "INDEC, Censo 2022"),
    "pct_alquila": ("Hogares que alquilan", "% de los hogares, Censo 2022", "INDEC, Censo 2022"),
    "pct_hacinamiento": ("Hacinamiento crítico", "% de los hogares con más de tres personas por cuarto, Censo 2022", "INDEC, Censo 2022"),
    "pct_materiales_4": ("Pisos y techos de la calidad más baja", "% de los hogares, Censo 2022", "INDEC, Censo 2022"),
    "pct_gas_red": ("Hogares que cocinan con gas de red", "% de los hogares, Censo 2022", "INDEC, Censo 2022"),
    "pct_lena": ("Hogares que cocinan con leña o carbón", "% de los hogares, Censo 2022", "INDEC, Censo 2022"),
    "pct_uso_temporal": ("Viviendas de uso temporal", "% de las viviendas, Censo 2022", "INDEC, Censo 2022"),
    "escuelas_privadas": ("Escuelas privadas", f"% de las escuelas primarias y secundarias comunes, padrón de {MES[int(DEP_PADRON[5:7]) - 1]} de {DEP_PADRON[:4]}",
                          "Padrón Oficial de Establecimientos Educativos, Secretaría de Educación"),
    "crec_pob": ("Crecimiento proyectado de la población", f"% de cambio entre {PED_INI} y {PED_FIN}, estimación",
                 "INDEC, estimaciones de población por departamento"),
}
departamentos.to_csv(SITIO / "departamentos.csv", index=False, lineterminator="\n")

# ---------------------------------------------------------------- elecciones presidenciales
# Direccion Nacional Electoral: definitivos 1983 a 2019 y provisorios 2023 (scripts/elecciones_presidenciales.py).
# Cada formula se identifica por el apellido de quien encabezaba la lista. Las cuatro mas votadas del pais se muestran
# por separado y el resto va a "Otras". Porcentajes sobre votos positivos, como en el escrutinio oficial.
el = pd.read_csv(RAIZ / "datos" / "manual" / "presidenciales_provincia.csv", dtype={"codigo_indec": str})
CAND_LISTA = {  # 2015 y 2023 no traen la formula, solo la alianza
    "ALIANZA FRENTE PARA LA VICTORIA": "Scioli", "ALIANZA CAMBIEMOS": "Macri", "ALIANZA UNIDOS POR UNA NUEVA ALTERNATIVA (UNA)": "Massa",
    "ALIANZA FRENTE DE IZQUIERDA Y DE LOS TRABAJADORES": "Del Caño", "ALIANZA PROGRESISTAS": "Stolbizer", "ALIANZA COMPROMISO FEDERAL": "Rodríguez Saá",
    "UNION POR LA PATRIA": "Massa", "LA LIBERTAD AVANZA": "Milei", "JUNTOS POR EL CAMBIO": "Bullrich", "HACEMOS POR NUESTRO PAIS": "Schiaretti",
    "FRENTE DE IZQUIERDA Y DE TRABAJADORES - UNIDAD": "Bregman"}
CAND_ARREGLO = {"De La Rúa": "De la Rúa", "Fernández De Kirchner": "Fernández de Kirchner", "Alberto Fernández": "Fernández",
                "Mauricio Macri": "Macri", "Roberto Lavagna": "Lavagna", "Nicolás Del Caño": "Del Caño", "Juan Gómez Centurión": "Gómez Centurión",
                "José Espert": "Espert", "De La Sota": "De la Sota", "Juan Gomez": "Gómez Centurión"}


def candidato(fila):
    if isinstance(fila.formula, str) and fila.formula.strip():
        c = fila.formula.split(" - ")[0].split(",")[0].strip().title()  # PASO 2015: "Apellido, Nombre - ..."
        return CAND_ARREGLO.get(c, c)
    return CAND_LISTA.get(fila.partido, "Otras")


el["candidato"] = el.apply(candidato, axis=1)
el["eleccion"] = el.anio.astype(str) + el.vuelta.map({0: "-paso", 1: "", 2: "-2"})
# PASO (vuelta 0): cada fila es una lista interna. La unidad del grafico es la agrupacion, que se nombra por su
# precandidatura mas votada en el pais. Las listas internas quedan en "precand"
el["precand"] = el.candidato
_p = el.vuelta == 0
_lab = (el[_p].groupby(["eleccion", "partido", "precand"]).votos.sum().reset_index().sort_values("votos")
        .drop_duplicates(["eleccion", "partido"], keep="last").set_index(["eleccion", "partido"]).precand)
el.loc[_p, "candidato"] = [_lab[(e_, p_)] for e_, p_ in zip(el[_p].eleccion, el[_p].partido)]
PROVISORIAS = set(el[el.fuente.str.contains("provisorio")].eleccion)
tot_el = el.drop_duplicates(["eleccion", "codigo_indec"])[["eleccion", "anio", "vuelta", "codigo_indec", "electores", "votantes", "positivos"]]
nac_el = el.groupby(["eleccion", "candidato"]).votos.sum().reset_index()
nac_el = nac_el[nac_el.candidato != "Otras"].sort_values(["eleccion", "votos"], ascending=[True, False])
TOP_EL = nac_el.groupby("eleccion").head(4).groupby("eleccion").candidato.apply(list).to_dict()
el["cand"] = [c if c in TOP_EL[e] else "Otras" for e, c in zip(el.eleccion, el.candidato)]
pres = el.groupby(["eleccion", "anio", "vuelta", "codigo_indec", "cand"]).votos.sum().reset_index()
pres = pres.merge(tot_el[["eleccion", "codigo_indec", "positivos"]], on=["eleccion", "codigo_indec"])
pais_el = pres.groupby(["eleccion", "anio", "vuelta", "cand"]).agg(votos=("votos", "sum"), positivos=("positivos", "sum")).reset_index()
pres = pd.concat([pres, pais_el.assign(codigo_indec="00")], ignore_index=True)
pres["positivos"] = pres.groupby(["eleccion", "codigo_indec"]).positivos.transform("first")
pais_pos = tot_el.groupby("eleccion").positivos.sum()
pres.loc[pres.codigo_indec == "00", "positivos"] = pres.loc[pres.codigo_indec == "00", "eleccion"].map(pais_pos)
pres["pct"] = (pres.votos / pres.positivos * 100).round(2)
presidenciales = pres.pivot_table(index=["eleccion", "anio", "vuelta", "codigo_indec"], columns="cand", values="pct").reset_index()
presidenciales["territorio"] = presidenciales.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])
# nombre de la fuerza de cada candidatura: la agrupacion que mas votos le aporto en el pais
FUERZA_EL = (el.groupby(["eleccion", "candidato", "partido"]).votos.sum().reset_index().sort_values("votos")
             .drop_duplicates(["eleccion", "candidato"], keep="last").set_index(["eleccion", "candidato"]).partido)
# participacion: votantes sobre electores habilitados
tot_el["participacion"] = tot_el.votantes / tot_el.electores * 100
# Oficialismo nacional: la formula del partido o la alianza que gobernaba al momento de votar.
# En 2003 se toma la de Kirchner, que era la del presidente Duhalde. En 1983 no hubo oficialismo (gobierno de facto).
OFICIALISMO = {"1989": "Angeloz", "1995": "Menem", "1999": "Duhalde", "2003": "Kirchner", "2007": "Fernández de Kirchner",
               "2011": "Fernández de Kirchner", "2015": "Scioli", "2015-2": "Scioli", "2019": "Macri", "2023": "Massa", "2023-2": "Massa"}
ofi = el[el.apply(lambda r: OFICIALISMO.get(r.eleccion) == r.candidato, axis=1)].groupby(["eleccion", "anio", "codigo_indec"]).votos.sum().reset_index()
ofi = ofi.merge(tot_el[["eleccion", "codigo_indec", "positivos"]], on=["eleccion", "codigo_indec"])
ofi["valor"] = ofi.votos / ofi.positivos * 100
ofi = ofi[ofi.eleccion.str.fullmatch(r"\d{4}")]  # solo primera vuelta
for c in ["participacion"]:
    d = tot_el[tot_el.vuelta == 1].rename(columns={"anio": "periodo", c: "valor"}); d["territorio"] = d.codigo_indec.map(CORTO)
    agregar(d, "participacion_presidencial", "% de los electores", "Direccion Nacional Electoral")
d = pres[pres.codigo_indec != "00"].rename(columns={"anio": "periodo", "pct": "valor"})
for e_, g_ in d.groupby("eleccion"):
    for cand_, g2 in g_.groupby("cand"):
        g2 = g2.copy(); g2["territorio"] = g2.codigo_indec.map(CORTO)
        agregar(g2, f"voto_presidente_{e_}_{norm(cand_).replace(' ', '_')}", "% de los votos positivos", "Direccion Nacional Electoral")
ELECCIONES = sorted(presidenciales.eleccion.unique(), key=lambda e: (int(e[:4]), {"-paso": 0, "": 1, "-2": 2}[e[4:]]))
ganador_el = {e: nac_el[nac_el.eleccion == e].iloc[0].candidato for e in ELECCIONES}
round1 = lambda x: r1(x)
# espacio de cada candidatura, con los mismos nombres que en el Congreso (sirve para darle el mismo color en todas las elecciones)
_PJ, _UCR, _JXC = "Peronismo", "UCR y aliados", "Cambiemos y Juntos por el Cambio"
CAND_ESP = {"Alfonsín": _UCR, "Luder": _PJ, "Menem": _PJ, "Angeloz": _UCR, "Vicente": "Izquierda", "Massaccesi": _UCR, "De la Rúa": _UCR,
            "Duhalde": _PJ, "Walsh": "Izquierda", "Kirchner": _PJ, "Rodríguez Saá": _PJ, "Fernández de Kirchner": _PJ, "Scioli": _PJ,
            "Macri": _JXC, "Del Caño": "Izquierda", "Fernández": _PJ, "Bullrich": _JXC, "Milei": "La Libertad Avanza", "Bregman": "Izquierda",
            ("2023", "Massa"): _PJ}
MINUSC = {"De", "Del", "La", "Las", "Los", "Y", "Por", "Para", "El", "Una"}


def nombre_fuerza(t):
    """Nombre legible de la agrupacion: sin aliados menores y sin el prefijo formal de alianza."""
    t = str(t).split(" - ")[0].strip()
    if t.isupper():
        t = " ".join(w.lower() if w.title() in MINUSC and i else w.title() for i, w in enumerate(t.split()))
        t = t.replace("Union", "Unión").replace("Pais", "País").replace("(Una)", "(UNA)")
    if re.match(r"Alianza (Frente|Confederaci|Concertaci|Movimiento|Izquierda|Compromiso|Coalici|Uni[oó]n para|Afirmaci|Cambiemos|Progresistas|Unidos)", t):
        t = t[len("Alianza "):]
    return t


el_meta = []
for e in ELECCIONES:
    pp = presidenciales[(presidenciales.eleccion == e) & (presidenciales.codigo_indec != "00")]
    g_ = ganador_el[e]
    otros_gan = pp.set_index("territorio")[TOP_EL[e]].idxmax(axis=1)
    _int = el[el.eleccion == e].groupby(["candidato", "precand"]).votos.sum()
    _listas = {c: [{"n": k, "pct": round1(v / pais_pos[e] * 100)} for k, v in _int[c].sort_values(ascending=False).items()]
               for c in TOP_EL[e]} if e.endswith("-paso") else {}
    el_meta.append({"id": e, "anio": int(e[:4]), "vuelta": {"-paso": 0, "": 1, "-2": 2}[e[4:]],
                    "candidatos": [{"c": c, "fuerza": nombre_fuerza(FUERZA_EL.get((e, c), "")), "espacio": CAND_ESP.get((e[:4], c), CAND_ESP.get(c, "Otras fuerzas")),
                                    "listas": _listas.get(c, [])} for c in TOP_EL[e]],
                    "ganador": g_, "pct_ganador": round1(float(presidenciales[(presidenciales.eleccion == e) & (presidenciales.codigo_indec == "00")][g_].iloc[0])),
                    "prov_ganador": int((otros_gan == g_).sum()),
                    # la más votada en cada jurisdicción, para el artículo de quién ganó en cada provincia (etapa 5 del plan de mejora)
                    "gan_prov": dict(zip(pp.codigo_indec, pp[TOP_EL[e]].idxmax(axis=1))),
                    "max_prov": pp.sort_values(g_).iloc[-1].territorio, "max_v": round1(pp[g_].max()),
                    "min_prov": pp.sort_values(g_).iloc[0].territorio, "min_v": round1(pp[g_].min()),
                    "participacion": round1(tot_el[tot_el.eleccion == e].votantes.sum() / tot_el[tot_el.eleccion == e].electores.sum() * 100),
                    "provisorio": e in PROVISORIAS,
                    "oficialismo": OFICIALISMO.get(e)})
pres_w = presidenciales
presidenciales = pres[["eleccion", "codigo_indec", "cand", "pct"]].rename(columns={"cand": "candidato"}).sort_values(["eleccion", "codigo_indec", "pct"], ascending=[True, True, False])
presidenciales["territorio"] = presidenciales.codigo_indec.map(lambda c: "Total del país" if c == "00" else CORTO[c])

# ---------------------------------------------------------------- congreso
# Senado: listado historico oficial (senado.gob.ar). Diputados: datos abiertos de la HCDN desde 2007 y, de 1983 a 2007,
# el Patrimonio Legislativo de la HCDN (scripts/legisladores/). Desde 2007 los diputados figuran con su bloque real,
# antes y en el Senado con el partido o la alianza por la que fueron electos.
# Espacios: agrupacion amplia y neutral de cada bloque o partido. La UCR y el PRO van separados: el PRO no existia
# como fuerza nacional antes de 2005. Las alianzas Cambiemos y Juntos por el Cambio (2015 a 2023) van aparte cuando la
# fuente solo da el nombre de la alianza (el Senado), porque no se puede saber de que partido era cada legislador.
HOY = pd.Timestamp.now().normalize()
ESPACIOS = ["Peronismo", "UCR y aliados", "PRO", "Cambiemos y Juntos por el Cambio", "La Libertad Avanza", "Izquierda",
            "Fuerzas provinciales", "Otras fuerzas"]
ESPACIO_FAM = {"peronismo": "Peronismo", "UCR / Cambiemos / JxC": "UCR y aliados", "LLA / libertarios": "La Libertad Avanza",
               "izquierda": "Izquierda", "partidos provinciales": "Fuerzas provinciales"}
REGLAS_ESPACIO = [  # la primera que coincide gana; si ninguna coincide, se usa la familia de scripts/legisladores/build.py
    ("Otras fuerzas", r"FREPASO|FRENTE GRANDE|PAIS SOLIDARIO|FRENTE PROGRESISTA|\bGEN\b|ENCUENTRO FEDERAL|COALICION CIVICA|\bARI\b|"
                      r"AFIRMACION PARA UNA REPUBLICA|HACEMOS COALICION|CAMBIO FEDERAL|RECREAR|JUNTOS POR ARGENTINA"),
    # frentes provinciales y bloques de gobernadores: aparte, aunque algunos tengan origen peronista o radical
    ("Fuerzas provinciales", r"CONCORDIA|INNOVACION FEDERAL|ARGENTINA FEDERAL|FRENTE CIVICO POR SANTIAGO|PROVINCIAS UNIDAS|NEUQUINO|"
                             r"^INDEPENDENCIA$|PRIMERO SAN LUIS|MOVERE|^MISIONES$|FRENTE CIVICO DE LA PROVINCIA"),
    ("PRO", r"^PRO\b|UNION PRO|PROPUESTA REPUBLICANA|FRENTE PRO$"),
    ("Cambiemos y Juntos por el Cambio", r"CAMBIEMOS|JUNTOS POR EL CAMBIO|TODOS JUNTOS POR SAN JUAN|ECO \+ VAMOS|UNION PARA VIVIR MEJOR"),
]


def espacio_leg(bloque, fam):
    b = norm(bloque).upper() if isinstance(bloque, str) else ""
    for esp_, rx in REGLAS_ESPACIO:
        if re.search(rx, b):
            return esp_
    return ESPACIO_FAM.get(fam, "Otras fuerzas")


leg = []
for camara, archivo in [("Diputados", "diputados_nacionales.csv"), ("Senado", "senadores_nacionales.csv")]:
    d = pd.read_csv(RAIZ / "datos" / "manual" / archivo, parse_dates=["inicio", "fin", "mandato_inicio", "mandato_fin"])
    d["camara"] = camara
    leg.append(d)
leg = pd.concat(leg, ignore_index=True)
# nombres como se leen (plan de mejora, R10): "RODRIGUEZ, Marcela Virginia" pasa a "Rodríguez, Marcela Virginia", con las tildes de la tabla
# y las que las actas de votación le ponen a la misma persona (scripts/nombres_propios.py). La unión de personas y de reemplazos usa el
# nombre sin tildes ni mayúsculas, así que no cambia
import gzip
import nombres_propios as NPR
NPR_FORMAS = NPR.variantes(list(leg.nombre) + [n for _npr_a in ("diputados", "senadores")
                                               for n in json.loads(gzip.decompress((CRUDO / f"congreso_votaciones_{_npr_a}.json.gz").read_bytes()))["names"]])
leg["nombre"] = leg.nombre.map(lambda n: NPR.persona(n, NPR_FORMAS))
leg["inicio_aprox"] = leg.inicio_aprox.fillna(False).astype(bool)
# en el Senado, las observaciones dicen a quien reemplaza o de quien completa el mandato un senador
_obs = leg.observaciones.fillna("").str.extract(r"(?i)(?:REEMPLAZA|COMPLETA)(.*)")[0]
leg["reemplaza"] = leg.reemplaza.where(leg.camara == "Diputados", _obs)
leg["codigo_indec"] = leg.provincia.map(codigo)
assert leg.codigo_indec.notna().all(), leg[leg.codigo_indec.isna()].provincia.unique()
# "Frente de Todos" fue antes de 2019 el nombre de los frentes que encabezaba la UCR en Chaco (desde 1995) y en Corrientes (desde 2005), no
# el de la coalición peronista que se llamó igual desde 2019: con fecha anterior va con la UCR y aliados (etapa 28: la regla por nombre de
# scripts/legisladores/familias.py los ponía en el peronismo)
FDT_HASTA = pd.Timestamp("2019-06-01")
leg["espacio"] = [espacio_leg(b, f) for b, f in zip(leg.bloque, leg.familia)]
leg.loc[leg.bloque.fillna("").str.upper().str.contains("FRENTE DE TODOS") & (leg.inicio < FDT_HASTA), "espacio"] = "UCR y aliados"
# el bloque como se lee ("COALICION CIVICA - ARI" pasa a "Coalición Cívica - ARI"), después de sacar el espacio con el nombre de la fuente
leg["bloque"] = leg.bloque.map(NPR.bloque)
leg["fin"] = leg.fin.fillna(pd.Timestamp("2100-01-01"))
# la fuente repite a algunas personas con dos códigos para el mismo mandato (por ejemplo, el nombre con y sin tilde): se unifican
_persona = leg.nombre.map(lambda n: re.sub(r"[^A-Z]", "", norm(n).upper()))
leg["id"] = leg.groupby([leg.camara, leg.codigo_indec, _persona, leg.mandato_fin]).id.transform("first")
# estadías en la banca: los tramos de bloque seguidos de una persona en un mandato (con hasta una semana entre uno y otro) son una
# sola. Un hueco más largo es una ausencia real (en las rotaciones de bancas, alguien deja la banca y vuelve meses después)
_e = leg.sort_values(["camara", "id", "mandato_fin", "inicio"]).copy()
_e["previo"] = _e.groupby(["camara", "id", "mandato_fin"]).fin.transform(lambda f: f.cummax().shift())
_e["estadia"] = (_e.previo.isna() | (_e.inicio > _e.previo + pd.Timedelta(days=7))).cumsum()
EST = _e.groupby("estadia").agg(camara=("camara", "first"), id=("id", "first"), mandato_fin=("mandato_fin", "first"),
                                inicio=("inicio", "min"), fin=("fin", "max"), aprox=("inicio_aprox", "max")).reset_index(drop=True)


def en_la_banca(fecha):
    """Quién ocupa cada banca en una fecha: una estadía que la cubre."""
    return (EST[(EST.inicio <= fecha) & (EST.fin >= fecha) & ~EST.aprox].sort_values("mandato_fin")
            .drop_duplicates(["camara", "id"], keep="last")[["camara", "id", "mandato_fin"]])
# un mandato por persona: del primer al ultimo tramo de bloque
man = (leg.sort_values("inicio").groupby(["camara", "id", "mandato_fin"])
       .agg(nombre=("nombre", "first"), codigo_indec=("codigo_indec", "first"), inicio=("inicio", "min"), fin=("fin", "max"),
            mandato_inicio=("mandato_inicio", "min"),
            aprox=("inicio_aprox", "max"), reemplaza=("reemplaza", "first")).reset_index())


def espacio_en(ids_fechas, clave=("camara", "id", "mandato_fin")):
    """Bloque y espacio en una fecha: el ultimo tramo de bloque que empezo antes (o el primero, si todavia no empezo)."""
    clave = list(clave)
    t = leg.merge(ids_fechas[clave + ["fecha"]], on=clave)
    t = t.assign(antes=t.inicio <= t.fecha).sort_values(["antes", "inicio"])
    return t.drop_duplicates(clave, keep="last").set_index(clave)[["bloque", "espacio"]]


# periodos legislativos: del 10 de diciembre de cada anio impar al 9 de diciembre dos anios despues
PERIODOS = [a for a in range(1983, HOY.year + 1, 2) if pd.Timestamp(f"{a}-12-10") <= HOY]
comp, filas_p = [], []
for a in PERIODOS:
    ini_p, fin_p = pd.Timestamp(f"{a}-12-10"), pd.Timestamp(f"{a + 2}-12-09")
    # composicion al 1 de marzo, cuando empiezan las sesiones ordinarias (ya asumieron los reemplazos de diciembre)
    corte = min(pd.Timestamp(f"{a + 1}-03-01"), HOY)
    # quien ocupa la banca ese día: un tramo que cubre la fecha. No alcanza con el primer y el último tramo del mandato, porque
    # puede haber un hueco (en las rotaciones de bancas una persona deja la banca y vuelve meses después)
    act = en_la_banca(corte)
    act = act.join(espacio_en(act.assign(fecha=corte)[["camara", "id", "mandato_fin", "fecha"]]), on=["camara", "id", "mandato_fin"])
    for (camara, espacio_), n in act.groupby(["camara", "espacio"]).id.count().items():
        comp.append({"camara": camara, "anio": a, "periodo": f"{a} a {a + 2}", "espacio": espacio_, "bancas": int(n)})
    # todos los que ocuparon una banca en el periodo, con los reemplazos enlazados
    # tambien quienes dejaron la banca poco antes de empezar el periodo con el mandato todavia vigente (por ejemplo, para asumir otro cargo)
    m = man[(man.inicio <= fin_p) & ((man.fin >= ini_p) | ((man.fin >= ini_p - pd.Timedelta(days=45)) & (man.mandato_fin > ini_p + pd.Timedelta(days=30))))]
    # quien renueva la banca sin interrupcion aparece una sola vez
    m = m.sort_values(["camara", "id", "inicio"]).copy()
    sigue_ = (m.camara == m.camara.shift()) & (m.id == m.id.shift()) & (m.inicio <= m.fin.shift() + pd.Timedelta(days=30))
    m["tramo"] = (~sigue_).cumsum()
    m = m.groupby("tramo").agg(camara=("camara", "first"), id=("id", "first"), mandato_fin=("mandato_fin", "last"), nombre=("nombre", "first"),
                               codigo_indec=("codigo_indec", "first"), inicio=("inicio", "first"), fin=("fin", "last"),
                               mandato_inicio=("mandato_inicio", "first"),
                               aprox=("aprox", "max"), reemplaza=("reemplaza", "first"), mf0=("mandato_fin", "first"))
    m["fecha"] = m.inicio.where(m.inicio > ini_p, ini_p)
    m = m.join(espacio_en(m.drop(columns="mandato_fin").drop_duplicates(["camara", "id"]).assign(fecha=m.fecha), ("camara", "id")), on=["camara", "id"])
    m["sale"] = m.fin < fin_p - pd.Timedelta(days=3)
    m["reemplaza_a"] = None
    _ape = m.nombre.map(lambda n: set(norm(n.split(",")[0]).upper().split()))
    for (camara, cod), g in m.groupby(["camara", "codigo_indec"]):
        # primero, los reemplazos que la fuente nombra (Patrimonio Legislativo y observaciones del Senado)
        usados = set()
        for j, r in g[g.reemplaza.notna()].sort_values("inicio").iterrows():
            txt = set(re.sub(r"[^A-Z ]", " ", norm(r.reemplaza).upper()).split())
            ok = np.array([i != j and not g.at[i, "aprox"] and i not in usados and bool(_ape[i]) and _ape[i] <= txt
                           and (r.aprox or g.at[i, "fin"] <= r.inicio + pd.Timedelta(days=15)) for i in g.index])
            prev = g[ok]
            if len(prev):
                k = prev.sort_values("fin").index[-1]
                m.at[j, "reemplaza_a"] = g.at[k, "nombre"]
                usados.add(k)
        g = m.loc[g.index]
        # despues, por fecha: quien entra a una banca de la misma provincia poco despues de que alguien la deja
        # entra a mitad de periodo, o asume a mitad de un mandato ya empezado (reemplazos de diciembre)
        tarde = (g.inicio > ini_p + pd.Timedelta(days=3)) | ((g.inicio - g.mandato_inicio).dt.days > 30)
        if camara == "Senado":  # el Senado fecha el mandato desde que asume: desde 2001 son seis anios, si dura menos completa el de otro
            tarde |= (g.inicio >= pd.Timestamp("2001-12-01")) & ((g.mandato_fin - g.inicio).dt.days < 6 * 365 - 60)
        libres = set(g[tarde & ~g.aprox & g.reemplaza_a.isna()].index)
        for i, r in g[g.sale & ~g.index.isin(usados)].sort_values("fin").iterrows():
            cand = g.loc[[j for j in libres if g.at[j, "inicio"] >= r.fin - pd.Timedelta(days=15)]]
            if len(cand):
                orden = cand.assign(mf=(cand.mandato_fin - r.mandato_fin).dt.days.abs() > 60, otro=cand.espacio != r.espacio,
                                    dias=(cand.inicio - r.fin).dt.days.abs())
                j = orden.sort_values(["mf", "otro", "dias"]).index[0]
                m.at[j, "reemplaza_a"] = r.nombre
                libres.discard(j)
    m["entra"] = ((m.inicio > ini_p + pd.Timedelta(days=3)) | m.reemplaza_a.notna()) & ~m.aprox
    m["desde"] = np.where(m.aprox & m.reemplaza_a.notna(), "sin fecha", np.where(m.entra, m.inicio.dt.strftime("%Y-%m"), ""))
    m["hasta"] = np.where(m.sale, m.fin.dt.strftime("%Y-%m"), "")
    # los reemplazos sin fecha que no se pudieron enlazar no se muestran: su periodo no se conoce
    m = m[~(m.aprox & m.reemplaza_a.isna())]
    m["periodo"] = a
    filas_p.append(m)
congreso = pd.DataFrame(comp).pivot_table(index=["camara", "anio", "periodo"], columns="espacio", values="bancas", fill_value=0).reset_index()
congreso = congreso[["camara", "anio", "periodo"] + [e for e in ESPACIOS if e in congreso.columns]]
# bancas de mujeres (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): las mujeres en cada cámara en la misma fecha que la
# composición de arriba (el 1 de marzo de cada período) y hoy, por provincia. Los registros de las cámaras no dicen el sexo de cada
# legislador: sale de su nombre de pila con la tabla de datos/manual/legisladores_sexo.csv, revisada a mano (los nombres que pueden ser de
# mujer o de varón, uno por uno, y los que no se pudieron determinar, vacíos). Un nombre que no está en la tabla queda sin determinar y se
# cuenta aparte. Prefijo cgm_
_cgm_t = pd.read_csv(RAIZ / "datos" / "manual" / "legisladores_sexo.csv", keep_default_na=False)
assert set(_cgm_t.sexo) <= {"mujer", "varon", ""} and set(_cgm_t.tipo) <= {"pila", "persona"}, "valores raros en legisladores_sexo.csv"
_cgm_pila = dict(zip(_cgm_t[_cgm_t.tipo == "pila"].clave, _cgm_t[_cgm_t.tipo == "pila"].sexo))
_cgm_pers = dict(zip(_cgm_t[_cgm_t.tipo == "persona"].clave, _cgm_t[_cgm_t.tipo == "persona"].sexo))
_cgm_up = lambda t: re.sub(r"\s+", " ", unicodedata.normalize("NFKD", str(t)).encode("ascii", "ignore").decode().upper()).strip()


def cgm_sexo(nombre):
    clave = _cgm_up(nombre)
    if clave in _cgm_pers:
        return _cgm_pers[clave]
    pila = [x for x in re.split(r"[\s.]+", clave.split(",", 1)[1] if "," in clave else clave) if x]
    return _cgm_pila.get(pila[0], "") if pila else ""


_cgm_nom = man.drop_duplicates(["camara", "id", "mandato_fin"]).set_index(["camara", "id", "mandato_fin"])
_cgm_f = []
for _cgm_a in PERIODOS + ["hoy"]:
    _cgm_c = HOY if _cgm_a == "hoy" else min(pd.Timestamp(f"{_cgm_a + 1}-03-01"), HOY)
    _cgm_b = en_la_banca(_cgm_c).join(_cgm_nom[["nombre", "codigo_indec"]], on=["camara", "id", "mandato_fin"])
    _cgm_b["sexo"] = _cgm_b.nombre.map(cgm_sexo)
    if _cgm_a == "hoy":
        CGM_HOY = _cgm_b
        continue
    for cam_, g_ in _cgm_b.groupby("camara"):
        _cgm_f.append({"camara": cam_, "anio": _cgm_a, "periodo": f"{_cgm_a} a {_cgm_a + 2}", "bancas": len(g_),
                       "mujeres": int((g_.sexo == "mujer").sum()), "sin_determinar": int((g_.sexo == "").sum())})
mujeres_congreso = pd.DataFrame(_cgm_f)
mujeres_congreso["pct_mujeres"] = mujeres_congreso.mujeres / (mujeres_congreso.bancas - mujeres_congreso.sin_determinar) * 100
mujeres_congreso = mujeres_congreso.pivot_table(index=["anio", "periodo"], columns="camara",
                                                values=["bancas", "mujeres", "sin_determinar", "pct_mujeres"]).reset_index()
mujeres_congreso.columns = [f"{v}_{c.lower()}" if c else v for v, c in mujeres_congreso.columns]
mujeres_congreso = mujeres_congreso.round(4)
_cgm_h = CGM_HOY.assign(m=CGM_HOY.sexo == "mujer", d=CGM_HOY.sexo != "")
_cgm_p = _cgm_h.groupby(["codigo_indec", "camara"]).agg(bancas=("id", "count"), mujeres=("m", "sum"), det=("d", "sum")).unstack(fill_value=0)
mujeres_congreso_provincias = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
for cam_, k_ in [("Diputados", "diputados"), ("Senado", "senado")]:
    mujeres_congreso_provincias[f"bancas_{k_}"] = mujeres_congreso_provincias.codigo_indec.map(_cgm_p["bancas"][cam_]).fillna(0).astype(int)
    mujeres_congreso_provincias[f"mujeres_{k_}"] = mujeres_congreso_provincias.codigo_indec.map(_cgm_p["mujeres"][cam_]).fillna(0).astype(int)
_cgm_det = mujeres_congreso_provincias.codigo_indec.map(_cgm_p["det"].sum(axis=1)).fillna(0)
mujeres_congreso_provincias["pct_mujeres"] = ((mujeres_congreso_provincias.mujeres_diputados + mujeres_congreso_provincias.mujeres_senado) / _cgm_det * 100).round(4)
assert 240 <= mujeres_congreso_provincias.bancas_diputados.sum() <= 257 and 66 <= mujeres_congreso_provincias.bancas_senado.sum() <= 72, \
    "las bancas de hoy no suman lo que tienen las cámaras"
_cgm_u = mujeres_congreso.iloc[-1]
_cgm_hd, _cgm_hs = _cgm_h[_cgm_h.camara == "Diputados"], _cgm_h[_cgm_h.camara == "Senado"]
_cgm_pct = lambda g: float(g.m.sum() / g.d.sum() * 100)
_cgm_o = mujeres_congreso_provincias.sort_values("pct_mujeres")
_cgm_93 = mujeres_congreso[mujeres_congreso.anio == 1993]
CGM_RES = {"fecha": f"{HOY.day} de {MES[HOY.month - 1]} de {HOY.year}", "ini": int(mujeres_congreso.anio.iloc[0]),
           "dip_ini": r1(mujeres_congreso.pct_mujeres_diputados.iloc[0]), "sen_ini": r1(mujeres_congreso.pct_mujeres_senado.iloc[0]),
           "dip_93": r1(_cgm_93.pct_mujeres_diputados.iloc[0]) if len(_cgm_93) else None,
           "dip": r1(_cgm_pct(_cgm_hd)), "sen": r1(_cgm_pct(_cgm_hs)), "diputadas": int(_cgm_hd.m.sum()), "senadoras": int(_cgm_hs.m.sum()),
           "dip_bancas": len(_cgm_hd), "sen_bancas": len(_cgm_hs),
           "total": r1((_cgm_h.m.sum()) / _cgm_h.d.sum() * 100),
           "max": [_cgm_o.iloc[-1].territorio, r1(_cgm_o.iloc[-1].pct_mujeres)], "min": [_cgm_o.iloc[0].territorio, r1(_cgm_o.iloc[0].pct_mujeres)],
           "sin_det": int((_cgm_h.sexo == "").sum()), "sin_det_serie": int(mujeres_congreso[["sin_determinar_diputados", "sin_determinar_senado"]].sum().sum())}
leg_p = pd.concat(filas_p, ignore_index=True).sort_values(["periodo", "camara", "codigo_indec", "inicio", "nombre"],
                                                          key=lambda c: c.map(NPR.clave_persona) if c.name == "nombre" else c)
leg_p["territorio"] = leg_p.codigo_indec.map(CORTO)
leg_p[["periodo", "camara", "codigo_indec", "territorio", "nombre", "bloque", "espacio", "desde", "hasta", "reemplaza_a"]].rename(
    columns={"periodo": "periodo_inicio"}).to_csv(SITIO / "legisladores_por_periodo.csv", index=False, lineterminator="\n")
# hemiciclo (etapa 28): quién ocupa cada banca en la fecha de la composición de cada período (el 1 de marzo) y hoy en el período
# actual, con su provincia y su bloque y su espacio en esa fecha
HEMI, HEMI_FECHA = {}, {}
for a in PERIODOS:
    _hmf = HOY if a == max(PERIODOS) else min(pd.Timestamp(f"{a + 1}-03-01"), HOY)
    _hm = en_la_banca(_hmf)
    _hm = _hm.join(espacio_en(_hm.assign(fecha=_hmf)[["camara", "id", "mandato_fin", "fecha"]]), on=["camara", "id", "mandato_fin"])
    _hm = _hm.merge(man[["camara", "id", "mandato_fin", "nombre", "codigo_indec"]], on=["camara", "id", "mandato_fin"], how="left")
    assert _hm.nombre.notna().all() and _hm.espacio.isin(ESPACIOS).all(), f"hay bancas sin nombre o sin espacio en el hemiciclo de {a}"
    if a < max(PERIODOS):  # el mismo cálculo que la composición del Congreso: tienen que dar lo mismo
        _hmc = {(c["camara"], c["espacio"]): c["bancas"] for c in comp if c["anio"] == a}
        assert {k: int(v) for k, v in _hm.groupby(["camara", "espacio"]).id.count().items()} == _hmc, f"el hemiciclo de {a} no coincide con la composición"
    HEMI[a], HEMI_FECHA[a] = _hm, _hmf.strftime("%Y-%m-%d")
# version compacta para la pagina, que se carga al abrir la ficha: nombres y bloques en listas aparte
_nom = sorted(set(leg_p.nombre) | set(leg_p.reemplaza_a.dropna()) | {n for _hm in HEMI.values() for n in _hm.nombre})
_blo = sorted(set(leg_p.bloque.fillna("Sin dato")) | {b if isinstance(b, str) else "Sin dato" for _hm in HEMI.values() for b in _hm.bloque})
_in, _ib = {n: i for i, n in enumerate(_nom)}, {b: i for i, b in enumerate(_blo)}
(SITIO / "legisladores_por_periodo.json").write_text(json.dumps({
    "espacios": ESPACIOS, "nombres": _nom, "bloques": _blo,
    "filas": [[int(r.periodo), 0 if r.camara == "Diputados" else 1, r.codigo_indec, _in[r.nombre], _ib[r.bloque if isinstance(r.bloque, str) else "Sin dato"],
               ESPACIOS.index(r.espacio), r.desde, r.hasta, _in[r.reemplaza_a] if isinstance(r.reemplaza_a, str) else -1]
              for r in leg_p.itertuples()],
    # banca: [cámara, provincia, nombre, bloque, espacio]
    "hemiciclo": {str(a): [[0 if r.camara == "Diputados" else 1, r.codigo_indec, _in[r.nombre], _ib[r.bloque if isinstance(r.bloque, str) else "Sin dato"],
                            ESPACIOS.index(r.espacio)] for r in _hm.itertuples()] for a, _hm in HEMI.items()},
    "hemiciclo_fecha": {str(a): f for a, f in HEMI_FECHA.items()}}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
# hoy
# años en el Congreso desde 1983 (etapa 28): por persona, los días en la banca de cada cámara hasta hoy (los tramos que separa una semana
# o menos se unen), la provincia por la que estuvo más tiempo, los espacios y si sigue en el cargo. Una misma persona escrita de otra forma
# en cada cámara se une por el nombre sin tildes ni signos, y dos homónimos de distinta provincia son personas distintas. Nadie ocupa las
# dos cámaras a la vez: cuando el registro de Diputados anterior a 2007 (armado con el Patrimonio Legislativo, por mandato) pone a alguien en
# esa cámara mientras era senador (José Luis Gioja de 1995 a 1999, Oscar Lamberto de 2001 a 2003 y otros tres), cuentan las fechas del Senado
HOMONIMOS = {"lopez, juan carlos", "fernandez, anibal"}
_an = leg[leg.inicio <= HOY].copy()
_an["fin_h"] = _an.fin.clip(upper=HOY)
_an["k"] = _an.nombre.map(lambda n: re.sub(r"[^a-z, ]", "", norm(n)).strip())
_an["k"] = np.where(_an.k.isin(HOMONIMOS), _an.k + "|" + _an.codigo_indec, _an.k)
_anc = lambda n: sum(ch in "áéíóúüñÁÉÍÓÚÜÑ" for ch in n)
_ant = lambda s: re.sub(r"\b(De|Del|La|Las|Los|Y)\b", lambda m: m.group(1).lower(), s.title()) if s.isupper() else s


def _an_nombre(variantes):
    """La forma del nombre con más tildes, como "Nombre Apellido"."""
    n = max(variantes, key=lambda v: (_anc(v), not v.isupper()))
    ape, _, nom = n.partition(", ")
    return _ant(f"{nom} {ape}".strip())


def _an_tramos(g):
    t = []
    for i_, f_ in zip(g.inicio, g.fin_h):
        if t and i_ <= t[-1][1] + pd.Timedelta(days=7):
            t[-1][1] = max(t[-1][1], f_)
        else:
            t.append([i_, f_])
    return t


def _an_resta(tramos, quitar):
    """Los tramos sin el tiempo que cubren otros (el de Diputados sin el que la persona estuvo en el Senado)."""
    out = []
    for a, b in tramos:
        piezas = [[a, b]]
        for c, d in quitar:
            piezas = [q for x, y in piezas for q in ([[x, y]] if d <= x or c >= y else [[x, c]] * (x < c) + [[d, y]] * (d < y))]
        out += [p for p in piezas if (p[1] - p[0]).days > 0]
    return out


# una lista en el texto ("UCR y aliados, Peronismo y Otras fuerzas"), con "e" delante de una palabra que empieza con el sonido de la i
_any = lambda xs: (", ".join(xs[:-1]) + (" e " if re.match(r"(?i)h?[ií](?![aeiouáéíóú])", xs[-1]) else " y ") + xs[-1]) if len(xs) > 1 else "".join(xs)


def _an_texto(tramos, sigue):
    """Los años de cada tramo ("1993 a 2001 y desde 2023"): en el texto, los tramos que separan menos de tres meses van juntos."""
    t = []
    for i_, f_ in tramos:
        if t and (i_ - t[-1][1]).days < 90:
            t[-1][1] = f_
        else:
            t.append([i_, f_])
    return _any([f"desde {i_.year}" if f_ >= HOY and sigue else f"{i_.year} a {f_.year}" if f_.year > i_.year else str(i_.year) for i_, f_ in t])


_anr, ANIOS_SOLAPADOS = [], []
for _an_k, _an_g in _an.sort_values("inicio").groupby("k"):
    _an_r = {"nombre": _an_nombre(_an_g.nombre.unique()), "sigue": bool(((_an_g.inicio <= HOY) & (_an_g.fin >= HOY)).any())}
    _an_sen = _an_tramos(_an_g[_an_g.camara == "Senado"])
    _an_dip0 = _an_tramos(_an_g[_an_g.camara == "Diputados"])
    _an_dip = _an_resta(_an_dip0, _an_sen)
    if sum((b - a).days for a, b in _an_dip0) - sum((b - a).days for a, b in _an_dip) > 31:
        ANIOS_SOLAPADOS.append(_an_r["nombre"])
    for _an_col, _an_tr in (("diputados", _an_dip), ("senado", _an_sen)):
        _an_r["anios_" + _an_col] = round(sum((f_ - i_).days for i_, f_ in _an_tr) / 365.25, 2)
        _an_r["periodos_" + _an_col] = _an_texto(_an_tr, _an_r["sigue"])
    _an_dias = (_an_g.fin_h - _an_g.inicio).dt.days.groupby(_an_g.codigo_indec).sum()
    _an_r["codigo_indec"] = _an_dias.idxmax()
    _an_r["provincias"] = _any([CORTO[c] for c in dict.fromkeys(_an_g.codigo_indec)])
    _an_r["espacios"] = _any(list(dict.fromkeys(_an_g.espacio)))
    _an_r["desde"] = int(_an_g.inicio.min().year)
    _anr.append(_an_r)
anios_congreso = pd.DataFrame(_anr)
# los casos conocidos de la fuente de Diputados anterior a 2007: si aparece otro, hay que revisarlo antes de publicar
assert len(ANIOS_SOLAPADOS) <= 5, f"más personas en las dos cámaras a la vez: {ANIOS_SOLAPADOS}"
anios_congreso["anios_total"] = (anios_congreso.anios_diputados + anios_congreso.anios_senado).round(2)
anios_congreso["territorio"] = anios_congreso.codigo_indec.map(CORTO)
# el orden alfabético sin mirar las tildes: "Élida" va con la E, no después de la Z
anios_congreso = anios_congreso.sort_values(["anios_total", "nombre"], ascending=[False, True],
                                            key=lambda c: c.map(NPR.clave_persona) if c.name == "nombre" else c).reset_index(drop=True)
assert anios_congreso.anios_total.max() <= (HOY - pd.Timestamp("1983-11-29")).days / 365.25 + .01, "alguien suma más años de los que pasaron desde 1983"
_ant3 = anios_congreso.head(3)
ANIOS_CONG = {"personas": int(len(anios_congreso)), "dos_camaras": int(((anios_congreso.anios_diputados > 0) & (anios_congreso.anios_senado > 0)).sum()),
              "veinte": int((anios_congreso.anios_total >= 20).sum()), "veinte_siguen": int(((anios_congreso.anios_total >= 20) & anios_congreso.sigue).sum()),
              "top": [{"nombre": r.nombre, "total": float(r.anios_total), "dip": float(r.anios_diputados), "sen": float(r.anios_senado),
                       "sigue": bool(r.sigue), "prov": r.territorio} for r in _ant3.itertuples()]}
anios_congreso = anios_congreso[["nombre", "codigo_indec", "territorio", "provincias", "anios_total", "anios_diputados", "anios_senado", "sigue",
                                 "periodos_diputados", "periodos_senado", "espacios", "desde"]]
# composición de hoy con el mismo criterio que cada período: quien ocupa la banca ese día
act = en_la_banca(HOY)
act = act.join(espacio_en(act.assign(fecha=HOY)[["camara", "id", "mandato_fin", "fecha"]]), on=["camara", "id", "mandato_fin"])
# representacion: habitantes por banca de diputado en cada provincia
DIP_LEY = {"02": 25, "06": 70, "10": 5, "14": 18, "18": 7, "22": 7, "26": 5, "30": 9, "34": 5, "38": 6, "42": 5, "46": 5, "50": 10,
           "54": 7, "58": 5, "62": 5, "66": 7, "70": 6, "74": 5, "78": 5, "82": 19, "86": 7, "90": 9, "94": 5}  # ley 22.847
assert sum(DIP_LEY.values()) == 257
representacion = pd.DataFrame({"codigo_indec": list(DIP_LEY), "diputados": list(DIP_LEY.values())})
representacion["territorio"] = representacion.codigo_indec.map(CORTO)
representacion["poblacion"] = representacion.codigo_indec.map(pob_anio(ANIO_POB, "representacion_provincias")).round(0)  # sin año propio: el año en curso
representacion["hab_por_diputado"] = (representacion.poblacion / representacion.diputados).round(0)
representacion["hab_por_senador"] = (representacion.poblacion / 3).round(0)
# peso del voto: bancas totales (diputados mas senadores) sobre la proporcion de poblacion; 1 = proporcional
representacion["peso_voto"] = ((representacion.diputados + 3) / (257 + 72)) / (representacion.poblacion / representacion.poblacion.sum())
representacion = representacion.round({"peso_voto": 2})
_rp = representacion.sort_values("hab_por_diputado")
_hoy = act.groupby(["camara", "espacio"]).id.count()
congreso_res = {
    "anio": int(max(PERIODOS)), "fecha": HOY.strftime("%d/%m/%Y"), "periodos": PERIODOS,
    "dip": {e: int(_hoy.get(("Diputados", e), 0)) for e in ESPACIOS},
    "sen": {e: int(_hoy.get(("Senado", e), 0)) for e in ESPACIOS},
    "espacios": ESPACIOS,
    "rep_min": _rp.iloc[0].territorio, "rep_min_v": int(_rp.iloc[0].hab_por_diputado),
    "rep_max": _rp.iloc[-1].territorio, "rep_max_v": int(_rp.iloc[-1].hab_por_diputado),
    "peso_max": _rp.sort_values("peso_voto").iloc[-1].territorio, "peso_max_v": float(_rp.peso_voto.max()),
    "peso_min": _rp.sort_values("peso_voto").iloc[0].territorio, "peso_min_v": float(_rp.peso_voto.min()),
    "n_dip": int((act.camara == "Diputados").sum()), "n_sen": int((act.camara == "Senado").sum()),
}
# historico completo solo para descargar
for camara, nombre_arch in [("Diputados", "diputados_nacionales.csv"), ("Senado", "senadores_nacionales.csv")]:
    h_ = leg[leg.camara == camara].copy()
    h_["fin"] = h_.fin.where(h_.fin.dt.year < 2100)
    h_.assign(territorio=h_.codigo_indec.map(CORTO))[["nombre", "codigo_indec", "territorio", "inicio", "fin", "mandato_fin", "bloque", "espacio", "fuente"]] \
        .to_csv(SITIO / nombre_arch, index=False, date_format="%Y-%m-%d", lineterminator="\n")

# ---------------------------------------------------------------- presidentes y ministros
# Lugar de nacimiento de presidentes (Wikipedia, Wikidata y Casa Rosada, las tres coinciden) y de los ministros con rango
# de ministro y jefes de gabinete (anexos de gabinete de Wikipedia, corregidos con los anexos por ministerio y con
# Wikidata). Tablas armadas una sola vez con scripts/ejecutivo/. AMBA: la Ciudad y los 24 partidos del Gran Buenos Aires (INDEC).
PARTIDOS_GBA = ["Almirante Brown", "Avellaneda", "Berazategui", "Esteban Echeverría", "Ezeiza", "Florencio Varela", "General San Martín",
                "Hurlingham", "Ituzaingó", "José C. Paz", "La Matanza", "Lanús", "Lomas de Zamora", "Malvinas Argentinas", "Merlo", "Moreno",
                "Morón", "Quilmes", "San Fernando", "San Isidro", "San Miguel", "Tigre", "Tres de Febrero", "Vicente López"]
_rdp = pd.read_csv(CRUDO / "renaper_departamentos_resumen.csv")
assert _rdp[(_rdp.provincia_id == 6) & _rdp.nombre_departamento.isin(PARTIDOS_GBA)].nombre_departamento.nunique() == 24
AMBA_PCT = float((_rdp[_rdp.provincia_id == 2].cantidad.sum() + _rdp[(_rdp.provincia_id == 6) & _rdp.nombre_departamento.isin(PARTIDOS_GBA)].cantidad.sum())
                 / _rdp.cantidad.sum() * 100)


def origen(prov_, amba_):
    if not isinstance(prov_, str):
        return "Sin dato"
    if prov_.startswith("Exterior"):
        return "Otro país"
    if prov_.startswith("Ciudad"):
        return "Ciudad de Buenos Aires"
    if prov_ == "Buenos Aires":
        return "Conurbano" if str(amba_) == "True" else "Resto de Buenos Aires"
    return "Otras provincias"


ORIGENES = ["Ciudad de Buenos Aires", "Conurbano", "Resto de Buenos Aires", "Otras provincias", "Otro país", "Sin dato"]
pr = pd.read_csv(RAIZ / "datos" / "manual" / "presidentes.csv", parse_dates=["inicio", "fin"])
pr["fin_"] = pr.fin.fillna(HOY)
pr["dias"] = (pr.fin_ - pr.inicio).dt.days
pr["origen"] = [origen(a, b) for a, b in zip(pr.provincia, pr.amba)]
pr["codigo_nac"] = pr.provincia.map(codigo)
presidentes = pr.assign(inicio=pr.inicio.dt.strftime("%Y-%m-%d"), fin=pr.fin.dt.strftime("%Y-%m-%d"))[
    ["nombre", "inicio", "fin", "partido", "lugar_nacimiento", "provincia", "origen", "interino", "dias"]]
_amba_pr = pr[pr.origen.isin(["Ciudad de Buenos Aires", "Conurbano"])]
pres_res = {"n": int(len(pr)), "amba": int(len(_amba_pr)), "amba_nombres": list(_amba_pr.nombre),
            "anios_amba": round1(_amba_pr.dias.sum() / 365.25), "anios": round1(pr.dias.sum() / 365.25),
            "pct_tiempo_amba": round1(_amba_pr.dias.sum() / pr.dias.sum() * 100), "amba_pob": round1(AMBA_PCT),
            "prov_distintas": int(pr.provincia.nunique())}

# ---------- Índice de Confianza en el Gobierno de la Universidad Torcuato Di Tella (etapa 42) ----------
# Pedido del autor del 12 de octubre de 2026: "los indices de confianza en el gobierno de di tella". Encuesta mensual de opinión pública
# sobre el gobierno nacional (evaluación general, si gobierna para el interés general, eficiencia, honestidad y capacidad para resolver
# los problemas del país), en una escala de 0 a 5, desde noviembre de 2001. La planilla trae una hoja hasta 2022 y otra desde 2023, con
# los meses en columnas (algunos como fecha y otros como texto, "jul-26"). El promedio de cada gobierno deja afuera el mes en que asumió
# uno nuevo, porque la fecha de la encuesta cambia: en diciembre de 2015 y de 2019 todavía medía al anterior y en diciembre de 2023, al
# nuevo. Duhalde asumió el 2 de enero de 2002 y ese mes va con él. Solo los gobiernos con al menos seis meses en la serie.
_UTDT_MES = {"ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6, "jul": 7, "ago": 8, "sep": 9, "set": 9, "oct": 10, "nov": 11, "dic": 12}
def _utdt_mes(v):
    """El mes de una celda de las planillas de la Di Tella: una fecha o un texto como "jul-26"."""
    if isinstance(v, (pd.Timestamp, datetime.datetime)):
        return pd.Period(v, "M")
    m = re.fullmatch(r"\s*([a-záé]{3})[a-záé]*[-/ .]+(\d{2}|\d{4})\s*", str(v).lower())
    if m and m.group(1) in _UTDT_MES:
        a = int(m.group(2))
        return pd.Period(f"{a + 2000 if a < 100 else a}-{_UTDT_MES[m.group(1)]:02d}", "M")
    return None
icg_res, icg_serie, icg_gobiernos, icg_elecciones = None, None, None, None
# Fechas de las elecciones presidenciales desde que empieza el índice (son fijas): una elección nueva en presidenciales_provincia.csv sin su
# fecha acá frena el armado. En las PASO, la candidatura del gobierno es la agrupación del oficialismo con todas sus listas internas
ICG_FECHA_ELECCION = {"2003": "2003-04-27", "2007": "2007-10-28", "2011-paso": "2011-08-14", "2011": "2011-10-23", "2015-paso": "2015-08-09",
                      "2015": "2015-10-25", "2019-paso": "2019-08-11", "2019": "2019-10-27", "2023-paso": "2023-08-13", "2023": "2023-10-22"}
ICG_OFI_PASO = {"2011-paso": "Fernández de Kirchner", "2015-paso": "Scioli", "2019-paso": "Macri", "2023-paso": "Massa"}
if (CRUDO / "utdt_icg.xls").exists():
    _icg_v = {}
    for _icg_h in pd.ExcelFile(CRUDO / "utdt_icg.xls").sheet_names:
        _icg_d = pd.read_excel(CRUDO / "utdt_icg.xls", sheet_name=_icg_h, header=None)
        _icg_f = next(i for i in range(len(_icg_d)) if str(_icg_d.iat[i, 1]).strip() == "ICG")
        _icg_fm = max(range(_icg_f), key=lambda i: sum(_utdt_mes(x) is not None for x in _icg_d.iloc[i]))
        for j in range(_icg_d.shape[1]):
            p, v = _utdt_mes(_icg_d.iat[_icg_fm, j]), pd.to_numeric(_icg_d.iat[_icg_f, j], errors="coerce")
            if p is not None and pd.notna(v):
                assert _icg_v.get(p, v) == v, f"ICG: el mes {p} aparece dos veces con valores distintos"
                _icg_v[p] = float(v)
    _icg_s = pd.Series(_icg_v).sort_index()
    assert len(_icg_s) > 250 and _icg_s.between(0, 5).all(), "ICG: la serie vino incompleta o fuera de la escala de 0 a 5"
    assert len(pd.period_range(_icg_s.index[0], _icg_s.index[-1], freq="M").difference(_icg_s.index)) == 0, "ICG: faltan meses en la serie"
    # el presidente de cada mes y los meses en que asumió uno nuevo (después del día 2)
    _icg_pr = pr[~pr.interino | (pr.nombre == "Eduardo Duhalde")]
    _icg_cambio = {pd.Period(f, "M") for f in _icg_pr.inicio if f.day > 2}
    def _icg_quien(p):
        dia = p.to_timestamp() + pd.Timedelta(days=14)
        fila = _icg_pr[(_icg_pr.inicio <= dia) & (_icg_pr.fin.isna() | (_icg_pr.fin > dia))]
        return fila.nombre.iloc[0] if len(fila) else None
    icg_serie = pd.DataFrame({"mes": _icg_s.index.strftime("%Y-%m"), "icg": _icg_s.values,
                              "presidente": [None if p in _icg_cambio else _icg_quien(p) for p in _icg_s.index],
                              "cambio_de_gobierno": [p in _icg_cambio for p in _icg_s.index]})
    _icg_g = (icg_serie[~icg_serie.cambio_de_gobierno].groupby("presidente", sort=False)
              .agg(desde=("mes", "first"), hasta=("mes", "last"), meses=("icg", "size"), promedio=("icg", "mean"),
                   primeros_12=("icg", lambda x: x.iloc[:12].mean()), minimo=("icg", "min"), maximo=("icg", "max")).reset_index())
    icg_gobiernos = _icg_g[_icg_g.meses >= 6].reset_index(drop=True)
    _icg_u = icg_serie.iloc[-1]
    _icg_ha = icg_serie.set_index("mes").icg.get((pd.Period(_icg_u.mes, "M") - 12).strftime("%Y-%m"))
    _icg_mx, _icg_mn = icg_serie.loc[icg_serie.icg.idxmax()], icg_serie.loc[icg_serie.icg.idxmin()]
    _icg_act = icg_gobiernos.iloc[-1]
    _icg_corto = {n: " ".join(n.split()[1:]) for n in _icg_pr.nombre}
    icg_res = {"desde": icg_serie.mes.iloc[0], "desde_anio": int(icg_serie.mes.iloc[0][:4]), "mes": _icg_u.mes, "v": round(float(_icg_u.icg), 2),
               "hace_un_anio": None if _icg_ha is None else round(float(_icg_ha), 2),
               "max": {"mes": _icg_mx.mes, "v": round(float(_icg_mx.icg), 2), "presidente": _icg_mx.presidente},
               "min": {"mes": _icg_mn.mes, "v": round(float(_icg_mn.icg), 2), "presidente": _icg_mn.presidente},
               "promedio": round(float(icg_serie.icg.mean()), 2),
               "actual": {"presidente": _icg_act.presidente, "meses": int(_icg_act.meses), "promedio": round(float(_icg_act.promedio), 2),
                          "primeros_12": round(float(_icg_act.primeros_12), 2)},
               "cambios": [{"mes": f.strftime("%Y-%m"), "presidente": n, "corto": _icg_corto[n]} for n, f in zip(_icg_pr.nombre, _icg_pr.inicio)
                           if pd.Period(f, "M") > _icg_s.index[0]]}
    d = icg_serie[["mes", "icg"]].rename(columns={"mes": "periodo", "icg": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "indice_confianza_gobierno", "índice de 0 a 5", "Universidad Torcuato Di Tella, Escuela de Gobierno")
    # Las elecciones (pedido del autor del 13 de octubre de 2026: sumar "el resultado de elecciones tanto las paso como las primeras vueltas,
    # para ver la coincidencia entre el índice y los resultados electorales"): en cada PASO y primera vuelta presidencial desde que empieza el
    # índice, el voto a la candidatura del gobierno (OFICIALISMO de las elecciones presidenciales) sobre los votos positivos, junto al índice
    # del mes anterior, el último medido entero antes de votar (la encuesta se hace en la primera quincena del mes y las PASO fueron entre el
    # 9 y el 14 de agosto). Las legislativas no están: el sitio tiene los resultados de las presidenciales
    _icg_ee = [e for e in ELECCIONES if not e.endswith("-2") and int(e[:4]) > _icg_s.index[0].year]
    assert set(_icg_ee) <= set(ICG_FECHA_ELECCION), f"ICG: falta la fecha de {sorted(set(_icg_ee) - set(ICG_FECHA_ELECCION))} en ICG_FECHA_ELECCION"
    _icg_ef = []
    for e in _icg_ee:
        cand = ICG_OFI_PASO.get(e, OFICIALISMO.get(e))
        votos = el[(el.eleccion == e) & (el.candidato == cand)].votos.sum()
        assert votos > 0, f"ICG: no se encontró la candidatura del gobierno ({cand}) en la elección {e}"
        p_ant = pd.Period(ICG_FECHA_ELECCION[e], "M") - 1
        _icg_ef.append({"eleccion": e, "tipo": "PASO" if e.endswith("-paso") else "Primera vuelta", "anio": int(e[:4]), "fecha": ICG_FECHA_ELECCION[e],
                        "gobierno": _icg_quien(p_ant + 1), "candidatura_gobierno": cand, "fuerza": nombre_fuerza(FUERZA_EL.get((e, cand), "")),
                        "voto_gobierno_pct": round(votos / pais_pos[e] * 100, 2), "salio_primero": ganador_el[e] == cand,
                        "mes_indice": p_ant.strftime("%Y-%m"), "indice": round(float(_icg_s[p_ant]), 2)})
    icg_elecciones = pd.DataFrame(_icg_ef)
    _icg_r = float(np.corrcoef(icg_elecciones.indice, icg_elecciones.voto_gobierno_pct)[0, 1])
    _icg_rs = float(icg_elecciones.indice.rank().corr(icg_elecciones.voto_gobierno_pct.rank()))
    _icg_emx, _icg_emn = icg_elecciones.loc[icg_elecciones.indice.idxmax()], icg_elecciones.loc[icg_elecciones.indice.idxmin()]
    _icg_e = lambda f: {"eleccion": f.eleccion, "tipo": f.tipo, "anio": int(f.anio), "mes": f.mes_indice, "indice": float(f.indice),
                        "voto": r1(f.voto_gobierno_pct), "cand": f.candidatura_gobierno}
    icg_res["elecciones"] = {"n": len(icg_elecciones), "n_paso": int((icg_elecciones.tipo == "PASO").sum()), "desde": int(icg_elecciones.anio.min()),
                             "hasta": int(icg_elecciones.anio.max()), "r": round(_icg_r, 2), "rs": round(_icg_rs, 2),
                             "primero": int(icg_elecciones.salio_primero.sum()), "max": _icg_e(_icg_emx), "min": _icg_e(_icg_emn)}

# ---------- Confianza del Consumidor y Expectativas de Inflación de la Universidad Torcuato Di Tella (etapa 42) ----------
# Pedido del autor del 12 de octubre de 2026 ("los indices de confianza [...] de di tella y alguno más que encuentres"), del Centro de
# Investigación en Finanzas. Confianza del Consumidor: de 0 a 100, del país desde 2001 con sus tres partes (situación personal, situación
# macroeconómica y momento para comprar bienes durables e inmuebles) y por región (Capital, Gran Buenos Aires e interior; la planilla trae
# Capital desde 1998, pero la tabla empieza con el índice del país). Expectativas de Inflación: la inflación que se espera para los doce meses siguientes, mediana y promedio de las respuestas, desde
# 2006, junto a la que hubo en esos doce meses según el IPC del INDEC (desde diciembre de 2016, cuando empieza el índice nacional).
cco_serie, cco_res, exi_serie, exi_res = None, None, None, None
if (CRUDO / "utdt_icc.xls").exists():
    # el título de la hoja dice "ICC Nacional": las partes y las regiones se buscan antes que "Nacional"
    _cco_cl = {"Personal": "personal", "Macro": "macro", "Durables": "bienes", "Capital": "capital", "GBA": "gba", "Interior": "interior", "Nacional": "nacional"}
    _cco_t = {}
    for _cco_h in pd.ExcelFile(CRUDO / "utdt_icc.xls").sheet_names:
        _cco_d = pd.read_excel(CRUDO / "utdt_icc.xls", sheet_name=_cco_h, header=None)
        _cco_f0 = next(i for i in range(len(_cco_d)) if _utdt_mes(_cco_d.iat[i, 0]) is not None)
        for j in range(1, _cco_d.shape[1]):
            enc = " ".join(str(_cco_d.iat[i, j]) for i in range(_cco_f0) if pd.notna(_cco_d.iat[i, j]))
            clave = next((c for k, c in _cco_cl.items() if k in enc), None)
            if not clave or "Variación" in enc:
                continue
            for i in range(_cco_f0, len(_cco_d)):
                p, v = _utdt_mes(_cco_d.iat[i, 0]), pd.to_numeric(_cco_d.iat[i, j], errors="coerce")
                if p is not None and pd.notna(v):   # el índice del país está en las dos hojas: difieren apenas en dos meses (2008 y 2009)
                    assert abs(_cco_t.setdefault((p, clave), float(v)) - float(v)) < .5, f"ICC: {clave} de {p} distinto en las dos hojas"
    assert {c for _, c in _cco_t} == set(_cco_cl.values()), f"ICC: faltan series ({sorted({c for _, c in _cco_t})})"
    cco_serie = pd.Series(_cco_t).unstack().sort_index()[["nacional", "personal", "macro", "bienes", "capital", "gba", "interior"]]
    assert cco_serie.min().min() >= 0 and cco_serie.max().max() <= 100, "ICC: valores fuera de la escala de 0 a 100"
    _cco_n = cco_serie.nacional.dropna()
    assert len(pd.period_range(_cco_n.index[0], _cco_n.index[-1], freq="M").difference(_cco_n.index)) == 0, "ICC: faltan meses del índice nacional"
    cco_serie = cco_serie.loc[cco_serie.index >= _cco_n.index[0]].rename_axis("mes").reset_index()
    cco_serie["mes"] = cco_serie.mes.dt.strftime("%Y-%m")
    _cco_u = cco_serie.iloc[-1]
    _cco_ha = cco_serie.set_index("mes").nacional.get((pd.Period(_cco_u.mes, "M") - 12).strftime("%Y-%m"))
    _cco_mx, _cco_mn = cco_serie.loc[cco_serie.nacional.idxmax()], cco_serie.loc[cco_serie.nacional.idxmin()]
    cco_res = {"desde": cco_serie.mes.iloc[0], "desde_anio": int(cco_serie.mes.iloc[0][:4]), "mes": _cco_u.mes,
               **{k: r1(_cco_u[k]) for k in ("nacional", "personal", "macro", "bienes", "capital", "gba", "interior")},
               "hace_un_anio": None if _cco_ha is None else r1(_cco_ha), "promedio": r1(cco_serie.nacional.mean()),
               "max": {"mes": _cco_mx.mes, "v": r1(_cco_mx.nacional)}, "min": {"mes": _cco_mn.mes, "v": r1(_cco_mn.nacional)}}
    d = cco_serie[["mes", "nacional"]].rename(columns={"mes": "periodo", "nacional": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "indice_confianza_consumidor", "índice de 0 a 100", "Universidad Torcuato Di Tella, Centro de Investigación en Finanzas")
if (CRUDO / "utdt_expectativas.xls").exists():
    _exi = pd.read_excel(CRUDO / "utdt_expectativas.xls", sheet_name=0, header=None)
    _exi_c = {str(_exi.iat[0, j]).strip().lower(): j for j in range(_exi.shape[1])}
    assert {"mediana", "promedio"} <= set(_exi_c), f"Expectativas de inflación: cambiaron las columnas ({list(_exi_c)})"
    _exi_f = [{"mes": _utdt_mes(_exi.iat[i, 0]), "mediana": pd.to_numeric(_exi.iat[i, _exi_c["mediana"]], errors="coerce"),
              "promedio": pd.to_numeric(_exi.iat[i, _exi_c["promedio"]], errors="coerce")} for i in range(1, len(_exi))]
    exi_serie = pd.DataFrame([f for f in _exi_f if f["mes"] is not None and pd.notna(f["mediana"])]).sort_values("mes")
    assert exi_serie.mes.is_unique and len(exi_serie) > 200 and exi_serie.mediana.between(0, 1000).all(), "Expectativas de inflación: la serie vino mal"
    # la inflación del INDEC en los doce meses siguientes (la que se esperaba) y en los doce anteriores
    _exi_P = pd.Series(_ipc_ng.values, index=pd.PeriodIndex(_ipc_ng.index, freq="M"))
    exi_serie["inflacion_12m_siguientes"] = exi_serie.mes.map(lambda p: (_exi_P.get(p + 12) / _exi_P.get(p) - 1) * 100 if p + 12 in _exi_P.index and p in _exi_P.index else np.nan)
    exi_serie["inflacion_12m_anteriores"] = exi_serie.mes.map(lambda p: (_exi_P.get(p) / _exi_P.get(p - 12) - 1) * 100 if p - 12 in _exi_P.index and p in _exi_P.index else np.nan)
    exi_serie["mes"] = exi_serie.mes.dt.strftime("%Y-%m")
    exi_serie = exi_serie.reset_index(drop=True)
    _exi_u, _exi_c2 = exi_serie.iloc[-1], exi_serie.dropna(subset=["inflacion_12m_siguientes"])
    _exi_ipc = exi_serie.dropna(subset=["inflacion_12m_anteriores"]).iloc[-1]
    exi_res = {"desde": exi_serie.mes.iloc[0], "desde_anio": int(exi_serie.mes.iloc[0][:4]), "mes": _exi_u.mes, "mediana": r1(_exi_u.mediana), "promedio": r1(_exi_u.promedio),
              "ipc_mes": _exi_ipc.mes, "ipc_12m": r1(_exi_ipc.inflacion_12m_anteriores),
              "comp_desde": _exi_c2.mes.iloc[0], "comp_hasta": _exi_c2.mes.iloc[-1], "comp_n": len(_exi_c2),
              "comp_debajo": int((_exi_c2.mediana < _exi_c2.inflacion_12m_siguientes).sum())}
    d = exi_serie[["mes", "mediana"]].rename(columns={"mes": "periodo", "mediana": "valor"})
    d["codigo_indec"], d["territorio"] = "00", "Argentina"
    agregar(d, "inflacion_esperada_12m_mediana", "% para los doce meses siguientes", "Universidad Torcuato Di Tella, Centro de Investigación en Finanzas")

# ---------- La Corte Suprema (etapa 33): quién designó a cada juez desde 1863 ----------
# Pieza del Laboratorio (pedido del autor del 6 de octubre de 2026). Cuatro tablas armadas con un agente de investigación, cada fila con
# sus fuentes (datos/manual/corte_jueces.csv, corte_no_asumieron.csv, corte_tamano.csv y presidentes_fuerza.csv): la nómina de jueces
# históricos de la propia Corte (csjn.gov.ar, copia del Internet Archive de septiembre de 2024, porque la Corte la sacó de su sitio en
# 2025) y sus biografías, los decretos del Boletín Oficial, las leyes de InfoLEG y Casa Rosada para los presidentes. Cada juez va con
# la fuerza política del presidente que lo designó (CORTE_FUERZA y CORTE_PRESIDENTE, clasificación aprobada por el autor). Las fechas
# sin día (muchos decretos del siglo XIX y de 1976 a 1983) se dibujan a mitad del mes o del año. pruebas_datos.py controla las tablas.
cj = pd.read_csv(RAIZ / "datos" / "manual" / "corte_jueces.csv", dtype=str)
cpf = pd.read_csv(RAIZ / "datos" / "manual" / "presidentes_fuerza.csv", dtype=str)
ctam = pd.read_csv(RAIZ / "datos" / "manual" / "corte_tamano.csv", dtype=str)
cna = pd.read_csv(RAIZ / "datos" / "manual" / "corte_no_asumieron.csv", dtype=str)
# la tabla de los jueces con las fuentes y las notas de cada fila, tal como se armó, para descargar desde la pieza
cj.to_csv(SITIO / "corte_jueces_fuentes.csv", index=False, lineterminator="\n")
cna.to_csv(SITIO / "corte_no_asumieron.csv", index=False, lineterminator="\n")
# grupos de los gráficos, en el orden en que llegan a la Corte, con su color: los espacios políticos del sitio usan los suyos (ESP_COLOR)
# y los nuevos se eligieron para que se distingan también con daltonismo entre los que conviven en la Corte
CORTE_GRUPOS = [("liberales", "Liberales (Mitre)", "#9FB86B"), ("pan", "PAN", "#2E8B6E"), ("ucr", "UCR", "#D9453B"),
                ("facto", "Gobiernos de facto", "#4B5560"), ("concordancia", "Concordancia", "#74ACDF"), ("peronismo", "Peronismo", "#2C74B5"),
                ("pro", "PRO", "#F6B40E"), ("lla", "La Libertad Avanza", "#4A2C6F")]
CORTE_FUERZA = {"Liberales (Mitre)": "liberales", "Partido Autonomista Nacional (PAN)": "pan", "Unión Cívica Radical": "ucr", "Alianza": "ucr",
                "Gobierno de facto": "facto", "Concordancia": "concordancia", "Peronismo": "peronismo", "PRO y Cambiemos": "pro",
                "La Libertad Avanza": "lla", "Federales (Confederación)": "federales"}
# Casos discutibles (respuestas del autor del 6 de octubre de 2026): Sarmiento va con el PAN, como antecedente (el PAN se formó en 1874 con
# el autonomismo que lo apoyó), los radicales van en un solo grupo (la UCRI de Frondizi y la UCRP de Illia, con la UCR) y los cuatro jueces
# confirmados cuentan con el gobierno que los designó primero. Guido, que asumió por la ley de acefalía pero gobernó con un acta firmada
# ante las Fuerzas Armadas y cerró el Congreso, va con los gobiernos de facto (presidentes_fuerza.csv lo ubica en la UCRI, como Casa Rosada)
CORTE_PRESIDENTE = {"José María Guido": "facto"}


def _cfecha(s, modo="medio"):
    """AAAA, AAAA-MM o AAAA-MM-DD. Sin día: la mitad del período ("medio", para dibujar), su principio ("ini") o su final ("fin")."""
    if not isinstance(s, str) or not s.strip():
        return pd.NaT
    s = s.strip()
    if len(s) == 10:
        return pd.Timestamp(s)
    a = pd.Timestamp(s + ("-01-01" if len(s) == 4 else "-01"))
    b = a + (pd.offsets.YearEnd(0) if len(s) == 4 else pd.offsets.MonthEnd(0))
    return {"ini": a, "fin": b, "medio": (a + (b - a) / 2).normalize()}[modo]


cpf["ini"] = pd.to_datetime(cpf.inicio)
cpf["fin_"] = pd.to_datetime(cpf.fin).fillna(HOY)
cpf["nom"] = cpf.presidente.str.replace(r" \(.*\)$", "", regex=True)
cpf["grupo"] = [CORTE_PRESIDENTE.get(n, CORTE_FUERZA[f]) for n, f in zip(cpf.nom, cpf.fuerza)]
_cj_en = cj.motivo_cese.fillna("").eq("en funciones")
_cj_ini = [a if isinstance(a, str) else b for a, b in zip(cj.fecha_jura, cj.fecha_decreto)]
cj["desde"] = [_cfecha(x) for x in _cj_ini]
cj["hasta"] = [HOY if e else _cfecha(c) for c, e in zip(cj.fecha_cese, _cj_en)]
cj["aprox"] = [len(x) < 10 or (not e and len(str(c)) < 10) for x, c, e in zip(_cj_ini, cj.fecha_cese, _cj_en)]
assert cj.desde.notna().all() and cj.hasta.notna().all(), "un juez de la Corte sin fecha de inicio o de fin"
assert (cj.hasta >= cj.desde).all(), "un juez de la Corte termina antes de empezar"


def _cpresidente(r):
    """El período presidencial en el que se firmó la designación (el decreto o, si falta, la jura, con su intervalo si no tiene día)."""
    s = r.fecha_decreto if isinstance(r.fecha_decreto, str) else r.fecha_jura
    a, b = _cfecha(s, "ini"), _cfecha(s, "fin")
    c = cpf[(cpf.nom == r.designado_por) & (cpf.ini <= b) & (cpf.fin_ >= a)]
    assert len(c) == 1, f"no se encuentra el período presidencial de la designación de {r.nombre} ({r.designado_por}, {s})"
    return c.index[0]


cj["pres_i"] = [_cpresidente(r) for r in cj.itertuples()]
cj["grupo"] = cj.pres_i.map(cpf.grupo)
# Cuatro jueces designados por un gobierno de facto siguieron en el cargo con un decreto nuevo y el acuerdo del Senado de un gobierno
# constitucional (Pera, Casares, Orgaz y Villegas Basavilbaso). Como en la nómina de la Corte, cuentan una sola vez, con el gobierno
# que los designó primero, y la confirmación queda en su cuadro
_co_conf = cj[cj.tipo_designacion == "confirmación"]
cj["confirmado"] = ""
for _co_r in _co_conf.itertuples():
    _co_i = cj[(cj.nombre == _co_r.nombre) & (cj.tipo_designacion != "confirmación") & (cj.desde < _co_r.desde)].index.max()
    cj.loc[_co_i, ["hasta", "motivo_cese", "fecha_cese"]] = [_co_r.hasta, _co_r.motivo_cese, _co_r.fecha_cese]
    cj.loc[_co_i, "confirmado"] = f"Confirmación de {_co_r.designado_por}, con acuerdo del Senado, en {_co_r.desde.year}"
cj = cj[cj.tipo_designacion != "confirmación"].sort_values(["desde", "hasta", "nombre"]).reset_index(drop=True)
_cj_en = cj.motivo_cese.fillna("").eq("en funciones")
# carriles de la línea de tiempo: cada juez va en un carril libre (el primero), así hay tantos carriles como jueces a la vez. Con las fechas
# sin día, dibujadas a mitad del mes o del año, un reemplazo puede parecer que empieza antes de que se vaya su antecesor: en ese caso, si
# no hay un carril libre, va en el que se libera antes (hasta 200 días después) y su barra empieza ese día (dib_desde). Con fechas
# exactas, dos jueces a la vez van siempre en carriles distintos
_co_ini_aprox = [len(a if isinstance(a, str) else b) < 10 for a, b in zip(cj.fecha_jura, cj.fecha_decreto)]
_co_fin_aprox = [not e and len(str(c)) < 10 for c, e in zip(cj.fecha_cese, cj.motivo_cese.fillna("").eq("en funciones"))]
_co_fin, _co_fin_ap, _co_carril, _co_dib = [], [], [], []
for _co_i, _co_r in enumerate(cj.itertuples()):
    _co_lib = [k for k, f in enumerate(_co_fin) if f <= _co_r.desde]
    _co_casi = [k for k, f in enumerate(_co_fin) if f - pd.Timedelta(days=200) < _co_r.desde and (_co_ini_aprox[_co_i] or _co_fin_ap[k])]
    _co_k = _co_lib[0] if _co_lib else (min(_co_casi, key=lambda k: _co_fin[k]) if _co_casi else None)
    if _co_k is None:
        _co_fin.append(_co_r.hasta); _co_fin_ap.append(_co_fin_aprox[_co_i]); _co_carril.append(len(_co_fin) - 1); _co_dib.append(_co_r.desde)
    else:
        _co_dib.append(max(_co_r.desde, _co_fin[_co_k] + pd.Timedelta(days=1)))
        _co_fin[_co_k], _co_fin_ap[_co_k] = _co_r.hasta, _co_fin_aprox[_co_i]; _co_carril.append(_co_k)
cj["carril"], cj["dib_desde"] = _co_carril, _co_dib


def corte_ley(d):
    """Jueces que fijaba la ley en una fecha. La ley 26.183 (2006) bajó a cinco de a poco: siete hasta la siguiente vacante (la muerte de
    Carmen Argibay el 10/5/2014), seis hasta la otra (la de Enrique Petracchi el 12/10/2014) y cinco desde entonces."""
    if pd.Timestamp("2006-12-18") <= d < pd.Timestamp("2014-05-10"):
        return 7
    if pd.Timestamp("2014-05-10") <= d < pd.Timestamp("2014-10-12"):
        return 6
    for _co_r in ctam.itertuples():
        if pd.Timestamp(_co_r.desde) <= d and (not isinstance(_co_r.hasta, str) or d < pd.Timestamp(_co_r.hasta)):
            return int(float(_co_r.cantidad_de_jueces)) if isinstance(_co_r.cantidad_de_jueces, str) else None
    return None


# composición de cada año al 31 de diciembre (en el año en curso, hoy), por el grupo del gobierno que designó a cada juez
_co_g = [k for k, _, _ in CORTE_GRUPOS]
assert set(cj.grupo) <= set(_co_g), f"jueces en un grupo sin color: {set(cj.grupo) - set(_co_g)}"
_co_comp = []
for _co_a in range(1863, HOY.year + 1):
    _co_d = min(pd.Timestamp(f"{_co_a}-12-31"), HOY)
    _co_s = cj[(cj.desde <= _co_d) & (cj.hasta >= _co_d) & ~((cj.hasta == _co_d) & ~_cj_en)]
    _co_comp.append({"anio": _co_a, **{k: int((_co_s.grupo == k).sum()) for k in _co_g}, "jueces": int(len(_co_s)), "ley": corte_ley(_co_d)})
corte_composicion = pd.DataFrame(_co_comp)
# designaciones de cada presidente que llegaron a jurar, en orden
_co_pd = cj.groupby("pres_i").agg(designados=("nombre", "size"), nombres=("nombre", lambda s: ", ".join(s)))
corte_presidentes = cpf.loc[_co_pd.index, ["nom", "inicio", "fin", "tipo", "grupo"]].join(_co_pd).rename(columns={"nom": "presidente"})
corte_presidentes["fin"] = corte_presidentes.fin.fillna("")
corte_presidentes = corte_presidentes.sort_values("inicio").reset_index(drop=True)
corte_jueces = pd.DataFrame({
    "nombre": cj.nombre, "desde": cj.desde.dt.strftime("%Y-%m-%d"), "hasta": [("" if e else h.strftime("%Y-%m-%d")) for h, e in zip(cj.hasta, _cj_en)],
    "anio_desde": cj.desde.dt.year, "anio_hasta": [(None if e else h.year) for h, e in zip(cj.hasta, _cj_en)],
    "anios": ((cj.hasta - cj.desde).dt.days / 365.25).round(2), "en_funciones": _cj_en, "motivo_cese": cj.motivo_cese,
    "designado_por": cj.designado_por, "grupo": cj.grupo, "gobierno": cj.gobierno, "acuerdo_senado": cj.acuerdo_senado,
    "presidio_la_corte": cj.presidente_de_la_corte.eq("sí"), "segunda_designacion": cj.tipo_designacion.eq("segunda designación"),
    "confirmado": cj.confirmado, "fecha_aproximada": cj.aprox, "carril": cj.carril, "dib_desde": cj.dib_desde.dt.strftime("%Y-%m-%d")})
_cj_hoy = corte_jueces[corte_jueces.en_funciones]
_co_ley_hoy = corte_ley(HOY)
_co_pp = corte_presidentes.sort_values(["designados", "inicio"], ascending=[False, True])
_co_dur = corte_jueces.groupby("nombre").anios.sum()
_co_largo = _co_dur.sort_values(ascending=False)
# años en los que todos los jueces en funciones al 31 de diciembre venían de un mismo grupo
_co_un = corte_composicion[(corte_composicion[_co_g].gt(0).sum(axis=1) == 1) & (corte_composicion.jueces > 0)]
# los gobiernos de facto (con Guido, por la clasificación del autor), unidos cuando uno sigue al otro con días de junta en el medio:
# son las franjas grises de la línea de tiempo de los jueces
_co_fac = []
for _co_r in cpf[cpf.grupo.eq("facto")].sort_values("ini").itertuples():
    if _co_fac and (_co_r.ini - _co_fac[-1][1]).days <= 31:
        _co_fac[-1][1] = max(_co_fac[-1][1], _co_r.fin_)
    else:
        _co_fac.append([_co_r.ini, _co_r.fin_])
CORTE_RES = {
    "grupos": [{"k": k, "lab": l, "c": c} for k, l, c in CORTE_GRUPOS if k in set(cj.grupo)],
    "designaciones": int(len(corte_jueces)), "personas": int(corte_jueces.nombre.nunique()),
    "dos_veces": sorted(corte_jueces[corte_jueces.segunda_designacion].nombre.tolist()),
    "desde": int(corte_jueces.anio_desde.min()), "carriles": int(cj.carril.max() + 1),
    "por_grupo": {k: int((corte_jueces.grupo == k).sum()) for k in _co_g if (corte_jueces.grupo == k).any()},
    "por_gobierno": {k: int((corte_jueces.gobierno == k).sum()) for k in corte_jueces.gobierno.unique()},
    "hoy": [{"nombre": r.nombre, "designado_por": r.designado_por, "grupo": r.grupo, "desde": int(r.anio_desde)} for r in _cj_hoy.itertuples()],
    "ley_hoy": _co_ley_hoy, "vacantes": int(_co_ley_hoy - len(_cj_hoy)),
    "presidentes": int(corte_presidentes.presidente.nunique()), "presidencias": int(len(corte_presidentes)),
    # los tres primeros puestos por cantidad de jueces designados, con los empates juntos y cada presidente con sus años de gobierno
    "top_presidentes": [{"n": int(n), "nombres": [f"{r.presidente} ({r.inicio[:4]})" if (corte_presidentes.presidente == r.presidente).sum() > 1 else r.presidente
                                                  for r in _co_pp[_co_pp.designados == n].itertuples()]}
                        for n in sorted(_co_pp.designados.unique(), reverse=True)[:3]],
    "mas_anios": [{"nombre": n, "anios": round(float(v), 1), "desde": int(corte_jueces[corte_jueces.nombre == n].anio_desde.min()),
                   "hasta": (None if corte_jueces[corte_jueces.nombre == n].en_funciones.any() else int(corte_jueces[corte_jueces.nombre == n].anio_hasta.max()))}
                  for n, v in _co_largo.head(3).items()],
    "mediana_anios": r1(float(_co_dur.median())),
    "cesanteados": int(corte_jueces.motivo_cese.fillna("").str.startswith("cesanteado").sum()),
    "juicio_politico": int(corte_jueces.motivo_cese.eq("juicio político").sum()),
    "sin_acuerdo": int((~corte_jueces.acuerdo_senado.eq("sí")).sum()),
    "confirmados": [r.nombre for r in corte_jueces[corte_jueces.confirmado != ""].itertuples()],
    "anios_un_grupo": int(len(_co_un)), "un_grupo_ult": int(_co_un.anio.max()) if len(_co_un) else None,
    "no_asumieron": int(len(cna)), "urquiza": int(cna.designado_por.eq("Justo José de Urquiza").sum()),
    # las designaciones que no llegaron a la jura, salvo las de Urquiza (van juntas): nombre, año y quién designó
    "no_asumieron_lista": [{"nombre": r.nombre, "anio": int(r.fecha_designacion[:4]), "designado_por": r.designado_por}
                           for r in cna.itertuples() if r.designado_por != "Justo José de Urquiza"],
    "anios_composicion": int(len(corte_composicion)),
    "facto": [{"desde": a.strftime("%Y-%m-%d"), "hasta": b.strftime("%Y-%m-%d")} for a, b in _co_fac if b.year >= 1863],
    "ultimo": {"nombre": corte_jueces.iloc[-1].nombre, "anio": int(corte_jueces.iloc[-1].anio_desde), "designado_por": corte_jueces.iloc[-1].designado_por},
    "cambios_ley": [{"anio": int(str(r.desde)[:4]), "jueces": int(float(r.cantidad_de_jueces)), "norma": r.norma}
                    for r in ctam.itertuples() if isinstance(r.cantidad_de_jueces, str) and int(str(r.desde)[:4]) >= 1862],
}

# ---------- La justicia: casos de la Corte, jueces, fiscalías y defensorías federales y de las provincias (24 de octubre de 2026) ----------
# Pedido del autor ("en la corte suprema cuántos fallos por año realiza, cuántas fiscalías federales, provinciales, cuántas cortes
# supremas provinciales, cuántos jueces tiene cada una"), con sus respuestas: fichas al final de Instituciones políticas. Cuatro fuentes:
# - los casos que entran y los que resuelve la Corte Suprema, 2014 al último año, del Anuario Estadístico de su Oficina de Estadísticas
#   (datos/manual/corte_casos.csv, cada cifra con su página: la Corte los publica solo en PDF y en tableros de Tableau). Casos resueltos
#   son los que tuvieron su decisión de cierre en el año. Un fallo puede cerrar muchos casos iguales, por eso hay menos fallos que casos
# - el padrón de jueces de la Justicia Federal y de la Justicia Nacional del Ministerio de Justicia (jus_magistrados.csv), un cargo por
#   fila. Para comparar las provincias se cuentan los cargos federales de los órganos que funcionan: los creados por ley que todavía no
#   funcionan van aparte. La Justicia Nacional es la justicia ordinaria de la Ciudad de Buenos Aires y va en el texto, no en las barras
# - el mismo padrón de abril de 2024 (jus_magistrados_2024.zip), el último que trae a los fiscales y los defensores
# - el Mapa de Género de la Justicia Argentina, para los jueces, fiscales y defensores de cada provincia (ver más abajo)
corte_casos = pd.read_csv(RAIZ / "datos" / "manual" / "corte_casos.csv")[["anio", "ingresados", "resueltos", "fallos", "acuerdos", "ingresados_previsional_pct"]]
corte_casos[["fallos", "acuerdos"]] = corte_casos[["fallos", "acuerdos"]].astype("Int64")
assert corte_casos.anio.is_monotonic_increasing and corte_casos.anio.diff().dropna().eq(1).all(), "corte_casos.csv: años salteados o desordenados"
for _jus_v, _jus_c in [("corte_casos_ingresados", "ingresados"), ("corte_casos_resueltos", "resueltos")]:
    agregar(corte_casos.assign(codigo_indec="00", territorio="Argentina", periodo=corte_casos.anio.astype(str), valor=corte_casos[_jus_c]),
            _jus_v, "casos", "Corte Suprema de Justicia de la Nación, Oficina de Estadísticas")
# la fecha del padrón va en el nombre del archivo que publica el Ministerio (magistrados-...-20260605.csv): sale de la dirección que anotó
# 01 en el registro. Si el nombre cambia, se usa el día de la descarga
_jus_reg = pd.read_csv(CRUDO / "_registro.csv", dtype=str).set_index("archivo")
_jus_f = re.search(r"(20\d{2})(\d{2})(\d{2})\.csv", str(_jus_reg.url.get("jus_magistrados.csv", "")))
_jus_f = (int(_jus_f.group(1)), int(_jus_f.group(2))) if _jus_f else (int(_jus_reg.descargado["jus_magistrados.csv"][:4]), int(_jus_reg.descargado["jus_magistrados.csv"][5:7]))
_jus_m = pd.read_csv(CRUDO / "jus_magistrados.csv", dtype=str, encoding="utf-8-sig")
with zipfile.ZipFile(CRUDO / "jus_magistrados_2024.zip") as _jus_z:
    _jus_n = next(n for n in _jus_z.namelist() if n.endswith(".csv"))
    _jus_v24 = pd.read_csv(_jus_z.open(_jus_n), dtype=str, encoding="utf-8-sig")
_jus_f24 = re.search(r"(20\d{2})(\d{2})(\d{2})", _jus_n)
for _jus_d in (_jus_m, _jus_v24):
    _jus_d["codigo_indec"] = _jus_d.organo_provincia_id.str.zfill(2)
    assert set(_jus_d.codigo_indec) == set(POB), f"padrón de magistrados: provincias que no se reconocen {set(_jus_d.codigo_indec) ^ set(POB)}"
    # un órgano funciona si la fuente lo marca habilitado y el cargo no figura como "no corresponde" (en abril de 2024, una sala de la
    # Cámara Civil y Comercial Federal creada por ley y sin integrar)
    _jus_d["funciona"] = _jus_d.organo_habilitado.eq("SI") & _jus_d.cargo_cobertura.ne("No corresponde")
    # tres grupos para los cargos de los órganos que funcionan: con su titular (o con un subrogante mientras el titular está de licencia),
    # sin titular y con un subrogante, y sin titular ni subrogante
    _jus_d["grupo"] = np.select([_jus_d.cargo_vacante.eq("NO"), _jus_d.cargo_cobertura.eq("Subrogante")], ["titular", "subrogante"], "sin_cubrir")
    assert _jus_d[_jus_d.funciona & _jus_d.grupo.eq("sin_cubrir")].cargo_cobertura.eq("Sin subrogante designado").all(), \
        "padrón de magistrados: un cargo vacante de un órgano que funciona sin subrogante ni la leyenda de que no lo tiene"
_jus_j = _jus_m[_jus_m.cargo_tipo.eq("Juez")]
_jus_fed = _jus_j[_jus_j.justicia_federal_o_nacional.eq("Federal")]
_jus_fh = _jus_fed[_jus_fed.funciona]
_jus_nac = _jus_j[_jus_j.justicia_federal_o_nacional.eq("Nacional") & _jus_j.funciona]
assert _jus_nac.codigo_indec.eq("02").all(), "padrón de magistrados: hay cargos de la Justicia Nacional fuera de la Ciudad"
justicia_federal = (_jus_fh.groupby(["codigo_indec", "grupo"]).size().unstack(fill_value=0)
                    .reindex(index=sorted(POB), columns=["titular", "subrogante", "sin_cubrir"], fill_value=0))
justicia_federal["cargos"] = justicia_federal.sum(axis=1)
for _jus_c, _jus_t in [("organos", None), ("juzgados", "Juzgado"), ("camaras", "Cámara"), ("tribunales_orales", "Tribunal")]:
    _jus_o = _jus_fh if _jus_t is None else _jus_fh[_jus_fh.organo_tipo.eq(_jus_t)]
    justicia_federal[_jus_c] = _jus_o.groupby("codigo_indec").organo_nombre.nunique().reindex(justicia_federal.index, fill_value=0)
justicia_federal["cargos_sin_funcionar"] = _jus_fed[~_jus_fed.funciona].groupby("codigo_indec").size().reindex(justicia_federal.index, fill_value=0)
justicia_federal = justicia_federal.reset_index()
justicia_federal.insert(1, "territorio", justicia_federal.codigo_indec.map(CORTO))
justicia_federal["poblacion"] = justicia_federal.codigo_indec.map(pob_anio(_jus_f[0], "justicia_federal_provincias")).round(0)
justicia_federal["cargos_cada_100mil"] = (justicia_federal.cargos / justicia_federal.poblacion * 1e5).round(4)
justicia_federal["pct_sin_titular"] = ((justicia_federal.subrogante + justicia_federal.sin_cubrir) / justicia_federal.cargos * 100).round(4)
assert justicia_federal.cargos.gt(0).all(), "padrón de magistrados: una provincia sin jueces federales"
agregar(justicia_federal.assign(periodo=f"{_jus_f[0]}-{_jus_f[1]:02d}", valor=justicia_federal.cargos), "jueces_federales_cargos", "cargos de juez",
        "Ministerio de Justicia, padrón de magistrados de la Justicia Federal y de la Justicia Nacional")
agregar(justicia_federal.assign(periodo=f"{_jus_f[0]}-{_jus_f[1]:02d}", valor=justicia_federal.cargos_cada_100mil), "jueces_federales_cada_100mil",
        "cargos de juez cada 100.000 habitantes", "Ministerio de Justicia, padrón de magistrados de la Justicia Federal y de la Justicia Nacional, e INDEC")
# fiscalías y defensorías federales de abril de 2024: se cuentan los órganos (una fiscalía puede tener más de un fiscal) de los que funcionan
_jus_mp = _jus_v24[_jus_v24.justicia_federal_o_nacional.eq("Federal") & _jus_v24.funciona]
_jus_mp_nac = _jus_v24[_jus_v24.justicia_federal_o_nacional.eq("Nacional") & _jus_v24.funciona]
mp_federal = pd.DataFrame({"codigo_indec": sorted(POB)})
for _jus_c, _jus_t in [("fiscalias", "Fiscal"), ("defensorias", "Defensor")]:
    _jus_o = _jus_mp[_jus_mp.cargo_tipo.eq(_jus_t)]
    mp_federal[_jus_c] = mp_federal.codigo_indec.map(_jus_o.groupby("codigo_indec").organo_nombre.nunique()).fillna(0).astype(int)
    mp_federal[f"{_jus_c}_cargos"] = mp_federal.codigo_indec.map(_jus_o.groupby("codigo_indec").size()).fillna(0).astype(int)
    mp_federal[f"{_jus_c}_cargos_sin_titular"] = mp_federal.codigo_indec.map(_jus_o[_jus_o.cargo_vacante.eq("SI")].groupby("codigo_indec").size()).fillna(0).astype(int)
mp_federal.insert(1, "territorio", mp_federal.codigo_indec.map(CORTO))
mp_federal["poblacion"] = mp_federal.codigo_indec.map(pob_anio(_jus_f24.group(1), "fiscalias_defensorias_federales")).round(0)
mp_federal["fiscalias_cada_100mil"] = (mp_federal.fiscalias / mp_federal.poblacion * 1e5).round(4)
mp_federal["defensorias_cada_100mil"] = (mp_federal.defensorias / mp_federal.poblacion * 1e5).round(4)
assert mp_federal.fiscalias.gt(0).all() and mp_federal.defensorias.gt(0).all(), "padrón de 2024: una provincia sin fiscalías o sin defensorías federales"
for _jus_c, _jus_u in [("fiscalias", "fiscalías"), ("defensorias", "defensorías")]:
    agregar(mp_federal.assign(periodo=f"{_jus_f24.group(1)}-{_jus_f24.group(2)}", valor=mp_federal[_jus_c]), f"{_jus_c}_federales", _jus_u,
            "Ministerio de Justicia, padrón de magistrados de la Justicia Federal y de la Justicia Nacional")
# los jueces, fiscales y defensores de cada provincia y de la Ciudad (datos/manual/justicia_provincias.csv, que arma una vez por año
# scripts/justicia_provincias.py desde el Mapa de Género de la Justicia Argentina de la Oficina de la Mujer de la Corte Suprema): personas
# en el cargo al 31 de octubre de cada año. Los jueces son la "magistratura" del Mapa, que incluye a los ministros del máximo tribunal, a
# los camaristas y a la justicia de paz. Si una provincia no cargó un dato el último año se usa el del anterior, lo mismo que hizo el Mapa
# publicado. Catamarca tiene un solo ministerio público y carga a fiscales y defensores juntos: queda fuera de esas dos vistas. Cuántos
# miembros fija la ley para cada máximo tribunal sale de datos/manual/cortes_provinciales.csv, solo donde se leyó el número en la norma
_jus_jp = pd.read_csv(RAIZ / "datos" / "manual" / "justicia_provincias.csv", dtype={"codigo_indec": str})
_jus_pa = int(_jus_jp.anio.max())
_jus_cp = pd.read_csv(RAIZ / "datos" / "manual" / "cortes_provinciales.csv", dtype={"codigo_indec": str})
assert sorted(_jus_cp.codigo_indec) == sorted(POB) and sorted(_jus_jp[_jus_jp.anio == _jus_pa].codigo_indec) == sorted(POB), \
    "justicia de las provincias: faltan o sobran jurisdicciones"
JUS_MP_UNICO = {"10"}  # Catamarca
justicia_provincias = _jus_cp[["codigo_indec", "tribunal", "miembros_ley"]].sort_values("codigo_indec").reset_index(drop=True)
justicia_provincias.insert(1, "territorio", justicia_provincias.codigo_indec.map(CORTO))
_jus_bajas = {}
for _jus_k in ["ministros", "magistratura", "fiscales", "defensores"]:
    _jus_t = _jus_jp.assign(v=_jus_jp[f"{_jus_k}_mujeres"] + _jus_jp[f"{_jus_k}_varones"]).dropna(subset=["v"])
    _jus_u = _jus_t[_jus_t.anio >= _jus_pa - 1].sort_values("anio").groupby("codigo_indec").last()
    justicia_provincias[_jus_k] = justicia_provincias.codigo_indec.map(_jus_u.v).astype("Int64")
    justicia_provincias[f"{_jus_k}_anio"] = justicia_provincias.codigo_indec.map(_jus_u.anio).astype("Int64")
    # lo que cayó a menos de la mitad de un año al otro va en la nota de la ficha: es lo que cargó la provincia
    _jus_ant = _jus_t[_jus_t.anio == _jus_pa - 1].set_index("codigo_indec").v
    _jus_ult = _jus_t[_jus_t.anio == _jus_pa].set_index("codigo_indec").v
    _jus_bajas[_jus_k] = [{"territorio": CORTO[c], "v": int(_jus_ult[c]), "ant": int(_jus_ant[c])}
                          for c in sorted(_jus_ult.index) if c in _jus_ant.index and c not in JUS_MP_UNICO and _jus_ult[c] < _jus_ant[c] / 2]
_jus_mpu = justicia_provincias.codigo_indec.isin(JUS_MP_UNICO)
justicia_provincias["ministerio_publico_unico"] = justicia_provincias.fiscales.where(_jus_mpu)
justicia_provincias.loc[_jus_mpu, ["fiscales", "fiscales_anio", "defensores", "defensores_anio"]] = pd.NA
assert justicia_provincias[["ministros", "magistratura"]].notna().all().all(), "justicia de las provincias: falta un máximo tribunal o un poder judicial"
# la población del año de cada dato (decisión 4 del autor): la columna "poblacion" es la del año del Mapa (_jus_pa), y un dato que la
# provincia no cargó ese año y se toma del anterior se divide por la población de ese año anterior
justicia_provincias["poblacion"] = justicia_provincias.codigo_indec.map(pob_anio(_jus_pa, "justicia_provincias")).round(0)
for _jus_k in ["magistratura", "fiscales", "defensores"]:
    _jus_pob = [POB_POR_ANIO[(c, int(a))] if pd.notna(a) else np.nan for c, a in zip(justicia_provincias.codigo_indec, justicia_provincias[f"{_jus_k}_anio"])]
    justicia_provincias[f"{_jus_k}_cada_100mil"] = (justicia_provincias[_jus_k].astype(float) / np.array(_jus_pob, dtype=float) * 1e5).round(4)
    agregar(justicia_provincias.dropna(subset=[_jus_k]).assign(periodo=justicia_provincias[f"{_jus_k}_anio"].astype(str),
                                                               valor=justicia_provincias[f"{_jus_k}_cada_100mil"]),
            {"magistratura": "jueces_provinciales_cada_100mil"}.get(_jus_k, f"{_jus_k}_provinciales_cada_100mil"), "personas cada 100.000 habitantes",
            "Corte Suprema de Justicia de la Nación, Oficina de la Mujer, Mapa de Género de la Justicia Argentina, e INDEC")
justicia_provincias["miembros_ley"] = justicia_provincias.miembros_ley.astype("Int64")
_jus_vac = justicia_provincias.dropna(subset=["miembros_ley"])
assert (_jus_vac.ministros <= _jus_vac.miembros_ley).all(), \
    f"un máximo tribunal con más ministros que los que fija su ley: {_jus_vac[_jus_vac.ministros > _jus_vac.miembros_ley].territorio.tolist()}"
_jus_cu = corte_casos.iloc[-1]
# los años seguidos, hasta el último, en los que entraron más casos de los que se resolvieron
_jus_sal = corte_casos.ingresados.gt(corte_casos.resueltos)[::-1].cumprod()[::-1].astype(bool)
_jus_fed_v24 = _jus_v24[_jus_v24.cargo_tipo.eq("Juez") & _jus_v24.justicia_federal_o_nacional.eq("Federal") & _jus_v24.funciona]
_jus_jf = justicia_federal.sort_values("cargos_cada_100mil")
JUSTICIA_RES = {
    "corte": {
        "desde": int(corte_casos.anio.min()), "hasta": int(_jus_cu.anio), "ingresados": int(_jus_cu.ingresados), "resueltos": int(_jus_cu.resueltos),
        "ingresados_desde": int(corte_casos.ingresados.iloc[0]), "veces_ingresados": r1(_jus_cu.ingresados / corte_casos.ingresados.iloc[0]),
        "max_res": int(corte_casos.resueltos.max()), "max_res_anio": int(corte_casos.anio[corte_casos.resueltos.idxmax()]),
        "min_res": int(corte_casos.resueltos.min()), "min_res_anio": int(corte_casos.anio[corte_casos.resueltos.idxmin()]),
        "saldo_desde": int(corte_casos.anio[_jus_sal].min()) if _jus_sal.any() else None,
        "saldo": int((corte_casos.ingresados - corte_casos.resueltos)[_jus_sal].sum()),
        "fallos": int(_jus_cu.fallos), "acuerdos": int(_jus_cu.acuerdos), "previsional_pct": r1(_jus_cu.ingresados_previsional_pct),
        "fallos_ant": int(corte_casos.fallos.iloc[-2]) if pd.notna(corte_casos.fallos.iloc[-2]) else None,
        "fallos_desde": int(corte_casos.anio[corte_casos.fallos.notna()].min()),
    },
    "federal": {
        "fecha": f"{MES[_jus_f[1] - 1]} de {_jus_f[0]}", "anio": _jus_f[0],
        "cargos": int(justicia_federal.cargos.sum()), "titular": int(justicia_federal.titular.sum()), "subrogante": int(justicia_federal.subrogante.sum()),
        "sin_cubrir": int(justicia_federal.sin_cubrir.sum()), "organos": int(justicia_federal.organos.sum()),
        "pct_sin_titular": r1((justicia_federal.subrogante.sum() + justicia_federal.sin_cubrir.sum()) / justicia_federal.cargos.sum() * 100),
        "cada_100mil": r1(justicia_federal.cargos.sum() / justicia_federal.poblacion.sum() * 1e5),
        "max": {"codigo": _jus_jf.iloc[-1].codigo_indec, "territorio": _jus_jf.iloc[-1].territorio, "valor": r1(_jus_jf.iloc[-1].cargos_cada_100mil)},
        "min": {"codigo": _jus_jf.iloc[0].codigo_indec, "territorio": _jus_jf.iloc[0].territorio, "valor": r1(_jus_jf.iloc[0].cargos_cada_100mil)},
        "caba": int(justicia_federal.set_index("codigo_indec").cargos["02"]),
        "sin_funcionar_cargos": int(justicia_federal.cargos_sin_funcionar.sum()),
        "sin_funcionar_organos": int(_jus_fed[~_jus_fed.funciona].organo_nombre.nunique()),
        "nacional_cargos": int(len(_jus_nac)), "nacional_sin_titular": int(_jus_nac.grupo.ne("titular").sum()),
        "fecha_ant": f"{MES[int(_jus_f24.group(2)) - 1]} de {_jus_f24.group(1)}",
        "pct_sin_titular_ant": r1(_jus_fed_v24.grupo.ne("titular").mean() * 100),
    },
    "mp": {
        "fecha": f"{MES[int(_jus_f24.group(2)) - 1]} de {_jus_f24.group(1)}", "anio": int(_jus_f24.group(1)),
        **{k: int(mp_federal[k].sum()) for k in ["fiscalias", "defensorias", "fiscalias_cargos", "defensorias_cargos",
                                                  "fiscalias_cargos_sin_titular", "defensorias_cargos_sin_titular"]},
        "caba_fiscalias": int(mp_federal.set_index("codigo_indec").fiscalias["02"]),
        "nacional_fiscalias": int(_jus_mp_nac[_jus_mp_nac.cargo_tipo.eq("Fiscal")].organo_nombre.nunique()),
        "nacional_defensorias": int(_jus_mp_nac[_jus_mp_nac.cargo_tipo.eq("Defensor")].organo_nombre.nunique()),
        "min_fiscalias": int(mp_federal.fiscalias.min()),
    },
    "prov": {
        "anio": _jus_pa, "anio_ant": _jus_pa - 1,
        **{k: int(justicia_provincias[k].sum()) for k in ["ministros", "magistratura", "fiscales", "defensores"]},
        # el promedio del país, con las jurisdicciones que tienen el dato
        "pais": {k: r1(justicia_provincias[k].sum() / justicia_provincias.poblacion[justicia_provincias[k].notna()].sum() * 1e5)
                 for k in ["magistratura", "fiscales", "defensores"]},
        "max": {k: {"territorio": justicia_provincias.loc[justicia_provincias[f"{k}_cada_100mil"].idxmax(), "territorio"],
                    "valor": r1(justicia_provincias[f"{k}_cada_100mil"].max())} for k in ["magistratura", "fiscales", "defensores"]},
        "min": {k: {"territorio": justicia_provincias.loc[justicia_provincias[f"{k}_cada_100mil"].idxmin(), "territorio"],
                    "valor": r1(justicia_provincias[f"{k}_cada_100mil"].min())} for k in ["magistratura", "fiscales", "defensores"]},
        # las jurisdicciones con el dato del año anterior, las que no tienen el dato y las caídas grandes, para la nota
        "anteriores": {k: [CORTO[c] for c in justicia_provincias.codigo_indec[justicia_provincias[f"{k}_anio"].lt(_jus_pa).fillna(False)]]
                       for k in ["ministros", "magistratura", "fiscales", "defensores"]},
        "mp_unico": [{"territorio": CORTO[c], "v": int(justicia_provincias.set_index("codigo_indec").ministerio_publico_unico[c])} for c in sorted(JUS_MP_UNICO)],
        "bajas": _jus_bajas,
        "cortes_ley": int(_jus_vac.shape[0]), "cortes_completas": int((_jus_vac.ministros == _jus_vac.miembros_ley).sum()),
        "cortes_vacantes": [{"territorio": r.territorio, "tribunal": r.tribunal, "ministros": int(r.ministros), "ley": int(r.miembros_ley)}
                            for r in _jus_vac.assign(f=_jus_vac.miembros_ley - _jus_vac.ministros).sort_values(["f", "territorio"], ascending=[False, True]).itertuples()
                            if r.ministros < r.miembros_ley],
        "ministras": int(_jus_jp[_jus_jp.anio == _jus_pa].ministros_mujeres.sum()),
    },
}
mi = pd.read_csv(RAIZ / "datos" / "manual" / "ministros.csv")
mi["origen"] = [origen(a, b) for a, b in zip(mi.provincia_nacimiento, mi.amba)]
INTERINOS = {"Ramón Puerta", "Adolfo Rodríguez Saá", "Eduardo Camaño"}
mi["gobierno"] = mi.presidente.where(~mi.presidente.isin(INTERINOS), "Interinos de 2001")
ORDEN_GOB = list(dict.fromkeys(mi.sort_values("inicio").gobierno))
_pm = mi.drop_duplicates(["gobierno", "nombre"])
gab = _pm.groupby(["gobierno", "origen"]).nombre.count().unstack(fill_value=0).reindex(ORDEN_GOB)
gab = gab[[o for o in ORIGENES if o in gab.columns]]
gab_pct = gab.div(gab.drop(columns=["Sin dato"], errors="ignore").sum(axis=1), axis=0) * 100
gabinetes = gab_pct.drop(columns=["Sin dato"], errors="ignore").round(1).reset_index()
gabinetes["ministros"] = gab.sum(axis=1).values
gabinetes["con_dato"] = gab.drop(columns=["Sin dato"], errors="ignore").sum(axis=1).values
personas = mi.drop_duplicates("nombre")
_amba_mi = personas[personas.origen.isin(["Ciudad de Buenos Aires", "Conurbano"])]
_con = personas[personas.origen != "Sin dato"]
por_prov_mi = personas.assign(codigo_indec=personas.provincia_nacimiento.map(codigo)).dropna(subset=["codigo_indec"]).groupby("codigo_indec").nombre.count()
ministros_prov = pd.DataFrame({"codigo_indec": sorted(DIP_LEY)})
ministros_prov["territorio"] = ministros_prov.codigo_indec.map(CORTO)
ministros_prov["ministros"] = ministros_prov.codigo_indec.map(por_prov_mi).fillna(0).astype(int)
ministros_prov["por_millon"] = (ministros_prov.ministros / ministros_prov.codigo_indec.map(pob_anio(ANIO_POB, "ministros_provincias")) * 1e6).round(2)  # sin año propio: el año en curso
_g = gabinetes.set_index("gobierno")
_amba_gob = (_g["Ciudad de Buenos Aires"] + _g.get("Conurbano", 0))
gab_res = {"personas": int(len(personas)), "con_dato": int(len(_con)), "amba": int(len(_amba_mi)),
           "pct_amba": round1(len(_amba_mi) / len(_con) * 100), "caba": int((_con.origen == "Ciudad de Buenos Aires").sum()),
           "sin_ministro": list(ministros_prov[ministros_prov.ministros == 0].territorio),
           "max_gob": list(_amba_gob[_amba_gob.round(1) == _amba_gob.round(1).max()].index), "max_gob_v": round1(_amba_gob.max()),
           "min_gob": _amba_gob.drop("Interinos de 2001").idxmin(), "min_gob_v": round1(_amba_gob.drop("Interinos de 2001").min()),
           "top_otras": ministros_prov[~ministros_prov.codigo_indec.isin(["02", "06"])].sort_values("ministros").iloc[-1].territorio,
           "top_otras_v": int(ministros_prov[~ministros_prov.codigo_indec.isin(["02", "06"])].ministros.max())}
ministros_lista = mi.assign(provincia=mi.provincia_nacimiento)[["nombre", "ministerio", "inicio", "fin", "presidente", "partido", "lugar_nacimiento", "provincia", "origen"]]
ministros_lista.to_csv(SITIO / "ministros_nacionales.csv", index=False, lineterminator="\n")

# ---------------------------------------------------------------- transferencias de la Nacion a las provincias
# Presupuesto Abierto: credito devengado de las transferencias a gobiernos provinciales y municipales, por provincia de
# destino (scripts/transferencias_presupuesto.py). ATN, otras no automaticas y las fijadas por ley o por fallo.
# Desde 2000, primer anio con los ATN asignados a cada provincia, hasta el ultimo anio completo.
# Pesos del ultimo anio con el deflactor del PBI (INDEC, via Banco Mundial). Por habitante con las proyecciones del INDEC.
trf = pd.read_csv(RAIZ / "datos" / "manual" / "transferencias_provincias.csv", dtype={"codigo_indec": str})
defl = bm("NY.GDP.DEFL.ZS")
defl = defl[defl.pais == "ARG"].set_index("anio").valor.dropna()
# el último año completo, salvo que todavía no esté su deflactor (el Banco Mundial lo publica a mitad del año siguiente): sin esto, en
# enero la actualización se cortaba al no encontrar el deflactor del año que acaba de terminar
TR_ULT = int(min(HOY.year - 1, defl.index.max()))
assert trf.anio.max() >= TR_ULT
trf = trf[(trf.anio >= 2000) & (trf.anio <= TR_ULT)].copy()
trf["real"] = trf.millones_corrientes * defl[TR_ULT] / trf.anio.map(defl)  # millones de pesos del ultimo anio
_hp = snic_prov[snic_prov.codigo_delito_snic_nombre == "Hurtos"].copy()
POB_T = (_hp.cantidad_hechos / _hp.tasa_hechos * 1e5).groupby([_hp.provincia_id, _hp.anio]).first()
TIPO_T = {"ATN": "atn", "Otras no automáticas": "otras", "Por ley o por fallo": "ley"}
_tp = trf[trf.codigo_indec != "sin provincia"].pivot_table(index=["anio", "codigo_indec"], columns="tipo", values="real", aggfunc="sum")
_grid = pd.MultiIndex.from_product([range(2000, TR_ULT + 1), sorted(DIP_LEY)], names=["anio", "codigo_indec"])
transf = _tp.reindex(_grid).fillna(0).rename(columns=TIPO_T).reset_index()
transf["pob"] = [POB_T.get((c, a)) for c, a in zip(transf.codigo_indec, transf.anio)]
assert transf.pob.notna().all()
transf["territorio"] = transf.codigo_indec.map(CORTO)
for k in ["atn", "otras", "ley"]:
    transf[f"{k}_hab"] = transf[k] * 1e6 / transf.pob  # pesos del ultimo anio por habitante
    _pais = transf.groupby("anio")[k].sum() * 1e6 / transf.groupby("anio").pob.sum()
    transf[f"{k}_indice"] = transf[f"{k}_hab"] / transf.anio.map(_pais) * 100  # 100 = promedio del pais ese anio
transf_serie = trf.groupby(["anio", "tipo"]).real.sum().unstack(fill_value=0).rename(columns=TIPO_T).reset_index()
transf_serie[["atn", "otras", "ley"]] = transf_serie[["atn", "otras", "ley"]] / 1000  # miles de millones
transf_serie["provincias_atn"] = transf_serie.anio.map(transf[transf.atn > 0].groupby("anio").codigo_indec.nunique()).fillna(0).astype(int)
# acumulado del periodo: suma de lo recibido por habitante cada anio
acum_t = transf.groupby(["codigo_indec", "territorio"])[["atn_hab", "otras_hab", "ley_hab"]].sum().reset_index()
acum_t["atn_pct"] = acum_t.codigo_indec.map(transf.groupby("codigo_indec").atn.sum() / transf.atn.sum() * 100)
acum_t["pob_pct"] = acum_t.codigo_indec.map(transf[transf.anio == TR_ULT].set_index("codigo_indec").pob / transf[transf.anio == TR_ULT].pob.sum() * 100)
_u = transf[transf.anio == TR_ULT]
_ua = _u[_u.atn > 0].sort_values("atn_hab")
_pico = transf_serie.sort_values("atn").iloc[-1]
_ac = acum_t.sort_values("atn_hab")
transf_res = {
    "ult": TR_ULT, "desde": 2000,
    "atn_ult": round1(transf_serie.set_index("anio").atn[TR_ULT]), "n_atn_ult": int(len(_ua)),
    "atn_ult_max": _ua.iloc[-1].territorio if len(_ua) else None, "atn_ult_max_v": round(float(_ua.atn_hab.max())) if len(_ua) else 0,
    "atn_ult_min": _ua.iloc[0].territorio if len(_ua) else None, "atn_ult_min_v": round(float(_ua.atn_hab.min())) if len(_ua) else 0,
    "sin_atn_ult": list(_u[_u.atn == 0].territorio),
    "atn_pico_anio": int(_pico.anio), "atn_pico_v": round1(_pico.atn),
    "atn_acum_max": _ac.iloc[-1].territorio, "atn_acum_max_v": round(float(_ac.atn_hab.max())),
    "atn_acum_min": _ac.iloc[0].territorio, "atn_acum_min_v": round(float(_ac.atn_hab.min())),
    "atn_acum_max_pct": round1(_ac.iloc[-1].atn_pct), "atn_acum_max_pob": round1(_ac.iloc[-1].pob_pct),
    "otras_ult": round1(transf_serie.set_index("anio").otras[TR_ULT]),
    "otras_ult_max": _u.sort_values("otras_hab").iloc[-1].territorio, "otras_ult_max_v": round(float(_u.otras_hab.max())),
    "otras_ult_min": _u.sort_values("otras_hab").iloc[0].territorio, "otras_ult_min_v": round(float(_u.otras_hab.min())),
    "otras_ult_pais": round(float(_u.otras.sum() * 1e6 / _u.pob.sum())),
    "otras_pico_anio": int(transf_serie.sort_values("otras").iloc[-1].anio), "otras_pico_v": round1(transf_serie.otras.max()),
}
transf = transf.round({"atn": 2, "otras": 2, "ley": 2, "pob": 0, "atn_hab": 0, "otras_hab": 0, "ley_hab": 0, "atn_indice": 1, "otras_indice": 1, "ley_indice": 1})
transf_serie = transf_serie.round(2)
acum_t = acum_t.round({"atn_hab": 0, "otras_hab": 0, "ley_hab": 0, "atn_pct": 2, "pob_pct": 2})

# ---------------------------------------------------------------- obra pública de la Nación por provincia (etapa 20)
# Presupuesto Abierto (scripts/inversion_presupuesto.py): las construcciones que paga la propia Administración Nacional (inciso 4,
# partida principal 2) y las transferencias de capital a provincias y municipios (inciso 5, partida principal 8, parciales 1 y 6),
# por provincia, desde 2000. Pesos del último año con el mismo deflactor del PBI que las transferencias y, por habitante, la misma
# población (POB_T). Lo que no tiene provincia (obras nacionales, interprovinciales, binacionales o sin clasificar) suma solo en el país.
inv_ = pd.read_csv(RAIZ / "datos" / "manual" / "inversion_provincias.csv", dtype={"codigo_indec": str})
OP_ULT = min(TR_ULT, int(inv_.anio.max()))  # el programa guarda solo años completos: si no se volvió a correr, queda el último que tiene
inv_ = inv_[(inv_.anio >= 2000) & (inv_.anio <= OP_ULT)].copy()
inv_["real"] = inv_.millones_corrientes * defl[OP_ULT] / inv_.anio.map(defl)  # millones de pesos del último año
inv_["k"] = inv_.tipo.map({"Obras de la Nación": "obras", "Transferencias de capital a provincias y municipios": "transf"})
assert inv_.k.notna().all()
obra_publica_serie = (inv_.pivot_table(index="anio", columns="k", values="real", aggfunc="sum").fillna(0) / 1000).reset_index()  # miles de millones
obra_publica_serie["total"] = obra_publica_serie.obras + obra_publica_serie.transf
obra_publica_serie["obras_sin_provincia"] = obra_publica_serie.anio.map(
    inv_[(inv_.k == "obras") & (inv_.codigo_indec == "sin provincia")].groupby("anio").real.sum() / 1000).fillna(0)
_op_p = inv_[inv_.codigo_indec != "sin provincia"].pivot_table(index=["anio", "codigo_indec"], columns="k", values="real", aggfunc="sum")
op_prov = _op_p.reindex(pd.MultiIndex.from_product([range(2000, OP_ULT + 1), sorted(DIP_LEY)], names=["anio", "codigo_indec"])).fillna(0).reset_index()
op_prov["pob"] = [POB_T.get((c, a)) for c, a in zip(op_prov.codigo_indec, op_prov.anio)]
assert op_prov.pob.notna().all()
op_prov["total"] = op_prov.obras + op_prov.transf
for k in ["obras", "transf", "total"]:
    op_prov[f"{k}_hab"] = op_prov[k] * 1e6 / op_prov.pob  # pesos del último año por habitante
_op_u = op_prov[op_prov.anio == OP_ULT]
obra_publica_provincias = _op_u[["codigo_indec", "obras", "transf", "total", "obras_hab", "transf_hab", "total_hab"]].copy()
obra_publica_provincias.insert(1, "territorio", obra_publica_provincias.codigo_indec.map(CORTO))
obra_publica_provincias = obra_publica_provincias.round({"obras": 1, "transf": 1, "total": 1, "obras_hab": 0, "transf_hab": 0, "total_hab": 0})
obra_publica_provincias = obra_publica_provincias.sort_values("total_hab", ascending=False).reset_index(drop=True)
_op_s = obra_publica_serie.set_index("anio")
_op_o = inv_[(inv_.anio == OP_ULT) & (inv_.k == "obras")]
_op_d = op_prov.assign(territorio=op_prov.codigo_indec.map(CORTO), periodo=op_prov.anio.astype(str), valor=op_prov.total_hab)
agregar(_op_d[["codigo_indec", "territorio", "periodo", "valor"]], "obra_publica_nacion_por_habitante", f"pesos de {OP_ULT} por habitante",
        "Presupuesto Abierto, Secretaría de Hacienda (crédito devengado)")
OP_RES = {
    "op_ult": OP_ULT, "op_desde": int(obra_publica_serie.anio.min()),
    "op_total": r1(_op_s.total[OP_ULT]), "op_obras": r1(_op_s.obras[OP_ULT]), "op_transf": r1(_op_s.transf[OP_ULT]), "op_ant": r1(_op_s.total[OP_ULT - 1]),
    "op_sin_pct": r1(_op_s.obras_sin_provincia[OP_ULT] / _op_s.obras[OP_ULT] * 100),
    "op_hab_pais": round(float(_op_u.total.sum() * 1e6 / _op_u.pob.sum())),
    "op_top": [obra_publica_provincias.iloc[0].territorio, int(obra_publica_provincias.iloc[0].total_hab)],
    "op_bajo": [obra_publica_provincias.iloc[-1].territorio, int(obra_publica_provincias.iloc[-1].total_hab)],
    "op_max_anio": int(_op_s.total.idxmax()), "op_max": r1(_op_s.total.max()),
    "op_min_anio": int(_op_s.total.idxmin()), "op_min": r1(_op_s.total.min()),
    "op_vialidad_pct": r1(_op_o[_op_o.organismo.str.contains("Vialidad", case=False)].real.sum() / _op_o.real.sum() * 100),
}
obra_publica_serie = obra_publica_serie.round(1)

# ---------------------------------------------------------------- permisos de edificación (INDEC) y créditos hipotecarios UVA (BCRA), etapa 20
# Permisos: superficie cubierta autorizada para construcciones nuevas y ampliaciones en la nómina vigente de municipios del INDEC, desde
# 2021 (las nóminas anteriores son otras muestras y no se unen). Sin serie desestacionalizada: se compara con el mismo mes del año
# anterior, con los mismos meses y los últimos doce meses contra los doce anteriores.
per_ = pd.read_csv(CRUDO / "indec_permisos.csv")
_per_u = per_.iloc[-1]
_per_ant = per_[per_.periodo == f"{int(_per_u.periodo[:4]) - 1}{_per_u.periodo[4:]}"]
per_["m2_12m"] = per_.superficie_m2.rolling(12).mean()  # promedio de doce meses
permisos_mensual = per_[["periodo", "superficie_m2", "m2_12m", "permisos"]].round({"m2_12m": 0})
_mes_per = lambda p: f"{MES[int(p[5:7]) - 1]} de {p[:4]}"
PER_RES = {
    "per_mes": _mes_per(_per_u.periodo), "per_desde": int(per_.periodo.min()[:4]), "per_municipios": int(_per_u.municipios),
    "per_m2": int(_per_u.superficie_m2), "per_permisos": int(_per_u.permisos),
    "per_var": r1((_per_u.superficie_m2 / _per_ant.superficie_m2.iloc[0] - 1) * 100) if len(_per_ant) else None,
    "per_ytd": en_lo_que_va(per_.periodo + "-01", per_.superficie_m2),
    "per_12m": r1(per_.superficie_m2.iloc[-12:].sum() / 1e6), "per_12m_var": r1((per_.superficie_m2.iloc[-12:].sum() / per_.superficie_m2.iloc[-24:-12].sum() - 1) * 100),
}
# Créditos hipotecarios UVA acordados cada mes con el sector privado, en pesos del último mes con el IPC nacional del INDEC (que empieza
# en diciembre de 2016: la serie va desde enero de 2017). En miles de millones de pesos.
hip_ = pd.read_csv(CRUDO / "bcra_hipotecas_uva.csv")
_hip_ipc = _ipc_ng  # el IPC del INDEC por mes ("2026-08"), el mismo de la sección Economía y precios
hip_ = hip_[(hip_.periodo >= "2017-01") & hip_.periodo.isin(_hip_ipc.index)].reset_index(drop=True)
HIP_UM = hip_.periodo.max()
hip_["miles_millones"] = hip_.monto_miles / 1e6 * _hip_ipc[HIP_UM] / hip_.periodo.map(_hip_ipc)
_hip_u, _hip_max = hip_.iloc[-1], hip_.loc[hip_.miles_millones.idxmax()]
_hip_ant = hip_[hip_.periodo == f"{int(HIP_UM[:4]) - 1}{HIP_UM[4:]}"]
_hip_a = hip_.groupby(hip_.periodo.str[:4].astype(int)).agg(m=("miles_millones", "sum"), n=("miles_millones", "size"))
_hip_a = _hip_a[_hip_a.n == 12].m
hipotecas_mensual = hip_[["periodo", "miles_millones", "tasa"]].round({"miles_millones": 1, "tasa": 2})
HIP_RES = {
    "hip_mes": _mes_per(HIP_UM), "hip_desde": int(hip_.periodo.min()[:4]), "hip_ult": r1(_hip_u.miles_millones), "hip_tasa": r1(_hip_u.tasa),
    "hip_var": r1((_hip_u.miles_millones / _hip_ant.miles_millones.iloc[0] - 1) * 100) if len(_hip_ant) and _hip_ant.miles_millones.iloc[0] > 0 else None,
    "hip_max": r1(_hip_max.miles_millones), "hip_max_mes": _mes_per(_hip_max.periodo),
    "hip_ytd": en_lo_que_va(hip_.periodo + "-01", hip_.miles_millones),
    "hip_anio": int(_hip_a.index.max()), "hip_anual": r1(_hip_a.iloc[-1]),
    "hip_anual_max_anio": int(_hip_a.idxmax()), "hip_anual_max": r1(_hip_a.max()),
    "hip_anual_min_anio": int(_hip_a.idxmin()), "hip_anual_min": r1(_hip_a.min()),
}

# Subsidios económicos a la energía (etapa 21): la serie mensual del Informe Mensual de Ingresos y Gastos del Sector Público Nacional no
# Financiero de la Secretaría de Hacienda (base caja, millones de pesos), desde 2016. Por año, en pesos del último año completo con el
# deflactor del PBI, como las transferencias, y como porcentaje del PBI a precios corrientes del INDEC (el promedio de sus cuatro
# trimestres, que vienen en valor anual). Lo que va del año, en pesos del último mes con el IPC nacional. Se usa la serie oficial tal cual:
# el sitio no arma su propia definición de subsidio.
sub_ = pd.read_csv(CRUDO / "subsidios_energia.csv").dropna()
sub_["periodo"] = sub_.indice_tiempo.str[:7]
sub_["anio"] = sub_.periodo.str[:4].astype(int)
_sub_n = sub_.groupby("anio").periodo.nunique()
SUB_ULT = int(min(_sub_n[_sub_n == 12].index.max(), defl.index.max()))
_pib_ = pd.read_csv(CRUDO / "pib_corriente.csv").dropna().rename(columns={"oferta_global_pib": "pib"})
_pib_["anio"] = _pib_.indice_tiempo.str[:4].astype(int)
_pib_a = _pib_.groupby("anio").pib.agg(["mean", "size"])
_pib_a = _pib_a[_pib_a["size"] == 4]["mean"]  # millones de pesos de cada año completo
_sub_a = sub_[sub_.anio <= SUB_ULT].groupby("anio").energia.sum()
subsidios_energia = pd.DataFrame({"anio": _sub_a.index, "millones_corrientes": _sub_a.values,
                                  "miles_millones_reales": (_sub_a * defl[SUB_ULT] / _sub_a.index.map(defl) / 1000).values,
                                  "pct_pbi": (_sub_a / _sub_a.index.map(_pib_a) * 100).values}).round(4)
_sub_r = subsidios_energia.set_index("anio")
_sub_p = _sub_r.pct_pbi.dropna()
assert len(_sub_p) >= 5, "faltan años con el PBI para los subsidios a la energía"
# lo que va del año en pesos del último mes con IPC, contra los mismos meses del año anterior
_sm = sub_[sub_.periodo.isin(_hip_ipc.index)]
_sm_ult = _sm.periodo.max()
_sub_ytd = en_lo_que_va(_sm.periodo + "-01", _sm.energia * _hip_ipc[_sm_ult] / _sm.periodo.map(_hip_ipc))
SUB_RES = {
    "sub_ini": int(_sub_a.index.min()), "sub_ult": SUB_ULT, "sub_ult_real": float(_sub_r.miles_millones_reales[SUB_ULT]),
    "sub_ult_millones": float(_sub_a[SUB_ULT]), "sub_mes": _mes_per(sub_.periodo.max()),
    "sub_pbi_anio": int(_sub_p.index.max()), "sub_pbi": float(_sub_p.iloc[-1]),
    "sub_pbi_max_anio": int(_sub_p.idxmax()), "sub_pbi_max": float(_sub_p.max()), "sub_pbi_min_anio": int(_sub_p.idxmin()), "sub_pbi_min": float(_sub_p.min()),
    "sub_real_max_anio": int(_sub_r.miles_millones_reales.idxmax()), "sub_real_max": float(_sub_r.miles_millones_reales.max()),
    "sub_real_min_anio": int(_sub_r.miles_millones_reales.idxmin()), "sub_real_min": float(_sub_r.miles_millones_reales.min()),
    "sub_ytd": {**_sub_ytd, "millones": float(sub_[(sub_.anio == _sub_ytd["anio"]) & (sub_.periodo <= _sm_ult)].energia.sum())} if _sub_ytd["anio"] > SUB_ULT else None,
}
agregar(subsidios_energia.rename(columns={"anio": "periodo", "pct_pbi": "valor"}).dropna(subset=["valor"]).assign(codigo_indec="00", territorio="Argentina"),
        "subsidios_economicos_energia_pct_pbi", "% del PBI", "Secretaria de Hacienda (IMIG) e INDEC")

# Precios de los combustibles en el surtidor (etapa 21): la mediana de los precios que las estaciones de servicio declaran cada mes a la
# Secretaría de Energía (Resolución 1104/2004), nafta súper y gasoil grado 2, por provincia y del país, desde enero de 2024 (el resumen lo
# arma 01_descargar.py). Las estaciones declaran con demora: el último mes que se usa es el más reciente en el que declararon al menos el
# 95% de las estaciones del país y el 80% de las de cada provincia, contra la mediana de sus doce meses anteriores. La serie mes a mes va
# en pesos del último mes con el IPC nacional.
cb_ = pd.read_csv(CRUDO / "se_precios_combustibles.csv")
cb_["codigo_indec"] = cb_.provincia.map(lambda t: "00" if t == "TOTAL DEL PAIS" else codigo(t))
assert cb_.codigo_indec.notna().all(), f"provincias sin código en los precios de los combustibles: {cb_[cb_.codigo_indec.isna()].provincia.unique()}"
_cb_n = cb_[cb_.producto.eq("nafta")].pivot_table(index="periodo", columns="codigo_indec", values="estaciones").sort_index()
_cb_ref = _cb_n.rolling(12, min_periods=12).median().shift(1)
_cb_ok = (_cb_n["00"] >= .95 * _cb_ref["00"]) & (_cb_n.drop(columns="00") >= .8 * _cb_ref.drop(columns="00")).all(axis=1)
CB_ULT = _cb_ok[_cb_ok].index.max()
assert pd.Period(CB_ULT, "M") >= pd.Period(cb_.periodo.max(), "M") - 4, "los precios de los combustibles no tienen un mes completo reciente"
assert CB_ULT in _hip_ipc.index, "falta el IPC del último mes de los precios de los combustibles"
cb_ = cb_[cb_.periodo <= CB_ULT]
_cbp = cb_.pivot_table(index=["periodo", "codigo_indec"], columns="producto", values="mediana").reset_index()
_cbe = cb_.pivot_table(index=["periodo", "codigo_indec"], columns="producto", values="estaciones").reset_index()
for _cb_p in ("nafta", "gasoil"):
    _cbp[_cb_p + "_real"] = _cbp[_cb_p] * _hip_ipc[CB_ULT] / _cbp.periodo.map(_hip_ipc)
combustibles_mensual = _cbp[["periodo", "codigo_indec", "nafta", "gasoil", "nafta_real", "gasoil_real"]].round(2)
CB_ANT = str(pd.Period(CB_ULT, "M") - 12)
_cbu = _cbp[_cbp.periodo == CB_ULT].set_index("codigo_indec")
_cba = _cbp[_cbp.periodo == CB_ANT].set_index("codigo_indec")
_cbeu = _cbe[_cbe.periodo == CB_ULT].set_index("codigo_indec")
_cb24 = [c for c in _cbu.index if c != "00"]
assert len(_cb24) == 24, "faltan provincias en los precios de los combustibles"
combustibles_provincias = pd.DataFrame({
    "codigo_indec": _cb24, "territorio": [CORTO[c] for c in _cb24], "nafta": _cbu.nafta[_cb24].values, "gasoil": _cbu.gasoil[_cb24].values,
    "nafta_estaciones": _cbeu.nafta[_cb24].astype(int).values, "gasoil_estaciones": _cbeu.gasoil[_cb24].astype(int).values,
    "nafta_antes": _cba.nafta.reindex(_cb24).values, "gasoil_antes": _cba.gasoil.reindex(_cb24).values}).round(2).sort_values("nafta", ascending=False)


def _cb_ext(p):  # el país, la provincia más cara y la más barata, el cambio en doce meses y la serie en pesos del último mes
    s = combustibles_provincias.sort_values(p)
    serie = combustibles_mensual[combustibles_mensual.codigo_indec == "00"].set_index("periodo")[p + "_real"]
    return {p: float(_cbu.loc["00", p]), p + "_alto": [s.iloc[-1].territorio, float(s.iloc[-1][p])], p + "_bajo": [s.iloc[0].territorio, float(s.iloc[0][p])],
            p + "_var": r1((_cbu.loc["00", p] / _cba.loc["00", p] - 1) * 100), p + "_var_real": r1((_cbu.loc["00", p + "_real"] / _cba.loc["00", p + "_real"] - 1) * 100),
            p + "_ini_real": float(serie.iloc[0]), p + "_max_real": float(serie.max()), p + "_max_real_mes": _mes_per(serie.idxmax())}


CB_RES = {"mes": _mes_per(CB_ULT), "periodo": CB_ULT, "mes_antes": _mes_per(CB_ANT), "ini": _mes_per(cb_.periodo.min()),
          "anio_ini": int(cb_.periodo.min()[:4]), "anio_ult": int(CB_ULT[:4]), "estaciones": int(_cbeu.loc["00", "nafta"]), **_cb_ext("nafta"), **_cb_ext("gasoil")}
# La serie larga (etapa 22): la mediana del país de cada mes desde diciembre de 2004, con los archivos anuales que resumió una sola vez
# scripts/combustibles_historia.py (datos/manual/combustibles_2004_2023.csv), unida con la de 01_descargar.py (en los meses repetidos manda
# la de 01). Por año, el promedio de las medianas de los doce meses, del país y de cada provincia, en pesos del último año con deflactor del
# PBI (TR_ULT), como las transferencias: el índice de precios al consumidor del INDEC para todo el país empieza en diciembre de 2016. Solo
# años completos.
_cbh = pd.read_csv(RAIZ / "datos" / "manual" / "combustibles_2004_2023.csv")
_cbl = pd.concat([pd.read_csv(CRUDO / "se_precios_combustibles.csv"), _cbh]).drop_duplicates(["periodo", "producto", "provincia"])
_cbl = _cbl[_cbl.periodo <= CB_ULT]
assert _cbl[_cbl.provincia.eq("TOTAL DEL PAIS")].groupby("producto").periodo.nunique().min() ==     (pd.Period(CB_ULT, "M") - pd.Period("2004-12", "M")).n + 1, "faltan meses en la serie larga de los precios de los combustibles"
_cba_ = _cbl.assign(anio=_cbl.periodo.str[:4].astype(int), codigo_indec=_cbl.provincia.map(lambda t: "00" if t == "TOTAL DEL PAIS" else codigo(t)))
assert _cba_.codigo_indec.notna().all(), "provincias sin código en la serie larga de los combustibles"
_cba_ = _cba_.groupby(["anio", "codigo_indec", "producto"]).mediana.agg(["mean", "count"]).unstack()
_cba_ = _cba_[(_cba_["count"] == 12).all(axis=1)]["mean"].reset_index()
combustibles_anual = _cba_[_cba_.anio <= TR_ULT][["anio", "codigo_indec", "nafta", "gasoil"]].copy()
for _cb_p in ("nafta", "gasoil"):
    combustibles_anual[_cb_p + "_real"] = combustibles_anual[_cb_p] * defl[TR_ULT] / combustibles_anual.anio.map(defl)
combustibles_anual = combustibles_anual.round(4)
_cba_p = combustibles_anual[combustibles_anual.codigo_indec == "00"]
assert combustibles_anual.notna().all().all() and _cba_p.anio.max() == TR_ULT and _cba_p.anio.diff().dropna().eq(1).all(),     "la serie anual de los combustibles tiene huecos o no llega al último año con deflactor"


def _cb_anual(p):  # el último año, el primero y el más caro y el más barato, en pesos del último año
    s = _cba_p.set_index("anio")[p + "_real"]
    return {p + "_anual": float(_cba_p[p].iloc[-1]), p + "_anual_real_ini": float(s.iloc[0]),
            p + "_anual_max_anio": int(s.idxmax()), p + "_anual_max": float(s.max()), p + "_anual_min_anio": int(s.idxmin()), p + "_anual_min": float(s.min())}


CB_RES.update({"anual_ini": int(_cba_p.anio.min()), "anual_ult": int(_cba_p.anio.max()), **_cb_anual("nafta"), **_cb_anual("gasoil")})
# Consumo eléctrico de los hogares por provincia (etapa 21): la demanda residencial que los distribuidores declaran al mercado eléctrico
# mayorista (CAMMESA), por mes y provincia, desde 2014, por habitante: con las proyecciones del INDEC desde 2022 y con la población
# implícita en las tasas del SNIC antes, como las otras series por provincia. CAMMESA registra a Edenor y Edesur en la provincia de
# Buenos Aires, así que la Ciudad y la provincia van juntas (código EL_BA), y no informa Tierra del Fuego: el país es la suma de las otras
# jurisdicciones, sobre su población. Los últimos meses son provisorios. La parte residencial es la de las tres categorías de tarifa.
el_ = pd.read_csv(CRUDO / "cammesa_demanda_provincias.csv")
# desde el archivo de noviembre de 2026, CAMMESA trae dos grandes usuarios industriales sin provincia ("(en blanco)": una cementera de
# Olavarría en febrero y una cervecería de Zárate en mayo de 2026, 0,04% y 0,005% de la demanda de su mes). Se dejan afuera, y se controla que
# sigan siendo poco y que ninguno sea residencial, la parte que miden las fichas
_el_sin = el_.provincia.astype(str).str.strip().eq("(en blanco)")
_el_sinp = el_[_el_sin].groupby("mes").mwh.sum() / el_.groupby("mes").mwh.sum().reindex(el_[_el_sin].mes.unique())
assert (_el_sinp < .005).all() and not el_[_el_sin].categoria.eq("Residencial").any(), \
    f"la demanda de CAMMESA sin provincia ya no es poca o tiene residencial: {_el_sinp.round(4).to_dict()}"
el_ = el_[~_el_sin]
EL_BA = "02-06"
el_["codigo_indec"] = el_.provincia.map(lambda t: EL_BA if norm(t) == "buenos aires" else "86" if norm(t).startswith("sgo") else codigo(t))
assert el_.codigo_indec.notna().all(), f"provincias sin código en la demanda de CAMMESA: {el_[el_.codigo_indec.isna()].provincia.unique()}"
assert "94" not in set(el_.codigo_indec) and "02" not in set(el_.codigo_indec), "CAMMESA empezó a separar la Ciudad o a informar Tierra del Fuego: revisar"
el_["anio"] = el_.mes.str[:4].astype(int)
_el_meses = el_.groupby("anio").mes.nunique()
EL_ULT, EL_INI = int(_el_meses[_el_meses == 12].index.max()), int(el_.anio.min())
_el_pr = proy.groupby(["codigo_indec", "anio"]).pob.sum()  # proy y no _pr: _pr se vuelve a usar más arriba, en las exportaciones


def _el_pob(c, a):  # población del año: proyecciones del INDEC desde 2022 y la implícita en las tasas del SNIC antes
    return sum(float(_el_pr[(x, a)]) if a >= 2022 else float(POB_T[(x, a)]) for x in c.split("-"))


def _el_por_hab(d, clave):  # suma la demanda residencial por año o por mes, le agrega el país y la divide por la población del año
    d = d.groupby(["codigo_indec", clave]).mwh.sum().reset_index()
    if clave != "anio":
        d["anio"] = d[clave].str[:4].astype(int)
    d["pob"] = [_el_pob(c, a) for c, a in zip(d.codigo_indec, d.anio)]
    pais = d.groupby([clave] if clave == "anio" else [clave, "anio"])[["mwh", "pob"]].sum().reset_index().assign(codigo_indec="00")
    d = pd.concat([d, pais])
    return d.assign(kwh_hab=d.mwh * 1000 / d.pob)


_el_res = el_[el_.categoria == "Residencial"]
_el_a = _el_por_hab(_el_res[_el_res.anio <= EL_ULT], "anio")
_el_m = _el_por_hab(_el_res[_el_res.anio >= EL_ULT - 4], "mes")
EL_NOM = lambda c: "Todo el país" if c == "00" else "CABA y Buenos Aires" if c == EL_BA else CORTO[c]
electricidad_serie = _el_a[["anio", "codigo_indec", "kwh_hab"]].round(4).sort_values(["codigo_indec", "anio"])
electricidad_mensual = _el_m.rename(columns={"mes": "periodo"})[["periodo", "codigo_indec", "kwh_hab"]].round(4).sort_values(["codigo_indec", "periodo"])
_elu = _el_a[_el_a.anio == EL_ULT].set_index("codigo_indec")
_el10 = _el_a[_el_a.anio == EL_ULT - 10].set_index("codigo_indec")
_el_tot = el_[el_.anio == EL_ULT].groupby("codigo_indec").mwh.sum()
_el_cod = [c for c in _elu.index if c != "00"]
electricidad_provincias = pd.DataFrame({
    "codigo_indec": _el_cod, "territorio": [EL_NOM(c) for c in _el_cod], "kwh_hab": _elu.kwh_hab[_el_cod].values, "gwh": (_elu.mwh[_el_cod] / 1000).values,
    "pct_residencial": (_elu.mwh[_el_cod] / _el_tot[_el_cod] * 100).values, "kwh_hab_antes": _el10.kwh_hab.reindex(_el_cod).values,
}).round(4).sort_values("kwh_hab", ascending=False)
# el mes de más y de menos consumo de los hogares del país, en promedio de los tres últimos años completos
_el_est = _el_m[(_el_m.codigo_indec == "00") & _el_m.anio.between(EL_ULT - 2, EL_ULT)]
_el_cal = _el_est.groupby(_el_est.mes.str[5:7].astype(int)).kwh_hab.mean()
_elp, _elr = electricidad_provincias.sort_values("kwh_hab"), electricidad_provincias.sort_values("pct_residencial")
_el_s = _el_a[_el_a.codigo_indec == "00"].set_index("anio").kwh_hab
ELEC_RES = {
    "el_ini": EL_INI, "el_ult": EL_ULT, "el_hasta": _mes_per(el_.mes.max()), "el_pais": float(_el_s[EL_ULT]), "el_pais_ini": float(_el_s[EL_INI]),
    "el_max_anio": int(_el_s.idxmax()), "el_max": float(_el_s.max()), "el_min_anio": int(_el_s.idxmin()), "el_min": float(_el_s.min()),
    "el_top": [_elp.iloc[-1].territorio, float(_elp.iloc[-1].kwh_hab)], "el_bajo": [_elp.iloc[0].territorio, float(_elp.iloc[0].kwh_hab)],
    "el_res_top": [_elr.iloc[-1].territorio, r1(_elr.iloc[-1].pct_residencial)], "el_res_bajo": [_elr.iloc[0].territorio, r1(_elr.iloc[0].pct_residencial)],
    "el_est_desde": EL_ULT - 2, "el_mes_max": MES[int(_el_cal.idxmax()) - 1], "el_mes_max_kwh": float(_el_cal.max()),
    "el_mes_min": MES[int(_el_cal.idxmin()) - 1], "el_mes_min_kwh": float(_el_cal.min()),
}
# Demanda eléctrica de comercios e industrias por provincia (etapa 23): las otras dos categorías de tarifa del mismo archivo de CAMMESA, por
# habitante como la de los hogares. "Comercial" reúne a los usuarios no residenciales de las distribuidoras de menos de 300 kW (comercios,
# servicios, pequeñas industrias, clubes) y el alumbrado público, e "Industrial/Comercial Grande", a las demandas de 300 kW o más: las que
# abastecen las distribuidoras (GUDI) y los grandes usuarios que compran en el mercado mayorista (GUMA y GUME), que CAMMESA registra en la
# provincia donde consumen. La Ciudad y la provincia de Buenos Aires van juntas y no hay datos de Tierra del Fuego, como en los hogares.
_els_cat = {"Residencial": "res", "Comercial": "com", "Industrial/Comercial Grande": "ind"}
assert set(el_.categoria) == set(_els_cat), f"CAMMESA cambió las categorías de tarifa: {sorted(set(el_.categoria))}"
_els_a = {k: _el_por_hab(el_[(el_.categoria == c) & (el_.anio <= EL_ULT)], "anio") for c, k in _els_cat.items()}
_els_u = pd.DataFrame({k: v[v.anio == EL_ULT].set_index("codigo_indec").kwh_hab for k, v in _els_a.items()})
_els_g = pd.DataFrame({k: v[v.anio == EL_ULT].set_index("codigo_indec").mwh / 1000 for k, v in _els_a.items()})
electricidad_sectores = pd.DataFrame({"codigo_indec": _els_u.index, "territorio": [EL_NOM(c) for c in _els_u.index]})
for _els_k in ("res", "com", "ind"):
    electricidad_sectores["kwh_hab_" + _els_k] = _els_u[_els_k].values
    electricidad_sectores["pct_" + _els_k] = (_els_g[_els_k] / _els_g.sum(axis=1) * 100).values
electricidad_sectores["gwh"] = _els_g.sum(axis=1).values
electricidad_sectores = electricidad_sectores.round(4).sort_values("kwh_hab_ind", ascending=False)
assert len(electricidad_sectores) == 23 and electricidad_sectores.notna().all().all(), "faltan provincias en la demanda por categoría de CAMMESA"
# la demanda de cada categoría en el país por año, en GWh (el texto compara el primer año con el último)
electricidad_sectores_serie = pd.DataFrame({"anio": sorted(_els_a["res"].anio.unique())})
for _els_k, _els_v in _els_a.items():
    electricidad_sectores_serie["gwh_" + _els_k] = electricidad_sectores_serie.anio.map(_els_v[_els_v.codigo_indec == "00"].set_index("anio").mwh / 1000)
electricidad_sectores_serie = electricidad_sectores_serie.round(4)
_els_p = electricidad_sectores[electricidad_sectores.codigo_indec != "00"]
_els_0 = electricidad_sectores.set_index("codigo_indec").loc["00"]
_els_s = electricidad_sectores_serie.set_index("anio")
_els_x = lambda d, k: [d.iloc[0].territorio, float(d.iloc[0][k])]  # territorio y valor de la primera fila
ELS_RES = {
    "els_ind": float(_els_0.kwh_hab_ind), "els_com": float(_els_0.kwh_hab_com),
    "els_pct": {k: r1(float(_els_0["pct_" + k])) for k in ("res", "com", "ind")},
    "els_ind_top": _els_x(_els_p.sort_values("kwh_hab_ind", ascending=False), "kwh_hab_ind"),
    "els_ind_bajo": _els_x(_els_p.sort_values("kwh_hab_ind"), "kwh_hab_ind"),
    "els_com_top": _els_x(_els_p.sort_values("kwh_hab_com", ascending=False), "kwh_hab_com"),
    "els_com_bajo": _els_x(_els_p.sort_values("kwh_hab_com"), "kwh_hab_com"),
    "els_pct_ind_top": [_els_p.sort_values("pct_ind").iloc[-1].territorio, r1(float(_els_p.pct_ind.max()))],
    "els_pct_ind_bajo": [_els_p.sort_values("pct_ind").iloc[0].territorio, r1(float(_els_p.pct_ind.min()))],
    "els_gwh_ini": {k: float(_els_s["gwh_" + k].iloc[0]) for k in ("res", "com", "ind")},
    "els_gwh_ult": {k: float(_els_s["gwh_" + k].iloc[-1]) for k in ("res", "com", "ind")},
}
for _els_k, _els_var in (("com", "electricidad_comercial_por_habitante"), ("ind", "electricidad_industrial_por_habitante")):
    _els_t = _els_a[_els_k][_els_a[_els_k].codigo_indec != EL_BA]
    agregar(_els_t.assign(territorio=_els_t.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]), periodo=_els_t.anio.astype(str), valor=_els_t.kwh_hab)[
        ["codigo_indec", "territorio", "periodo", "valor"]], _els_var, "kWh por habitante por año", "CAMMESA, demanda mensual por provincia y tipo de usuario")
_el_tl = _el_a[_el_a.codigo_indec != EL_BA]
agregar(_el_tl.assign(territorio=_el_tl.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]), periodo=_el_tl.anio.astype(str), valor=_el_tl.kwh_hab)[
    ["codigo_indec", "territorio", "periodo", "valor"]], "electricidad_residencial_por_habitante", "kWh por habitante por año", "CAMMESA, demanda mensual por provincia y tipo de usuario")
_el_tp = _el_a[_el_a.codigo_indec == "00"]
agregar(_el_tp.assign(territorio="Argentina", periodo=_el_tp.anio.astype(str), valor=_el_tp.mwh / 1000)[["codigo_indec", "territorio", "periodo", "valor"]],
        "electricidad_residencial_gwh", "GWh por año", "CAMMESA, demanda mensual por provincia y tipo de usuario")

_cbh = _cbh[_cbh.periodo < combustibles_mensual.periodo.min()]
_cbh = _cbh.assign(codigo_indec=_cbh.provincia.map(lambda t: "00" if t == "TOTAL DEL PAIS" else codigo(t)))
assert _cbh.codigo_indec.notna().all(), "provincias sin código en la serie larga de los combustibles"
_cbh = _cbh.pivot_table(index=["periodo", "codigo_indec"], columns="producto", values="mediana").reset_index()
for _cb_p, _cb_var in (("nafta", "precio_nafta_super_surtidor"), ("gasoil", "precio_gasoil_grado_2_surtidor")):
    _cb_d = pd.concat([_cbh, combustibles_mensual]).rename(columns={_cb_p: "valor"})
    agregar(_cb_d.assign(territorio=_cb_d.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]))[["codigo_indec", "territorio", "periodo", "valor"]],
            _cb_var, "pesos por litro, mediana de las estaciones", "Secretaria de Energia, precios en estaciones de servicio (Res. 1104/2004)")

# ---------------------------------------------------------------- artículo: el dólar, la inversión y la construcción (etapa 22)
# Por trimestre desde 2004: el índice de tipo de cambio real multilateral del BCRA (promedio de los tres meses), el tipo de cambio de
# referencia (Comunicación "A" 3500, promedio de los tres meses), la inversión bruta interna fija en pesos de 2004 (total, construcción y
# equipo durable de producción importado y nacional) y el precio implícito de la construcción (la construcción a precios corrientes sobre
# la de pesos de 2004), pasado a dólares con el tipo de cambio de referencia. Los dos índices van con el promedio de toda la serie = 100.
# Las variaciones son contra el mismo trimestre del año anterior, porque la inversión tiene estacionalidad, y la construcción del año
# siguiente es la variación de los cuatro trimestres que siguen. Las compras netas de billetes y divisas del sector privado no financiero
# (personas y empresas) del balance cambiario del BCRA van por año. Las correlaciones son de Spearman (sobre rangos), como en los
# artículos de cruces, y los tercios se arman con los trimestres que tienen los dos datos. Sin años escritos a mano: todo sale de los datos.
_dq = lambda s: pd.to_datetime(s).dt.to_period("Q")
_TRI = ["primer", "segundo", "tercer", "cuarto"]
_tri = lambda q: f"{_TRI[q.quarter - 1]} trimestre de {q.year}"
di_ = pd.read_csv(CRUDO / "inversion_trimestral.csv")
assert list(di_.columns) == ["indice_tiempo", "4.2_DGIT_2004_T_25", "4.2_DGIC_2004_T_32", "4.2_DGIEDPI_2004_T_55", "4.2_DGIEDPN_2004_T_54",
                             "4.4_DGIC_2004_T_32"], "cambiaron las columnas de la inversión trimestral"
di_.columns = ["t", "inversion_total", "construccion", "equipo_importado", "equipo_nacional", "construccion_corriente"]
di_ = di_.assign(q=_dq(di_.t)).set_index("q").drop(columns="t")
_di_tcr = pd.read_csv(CRUDO / "bcra_itcrm.csv")
_di_a35 = pd.read_csv(CRUDO / "tipo_cambio_a3500.csv")


def _di_trim(d, fecha, col):  # promedio de cada trimestre, solo con sus tres meses
    t = d.assign(q=_dq(d[fecha])).groupby("q")[col].agg(["mean", "size"])
    return t[t["size"] == 3]["mean"].rename(col)


_di_x, _di_y, _di_i = _di_trim(_di_tcr, "mes", "itcrm"), _di_trim(_di_a35, "indice_tiempo", "tipo_cambio_a3500"), di_.dropna()
di_ = _di_i.join(_di_x, how="inner").join(_di_y, how="inner").dropna()
# Si a una de las tres series le falta un trimestre en el medio, el trimestre queda vacío (así las variaciones contra el mismo trimestre del año
# anterior siguen comparando lo mismo) y el aviso dice cuál falta y en qué serie. Hasta el 11 de octubre de 2026 el armado se frenaba entero:
# ese día la actualización se cortó acá sin decir por qué, y con ella todas las demás fuentes
_di_todos = pd.period_range(di_.index.min(), di_.index.max(), freq="Q")
_di_falta = _di_todos.difference(di_.index)
if len(_di_falta):
    print("aviso: al artículo del dólar le faltan trimestres:", "; ".join(
        f"{q} ({', '.join(n for n, s in (('inversión', _di_i), ('dólar real del BCRA', _di_x.dropna()), ('tipo de cambio A3500', _di_y.dropna())) if q not in s.index)})" for q in _di_falta))
    di_ = di_.reindex(_di_todos).rename_axis("q")
assert len(_di_falta) <= 4 and di_.itcrm.notna().sum() >= 60, f"faltan demasiados trimestres en el artículo del dólar: {list(map(str, _di_falta))}"
assert di_.index.max() >= pd.Period(HOY, "Q") - 6, "la inversión trimestral del INDEC no llega a un trimestre reciente"
di_["costo_usd"] = di_.construccion_corriente / di_.construccion / di_.tipo_cambio_a3500
di_["indice_dolar_real"] = di_.itcrm / di_.itcrm.mean() * 100
di_["indice_construccion_usd"] = di_.costo_usd / di_.costo_usd.mean() * 100
di_["pct_equipo_importado"] = di_.equipo_importado / di_.inversion_total * 100
for _di_c in ("itcrm", "inversion_total", "construccion", "equipo_importado", "equipo_nacional"):
    di_["var_" + _di_c] = (di_[_di_c] / di_[_di_c].shift(4) - 1) * 100
di_["construccion_anio_siguiente"] = (di_.construccion.shift(-4) / di_.construccion - 1) * 100
# compras netas de billetes y divisas (compras menos ventas) del sector privado no financiero, millones de dólares por mes
_di_f = pd.read_csv(CRUDO / "compras_dolares_privados.csv")
assert list(_di_f.columns) == ["indice_tiempo", "182.1_C_K_FINC_CINC_0_M_57", "182.1_C_K_FINC_CINC_NO_FINAN_0_M_56"], "cambiaron las columnas del balance cambiario"
_di_f.columns = ["t", "ventas", "compras"]
_di_f = _di_f.assign(anio=_di_f.t.str[:4].astype(int), mes=_di_f.t.str[5:7].astype(int), neto=_di_f.compras - _di_f.ventas)
_di_fq = _di_f.assign(q=_dq(_di_f.t)).groupby("q").neto.agg(["sum", "size"])
di_ = di_.join(_di_fq[_di_fq["size"] == 3]["sum"].rename("compras_netas_usd"))
_di_sp = lambda a, b, d=None: round(float((di_ if d is None else d)[[a, b]].dropna().rank().corr().iloc[0, 1]), 2) + 0.0  # sin "-0.0"
_di_n = lambda a, b: int(di_[[a, b]].dropna().shape[0])
dolar_inversion_trimestral = di_.reset_index().assign(periodo=lambda x: x.q.astype(str).str.replace("Q", "-T"), anio=lambda x: x.q.dt.year,
                                                     trimestre=lambda x: x.q.dt.quarter)[
    ["periodo", "anio", "trimestre", "itcrm", "tipo_cambio_a3500", "indice_dolar_real", "indice_construccion_usd", "inversion_total", "construccion",
     "equipo_importado", "equipo_nacional", "pct_equipo_importado", "var_itcrm", "var_inversion_total", "var_construccion", "var_equipo_importado",
     "var_equipo_nacional", "construccion_anio_siguiente", "compras_netas_usd"]].round(4)
# tercios: los trimestres de dólar real más barato, medio y más caro (con la parte importada de la inversión), y los de construcción más
# barata, media y más cara en dólares (con lo que cambió la construcción en el año siguiente)
_di_t1 = di_.assign(tercio=pd.qcut(di_.itcrm, 3, labels=False)).groupby("tercio").pct_equipo_importado.mean()
_di_s = di_.dropna(subset=["construccion_anio_siguiente"])
_di_s = _di_s.assign(tercio=pd.qcut(_di_s.indice_construccion_usd, 3, labels=False))
_di_t2 = _di_s.groupby("tercio").construccion_anio_siguiente.median()
_di_ult, _di_q0 = di_.iloc[-1], di_.index[0]
_di_fa = _di_f.groupby("anio").agg(millones_usd=("neto", "sum"), meses=("neto", "size"))
compras_dolares_anual = _di_fa[_di_fa.meses == 12].millones_usd.round(1).reset_index()
_di_fu = compras_dolares_anual.iloc[-1]
_di_fm = compras_dolares_anual.set_index("anio").millones_usd
_di_ya = int(_di_f.anio.max())
_di_ym = int(_di_f[_di_f.anio == _di_ya].mes.max())
DOL_RES = {
    "desde": _tri(_di_q0), "desde_anio": int(_di_q0.year), "ult": _tri(di_.index[-1]), "n": int(di_[["itcrm", "inversion_total"]].dropna().shape[0]),
    "itcrm_vs_prom": r1(float(_di_ult.indice_dolar_real) - 100), "itcrm_max": _tri(di_.itcrm.idxmax()), "itcrm_min": _tri(di_.itcrm.idxmin()),
    "costo_vs_prom": r1(float(_di_ult.indice_construccion_usd) - 100), "costo_max": _tri(di_.indice_construccion_usd.idxmax()),
    "costo_min": _tri(di_.indice_construccion_usd.idxmin()), "rs_espejo": _di_sp("itcrm", "indice_construccion_usd"),
    "imp_ult": float(_di_ult.pct_equipo_importado), "imp_dolar_caro": float(_di_t1[2]), "imp_dolar_barato": float(_di_t1[0]),
    "rs_imp": _di_sp("itcrm", "pct_equipo_importado"),
    "rs_var_total": _di_sp("var_itcrm", "var_inversion_total"), "rs_var_imp": _di_sp("var_itcrm", "var_equipo_importado"),
    "rs_var_nac": _di_sp("var_itcrm", "var_equipo_nacional"), "rs_var_cons": _di_sp("var_itcrm", "var_construccion"),
    "n_var": _di_n("var_itcrm", "var_inversion_total"),
    "rs_sig": _di_sp("indice_construccion_usd", "construccion_anio_siguiente"), "n_sig": len(_di_s),
    "sig_barato": float(_di_t2[0]), "sig_medio": float(_di_t2[1]), "sig_caro": float(_di_t2[2]),
    # cuántos de los trimestres de construcción más barata en dólares son de los seis primeros años de la serie
    "barato_primeros": int((_di_s[_di_s.tercio == 0].index.year < _di_q0.year + 6).sum()), "barato_n": int((_di_s.tercio == 0).sum()),
    "primeros_hasta": int(_di_q0.year + 5),
    # las mismas relaciones sin esos seis primeros años: muestran cuánto pesan en el resultado
    "rs_imp_sin": _di_sp("itcrm", "pct_equipo_importado", di_[di_.index.year > _di_q0.year + 5]),
    "rs_sig_sin": _di_sp("indice_construccion_usd", "construccion_anio_siguiente", di_[di_.index.year > _di_q0.year + 5]),
    "fae_anio": int(_di_fu.anio), "fae_ult": float(_di_fu.millones_usd), "fae_max_anio": int(_di_fm.idxmax()), "fae_max": float(_di_fm.max()),
    "fae_ini": int(compras_dolares_anual.anio.min()), "fae_neg": [int(a) for a in _di_fm[_di_fm < 0].index],
    "fae_ytd": {"anio": _di_ya, "mes": _di_ym, "millones": float(_di_f[_di_f.anio == _di_ya].neto.sum()),
                "ant": float(_di_f[(_di_f.anio == _di_ya - 1) & (_di_f.mes <= _di_ym)].neto.sum())} if _di_ya > int(_di_fu.anio) else None,
    "rs_fae": _di_sp("itcrm", "compras_netas_usd"),
}
# reescritura de los artículos (2 de noviembre de 2026): lo que necesitan los textos de las compras de dólares y de la inversión. Va en el
# resumen porque el texto de un artículo se arma antes de que lleguen sus tablas diferidas. Los años enteros con límites para comprar
# dólares al tipo de cambio oficial (rigieron de fines de 2011 a fines de 2015 y de septiembre de 2019 a abril de 2025) son hechos fijos
_di_lim = set(range(2012, 2016)) | set(range(2020, 2025))
_di_fl = compras_dolares_anual.assign(lim=compras_dolares_anual.anio.isin(_di_lim))
_di_tr = (_di_fl.lim != _di_fl.lim.shift()).cumsum()
_di_fo = _di_fm.sort_values(ascending=False)
_di_q = di_.dropna(subset=["compras_netas_usd"])
_di_qt = _di_q.dropna(subset=["itcrm"])
_di_qt = _di_qt.assign(tercio=pd.qcut(_di_qt.itcrm, 3, labels=False)).groupby("tercio").compras_netas_usd.median()
# la inversión de cada año completo, en pesos de 2004
_di_ik = ["inversion_total", "construccion", "equipo_importado", "equipo_nacional"]
_di_ia = di_[_di_ik].dropna()
_di_ia = _di_ia.groupby(_di_ia.index.year).agg(["sum", "size"])
_di_ia = pd.DataFrame({k: _di_ia[(k, "sum")] for k in _di_ik})[_di_ia[("inversion_total", "size")] == 4]
DOL_RES.update({
    "fae_top": [[int(a), float(v)] for a, v in _di_fo.head(5).items()],
    "fae_total": float(_di_fm.sum()), "fae_prom": float(_di_fm.mean()), "fae_n": int(len(_di_fm)),
    "fae_top5_pct": r1(float(_di_fo.head(5).sum() / _di_fm.sum() * 100)),
    "fae_tramos": [{"ini": int(g.anio.min()), "fin": int(g.anio.max()), "limites": bool(g.lim.iloc[0]), "prom": float(g.millones_usd.mean())}
                   for _, g in _di_fl.groupby(_di_tr)],
    "fae_con_prom": float(_di_fl[_di_fl.lim].millones_usd.mean()), "fae_con_n": int(_di_fl.lim.sum()),
    "fae_sin_prom": float(_di_fl[~_di_fl.lim].millones_usd.mean()), "fae_sin_n": int((~_di_fl.lim).sum()),
    "fae_con_pct": r1(float(_di_fl[_di_fl.lim].millones_usd.sum() / _di_fm.sum() * 100)),
    "fae_q_max": [_tri(_di_q.compras_netas_usd.idxmax()), float(_di_q.compras_netas_usd.max())],
    "fae_q_min": [_tri(_di_q.compras_netas_usd.idxmin()), float(_di_q.compras_netas_usd.min())],
    "fae_q_ult": [_tri(_di_q.index[-1]), float(_di_q.compras_netas_usd.iloc[-1])],
    "fae_q_neg": int((_di_q.compras_netas_usd < 0).sum()), "fae_q_n": int(len(_di_q)),
    "fae_tcr_barato": float(_di_qt[0]), "fae_tcr_caro": float(_di_qt[2]),
    "inv_ini": int(_di_ia.index.min()), "inv_ult": int(_di_ia.index.max()),
    "inv_var": r1(float(_di_ia.inversion_total.iloc[-1] / _di_ia.inversion_total.iloc[0] * 100 - 100)),
    "inv_max_anio": int(_di_ia.inversion_total.idxmax()), "inv_min_anio": int(_di_ia.inversion_total.idxmin()),
    "inv_ult_vs_max": r1(float(_di_ia.inversion_total.iloc[-1] / _di_ia.inversion_total.max() * 100 - 100)),
    "inv_pct": {k: [r1(float(_di_ia[k].iloc[0] / _di_ia.inversion_total.iloc[0] * 100)), r1(float(_di_ia[k].iloc[-1] / _di_ia.inversion_total.iloc[-1] * 100))]
                for k in _di_ik[1:]},
})
agregar(_di_tcr[_di_tcr.mes >= "2004-01"].rename(columns={"mes": "periodo", "itcrm": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "tipo_cambio_real_multilateral", "indice, 17 de diciembre de 2015 = 100", "BCRA, indice de tipo de cambio real multilateral")
agregar(compras_dolares_anual.rename(columns={"anio": "periodo", "millones_usd": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "compras_netas_billetes_divisas_sector_privado", "millones de dolares", "BCRA, balance cambiario")

# ---------------------------------------------------------------- salarios de los asalariados registrados privados por provincia (etapa 23)
# Remuneración promedio por todo concepto de los asalariados registrados del sector privado (OEDE, Secretaría de Trabajo, en base al SIPA),
# por mes y provincia, en pesos corrientes y por puesto (cada relación entre una empresa y un trabajador). Cada puesto se cuenta en la
# provincia donde el trabajador está declarado. Junio y diciembre incluyen el aguinaldo: la comparación entre provincias usa el último mes
# sin aguinaldo, y la serie en pesos de igual valor (IPC nacional del INDEC, desde enero de 2017) deja afuera esos dos meses. La provincia
# de Buenos Aires viene partida en los partidos del Gran Buenos Aires y el resto: se une con el empleo registrado de cada parte en el
# trimestre (OEDE, o el último trimestre publicado). Los dos últimos años son provisorios.
sal_ = pd.read_csv(CRUDO / "oede_remuneraciones_provincias.csv")
_sal_w = sal_.pivot_table(index="mes", columns="zona", values="remuneracion")
assert len(_sal_w.columns) == 26, "cambiaron las zonas del boletín de remuneraciones del OEDE"
_sal_e = pd.read_csv(CRUDO / "oede_empleo_ramas.csv")
_sal_e = _sal_e[_sal_e.rama == "total"].assign(q=lambda x: x.anio.astype(str) + "Q" + x.trimestre.astype(str)).pivot_table(index="q", columns="hoja", values="valor")
_sal_q = pd.Series(pd.PeriodIndex(_sal_w.index, freq="M").asfreq("Q").astype(str), index=_sal_w.index)
_sal_q = _sal_q.where(_sal_q <= _sal_e.index.max(), _sal_e.index.max()).where(_sal_q >= _sal_e.index.min(), _sal_e.index.min())
_SAL_ZONA = {"GRAN BUENOS AIRES": "Partidos de GBA", "CAPITAL FEDERAL": "CABA", "BUENOS AIRES": "Resto de Buenos Aires"}
_sal_emp = lambda z: _sal_e.loc[_sal_q.values, _SAL_ZONA.get(z) or next(h for h in _sal_e.columns if norm(h) == norm(z))].values
_sal_pg, _sal_pr = _sal_emp("GRAN BUENOS AIRES"), _sal_emp("BUENOS AIRES")
_sal_w["06"] = (_sal_w["GRAN BUENOS AIRES"] * _sal_pg + _sal_w["BUENOS AIRES"] * _sal_pr) / (_sal_pg + _sal_pr)
# control: el promedio de las 25 zonas pesado por su empleo tiene que dar el total del país (hoy difiere menos de 0,3%)
_sal_z = [z for z in _sal_w.columns if z not in ("Total", "06")]
_sal_dif = (sum(_sal_w[z] * _sal_emp(z) for z in _sal_z) / sum(_sal_emp(z) for z in _sal_z) / _sal_w["Total"] - 1).abs().iloc[-12:]
assert (_sal_dif < .01).all(), f"el promedio de las provincias del OEDE se aleja del total del país: {_sal_dif.max():.2%}"
_sal_cod = {z: "02" if z == "CAPITAL FEDERAL" else "00" if z == "Total" else codigo(z) for z in _sal_w.columns if z not in ("GRAN BUENOS AIRES", "BUENOS AIRES", "06")}
assert all(_sal_cod.values()), f"zonas sin código en el boletín de remuneraciones: {[z for z, c in _sal_cod.items() if not c]}"
sal_m = _sal_w.rename(columns=_sal_cod)[sorted(set(_sal_cod.values()) | {"06"})]
assert len(sal_m.columns) == 25, "faltan provincias en las remuneraciones del OEDE"
SAL_MES = max(m for m in sal_m.index if m[5:7] not in ("06", "12"))  # el último mes sin aguinaldo
_sal_ant = f"{int(SAL_MES[:4]) - 1}{SAL_MES[4:]}"
assert SAL_MES in _hip_ipc.index and _sal_ant in _hip_ipc.index, "falta el IPC del mes de los salarios"
salarios_provincias = pd.DataFrame({"codigo_indec": sal_m.columns, "salario": sal_m.loc[SAL_MES].values, "salario_ant": sal_m.loc[_sal_ant].values})
salarios_provincias["var_real_12m"] = (salarios_provincias.salario / salarios_provincias.salario_ant / (_hip_ipc[SAL_MES] / _hip_ipc[_sal_ant]) - 1) * 100
salarios_provincias["territorio"] = salarios_provincias.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c])
salarios_provincias = salarios_provincias[["codigo_indec", "territorio", "salario", "salario_ant", "var_real_12m"]].round(4).sort_values("salario", ascending=False)
# la serie en pesos del último mes sin aguinaldo, sin junio ni diciembre
_sal_r = sal_m[(sal_m.index >= "2017-01") & (sal_m.index <= SAL_MES) & ~sal_m.index.str[5:7].isin(["06", "12"])]
assert _sal_r.index.isin(_hip_ipc.index).all(), "falta el IPC de algún mes de los salarios"
_sal_r = _sal_r.mul(_hip_ipc[SAL_MES] / _sal_r.index.map(_hip_ipc).values, axis=0)
salarios_serie = _sal_r.reset_index().melt(id_vars="mes", var_name="codigo_indec", value_name="salario_real").rename(columns={"mes": "periodo"}).round(1)
_sal_p = salarios_provincias[salarios_provincias.codigo_indec != "00"]
_sal_0 = salarios_provincias.set_index("codigo_indec").loc["00"]
_sal_s = _sal_r["00"]
_sal_ini = f"{_sal_s.index.min()[:4]}{SAL_MES[4:]}"  # el mismo mes del primer año de la serie
SAL_RES = {
    "mes": _mes_per(SAL_MES), "mes_iso": SAL_MES, "ult": _mes_per(sal_m.index.max()), "ant": _mes_per(_sal_ant), "pais": float(_sal_0.salario),
    "top": [_sal_p.iloc[0].territorio, float(_sal_p.iloc[0].salario)], "bajo": [_sal_p.iloc[-1].territorio, float(_sal_p.iloc[-1].salario)],
    "var_real_12m": r1(float(_sal_0.var_real_12m)), "n_suben": int((_sal_p.var_real_12m > 0).sum()),
    "real_desde": _mes_per(_sal_s.index.min()), "real_ini_mes": _mes_per(_sal_ini), "real_vs_ini": r1(float(_sal_s[SAL_MES] / _sal_s[_sal_ini] - 1) * 100),
    "real_max_mes": _mes_per(_sal_s.idxmax()), "real_max": float(_sal_s.max()), "real_min_mes": _mes_per(_sal_s.idxmin()), "real_min": float(_sal_s.min()),
}
_sal_tl = sal_m[sal_m.index >= "2017-01"].reset_index().melt(id_vars="mes", var_name="codigo_indec", value_name="valor").rename(columns={"mes": "periodo"})
agregar(_sal_tl.assign(territorio=_sal_tl.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c])), "remuneracion_promedio_asalariados_privados",
        "pesos corrientes por mes, promedio por puesto, con aguinaldo en junio y diciembre", "OEDE, Secretaria de Trabajo (SIPA)")

# ---------------------------------------------------------------- salario docente por provincia (etapa 23)
# Salario bruto mensual del maestro de grado de primaria con 10 años de antigüedad y jornada simple, el cargo testigo de la Coordinación de
# Evaluación de Costos Educativos (ex CGECSE), por jurisdicción y trimestre desde marzo de 2003, en pesos corrientes. Incluye las sumas
# extraordinarias de cada trimestre, que la fuente informa aparte, y hasta diciembre de 2023 los componentes que pagaba la Nación (FONID y
# Conectividad). El país es el promedio ponderado que publica la fuente. La serie en pesos de igual valor usa el IPC nacional desde marzo
# de 2017. Los datos son provisorios y cada edición revisa trimestres anteriores.
doc_ = pd.read_csv(CRUDO / "cgecse_salario_docente.csv")
doc_["codigo_indec"] = doc_.jurisdiccion.map(lambda t: "00" if norm(t) == "promedio ponderado" else codigo(t))
assert doc_.codigo_indec.notna().all() and doc_.codigo_indec.nunique() == 25, "jurisdicciones sin código en el salario docente"
doc_["periodo"] = doc_.anio.astype(str) + "-" + doc_.mes.map("{:02d}".format)
_doc_ok = doc_.dropna(subset=["bruto"])
DOC_ULT = _doc_ok.periodo.max()
_doc_u = _doc_ok[_doc_ok.periodo == DOC_ULT]
assert len(_doc_u) == 25, "al último trimestre del salario docente le faltan jurisdicciones"
_doc_ant = f"{int(DOC_ULT[:4]) - 1}{DOC_ULT[4:]}"
assert DOC_ULT in _hip_ipc.index and _doc_ant in _hip_ipc.index, "falta el IPC del trimestre del salario docente"
salario_docente = _doc_u.assign(bruto_ant=_doc_u.codigo_indec.map(_doc_ok[_doc_ok.periodo == _doc_ant].set_index("codigo_indec").bruto),
                                territorio=_doc_u.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c]))[["codigo_indec", "territorio", "bruto", "extra", "bruto_ant"]]
salario_docente["var_real_12m"] = (salario_docente.bruto / salario_docente.bruto_ant / (_hip_ipc[DOC_ULT] / _hip_ipc[_doc_ant]) - 1) * 100
salario_docente = salario_docente.round(4).sort_values("bruto", ascending=False)
_doc_r = _doc_ok[_doc_ok.periodo >= "2017-03"].copy()
assert _doc_r.periodo.isin(_hip_ipc.index).all(), "falta el IPC de algún trimestre del salario docente"
_doc_r["bruto_real"] = _doc_r.bruto * _hip_ipc[DOC_ULT] / _doc_r.periodo.map(_hip_ipc)
salario_docente_serie = _doc_r[["periodo", "codigo_indec", "bruto_real"]].round(1)
_doc_p = salario_docente[salario_docente.codigo_indec != "00"]
_doc_0 = salario_docente.set_index("codigo_indec").loc["00"]
_doc_s = _doc_r[_doc_r.codigo_indec == "00"].set_index("periodo").bruto_real
# el último trimestre con los componentes nacionales y el primero sin ellos (hecho fijo: la Nación dejó de pagarlos desde 2024)
_doc_f0, _doc_f1 = "2023-12", "2024-03"
_doc_ini = f"{_doc_s.index.min()[:4]}{DOC_ULT[4:]}"
DOC_RES = {
    "trim": _mes_per(DOC_ULT), "ant": _mes_per(_doc_ant), "pais": float(_doc_0.bruto), "var_real_12m": r1(float(_doc_0.var_real_12m)),
    "top": [_doc_p.iloc[0].territorio, float(_doc_p.iloc[0].bruto)], "bajo": [_doc_p.iloc[-1].territorio, float(_doc_p.iloc[-1].bruto)],
    "extra": [[x.territorio, float(x.extra)] for x in _doc_p[_doc_p.extra > 0].itertuples()],
    # contra el mismo trimestre del primer año de la serie en pesos de igual valor (los aumentos llegan en distintos meses del año)
    "real_desde": _mes_per(_doc_s.index.min()), "real_ini": _mes_per(_doc_ini), "real_vs_ini": r1(float(_doc_s[DOC_ULT] / _doc_s[_doc_ini] - 1) * 100),
    "real_max_trim": _mes_per(_doc_s.idxmax()), "real_max": float(_doc_s.max()), "real_min_trim": _mes_per(_doc_s.idxmin()), "real_min": float(_doc_s.min()),
    "fonid_fin": _mes_per(_doc_f0), "fonid_ini": _mes_per(_doc_f1), "fonid_var": r1(float(_doc_s[_doc_f1] / _doc_s[_doc_f0] - 1) * 100),
}
_doc_tl = _doc_ok[_doc_ok.anio >= 2017]
# en la tabla larga, el trimestre se escribe como los semestres de la pobreza: 2T2026
agregar(_doc_tl.assign(territorio=_doc_tl.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]), valor=_doc_tl.bruto,
                       periodo=(_doc_tl.mes // 3).astype(str) + "T" + _doc_tl.anio.astype(str))[["codigo_indec", "territorio", "periodo", "valor"]],
        "salario_bruto_maestro_grado_10_anios", "pesos corrientes por mes", "Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE), Secretaría de Educación")

# ---------------------------------------------------------------- inversión en educación por provincia (etapa 23)
# Gasto público en educación por alumno de gestión estatal (incluye las transferencias no automáticas de la Nación y descuenta lo que se
# transfiere a las escuelas de gestión privada) y gasto educativo como parte del gasto público de cada provincia (sin esas transferencias),
# de la Coordinación de Evaluación de Costos Educativos, por año desde 2001. Por alumno, en pesos del último año con el deflactor del PBI,
# como las otras series anuales largas. Provisorio.
ie_ = pd.read_csv(CRUDO / "cgecse_inversion_educativa.csv")
ie_["codigo_indec"] = ie_.jurisdiccion.map(lambda t: "06" if norm(t) == "provincia de buenos aires" else codigo(t))
assert ie_.codigo_indec.notna().all() and ie_.codigo_indec.nunique() == 25, "jurisdicciones sin código en la inversión educativa"
INV_ULT = int(ie_.dropna().anio.max())
assert INV_ULT in defl.index, "falta el deflactor del último año de la inversión educativa"
_ie_u = ie_[ie_.anio == INV_ULT].dropna()
assert len(_ie_u) == 25, "al último año de la inversión educativa le faltan jurisdicciones"
inversion_educativa = _ie_u.assign(territorio=_ie_u.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c]),
                                    pct_gasto=_ie_u.pct_gasto_publico * 100)[["codigo_indec", "territorio", "gasto_por_alumno", "pct_gasto"]].round(4)
_ie_s = ie_.dropna(subset=["gasto_por_alumno"])
_ie_s = _ie_s[_ie_s.anio.isin(defl.index)].assign(por_alumno_real=lambda x: x.gasto_por_alumno * defl[INV_ULT] / x.anio.map(defl))
inversion_educativa_serie = _ie_s[["anio", "codigo_indec", "por_alumno_real"]].round(1)
_ie_p = inversion_educativa[inversion_educativa.codigo_indec != "00"]
_ie_0 = inversion_educativa.set_index("codigo_indec").loc["00"]
_ie_ps = _ie_s[_ie_s.codigo_indec == "00"].set_index("anio").por_alumno_real
_ie_a, _ie_g = _ie_p.sort_values("gasto_por_alumno"), _ie_p.sort_values("pct_gasto")
INV_RES = {
    "anio": INV_ULT, "pais": float(_ie_0.gasto_por_alumno), "pct_pais": r1(float(_ie_0.pct_gasto)),
    "top": [_ie_a.iloc[-1].territorio, float(_ie_a.iloc[-1].gasto_por_alumno)], "bajo": [_ie_a.iloc[0].territorio, float(_ie_a.iloc[0].gasto_por_alumno)],
    "pct_top": [_ie_g.iloc[-1].territorio, r1(float(_ie_g.iloc[-1].pct_gasto))], "pct_bajo": [_ie_g.iloc[0].territorio, r1(float(_ie_g.iloc[0].pct_gasto))],
    "ini": int(_ie_ps.index.min()), "real_ini": float(_ie_ps.iloc[0]), "real_max_anio": int(_ie_ps.idxmax()), "real_max": float(_ie_ps.max()),
    "real_min_anio": int(_ie_ps.idxmin()), "real_min": float(_ie_ps.min()),
}
agregar(ie_.dropna(subset=["gasto_por_alumno"]).assign(territorio=lambda x: x.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c]),
                                                       periodo=lambda x: x.anio.astype(str), valor=lambda x: x.gasto_por_alumno)[["codigo_indec", "territorio", "periodo", "valor"]],
        "gasto_educativo_por_alumno_estatal", "pesos corrientes por alumno de gestion estatal por año", "Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE), Secretaría de Educación")

# ---------------------------------------------------------------- seguridad (etapa 23)
# Delitos que registran las fuerzas policiales y de seguridad, y en algunas provincias el Ministerio Público Fiscal (SNIC, Ministerio de
# Seguridad Nacional), por provincia y año desde 2000, con las tasas cada 100.000 habitantes que publica el SNIC. Se suman solo los códigos
# principales: desde 2017 cada uno es igual a la suma de sus subcódigos. El total de delitos no cuenta las contravenciones (código 30) ni el
# código 31, que no es un delito. Los homicidios dolosos se cuentan por víctimas y lo demás por hechos. Los robos son el código 15 (sin los
# agravados por el resultado de lesiones o muertes, que van aparte y en siete provincias valen cero), como en Cruces. Para comparar provincias
# en homicidios se suman tres años (víctimas sobre la población del INDEC), porque en las provincias chicas la tasa de un año salta mucho.
# El total del país de 2009 a 2013 lo completó el SNIC porque faltan datos de Buenos Aires y Córdoba.
_seg_p = leer_csv_snic(CRUDO / "snic_pais.csv", sep=";", decimal=",", dtype={"codigo_delito_snic_id": str})
_seg_v = leer_csv_snic(CRUDO / "snic_provincias.csv", sep=";", decimal=",", dtype={"provincia_id": str, "codigo_delito_snic_id": str})
_SEG_FUERA = {"30", "31"}
_seg_pr = lambda d: d[~d.codigo_delito_snic_id.str.contains("_") & ~d.codigo_delito_snic_id.isin(_SEG_FUERA)]
_seg_pob = (_seg_p[_seg_p.codigo_delito_snic_id == "19"].set_index("anio").pipe(lambda x: x.cantidad_hechos / x.tasa_hechos * 1e5))
_seg_tot = _seg_pr(_seg_p).groupby("anio").cantidad_hechos.sum()
_seg_cod = lambda d, c, col="tasa_hechos": d[d.codigo_delito_snic_id == c].set_index("anio")[col]
delitos_serie = pd.DataFrame({"anio": _seg_tot.index, "total": (_seg_tot / _seg_pob * 1e5).values}).set_index("anio")
for _seg_k, _seg_c, _seg_col in (("homicidios", "1", "tasa_victimas"), ("robos", "15", "tasa_hechos"), ("hurtos", "19", "tasa_hechos"),
                                 ("lesiones", "5", "tasa_hechos"), ("amenazas", "13", "tasa_hechos")):
    delitos_serie[_seg_k] = _seg_cod(_seg_p, _seg_c, _seg_col)
delitos_serie = delitos_serie.reset_index().round(4)
SEG_ULT, SEG_INI = int(_seg_tot.index.max()), int(_seg_tot.index.min())
assert SEG_ULT == ANIO_SNIC and delitos_serie.notna().all().all(), "la serie de delitos del SNIC tiene huecos"
# delitos por tipo en el país, el último año (nombres cortos de los códigos principales)
_SEG_NOM = {"1": "Homicidios dolosos", "2": "Tentativas de homicidio doloso", "3": "Muertes en siniestros viales", "4": "Homicidios culposos por otros hechos",
            "5": "Lesiones dolosas", "6": "Lesiones culposas en siniestros viales", "7": "Lesiones culposas por otros hechos",
            "8": "Otros delitos contra las personas", "9": "Delitos contra el honor", "10": "Abusos sexuales con acceso carnal",
            "11": "Otros delitos contra la integridad sexual", "12": "Delitos contra el estado civil", "13": "Amenazas",
            "14": "Otros delitos contra la libertad", "15": "Robos", "16": "Tentativas de robo", "17": "Robos agravados por lesiones o muertes",
            "18": "Tentativas de robos agravados", "19": "Hurtos", "20": "Tentativas de hurto", "21": "Otros delitos contra la propiedad",
            "22": "Delitos contra la seguridad pública", "23": "Delitos contra el orden público", "24": "Delitos contra la seguridad de la nación",
            "25": "Delitos contra los poderes públicos", "26": "Delitos contra la administración pública", "27": "Delitos contra la fe pública",
            "28": "Infracciones a la ley de estupefacientes", "29": "Delitos de otras leyes especiales", "32": "Delitos contra el orden económico y financiero"}
_seg_u = _seg_pr(_seg_p[_seg_p.anio == SEG_ULT])
assert set(_seg_u.codigo_delito_snic_id) <= set(_SEG_NOM), f"códigos nuevos en el SNIC: {set(_seg_u.codigo_delito_snic_id) - set(_SEG_NOM)}"
delitos_tipo = _seg_u.assign(delito=_seg_u.codigo_delito_snic_id.map(_SEG_NOM), pct=_seg_u.cantidad_hechos / _seg_u.cantidad_hechos.sum() * 100)[
    ["codigo_delito_snic_id", "delito", "cantidad_hechos", "tasa_hechos", "pct"]].rename(columns={"codigo_delito_snic_id": "codigo", "cantidad_hechos": "hechos", "tasa_hechos": "tasa"})
delitos_tipo = delitos_tipo.sort_values("hechos", ascending=False).round(4)
# homicidios dolosos por provincia: tres años, víctimas sobre la población del INDEC (la misma que usa el SNIC desde 2022)
_seg_h = _seg_v[_seg_v.codigo_delito_snic_id == "1"]
_seg_h3 = _seg_h[_seg_h.anio > SEG_ULT - 3]
assert _seg_h3.anio.nunique() == 3 and SEG_ULT - 2 >= 2022, "faltan años de homicidios en el SNIC"
_seg_pob3 = proy[proy.anio.between(SEG_ULT - 2, SEG_ULT)].groupby("codigo_indec").pob.sum()
_seg_hv = _seg_h3.groupby("provincia_id").cantidad_victimas.sum()
_seg_hu = _seg_h[_seg_h.anio == SEG_ULT].set_index("provincia_id")
homicidios_provincias = pd.DataFrame({"codigo_indec": _seg_hv.index, "victimas_3": _seg_hv.values})
homicidios_provincias["tasa_3"] = homicidios_provincias.victimas_3 / homicidios_provincias.codigo_indec.map(_seg_pob3) * 1e5
homicidios_provincias["victimas"] = homicidios_provincias.codigo_indec.map(_seg_hu.cantidad_victimas)
homicidios_provincias["tasa"] = homicidios_provincias.codigo_indec.map(_seg_hu.tasa_victimas)
homicidios_provincias["pct_varones"] = homicidios_provincias.codigo_indec.map(_seg_hu.cantidad_victimas_masc / _seg_hu.cantidad_victimas * 100)
_seg_hp = _seg_p[(_seg_p.codigo_delito_snic_id == "1") & (_seg_p.anio > SEG_ULT - 3)]
homicidios_provincias.loc[len(homicidios_provincias)] = {"codigo_indec": "00", "victimas_3": _seg_hp.cantidad_victimas.sum(),
    "tasa_3": _seg_hp.cantidad_victimas.sum() / _seg_pob3.sum() * 1e5, "victimas": float(_seg_cod(_seg_p, "1", "cantidad_victimas")[SEG_ULT]),
    "tasa": float(_seg_cod(_seg_p, "1", "tasa_victimas")[SEG_ULT]),
    "pct_varones": float(_seg_cod(_seg_p, "1", "cantidad_victimas_masc")[SEG_ULT] / _seg_cod(_seg_p, "1", "cantidad_victimas")[SEG_ULT] * 100)}
homicidios_provincias["territorio"] = homicidios_provincias.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c])
homicidios_provincias = homicidios_provincias.round(4).sort_values("tasa_3", ascending=False)
assert len(homicidios_provincias) == 25 and homicidios_provincias[["victimas_3", "tasa_3", "victimas", "tasa"]].notna().all().all(), "faltan provincias en los homicidios del SNIC"
# robos y hurtos por provincia, el último año y el anterior
_seg_rh = lambda d, c: d[d.codigo_delito_snic_id == c].pivot_table(index="provincia_id", columns="anio", values="tasa_hechos")
_seg_ro, _seg_hu2 = _seg_rh(_seg_v, "15"), _seg_rh(_seg_v, "19")
robos_provincias = pd.DataFrame({"codigo_indec": _seg_ro.index, "robos": _seg_ro[SEG_ULT].values, "robos_ant": _seg_ro[SEG_ULT - 1].values,
                                 "hurtos": _seg_hu2[SEG_ULT].reindex(_seg_ro.index).values, "hurtos_ant": _seg_hu2[SEG_ULT - 1].reindex(_seg_ro.index).values})
robos_provincias.loc[len(robos_provincias)] = {"codigo_indec": "00", "robos": float(_seg_cod(_seg_p, "15")[SEG_ULT]), "robos_ant": float(_seg_cod(_seg_p, "15")[SEG_ULT - 1]),
                                               "hurtos": float(_seg_cod(_seg_p, "19")[SEG_ULT]), "hurtos_ant": float(_seg_cod(_seg_p, "19")[SEG_ULT - 1])}
robos_provincias["territorio"] = robos_provincias.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c])
robos_provincias = robos_provincias.round(4).sort_values("robos", ascending=False)
assert len(robos_provincias) == 25 and robos_provincias.notna().all().all(), "faltan provincias en los robos del SNIC"
# serie de cada provincia (homicidios, robos y hurtos, tasas del SNIC), para la línea de la provincia elegida
_seg_sp = []
for _seg_k, _seg_c, _seg_col in (("homicidios", "1", "tasa_victimas"), ("robos", "15", "tasa_hechos"), ("hurtos", "19", "tasa_hechos")):
    _seg_sp.append(_seg_v[_seg_v.codigo_delito_snic_id == _seg_c].set_index(["provincia_id", "anio"])[_seg_col].rename(_seg_k))
seguridad_serie_prov = pd.concat(_seg_sp, axis=1).reset_index().rename(columns={"provincia_id": "codigo_indec"}).round(2)
# personas privadas de libertad en establecimientos penitenciarios al 31 de diciembre (SNEEP, Ministerio de Justicia), por servicio
# penitenciario: 23 provinciales (la Ciudad no tiene uno propio) y el federal. No incluye a las personas detenidas en comisarías ni a las que
# tienen prisión domiciliaria. Cada 100.000 habitantes: el país con la población implícita en las tasas del SNIC de cada año, y cada
# servicio provincial con la población de su provincia del último año (proyecciones del INDEC)
_sn = pd.read_csv(CRUDO / "sneep_poblacion.csv", encoding="utf-8-sig").set_index("indice_tiempo")
_snc = pd.read_csv(CRUDO / "sneep_condenados.csv", encoding="utf-8-sig").set_index("indice_tiempo")
assert (_sn.drop(columns="total_arg").sum(axis=1) == _sn.total_arg).all(), "los servicios penitenciarios no suman el total del SNEEP"
SN_ULT, SN_INI = int(_sn.index.max()), int(_sn.index.min())
assert SN_ULT in _seg_pob.index, "falta la población del último año del SNEEP"
carceles_serie = pd.DataFrame({"anio": _sn.index, "personas": _sn.total_arg.values, "tasa": (_sn.total_arg / _sn.index.map(_seg_pob) * 1e5).values,
                               "pct_condenados": (_snc.total_arg.reindex(_sn.index) / _sn.total_arg * 100).values}).round(4)
_sn_cod = {c: "94" if c == "tierra_del_fuego" else "86" if c == "santiago_del_estero" else codigo(c.replace("_", " ")) for c in _sn.columns if c not in ("spf", "total_arg")}
assert all(_sn_cod.values()) and len(set(_sn_cod.values())) == 23, f"servicios penitenciarios sin código: {_sn_cod}"
_sn_pob = proy[proy.anio == SN_ULT].groupby("codigo_indec").pob.sum()
carceles_provincias = pd.DataFrame({"codigo_indec": [_sn_cod[c] for c in _sn_cod], "personas": [float(_sn.loc[SN_ULT, c]) for c in _sn_cod],
                                    "condenados": [float(_snc.loc[SN_ULT, c]) for c in _sn_cod]})
carceles_provincias["tasa"] = carceles_provincias.personas / carceles_provincias.codigo_indec.map(_sn_pob) * 1e5
carceles_provincias["pct_condenados"] = carceles_provincias.condenados / carceles_provincias.personas * 100
carceles_provincias["territorio"] = carceles_provincias.codigo_indec.map(CORTO)
carceles_provincias = carceles_provincias.round(4).sort_values("tasa", ascending=False)
# la parte sin condena (plan de mejora, etapa 4): las personas procesadas, con la causa en trámite, o en otra situación legal
carceles_serie["pct_sin_condena"] = (100 - carceles_serie.pct_condenados).round(4)
carceles_provincias["pct_sin_condena"] = (100 - carceles_provincias.pct_condenados).round(4)
_sn_sin = carceles_provincias.sort_values("pct_sin_condena", ascending=False)
_seg_s = delitos_serie.set_index("anio")
_seg_hom = homicidios_provincias[homicidios_provincias.codigo_indec != "00"]
_seg_rob = robos_provincias[robos_provincias.codigo_indec != "00"]
_seg_cs = carceles_serie.set_index("anio")
_seg_ev = _seg_cod(_seg_p, "21_4")
SEG_RES = {
    "anio": SEG_ULT, "anio_ini": SEG_INI, "total": int(_seg_tot[SEG_ULT]), "total_tasa": float(_seg_s.total[SEG_ULT]), "total_tasa_ant": float(_seg_s.total[SEG_ULT - 1]),
    "tipos": [[x.delito, float(x.tasa), r1(float(x.pct))] for x in delitos_tipo.head(3).itertuples()],
    "robos": float(_seg_s.robos[SEG_ULT]), "robos_ant": float(_seg_s.robos[SEG_ULT - 1]), "hurtos": float(_seg_s.hurtos[SEG_ULT]), "hurtos_ant": float(_seg_s.hurtos[SEG_ULT - 1]),
    "robos_max_anio": int(_seg_s.robos.idxmax()), "robos_max": float(_seg_s.robos.max()),
    "hom_ini": float(_seg_s.homicidios[SEG_INI]), "robos_ini": float(_seg_s.robos[SEG_INI]), "hurtos_ini": float(_seg_s.hurtos[SEG_INI]),
    "hom_victimas": int(homicidios_provincias.set_index("codigo_indec").victimas["00"]), "hom_tasa": float(_seg_s.homicidios[SEG_ULT]),
    "hom_max_anio": int(_seg_s.homicidios.idxmax()), "hom_max": float(_seg_s.homicidios.max()), "hom_min_anio": int(_seg_s.homicidios.idxmin()),
    "hom_varones": r1(float(homicidios_provincias.set_index("codigo_indec").pct_varones["00"])),
    "hom3_desde": SEG_ULT - 2, "hom3_pais": float(homicidios_provincias.set_index("codigo_indec").tasa_3["00"]),
    "hom3_top": [_seg_hom.iloc[0].territorio, float(_seg_hom.iloc[0].tasa_3)], "hom3_bajo": [_seg_hom.iloc[-1].territorio, float(_seg_hom.iloc[-1].tasa_3)],
    "robos_top": [_seg_rob.iloc[0].territorio, float(_seg_rob.iloc[0].robos)], "robos_bajo": [_seg_rob.iloc[-1].territorio, float(_seg_rob.iloc[-1].robos)],
    "hurtos_top": [_seg_rob.sort_values("hurtos").iloc[-1].territorio, float(_seg_rob.hurtos.max())],
    "hurtos_bajo": [_seg_rob.sort_values("hurtos").iloc[0].territorio, float(_seg_rob.hurtos.min())],
    "n_robos_bajan": int((_seg_rob.robos < _seg_rob.robos_ant).sum()),
    "estafas_ini": int(_seg_ev.index.min()), "estafas_tasa_ini": float(_seg_ev.iloc[0]), "estafas_tasa": float(_seg_ev[SEG_ULT]),
    "sn_anio": SN_ULT, "sn_ini": SN_INI, "sn_personas": int(_seg_cs.personas[SN_ULT]), "sn_tasa": float(_seg_cs.tasa[SN_ULT]),
    "sn_personas_ini": int(_seg_cs.personas[SN_INI]), "sn_tasa_ini": float(_seg_cs.tasa[SN_INI]), "sn_condenados": r1(float(_seg_cs.pct_condenados[SN_ULT])),
    "sn_spf": int(_sn.loc[SN_ULT, "spf"]),
    "sn_top": [carceles_provincias.iloc[0].territorio, float(carceles_provincias.iloc[0].tasa)], "sn_bajo": [carceles_provincias.iloc[-1].territorio, float(carceles_provincias.iloc[-1].tasa)],
    # sin condena: el país (con el Servicio Penitenciario Federal), los servicios provinciales y el federal
    "sn_sin": r1(float(_seg_cs.pct_sin_condena[SN_ULT])), "sn_sin_ini": r1(float(_seg_cs.pct_sin_condena[SN_INI])),
    "sn_sin_top": [_sn_sin.iloc[0].territorio, r1(float(_sn_sin.iloc[0].pct_sin_condena))],
    "sn_sin_bajo": [_sn_sin.iloc[-1].territorio, r1(float(_sn_sin.iloc[-1].pct_sin_condena))],
    "sn_sin_mitad": int((_sn_sin.pct_sin_condena.map(r1) > 50).sum()), "sn_n_prov": int(len(_sn_sin)),
    "sn_sin_spf": r1(100 - float(_snc.loc[SN_ULT, "spf"]) / float(_sn.loc[SN_ULT, "spf"]) * 100),
}
for _seg_k, _seg_var, _seg_uni in (("homicidios", "tasa_victimas_homicidios_dolosos", "víctimas cada 100.000 habitantes"),
                                   ("robos", "tasa_robos", "hechos cada 100.000 habitantes"), ("hurtos", "tasa_hurtos", "hechos cada 100.000 habitantes")):
    _seg_t = seguridad_serie_prov[["codigo_indec", "anio", _seg_k]].rename(columns={"anio": "periodo", _seg_k: "valor"})
    _seg_t = pd.concat([_seg_t, delitos_serie[["anio", _seg_k]].rename(columns={"anio": "periodo", _seg_k: "valor"}).assign(codigo_indec="00")])
    agregar(_seg_t.assign(territorio=_seg_t.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c])), _seg_var, _seg_uni, "SNIC, Ministerio de Seguridad Nacional")
agregar(carceles_serie.rename(columns={"anio": "periodo", "personas": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "personas_privadas_de_libertad_establecimientos_penitenciarios", "personas al 31 de diciembre", "SNEEP, Ministerio de Justicia")
_sn_l = pd.concat([carceles_serie.rename(columns={"anio": "periodo", "pct_sin_condena": "valor"}).assign(codigo_indec="00")[["codigo_indec", "periodo", "valor"]],
                   carceles_provincias.rename(columns={"pct_sin_condena": "valor"}).assign(periodo=SN_ULT)[["codigo_indec", "periodo", "valor"]]])
agregar(_sn_l.dropna().assign(territorio=lambda t: t.codigo_indec.map(lambda c: "Argentina" if c == "00" else CORTO[c])),
        "pct_personas_privadas_de_libertad_sin_condena", "% de las personas privadas de libertad", "SNEEP, Ministerio de Justicia")

# ---------------------------------------------------------------- artículo: el turismo y el dólar (etapa 24)
# Por mes: los viajes de turistas no residentes que llegan al país (desde 2010) y de residentes que viajan al exterior (desde 2016), del SINTA,
# frente al índice de tipo de cambio real multilateral del BCRA y al bilateral con Brasil, Chile y Uruguay (los países de los que llegan más
# turistas de América del Sur). Las variaciones son contra el mismo mes del año anterior, porque los viajes tienen temporadas. Los meses de la
# pandemia quedan fuera de las correlaciones principales, porque con las fronteras cerradas los viajes no dependían del dólar: la ventana sale de
# los datos (los meses desde 2020 en que llegó menos de la mitad de los turistas del mismo mes de 2019, el año de referencia antes de la
# pandemia), y también quedan afuera las variaciones cuyo mes de comparación cae en ella. Con la pandemia adentro, las correlaciones van como
# control. Correlaciones de Spearman, como en los otros artículos. Sin años escritos a mano, salvo 2019, que es fijo.
_tu_r = pd.read_csv(CRUDO / "sinta_turistas_no_residentes.csv").assign(mes=lambda x: x.indice_tiempo.str[:7])
_tu_e = pd.read_csv(CRUDO / "sinta_turistas_residentes.csv").assign(mes=lambda x: x.indice_tiempo.str[:7])
_tu_t = pd.read_csv(CRUDO / "bcra_itcrm.csv").set_index("mes")
tu_ = pd.DataFrame({"llegan": _tu_r.groupby("mes").viajes_de_turistas_no_residentes.sum(), "salen": _tu_e.groupby("mes").viajes_de_turistas_residentes.sum()})
for _tu_p, _tu_k in (("Brasil", "brasil"), ("Chile", "chile"), ("Uruguay", "uruguay")):
    tu_["llegan_" + _tu_k] = _tu_r[_tu_r.pais_origen == _tu_p].groupby("mes").viajes_de_turistas_no_residentes.sum()
tu_ = tu_.join(_tu_t[["itcrm", "brasil", "chile", "uruguay"]].add_prefix("tcr_"), how="inner")
_tu_falta = [str(m) for m in pd.period_range(tu_.index.min(), tu_.index.max(), freq="M") if str(m) not in tu_.index]
assert not _tu_falta, "faltan meses en el turismo internacional o en el tipo de cambio real: " + "; ".join(
    f"{m} ({'dólar real del BCRA' if m not in _tu_t.index else 'turistas que llegan y que salen'})" for m in _tu_falta)
assert tu_.index.min() <= "2010-01" and tu_.salen.first_valid_index() <= "2016-01", "cambió el comienzo de las series de turismo internacional"
# la pandemia, desde los datos
_tu_19 = tu_.llegan[tu_.index.str[:4] == "2019"].set_axis(tu_.index[tu_.index.str[:4] == "2019"].str[5:7])
_tu_w = [m for m in tu_.index if m >= "2020-01" and tu_.llegan[m] < .5 * _tu_19[m[5:7]]]
assert _tu_w and len(pd.period_range(_tu_w[0], _tu_w[-1], freq="M")) == len(_tu_w), "la ventana de la pandemia no es seguida"
tu_["pandemia"] = tu_.index.isin(_tu_w)
for _tu_k in ("llegan", "salen", "llegan_brasil", "llegan_chile", "llegan_uruguay", "tcr_itcrm", "tcr_brasil", "tcr_chile", "tcr_uruguay"):
    tu_["var_" + _tu_k] = (tu_[_tu_k] / tu_[_tu_k].shift(12) - 1) * 100
# las variaciones válidas: ni el mes ni el de un año antes están en la pandemia
tu_["var_valida"] = ~tu_.pandemia & ~tu_.pandemia.shift(12, fill_value=False)
for _tu_k in ("llegan", "salen"):
    tu_[_tu_k + "_12m"] = tu_[_tu_k].rolling(12).sum()
tu_["balanza_12m"] = tu_.llegan_12m - tu_.salen_12m
tu_["tcr_12m"] = tu_.tcr_itcrm.rolling(12).mean()
# los doce meses que no tocan la pandemia
tu_["doce_validos"] = tu_.pandemia.astype(int).rolling(12).max().eq(0)
_tu_sp = lambda a, b, f: round(float(tu_.loc[f, [a, b]].dropna().rank().corr().iloc[0, 1]), 2) + 0.0
_tu_n = lambda a, b, f: int(tu_.loc[f, [a, b]].dropna().shape[0])
_tu_v, _tu_todas = tu_.var_valida, tu_.index == tu_.index
turismo_dolar_mensual = tu_.reset_index().rename(columns={"index": "mes"}).round(4)
_tu_u = tu_.iloc[-1]
_tu_12 = tu_[tu_.index > tu_.index[-13]]
TU_RES = {
    "desde": _mes_per(tu_.index[0]), "desde_salen": _mes_per(tu_.salen.first_valid_index()), "ult": _mes_per(tu_.index[-1]),
    "llegan_12m": int(_tu_u.llegan_12m), "salen_12m": int(_tu_u.salen_12m), "balanza_12m": int(_tu_u.balanza_12m),
    "llegan_12m_max": int(tu_.llegan_12m.max()), "llegan_12m_max_mes": _mes_per(tu_.llegan_12m.idxmax()),
    "salen_12m_max": int(tu_.salen_12m.max()), "salen_12m_max_mes": _mes_per(tu_.salen_12m.idxmax()),
    "pand_ini": _mes_per(_tu_w[0]), "pand_fin": _mes_per(_tu_w[-1]), "pand_n": len(_tu_w),
    "rs_llegan": _tu_sp("var_tcr_itcrm", "var_llegan", _tu_v), "rs_salen": _tu_sp("var_tcr_itcrm", "var_salen", _tu_v),
    "n_llegan": _tu_n("var_tcr_itcrm", "var_llegan", _tu_v), "n_salen": _tu_n("var_tcr_itcrm", "var_salen", _tu_v),
    "rs_llegan_con": _tu_sp("var_tcr_itcrm", "var_llegan", _tu_todas), "rs_salen_con": _tu_sp("var_tcr_itcrm", "var_salen", _tu_todas),
    "rs_balanza": _tu_sp("tcr_12m", "balanza_12m", tu_.doce_validos), "n_balanza": _tu_n("tcr_12m", "balanza_12m", tu_.doce_validos),
    "rs_brasil": _tu_sp("var_tcr_brasil", "var_llegan_brasil", _tu_v), "rs_chile": _tu_sp("var_tcr_chile", "var_llegan_chile", _tu_v),
    "rs_uruguay": _tu_sp("var_tcr_uruguay", "var_llegan_uruguay", _tu_v),
    "pct_brasil": r1(float(_tu_12.llegan_brasil.sum() / _tu_12.llegan.sum() * 100)),
    # Brasil frente a las demás categorías de origen del SINTA (países y regiones, como Europa) en los últimos doce meses
    "brasil_primero": bool(_tu_r[_tu_r.mes.isin(_tu_12.index)].groupby("pais_origen").viajes_de_turistas_no_residentes.sum().idxmax() == "Brasil"),
    "tcr_vs_prom": r1(float(_tu_u.tcr_itcrm / tu_.tcr_itcrm.mean() * 100 - 100)), "tcr_ult": _mes_per(tu_.index[-1]),
    "provisorio_desde": _mes_per(_tu_r[_tu_r.observaciones.fillna("").str.contains("provisori", case=False)].mes.min()),
}
# reescritura del artículo (2 de noviembre de 2026): la balanza de los doce meses, el origen de los turistas y el dólar real
_tu_bz = tu_.balanza_12m.dropna()
TU_RES.update({
    "bz_max": [_mes_per(_tu_bz.idxmax()), int(_tu_bz.max())], "bz_min": [_mes_per(_tu_bz.idxmin()), int(_tu_bz.min())],
    "bz_pos": int((_tu_bz > 0).sum()), "bz_n": int(len(_tu_bz)), "bz_desde": _mes_per(_tu_bz.index[0]),
    "origen_12m": {k: int(_tu_12["llegan_" + k].sum()) for k in ("brasil", "chile", "uruguay")},
    "origen_pct": {k: r1(float(_tu_12["llegan_" + k].sum() / _tu_12.llegan.sum() * 100)) for k in ("brasil", "chile", "uruguay")},
    "origen_ini": {k: int(tu_["llegan_" + k].iloc[:12].sum()) for k in ("brasil", "chile", "uruguay")},
    "llegan_ini_12m": int(tu_.llegan.iloc[:12].sum()), "anio_ini": int(tu_.index[0][:4]),
    "tcr_max_mes": _mes_per(tu_.tcr_itcrm.idxmax()), "tcr_min_mes": _mes_per(tu_.tcr_itcrm.idxmin()),
    "tcr_brasil_vs_prom": r1(float(_tu_u.tcr_brasil / tu_.tcr_brasil.mean() * 100 - 100)),
})
agregar(pd.DataFrame({"periodo": tu_.index, "valor": tu_.salen}).dropna().assign(codigo_indec="00", territorio="Argentina"),
        "viajes_turistas_residentes_al_exterior", "viajes por mes", "Secretaria de Turismo y Ambiente, SINTA, estimacion de turismo internacional")

# ---------------------------------------------------------------- artículo: la nafta en dólares y el petróleo (etapa 24)
# El precio de la nafta súper en el surtidor (la mediana de las estaciones de todo el país, Resolución 1104/2004, desde diciembre de 2004)
# pasado a dólares con el tipo de cambio de referencia del BCRA (Comunicación "A" 3500, promedio del mes), frente al petróleo Brent (EIA,
# dólares por barril, pasados a dólares por litro: un barril tiene 158,987 litros). Variaciones contra el mismo mes del año anterior y
# promedios de cada año, con los años completos. Correlaciones de Spearman, como en los otros artículos. Al tipo de cambio oficial: en los años
# con límites para comprar dólares, con otros tipos de cambio el precio en dólares sería más bajo, y los textos lo dicen.
nf_ = pd.concat([_cbh, combustibles_mensual])
nf_ = nf_[nf_.codigo_indec == "00"][["periodo", "nafta"]].set_index("periodo").nafta.rename("nafta").to_frame()
_nf_a = pd.read_csv(CRUDO / "tipo_cambio_a3500.csv")
_nf_b = pd.read_csv(CRUDO / "eia_brent_mensual.csv").set_index("mes").usd_barril
nf_["a3500"] = pd.Series(_nf_a.tipo_cambio_a3500.values, index=_nf_a.indice_tiempo.str[:7])
nf_["brent"] = _nf_b
nf_ = nf_.dropna()
assert nf_.index.min() == "2004-12" and len(pd.period_range(nf_.index.min(), nf_.index.max(), freq="M")) == len(nf_), "faltan meses en la nafta en dólares"
nf_["nafta_usd"] = nf_.nafta / nf_.a3500
nf_["brent_litro"] = nf_.brent / 158.987
for _nf_k in ("nafta_usd", "brent"):
    nf_["var_" + _nf_k] = (nf_[_nf_k] / nf_[_nf_k].shift(12) - 1) * 100
nafta_dolares_mensual = nf_.reset_index().rename(columns={"periodo": "mes"}).round(4)
_nf_y = nf_.assign(anio=nf_.index.str[:4].astype(int)).groupby("anio").agg(nafta_usd=("nafta_usd", "mean"), brent_litro=("brent_litro", "mean"), meses=("nafta", "size"))
_nf_y = _nf_y[_nf_y.meses == 12].drop(columns="meses")
_nf_y["veces"] = _nf_y.nafta_usd / _nf_y.brent_litro
nafta_dolares_anual = _nf_y.reset_index().round(4)
_nf_sp = lambda a, b, d: round(float(d[[a, b]].dropna().rank().corr().iloc[0, 1]), 2) + 0.0
_nf_u = nf_.iloc[-1]
NF_RES = {
    "desde": _mes_per(nf_.index[0]), "ult": _mes_per(nf_.index[-1]), "nafta": float(_nf_u.nafta), "nafta_usd": float(_nf_u.nafta_usd),
    "brent_litro": float(_nf_u.brent_litro), "brent": float(_nf_u.brent),
    "usd_max_mes": _mes_per(nf_.nafta_usd.idxmax()), "usd_max": float(nf_.nafta_usd.max()), "usd_min_mes": _mes_per(nf_.nafta_usd.idxmin()), "usd_min": float(nf_.nafta_usd.min()),
    "rs_nivel": _nf_sp("brent", "nafta_usd", nf_), "rs_var": _nf_sp("var_brent", "var_nafta_usd", nf_), "n_var": int(nf_[["var_brent", "var_nafta_usd"]].dropna().shape[0]),
    "rs_var_sin": _nf_sp("var_brent", "var_nafta_usd", nf_[nf_.index >= f"{int(nf_.index[0][:4]) + 6}-01"]), "sin_desde": int(nf_.index[0][:4]) + 6,
    "veces_max_anio": int(_nf_y.veces.idxmax()), "veces_max": float(_nf_y.veces.max()), "veces_min_anio": int(_nf_y.veces.idxmin()), "veces_min": float(_nf_y.veces.min()),
    "veces_ult_anio": int(_nf_y.index.max()), "veces_ult": float(_nf_y.veces.iloc[-1]),
    "usd_anio_ult": float(_nf_y.nafta_usd.iloc[-1]), "usd_anio_max_anio": int(_nf_y.nafta_usd.idxmax()), "usd_anio_max": float(_nf_y.nafta_usd.max()),
}
# reescritura del artículo (2 de noviembre de 2026): lo que separa la nafta del petróleo y la nafta en pesos frente al dólar oficial
_nf_d = nf_.nafta_usd - nf_.brent_litro
_nf_v = pd.DataFrame({"p": (nf_.nafta / nf_.nafta.shift(12) - 1) * 100, "tc": (nf_.a3500 / nf_.a3500.shift(12) - 1) * 100}).dropna()
NF_RES.update({
    "dif_ult": float(_nf_d.iloc[-1]), "dif_prom": float(_nf_d.mean()),
    "dif_max": [_mes_per(_nf_d.idxmax()), float(_nf_d.max())], "dif_min": [_mes_per(_nf_d.idxmin()), float(_nf_d.min())],
    "rs_pesos_tc": _nf_sp("tc", "p", _nf_v), "pesos_var_ult": r1(float(_nf_v.p.iloc[-1])), "tc_var_ult": r1(float(_nf_v.tc.iloc[-1])),
    "pesos_mas_tc": int((_nf_v.p > _nf_v.tc).sum()), "n_pesos": int(len(_nf_v)),
})
agregar(pd.DataFrame({"periodo": nf_.index, "valor": nf_.nafta_usd}).assign(codigo_indec="00", territorio="Argentina"),
        "precio_nafta_super_surtidor_dolares", "dolares por litro al tipo de cambio de referencia (Com. A 3500), mediana de las estaciones",
        "Secretaria de Energia (Res. 1104/2004) y BCRA")
# el Brent no va a la tabla larga, que tiene solo datos de la Argentina y sus jurisdicciones: queda en la tabla del artículo

# ---------------------------------------------------------------- artículo: las exportaciones y el dólar (etapa 24)
# Por trimestre desde 2004: los índices de cantidad de las exportaciones del INDEC (sin el efecto de los precios, 2004 = 100) del total y de
# cada gran rubro, frente al índice de tipo de cambio real multilateral del BCRA (promedio de los tres meses) y, para las manufacturas de origen
# industrial, el bilateral con Brasil. Los índices "Agro" e "Industria" de la API son las manufacturas de origen agropecuario e industrial:
# verificado el 4 de octubre de 2026, sus índices de valor crecen igual que las exportaciones en dólares de cada rubro (correlación de 0,996 y
# 0,988 entre las variaciones). Las exportaciones responden con rezago: la relación principal usa el cambio del dólar real de medio año antes
# (dos trimestres), y el texto dice también la del mismo trimestre y la de un año antes. Las variaciones son contra el mismo trimestre del año
# anterior. Las exportaciones en dólares de cada rubro (mensuales) dan solo la parte de cada uno en los últimos doce meses.
_xd_q = pd.read_csv(CRUDO / "exportaciones_cantidades.csv")
assert list(_xd_q.columns) == ["indice_tiempo", "80.2_IICENG_0_T_47", "80.2_IICENPP_0_T_59", "80.2_IICENA_0_T_44", "80.2_IICENI_0_T_49", "80.2_IICENC_0_T_52"], \
    "cambiaron las columnas de los índices de cantidad de las exportaciones"
_xd_q.columns = ["t", "total", "primarios", "moa", "moi", "combustibles"]
xd_ = _xd_q.assign(q=_dq(_xd_q.t)).set_index("q").drop(columns="t")
xd_ = xd_.join(_di_trim(_di_tcr, "mes", "itcrm").rename("tcr"), how="inner").join(_di_trim(_di_tcr, "mes", "brasil").rename("tcr_brasil"), how="inner").dropna()
assert (pd.Series(xd_.index).diff().dropna().map(lambda x: x.n) == 1).all(), "faltan trimestres en las cantidades exportadas"
for _xd_k in ("total", "primarios", "moa", "moi", "combustibles", "tcr", "tcr_brasil"):
    xd_["var_" + _xd_k] = (xd_[_xd_k] / xd_[_xd_k].shift(4) - 1) * 100
for _xd_k in ("tcr", "tcr_brasil"):
    xd_["var_" + _xd_k + "_antes"] = xd_["var_" + _xd_k].shift(2)  # el cambio del dólar real de medio año antes
_xd_sp = lambda a, b, d=xd_: round(float(d[[a, b]].dropna().rank().corr().iloc[0, 1]), 2) + 0.0
_xd_sin = xd_[xd_.index.year >= xd_.index[0].year + 6]
exportaciones_dolar_trimestral = xd_.reset_index().assign(periodo=lambda x: x.q.astype(str).str.replace("Q", "-T"), anio=lambda x: x.q.dt.year,
                                                         trimestre=lambda x: x.q.dt.quarter).drop(columns="q").round(4)
_xd_y = xd_.groupby(xd_.index.year)[["total", "primarios", "moa", "moi", "combustibles"]].agg(["mean", "size"])
_xd_y = pd.DataFrame({k: _xd_y[(k, "mean")] for k in ("total", "primarios", "moa", "moi", "combustibles")})[_xd_y[("total", "size")] == 4]
exportaciones_cantidades_anual = _xd_y.rename_axis("anio").reset_index().round(2)
_xd_pp = (_xd_y.primarios / _xd_y.primarios.shift(1) - 1) * 100
# la parte de cada rubro en lo que se exportó en los últimos doce meses, en dólares
_xd_v = pd.read_csv(CRUDO / "exportaciones_rubros.csv")
assert list(_xd_v.columns) == ["indice_tiempo", "74.3_IET_0_M_16", "74.3_IEPP_0_M_35", "74.3_IEMOA_0_M_48", "74.3_IEMOI_0_M_46", "74.3_IECE_0_M_35"], \
    "cambiaron las columnas de las exportaciones por rubro"
_xd_v.columns = ["t", "total", "primarios", "moa", "moi", "combustibles"]
_xd_v = _xd_v.dropna().tail(12)
assert len(_xd_v) == 12 and abs(_xd_v[["primarios", "moa", "moi", "combustibles"]].sum().sum() / _xd_v.total.sum() - 1) < .01, "los rubros no suman el total de las exportaciones"
_xd_u = xd_.index[-1]
XD_RES = {
    "desde": _tri(xd_.dropna(subset=["var_total"]).index[0]), "desde_anio": int(xd_.index[0].year), "ult": _tri(_xd_u), "n": int(xd_.var_total.notna().sum()),
    "rs": {k: _xd_sp("var_tcr_antes", "var_" + k) for k in ("total", "primarios", "moa", "moi", "combustibles")},
    "rs_mismo": _xd_sp("var_tcr", "var_total"), "rs_anio": _xd_sp("var_tcr", "var_total", xd_.assign(var_tcr=xd_.var_tcr.shift(4))),
    "rs_sin": _xd_sp("var_tcr_antes", "var_total", _xd_sin), "sin_desde": int(xd_.index[0].year + 6),
    "rs_moi_brasil": _xd_sp("var_tcr_brasil_antes", "var_moi"), "rs_moi_brasil_sin": _xd_sp("var_tcr_brasil_antes", "var_moi", _xd_sin),
    "pct": {k: r1(float(_xd_v[k].sum() / _xd_v.total.sum() * 100)) for k in ("primarios", "moa", "moi", "combustibles")},
    "doce_hasta": _mes_per(_xd_v.t.iloc[-1][:7]), "doce_total": float(_xd_v.total.sum()),
    "anio_ult": int(_xd_y.index.max()),
    "comb_veces": round(float(_xd_y.combustibles.iloc[-1] / _xd_y.combustibles.min()), 1), "comb_min_anio": int(_xd_y.combustibles.idxmin()),
    "pp_caida_anio": int(_xd_pp.idxmin()), "pp_caida": r1(float(_xd_pp.min())),
    "total_max_anio": int(_xd_y.total.idxmax()),
}
# reescritura del artículo (2 de noviembre de 2026): las cantidades del último año completo y el dólar real del último trimestre
XD_RES.update({
    "cant_ult": {k: r1(float(_xd_y[k].iloc[-1])) for k in ("total", "primarios", "moa", "moi", "combustibles")},
    "tcr_vs_prom": r1(float(xd_.tcr.iloc[-1] / xd_.tcr.mean() * 100 - 100)),
    "tcr_brasil_vs_prom": r1(float(xd_.tcr_brasil.iloc[-1] / xd_.tcr_brasil.mean() * 100 - 100)),
    "tcr_max": _tri(xd_.tcr.idxmax()), "tcr_min": _tri(xd_.tcr.idxmin()),
})
agregar(pd.DataFrame({"periodo": xd_.index.astype(str).str.replace("Q", "T").map(lambda p: p[-1] + "T" + p[:4]), "valor": xd_.total.values}).assign(codigo_indec="00", territorio="Argentina"),
        "indice_cantidad_exportaciones", "indice, 2004 = 100", "INDEC, indices de valor, precio y cantidad de las exportaciones")

# ---------------------------------------------------------------- economía y precios (etapa 25)
# Todo sale del INDEC (pedido del autor: "los datos de inflación salen todos del indec"): el índice de precios al consumidor del país y de sus
# seis regiones con sus divisiones, categorías y bienes y servicios (IPC_INDEC, más arriba), las canastas básicas alimentaria y total del Gran
# Buenos Aires por mes y de las seis regiones del informe semestral de pobreza, el índice de salarios y el Estimador Mensual de Actividad
# Económica. Las variaciones del IPC son las que publica el INDEC, con un decimal: se controla que coincidan con las que salen del índice. Las
# regiones son grupos de aglomerados (Cuadro 5 de la metodología del IPC de 2019), no provincias: no van al perfil provincial, a Cruces ni a la
# tabla larga.
ECO_REG = {"Nacional": "nacional", "GBA": "gba", "Pampeana": "pampeana", "Noreste": "noreste", "Noroeste": "noroeste", "Cuyo": "cuyo", "Patagonia": "patagonia"}
ECO_NOM = {"nacional": "Todo el país", "gba": "Gran Buenos Aires", "pampeana": "Pampeana", "noreste": "Noreste", "noroeste": "Noroeste", "cuyo": "Cuyo",
           "patagonia": "Patagonia"}
assert set(IPC_INDEC.Region) == set(ECO_REG), "cambiaron las regiones del IPC del INDEC"
_ipr = IPC_INDEC.assign(reg=IPC_INDEC.Region.map(ECO_REG))
_ipr_ng = _ipr[_ipr.Codigo == "0"]
_ipr_i = _ipr_ng.pivot(index="periodo", columns="reg", values="Indice_IPC")
_ipr_m = _ipr_ng.pivot(index="periodo", columns="reg", values="v_m_IPC")
_ipr_a = _ipr_ng.pivot(index="periodo", columns="reg", values="v_i_a_IPC")
# control: lo que publica el INDEC con un decimal coincide con lo que sale del índice (la diferencia de redondeo no pasa de una décima)
for _ipr_pub, _ipr_n in ((_ipr_m, 1), (_ipr_a, 12)):
    _ipr_d = ((_ipr_i / _ipr_i.shift(_ipr_n) - 1) * 100 - _ipr_pub).abs().stack().dropna()
    assert len(_ipr_d) > 500 and _ipr_d.max() <= .1 + 1e-6, f"las variaciones del IPC no coinciden con el índice en {_ipr_d.idxmax()}"
_ipr_u = _ipr_i.index[-1]
_ipr_dic = f"{int(_ipr_u[:4]) - 1}-12"
_ipr_ant = f"{int(_ipr_u[:4]) - 1}{_ipr_u[4:]}"
ECO_REGIONES = [r for r in ECO_NOM if r != "nacional"]
inflacion_mensual = pd.DataFrame({"periodo": _ipr_i.index, "indice": _ipr_i.nacional.values, "mensual": _ipr_m.nacional.values,
                                  "interanual": _ipr_a.nacional.values, **{f"mensual_{r}": _ipr_m[r].values for r in ECO_REGIONES},
                                  **{f"interanual_{r}": _ipr_a[r].values for r in ECO_REGIONES}})
# la inflación de cada año completo, de diciembre a diciembre: la variación interanual de diciembre que publica el INDEC
_ipr_dd = _ipr_a[_ipr_a.index.str.endswith("-12")].dropna(subset=["nacional"])
inflacion_anual = pd.DataFrame({"anio": _ipr_dd.index.str[:4].astype(int), **{r: _ipr_dd[r].values for r in ECO_NOM}})
# por región en el último mes: en doce meses y en el mes (lo que publica el INDEC), en lo que va del año y cuántas veces subieron los precios
# desde diciembre de 2016 (del índice)
inflacion_regiones = pd.DataFrame([{"codigo": r, "region": ECO_NOM[r], "interanual": _ipr_a.at[_ipr_u, r], "mensual": _ipr_m.at[_ipr_u, r],
                                    "en_el_anio": (_ipr_i.at[_ipr_u, r] / _ipr_i.at[_ipr_dic, r] - 1) * 100,
                                    "veces_desde_dic_2016": _ipr_i.at[_ipr_u, r] / 100} for r in ECO_NOM])
# por rubro en el último mes: las doce divisiones, las tres categorías y los bienes y los servicios, en el país y en cada región
ECO_CLAS = {"Nivel general y divisiones COICOP": "division", "Categorias": "categoria", "Categorías": "categoria", "Bienes y servicios": "bienes_servicios"}
ECO_CORTO = {"01": "Alimentos", "02": "Alcohol y tabaco", "03": "Ropa y calzado", "04": "Vivienda, agua, luz y gas", "05": "Equipamiento del hogar",
             "06": "Salud", "07": "Transporte", "08": "Comunicación", "09": "Recreación y cultura", "10": "Educación", "11": "Restaurantes y hoteles",
             "12": "Otros bienes y servicios", "Estacional": "Estacionales", "Núcleo": "Núcleo", "Regulados": "Regulados", "B": "Bienes", "S": "Servicios"}
_ipr_r = _ipr[(_ipr.periodo == _ipr_u) & (_ipr.Codigo != "0")]
assert set(_ipr_r.Codigo) == set(ECO_CORTO) and set(_ipr_r.Clasificador) <= set(ECO_CLAS), "cambiaron los rubros del IPC del INDEC"
_ipr_ra = _ipr_r.pivot(index="Codigo", columns="reg", values="v_i_a_IPC")
_ipr_nom = _ipr_r[_ipr_r.reg == "nacional"].set_index("Codigo")
inflacion_rubros = pd.DataFrame([{"codigo": c, "grupo": ECO_CLAS[_ipr_nom.at[c, "Clasificador"]],
                                  "rubro": " ".join(str(_ipr_nom.at[c, "Descripcion"]).split()) if ECO_CLAS[_ipr_nom.at[c, "Clasificador"]] == "division" else ECO_CORTO[c],
                                  "corto": ECO_CORTO[c], "interanual": _ipr_nom.at[c, "v_i_a_IPC"], "mensual": _ipr_nom.at[c, "v_m_IPC"],
                                  **{f"interanual_{r}": _ipr_ra.at[c, r] for r in ECO_REGIONES}} for c in ECO_CORTO])
_ipr_div = inflacion_rubros[inflacion_rubros.grupo == "division"].sort_values("interanual")
# lo que va del año, del índice del país
_ipr_ytd = (_ipr_i.at[_ipr_u, "nacional"] / _ipr_i.at[_ipr_dic, "nacional"] - 1) * 100
_ipr_mx = _ipr_a.nacional.dropna()
_ipr_rg = inflacion_regiones[inflacion_regiones.codigo != "nacional"].sort_values("interanual")
_ipr_cat = inflacion_rubros.set_index("codigo")
# IPC con más detalle (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): los grupos y las clases que publica el INDEC por
# región (serie_ipc_aperturas.csv), en el último mes. El INDEC no publica este nivel para el país entero. Se muestra el nivel más fino de
# cada rama: si hay clase (carnes, verduras), no se repite su grupo (alimentos), así nada se cuenta dos veces en el mismo gráfico. Educación no
# tiene grupos: va la división entera
_ipa_b = (CRUDO / "indec_ipc_aperturas.csv").read_bytes()
try:
    _ipa_t = _ipa_b.decode("utf-8-sig")
except UnicodeDecodeError:
    _ipa_t = _ipa_b.decode("cp1252")
_ipa = pd.read_csv(io.StringIO(_ipa_t), sep=";", decimal=",", na_values="NA", dtype={"Codigo": str, "Periodo": str})
assert set(_ipa.Region) == set(ECO_REG) - {"Nacional"}, "cambiaron las regiones de las aperturas del IPC del INDEC"
_ipa["periodo"] = _ipa.Periodo.str[:4] + "-" + _ipa.Periodo.str[4:6]
_ipa["reg"] = _ipa.Region.map(ECO_REG)
# el mismo mes que el resto de la ficha (el archivo de divisiones), que puede bajarse otro día y traer un mes menos. Si las aperturas
# quedan atrás, el texto dice su propio mes
_ipa_u = min(_ipa.periodo.max(), _ipr_u)
_ipa_r = _ipa[(_ipa.periodo == _ipa_u) & (_ipa.Codigo != "0")]
_ipa_cod = sorted(set(_ipa_r.Codigo))
_ipa_hojas = [c for c in _ipa_cod if not any(o != c and o.startswith(c + ".") for o in _ipa_cod)]
# nombres que entran en una línea del gráfico: el del INDEC queda en descripcion_indec
IPA_NOM = {"01.1.1": "Pan y cereales", "01.1.2": "Carnes", "01.1.4": "Leche, lácteos y huevos", "01.1.5": "Aceites y grasas", "01.1.6": "Frutas",
           "01.1.7": "Verduras y legumbres", "01.1.8": "Azúcar y golosinas", "01.2.1": "Café, té, yerba y cacao",
           "01.2.2": "Aguas, gaseosas y jugos", "02.1": "Bebidas alcohólicas", "02.2": "Tabaco", "03.1": "Ropa", "03.2": "Calzado",
           "04.1.1": "Alquiler de la vivienda", "04.3": "Arreglos de la vivienda", "04.5": "Luz, gas y combustibles",
           "05.6": "Cuidado del hogar", "06.1": "Medicamentos", "06.4.1": "Prepagas", "07.1": "Compra de vehículos",
           "07.2.2": "Combustible del auto", "07.3": "Transporte público", "08.3": "Teléfono e internet", "09.1": "Electrónica",
           "09.4": "Recreación y cultura", "09.5": "Libros y papelería", "10": "Educación", "11.1": "Comer afuera", "12.1": "Cuidado personal"}
assert set(_ipa_hojas) == set(IPA_NOM), f"cambiaron las aperturas del IPC del INDEC: {sorted(set(_ipa_hojas) ^ set(IPA_NOM))}"
_ipa_ia = _ipa_r.pivot(index="Codigo", columns="reg", values="v_i_a_IPC")
_ipa_m = _ipa_r.pivot(index="Codigo", columns="reg", values="v_m_IPC")
# el INDEC publica dos aperturas solo en el Gran Buenos Aires (arreglos de la vivienda y electrónica): en las demás regiones quedan vacías
assert _ipa_ia.loc[_ipa_hojas, "gba"].notna().all() and _ipa_ia.loc[_ipa_hojas].notna().sum().min() >= len(_ipa_hojas) - 2, \
    "falta la variación en doce meses de alguna apertura del IPC"
_ipa_desc = _ipa_r.drop_duplicates("Codigo").set_index("Codigo").Descripcion_aperturas
inflacion_detalle = pd.DataFrame([{"codigo": c, "division": c[:2], "rubro": IPA_NOM[c],
                                   "descripcion_indec": (lambda t: t[:1].upper() + t[1:])(" ".join(str(_ipa_desc[c]).split())),
                                   **{f"interanual_{r}": _ipa_ia.at[c, r] for r in ECO_REGIONES},
                                   **{f"mensual_{r}": _ipa_m.at[c, r] for r in ECO_REGIONES}} for c in _ipa_hojas])
_ipa_g = _ipa[(_ipa.periodo == _ipa_u) & (_ipa.Codigo == "0")].set_index("reg")
# el nivel general de cada región tiene que ser el mismo del archivo de divisiones
for _ipa_rg in ECO_REGIONES:
    assert abs(_ipa_g.at[_ipa_rg, "v_i_a_IPC"] - _ipr_a.at[_ipa_u, _ipa_rg]) < .05, f"el nivel general de {_ipa_rg} no coincide entre los dos archivos del IPC"
IPA_RES = {"periodo": _ipa_u, "mes": _mes_per(_ipa_u), "n": len(_ipa_hojas), "general": {r: float(_ipa_g.at[r, "v_i_a_IPC"]) for r in ECO_REGIONES}}
IPC_RES = {
    "periodo": _ipr_u, "mes": _mes_per(_ipr_u), "anio": int(_ipr_u[:4]), "mes_ant": _mes_per(_ipr_ant),
    "mensual": float(_ipr_m.at[_ipr_u, "nacional"]), "interanual": float(_ipr_a.at[_ipr_u, "nacional"]), "en_el_anio": r1(_ipr_ytd),
    "ia_ant": float(_ipr_a.at[_ipr_ant, "nacional"]) if _ipr_ant in _ipr_a.index and pd.notna(_ipr_a.at[_ipr_ant, "nacional"]) else None,
    "anio_ult": int(inflacion_anual.anio.max()), "anual": float(inflacion_anual.nacional.iloc[-1]), "anio_ini": int(inflacion_anual.anio.min()),
    "anual_max_anio": int(inflacion_anual.loc[inflacion_anual.nacional.idxmax(), "anio"]), "anual_max": float(inflacion_anual.nacional.max()),
    "anual_min_anio": int(inflacion_anual.loc[inflacion_anual.nacional.idxmin(), "anio"]), "anual_min": float(inflacion_anual.nacional.min()),
    "ia_max": float(_ipr_mx.max()), "ia_max_mes": _mes_per(_ipr_mx.idxmax()), "ia_min": float(_ipr_mx.min()), "ia_min_mes": _mes_per(_ipr_mx.idxmin()),
    "ia_desde": _mes_per(_ipr_mx.index[0]), "m_desde": _mes_per(_ipr_m.nacional.dropna().index[0]), "base": _mes_per(_ipr_i.index[0]),
    "m_max": float(_ipr_m.nacional.max()), "m_max_mes": _mes_per(_ipr_m.nacional.idxmax()),
    "m_min": float(_ipr_m.nacional.min()), "m_min_mes": _mes_per(_ipr_m.nacional.idxmin()),
    "veces": round(float(_ipr_i.at[_ipr_u, "nacional"] / 100), 1),
    "reg_max": [_ipr_rg.iloc[-1].region, float(_ipr_rg.iloc[-1].interanual)], "reg_min": [_ipr_rg.iloc[0].region, float(_ipr_rg.iloc[0].interanual)],
    "div_max": [_ipr_div.iloc[-1].rubro, float(_ipr_div.iloc[-1].interanual)], "div_min": [_ipr_div.iloc[0].rubro, float(_ipr_div.iloc[0].interanual)],
    "div_alim": float(_ipr_cat.at["01", "interanual"]),
    "nucleo": float(_ipr_cat.at["Núcleo", "interanual"]), "regulados": float(_ipr_cat.at["Regulados", "interanual"]),
    "estacionales": float(_ipr_cat.at["Estacional", "interanual"]), "bienes": float(_ipr_cat.at["B", "interanual"]),
    "servicios": float(_ipr_cat.at["S", "interanual"]),
    # para el minigráfico de "En cifras": los últimos diez meses
    "mini_ia": [[p, float(v)] for p, v in _ipr_a.nacional.dropna().iloc[-10:].items()],
    "mini_m": [[p, float(v)] for p, v in _ipr_m.nacional.dropna().iloc[-10:].items()],
}
agregar(pd.DataFrame({"periodo": _ipr_i.index, "valor": _ipr_i.nacional.values}).assign(codigo_indec="00", territorio="Argentina"),
        "indice_precios_consumidor", "indice, diciembre de 2016 = 100", "INDEC, Indice de precios al consumidor")

# Canastas básicas alimentaria (línea de indigencia) y total (línea de pobreza) del Gran Buenos Aires, por mes desde abril de 2016: por adulto
# equivalente y para el hogar 2 de los tres hogares de ejemplo del INDEC (cuatro integrantes: un varón de 35 años, una mujer de 31, un hijo
# de 6 y una hija de 8), con las variaciones que publica el INDEC. Y las de las seis regiones, por adulto equivalente, del anexo del informe
# semestral de pobreza (01_descargar.py las suma edición por edición).
_cbx = pd.ExcelFile(CRUDO / "indec_canastas.xls")
es_mes = lambda x: isinstance(x, datetime.datetime)
_cnt_a = pd.read_excel(_cbx, "CBA-CBT", header=None)
_cnt_h = _cnt_a.index[_cnt_a[0].astype(str).str.strip().eq("Mes")][0]
assert "alimentaria" in str(_cnt_a.iat[_cnt_h, 1]).lower() and "total" in str(_cnt_a.iat[_cnt_h, 3]).lower(), "cambió la hoja de canastas del INDEC"
_cnt_a = _cnt_a[_cnt_a[0].map(es_mes)]
cnt_ = pd.DataFrame({"periodo": _cnt_a[0].map(lambda x: x.strftime("%Y-%m")).values, "cba": _cnt_a[1].astype(float).values,
                     "cbt": _cnt_a[3].astype(float).values})
_cnt_g = pd.read_excel(_cbx, "Hogares", header=None)
assert _cnt_g[0].astype(str).str.contains("Hogar 2: de cuatro integrantes, compuesto por un varón de 35 años, una mujer de 31 años, un hijo de 6 años "
                                         "y una hija de 8 años", regex=False).any(), "cambió el hogar 2 de las canastas del INDEC"
_cnt_gh = _cnt_g.index[_cnt_g[1].astype(str).str.strip().eq("Hogar 1")][0]
_cnt_c2 = [j for j in range(_cnt_g.shape[1]) if str(_cnt_g.iat[_cnt_gh, j]).strip() == "Hogar 2"]
assert len(_cnt_c2) == 2, "cambió la hoja de hogares de las canastas del INDEC"
_cnt_g = _cnt_g[_cnt_g[0].map(es_mes)]
cnt_ = cnt_.merge(pd.DataFrame({"periodo": _cnt_g[0].map(lambda x: x.strftime("%Y-%m")).values, "cba_hogar": _cnt_g[_cnt_c2[0]].astype(float).values,
                                "cbt_hogar": _cnt_g[_cnt_c2[1]].astype(float).values}), on="periodo", how="left", validate="1:1")
_cnt_v = pd.read_excel(_cbx, "Variaciones", header=None)
_cnt_vh = _cnt_v.index[_cnt_v[0].astype(str).str.strip().eq("Mes")][0]
assert "alimentaria" in str(_cnt_v.iat[_cnt_vh, 1]).lower() and "total" in str(_cnt_v.iat[_cnt_vh, 4]).lower(), "cambió la hoja de variaciones de las canastas"
_cnt_v = _cnt_v[_cnt_v[0].map(es_mes)]
cnt_ = cnt_.merge(pd.DataFrame({"periodo": _cnt_v[0].map(lambda x: x.strftime("%Y-%m")).values,
                                **{k: pd.to_numeric(_cnt_v[j], errors="coerce").values for k, j in (("mensual_cba", 1), ("interanual_cba", 2), ("mensual_cbt", 4), ("interanual_cbt", 5))}}),
                  on="periodo", how="left", validate="1:1")
assert cnt_.periodo.is_unique and cnt_.periodo.is_monotonic_increasing and cnt_.cbt_hogar.notna().all(), "faltan meses en las canastas del INDEC"
assert (cnt_.cbt_hogar / cnt_.cbt).between(3.08, 3.10).all(), "el hogar 2 de las canastas ya no es de 3,09 adultos equivalentes"
cnt_["interanual_ipc_gba"] = cnt_.periodo.map(_ipr_a.gba)
canasta_mensual = cnt_
_cnt_u = cnt_.iloc[-1]
_cnt_r = pd.read_csv(CRUDO / "indec_canastas_regiones.csv")
_cnt_ru = _cnt_r.periodo.max()
_cnt_rl = _cnt_r[_cnt_r.periodo == _cnt_ru].set_index("region")
_cnt_ra = _cnt_r[_cnt_r.periodo == f"{int(_cnt_ru[:4]) - 1}{_cnt_ru[4:]}"].set_index("region")
assert len(_cnt_rl) == 6, "faltan regiones en las canastas del último mes"
# control: la canasta total del Gran Buenos Aires del informe semestral es la misma que la de la serie mensual
_cnt_gba = cnt_.set_index("periodo").cbt.get(_cnt_ru)
assert _cnt_gba is None or abs(_cnt_rl.at["gba", "cbt"] / _cnt_gba - 1) < .001, "las canastas por región no coinciden con la del Gran Buenos Aires"
canasta_regiones = pd.DataFrame([{"codigo": r, "region": ECO_NOM[r], "periodo": _cnt_ru, "cba": _cnt_rl.at[r, "cba"], "cbt": _cnt_rl.at[r, "cbt"],
                                  "cbt_anio_anterior": _cnt_ra.at[r, "cbt"] if r in _cnt_ra.index else None,
                                  "interanual_cbt": (_cnt_rl.at[r, "cbt"] / _cnt_ra.at[r, "cbt"] - 1) * 100 if r in _cnt_ra.index else None}
                                 for r in ECO_REGIONES])
_cnt_ro = canasta_regiones.sort_values("cbt")
CNT_RES = {
    "periodo": _cnt_u.periodo, "mes": _mes_per(_cnt_u.periodo), "desde": _mes_per(cnt_.periodo.iloc[0]), "anio_ini": int(cnt_.periodo.iloc[0][:4]),
    "anio": int(_cnt_u.periodo[:4]), "adultos_hogar": round(float(_cnt_u.cbt_hogar / _cnt_u.cbt), 2),
    "cba": float(_cnt_u.cba), "cbt": float(_cnt_u.cbt), "cba_hogar": float(_cnt_u.cba_hogar), "cbt_hogar": float(_cnt_u.cbt_hogar),
    "ia_cba": float(_cnt_u.interanual_cba), "ia_cbt": float(_cnt_u.interanual_cbt), "m_cbt": float(_cnt_u.mensual_cbt),
    "ia_ipc_gba": float(_cnt_u.interanual_ipc_gba) if pd.notna(_cnt_u.interanual_ipc_gba) else None,
    "reg_mes": _mes_per(_cnt_ru), "reg_max": [_cnt_ro.iloc[-1].region, float(_cnt_ro.iloc[-1].cbt)], "reg_min": [_cnt_ro.iloc[0].region, float(_cnt_ro.iloc[0].cbt)],
    "reg_gba": float(_cnt_rl.at["gba", "cbt"]),
    "mini": [[p, float(v)] for p, v in cnt_.set_index("periodo").cbt_hogar.iloc[-10:].items()],
}

# El salario mínimo, vital y móvil frente a la canasta básica total de un hogar de cuatro integrantes, el hogar 2 del INDEC de arriba
# (f-salario-minimo, 14 de noviembre de 2026, fuentes nuevas aprobadas por el autor). El salario mínimo es el que fija el Consejo del Salario
# para cada mes (la serie trae también los aumentos ya fijados para los meses que vienen) y la canasta, la del Gran Buenos Aires: es la
# referencia del INDEC para la línea de pobreza. Se comparan solo los meses que tienen las dos. Prefijo de este bloque: _smv
_smv = pd.read_csv(CRUDO / "smvm.csv", parse_dates=["indice_tiempo"])
assert list(_smv.columns) == ["indice_tiempo", "salario_minimo_vital_movil_mensual"], "cambió la serie del salario mínimo"
_smv["periodo"] = _smv.indice_tiempo.dt.strftime("%Y-%m")
_smv = _smv.dropna(subset=["salario_minimo_vital_movil_mensual"]).rename(columns={"salario_minimo_vital_movil_mensual": "salario_minimo"})
assert _smv.periodo.is_unique and _smv.salario_minimo.gt(0).all(), "el salario mínimo tiene meses repetidos o en cero"
smv_canasta = _smv[["periodo", "salario_minimo"]].merge(cnt_[["periodo", "cba_hogar", "cbt_hogar"]], on="periodo", how="inner", validate="1:1")
smv_canasta["pct_canasta_total"] = smv_canasta.salario_minimo / smv_canasta.cbt_hogar * 100
smv_canasta["pct_canasta_alimentaria"] = smv_canasta.salario_minimo / smv_canasta.cba_hogar * 100
# si la serie del salario mínimo se atrasa, la ficha dice su último mes con las dos y el aviso de dato atrasado lo marca: no frena el armado
assert len(smv_canasta) >= 100, "el salario mínimo y la canasta tienen pocos meses en común"
smv_canasta = smv_canasta.round(4)
_smv_u, _smv_0 = smv_canasta.iloc[-1], smv_canasta.iloc[0]
_smv_mx, _smv_mn = smv_canasta.loc[smv_canasta.pct_canasta_total.idxmax()], smv_canasta.loc[smv_canasta.pct_canasta_total.idxmin()]
_smv_fij = _smv[_smv.periodo > _smv_u.periodo]
_smv_a = smv_canasta[smv_canasta.periodo == f"{int(_smv_u.periodo[:4]) - 1}{_smv_u.periodo[4:]}"]
# la factura de luz de una casa del Gran Buenos Aires (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026, que pasó la página de
# tarifas del ENRE): con cada cuadro tarifario de Edenor y Edesur desde noviembre de 1995 (enre_cuadros.json.gz, 01_descargar.py), lo que
# paga por mes, sin impuestos, una casa que consume 150, 250 o 400 kWh por mes: el cargo fijo y el variable de la categoría que le toca. Hasta
# 2016 la facturación era bimestral (el doble de consumo, y la factura se divide por dos). La tarifa es la general hasta agosto de 2022 y,
# desde la segmentación de septiembre de 2022, la de los usuarios sin subsidio (nivel 1 o "sin subsidio"). De marzo de 2016 a noviembre de
# 2017 los cuadros traen columnas para los usuarios que ahorraron: se usa "Sin ahorro". Los cuadros de la tarifa social no se usan. Prefijo enr_
ENR_CONSUMOS = (150, 250, 400)


def enr_num(x):
    try:
        return float(str(x).strip().replace(",", ""))
    except ValueError:
        return None


def enr_rango(txt):
    m = re.search(r"(\d+)\s*-\s*(\d+)", txt)
    if m:
        return int(m.group(1)), int(m.group(2))
    m = re.search(r"\+\s*(\d+)", txt)
    return (int(m.group(1)) + 1, 10 ** 9) if m else None


def enr_leer(html):
    """Los tramos residenciales de un cuadro: {(sección, empresa): {(categoría, rango): {per, cf, cv, cv_base, cv_exc}}}"""
    sec, out = "general", {}
    for p_ in re.split(r"(<table.*?</table>)", html, flags=re.S | re.I):
        if not p_.lower().startswith("<table"):
            for h in re.findall(r"Tarifa 1 - R[^<\[]{0,60}|Usuarios Generales", re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", p_))):
                hl = h.lower()
                sec = ("pleno" if "nivel 1" in hl or "sin subsidio" in hl else "n2" if "nivel 2" in hl else "n3" if "nivel 3" in hl
                       else "subsidio" if "con subsidio" in hl else "fin" if "generales" in hl else sec)
            continue
        if sec == "fin":
            continue
        try:
            t = pd.read_html(io.StringIO(p_), thousands=None)[0].fillna("").astype(str)
        except ValueError:
            continue
        # la fila con la categoría (R1, Tarifa 1 - R2...) y las empresas: la primera o, con las columnas de ahorro, la segunda
        h = next((i for i in range(min(3, len(t))) if re.match(r"^(Tarifa 1\s*-\s*)?R\s*\d+\b", t.iat[i, 0].strip())), None)
        if h is None:
            continue
        cat = int(re.search(r"R\s*(\d+)", t.iat[h, 0]).group(1))
        cols = {}
        for j in range(2, t.shape[1]):
            e = t.iat[h, j].strip().upper()
            if e in ("EDENOR", "EDESUR") and e not in cols:  # la primera columna de cada empresa ("Sin ahorro")
                cols[e] = j
        for i in range(h + 1, len(t)):
            lab, uni = t.iat[i, 0].strip(), t.iat[i, 1]
            for e, j in cols.items():
                v = enr_num(t.iat[i, j])
                if v is None:
                    continue
                d = out.setdefault((sec, e), {}).setdefault((cat, enr_rango(lab)), {})
                ll = lab.lower()
                if ll.startswith("cargo fijo"):
                    d["cf"], d["per"] = v, "bim" if "bim" in uni else "mes"
                elif "excedente" in ll:
                    d["cv_exc"] = v
                elif "base" in ll:
                    d["cv_base"] = v
                elif ll.startswith("cargo variable"):
                    d["cv"] = v
    # el cargo fijo y el variable de un tramo pueden venir en filas con el mismo rango o el variable sin rango: se unen por categoría
    for k, cats in out.items():
        for (c, rg), d in list(cats.items()):
            if "cf" not in d and rg is None:
                otro = next((x for (c2, r2), x in cats.items() if c2 == c and "cf" in x), None)
                if otro is not None:
                    otro.update({a: b for a, b in d.items() if a not in otro})
                    del cats[(c, rg)]
    return out


def enr_factura(cats, kwh_mes, base=None):
    """La factura mensual sin impuestos de un consumo: el cargo fijo y el variable de la categoría que le corresponde"""
    per = next((d["per"] for d in cats.values() if "per" in d), "mes")
    c = kwh_mes * (2 if per == "bim" else 1)
    for (cat, rg), d in sorted(cats.items(), key=lambda x: (x[0][0], (x[0][1] or (0, 0))[0])):
        lo, hi = rg if rg else ((0, 300) if per == "bim" and cat == 1 else (301, 10 ** 9) if per == "bim" else (None, None))
        if lo is None or not lo <= c <= hi or "cf" not in d:
            continue
        if "cv" in d:
            var = d["cv"] * c
        elif "cv_base" in d and base:
            var = d["cv_base"] * min(c, base) + d.get("cv_exc", d["cv_base"]) * max(c - base, 0)
        else:
            return None
        return (d["cf"] + var) / (2 if per == "bim" else 1)
    return None


# consumo base de los usuarios con subsidio (nota de los cuadros desde 2024): 300 kWh por mes de diciembre a febrero y de mayo a agosto, y
# 150 kWh en los demás meses
ENR_BASE_NOTA = "Períodos dic/feb y mayo/agosto: consumo base de 300 kWh/mes. Períodos marzo/abril y septiembre/noviembre: consumo base de 150 kWh/mes"
_enr_g = json.loads(gzip.decompress((CRUDO / "enre_cuadros.json.gz").read_bytes()))
_enr_f = []
for _enr_doc, _enr_v in _enr_g.items():
    _enr_m = re.search(r"del (\d{2})-(\d{4})", _enr_v["titulo"])
    _enr_txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", _enr_v["html"]))
    # los cuadros de la tarifa social y las variantes con ahorro de febrero de 2016 no son la tarifa general
    if not _enr_m or "Tarifario Social" in _enr_txt[:3000] or "(" in _enr_v["titulo"]:
        continue
    _enr_t = enr_leer(_enr_v["html"])
    _enr_sec = "pleno" if any(k[0] == "pleno" for k in _enr_t) else "general"
    _enr_mes = f"{_enr_m.group(2)}-{_enr_m.group(1)}"
    _enr_base = (300 if int(_enr_m.group(1)) in (12, 1, 2, 5, 6, 7, 8) else 150) if ENR_BASE_NOTA in _enr_txt else None
    for _enr_e in ("EDENOR", "EDESUR"):
        if (_enr_sec, _enr_e) not in _enr_t:
            continue
        fila = {"mes": _enr_mes, "orden": _enr_v["orden"], "empresa": _enr_e.lower()}
        for c in ENR_CONSUMOS:
            fila[f"k{c}"] = enr_factura(_enr_t[(_enr_sec, _enr_e)], c)
            fila[f"s{c}"] = (enr_factura(_enr_t[("subsidio", _enr_e)], c, _enr_base)
                             if ("subsidio", _enr_e) in _enr_t and _enr_base else None)
        _enr_f.append(fila)
_enr_d = pd.DataFrame(_enr_f)
assert _enr_d[[f"k{c}" for c in ENR_CONSUMOS]].notna().all().all(), \
    f"cuadros del ENRE sin la factura de algún consumo: {sorted(_enr_d[_enr_d[[f'k{c}' for c in ENR_CONSUMOS]].isna().any(axis=1)].mes)}"
# en un mes con más de un cuadro, el más nuevo (el primero del índice del ENRE)
_enr_d = _enr_d.sort_values("orden").drop_duplicates(["mes", "empresa"])
assert _enr_d.mes.nunique() >= 300 and (_enr_d.groupby("mes").empresa.nunique() == 2).all(), "faltan cuadros del ENRE o una de las dos empresas"
_enr_p = _enr_d.pivot(index="mes", columns="empresa", values=[f"k{c}" for c in ENR_CONSUMOS] + [f"s{c}" for c in ENR_CONSUMOS])
_enr_p.columns = [f"{e}_{'sin' if k[0] == 'k' else 'con'}_subsidio_{k[1:]}" for k, e in _enr_p.columns]
# cada mes, el último cuadro vigente: los meses sin cuadro nuevo repiten el anterior
_enr_meses = pd.period_range(_enr_p.index.min(), _enr_p.index.max(), freq="M").strftime("%Y-%m")
tarifa_luz = _enr_p.reindex(_enr_meses).ffill().rename_axis("periodo").reset_index()
for c in ENR_CONSUMOS:
    tarifa_luz[f"promedio_{c}"] = (tarifa_luz[f"edenor_sin_subsidio_{c}"] + tarifa_luz[f"edesur_sin_subsidio_{c}"]) / 2
    tarifa_luz[f"promedio_con_subsidio_{c}"] = (tarifa_luz[f"edenor_con_subsidio_{c}"] + tarifa_luz[f"edesur_con_subsidio_{c}"]) / 2
tarifa_luz = tarifa_luz.merge(_smv[["periodo", "salario_minimo"]], on="periodo", how="left")
for c in ENR_CONSUMOS:
    tarifa_luz[f"pct_salario_minimo_{c}"] = tarifa_luz[f"promedio_{c}"] / tarifa_luz.salario_minimo * 100
# las columnas con subsidio solo existen desde que hay cuadros con y sin subsidio: antes quedan vacías (el ffill las deja vacías)
tarifa_luz = tarifa_luz[["periodo", *[f"{e}_sin_subsidio_{c}" for c in ENR_CONSUMOS for e in ("edenor", "edesur")],
                         *[f"promedio_{c}" for c in ENR_CONSUMOS], *[f"promedio_con_subsidio_{c}" for c in ENR_CONSUMOS],
                         "salario_minimo", *[f"pct_salario_minimo_{c}" for c in ENR_CONSUMOS]]].round(4)
_enr_u = tarifa_luz.iloc[-1]
_enr_s = tarifa_luz.dropna(subset=["pct_salario_minimo_250"])
_enr_0 = _enr_s.iloc[0]
_enr_mn, _enr_mx = _enr_s.loc[_enr_s.pct_salario_minimo_250.idxmin()], _enr_s.loc[_enr_s.pct_salario_minimo_250.idxmax()]
# el tramo más largo con la misma factura de 250 kWh (el congelamiento)
_enr_r = (tarifa_luz.promedio_250.round(2) != tarifa_luz.promedio_250.round(2).shift()).cumsum()
_enr_c = tarifa_luz.groupby(_enr_r).periodo.agg(["first", "last", "size"]).sort_values("size").iloc[-1]
ENR_RES = {"mes": _mes_per(_enr_u.periodo), "desde": _mes_per(tarifa_luz.periodo.iloc[0]), "anio_ini": int(tarifa_luz.periodo.iloc[0][:4]),
           "smvm_desde": _mes_per(_enr_0.periodo), "smvm_hasta": _mes_per(_enr_s.periodo.iloc[-1]),
           **{f"f{c}": float(_enr_u[f"promedio_{c}"]) for c in ENR_CONSUMOS},
           **{f"s{c}": (float(_enr_u[f"promedio_con_subsidio_{c}"]) if pd.notna(_enr_u[f"promedio_con_subsidio_{c}"]) else None) for c in ENR_CONSUMOS},
           "edenor": float(_enr_u.edenor_sin_subsidio_250), "edesur": float(_enr_u.edesur_sin_subsidio_250),
           "pct": r1(_enr_s.pct_salario_minimo_250.iloc[-1]), "pct_ini": r1(_enr_0.pct_salario_minimo_250),
           **{f"pct{c}": r1(_enr_s[f"pct_salario_minimo_{c}"].iloc[-1]) for c in ENR_CONSUMOS},
           **{f"pct_ini{c}": r1(_enr_0[f"pct_salario_minimo_{c}"]) for c in ENR_CONSUMOS},
           "min": [_mes_per(_enr_mn.periodo), round(float(_enr_mn.pct_salario_minimo_250), 2)],
           "max": [_mes_per(_enr_mx.periodo), r1(_enr_mx.pct_salario_minimo_250)],
           "congelada": [_mes_per(_enr_c["first"]), _mes_per(_enr_c["last"]), round(int(_enr_c["size"]) / 12, 1)],
           "f250_congelada": float(tarifa_luz.loc[tarifa_luz.periodo == _enr_c["first"], "promedio_250"].iloc[0])}
SMV_RES = {
    "mes": _mes_per(_smv_u.periodo), "anio": int(_smv_u.periodo[:4]), "desde": _mes_per(_smv_0.periodo), "anio_ini": int(_smv_0.periodo[:4]),
    "smvm": float(_smv_u.salario_minimo), "cbt_hogar": float(_smv_u.cbt_hogar), "pct": float(_smv_u.pct_canasta_total),
    "pct_cba": float(_smv_u.pct_canasta_alimentaria), "pct_ini": float(_smv_0.pct_canasta_total),
    "pct_anio_ant": float(_smv_a.pct_canasta_total.iloc[0]) if len(_smv_a) else None,
    "max": [_mes_per(_smv_mx.periodo), float(_smv_mx.pct_canasta_total)], "min": [_mes_per(_smv_mn.periodo), float(_smv_mn.pct_canasta_total)],
    # los aumentos ya fijados: el último mes de la serie y su valor (la canasta de esos meses todavía no se conoce)
    "fijado_hasta": _mes_per(_smv_fij.periodo.iloc[-1]) if len(_smv_fij) else None,
    "fijado_valor": float(_smv_fij.salario_minimo.iloc[-1]) if len(_smv_fij) else None,
    "mini": [[p, float(v)] for p, v in smv_canasta.set_index("periodo").pct_canasta_total.iloc[-10:].items()],
}
for _smv_c, _smv_v, _smv_un in [("salario_minimo", "salario_minimo_vital_movil", "pesos corrientes por mes"),
                                 ("pct_canasta_total", "salario_minimo_pct_canasta_total_hogar", "%")]:
    _smv_d = smv_canasta[["periodo", _smv_c]].rename(columns={_smv_c: "valor"})
    _smv_d["codigo_indec"], _smv_d["territorio"] = "00", "Argentina"
    agregar(_smv_d, _smv_v, _smv_un, "Consejo Nacional del Empleo, la Productividad y el Salario Mínimo, Vital y Móvil, e INDEC" if _smv_c != "salario_minimo"
            else "Consejo Nacional del Empleo, la Productividad y el Salario Mínimo, Vital y Móvil")

# Tabla de equivalencias del INDEC (etapa 5 del plan de mejora, octubre de 2026): las unidades de adulto equivalente de cada edad y sexo,
# de la misma planilla de las canastas, para la calculadora del artículo de la canasta por región. Se controla con los tres hogares de
# ejemplo que publica el INDEC en esa hoja.
_cnt_e = pd.read_excel(_cbx, "Tabla de adulto equivalente", header=None)
_cnt_eh = _cnt_e.index[_cnt_e[0].astype(str).str.strip().eq("Edad")][0]
assert [str(_cnt_e.iat[_cnt_eh, j]).strip() for j in (1, 2)] == ["Mujeres", "Varones"], "cambió la tabla de adulto equivalente del INDEC"
_cnt_ef = []
for _, _r in _cnt_e.iloc[_cnt_eh + 1:].iterrows():
    _t = str(_r[0]).strip()
    if pd.isna(_r[1]) or pd.isna(_r[2]):
        if _cnt_ef:
            break
        continue
    _t = re.sub(r"(\d)(a[ñn]os?)$", r"\1 \2", _t)
    if re.fullmatch(r"[Mm]enor de 1 año", _t):
        _d, _h, _t = 0, 0, "Menos de 1 año"
    elif re.fullmatch(r"más de (\d+) años", _t, re.I):
        _d, _h, _t = int(re.search(r"\d+", _t).group()) + 1, None, "Más de " + re.search(r"\d+", _t).group() + " años"
    elif re.fullmatch(r"(\d+) a (\d+) años", _t):
        _d, _h = map(int, re.findall(r"\d+", _t))
    elif re.fullmatch(r"(\d+) años?", _t):
        _d = _h = int(re.search(r"\d+", _t).group())
    else:
        raise AssertionError(f"una edad de la tabla de adulto equivalente que no se reconoce: {_t}")
    _cnt_ef.append({"edad": _t, "edad_desde": _d, "edad_hasta": _h, "mujeres": float(_r[1]), "varones": float(_r[2])})
adulto_equivalente = pd.DataFrame(_cnt_ef).astype({"edad_hasta": "Int64"})
assert len(adulto_equivalente) >= 20 and adulto_equivalente.edad_desde.is_monotonic_increasing, "faltan edades en la tabla de adulto equivalente"


def _ae(edad, sexo):
    f = adulto_equivalente[(adulto_equivalente.edad_desde <= edad) & (adulto_equivalente.edad_hasta.fillna(200) >= edad)]
    assert len(f) == 1, f"la edad {edad} no está una sola vez en la tabla de adulto equivalente"
    return float(f[sexo].iloc[0])


# los tres hogares de ejemplo del INDEC: 2,46, 3,09 y 3,25 adultos equivalentes
for _hog, _v in (([(35, "mujeres"), (18, "varones"), (61, "mujeres")], 2.46), ([(35, "varones"), (31, "mujeres"), (6, "varones"), (8, "mujeres")], 3.09),
                 ([(30, "varones"), (30, "mujeres"), (5, "varones"), (3, "varones"), (1, "varones")], 3.25)):
    assert abs(sum(_ae(e, s) for e, s in _hog) - _v) < .005, f"la tabla de adulto equivalente no da los {_v} de un hogar de ejemplo del INDEC"

# Índice de salarios del INDEC (octubre de 2016 = 100): sector privado registrado, sector público y total registrado, en pesos de igual valor
# con el IPC del país (diciembre de 2016 = 100, el primer mes del IPC). El del sector no registrado no se compara con los precios del mismo mes:
# sale de la Encuesta Permanente de Hogares y tiene cinco meses de rezago.
_srl = pd.read_csv(CRUDO / "indec_indice_salarios.csv", sep=";", decimal=",", na_values="NA", encoding="cp1252")
assert list(_srl.columns) == ["periodo", "IS_sector_privado_registrado", "IS_sector_publico", "IS_total_registrado", "IS_sector_no_registrado", "IS_indice_total"], \
    "cambiaron las columnas del índice de salarios del INDEC"
_srl = _srl.assign(periodo=pd.to_datetime(_srl.periodo, format="%d/%m/%Y").dt.strftime("%Y-%m")).set_index("periodo")
_srl.columns = ["privado", "publico", "registrado", "no_registrado", "total"]
assert abs(_srl.at["2016-10", "privado"] - 100) < 1e-6 and _srl.index.is_unique, "el índice de salarios del INDEC cambió de base"
_srl_n = _srl.loc[(_srl.index >= "2016-12") & _srl.index.isin(_ipc_ng.index), ["privado", "publico", "registrado"]].dropna()
_srl_r = _srl_n.div(_srl_n.loc["2016-12"]).mul(100).div(_ipc_ng[_srl_n.index].values / 100, axis=0)
_srl_ia = (_srl_r / _srl_r.shift(12) - 1) * 100
_srl_u = _srl_r.index[-1]
_srl_12 = f"{int(_srl_u[:4]) - 1}{_srl_u[4:]}"
salario_real_mensual = pd.DataFrame({"periodo": _srl_r.index, **{k: _srl_r[k].values for k in _srl_r.columns},
                                     **{f"interanual_real_{k}": _srl_ia[k].values for k in _srl_r.columns}})
_srl_pmax, _srl_pmin = _srl_r.privado.idxmax(), _srl_r.privado.idxmin()
SRL_RES = {
    "periodo": _srl_u, "mes": _mes_per(_srl_u), "mes_ant": _mes_per(_srl_12), "base": _mes_per("2016-12"),
    "anio_ini": int(_srl_r.index[0][:4]), "anio": int(_srl_u[:4]),
    "real_priv": r1(_srl_ia.at[_srl_u, "privado"]), "real_pub": r1(_srl_ia.at[_srl_u, "publico"]), "real_reg": r1(_srl_ia.at[_srl_u, "registrado"]),
    "nom_priv": r1((_srl.at[_srl_u, "privado"] / _srl.at[_srl_12, "privado"] - 1) * 100),
    "nom_pub": r1((_srl.at[_srl_u, "publico"] / _srl.at[_srl_12, "publico"] - 1) * 100),
    "ipc": float(_ipr_a.at[_srl_u, "nacional"]),
    "vs_base_priv": r1(_srl_r.at[_srl_u, "privado"] - 100), "vs_base_pub": r1(_srl_r.at[_srl_u, "publico"] - 100),
    "max_priv_mes": _mes_per(_srl_pmax), "max_priv": r1(_srl_r.at[_srl_pmax, "privado"]),
    "min_priv_mes": _mes_per(_srl_pmin), "min_priv": r1(_srl_r.at[_srl_pmin, "privado"]),
    "mini": [[p, float(v)] for p, v in _srl_ia.privado.dropna().iloc[-10:].items()],
}
# El salario real en cada gobierno (etapa 5 del plan de mejora, artículo del salario real): del último mes antes de que asuma cada presidente
# (o del comienzo de la serie) al último mes antes de que asuma el siguiente (o al último mes con dato). Sin los interinos de 2001 y 2002
_srg_pr = pd.read_csv(RAIZ / "datos" / "manual" / "presidentes.csv", parse_dates=["inicio"])
_srg_pr = _srg_pr[~_srg_pr.interino].sort_values("inicio").reset_index(drop=True)
_srg_ant = lambda fecha: (pd.Period(fecha, "M") - 1).strftime("%Y-%m")
SRL_RES["gobiernos"] = []
for _i, _p in _srg_pr.iterrows():
    _d = max(_srg_ant(_p.inicio), _srl_r.index[0])
    _h = min(_srg_ant(_srg_pr.inicio[_i + 1]), _srl_u) if _i + 1 < len(_srg_pr) else _srl_u
    if _d >= _h or _d not in _srl_r.index or _h not in _srl_r.index:
        continue
    SRL_RES["gobiernos"].append({"presidente": _p.nombre, "corto": " ".join(_p.nombre.split()[1:]), "desde": _mes_per(_d), "hasta": _mes_per(_h),
                                 "desde_p": _d, "parcial": _d != _srg_ant(_p.inicio), "en_curso": _h == _srl_u,
                                 "priv": r1((_srl_r.at[_h, "privado"] / _srl_r.at[_d, "privado"] - 1) * 100),
                                 "pub": r1((_srl_r.at[_h, "publico"] / _srl_r.at[_d, "publico"] - 1) * 100)})
assert SRL_RES["gobiernos"] and SRL_RES["gobiernos"][-1]["en_curso"], "el salario real por gobierno no llega al último mes"
# reescritura del artículo (2 de noviembre de 2026): en cuántos meses el salario real le ganó al del mismo mes del año anterior y los extremos.
# Va en el resumen porque el texto del artículo se arma antes de que llegue su tabla, que es diferida
_srl_iad = _srl_ia.dropna()
SRL_RES.update({
    "ia_desde": _mes_per(_srl_iad.index[0]), "ia_n": int(len(_srl_iad)),
    "ia_pos_priv": int((_srl_iad.privado > 0).sum()), "ia_pos_pub": int((_srl_iad.publico > 0).sum()),
    "ia_max_priv": [_mes_per(_srl_iad.privado.idxmax()), r1(float(_srl_iad.privado.max()))],
    "ia_min_priv": [_mes_per(_srl_iad.privado.idxmin()), r1(float(_srl_iad.privado.min()))],
    "vs_base_reg": r1(_srl_r.at[_srl_u, "registrado"] - 100),
})

# Estimador Mensual de Actividad Económica (INDEC, base 2004 = 100): la serie original con su variación contra el mismo mes del año anterior
# y la desestacionalizada con su variación contra el mes anterior, desde 2004, y los quince sectores (sin los impuestos netos de subsidios).
# El INDEC revisa toda la serie cada mes.
_ema = pd.read_excel(CRUDO / "indec_emae.xls", header=None)
_ema_h = _ema.index[_ema[0].astype(str).str.strip().str.lower().str.startswith("per")][0]
assert "original" in str(_ema.iat[_ema_h, 2]).lower() and "desestacionalizada" in str(_ema.iat[_ema_h, 4]).lower(), "cambió el EMAE del INDEC"
_ema = _ema.iloc[_ema_h + 1:].assign(anio=lambda x: pd.to_numeric(x[0], errors="coerce").ffill())
_ema = _ema[_ema[1].astype(str).str.strip().str.lower().isin(MES)]
_ema_per = [f"{int(a)}-{MES.index(str(m).strip().lower()) + 1:02d}" for a, m in zip(_ema.anio, _ema[1])]
actividad_mensual = pd.DataFrame({"periodo": _ema_per, "original": pd.to_numeric(_ema[2]).values, "interanual": pd.to_numeric(_ema[3]).values,
                                  "desestacionalizada": pd.to_numeric(_ema[4]).values, "mensual_desest": pd.to_numeric(_ema[5], errors="coerce").values})
actividad_mensual.loc[actividad_mensual.periodo < "2005-01", "interanual"] = None  # el primer año no tiene con qué compararse
assert actividad_mensual.periodo.is_unique and list(actividad_mensual.periodo) == list(pd.period_range(actividad_mensual.periodo.iloc[0],
       actividad_mensual.periodo.iloc[-1], freq="M").strftime("%Y-%m")), "faltan meses en el EMAE del INDEC"
_ems = pd.read_excel(CRUDO / "indec_emae_actividad.xls", "Tabla Letras", header=None)
_ems_h = _ems.index[_ems[0].astype(str).str.strip().str.lower().str.startswith("per")][0]
EMA_SECTOR = {"A": ("Agricultura, ganadería, caza y silvicultura", "Agro", "el agro"), "B": ("Pesca", "Pesca", "la pesca"),
              "C": ("Explotación de minas y canteras", "Minas y canteras", "la explotación de minas y canteras"),
              "D": ("Industria manufacturera", "Industria", "la industria"), "E": ("Electricidad, gas y agua", "Electricidad, gas y agua", "la electricidad, el gas y el agua"),
              "F": ("Construcción", "Construcción", "la construcción"), "G": ("Comercio mayorista, minorista y reparaciones", "Comercio", "el comercio"),
              "H": ("Hoteles y restaurantes", "Hoteles y restaurantes", "los hoteles y restaurantes"),
              "I": ("Transporte y comunicaciones", "Transporte", "el transporte y las comunicaciones"), "J": ("Intermediación financiera", "Finanzas", "la intermediación financiera"),
              "K": ("Actividades inmobiliarias, empresariales y de alquiler", "Inmobiliarias", "las actividades inmobiliarias y empresariales"),
              "L": ("Administración pública, defensa y seguridad social obligatoria", "Administración pública", "la administración pública"),
              "M": ("Enseñanza", "Enseñanza", "la enseñanza"), "N": ("Servicios sociales y de salud", "Salud", "los servicios sociales y de salud"),
              "O": ("Otros servicios comunitarios, sociales y personales", "Otros servicios", "los otros servicios comunitarios, sociales y personales")}
_ems_cols = {str(_ems.iat[_ems_h, j]).strip()[:1]: j for j in range(2, _ems.shape[1]) if re.match(r"^[A-O] -", str(_ems.iat[_ems_h, j]).strip())}
assert list(_ems_cols) == list(EMA_SECTOR), "cambiaron los sectores del EMAE del INDEC"
_ems = _ems.iloc[_ems_h + 1:].assign(anio=lambda x: pd.to_numeric(x[0], errors="coerce").ffill())
_ems = _ems[_ems[1].astype(str).str.strip().str.lower().isin(MES)]
_ems_i = pd.DataFrame({s: pd.to_numeric(_ems[j]).values for s, j in _ems_cols.items()},
                      index=[f"{int(a)}-{MES.index(str(m).strip().lower()) + 1:02d}" for a, m in zip(_ems.anio, _ems[1])])
assert _ems_i.index[-1] == actividad_mensual.periodo.iloc[-1], "el EMAE por sector no llega al mismo mes que el total"
_ema_o = actividad_mensual.set_index("periodo").original
actividad_sectores = pd.DataFrame([{"letra": s, "sector": n, "corto": c, "doce_meses": (_ems_i[s].iloc[-12:].mean() / _ems_i[s].iloc[-24:-12].mean() - 1) * 100,
                                    "interanual": (_ems_i[s].iloc[-1] / _ems_i[s].iloc[-13] - 1) * 100} for s, (n, c, _) in EMA_SECTOR.items()])
_ema_art = {n: art for n, _, art in EMA_SECTOR.values()}
_ema_u = actividad_mensual.iloc[-1]
_ema_a = actividad_mensual.assign(anio=actividad_mensual.periodo.str[:4].astype(int)).groupby("anio").original.agg(["mean", "size"])
_ema_a = _ema_a[_ema_a["size"] == 12]["mean"]
actividad_anual = pd.DataFrame({"anio": _ema_a.index[1:], "variacion": ((_ema_a / _ema_a.shift(1) - 1) * 100).iloc[1:].values})
_ema_y = en_lo_que_va(actividad_mensual.periodo + "-01", actividad_mensual.original)
_ema_so = actividad_sectores.sort_values("doce_meses")
_ema_ia = actividad_mensual.dropna(subset=["interanual"]).set_index("periodo").interanual
EMA_RES = {
    "periodo": _ema_u.periodo, "mes": _mes_per(_ema_u.periodo), "desde": int(actividad_mensual.periodo.iloc[0][:4]), "anio": int(_ema_u.periodo[:4]),
    "mes_ant": _mes_per(f"{int(_ema_u.periodo[:4]) - 1}{_ema_u.periodo[4:]}"),
    "interanual": r1(_ema_u.interanual), "mensual_desest": r1(_ema_u.mensual_desest), "en_el_anio": _ema_y,
    "doce": r1((_ema_o.iloc[-12:].mean() / _ema_o.iloc[-24:-12].mean() - 1) * 100),
    "anio_ult": int(actividad_anual.anio.iloc[-1]), "anual": r1(actividad_anual.variacion.iloc[-1]),
    "anual_max_anio": int(actividad_anual.loc[actividad_anual.variacion.idxmax(), "anio"]), "anual_max": r1(actividad_anual.variacion.max()),
    "anual_min_anio": int(actividad_anual.loc[actividad_anual.variacion.idxmin(), "anio"]), "anual_min": r1(actividad_anual.variacion.min()),
    "sec_max": [_ema_art[_ema_so.iloc[-1].sector], r1(_ema_so.iloc[-1].doce_meses)], "sec_max2": [_ema_art[_ema_so.iloc[-2].sector], r1(_ema_so.iloc[-2].doce_meses)],
    "sec_min": [_ema_art[_ema_so.iloc[0].sector], r1(_ema_so.iloc[0].doce_meses)], "sec_min2": [_ema_art[_ema_so.iloc[1].sector], r1(_ema_so.iloc[1].doce_meses)],
    "sec_suben": int((actividad_sectores.doce_meses.map(r1) > 0).sum()),
    "mini": [[p, float(v)] for p, v in _ema_ia.iloc[-10:].items()],
}
agregar(actividad_mensual[["periodo", "original"]].rename(columns={"original": "valor"}).assign(codigo_indec="00", territorio="Argentina"),
        "estimador_mensual_actividad_economica", "indice, 2004 = 100", "INDEC, Estimador Mensual de Actividad Economica")
# Actividad y empleo registrado de cada sector (pedido del autor del 3 de noviembre de 2026): la variación del EMAE de cada sección de la
# CIIU (revisión 3) frente a la de los asalariados registrados del sector privado de la misma sección (OEDE, con datos del SIPA, sumando
# las 25 hojas provinciales del archivo). Los doce meses que terminan en el último trimestre del OEDE frente a los doce anteriores, y frente
# a los mismos doce meses de diez años antes. Sin la administración pública (L): el OEDE cuenta solo el empleo privado
_sx_oe = oe.groupby(["rama", "t"]).valor.sum(min_count=1).unstack("rama")
_sx_letras = {k: f"letra_{k}" if k != "F" else "construccion" for k in EMA_SECTOR if k != "L"}
assert all(c in _sx_oe for c in _sx_letras.values()), "faltan secciones en el empleo por rama del OEDE"
_sx_ult = int(_sx_oe[list(_sx_letras.values())].dropna().index.max())
_sx_tr = lambda t, n: [((t // 10) * 4 + t % 10 - 1 - i) for i in range(n)]  # trimestres como número corrido, del último hacia atrás
_sx_t = lambda q: (q // 4) * 10 + q % 4 + 1
_sx_q = _sx_tr(_sx_ult, 4)
_sx_mes_fin = pd.Period(f"{_sx_ult // 10}-{(_sx_ult % 10) * 3:02d}", "M")
_sx_meses = lambda atras: [str(_sx_mes_fin - atras - i) for i in range(12)]
assert all(m in _ems_i.index for m in _sx_meses(120)), "el EMAE por sector no llega a diez años antes del último trimestre del OEDE"


def _sx_var(atras_trim):
    act = {k: (_ems_i.loc[_sx_meses(0), k].mean() / _ems_i.loc[_sx_meses(atras_trim * 3), k].mean() - 1) * 100 for k in _sx_letras}
    emp = {k: (_sx_oe.loc[[_sx_t(q) for q in _sx_q], c].mean() / _sx_oe.loc[[_sx_t(q - atras_trim) for q in _sx_q], c].mean() - 1) * 100
           for k, c in _sx_letras.items()}
    return act, emp


_sx_a1, _sx_e1 = _sx_var(4)
_sx_a10, _sx_e10 = _sx_var(40)
sectores_empleo = pd.DataFrame([{"letra": k, "sector": EMA_SECTOR[k][0], "corto": EMA_SECTOR[k][1],
                                 "empleo": float(_sx_oe.loc[[_sx_t(q) for q in _sx_q], c].mean()),
                                 "actividad_1": _sx_a1[k], "empleo_1": _sx_e1[k], "actividad_10": _sx_a10[k], "empleo_10": _sx_e10[k]}
                                for k, c in _sx_letras.items()]).round(4)
_sx_tot = _sx_oe.total
_sx_emp_tot = lambda atras: (_sx_tot.loc[[_sx_t(q) for q in _sx_q]].mean() / _sx_tot.loc[[_sx_t(q - atras) for q in _sx_q]].mean() - 1) * 100
# los sectores donde la actividad creció y el empleo bajó, y al revés, cuando los dos se mueven al menos SX_MIN puntos (con menos, el cambio
# es tan chico que nombrarlo confunde), ordenados por la distancia entre los dos
SX_MIN = .5


def _sx_res(n):
    a, e = (_sx_a1, _sx_e1) if n == 4 else (_sx_a10, _sx_e10)
    sin_e = sorted([k for k in _sx_letras if a[k] >= SX_MIN and e[k] <= -SX_MIN], key=lambda k: e[k] - a[k])
    sin_a = sorted([k for k in _sx_letras if a[k] <= -SX_MIN and e[k] >= SX_MIN], key=lambda k: a[k] - e[k])
    return {"act_pais": r1((_ema_o.loc[_sx_meses(0)].mean() / _ema_o.loc[_sx_meses(n * 3)].mean() - 1) * 100), "emp_pais": r1(_sx_emp_tot(n)),
            "sin_empleo": [EMA_SECTOR[k][2] for k in sin_e], "sin_actividad": [EMA_SECTOR[k][2] for k in sin_a]}


SEC_EMP_RES = {"desde": _mes_per(_sx_meses(0)[-1]), "hasta": _mes_per(_sx_meses(0)[0]), "hace10_desde": _mes_per(_sx_meses(120)[-1]),
               "hace10_hasta": _mes_per(_sx_meses(120)[0]), "n": len(_sx_letras), "min": SX_MIN, "uno": _sx_res(4), "diez": _sx_res(40)}
# ventas en supermercados (etapa 26): la Encuesta de Supermercados del INDEC, un panel fijo de empresas con alguna boca de 200 m² o más. El país,
# con el índice del INDEC a precios constantes, que descuenta los precios de cada grupo de artículos con el IPC del país. Cada provincia, con sus
# ventas a precios corrientes llevadas a pesos del último mes con el IPC de los bienes de su región (la provincia de Buenos Aires en dos partes:
# los 24 partidos con el del Gran Buenos Aires y el resto con el de la región Pampeana). Con el nivel general, que incluye los servicios y las
# tarifas, la caída del país en doce meses daba cuatro veces la del INDEC, y con los bienes queda cerca. No hay ventas por habitante: dependen de
# cuántas bocas del panel hay en cada provincia, más que de lo que se consume
_su_x = pd.ExcelFile(CRUDO / "indec_supermercados.xlsx")
_su_h = {s.strip().rstrip("."): s for s in _su_x.sheet_names}
_su_1 = pd.read_excel(_su_x, _su_h["Cuadro 1"], header=None)
assert "original" in str(_su_1.iat[2, 1]).lower() and "desestacionalizada" in str(_su_1.iat[2, 5]).lower() and "acumulada" in str(_su_1.iat[4, 3]).lower(), \
    "cambió el cuadro 1 de la Encuesta de Supermercados"
# las filas de datos son las que traen una fecha de Excel en la primera columna (las otras son el título, las notas y la fuente): se eligen
# por el tipo de la celda y no leyendo el texto como fecha, que avisaba que no podía adivinar el formato (plan de estabilización, P2-10)
_su_es_fecha = lambda d: d[0].map(lambda v: isinstance(v, datetime.datetime))
_su_1 = _su_1[_su_es_fecha(_su_1)]
supermercados_mensual = pd.DataFrame({"periodo": pd.to_datetime(_su_1[0]).dt.strftime("%Y-%m").values, "original": pd.to_numeric(_su_1[1]).values,
                                      "interanual": pd.to_numeric(_su_1[2], errors="coerce").values,
                                      "acumulada": pd.to_numeric(_su_1[3], errors="coerce").values,
                                      "desestacionalizada": pd.to_numeric(_su_1[5]).values})
assert list(supermercados_mensual.periodo) == list(pd.period_range(supermercados_mensual.periodo.iloc[0], supermercados_mensual.periodo.iloc[-1],
                                                                   freq="M").strftime("%Y-%m")), "faltan meses en la Encuesta de Supermercados"
_su_5 = pd.read_excel(_su_x, _su_h["Cuadro 5"], header=None)
_su_j = {str(_su_5.iat[2, c]).strip(): c for c in range(1, _su_5.shape[1]) if pd.notna(_su_5.iat[2, c])}
assert len(_su_j) == 26 and all(str(_su_5.iat[3, c]).strip() == "Total" for c in _su_j.values()), "cambió el cuadro 5 de la Encuesta de Supermercados"
_su_f = _su_5[_su_es_fecha(_su_5)]
_su_v = pd.DataFrame({j: pd.to_numeric(_su_f[c]).values for j, c in _su_j.items()}, index=pd.to_datetime(_su_f[0]).dt.strftime("%Y-%m").values)
assert _su_v.notna().all().all() and list(_su_v.index) == list(supermercados_mensual.periodo)
# las jurisdicciones suman el total del país
assert ((_su_v.drop(columns="Total del país").sum(axis=1) / _su_v["Total del país"] - 1).abs() < 1e-6).all(), "las provincias no suman el país"
_SU_REG = {"02": "gba", "10": "noroeste", "14": "pampeana", "18": "noreste", "22": "noreste", "26": "patagonia", "30": "pampeana", "34": "noreste",
           "38": "noroeste", "42": "pampeana", "46": "noroeste", "50": "cuyo", "54": "noreste", "58": "patagonia", "62": "patagonia", "66": "noroeste",
           "70": "cuyo", "74": "cuyo", "78": "patagonia", "82": "pampeana", "86": "noroeste", "90": "noroeste", "94": "patagonia"}
_su_jur = {"24 partidos del Gran Buenos Aires": ("06", "gba"), "Resto de Buenos Aires": ("06", "pampeana")}
_su_jur.update({j: (codigo(j), _SU_REG[codigo(j)]) for j in _su_j if j not in _su_jur and j != "Total del país"})
assert sorted({c for c, _ in _su_jur.values()}) == sorted(CORTO), "faltan provincias en la Encuesta de Supermercados"
_su_ipc = _ipr[_ipr.Codigo == "B"].pivot(index="periodo", columns="reg", values="Indice_IPC").reindex(_su_v.index)
assert _su_ipc.notna().all().all(), "el IPC por región no cubre todos los meses de la Encuesta de Supermercados"
SU_ULT = _su_v.index[-1]
# ventas de cada provincia en miles de pesos del último mes
_su_r = pd.DataFrame({j: _su_v[j] / _su_ipc[r] * _su_ipc.at[SU_ULT, r] for j, (_, r) in _su_jur.items()})
_su_r = _su_r.T.groupby(lambda j: _su_jur[j][0]).sum().T
_su_d = lambda s: (s.iloc[-12:].sum() / s.iloc[-24:-12].sum() - 1) * 100
supermercados_provincias = pd.DataFrame({"codigo_indec": _su_r.columns, "territorio": _su_r.columns.map(CORTO),
                                         "region": [ECO_NOM[_SU_REG.get(c, "gba")] if c != "06" else "Gran Buenos Aires y Pampeana" for c in _su_r.columns],
                                         "var_12m": [_su_d(_su_r[c]) for c in _su_r.columns],
                                         "var_mes": ((_su_r.iloc[-1] / _su_r.iloc[-13] - 1) * 100).values})
_su_pais = _su_d(_su_r.sum(axis=1))
_su_o = supermercados_mensual.set_index("periodo")
_su_s = supermercados_provincias.sort_values("var_12m")
_su_ds = _su_o.desestacionalizada
SUP_RES = {
    "periodo": SU_ULT, "mes": _mes_per(SU_ULT), "mes_ant": _mes_per(f"{int(SU_ULT[:4]) - 1}{SU_ULT[4:]}"), "desde": int(_su_o.index[0][:4]),
    "anio": int(SU_ULT[:4]), "interanual": r1(_su_o.interanual.iloc[-1]), "acumulada": r1(_su_o.acumulada.iloc[-1]),
    "doce": r1((_su_o.original.iloc[-12:].mean() / _su_o.original.iloc[-24:-12].mean() - 1) * 100),
    "max_mes": _mes_per(_su_ds.idxmax()), "vs_max": r1((_su_ds.iloc[-1] / _su_ds.max() - 1) * 100),
    "prov": {"desde": _mes_per(_su_r.index[-12]), "pais": r1(_su_pais), "suben": int((_su_s.var_12m.map(r1) > 0).sum()),
             "bajan": int((_su_s.var_12m.map(r1) < 0).sum()), "top": [_su_s.iloc[-1].territorio, r1(_su_s.iloc[-1].var_12m)],
             "bajo": [_su_s.iloc[0].territorio, r1(_su_s.iloc[0].var_12m)]},
    "mini": [[p, float(v)] for p, v in _su_o.interanual.dropna().iloc[-10:].items()],
}
agregar(supermercados_mensual.rename(columns={"original": "valor"})[["periodo", "valor"]].assign(codigo_indec="00", territorio="Argentina"),
        "indice_ventas_supermercados_precios_constantes", "indice, 2017 = 100", "INDEC, Encuesta de Supermercados")
_su_l = (_su_v.drop(columns="Total del país").T.groupby(lambda j: _su_jur[j][0]).sum().T.rename_axis("periodo").reset_index()
         .melt(id_vars="periodo", var_name="codigo_indec", value_name="valor"))
agregar(_su_l.assign(territorio=_su_l.codigo_indec.map(CORTO)), "ventas_supermercados_precios_corrientes", "miles de pesos",
        "INDEC, Encuesta de Supermercados")
# Canasta de crianza del INDEC (API, desde el 3 de noviembre de 2026: scripts/indec_api.py): lo que cuesta por mes criar a un chico según su
# edad, en bienes y servicios y en cuidado. Mes a mes, en pesos del último mes con el IPC del país
_CCR_EDAD = {"men1": "Menores de 1 año", "1a3": "De 1 a 3 años", "4a5": "De 4 y 5 años", "6a12": "De 6 a 12 años"}
_ccr = pd.DataFrame(json.loads((CRUDO / "indec_api_canasta_crianza.json").read_text(encoding="utf-8")))
_ccr = _ccr.assign(periodo=_ccr.Periodo.astype(str).str[:4] + "-" + _ccr.Periodo.astype(str).str[4:6]).sort_values("periodo").set_index("periodo")
assert _ccr.index.is_unique and all(f"{p}_{e}" in _ccr for p in ("bys", "cuid", "tot") for e in _CCR_EDAD), "cambiaron las columnas de la canasta de crianza"
for _c in [f"{p}_{e}" for p in ("bys", "cuid", "tot") for e in _CCR_EDAD]:
    _ccr[_c] = pd.to_numeric(_ccr[_c])
_ccr_p = _ccr.index[_ccr.index.isin(_ipc_ng.index)]
_ccr_u, _ccr_0 = _ccr_p[-1], _ccr_p[0]
canasta_crianza = pd.DataFrame({"periodo": _ccr.index, **{f"{p}_{e}": _ccr[f"{p}_{e}"].values for e in _CCR_EDAD for p in ("bys", "cuid", "tot")}})
for _e in _CCR_EDAD:
    canasta_crianza[f"real_{_e}"] = canasta_crianza.periodo.map(_ccr[f"tot_{_e}"] * _ipc_ng[_ccr_u] / _ipc_ng.reindex(_ccr.index)).round(0)
_ccr_ult = _ccr.index[-1]
CCR_RES = {
    "periodo": _ccr_ult, "mes": _mes_per(_ccr_ult), "mes_ini": _mes_per(_ccr.index[0]), "real_ult": _mes_per(_ccr_u), "real_ini": _mes_per(_ccr_0),
    "edades": [{"k": e, "lab": l, "tot": int(_ccr.at[_ccr_ult, f"tot_{e}"]), "bys": int(_ccr.at[_ccr_ult, f"bys_{e}"]), "cuid": int(_ccr.at[_ccr_ult, f"cuid_{e}"]),
                "real": r1((_ccr.at[_ccr_u, f"tot_{e}"] / _ccr.at[_ccr_0, f"tot_{e}"] / (_ipc_ng[_ccr_u] / _ipc_ng[_ccr_0]) - 1) * 100)}
               for e, l in _CCR_EDAD.items()],
}
# La canasta de crianza frente al salario de cada provincia (pedido del autor del 3 de noviembre de 2026): la canasta del mes de los
# salarios (SAL_MES, el último sin aguinaldo) dividida por el salario bruto promedio del empleo privado registrado. La canasta es una sola
# para todo el país (se arma con la canasta básica total del Gran Buenos Aires): la diferencia entre provincias sale del salario
# El mes es el último que tienen las dos series sin aguinaldo: si la canasta se atrasa, la vista sigue con el último mes en común
_ccs_mes = max((m for m in _ccr.index if m in sal_m.index and m[5:7] not in ("06", "12")), default=None)
crianza_salario = None
if _ccs_mes:
    crianza_salario = pd.DataFrame({"codigo_indec": sal_m.columns, "salario": sal_m.loc[_ccs_mes].values})
    crianza_salario["territorio"] = crianza_salario.codigo_indec.map(lambda c: "Todo el país" if c == "00" else CORTO[c])
    crianza_salario = crianza_salario[["codigo_indec", "territorio", "salario"]]
    for _e in _CCR_EDAD:
        crianza_salario[f"pct_{_e}"] = (_ccr.at[_ccs_mes, f"tot_{_e}"] / crianza_salario.salario * 100).round(4)
    crianza_salario = crianza_salario.sort_values("codigo_indec").reset_index(drop=True)
    _ccs = crianza_salario[crianza_salario.codigo_indec != "00"].sort_values("pct_6a12")
    _ccs_pais = crianza_salario.set_index("codigo_indec").loc["00"]
    CCR_RES["salario"] = {"mes": _mes_per(_ccs_mes), "canasta": int(_ccr.at[_ccs_mes, "tot_6a12"]), "salario": int(round(_ccs_pais.salario)),
                          "pais": r1(_ccs_pais.pct_6a12), "bys_pais": r1(_ccr.at[_ccs_mes, "bys_6a12"] / _ccs_pais.salario * 100),
                          "max": _ccs.iloc[-1].territorio, "max_v": r1(_ccs.iloc[-1].pct_6a12),
                          "min": _ccs.iloc[0].territorio, "min_v": r1(_ccs.iloc[0].pct_6a12), "n_mitad": int((_ccs.pct_6a12 >= 50).sum())}
# Precios mayoristas frente a precios al consumidor y dólar (pedido del autor del 3 de noviembre de 2026): el IPIM del INDEC (nivel general,
# productos nacionales e importados), el IPC del país y el dólar mayorista de referencia del Banco Central (el último valor de cada mes), con
# diciembre de 2016, el primer mes del IPC del país, = 100. La correlación de rangos compara el aumento de un mes de una serie con el aumento
# de la otra unos meses después, en las dos direcciones
mayoristas_mensual, MAY_RES = None, None
if (CRUDO / "indec_ipim.csv").exists() and bcra_variables is not None:
    _may_r = pd.read_csv(CRUDO / "indec_ipim.csv", sep=";", decimal=",", encoding="latin-1")
    _may_r["mes"] = _may_r.periodo.str[:7]
    _may_s = lambda k: _may_r[_may_r.nivel_general_aperturas == k].set_index("mes").indice_ipim.astype(float)
    _may_d = bcra_variables[bcra_variables.id == 5].set_index("mes").valor  # 5: tipo de cambio mayorista de referencia (A3500)
    _may = pd.DataFrame({"ipim": _may_s("ng_nivel_general"), "nacionales": _may_s("n_productos_nacionales"), "importados": _may_s("i_productos_importados"),
                         "ipc": _ipc_ng, "dolar": _may_d}).dropna().sort_index()
    assert _may.index[0] == "2016-12" and len(_may) == len(pd.period_range(_may.index[0], _may.index[-1], freq="M")), "faltan meses en los precios mayoristas"
    _may_ia = (_may / _may.shift(12) - 1) * 100
    _may_b = _may / _may.iloc[0] * 100
    mayoristas_mensual = pd.DataFrame({"periodo": _may.index, **{c: _may_b[c].round(4).values for c in _may}, **{f"ia_{c}": _may_ia[c].round(4).values for c in _may}})
    _may_m = _may.pct_change().dropna() * 100
    def _may_rk(a, b, k):  # la serie a frente a la serie b de k meses antes
        x = pd.concat([_may_m[a], _may_m[b].shift(k)], axis=1, keys=["a", "b"]).dropna()
        return round(float(x.a.rank().corr(x.b.rank())), 2)
    _may_u = _may.index[-1]
    _may_ua = _may_ia.iloc[-1]
    MAY_RES = {"mes": _mes_per(_may_u), "desde": _mes_per(_may.index[0]), "desde_anio": int(_may.index[0][:4]) + 1, "hasta_anio": int(_may_u[:4]),
               "ia_ipim": r1(_may_ua.ipim), "ia_ipc": r1(_may_ua.ipc), "ia_dolar": r1(_may_ua.dolar), "ia_nac": r1(_may_ua.nacionales), "ia_imp": r1(_may_ua.importados),
               "veces_ipim": r1(_may_b.ipim.iloc[-1] / 100), "veces_ipc": r1(_may_b.ipc.iloc[-1] / 100), "veces_dolar": r1(_may_b.dolar.iloc[-1] / 100),
               "lag": 3, "r_mismo": _may_rk("ipc", "ipim", 0), "r_may_antes": _may_rk("ipc", "ipim", 3), "r_ipc_antes": _may_rk("ipim", "ipc", 3),
               "n_meses": len(_may_m)}
# Precio y consumo de carne, yerba y vino (pedido del autor del 3 de noviembre de 2026): el precio promedio del Gran Buenos Aires de la planilla
# del IPC, dividido por el IPC de esa región, promedio de cada año completo, frente a lo que se consume, con 2017, el primer año completo = 100.
# La carne es el promedio simple de cinco cortes. El INDEC avisa que estos precios sirven para seguir la evolución en el tiempo, no para comparar
# regiones. Con tan pocos años no se calcula una correlación: se cuentan los años en que los dos fueron en direcciones opuestas
PCO_PROD = {"carne": (("Asado", "Carne picada común", "Paleta", "Cuadril", "Nalga"), carne, "kg_por_habitante", "kilos por habitante"),
            "yerba": (("Yerba mate",), yerba, "millones_kg", "millones de kilos"),
            "vino": (("Vino común",), vino, "millones_litros", "millones de litros")}
precio_consumo, PCO_RES = None, None
if (CRUDO / "indec_ipc_precios_promedio.xls").exists():
    _pco_t = pd.read_excel(CRUDO / "indec_ipc_precios_promedio.xls", "GBA", header=None)
    _pco_a, _pco_m = _pco_t.iloc[2].ffill(), _pco_t.iloc[3]
    _pco_col = {f"{re.search(r'[0-9]{4}', str(_pco_a[j])).group()}-{MES.index(str(_pco_m[j]).strip().lower()) + 1:02d}": j
                for j in range(2, _pco_t.shape[1]) if str(_pco_m[j]).strip().lower() in MES}
    _pco_f = {str(v).strip(): i for i, v in _pco_t[0].items()}
    _pco_ipc = IPC_INDEC[(IPC_INDEC.Region == "GBA") & (IPC_INDEC.Codigo == "0")].set_index("periodo").Indice_IPC
    _pco_filas, PCO_RES = [], {}
    for _pco_k, (_pco_ns, _pco_d, _pco_c, _pco_u) in PCO_PROD.items():
        assert all(n in _pco_f for n in _pco_ns), f"faltan productos en la planilla de precios del IPC: {_pco_ns}"
        _pco_real = []
        for _pco_n in _pco_ns:
            _pco_s = pd.Series({m: pd.to_numeric(_pco_t.iat[_pco_f[_pco_n], j], errors="coerce") for m, j in _pco_col.items()}).dropna()
            _pco_s = _pco_s[_pco_s.index.isin(_pco_ipc.index)] / _pco_ipc.reindex(_pco_s.index[_pco_s.index.isin(_pco_ipc.index)])
            _pco_g = _pco_s.groupby(_pco_s.index.str[:4].astype(int))
            _pco_s = _pco_g.mean()[_pco_g.size() == 12]
            _pco_real.append(_pco_s / _pco_s[2017] * 100)
        _pco_pr = pd.concat(_pco_real, axis=1).mean(axis=1)
        _pco_vc = _pco_d.set_index("anio")[_pco_c].astype(float)
        _pco_aj = sorted(set(_pco_pr.index) & set(_pco_vc.index))
        assert _pco_aj[0] == 2017 and len(_pco_aj) >= 8, f"pocos años en común en el precio y el consumo de {_pco_k}"
        _pco_cons = _pco_vc.loc[_pco_aj] / _pco_vc[2017] * 100
        _pco_prec = _pco_pr.loc[_pco_aj]
        _pco_filas += [{"producto": _pco_k, "anio": a, "precio_real": round(float(_pco_prec[a]), 4), "consumo": round(float(_pco_cons[a]), 4),
                        "consumo_valor": round(float(_pco_vc[a]), 4), "consumo_unidad": _pco_u} for a in _pco_aj]
        _pco_dp, _pco_dc = _pco_prec.diff().dropna(), _pco_cons.diff().dropna()
        PCO_RES[_pco_k] = {"ini": _pco_aj[0], "fin": _pco_aj[-1], "var_precio": r1(_pco_prec.iloc[-1] - 100), "var_consumo": r1(_pco_cons.iloc[-1] - 100),
                        "n_anios": len(_pco_dp), "n_opuestos": int(((_pco_dp > 0) != (_pco_dc > 0)).sum())}
    precio_consumo = pd.DataFrame(_pco_filas)
# Producción industrial y minera del INDEC (API, desde el 3 de noviembre de 2026: scripts/indec_api.py): los índices de producción industrial
# manufacturero y minero. Por rama o por grupo, la variación frente al mismo mes del año anterior (serie original), y mes a mes, el nivel
# general sin estacionalidad de los dos, con el primer mes que tienen en común = 100. Los nombres de las ramas, más cortos que los del INDEC
_IPI_RAMA = {"Alimentos y bebidas": "Alimentos y bebidas", "Productos de tabaco": "Tabaco", "Productos textiles": "Textiles",
             "Prendas de vestir, cuero y calzado": "Ropa, cuero y calzado", "Madera, papel, edición e impresión": "Madera, papel e impresión",
             "Refinación del petróleo, coque y combustible nuclear": "Refinación del petróleo", "Sustancias y productos químicos": "Químicos",
             "Productos de caucho y plástico": "Caucho y plástico", "Productos minerales no metálicos": "Minerales no metálicos",
             "Industrias metálicas básicas": "Metales básicos", "Productos de metal": "Productos de metal", "Maquinaria y equipo": "Maquinaria y equipo",
             "Otros equipos, aparatos e instrumentos": "Equipos e instrumentos", "Vehículos automotores, carrocerías, remolques y autopartes": "Autos y autopartes",
             "Otro equipo de transporte": "Otro equipo de transporte", "Muebles y colchones, y otras industrias manufactureras": "Muebles y otras"}
_IPI_GRUPO = {"06 y 09.1": "Petróleo y gas", "07.10 y 07.29": "Minerales metalíferos", "05.100 y 08": "Minerales no metalíferos y rocas"}
_ipm = pd.DataFrame(json.loads((CRUDO / "indec_api_ipi_manufacturero.json").read_text(encoding="utf-8")))
_ipn = pd.DataFrame(json.loads((CRUDO / "indec_api_ipi_minero.json").read_text(encoding="utf-8")))
for _d in (_ipm, _ipn):
    _d["periodo"] = _d.periodo.astype(str).str[:4] + "-" + _d.periodo.astype(str).str[4:6]
    _d["valor"] = pd.to_numeric(_d.valor)
_ipm_ramas = set(_ipm[_ipm.cuadro_web == "Cuadro 5"].descripcion) - {"IPI Manufacturero - Nivel general"}
_ipm_cod = set(_ipm[_ipm.cuadro_web == "Cuadro 5"].codigo_CLaNAE_2004) - {"D"}
assert _ipm_ramas == set(_IPI_RAMA), f"cambiaron las ramas del IPI manufacturero: {sorted(_ipm_ramas ^ set(_IPI_RAMA))}"
_ipi_u = min(_ipm.periodo.max(), _ipn.periodo.max())
_ipi_12 = f"{int(_ipi_u[:4]) - 1}{_ipi_u[4:]}"
_ipm_ia = _ipm[(_ipm.cuadro_web == "Cuadro 3") & (_ipm.periodo == _ipi_u)]
_ipn_ia = _ipn[(_ipn.cuadro_web == "Cuadro 3") & (_ipn.periodo == _ipi_u)]
_ipm_ac = _ipm[(_ipm.cuadro_web == "Cuadro 4") & (_ipm.periodo == _ipi_u) & (_ipm.codigo_CLaNAE_2004 == "D")].valor
_ipm_ng = float(_ipm_ia[_ipm_ia.codigo_CLaNAE_2004 == "D"].valor.iloc[0])
_ipn_ng = float(_ipn_ia[_ipn_ia.codigo_ClaNAE_2010 == "B"].valor.iloc[0])
industria_ramas = pd.concat([
    _ipm_ia[_ipm_ia.codigo_CLaNAE_2004.isin(_ipm_cod)].assign(sector="industria", rama=lambda x: x.descripcion.map(_IPI_RAMA)),
    _ipn_ia[_ipn_ia.codigo_ClaNAE_2010.isin(_IPI_GRUPO)].assign(sector="mineria", rama=lambda x: x.codigo_ClaNAE_2010.map(_IPI_GRUPO))])
industria_ramas = industria_ramas.dropna(subset=["valor"]).assign(periodo=_ipi_u, interanual=lambda x: x.valor.round(4))[
    ["periodo", "sector", "rama", "descripcion", "interanual"]].reset_index(drop=True)
assert (industria_ramas.sector == "mineria").sum() == 3 and 14 <= (industria_ramas.sector == "industria").sum() <= len(_IPI_RAMA), "faltan ramas o grupos en el IPI"
_ipm_d = _ipm[(_ipm.cuadro_web == "Cuadro 5") & (_ipm.tipo_de_indicador == "Índice") & (_ipm.codigo_CLaNAE_2004 == "D")].set_index("periodo").valor
_ipn_d = _ipn[(_ipn.cuadro_web == "Cuadro 1") & (_ipn.tipo_de_indicador == "Índice") & (_ipn.serie == "Serie Desestacionalizada")].set_index("periodo").valor
_ipi_c = _ipm_d.index.intersection(_ipn_d.index).sort_values()
produccion_mensual = pd.DataFrame({"periodo": _ipi_c, "industria": (_ipm_d[_ipi_c] / _ipm_d[_ipi_c[0]] * 100).round(4).values,
                                   "mineria": (_ipn_d[_ipi_c] / _ipn_d[_ipi_c[0]] * 100).round(4).values})
_ipr = industria_ramas[industria_ramas.sector == "industria"].sort_values("interanual")
IPI_RES = {
    "periodo": _ipi_u, "mes": _mes_per(_ipi_u), "mes_ant": _mes_per(_ipi_12), "base": _mes_per(_ipi_c[0]), "anio_ini": int(_ipi_c[0][:4]),
    "ia": r1(_ipm_ng), "acum": r1(float(_ipm_ac.iloc[0])), "n_ramas": int(len(_ipr)), "suben": int((_ipr.interanual > 0).sum()),
    "max": [_ipr.iloc[-1].rama, r1(_ipr.iloc[-1].interanual)], "min": [_ipr.iloc[0].rama, r1(_ipr.iloc[0].interanual)],
    "min_ia": r1(_ipn_ng), "grupos": [[r.rama, r1(r.interanual)] for r in industria_ramas[industria_ramas.sector == "mineria"].itertuples()],
    "ind_base": r1(produccion_mensual.industria.iloc[-1] - 100), "min_base": r1(produccion_mensual.mineria.iloc[-1] - 100),
    "ult_mes": _mes_per(_ipi_c[-1]),
}
IPC_RES["detalle"] = IPA_RES
ECO_RES = {"mayoristas": MAY_RES, "sectores_empleo": SEC_EMP_RES, "ipc": IPC_RES, "canasta": CNT_RES, "salario_minimo": SMV_RES, "salarios": SRL_RES, "actividad": EMA_RES, "super": SUP_RES, "crianza": CCR_RES, "industria": IPI_RES}

# ---------------------------------------------------------------- socios comerciales (3 de noviembre de 2026)
# Pedido del autor del 3 de noviembre de 2026: el comercio de bienes con cada país, de la API del INDEC (scripts/indec_api.py), que lo
# publica por mes desde enero de 1986 y lo devuelve sumado por mes y país: el valor FOB de las exportaciones y el CIF de las importaciones,
# en dólares. La suma de cada año da lo mismo que el intercambio comercial de la ficha de la balanza (se controla abajo: en 2022 y 2023 hay
# hasta 0,3% de diferencia, por revisiones). Desde 2018 el INDEC publica una parte de las exportaciones como confidenciales, sin rubro ni país,
# por el secreto estadístico: van al país "Indeterminado (Continente)". Acá ese y los demás destinos y orígenes indeterminados o sin declarar
# son "Sin país informado" (en 2024, el 13% de lo exportado). La Argentina misma (lo que vuelve), las operaciones simplificadas, las de las
# embajadas, el mar y los ríos argentinos y los "resto" de cada continente son "Otros". Los territorios vinculados a otro país quedan con su nombre.
CMX_CORTO = {"DE": "Alemania", "KR": "Corea del Sur", "KP": "Corea del Norte", "RU": "Rusia", "VN": "Vietnam", "HK": "Hong Kong",
             "MO": "Macao", "YE": "Yemen", "LY": "Libia", "MD": "Moldavia", "MK": "Macedonia del Norte", "CD": "República Democrática del Congo",
             "KH": "Camboya", "CI": "Costa de Marfil", "KN": "San Cristóbal y Nieves", "FM": "Micronesia", "TT": "Trinidad y Tobago",
             "AG": "Antigua y Barbuda", "BQ": "Bonaire, San Eustaquio y Saba"}
CMX_OTROS = {"AR", "XP", "XQ", "QW", "QX"}
CMX_N = 15  # los socios que muestra el gráfico del saldo: los de más comercio en los últimos doce meses
CMX_SERIES = 4  # los socios de la historia: en cada sentido, los que más pesan en el último año completo
# la historia empieza en 1991: entre 1986 y 1990 entre el 9% y el 18% de lo exportado y de lo importado de cada año figura sin país, y
# Alemania (DE, el único código que tiene) aparece recién en octubre de 1990, con la reunificación: 1991 es su primer año completo. Se
# controla abajo que siga siendo así
CMX_DESDE = 1991
cmx_socios = cmx_hist = None
_cmx_f = {k: CRUDO / f"indec_api_comercio_exterior_{k[:-2]}_bienes_mes_pais.json" for k in ("exportaciones", "importaciones")}
_cmx_fn = CRUDO / "indec_api_comercio_exterior_nomenclaturas.json"
if all(f.exists() for f in _cmx_f.values()) and _cmx_fn.exists():
    _cmx_nom = pd.DataFrame(json.loads(_cmx_fn.read_text(encoding="utf-8")))
    _cmx_nom = _cmx_nom[_cmx_nom.nombre_columna == "pais_cod"].set_index("codigo").codigo_descripcion
    _cmx_nom = _cmx_nom.str.replace("\xa0", " ").str.replace(r"\s+", " ", regex=True).str.strip().str.replace(" Y ", " y ")

    def _cmx_tipo(c):
        n = _cmx_nom[c]
        if n.startswith(("Indeterminado", "Sin Declarar")) or c == "ZZ":
            return "sin_pais"
        return "otro" if c in CMX_OTROS or c in _cmx_sn or n.startswith("Resto") else "pais"

    _cmx_l = []
    for k, f in _cmx_f.items():
        d = pd.DataFrame(json.loads(f.read_text(encoding="utf-8")))
        assert list(d.columns) == ["Periodo", "pais_cod", "sum"], f"cambiaron las columnas del comercio por país ({k}): {list(d.columns)}"
        _cmx_l.append(d.assign(flujo=k))
    _cmx = pd.concat(_cmx_l, ignore_index=True)
    _cmx["v"] = _cmx["sum"].fillna(0) / 1e6
    # un código que no está en el nomenclador va a "Otros" con su código, si es poco: XO, 170 millones exportados en 2000 y 2001
    _cmx_sn = sorted(set(_cmx.pais_cod) - set(_cmx_nom.index))
    _cmx_snp = _cmx[_cmx.pais_cod.isin(_cmx_sn)].groupby(_cmx.Periodo.str[:4]).v.sum() / _cmx.groupby(_cmx.Periodo.str[:4]).v.sum()
    assert (_cmx_snp.fillna(0) < .01).all(), f"códigos de país sin nombre en el nomenclador con más del 1% de un año: {_cmx_sn}"
    _cmx_nom = pd.concat([_cmx_nom, pd.Series({c: f"Código {c}, sin nombre en el nomenclador" for c in _cmx_sn}, dtype=object)])
    # el último mes con los dos flujos, y los meses de cada año completos en los dos
    _cmx_ult = min(_cmx.groupby("flujo").Periodo.max())
    _cmx = _cmx[_cmx.Periodo <= _cmx_ult]
    _cmx_m = _cmx.groupby([_cmx.Periodo.str[:4], "flujo"]).Periodo.nunique().unstack()
    _cmx_anios = [int(a) for a, r in _cmx_m.iterrows() if (r == 12).all()]
    _cmx = _cmx.pivot_table(index=["Periodo", "pais_cod"], columns="flujo", values="v", aggfunc="sum", fill_value=0).reset_index()
    _cmx["anio"] = _cmx.Periodo.str[:4].astype(int)
    _cmx["tipo"] = _cmx.pais_cod.map(_cmx_tipo)
    if balanza_comercial is not None:
        _cmx_b = balanza_comercial.set_index("anio")
        _cmx_y = _cmx[_cmx.anio.isin(_cmx_anios)].groupby("anio")[["exportaciones", "importaciones"]].sum().reindex(_cmx_b.index).dropna()
        _cmx_dif = (_cmx_y / _cmx_b[["exportaciones", "importaciones"]].loc[_cmx_y.index] - 1).abs().max(axis=1)
        assert len(_cmx_y) >= 20 and (_cmx_dif < .005).all(), f"el comercio por país no suma el intercambio comercial en {list(_cmx_dif[_cmx_dif >= .005].index)}"

    # los últimos doce meses, con cada país y los dos grupos
    _cmx_per = pd.Period(f"{_cmx_ult[:4]}-{_cmx_ult[4:]}", "M")
    _cmx_ini = (_cmx_per - 11).strftime("%Y%m")
    assert _cmx[_cmx.Periodo >= _cmx_ini].Periodo.nunique() == 12, "faltan meses en los últimos doce del comercio por país"
    _cmx_12 = _cmx[_cmx.Periodo >= _cmx_ini].groupby("pais_cod")[["exportaciones", "importaciones"]].sum().reset_index()
    _cmx_12["tipo"] = _cmx_12.pais_cod.map(_cmx_tipo)
    _cmx_12["pais"] = [CMX_CORTO.get(c, _cmx_nom[c]) for c in _cmx_12.pais_cod]
    _cmx_12["saldo"] = _cmx_12.exportaciones - _cmx_12.importaciones
    _cmx_12["intercambio"] = _cmx_12.exportaciones + _cmx_12.importaciones
    _cmx_12 = _cmx_12[_cmx_12.intercambio > 0]
    _cmx_12["orden"] = _cmx_12.tipo.map({"pais": 0, "sin_pais": 1, "otro": 2})
    _cmx_12 = _cmx_12.sort_values(["orden", "intercambio"], ascending=[True, False])
    cmx_socios = _cmx_12.rename(columns={"pais_cod": "codigo"})[["codigo", "pais", "tipo", "exportaciones", "importaciones", "saldo", "intercambio"]].round(1)
    _cmx_te, _cmx_ti = _cmx_12.exportaciones.sum(), _cmx_12.importaciones.sum()
    _cmx_sp = _cmx_12[_cmx_12.tipo == "sin_pais"].exportaciones.sum()
    _cmx_p = _cmx_12[_cmx_12.tipo == "pais"]
    _cmx_top = _cmx_p.head(CMX_N)
    _cmx_mes = lambda p: f"{MES[int(p[4:]) - 1]} de {p[:4]}"
    _cmx_r = lambda r: [r.pais, round(float(r.saldo))]
    # entre los países del gráfico, así la cifra destacada siempre está en la vista inicial
    _cmx_sup, _cmx_def = _cmx_top.loc[_cmx_top.saldo.idxmax()], _cmx_top.loc[_cmx_top.saldo.idxmin()]
    _cmx_c, _cmx_v = _cmx_top.loc[_cmx_top.exportaciones.idxmax()], _cmx_top.loc[_cmx_top.importaciones.idxmax()]
    SE_RES["socios"] = {
        "desde": _cmx_mes(_cmx_ini), "hasta": _cmx_mes(_cmx_ult), "expo": round(float(_cmx_te)), "impo": round(float(_cmx_ti)),
        "saldo": round(float(_cmx_te - _cmx_ti)), "sin_pais": round(float(_cmx_sp)), "sin_pais_pct": r1(float(_cmx_sp / _cmx_te * 100)),
        "n": int(len(_cmx_top)), "n_sup": int((_cmx_top.saldo > 0).sum()), "n_paises": int(len(_cmx_p)),
        "sup": _cmx_r(_cmx_sup), "def": _cmx_r(_cmx_def),
        "comprador": [_cmx_c.pais, round(float(_cmx_c.exportaciones)), r1(float(_cmx_c.exportaciones / _cmx_te * 100))],
        "vendedor": [_cmx_v.pais, round(float(_cmx_v.importaciones)), r1(float(_cmx_v.importaciones / _cmx_ti * 100))],
        "top": [{"k": r.pais_cod, "n": r.pais, "e": round(float(r.exportaciones)), "i": round(float(r.importaciones)), "s": round(float(r.saldo))}
                for r in _cmx_top.itertuples()],
    }

    # por año completo desde CMX_DESDE: cada país, los dos grupos y la parte de cada uno en lo exportado y lo importado del año
    _cmx_de = _cmx[(_cmx.pais_cod == "DE") & ((_cmx.exportaciones > 0) | (_cmx.importaciones > 0))].groupby("anio").Periodo.nunique()
    assert _cmx_de.index.min() == CMX_DESDE - 1 and _cmx_de[CMX_DESDE - 1] < 12 and _cmx_de[CMX_DESDE] == 12,         "Alemania aparece en el comercio por país desde otro año: revisar CMX_DESDE"
    _cmx_a = _cmx[_cmx.anio.isin([a for a in _cmx_anios if a >= CMX_DESDE])].copy()
    _cmx_a["codigo"] = np.where(_cmx_a.tipo == "pais", _cmx_a.pais_cod, _cmx_a.tipo)
    _cmx_a = _cmx_a.groupby(["anio", "codigo"])[["exportaciones", "importaciones"]].sum().reset_index()
    _cmx_a = _cmx_a[(_cmx_a.exportaciones > 0) | (_cmx_a.importaciones > 0)]
    _cmx_a["pais"] = _cmx_a.codigo.map(lambda c: {"sin_pais": "Sin país informado", "otro": "Otros"}.get(c) or CMX_CORTO.get(c, _cmx_nom.get(c)))
    for c in ("exportaciones", "importaciones"):
        _cmx_a[f"pct_{c}"] = _cmx_a[c] / _cmx_a.groupby("anio")[c].transform("sum") * 100
    cmx_hist = _cmx_a[["anio", "codigo", "pais", "exportaciones", "importaciones", "pct_exportaciones", "pct_importaciones"]].round(4)
    _cmx_ua, _cmx_d = max(_cmx_anios), int(cmx_hist.anio.min())
    _cmx_u = cmx_hist[(cmx_hist.anio == _cmx_ua) & ~cmx_hist.codigo.isin(["sin_pais", "otro"])]
    _cmx_h = cmx_hist.set_index(["codigo", "anio"])
    _cmx_pp = lambda c, a, f: r1(float(_cmx_h.loc[(c, a), f"pct_{f}"])) if (c, a) in _cmx_h.index else 0.0
    _cmx_sin = 2018  # desde cuándo hay exportaciones confidenciales, sin país (se controla que el salto esté ese año)
    assert _cmx_pp("sin_pais", _cmx_sin, "exportaciones") > 3 * _cmx_pp("sin_pais", _cmx_sin - 1, "exportaciones"), "cambió el año del salto de las exportaciones sin país"

    # en cada sentido, los países que más pesan en el último año completo, con su parte en el primero y en el último año y su punto más alto
    def _cmx_ser(f):
        return [{"k": r.codigo, "lab": r.pais, "p0": _cmx_pp(r.codigo, _cmx_d, f), "p1": _cmx_pp(r.codigo, _cmx_ua, f),
                 "max": [int(_cmx_h.loc[r.codigo][f"pct_{f}"].idxmax()), r1(float(_cmx_h.loc[r.codigo][f"pct_{f}"].max()))]}
                for r in _cmx_u.nlargest(CMX_SERIES, f).itertuples()]

    # los años en que el segundo origen de las importaciones le vendió a la Argentina más que el primero (China a Brasil)
    _cmx_1 = _cmx_u.nlargest(2, "importaciones").codigo.tolist()
    _cmx_i = cmx_hist[cmx_hist.codigo.isin(_cmx_1)].pivot(index="anio", columns="codigo", values="pct_importaciones").fillna(0)
    SE_RES["socios_hist"] = {
        "desde": _cmx_d, "anio": _cmx_ua, "sin_pais_desde": _cmx_sin, "importa": _cmx_ser("importaciones"), "exporta": _cmx_ser("exportaciones"),
        "sin_pais": _cmx_pp("sin_pais", _cmx_ua, "exportaciones"), "sin_pais_antes": _cmx_pp("sin_pais", _cmx_sin - 1, "exportaciones"),
        "imp_1": [_cmx_u.set_index("codigo").pais[c] for c in _cmx_1],
        "imp_pasa": [int(a) for a in _cmx_i.index if _cmx_i.loc[a, _cmx_1[1]] > _cmx_i.loc[a, _cmx_1[0]]],
    }

# Qué le vende y qué le compra la Argentina a cada país, y cuánto vale el kilo (pedido del autor, 4 de noviembre de 2026): el valor y el peso por año,
# gran rubro o uso económico y país, sumados por la API del INDEC. Lo confidencial de las exportaciones (rubro 9, desde 2018) no tiene rubro ni país: va a
# "Sin rubro informado" y entra solo en la fila de todo el mundo. Por eso estos porcentajes no son los de la ficha "¿Qué exporta la Argentina?", donde el
# INDEC reparte lo confidencial por rubro. El valor por kilo cuenta solo lo que tiene peso (a veces lo que se importa viene sin él)
CMR_RUBROS = {"1": "pp", "2": "moa", "3": "moi", "4": "ce"}
CMR_USOS = {"2": "bi", "4": "pa", "1": "bk", "5": "bc", "3": "cl", "6": "va"}
CMR_MIN = 50  # los países que se pueden elegir: con al menos estos millones de dólares de intercambio en el año
comercio_rubro_pais = comercio_valor_kilo = None
_cmr_f = {"exportaciones": (CRUDO / "indec_api_comercio_exterior_exportacion_bienes_anio_rubro_pais.json", "rubro_cod", CMR_RUBROS, "e_"),
          "importaciones": (CRUDO / "indec_api_comercio_exterior_importacion_bienes_anio_uso_pais.json", "uso_economico_cod", CMR_USOS, "i_")}
if cmx_socios is not None and all(v[0].exists() for v in _cmr_f.values()):
    _cmr_d = {}
    for _cmr_k, (_cmr_a, _cmr_col, _cmr_m, _) in _cmr_f.items():
        _cmr_x = pd.DataFrame(json.loads(_cmr_a.read_text(encoding="utf-8")))
        assert list(_cmr_x.columns) == ["Anio", _cmr_col, "pais_cod", "valor", "peso"], f"cambiaron las columnas del comercio por rubro ({_cmr_k}): {list(_cmr_x.columns)}"
        _cmr_x = _cmr_x.assign(g=_cmr_x[_cmr_col].map(_cmr_m).fillna("otro"), v=_cmr_x.valor.fillna(0) / 1e6, kg=_cmr_x.peso.fillna(0))
        # cada año completo tiene que dar lo mismo que la suma por mes y país de "Socios comerciales", con el margen de las revisiones (si una tabla
        # de la API falla un mes, queda su archivo anterior y el otro puede venir con el dato revisado)
        _cmr_ctrl = _cmr_x[_cmr_x.Anio.isin(_cmx_anios)].groupby("Anio").v.sum() / _cmx[_cmx.anio.isin(_cmx_anios)].groupby("anio")[_cmr_k].sum()
        assert ((_cmr_ctrl - 1).abs() < .005).all(), f"el comercio por rubro no suma lo mismo que por mes y país en {list(_cmr_ctrl[(_cmr_ctrl - 1).abs() >= .005].index)}"
        _cmr_d[_cmr_k] = _cmr_x

    def _cmr_kilo(d):  # dólares por kilo, solo con lo que tiene peso
        d = d[d.kg > 0]
        return round(float(d.v.sum() * 1e6 / d.kg.sum()), 4) if len(d) else None

    CMR_ANIO = _cmx_anios[-1]
    _cmr_u = {k: d[d.Anio == CMR_ANIO] for k, d in _cmr_d.items()}
    _cmr_tot = pd.concat([d.groupby("pais_cod").v.sum().rename(k) for k, d in _cmr_u.items()], axis=1).fillna(0)
    _cmr_paises = [c for c in _cmr_tot.index[_cmr_tot.sum(axis=1) >= CMR_MIN] if c in _cmx_nom.index and _cmx_tipo(c) == "pais"]

    def _cmr_fila(codigo, pais, cods=None):
        f = {"codigo": codigo, "pais": pais}
        for k, (_, _, m, pre) in _cmr_f.items():
            d = _cmr_u[k] if cods is None else _cmr_u[k][_cmr_u[k].pais_cod.isin(cods)]
            t = float(d.v.sum())
            f[k] = round(t, 4)
            f["kilo_" + k[:4]] = _cmr_kilo(d)
            for g in list(m.values()) + ["otro"]:
                f[pre + g] = round(float(d[d.g == g].v.sum()) / t * 100, 4) if t else 0
        return f

    _cmr_orden = sorted(_cmr_paises, key=lambda c: -_cmr_tot.loc[c].sum())
    _cmr_nom = lambda c: CMX_CORTO.get(c, _cmx_nom[c])
    comercio_rubro_pais = pd.DataFrame([_cmr_fila("00", "Todo el mundo")] + [_cmr_fila(c, _cmr_nom(c), [c]) for c in _cmr_orden])
    _cmr_mundo = _cmr_fila("00", "Todo el mundo")
    _cmr_sin = _cmr_mundo["e_otro"] / 100 * _cmr_mundo["exportaciones"]
    SE_RES["socios_rubro"] = {"anio": CMR_ANIO, "min": CMR_MIN, "n": len(_cmr_orden), "a": _cmr_orden[0], "b": _cmr_orden[1],
                              "paises": sorted([[c, _cmr_nom(c)] for c in _cmr_orden], key=lambda x: norm(x[1])),
                              "sin_e": round(_cmr_sin), "sin_e_pct": r1(_cmr_mundo["e_otro"]),
                              "ini": [_cmr_fila(_cmr_orden[0], _cmr_nom(_cmr_orden[0]), [_cmr_orden[0]]), _cmr_fila(_cmr_orden[1], _cmr_nom(_cmr_orden[1]), [_cmr_orden[1]]), _cmr_mundo]}
    # el valor del kilo: cada año completo, el total y cada rubro o uso, desde el mismo año que la historia de los socios
    _cmr_k = []
    for _cmr_y in [a for a in _cmx_anios if a >= CMX_DESDE]:
        _cmr_ky = {"anio": _cmr_y}
        for k, (_, _, m, _) in _cmr_f.items():
            d = _cmr_d[k][_cmr_d[k].Anio == _cmr_y]
            _cmr_ky[f"{k[:4]}_total"] = _cmr_kilo(d)
            for g in m.values():
                _cmr_ky[f"{k[:4]}_{g}"] = _cmr_kilo(d[d.g == g])
        _cmr_k.append(_cmr_ky)
    comercio_valor_kilo = pd.DataFrame(_cmr_k)
    _cmr_e, _cmr_i = _cmr_u["exportaciones"], _cmr_u["importaciones"]
    _cmr_ku = comercio_valor_kilo.iloc[-1]
    SE_RES["valor_kilo"] = {"desde": int(comercio_valor_kilo.anio.iloc[0]), "anio": CMR_ANIO, "expo": round(float(_cmr_ku.expo_total), 4), "impo": round(float(_cmr_ku.impo_total), 4),
                            "veces": r1(_cmr_ku.impo_total / _cmr_ku.expo_total),
                            "pct_kg": r1(_cmr_e[_cmr_e.g.isin(["pp", "moa"])].kg.sum() / _cmr_e.kg.sum() * 100),
                            "impo_sin_peso": r1(_cmr_i[_cmr_i.kg <= 0].v.sum() / _cmr_i.v.sum() * 100)}
# Rutas comerciales (herramienta, 23 de noviembre de 2026, docs/roadmap/RUTAS_COMERCIALES.md): lo exportado en el último año completo por subrubro y país
# de destino, sumado por la API del INDEC, con la salida principal de cada subrubro (datos/manual/rutas_salidas.csv, cada una con sus fuentes y su firmeza) y
# el puerto o el paso de frontera de cada uno de los 40 países que más compran (rutas_destinos.csv). El INDEC no publica por dónde sale cada carga: la salida
# y el camino son una simulación, y la tabla dice cómo se dibujó cada fila (modo):
# - "avión", si la salida es un aeropuerto, y "tierra", si es un ducto o una línea eléctrica
# - a Chile, Uruguay, Paraguay y Bolivia, "tierra", por su paso de frontera, y a Brasil también las manufacturas de origen industrial (camiones)
# - lo demás, "mar", de la salida al puerto del país (el recorrido lo calculó una vez scripts/rutas_mar.py)
# - sin modo, sin camino: los países fuera de la tabla de destinos, lo que va a un país sin puerto por barco (Suiza: lo compran comercializadoras), los
#   vehículos que salen por sus propios medios, lo confidencial y lo que no tiene país
RUT_LIMITROFES = {"CL", "UY", "PY", "BO"}
RUT_AVION = {"Ezeiza (avión)"}
RUT_TIERRA = {"Ducto a Chile y Uruguay", "Línea a Brasil y Uruguay"}
rutas_exportaciones = None
_rut_f = CRUDO / "indec_api_comercio_exterior_exportacion_bienes_anio_subrubro_pais.json"
if comercio_rubro_pais is not None and _rut_f.exists():
    _rut_x = pd.DataFrame(json.loads(_rut_f.read_text(encoding="utf-8")))
    assert list(_rut_x.columns) == ["Anio", "subrubro_cod", "pais_cod", "valor", "peso"], f"cambiaron las columnas de las exportaciones por subrubro: {list(_rut_x.columns)}"
    # cada año completo desde el primero que baja la API (2015, FILTROS de indec_api.py): el filtro por año de la herramienta (pedido del autor del
    # 24 de noviembre de 2026, "para ver la evolución")
    RUT_ANIOS = [a for a in _cmx_anios if a >= int(_rut_x.Anio.min())]
    _rut_x = _rut_x[_rut_x.Anio.isin(RUT_ANIOS)].assign(v=lambda d: d.valor.fillna(0) / 1e6, t=lambda d: d.peso.fillna(0) / 1e3)
    _rut_x = _rut_x[_rut_x.v > 0]
    # cada año tiene que dar lo mismo que la tabla por rubro, país por país (con el margen de las revisiones)
    _rut_r0 = _cmr_d["exportaciones"]
    for _rut_y in RUT_ANIOS:
        _rut_r = _rut_r0[_rut_r0.Anio == _rut_y].groupby("pais_cod").v.sum()
        _rut_xy = _rut_x[_rut_x.Anio == _rut_y]
        _rut_c = _rut_xy.groupby("pais_cod").v.sum().reindex(_rut_r.index, fill_value=0)
        assert abs(_rut_xy.v.sum() / _rut_r.sum() - 1) < .005, f"las exportaciones por subrubro no suman lo mismo que por rubro en {_rut_y}"
        _rut_dif = (_rut_c - _rut_r).abs()
        assert (_rut_dif[_rut_dif > 1] / _rut_r[_rut_dif > 1] < .02).all(), \
            f"las exportaciones por subrubro no dan lo mismo que por rubro en {_rut_y}: {list(_rut_dif[_rut_dif > 1].index)}"
    _rut_s = pd.read_csv(RAIZ / "datos" / "manual" / "rutas_salidas.csv", dtype=str, keep_default_na=False).set_index("subrubro_cod")
    _rut_d = pd.read_csv(RAIZ / "datos" / "manual" / "rutas_destinos.csv", dtype=str, keep_default_na=False).set_index("pais_cod")
    # los subrubros sin salida en la tabla son solo lo confidencial (sin rubro): nunca más de lo que la tabla por rubro da sin rubro, cada año
    for _rut_y in RUT_ANIOS:
        _rut_sin = _rut_x[(_rut_x.Anio == _rut_y) & ~_rut_x.subrubro_cod.isin(_rut_s.index)]
        _rut_conf = float(_rut_r0[(_rut_r0.Anio == _rut_y) & (_rut_r0.g == "otro")].v.sum())
        assert _rut_sin.v.sum() <= _rut_conf * 1.005 + 1, f"subrubros sin salida en rutas_salidas.csv en {_rut_y}: {sorted(set(_rut_sin.subrubro_cod))}"

    # los puertos de salida con recorrido por mar calculado
    RUT_PUERTOS = set(json.loads((RAIZ / "datos" / "manual" / "rutas_mar.json").read_text(encoding="utf-8"))["salidas"])

    def _rut_modo(pais, sub, rub, salida):
        if pais not in _rut_d.index or _cmx_tipo(pais) != "pais":
            return ""
        if salida in RUT_AVION:
            return "avión"
        if salida in RUT_TIERRA or pais in RUT_LIMITROFES or (pais == "BR" and rub == "moi"):
            return "tierra" if _rut_d.paso_frontera[pais] else ""
        return "mar" if _rut_d.locode[pais] and salida in RUT_PUERTOS else ""

    _rut_l = []
    for _rut_i in _rut_x.itertuples():
        _rut_su = _rut_s.loc[_rut_i.subrubro_cod] if _rut_i.subrubro_cod in _rut_s.index else None
        _rut_rub = CMR_RUBROS.get(_rut_i.subrubro_cod[:1], "otro") if _rut_su is not None else "otro"
        _rut_sal = _rut_su.salida if _rut_su is not None else ""
        _rut_m = _rut_modo(_rut_i.pais_cod, _rut_i.subrubro_cod, _rut_rub, _rut_sal) if _rut_su is not None else ""
        _rut_dest = {"mar": _rut_d.puerto.get(_rut_i.pais_cod, ""), "tierra": _rut_d.paso_frontera.get(_rut_i.pais_cod, ""),
                     "avión": _rut_d.pais.get(_rut_i.pais_cod, "")}.get(_rut_m, "")
        _rut_l.append({"anio": int(_rut_i.Anio), "pais_cod": _rut_i.pais_cod,
                       "pais": "Sin país informado" if _cmx_tipo(_rut_i.pais_cod) == "sin_pais" else CMX_CORTO.get(_rut_i.pais_cod, _cmx_nom[_rut_i.pais_cod]),
                       "subrubro_cod": _rut_i.subrubro_cod if _rut_su is not None else "", "subrubro": _rut_su.subrubro if _rut_su is not None else "Sin rubro informado (confidencial)",
                       "rubro": _rut_rub, "millones_usd": round(_rut_i.v, 4), "toneladas": round(_rut_i.t, 4), "salida": _rut_sal,
                       "firmeza_salida": _rut_su.firmeza if _rut_su is not None else "", "modo": _rut_m, "destino": _rut_dest})
    rutas_exportaciones = (pd.DataFrame(_rut_l).groupby([c for c in _rut_l[0] if c not in ("millones_usd", "toneladas")], as_index=False, sort=False)
                           [["millones_usd", "toneladas"]].sum())
    rutas_exportaciones[["millones_usd", "toneladas"]] = rutas_exportaciones[["millones_usd", "toneladas"]].round(4)
    rutas_exportaciones = rutas_exportaciones.sort_values(["anio", "millones_usd"], ascending=[False, False], kind="stable").reset_index(drop=True)
    _rut_u = rutas_exportaciones[rutas_exportaciones.anio == CMR_ANIO]
    _rut_tot = float(_rut_u.millones_usd.sum())
    _rut_pp = lambda m: r1(float(_rut_u[m].millones_usd.sum()) / _rut_tot * 100)
    _rut_pa = _rut_u[_rut_u.pais != "Sin país informado"].groupby(["pais_cod", "pais"]).millones_usd.sum().sort_values(ascending=False)
    SE_RES["rutas"] = {"anio": CMR_ANIO, "desde": RUT_ANIOS[0], "total": round(_rut_tot), "destinos": len(_rut_d), "dibujado": _rut_pp(_rut_u.modo != ""),
                       "mar": _rut_pp(_rut_u.modo == "mar"), "tierra": _rut_pp(_rut_u.modo == "tierra"),
                       "avion": _rut_pp(_rut_u.modo == "avión"), "sin_pais": _rut_pp(_rut_u.pais == "Sin país informado"),
                       "a": [_rut_pa.index[0][1], r1(float(_rut_pa.iloc[0]) / _rut_tot * 100)],
                       "paises": int((_rut_pa > 0).sum())}
    # aparte de las tablas de las fichas, que van en fichas.js: la baja solo rutas.html (y quien la descarga)
    rutas_exportaciones.to_csv(SITIO / "rutas_exportaciones.csv", index=False, lineterminator="\n")

    # Dónde se cosechan los granos (prueba del 26 de noviembre de 2026, pedido del autor): para los cereales (106) y las semillas oleaginosas
    # (107), lo cosechado en cada departamento según las estimaciones agrícolas de la Secretaría de Agricultura, las mismas de "¿Dónde se siembra
    # más soja?". Es la cosecha, no lo exportado: el INDEC no publica el origen de las exportaciones por departamento, y una parte de los granos
    # se consume o se industrializa en el país (la soja sale sobre todo como harina y aceite, que son otros subrubros). Cada año de exportación
    # lleva la campaña que termina ese año (la 2024/25, que en el archivo es "anio" 2024, para 2025), y solo si esa campaña ya terminó (más abajo):
    # si no, ese año no tiene cosecha. Solo las filas "total" de cada cultivo, para no contar dos veces la soja de segunda ni el trigo candeal
    # (en cada departamento con candeal, el trigo total es mayor o igual). El maní queda afuera: casi todo se exporta procesado (frutas secas, 205)
    RTG_CULTIVOS = {"106": ["maíz", "trigo total", "cebada total", "sorgo", "arroz", "avena", "centeno", "mijo", "alpiste"],
                    "107": ["soja total", "girasol", "colza", "cártamo", "lino"]}
    _rtg_e = pd.read_csv(CRUDO / "magyp_estimaciones_agricolas.csv", dtype={"provincia_id": str, "departamento_id": str})
    _rtg_e["cultivo"] = _rtg_e.cultivo.str.strip().str.lower()
    # Chascomús con su código de antes de Lezama, como en la ficha de la soja
    _rtg_e["departamento_id"] = _rtg_e.departamento_id.replace({"06217": "06218"})
    # hasta la campaña 2015/16 la cebada viene en dos filas, cervecera y forrajera, y desde 2016/17 en una, "cebada total": antes se suman las dos
    _rtg_cb = set(_rtg_e[_rtg_e.cultivo == "cebada total"].anio)
    _rtg_e.loc[_rtg_e.cultivo.isin(["cebada cervecera", "cebada forrajera"]) & ~_rtg_e.anio.isin(_rtg_cb), "cultivo"] = "cebada total"
    # la campaña ya terminó si el archivo trae la siguiente o, la última, si se cosechó al menos 75% de lo sembrado. Sin la avena, el centeno y el mijo,
    # que se siembran sobre todo para pasto y casi no se cosechan: con ellos los cereales de 2015/16 daban 74%
    RTG_PASTO = ["avena", "centeno", "mijo"]
    _rtg_ult = int(_rtg_e.anio.max())
    _rtg_l = []
    for _rtg_g, _rtg_cs in RTG_CULTIVOS.items():
        _rtg_falta = set(_rtg_cs) - set(_rtg_e.cultivo)
        assert not _rtg_falta, f"estimaciones agrícolas: no están {sorted(_rtg_falta)}"
        _rtg_x = _rtg_e[_rtg_e.cultivo.isin(_rtg_cs)]
        for _rtg_y in RUT_ANIOS:
            _rtg_c = _rtg_x[_rtg_x.anio == _rtg_y - 1]
            _rtg_sp = _rtg_c[~_rtg_c.cultivo.isin(RTG_PASTO)]
            if not (_rtg_c.produccion_tm.sum() > 0 and (_rtg_y - 1 < _rtg_ult or _rtg_sp.superficie_cosechada_ha.sum() >= .75 * _rtg_sp.superficie_sembrada_ha.sum())):
                continue
            # cada cultivo de la lista con cosecha en la campaña (los chicos pueden faltar algún año, los de pasto también)
            assert (_rtg_c.groupby("cultivo").produccion_tm.sum().reindex([c for c in _rtg_cs if c not in RTG_PASTO + ["alpiste", "colza", "cártamo", "lino"]]) > 0).all(), \
                f"estimaciones agrícolas: falta un cultivo principal de {_rtg_g} en {_rtg_y - 1}"
            _rtg_d = _rtg_c.groupby(["departamento_id", "provincia_id"], as_index=False).agg(departamento=("departamento", "first"), produccion_t=("produccion_tm", "sum"))
            _rtg_d = _rtg_d[_rtg_d.produccion_t > 0]
            assert _rtg_d.departamento_id.is_unique, f"estimaciones agrícolas: un departamento con dos provincias en {_rtg_y - 1}"
            assert _rtg_d.provincia_id.isin(POB).all(), "estimaciones agrícolas: una provincia sin código INDEC"
            _rtg_t = float(_rtg_d.produccion_t.sum())
            _rtg_l.append(_rtg_d.assign(anio=_rtg_y, campania=sj_camp(_rtg_y - 1), subrubro_cod=_rtg_g, pct_pais=_rtg_d.produccion_t / _rtg_t * 100))
    assert _rtg_l, "estimaciones agrícolas: ninguna campaña para los años de Rutas comerciales"
    rutas_cosecha = pd.concat(_rtg_l, ignore_index=True).rename(columns={"departamento_id": "codigo_dep", "provincia_id": "codigo_indec"})
    rutas_cosecha["provincia"] = rutas_cosecha.codigo_indec.map(CORTO)
    # Corrientes y Formosa traen algunas campañas (hasta 2021) con una parte sin departamento ("sin definir", con el código de la provincia y 000):
    # cuenta en los totales y no se dibuja en el mapa
    rutas_cosecha["departamento"] = rutas_cosecha.departamento.str.strip().where(~rutas_cosecha.codigo_dep.str.endswith("000"), "Sin departamento informado")
    rutas_cosecha["subrubro"] = rutas_cosecha.subrubro_cod.map(_rut_s.subrubro)
    rutas_cosecha = rutas_cosecha[["anio", "campania", "subrubro_cod", "subrubro", "codigo_dep", "codigo_indec", "provincia", "departamento", "produccion_t", "pct_pais"]]
    # con desempate por departamento, para que Windows y Linux den el mismo orden
    rutas_cosecha = rutas_cosecha.sort_values(["anio", "subrubro_cod", "produccion_t", "codigo_dep"], ascending=[False, True, False, True], kind="stable").reset_index(drop=True)
    rutas_cosecha["pct_pais"] = rutas_cosecha.pct_pais.round(4)
    _rtg_u = rutas_cosecha[rutas_cosecha.anio == rutas_cosecha.anio.max()]
    SE_RES["rutas"]["cosecha"] = {"anio": int(_rtg_u.anio.max()), "campania": _rtg_u.campania.iloc[0], "desde": int(rutas_cosecha.anio.min()),
                                  "departamentos": int(_rtg_u.codigo_dep.nunique())}
    rutas_cosecha.to_csv(SITIO / "rutas_cosecha.csv", index=False, lineterminator="\n")
# Las importaciones en Rutas comerciales (pedido del autor del 26 de noviembre de 2026): lo importado por año, categoría y país de origen, con el camino al
# revés, del puerto del país que vende al puerto argentino de entrada (datos/manual/rutas_entradas.csv, cada categoría con sus fuentes y su firmeza). La API
# no trae subrubros de lo importado: el corte más fino son las 19 categorías económicas (gce_cod, la clasificación BEC), que baja indec_api.py desde el 26
# de noviembre de 2026. Mientras ese archivo no llega (lo baja la actualización en la nube, con el token del autor), van los 7 usos económicos que ya baja
# el sitio, con la página que lo dice. Los valores son CIF (con el flete y el seguro): no se suman ni se comparan con las exportaciones, que son FOB.
# Por tierra, los cinco limítrofes (por su paso de frontera, el mismo de las exportaciones). Por mar, los países de la tabla de destinos con puerto, con el
# recorrido que calculó scripts/rutas_mar.py dado vuelta. Sin camino, lo demás: los países fuera de esa tabla (Japón, Taiwán y otros, sin searoute), lo que
# no tiene país y lo que no tiene categoría
RUI_LIMITROFES = {"BR", "CL", "UY", "PY", "BO"}
rutas_importaciones = None
_rui_fg = CRUDO / "indec_api_comercio_exterior_importacion_bienes_anio_gce_pais.json"
if rutas_exportaciones is not None:
    _rui_e = pd.read_csv(RAIZ / "datos" / "manual" / "rutas_entradas.csv", dtype=str, keep_default_na=False).set_index("codigo")
    if _rui_fg.exists():
        _rui_x = pd.DataFrame(json.loads(_rui_fg.read_text(encoding="utf-8")))
        assert list(_rui_x.columns) == ["Anio", "gce_cod", "pais_cod", "valor", "peso"], f"cambiaron las columnas de las importaciones por categoría: {list(_rui_x.columns)}"
        _rui_x["cod"] = _rui_x.gce_cod.astype(str)
        RUI_CORTE = "gce"
    else:
        _rui_x = _cmr_d["importaciones"].copy()
        _rui_x["cod"] = "u" + _rui_x.uso_economico_cod.astype(str)
        RUI_CORTE = "uso"
    _rui_x = _rui_x[_rui_x.Anio.isin(RUT_ANIOS)].assign(v=lambda d: d.valor.fillna(0) / 1e6, t=lambda d: d.peso.fillna(0) / 1e3)
    _rui_x = _rui_x[_rui_x.v > 0]
    # cada año suma, país por país, lo mismo que las importaciones por uso económico
    _rui_r0 = _cmr_d["importaciones"]
    for _rui_y in RUT_ANIOS:
        _rui_r = _rui_r0[_rui_r0.Anio == _rui_y].groupby("pais_cod").v.sum()
        _rui_xy = _rui_x[_rui_x.Anio == _rui_y]
        assert abs(_rui_xy.v.sum() / _rui_r.sum() - 1) < .005, f"las importaciones por categoría no suman lo mismo que por uso en {_rui_y}"
        _rui_dif = (_rui_xy.groupby("pais_cod").v.sum().reindex(_rui_r.index, fill_value=0) - _rui_r).abs()
        assert (_rui_dif[_rui_dif > 1] / _rui_r[_rui_dif > 1] < .02).all(), \
            f"las importaciones por categoría no dan lo mismo que por uso en {_rui_y}: {list(_rui_dif[_rui_dif > 1].index)}"
        # lo que no tiene entrada en rutas_entradas.csv (muestras, lo no especificado y lo desconocido) es poco
        _rui_sin = _rui_xy[~_rui_xy.cod.isin(_rui_e.index)].v.sum()
        assert _rui_sin <= .05 * _rui_xy.v.sum(), f"categorías de importación sin entrada en rutas_entradas.csv en {_rui_y}: {sorted(set(_rui_xy.cod) - set(_rui_e.index))}"
    assert set(_rui_e.entrada) <= RUT_PUERTOS, f"entradas de rutas_entradas.csv que no están en rutas_mar.json: {sorted(set(_rui_e.entrada) - RUT_PUERTOS)}"

    def _rui_modo(pais, cod):
        if cod not in _rui_e.index or pais not in _rut_d.index or _cmx_tipo(pais) != "pais":
            return ""
        if pais in RUI_LIMITROFES:
            return "tierra" if _rut_d.paso_frontera[pais] else ""
        return "mar" if _rut_d.locode[pais] else ""

    _rui_l = []
    for _rui_i in _rui_x.itertuples():
        _rui_su = _rui_e.loc[_rui_i.cod] if _rui_i.cod in _rui_e.index else None
        _rui_m = _rui_modo(_rui_i.pais_cod, _rui_i.cod)
        _rui_l.append({"anio": int(_rui_i.Anio), "pais_cod": _rui_i.pais_cod,
                       "pais": "Sin país informado" if _cmx_tipo(_rui_i.pais_cod) == "sin_pais" else CMX_CORTO.get(_rui_i.pais_cod, _cmx_nom[_rui_i.pais_cod]),
                       "categoria_cod": _rui_i.cod if _rui_su is not None else "", "categoria": _rui_su.nombre if _rui_su is not None else "Sin categoría informada",
                       "grupo": _rui_su.grupo if _rui_su is not None else "otro", "millones_usd_cif": round(_rui_i.v, 4), "toneladas": round(_rui_i.t, 4),
                       "entrada": _rui_su.entrada if _rui_su is not None else "", "firmeza_entrada": _rui_su.firmeza if _rui_su is not None else "",
                       "modo": _rui_m, "origen": {"mar": _rut_d.puerto.get(_rui_i.pais_cod, ""), "tierra": _rut_d.paso_frontera.get(_rui_i.pais_cod, "")}.get(_rui_m, "")})
    rutas_importaciones = (pd.DataFrame(_rui_l).groupby([c for c in _rui_l[0] if c not in ("millones_usd_cif", "toneladas")], as_index=False, sort=False)
                           [["millones_usd_cif", "toneladas"]].sum())
    rutas_importaciones[["millones_usd_cif", "toneladas"]] = rutas_importaciones[["millones_usd_cif", "toneladas"]].round(4)
    rutas_importaciones = rutas_importaciones.sort_values(["anio", "millones_usd_cif"], ascending=[False, False], kind="stable").reset_index(drop=True)
    _rui_u = rutas_importaciones[rutas_importaciones.anio == CMR_ANIO]
    _rui_tot = float(_rui_u.millones_usd_cif.sum())
    _rui_pp = lambda m: r1(float(_rui_u[m].millones_usd_cif.sum()) / _rui_tot * 100)
    _rui_pa = _rui_u[_rui_u.pais != "Sin país informado"].groupby(["pais_cod", "pais"]).millones_usd_cif.sum().sort_values(ascending=False)
    SE_RES["rutas_imp"] = {"anio": CMR_ANIO, "desde": RUT_ANIOS[0], "total": round(_rui_tot), "corte": RUI_CORTE, "dibujado": _rui_pp(_rui_u.modo != ""),
                           "mar": _rui_pp(_rui_u.modo == "mar"), "tierra": _rui_pp(_rui_u.modo == "tierra"),
                           "sin_pais": _rui_pp(_rui_u.pais == "Sin país informado"), "a": [_rui_pa.index[0][1], r1(float(_rui_pa.iloc[0]) / _rui_tot * 100)],
                           "paises": int((_rui_pa > 0).sum())}
    rutas_importaciones.to_csv(SITIO / "rutas_importaciones.csv", index=False, lineterminator="\n")

# Los servicios en Rutas comerciales (pedido del autor del 26 de noviembre de 2026): lo que la Argentina vende en servicios (crédito de la balanza de
# pagos) por año, tipo (los 12 rubros de la CABPS 2010) y país socio, desde 2015. Es una estimación experimental del INDEC, con muchas celdas
# confidenciales: lo confidencial de un país va a "Otros servicios (confidencial)" de ese país (su total menos lo que suman sus tipos), y lo que no tiene
# país (indeterminado, país confidencial, regiones y organismos internacionales) va a "Sin país informado" (el total del mundo menos los países).
# Los servicios no viajan en barco: la página pinta los países y no dibuja caminos
RSV_GRUPO = {"4": "via", "3": "tra", "8": "con", "9": "con", "10": "con", "11": "con"}
RSV_NOMBRE = {"1": "Manufactura sobre insumos de otros", "2": "Mantenimiento y reparación", "3": "Transporte", "4": "Viajes (turismo)", "5": "Construcción",
              "6": "Seguros y pensiones", "7": "Servicios financieros", "8": "Propiedad intelectual (licencias y marcas)",
              "9": "Telecomunicaciones, informática e información", "10": "Servicios empresariales y profesionales", "11": "Servicios personales, culturales y recreativos",
              "12": "Bienes y servicios del gobierno", "otro": "Otros servicios (confidencial)"}
rutas_servicios = None
_rsv_f = CRUDO / "indec_servicios_pais.csv"
if _rsv_f.exists() and rutas_exportaciones is not None:
    _rsv = pd.read_csv(_rsv_f, sep=";", encoding="latin-1", dtype=str, keep_default_na=False)
    assert len(_rsv.columns) == 8, f"cambiaron las columnas de los servicios por país: {list(_rsv.columns)}"
    _rsv.columns = ["anio", "cod", "desc", "op", "pais_cod", "pais", "v", "obs"]
    _rsv["v"] = pd.to_numeric(_rsv.v.str.replace(".", "", regex=False).str.replace(",", ".", regex=False), errors="coerce")
    _rsv = _rsv[_rsv.op.str.startswith("Cr") & (_rsv.cod.isin(RSV_NOMBRE) | (_rsv.cod == "200"))]
    _rsv["anio"] = _rsv.anio.astype(int)
    _rsv_pais = _rsv.pais_cod.str.fullmatch(r"[A-Z]{2}")
    _rsv_l = []
    RSV_ANIOS = sorted(_rsv.anio.unique())
    for _rsv_y in RSV_ANIOS:
        _rsv_a = _rsv[_rsv.anio == _rsv_y]
        _rsv_mundo = float(_rsv_a[(_rsv_a.pais_cod == "W0") & (_rsv_a.cod == "200")].v.sum())
        # los 12 rubros del mundo suman el total
        assert abs(_rsv_a[(_rsv_a.pais_cod == "W0") & (_rsv_a.cod != "200")].v.sum() / _rsv_mundo - 1) < .005, f"los rubros de servicios no suman el total en {_rsv_y}"
        _rsv_p = _rsv_a[_rsv_pais.loc[_rsv_a.index]]
        _rsv_tot_pais = {}
        for _rsv_c, _rsv_g in _rsv_p.groupby("pais_cod"):
            _rsv_tipos = _rsv_g[(_rsv_g.cod != "200") & (_rsv_g.v > 0)]
            # con el total confidencial (Liberia en 2021) cuenta lo que suman sus tipos. Con el total, los tipos nunca suman más
            _rsv_t = _rsv_g[_rsv_g.cod == "200"].v
            _rsv_t = float(_rsv_t.iloc[0]) if len(_rsv_t) and pd.notna(_rsv_t.iloc[0]) else float(_rsv_tipos.v.sum())
            assert _rsv_tipos.v.sum() <= _rsv_t + .5, f"los servicios de {_rsv_c} suman más que su total en {_rsv_y}"
            _rsv_tot_pais[_rsv_c] = _rsv_t
            _rsv_n = CMX_CORTO.get(_rsv_c, " ".join(str(_rsv_g.pais.iloc[0]).split()))
            for _rsv_r in _rsv_tipos.itertuples():
                _rsv_l.append({"anio": _rsv_y, "pais_cod": _rsv_c, "pais": _rsv_n, "tipo_cod": _rsv_r.cod, "tipo": RSV_NOMBRE[_rsv_r.cod],
                               "grupo": RSV_GRUPO.get(_rsv_r.cod, "otro"), "millones_usd": float(_rsv_r.v)})
            if _rsv_t - _rsv_tipos.v.sum() > .05:
                _rsv_l.append({"anio": _rsv_y, "pais_cod": _rsv_c, "pais": _rsv_n, "tipo_cod": "otro", "tipo": RSV_NOMBRE["otro"], "grupo": "otro",
                               "millones_usd": float(_rsv_t - _rsv_tipos.v.sum())})
        _rsv_sp = _rsv_mundo - sum(_rsv_tot_pais.values())
        assert _rsv_sp > -1, f"los países de servicios suman más que el mundo en {_rsv_y}"
        if _rsv_sp > .05:
            _rsv_l.append({"anio": _rsv_y, "pais_cod": "_X", "pais": "Sin país informado", "tipo_cod": "otro", "tipo": RSV_NOMBRE["otro"], "grupo": "otro", "millones_usd": _rsv_sp})
    rutas_servicios = pd.DataFrame(_rsv_l).sort_values(["anio", "millones_usd"], ascending=[False, False], kind="stable").reset_index(drop=True)
    rutas_servicios["millones_usd"] = rutas_servicios.millones_usd.round(4)
    RSV_ANIO = RSV_ANIOS[-1]
    _rsv_u = rutas_servicios[rutas_servicios.anio == RSV_ANIO]
    _rsv_tot = float(_rsv_u.millones_usd.sum())
    _rsv_pa = _rsv_u[_rsv_u.pais_cod != "_X"].groupby(["pais_cod", "pais"]).millones_usd.sum().sort_values(ascending=False)
    _rsv_ti = _rsv_u.groupby("tipo").millones_usd.sum().sort_values(ascending=False)
    SE_RES["rutas_ser"] = {"anio": int(RSV_ANIO), "desde": int(RSV_ANIOS[0]), "total": round(_rsv_tot), "a": [_rsv_pa.index[0][1], r1(float(_rsv_pa.iloc[0]) / _rsv_tot * 100)],
                           "tipo": [_rsv_ti.index[0], r1(float(_rsv_ti.iloc[0]) / _rsv_tot * 100)], "sin_pais": r1(float(_rsv_u[_rsv_u.pais_cod == "_X"].millones_usd.sum()) / _rsv_tot * 100),
                           "paises": int((_rsv_pa > 0).sum())}
    rutas_servicios.to_csv(SITIO / "rutas_servicios.csv", index=False, lineterminator="\n")
# ---------------------------------------------------------------- migraciones (etapa 25)
# Censo 2022 (INDEC): población en viviendas particulares por lugar de nacimiento (en la provincia, en otra provincia o en otro país) y por
# país de nacimiento, según jurisdicción. La serie de los censos desde 1869 (datos/manual/censos_nacidos_otro_pais.csv, de dos publicaciones
# del INDEC). Las residencias que otorga la Dirección Nacional de Migraciones, solo para todo el país. Y las personas nacidas en la Argentina
# que viven en otro país, estimadas por las Naciones Unidas. El RENAPER (extranjeros, más arriba) identifica más personas nacidas en otro país
# que el Censo: cuenta documentos con el domicilio que cada persona declaró, no residentes.
_mg1 = pd.read_excel(CRUDO / "censo2022_migraciones_c1.xlsx", "Cuadro 1_24 partidos", header=None)
_mg1_h = _mg1.index[_mg1[3].astype(str).str.strip().eq("En esta provincia")][0]
assert str(_mg1.iat[_mg1_h, 4]).strip() == "En otra provincia" and str(_mg1.iat[_mg1_h, 5]).strip() == "Otro país", "cambió el cuadro 1 de migraciones del Censo"
_mg1_f = []
for _, _mg_r in _mg1.iloc[_mg1_h + 1:].iterrows():
    _mg_c = str(_mg_r[0]).strip()
    if _mg_c == "Total" or (_mg_c.isdigit() and len(_mg_c) == 2):
        _mg1_f.append({"codigo_indec": "00" if _mg_c == "Total" else _mg_c, "poblacion": int(_mg_r[2]), "en_la_provincia": int(_mg_r[3]),
                       "en_otra_provincia": int(_mg_r[4]), "en_otro_pais": int(_mg_r[5])})
mg_nac = pd.DataFrame(_mg1_f)
assert len(mg_nac) == 25 and set(mg_nac.codigo_indec) - {"00"} == set(POB), "faltan jurisdicciones en el cuadro 1 de migraciones del Censo"
_mg_p = mg_nac.set_index("codigo_indec")
assert (_mg_p.drop("00").sum() == _mg_p.loc["00"]).all(), "las jurisdicciones no suman el país en el cuadro 1 de migraciones del Censo"
assert (_mg_p.en_la_provincia + _mg_p.en_otra_provincia + _mg_p.en_otro_pais == _mg_p.poblacion).all(), "los lugares de nacimiento no suman la población"
# país de nacimiento según jurisdicción (cuadro 10): las celdas combinadas del título corren el nombre de algunas provincias, así que los
# nombres se toman en orden y se asignan a las columnas "Total" (una cada tres), y se controla cada una contra el cuadro 1
_mg10 = pd.read_excel(CRUDO / "censo2022_migraciones_c10.xlsx", "Cuadro 10", header=None)
_mg10_p = _mg10.index[_mg10[1].astype(str).str.startswith("País de nacimiento")][0]
_mg10_n = [" ".join(str(v).replace("(1)", "").split()) for v in _mg10.iloc[_mg10_p, 3:].tolist() if pd.notna(v)]
_mg10_t = [j for j in range(3, _mg10.shape[1]) if str(_mg10.iat[_mg10_p + 1, j]).strip() == "Total"]
assert len(_mg10_n) == len(_mg10_t) == 24, "cambió el cuadro 10 de migraciones del Censo"
_mg10_c = {2: "00", **{j: COD_NOMBRE[norm(n)] for j, n in zip(_mg10_t, _mg10_n)}}
assert sorted(_mg10_c.values()) == sorted(mg_nac.codigo_indec), "faltan jurisdicciones en el cuadro 10 de migraciones del Censo"
_mg10_l, _mg_cont = [], None
for _mg_i in range(_mg10_p + 2, _mg10.shape[0]):
    _mg_a, _mg_b = _mg10.iat[_mg_i, 0], _mg10.iat[_mg_i, 1]
    if pd.isna(_mg_b):
        continue
    if pd.notna(_mg_a):
        _mg_cont = " ".join(str(_mg_a).split())
    _mg_pn = " ".join(str(_mg_b).split())
    if _mg_pn.startswith(("Nota", "Fuente")):
        break
    for _mg_j, _mg_c in _mg10_c.items():
        _mg_v = _mg10.iat[_mg_i, _mg_j]
        _mg10_l.append({"continente": _mg_cont, "pais": _mg_pn, "codigo_indec": _mg_c,
                        "personas": 0 if pd.isna(_mg_v) or str(_mg_v).strip() == "-" else int(_mg_v)})
mg_pais = pd.DataFrame(_mg10_l)
_mg_tot = mg_pais[mg_pais.pais == "Total"].set_index("codigo_indec").personas
assert (_mg_tot == _mg_p.en_otro_pais.reindex(_mg_tot.index)).all(), "el cuadro 10 no coincide con el cuadro 1 de migraciones del Censo"
mg_pais = mg_pais[mg_pais.pais != "Total"]
assert mg_pais.groupby("codigo_indec").personas.sum().reindex(_mg_tot.index).eq(_mg_tot).all(), "los países de nacimiento no suman el total del cuadro 10"
mg_pais["ignorado"] = mg_pais.pais.str.upper().eq("IGNORADO")
mg_pais["pais"] = mg_pais.pais.where(~mg_pais.ignorado, "País no declarado")
mg_pais["pct"] = mg_pais.personas / mg_pais.codigo_indec.map(_mg_tot) * 100
LIMITROFES = ["Bolivia", "Brasil", "Chile", "Paraguay", "Uruguay"]
assert set(LIMITROFES) <= set(mg_pais.pais), "faltan países limítrofes en el cuadro 10 de migraciones"
_mg_conoc = mg_pais[~mg_pais.ignorado]
_mg_prim = _mg_conoc.sort_values("personas", ascending=False).groupby("codigo_indec").head(1).set_index("codigo_indec")
mg_nac["territorio"] = mg_nac.codigo_indec.map(CORTO).fillna("Todo el país")
for _mg_k, _mg_c in (("pct_otro_pais", "en_otro_pais"), ("pct_otra_provincia", "en_otra_provincia"), ("pct_la_provincia", "en_la_provincia")):
    mg_nac[_mg_k] = mg_nac[_mg_c] / mg_nac.poblacion * 100
mg_nac["primer_pais"] = mg_nac.codigo_indec.map(_mg_prim.pais)
# el primer país, como parte de las personas nacidas en otro país con el país declarado, y cuántas no lo declararon
mg_nac["pct_primer_pais"] = mg_nac.codigo_indec.map(_mg_prim.personas) / mg_nac.codigo_indec.map(_mg_conoc.groupby("codigo_indec").personas.sum()) * 100
mg_nac["pct_pais_no_declarado"] = mg_nac.codigo_indec.map(mg_pais[mg_pais.ignorado].set_index("codigo_indec").pct)
nacidos_otro_pais_provincias = mg_nac[["codigo_indec", "territorio", "poblacion", "en_otro_pais", "pct_otro_pais", "en_otra_provincia", "pct_otra_provincia",
                                       "en_la_provincia", "pct_la_provincia", "primer_pais", "pct_primer_pais", "pct_pais_no_declarado"]]
# los doce países de nacimiento más frecuentes de cada jurisdicción y del país, y los que no lo declararon
nacidos_otro_pais_paises = (pd.concat([_mg_conoc.sort_values("personas", ascending=False).groupby("codigo_indec").head(12), mg_pais[mg_pais.ignorado]])
                            .assign(territorio=lambda x: x.codigo_indec.map(CORTO).fillna("Todo el país"))
                            [["codigo_indec", "territorio", "pais", "continente", "personas", "pct"]].sort_values(["codigo_indec", "personas"], ascending=[True, False]))
_mg_pp = _mg_conoc[_mg_conoc.codigo_indec == "00"]
_mg_nd = mg_pais[(mg_pais.codigo_indec == "00") & mg_pais.ignorado].iloc[0]
_mg_n = mg_nac[mg_nac.codigo_indec != "00"].assign(r=lambda x: x.pct_otro_pais.map(r1), ro=lambda x: x.pct_otra_provincia.map(r1))
_mg_00 = mg_nac[mg_nac.codigo_indec == "00"].iloc[0]
# la serie de los censos: la parte nacida en países limítrofes en 2022 la calcula el sitio con el cuadro 10 (sobre toda la población)
migracion_censos = pd.read_csv(RAIZ / "datos" / "manual" / "censos_nacidos_otro_pais.csv")
assert migracion_censos.anio.max() == 2022 and abs(migracion_censos.set_index("anio").nacidos_otro_pais_pct[2022] - r1(_mg_00.pct_otro_pais)) < .05, \
    "la serie de los censos no termina con el Censo 2022"
_mg_lim = float(_mg_pp[_mg_pp.pais.isin(LIMITROFES)].personas.sum())
migracion_censos.loc[migracion_censos.anio == 2022, "limitrofes_pct"] = _mg_lim / _mg_00.poblacion * 100
migracion_censos = migracion_censos.drop(columns="fuente")
_mg_hmx = migracion_censos.loc[migracion_censos.nacidos_otro_pais_pct.idxmax()]
# residencias otorgadas por la Dirección Nacional de Migraciones (trámites, no personas), por año y nacionalidad
_mg_dn = pd.read_csv(CRUDO / "dnm_radicaciones.csv")
_mg_dn["nacionalidad"] = _mg_dn.nacionalidad.str.strip().str.capitalize().replace({"Otras": "Otras nacionalidades", "Total": "Total"})
radicaciones_anual = _mg_dn[_mg_dn.nacionalidad == "Total"].drop(columns="nacionalidad").reset_index(drop=True)
assert list(radicaciones_anual.anio) == list(range(radicaciones_anual.anio.min(), radicaciones_anual.anio.max() + 1)), "faltan años de radicaciones"
radicaciones_nacionalidad = _mg_dn[_mg_dn.nacionalidad != "Total"].assign(
    pct=lambda x: x.total / x.anio.map(radicaciones_anual.set_index("anio").total) * 100).sort_values(["anio", "total"], ascending=[True, False])
_mg_da = radicaciones_anual.set_index("anio").total
_mg_du = int(_mg_da.index.max())
_mg_dt = radicaciones_nacionalidad[(radicaciones_nacionalidad.anio == _mg_du) & (radicaciones_nacionalidad.nacionalidad != "Otras nacionalidades")]
# refugio (etapa 26): las solicitudes de reconocimiento de la condición de persona refugiada por año desde 1985 y por nacionalidad, y las personas
# reconocidas como refugiadas, de la Comisión Nacional para los Refugiados (CONARE, que publica solo en PDF: datos/manual/conare_*.csv, de su
# edición más nueva), y las personas refugiadas y solicitantes de asilo que viven en la Argentina y las de origen argentino en otros países, de
# ACNUR, que reúne lo que informa cada gobierno a fin de año. "Otras personas que necesitan protección internacional" es una categoría aparte de
# ACNUR: no se suma a las refugiadas
refugio_solicitudes = pd.read_csv(RAIZ / "datos" / "manual" / "conare_solicitudes.csv").drop(columns="fuente")
_rf_n = pd.read_csv(RAIZ / "datos" / "manual" / "conare_nacionalidades.csv")
RF_ULT = int(refugio_solicitudes.anio.max())
assert int(_rf_n.anio.max()) == RF_ULT and pd.notna(refugio_solicitudes.reconocidas.iloc[-1]), "las tablas de la CONARE no llegan al mismo año"
_RF_NOM = {"RUSA": "Rusa", "BRASILEÑA": "Brasileña", "CUBANA": "Cubana", "VENEZOLANA": "Venezolana", "COLOMBIANA": "Colombiana",
           "BIELORRUSA": "Bielorrusa", "SENEGALESA": "Senegalesa", "MARROQUI": "Marroquí", "ARMENIA": "Armenia", "DOMINICANA": "Dominicana",
           "UCRANIANA": "Ucraniana", "SIRIA": "Siria", "PALESTINA": "Palestina", "ECUATORIANA": "Ecuatoriana", "TURCA": "Turca", "PARAGUAYA": "Paraguaya"}
_RF_CONT = {"AFRICA": "África", "AMERICA": "América", "ASIA": "Asia", "EUROPA": "Europa"}
def _rf_nombre(n):
    m = re.fullmatch(r"Resto de (\w+) \((\d+)\)", n)
    return f"Otras de {_RF_CONT[m.group(1)]} ({m.group(2)} nacionalidades)" if m else _RF_NOM[n]
_rf_nu = _rf_n[(_rf_n.anio == RF_ULT) & (_rf_n.solicitudes > 0)].copy()
_rf_nu["nacionalidad"] = _rf_nu.nacionalidad.map(_rf_nombre)
_rf_nu["pct"] = _rf_nu.solicitudes / _rf_nu.solicitudes.sum() * 100
refugio_nacionalidades = _rf_nu[["nacionalidad", "solicitudes", "pct"]].sort_values("solicitudes", ascending=False).reset_index(drop=True)
_rf_top = refugio_nacionalidades[~refugio_nacionalidades.nacionalidad.str.startswith("Otras")].head(3)
refugio_acnur = pd.read_csv(CRUDO / "acnur_asilo_argentina.csv")[["anio", "refugiados", "solicitantes", "otras_proteccion"]].sort_values("anio")
RA_ULT = int(refugio_acnur.anio.max())
_rf_au = refugio_acnur.iloc[-1]
_rf_ao = pd.read_csv(CRUDO / "acnur_asilo_argentina_origen.csv")
_rf_ao = _rf_ao[_rf_ao.anio == RA_ULT]
_rf_oip = _rf_ao.sort_values("otras_proteccion").iloc[-1]
_rf_fo = pd.read_csv(CRUDO / "acnur_origen_argentina.csv").sort_values("anio").iloc[-1]
_rf_fd = pd.read_csv(CRUDO / "acnur_origen_argentina_destino.csv")
_rf_fd = _rf_fd[_rf_fd.anio == RA_ULT].assign(total=lambda x: x.refugiados + x.solicitantes).sort_values("total", ascending=False)
_RF_PAIS = {"ESP": "España", "USA": "Estados Unidos", "ITA": "Italia", "CAN": "Canadá", "MEX": "México", "BRA": "Brasil", "CHL": "Chile",
            "URY": "Uruguay", "FRA": "Francia", "DEU": "Alemania", "GBR": "Reino Unido", "AUS": "Australia", "PRY": "Paraguay", "BOL": "Bolivia",
            "PER": "Perú", "ISR": "Israel", "CHE": "Suiza", "NLD": "Países Bajos", "BEL": "Bélgica", "SWE": "Suecia", "PRT": "Portugal",
            "IRL": "Irlanda", "NZL": "Nueva Zelanda", "AUT": "Austria", "NOR": "Noruega", "DNK": "Dinamarca", "ECU": "Ecuador", "COL": "Colombia"}
assert _rf_fd.head(3).destino_iso.isin(_RF_PAIS).all(), f"falta el nombre en castellano de un destino: {list(_rf_fd.head(3).destino_iso)}"
_rf_ant = refugio_solicitudes.iloc[-2]
_rf_ult = refugio_solicitudes.iloc[-1]
_rf_max = refugio_solicitudes.loc[refugio_solicitudes.solicitudes.idxmax()]
RF_RES = {"anio": RF_ULT, "ini": int(refugio_solicitudes.anio.min()), "solicitudes": int(_rf_ult.solicitudes), "sol_ant": int(_rf_ant.solicitudes),
          "mujeres_pct": r1(_rf_ult.mujeres / _rf_ult.solicitudes * 100), "total": int(refugio_solicitudes.solicitudes.sum()),
          "max_anio": int(_rf_max.anio), "max": int(_rf_max.solicitudes), "reconocidas": int(_rf_ult.reconocidas), "rec_ant": int(_rf_ant.reconocidas),
          "rec_desde": int(refugio_solicitudes.dropna(subset=["reconocidas"]).anio.min()),
          "top": [[f.nacionalidad, int(f.solicitudes), r1(f.pct)] for f in _rf_top.itertuples()],
          "acnur": {"anio": RA_ULT, "desde": int(refugio_acnur.anio.min()), "refugiados": int(_rf_au.refugiados), "solicitantes": int(_rf_au.solicitantes),
                    "otras": int(_rf_au.otras_proteccion), "otras_origen": "Venezuela" if _rf_oip.origen_iso == "VEN" else str(_rf_oip.origen),
                    "otras_todas": bool(_rf_oip.otras_proteccion == _rf_au.otras_proteccion)},
          "afuera": {"anio": RA_ULT, "refugiados": int(_rf_fo.refugiados), "solicitantes": int(_rf_fo.solicitantes),
                     "destinos": [_RF_PAIS[i] for i in _rf_fd.head(3).destino_iso]}}
agregar(refugio_solicitudes.assign(periodo=refugio_solicitudes.anio.astype(str), valor=refugio_solicitudes.solicitudes, codigo_indec="00", territorio="Argentina"),
        "solicitudes_de_refugio", "solicitudes", "CONARE")
# personas nacidas en la Argentina que viven en otro país (Naciones Unidas), con el nombre de cada país en castellano (código M49). Las
# Malvinas no se listan como un país de destino
ONU_PAIS = {724: "España", 840: "Estados Unidos", 380: "Italia", 152: "Chile", 600: "Paraguay", 68: "Bolivia", 376: "Israel", 858: "Uruguay",
            76: "Brasil", 604: "Perú", 36: "Australia", 484: "México", 124: "Canadá", 756: "Suiza", 862: "Venezuela", 156: "China", 170: "Colombia",
            208: "Dinamarca", 554: "Nueva Zelanda", 591: "Panamá", 56: "Bélgica", 392: "Japón", 218: "Ecuador", 188: "Costa Rica", 620: "Portugal",
            578: "Noruega", 214: "República Dominicana", 710: "Sudáfrica", 20: "Andorra", 630: "Puerto Rico", 300: "Grecia", 320: "Guatemala",
            246: "Finlandia", 348: "Hungría", 705: "Eslovenia", 332: "Haití", 442: "Luxemburgo", 616: "Polonia", 558: "Nicaragua", 222: "El Salvador",
            340: "Honduras", 191: "Croacia", 100: "Bulgaria", 352: "Islandia", 44: "Bahamas", 324: "Guinea", 112: "Belarús", 703: "Eslovaquia",
            674: "San Marino", 196: "Chipre", 478: "Mauritania", 440: "Lituania", 233: "Estonia", 516: "Namibia", 688: "Serbia", 470: "Malta",
            531: "Curazao", 438: "Liechtenstein", 192: "Cuba", 428: "Letonia", 268: "Georgia", 136: "Islas Caimán", 132: "Cabo Verde",
            276: "Alemania", 250: "Francia", 826: "Reino Unido", 528: "Países Bajos", 752: "Suecia", 40: "Austria", 372: "Irlanda"}
_mg_on = pd.read_csv(CRUDO / "onu_migrantes_argentina.csv")
_mg_oa = [c for c in _mg_on.columns if c.isdigit()]
_mg_ow = _mg_on[_mg_on.cod_destino == 900].iloc[0]
argentinos_exterior = pd.DataFrame({"anio": [int(a) for a in _mg_oa], "personas": [float(_mg_ow[a]) for a in _mg_oa]})
_mg_od = _mg_on[(_mg_on.cod_destino < 900) & (_mg_on.cod_destino != 238)].sort_values(_mg_oa[-1], ascending=False)
assert _mg_od.head(15).cod_destino.isin(ONU_PAIS).all(), f"falta el nombre en castellano de algún destino: {set(_mg_od.head(15).cod_destino) - set(ONU_PAIS)}"
argentinos_exterior_destinos = pd.DataFrame({"pais": _mg_od.cod_destino.map(ONU_PAIS).fillna(_mg_od.destino).values,
                                             "personas": _mg_od[_mg_oa[-1]].values, "personas_inicio": _mg_od[_mg_oa[0]].values,
                                             "pct": (_mg_od[_mg_oa[-1]] / _mg_ow[_mg_oa[-1]] * 100).values})
_mg_ot = argentinos_exterior_destinos.head(5)
MG_RES = {
    "censo": {
        "pct": r1(_mg_00.pct_otro_pais), "personas": int(_mg_00.en_otro_pais), "poblacion": int(_mg_00.poblacion),
        "top": [_mg_n.loc[_mg_n.pct_otro_pais.idxmax(), "territorio"], r1(_mg_n.pct_otro_pais.max())],
        "bajos": [list(_mg_n[_mg_n.r == _mg_n.r.min()].sort_values("territorio").territorio), float(_mg_n.r.min())],
        "otra_pct": r1(_mg_00.pct_otra_provincia), "otra_personas": int(_mg_00.en_otra_provincia),
        "otra_top": [_mg_n.loc[_mg_n.pct_otra_provincia.idxmax(), "territorio"], r1(_mg_n.pct_otra_provincia.max())],
        "otra_bajos": [list(_mg_n[_mg_n.ro == _mg_n.ro.min()].sort_values("territorio").territorio), float(_mg_n.ro.min())],
        "paises": [[f.pais, int(f.personas), r1(f.pct)] for f in _mg_pp.sort_values("personas", ascending=False).head(5).itertuples()],
        "no_declarado": int(_mg_nd.personas), "no_declarado_pct": r1(_mg_nd.pct),
        "limitrofes_pct": r1(_mg_lim / _mg_pp.personas.sum() * 100),
        "europa_pct": r1(_mg_pp[_mg_pp.continente == "Europa"].personas.sum() / _mg_pp.personas.sum() * 100),
        "primer_pais_n": int((nacidos_otro_pais_provincias[nacidos_otro_pais_provincias.codigo_indec != "00"].primer_pais
                              == _mg_prim.at["00", "pais"]).sum()),
        # el país que es el primero en más jurisdicciones (E13, 27 de octubre de 2026): no siempre es el más frecuente del total. Con el
        # Censo 2022, Paraguay es el primero del total y en 7 jurisdicciones, y Chile en 8. El texto decía solo lo de Paraguay
        "primer_pais_mas": sorted(([p, int(n)] for p, n in nacidos_otro_pais_provincias[nacidos_otro_pais_provincias.codigo_indec != "00"]
                                   .primer_pais.value_counts().items()), key=lambda x: (-x[1], x[0]))[:3],
    },
    # por departamento (etapa 26): los tres más altos entre los de 10.000 habitantes o más, como las listas de Departamentos
    "departamentos": {"n": int(len(mig_dep)), "min_pob": 10000,
                      "top": [[f.departamento, CORTO[f.codigo_indec], r1(f.pct_otro_pais)]
                              for f in mig_dep[mig_dep.poblacion_vp >= 10000].nlargest(3, "pct_otro_pais").itertuples()],
                      "otra_top": [[f.departamento, CORTO[f.codigo_indec], r1(f.pct_otra_provincia)]
                                   for f in mig_dep[mig_dep.poblacion_vp >= 10000].nlargest(3, "pct_otra_provincia").itertuples()],
                      "menos_1": int((mig_dep.pct_otro_pais.map(r1) < 1).sum()),
                      "otra_mitad": int((mig_dep.pct_otra_provincia.map(r1) > 50).sum())},
    "refugio": RF_RES,
    "renaper": {"personas": int(extranjeros.personas.sum()), "corte": RENAPER_CORTE,
                "mas": r1((extranjeros.personas.sum() / _mg_00.en_otro_pais - 1) * 100)},
    "historia": {"ini": int(migracion_censos.anio.min()), "ini_pct": float(migracion_censos.nacidos_otro_pais_pct.iloc[0]),
                 "max_anio": int(_mg_hmx.anio), "max_pct": float(_mg_hmx.nacidos_otro_pais_pct), "censos": int(len(migracion_censos)),
                 "lim_ult": r1(migracion_censos.limitrofes_pct.iloc[-1])},
    "dnm": {"anio": _mg_du, "desde": int(_mg_da.index.min()), "total": int(_mg_da[_mg_du]),
            "permanentes": int(radicaciones_anual.set_index("anio").permanentes[_mg_du]),
            "temporarias": int(radicaciones_anual.set_index("anio").temporarias[_mg_du]),
            "var": r1((_mg_da[_mg_du] / _mg_da[_mg_du - 1] - 1) * 100), "max_anio": int(_mg_da.idxmax()), "max": int(_mg_da.max()),
            "min_anio": int(_mg_da.idxmin()), "min": int(_mg_da.min()),
            "top": [[f.nacionalidad, int(f.total), r1(f.pct)] for f in _mg_dt.head(3).itertuples()]},
    "onu": {"anio": int(_mg_oa[-1]), "desde": int(_mg_oa[0]), "personas": int(_mg_ow[_mg_oa[-1]]), "personas_ini": int(_mg_ow[_mg_oa[0]]),
            "anio_ant": int(_mg_oa[-2]), "personas_ant": int(_mg_ow[_mg_oa[-2]]),
            "top": [[f.pais, int(f.personas), r1(f.pct)] for f in _mg_ot.itertuples()]},
}
agregar(mg_nac.assign(periodo="2022", valor=mg_nac.pct_otro_pais, territorio=mg_nac.territorio.replace("Todo el país", "Argentina")), "poblacion_nacida_en_otro_pais", "% de la poblacion en viviendas particulares",
        "INDEC, Censo 2022")
agregar(mg_nac.assign(periodo="2022", valor=mg_nac.pct_otra_provincia, territorio=mg_nac.territorio.replace("Todo el país", "Argentina")), "poblacion_nacida_en_otra_provincia", "% de la poblacion en viviendas particulares",
        "INDEC, Censo 2022")
agregar(radicaciones_anual.assign(periodo=radicaciones_anual.anio.astype(str), valor=radicaciones_anual.total, codigo_indec="00", territorio="Argentina"),
        "residencias_otorgadas", "tramites", "Direccion Nacional de Migraciones")
agregar(argentinos_exterior.assign(periodo=argentinos_exterior.anio.astype(str), valor=argentinos_exterior.personas, codigo_indec="00", territorio="Argentina"),
        "nacidos_en_argentina_en_otro_pais", "personas", "Naciones Unidas, International Migrant Stock 2024")
# Migración interna (herramienta, 25 de noviembre de 2026, docs/roadmap/MUDANZAS.md): de qué jurisdicción a qué jurisdicción se mudaron las personas en los
# cinco años anteriores al Censo 2022, el cambio de población de cada departamento entre los dos censos y las viviendas sin personas. Lo guardó una vez
# scripts/censo_2022_mudanzas.py en datos/manual/ y lo calcula scripts/mudanzas_sitio.py, con sus controles. El saldo sale solo de quienes dijeron de qué
# provincia venían. Las tablas van aparte de las de las fichas: las baja solo quien las descarga
import mudanzas_sitio
_mud_t = {k: pd.DataFrame(v) for k, v in mudanzas_sitio.tablas().items()}
for _mud_c in ("poblacion_2010", "cambio_personas"):
    _mud_t["mudanzas_departamentos"][_mud_c] = _mud_t["mudanzas_departamentos"][_mud_c].astype("Int64")
for _mud_k, _mud_d in _mud_t.items():
    _mud_d.to_csv(SITIO / f"{_mud_k}.csv", index=False, lineterminator="\n")
_mud_p = _mud_t["mudanzas_provincias"]
_mud_sin = int(_mud_p.llegaron_sin_decir_provincia.sum())
MG_RES["mudanzas"] = {"desde": 2017, "anio": 2022, "censo_antes": 2010, "personas": int(_mud_p.llegaron.sum()) + _mud_sin, "sin_decir": _mud_sin,
                      "sin_decir_pct": str(r1(_mud_sin / (_mud_p.llegaron.sum() + _mud_sin) * 100)).replace(".", ",")}
for _mud_c, _mud_v in (("llegaron", "mudanzas_llegaron_de_otra_jurisdiccion"), ("se_fueron", "mudanzas_se_fueron_a_otra_jurisdiccion"), ("saldo", "mudanzas_saldo"),
                       ("llegaron_sin_decir_provincia", "mudanzas_llegaron_sin_decir_de_que_jurisdiccion")):
    agregar(_mud_p.assign(periodo="2022", valor=_mud_p[_mud_c]), _mud_v, "personas", "INDEC, Censo 2022")
# Salud democrática (herramienta, 28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md): V-Dem y las tres encuestas (Latinobarómetro,
# LAPOP y Pew), que dejan en datos/manual/ los programas de cada fuente, con los microdatos fuera del repositorio. Las arma
# scripts/democracia_sitio.py. Las tablas van aparte de las de las fichas: las baja solo quien las descarga
import democracia_sitio
for _sd_k, _sd_v in democracia_sitio.tablas().items():
    pd.DataFrame(_sd_v).to_csv(SITIO / f"{_sd_k}.csv", index=False, lineterminator="\n")
SD_RES = democracia_sitio.resumen()
# Mapa de creencias (herramienta, 29 de noviembre de 2026): la religión de las mismas encuestas y del CEIL-CONICET, y la libertad de religión
# de V-Dem, del mismo programa
for _mc_k, _mc_v in democracia_sitio.creencias_tablas().items():
    pd.DataFrame(_mc_v).to_csv(SITIO / f"{_mc_k}.csv", index=False, lineterminator="\n")
MC_RES = democracia_sitio.creencias_resumen()

# ---------------------------------------------------------------- gobierno (etapa 25)
# Las cuentas del Sector Público Nacional no Financiero (Informe Mensual de Ingresos y Gastos de la Secretaría de Hacienda, base caja, desde
# 2016), la recaudación de cada impuesto nacional (DNIAF, desde 1997), la deuda bruta de la Administración Central (Secretaría de Finanzas),
# los cargos en las administraciones provinciales (DNAP), la dotación de la administración nacional (INDEC) y los recursos tributarios de cada
# provincia (DNAP). Lo que va como porcentaje del PBI usa el PBI a precios corrientes del INDEC de cada año completo (_pib_a, más arriba).
# Las finanzas de cada provincia están en Trabajo (fiscal), las transferencias a las provincias en Política y los subsidios en Energía.
_gbn = pd.read_csv(CRUDO / "imig_mensual.csv")
_gbn["periodo"] = _gbn.indice_tiempo.str[:7]
_gbn["anio"] = _gbn.periodo.str[:4].astype(int)
GBN_ING = ["iva_neto_reintegros", "ganancias", "aportes_contribuciones_seguridad_social", "debitos_creditos", "bienes_personales", "impuestos_internos",
           "combustibles", "derechos_exportacion", "derechos_importacion", "resto_tributarios", "fgs_cobradas_sector_privado_sector_publico_financiero",
           "resto_rentas_propiedad", "ingresos_no_tributarios", "transferencias_corrientes", "resto_ingresos_corrientes", "ingresos_capital"]
GBN_GASTO = {"Jubilaciones, pensiones y otras prestaciones sociales": ["jubilaciones_pensiones_contributivas", "asignacion_familiares_hijo",
                                                                      "pensiones_no_contributivas", "prestaciones_inssjp", "otros_programas"],
             "Salarios": ["salarios"], "Subsidios económicos": ["energia", "transporte", "otras_funciones"],
             "Otros gastos de funcionamiento": ["otros_gastos_funcionamiento"],
             "Transferencias corrientes a las provincias": [c for c in _gbn.columns if c.startswith("transferencias_corrientes_provincias_")],
             "Universidades": ["otros_corrientes_transferencias_universidades"],
             "Otros gastos corrientes": ["otros_corrientes_deficit_operativo_empresas_publicas", "otros_corrientes_resto"],
             "Gasto de capital": [c for c in _gbn.columns if c.startswith("capital_")] + ["fondo_federal_solidario"]}
assert all(c in _gbn.columns for cs in GBN_GASTO.values() for c in cs) and all(c in _gbn.columns for c in GBN_ING), "cambiaron las columnas del IMIG"
_gbn["ingresos"] = _gbn[GBN_ING].sum(axis=1)
for _gbn_k, _gbn_c in GBN_GASTO.items():
    _gbn[_gbn_k] = _gbn[_gbn_c].sum(axis=1)
_gbn["gasto_primario"] = _gbn[list(GBN_GASTO)].sum(axis=1)
# control: los ingresos menos el gasto primario dan el resultado primario que publica Hacienda, y el primario menos los intereses, el financiero
assert ((_gbn.ingresos - _gbn.gasto_primario - _gbn.resultado_primario).abs() < 1).all(), "el IMIG no cierra: ingresos menos gasto primario"
assert ((_gbn.resultado_primario - _gbn.intereses_netos - _gbn.resultado_financiero).abs() < 1).all(), "el IMIG no cierra: primario menos intereses"
_gbn_n = _gbn.groupby("anio").periodo.nunique()
_gbn_a = _gbn[_gbn.anio.isin(_gbn_n[_gbn_n == 12].index) & _gbn.anio.isin(_pib_a.index)].groupby("anio")[
    ["ingresos", "gasto_primario", "intereses_netos", "resultado_primario", "resultado_financiero", *GBN_GASTO]].sum()
GBN_ULT = int(_gbn_a.index.max())
cuentas_nacion = pd.DataFrame({"anio": _gbn_a.index, **{f"{k}_pbi": (_gbn_a[k] / _gbn_a.index.map(_pib_a) * 100).values
                                                      for k in ("ingresos", "gasto_primario", "intereses_netos", "resultado_primario", "resultado_financiero")},
                               **{f"{k}_millones": _gbn_a[k].values for k in ("ingresos", "gasto_primario", "resultado_primario", "resultado_financiero")}})
gasto_nacion_tipo = pd.DataFrame({"tipo": list(GBN_GASTO), "millones": [_gbn_a.at[GBN_ULT, k] for k in GBN_GASTO],
                                  "pct_gasto_primario": [_gbn_a.at[GBN_ULT, k] / _gbn_a.at[GBN_ULT, "gasto_primario"] * 100 for k in GBN_GASTO],
                                  "pct_pbi": [_gbn_a.at[GBN_ULT, k] / _pib_a[GBN_ULT] * 100 for k in GBN_GASTO]}).sort_values("millones", ascending=False)
_gbn_c = cuentas_nacion.set_index("anio")
# lo que va del año, en millones de pesos corrientes (sin comparar con el año anterior: la inflación cambia mucho el valor de los pesos)
_gbn_u = _gbn.periodo.max()
_gbn_y = _gbn[(_gbn.anio == int(_gbn_u[:4]))]
GBN_RES = {
    "anio": GBN_ULT, "desde": int(_gbn_c.index.min()), "primario": r1(_gbn_c.at[GBN_ULT, "resultado_primario_pbi"]),
    "financiero": r1(_gbn_c.at[GBN_ULT, "resultado_financiero_pbi"]), "ingresos": r1(_gbn_c.at[GBN_ULT, "ingresos_pbi"]),
    "gasto": r1(_gbn_c.at[GBN_ULT, "gasto_primario_pbi"]), "intereses": r1(_gbn_c.at[GBN_ULT, "intereses_netos_pbi"]),
    "fin_max_anio": int(_gbn_c.resultado_financiero_pbi.idxmax()), "fin_max": r1(_gbn_c.resultado_financiero_pbi.max()),
    "fin_min_anio": int(_gbn_c.resultado_financiero_pbi.idxmin()), "fin_min": r1(_gbn_c.resultado_financiero_pbi.min()),
    "gasto_tipos": [[f.tipo, r1(f.pct_gasto_primario)] for f in gasto_nacion_tipo.head(3).itertuples()],
    "mes": _mes_per(_gbn_u), "en_el_anio": int(_gbn_u[:4]) > GBN_ULT,
    "ytd_primario": float(_gbn_y.resultado_primario.sum()), "ytd_financiero": float(_gbn_y.resultado_financiero.sum()),
    "mini": [[int(a), float(v)] for a, v in _gbn_c.resultado_primario_pbi.items()],
}
# recaudación de cada impuesto nacional (DNIAF): como parte del PBI cada año completo, y la parte de cada impuesto en los últimos doce meses
_gbr = pd.read_csv(CRUDO / "recaudacion_mensual.csv")
_gbr["periodo"] = _gbr.indice_tiempo.str[:7]
_gbr["anio"] = _gbr.periodo.str[:4].astype(int)
GBR_IMP = {"IVA": ["iva"], "Ganancias": ["ganancias"], "Aportes y contribuciones a la seguridad social": ["sistema_seguridad_social"],
           "Débitos y créditos bancarios": ["creditos_debitos_cta_cte"], "Derechos de exportación": ["derechos_exportacion"],
           "Derechos de importación y tasa de estadística": ["derechos_importacion_otros"], "Combustibles": ["total_combustibles"],
           "Bienes personales": ["bienes_personales"], "Impuesto PAIS": ["impuesto_pais"], "Impuestos internos": ["internos_coparticipados"]}
assert all(c in _gbr.columns for cs in GBR_IMP.values() for c in cs) and "total_recursos_tributarios" in _gbr.columns, "cambiaron las columnas de la recaudación"
for _gbr_k, _gbr_c in GBR_IMP.items():
    _gbr[_gbr_k] = _gbr[_gbr_c].sum(axis=1)
_gbr["Otros"] = _gbr.total_recursos_tributarios - _gbr[list(GBR_IMP)].sum(axis=1)
# en algunos meses viejos los impuestos sueltos suman algo más que el total (devoluciones y ajustes chicos): se controlan los doce meses que se usan
assert _gbr.tail(12).Otros.sum() > -1, "los impuestos de la recaudación suman más que el total en los últimos doce meses"
_gbr_n = _gbr.groupby("anio").periodo.nunique()
_gbr_a = _gbr[_gbr.anio.isin(_gbr_n[_gbr_n == 12].index) & _gbr.anio.isin(_pib_a.index)].groupby("anio")[["total_recursos_tributarios", *GBR_IMP, "Otros"]].sum()
recaudacion_anual = pd.DataFrame({"anio": _gbr_a.index, "total_pbi": (_gbr_a.total_recursos_tributarios / _gbr_a.index.map(_pib_a) * 100).values,
                                  "millones": _gbr_a.total_recursos_tributarios.values})
_gbr_12 = _gbr.tail(12)
assert _gbr_12.periodo.nunique() == 12
recaudacion_impuestos = pd.DataFrame({"impuesto": [*GBR_IMP, "Otros"], "millones_12_meses": [float(_gbr_12[k].sum()) for k in [*GBR_IMP, "Otros"]]})
recaudacion_impuestos["pct"] = recaudacion_impuestos.millones_12_meses / _gbr_12.total_recursos_tributarios.sum() * 100
recaudacion_impuestos = recaudacion_impuestos[recaudacion_impuestos.pct.abs() >= .05].sort_values("millones_12_meses", ascending=False)
# lo que va del año contra los mismos meses del año anterior, en pesos de igual valor con el IPC del INDEC (hasta el último mes con IPC)
_gbr_m = _gbr[_gbr.periodo.isin(_ipc_ng.index)]
_gbr_y = en_lo_que_va(_gbr_m.periodo + "-01", _gbr_m.total_recursos_tributarios * _ipc_ng[_gbr_m.periodo.max()] / _gbr_m.periodo.map(_ipc_ng))
_gbr_r = recaudacion_anual.set_index("anio").total_pbi
_gbr_ri = recaudacion_impuestos.set_index("impuesto").pct
GBR_RES = {
    "anio": int(_gbr_r.index.max()), "desde": int(_gbr_r.index.min()), "pbi": r1(_gbr_r.iloc[-1]),
    "pbi_max_anio": int(_gbr_r.idxmax()), "pbi_max": r1(_gbr_r.max()), "pbi_min_anio": int(_gbr_r.idxmin()), "pbi_min": r1(_gbr_r.min()),
    "doce_hasta": _mes_per(_gbr_12.periodo.iloc[-1]), "doce_millones": float(_gbr_12.total_recursos_tributarios.sum()),
    "iva": r1(_gbr_ri["IVA"]), "ganancias": r1(_gbr_ri["Ganancias"]), "seguridad_social": r1(_gbr_ri["Aportes y contribuciones a la seguridad social"]),
    "exportacion": r1(_gbr_ri["Derechos de exportación"]), "ytd": _gbr_y, "mes": _mes_per(_gbr.periodo.max()),
}
# deuda bruta de la Administración Central (Secretaría de Finanzas): el porcentaje del PBI que publica para cada año y cada trimestre del año
# en curso, y el total en dólares a la fecha de la última planilla
_gbd = pd.read_csv(CRUDO / "deuda_publica.csv", dtype={"periodo": str})
_gbd["x"] = [float(p) if p.isdigit() else int(p[2:]) + (int(p[0]) - 1) / 4 + .125 for p in _gbd.periodo]
_gbd_a = _gbd[_gbd.periodo.str.fullmatch(r"\d{4}")]
_gbd_u = _gbd.iloc[-1]
deuda_pbi = _gbd[["periodo", "x", "pct_pbi"]]
_gbd_f = pd.Timestamp(_gbd_u.fecha)
GBD_RES = {
    "fecha": f"{_gbd_f.day} de {MES[_gbd_f.month - 1]} de {_gbd_f.year}", "usd_millones": float(_gbd_u.usd_millones), "pct": r1(_gbd_u.pct_pbi),
    "desde": int(_gbd_a.periodo.iloc[0]), "anio": int(_gbd_a.periodo.iloc[-1]), "pct_anio": r1(_gbd_a.pct_pbi.iloc[-1]),
    "max_anio": int(_gbd_a.loc[_gbd_a.pct_pbi.idxmax(), "periodo"]), "max": r1(_gbd_a.pct_pbi.max()),
    "min_anio": int(_gbd_a.loc[_gbd_a.pct_pbi.idxmin(), "periodo"]), "min": r1(_gbd_a.pct_pbi.min()),
    "mini": [[p, float(v)] for p, v in zip(_gbd_a.periodo.tail(10), _gbd_a.pct_pbi.tail(10))],
}
# cargos ocupados en las administraciones provinciales (DNAP), cada 1.000 habitantes con la población del INDEC del módulo del sitio
_gbc = pd.read_csv(CRUDO / "dnap_cargos_provinciales.csv")
# cargos presupuestados en lugar de ocupados: desde el 24 de octubre de 2026 lo dice el texto de la nota de cada marca, que 01 guarda en
# "nota", porque la planilla pasó de marcar con (**) a numerar las notas ("(2) ... corresponde al dato del Presupuesto de la Provincia").
# Con una tabla anterior, sin "nota", la marca (**)
_gbc["marca"] = (_gbc.nota.fillna("").str.contains("presupuest", case=False) if "nota" in _gbc.columns
                 else _gbc.jurisdiccion.str.contains(r"\(\*\*\)", regex=True))
_gbc["nombre"] = _gbc.jurisdiccion.str.replace(r"\(\s*\d+\s*\)", "", regex=True).str.replace(r"\(?\*+\)?", "", regex=True).str.strip()
_gbc["codigo_indec"] = _gbc.nombre.map(lambda n: "02" if n.upper() == "G.C.B.A." else codigo(n))
assert _gbc.codigo_indec.notna().all() and _gbc.groupby("anio").codigo_indec.nunique().eq(24).all(), \
    f"faltan provincias en los cargos de la DNAP: sin código {sorted(_gbc[_gbc.codigo_indec.isna()].nombre.unique())}, " \
    f"jurisdicciones por año {_gbc.groupby('anio').codigo_indec.nunique().to_dict()}"
GBC_ULT = int(_gbc.anio.max())
_gbc_u = _gbc[_gbc.anio == GBC_ULT].set_index("codigo_indec")
_gbc_10 = _gbc[_gbc.anio == _gbc.anio.min()].set_index("codigo_indec")
POB_GBC = pob_anio(GBC_ULT, "empleo_publico_provincias")
assert (abs(_gbc_u.habitantes / pd.Series(POB_GBC) - 1) < .001).all(), f"la población de la planilla de cargos no es la proyección del INDEC de {GBC_ULT}"
empleo_publico_provincias = pd.DataFrame({"codigo_indec": _gbc_u.index, "territorio": _gbc_u.index.map(CORTO), "cargos": _gbc_u.planta.values,
                                          "cada_1000": (_gbc_u.planta / _gbc_u.index.map(POB_GBC) * 1000).values,
                                          "cargos_inicio": _gbc_u.index.map(_gbc_10.planta).values,
                                          "gasto_medio_mensual": _gbc_u.gasto_medio.values, "presupuestados": _gbc_u.marca.values}).sort_values("codigo_indec")
_gbc_p = _gbc_u.planta.sum() / sum(POB_GBC.values()) * 1000
_gbc_o = empleo_publico_provincias.sort_values("cada_1000")
# dotación de la administración pública nacional, las empresas y las sociedades del Estado (INDEC), por mes desde julio de 2022
_gbx = pd.read_excel(CRUDO / "indec_dotacion_apn.xlsx", sheet_name=0, header=None)
_gbx_f = {str(v).strip(): i for i, v in enumerate(_gbx.iloc[:, 0].tolist())}
assert {"Total", "Administración pública nacional", "Empresas y sociedades"} <= set(_gbx_f), "cambió la planilla de dotación del INDEC"
_gbx_c = _gbx.index[_gbx.iloc[:, 0].astype(str).str.strip().eq("Estructura organizativa")][0] + 1
_gbx_mes = {m[:3]: i + 1 for i, m in enumerate(MES)}
def _gbx_per(v):
    if isinstance(v, datetime.datetime):
        return v.strftime("%Y-%m")
    m = re.match(r"([a-z]{3})\w*-(\d{2})", str(v).strip().lower())
    return f"20{m.group(2)}-{_gbx_mes[m.group(1)]:02d}" if m else None
_gbx_p = {j: _gbx_per(_gbx.iat[_gbx_c, j]) for j in range(1, _gbx.shape[1])}
dotacion_nacion = pd.DataFrame([{"periodo": p, "total": float(_gbx.iat[_gbx_f["Total"], j]),
                                 "administracion": float(_gbx.iat[_gbx_f["Administración pública nacional"], j]),
                                 "empresas": float(_gbx.iat[_gbx_f["Empresas y sociedades"], j])} for j, p in _gbx_p.items() if p])
assert dotacion_nacion.periodo.is_unique and dotacion_nacion.periodo.is_monotonic_increasing and len(dotacion_nacion) > 30, "la dotación del INDEC vino incompleta"
_gbx_u, _gbx_0 = dotacion_nacion.iloc[-1], dotacion_nacion.iloc[0]
GBC_RES = {
    "anio": GBC_ULT, "inicio": int(_gbc.anio.min()), "cargos": float(_gbc_u.planta.sum()), "cada_1000": r1(_gbc_p),
    "top": [_gbc_o.iloc[-1].territorio, r1(_gbc_o.iloc[-1].cada_1000)], "bajo": [_gbc_o.iloc[0].territorio, r1(_gbc_o.iloc[0].cada_1000)],
    "presupuestados": list(empleo_publico_provincias[empleo_publico_provincias.presupuestados].territorio),
    "dot_mes": _mes_per(_gbx_u.periodo), "dot_desde": _mes_per(_gbx_0.periodo), "dot_total": float(_gbx_u.total), "dot_total_ini": float(_gbx_0.total),
    "dot_adm": float(_gbx_u.administracion), "dot_emp": float(_gbx_u.empresas),
    "dot_var": r1((_gbx_u.total / _gbx_0.total - 1) * 100),
}
# recursos tributarios de origen provincial (DNAP), por habitante en el último año: una provincia sin datos completos de ese año queda afuera
_gbp = pd.read_csv(CRUDO / "dnap_recaudacion_provincial.csv")
_gbp = _gbp[~_gbp.provincia.isin(["Provincias", "Total"])].copy()
_gbp["codigo_indec"] = _gbp.provincia.map(lambda n: {"c.a.b.a.": "02", "sgo. del estero": "86"}.get(norm(n), codigo(n)))
assert _gbp.codigo_indec.notna().all() and _gbp.codigo_indec.nunique() == 24, "faltan provincias en los recursos tributarios provinciales"
GBP_ULT = int(_gbp.anio.max())
_gbp_u = _gbp[_gbp.anio == GBP_ULT].set_index("codigo_indec")
GBP_FALTAN = sorted(c for c in POB if c not in _gbp_u.index or pd.isna(_gbp_u.at[c, "total"]) or _gbp_u.at[c, "total"] <= 0)
impuestos_provinciales = pd.DataFrame({"codigo_indec": sorted(POB), "territorio": [CORTO[c] for c in sorted(POB)]})
impuestos_provinciales["millones"] = impuestos_provinciales.codigo_indec.map(_gbp_u.total).where(~impuestos_provinciales.codigo_indec.isin(GBP_FALTAN))
POB_GBP = pob_anio(GBP_ULT, "impuestos_provinciales")
impuestos_provinciales["por_habitante"] = impuestos_provinciales.millones * 1e6 / impuestos_provinciales.codigo_indec.map(POB_GBP)
impuestos_provinciales["pct_ingresos_brutos"] = impuestos_provinciales.codigo_indec.map(_gbp_u.ingresos_brutos) / impuestos_provinciales.millones * 100
_gbp_t = impuestos_provinciales.dropna(subset=["por_habitante"])
_gbp_pais = _gbp_t.millones.sum() * 1e6 / sum(POB_GBP[c] for c in _gbp_t.codigo_indec)
_gbp_o = _gbp_t.sort_values("por_habitante")
GBP_RES = {
    "anio": GBP_ULT, "pais": float(_gbp_pais), "faltan": [CORTO[c] for c in GBP_FALTAN],
    "top": [_gbp_o.iloc[-1].territorio, float(_gbp_o.iloc[-1].por_habitante)], "bajo": [_gbp_o.iloc[0].territorio, float(_gbp_o.iloc[0].por_habitante)],
    "iibb": r1(_gbp_t.codigo_indec.map(_gbp_u.ingresos_brutos).sum() / _gbp_t.millones.sum() * 100),
    "millones": float(_gbp_t.millones.sum()),
}
GOB_RES = {"nacion": GBN_RES, "recaudacion": GBR_RES, "deuda": GBD_RES, "empleo": GBC_RES, "provincial": GBP_RES}
agregar(cuentas_nacion.assign(periodo=cuentas_nacion.anio.astype(str), valor=cuentas_nacion.resultado_primario_pbi, codigo_indec="00", territorio="Argentina"),
        "resultado_primario_sector_publico_nacional_pct_pbi", "% del PBI", "Secretaria de Hacienda (IMIG) e INDEC")
agregar(cuentas_nacion.assign(periodo=cuentas_nacion.anio.astype(str), valor=cuentas_nacion.resultado_financiero_pbi, codigo_indec="00", territorio="Argentina"),
        "resultado_financiero_sector_publico_nacional_pct_pbi", "% del PBI", "Secretaria de Hacienda (IMIG) e INDEC")
agregar(recaudacion_anual.assign(periodo=recaudacion_anual.anio.astype(str), valor=recaudacion_anual.total_pbi, codigo_indec="00", territorio="Argentina"),
        "recaudacion_tributaria_nacional_pct_pbi", "% del PBI", "DNIAF e INDEC")
agregar(_gbd_a.assign(valor=_gbd_a.pct_pbi, codigo_indec="00", territorio="Argentina"), "deuda_bruta_administracion_central_pct_pbi", "% del PBI",
        "Secretaria de Finanzas")
agregar(empleo_publico_provincias.assign(periodo=str(GBC_ULT), valor=empleo_publico_provincias.cada_1000), "cargos_administracion_provincial_cada_1000_habitantes",
        "cargos cada 1.000 habitantes", "Direccion Nacional de Asuntos Provinciales e INDEC")
agregar(impuestos_provinciales.dropna(subset=["por_habitante"]).assign(periodo=str(GBP_ULT), valor=lambda x: x.por_habitante),
        "recursos_tributarios_provinciales_por_habitante", "pesos por habitante", "Direccion Nacional de Asuntos Provinciales e INDEC")

# ---------------------------------------------------------------- votaciones nominales en el Congreso
# Actas de votacion nominal de Diputados (votaciones.hcdn.gob.ar, desde 1993) y del Senado (senado.gob.ar/votaciones/actas,
# desde 2005), en la copia que mantiene el proyecto abierto Como Voto (github.com/rquiroga7/como_voto). 01_descargar.py la
# guarda comprimida. Cada voto: [legislador, bloque, provincia, voto], con 1 afirmativo, 2 negativo, 3 abstencion,
# 4 ausente y 5 presidente de la sesion (no vota salvo empate, se descarta). Los totales de las leyes clave se cotejaron con
# las actas oficiales (scripts/verificar_votaciones.py). El Senado no publica algunas actas nominales (por ejemplo, la de
# la resolucion 125 en 2008): esas leyes quedan solo con Diputados.
# Espacio de cada voto: el bloque del acta con las mismas reglas que la composicion del Congreso (REGLAS_ESPACIO y
# scripts/legisladores/familias.py).
import gzip, sys
sys.path.insert(0, str(RAIZ / "scripts" / "legisladores"))
from familias import familia

_filas_v, _meta_v, VOT_DESCARTADAS = [], [], []
for cam, arch in [("Diputados", "diputados"), ("Senado", "senadores")]:
    db = json.loads(gzip.decompress((CRUDO / f"congreso_votaciones_{arch}.json.gz").read_bytes()))
    _cod_p = [codigo(p.replace("C.A.B.A.", "caba").replace("Capital Federal", "caba")) for p in db["provinces"]]
    _esp_b = [espacio_leg(b, familia(b)) for b in db["blocs"]]
    for e in db["votaciones"]:
        m = re.search(r"(\d{2})/(\d{2})/(\d{4})", e["d"])
        if not m:
            continue
        vv = np.array(e["v"] if isinstance(e["v"], list) else json.loads(e["v"]), dtype=int).reshape(-1, 4)
        if len(vv) and (vv[:, 0].max() >= len(db["names"]) or vv[:, 1].max() >= len(db["blocs"]) or vv[:, 2].max() >= len(db["provinces"])):
            VOT_DESCARTADAS.append(f"{cam} {e['id']}")  # indices fuera de rango en la copia (4 actas de 2011 y 2012)
            continue
        vv = vv[(vv[:, 3] >= 1) & (vv[:, 3] <= 4)]
        _meta_v.append((cam, str(e["id"]), pd.Timestamp(f"{m.group(3)}-{m.group(2)}-{m.group(1)}")))
        _filas_v.append(pd.DataFrame({"camara": cam, "vid": str(e["id"]), "nombre": [db["names"][i] for i in vv[:, 0]],
                                      "bloque": [db["blocs"][i] for i in vv[:, 1]], "espacio": [_esp_b[i] for i in vv[:, 1]],
                                      "codigo_indec": [_cod_p[i] for i in vv[:, 2]], "voto": vv[:, 3]}))
votos = pd.concat(_filas_v, ignore_index=True)
votos = votos.merge(pd.DataFrame(_meta_v, columns=["camara", "vid", "fecha"]), on=["camara", "vid"])
votos["codigo_indec"] = votos.codigo_indec.where(votos.codigo_indec.isin(DIP_LEY))
# el nombre de cada legislador como se lee, igual que en la composición del Congreso (R10). El bloque se arregla recién al escribir las
# tablas: el bloque oficialista de cada votación es el más numeroso con el nombre que da el acta
_npr_v = {n: NPR.persona(n, NPR_FORMAS) for n in votos.nombre.unique()}
votos["nombre"] = votos.nombre.map(_npr_v)
# La copia les pone el bloque "Partido Bloquista de San Juan" a los 13 diputados del PRO de CABA y de Buenos Aires en todas las actas
# del 30 de noviembre de 2011 al 28 de noviembre de 2013 (E1 de docs/roadmap/PLAN_MEJORA.md, 26 de octubre de 2026). Son los mismos
# diputados que antes figuran como "Propuesta Republicana" y desde 2014 como "Unión PRO", y en esos años ningún diputado de San Juan
# tiene ese bloque. Van con el bloque que la misma fuente les da después, y su espacio sale de ese bloque. pruebas_datos.py controla
# que un bloque con el nombre de una provincia no tenga legisladores de otra
_bq_mal = ((votos.camara == "Diputados") & (votos.bloque == "Partido Bloquista de San Juan") & (votos.codigo_indec != "70")
           & votos.fecha.between(pd.Timestamp("2011-11-30"), pd.Timestamp("2013-11-28")))
votos.loc[_bq_mal, "bloque"] = "Unión PRO"
votos.loc[_bq_mal, "espacio"] = espacio_leg("Unión PRO", familia("Unión PRO"))
votos.loc[votos.bloque.str.upper().str.contains("FRENTE DE TODOS") & (votos.fecha < FDT_HASTA), "espacio"] = "UCR y aliados"  # ver FDT_HASTA

# Espacio del gobierno nacional en cada fecha (presidentes desde 1989). En el gobierno de Macri, el PRO y la alianza
# Cambiemos. El bloque oficialista de cada votacion es el bloque mas numeroso de ese espacio en la camara.
GOBIERNOS = [("1989-07-08", "Menem", ("Peronismo",)), ("1999-12-10", "De la Rúa", ("UCR y aliados",)),
             ("2001-12-21", "Duhalde", ("Peronismo",)), ("2003-05-25", "Kirchner", ("Peronismo",)),
             ("2007-12-10", "Fernández de Kirchner", ("Peronismo",)), ("2015-12-10", "Macri", ("PRO", "Cambiemos y Juntos por el Cambio")),
             ("2019-12-10", "Fernández", ("Peronismo",)), ("2023-12-10", "Milei", ("La Libertad Avanza",))]
_gi = pd.Series([pd.Timestamp(f) for f, _, _ in GOBIERNOS])


def gobierno(fecha):
    return GOBIERNOS[int((_gi <= fecha).sum()) - 1]


VOTOS_N = {1: "si", 2: "no", 3: "abs", 4: "aus"}
_pos = []
for (cam, vid), g in votos.groupby(["camara", "vid"], sort=False):
    _, pres, esp_g = gobierno(g.fecha.iloc[0])
    g_of = g[g.espacio.isin(esp_g)]
    if g_of.empty:
        continue
    blo = g_of.bloque.value_counts().index[0]
    b = g[g.bloque == blo].voto.value_counts()
    si_, no_ = b.get(1, 0), b.get(2, 0)
    if si_ == no_:
        continue
    pos = 1 if si_ > no_ else 2
    pres_v = g[g.voto <= 3]
    distinto = (pres_v.voto != pos).mean() if len(pres_v) else 0
    _pos.append((cam, vid, pres, blo, pos, distinto))
pos_v = pd.DataFrame(_pos, columns=["camara", "vid", "presidente", "bloque_of", "pos", "distinto"])

# ---- leyes clave: como voto cada espacio y cada legislador
lc = pd.read_csv(RAIZ / "datos" / "manual" / "leyes_clave.csv", dtype={"dip": str, "sen": str})
_esp_idx = {e: i for i, e in enumerate(ESPACIOS)}
_nom_v, _blo_v, leyes_v, filas_csv = {}, {}, [], []
for r in lc.itertuples():
    # ed: ley de efecto directo (selección propia, columna efecto_directo de leyes_clave.csv, criterio en la nota de la ficha)
    ley = {"k": r.clave, "anio": int(r.anio), "nombre": r.nombre, "que": r.que_cambia, "desenlace": r.desenlace,
           "ed": str(r.efecto_directo).strip().lower() in ("sí", "si"), "camaras": {}}
    for cam, vid in [("Diputados", r.dip), ("Senado", r.sen)]:
        if not isinstance(vid, str):
            continue
        g = votos[(votos.camara == cam) & (votos.vid == vid)]
        assert len(g) > (200 if cam == "Diputados" else 60), (r.clave, cam, len(g))
        fecha = g.fecha.iloc[0]
        _, pres, esp_g = gobierno(fecha)
        cuenta = {VOTOS_N[k]: int(v) for k, v in g.voto.value_counts().items()}
        por_esp = {e: [int((x.voto == k).sum()) for k in (1, 2, 3, 4)] for e, x in g.groupby("espacio")}
        ley["camaras"][cam] = {"fecha": fecha.strftime("%Y-%m-%d"), "gobierno": pres, "esp_gob": list(esp_g),
                               "total": {k: cuenta.get(k, 0) for k in ["si", "no", "abs", "aus"]},
                               "espacios": {e: por_esp[e] for e in ESPACIOS if e in por_esp}}
        for x in g.itertuples():
            filas_csv.append({"ley": r.nombre, "camara": cam, "fecha": fecha.strftime("%Y-%m-%d"), "legislador": x.nombre, "bloque": NPR.bloque(x.bloque),
                              "espacio": x.espacio, "provincia": CORTO.get(x.codigo_indec, ""), "voto": {1: "Afirmativo", 2: "Negativo", 3: "Abstención", 4: "Ausente"}[x.voto]})
    leyes_v.append(ley)
votos_clave = pd.DataFrame(filas_csv)
votos_clave.to_csv(SITIO / "votaciones_leyes_clave.csv", index=False, lineterminator="\n")
# version compacta para los puntos de cada legislador, que se carga al abrir la ficha
_nv = sorted(set(votos_clave.legislador))
_bv = sorted(set(votos_clave.bloque))
_inv, _ibv = {n: i for i, n in enumerate(_nv)}, {b: i for i, b in enumerate(_bv)}
_cod_corto = {v: k for k, v in CORTO.items()}
_vn = {"Afirmativo": 1, "Negativo": 2, "Abstención": 3, "Ausente": 4}
(SITIO / "votaciones_leyes_clave.json").write_text(json.dumps({
    "espacios": ESPACIOS, "nombres": _nv, "bloques": _bv,
    "votos": {f"{k}|{c}": [[_inv[x.legislador], _ibv[x.bloque], _esp_idx[x.espacio], _cod_corto.get(x.provincia, ""), _vn[x.voto]]
                           for x in g.itertuples()] for (k, c), g in votos_clave.assign(k=votos_clave.ley.map(dict(zip(lc.nombre, lc.clave)))).groupby(["k", "camara"])}},
    ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")


# ---- apoyo al gobierno de los legisladores de cada provincia y ATN
# En cada votacion dividida (al menos una cuarta parte de los presentes voto distinto que el bloque oficialista), se mira
# si cada legislador de fuera del bloque oficialista voto igual que ese bloque. Presentes: afirmativo, negativo o abstencion.
# Por provincia y anio, porcentaje de votos coincidentes, sumando las dos camaras. Desde 2005, primer anio con Senado.
AP_DESDE = 2005
_vd = pos_v[pos_v.distinto >= 0.25]
_ap = votos.merge(_vd, on=["camara", "vid"])
_ap = _ap[(_ap.bloque != _ap.bloque_of) & (_ap.voto <= 3) & _ap.codigo_indec.notna() & (_ap.fecha.dt.year >= AP_DESDE)]
_ap = _ap.assign(anio=_ap.fecha.dt.year, coincide=(_ap.voto == _ap.pos))
apoyo = _ap.groupby(["anio", "codigo_indec"]).agg(apoyo=("coincide", "mean"), votos=("coincide", "size")).reset_index()
apoyo["apoyo"] = apoyo.apoyo * 100
apoyo["territorio"] = apoyo.codigo_indec.map(CORTO)
apoyo = apoyo.merge(transf[["anio", "codigo_indec", "atn_hab", "otras_hab"]], on=["anio", "codigo_indec"], how="left")
apoyo["presidente"] = apoyo.anio.map(lambda a: gobierno(pd.Timestamp(f"{a}-07-01"))[1])
_div_anio = _vd.merge(votos[["camara", "vid", "fecha"]].drop_duplicates(["camara", "vid"]), on=["camara", "vid"])
_div_anio = _div_anio.groupby(_div_anio.fecha.dt.year).size()
AP_ANIOS = [a for a in range(AP_DESDE, TR_ULT + 1) if apoyo[apoyo.anio == a].codigo_indec.nunique() == 24]
apoyo_res = {"desde": AP_DESDE, "hasta": AP_ANIOS[-1], "anios": []}
for a in AP_ANIOS:
    t = apoyo[apoyo.anio == a]
    con = t[t.atn_hab > 0]
    apoyo_res["anios"].append({"anio": a, "presidente": t.presidente.iloc[0], "votaciones": int(_div_anio.get(a, 0)),
                               "r_atn": spearman(t.atn_hab.values, t.apoyo.values) if len(con) >= 8 else None,
                               "r_otras": spearman(t.otras_hab.values, t.apoyo.values),
                               "n_atn": int(len(con)), "max": t.sort_values("apoyo").iloc[-1].territorio, "max_v": round1(t.apoyo.max()),
                               "min": t.sort_values("apoyo").iloc[0].territorio, "min_v": round1(t.apoyo.min())})
apoyo = apoyo[apoyo.anio.isin(AP_ANIOS)].round({"apoyo": 1})
# ---- presupuesto (etapa 28): en la votación en general de cada presupuesto (datos/manual/presupuestos.csv, con el acta de cada cámara,
# armada a mano porque los títulos de las actas cambian), cómo votaron los legisladores de fuera del bloque oficialista: a favor, en contra,
# abstención o ausente, sobre todos ellos (las ausencias cuentan: en el Senado, en noviembre de 2022, faltaron 35 de 72). El bloque
# oficialista es el más numeroso del espacio del presidente en esa votación, como en el apoyo al gobierno, así que los aliados del gobierno
# de otros bloques y los bloques que se separaron del oficialismo cuentan como de fuera
_pv_l = pd.read_csv(RAIZ / "datos" / "manual" / "presupuestos.csv", dtype={"acta": str})
_pv_r = []
for _pv_x in _pv_l.itertuples():
    _pv_g = votos[(votos.camara == _pv_x.camara) & (votos.vid == _pv_x.acta)]
    assert len(_pv_g), f"no está el acta {_pv_x.acta} del presupuesto {_pv_x.ejercicio} en {_pv_x.camara}"
    _, _pv_p, _pv_e = gobierno(_pv_g.fecha.iloc[0])
    _pv_b = _pv_g[_pv_g.espacio.isin(_pv_e)].bloque.value_counts().index[0]
    _pv_f, _pv_o = _pv_g[_pv_g.bloque != _pv_b], _pv_g[(_pv_g.bloque == _pv_b) & (_pv_g.voto <= 3)]
    _pv_r.append({"ejercicio": int(_pv_x.ejercicio), "camara": _pv_x.camara, "fecha": _pv_g.fecha.iloc[0].strftime("%Y-%m-%d"), "presidente": _pv_p,
                  "bloque_oficialista": _pv_b, "a_favor": int((_pv_g.voto == 1).sum()), "en_contra": int((_pv_g.voto == 2).sum()),
                  "abstenciones": int((_pv_g.voto == 3).sum()), "ausentes": int((_pv_g.voto == 4).sum()),
                  "fuera": int(len(_pv_f)), **{f"fuera_{k}": round(100 * (_pv_f.voto == v).mean(), 2) for k, v in
                                                   (("a_favor", 1), ("en_contra", 2), ("abstencion", 3), ("ausente", 4))},
                  "apoyo_oficialismo": round(100 * (_pv_o.voto == 1).mean(), 2), "acta": _pv_x.acta})
presupuesto_votos = pd.DataFrame(_pv_r).sort_values(["camara", "ejercicio"]).reset_index(drop=True)
presupuesto_votos["aprobado"] = presupuesto_votos.a_favor > presupuesto_votos.en_contra
# el resultado de cada acta en la fuente (AFIRMATIVO o NEGATIVO) tiene que coincidir con la cuenta de los votos
_pv_res = {(cam, str(e["id"])): e["r"] for cam, arch in [("Diputados", "diputados"), ("Senado", "senadores")]
           for e in json.loads(gzip.decompress((CRUDO / f"congreso_votaciones_{arch}.json.gz").read_bytes()))["votaciones"]}
assert all((_pv_res[(r_.camara, r_.acta)] == "AFIRMATIVO") == r_.aprobado for r_ in presupuesto_votos.itertuples()), "un presupuesto no da el resultado del acta"
assert presupuesto_votos.fuera.min() >= 10, "una votación del presupuesto con muy pocos legisladores de fuera del bloque oficialista"


def _pv_cam(cam):
    t_ = presupuesto_votos[presupuesto_votos.camara == cam]
    mx_, mn_, ul_ = t_.loc[t_.fuera_a_favor.idxmax()], t_.loc[t_.fuera_a_favor.idxmin()], t_.iloc[-1]
    return {"n": int(len(t_)), "desde": int(t_.ejercicio.min()), "hasta": int(t_.ejercicio.max()),
            "max": {"anio": int(mx_.ejercicio), "v": float(mx_.fuera_a_favor), "pres": mx_.presidente},
            "min": {"anio": int(mn_.ejercicio), "v": float(mn_.fuera_a_favor), "pres": mn_.presidente},
            "ult": {"anio": int(ul_.ejercicio), "v": float(ul_.fuera_a_favor), "pres": ul_.presidente, "fecha": ul_.fecha,
                    "si": int(ul_.a_favor), "no": int(ul_.en_contra)},
            "rechazados": [{"anio": int(x.ejercicio), "fecha": x.fecha, "si": int(x.a_favor), "no": int(x.en_contra)} for x in t_[~t_.aprobado].itertuples()]}


PRESUP_RES = {"dip": _pv_cam("Diputados"), "sen": _pv_cam("Senado")}
PRESUP_RES["desde"], PRESUP_RES["hasta"] = PRESUP_RES["dip"]["desde"], max(PRESUP_RES["dip"]["hasta"], PRESUP_RES["sen"]["hasta"])
# apoyo al presupuesto por provincia (etapa 28, para Cruces y su artículo): de todos los votos de los diputados y senadores de cada provincia de
# fuera del bloque oficialista en las votaciones en general de los presupuestos desde que hay actas de las dos cámaras, la parte a favor (las
# ausencias cuentan). Son pocas personas que votan muchas veces: la cantidad de votos queda en la tabla
PV_DESDE = int(presupuesto_votos[presupuesto_votos.camara == "Senado"].ejercicio.min())
_pv_v = votos.merge(presupuesto_votos[presupuesto_votos.ejercicio >= PV_DESDE][["camara", "acta", "bloque_oficialista"]].rename(columns={"acta": "vid"}),
                    on=["camara", "vid"])
_pv_v = _pv_v[(_pv_v.bloque != _pv_v.bloque_oficialista) & _pv_v.codigo_indec.notna()]
presupuesto_votos["bloque_oficialista"] = presupuesto_votos.bloque_oficialista.map(NPR.bloque)  # como se lee, ya hecha la cuenta (R10)
apoyo_presupuesto = _pv_v.groupby("codigo_indec").agg(apoyo=("voto", lambda s: round(100 * (s == 1).mean(), 2)), votos=("voto", "size")).reset_index()
assert len(apoyo_presupuesto) == 24 and apoyo_presupuesto.votos.min() >= 30, "el apoyo al presupuesto no tiene las 24 provincias o tiene muy pocos votos"
# ---- voto de los legisladores en las leyes clave y voto de su provincia al presidente
# Por gobierno y provincia: porcentaje de los votos de sus diputados y senadores presentes que coincidieron con la posicion
# del bloque oficialista en las leyes clave, contra el porcentaje de votos positivos que ese presidente saco en la
# provincia en la primera vuelta de la eleccion que lo llevo al gobierno. Incluye a los legisladores del bloque oficialista.
ELECCION_DEL_GOBIERNO = {"Kirchner": "2003", "Macri": "2015", "Fernández": "2019", "Milei": "2023"}
def _eleccion_gob(fecha, pres):
    if pres == "Fernández de Kirchner":
        return "2007" if fecha < pd.Timestamp("2011-12-10") else "2011"
    return ELECCION_DEL_GOBIERNO.get(pres)
_pp = el.groupby(["eleccion", "candidato", "codigo_indec"]).votos.sum().reset_index().merge(
    tot_el[["eleccion", "codigo_indec", "positivos"]], on=["eleccion", "codigo_indec"])
_pp["pct_presidente"] = _pp.votos / _pp.positivos * 100
_rv = []
for r in lc.itertuples():
    for cam, vid in [("Diputados", r.dip), ("Senado", r.sen)]:
        if not isinstance(vid, str):
            continue
        pv = pos_v[(pos_v.camara == cam) & (pos_v.vid == vid)]
        if pv.empty:
            continue
        g = votos[(votos.camara == cam) & (votos.vid == vid) & (votos.voto <= 3) & votos.codigo_indec.notna()]
        _rv.append(g.assign(ley=r.clave, presidente=pv.presidente.iloc[0], coincide=(g.voto == pv.pos.iloc[0])))
_rv = pd.concat(_rv)
_rv["eleccion"] = [_eleccion_gob(f, pr) for f, pr in zip(_rv.fecha, _rv.presidente)]
_rv = _rv[_rv.eleccion.notna()]
rep_voto = _rv.groupby(["presidente", "eleccion", "codigo_indec"]).agg(
    pct_coincide=("coincide", "mean"), votos=("coincide", "size"), leyes=("ley", "nunique")).reset_index()
rep_voto["pct_coincide"] *= 100
rep_voto = rep_voto.merge(_pp.rename(columns={"candidato": "presidente"})[["eleccion", "presidente", "codigo_indec", "pct_presidente"]],
                          on=["eleccion", "presidente", "codigo_indec"], how="left")
rep_voto["territorio"] = rep_voto.codigo_indec.map(CORTO)
rep_voto = rep_voto[["presidente", "eleccion", "codigo_indec", "territorio", "pct_presidente", "pct_coincide", "votos", "leyes"]].round(1)
rep_res = []
for (pr, ec), t in rep_voto.groupby(["presidente", "eleccion"], sort=False):
    t = t.dropna(subset=["pct_presidente"])
    leyes_g = sorted(_rv[(_rv.presidente == pr) & (_rv.eleccion == ec)].ley.unique())
    rep_res.append({"presidente": pr, "eleccion": ec, "leyes": len(leyes_g), "n": int(len(t)),
                    "anios": [int(min(lc[lc.clave.isin(leyes_g)].anio)), int(max(lc[lc.clave.isin(leyes_g)].anio))],
                    "r": spearman(t.pct_presidente.values, t.pct_coincide.values) if len(t) >= 20 else None})
rep_res.sort(key=lambda x: x["anios"][0])

# metadatos de la seccion
_meta_cv = json.loads((CRUDO / "congreso_votaciones_meta.json").read_text(encoding="utf-8"))
votaciones_res = {
    "leyes": leyes_v, "espacios": ESPACIOS, "commit": _meta_cv["commit"][:7], "descargado": _meta_cv["descargado"],
    "n_dip": int(votos[votos.camara == "Diputados"].vid.nunique()), "n_sen": int(votos[votos.camara == "Senado"].vid.nunique()),
    # primer anio con al menos 20 votaciones (el Senado tiene un acta suelta de 1983)
    **{f"{k}_desde": int(_c[_c >= 20].index.min()) for k, cam in [("dip", "Diputados"), ("sen", "Senado")]
       for _c in [votos[votos.camara == cam].drop_duplicates("vid").fecha.dt.year.value_counts()]},
    "ult": votos.fecha.max().strftime("%Y-%m-%d"), "descartadas": len(VOT_DESCARTADAS),
    "apoyo": apoyo_res,
    "representacion": rep_res,
    # los años de las descripciones de las fichas (etapa 37): las leyes clave y los gobiernos con correlación
    "leyes_ini": leyes_v[0]["anio"], "leyes_fin": leyes_v[-1]["anio"],
    "rep_ini": [g for g in rep_res if g.get("r") is not None][0]["anios"][0], "rep_fin": [g for g in rep_res if g.get("r") is not None][-1]["anios"][1],
}

# ---------------------------------------------------------------- cruces entre indicadores provinciales
# Una fila por provincia y una columna por indicador, para el explorador de cruces del sitio.
# Solo tasas, porcentajes o valores por habitante: cruzar totales solo mostraria el tamanio de cada provincia.
# Las tasas de suicidio quedan fuera, igual que en el perfil provincial.
REGION = {"02": "CABA", **{c: "Pampeana" for c in ["06", "14", "30", "42", "82"]},
          **{c: "NOA" for c in ["10", "38", "46", "66", "86", "90"]}, **{c: "NEA" for c in ["18", "22", "34", "54"]},
          **{c: "Cuyo" for c in ["50", "70", "74"]}, **{c: "Patagonia" for c in ["26", "58", "62", "78", "94"]}}
cru = pd.DataFrame({"codigo_indec": sorted(REGION)})
cru["territorio"] = cru.codigo_indec.map(CORTO)
cru["region"] = cru.codigo_indec.map(REGION)
cru["poblacion"] = cru.codigo_indec.map(pob_anio(ANIO_POB, "cruces_provincias")).round(0)  # sin año propio: el año en curso
sup = pd.read_csv(CRUDO / "ciam_superficie_provincias.csv", sep=";", dtype=str)
sup["codigo_indec"] = sup["jurisdicción"].map(codigo)
sup["km2"] = pd.to_numeric(sup.superficie_en_km2, errors="coerce")
# La fuente suma a Tierra del Fuego el sector antartico y las islas del Atlantico Sur. Para la densidad
# se usa la superficie de la parte americana de la provincia, como hace el INDEC (21.571 km2).
sup.loc[sup.codigo_indec == "94", "km2"] = 21571
cru["densidad"] = cru.codigo_indec.map(sup.dropna(subset=["codigo_indec"]).set_index("codigo_indec").km2).rdiv(cru.poblacion)
snic_25 = snic_prov[snic_prov.anio == ANIO_SNIC]


def snic_tasa(nombre, col="tasa_hechos"):
    return snic_25[snic_25.codigo_delito_snic_nombre == nombre].set_index("provincia_id")[col]


cru["homicidios"] = cru.codigo_indec.map(snic_tasa("Homicidios dolosos", "tasa_victimas"))
cru["robos"] = cru.codigo_indec.map(snic_tasa("Robos (excluye los agravados por el resultado de lesiones y/o muertes)"))
cru["viales"] = cru.codigo_indec.map(snic_tasa("Muertes en accidentes viales", "tasa_victimas"))


def columna(tabla, col):
    return cru.codigo_indec.map(tabla.set_index("codigo_indec")[col])


cru["mortalidad_infantil"] = columna(mi_prov, "tmi_actual")
cru["madres_adolescentes"] = columna(ado_prov, f"pct_{NAC_ULT}")
cru["escolarizacion"] = columna(esc_prov, "tasa_final")
cru["aprender_mat"] = columna(ap_prov, "mat_logra")
cru["aprender_len"] = columna(ap_prov, "len_logra")
cru["empleo_privado"] = columna(emp, "cada_100")
cru["empleo_var"] = columna(emp, "var_12m")
cru["protegida"] = columna(area, "pct_territorio")
cru["emisiones_hab"] = columna(emisiones_provincias, "t_hab")
cru["turistas_eti"] = columna(etp, "cada_1000")
cru["autos"] = columna(pat_prov, "autos_1000")
cru["motos"] = columna(pat_prov, "motos_1000")
cru["esperanza_vida"] = columna(ev, "total")
for c in CENSO_COLS:
    cru[c] = columna(censo, c)
cru["internet_fijo"] = columna(internet_fijo, "accesos_100_hogares")
cru["velocidad"] = columna(internet_fijo, "mbps")
cru["exportaciones"] = columna(exp_prov, "usd_por_habitante")
if empresas is not None:
    cru["empresas"] = columna(empresas, "cada_1000_hab")
    cru["empresas_neta"] = columna(empresas, f"tasa_neta_{emp_res['ult'] - 4}_{emp_res['ult']}")
cru["extranjeros"] = columna(nacidos_otro_pais_provincias, "pct_otro_pais")
cru["otra_provincia"] = columna(nacidos_otro_pais_provincias, "pct_otra_provincia")
cru["empleo_publico"] = columna(empleo_publico_provincias, "cada_1000")
cru["impuestos_provinciales"] = columna(impuestos_provinciales, "por_habitante")
cru["natalidad"] = cru.codigo_indec.map(natalidad)
cru["autonomia_fiscal"] = columna(fiscal, "autonomia")
cru["resultado_fiscal"] = columna(fiscal, "resultado")
cru["gasto_personal"] = columna(fiscal, "personal")
cru["peso_voto"] = columna(representacion, "peso_voto")
cru["vejez"] = columna(envejec, "vejez_hoy")
for k_ in ["pct_pob_solo_cobertura_publica", "pct_hog_nbi_2022", "pct_25mas_secundario_completo_o_mas", "pct_hog_cloaca"]:
    cru[k_] = columna(nse, k_)
cru["atn_hab"] = columna(acum_t.assign(v=acum_t.atn_hab / (TR_ULT - 1999)), "v")
cru["transf_no_aut_hab"] = columna(transf[transf.anio == TR_ULT], "otras_hab")
cru["apoyo_gobierno"] = columna(apoyo[apoyo.anio == apoyo_res["hasta"]], "apoyo")
cru["apoyo_presupuesto"] = columna(apoyo_presupuesto, "apoyo")
_b23 = pres_w[pres_w.eleccion == "2023-2"]
cru["voto_milei_2023"] = columna(_b23, "Milei")
cru["participacion_2023"] = cru.codigo_indec.map(tot_el[tot_el.eleccion == "2023"].set_index("codigo_indec").participacion)
cru["voto_oficialismo_2023"] = cru.codigo_indec.map(ofi[ofi.eleccion == "2023"].set_index("codigo_indec").valor)
cru["gas_red"] = columna(vivienda_prov, "pct_gas_red")
cru["alquila"] = columna(vivienda_prov, "pct_alquila")
cru["hacinamiento"] = columna(vivienda_prov, "pct_hacinamiento")
cru["ocupados_construccion"] = columna(vivienda_prov, "pct_ocupados_construccion")
cru["empleo_construccion"] = columna(empleo_sec, "construccion_cada_1000")
cru["regalias"] = columna(reg_prov, "pct_regalias")
cru["salario"] = columna(salarios_provincias, "salario")
cru["salario_docente"] = columna(salario_docente, "bruto")
cru["gasto_alumno"] = columna(inversion_educativa, "gasto_por_alumno")
# seguridad social (etapa 42): pensiones por discapacidad, AUH y seguro de desempleo, si la actualización bajó sus archivos
if pinv_prov is not None:
    cru["pensiones_invalidez"] = columna(pinv_prov, "cada_1000")
if auh_prov is not None:
    cru["auh"] = columna(auh_prov, "cada_100_menores")
if dsm_prov is not None:
    cru["seguro_desempleo"] = columna(dsm_prov, "cada_1000_habitantes")

# id: (nombre, unidad, anio, tema, fuente, ficha, decimales)
CRUCES_META = {
    "poblacion": ("Población", "habitantes", str(ANIO_POB), "Población", "INDEC, proyecciones de población 2022 a 2040", "", 0),
    "densidad": ("Densidad de población", "habitantes por km²", str(ANIO_POB), "Población", "INDEC y Secretaría de Turismo y Ambiente", "", 1),
    "mortalidad_infantil": ("Mortalidad infantil", "muertes de menores de 1 año cada 1.000 nacidos vivos, promedio 3 años", f"{TRI_ACT[0]} a {TRI_ACT[1]}", "Salud", "DEIS, Ministerio de Salud", "f-mortalidad", 1),
    "madres_adolescentes": ("Maternidad adolescente", "% de los nacimientos con madres menores de 20 años", str(NAC_ULT), "Población", "DEIS, Ministerio de Salud", "f-adolescentes", 1),
    "escolarizacion": ("Escolarización secundaria", "tasa neta, %", str(ESC_FIN), "Educación", "Secretaría de Educación", "f-escolarizacion", 1),
    "aprender_mat": ("Aprender, matemática", "% de 6° grado con nivel satisfactorio o avanzado", str(meta_ap["anio"]), "Educación", "Secretaría de Educación", "f-aprender", 1),
    "aprender_len": ("Aprender, lengua", "% de 6° grado con nivel satisfactorio o avanzado", str(meta_ap["anio"]), "Educación", "Secretaría de Educación", "f-aprender", 1),
    "empleo_privado": ("Empleo privado registrado", "asalariados cada 100 habitantes", f"{MES[fin.month - 1]} de {fin.year}", "Trabajo", "SIPA", "f-empleo", 1),
    "empleo_var": ("Variación del empleo privado", "% en doce meses", f"{MES[fin.month - 1]} de {fin.year}", "Trabajo", "SIPA", "f-empleo", 1),
    "homicidios": ("Homicidios dolosos", "víctimas cada 100.000 habitantes", str(ANIO_SNIC), "Seguridad", "SNIC, Ministerio de Seguridad Nacional", "f-homicidios", 1),
    "robos": ("Robos", "hechos cada 100.000 habitantes", str(ANIO_SNIC), "Seguridad", "SNIC, Ministerio de Seguridad Nacional", "f-robos", 0),
    "salario": ("Salario promedio de los asalariados registrados privados", "pesos por mes, bruto, promedio por puesto", SAL_RES["mes"], "Trabajo",
                "OEDE, Secretaría de Trabajo (SIPA)", "f-salarios", 0),
    "salario_docente": ("Salario de un maestro de grado", "pesos por mes, bruto, con 10 años de antigüedad y jornada simple", DOC_RES["trim"], "Educación",
                        "CGECSE, Secretaría de Educación", "f-salario-docente", 0),
    "gasto_alumno": ("Inversión educativa por alumno", "pesos por alumno de gestión estatal por año", str(INV_ULT), "Educación",
                     "CGECSE, Secretaría de Educación", "f-inversion-educativa", 0),
    "viales": ("Muertes viales", "víctimas cada 100.000 habitantes", str(ANIO_SNIC), "Seguridad", "SNIC, Ministerio de Seguridad Nacional", "f-muertes", 1),
    "protegida": ("Territorio protegido", "% de la superficie", str(anio_ap), "Naturaleza y ambiente", "Secretaría de Turismo y Ambiente, CIAM", "f-protegida", 1),
    "emisiones_hab": ("Emisiones de gases de efecto invernadero", "toneladas de CO2 equivalente por habitante", str(GEI_ANIO), "Naturaleza y ambiente",
                      GEI_FUENTE, "f-emisiones", 1),
    "turistas_eti": ("Turistas extranjeros", "cada 1.000 habitantes, salidos por Ezeiza o Aeroparque", str(ANIO_ETI), "Turismo", "Encuesta de Turismo Internacional", "f-eti", 1),
    "autos": ("Autos nuevos", "cada 1.000 habitantes", str(ANIO_AU), "Movilidad", "DNRPA", "f-patentes-prov", 1),
    "motos": ("Motos nuevas", "cada 1.000 habitantes", str(ANIO_AU), "Movilidad", "DNRPA", "f-patentes-prov", 1),
    "esperanza_vida": ("Esperanza de vida", "años al nacer", str(ANIO_EV), "Salud", "INDEC, tablas de mortalidad", "f-esperanza", 1),
    "sin_cobertura": ("Sin obra social ni prepaga", "% de las personas, sin cobertura de salud ni plan estatal", "2022", "Salud", "INDEC, Censo 2022", "f-cobertura", 1),
    "agua_red": ("Agua de red", "% de los hogares", "2022", "Condiciones de vida", "INDEC, Censo 2022", "f-censo", 1),
    "cloaca": ("Cloacas", "% de los hogares con desagüe a red cloacal", "2022", "Condiciones de vida", "INDEC, Censo 2022", "f-censo", 1),
    "nbi": ("Necesidades básicas insatisfechas", "% de los hogares", "2022", "Condiciones de vida", "INDEC, Censo 2022", "f-censo", 1),
    "internet": ("Internet en el hogar", "% de los hogares", "2022", "Conectividad", "INDEC, Censo 2022", "f-censo", 1),
    "computadora": ("Computadora en el hogar", "% de los hogares con computadora, notebook o tableta", "2022", "Conectividad", "INDEC, Censo 2022", "f-censo", 1),
    "internet_fijo": ("Accesos a internet fijo", "cada 100 hogares", TRIM_ENACOM, "Conectividad", "ENACOM", "f-internet", 1),
    "velocidad": ("Velocidad de internet fijo", "megabits por segundo de bajada, promedio", TRIM_ENACOM, "Conectividad", "ENACOM", "f-internet", 1),
    "exportaciones": ("Exportaciones", "dólares por habitante", str(ANIO_EX), "Trabajo", "INDEC, Origen Provincial de las Exportaciones", "f-exportaciones", 0),
    "natalidad": ("Natalidad", "nacidos vivos cada 1.000 habitantes", str(ANIO_NAT), "Población", "DEIS, Ministerio de Salud", "", 1),
    "autonomia_fiscal": ("Recursos propios", "% de los ingresos totales de la provincia", str(ANIO_FISC), "Finanzas provinciales", "Ministerio de Economía, cuentas provinciales", "f-fiscal", 1),
    "resultado_fiscal": ("Resultado fiscal", "superávit o déficit financiero, % de los ingresos totales", str(ANIO_FISC), "Finanzas provinciales", "Ministerio de Economía, cuentas provinciales", "f-fiscal", 1),
    "gasto_personal": ("Gasto en personal", "% del gasto total de la provincia", str(ANIO_FISC), "Finanzas provinciales", "Ministerio de Economía, cuentas provinciales", "f-fiscal", 1),
    "peso_voto": ("Peso de cada habitante en el Congreso", "bancas de diputados y senadores sobre la proporción de población, 1 = proporcional", str(ANIO_POB), "Política", "Ley 22.847 y proyecciones del INDEC", "f-representacion", 2),
    "pct_pob_solo_cobertura_publica": ("Población sin obra social, prepaga ni plan estatal", "% de la población, solo cobertura pública", "2022", "Salud", "INDEC, Censo 2022", "f-adolescentes-nse", 1),
    "pct_hog_nbi_2022": ("Hogares con necesidades básicas insatisfechas", "% de los hogares", "2022", "Pobreza", "INDEC, Censo 2022", "f-adolescentes-nse", 1),
    "pct_25mas_secundario_completo_o_mas": ("Adultos con secundario completo", "% de la población de 25 años o más", "2022", "Educación", "INDEC, Censo 2022", "f-adolescentes-nse", 1),
    "pct_hog_cloaca": ("Hogares con cloacas", "% de los hogares con desagüe a red pública", "2022", "Pobreza", "INDEC, Censo 2022", "f-adolescentes-nse", 1),
    **({"empresas": ("Empresas privadas empleadoras", "empresas cada 1.000 habitantes", str(emp_res["anio"]), "Empresas y oportunidades", "OEDE, Secretaría de Trabajo (SIPA)", "f-empresas", 1),
        "empresas_neta": ("Cambio neto de empresas locales", "aperturas menos cierres, % de las empresas, promedio de cinco años", f"{emp_res['ult'] - 4} a {emp_res['ult']}", "Empresas y oportunidades", "OEDE, Secretaría de Trabajo (SIPA)", "f-dinamica-empresas", 1)}
       if emp_res else {}),
    "vejez": ("Personas mayores por cada 100 en edad de trabajar", "personas de 65 años o más cada 100 de 15 a 64", str(ANIO_PROY), "Población", "INDEC, proyecciones de población", "f-envejecimiento", 1),
    "atn_hab": ("ATN por habitante", f"pesos de {TR_ULT} por habitante por año, promedio 2000 a {TR_ULT}", f"2000 a {TR_ULT}", "Política", "Presupuesto Abierto, Secretaría de Hacienda", "f-atn", 0),
    "transf_no_aut_hab": ("Transferencias no automáticas por habitante", f"pesos de {TR_ULT} por habitante", str(TR_ULT), "Política", "Presupuesto Abierto, Secretaría de Hacienda", "f-atn", 0),
    "apoyo_gobierno": ("Apoyo al gobierno de sus legisladores", "% de los votos de diputados y senadores de fuera del bloque oficialista que coincidieron con él en votaciones divididas", str(apoyo_res["hasta"]), "Política", "Actas de votación de Diputados y del Senado, vía Cómo Votó", "f-voto-provincia", 1),
    "apoyo_presupuesto": ("Apoyo al presupuesto de sus legisladores", "% de los votos de diputados y senadores de fuera del bloque oficialista a favor del presupuesto, con las ausencias",
                          f"los presupuestos de {PV_DESDE} a {PRESUP_RES['hasta']}", "Política", "Actas de votación de Diputados y del Senado, vía Cómo Votó", "f-presupuesto", 1),
    "voto_milei_2023": ("Voto a Milei en la segunda vuelta", "% de los votos positivos, segunda vuelta presidencial", "2023, escrutinio provisorio", "Política", "Dirección Nacional Electoral", "f-elecciones", 1),
    "voto_oficialismo_2023": ("Voto al oficialismo nacional", "% de los votos positivos a la fórmula del gobierno, primera vuelta presidencial", "2023, escrutinio provisorio", "Política", "Dirección Nacional Electoral", "f-elecciones", 1),
    "participacion_2023": ("Participación electoral", "% de los electores habilitados que votó, primera vuelta presidencial", "2023, escrutinio provisorio", "Política", "Dirección Nacional Electoral", "f-elecciones", 1),
    "extranjeros": ("Nacidos en otro país", "% de la población en viviendas particulares", "2022", "Migraciones", "INDEC, Censo 2022", "f-nacidos-otro-pais", 1),
    "otra_provincia": ("Nacidos en otra provincia", "% de la población en viviendas particulares", "2022", "Migraciones", "INDEC, Censo 2022", "f-migracion-interna", 1),
    "empleo_publico": ("Cargos en la administración provincial", "cada 1.000 habitantes", str(GBC_ULT), "Gobierno", "DNAP", "f-empleo-publico", 1),
    "impuestos_provinciales": ("Impuestos provinciales", "pesos por habitante", str(GBP_ULT), "Gobierno", "DNAP", "f-impuestos-provinciales", 0),
    "gas_red": ("Hogares que cocinan con gas de red", "% de los hogares", "2022", "Energía", "INDEC, Censo 2022", "f-gas-hogares", 1),
    "alquila": ("Hogares que alquilan", "% de los hogares", "2022", "Vivienda", "INDEC, Censo 2022", "f-vivienda", 1),
    "hacinamiento": ("Hacinamiento crítico", "% de los hogares con más de tres personas por cuarto", "2022", "Vivienda", "INDEC, Censo 2022", "f-vivienda", 1),
    "ocupados_construccion": ("Personas ocupadas en la construcción", "% de las personas ocupadas, incluye el trabajo no registrado", "2022", "Construcción", "INDEC, Censo 2022", "f-empleo-construccion", 1),
    "empleo_construccion": ("Empleo registrado en la construcción", "asalariados privados cada 1.000 habitantes", f"{TRIM_TXT[OE_T % 10 - 1]} trimestre de {OE_T // 10}", "Construcción", "OEDE, Secretaría de Trabajo (SIPA)", "f-empleo-construccion", 1),
    "regalias": ("Peso de las regalías", "% de los ingresos totales de la provincia (petróleo, gas, minería e hidroelectricidad)", str(ANIO_FISC), "Finanzas provinciales", "Ministerio de Economía, cuentas provinciales", "f-regalias", 1),
    **({"pensiones_invalidez": ("Pensiones por invalidez", "pensiones no contributivas por invalidez cada 1.000 habitantes", f"{MES[pinv_res['prov_mes'] - 1]} de {pinv_res['prov_anio']}",
                                "Seguridad social", "Secretaría de Seguridad Social, BESS", "f-pensiones-invalidez", 1)} if pinv_res else {}),
    **({"auh": ("Asignación Universal por Hijo", "hijos con AUH cada 100 menores de 18 años", f"{MES[auh_res['mes'] - 1]} de {auh_res['anio']}",
                "Seguridad social", "Secretaría de Seguridad Social, BESS", "f-auh", 1)} if auh_res else {}),
    **({"seguro_desempleo": ("Seguro de desempleo", "beneficiarios de la prestación por desempleo cada 1.000 habitantes", f"{MES[dsm_res['prov_mes'] - 1]} de {dsm_res['prov_anio']}",
                             "Seguridad social", "Secretaría de Seguridad Social, BESS", "f-desempleo", 1)} if dsm_res else {}),
}

# ---------------------------------------------------------------- capitales de provincia (etapa 26)
# Censo 2022 (INDEC): las 24 capitales, cada una con su municipio (gobierno local, la Ciudad de Buenos Aires con sus 15 comunas). Las viviendas
# particulares y la población salen del cuadro del INDEC por gobierno local, y la tenencia, el hacinamiento y la ocupación de las viviendas, de
# la base por radio censal (scripts/censo_2022_capitales.py, una sola vez), con las mismas definiciones que la vivienda por provincia. Una fila
# por capital con el código de su provincia, así las banderas y el resaltado de la provincia elegida funcionan igual que en los cruces. Las
# variables del censo de las capitales no se cruzan con las de la EPH, que cubre el aglomerado (otra área) y no el municipio.
_glx = pd.ExcelFile(CRUDO / "indec_gobiernos_locales.xlsx")
_gl = pd.read_excel(_glx, [s for s in _glx.sheet_names if s != "Definiciones"][0], header=None, dtype=str)
_gl = _gl[_gl[2].fillna("").str.strip().str.fullmatch(r"\d{6}")].iloc[:, :12]
_gl.columns = ["jur", "jurisdiccion", "cod_gl", "categoria", "gobierno_local", "viviendas", "poblacion", "viv_part", "pob_viv_part",
               "viv_col", "pob_viv_col", "pob_calle"]
_gl["cod_gl"] = _gl.cod_gl.str.strip()
for c_ in ["viviendas", "poblacion", "viv_part", "pob_viv_part"]:
    _gl[c_] = pd.to_numeric(_gl[c_])
assert len(_gl) > 2000 and _gl.cod_gl.is_unique and _gl.poblacion.sum() == 45892285, (len(_gl), _gl.poblacion.sum())
_cap_c = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_capitales.csv", dtype={"codigo_indec": str, "cod_gl": str})
_glc = _gl.set_index("cod_gl")
_cap_of = pd.DataFrame([_gl[_gl.jur == "02"][["viv_part", "poblacion"]].sum() if g == "02" else _glc.loc[g, ["viv_part", "poblacion"]]
                        for g in _cap_c.cod_gl]).reset_index(drop=True)
# las viviendas de la base por radio coinciden con las del cuadro, salvo diferencias mínimas de la propia fuente (en Neuquén, 33 viviendas)
assert ((_cap_c.viviendas / _cap_of.viv_part - 1).abs() < .001).all(), _cap_c.assign(of=_cap_of.viv_part)[["capital", "viviendas", "of"]]
# la Ciudad de Buenos Aires se nombra como en los demás cruces (CABA)
capitales = pd.DataFrame({"codigo_indec": _cap_c.codigo_indec, "territorio": _cap_c.capital.where(_cap_c.codigo_indec != "02", CORTO["02"]),
                          "provincia": _cap_c.codigo_indec.map(CORTO)})
capitales["poblacion"] = _cap_of.poblacion
capitales["viviendas"] = _cap_of.viv_part
capitales["viviendas_1000"] = _cap_of.viv_part / _cap_of.poblacion * 1000
capitales["personas_hogar"] = _cap_c.personas / _cap_c.hogares
capitales["alquila"] = _cap_c.alquilada / _cap_c.hogares * 100
capitales["hacinamiento"] = _cap_c.hac_mas_3 / _cap_c.hogares * 100
capitales["sin_personas"] = _cap_c.sin_personas / _cap_c.viviendas * 100
capitales["uso_temporal"] = _cap_c.uso_temporal / _cap_c.viviendas * 100
capitales["en_departamento"] = _cap_c.departamento / _cap_c.viviendas * 100
assert len(capitales) == 24 and capitales.notna().all().all() and set(capitales.codigo_indec) == set(REGION)
# id: (nombre, unidad, anio, tema, fuente, ficha, decimales), como CRUCES_META
CAPITALES_META = {
    "poblacion": ("Población", "habitantes", "2022", "Población", "INDEC, Censo 2022", "", 0),
    "viviendas_1000": ("Viviendas cada 1.000 habitantes", "viviendas particulares cada 1.000 habitantes", "2022", "Vivienda", "INDEC, Censo 2022", "", 0),
    "personas_hogar": ("Personas por hogar", "personas en viviendas particulares por hogar", "2022", "Vivienda", "INDEC, Censo 2022", "", 2),
    "alquila": ("Hogares que alquilan", "% de los hogares", "2022", "Vivienda", "INDEC, Censo 2022", "f-vivienda", 1),
    "hacinamiento": ("Hacinamiento crítico", "% de los hogares con más de tres personas por cuarto", "2022", "Vivienda", "INDEC, Censo 2022", "f-vivienda", 1),
    "sin_personas": ("Viviendas sin personas presentes", "% de las viviendas particulares", "2022", "Vivienda", "INDEC, Censo 2022", "", 1),
    "uso_temporal": ("Viviendas de uso temporal", "% de las viviendas particulares", "2022", "Vivienda", "INDEC, Censo 2022", "f-vivienda", 1),
    "en_departamento": ("Viviendas que son departamentos", "% de las viviendas particulares", "2022", "Vivienda", "INDEC, Censo 2022", "", 1),
}
CAP_PAIS = {"viviendas_1000": r1(_gl.viv_part.sum() / _gl.poblacion.sum() * 1000)}

# ---------------------------------------------------------------- capitales con la EPH (etapa 27)
# La Encuesta Permanente de Hogares del INDEC mide cada capital con su aglomerado urbano, que en algunos casos junta dos ciudades (Rawson con
# Trelew, Ushuaia con Río Grande): es otra área que el municipio del censo, así que va en su propia tabla y nunca en el mismo gráfico que las
# variables del censo de las capitales. Pobreza e indigencia del último semestre (con el coeficiente de variación que publica el INDEC), y
# desocupación y empleo como promedio de los últimos cuatro trimestres, porque en los aglomerados chicos la tasa de un trimestre es poco precisa
# (en Viedma-Carmen de Patagones, un coeficiente de variación de 58% en el segundo trimestre de 2026). La parte de los hogares que alquila sale
# de las bases de hogares de los mismos cuatro trimestres que usa la antigüedad en el empleo (II7 = 3, con PONDERA).
# código de aglomerado de la EPH -> (provincia, nombre del aglomerado, nombres de los cuadros del INDEC sin tildes, espacios ni guiones)
EPH_CAP = {
    32: ("02", "CABA", ["ciudadautonomadebuenosaires"]), 2: ("06", "Gran La Plata", ["granlaplata"]),
    22: ("10", "Gran Catamarca", ["grancatamarca"]), 13: ("14", "Gran Córdoba", ["grancordoba"]), 12: ("18", "Corrientes", ["corrientes"]),
    8: ("22", "Gran Resistencia", ["granresistencia"]), 91: ("26", "Rawson-Trelew", ["rawsontrelew"]), 6: ("30", "Gran Paraná", ["granparana"]),
    15: ("34", "Formosa", ["formosa"]), 19: ("38", "Jujuy-Palpalá", ["jujuypalpala"]), 30: ("42", "Santa Rosa-Toay", ["santarosatoay"]),
    25: ("46", "La Rioja", ["larioja"]), 10: ("50", "Gran Mendoza", ["granmendoza"]), 7: ("54", "Posadas", ["posadas"]),
    17: ("58", "Neuquén-Plottier", ["neuquenplottier"]), 93: ("62", "Viedma-Carmen de Patagones", ["viedmacarmendepatagones"]),
    23: ("66", "Salta", ["salta", "gransalta"]), 27: ("70", "Gran San Juan", ["gransanjuan"]), 26: ("74", "Gran San Luis", ["gransanluis"]),
    20: ("78", "Río Gallegos", ["riogallegos"]), 5: ("82", "Gran Santa Fe", ["gransantafe"]),
    18: ("86", "Santiago del Estero-La Banda", ["santiagodelesterolabanda"]), 29: ("90", "Gran Tucumán-Tafí Viejo", ["grantucumantafiviejo"]),
    31: ("94", "Ushuaia-Río Grande", ["ushuaiariogrande"]),
}
_eph_nom = lambda t: re.sub(r"[^a-z0-9]", "", norm(t))
_eph_cod = {n: c for c, (_, _, ns) in EPH_CAP.items() for n in ns}
_cxp = pd.read_csv(CRUDO / "indec_pobreza_aglomerados.csv")
_cxp["cod"] = _cxp.aglomerado.map(_eph_nom).map(_eph_cod)
_cxp = _cxp.dropna(subset=["cod"])
assert sorted(_cxp.cod.astype(int)) == sorted(EPH_CAP), "faltan capitales en el informe de pobreza del INDEC"
_cxt = pd.read_csv(CRUDO / "indec_eph_aglomerados.csv")
_cxt["cod"] = _cxt.aglomerado.map(_eph_nom).map(_eph_cod)
_cxt = _cxt.dropna(subset=["cod"])
assert sorted(_cxt.cod.astype(int).unique()) == sorted(EPH_CAP), "faltan capitales en las tasas del mercado de trabajo del INDEC"
EPH_TRIMS = sorted(_cxt.periodo.unique())[-4:]
# si en un trimestre el INDEC no publicó el dato de un aglomerado por tener pocos casos ("///"), el promedio usa los otros tres
_cxt_n = _cxt[_cxt.periodo.isin(EPH_TRIMS)].groupby(["cod", "indicador"]).size()
assert len(_cxt_n) == 48 and _cxt_n.min() >= 3, "faltan trimestres de alguna capital en las tasas del mercado de trabajo"
_cxt4 = _cxt[_cxt.periodo.isin(EPH_TRIMS)].pivot_table(index="cod", columns="indicador", values="valor", aggfunc="mean")
_cxh = pd.read_csv(CRUDO / "eph_tenencia_aglomerados.csv").set_index("aglomerado")
assert set(EPH_CAP) <= set(_cxh.index) and _cxh.hogares.min() > 300, "la tenencia de la EPH no trae todas las capitales"
_cxpi = _cxp.set_index(_cxp.cod.astype(int))
capitales_eph = pd.DataFrame([{"codigo_indec": p, "territorio": nom, "aglomerado": c, "pobreza": _cxpi.at[c, "pobreza"], "cv_pobreza": _cxpi.at[c, "cv_pobreza"],
                               "indigencia": _cxpi.at[c, "indigencia"], "cv_indigencia": _cxpi.at[c, "cv_indigencia"],
                               "desocupacion": _cxt4.at[c, "desocupacion"], "empleo": _cxt4.at[c, "empleo"], "alquila": _cxh.at[c, "pct_inquilino"],
                               "hogares_encuestados": int(_cxh.at[c, "hogares"])} for c, (p, nom, _) in EPH_CAP.items()]).sort_values("codigo_indec")
assert capitales_eph.notna().all().all() and capitales_eph.pobreza.between(5, 80).all() and capitales_eph.desocupacion.between(0, 30).all()
_eph_sem = _cxp.semestre.iloc[0]
EPH_SEM_TXT = f"{'primer' if _eph_sem[0] == '1' else 'segundo'} semestre de {_eph_sem[2:]}"
_eph_ord = ["primero", "segundo", "tercero", "cuarto"]
EPH_TRIM_TXT = f"los cuatro trimestres hasta el {_eph_ord[int(EPH_TRIMS[-1][-1]) - 1]} de {EPH_TRIMS[-1][:4]}"
_eph_tt = json.loads((CRUDO / "eph_antiguedad_meta.json").read_text(encoding="utf-8"))["trimestres"]
EPH_TEN_TXT = f"los cuatro trimestres hasta el {_eph_ord[_eph_tt[-1][1] - 1]} de {_eph_tt[-1][0]}"
# id: (nombre, unidad, período, tema, fuente, ficha, decimales), como CAPITALES_META
CAPITALES_EPH_META = {
    "pobreza": ("Pobreza", "% de las personas bajo la línea de pobreza", EPH_SEM_TXT, "Pobreza", "INDEC, Encuesta Permanente de Hogares", "f-pobreza", 1),
    "indigencia": ("Indigencia", "% de las personas bajo la línea de indigencia", EPH_SEM_TXT, "Pobreza", "INDEC, Encuesta Permanente de Hogares", "f-pobreza", 1),
    "desocupacion": ("Desocupación", "% de la población económicamente activa, promedio de cuatro trimestres", EPH_TRIM_TXT, "Trabajo",
                     "INDEC, Encuesta Permanente de Hogares", "", 1),
    "empleo": ("Tasa de empleo", "% de la población, promedio de cuatro trimestres", EPH_TRIM_TXT, "Trabajo", "INDEC, Encuesta Permanente de Hogares", "", 1),
    "alquila": ("Hogares que alquilan", "% de los hogares, promedio de cuatro trimestres", EPH_TEN_TXT, "Vivienda",
                "INDEC, Encuesta Permanente de Hogares, procesamiento propio de las bases", "", 1),
}
CAP_EPH_RES = {"semestre": EPH_SEM_TXT, "trimestres": EPH_TRIM_TXT, "cuidado": capitales_eph[capitales_eph.cv_pobreza.between(16, 25)].territorio.tolist(),
               "no_confiable": capitales_eph[capitales_eph.cv_pobreza > 25].territorio.tolist(),
               "alquila_pais": float(_cxh.at[0, "pct_inquilino"]), "hogares_min": int(capitales_eph.hogares_encuestados.min())}

# ---------------------------------------------------------------- ingresos por aglomerado (etapa 43)
# Pregunta abierta al autor desde la etapa 27 ("los ingresos por aglomerado de la EPH"), hecha con su pedido del 12 de octubre de 2026 de
# avanzar con todo. 01_descargar.py (eph_ingresos) los calcula con las bases de los mismos cuatro trimestres que la antigüedad en el empleo:
# la mediana de cada aglomerado como proporción de la del país de su trimestre, juntando los cuatro (en los aglomerados chicos un trimestre
# tiene unas 400 personas encuestadas), y acá se pasa a pesos del último trimestre con la mediana del país de ese trimestre. Dos ingresos: el
# per cápita familiar de las personas (el ingreso del hogar dividido por sus miembros) y el de la ocupación principal de los ocupados que
# cobran. Son 32 áreas: la EPH mide el Gran Buenos Aires en dos partes, la Ciudad y los partidos del conurbano. No descuenta las diferencias
# de precios entre regiones
EPH_OTROS = {3: ("06", "Bahía Blanca-Cerri"), 4: ("82", "Gran Rosario"), 9: ("26", "Comodoro Rivadavia-Rada Tilly"), 14: ("30", "Concordia"),
             33: ("06", "Partidos del GBA"), 34: ("06", "Mar del Plata"), 36: ("14", "Río Cuarto"), 38: ("06,82", "San Nicolás-Villa Constitución")}
ipa_tabla, ipa_res = None, None
if (CRUDO / "eph_ingresos_aglomerados.csv").exists():
    _ipa = pd.read_csv(CRUDO / "eph_ingresos_aglomerados.csv")
    _ipa_ag = {**{c: (p, n) for c, (p, n, _) in EPH_CAP.items()}, **EPH_OTROS, 32: ("02", "Ciudad de Buenos Aires")}
    assert set(_ipa.aglomerado) - {0} == set(_ipa_ag) and _ipa.groupby("tipo").size().to_dict() == {"ipcf": 33, "ocupacion": 33}, \
        f"EPH ingresos: los aglomerados no son los 32 esperados ({sorted(set(_ipa.aglomerado) ^ set(_ipa_ag) - {0})})"
    assert _ipa.trimestre_ultimo.nunique() == 1 and _ipa.mediana_relativa.between(.3, 3).all(), "EPH ingresos: datos fuera de lo esperado"
    _ipa_tr = _ipa.trimestre_ultimo.iloc[0]
    _ipa_w = _ipa.assign(pesos=_ipa.mediana_relativa * _ipa.mediana_pais_ultimo).pivot(index="aglomerado", columns="tipo")
    ipa_tabla = pd.DataFrame({"aglomerado": _ipa_w.index, "nombre": [_ipa_ag.get(c, ("", "31 aglomerados urbanos"))[1] for c in _ipa_w.index],
                              "provincias": [_ipa_ag.get(c, ("00", ""))[0] for c in _ipa_w.index],
                              **{f"{t}_{k}": _ipa_w[(col, t)].values for t in ("ipcf", "ocupacion") for k, col in
                                 [("pesos", "pesos"), ("pct_pais", "mediana_relativa"), ("casos", "casos"), ("pesos_ultimo_trimestre", "mediana_ultimo")]}})
    for t in ("ipcf", "ocupacion"):
        ipa_tabla[f"{t}_pct_pais"] = ipa_tabla[f"{t}_pct_pais"] * 100
    ipa_tabla = ipa_tabla.sort_values("ipcf_pesos", ascending=False).reset_index(drop=True)
    _ipa_a = ipa_tabla[ipa_tabla.aglomerado > 0]
    def _ipa_ext(t):
        o = _ipa_a.sort_values(f"{t}_pesos")
        return {"max": o.iloc[-1].nombre, "max_v": round(float(o[f"{t}_pesos"].iloc[-1])), "max_pct": r1(o[f"{t}_pct_pais"].iloc[-1]),
                "min": o.iloc[0].nombre, "min_v": round(float(o[f"{t}_pesos"].iloc[0])), "min_pct": r1(o[f"{t}_pct_pais"].iloc[0]),
                "pais": round(float(ipa_tabla.set_index("aglomerado").at[0, f"{t}_pesos"])),
                "veces": r1(o[f"{t}_pesos"].iloc[-1] / o[f"{t}_pesos"].iloc[0])}
    ipa_res = {"trimestre": f"{_eph_ord[int(_ipa_tr[0]) - 1].replace('primero', 'primer').replace('tercero', 'tercer')} trimestre de {_ipa_tr[2:]}",
               "trimestres": EPH_TEN_TXT, "casos_min": int(_ipa_a.ipcf_casos.min()), "casos_min_ocup": int(_ipa_a.ocupacion_casos.min()),
               "ipcf": _ipa_ext("ipcf"), "ocupacion": _ipa_ext("ocupacion")}

# ---------------------------------------------------------------- desocupación por aglomerado (plan de mejora, etapa 4, 27 de octubre de 2026)
# Las tasas que publica el INDEC para los 31 aglomerados de la EPH, del mismo archivo que la desocupación de las capitales: 32 áreas, porque el
# Gran Buenos Aires va en dos partes (CABA y los partidos del conurbano). Cada aglomerado con el promedio de los últimos cuatro trimestres
# (EPH_TRIMS), como las capitales: en los chicos la tasa de un trimestre es poco precisa. El total de los 31 aglomerados, trimestre a trimestre
dso_ag = {**{c: (p, n) for c, (p, n, _) in EPH_CAP.items()}, **EPH_OTROS, 33: ("06", "Partidos del Gran Buenos Aires")}
dso_cod = {**_eph_cod, **{_eph_nom(n): c for c, (_, n) in dso_ag.items()}, "total31aglomeradosurbanos": 0}
dso = pd.read_csv(CRUDO / "indec_eph_aglomerados.csv")
dso["cod"] = dso.aglomerado.map(_eph_nom).map(dso_cod)
dso = dso.dropna(subset=["cod"]).astype({"cod": int})
assert set(dso.cod) == set(dso_ag) | {0}, f"faltan aglomerados en las tasas del mercado de trabajo ({sorted(set(dso_ag) - set(dso.cod))})"
dso_4 = dso[dso.periodo.isin(EPH_TRIMS)]
assert dso_4[dso_4.indicador == "desocupacion"].groupby("cod").size().min() >= 3, "faltan trimestres de algún aglomerado en la desocupación"
dso_p = dso_4.pivot_table(index="cod", columns="indicador", values="valor", aggfunc="mean")
dso_u = dso[(dso.periodo == EPH_TRIMS[-1]) & (dso.indicador == "desocupacion")].set_index("cod").valor
desocupacion_aglomerados = pd.DataFrame({"aglomerado": [0, *sorted(dso_ag)]})
desocupacion_aglomerados["nombre"] = desocupacion_aglomerados.aglomerado.map(lambda c: dso_ag[c][1] if c else "31 aglomerados urbanos")
desocupacion_aglomerados["provincias"] = desocupacion_aglomerados.aglomerado.map(lambda c: dso_ag[c][0] if c else "00")
desocupacion_aglomerados["desocupacion"] = desocupacion_aglomerados.aglomerado.map(dso_p.desocupacion)
desocupacion_aglomerados["desocupacion_ultimo_trimestre"] = desocupacion_aglomerados.aglomerado.map(dso_u)
desocupacion_aglomerados["empleo"] = desocupacion_aglomerados.aglomerado.map(dso_p.empleo)
assert desocupacion_aglomerados.desocupacion.between(0, 30).all() and desocupacion_aglomerados.empleo.between(25, 65).all(), "desocupación fuera de rango"
desocupacion_aglomerados = desocupacion_aglomerados.sort_values("desocupacion", ascending=False).reset_index(drop=True)
dso_s = dso[dso.cod == 0].pivot(index="periodo", columns="indicador", values="valor").sort_index()
assert dso_s.desocupacion.notna().all() and len(dso_s) >= 20, "la serie de desocupación de los 31 aglomerados tiene huecos"
desocupacion_serie = pd.DataFrame({"periodo": [f"{p[-1]}T{p[:4]}" for p in dso_s.index], "desocupacion": dso_s.desocupacion.values,
                                   "empleo": dso_s.empleo.values})
dso_tx = lambda p: f"{_eph_ord[int(p[0]) - 1].replace('primero', 'primer').replace('tercero', 'tercer')} trimestre de {p[2:]}"
dso_a = desocupacion_aglomerados[desocupacion_aglomerados.aglomerado > 0]
dso_ss = desocupacion_serie.set_index("periodo").desocupacion
dso_ult, dso_ant = desocupacion_serie.periodo.iloc[-1], f"{desocupacion_serie.periodo.iloc[-1][0]}T{int(desocupacion_serie.periodo.iloc[-1][2:]) - 1}"
dso_res = {
    "trimestres": EPH_TRIM_TXT, "ultimo": dso_tx(dso_ult), "ini": dso_tx(desocupacion_serie.periodo.iloc[0]),
    "pais": r1(dso_p.desocupacion.loc[0]), "pais_ultimo": r1(dso_ss[dso_ult]), "pais_anio_antes": r1(dso_ss[dso_ant]) if dso_ant in dso_ss else None,
    "max": [dso_a.iloc[0].nombre, r1(dso_a.iloc[0].desocupacion)], "min": [dso_a.iloc[-1].nombre, r1(dso_a.iloc[-1].desocupacion)],
    "pico": [dso_tx(dso_ss.idxmax()), r1(dso_ss.max())], "piso": [dso_tx(dso_ss.idxmin()), r1(dso_ss.min())],
}
agregar(desocupacion_serie.assign(codigo_indec="AGLO", territorio="31 aglomerados urbanos", valor=desocupacion_serie.desocupacion),  # como la pobreza
        "tasa_desocupacion_31_aglomerados", "% de la población económicamente activa", "INDEC, Encuesta Permanente de Hogares")

# ---------------------------------------------------------------- informalidad por aglomerado (14 de noviembre de 2026, fuentes nuevas aprobadas por el autor)
# La parte de los ocupados con un empleo informal, con la condición de formalidad que el INDEC publica en las bases usuarias de la EPH desde el
# cuarto trimestre de 2023 (01_descargar.py, eph_informalidad): la misma de las tasas de empleo formal e informal de su informe. Cada aglomerado
# con los cuatro trimestres juntos (los chicos tienen pocos casos) y el último aparte, y para el total, por categoría ocupacional, sexo y edad.
# Son 32 áreas, como la desocupación. Prefijo de este bloque: inf_
inf = pd.read_csv(CRUDO / "eph_informalidad.csv")
inf_a = inf[inf.dimension == "aglomerado"].assign(aglomerado=lambda x: x.grupo.astype(int))
assert set(inf_a.aglomerado) == set(dso_ag) | {0}, f"la informalidad no trae los 32 aglomerados ({sorted(set(dso_ag) ^ set(inf_a.aglomerado) - {0})})"
assert inf.trimestre_ultimo.nunique() == 1 and inf_a.pct_informal.between(10, 80).all(), "la informalidad salió fuera de lo esperado"
informalidad_aglomerados = pd.DataFrame({
    "aglomerado": inf_a.aglomerado.values, "nombre": inf_a.aglomerado.map(lambda c: dso_ag[c][1] if c else "31 aglomerados urbanos").values,
    "provincias": inf_a.aglomerado.map(lambda c: dso_ag[c][0] if c else "00").values, "informalidad": inf_a.pct_informal.values,
    "informalidad_ultimo_trimestre": inf_a.pct_informal_ultimo.values, "ocupados_encuestados": inf_a.casos.values,
}).sort_values("informalidad", ascending=False).reset_index(drop=True)
INF_ORDEN = {"categoria": ["Asalariados", "Cuenta propia", "Patrones", "Trabajadores familiares sin remuneración"], "sexo": ["Mujeres", "Varones"],
             "edad": ["Hasta 24 años", "25 a 34", "35 a 44", "45 a 54", "55 a 64", "65 y más"]}
inf_g = inf[inf.dimension != "aglomerado"]
assert all(set(inf_g[inf_g.dimension == d].grupo) == set(o) for d, o in INF_ORDEN.items()), "cambiaron los grupos de la informalidad"
informalidad_grupos = pd.DataFrame([{"dimension": d, "grupo": g, "orden": i, **inf_g[(inf_g.dimension == d) & (inf_g.grupo == g)].iloc[0][
    ["pct_informal", "pct_informal_ultimo", "casos"]].rename({"pct_informal": "informalidad", "pct_informal_ultimo": "informalidad_ultimo_trimestre",
                                                              "casos": "ocupados_encuestados"}).to_dict()} for d, o in INF_ORDEN.items() for i, g in enumerate(o)])
inf_tx = lambda p: f"{_eph_ord[int(p[0]) - 1].replace('primero', 'primer').replace('tercero', 'tercer')} trimestre de {p[2:]}"
inf_tt = inf.trimestres.iloc[0].split()
inf_aa = informalidad_aglomerados[informalidad_aglomerados.aglomerado > 0]
inf_p = informalidad_aglomerados.set_index("aglomerado").loc[0]
inf_gv = informalidad_grupos.set_index("grupo").informalidad
inf_res = {
    "trimestres": f"los cuatro trimestres hasta el {_eph_ord[int(inf_tt[-1][0]) - 1]} de {inf_tt[-1][2:]}", "ultimo": inf_tx(inf_tt[-1]),
    "ini": inf_tx(inf_tt[0]), "pais": r1(inf_p.informalidad), "pais_ultimo": r1(inf_p.informalidad_ultimo_trimestre),
    "max": [inf_aa.iloc[0].nombre, r1(inf_aa.iloc[0].informalidad)], "min": [inf_aa.iloc[-1].nombre, r1(inf_aa.iloc[-1].informalidad)],
    "asalariados": r1(inf_gv["Asalariados"]), "cuenta_propia": r1(inf_gv["Cuenta propia"]), "patrones": r1(inf_gv["Patrones"]),
    "mujeres": r1(inf_gv["Mujeres"]), "varones": r1(inf_gv["Varones"]), "jovenes": r1(inf_gv["Hasta 24 años"]), "mayores": r1(inf_gv["65 y más"]),
    "edad_min": [informalidad_grupos[informalidad_grupos.dimension == "edad"].sort_values("informalidad").iloc[0].grupo,
                 r1(informalidad_grupos[informalidad_grupos.dimension == "edad"].informalidad.min())],
    "casos_min": int(inf_aa.ocupados_encuestados.min()),
}
agregar(pd.DataFrame({"codigo_indec": ["AGLO"], "territorio": ["31 aglomerados urbanos"], "periodo": [f"{inf_tt[-1][0]}T{inf_tt[-1][2:]}"],
                      "valor": [inf_p.informalidad_ultimo_trimestre]}),
        "informalidad_ocupados_31_aglomerados", "% de las personas ocupadas", "INDEC, Encuesta Permanente de Hogares, procesamiento propio de las bases")

# ---------------------------------------------------------------- composición del empleo (12 de diciembre de 2026, pedido del autor: cuánto empleo se
# creó, cuánto registrado y cuánto no, y cómo se compone hoy). Dos series de la API de Series de Tiempo (01_descargar.py, FUENTES), total del país:
# - los puestos de trabajo de la Cuenta de Generación del Ingreso del INDEC, trimestral desde 2016, en miles: asalariados registrados, asalariados
#   no registrados y no asalariados (cuentapropistas, patrones y familiares, registrados o no: la cuenta no los separa). Son puestos y no personas:
#   quien tiene dos trabajos cuenta dos veces. Es la única serie oficial del país entero que separa el empleo asalariado no registrado desde 2016
#   (la condición de formalidad de la EPH existe recién desde el cuarto trimestre de 2023, ver la informalidad, arriba)
# - los trabajadores registrados según su modalidad ocupacional principal (Secretaría de Trabajo), mensual desde enero de 2012, en miles de
#   personas: cada persona una sola vez. La serie original, con estacionalidad: por eso las comparaciones son del mismo mes o del mismo trimestre
# Prefijo de este bloque: emc_
emc_p = pd.read_csv(CRUDO / "indec_cgi_puestos.csv", parse_dates=["indice_tiempo"]).rename(columns={
    "total_general_puestos_trabajo": "total", "total_general_puestos_trabajo_asalariado_registrado": "asalariados_registrados",
    "total_general_asalariados_no_reg": "asalariados_no_registrados", "total_general_puestos_trab_no_asal": "no_asalariados"}).dropna()
emc_r = pd.read_csv(CRUDO / "trabajo_registrado_modalidad.csv", parse_dates=["indice_tiempo"]).rename(columns={
    "total_estacionalidad": "total", "asalariados_priv_estacionalidad": "asalariados_privados", "asalariados_pub_estacionalidad": "asalariados_publicos",
    "asalariados_casas_particulares_estacionalidad": "casas_particulares", "independientes_autonomos_estacionalidad": "autonomos",
    "independientes_monotributo_estacionalidad": "monotributo", "independientes_monotributo_social_estacionalidad": "monotributo_social"}).dropna()
EMC_P = ["asalariados_registrados", "asalariados_no_registrados", "no_asalariados"]
EMC_R = ["asalariados_privados", "asalariados_publicos", "casas_particulares", "autonomos", "monotributo", "monotributo_social"]
assert list(emc_p.columns) == ["indice_tiempo", "total", *EMC_P] and list(emc_r.columns) == ["indice_tiempo", "total", *EMC_R], "cambiaron las columnas del empleo"
assert emc_p.indice_tiempo.is_unique and emc_r.indice_tiempo.is_unique and len(emc_p) >= 40 and len(emc_r) >= 170, "las series del empleo vinieron incompletas"
assert emc_p.indice_tiempo.iloc[0] == pd.Timestamp("2016-01-01") and emc_r.indice_tiempo.iloc[0] == pd.Timestamp("2012-01-01"), "cambió el comienzo de las series del empleo"
# las partes suman el total (en las dos series cierra al centésimo de miles) y los totales están en miles: 15 a 30 millones de puestos, 9 a 17 millones de registrados
assert (emc_p[EMC_P].sum(axis=1) - emc_p.total).abs().max() < 1 and (emc_r[EMC_R].sum(axis=1) - emc_r.total).abs().max() < 1, "las partes del empleo no suman el total"
assert emc_p.total.between(15000, 30000).all() and emc_r.total.between(9000, 17000).all(), "el empleo salió fuera de lo esperado (¿cambió la unidad?)"
assert emc_p.indice_tiempo.iloc[-1] >= pd.Timestamp.now().normalize() - pd.DateOffset(months=15), "la serie de puestos de trabajo quedó vieja"
assert emc_r.indice_tiempo.iloc[-1] >= pd.Timestamp.now().normalize() - pd.DateOffset(months=12), "la serie de trabajadores registrados quedó vieja"
emc_p["periodo"] = emc_p.indice_tiempo.dt.quarter.astype(str) + "T" + emc_p.indice_tiempo.dt.year.astype(str)
emc_r["mes"] = emc_r.indice_tiempo.dt.strftime("%Y-%m")
empleo_puestos = emc_p[["periodo", "total", *EMC_P]].round(4).reset_index(drop=True)
for _emc_k in EMC_P:
    empleo_puestos["pct_" + _emc_k] = (empleo_puestos[_emc_k] / empleo_puestos.total * 100).round(4)
empleo_registrado_modalidad = emc_r[["mes", "total", *EMC_R]].round(4).reset_index(drop=True)
# la comparación larga: el último dato contra el mismo trimestre (o mes) del primer año de cada serie, y contra un año antes
emc_pu, emc_ru = emc_p.iloc[-1], emc_r.iloc[-1]
emc_pb = emc_p[emc_p.indice_tiempo == emc_pu.indice_tiempo.replace(year=2016)].iloc[0]
emc_pa = emc_p[emc_p.indice_tiempo == emc_pu.indice_tiempo - pd.DateOffset(years=1)].iloc[0]
emc_rb = emc_r[emc_r.indice_tiempo == emc_ru.indice_tiempo.replace(year=2012)].iloc[0]
emc_ra = emc_r[emc_r.indice_tiempo == emc_ru.indice_tiempo - pd.DateOffset(years=1)].iloc[0]
emc_rmax = emc_r.loc[emc_r.total.idxmax()]
emc_mes = lambda t: f"{MES[t.month - 1]} de {t.year}"
emc_d = emc_pu[["total", *EMC_P]] - emc_pb[["total", *EMC_P]]
resumen_empleo_composicion = {
    # puestos de trabajo (INDEC)
    "p_desde": 2016, "p_hasta": int(emc_pu.indice_tiempo.year), "p_ult": dso_tx(emc_pu.periodo), "p_base": dso_tx(emc_pb.periodo),
    "p_total": r1(emc_pu.total), "p_total_base": r1(emc_pb.total), "p_total_anio_antes": r1(emc_pa.total),
    **{f"p_{k}": r1(emc_pu[k]) for k in EMC_P}, **{f"p_{k}_base": r1(emc_pb[k]) for k in EMC_P},
    **{f"p_pct_{k}": r1(emc_pu[k] / emc_pu.total * 100) for k in EMC_P}, **{f"p_pct_{k}_base": r1(emc_pb[k] / emc_pb.total * 100) for k in EMC_P},
    "p_dif_total": r1(emc_d.total), **{f"p_dif_{k}": r1(emc_d[k]) for k in EMC_P},
    # qué parte de los puestos nuevos fue de cada tipo (solo si el total creció)
    **({f"p_parte_{k}": r1(emc_d[k] / emc_d.total * 100) for k in EMC_P} if emc_d.total > 0 else {}),
    # trabajadores registrados (Secretaría de Trabajo)
    "r_desde": 2012, "r_hasta": int(emc_ru.indice_tiempo.year), "r_mes": emc_mes(emc_ru.indice_tiempo), "r_mes_cod": emc_ru.mes,
    "r_base": emc_mes(emc_rb.indice_tiempo), "r_anio_antes": emc_mes(emc_ra.indice_tiempo),
    "r_total": r1(emc_ru.total), "r_total_base": r1(emc_rb.total), "r_total_anio_antes": r1(emc_ra.total),
    **{f"r_{k}": r1(emc_ru[k]) for k in EMC_R}, **{f"r_{k}_base": r1(emc_rb[k]) for k in EMC_R},
    **{f"r_pct_{k}": r1(emc_ru[k] / emc_ru.total * 100) for k in EMC_R},
    "r_max": r1(emc_rmax.total), "r_max_mes": emc_mes(emc_rmax.indice_tiempo), "r_max_mes_cod": emc_rmax.mes,
}
agregar(emc_r.assign(codigo_indec="00", territorio="Argentina", periodo=emc_r.mes, valor=emc_r.total),
        "trabajadores_registrados", "miles", "Secretaría de Trabajo, trabajadores registrados según modalidad ocupacional principal, API Series de Tiempo")
agregar(emc_p.assign(codigo_indec="00", territorio="Argentina", valor=emc_p.asalariados_no_registrados),
        "puestos_asalariados_no_registrados", "miles de puestos de trabajo", "INDEC, Cuenta de Generación del Ingreso, API Series de Tiempo")

# ---------------------------------------------------------------- matrimonios y divorcios (23 de diciembre de 2026, pedido del autor: "con todos los
# datos de divorcio, lo subas como una parte de sección [...] todos los datos por provincia, evolución y demás"). No hay un total nacional de
# divorcios: la DEIS no los publica. Lo que hay son registros de cada provincia, y cuentan dos cosas distintas, que nunca se suman ni se ponen en
# una misma lista: el Registro Civil, las inscripciones (el divorcio se anota en el acta del matrimonio), y la Justicia, las causas que entran.
# - CABA (IDECBA, desde 1987) y Buenos Aires (catálogo de datos de la provincia, desde 2020, y los matrimonios desde 1996) salen de datos/crudo/
# - lo de las demás, y los años viejos de Buenos Aires, de datos/manual/divorcios/provincias.csv: cada cifra con su dirección, transcripta a mano
# - el estado conyugal, los separados por aglomerado y los hijos de padres separados, de las bases de la EPH (scripts/eph_conyugal.py)
# Qué entra en los gráficos y qué queda solo en la tabla: docs/roadmap/DIVORCIOS.md. Prefijo de este bloque: dvc_
DVC = RAIZ / "datos" / "manual" / "divorcios"
dvc_hoy = pd.Timestamp.now()
# un año entra completo desde abril del siguiente: el catálogo bonaerense publica el año en curso con lo que va
DVC_COMPLETO = dvc_hoy.year - 1 if dvc_hoy.month >= 4 else dvc_hoy.year - 2
dvc_c = pd.read_excel(CRUDO / "idecba_divorcios_matrimonios.xlsx", sheet_name="DivMat", header=None)
dvc_c = dvc_c[pd.to_numeric(dvc_c[0], errors="coerce").between(1987, 2100)].iloc[:, :3].astype(int).set_axis(["anio", "divorcios", "matrimonios"], axis=1)
assert dvc_c.anio.tolist() == list(range(1987, int(dvc_c.anio.max()) + 1)) and len(dvc_c) >= 39, "la serie de divorcios de CABA vino incompleta"
assert dvc_c.divorcios.between(2500, 20000).all() and dvc_c.matrimonios.between(3000, 30000).all(), "los divorcios de CABA salieron fuera de lo esperado"
dvc_p = pd.read_csv(CRUDO / "pba_divorcios.csv", sep=";").set_axis(["anio", "divorcios"], axis=1)
dvc_pm = pd.concat([pd.read_csv(CRUDO / "pba_matrimonios_1996_2019.csv").groupby("anio").cantidad.sum(),
                    pd.read_csv(CRUDO / "pba_matrimonios.csv", sep=";").groupby("anio").total_matrimonios.sum()]).rename("matrimonios")
assert dvc_pm.index.is_unique and dvc_pm.index.min() == 1996 and dvc_p.anio.min() == 2020, "cambiaron los años de los datos de Buenos Aires"
# 2018 está incompleto en la fuente (21.346 matrimonios, contra 50.775 en 2017 y 43.334 en 2019): va sin dato
DVC_SIN_2018 = bool(dvc_pm[2018] < 25000)  # si la fuente lo completa, el año entra y la nota deja de decirlo
if DVC_SIN_2018:
    dvc_pm[2018] = np.nan
# el nombre del archivo bonaerense dice hasta qué mes llega ("2020-112026": noviembre de 2026): si el catálogo no se actualizó, ese año no entra
dvc_mes = re.search(r"-(\d{2})(20\d{2})\.csv$", pd.read_csv(CRUDO / "_registro.csv", dtype=str).set_index("archivo").url["pba_divorcios.csv"])
DVC_PBA_FIN = min(DVC_COMPLETO, int(dvc_mes[2]) - 1) if dvc_mes and int(dvc_mes[1]) < 12 else DVC_COMPLETO
dvc_p = dvc_p[dvc_p.anio <= DVC_PBA_FIN]
dvc_f = pd.read_csv(DVC / "provincias.csv", dtype={"codigo_indec": str}, keep_default_na=False)
assert set(dvc_f.organismo) == {"Registro Civil", "Justicia"} and set(dvc_f.tipo_de_fuente) == {"oficial", "prensa"} and set(dvc_f.cotejado) <= {"sí", "no"}
assert dvc_f.direccion.str.startswith("http").all(), "una cifra de divorcios sin su dirección"
dvc_pv = dvc_f[(dvc_f.codigo_indec == "06") & (dvc_f.organismo == "Registro Civil")][["anio", "divorcios"]]
assert dvc_pv.anio.max() < dvc_p.anio.min(), "los años viejos de Buenos Aires pisan a los del catálogo"
dvc_pb = dvc_pm.rename_axis("anio").reset_index().query("anio <= @DVC_PBA_FIN").merge(
    pd.concat([dvc_pv.assign(fuente_divorcios="prensa"), dvc_p.assign(fuente_divorcios="oficial")]), on="anio", how="left")
divorcios_matrimonios = pd.concat([dvc_c.assign(codigo_indec="02", territorio="CABA", fuente_divorcios="oficial"),
                                   dvc_pb.assign(codigo_indec="06", territorio="Buenos Aires")], ignore_index=True)
divorcios_matrimonios["divorcios_cada_100_matrimonios"] = (divorcios_matrimonios.divorcios / divorcios_matrimonios.matrimonios * 100).round(4)
divorcios_matrimonios = divorcios_matrimonios[["codigo_indec", "territorio", "anio", "matrimonios", "divorcios", "divorcios_cada_100_matrimonios", "fuente_divorcios"]]
divorcios_matrimonios["fuente_divorcios"] = divorcios_matrimonios.fuente_divorcios.fillna("")
for _dvc_k in ["matrimonios", "divorcios"]:
    divorcios_matrimonios[_dvc_k] = divorcios_matrimonios[_dvc_k].astype("Int64")

# todas las cifras, de las 24 que tienen alguna. "comparable" es lo que entra en los gráficos y en los textos: fuente oficial, cotejada, toda
# la provincia, el año completo, y que cuente divorcios y nada más. Santa Fe 2025 queda afuera: ese año subieron 29% todas las causas de
# familia del cuadro, señal de que cambió lo que se cuenta
dvc_ofi = pd.concat([
    dvc_c.assign(codigo_indec="02", territorio="CABA", direccion="https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2024/12/DivMat.xlsx"),
    dvc_p.assign(codigo_indec="06", territorio="Buenos Aires", direccion="https://catalogo.datos.gba.gob.ar/dataset/matrimonios")])
dvc_ofi = dvc_ofi.assign(periodo="año completo", organismo="Registro Civil", que_cuenta="inscripciones en el Registro Civil", alcance="toda la provincia",
                         tipo_de_fuente="oficial", cotejado="sí", nota="")
divorcios_provincias = pd.concat([dvc_ofi[list(dvc_f.columns)], dvc_f], ignore_index=True)
DVC_CUENTA = {"Registro Civil": {"inscripciones en el Registro Civil"}, "Justicia": {"causas ingresadas", "trámites"}}
DVC_NO_COMPARABLE = {("82", 2025)}
DVC_ENTERA = ("toda la provincia", "toda la ciudad")
divorcios_provincias["comparable"] = [
    "sí" if (r.tipo_de_fuente, r.cotejado, r.alcance, r.periodo) == ("oficial", "sí", "toda la provincia", "año completo")
    and r.que_cuenta in DVC_CUENTA[r.organismo] and (r.codigo_indec, r.anio) not in DVC_NO_COMPARABLE else "no" for r in divorcios_provincias.itertuples()]
divorcios_provincias.loc[divorcios_provincias.codigo_indec == "02", "alcance"] = divorcios_provincias.alcance.replace("toda la provincia", "toda la ciudad")
dvc_ok = divorcios_provincias[divorcios_provincias.comparable == "sí"]
assert not dvc_ok.duplicated(["codigo_indec", "organismo", "anio"]).any(), "dos cifras comparables de divorcios para la misma provincia, organismo y año"
# cada mil habitantes, con la población del INDEC del mismo año (desde 2022, el comienzo de las proyecciones base Censo 2022)
divorcios_provincias["cada_1000_habitantes"] = [
    round(r.divorcios / POB_POR_ANIO[(r.codigo_indec, r.anio)] * 1000, 4) if r.comparable == "sí" and (r.codigo_indec, r.anio) in POB_POR_ANIO else np.nan
    for r in divorcios_provincias.itertuples()]
assert divorcios_provincias.cada_1000_habitantes.dropna().between(.5, 4).all(), "la tasa de divorcios salió fuera de lo esperado"
divorcios_provincias = divorcios_provincias.sort_values(["codigo_indec", "organismo", "anio", "periodo"], kind="stable")[
    ["codigo_indec", "territorio", "anio", "periodo", "organismo", "que_cuenta", "alcance", "divorcios", "cada_1000_habitantes", "comparable",
     "tipo_de_fuente", "cotejado", "direccion", "nota"]].reset_index(drop=True)
# la última cifra comparable de cada provincia y organismo: las dos listas del gráfico
dvc_u = divorcios_provincias[divorcios_provincias.cada_1000_habitantes.notna()].sort_values("anio").groupby(["organismo", "codigo_indec"]).tail(1)
dvc_u = dvc_u.sort_values("cada_1000_habitantes", ascending=False)

# las 24: qué se encontró en cada organismo y la última cifra, con su año. Se prefiere la de toda la provincia, de un año
# terminado y completo, y entre esas la más nueva. Donde las cifras del organismo se contradicen no va ninguna
dvc_q = pd.read_csv(DVC / "quien_registra.csv", dtype={"codigo_indec": str}, keep_default_na=False)
assert sorted(dvc_q.codigo_indec) == sorted(POB), "la tabla de quién registra los divorcios no tiene las 24"
def dvc_ultima(cod, org):
    d = divorcios_provincias[(divorcios_provincias.codigo_indec == cod) & (divorcios_provincias.organismo == org)]
    if d.empty:
        return {}
    d = d[[(cod, a) not in DVC_NO_COMPARABLE for a in d.anio]]
    orden = [(r.alcance in DVC_ENTERA, r.anio <= DVC_COMPLETO, r.periodo == "año completo", r.anio, r.que_cuenta != "resoluciones definitivas") for r in d.itertuples()]
    r = d.iloc[max(range(len(d)), key=lambda i: orden[i])]
    return {"anio": int(r.anio), "divorcios": int(r.divorcios), "alcance": r.alcance if r.alcance not in DVC_ENTERA else r.periodo, "fuente": r.tipo_de_fuente}
dvc_filas = []
for r in dvc_q.itertuples():
    dvc_x = {k: dvc_ultima(r.codigo_indec, o) for k, o in (("registro_civil", "Registro Civil"), ("justicia", "Justicia"))}
    if r.registro_civil == "cifras que se contradicen":
        dvc_x["registro_civil"] = {}
    dvc_filas.append({"codigo_indec": r.codigo_indec, "territorio": r.territorio, **{c: v for k in dvc_x for c, v in (
        (k, getattr(r, k)), (f"{k}_anio", dvc_x[k].get("anio")), (f"{k}_divorcios", dvc_x[k].get("divorcios")), (f"{k}_periodo", dvc_x[k].get("alcance", "")),
        (f"{k}_fuente", dvc_x[k].get("fuente", "")))}})
    for k in dvc_x:  # lo que dice la tabla de quién registra y las cifras tienen que ir juntos
        assert bool(dvc_x[k]) == (getattr(r, k) not in ("no encontramos", "dice que no lleva la cuenta", "solo un porcentaje", "solo un número aproximado", "cifras que se contradicen")), \
            f"divorcios: {r.territorio}, {k}: «{getattr(r, k)}» no va con las cifras"
divorcios_jurisdicciones = pd.DataFrame(dvc_filas)
for _dvc_k in [c for c in divorcios_jurisdicciones.columns if c.endswith(("_anio", "_divorcios"))]:
    divorcios_jurisdicciones[_dvc_k] = divorcios_jurisdicciones[_dvc_k].astype("Int64")

# cuánto duraron los matrimonios que se disolvieron, CABA (IDECBA, transcripto de sus informes)
DVC_DUR = ["hasta 4 años", "5 a 9 años", "10 a 19 años", "20 años o más"]
divorcios_duracion = pd.read_csv(DVC / "caba_duracion.csv")
assert (divorcios_duracion.groupby("anio").duracion.apply(list).map(lambda x: x == DVC_DUR)).all() and \
    (divorcios_duracion.groupby("anio").pct.sum() - 100).abs().max() < .21, "la duración de los matrimonios no suma 100"
dvc_d = divorcios_duracion.pivot(index="anio", columns="duracion", values="pct")

# la EPH: el estado conyugal de cada segundo trimestre (el de 2020 se relevó en pandemia y no se compara), los aglomerados y los hijos
dvc_e = pd.concat([pd.read_csv(DVC / "eph_historia.csv"), pd.read_csv(CRUDO / "eph_estado_conyugal.csv")], ignore_index=True)
DVC_EST = ["casados", "conviven", "separados", "viudos", "solteros"]
dvc_t = dvc_e[(dvc_e.dimension == "trimestre") & dvc_e.periodo.str.startswith("2T")].drop_duplicates(["grupo", "periodo", "estado"], keep="last")
dvc_t = dvc_t.assign(anio=dvc_t.periodo.str[2:].astype(int))
dvc_t = dvc_t[dvc_t.anio != 2020]
estado_conyugal_serie = dvc_t.pivot(index=["grupo", "anio"], columns="estado", values="pct")[DVC_EST].reset_index().rename(columns={"grupo": "edad"})
estado_conyugal_serie = estado_conyugal_serie.merge(dvc_t.pivot(index=["grupo", "anio"], columns="estado", values="margen")[DVC_EST].add_prefix("margen_"),
                                                    left_on=["edad", "anio"], right_index=True)
assert (estado_conyugal_serie[DVC_EST].sum(axis=1) - 100).abs().max() < .2 and set(estado_conyugal_serie.edad) == {"14 o más", "40 a 49"}
assert all(g.anio.tolist() == [a for a in range(2016, g.anio.max() + 1) if a != 2020] for _, g in estado_conyugal_serie.groupby("edad")), "falta un segundo trimestre del estado conyugal"
dvc_ag = dvc_e[dvc_e.dimension == "aglomerado"].assign(aglomerado=lambda x: x.grupo.astype(int))
dvc_ap = dvc_ag[dvc_ag.periodo != "2T2016 2T2017 2T2018"].periodo.unique()
assert len(dvc_ap) == 1 and set(dvc_ag.aglomerado) == set(dso_ag) | {0}, "el estado conyugal no trae los 32 aglomerados"
dvc_av = {(k, est): g.set_index("aglomerado") for (k, est), g in dvc_ag.assign(k=np.where(dvc_ag.periodo == dvc_ap[0], "hoy", "antes")).groupby(["k", "estado"])}
estado_conyugal_aglomerados = pd.DataFrame([{
    "aglomerado": c, "nombre": dso_ag[c][1] if c else "31 aglomerados urbanos", "provincias": dso_ag[c][0] if c else "00",
    "separados": dvc_av["hoy", "separados"].pct[c], "margen_separados": dvc_av["hoy", "separados"].margen[c],
    "casados": dvc_av["hoy", "casados"].pct[c], "margen_casados": dvc_av["hoy", "casados"].margen[c],
    "casados_2016_2018": dvc_av["antes", "casados"].pct[c], "margen_casados_2016_2018": dvc_av["antes", "casados"].margen[c],
    "encuestados": int(dvc_av["hoy", "casados"].casos[c])} for c in [0, *dso_ag]]).sort_values("separados", ascending=False).reset_index(drop=True)
dvc_h = {k: g.set_index("grupo") for k, g in dvc_e[dvc_e.dimension == "hijos"].assign(k=lambda x: np.where(x.periodo.str.startswith("2T2016"), "antes", "hoy")).groupby("k")}
DVC_EDAD = ["0 a 17", "0 a 5", "6 a 12", "13 a 17"]
hijos_padres_separados = pd.DataFrame([{
    "edad": e, "con_la_madre": dvc_h["hoy"].pct[e], "con_el_padre": round(100 - dvc_h["hoy"].pct[e], 4), "margen": dvc_h["hoy"].margen[e],
    "con_la_madre_2016_2019": dvc_h["antes"].pct[e], "margen_2016_2019": dvc_h["antes"].margen[e], "miles_de_chicos": round(float(dvc_h["hoy"].miles[e]) / dvc_h["hoy"].pct[e] * 100, 1),
    "encuestados": int(dvc_h["hoy"].casos[e])} for e in DVC_EDAD])

dvc_cu, dvc_pu = dvc_c.iloc[-1], dvc_pb.dropna(subset=["divorcios"]).iloc[-1]
dvc_cr, dvc_c0 = dvc_c.loc[dvc_c.divorcios.idxmax()], dvc_c[dvc_c.anio == 2000].iloc[0]
dvc_cx = dvc_c[dvc_c.anio >= 2000]
dvc_cx = dvc_cx.loc[dvc_cx.divorcios.idxmax()]
dvc_px = dvc_p.loc[dvc_p.divorcios.idxmax()]
dvc_es = estado_conyugal_serie.set_index(["edad", "anio"])
dvc_ea = int(estado_conyugal_serie.anio.max())
dvc_ga = estado_conyugal_aglomerados[estado_conyugal_aglomerados.aglomerado > 0]
dvc_g0 = estado_conyugal_aglomerados.set_index("aglomerado").loc[0]
dvc_tt = dvc_ap[0].split()
dvc_sx = dvc_e[(dvc_e.dimension == "sexo")].set_index("grupo")
dvc_baja = lambda antes, ma, hoy, mh: abs(antes - hoy) > (ma ** 2 + mh ** 2) ** .5  # la diferencia supera el margen de error de las dos
dvc_ser = [g for (o, _), g in divorcios_provincias[(divorcios_provincias.organismo == "Justicia") & (divorcios_provincias.comparable == "sí")].groupby(["organismo", "codigo_indec"]) if len(g) >= 3]
resumen_divorcios = {
    "caba": {"ini": int(dvc_c.anio.iloc[0]), "anio": int(dvc_cu.anio), "div": int(dvc_cu.divorcios), "mat": int(dvc_cu.matrimonios), "cada100": r1(dvc_cu.divorcios / dvc_cu.matrimonios * 100),
             "base": 2000, "div_base": int(dvc_c0.divorcios), "mat_base": int(dvc_c0.matrimonios), "cada100_base": r1(dvc_c0.divorcios / dvc_c0.matrimonios * 100),
             "record": [int(dvc_cr.anio), int(dvc_cr.divorcios)], "pico": [int(dvc_cx.anio), int(dvc_cx.divorcios)]},
    "pba": {"ini": int(dvc_pb.anio.iloc[0]), "ini_div": int(dvc_p.anio.min()), "anio": int(dvc_pu.anio), "div": int(dvc_pu.divorcios), "mat": int(dvc_pu.matrimonios),
            "cada100": r1(dvc_pu.divorcios / dvc_pu.matrimonios * 100), "mat_ini": int(dvc_pb.matrimonios.iloc[0]), "pico": [int(dvc_px.anio), int(dvc_px.divorcios)],
            "sin_2018": DVC_SIN_2018, "prensa": [int(dvc_pv.anio.min()), int(dvc_pv.anio.max())], "prensa_media": int(round(float(dvc_pv.divorcios.mean()), -2))},
    "tasas": {k: [[r.territorio, int(r.anio), r1(r.cada_1000_habitantes), int(r.divorcios)] for r in dvc_u[dvc_u.organismo == o].itertuples()]
              for k, o in (("registro", "Registro Civil"), ("justicia", "Justicia"))},
    "tasas_ini": int(dvc_u.anio.min()), "tasas_fin": int(dvc_u.anio.max()),
    "sin_cifra": divorcios_jurisdicciones[divorcios_jurisdicciones.registro_civil_divorcios.isna() & divorcios_jurisdicciones.justicia_divorcios.isna()].territorio.tolist(),
    "con_oficial": int(dvc_u.codigo_indec.nunique()),
    "series": [[g.territorio.iloc[0], int(g.anio.iloc[0]), int(g.divorcios.iloc[0]), int(g.anio.iloc[-1]), int(g.divorcios.iloc[-1]),
                int(g.anio[g.divorcios.idxmax()]), int(g.divorcios.max())] for g in dvc_ser],
    "series_ini": min(int(g.anio.iloc[0]) for g in dvc_ser), "series_fin": max(int(g.anio.iloc[-1]) for g in dvc_ser),
    "duracion": {"ini": int(dvc_d.index.min()), "anio": int(dvc_d.index.max()), "largos": r1(dvc_d["20 años o más"].iloc[-1]), "largos_ini": r1(dvc_d["20 años o más"].iloc[0]), "previo": int(dvc_d.index[-2]),
                 "largos_mujeres": r1(divorcios_duracion[(divorcios_duracion.anio == dvc_d.index.max()) & (divorcios_duracion.duracion == DVC_DUR[-1])].pct_mujeres.iloc[0]),
                 "cortos": r1(dvc_d["hasta 4 años"].iloc[-1]), "menos_de_10": r1(dvc_d["hasta 4 años"].iloc[-1] + dvc_d["5 a 9 años"].iloc[-1]),
                 "faltan": [a for a in range(int(dvc_d.index.min()), int(dvc_d.index.max())) if a not in dvc_d.index]},
    "eph": {"ini": 2016, "anio": dvc_ea, "base": dso_tx("2T2016"), "ult": dso_tx(f"2T{dvc_ea}"),
            **{k: {e: [r1(dvc_es.loc[(ed, 2016), e]), r1(dvc_es.loc[(ed, dvc_ea), e])] for e in DVC_EST} for k, ed in (("todos", "14 o más"), ("e40", "40 a 49"))},
            "sep_supera": {k: bool(dvc_baja(*[float(dvc_es.loc[(ed, a), c]) for a in (2016, dvc_ea) for c in ("separados", "margen_separados")])) for k, ed in (("todos", "14 o más"), ("e40", "40 a 49"))},
            "margen_max": r1(estado_conyugal_serie[estado_conyugal_serie.edad == "40 a 49"][["margen_" + e for e in DVC_EST]].max().max())},
    "aglomerados": {"trimestres": f"los cuatro trimestres hasta el {_eph_ord[int(dvc_tt[-1][0]) - 1]} de {dvc_tt[-1][2:]}", "pais": r1(dvc_g0.separados), "margen": r1(dvc_g0.margen_separados),
                    "miles": r1(dvc_av["hoy", "separados"].miles[0]), "mujeres": r1(dvc_sx.pct["mujeres"]), "varones": r1(dvc_sx.pct["varones"]),
                    "mas": [[r.nombre, r1(r.separados)] for r in dvc_ga.head(3).itertuples()], "menos": [[r.nombre, r1(r.separados)] for r in dvc_ga.tail(3).iloc[::-1].itertuples()],
                    "margen_min": r1(dvc_ga.margen_separados.min()), "margen_max": r1(dvc_ga.margen_separados.max()), "casos_min": int(dvc_ga.encuestados.min()),
                    "margen_cas_min": r1(dvc_ga.margen_casados.min()), "margen_cas_max": r1(dvc_ga.margen_casados.max()),
                    "casados": [r1(dvc_g0.casados_2016_2018), r1(dvc_g0.casados)], "bajan": int((dvc_ga.casados < dvc_ga.casados_2016_2018).sum()), "total": len(dvc_ga),
                    "bajan_seguro": int(sum(r.casados < r.casados_2016_2018 and dvc_baja(r.casados_2016_2018, r.margen_casados_2016_2018, r.casados, r.margen_casados) for r in dvc_ga.itertuples()))},
    "hijos": {"madre": r1(dvc_h["hoy"].pct["0 a 17"]), "padre": r1(100 - dvc_h["hoy"].pct["0 a 17"]), "margen": r1(dvc_h["hoy"].margen["0 a 17"]), "miles": r1(hijos_padres_separados.miles_de_chicos.iloc[0]),
              "antes": r1(dvc_h["antes"].pct["0 a 17"]), "margen_antes": r1(dvc_h["antes"].margen["0 a 17"]), "supera": bool(dvc_baja(*[float(dvc_h[k][c]["0 a 17"]) for k in ("antes", "hoy") for c in ("pct", "margen")])),
              "chicos": r1(dvc_h["hoy"].pct["0 a 5"]), "grandes": r1(dvc_h["hoy"].pct["13 a 17"]), "margen_chicos": r1(dvc_h["hoy"].margen["0 a 5"])},
}
DVC_IDECBA, DVC_PBA = "Instituto de Estadística y Censos de CABA (IDECBA)", "Registro de las Personas de la provincia de Buenos Aires, Datos Abiertos"
agregar(divorcios_matrimonios.dropna(subset=["matrimonios"]).assign(periodo=lambda x: x.anio, valor=lambda x: x.matrimonios.astype(float))[lambda x: x.codigo_indec == "02"],
        "matrimonios_inscriptos", "matrimonios", DVC_IDECBA)
agregar(divorcios_matrimonios.dropna(subset=["matrimonios"]).assign(periodo=lambda x: x.anio, valor=lambda x: x.matrimonios.astype(float))[lambda x: x.codigo_indec == "06"],
        "matrimonios_inscriptos", "matrimonios", DVC_PBA)
for _dvc_o, _dvc_v, _dvc_n in (("Registro Civil", "divorcios_inscriptos_registro_civil", "Registros civiles"), ("Justicia", "divorcios_causas_judiciales", "Poderes judiciales")):
    dvc_l = divorcios_provincias[(divorcios_provincias.organismo == _dvc_o) & (divorcios_provincias.comparable == "sí")].assign(periodo=lambda x: x.anio)
    agregar(dvc_l.assign(valor=dvc_l.divorcios.astype(float)), _dvc_v, "divorcios" if _dvc_o == "Registro Civil" else "causas judiciales", f"{_dvc_n} de cada provincia")
    agregar(dvc_l.dropna(subset=["cada_1000_habitantes"]).assign(valor=lambda x: x.cada_1000_habitantes), f"{_dvc_v}_cada_1000_hab",
            "divorcios cada 1.000 habitantes" if _dvc_o == "Registro Civil" else "causas judiciales cada 1.000 habitantes", f"{_dvc_n} de cada provincia, e INDEC, proyecciones de población")
for _dvc_k in ("casados", "conviven", "separados"):
    agregar(estado_conyugal_serie[estado_conyugal_serie.edad == "14 o más"].assign(codigo_indec="AGLO", territorio="31 aglomerados urbanos", periodo=lambda x: "2T" + x.anio.astype(str), valor=lambda x: x[_dvc_k]),
            f"estado_conyugal_{_dvc_k}_31_aglomerados", "% de las personas de 14 años o más", "INDEC, Encuesta Permanente de Hogares, procesamiento propio de las bases")

# ---------------------------------------------------------------- pobreza por región y por aglomerado (plan de mejora, etapa 4, 27 de octubre de 2026)
# El mismo cuadro del INDEC que la pobreza de las capitales: las seis regiones de la EPH y los 31 aglomerados (32 áreas, como la desocupación),
# del último semestre, con el coeficiente de variación que publica el INDEC (pide leer con cuidado de 16% a 25% y no confiar en más de 25%)
PZA_REG = {"granbuenosaires": ("gba", "Gran Buenos Aires"), "noroeste": ("noroeste", "Noroeste"), "noreste": ("noreste", "Noreste"),
           "cuyo": ("cuyo", "Cuyo"), "pampeana": ("pampeana", "Pampeana"), "patagonia": ("patagonia", "Patagonia")}
pza = pd.read_csv(CRUDO / "indec_pobreza_aglomerados.csv")
pza["n"] = pza.aglomerado.map(_eph_nom)
pza_cod = {**dso_cod, **{_eph_nom(n): c for c, (_, n) in EPH_OTROS.items()}}
pza_r = pza[pza.n.isin(PZA_REG)]
pza_a = pza[pza.n.map(pza_cod).notna()].assign(cod=lambda x: x.n.map(pza_cod).astype(int))
assert len(pza_r) == 6 and set(pza_a.cod) == set(dso_ag) | {0} and pza.semestre.nunique() == 1, "faltan regiones o aglomerados en la pobreza del INDEC"
pobreza_aglomerados = pd.concat([
    pd.DataFrame({"tipo": "total", "clave": "total", "nombre": "31 aglomerados urbanos", "provincias": "00"}, index=[0]).assign(
        **pza_a[pza_a.cod == 0][["pobreza", "cv_pobreza", "indigencia", "cv_indigencia"]].iloc[0].to_dict()),
    pd.DataFrame({"tipo": "region", "clave": pza_r.n.map(lambda n: PZA_REG[n][0]), "nombre": pza_r.n.map(lambda n: PZA_REG[n][1]), "provincias": "",
                  **{k: pza_r[k] for k in ["pobreza", "cv_pobreza", "indigencia", "cv_indigencia"]}}),
    pd.DataFrame({"tipo": "aglomerado", "clave": pza_a[pza_a.cod > 0].cod.map(lambda c: f"a{c}"), "nombre": pza_a[pza_a.cod > 0].cod.map(lambda c: dso_ag[c][1]),
                  "provincias": pza_a[pza_a.cod > 0].cod.map(lambda c: dso_ag[c][0]),
                  **{k: pza_a[pza_a.cod > 0][k] for k in ["pobreza", "cv_pobreza", "indigencia", "cv_indigencia"]}}),
], ignore_index=True)
assert pobreza_aglomerados.pobreza.between(3, 80).all() and len(pobreza_aglomerados) == 39, "pobreza por aglomerado fuera de lo esperado"
pza_o = lambda t: pobreza_aglomerados[pobreza_aglomerados.tipo == t].sort_values("pobreza")
pza_res = {
    "semestre": EPH_SEM_TXT, "pais": r1(pobreza_aglomerados.pobreza.iloc[0]),
    "reg_max": [pza_o("region").iloc[-1].nombre, r1(pza_o("region").iloc[-1].pobreza)], "reg_min": [pza_o("region").iloc[0].nombre, r1(pza_o("region").iloc[0].pobreza)],
    "ag_max": [pza_o("aglomerado").iloc[-1].nombre, r1(pza_o("aglomerado").iloc[-1].pobreza)],
    "ag_min": [pza_o("aglomerado").iloc[0].nombre, r1(pza_o("aglomerado").iloc[0].pobreza)],
    "cuidado": pza_o("aglomerado")[pza_o("aglomerado").cv_pobreza.between(16, 25)].nombre.tolist(),
    "no_confiable": pza_o("aglomerado")[pza_o("aglomerado").cv_pobreza > 25].nombre.tolist(),
}
# La pobreza de cada provincia (31 de octubre de 2026, pedido del autor: "agregá el dato de pobreza de las provincias", con el método que
# eligió: juntar sus ciudades). El INDEC no la publica: es un cálculo propio con los aglomerados de la EPH de cada provincia, cada uno
# pesado por las personas que representa en la encuesta (eph_poblacion_aglomerados.csv, de 01). Mide solo esas ciudades, no el resto de la
# provincia. San Nicolás-Villa Constitución, que abarca Buenos Aires y Santa Fe, no entra en ninguna. El coeficiente de variación de la
# provincia no se puede calcular con estos datos: se guarda el más alto de sus aglomerados, como advertencia
_pzp_w = pd.read_csv(CRUDO / "eph_poblacion_aglomerados.csv").set_index("aglomerado")
_pzp = pobreza_aglomerados[(pobreza_aglomerados.tipo == "aglomerado") & ~pobreza_aglomerados.provincias.str.contains(",")].copy()
_pzp["personas"] = _pzp.clave.str[1:].astype(int).map(_pzp_w.personas)
assert _pzp.personas.notna().all(), "pobreza por provincia: falta la población de algún aglomerado"
pobreza_provincias = pd.DataFrame([{
    "codigo_indec": c, "territorio": CORTO[c],
    "pobreza": (g.pobreza * g.personas).sum() / g.personas.sum(), "indigencia": (g.indigencia * g.personas).sum() / g.personas.sum(),
    "aglomerados": ", ".join(g.sort_values("personas", ascending=False).nombre), "n_aglomerados": len(g),
    "personas_aglomerados": int(g.personas.sum()), "cv_pobreza_max": g.cv_pobreza.max()} for c, g in _pzp.groupby("provincias")])
assert set(pobreza_provincias.codigo_indec) == set(POB), "pobreza por provincia: faltan provincias"
_pzp_o = pobreza_provincias.sort_values("pobreza")
pza_res.update({
    "prov_max": [_pzp_o.iloc[-1].territorio, r1(_pzp_o.iloc[-1].pobreza)], "prov_max2": [_pzp_o.iloc[-2].territorio, r1(_pzp_o.iloc[-2].pobreza)],
    "prov_min": [_pzp_o.iloc[0].territorio, r1(_pzp_o.iloc[0].pobreza)],
    "prov_varias": [[r.territorio, int(r.n_aglomerados)] for r in pobreza_provincias.itertuples() if r.n_aglomerados > 1],
    "prov_cuidado": pobreza_provincias[pobreza_provincias.cv_pobreza_max > 16].territorio.tolist(),
})
agregar(pobreza_provincias.assign(periodo=_eph_sem, valor=pobreza_provincias.pobreza), "pobreza_aglomerados_de_la_provincia", "% de la población",
        "INDEC, Encuesta Permanente de Hogares (cálculo propio con los aglomerados de cada provincia)")
# las regiones y los aglomerados no son jurisdicciones: van solo en su tabla, como los ingresos por aglomerado (el total ya está en la serie
# de la pobreza)

# ---------------------------------------------------------------- series por provincia para animar los cruces
# Una fila por provincia, anio e indicador, desde 2000. Se carga aparte, solo cuando alguien pide ver la evolucion.
hp = snic_prov[snic_prov.codigo_delito_snic_nombre == "Hurtos"].copy()
hp["pob"] = hp.cantidad_hechos / hp.tasa_hechos * 1e5
POB_ANIO = hp.set_index(["provincia_id", "anio"]).pob  # poblacion implicita en las tasas del SNIC
ser = []


def a_serie(df, ident):
    d = df[["codigo_indec", "anio", "valor"]].dropna()
    d = d[(d.anio >= 2000) & d.codigo_indec.isin(REGION)].copy()
    d["id"] = ident
    ser.append(d)


def por_hab(df, factor):
    d = df.copy()
    d["valor"] = d.valor / [POB_ANIO.get((c, a)) for c, a in zip(d.codigo_indec, d.anio)] * factor
    return d


for nombre, ident, col in [("Homicidios dolosos", "homicidios", "tasa_victimas"), ("Muertes en accidentes viales", "viales", "tasa_victimas"),
                           ("Robos (excluye los agravados por el resultado de lesiones y/o muertes)", "robos", "tasa_hechos")]:
    d = snic_prov[snic_prov.codigo_delito_snic_nombre == nombre].rename(columns={"provincia_id": "codigo_indec", col: "valor"})
    a_serie(d, ident)
a_serie(mil.rename(columns={"periodo": "anio_"}), "mortalidad_infantil")
sipa = pd.read_csv(CRUDO / "sipa_provincias.csv", parse_dates=["indice_tiempo"])
sipa = sipa.rename(columns={c: COL[c.replace("asalariados_priv_", "")] for c in sipa.columns if c != "indice_tiempo"})
sipa = sipa.melt(id_vars="indice_tiempo", var_name="codigo_indec", value_name="miles").dropna()
sipa["anio"] = sipa.indice_tiempo.dt.year
sipa = sipa.groupby(["codigo_indec", "anio"]).agg(miles=("miles", "mean"), meses=("miles", "size")).reset_index()
a_serie(por_hab(sipa[sipa.meses == 12].assign(valor=lambda x: x.miles * 1000), 100), "empleo_privado")
for t, col, ident in [(ia, "accesos_cada_100_hogares", "internet_fijo"), (iv, "Mbps", "velocidad")]:
    d = t.groupby(["codigo_indec", "anio"]).agg(valor=(col, "mean"), n=(col, "size")).reset_index()
    a_serie(d[d.n == 4], ident)
a_serie(por_hab(ex[ex.codigo_indec != "00"].assign(valor=lambda x: x.millones_usd * 1e6)[["codigo_indec", "anio", "valor"]], 1), "exportaciones")
for d, ident in [(au, "autos"), (mo_, "motos")]:
    pat_anual = d[d.anio <= ANIO_AU].groupby(["codigo_indec", "anio"])[ident].sum().rename("valor").reset_index()
    a_serie(por_hab(pat_anual, 1000), ident)
a_serie(na[na.codigo_indec != "00"], "natalidad")
for col, ident in [("autonomia", "autonomia_fiscal"), ("resultado", "resultado_fiscal"), ("personal", "gasto_personal")]:
    a_serie(fisc.rename(columns={col: "valor"}), ident)
a_serie(ofi, "voto_oficialismo_2023")
a_serie(_pv.reset_index().rename(columns={"vejez": "valor"}).query("codigo_indec != '00' and anio <= @ANIO_PROY"), "vejez")
a_serie(transf.rename(columns={"atn_hab": "valor"}), "atn_hab")
a_serie(transf.rename(columns={"otras_hab": "valor"}), "transf_no_aut_hab")
a_serie(apoyo.rename(columns={"apoyo": "valor"}), "apoyo_gobierno")
a_serie(tot_el[tot_el.vuelta == 1].rename(columns={"participacion": "valor"}), "participacion_2023")
a_serie(reg_hist.rename(columns={"regalias": "valor"}), "regalias")
_oa = oe[oe.rama == "construccion"].groupby(["codigo_indec", "anio"]).valor.agg(["mean", "count"]).reset_index()
a_serie(por_hab(_oa[_oa["count"] == 4].rename(columns={"mean": "valor"})[["codigo_indec", "anio", "valor"]], 1000), "empleo_construccion")
cruces_series = pd.concat(ser, ignore_index=True)
cruces_series["valor"] = cruces_series.valor.round(2)
cruces_series = cruces_series.dropna()[["id", "codigo_indec", "anio", "valor"]].sort_values(["id", "codigo_indec", "anio"])
cruces_series.to_csv(SITIO / "cruces_series.csv", index=False, lineterminator="\n")
SERIES_IDS = sorted(cruces_series.id.unique())

# El empleo de las mujeres por departamento (25 de noviembre de 2026, artículo a-empleo-mujeres, pedido del autor): ocupadas sobre mujeres de 25 a
# 54 años, con la edad controlada (no pesan quienes estudian ni las mayores). Cuadros 2.1 a 2.24 de características económicas del Censo 2022,
# que guarda scripts/censo_2022_actividad.py (una sola vez). Ocupada: trabajó al menos una hora en la semana anterior para producir bienes o
# servicios para el mercado, o tenía un trabajo del que se ausentó. Los departamentos que se nombran son los de 10.000 habitantes o más, la misma
# regla que migraciones: hay departamentos con 75 mujeres de esa edad. Prefijo del bloque: emj_
emj_ = pd.read_csv(RAIZ / "datos" / "manual" / "censo2022_actividad.csv", dtype={"codigo_indec": str, "codigo_dep": str})
EMJ_EDADES = ["25-29", "30-34", "35-39", "40-44", "45-49", "50-54"]
EMJ_GBA = ("06028 06035 06091 06260 06270 06274 06371 06408 06410 06412 06427 06434 06490 06515 06539 06560 06568 06658 06749 06756 06760 06805 "
           "06840 06861").split()  # los 24 partidos del Gran Buenos Aires del INDEC


def emj_tasas(d, clave):
    """Mujeres y varones de 25 a 54 años: cuántos son, cuántos están ocupados, qué parte y la brecha (de las cifras que se muestran, R12)."""
    g = d[d.edad.isin(EMJ_EDADES)].groupby([clave, "sexo"])[["poblacion", "ocupada"]].sum().unstack("sexo")
    o = pd.DataFrame({"mujeres": g["poblacion"]["mujeres"], "mujeres_ocupadas": g["ocupada"]["mujeres"], "varones": g["poblacion"]["varones"],
                      "varones_ocupados": g["ocupada"]["varones"]})
    o["pct_mujeres"], o["pct_varones"] = o.mujeres_ocupadas / o.mujeres * 100, o.varones_ocupados / o.varones * 100
    o["brecha"] = (o.pct_varones.map(r1) - o.pct_mujeres.map(r1)).round(1)
    return o.reset_index()


emj_dp, emj_pv = emj_[emj_.codigo_dep.notna()], emj_[emj_.codigo_dep.isna()]
emj_d = emj_tasas(emj_dp, "codigo_dep").merge(mig_dep[["codigo_dep", "codigo_indec", "departamento", "poblacion_vp"]], on="codigo_dep", validate="1:1")
assert len(emj_d) == 527 and set(emj_d.codigo_dep) == set(mig_dep.codigo_dep), "el empleo de las mujeres no trae los 527 departamentos"
empleo_mujeres_departamentos = emj_d[["codigo_dep", "codigo_indec", "departamento", "poblacion_vp", "mujeres", "mujeres_ocupadas", "pct_mujeres",
                                      "varones", "varones_ocupados", "pct_varones", "brecha"]].sort_values("codigo_dep")
emj_p = pd.concat([emj_tasas(emj_pv, "codigo_indec"), emj_tasas(emj_pv.assign(codigo_indec="00"), "codigo_indec")])
emj_p.insert(1, "territorio", emj_p.codigo_indec.map({**CORTO, "00": "Argentina"}))
# la parte de todas las mujeres de 14 años o más, para decir cuánto cambia el orden con la edad
emj_14 = pd.concat([emj_pv, emj_pv.assign(codigo_indec="00")]).groupby(["codigo_indec", "sexo"])[["poblacion", "ocupada"]].sum()
emj_14 = (emj_14.ocupada / emj_14.poblacion * 100).unstack("sexo")
emj_p["pct_mujeres_14"], emj_p["pct_varones_14"] = emj_p.codigo_indec.map(emj_14.mujeres), emj_p.codigo_indec.map(emj_14.varones)
emj_p["pct_secundario"] = emj_p.codigo_indec.map(cru.set_index("codigo_indec").pct_25mas_secundario_completo_o_mas)
empleo_mujeres_provincias = emj_p.sort_values("pct_mujeres", ascending=False).reset_index(drop=True)
assert len(empleo_mujeres_provincias) == 25 and empleo_mujeres_provincias.territorio.notna().all()
emj_e = emj_pv.groupby(["edad", "sexo"])[["poblacion", "ocupada"]].sum()
emj_e = (emj_e.ocupada / emj_e.poblacion * 100).unstack("sexo")
empleo_mujeres_edad = pd.DataFrame({"edad": [e.replace("-", " a ") for e in emj_e.index], "desde": [int(e[:2]) for e in emj_e.index],
                                    "pct_mujeres": emj_e.mujeres.values, "pct_varones": emj_e.varones.values}).sort_values("desde")
empleo_mujeres_edad = empleo_mujeres_edad[empleo_mujeres_edad.desde >= 15].reset_index(drop=True)
for _emj_c, _emj_v in [("pct_mujeres", "censo2022_mujeres_ocupadas_25_54"), ("pct_varones", "censo2022_varones_ocupados_25_54")]:
    agregar(empleo_mujeres_provincias[["codigo_indec", "territorio", _emj_c]].rename(columns={_emj_c: "valor"}).assign(periodo=2022), _emj_v,
            "% de las mujeres de 25 a 54 años" if _emj_c == "pct_mujeres" else "% de los varones de 25 a 54 años", "INDEC, Censo 2022")


def emj_lista(d, k, n, asc):
    return [[f.departamento, CORTO[f.codigo_indec], r1(f.pct_mujeres), r1(f.pct_varones)] for f in d.sort_values(k, ascending=asc).head(n).itertuples()]


_emj_pais = empleo_mujeres_provincias.set_index("codigo_indec").loc["00"]
_emj_n = empleo_mujeres_provincias[empleo_mujeres_provincias.codigo_indec != "00"]
_emj_g = emj_d[emj_d.poblacion_vp >= 10000]
_emj_o = emj_d.sort_values("pct_mujeres")
_emj_ac = _emj_o.mujeres.cumsum() / _emj_o.mujeres.sum()
_emj_q = lambda q: r1(_emj_o.pct_mujeres[_emj_ac >= q].iloc[0])  # el valor del departamento en el que se llega a esa parte de las mujeres
_emj_b = _emj_n.sort_values("brecha")
_emj_cab, _emj_gba = emj_d[emj_d.codigo_indec == "02"], emj_d[emj_d.codigo_dep.isin(EMJ_GBA)]
assert len(_emj_cab) == 15 and len(_emj_gba) == 24
_emj_s = _emj_n.sort_values("pct_secundario", ascending=False)
# la jurisdicción que más mueve la correlación: la que más la cambia al sacarla
_emj_rs = lambda d: float(d.pct_mujeres.rank().corr(d.pct_secundario.rank()))
_emj_sin = {c: _emj_rs(_emj_s[_emj_s.codigo_indec != c]) for c in _emj_s.codigo_indec}
_emj_mueve = max(sorted(_emj_sin), key=lambda c: abs(_emj_sin[c] - _emj_rs(_emj_s)))
_emj_ed = empleo_mujeres_edad.set_index("desde")
# el nivel depende de la fuente: la tasa de empleo (ocupados sobre toda la población) del censo y la de la EPH del mismo trimestre
_emj_eph = pd.read_csv(CRUDO / "indec_eph_aglomerados.csv")
_emj_eph = _emj_eph[(_emj_eph.periodo == "2022T2") & (_emj_eph.indicador == "empleo")].set_index("aglomerado").valor
_emj_oc = emj_dp.groupby("codigo_dep").ocupada.sum()
_emj_te = lambda deps: r1(_emj_oc[deps.codigo_dep].sum() / deps.poblacion_vp.sum() * 100)
EMJ_RES = {
    "anio": 2022, "n_dep": int(len(emj_d)), "min_pob": 10000, "n_grandes": int(len(_emj_g)), "n_chicos": int((emj_d.mujeres < 1000).sum()),
    "min_mujeres": int(emj_d.mujeres.min()), "n_muj": int(_emj_pais.mujeres), "n_ocu": int(_emj_pais.mujeres_ocupadas),
    "m": r1(_emj_pais.pct_mujeres), "v": r1(_emj_pais.pct_varones), "brecha": float(_emj_pais.brecha), "m14": r1(_emj_pais.pct_mujeres_14),
    "v14": r1(_emj_pais.pct_varones_14), "mediana": r1(_emj_n.pct_mujeres.median()),
    "prov_top": [[f.territorio, r1(f.pct_mujeres)] for f in _emj_n.head(3).itertuples()],
    "prov_bajas": [[f.territorio, r1(f.pct_mujeres)] for f in _emj_n.tail(3).iloc[::-1].itertuples()],
    "spearman_14": round(float(_emj_n.pct_mujeres.rank().corr(_emj_n.pct_mujeres_14.rank())), 2),
    "brecha_min": [[f.territorio, float(f.brecha)] for f in _emj_b.head(2).itertuples()],
    "brecha_max": [[f.territorio, float(f.brecha), r1(f.pct_mujeres), r1(f.pct_varones)] for f in _emj_b.iloc[::-1].head(2).itertuples()],
    "rango_v": [r1(_emj_n.pct_varones.min()), r1(_emj_n.pct_varones.max())], "rango_m": [r1(_emj_n.pct_mujeres.min()), r1(_emj_n.pct_mujeres.max())],
    "top": emj_lista(_emj_g, "pct_mujeres", 10, False), "bajos": emj_lista(_emj_g, "pct_mujeres", 10, True),
    "p10": _emj_q(.1), "p90": _emj_q(.9), "menos_mitad": int((_emj_g.pct_mujeres.map(r1) < 50).sum()),
    "menos_mitad_prov": [[CORTO[c], int(n)] for c, n in _emj_g[_emj_g.pct_mujeres.map(r1) < 50].codigo_indec.value_counts().items()],
    "corr_mv": round(float(_emj_g.pct_mujeres.rank().corr(_emj_g.pct_varones.rank())), 2),
    "edad": [[f.edad, r1(f.pct_mujeres), r1(f.pct_varones)] for f in empleo_mujeres_edad.itertuples()],
    "edad_max": [empleo_mujeres_edad.loc[empleo_mujeres_edad.pct_mujeres.idxmax(), "edad"], r1(_emj_ed.pct_mujeres.max())],
    "caba": {"m": r1(_emj_cab.mujeres_ocupadas.sum() / _emj_cab.mujeres.sum() * 100), "max": emj_lista(_emj_cab, "pct_mujeres", 1, False)[0],
             "min": emj_lista(_emj_cab, "pct_mujeres", 1, True)[0]},
    "gba": {"m": r1(_emj_gba.mujeres_ocupadas.sum() / _emj_gba.mujeres.sum() * 100), "max": emj_lista(_emj_gba, "pct_mujeres", 1, False)[0],
            "min": emj_lista(_emj_gba, "pct_mujeres", 1, True)[0]},
    "gba_codigos": EMJ_GBA,
    "comunas_sobre_gba": int((_emj_cab.pct_mujeres > _emj_gba.pct_mujeres.max()).sum()),
    "sec": {"rs": round(float(_emj_n.pct_mujeres.rank().corr(_emj_n.pct_secundario.rank())), 2), "h": 12,
            "mas": r1(_emj_s.head(12).pct_mujeres.median()), "menos": r1(_emj_s.tail(12).pct_mujeres.median()),
            "sin": [CORTO[_emj_mueve], round(_emj_sin[_emj_mueve], 2)]},
    "eph": {"caba": [_emj_te(_emj_cab), float(_emj_eph["Ciudad Autónoma de Buenos Aires"])],
            "gba": [_emj_te(_emj_gba), float(_emj_eph["Partidos del Gran Buenos Aires"])]},
}

# ---------------------------------------------------------------- la Argentina y los países ricos (artículo a-paises-ricos)
# Pedido del autor del 1 de diciembre de 2026 ("un artículo en Historias", después de ver los informes con la versión 2023). Maddison Project
# Database 2023 (Bolt y van Zanden, 2024, CC BY 4.0), que scripts/maddison.py deja en datos/manual una vez por versión: el PBI por habitante en
# dólares internacionales de 2011 y la población de 169 países desde 1800. Es una base académica, la única que compara casi todos los países
# desde 1820: excepción declarada a la fuente nacional (.claude/rules/pipeline-datos.md), solo para comparar la Argentina con otros países en
# el largo plazo. No entra en la tabla larga. Prefijo del bloque: mpd_
mpd_ = pd.read_csv(RAIZ / "datos" / "manual" / "maddison_2023.csv", keep_default_na=False, na_values=[""])
mpd_rg = pd.read_csv(RAIZ / "datos" / "manual" / "maddison_2023_regiones.csv")
mpd_fu = pd.read_csv(RAIZ / "datos" / "manual" / "maddison_2023_fuentes.csv", keep_default_na=False)
# la URSS, Yugoslavia y Checoslovaquia siguen en la base hasta 2022 junto a los países que salieron de ellas: se contarían dos veces
MPD_FUERA = {"SUN", "YUG", "CSK"}
mpd_g = mpd_.pivot(index="anio", columns="codigo", values="pbi_por_habitante")
mpd_p = mpd_.pivot(index="anio", columns="codigo", values="poblacion_miles")
mpd_region = mpd_.drop_duplicates("codigo").set_index("codigo").region
MPD_PAISES = [c for c in mpd_g.columns if c not in MPD_FUERA]
MPD_REG = {"Latin America": "América Latina", "Western Europe": "Europa occidental", "Western Offshoots": "Estados Unidos, Canadá, Australia y Nueva Zelandia",
           "Eastern Europe": "Europa del Este", "East Asia": "Asia oriental", "South and South East Asia": "Asia del Sur y del Sudeste",
           "Middle East and North Africa": "Medio Oriente y norte de África", "Sub Saharan Africa": "África subsahariana", "World": "Mundo"}
# nombres del Banco Mundial (NOMBRE_PAIS_ES, arriba), sin lo que va entre paréntesis, y los que faltan o se repiten ("Corea", "Congo")
MPD_NOM = {c: re.sub(r"\s*\(.*\)$", "", n) for c, n in NOMBRE_PAIS_ES.items()}
MPD_NOM.update({"KOR": "Corea del Sur", "PRK": "Corea del Norte", "TWN": "Taiwán", "COD": "Congo (Kinshasa)", "COG": "Congo (Brazzaville)",
                "SUN": "URSS", "YUG": "Yugoslavia", "CSK": "Checoslovaquia"})
mpd_nom = lambda c: MPD_NOM.get(c) or mpd_.loc[mpd_.codigo == c, "pais_maddison"].iloc[0]
assert len({mpd_nom(c) for c in MPD_PAISES}) == len(MPD_PAISES), "Maddison: dos países con el mismo nombre"
# los mismos 12 de Europa occidental que la versión 2013 de la base, y siete países grandes de América Latina sin la Argentina
MPD_EU12 = "AUT BEL DNK FIN FRA DEU ITA NLD NOR SWE CHE GBR".split()
MPD_AL7 = "BRA CHL COL MEX PER URY VEN".split()


def mpd_grupo(cods, desde):
    """PBI por habitante de un grupo: su PBI total sobre su población total, solo en los años con dato de todos sus países"""
    g, p = mpd_g.loc[desde:, cods], mpd_p.loc[desde:, cods]
    ok = g.notna().all(axis=1) & p.notna().all(axis=1)
    return ((g * p).sum(axis=1) / p.sum(axis=1))[ok]


def mpd_prom(s, a, b):
    """promedio de un período, solo si tiene todos sus años"""
    v = s.reindex(range(a, b + 1))
    return float(v.mean()) if v.notna().all() else None


def mpd_tasa(s, a, b):
    """crecimiento anual acumulativo, en %"""
    return (s[b] / s[a]) ** (1 / (b - a)) * 100 - 100 if a in s.index and b in s.index and pd.notna(s[a]) and pd.notna(s[b]) else None


mpd_arg = mpd_g["ARG"].dropna()
MPD_ULT = int(mpd_arg.index.max())
assert MPD_ULT == int(mpd_g.index.max()), "Maddison: la Argentina no llega al último año de la base"
MPD_REFS = {"estados_unidos": mpd_g["USA"].dropna(), "europa_occidental": mpd_grupo(MPD_EU12, 1870), "australia": mpd_g["AUS"].dropna(),
            "canada": mpd_g["CAN"].dropna(), "espana": mpd_g["ESP"].dropna(), "italia": mpd_g["ITA"].dropna(), "chile": mpd_g["CHL"].dropna(),
            "uruguay": mpd_g["URY"].dropna(), "america_latina": mpd_grupo(MPD_AL7, 1900)}
maddison_argentina = pd.DataFrame({"anio": mpd_arg.index.astype(int), "pbi_argentina": mpd_arg.values})
for _mpd_k, _mpd_s in MPD_REFS.items():
    maddison_argentina[f"pbi_{_mpd_k}"] = maddison_argentina.anio.map(_mpd_s)
for _mpd_k in MPD_REFS:
    maddison_argentina[f"argentina_frente_{_mpd_k}"] = maddison_argentina.pbi_argentina / maddison_argentina[f"pbi_{_mpd_k}"] * 100
maddison_argentina["poblacion_argentina"] = maddison_argentina.anio.map(mpd_p["ARG"])
assert maddison_argentina.anio.is_unique and (maddison_argentina.anio >= 1875).sum() == MPD_ULT - 1875 + 1, "Maddison: faltan años de la Argentina"

# Crecimiento por etapa: los cortes de Maddison hasta 1973 y después años redondos, para no empezar ni terminar en un pico o un piso argentino
MPD_ETAPAS = [(1820, 1870), (1870, 1913), (1913, 1950), (1950, 1973), (1973, 1990), (1990, 2010), (2010, MPD_ULT)]
mpd_etapas = {f"{a}-{b}": {"argentina": mpd_tasa(mpd_arg, a, b), **{k: mpd_tasa(MPD_REFS[k], a, b) for k in ("europa_occidental", "estados_unidos", "america_latina")}}
              for a, b in MPD_ETAPAS}

# Caídas de 5% o más, desde el año más alto hasta el más bajo antes de volver a ese nivel, desde 1875 (antes hay años sueltos)
mpd_ep, _mpd_pico, _mpd_piso = [], None, None
for _mpd_a, _mpd_v in mpd_arg.loc[1875:].items():
    if _mpd_pico is None or _mpd_v >= _mpd_pico[1]:
        if _mpd_piso and _mpd_piso[1] / _mpd_pico[1] <= .95:
            mpd_ep.append([_mpd_pico[0], _mpd_piso[0], (_mpd_piso[1] / _mpd_pico[1] - 1) * 100, int(_mpd_a)])
        _mpd_pico, _mpd_piso = (int(_mpd_a), _mpd_v), None
    elif _mpd_piso is None or _mpd_v < _mpd_piso[1]:
        _mpd_piso = (int(_mpd_a), _mpd_v)
if _mpd_piso and _mpd_piso[1] / _mpd_pico[1] <= .95:
    mpd_ep.append([_mpd_pico[0], _mpd_piso[0], (_mpd_piso[1] / _mpd_pico[1] - 1) * 100, None])
maddison_crisis = pd.DataFrame(mpd_ep, columns=["pico", "piso", "caida", "recupera"])
maddison_crisis.insert(0, "periodo", maddison_crisis.pico.astype(str) + "-" + maddison_crisis.piso.astype(str))
maddison_crisis["anios_hasta_recuperar"] = (maddison_crisis.recupera - maddison_crisis.pico).astype("Int64")
maddison_crisis["recupera"] = maddison_crisis.recupera.astype("Int64")
maddison_crisis["antes_de_1913"] = maddison_crisis.pico < 1913

# Años con caída del PBI por habitante de 1951 al último año, en los países con todos los años desde 1950
_mpd_50 = mpd_g.loc[1950:MPD_ULT, MPD_PAISES]
_mpd_c = [c for c in _mpd_50.columns if _mpd_50[c].notna().all()]
_mpd_var = _mpd_50[_mpd_c].pct_change().iloc[1:]
mpd_caidas = (_mpd_var < 0).sum()
mpd_debajo = (_mpd_50[_mpd_c] < _mpd_50[_mpd_c].cummax()).iloc[1:].sum()

# Cada país frente a la Argentina, con promedios de tres años al principio (1950-1952, muchos países empiezan en 1950) y al final
_mpd_a50 = {c: mpd_prom(mpd_g[c], 1950, 1952) for c in MPD_PAISES}
_mpd_a22 = {c: mpd_prom(mpd_g[c], MPD_ULT - 2, MPD_ULT) for c in MPD_PAISES}
_mpd_arg50, _mpd_arg22 = _mpd_a50["ARG"], _mpd_a22["ARG"]


def mpd_grupo_de(c):
    if not (_mpd_a50[c] and _mpd_a22[c]) or c == "ARG":
        return None
    antes, ahora = _mpd_a50[c] > _mpd_arg50, _mpd_a22[c] > _mpd_arg22
    return {(False, True): "La pasaron", (True, False): "Quedaron abajo", (True, True): "Siguen arriba", (False, False): "Siguen abajo"}[(antes, ahora)]


maddison_paises = pd.DataFrame([{"codigo": c, "pais": mpd_nom(c), "region": MPD_REG[mpd_region[c]], "pbi_ultimo": mpd_g.at[MPD_ULT, c],
                                 "frente_argentina_inicio": _mpd_a50[c] / _mpd_arg50 * 100 if _mpd_a50[c] else None,
                                 "frente_argentina_final": _mpd_a22[c] / _mpd_arg22 * 100 if _mpd_a22[c] else None,
                                 "anios_con_caida": int(mpd_caidas[c]) if c in mpd_caidas else None,
                                 "anios_debajo_del_maximo": int(mpd_debajo[c]) if c in mpd_debajo else None, "grupo": mpd_grupo_de(c)}
                                for c in MPD_PAISES])
maddison_paises["anios_con_caida"] = maddison_paises.anios_con_caida.astype("Int64")
maddison_paises["anios_debajo_del_maximo"] = maddison_paises.anios_debajo_del_maximo.astype("Int64")
maddison_paises = maddison_paises.sort_values("pbi_ultimo", ascending=False).reset_index(drop=True)

# La Argentina en el mundo, período por período: frente a Estados Unidos, Europa occidental y Chile, y su puesto entre los mismos países en
# todos los períodos y entre todos los que tienen dato en cada uno
MPD_PER = [(1870, 1870), (1911, 1913), (1927, 1929), (1948, 1952), (1973, 1977), (1998, 2002), (2008, 2010), (MPD_ULT - 2, MPD_ULT)]
_mpd_panel = [c for c in MPD_PAISES if all(mpd_prom(mpd_g[c], a, b) is not None for a, b in MPD_PER)]
_mpd_per = []
for _mpd_a0, _mpd_b0 in MPD_PER:
    _mpd_v = {c: mpd_prom(mpd_g[c], _mpd_a0, _mpd_b0) for c in MPD_PAISES}
    _mpd_v = {c: v for c, v in _mpd_v.items() if v is not None}
    _mpd_ar = _mpd_v["ARG"]
    _mpd_per.append({"periodo": f"{_mpd_a0}" if _mpd_a0 == _mpd_b0 else f"{_mpd_a0}-{_mpd_b0}", "pbi_argentina": _mpd_ar,
                     **{f"argentina_frente_{k}": _mpd_ar / mpd_prom(MPD_REFS[k], _mpd_a0, _mpd_b0) * 100 for k in ("estados_unidos", "europa_occidental", "chile")},
                     "puesto": sum(_mpd_v[c] > _mpd_ar for c in _mpd_panel) + 1, "paises": len(_mpd_panel),
                     "puesto_todos": sum(v > _mpd_ar for v in _mpd_v.values()) + 1, "paises_todos": len(_mpd_v)})
maddison_periodos = pd.DataFrame(_mpd_per)

# Los trabajos originales de cada país, que la base pide citar cuando los datos se grafican: primero la Argentina y las notas generales
# (la hoja de fuentes tiene países que la base ya no trae: van con el nombre de la hoja)
maddison_fuentes = mpd_fu.assign(pais=[(MPD_NOM.get(c) or pm) if c else "Todos los países" for c, pm in zip(mpd_fu.codigo, mpd_fu.pais_maddison)])
maddison_fuentes["orden"] = maddison_fuentes.codigo.map(lambda c: 0 if c == "ARG" else 1 if c == "" else 2)
maddison_fuentes = maddison_fuentes.sort_values(["orden", "pais"], kind="stable")[["codigo", "pais", "periodo", "fuente", "hoja"]].reset_index(drop=True)

# Peso de la Argentina en América Latina y en el mundo, en los años en que la base da la población de cada región
_mpd_rg = {(r.region, int(r.anio)): (r.pbi_por_habitante, r.poblacion_miles) for r in mpd_rg.itertuples()}
mpd_peso = lambda reg, a: mpd_arg[a] * mpd_p.at[a, "ARG"] / (_mpd_rg[(reg, a)][0] * _mpd_rg[(reg, a)][1]) * 100

# América Latina: el puesto en el último año, y quién pasó a la Argentina y desde cuándo (promedios de tres años, para que un año malo no cuente)
_mpd_lat = [c for c in MPD_PAISES if mpd_region[c] == "Latin America"]
_mpd_l22 = mpd_g.loc[MPD_ULT, _mpd_lat].dropna().sort_values(ascending=False)
_mpd_g3 = mpd_g.rolling(3).mean()
_mpd_pasaron_al = []
for c in _mpd_lat:
    d = (_mpd_g3[c] - _mpd_g3["ARG"]).loc[1880:].dropna()
    if c != "ARG" and len(d) and d.iloc[-1] > 0:
        _mpd_pasaron_al.append([mpd_nom(c), int(d[d <= 0].index.max()) + 1 if (d <= 0).any() else None, r1(mpd_g.at[MPD_ULT, c] / mpd_arg[MPD_ULT] * 100)])
_mpd_pasaron_al.sort(key=lambda x: x[1] or 0)

# En qué año otros llegaron al PBI por habitante que la Argentina tuvo en el último año
_mpd_llego = lambda s: int(s[s >= mpd_arg[MPD_ULT]].index.min())

_mpd_pp = maddison_periodos.set_index("periodo")
_mpd_cm = maddison_paises.dropna(subset=["anios_con_caida"])
MPD_RES = {
    "ultimo": MPD_ULT, "periodo_final": f"{MPD_ULT - 2}-{MPD_ULT}", "pbi_ultimo": r1(mpd_arg[MPD_ULT]),
    "anio_max": int(mpd_arg.idxmax()), "pbi_max": r1(mpd_arg.max()), "cambio_max": r1((mpd_arg[MPD_ULT] / mpd_arg.max() - 1) * 100),
    "anio_mismo_nivel": int(mpd_arg[(mpd_arg.index < mpd_arg.idxmax()) & (mpd_arg >= mpd_arg[MPD_ULT])].index.min()),
    "veces_1820": r1(mpd_arg[MPD_ULT] / mpd_arg[1820]), "veces_mundo": r1(_mpd_rg[("World", MPD_ULT)][0] / _mpd_rg[("World", 1820)][0]),
    "per": {p: {"eu": r1(f.argentina_frente_europa_occidental), "usa": r1(f.argentina_frente_estados_unidos), "chile": r1(f.argentina_frente_chile),
                "puesto": int(f.puesto), "puesto_todos": int(f.puesto_todos), "paises_todos": int(f.paises_todos)} for p, f in _mpd_pp.iterrows()},
    "paises_panel": len(_mpd_panel),
    "etapas": {p: {k: (round(v, 2) if v is not None else None) for k, v in d.items()} for p, d in mpd_etapas.items()},
    "caidas": {"arg": int(mpd_caidas["ARG"]), "puesto": int((mpd_caidas > mpd_caidas["ARG"]).sum() + 1), "empatados": int((mpd_caidas == mpd_caidas["ARG"]).sum()),
               "paises": len(_mpd_c), "mediana": r1(mpd_caidas.median()), "debajo": int(mpd_debajo["ARG"]), "mediana_debajo": r1(mpd_debajo.median())},
    "crisis": [[int(f.pico), int(f.piso), r1(f.caida), None if pd.isna(f.recupera) else int(f.recupera)] for f in maddison_crisis.itertuples()],
    "pasaron": {"n": int((maddison_paises.grupo == "La pasaron").sum()), "paises": int(maddison_paises.grupo.notna().sum()),
                "abajo": maddison_paises[maddison_paises.grupo == "Quedaron abajo"].pais.tolist(),
                "casos": {mpd_nom(c): [r1(_mpd_a50[c] / _mpd_arg50 * 100), r1(_mpd_a22[c] / _mpd_arg22 * 100)] for c in ("KOR", "ESP", "ITA", "IRL", "JPN")}},
    "al": {"puesto": int(list(_mpd_l22.index).index("ARG") + 1), "paises": int(len(_mpd_l22)), "pasaron": _mpd_pasaron_al,
           "frente_1900": r1(mpd_arg[1900] / _mpd_rg[("Latin America", 1900)][0] * 100),
           "frente_ultimo": r1(mpd_arg[MPD_ULT] / _mpd_rg[("Latin America", MPD_ULT)][0] * 100),
           "peso_1940": r1(mpd_peso("Latin America", 1940)), "peso_ultimo": r1(mpd_peso("Latin America", MPD_ULT)),
           # frente a los siete países grandes, con promedios de tres años: 1900 es el año en que cambia la fuente argentina
           "frente_al7_inicio": r1(mpd_prom(mpd_arg, 1911, 1913) / mpd_prom(MPD_REFS["america_latina"], 1911, 1913) * 100),
           "frente_al7_final": r1(mpd_prom(mpd_arg, MPD_ULT - 2, MPD_ULT) / mpd_prom(MPD_REFS["america_latina"], MPD_ULT - 2, MPD_ULT) * 100)},
    # el pico de la Argentina frente a Europa occidental después de la Segunda Guerra Mundial: Europa cayó y la Argentina creció
    "guerra": {"eu_caida": r1((MPD_REFS["europa_occidental"].loc[1940:1950].min() / MPD_REFS["europa_occidental"][1939] - 1) * 100),
               "eu_anio": int(MPD_REFS["europa_occidental"].loc[1940:1950].idxmin()),
               "arg_suba": r1((mpd_arg.loc[1940:1950].max() / mpd_arg[1939] - 1) * 100), "arg_anio": int(mpd_arg.loc[1940:1950].idxmax()),
               "pico": r1(maddison_argentina.set_index("anio").argentina_frente_europa_occidental.loc[1940:1950].max()),
               "pico_anio": int(maddison_argentina.set_index("anio").argentina_frente_europa_occidental.loc[1940:1950].idxmax())},
    "mundo": {"peso_1950": round(mpd_peso("World", 1950), 2), "peso_ultimo": round(mpd_peso("World", MPD_ULT), 2)},
    "llegaron": [[n, _mpd_llego(s)] for n, s in (("Estados Unidos", MPD_REFS["estados_unidos"]), ("Europa occidental", MPD_REFS["europa_occidental"]),
                                                 ("Italia", MPD_REFS["italia"]), ("España", MPD_REFS["espana"]), ("Chile", MPD_REFS["chile"]))],
    "paises_base": len(MPD_PAISES),
}
# controles: lo que se leyó de la versión 2023 el 1 de diciembre de 2026 (informes de esa fecha). Si cambia la versión, revisarlos
assert MPD_RES["pbi_ultimo"] == 18292.3 and MPD_RES["anio_max"] == 2011, MPD_RES["pbi_ultimo"]
assert MPD_RES["per"]["1911-1913"]["eu"] == 104.6 and MPD_RES["per"]["1911-1913"]["usa"] == 61.2, MPD_RES["per"]["1911-1913"]
assert MPD_RES["caidas"]["arg"] == 27 and MPD_RES["caidas"]["paises"] == 142, MPD_RES["caidas"]
assert len(_mpd_panel) == 38 and MPD_RES["pasaron"]["n"] == 36, (len(_mpd_panel), MPD_RES["pasaron"]["n"])

# ---------------------------------------------------------------- puestos a lo largo del tiempo (F14)
# F14 (plan de mejora, aprobado por el autor el 28 de octubre de 2026): el puesto de cada provincia entre las 24, en los indicadores del
# perfil que tienen una serie anual por provincia en la tabla larga. Sin los suicidios (temas sensibles: no entran en el perfil).
# Desde el 5 de noviembre de 2026 (pedido del autor: "poner cada dos o tres años la evolución y no una línea recta", rojo si es negativo y
# verde si es positivo): una fila por año, cada dos años, desde el último con las 24 hasta diez años antes (o el primero con las 24, si la
# serie es más corta). El puesto 1 es el mejor según el sentido de cada indicador: "menos" si conviene la cifra más baja, "mas" si conviene la
# más alta. "neutro" (decisión del autor del mismo día) es un indicador sin un bueno o malo indiscutido: el puesto 1 es la cifra más alta y el
# gráfico va en gris. El orden de esta lista es el de las tarjetas
PUESTOS_VARS = {
    "tasa_mortalidad_infantil": ("Mortalidad infantil", "muertes de menores de un año cada 1.000 nacidos vivos", "f-mortalidad", "menos"),
    "pct_nacimientos_madres_menores_20": ("Maternidad adolescente", "% de los nacimientos con madres menores de 20 años", "f-adolescentes", "menos"),
    "cobertura_triple_viral_dosis1": ("Vacuna triple viral, primera dosis", "% de los chicos de la edad", "f-vacunas", "mas"),
    "tasa_neta_escolarizacion_secundaria": ("Escolarización secundaria", "tasa neta, %", "f-escolarizacion", "mas"),
    "abandono_interanual_secundaria": ("Abandono de la secundaria", "% de los alumnos que no se matriculan al año siguiente", "f-abandono", "menos"),
    "gasto_educativo_por_alumno_estatal": ("Inversión educativa por alumno", "pesos corrientes por alumno de gestión estatal por año", "f-inversion-educativa", "mas"),
    "tasa_victimas_homicidios_dolosos": ("Homicidios dolosos", "víctimas cada 100.000 habitantes", "f-homicidios", "menos"),
    "tasa_robos": ("Robos", "hechos cada 100.000 habitantes", "f-robos", "menos"),
    "recursos_propios_pct_ingresos": ("Recursos propios", "% de los ingresos de la provincia", "f-fiscal", "mas"),
    "gasto_personal_pct_gasto": ("Gasto en personal", "% del gasto de la provincia", "f-fiscal", "neutro"),
}
_pu_l = pd.concat(largo, ignore_index=True)
_pu_l = _pu_l[_pu_l.variable.isin(PUESTOS_VARS) & _pu_l.codigo_indec.isin(POB) & _pu_l.periodo.astype(str).str.fullmatch(r"\d{4}")].dropna(subset=["valor"])
_pu_f = []
for _pu_v, (lab, uni, ficha, _pu_s) in PUESTOS_VARS.items():
    _pu_g = _pu_l[_pu_l.variable == _pu_v]
    _pu_g = _pu_g.assign(anio=_pu_g.periodo.astype(int)).drop_duplicates(["codigo_indec", "anio"], keep="last")
    _pu_c = sorted(a for a, x in _pu_g.groupby("anio") if x.codigo_indec.nunique() == 24)
    assert len(_pu_c) >= 2, f"puestos: {_pu_v} no tiene dos años con las 24"
    _pu_fin = _pu_c[-1]
    _pu_ini = max([a for a in _pu_c if a <= _pu_fin - 10], default=_pu_c[0])
    # de dos en dos desde el último año, con el primero siempre adentro. Si faltara uno de esos años, se salta: el gráfico respeta la distancia
    _pu_anios = sorted({_pu_ini} | {a for a in _pu_c if a >= _pu_ini and (_pu_fin - a) % 2 == 0})
    for _pu_a in _pu_anios:
        _pu_x = _pu_g[_pu_g.anio == _pu_a].set_index("codigo_indec").valor
        _pu_r = _pu_x.rank(ascending=_pu_s == "menos", method="min").astype(int)
        _pu_f += [{"variable": _pu_v, "indicador": lab, "unidad": uni, "ficha": ficha, "sentido": _pu_s, "codigo_indec": c, "territorio": CORTO[c],
                   "anio": _pu_a, "puesto": int(_pu_r[c]), "valor": float(_pu_x[c])} for c in sorted(POB)]
puestos_provincias = pd.DataFrame(_pu_f)
assert puestos_provincias.variable.nunique() == len(PUESTOS_VARS), "puestos: falta algún indicador"

# ---------------------------------------------------------------- Antártida
# Capítulo de Naturaleza y ambiente (noviembre de 2026, pedido del autor: "datos de la Antártida, bases, un mapa con las bases de la Argentina y de los
# demás países, el tratado, todo"). El autor pidió dejar los datos fijos, fuera de la descarga del día 5: los guardan en datos/manual/ los programas
# scripts/antartida_datos.py y scripts/antartida_presupuesto.py, y a mano, con la fuente de cada fila, las bases, los reclamos, el turismo, los censos y
# las superficies. Decisiones, fuentes y diferencias entre ellas: docs/roadmap/ANTARTIDA.md
ANT_DIR = RAIZ / "datos" / "manual"
_ant_r2 = lambda x: round(float(x), 2)
ANT_COMNAP_FECHA, ANT_ATS_FECHA = "noviembre de 2024", "noviembre de 2026"  # la versión de la lista de COMNAP y el día en que se bajaron las listas de la Secretaría
ant_inst = pd.read_csv(ANT_DIR / "antartida_instalaciones.csv", dtype={"anio": "Int64", "capacidad": "Int64", "otro_pais": str})
ant_base = pd.read_csv(ANT_DIR / "antartida_bases.csv", dtype=str)
_ant_b = ant_inst.set_index("nombre").loc[ant_base.comnap]
assert (_ant_b.pais == "Argentina").all() and len(ant_inst[ant_inst.pais == "Argentina"]) == len(ant_base), "las bases argentinas de COMNAP no son las de la lista"
ant_base["anio"] = ant_base.fundacion.str[:4].astype(int)
assert (ant_base.anio.values == _ant_b.anio.astype(int).values).all(), "el año de una base difiere entre la fuente argentina y COMNAP"
assert ((ant_base.condicion == "permanente").values == (_ant_b.temporada == "Todo el año").values).all(), "permanente o temporaria difiere entre la fuente argentina y COMNAP"
antartida_bases = ant_base.drop(columns="comnap").assign(lat=_ant_b.lat.values, lon=_ant_b.lon.values, capacidad=_ant_b.capacidad.values, estado=_ant_b.estado.values)
antartida_bases = antartida_bases[["base", "condicion", "fundacion", "anio", "lugar", "administra", "capacidad", "estado", "lat", "lon"]]
# el sector de la ley argentina: entre los meridianos 74 y 25 Oeste, al sur del paralelo 60 (Ley 26.552)
ant_inst["en_sector_argentino"] = np.where(ant_inst.lon.between(-74, -25) & (ant_inst.lat <= -60), "sí", "no")
ant_inst["nombre_corto"] = ant_inst.nombre.map(dict(zip(ant_base.comnap, ant_base.base))).fillna("")
antartida_instalaciones = ant_inst[["nombre", "nombre_corto", "pais", "otro_pais", "tipo", "temporada", "estado", "anio", "capacidad", "en_sector_argentino", "lat", "lon"]]
_ant_gp = ant_inst.groupby("pais")
antartida_paises = pd.DataFrame({"instalaciones": _ant_gp.size(), "todo_el_anio": _ant_gp.temporada.apply(lambda s: (s == "Todo el año").sum()),
                                 "solo_en_verano": _ant_gp.temporada.apply(lambda s: (s == "Solo en verano").sum()), "capacidad": _ant_gp.capacidad.sum().astype(int),
                                 "sin_capacidad_informada": _ant_gp.capacidad.apply(lambda s: s.isna().sum())}).reset_index().sort_values(["instalaciones", "capacidad"], ascending=False)
_ant_arg = antartida_paises[antartida_paises.pais == "Argentina"].iloc[0]
# la vista de la Península del mapa: la misma cuenta que usa el texto
_ant_pen = ant_inst[ant_inst.lat.between(-70, -60) & ant_inst.lon.between(-75, -40)]
# los reclamos: cada tramo con sus grados de longitud, y el sector que nadie reclama. Las cuentas de superposición, grado por grado
ant_rec = pd.read_csv(ANT_DIR / "antartida_reclamos.csv")
_ant_lon = lambda v: f"{abs(v)}° {'Oeste' if v < 0 else 'Este'}"
_ant_grados = lambda d, h: {(d + i) % 360 for i in range((h - d) % 360)}
_ant_sect = {p: set().union(*[_ant_grados(f.desde, f.hasta) for f in t.itertuples()]) for p, t in ant_rec.groupby("pais")}
_ant_libre = set(range(360)) - set().union(*_ant_sect.values())
assert sorted(_ant_libre) == sorted(_ant_grados(-150, -90)), "el sector sin reclamar no es el de los meridianos 90 a 150 Oeste"
antartida_reclamos = ant_rec.assign(tramo=[f"{_ant_lon(d)} a {_ant_lon(h)}" for d, h in zip(ant_rec.desde, ant_rec.hasta)], grados=(ant_rec.hasta - ant_rec.desde) % 360)
antartida_reclamos = pd.concat([antartida_reclamos, pd.DataFrame([{"pais": "Sin reclamar", "desde": -150, "hasta": -90, "tramo": f"{_ant_lon(-150)} a {_ant_lon(-90)}", "grados": 60, "norma": "Ningún país reclama este sector"}])])
antartida_reclamos = antartida_reclamos[["pais", "tramo", "grados", "anio_norma", "norma", "desde", "hasta", "fuente"]].astype({"anio_norma": "Int64"})
ant_sup = pd.read_csv(ANT_DIR / "antartida_superficies.csv").set_index("concepto").km2
assert abs(ant_sup["Argentina continental"] + ant_sup["Sector Antártico Argentino"] + ant_sup["Islas del Atlántico Sur"] - ant_sup["Total del país"]) < 1, "las superficies del IGN no suman el total"
ant_cen = pd.read_csv(ANT_DIR / "antartida_censos.csv", dtype={"censo": int}).set_index("censo")
_ant_c = pd.DataFrame(json.loads((CRUDO / "indec_api_estimaciones_poblacion_departamento_2022_2035.json").read_text(encoding="utf-8")))
_ant_c = _ant_c[(_ant_c.departamento_cod == "94028") & (_ant_c.fecha == "2022")].assign(poblacion=lambda d: pd.to_numeric(d.poblacion)).set_index("sexo_nom").poblacion
# el Tratado: una fila por país y, por año, cuántos eran
antartida_tratado = pd.read_csv(ANT_DIR / "antartida_tratado.csv", dtype=str, keep_default_na=False)
_ant_tr_a = antartida_tratado.adhesion.str[:4].astype(int)
_ant_tr_c = antartida_tratado.consultiva_desde.replace("", np.nan).dropna().str[:4].astype(int)
_ant_tr_u = antartida_tratado.sort_values("adhesion").iloc[-1]
antartida_tratado_serie = pd.DataFrame({"anio": range(int(_ant_tr_a.min()), int(_ant_tr_a.max()) + 1)})
antartida_tratado_serie["partes"] = antartida_tratado_serie.anio.map(lambda a: int((_ant_tr_a <= a).sum()))
antartida_tratado_serie["consultivas"] = antartida_tratado_serie.anio.map(lambda a: int((_ant_tr_c <= a).sum()))
# las zonas protegidas y los sitios históricos vigentes, por país que los propuso: una propuesta de varios países cuenta para cada uno
ant_zon = pd.read_csv(ANT_DIR / "antartida_zonas.csv", dtype={"propuesto_por": str})
_ant_zv = ant_zon[ant_zon.vigente == "sí"]
antartida_zonas_paises = (_ant_zv.assign(pais=_ant_zv.propuesto_por.str.split("; ")).explode("pais").groupby(["pais", "tipo"]).size().unstack(fill_value=0)
                          .rename(columns={"ZAEP": "zonas_protegidas", "ZAEA": "zonas_administradas", "SMH": "sitios_historicos"})
                          .reset_index().sort_values(["zonas_protegidas", "sitios_historicos"], ascending=False))
_ant_zarg = antartida_zonas_paises[antartida_zonas_paises.pais == "Argentina"].iloc[0]
_ant_zc = _ant_zv.groupby("tipo").size()
# temperatura: la diferencia de cada mes con su promedio de 1991 a 2020 (como la ficha del país, f-clima), promediada por año. Un año necesita diez meses con
# dato. La fuente tiene huecos sobre todo desde 2020: Orcadas no tiene ningún año completo de 2020 a 2024, y por eso no se promedian directo los meses que hay,
# que darían más frío o más calor según cuál falte. El promedio de diez años pide ocho
ANT_EST = {"Orcadas": "orcadas", "Esperanza": "esperanza", "Marambio": "marambio", "San Martín": "san_martin", "Carlini": "carlini", "Belgrano II": "belgrano_ii"}
_ant_t = pd.read_csv(ANT_DIR / "antartida_temperaturas.csv")
_ant_t = _ant_t[_ant_t.anio < _ant_t.anio.max()]  # el último año del archivo es el de la descarga, sin terminar
_ant_nor = _ant_t[_ant_t.anio.between(1991, 2020)].groupby(["estacion", "mes"]).temperatura.mean().rename("normal")
assert (_ant_nor.groupby("estacion").size() == 12).all(), "una base no tiene promedio de 1991 a 2020 para algún mes"
_ant_t = _ant_t.join(_ant_nor, on=["estacion", "mes"]).assign(desvio=lambda d: d.temperatura - d.normal)
_ant_ta = _ant_t.groupby(["estacion", "anio"]).desvio.agg(["mean", "count"]).reset_index()
_ant_ta = _ant_ta[_ant_ta["count"] >= 10]
antartida_temperatura = _ant_ta.pivot(index="anio", columns="estacion", values="mean").rename(columns=ANT_EST)[list(ANT_EST.values())]
antartida_temperatura = antartida_temperatura.reindex(range(int(antartida_temperatura.index.min()), int(antartida_temperatura.index.max()) + 1))
for _ant_s in ANT_EST.values():
    antartida_temperatura[f"{_ant_s}_10"] = antartida_temperatura[_ant_s].rolling(10, min_periods=8).mean()
antartida_temperatura = antartida_temperatura.rename_axis("anio").reset_index()
def _ant_cambio(nombre, s):
    s = antartida_temperatura.set_index("anio")[s].dropna()
    ini, fin = s.iloc[:10], s.iloc[-10:]
    return {"estacion": nombre, "ini": int(s.index[0]), "fin": int(s.index[-1]), "ini_hasta": int(ini.index[-1]), "fin_desde": int(fin.index[0]),
            "dif": r1(fin.mean() - ini.mean()), "ult": r1(s.iloc[-1]), "media": r1(_ant_nor[nombre].mean()), "anios": int(len(s))}
# el hielo marino: lo que se dibuja es la diferencia con el promedio de 1981 a 2010, el que usa el NSIDC
antartida_hielo = pd.read_csv(ANT_DIR / "antartida_hielo.csv")
_ant_hb = antartida_hielo[antartida_hielo.anio.between(1981, 2010)].mean()
antartida_hielo["febrero_dif"] = antartida_hielo.febrero - _ant_hb.febrero
antartida_hielo["septiembre_dif"] = antartida_hielo.septiembre - _ant_hb.septiembre
_ant_hu = antartida_hielo.iloc[-1]
# el turismo: la suma de lo que IAATO publica por tipo de visitante. Hasta 1998-99 no hay dato de quienes no desembarcan
antartida_turismo = pd.read_csv(ANT_DIR / "antartida_turismo.csv").assign(anio=lambda d: d.temporada.str[:4].astype(int) + 1)
antartida_turismo["total"] = antartida_turismo[["desembarcan", "solo_crucero", "campo_profundo"]].sum(axis=1).astype(int)
antartida_turismo = antartida_turismo[["temporada", "anio", "total", "desembarcan", "solo_crucero", "campo_profundo", "publicado", "fuente"]].astype({"solo_crucero": "Int64", "campo_profundo": "Int64", "publicado": "Int64"})
_ant_tu, _ant_tm = antartida_turismo.iloc[-1], antartida_turismo.loc[antartida_turismo.total.idxmax()]
_ant_t21 = antartida_turismo[antartida_turismo.temporada == "2020-21"].iloc[0]
# el gasto: pesos del último año con el deflactor del PBI, como las transferencias y la obra pública (series desde 2000, el IPC del INDEC empieza en 2016)
_ant_p = pd.read_csv(ANT_DIR / "antartida_presupuesto.csv").pivot(index="anio", columns="grupo", values="devengado_millones").fillna(0)
_ant_p = _ant_p[_ant_p.index <= TR_ULT]
assert _ant_p.index.min() == 2000 and _ant_p.index.max() == TR_ULT, f"faltan años en antartida_presupuesto.csv: correr scripts/antartida_presupuesto.py (hay hasta {_ant_p.index.max()}, hace falta {TR_ULT})"
_ant_pr = _ant_p.mul(defl[TR_ULT] / _ant_p.index.map(defl), axis=0) / 1000  # miles de millones de pesos del último año
_ant_gr = ["sosten_logistico", "plan_antartico", "fuerzas", "irizar"]
antartida_presupuesto = _ant_pr[_ant_gr].assign(total=_ant_pr[_ant_gr].sum(axis=1), pct_del_gasto_nacional=_ant_p[_ant_gr].sum(axis=1) / _ant_p.total_nacion * 100).rename_axis("anio").reset_index()
antartida_presupuesto = antartida_presupuesto[["anio", "total", "sosten_logistico", "plan_antartico", "fuerzas", "irizar", "pct_del_gasto_nacional"]]
_ant_pu, _ant_pm = antartida_presupuesto.iloc[-1], antartida_presupuesto.loc[antartida_presupuesto.total.idxmax()]
_ant_p20 = antartida_presupuesto[antartida_presupuesto.anio == 2020].iloc[0]
_ant_arg_tab = lambda d, **k: d.assign(codigo_indec="00", territorio="Argentina", **k)
agregar(_ant_arg_tab(antartida_presupuesto, periodo=antartida_presupuesto.anio.astype(str), valor=antartida_presupuesto.total * 1000), "antartida_gasto", f"millones de pesos de {TR_ULT}", "Presupuesto Abierto, Secretaría de Hacienda")
agregar(_ant_arg_tab(antartida_tratado_serie, periodo=antartida_tratado_serie.anio.astype(str), valor=antartida_tratado_serie.partes), "antartida_tratado_partes", "países", "Secretaría del Tratado Antártico")
agregar(_ant_arg_tab(antartida_turismo, periodo=antartida_turismo.anio.astype(str), valor=antartida_turismo.total), "antartida_visitantes", "visitantes", "IAATO")
agregar(_ant_arg_tab(antartida_hielo, periodo=antartida_hielo.anio.astype(str), valor=antartida_hielo.septiembre), "antartida_hielo_septiembre", "millones de km²", "NSIDC, Sea Ice Index")
agregar(_ant_arg_tab(antartida_temperatura.dropna(subset=["orcadas"]), periodo=lambda d: d.anio.astype(str), valor=lambda d: d.orcadas), "antartida_temperatura_orcadas", "grados Celsius", "British Antarctic Survey, READER")
ant_res = {
    "comnap_fecha": ANT_COMNAP_FECHA, "ats_fecha": ANT_ATS_FECHA,
    "n": int(len(ant_inst)), "paises": int(ant_inst.pais.nunique()), "estaciones": int((ant_inst.tipo == "Estación").sum()),
    "anual": int((ant_inst.temporada == "Todo el año").sum()), "verano": int((ant_inst.temporada == "Solo en verano").sum()),
    "peninsula": int(len(_ant_pen)), "peninsula_paises": int(_ant_pen.pais.nunique()), "cerradas": int((ant_inst.estado == "Cerrada por ahora").sum()),
    "top": antartida_paises.iloc[0].pais, "top_v": int(antartida_paises.iloc[0].instalaciones), "tercero": antartida_paises.iloc[2].pais, "tercero_v": int(antartida_paises.iloc[2].instalaciones),
    "arg": int(_ant_arg.instalaciones), "arg_anual": int(_ant_arg.todo_el_anio), "arg_verano": int(_ant_arg.solo_en_verano), "arg_puesto": int((antartida_paises.instalaciones > _ant_arg.instalaciones).sum()) + 1,
    "arg_cap": int(_ant_arg.capacidad), "arg_sin_cap": antartida_bases[antartida_bases.capacidad.isna()].base.tolist(),
    "anual_top": antartida_paises.sort_values("todo_el_anio").iloc[-1].pais, "anual_top_v": int(antartida_paises.todo_el_anio.max()),
    "anual_arg_puesto": int((antartida_paises.todo_el_anio > _ant_arg.todo_el_anio).sum()) + 1,
    "cap_top": antartida_paises.sort_values("capacidad").iloc[-1].pais, "cap_top_v": int(antartida_paises.capacidad.max()), "cap_max_base": ant_inst.loc[ant_inst.capacidad.idxmax()].nombre,
    "cap_max_v": int(ant_inst.capacidad.max()), "cap_total": int(ant_inst.capacidad.sum()), "sin_cap": int(ant_inst.capacidad.isna().sum()),
    "cap_arg_puesto": int((antartida_paises.capacidad > _ant_arg.capacidad).sum()) + 1,
    "bases_ini": int(ant_base.anio.min()), "bases_fin": int(ant_base.anio.max()), "base_cap": antartida_bases.loc[antartida_bases.capacidad.idxmax()].base, "base_cap_v": int(antartida_bases.capacidad.max()),
    "base_cerradas": antartida_bases[antartida_bases.estado == "Cerrada por ahora"].base.tolist(),
    "censo": int(_ant_c.sum()), "censo_mujeres": int(_ant_c["Mujer"]), "censo_varones": int(_ant_c["Varon"]), "censo10": int(ant_cen.at[2010, "antartida_argentina"]), "censo10_orcadas": int(ant_cen.at[2010, "islas_atlantico_sur"]),
    "reclaman": int(len(_ant_sect)), "arg_grados": len(_ant_sect["Argentina"]), "arg_con_uk": len(_ant_sect["Argentina"] & _ant_sect["Reino Unido"]), "arg_con_chile": len(_ant_sect["Argentina"] & _ant_sect["Chile"]),
    "libres": len(_ant_libre), "sector_n": int((ant_inst.en_sector_argentino == "sí").sum()), "sector_paises": int(ant_inst[ant_inst.en_sector_argentino == "sí"].pais.nunique()),
    "sector_km2": round(float(ant_sup["Sector Antártico Argentino"])), "total_km2": round(float(ant_sup["Total del país"])), "continental_km2": round(float(ant_sup["Argentina continental"])),
    "sector_pct": r1(ant_sup["Sector Antártico Argentino"] / ant_sup["Total del país"] * 100),
    "partes": int(len(antartida_tratado)), "consultivas": int((antartida_tratado.consultiva_desde != "").sum()), "no_consultivas": int((antartida_tratado.consultiva_desde == "").sum()),
    "originales": int((antartida_tratado.firmante_original == "sí").sum()), "protocolo": int((antartida_tratado.protocolo_ambiental != "").sum()),
    "tr_ini": int(_ant_tr_a.min()), "tr_fin": int(_ant_tr_a.max()), "tr_ult": _ant_tr_u.pais, "tr_ult_anio": int(_ant_tr_u.adhesion[:4]),
    "tr_latam": antartida_tratado[antartida_tratado.pais.isin(["Argentina", "Chile"]) & (antartida_tratado.firmante_original == "sí")].pais.tolist(),
    "zaep": int(_ant_zc["ZAEP"]), "zaea": int(_ant_zc["ZAEA"]), "smh": int(_ant_zc["SMH"]), "arg_zaep": int(_ant_zarg.zonas_protegidas), "arg_zaea": int(_ant_zarg.zonas_administradas), "arg_smh": int(_ant_zarg.sitios_historicos),
    "zaep_top": antartida_zonas_paises.iloc[0].pais, "zaep_top_v": int(antartida_zonas_paises.iloc[0].zonas_protegidas),
    "smh_top": antartida_zonas_paises.sort_values("sitios_historicos").iloc[-1].pais, "smh_top_v": int(antartida_zonas_paises.sitios_historicos.max()),
    "smh_arg_puesto": int((antartida_zonas_paises.sitios_historicos > _ant_zarg.sitios_historicos).sum()) + 1, "zaep_arg_puesto": int((antartida_zonas_paises.zonas_protegidas > _ant_zarg.zonas_protegidas).sum()) + 1,
    "temp": {s: _ant_cambio(n, s) for n, s in ANT_EST.items()}, "temp_fin": int(antartida_temperatura.anio.max()),
    "hielo_ini": int(antartida_hielo.anio.min()), "hielo_fin": int(_ant_hu.anio), "hielo_sep": _ant_r2(_ant_hu.septiembre), "hielo_feb": _ant_r2(_ant_hu.febrero), "hielo_sep_base": _ant_r2(_ant_hb.septiembre), "hielo_feb_base": _ant_r2(_ant_hb.febrero),
    "hielo_sep_min": _ant_r2(antartida_hielo.septiembre.min()), "hielo_sep_min_anio": int(antartida_hielo.loc[antartida_hielo.septiembre.idxmin()].anio),
    "hielo_feb_min": _ant_r2(antartida_hielo.febrero.min()), "hielo_feb_min_anio": int(antartida_hielo.loc[antartida_hielo.febrero.idxmin()].anio),
    "tu_ini": antartida_turismo.temporada.iloc[0], "tu_fin": _ant_tu.temporada, "tu": int(_ant_tu.total), "tu_desembarcan": int(_ant_tu.desembarcan), "tu_crucero": int(_ant_tu.solo_crucero), "tu_campo": int(_ant_tu.campo_profundo),
    "tu_max": int(_ant_tm.total), "tu_max_temp": _ant_tm.temporada, "tu_ini_v": int(antartida_turismo.total.iloc[0]), "tu_pandemia": int(_ant_t21.total),
    "gasto_anio": int(_ant_pu.anio), "gasto": r1(_ant_pu.total), "gasto_ini": int(antartida_presupuesto.anio.iloc[0]), "gasto_ini_v": r1(antartida_presupuesto.total.iloc[0]), "gasto_sosten": r1(_ant_pu.sosten_logistico),
    "gasto_plan": r1(_ant_pu.plan_antartico), "gasto_fuerzas": r1(_ant_pu.fuerzas), "gasto_pct": round(float(_ant_pu.pct_del_gasto_nacional), 3), "gasto_max": r1(_ant_pm.total), "gasto_max_anio": int(_ant_pm.anio),
    "gasto_sosten_pct": r1(_ant_pu.sosten_logistico / _ant_pu.total * 100), "gasto_2020": r1(_ant_p20.total), "irizar_ult": int(antartida_presupuesto[antartida_presupuesto.irizar > 0].anio.max()),
    "fuerzas_desde": 2021, "sosten_desde": int(antartida_presupuesto[antartida_presupuesto.sosten_logistico > 0].anio.min()),
    "barreras_km2": round(float(ant_sup["Barreras de hielo del sector"])), "cancilleria_km2": round(float(ant_sup["Sector según la Cancillería"])), "cancilleria_tierra_km2": round(float(ant_sup["Tierra firme del sector según la Cancillería"])),
    "tu_pub_a": int(antartida_turismo[antartida_turismo.temporada == "2023-24"].publicado.iloc[0]), "tu_pub_b": int(antartida_turismo[antartida_turismo.temporada == "2024-25"].publicado.iloc[0]),
    # Instituto Fueguino de Turismo y Dirección Provincial de Puertos, balance de la temporada: https://www.dpp.gob.ar/web/puerto-de-ushuaia-fuerte-crecimiento-y-amplias-expectativas-por-la-llegada-de-cruceros-a-partir-de-septiembre/
    "ush_temp": "2023-24", "ush_n": 173211, "ush_pct": 64.4,
}


# ---------------------------------------------------------------- salida
# Cuatro decimales en la tabla larga (regla del paquete de datos del autor del 2 de octubre de 2026, confirmada el 11 de noviembre de 2026,
# decisión 1 de docs/roadmap/PLAN_TECNICO.md): se redondea al escribir, mitad hacia arriba como r1(), y no en agregar(), porque "Cómo cambió
# su puesto" lee `largo` antes con todos los decimales y redondear antes podría mover un empate. El + 0.0 evita escribir "-0.0"
_tl_salida = pd.concat(largo, ignore_index=True)
_tl_salida["valor"] = [float(Decimal(float(v)).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)) + 0.0 if pd.notna(v) else v
                       for v in _tl_salida["valor"]]
_tl_salida.to_csv(ORDEN / "tabla_larga.csv", index=False, lineterminator="\n")



# Juegos Olímpicos (sección Deportes, pedido del autor del 12 de diciembre de 2026): las dos tablas que arma una vez por edición
# scripts/olimpicos_historia.py desde Olympedia (datos/manual/olimpicos_*.csv), y las medallas de verano sumadas por deporte para la ficha
# de deportes. Lo que pasa por la tabla larga es territorial: esto no, así que va directo a sus tablas
olim_ediciones = pd.read_csv(RAIZ / "datos" / "manual" / "olimpicos_ediciones.csv", keep_default_na=False)
olim_medallas = pd.read_csv(RAIZ / "datos" / "manual" / "olimpicos_medallas.csv", keep_default_na=False)
olim_verano = olim_ediciones[olim_ediciones.temporada == "verano"].copy()
olim_invierno = olim_ediciones[olim_ediciones.temporada == "invierno"]
assert (olim_verano[["oro", "plata", "bronce"]].sum(axis=1) == olim_verano.medallas).all(), "Juegos Olímpicos: una edición no suma sus medallas"
olim_mv = olim_medallas[olim_medallas.temporada == "verano"]
assert len(olim_mv) == olim_verano.medallas.sum() and olim_invierno.medallas.sum() == 0, "Juegos Olímpicos: las dos tablas no dan lo mismo"
olim_deportes = (olim_mv.pivot_table(index="deporte", columns="medalla", values="anio", aggfunc="count", fill_value=0)
                 .reindex(columns=["oro", "plata", "bronce"], fill_value=0).reset_index())
olim_deportes["medallas"] = olim_deportes[["oro", "plata", "bronce"]].sum(axis=1)
olim_deportes = olim_deportes.merge(olim_mv.groupby("deporte").anio.agg(primera="min", ultima="max").reset_index(), on="deporte")
olim_deportes = olim_deportes.sort_values(["medallas", "oro", "plata", "deporte"], ascending=[False, False, False, True]).reset_index(drop=True)
olim_ult = olim_verano.iloc[-1]
# el último año con oro y sus oros (pueden ser varios), y los años con más medallas (1928, 1936 y 1948 empatan en 7)
olim_oros = olim_mv[olim_mv.medalla == "oro"]
olim_oros_ult = olim_oros[olim_oros.anio == olim_oros.anio.max()]
olim_max = olim_verano[olim_verano.medallas == olim_verano.medallas.max()]
olim_sin = olim_verano[(olim_verano.anio >= 1924) & (olim_verano.medallas == 0)]
olim_atl_max = olim_verano.loc[olim_verano.atletas.idxmax()]
# Los deportistas con más medallas olímpicas (pedido del autor del 13 de diciembre de 2026: "los personajes con mayor cantidad de medallas
# de la historia argentina"). Acá, a diferencia del medallero, una medalla de equipo cuenta para cada integrante, como en la tabla de
# deportistas de Olympedia. Como en esa tabla, no cuentan los que estaban en el plantel y no jugaron ("(no jugó)"): eran suplentes que
# muchas veces no recibían medalla (Óscar Ustari tendría dos oros, y Olympedia le cuenta uno). Olympedia nombra a algunas deportistas por
# su apodo: en la tabla van con el nombre con el que se las conoce (OLIM_NOMBRE). Control: cada medalla individual tiene un solo ganador,
# y las de equipo, sus integrantes
OLIM_NOMBRE = {"Lucha Aymar": "Luciana Aymar", "Sole García": "Soledad García", "Maripi Hernández": "María Paz Hernández",
               "Mechi Margalot": "Mercedes Margalot", "Ceci Rognoni": "Cecilia Rognoni", "Rocío Sánchez": "Rocío Sánchez Moccia"}
olim_mt_filas = []
for _om in olim_mv.itertuples():
    if _om.equipo == "sí":
        _om_quienes = [q.strip() for q in _om.integrantes.split(" · ")]
        assert len(_om_quienes) > 1, f"Juegos Olímpicos: la medalla de equipo de {_om.anio} en {_om.prueba} no tiene integrantes"
    else:
        assert "·" not in _om.ganador and _om.integrantes == "", f"Juegos Olímpicos: la medalla individual de {_om.anio} en {_om.prueba} tiene varios ganadores"
        _om_quienes = [_om.ganador]
    for _om_q in _om_quienes:
        if not _om_q.endswith("(no jugó)"):
            olim_mt_filas.append({"deportista": OLIM_NOMBRE.get(_om_q, _om_q), "anio": int(_om.anio), "deporte": _om.deporte, "medalla": _om.medalla})
olim_mt = pd.DataFrame(olim_mt_filas)
_om_orden = {"oro": 0, "plata": 1, "bronce": 2}
olim_mt["_o"] = olim_mt.medalla.map(_om_orden)
olim_mt = olim_mt.sort_values(["anio", "_o"])
olim_medallistas = (olim_mt.groupby("deportista")
                    .agg(medallas=("medalla", "size"), oro=("medalla", lambda m: int((m == "oro").sum())),
                         plata=("medalla", lambda m: int((m == "plata").sum())), bronce=("medalla", lambda m: int((m == "bronce").sum())),
                         deportes=("deporte", lambda d: " y ".join(dict.fromkeys(d))), primera=("anio", "min"), ultima=("anio", "max"),
                         detalle=("anio", lambda a: " · ".join(f"{x} {m}" for x, m in zip(a, olim_mt.loc[a.index, "medalla"]))))
                    .reset_index())
olim_medallistas = olim_medallistas[olim_medallistas.medallas >= 2].sort_values(
    ["medallas", "oro", "plata", "primera", "deportista"], ascending=[False, False, False, True, True]).reset_index(drop=True)
assert len(OLIM_NOMBRE) == len(set(OLIM_NOMBRE.values())) and set(OLIM_NOMBRE.values()) <= set(olim_medallistas.deportista), \
    "Juegos Olímpicos: un nombre de OLIM_NOMBRE no está en la tabla de deportistas"
olim_mt_max = olim_medallistas[olim_medallistas.medallas == olim_medallistas.medallas.max()]
olim_mt_3 = olim_medallistas[olim_medallistas.medallas >= 3]
olim_mt_oro = olim_medallistas[olim_medallistas.oro == olim_medallistas.oro.max()]
olim_mt_dep3 = olim_mt_3.deportes.value_counts()

# Candidatas a mejor deportista argentina (sección Deportes, pedido del autor del 20 de diciembre de 2026: "la mejor y mayor deportista
# de la historia argentina [...] quiénes pueden ser las candidatas"). La investigación está en docs/roadmap/MEJOR_DEPORTISTA.md y sus
# cifras en datos/manual/deportistas_candidatas.csv, una fila por candidata y medida, con su fuente y la confianza que da. Se publican
# solo las filas de confianza alta, y fuera quedan las que no son de una deportista sola o que Deportes todavía no cubre (DPC_FUERA). Las
# medallas olímpicas de cada candidata salen de la tabla de Olympedia (olim_mt, una medalla de equipo para cada integrante), y las filas
# a mano que hablan de medallas olímpicas tienen que dar lo mismo
DPC_FUERA = {"Las Leonas": "es un equipo", "Silvia Cochetti": "Deportes todavía no cubre los Juegos Paralímpicos",
             "Yanina Martínez": "Deportes todavía no cubre los Juegos Paralímpicos",
             "Nora Vega": "sus títulos mundiales solo tienen fuentes de prensa sin fecha de World Skate"}
dpc_todo = pd.read_csv(RAIZ / "datos" / "manual" / "deportistas_candidatas.csv", keep_default_na=False)
assert set(dpc_todo.confianza) <= {"alta", "media", "baja"}, "Candidatas: una confianza desconocida"
assert set(DPC_FUERA) <= set(dpc_todo.candidata), "Candidatas: un nombre de DPC_FUERA no está en la tabla"
dpc_marcas = dpc_todo[(dpc_todo.confianza == "alta") & ~dpc_todo.candidata.isin(DPC_FUERA)].reset_index(drop=True)
assert (dpc_marcas.url.str.startswith("https://")).all(), "Candidatas: una fila de confianza alta sin dirección de su fuente"
dpc_filas = []
for _dpc_q, _dpc_g in dpc_marcas.groupby("candidata", sort=False):
    _dpc_m = olim_mt[olim_mt.deportista == _dpc_q]
    for _dpc_r in _dpc_g.itertuples():
        _dpc_n = int(re.match(r"\d+", _dpc_r.valor).group()) if re.match(r"\d+", _dpc_r.valor) else None
        if _dpc_r.medida == "Medallas olímpicas":
            assert _dpc_n == len(_dpc_m), f"Candidatas: {_dpc_q} tiene {len(_dpc_m)} medallas olímpicas en Olympedia y no {_dpc_n}"
        elif _dpc_r.medida == "Medalla olímpica":
            assert len(_dpc_m) == 1, f"Candidatas: {_dpc_q} tiene {len(_dpc_m)} medallas olímpicas en Olympedia y no una"
        elif _dpc_r.medida == "Oro olímpico":
            assert _dpc_n == int((_dpc_m.medalla == "oro").sum()), f"Candidatas: los oros olímpicos de {_dpc_q} no dan lo de Olympedia"
    _dpc_d, _dpc_h = (int(x) for x in _dpc_g.epoca.iloc[0].split("-"))
    assert len(set(_dpc_g.deporte)) == 1 and len(set(_dpc_g.epoca)) == 1, f"Candidatas: {_dpc_q} tiene dos deportes o dos épocas"
    dpc_filas.append({"deportista": _dpc_q, "deporte": _dpc_g.deporte.iloc[0], "desde": _dpc_d, "hasta": _dpc_h,
                      "medallas": len(_dpc_m), "oro": int((_dpc_m.medalla == "oro").sum()), "plata": int((_dpc_m.medalla == "plata").sum()),
                      "bronce": int((_dpc_m.medalla == "bronce").sum()),
                      "olimpicas": " · ".join(f"{a} {m}" for a, m in zip(_dpc_m.anio, _dpc_m.medalla)),
                      "marcas": len(_dpc_g), "destacada": f"{_dpc_g.medida.iloc[0]}: {_dpc_g.valor.iloc[0]}"})
deportistas_candidatas = pd.DataFrame(dpc_filas).sort_values(["desde", "deportista"]).reset_index(drop=True)
deportistas_marcas = dpc_marcas.drop(columns=["deporte", "epoca", "confianza"]).rename(columns={"candidata": "deportista"})
# las mujeres en el medallero de verano: las pruebas femeninas y las mixtas (las "abiertas" de la Argentina las ganaron varones)
dpc_mv_muj = olim_mv[olim_mv.categoria.isin(["Mujeres", "Mixto"])]
assert set(olim_mv.categoria) == {"Hombres", "Mujeres", "Mixto", "Abierto"}, "Candidatas: una categoría nueva en las medallas olímpicas"
dpc_mv_oros = dpc_mv_muj[dpc_mv_muj.medalla == "oro"]
dpc_fih = dpc_marcas[dpc_marcas.medida == "Jugadora del Año de la FIH"].copy()
dpc_fih["n"] = dpc_fih.valor.str.extract(r"^(\d+)", expand=False).astype(int)
dpc_fih_max = dpc_fih[dpc_fih.n == dpc_fih.n.max()]
assert len(dpc_fih_max) == 1, "Candidatas: dos deportistas empatan en premios de la FIH"
dpc_fih_anios = [int(a) for a in re.findall(r"\b(?:19|20)\d\d\b", dpc_fih_max.valor.iloc[0])]
assert len(dpc_fih_anios) == dpc_fih_max.n.iloc[0], "Candidatas: los años de los premios de la FIH no coinciden con la cuenta"
dpc_siglo20 = dpc_mv_muj[dpc_mv_muj.anio < 2000]

# La Selección argentina de fútbol y los Mundiales (sección Deportes, segundo PR de docs/roadmap/DEPORTES.md): los partidos y los goles
# en Mundiales que arma scripts/futbol_seleccion.py (base CC0 de M. Jürisoo) y la instancia de cada Mundial, escrita a mano con la FIFA.
# Un partido definido por penales es un empate, como lo cuenta la FIFA, y la definición va aparte
fut_partidos = pd.read_csv(RAIZ / "datos" / "manual" / "futbol_seleccion_partidos.csv", keep_default_na=False)
fut_goles = pd.read_csv(RAIZ / "datos" / "manual" / "futbol_mundiales_goles.csv", keep_default_na=False)
fut_ediciones = pd.read_csv(RAIZ / "datos" / "manual" / "futbol_mundiales.csv", keep_default_na=False)
FUT_INSTANCIA = {"campeon": ("Campeón", 7), "final": ("Subcampeón", 6), "semifinal": ("Semifinal", 5), "cuartos": ("Cuartos de final", 4),
                 "segunda_fase": ("Segunda fase", 3), "octavos": ("Octavos de final", 2), "primera_fase": ("Primera fase", 1),
                 "no_clasifico": ("No clasificó", 0), "no_participo": ("No participó", 0)}
assert set(fut_ediciones.instancia) <= set(FUT_INSTANCIA), "Mundiales: una instancia de futbol_mundiales.csv no está en FUT_INSTANCIA"
fut_m = fut_partidos[fut_partidos.torneo == "Copa del Mundo"]
fut_por_ed = fut_m.groupby("anio").agg(partidos=("resultado", "size"), ganados=("resultado", lambda r: int((r == "ganó").sum())),
                                       empatados=("resultado", lambda r: int((r == "empató").sum())),
                                       perdidos=("resultado", lambda r: int((r == "perdió").sum())),
                                       goles_favor=("goles_argentina", "sum"), goles_contra=("goles_rival", "sum"),
                                       penales_ganados=("penales", lambda p: int((p == "ganó").sum())),
                                       penales_perdidos=("penales", lambda p: int((p == "perdió").sum()))).reset_index()
# el goleador argentino de cada Mundial (puede haber empate: van todos, separados por " · "), sin los goles en contra de los rivales
fut_gj = fut_goles[fut_goles.en_contra == "no"]
_fg = fut_gj.groupby(["anio", "goleador"]).size().reset_index(name="g")
_fg = _fg[_fg.g == _fg.groupby("anio").g.transform("max")]
fut_por_ed = fut_por_ed.merge(_fg.groupby("anio").agg(goleador=("goleador", lambda n: " · ".join(sorted(n))), goles_goleador=("g", "first")).reset_index(),
                              on="anio", how="left")
futbol_mundiales = fut_ediciones.merge(fut_por_ed, on="anio", how="left")
futbol_mundiales.insert(3, "instancia_texto", futbol_mundiales.instancia.map(lambda i: FUT_INSTANCIA[i][0]))
futbol_mundiales.insert(4, "nivel", futbol_mundiales.instancia.map(lambda i: FUT_INSTANCIA[i][1]))
for _fc in ("partidos", "ganados", "empatados", "perdidos", "goles_favor", "goles_contra", "penales_ganados", "penales_perdidos", "goles_goleador"):
    futbol_mundiales[_fc] = futbol_mundiales[_fc].fillna(0).astype(int)
futbol_mundiales["goleador"] = futbol_mundiales.goleador.fillna("")
assert (futbol_mundiales.partidos > 0).equals(futbol_mundiales.participo == "sí"), "Mundiales: un Mundial jugado sin partidos o al revés"
assert futbol_mundiales.partidos.sum() == len(fut_m) and futbol_mundiales.goles_favor.sum() == len(fut_goles), "Mundiales: las tablas no dan lo mismo"
# los goleadores de la Argentina en todos los Mundiales
futbol_mundiales_goleadores = (fut_gj.groupby("goleador")
                               .agg(goles=("anio", "size"), de_penal=("penal", lambda p: int((p == "sí").sum())),
                                    mundiales=("anio", "nunique"), ediciones=("anio", lambda a: " · ".join(str(x) for x in sorted(set(a)))),
                                    primero=("anio", "min"), ultimo=("anio", "max")).reset_index())
futbol_mundiales_goleadores["de_jugada"] = futbol_mundiales_goleadores.goles - futbol_mundiales_goleadores.de_penal
futbol_mundiales_goleadores = futbol_mundiales_goleadores.sort_values(["goles", "primero", "goleador"], ascending=[False, True, True]).reset_index(drop=True)
# las asistencias de la Argentina en los Mundiales, gol por gol, desde 1966 (18 de diciembre de 2026, pedido del autor: "goles y asistencias,
# separados por filtros"): las arma scripts/futbol_asistencias.py con los datos de Opta que publica Sporting Life. Va en su propia tabla, y no
# como una columna de los goles, porque los goles son de uso libre (CC0) y estas no tienen una licencia declarada. Cada gol de esos Mundiales
# está una vez, con su asistente o con el motivo por el que no tiene
futbol_mundiales_asistencias = pd.read_csv(RAIZ / "datos" / "manual" / "futbol_mundiales_asistencias.csv", keep_default_na=False)
_fas = ["fecha", "rival", "goleador", "minuto"]
fut_asi_ini = int(futbol_mundiales_asistencias.anio.min())
_fas_g = fut_goles[fut_goles.anio >= fut_asi_ini]
assert sorted(futbol_mundiales_asistencias[_fas].astype(str).itertuples(index=False, name=None)) == \
    sorted(_fas_g[_fas].astype(str).itertuples(index=False, name=None)), "Mundiales: las asistencias no son de los mismos goles"
assert ((futbol_mundiales_asistencias.asistente == "") != (futbol_mundiales_asistencias.sin_asistente == "")).all(), \
    "Mundiales: un gol sin asistente ni motivo, o con los dos"
fut_asi = (futbol_mundiales_asistencias[futbol_mundiales_asistencias.asistente != ""].groupby("asistente")
           .agg(asistencias=("anio", "size"), mundiales=("anio", "nunique"), primero=("anio", "min")).reset_index()
           .sort_values(["asistencias", "primero", "asistente"], ascending=[False, True, True]).reset_index(drop=True))
# los rivales de la Selección en todos sus partidos, desde el primero, en 1902
futbol_seleccion_rivales = (fut_partidos.groupby("rival")
                            .agg(partidos=("resultado", "size"), ganados=("resultado", lambda r: int((r == "ganó").sum())),
                                 empatados=("resultado", lambda r: int((r == "empató").sum())), perdidos=("resultado", lambda r: int((r == "perdió").sum())),
                                 goles_favor=("goles_argentina", "sum"), goles_contra=("goles_rival", "sum"),
                                 primero=("anio", "min"), ultimo=("anio", "max")).reset_index())
futbol_seleccion_rivales = futbol_seleccion_rivales.sort_values(["partidos", "rival"], ascending=[False, True]).reset_index(drop=True)
fut_tit = futbol_mundiales[futbol_mundiales.instancia == "campeon"]
fut_fin = futbol_mundiales[futbol_mundiales.instancia == "final"]
fut_jug = futbol_mundiales[futbol_mundiales.participo == "sí"]
fut_ult = fut_jug.iloc[-1]
fut_gol = futbol_mundiales_goleadores
fut_riv1 = futbol_seleccion_rivales.iloc[0]
fut_bra = futbol_seleccion_rivales[futbol_seleccion_rivales.rival == "Brasil"].iloc[0]
fut_sel_ult = fut_partidos.iloc[-1]

# Los títulos de Primera División de cada club (sección Deportes, tercer PR de docs/roadmap/DEPORTES.md): los arma scripts/futbol_titulos.py
# con la lista de RSSSF y la de campeones de la AFA, que es el criterio de qué cuenta (cuenta_afa). Queda afuera el título de 1891 que
# RSSSF da compartido con Caledonians y la AFA da solo a Saint Andrew's. Cada título va en uno de tres tramos, uno al lado del otro:
# amateurs de la asociación oficial (1891 a 1934), de las ligas disidentes amateurs (la Federación Argentina de Football, de 1912 a 1914,
# y la Asociación Amateurs de Football, de 1919 a 1926) y profesionales (desde 1931, con la Liga Argentina de Football, que también fue
# disidente, hasta 1934). Las copas nacionales (Copa de la Liga Profesional, Copa Argentina) no son títulos de Primera para la AFA
import collections
tit_todos = pd.read_csv(RAIZ / "datos" / "manual" / "futbol_titulos.csv", keep_default_na=False)
assert set(tit_todos.cuenta_afa) <= {"sí", "no"} and set(tit_todos.era) <= {"amateur", "profesional"}, "Títulos: un valor inesperado en futbol_titulos.csv"
futbol_titulos = tit_todos[tit_todos.cuenta_afa == "sí"].drop(columns="cuenta_afa").reset_index(drop=True)
tit_tramo = ["profesional" if e == "profesional" else "disidente" if d else "amateur" for e, d in zip(futbol_titulos.era, futbol_titulos.liga_disidente)]
tit_x = futbol_titulos.assign(tramo=tit_tramo)
futbol_titulos_clubes = (tit_x.groupby("campeon")
                         .agg(amateur=("tramo", lambda t: int((t == "amateur").sum())), disidente=("tramo", lambda t: int((t == "disidente").sum())),
                              profesional=("tramo", lambda t: int((t == "profesional").sum())), total=("tramo", "size"),
                              primero=("anio", "min"), ultimo=("anio", "max")).reset_index().rename(columns={"campeon": "club"}))
futbol_titulos_clubes = futbol_titulos_clubes.sort_values(["total", "profesional", "primero", "club"], ascending=[False, False, True, True]).reset_index(drop=True)
assert futbol_titulos_clubes.total.sum() == len(futbol_titulos) and (futbol_titulos_clubes[["amateur", "disidente", "profesional"]].sum(axis=1) == futbol_titulos_clubes.total).all()
# los cinco que más ganaron: sin empate en el quinto puesto, para que el grupo sea uno solo
assert futbol_titulos_clubes.total.iloc[4] > futbol_titulos_clubes.total.iloc[5], "Títulos: empate en el quinto puesto, el grupo de los cinco no es uno solo"
tit_cinco = list(futbol_titulos_clubes.club.iloc[:5])
# por década (1890 es de 1890 a 1899, y la última llega hasta el último año con datos)
tit_ult = int(futbol_titulos.anio.max())
tit_x["decada"] = tit_x.anio // 10 * 10
futbol_titulos_decadas = (tit_x.groupby("decada")
                          .agg(titulos=("campeon", "size"), de_los_cinco=("campeon", lambda c: int(c.isin(tit_cinco).sum())),
                               clubes_campeones=("campeon", "nunique"), campeones=("campeon", lambda c: " · ".join(dict.fromkeys(c)))).reset_index())
futbol_titulos_decadas.insert(1, "periodo", [f"{d} a {min(d + 9, tit_ult)}" for d in futbol_titulos_decadas.decada])
futbol_titulos_decadas.insert(4, "de_los_demas", futbol_titulos_decadas.titulos - futbol_titulos_decadas.de_los_cinco)
# quién tuvo más títulos en cada año: los períodos en que un club tuvo más que todos los demás (sin empate)
tit_acum, tit_solos, tit_arriba = collections.Counter(), [], []
for _ta in range(int(futbol_titulos.anio.min()), tit_ult + 1):
    tit_acum.update(futbol_titulos.campeon[futbol_titulos.anio == _ta])
    _tm = max(tit_acum.values())
    _tq = sorted(k for k, v in tit_acum.items() if v == _tm)
    tit_arriba.append((_ta, _tq))
    if len(_tq) == 1 and tit_solos and tit_solos[-1]["club"] == _tq[0] and tit_solos[-1]["hasta"] == _ta - 1:
        tit_solos[-1]["hasta"] = _ta
    elif len(_tq) == 1:
        tit_solos.append({"club": _tq[0], "desde": _ta, "hasta": _ta})
tit_lider = tit_solos[-1]
assert tit_lider["hasta"] == tit_ult and tit_lider["club"] == tit_cinco[0], "Títulos: el que más tiene hoy no es el primero de la tabla"
# el período más largo antes del actual, y los clubes que estuvieron arriba (solos o empatados) entre ese período y el actual
tit_ant = max(tit_solos[:-1], key=lambda x: (x["hasta"] - x["desde"], -x["desde"]))
tit_entre = list(dict.fromkeys(c for a, q in tit_arriba if tit_ant["hasta"] < a < tit_lider["desde"] for c in q if c != tit_ant["club"]))
tit_pro = futbol_titulos[futbol_titulos.era == "profesional"]
tit_ama = futbol_titulos_clubes.assign(_a=futbol_titulos_clubes.amateur + futbol_titulos_clubes.disidente).sort_values("_a", ascending=False).iloc[0]
tit_ama_anios = futbol_titulos.anio[(futbol_titulos.campeon == tit_ama.club) & (futbol_titulos.era == "amateur")]
tit_dec = futbol_titulos_decadas
tit_rec_desde = tit_ult // 10 * 10 - 10
tit_rec = futbol_titulos[futbol_titulos.anio >= tit_rec_desde]
tit_por_torneo = futbol_titulos.groupby("torneo").anio

# La temporada de la Liga Profesional (Deportes, cuarto PR, 13 de diciembre de 2026): los partidos y los goles de la temporada en curso, de la
# API de ESPN (scripts/futbol_lpf.py, que 01 baja y controla: los goles suman cada resultado y la tabla da la de ESPN). La temporada es la más
# reciente con algún partido jugado de la fase regular: entre una que terminó y la próxima, sigue la que terminó. La tabla es la de la fase
# regular del Apertura y del Clausura sumados, como la tabla anual de la AFA (que desde 2025 da un título: futbol_titulos.csv). La tabla, la
# evolución y los goleadores salen de las mismas funciones que controla la captura
import futbol_lpf as LPF
lpf_todos = LPF.leer_csv(RAIZ / "datos" / "crudo" / LPF.ARCHIVO_PARTIDOS)
lpf_goles_todos = LPF.leer_csv(RAIZ / "datos" / "crudo" / LPF.ARCHIVO_GOLES)
lpf_anio = LPF.temporada_actual(lpf_todos)
assert lpf_anio, "futbol_lpf_partidos.csv no tiene ningún partido jugado de la fase regular"
lpf_p = [p for p in lpf_todos if int(p["temporada"]) == lpf_anio]
lpf_jug = [p for p in lpf_p if p["jugado"] == "sí"]
lpf_t = LPF.tabla(lpf_todos, lpf_anio)
lpf_tt = {t: LPF.tabla(lpf_todos, lpf_anio, t) for t in ("Apertura", "Clausura")}
futbol_temporada_tabla = pd.DataFrame([{
    "puesto": q, "club": c, "puntos": lpf_t[c]["puntos"],
    "puntos_apertura": lpf_tt["Apertura"].get(c, {}).get("puntos", 0), "puntos_clausura": lpf_tt["Clausura"].get(c, {}).get("puntos", 0),
    "jugados": lpf_t[c]["pj"], "ganados": lpf_t[c]["g"], "empatados": lpf_t[c]["e"], "perdidos": lpf_t[c]["p"],
    "goles_favor": lpf_t[c]["gf"], "goles_contra": lpf_t[c]["gc"], "diferencia": lpf_t[c]["gf"] - lpf_t[c]["gc"]} for q, c in LPF.posiciones(lpf_t)])
futbol_temporada_evolucion = pd.DataFrame([{"club": c, "partido": i + 1, "puntos": v}
                                           for c, serie in LPF.evolucion(lpf_todos, lpf_anio).items() for i, v in enumerate(serie)])
# un jugador que cambió de club en la temporada va en una fila, con sus clubes en el orden en que hizo goles con cada uno ("Talleres de
# Córdoba · Vélez Sarsfield"), como los goleadores de cada Mundial
futbol_temporada_goleadores = pd.DataFrame([{"jugador": j["jugador"], "club": " · ".join(j["clubes"]), "goles": j["goles"],
                                             "de_jugada": j["goles"] - j["de_penal"], "de_penal": j["de_penal"]}
                                            for j in LPF.goleadores(lpf_goles_todos, lpf_anio).values()])
futbol_temporada_goleadores = futbol_temporada_goleadores.sort_values(["goles", "de_jugada", "jugador"], ascending=[False, False, True]).reset_index(drop=True)
# la zona de cada club en cada torneo, de la tabla de posiciones de ESPN (14 de diciembre de 2026): la de cada partido de la fase regular es la
# de los dos clubes, o "interzonal". La que ESPN le pone a cada partido no sirve: a los interzonales les pone una de las dos, y en el Clausura
# 2026 tenía mal la de 126 partidos entre clubes de la misma zona
lpf_zonas = {(int(z["temporada"]), z["torneo"], z["club"]): z["zona"] for z in LPF.leer_csv(RAIZ / "datos" / "crudo" / LPF.ARCHIVO_ZONAS)}
for _lpz in lpf_jug:
    if _lpz["fase"] == "regular":
        _lpz_a, _lpz_b = (lpf_zonas.get((lpf_anio, _lpz["torneo"], c)) for c in (_lpz["local"], _lpz["visitante"]))
        assert _lpz_a and _lpz_b, f"futbol_lpf_zonas.csv no tiene la zona de {_lpz['local']} o de {_lpz['visitante']} en el {_lpz['torneo']} {lpf_anio}"
        _lpz["zona"] = _lpz_a if _lpz_a == _lpz_b else "interzonal"
futbol_temporada_partidos = pd.DataFrame(lpf_jug)[["fecha", "torneo", "fase", "zona", "local", "goles_local", "goles_visitante", "visitante",
                                                    "penales_local", "penales_visitante", "pasa"]]
futbol_temporada_partidos["fase"] = futbol_temporada_partidos.fase.map(
    {"regular": "fase regular", "octavos": "octavos de final", "cuartos": "cuartos de final", "semifinal": "semifinal", "final": "final"})
# los goles y los penales como números (14 de diciembre de 2026: llegaban como el texto del CSV de la captura, y en la página "10" quedaba
# antes que "9"), y los penales vacíos en los partidos que no se definieron así
for _lpz_c in ("goles_local", "goles_visitante"):
    futbol_temporada_partidos[_lpz_c] = futbol_temporada_partidos[_lpz_c].astype(int)
for _lpz_c in ("penales_local", "penales_visitante"):
    futbol_temporada_partidos[_lpz_c] = pd.to_numeric(futbol_temporada_partidos[_lpz_c].replace("", None)).astype("Int64")
# cómo terminó cada partido (14 de diciembre de 2026), con un nombre que no se confunda con la fase ("final" es también la final del torneo)
futbol_temporada_partidos["como_termino"] = [{"STATUS_FULL_TIME": "tiempo reglamentario", "STATUS_FINAL_AET": "alargue",
                                              "STATUS_FINAL_PEN": "penales"}[p["estado"]] for p in lpf_jug]
# lo que dicen los textos: quién lleva más puntos (o los que empatan), el siguiente, los campeones de cada torneo de la temporada y el goleador
lpf_lider = futbol_temporada_tabla[futbol_temporada_tabla.puesto == 1]
lpf_seg = futbol_temporada_tabla[futbol_temporada_tabla.puesto == futbol_temporada_tabla.puesto[futbol_temporada_tabla.puesto > 1].min()]
lpf_campeones = {p["torneo"]: p["pasa"] for p in lpf_jug if p["fase"] == "final"}
lpf_gol = futbol_temporada_goleadores[futbol_temporada_goleadores.goles == futbol_temporada_goleadores.goles.max()]
lpf_ult = max(p["fecha"] for p in lpf_jug)
lpf_reg = [p for p in lpf_p if p["fase"] == "regular"]
# desde qué partido el primero tiene más puntos que cualquier otro equipo después de la misma cantidad de partidos (solo o empatado), sin
# volver a quedar atrás: se compara a cada equipo con los que jugaron al menos esos partidos
lpf_ev = LPF.evolucion(lpf_todos, lpf_anio)


def _lpf_punta(club):
    serie, desde = lpf_ev.get(club, []), None
    for k in range(len(serie), 0, -1):
        if serie[k - 1] < max(s[k - 1] for s in lpf_ev.values() if len(s) >= k):
            break
        desde = k
    return desde


# El último torneo y los últimos partidos (14 de diciembre de 2026, sobre el cuarto PR de Deportes): el torneo del último partido jugado de la
# temporada, con la tabla de su fase regular en cada zona y hasta dónde llegó cada club en las eliminatorias, y los partidos del último día que
# se jugó y de los tres anteriores (una fecha va de viernes a lunes). La tabla de cada zona es la de LPF.tabla, la que la captura compara con la
# de ESPN, y su orden el de LPF.posiciones
lpf_ut_ult = max(lpf_jug, key=lambda p: (p["fecha"], int(p["id"])))
lpf_ut_torneo = lpf_ut_ult["torneo"]
lpf_ut_p = [p for p in lpf_jug if p["torneo"] == lpf_ut_torneo]
lpf_ut_tabla = LPF.tabla(lpf_todos, lpf_anio, lpf_ut_torneo)
lpf_ut_zona = {c: lpf_zonas.get((lpf_anio, lpf_ut_torneo, c)) for c in lpf_ut_tabla}
assert all(lpf_ut_zona.values()), f"futbol_lpf_zonas.csv no tiene la zona de cada club del {lpf_ut_torneo} {lpf_anio}"
lpf_ut_llego = {}
for _lpu_f in LPF.FASES[1:]:
    for _lpu in lpf_ut_p:
        if _lpu["fase"] == _lpu_f:
            lpf_ut_llego[_lpu["local"]] = lpf_ut_llego[_lpu["visitante"]] = _lpu_f
lpf_ut_final = next((p for p in lpf_ut_p if p["fase"] == "final"), None)
if lpf_ut_final:
    lpf_ut_llego[lpf_ut_final["pasa"]] = "campeón"
# mientras se juegan los octavos, los clubes que todavía no jugaron el suyo quedan sin fase, y la página marca a los ocho primeros de cada
# zona (14 de diciembre de 2026: un control de 16 clubes en las eliminatorias frenaba la actualización con los octavos a medio jugar)
LPF_UT_LLEGO = {"octavos": "octavos de final", "cuartos": "cuartos de final", "semifinal": "semifinal", "final": "final", "campeón": "campeón"}
lpf_ut_filas = []
for _lpu_z in sorted(set(lpf_ut_zona.values())):
    _lpu_t = {c: v for c, v in lpf_ut_tabla.items() if lpf_ut_zona[c] == _lpu_z}
    for _lpu_q, _lpu_c in LPF.posiciones(_lpu_t):
        _lpu_v = _lpu_t[_lpu_c]
        lpf_ut_filas.append({"zona": _lpu_z, "puesto": _lpu_q, "club": _lpu_c, "puntos": _lpu_v["puntos"], "jugados": _lpu_v["pj"],
                             "ganados": _lpu_v["g"], "empatados": _lpu_v["e"], "perdidos": _lpu_v["p"], "goles_favor": _lpu_v["gf"],
                             "goles_contra": _lpu_v["gc"], "diferencia": _lpu_v["gf"] - _lpu_v["gc"],
                             "hasta_donde_llego": LPF_UT_LLEGO.get(lpf_ut_llego.get(_lpu_c), "")})
futbol_temporada_zonas = pd.DataFrame(lpf_ut_filas)
assert futbol_temporada_zonas.zona.value_counts().nunique() == 1, f"las zonas del {lpf_ut_torneo} {lpf_anio} no tienen los mismos clubes"
# en qué está el torneo: la fase regular, las eliminatorias o terminado. Lo que dicen los textos: el primero de cada zona (o los que empatan)
lpf_ut_estado = "terminado" if lpf_ut_final else "eliminatorias" if any(p["fase"] != "regular" for p in lpf_ut_p) else "regular"
lpf_ut_lideres = {}
for _lpu_z, _lpu_t in futbol_temporada_zonas.groupby("zona"):
    lpf_ut_lideres[_lpu_z] = {"clubes": list(_lpu_t.club[_lpu_t.puntos == _lpu_t.puntos.max()]), "puntos": int(_lpu_t.puntos.max())}
# los partidos del último día que se jugó y de los tres anteriores, del mismo torneo
lpf_ud_desde = str((pd.Timestamp(lpf_ut_ult["fecha"]) - pd.Timedelta(days=3)).date())
lpf_ud = [p for p in lpf_ut_p if p["fecha"] >= lpf_ud_desde]
lpf_ud_desde = min(p["fecha"] for p in lpf_ud)
lpf_ud_goles = sum(int(p["goles_local"]) + int(p["goles_visitante"]) for p in lpf_ud)
lpf_ut_goles = sum(int(p["goles_local"]) + int(p["goles_visitante"]) for p in lpf_ut_p)


def lpf_dia(d):
    d = pd.Timestamp(d)
    return f"{d.day} de {MES[d.month - 1]} de {d.year}"


def lpf_periodo(d0, d1):
    """Los días de un tramo, para la descripción: el 12 de diciembre de 2026, del 6 al 9 de noviembre de 2026 o del 30 de octubre al 2 de
    noviembre de 2026"""
    d0, d1 = pd.Timestamp(d0), pd.Timestamp(d1)
    if d0 == d1:
        return f"el {lpf_dia(d1)}"
    if d0.year != d1.year:
        return f"del {lpf_dia(d0)} al {lpf_dia(d1)}"
    return f"del {d0.day} al {lpf_dia(d1)}" if d0.month == d1.month else f"del {d0.day} de {MES[d0.month - 1]} al {lpf_dia(d1)}"

# El historial entre clubes (quinto PR de Deportes, 14 de diciembre de 2026, docs/roadmap/DEPORTES.md): los partidos de Primera desde 1891 que
# transcribe scripts/futbol_historial.py de las páginas de la RSSSF (datos/manual/futbol_partidos_historia.csv, se corre a mano). Las dos tablas
# van aparte de las de las fichas, como las de Rutas comerciales: la página baja solo el archivo del club elegido (sitio/datos/historial/, que
# arma 03 con scripts/futbol_historial_sitio.py desde la tabla de los partidos) y las tablas, quien las descarga. Del par que muestra la ficha
# al abrirla (Boca Juniors y River Plate) sale el texto que queda escrito en la página: el mismo que calcula la página con el archivo del club
import futbol_historial_sitio
hc_filas = futbol_historial_sitio.leer()
pd.DataFrame(hc_filas).to_csv(SITIO / "futbol_historial_partidos.csv", index=False, lineterminator="\n")
hc_todas = futbol_historial_sitio.series_todas(hc_filas)
pd.DataFrame(hc_todas).to_csv(SITIO / "futbol_historial_series.csv", index=False, lineterminator="\n")
hc_indice, hc_por_club = futbol_historial_sitio.calcular(hc_filas)
hc_def = futbol_historial_sitio.duelo(hc_indice, hc_por_club, "Boca Juniors", "River Plate")
# los clásicos para el texto de su ficha, del más parejo al menos parejo (el mismo orden que la lista de la página), y la serie más jugada
hc_nom = [c["nombre"] for c in hc_indice["clubes"]]
def hc_par(s):
    return {"a": hc_nom[s["a"]], "b": hc_nom[s["b"]], "pj": s["pj"], "ga": s["ga"], "e": s["e"], "gb": s["gb"], "paridad": s["paridad"]}
hc_tipos = collections.Counter(x["tipo"] for x in hc_filas)




tablas = {
    "energia_hogares": anual[["anio", "total", "residencial", "resto", "pct_residencial",
                              "idx_residencial", "idx_resto", "idx_demanda", "idx_emae"]],
    "energia_estacionalidad": perfil.round(0),
    "centrales": centrales,
    "potencia_instalada": potencia.round(1),
    "gas_usuario_provincias": gas_usuario_provincias,
    "gas_usuario_serie": gas_usuario_serie,
    "gas_usuario_mensual": gas_usuario_mensual,
    "nacimientos": nac_df,
    "madres_adolescentes_provincias": ado_prov.round(1),
    "aprender_diagnostico": dx,
    "aprender_departamentos": dx_dep,
    "suicidio_serie": tasa_sui,
    "suicidio_provincias": sui_prov,
    "suicidio_edad_sexo": edad,
    "muertes_violentas": muertes,
    "empleo_provincias": emp,
    "mortalidad_infantil_provincias": mi_prov,
    "sube_dia_habil": sube_m[["periodo", "t"] + MODOS].round({"t": 4}),
    "pisa_argentina_ocde": pisa.round(1),
    "escolarizacion_secundaria_provincias": esc_prov[["codigo_indec", "territorio", "tasa_inicio", "tasa_final"]].round(1),
    "aprender_provincias": ap_prov.round(1),
    "areas_protegidas_provincias": area,
    "parques_nacionales_historia": pn_hist.round(0),
    "especies_areas_nacionales": esp,
    "visitas_parques_nacionales": visitas,
    "turistas_no_residentes_anual": receptivo,
    "viajeros_hoteles_anual": hoteles,
    "turistas_extranjeros_provincias": etp,
    "parques_nacionales_lista": pn_lista.round({"hectareas": 0, "lat": 4, "lng": 4}),
    "patentamientos_anual": patent,
    "patentamientos_provincias": pat_prov[["codigo_indec", "territorio", "autos", "motos", "autos_1000", "motos_1000"]],
    "nombres_top": nombres_top,
    "nombres_serie": nombres_serie,
    "desembarques_especies": pesca,
    "desembarques_top": pesca_top,
    "pesca_continental": rio,
    "pesca_continental_provincias": pesca_rio_prov,
    "soja_departamentos": soja_departamentos,
    "soja_provincias": soja_provincias,
    "soja_pais": sj_pais,
    "dengue_pais": dengue_pais,
    "dengue_provincias": dengue_provincias,
    "vacunas_provincias": vacunas_provincias,
    "vacunas_serie": vacunas_serie,
    "visitas_por_parque": visitas_parque,
    **({"precio_consumo": precio_consumo} if precio_consumo is not None else {}),
    "carne_vacuna": carne.round(1),
    "vino_mercado_interno": vino,
    "yerba_molino": yerba,
    "glaciares_provincias": glaciares,
    "cumbres_ign": cumbres[["id", "nombre", "nombre_ign", "provincia", "codigo_indec", "altura_m", "lat", "lon"]],
    "antartida_instalaciones": antartida_instalaciones, "antartida_bases": antartida_bases, "antartida_paises": antartida_paises,
    "antartida_reclamos": antartida_reclamos, "antartida_tratado": antartida_tratado, "antartida_tratado_serie": antartida_tratado_serie,
    "antartida_zonas_paises": antartida_zonas_paises, "antartida_temperatura": antartida_temperatura, "antartida_hielo": antartida_hielo,
    "antartida_turismo": antartida_turismo, "antartida_presupuesto": antartida_presupuesto,
    "clima_desvio": clima,
    "ocde_comparacion": ocde_tabla,
    "cruces_provincias": cru.round(3),
    "capitales": capitales.round(3),
    "capitales_eph": capitales_eph.round(3),
    **({"ingresos_aglomerados": ipa_tabla} if ipa_tabla is not None else {}),
    "desocupacion_aglomerados": desocupacion_aglomerados,
    "desocupacion_serie": desocupacion_serie,
    "informalidad_aglomerados": informalidad_aglomerados,
    "informalidad_grupos": informalidad_grupos,
    "divorcios_matrimonios": divorcios_matrimonios,
    "divorcios_provincias": divorcios_provincias,
    "divorcios_jurisdicciones": divorcios_jurisdicciones,
    "divorcios_duracion": divorcios_duracion,
    "estado_conyugal_serie": estado_conyugal_serie,
    "estado_conyugal_aglomerados": estado_conyugal_aglomerados,
    "hijos_padres_separados": hijos_padres_separados,
    "empleo_puestos": empleo_puestos,
    "empleo_registrado_modalidad": empleo_registrado_modalidad,
    "pobreza_aglomerados": pobreza_aglomerados,
    "esperanza_vida_provincias": ev,
    "censo2022_provincias": censo,
    "cobertura_tipo_provincias": cobertura_tipo_provincias,
    "internet_fijo_provincias": internet_fijo,
    "exportaciones_provincias": exp_prov,
    "extranjeros_provincias": extranjeros,
    "fiscal_provincias": fiscal,
    "coparticipacion_provincias": coparticipacion,
    "deuda_provincias": deuda_provincias,
    "abandono_provincias": abandono_provincias,
    "abandono_pais": abandono_pais,
    "telefonia_fija_provincias": telefonia_fija_provincias,
    "telefonia_fija_pais": telefonia_fija_pais,
    "tv_paga_provincias": tv_paga_provincias,
    "tv_paga_pais": tv_paga_pais,
    "cobertura_suelo_provincias": cobertura_suelo_provincias,
    "cobertura_suelo_pais": cobertura_suelo_pais,
    "emisiones_provincias": emisiones_provincias,
    "emisiones_provincias_serie": emisiones_provincias_serie,
    "emisiones_pais": emisiones_pais,
    "medicos_provincias": medicos_provincias,
    "hospitales_provincias": hospitales_provincias,
    "distancia_hospital_provincias": distancia_hospital_provincias,
    "escuelas_primarias_provincias": escuelas_primarias_provincias,
    "escuelas_secundarias_provincias": escuelas_secundarias_provincias,
    "privadas_aprender_departamentos": privadas_aprender,
    "sociedades_provincias": sociedades_provincias,
    "sociedades_pais": sociedades_pais,
    "puestos_provincias": puestos_provincias,
    "pobreza_provincias": pobreza_provincias,
    "censos_provincias": censos_provincias,
    "censos_pais": censos_pais,
    "inflacion_personal": inflacion_personal,
    "elecciones_presidenciales": presidenciales,
    "congreso_composicion": congreso,
    "mujeres_congreso": mujeres_congreso,
    "mujeres_congreso_provincias": mujeres_congreso_provincias,
    "anios_congreso": anios_congreso,
    "presupuesto_votos": presupuesto_votos,
    "representacion_provincias": representacion,
    "envejecimiento_provincias": envejec,
    "mortalidad_infantil_causas": mi_causas,
    "causas_muerte_provincias": causas_muerte,
    "causas_muerte_ranking": causas_muerte_ranking.drop(columns=["clave", "k_sexo", "k_edad"]),
    "causas_muerte_serie": causas_muerte_serie,
    "causas_muerte_edades": causas_muerte_edades,
    "causas_poco_precisas_provincias": causas_poco_precisas_provincias,
    "causas_poco_precisas_pais": causas_poco_precisas_pais,
    "defunciones_1914": defunciones_1914,
    "mortalidad_historica": mortalidad_historica,
    "olimpicos_ediciones": olim_ediciones,
    "olimpicos_medallas": olim_medallas,
    "olimpicos_deportes": olim_deportes,
    "olimpicos_medallistas": olim_medallistas,
    "deportistas_candidatas": deportistas_candidatas,
    "deportistas_marcas": deportistas_marcas,
    "futbol_mundiales": futbol_mundiales,
    "futbol_mundiales_goleadores": futbol_mundiales_goleadores,
    "futbol_mundiales_goles": fut_goles,
    "futbol_mundiales_asistencias": futbol_mundiales_asistencias,
    "futbol_seleccion_rivales": futbol_seleccion_rivales,
    "futbol_seleccion_partidos": fut_partidos,
    "futbol_titulos": futbol_titulos,
    "futbol_titulos_clubes": futbol_titulos_clubes,
    "futbol_titulos_decadas": futbol_titulos_decadas,
    "futbol_temporada_tabla": futbol_temporada_tabla, "futbol_temporada_evolucion": futbol_temporada_evolucion,
    "futbol_temporada_goleadores": futbol_temporada_goleadores, "futbol_temporada_partidos": futbol_temporada_partidos,
    "futbol_temporada_zonas": futbol_temporada_zonas,
    "transito_provincias": transito_provincias,
    "transito_pais": transito_pais,
    "madres_adolescentes_nse": nse_ado,
    "envejecimiento_pais": envejec_pais,
    "piramide_poblacion": piramide,
    "chicos_escuela_provincias": chicos_escuela,
    "poblacion_proyectada_provincias": pob_proy,
    "exportaciones_rubros_anual": se_rubros,
    **{k: v for k, v in {"balanza_comercial": balanza_comercial, "importaciones_usos": importaciones_usos, "importaciones_origen": importaciones_origen,
                         "cuenta_corriente": cuenta_corriente, "riesgo_pais": riesgo_pais, "reservas_bcra": reservas_bcra, "reservas_factores": reservas_factores, "reservas_netas": reservas_netas,
                         "bcra_variables": bcra_variables, "bcra_variables_lista": bcra_variables_lista}.items() if v is not None},
    **({"exportaciones_destinos": se_destinos} if se_destinos is not None else {}),
    **({"exportaciones_complejos": se_complejos} if se_complejos is not None else {}),
    **({"empresas_provincias": empresas, "empresas_serie_pais": empresas_serie, "empresas_tamano_sector": empresas_tamano_sector}
       if empresas is not None else {}),
    **({"rotacion_laboral": rotacion} if rotacion is not None else {}),
    **({"jubilaciones_aportantes": jubil} if jubil is not None else {}),
    **({"haberes_previsionales": haberes} if haberes is not None else {}),
    **({"calendario_indec": calendario_indec} if calendario_indec is not None else {}),
    **({"pensiones_invalidez": pinv_pais, "pensiones_invalidez_provincias": pinv_prov} if pinv_pais is not None else {}),
    **({"auh_provincias": auh_prov, "asignaciones_cobertura": auh_cob} if auh_prov is not None else {}),
    **({"prestacion_desempleo": dsm_pais, "prestacion_desempleo_provincias": dsm_prov} if dsm_pais is not None else {}),
    "presidentes": presidentes,
    **({"confianza_gobierno": icg_serie, "confianza_gobierno_gobiernos": icg_gobiernos, "confianza_gobierno_elecciones": icg_elecciones} if icg_serie is not None else {}),
    **({"confianza_consumidor": cco_serie} if cco_serie is not None else {}),
    **({"expectativas_inflacion": exi_serie} if exi_serie is not None else {}),
    "corte_jueces": corte_jueces, "corte_composicion": corte_composicion, "corte_presidentes": corte_presidentes,
    "corte_casos": corte_casos, "justicia_federal_provincias": justicia_federal, "fiscalias_defensorias_federales": mp_federal, "justicia_provincias": justicia_provincias,
    "voto_legisladores_y_provincia": rep_voto,
    "apoyo_gobierno_provincias": apoyo[["anio", "codigo_indec", "territorio", "presidente", "apoyo", "votos", "atn_hab", "otras_hab"]],
    "transferencias_provincias": transf[["anio", "codigo_indec", "territorio", "atn", "otras", "ley", "atn_hab", "otras_hab", "ley_hab", "atn_indice", "otras_indice", "pob"]],
    "transferencias_serie": transf_serie,
    "transferencias_acumulado": acum_t,
    "gabinetes_origen": gabinetes,
    "ministros_provincias": ministros_prov,
    "pobreza_serie": pobreza[["periodo", "anio", "semestre", "t", "pobreza_personas", "indigencia_personas", "pobreza_hogares", "indigencia_hogares"]],
    "pobreza_ninez": pobreza_ninez,
    # petróleo y gas (etapa 18)
    "hidrocarburos_mensual": hidro_m,
    "hidrocarburos_anual": hidro_a,
    "hidrocarburos_provincias": hidro_prov,
    "hidrocarburos_empresas": hidro_emp,
    "pozos_tipo": pozos_tipo,
    "pozos_provincias": pozos_prov,
    "fracturas_anual": fracturas,
    "diseno_pozos_vm": diseno_vm,
    "pozos_terminados": pozos_term,
    "pozos_terminados_provincias": pozos_term_prov,
    "productividad_vm": productividad_vm,
    "pozos_no_convencionales": pozos_nc,
    "areas_produccion": areas_prod,
    "areas_serie": areas_serie,
    "curvas_vm": curvas_vm,
    "reservas_hidrocarburos": reservas,
    "reservas_provincias": reservas_prov,
    "regalias_provincias": reg_prov,
    "regalias_crudo_serie": regalias_serie,
    "balanza_energetica": balanza,
    "mundo_hidrocarburos": mundo_hidro,
    # construcción y vivienda (etapa 18)
    "empleo_construccion_provincias": empleo_sec,
    "empleo_construccion_serie": empleo_constr_serie,
    "isac_mensual": isac_m,
    "isac_anual": isac_anual,
    "isac_insumos": isac_insumos,
    "obra_publica_provincias": obra_publica_provincias,
    "obra_publica_serie": obra_publica_serie,
    "permisos_mensual": permisos_mensual,
    "hipotecas_mensual": hipotecas_mensual,
    "subsidios_energia": subsidios_energia,
    "combustibles_provincias": combustibles_provincias,
    "combustibles_mensual": combustibles_mensual,
    "combustibles_anual": combustibles_anual,
    "dolar_inversion_trimestral": dolar_inversion_trimestral,
    "compras_dolares_anual": compras_dolares_anual,
    "electricidad_provincias": electricidad_provincias,
    "electricidad_serie": electricidad_serie,
    "electricidad_mensual": electricidad_mensual,
    "electricidad_sectores": electricidad_sectores,
    "salarios_provincias": salarios_provincias,
    "salarios_serie": salarios_serie,
    "salario_docente": salario_docente,
    "salario_docente_serie": salario_docente_serie,
    "inversion_educativa": inversion_educativa,
    "inversion_educativa_serie": inversion_educativa_serie,
    "delitos_serie": delitos_serie,
    "delitos_tipo": delitos_tipo,
    "homicidios_provincias": homicidios_provincias,
    "robos_provincias": robos_provincias,
    "seguridad_serie_prov": seguridad_serie_prov,
    "carceles_serie": carceles_serie,
    "carceles_provincias": carceles_provincias,
    "turismo_dolar_mensual": turismo_dolar_mensual,
    "nafta_dolares_mensual": nafta_dolares_mensual,
    "nafta_dolares_anual": nafta_dolares_anual,
    "exportaciones_dolar_trimestral": exportaciones_dolar_trimestral,
    "exportaciones_cantidades_anual": exportaciones_cantidades_anual,
    "inflacion_mensual": inflacion_mensual,
    "inflacion_anual": inflacion_anual,
    "inflacion_regiones": inflacion_regiones,
    "inflacion_rubros": inflacion_rubros,
    "inflacion_detalle": inflacion_detalle,
    "tarifa_luz": tarifa_luz,
    "canasta_mensual": canasta_mensual,
    "salario_minimo_canasta": smv_canasta,
    "canasta_regiones": canasta_regiones,
    "adulto_equivalente": adulto_equivalente,
    "salario_real_mensual": salario_real_mensual,
    "canasta_crianza": canasta_crianza,
    **({"mayoristas_mensual": mayoristas_mensual} if mayoristas_mensual is not None else {}),
    "sectores_empleo": sectores_empleo,
    **({"crianza_salario": crianza_salario} if crianza_salario is not None else {}),
    "industria_ramas": industria_ramas,
    "produccion_mensual": produccion_mensual,
    **({"comercio_socios": cmx_socios, "comercio_socios_historia": cmx_hist} if cmx_socios is not None else {}),
    **({"comercio_rubro_pais": comercio_rubro_pais, "comercio_valor_kilo": comercio_valor_kilo} if comercio_rubro_pais is not None else {}),
    "actividad_mensual": actividad_mensual,
    "actividad_anual": actividad_anual,
    "actividad_sectores": actividad_sectores,
    "supermercados_mensual": supermercados_mensual,
    "supermercados_provincias": supermercados_provincias,
    "nacidos_otro_pais_provincias": nacidos_otro_pais_provincias,
    "nacidos_otro_pais_paises": nacidos_otro_pais_paises,
    "migraciones_departamentos": migraciones_departamentos,
    "empleo_mujeres_departamentos": empleo_mujeres_departamentos,
    "empleo_mujeres_provincias": empleo_mujeres_provincias,
    "empleo_mujeres_edad": empleo_mujeres_edad,
    "maddison_argentina": maddison_argentina,
    "maddison_paises": maddison_paises,
    "maddison_crisis": maddison_crisis,
    "maddison_periodos": maddison_periodos,
    "maddison_fuentes": maddison_fuentes,
    "refugio_solicitudes": refugio_solicitudes,
    "refugio_nacionalidades": refugio_nacionalidades,
    "refugio_acnur": refugio_acnur,
    "migracion_censos": migracion_censos,
    "radicaciones_anual": radicaciones_anual,
    "radicaciones_nacionalidad": radicaciones_nacionalidad,
    "argentinos_exterior": argentinos_exterior,
    "argentinos_exterior_destinos": argentinos_exterior_destinos,
    "cuentas_nacion": cuentas_nacion,
    "gasto_nacion_tipo": gasto_nacion_tipo,
    "recaudacion_anual": recaudacion_anual,
    "recaudacion_impuestos": recaudacion_impuestos,
    "deuda_pbi": deuda_pbi,
    "empleo_publico_provincias": empleo_publico_provincias,
    "dotacion_nacion": dotacion_nacion,
    "impuestos_provinciales": impuestos_provinciales,
    "costo_construccion": costo,
    "costo_anual": costo_anual,
    "vivienda_provincias": vivienda_prov,
    "vivienda_departamentos": vivienda_dep,
}
# Redondeo único (pedido del autor, octubre de 2026): las tablas guardan cuatro decimales y cada número se redondea una sola vez,
# al mostrarlo. Antes se guardaban con dos y el gráfico volvía a redondear a uno: 38,4499 se guardaba 38,45 y se veía 38,5,
# mientras el texto decía 38,4
for k, t in list(tablas.items()):
    assert not isinstance(t, str), k
    tablas[k] = t = t.round(4)
    t.to_csv(SITIO / f"{k}.csv", index=False, lineterminator="\n")

a05, a25 = anual.iloc[0], anual.iloc[-1]
m25 = muertes[muertes.anio == ANIO_SNIC].iloc[0]
s24, s25 = tasa_sui[tasa_sui.anio == ANIO_SNIC - 1].iloc[0], tasa_sui[tasa_sui.anio == ANIO_SNIC].iloc[0]
pico = nac_df.loc[nac_df.nacimientos.idxmax()]
n24 = nac_df.iloc[-1]
ado_pico = nac_df.loc[nac_df.madres_menores_20.idxmax()]
top_emp, low_emp = emp.sort_values("cada_100").iloc[-1], emp.sort_values("cada_100").iloc[0]

resumen = {
    "actualizado": pd.Timestamp.now().strftime("%d/%m/%Y"),
    "energia": {
        "anio_ini": int(a05.anio), "anio_ult": int(a25.anio), "pct_res_ini": r1(a05.pct_residencial), "pct_res_ult": r1(a25.pct_residencial),
        "crec_res": r1((a25.residencial / a05.residencial - 1) * 100),
        "crec_resto": r1((a25.resto / a05.resto - 1) * 100),
        "crec_total": r1((a25.total / a05.total - 1) * 100),
        "crec_emae": r1((a25.emae / a05.emae - 1) * 100),
        "gwh_ult": round(float(a25.total)), "meses_desde": ULT_E - 2, "meses_hasta": ULT_E,
        "mes_max": MES[int(perfil.loc[perfil.gwh.idxmax(), "mes"]) - 1],
        "mes_min": MES[int(perfil.loc[perfil.gwh.idxmin(), "mes"]) - 1],
        "dif_max_min": r1((perfil.gwh.max() / perfil.gwh.min() - 1) * 100),
        "ultimo_mes": f"{MES[ult.indice_tiempo.month - 1]} de {ult.indice_tiempo.year}",
        # centrales eléctricas (listado de la Secretaría de Energía) y potencia instalada del país (CAMMESA)
        "cen_fecha": f"{MES[int(CEN_FECHA[5:7]) - 1]} de {CEN_FECHA[:4]}", "cen_n": int(len(centrales)), "cen_tec": {k: int(v) for k, v in _cn.items()},
        "cen_sin_pot": int(centrales.potencia_mw.isna().sum()), "cen_mem_sin_pot": int((centrales.potencia_mw.isna() & centrales.sistema.eq("Interconectado MEM")).sum()),
        "cen_nuc": CEN_NUC, "cen_nuc_mw": round(float(_cen_nuc.potencia_mw.sum())),
        "cen_sin_atucha1": "Atucha I" not in CEN_NUC and abs(float(POT_U.nuclear) - float(_cen_nuc.potencia_mw.sum()) - 362) < 1,
        "cen_top_eol": [_cen_top["Eólica"].index[0], int(_cen_top["Eólica"].iloc[0])], "cen_top_sol": [_cen_top["Solar"].index[0], int(_cen_top["Solar"].iloc[0])],
        "pot_anio": int(POT_U.anio), "pot_nuc_mw": round(float(POT_U.nuclear)), "pot_desde": int(potencia.anio.min()), "pot_total": round(float(POT_U.total)), "pot_ini": int(POT_I.anio),
        "pot_pct": {k: r1(POT_U[k] / POT_U.total * 100) for k in ("termica", "hidraulica", "nuclear", "eolica", "solar", "biogas")},
        "pot_renov_ini": round(float(POT_I.eolica + POT_I.solar)), "pot_renov_ult": round(float(POT_U.eolica + POT_U.solar)),
        "pot_pct_renov_ini": r1((POT_I.eolica + POT_I.solar) / POT_I.total * 100), "pot_pct_renov_ult": r1((POT_U.eolica + POT_U.solar) / POT_U.total * 100),
        # consumo de gas por usuario residencial (ENARGAS) y la referencia de Gran Bretaña
        **GAS_RES,
        # subsidios económicos a la energía (Secretaría de Hacienda)
        **SUB_RES,
        # consumo eléctrico de los hogares por provincia (CAMMESA)
        **ELEC_RES,
        # demanda eléctrica de comercios e industrias por provincia (CAMMESA, etapa 23)
        **ELS_RES,
    },
    "nacimientos": {
        "anio_ini": int(nac_df.iloc[0].anio), "anio_ult": int(n24.anio),
        "anio_pico": int(pico.anio), "pico": int(pico.nacimientos), "n_ult": int(n24.nacimientos),
        "caida": r1((n24.nacimientos / pico.nacimientos - 1) * 100),
        "ado_pico": int(ado_pico.madres_menores_20), "ado_anio_pico": int(ado_pico.anio),
        "ado_ult": int(n24.madres_menores_20),
        "ado_caida": r1((n24.madres_menores_20 / ado_pico.madres_menores_20 - 1) * 100),
        "pct_ini": r1(nac_df.iloc[0].pct_madres_menores_20), "pct_ult": r1(n24.pct_madres_menores_20),
        "ocde_ult": int(nac_df.dropna(subset=["idx_ocde"]).anio.max()),
        "ocde_caida": r1((nac_df.dropna(subset=["idx_ocde"]).iloc[-1].nacimientos_ocde / nac_df.set_index("anio").nacimientos_ocde[int(pico.anio)] - 1) * 100),
        "arg_caida_ocde_ult": r1((nac_df.dropna(subset=["idx_ocde"]).iloc[-1].nacimientos / pico.nacimientos - 1) * 100),
    },
    "suicidio": {
        "anio": ANIO_SNIC, "casos": int(s25.casos), "tasa": r1(s25.tasa), "tasa_prev": r1(s24.tasa),
        "casos_prev": int(s24.casos), "tasa_v": r1(s25.tasa_varones), "tasa_m": r1(s25.tasa_mujeres),
        "homicidios": int(m25.homicidios), "viales": int(m25.siniestros_viales),
        "razon_hom": r1(m25.suicidios / m25.homicidios),
        "pct_jovenes": r1(pct_jovenes), "pct_varones": r1(pct_varones), "n_sat": n_sat,
        "serie_ini": int(tasa_sui.anio.min()), "sat_desde": int(sat.anio.min()), "sat_hasta": int(sat.anio.max()),
        "anio_cruce": int(next(a for a in muertes.anio.sort_values()
                               if (muertes[muertes.anio >= a].suicidios > muertes[muertes.anio >= a].siniestros_viales).all())),
    },
    "empleo": {
        "mes": f"{MES[fin.month - 1]} de {fin.year}", "total_millones": r1(tot_emp / 1e6),
        "cada_100_pais": r1(tot_emp / tot_pob * 100), "var_nac": r1(var_nac),
        "top": top_emp.territorio, "top_v": r1(top_emp.cada_100),
        "low": low_emp.territorio, "low_v": r1(low_emp.cada_100),
        "suben": int((emp.var_12m > 0).sum()),
    },
    "mortalidad": {
        "anio": ANIO_MI, "tasa": r1(mi_pais[ANIO_MI]), "tasa_prev": r1(mi_pais[ANIO_MI - 1]),
        "anio_inicio": int(mi_pais.index.min()), "tasa_inicio": r1(mi_pais.iloc[0]),
        "tri_act": f"{TRI_ACT[0]} a {TRI_ACT[1]}", "tri_base": f"{TRI_BASE[0]} a {TRI_BASE[1]}",
        "pais_act": r1(p_act["00"]), "pais_base": r1(p_base["00"]),
        "top": mi_prov.sort_values("tmi_actual").iloc[-1].territorio, "top_v": r1(mi_prov.tmi_actual.max()),
        "low": mi_prov.sort_values("tmi_actual").iloc[0].territorio, "low_v": r1(mi_prov.tmi_actual.min()),
        "bajan": int((mi_prov.tmi_actual < mi_prov.tmi_base).sum()),
    },
    "pisa": {
        "anio": ANIO_PISA, "anio_prev": int(pp_prev.anio),
        "mat": round(float(pu.arg_mat)), "lec": round(float(pu.arg_lec)), "cie": round(float(pu.arg_cie)),
        "ocde_mat": round(float(pu.ocde_mat)), "ocde_lec": round(float(pu.ocde_lec)), "ocde_cie": round(float(pu.ocde_cie)),
        # las diferencias, entre las cifras que se muestran (R12 del plan de mejora, 27 de octubre de 2026): con los puntos sin
        # redondear, 472 menos 378 daba "95 puntos"
        "dif_mat": round(float(pu.ocde_mat)) - round(float(pu.arg_mat)), "var_mat": round(float(pu.arg_mat)) - round(float(pp_prev.arg_mat)),
        "var_lec": round(float(pu.arg_lec)) - round(float(pp_prev.arg_lec)), "var_cie": round(float(pu.arg_cie)) - round(float(pp_prev.arg_cie)),
    },
    # los valores de 99,5% o más (y los que pasan de 100) reflejan diferencias entre la matrícula y la proyección de población:
    # no se presentan como el máximo (pedido del autor, octubre de 2026)
    "escolarizacion": {
        "ini": ESC_INI, "fin": ESC_FIN, "pais_ini": r1(esc_pais[ESC_INI]), "pais_fin": r1(esc_pais[ESC_FIN]),
        "top": esc_prov[esc_prov.tasa_final < 99.5].sort_values("tasa_final").iloc[-1].territorio,
        "top_v": r1(esc_prov[esc_prov.tasa_final < 99.5].tasa_final.max()),
        "top_excluidos": esc_prov[esc_prov.tasa_final >= 99.5].territorio.tolist(),
        "low": esc_prov.sort_values("tasa_final").iloc[0].territorio, "low_v": r1(esc_prov.tasa_final.min()),
        "suben": int((esc_prov.tasa_final > esc_prov.tasa_inicio).sum()),
        # las que bajaron, para nombrarlas en el texto (PENDIENTES.md, Personas 13)
        "bajan": esc_prov[esc_prov.tasa_final < esc_prov.tasa_inicio].sort_values("territorio").territorio.tolist(),
    },
    "aprender": {
        "anio": meta_ap["anio"], "nivel": meta_ap["nivel"],
        "mat": r1(ap_pais.mat_logra), "len": r1(ap_pais.len_logra), "mat_debajo": r1(ap_pais.mat_debajo),
        "top": ap_prov.sort_values("mat_logra").iloc[-1].territorio, "top_v": r1(ap_prov.mat_logra.max()),
        "low": ap_prov.sort_values("mat_logra").iloc[0].territorio, "low_v": r1(ap_prov.mat_logra.min()),
    },
    "diagnostico": {
        "anio": meta_ap["anio"], "min": MIN_DIAG, "esc_desde": ESC_DESDE, "esc_hasta": ESC_FIN,
        "deps": int(dx_dep.mat_logra.notna().sum()), "deps_chicos": int(dx_dep.mat_logra.isna().sum()),
        "enmascarados": DX_ENMASCARADOS, "alumnos": round(float(dx.loc[dx.codigo_indec == "00", "n"].iloc[0])),
        # adultos con secundario completo en todo el país: el promedio de las provincias pesado por su población de 25 años o más (Censo 2022)
        "adultos_pais": r1((_nse25.pct_25mas_secundario_completo_o_mas * _nse25.pob25mas_2022).sum() / _nse25.pob25mas_2022.sum()),
    },
    "naturaleza": {
        "anio": anio_ap, "areas": int(ap_tot.total_cantidad), "pct": r1(ap_tot.porcentaje_terrestre_protegido),
        "ha_millones": r1(ap_tot.terrestre_ha / 1e6), "m2_pais": round(float(m2_pais)),
        "top": area.sort_values("pct_territorio").iloc[-1].territorio, "top_v": r1(area.pct_territorio.max()),
        "low": area.sort_values("pct_territorio").iloc[0].territorio, "low_v": r1(area.pct_territorio.min()),
        "m2_top": area.sort_values("m2_por_habitante").iloc[-1].territorio, "m2_top_v": round(float(area.m2_por_habitante.max())),
        "m2_low": area.sort_values("m2_por_habitante").iloc[0].territorio, "m2_low_v": r1(area.m2_por_habitante.min()),
        "pn_n": int(len(apn)), "pn_terr_millones": r1(terr.superficie.sum() / 1e6), "pn_mar_millones": r1(apn[apn.marina].superficie.sum() / 1e6),
        # la cifra destacada de f-parques desde el 24 de noviembre de 2026 (decisión del autor): toda la superficie y qué parte es mar
        "pn_total_millones": r1(apn.superficie.sum() / 1e6), "pn_pct_mar": r1(apn[apn.marina].superficie.sum() / apn.superficie.sum() * 100),
        "pn_primeras": " y ".join(apn[apn.anio == primera.anio].nombre.sort_values()), "pn_primera_anio": int(primera.anio), "pn_ultima": ultima.nombre, "pn_ultima_anio": int(ultima.anio),
        "pn_mayor": mayor.nombre, "pn_mayor_ha": round(float(mayor.superficie)), "pn_mayor_anio": int(mayor.anio),
        "anio_ini": int(pn_hist.anio.min()), "anio_fin": int(pn_hist.anio.max()),
        "esp_top": esp.iloc[0].territorio, "esp_top_v": int(esp.iloc[0].animales), "esp_top_car": esp.iloc[0].caracter,
        # el SIB da los registros al día en que se consulta, sin fecha de corte: la descripción dice el mes de la última descarga que anduvo
        "esp_consulta": (lambda f: f"{MES[int(f[5:7]) - 1]} de {f[:4]}")(pd.read_csv(CRUDO / "_registro.csv", dtype=str).set_index("archivo").ultima_ok["sib_areas_protegidas.json"]),
        "esp_2": esp.iloc[1].territorio, "esp_2_v": int(esp.iloc[1].animales),
        "cu_n": int(len(cumbres)), "cu_top": cumbres.nombre.iloc[0], "cu_top_prov": cumbres.provincia.iloc[0], "cu_top_v": int(cumbres.altura_m.iloc[0]),
        "cu_2": cumbres.nombre.iloc[1], "cu_2_prov": cumbres.provincia.iloc[1], "cu_2_v": int(cumbres.altura_m.iloc[1]),
        "cu_dif": int(cumbres.altura_m.iloc[0] - cumbres.altura_m.iloc[1]),
        "cu_ult": cumbres.nombre.iloc[-1], "cu_ult_v": int(cumbres.altura_m.iloc[-1]),
        "cu_prov_top": cu_prov.index[0], "cu_prov_top_n": int(cu_prov.iloc[0]), "cu_provs": int(len(cu_prov)),
        "vis_anio": int(visitas.anio.max()), "vis": int(visitas.total.iloc[-1]), "vis_ini_anio": int(visitas.anio.min()),
        "vis_ini": int(visitas.total.iloc[0]), "vis_max_anio": int(visitas.loc[visitas.total.idxmax(), "anio"]),
        "vis_max": int(visitas.total.max()), "vis_nr_pct": r1(visitas.no_residentes.iloc[-1] / visitas.total.iloc[-1] * 100),
        "vis_min_anio": int(visitas.loc[visitas.total.idxmin(), "anio"]), "vis_min": int(visitas.total.min()),
        "ytd_frase": (f"En enero de {int(ult_vp.anio)}" if meses_vp == 1 else f"Entre enero y {MES[meses_vp - 1]} de {int(ult_vp.anio)}"), "ytd_var": r1((ytd / ytd_prev - 1) * 100),
    },
    "deportes": {
        "olim_ini": int(olim_verano.anio.min()), "olim_ini_oficial": 1924, "olim_ult": int(olim_ult.anio), "olim_ult_sede": olim_ult.sede,
        "olim_ediciones": int(len(olim_verano)), "olim_oro": int(olim_verano.oro.sum()), "olim_plata": int(olim_verano.plata.sum()),
        "olim_bronce": int(olim_verano.bronce.sum()), "olim_medallas": int(olim_verano.medallas.sum()),
        "olim_ult_medallas": int(olim_ult.medallas), "olim_ult_atletas": int(olim_ult.atletas), "olim_ult_mujeres": int(olim_ult.mujeres),
        "olim_max_anios": [int(a) for a in olim_max.anio], "olim_max_sedes": list(olim_max.sede), "olim_max": int(olim_max.medallas.iloc[0]),
        "olim_sin_medalla": [f"{s} {a}" for a, s in zip(olim_sin.anio, olim_sin.sede)],
        "olim_dep_1": olim_deportes.deporte.iloc[0], "olim_dep_1_n": int(olim_deportes.medallas.iloc[0]),
        "olim_dep_1_oro": int(olim_deportes.oro.iloc[0]), "olim_deportes": int(len(olim_deportes)),
        "olim_oro_ult_anio": int(olim_oros_ult.anio.iloc[0]), "olim_oro_ult": list(olim_oros_ult.ganador), "olim_oro_ult_dep": list(olim_oros_ult.deporte),
        "olim_inv_ediciones": int(len(olim_invierno)), "olim_inv_ult": int(olim_invierno.anio.max()),
        "olim_inv_ult_sede": olim_invierno.sort_values("anio").sede.iloc[-1],
        "olim_atl_max_anio": int(olim_atl_max.anio), "olim_atl_max_sede": olim_atl_max.sede, "olim_atl_max": int(olim_atl_max.atletas),
        "olim_pct_mujeres_ult": r1(olim_ult.mujeres / olim_ult.atletas * 100),
        # los deportistas con más medallas (una medalla de equipo cuenta para cada integrante)
        "olim_mt_max": int(olim_mt_max.medallas.iloc[0]), "olim_mt_max_quienes": list(olim_mt_max.deportista),
        "olim_mt_max_deportes": list(olim_mt_max.deportes), "olim_mt_max_oro": [int(x) for x in olim_mt_max.oro],
        "olim_mt_max_plata": [int(x) for x in olim_mt_max.plata], "olim_mt_max_bronce": [int(x) for x in olim_mt_max.bronce],
        "olim_mt_3": int(len(olim_mt_3)), "olim_mt_3_dep": olim_mt_dep3.index[0], "olim_mt_3_dep_n": int(olim_mt_dep3.iloc[0]),
        "olim_mt_2": int(len(olim_medallistas)), "olim_mt_oro_max": int(olim_mt_oro.oro.iloc[0]), "olim_mt_oro_quienes": list(olim_mt_oro.deportista),
        "olim_mt_oro_deportes": list(olim_mt_oro.deportes), "olim_mt_oro_detalle": list(olim_mt_oro.detalle),
        # los apodos con los que Olympedia nombra a algunas medallistas, para mostrarlas con el nombre con el que se las conoce
        "olim_apodos": OLIM_NOMBRE,
        # las candidatas a mejor deportista argentina (20 de diciembre de 2026)
        "dpc_n": int(len(deportistas_candidatas)), "dpc_ini": int(deportistas_candidatas.desde.min()), "dpc_fin": int(deportistas_candidatas.hasta.max()),
        "dpc_fih_max": int(dpc_fih_max.n.iloc[0]), "dpc_fih_ini": min(dpc_fih_anios), "dpc_fih_fin": max(dpc_fih_anios), "dpc_fih_quien": dpc_fih_max.candidata.iloc[0], "dpc_fih_n": int(len(dpc_fih)),
        "dpc_med_mujeres": int(len(dpc_mv_muj)), "dpc_med_mixtas": int((dpc_mv_muj.categoria == "Mixto").sum()),
        "dpc_med_siglo20": int(len(dpc_siglo20)), "dpc_med_siglo20_plata": bool((dpc_siglo20.medalla == "plata").all()),
        "dpc_oros": [g if e == "no" else i.split(" · ")[-1] for g, e, i in zip(dpc_mv_oros.ganador, dpc_mv_oros.equipo, dpc_mv_oros.integrantes)],
        "dpc_oros_anios": [int(a) for a in dpc_mv_oros.anio], "dpc_oros_dep": list(dpc_mv_oros.deporte),
        "dpc_fuera": DPC_FUERA,
        # la Selección en los Mundiales
        "fut_mund_ini": int(futbol_mundiales.anio.min()), "fut_mund_ult": int(fut_ult.anio), "fut_mund_ult_sede": fut_ult.sede,
        "fut_mund_ult_instancia": fut_ult.instancia_texto, "fut_mundiales": int(len(futbol_mundiales)), "fut_jugados": int(len(fut_jug)),
        "fut_titulos": [int(a) for a in fut_tit.anio], "fut_finales_perdidas": [int(a) for a in fut_fin.anio],
        "fut_no_participo": [int(a) for a in futbol_mundiales[futbol_mundiales.instancia == "no_participo"].anio],
        "fut_no_clasifico": [int(a) for a in futbol_mundiales[futbol_mundiales.instancia == "no_clasifico"].anio],
        "fut_semis_perdidas": int((futbol_mundiales.instancia == "semifinal").sum()),
        "fut_pj": int(fut_jug.partidos.sum()), "fut_g": int(fut_jug.ganados.sum()), "fut_e": int(fut_jug.empatados.sum()),
        "fut_p": int(fut_jug.perdidos.sum()), "fut_gf": int(fut_jug.goles_favor.sum()), "fut_gc": int(fut_jug.goles_contra.sum()),
        "fut_pen_g": int(fut_jug.penales_ganados.sum()), "fut_pen_p": int(fut_jug.penales_perdidos.sum()),
        "fut_ult_pj": int(fut_ult.partidos), "fut_ult_g": int(fut_ult.ganados), "fut_ult_e": int(fut_ult.empatados), "fut_ult_p": int(fut_ult.perdidos),
        "fut_gol_1": fut_gol.goleador.iloc[0], "fut_gol_1_n": int(fut_gol.goles.iloc[0]), "fut_gol_1_mund": int(fut_gol.mundiales.iloc[0]),
        "fut_gol_1_ult": int(fut_gol.ultimo.iloc[0]), "fut_gol_1_ult_n": int(((fut_gj.goleador == fut_gol.goleador.iloc[0]) & (fut_gj.anio == fut_gol.ultimo.iloc[0])).sum()),
        "fut_gol_2": fut_gol.goleador.iloc[1], "fut_gol_2_n": int(fut_gol.goles.iloc[1]),
        "fut_goleadores": int(len(fut_gol)), "fut_goles_en_contra": int((fut_goles.en_contra == "sí").sum()),
        # las asistencias en los Mundiales, desde 1966 (los goles sin asistencia registrada, de penal o en contra no tienen)
        "fut_jug_lista": [[int(a), s] for a, s in zip(fut_jug.anio[::-1], fut_jug.sede[::-1])],
        "fut_asi_ini": fut_asi_ini, "fut_asi_goles": int(len(futbol_mundiales_asistencias)), "fut_asi_n": int(fut_asi.asistencias.sum()),
        "fut_asi_jug": int(len(fut_asi)), "fut_asi_1": fut_asi.asistente.iloc[0], "fut_asi_1_n": int(fut_asi.asistencias.iloc[0]),
        "fut_asi_2": fut_asi.asistente.iloc[1], "fut_asi_2_n": int(fut_asi.asistencias.iloc[1]),
        # todos los partidos de la Selección
        "fut_sel_ini": int(fut_partidos.anio.min()), "fut_sel_ult_anio": int(fut_sel_ult.anio), "fut_sel_ult_fecha": fut_sel_ult.fecha,
        "fut_sel_pj": int(len(fut_partidos)), "fut_sel_g": int((fut_partidos.resultado == "ganó").sum()),
        "fut_sel_e": int((fut_partidos.resultado == "empató").sum()), "fut_sel_p": int((fut_partidos.resultado == "perdió").sum()),
        "fut_rivales": int(len(futbol_seleccion_rivales)), "fut_riv_1": fut_riv1.rival, "fut_riv_1_pj": int(fut_riv1.partidos),
        "fut_riv_1_g": int(fut_riv1.ganados), "fut_riv_1_e": int(fut_riv1.empatados), "fut_riv_1_p": int(fut_riv1.perdidos),
        "fut_bra_pj": int(fut_bra.partidos), "fut_bra_g": int(fut_bra.ganados), "fut_bra_e": int(fut_bra.empatados), "fut_bra_p": int(fut_bra.perdidos),
        # los títulos de Primera División de cada club, con el criterio de la AFA
        "tit_ini": int(futbol_titulos.anio.min()), "tit_ult": tit_ult, "tit_total": int(len(futbol_titulos)),
        "tit_clubes": int(len(futbol_titulos_clubes)), "tit_clubes_pro": int((futbol_titulos_clubes.profesional > 0).sum()),
        "tit_pro": int(len(tit_pro)), "tit_pro_ini": int(tit_pro.anio.min()), "tit_dis": int((futbol_titulos.liga_disidente != "").sum()),
        "tit_1": futbol_titulos_clubes.club.iloc[0], "tit_1_n": int(futbol_titulos_clubes.total.iloc[0]), "tit_1_pro": int(futbol_titulos_clubes.profesional.iloc[0]),
        "tit_2": futbol_titulos_clubes.club.iloc[1], "tit_2_n": int(futbol_titulos_clubes.total.iloc[1]),
        "tit_3": futbol_titulos_clubes.club.iloc[2], "tit_3_n": int(futbol_titulos_clubes.total.iloc[2]),
        "tit_ama": tit_ama.club, "tit_ama_n": int(tit_ama.amateur + tit_ama.disidente), "tit_ama_ini": int(tit_ama_anios.min()), "tit_ama_fin": int(tit_ama_anios.max()),
        "tit_cinco": tit_cinco, "tit_cinco_pro": int(tit_pro.campeon.isin(tit_cinco).sum()),
        "tit_cinco_pct_pro": r1(tit_pro.campeon.isin(tit_cinco).sum() / len(tit_pro) * 100),
        "tit_cinco_n": int(futbol_titulos.campeon.isin(tit_cinco).sum()),
        "tit_cinco_pct": r1(futbol_titulos.campeon.isin(tit_cinco).sum() / len(futbol_titulos) * 100),
        "tit_dec_todos": [int(d) for d in tit_dec.decada[tit_dec.de_los_demas == 0]],
        "tit_rec_desde": int(tit_rec_desde), "tit_rec_n": int(len(tit_rec)), "tit_rec_cinco": int(tit_rec.campeon.isin(tit_cinco).sum()),
        "tit_rec_clubes": int(tit_rec.campeon.nunique()),
        "tit_lider": tit_lider["club"], "tit_lider_desde": int(tit_lider["desde"]),
        "tit_ant": tit_ant["club"], "tit_ant_desde": int(tit_ant["desde"]), "tit_ant_hasta": int(tit_ant["hasta"]), "tit_entre": tit_entre,
        "tit_anual_ini": int(tit_por_torneo.min()["Campeón de Liga (tabla anual)"]),
        "tit_ult_torneo": futbol_titulos.torneo.iloc[-1], "tit_ult_campeon": futbol_titulos.campeon.iloc[-1],
        # la temporada de la Liga Profesional (ESPN)
        "lpf_anio": int(lpf_anio), "lpf_hasta": f"{int(lpf_ult[8:])} de {MES[int(lpf_ult[5:7]) - 1]} de {lpf_ult[:4]}",
        "lpf_jugados": len(lpf_jug), "lpf_clubes": int(len(futbol_temporada_tabla)),
        "lpf_regular_jugados": sum(p["jugado"] == "sí" for p in lpf_reg), "lpf_regular_total": len(lpf_reg),
        "lpf_torneos": [t for t in ("Apertura", "Clausura") if any(p["torneo"] == t for p in lpf_jug)],
        "lpf_lider": list(lpf_lider.club), "lpf_lider_pts": int(lpf_lider.puntos.iloc[0]), "lpf_lider_pj": int(lpf_lider.jugados.iloc[0]),
        "lpf_seg": list(lpf_seg.club), "lpf_seg_pts": int(lpf_seg.puntos.iloc[0]),
        "lpf_punta_desde": _lpf_punta(lpf_lider.club.iloc[0]),
        "lpf_campeones": lpf_campeones,
        "lpf_goleador": list(lpf_gol.jugador), "lpf_goleador_clubes": [c.split(" · ") for c in lpf_gol.club],
        "lpf_goleador_n": int(lpf_gol.goles.iloc[0]),
        "lpf_goles": int(sum(int(p["goles_local"]) + int(p["goles_visitante"]) for p in lpf_jug)),
        "lpf_goles_pp": r1(sum(int(p["goles_local"]) + int(p["goles_visitante"]) for p in lpf_jug) / len(lpf_jug)),
        "lpf_goleadores": int(len(futbol_temporada_goleadores)),
        # el último torneo por zona y los últimos partidos (14 de diciembre de 2026)
        "lpf_ut_torneo": lpf_ut_torneo, "lpf_ut_estado": lpf_ut_estado,
        "lpf_ut_regular_jugados": sum(p["fase"] == "regular" for p in lpf_ut_p),
        "lpf_ut_regular_total": sum(p["fase"] == "regular" and p["torneo"] == lpf_ut_torneo for p in lpf_p),
        "lpf_ut_zonas": sorted(lpf_ut_lideres), "lpf_ut_lideres": {z: v["clubes"] for z, v in lpf_ut_lideres.items()},
        "lpf_ut_lideres_pts": {z: v["puntos"] for z, v in lpf_ut_lideres.items()},
        **({"lpf_ut_fin": {"local": lpf_ut_final["local"], "visitante": lpf_ut_final["visitante"], "gl": int(lpf_ut_final["goles_local"]),
                           "gv": int(lpf_ut_final["goles_visitante"]),
                           "pl": int(lpf_ut_final["penales_local"]) if lpf_ut_final["penales_local"] != "" else None,
                           "pv": int(lpf_ut_final["penales_visitante"]) if lpf_ut_final["penales_visitante"] != "" else None,
                           "alargue": lpf_ut_final["estado"] == "STATUS_FINAL_AET", "campeon": lpf_ut_final["pasa"],
                           "dia": lpf_dia(lpf_ut_final["fecha"]),
                           **futbol_temporada_zonas[futbol_temporada_zonas.club == lpf_ut_final["pasa"]][["zona", "puesto"]]
                           .astype(object).iloc[0].to_dict()}} if lpf_ut_final else {"lpf_ut_fin": None}),
        "lpf_ut_n": len(lpf_ut_p), "lpf_ut_goles": lpf_ut_goles, "lpf_ut_goles_pp": r1(lpf_ut_goles / len(lpf_ut_p)),
        "lpf_ud_desde": lpf_ud_desde, "lpf_ud_periodo": lpf_periodo(lpf_ud_desde, lpf_ut_ult["fecha"]), "lpf_ud_n": len(lpf_ud),
        "lpf_ud_fases": list(dict.fromkeys(p["fase"] for p in lpf_ud)), "lpf_ud_goles": lpf_ud_goles,
        "lpf_ud_goles_pp": r1(lpf_ud_goles / len(lpf_ud)), "lpf_ud_penales": sum(p["estado"] == "STATUS_FINAL_PEN" for p in lpf_ud),
        # el historial entre clubes (14 de diciembre de 2026): el período, cuántos partidos de cada competencia y de cada tipo, y el par de la ficha
        "hc_ini": min(int(x["anio"]) for x in hc_filas), "hc_ult": max(int(x["anio"]) for x in hc_filas), "hc_partidos": len(hc_filas),
        "hc_clubes": len(hc_indice["clubes"]), "hc_comp": hc_indice["por_competencia"], "hc_tipos": {k: hc_tipos[k] for k in futbol_historial_sitio.TIPOS},
        "hc_sin_fecha": sum(1 for x in hc_filas if not x["fecha"]), "hc_series": len(hc_indice["series"]), "hc_series_min": futbol_historial_sitio.MINIMO_SERIE,
        "hc_def": hc_def, "hc_cl": sorted((hc_par(s) for s in hc_indice["clasicos"]), key=lambda s: (s["paridad"], -s["pj"])),
        "hc_s1": hc_par(hc_indice["series"][0]), "hc_pares": len(hc_todas),
    },
    "turismo": {
        "anio": int(receptivo.anio.max()), "turistas": int(receptivo.turistas.iloc[-1]), "anio_ini": int(receptivo.anio.min()),
        "max_anio": int(receptivo.loc[receptivo.turistas.idxmax(), "anio"]), "max": int(receptivo.turistas.max()),
        "doce": int(doce), "doce_var": r1((doce / doce_prev - 1) * 100),
        "doce_hasta": f"{MES[ult_tr.month - 1]} de {ult_tr.year}", "provisorio": bool(provisorio),
        "eoh_anio": ANIO_EOH, "eoh_ini": int(hoteles.anio.min()), "eoh_total": round(float(hoteles.total.iloc[-1]) / 1e6, 1),
        "eoh_nr_pct": r1(hoteles.no_residentes.iloc[-1] / hoteles.total.iloc[-1] * 100),
        "eoh_reg": reg.index[0], "eoh_reg_pct": r1(reg.iloc[0] / reg.sum() * 100), "eoh_ultimo": f"{MES[ult_eoh.month - 1]} de {ult_eoh.year}",
        "eoh_max_anio": int(hoteles.loc[hoteles.total.idxmax(), "anio"]), "eoh_max": round(float(hoteles.total.max()) / 1e6, 1),
        "eti_anio": ANIO_ETI, "eti_top": etp.sort_values("turistas").iloc[-1].territorio, "eti_top_v": int(etp.turistas.max()),
        "eti_2": etp.sort_values("turistas").iloc[-2].territorio, "eti_2_v": int(etp.sort_values("turistas").iloc[-2].turistas),
        "eti_pc_top": etp.sort_values("cada_1000").iloc[-1].territorio, "eti_pc_top_v": r1(etp.cada_1000.max()),
    },
    "pobreza": {
        "ini": int(pobreza.anio.iloc[0]), "fin": int(pu_.anio), "sem": sem_txt(pu_), "sem_prev": sem_txt(pp_),
        "pob": r1(pu_.pobreza_personas), "ind": r1(pu_.indigencia_personas),
        "pob_prev": r1(pp_.pobreza_personas), "ind_prev": r1(pp_.indigencia_personas),
        "max": r1(pmax.pobreza_personas), "max_sem": sem_txt(pmax),
    },
    "pesca": {
        "anio": ANIO_DS, "ini": int(min(tot_ds.dropna().index)), "total": round(float(tot_ds[ANIO_DS])),
        "total_ini": round(float(tot_ds.dropna().iloc[0])), "top": top3, "top_t": [round(float(x)) for x in esp_ds.toneladas.head(3)],
        "top_pct": r1(esp_ds.toneladas.iloc[0] / tot_ds[ANIO_DS] * 100),
        "rio_anio": anio_pc, "rio_total": round(float(pc_esp.sum())), "rio_top": pc_esp.index[0], "rio_top_pct": r1(pc_esp.iloc[0] / pc_esp.sum() * 100),
        "rio_provs": list(pc_prov.index), "rio_prov_top": pc_prov.index[0], "rio_prov_top_pct": r1(pc_prov.iloc[0] / pc_prov.sum() * 100),
    },
    "soja": soja_res,
    "dengue": dengue_res,
    "vacunas": vacunas_res,
    "femicidios": {"ini": int(femi.anio.min()), "anio": int(fe_u.anio), "n": int(fe_u.femicidios),
                   "max_anio": int(femi.loc[femi.femicidios.idxmax(), "anio"]), "max": int(femi.femicidios.max())},
    "visitas_parque": {"ult": VP_ULT, "par": VP_PAR, "par_mes": VP_MES, "top": vp_top.area, "top_lugar": vp_top.lugar, "top_v": int(vp_top.visitas_ult),
                       "top_nr": int(vp_top.no_residentes_ult), "dos": vp_2.area, "dos_v": int(vp_2.visitas_ult),
                       "pct_top": r1(vp_top.visitas_ult / vp_tot * 100), "top_2019": int(vp_top.visitas_pre), "n": int(len(vpp)),
                       "tot": int(vp_tot), "par_var": r1((vpp.visitas_par.sum() / vpp.visitas_par_ant.sum() - 1) * 100) if VP_PAR else None,
                       # los años de la descripción de la ficha (etapa 37): "2025 y 2026" o un solo año
                       "anios": f"{VP_ULT} y {VP_PAR}" if VP_PAR else str(VP_ULT)},
    "curiosidades": {
        "nom_anio": ANIO_N, "nom_ini": ini_n, "nena": top_f.mostrar, "nena_n": int(top_f.cantidad), "varon": top_m.mostrar, "varon_n": int(top_m.cantidad),
        "nena0": top_f0.mostrar, "varon0": top_m0.mostrar,
        "nom_primeros": [[int(a), f.F, f.M] for a, f in _nms_1.iterrows()],
        "varon_prov": prov_top_m.mostrar.value_counts().index[0], "varon_prov_n": int(prov_top_m.nombre.value_counts().iloc[0]),
        "lionel_anio": lio_max, "lionel_max": int(lionel.max()) if lio_max else None,
        "lionel_prev": int(lionel.get(lio_max - 1, 0)) if lio_max else None,
        "carne_ini": int(carne.anio.iloc[0]), "carne_ini_v": r1(carne.kg_por_habitante.iloc[0]),
        "carne_anio": int(carne.anio.iloc[-1]), "carne_v": r1(carne.kg_por_habitante.iloc[-1]),
        "carne_ytd": r1(cons_ytd), "carne_ytd_hasta": f"{MES[ult_cons.month - 1]} de {ult_cons.year}",
        "carne_min_serie": bool(cons_ytd < carne.kg_por_habitante.min()),
        "asado_ini": r1(asado.valor.iloc[0]), "asado_ini_anio": int(asado.anio.iloc[0]),
        "asado": r1(asado.valor.iloc[-1]), "asado_hasta": f"{MES[asado.indice_tiempo.iloc[-1].month - 1]} de {asado.indice_tiempo.iloc[-1].year}",
        "vino_ini": int(vino.anio.iloc[0]), "vino_ini_v": round(float(vino.millones_litros.iloc[0])), "vino_anio": ANIO_V,
        "vino_v": round(float(vino.millones_litros.iloc[-1])), "vino_caida": r1((vino.millones_litros.iloc[-1] / vino.millones_litros.iloc[0] - 1) * 100),
        "vino_mza": r1(mza_pct),
        "yerba_ini": int(yerba.anio.iloc[0]), "yerba_anio": int(yerba.anio.iloc[-1]), "yerba_v": r1(yerba.millones_kg.iloc[-1]),
        "yerba_max_anio": int(yerba.loc[yerba.millones_kg.idxmax(), "anio"]), "yerba_max": r1(yerba.millones_kg.max()),
        "gl_total": int(glaciares.glaciares.sum()), "gl_n": int(len(glaciares)), "gl_ing_anio": GL_ING.get(int(glaciares.glaciares.sum())),
        "gl_top": glaciares.sort_values("glaciares").iloc[-1].territorio, "gl_top_v": int(glaciares.glaciares.max()),
        "gl_2": glaciares.sort_values("glaciares").iloc[-2].territorio, "gl_2_v": int(glaciares.sort_values("glaciares").iloc[-2].glaciares),
        "cl_ini": int(clima.anio.min()), "cl_fin": int(clima.anio.max()), "cl_ult": float(clima.desvio_temperatura.iloc[-1]),
        "cl_max_anio": int(cal.anio), "cl_max": float(cal.desvio_temperatura), "cl_min_anio": int(fri_.anio), "cl_min": float(fri_.desvio_temperatura),
        "cl_pos_desde2000": int((clima[clima.anio >= 2000].desvio_temperatura > 0).sum()), "cl_n_desde2000": int((clima.anio >= 2000).sum()),
    },
    "sube": {
        "mes": f"{MES[int(su.n_mes) - 1]} de {int(su.anio)}", "mes_prev": f"{MES[int(su.n_mes) - 1]} de {int(su.anio) - 1}", "anio_ult": int(su.anio),
        "total_millones": round(float(su.total) / 1e6, 2),
        "var_anual": r1((su.total / su_prev.total.iloc[0] - 1) * 100) if len(su_prev) and pd.notna(su_prev.total.iloc[0]) else None,
        "colectivo_millones": round(float(su.colectivo) / 1e6, 2), "tren_miles": round(float(su.tren) / 1e3),
        "subte_miles": round(float(su.subte) / 1e3),
        "pre_millones": round(float(pre) / 1e6, 2), "vs_pre": r1((su.total / pre - 1) * 100),
        "ultimo_dia": ULT_DIA.strftime("%d/%m/%Y"),
        "tren_pre_miles": round(float(pre_modos.tren) / 1e3), "subte_pre_miles": round(float(pre_modos.subte) / 1e3),
        "tren_vs_pre": r1((su.tren / pre_modos.tren - 1) * 100), "subte_vs_pre": r1((su.subte / pre_modos.subte - 1) * 100),
        "colectivo_vs_pre": r1((su.colectivo / pre_modos.colectivo - 1) * 100),
        "faltan": [f"{MES[m.month - 1]} de {m.year}" for m in SUBE_FALTAN],
        "lancha_salto": f"{MES[SUBE_LANCHA.month - 1]} de {SUBE_LANCHA.year}" if SUBE_LANCHA is not None else None,
    },
    "autos": {
        "anio": ANIO_AU, "autos": int(patent.autos.iloc[-1]), "motos": int(patent.motos.iloc[-1]),
        "max_anio": int(pa_max.anio), "max": int(pa_max.autos), "min_anio": int(pa_min.anio), "min": int(pa_min.autos),
        "ini": int(patent.anio.min()), "motos_ini": int(mo_.anio.min()),
        "ytd": f"enero y {MES[int(ult_au) - 1]} de {int(au.anio.max())}", "ytd_var": r1((ytd_au / ytd_au_prev - 1) * 100),
        "top": pat_prov.sort_values("autos_1000").iloc[-1].territorio, "top_v": r1(pat_prov.autos_1000.max()),
        "low": pat_prov.sort_values("autos_1000").iloc[0].territorio, "low_v": r1(pat_prov.autos_1000.min()),
        "moto_top": pat_prov[~pat_prov.codigo_indec.isin(EXCLUIR("patentamientos_provincias.motos_1000"))].sort_values("motos_1000").iloc[-1].territorio,
        "moto_top_v": r1(pat_prov[~pat_prov.codigo_indec.isin(EXCLUIR("patentamientos_provincias.motos_1000"))].motos_1000.max()),
        "moto_excluidos": [CORTO[c] for c in EXCLUIR("patentamientos_provincias.motos_1000")],
        "pais_1000": r1(pat_prov.autos.sum() / sum(POB_AU.values()) * 1000), "motos_pais_1000": r1(MOTOS_PAIS_1000),
    },
}

resumen["ocde"] = ocde_res
resumen["antartida"] = ant_res
resumen["distorsiones"] = {k: {CORTO[c]: x for c, x in v.items()} for k, v in DIST.items()}
top_bot = lambda t, c: (t.sort_values(c).iloc[-1], t.sort_values(c).iloc[0])
_ev_t, _ev_b = top_bot(ev, "total")
_ex_t, _ex_b = top_bot(exp_prov, "usd_por_habitante")
_in_t, _in_b = top_bot(internet_fijo, "accesos_100_hogares")
# el valor del país, del mismo trimestre (ENACOM, serie nacional, descarga aprobada por el autor el 24 de noviembre de 2026): el archivo por
# provincia trae solo tasas, así que el país no se puede sumar de las provincias
_in_pais = pd.read_csv(CRUDO / "enacom_internet_pais.csv").set_index(["anio", "trimestre"]).accesos_cada_100_hogares
assert (int(ult_ia.anio), int(ult_ia.trimestre)) in _in_pais.index, f"la serie del país de ENACOM no tiene el {TRIM_ENACOM}, el último de las provincias"
IN_PAIS = float(_in_pais.loc[(int(ult_ia.anio), int(ult_ia.trimestre))])
_ve_t, _ve_b = top_bot(internet_fijo, "mbps")
# la más alta y la más baja, y la mediana, solo con las jurisdicciones que tienen el año de la ficha (E12, 27 de octubre de 2026): La Pampa
# figuraba con 2024 en las fichas de 2025 y entraba en la mediana. La ficha la muestra igual, con su año al lado del nombre
_fa_t, _fa_b = top_bot(fiscal[fiscal.anio == ANIO_FISC], "autonomia")
# El valor del país de los recursos propios (26 de octubre de 2026, plan de mejora): las provincias y CABA juntas, los recursos propios
# sumados sobre los ingresos totales sumados, solo con las jurisdicciones que tienen el año de la ficha (sumar pesos de años distintos no
# sirve). El perfil lo mostraba como "País" y era la mediana de las provincias, que sigue en "En cifras" y en la cifra destacada
_fc = fisc[fisc.anio == ANIO_FISC]
resumen["fiscal"] = {
    "anio": ANIO_FISC, "top": _fa_t.territorio, "top_v": r1(_fa_t.autonomia), "low": _fa_b.territorio, "low_v": r1(_fa_b.autonomia),
    "deficit": int((fiscal.resultado < 0).sum()), "superavit": int((fiscal.resultado > 0).sum()),
    "mediana": r1(fiscal[fiscal.anio == ANIO_FISC].autonomia.median()), "mediana_n": int((fiscal.anio == ANIO_FISC).sum()), "ini": int(fisc.anio.min()),
    # la descripción de la ficha con los dos años: "2025 (La Pampa, 2024)"
    "anio_txt": f"{ANIO_FISC}" + (" (" + ", ".join(f"{p}, {a}" for p, a in FISC_ATRASADAS.items()) + ")" if FISC_ATRASADAS else ""),
    "pais": r1(_fc.propios_millones.sum() / _fc.ingresos_millones.sum() * 100), "pais_sin": sorted(CORTO[c] for c in set(fiscal.codigo_indec) - set(_fc.codigo_indec)),
    "mediana_ini": r1(fisc[fisc.anio == fisc.anio.min()].autonomia.median()),
    "atrasadas": FISC_ATRASADAS,
}
resumen["coparticipacion"] = cpa_res
resumen["deuda_provincias"] = DP_RES
resumen["abandono"] = ABN_RES
resumen["telefonia"] = TF_RES
resumen["salud_democratica"] = SD_RES
resumen["mapa_creencias"] = MC_RES
resumen["tv_paga"] = TVP_RES
resumen["cobertura_suelo"] = MB_RES
resumen["emisiones"] = GEI_RES
resumen["medicos"] = MEDI_RES
resumen["establecimientos"] = HOSP_RES
resumen["distancia_hospital"] = DIST_RES
resumen["escuelas_primarias"] = ESCP_RES
resumen["escuelas_secundarias"] = ESCS_RES
resumen["privadas_aprender"] = PAP_RES
resumen["sociedades"] = SOC_RES
resumen["censos"] = CZ_RES
resumen["inflacion_personal"] = INFP_RES
if CAL_RES:
    resumen["calendario_indec"] = CAL_RES
resumen["departamentos"] = {"meta": {k: {"nombre": v[0], "unidad": v[1], "fuente": v[2]} for k, v in DEP_META.items()},
                            "anio_snic": ANIO_DEP, "n": int(len(departamentos)), "pob_ini": PED_INI, "pob_fin": PED_FIN,
                            # las listas de las escuelas privadas, solo con los departamentos con al menos tantas escuelas
                            "min_esc": 20}
resumen["elecciones"] = el_meta
resumen["elecciones_ult"] = max(x["anio"] for x in el_meta)   # el título de la ficha de elecciones
# Elecciones por mesa (scripts/elecciones_mesas.py, 4 de noviembre de 2026): los años de la herramienta, para la plantilla
resumen["mesas"] = json.loads((RAIZ / "datos" / "manual" / "mesas_control.json").read_text(encoding="utf-8"))["resumen"]
resumen["anio_pob"] = ANIO_POB   # el año en curso: la población de lo que no tiene año propio (bancas, ministros, Cruces y el perfil)
resumen["anio_pob_ficha"] = dict(sorted(ANIO_POB_FICHA.items()))   # tabla -> año de la población que usa (las notas de cada ficha)
resumen["congreso"] = congreso_res
resumen["mujeres_congreso"] = CGM_RES
resumen["tarifa_luz"] = ENR_RES
congreso_res["anio_fin"] = congreso_res["anio"] + 2   # fin del período legislativo en curso (la descripción de la ficha, etapa 37)
resumen["presidentes"] = pres_res
resumen["envejecimiento"] = env_res
resumen["piramide"] = pir_res
resumen["poblacion_proy"] = pob_proy_res
resumen["chicos_escuela"] = esc_res
resumen["precio_consumo"] = PCO_RES
resumen["causas_muerte"] = causas_muerte_res
resumen["transito"] = TRN_RES
resumen["externo"] = SE_RES
resumen["empresas"] = emp_res
resumen["rotacion"] = rot_res
resumen["jubilaciones"] = jub_res
resumen["haberes"] = hab_res
resumen["pensiones_invalidez"] = pinv_res
resumen["auh"] = auh_res
resumen["desempleo"] = dsm_res
resumen["confianza_gobierno"] = icg_res
resumen["confianza_consumidor"] = cco_res
resumen["expectativas_inflacion"] = exi_res
resumen["mi_causas"] = mi_causas_res
resumen["ado_nse"] = ado_nse_res
resumen["ytd"] = YTD
resumen["transferencias"] = transf_res
resumen["votaciones"] = votaciones_res
resumen["gabinetes"] = gab_res
resumen["nuevos"] = {
    "ev_anio": ANIO_EV, "ev_pais": r1(ev_pais.total), "ev_m": r1(ev_pais.mujeres), "ev_v": r1(ev_pais.varones),
    "ev_top": _ev_t.territorio, "ev_top_v": r1(_ev_t.total), "ev_low": _ev_b.territorio, "ev_low_v": r1(_ev_b.total),
    "censo": {c: r1(v) for c, v in censo_pais.items()},
    "censo_top": {c: [censo.sort_values(c).iloc[-1].territorio, r1(censo[c].max())] for c in CENSO_COLS},
    "censo_low": {c: [censo.sort_values(c).iloc[0].territorio, r1(censo[c].min())] for c in CENSO_COLS},
    "in_trim": TRIM_ENACOM, "in_pais": r1(IN_PAIS), "in_top": _in_t.territorio, "in_top_v": r1(_in_t.accesos_100_hogares), "in_low": _in_b.territorio, "in_low_v": r1(_in_b.accesos_100_hogares),
    "ve_top": _ve_t.territorio, "ve_top_v": r1(_ve_t.mbps), "ve_low": _ve_b.territorio, "ve_low_v": r1(_ve_b.mbps),
    "ex_anio": ANIO_EX, "ex_total": round(EXP_TOTAL), "ex_pc_pais": round(EXP_TOTAL * 1e6 / sum(POB_EX.values())),
    "ex_top": _ex_t.territorio, "ex_top_v": round(float(_ex_t.usd_por_habitante)), "ex_low": _ex_b.territorio, "ex_low_v": round(float(_ex_b.usd_por_habitante)),
    "ex_provincial_pct": r1(exp_prov.millones_usd.sum() / EXP_TOTAL * 100), "ex_sem": EX_SEM,
    "xt_pais": r1(extranjeros.personas.sum() / sum(POB_XT.values()) * 100), "xt_top": extranjeros.sort_values("cada_100").iloc[-1].territorio,
    "xt_top_v": r1(extranjeros.cada_100.max()), "xt_origen": list(top_origen.index[:3]), "xt_corte": RENAPER_CORTE,
}
# petróleo y gas, y construcción y vivienda (etapa 18): todo lo que dicen los textos, sin años escritos a mano
mes_txt = lambda p: f"{MES[int(str(p)[5:7]) - 1]} de {str(p)[:4]}"
_hp = hidro_prov.set_index("codigo_indec")
_top_p = hidro_prov.sort_values("pet_kbd").iloc[-1]
_top_g = hidro_prov.sort_values("gas_mmm3d").iloc[-1]
_prov_prod = hidro_prov[hidro_prov.codigo_indec != MAR]
_def = balanza[balanza.saldo < 0]
_rp_ult = reg_prov[reg_prov.anio_aif == ANIO_FISC].sort_values("pct_regalias")
_reg_hab = reg_prov.sort_values("usd_crudo_hab").iloc[-1]
_ep = empleo_sec.dropna(subset=["petroleo_gas"]).sort_values("petroleo_gas").iloc[-1]
_ec = empleo_sec.sort_values("construccion_cada_1000")
_ins = isac_insumos.sort_values("var_12m")
_vp = vivienda_prov.set_index("codigo_indec")
_t_txt = lambda t: f"{TRIM_TXT[int(t) % 10 - 1]} trimestre de {int(t) // 10}"
resumen["petroleo"] = {
    "mes": mes_txt(HM_ULT.periodo), "anio_mes": int(HM_ULT.anio), "kbd": round(float(HM_ULT.pet_total)), "gas": r1(HM_ULT.gas_total),
    "pct_shale": r1(HM_ULT.pet_shale / HM_ULT.pet_total * 100), "pct_nc": r1(HM_ULT.pct_pet_nc), "pct_gas_nc": r1(HM_ULT.pct_gas_nc),
    "record": bool(HM_ULT.pet_total >= hidro_m.pet_total.max()), "max_mes": mes_txt(hidro_m.loc[hidro_m.pet_total.idxmax()].periodo),
    "max_previo_mes": mes_txt(_max_previo.periodo), "max_previo_kbd": round(float(_max_previo.pet_total)),
    "anio_ini": int(HA_INI.anio), "anio_ult": int(HA_ULT.anio), "kbd_ini": round(float(HA_INI.pet_total)), "kbd_ult": round(float(HA_ULT.pet_total)),
    "kbd_min": round(float(_ha_min_p.pet_total)), "anio_min": int(_ha_min_p.anio),
    "gas_ini": r1(HA_INI.gas_total), "gas_ult": r1(HA_ULT.gas_total), "gas_min": r1(_ha_min_g.gas_total), "anio_min_gas": int(_ha_min_g.anio),
    "pct_nc_ult": r1(HA_ULT.pct_pet_nc), "pct_gas_nc_ult": r1(HA_ULT.pct_gas_nc),
    "neuquina_pct": r1(HM_ULT.pet_neuquina / HM_ULT.pet_total * 100), "neuquina_gas_pct": r1(HM_ULT.gas_neuquina / HM_ULT.gas_total * 100),
    "ytd": YTD_H, "bbl": round(BBL, 2),
    "cuencas_pet": {k: r1(HM_ULT[f"pet_{k}"] / HM_ULT.pet_total * 100) for k in CUENCAS}, "cuencas_gas": {k: r1(HM_ULT[f"gas_{k}"] / HM_ULT.gas_total * 100) for k in CUENCAS},
    # provincias, Vaca Muerta y empresas: los doce meses completos más recientes del archivo agrupado
    "v_desde": mes_txt(VENTANA[0]), "v_hasta": mes_txt(VENTANA[-1]), "v_desde_p": VENTANA[0], "v_hasta_p": VENTANA[-1], "v10_desde": mes_txt(VENTANA_10[0]), "v10_hasta": mes_txt(VENTANA_10[-1]),
    "n_prov": int(((_prov_prod.pet_kbd + _prov_prod.gas_mmm3d) > .05).sum()),
    "top": _top_p.territorio, "top_pct": r1(_top_p.pct_pet_pais), "top_gas": _top_g.territorio, "top_gas_pct": r1(_top_g.pct_gas_pais),
    "top_kbd": round(float(_top_p.pet_kbd)), "top_antes": round(float(_top_p.pet_kbd_antes)),
    "segundo": _prov_prod.sort_values("pet_kbd").iloc[-2].territorio, "segundo_kbd": round(float(_prov_prod.sort_values("pet_kbd").iloc[-2].pet_kbd)),
    "segundo_antes": round(float(_prov_prod.sort_values("pet_kbd").iloc[-2].pet_kbd_antes)),
    "mar_gas_pct": r1(_hp.pct_gas_pais.get(MAR, 0)), "vm_kbd": round(_vm_kbd), "vm_pct": r1(_vm_kbd / hidro_prov.pet_kbd.sum() * 100),
    "emp_top": hidro_emp.iloc[0].nombre, "emp_top_pct": r1(hidro_emp.iloc[0].pct_pet),
    "emp_top_gas": hidro_emp[hidro_emp.nombre != "Otras empresas"].sort_values("pct_gas").iloc[-1].nombre,
    "emp_top_gas_pct": r1(hidro_emp[hidro_emp.nombre != "Otras empresas"].pct_gas.max()), "n_empresas": _n_emp_pet,
    "emp_n": int(len(hidro_emp) - 1), "emp_resto_pct": r1(hidro_emp.iloc[-1].pct_pet),
    # pozos: el último mes completo de los archivos por pozo
    "pozos_mes": mes_txt(PO_ULT), "pozos": int(pozos_tipo.pozos.sum()), "pozos_conv": int(_pt.pozos["convencional"]), "pozos_shale": int(_pt.pozos["shale"]),
    "pozos_tight": int(_pt.pozos["tight"]), "pct_pozos_shale": r1(_pt.pct_pozos["shale"]), "pct_pet_shale_pozos": r1(_pt.pct_pet["shale"]),
    "bpd_conv": r1(_pt.bpd_pozo_pet["convencional"]), "bpd_shale": round(float(_pt.bpd_pozo_pet["shale"])),
    "veces": round(float(_pt.m3d_pozo_pet["shale"] / _pt.m3d_pozo_pet["convencional"])),
    "pozos_top": pozos_prov.iloc[0].territorio, "pozos_top_n": int(pozos_prov.iloc[0].total),
    # fracturas (Adjunto IV): años completos de formaciones no convencionales, y el diseño de los pozos de Vaca Muerta
    "fr_ini": FR_INI, "fr_ult": FR_ULT, "fr_etapas": int(FR_U.etapas), "fr_etapas_ant": int(FR_A.etapas), "fr_etapas_ini": int(fracturas.etapas.iloc[0]),
    "fr_var": r1((FR_U.etapas / FR_A.etapas - 1) * 100), "fr_veces": round(float(FR_U.etapas / fracturas.etapas.iloc[0])),
    "fr_vm_pct": r1(FR_U.etapas_vm / FR_U.etapas * 100), "fr_pozos": int(FR_U.pozos), "fr_arena_mt": r1(FR_U.arena_tn / 1e6),
    "fr_record": bool(FR_U.etapas >= fracturas.etapas.max()),
    "dv_ini": DV_INI, "dv_rama_ini": round(float(_dv.rama_m[DV_INI])), "dv_rama_ult": round(float(_dv.rama_m[FR_ULT])),
    "dv_etapas_ini": r1(_dv.etapas_pozo[DV_INI]), "dv_etapas_ult": r1(_dv.etapas_pozo[FR_ULT]), "dv_arena_ini": round(float(_dv.arena_pozo_tn[DV_INI])),
    "dv_arena_ult": round(float(_dv.arena_pozo_tn[FR_ULT])), "dv_pozos_ult": int(_dv.pozos[FR_ULT]),
    # pozos terminados: años completos y, por provincia, los doce meses más recientes
    "pt_anio": PT_ULT, "pt_ini": int(pozos_term.anio.min()), "pt_total": int(_ptu.total), "pt_explot": int(_ptu.explotacion),
    "pt_explor": int(_ptu.exploracion + _ptu.avanzada), "pt_max": int(_pt_max.total), "pt_max_anio": int(_pt_max.anio),
    "pt_mes": mes_txt(PT_ULT_M), "pt_v_desde": mes_txt(_v12[0]), "pt_12m": int(pt_[pt_.periodo.isin(_v12)].cantidad_pozos.sum()),
    "pt_12m_ant": int(pt_[pt_.periodo.isin(_v12a)].cantidad_pozos.sum()), "pt_top": pozos_term_prov.iloc[0].territorio,
    "pt_top_n": int(pozos_term_prov.iloc[0].total), "pt_top_pct": r1(pozos_term_prov.iloc[0].pct), "pt_n_prov": int(len(pozos_term_prov)),
    # productividad de los pozos petrolíferos de shale de Vaca Muerta por año de inicio (años completos)
    "cos_ini": COS_INI, "cos_ult": COS_ULT, "cos_kbbl_ini": r1(_pvd.pet_12m_kbbl[COS_INI]), "cos_kbbl_ult": r1(_pvd.pet_12m_kbbl[COS_ULT]),
    "cos_veces": r1(_pvd.pet_12m_kbbl[COS_ULT] / _pvd.pet_12m_kbbl[COS_INI]), "cos_pozos_ult": int(_pvd.pozos[COS_ULT]),
    "cos_max": int(_pvd.pet_12m_kbbl.idxmax()), "cos_kbbl_max": r1(_pvd.pet_12m_kbbl.max()), "cos_ult_nc": str(_ult_nc),
    "rama_desde": RAMA_DESDE, "bpm_ult": round(float(_pvd_m.bbl_por_1000m[COS_ULT])), "bpm_max": round(float(_pvd_m.bbl_por_1000m.max())),
    "bpm_max_anio": int(_pvd_m.bbl_por_1000m.idxmax()), "bpm_var": r1((_pvd_m.bbl_por_1000m[COS_ULT] / _pvd_m.bbl_por_1000m.max() - 1) * 100),
    "rama_m_ult": round(float(_pvd_m.rama_m[COS_ULT])), "rama_m_bpm_max": round(float(_pvd_m.rama_m[_pvd_m.bbl_por_1000m.idxmax()])),
    "curvas": COS_CURVAS, "curva12_ult": r1(_cv[f"c{COS_ULT}"][12]), "curva12_ini": r1(_cv[f"c{COS_CURVAS[0]}"][12]),
    # mapa de los pozos no convencionales y de las áreas de concesión
    "map_n": int(len(pozos_nc)), "map_activos": MAP_CUENTA["activos"], "map_mes": mes_txt(str(_ult_nc)), "map_pct_nq": MAP_CUENTA["pct_nq"],
    "map_top_areas": [[a, int(n)] for a, n in _top_areas.items()], "map_cortes": MAP_CORTES, "map_ini": int(pozos_nc.inicio.str[:4].astype(int).min()),
    "map_otras": MAP_CUENTA["otras"], "map_shale": MAP_CUENTA["shale"], "map_tight": MAP_CUENTA["tight"], "areas_anio": AREAS_ANIO,
    # reservas
    "res_anio": int(RV_ULT.anio), "res_ini": int(RV_INI.anio), "res_pet": round(float(RV_ULT.pet_millones_m3)), "res_bbl": r1(RV_ULT.pet_miles_millones_bbl),
    "res_gas": round(float(RV_ULT.gas_miles_millones_m3)), "res_hor_pet": r1(RV_ULT.horizonte_pet), "res_hor_gas": r1(RV_ULT.horizonte_gas),
    "res_pet_ini": round(float(RV_INI.pet_millones_m3)), "res_gas_ini": round(float(RV_INI.gas_miles_millones_m3)),
    "res_hor_pet_ini": r1(RV_INI.horizonte_pet), "res_hor_gas_ini": r1(RV_INI.horizonte_gas),
    "res_var_pet": r1((RV_ULT.pet_millones_m3 / reservas.iloc[-2].pet_millones_m3 - 1) * 100), "res_anio_ant": int(reservas.iloc[-2].anio),
    "res_nc_pet": r1(RV_ULT.pct_pet_nc), "res_nc_gas": r1(RV_ULT.pct_gas_nc),
    "res_nq_pet": r1(reservas_prov.set_index("codigo_indec").pct_pet.get("58", 0)), "res_nq_gas": r1(reservas_prov.set_index("codigo_indec").pct_gas.get("58", 0)),
    # regalías
    "reg_anio": ANIO_FISC, "reg_top": _rp_ult.iloc[-1].territorio, "reg_top_pct": r1(_rp_ult.iloc[-1].pct_regalias),
    # contadas con el porcentaje que se ve, con un decimal (R12): Jujuy, con 0,96, se ve "1,0%" y caía en "menos del 1%"
    "reg_n_10": int((reg_prov.pct_regalias.map(r1) >= 10).sum()), "reg_n_1": int((reg_prov.pct_regalias.map(r1) >= 1).sum()),
    "reg_atrasadas": {CORTO[c]: int(a) for c, a in zip(reg_prov.codigo_indec, reg_prov.anio_aif) if a < ANIO_FISC},
    # la descripción de la ficha con los dos años (E12): "2025 (La Pampa, 2024)"
    "reg_anio_txt": f"{ANIO_FISC}" + (" (" + ", ".join(f"{CORTO[c]}, {int(a)}" for c, a in zip(reg_prov.codigo_indec, reg_prov.anio_aif) if a < ANIO_FISC) + ")"
                                      if (reg_prov.anio_aif < ANIO_FISC).any() else ""),
    "reg_usd_anio": REG_ULT, "reg_usd_total": round(float(reg_prov.usd_crudo_millones.sum() + _reg_mar)), "reg_usd_mar": round(_reg_mar, 1),
    "reg_usd_top": _reg_hab.territorio, "reg_usd_top_hab": round(float(_reg_hab.usd_crudo_hab)),
    "reg_usd_ini": int(regalias_serie.anio.min()), "reg_usd_max": round(float(regalias_serie.usd_crudo_millones.max())),
    "reg_usd_max_anio": int(regalias_serie.loc[regalias_serie.usd_crudo_millones.idxmax()].anio),
    # comercio exterior de energía
    "bal_ini": int(balanza.anio.min()), "bal_anio": int(BA_ULT.anio), "bal_expo": round(float(BA_ULT.exportaciones)), "bal_impo": round(float(BA_ULT.importaciones)),
    "bal_saldo": round(float(BA_ULT.saldo)), "bal_def_desde": int(_def.anio.min()) if len(_def) else None, "bal_def_hasta": int(_def.anio.max()) if len(_def) else None,
    "bal_def_n": int(len(_def)), "bal_def_max": round(float(-_def.saldo.min())) if len(_def) else None, "bal_def_max_anio": int(_def.loc[_def.saldo.idxmin()].anio) if len(_def) else None,
    "bal_ytd": _bal_ytd, "bal_ytd_expo": YTD_BAL["expo"], "bal_ytd_impo": YTD_BAL["impo"],
    # el mundo
    "mundo": MUNDO,
    **AR_RES,  # producción por área de concesión
}
resumen["combustibles"] = CB_RES  # precios de los combustibles en el surtidor (etapa 21)
resumen["dolar"] = DOL_RES  # artículo del dólar, la inversión y la construcción (etapa 22)
resumen["salarios"] = SAL_RES  # salarios de los asalariados registrados privados por provincia (etapa 23)
resumen["docentes"] = DOC_RES  # salario de un maestro de grado por provincia (etapa 23)
resumen["inversion_edu"] = INV_RES  # inversión en educación por alumno y por provincia (etapa 23)
resumen["seguridad"] = SEG_RES  # delitos (SNIC) y personas privadas de libertad (SNEEP), etapa 23
resumen["turismo_dolar"] = TU_RES  # artículo del turismo y el dólar (etapa 24)
resumen["nafta_dolares"] = NF_RES  # artículo de la nafta en dólares y el petróleo (etapa 24)
resumen["exportaciones_dolar"] = XD_RES  # artículo de las exportaciones y el dólar (etapa 24)
resumen["economia"] = ECO_RES  # sección Economía y precios (etapa 25)
resumen["migraciones"] = MG_RES  # sección Migraciones (etapa 25)
resumen["gobierno"] = GOB_RES  # sección Gobierno (etapa 25)
resumen["construccion"] = {
    "isac_mes": mes_txt(IS_ULT.periodo), "isac_anio": int(str(IS_ULT.periodo)[:4]), "isac_var": r1(IS_ULT.var_interanual), "isac_desest": r1(IS_ULT.desestacionalizada),
    "isac_max_mes": mes_txt(_is_max.periodo), "isac_max": r1(_is_max.desestacionalizada),
    "isac_dif_max": r1((IS_ULT.desestacionalizada / _is_max.desestacionalizada - 1) * 100), "isac_ytd": YTD_IS,
    # sin estacionalidad: el mes contra el anterior y, como la ONS, los tres últimos meses contra los tres anteriores (un solo mes mueve mucho)
    "isac_mes_desest": r1((IS_ULT.desestacionalizada / isac_m.desestacionalizada.iloc[-2] - 1) * 100),
    "isac_3m": r1((isac_m.desestacionalizada.iloc[-3:].mean() / isac_m.desestacionalizada.iloc[-6:-3].mean() - 1) * 100),
    "isac_3m_desde": MES[int(isac_m.periodo.iloc[-3][5:7]) - 1] + ("" if isac_m.periodo.iloc[-3][:4] == str(IS_ULT.periodo)[:4] else " de " + isac_m.periodo.iloc[-3][:4]),
    "isac_ini": str(isac_m.periodo.iloc[0])[:4], "isac_anio_ult": int(isac_anual.anio.max()),
    "isac_anual_ult": r1(isac_anual.isac.iloc[-1]), "isac_anual_ant": r1(isac_anual.isac.iloc[-2]),
    "isac_anual_min": int(isac_anual.loc[isac_anual.isac.idxmin()].anio), "isac_anual_max": int(isac_anual.loc[isac_anual.isac.idxmax()].anio),
    "ins_mes": mes_txt(INS_ULT.strftime("%Y-%m")), "ins_n": int(len(isac_insumos)), "ins_suben": int((isac_insumos.var_12m > 0).sum()),
    "ins_top": _ins.iloc[-1].territorio, "ins_top_v": r1(_ins.iloc[-1].var_12m), "ins_low": _ins.iloc[0].territorio, "ins_low_v": r1(_ins.iloc[0].var_12m),
    "cemento_12m": r1(isac_insumos.set_index("codigo_indec").var_12m.get("cemento_portland")),
    "emp_trim": _t_txt(OE_T), "emp_trim_ant": _t_txt(OE_ANT), "emp_total": int(_ec_u.construccion), "emp_var": r1((_ec_u.construccion / _ec_a.construccion - 1) * 100),
    "emp_max": int(_ec_max.construccion), "emp_max_trim": _t_txt(int(_ec_max.anio) * 10 + int(_ec_max.trimestre)),
    "emp_pct": r1(_ec_u.construccion / _ec_u.total * 100), "emp_cada_1000": r1(_ec_u.construccion / sum(POB_OE.values()) * 1000),
    "emp_ini": int(empleo_constr_serie.anio.min()),
    "emp_top": _ec.iloc[-1].territorio, "emp_top_v": r1(_ec.iloc[-1].construccion_cada_1000),
    "emp_low": _ec.iloc[0].territorio, "emp_low_v": r1(_ec.iloc[0].construccion_cada_1000),
    "emp_suben": int((empleo_sec.var_construccion > 0).sum()),
    "pet_emp": int(_ec_u.petroleo_gas), "pet_emp_var": r1(PET_EMP_VAR),
    "pet_emp_top": _ep.territorio, "pet_emp_top_v": int(_ep.petroleo_gas),
    "costo_mes": mes_txt(CO_ULT.periodo), "costo_desde": mes_txt(costo.periodo.iloc[0]),
    "icc_12": r1((CO_ULT.icc / CO_12.icc - 1) * 100), "ipc_12": r1((CO_ULT.ipc / CO_12.ipc - 1) * 100),
    "mat_12": r1((CO_ULT.materiales / CO_12.materiales - 1) * 100), "mo_12": r1((CO_ULT.mano_obra / CO_12.mano_obra - 1) * 100),
    "icc_real": r1(CO_ULT.icc_real - 100), "mat_real": r1(CO_ULT.materiales_real - 100), "mo_real": r1(CO_ULT.mano_obra_real - 100),
    "viv": {k: r1(v) for k, v in VIV_PAIS.items() if k not in ("hogares", "viviendas")},
    "viv_top": {k: [vivienda_prov.sort_values(k).iloc[-1].territorio, r1(vivienda_prov[k].max())] for k in vivienda_prov.columns if k.startswith(("pct_", "construccion_"))},
    "viv_low": {k: [vivienda_prov.sort_values(k).iloc[0].territorio, r1(vivienda_prov[k].min())] for k in vivienda_prov.columns if k.startswith(("pct_", "construccion_"))},
    "viv_abs": VIV_ABS,
    "gas_nea": [CORTO[c] for c in _vp[_vp.pct_gas_red < 5].index], "gas_nea_max": r1(_vp[_vp.pct_gas_red < 5].pct_gas_red.max()) if (_vp.pct_gas_red < 5).any() else None,
    "gas_mas_90": [CORTO[c] for c in _vp[_vp.pct_gas_red >= 85].index],
    **OP_RES,  # obra pública de la Nación por provincia
    **PER_RES, **HIP_RES,  # permisos de edificación y créditos hipotecarios UVA
}
resumen["cruces"] = [{"id": k, "nombre": v[0], "unidad": v[1], "periodo": v[2], "tema": v[3], "fuente": v[4], "ficha": v[5], "dec": v[6]}
                     for k, v in CRUCES_META.items()]
assert all(m["id"] in cru.columns for m in resumen["cruces"])
resumen["capitales"] = [{"id": k, "nombre": v[0], "unidad": v[1], "periodo": v[2], "tema": v[3], "fuente": v[4], "ficha": v[5], "dec": v[6]}
                        for k, v in CAPITALES_META.items()]
assert all(m["id"] in capitales.columns for m in resumen["capitales"])
resumen["capitales_pais"] = CAP_PAIS
resumen["ingresos_aglomerados"] = ipa_res
resumen["desocupacion"] = dso_res
resumen["informalidad"] = inf_res
resumen["divorcios"] = resumen_divorcios
resumen["empleo_composicion"] = resumen_empleo_composicion
resumen["cobertura_tipo"] = cbs_res
resumen["empleo_mujeres"] = EMJ_RES
resumen["maddison"] = MPD_RES
resumen["pobreza_aglomerados"] = pza_res
resumen["pobreza_ninez"] = PNZ_RES
resumen["capitales_eph"] = [{"id": k, "nombre": v[0], "unidad": v[1], "periodo": v[2], "tema": v[3], "fuente": v[4], "ficha": v[5], "dec": v[6]}
                            for k, v in CAPITALES_EPH_META.items()]
assert all(m["id"] in capitales_eph.columns for m in resumen["capitales_eph"])
resumen["capitales_eph_res"] = CAP_EPH_RES
resumen["anios_congreso"] = ANIOS_CONG
resumen["corte"] = CORTE_RES
resumen["justicia"] = JUSTICIA_RES
resumen["presupuesto"] = PRESUP_RES
resumen["cruces_series"] = {k: [int(cruces_series[cruces_series.id == k].anio.min()), int(cruces_series[cruces_series.id == k].anio.max())] for k in SERIES_IDS}
# reescritura de los artículos de cruces (2 de noviembre de 2026): la mediana de las jurisdicciones en el primer y en el último año de cada serie y
# en cuántas subió, para el texto, que se arma antes de que lleguen las series. También la inversión por alumno, que tiene su propia tabla


def _crm_res(d, col="valor"):
    a0, a1 = int(d.anio.min()), int(d.anio.max())
    i0, i1 = d[d.anio == a0].set_index("codigo_indec")[col], d[d.anio == a1].set_index("codigo_indec")[col]
    ambos = i0.index.intersection(i1.index)
    return {"ini": a0, "fin": a1, "med_ini": round(float(i0.median()), 4), "med_fin": round(float(i1.median()), 4),
            "sube": int((i1[ambos] > i0[ambos]).sum()), "n": int(len(ambos))}


resumen["cruces_series_med"] = {k: _crm_res(cruces_series[cruces_series.id == k]) for k in SERIES_IDS}
resumen["cruces_series_med"]["gasto_alumno"] = _crm_res(inversion_educativa_serie[inversion_educativa_serie.codigo_indec != "00"], "por_alumno_real")

# fichas.json: el resumen y las tablas que lee 03 para armar sitio/datos/fichas.js. Desde el 14 de noviembre de 2026 (decisión del autor) va
# en datos/ordenado/ y no se publica: ninguna página lo usaba
(RAIZ / "datos" / "ordenado" / "fichas.json").write_text(json.dumps({
    "resumen": resumen,
    # las tablas que solo se usan al abrir un bloque se cargan aparte desde su CSV
    "datos": {k: json.loads(t.to_json(orient="records")) for k, t in tablas.items() if k not in {"ocde_comparacion"}},
}, ensure_ascii=False), encoding="utf-8", newline="\n")
print(json.dumps(resumen, ensure_ascii=False, indent=1))
