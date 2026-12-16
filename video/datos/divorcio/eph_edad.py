# Estado conyugal por edad y casados por aglomerado, de las bases de la EPH que lista CARPETA/eph/manifiesto.csv (no van al repositorio).
# Desde la raíz: python video/datos/divorcio/eph_edad.py CARPETA
import csv, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np, pandas as pd

ESTADOS = {2: "casados", 1: "conviven", 3: "separados_divorciados", 4: "viudos", 5: "solteros"}

def leer(a):
    d = pd.read_csv(a[1], sep=";", decimal=",", low_memory=False, usecols=["CODUSU", "AGLOMERADO", "CH06", "CH07", "PONDERA"])
    d["p"] = a[0]
    return d[(d.CH06 >= 14) & d.CH07.between(1, 5)]

def tasa(x, k):  # porcentaje y margen de 95% aproximado, por conglomerado de vivienda
    w = x.PONDERA.sum(); q = x.PONDERA * (x.CH07 == k); r = q.sum() / w
    return error(x, q, r)

def brecha(x):  # los que conviven menos los casados: el margen es el de la diferencia, porque salen de la misma muestra
    q = x.PONDERA * ((x.CH07 == 1) * 1 - (x.CH07 == 2) * 1); return error(x, q, q.sum() / x.PONDERA.sum())

def error(x, q, r):
    w = x.PONDERA.sum(); e = (q - r * x.PONDERA).groupby(x.CODUSU).sum()
    return round(100 * r, 2), round(196 * float(np.sqrt((e ** 2).sum())) / w, 2)

if __name__ == "__main__":
    c = Path(sys.argv[1]); copia = c / "eph.pkl"
    if copia.exists(): d = pd.read_pickle(copia)
    else:
        m = pd.read_csv(c / "eph/manifiesto.csv")
        with ProcessPoolExecutor(4) as ex: d = pd.concat(ex.map(leer, zip(m.periodo, m.ruta_txt_individuos)))
        d.to_pickle(copia)
    fila = lambda p, g, x: [p, g, *[v for k in ESTADOS for v in tasa(x, k)], *brecha(x), len(x)]
    A = [fila(p, g, x[x.CH06.between(a, b)]) for p, x in [*d.groupby("p"), ("2025", d[d.p.str[:4] == "2025"])] for g, a, b in (("18 o más", 18, 130), ("40 a 49", 40, 49))]
    d["ag"] = d.AGLOMERADO.replace({32: 1, 33: 1})
    n = {int(r["codigo_aglomerado"]): r["aglomerado"] for r in csv.DictReader(open("video/datos/divorcio/eph_separados_aglomerados_2025.csv", encoding="utf-8"))}; n[1] = "Gran Buenos Aires (CABA y partidos)"
    a = d[(d.CH06 >= 18) & d.p.isin(["2016T2", "2017T2", "2018T2"])]; b = d[(d.CH06 >= 18) & (d.p.str[:4] == "2025")]; B = []
    for g in sorted(d.ag.unique()):
        x, mx = tasa(a[a.ag == g], 2); y, my = tasa(b[b.ag == g], 2)
        B.append([g, n[g], x, mx, y, my, round(y - x, 2), round(float(np.hypot(mx, my)), 2)])
    assert len(B) == 31
    def guardar(nombre, cab, filas):
        with open(f"video/datos/divorcio/{nombre}.csv", "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n"); w.writerow(cab); w.writerows(filas)
    guardar("eph_estado_conyugal_edad", ["periodo", "edad", *[c for e in ESTADOS.values() for c in (e + "_pct", e + "_margen")], "conviven_menos_casados", "margen_conviven_menos_casados", "respuestas"], A)
    guardar("eph_casados_aglomerados", ["codigo_aglomerado", "aglomerado", "casados_2016_2018_pct", "margen_2016_2018", "casados_2025_pct", "margen_2025", "diferencia_puntos", "margen_diferencia"], sorted(B, key=lambda r: r[6]))
