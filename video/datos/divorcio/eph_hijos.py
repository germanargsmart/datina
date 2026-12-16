# Con quién viven los hijos de padres separados, según la EPH del INDEC. Uso: python -I eph_hijos.py CARPETA
# CARPETA tiene los microdatos (eph/manifiesto.csv, con periodo, ruta_txt_individuos y filas), que no van al repositorio.
# Primero deja una copia chica de cada base en CARPETA/chico, de a una y retomable. Escribe eph_hijos_separados.csv al lado de este archivo.
import csv, sys
from pathlib import Path
import numpy as np, pandas as pd

COLS = ["CODUSU", "NRO_HOGAR", "COMPONENTE", "CH03", "CH04", "CH06", "CH07", "PONDERA"]
CLAVE = ["CODUSU", "NRO_HOGAR"]

def achicar(c):
    (c / "chico").mkdir(exist_ok=True)
    for f in csv.DictReader(open(c / "eph/manifiesto.csv", encoding="utf-8")):
        o = c / "chico" / f"{f['periodo']}.csv"
        if o.exists(): continue
        p = o.with_suffix(".tmp"); n = 0
        with open(f["ruta_txt_individuos"], encoding="latin-1", newline="") as h, open(p, "w", newline="") as g:
            r = csv.reader(h, delimiter=";"); cab = next(r); i = [cab.index(x) for x in COLS]; w = csv.writer(g); w.writerow(COLS)
            for x in r: w.writerow([x[j] for j in i]); n += 1
        assert n == int(f["filas"]), (f["periodo"], n); p.replace(o)

def tasa(x, b):  # porcentaje y margen de 95% aproximado, por conglomerado de vivienda
    w = x.PONDERA.sum(); v = (x.PONDERA * b).sum() / w; e = (x.PONDERA * (b - v)).groupby(x.CODUSU).sum()
    return round(100 * v, 2), round(196 * float(np.sqrt((e ** 2).sum())) / w, 2)

if __name__ == "__main__":
    c = Path(sys.argv[1]); achicar(c); H, A = [], []
    for a in sorted((c / "chico").glob("*.csv")):
        x = pd.read_csv(a); chico = (x.CH03 == 3) & (x.CH06 < 18)
        jefe = x[x.CH03 == 1][CLAVE + ["CH04", "CH07"]].drop_duplicates(CLAVE); pareja = x[x.CH03 == 2][CLAVE].drop_duplicates().assign(pareja=1)
        h = x[chico][CLAVE + ["CH06", "PONDERA"]].merge(jefe, on=CLAVE).merge(pareja, on=CLAVE, how="left")
        H.append(h[h.CH07.isin([3, 5]) & h.pareja.isna()].assign(p=a.stem))
        n = x[chico].groupby(CLAVE).size().rename("hijos"); y = x[(x.CH07 == 3) & x.CH06.between(30, 49)].join(n, on=CLAVE); A.append(y.assign(p=a.stem))
    h, y = pd.concat(H, ignore_index=True), pd.concat(A, ignore_index=True); filas = []; sol = h; h = h[h.CH07 == 3]
    def fila(grupo, periodo, x, b): v, m = tasa(x, b * 1); filas.append([grupo, periodo, v, m, len(x), round(x.PONDERA.sum() / x.p.nunique() / 1000)])
    for t in sorted(h.p.unique()): fila("chicos con la madre", t, h[h.p == t], h[h.p == t].CH04 == 2)
    z = h[h.p.str[:4] == "2025"]; fila("chicos con la madre", "2025", z, z.CH04 == 2)
    v = h[h.p.isin(["2016T2", "2017T2", "2018T2", "2019T2"])]; fila("chicos con la madre", "2016 a 2019", v, v.CH04 == 2)
    q = sol[sol.p.str[:4] == "2025"]; fila("sumando solteros, chicos con la madre", "2025", q, q.CH04 == 2)
    for a, b in ((0, 5), (6, 12), (13, 17)): q = z[z.CH06.between(a, b)]; fila(f"chicos de {a} a {b} con la madre", "2025", q, q.CH04 == 2)
    z = y[y.p.str[:4] == "2025"]
    for s, n in ((2, "mujeres"), (1, "varones")): q = z[z.CH04 == s]; fila(f"{n} separados de 30 a 49, jefes de un hogar con un hijo de menos de 18", "2025", q, (q.CH03 == 1) & (q.hijos > 0))
    with open(Path(__file__).with_name("eph_hijos_separados.csv"), "w", encoding="utf-8", newline="") as g:
        w = csv.writer(g, lineterminator="\n"); w.writerow(["grupo", "periodo", "pct", "margen", "respuestas", "miles"]); w.writerows(filas)
