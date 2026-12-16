"""Datos del guion "¿Por qué Neuquén es la provincia más rica del país?" que no están en las tablas del sitio (21 de diciembre de 2026).

Uso, desde video/:  python scripts/preparar-neuquen.py
Lee de la web:  CEPAL (valor agregado bruto por jurisdicción y rama), OEDE (sueldos y puestos por provincia y rama) y Argendata, de
                Fundar (producción por habitante hasta 2023, como control)
Lee del sitio:  ../datos/crudo/indec_api_proyecciones_poblacion_jurisdiccion_2022_2040.json
Escribe:        datos/neuquen/*.csv
No pasa por 01_descargar.py ni cambia nada del sitio. Si un control falla, no escribe y quedan los archivos anteriores.
"""
import collections, io, json, re, sys, urllib.request, warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd

warnings.filterwarnings("ignore")
VIDEO = Path(__file__).resolve().parent.parent
SALIDA = VIDEO / "datos" / "neuquen"
CEPAL = "https://repositorio.cepal.org/server/api/core/bitstreams/7936eea2-1c7e-426f-bda1-b5ca3701b74f/content"
OEDE = "https://www.argentina.gob.ar"
OEDE_PAGINA = OEDE + "/trabajo/estadisticas/oede-estadisticas-provinciales"
FUNDAR = "https://argendata.fund.ar/data/CRECIM/provincia_pib_pc_relativo.csv"


def leer(url):
    pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(pedido, timeout=100).read()


def exigir(condicion, texto):
    if not condicion:
        sys.exit(f"Control: {texto}. No se escribió nada.")


def numero(v):
    return float(pd.to_numeric(v, errors="coerce"))


pagina = leer(OEDE_PAGINA).decode("utf-8", "ignore")


def enlace(parte):
    m = re.search(rf'href="(/sites/default/files/{parte}[^"]*\.xlsx)"', pagina)
    exigir(m, f"no está el archivo {parte} en la página del OEDE")
    return OEDE + m.group(1)


with ThreadPoolExecutor(4) as grupo:
    cepal, sueldos, puestos, fundar = grupo.map(leer, [
        CEPAL, enlace("provinciales_serie_remuneraciones_mensual_2dig"), enlace("provinciales_serie_empleo_trimestral_2dig"), FUNDAR])

# ---------------------------------------------------------------- producción por habitante (CEPAL e INDEC)
libro = pd.ExcelFile(io.BytesIO(cepal))
hoja = libro.parse("Por jurisdicción", header=None)
fila = next(i for i in hoja.index if str(hoja.at[i, 0]).strip() == "Jurisdicción")
anios = {int(re.match(r"\d{4}", str(v)).group()): c for c, v in hoja.loc[fila].items() if re.match(r"\d{4}", str(v))}
vab = {str(r[1]).strip(): r for _, r in hoja.loc[fila + 1:].iterrows() if pd.notna(r[2]) and isinstance(r[1], str)}
pais = vab.pop("VAB nacional")
sin_repartir = vab.pop("No distribuido", None)
exigir(len(vab) == 24, f"CEPAL trae {len(vab)} jurisdicciones y no 24")

poblacion = collections.Counter()
for r in json.loads((VIDEO.parent / "datos/crudo/indec_api_proyecciones_poblacion_jurisdiccion_2022_2040.json").read_text(encoding="utf-8")):
    nombre = "CABA" if r["jurisdiccion_cod"] == "02" else r["jurisdiccion_nom"]
    poblacion[(nombre, int(r["fecha"]))] += r["poblacion"] or 0
exigir(not {n for n, _ in poblacion} ^ {n if not n.startswith("Tierra") else next(p for p, _ in poblacion if p.startswith("Tierra")) for n in vab},
       "los nombres de CEPAL y los del INDEC no coinciden")
habitantes = lambda n, a: next(v for (p, y), v in poblacion.items() if y == a and (p == n or (n.startswith("Tierra") and p.startswith("Tierra"))))

ramas = libro.parse("Por rama", header=None)
cab = next(i for i in ramas.index if str(ramas.at[i, 0]).strip() == "Jurisdicción")
anios_r = {int(re.match(r"\d{4}", str(v)).group()): c for c, v in ramas.loc[cab].items() if re.match(r"\d{4}", str(v))}
petroleo = {str(r[1]).strip(): r for _, r in ramas.loc[cab + 1:].iterrows() if str(r[2]).strip() == "C1"}
exigir("petróleo crudo y gas" in str(petroleo["Neuquén"][3]), "la rama C1 de CEPAL ya no es petróleo y gas")

filas = []
for a in sorted(anios):
    suma = sum(numero(r[anios[a]]) for r in vab.values()) + (numero(sin_repartir[anios[a]]) if sin_repartir is not None else 0)
    exigir(abs(suma / numero(pais[anios[a]]) - 1) < 0.001, f"las jurisdicciones de {a} no suman el total del país")
    hab_pais = sum(v for (_, y), v in poblacion.items() if y == a)
    for n, r in vab.items():
        valor = numero(r[anios[a]])
        indice = round(valor / habitantes(n, a) / (numero(pais[anios[a]]) / hab_pais) * 100, 1) if hab_pais else ""
        filas.append([n, a, round(valor, 1), round(100 * numero(petroleo[n][anios_r[a]]) / valor, 1) if n in petroleo else "", indice])
produccion = pd.DataFrame(filas, columns=["jurisdiccion", "anio", "vab_millones_pesos_2004", "petroleo_gas_pct_vab", "indice_por_habitante_pais_100"])

serie = pd.read_csv(io.BytesIO(fundar)).rename(columns={"geonombreFundar": "jurisdiccion", "pib_pc_relativo": "indice_por_habitante_pais_100"})
serie = serie[serie.anio >= 2004][["jurisdiccion", "anio", "indice_por_habitante_pais_100"]].round(1)
exigir(serie.groupby("anio").size().eq(24).all(), "la serie de Fundar no tiene 24 jurisdicciones por año")

# ---------------------------------------------------------------- sueldos (OEDE)
libro = pd.ExcelFile(io.BytesIO(sueldos))


def cuadro(nombre):
    """La hoja con sus meses como columnas (la fecha del encabezado puede caer en cualquier día del mes)"""
    h = libro.parse(nombre, header=None)
    f = next(i for i in h.index if pd.to_datetime(h.loc[i, 2:], errors="coerce").notna().sum() > 100)
    meses = {c: v.strftime("%Y-%m") for c, v in pd.to_datetime(h.loc[f], errors="coerce").items() if pd.notna(v)}
    return h.loc[f + 1:], meses


h, meses = cuadro("Total")
zonas = h[0].astype(str).str.strip()
h = h.loc[:zonas.index[zonas.eq("Total")][0]]
total = h[list(meses)].apply(pd.to_numeric, errors="coerce").set_axis(list(meses.values()), axis=1).set_axis(h[0].astype(str).str.strip(), axis=0)
exigir(len(total) == 26 and total.notna().all().all(), "el cuadro de sueldos por provincia cambió de formato")
exigir(not total.T.round(2).duplicated().any(), "el cuadro de sueldos repite los valores de un mes en otro")
salto = total.loc["Total"] / total.loc["Total"].shift(1)
salto = salto[salto.index >= "2017-01"]
aguinaldo = salto.index.str[5:7].isin(["06", "12"])
exigir((salto[aguinaldo] > 1.2).all() and (salto[~aguinaldo] < 1.3).all(), "el aguinaldo no está solo en junio y diciembre")
por_zona = total.loc[:, total.columns >= "2002-01"].rename_axis("zona").reset_index().melt(id_vars="zona", var_name="mes", value_name="sueldo_bruto").round(0)

h, meses = cuadro("Neuquén")
codigo = h[0].astype(str).str.strip()
filas = []
for cod, rama in [("11", "petróleo y gas"), ("52", "comercio minorista"), ("Total", "total")]:
    r = h[codigo.eq(cod)]
    exigir(len(r) == 1, f"la rama {cod} no está una sola vez en la hoja de Neuquén")
    filas += [[rama, m, round(numero(r.iloc[0][c]))] for c, m in meses.items() if m >= "2024-01"]
por_rama = pd.DataFrame(filas, columns=["rama", "mes", "sueldo_bruto"])

# ---------------------------------------------------------------- puestos (OEDE)
libro = pd.ExcelFile(io.BytesIO(puestos))
h = libro.parse(next(n for n in libro.sheet_names if n.strip() in ("Neuquén", "Neuquen")), header=None)
f = next(i for i in h.index if h.loc[i].astype(str).str.contains(r"Trim \d{4}").sum() > 50)
trimestres = {c: re.sub(r"(\d)\D+Trim (\d{4}).*", r"\1T\2", str(v).strip()) for c, v in h.loc[f].items() if re.search(r"Trim \d{4}", str(v))}
extraccion = h[h[0].astype(str).str.strip().eq("11")].iloc[0]
todo = h[h[1].astype(str).str.strip().eq("TOTAL")].iloc[0]
empleo = pd.DataFrame([[t, int(numero(extraccion[c])), int(numero(todo[c]))] for c, t in list(trimestres.items())[-12:]],
                      columns=["trimestre", "puestos_petroleo_gas", "puestos_total"])

SALIDA.mkdir(parents=True, exist_ok=True)
for nombre, t in [("produccion_por_habitante", produccion), ("fundar_control", serie), ("sueldos_zonas", por_zona),
                  ("sueldos_ramas_neuquen", por_rama), ("puestos_neuquen", empleo)]:
    t.to_csv(SALIDA / f"{nombre}.csv", index=False, encoding="utf-8", lineterminator="\n")
    print(f"{nombre}.csv: {len(t)} filas")
print(f"Producción hasta {produccion.anio.max()}, sueldos hasta {por_zona.mes.max()}, puestos hasta {empleo.trimestre.iloc[-1]}")
