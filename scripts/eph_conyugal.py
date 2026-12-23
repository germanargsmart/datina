"""
Estado conyugal en la Encuesta Permanente de Hogares del INDEC (23 de diciembre de 2026, pedido del autor: los datos de divorcio en el sitio).
Personas de 14 años o más de los 31 aglomerados urbanos según lo que contestan en CH07 (1 unido, 2 casado, 3 separado o divorciado, 4 viudo,
5 soltero), con PONDERA. La pregunta junta separados y divorciados y mide la situación del día de la encuesta: quien se divorció y volvió a
casarse o a convivir figura casado o unido.
Dos usos:
- resumen(bases): los cuatro últimos trimestres. Lo llama 01_descargar.py con las bases que ya baja para los otros resúmenes de la EPH, y guarda
  datos/crudo/eph_estado_conyugal.csv. Las filas de cada trimestre se acumulan: las bases viejas salen de la ventana de cuatro y su fila queda.
- python scripts/eph_conyugal.py CARPETA: la historia, una sola vez (datos/manual/divorcios/eph_historia.csv). CARPETA tiene un manifiesto.csv
  con periodo y ruta_txt_individuos de cada base, que no van al repositorio.
Formato: dimension, grupo, periodo, estado, pct, margen, casos, miles. El margen es el de 95%, aproximado, con la vivienda como conglomerado: el
INDEC no publica en las bases el diseño completo de la muestra.
"""
import sys
from pathlib import Path

ESTADOS = {2: "casados", 1: "conviven", 3: "separados", 4: "viudos", 5: "solteros"}
COLUMNAS = ["CODUSU", "NRO_HOGAR", "ANO4", "TRIMESTRE", "AGLOMERADO", "CH03", "CH04", "CH06", "CH07", "PONDERA"]
CAMPOS = ["dimension", "grupo", "periodo", "estado", "pct", "margen", "casos", "miles"]
HOGAR = ["trim", "CODUSU", "NRO_HOGAR"]
# hijos menores de 18 del jefe o la jefa, cuando está separado o divorciado y no tiene pareja en la casa
EDADES_HIJOS = {"0 a 17": (0, 17), "0 a 5": (0, 5), "6 a 12": (6, 12), "13 a 17": (13, 17)}


def preparar(b):
    import pandas as pd
    b = b[COLUMNAS].copy()
    for c in COLUMNAS[2:]:
        b[c] = pd.to_numeric(b[c], errors="coerce")
    b["trim"] = b.ANO4.astype(int) * 10 + b.TRIMESTRE.astype(int)
    return b


def periodo(trims):
    t = [f"{x % 10}T{x // 10}" for x in sorted(trims)]
    return t[0] if len(t) == 1 else " ".join(t)


def medida(x, si):
    """El porcentaje (con PONDERA) de los que cumplen, su margen de 95% y los casos."""
    import numpy as np
    w = x.PONDERA.sum()
    p = (x.PONDERA * si).sum() / w
    e = (x.PONDERA * (si - p)).groupby([x.trim, x.CODUSU]).sum()
    n = x.trim.nunique()
    return {"pct": round(100 * float(p), 2), "margen": round(196 * float(np.sqrt((e ** 2).sum()) / w), 2), "casos": len(x),
            "miles": round(float((x.PONDERA * si).sum()) / n / 1000, 1)}


def adultos(b):
    return b[(b.CH06 >= 14) & b.CH07.between(1, 5)]


def por_trimestre(b):
    """Los cinco estados, por trimestre: todas las personas de 14 años o más y las de 40 a 49."""
    filas = []
    for t, x in adultos(b).groupby("trim"):
        for g, y in (("14 o más", x), ("40 a 49", x[x.CH06.between(40, 49)])):
            filas += [{"dimension": "trimestre", "grupo": g, "periodo": periodo([t]), "estado": n, **medida(y, (y.CH07 == k) * 1)} for k, n in ESTADOS.items()]
    return filas


def por_aglomerado(b, estados=("casados", "separados")):
    """Los trimestres de las bases juntos, por aglomerado (el 0 es el total): los chicos tienen pocos casos en uno solo."""
    a = adultos(b)
    return [{"dimension": "aglomerado", "grupo": str(int(g)), "periodo": periodo(a.trim.unique()), "estado": n, **medida(x, (x.CH07 == k) * 1)}
            for g, x in [(0, a), *a.groupby("AGLOMERADO")] for k, n in ESTADOS.items() if n in estados]


def por_sexo(b):
    a = adultos(b)
    return [{"dimension": "sexo", "grupo": s, "periodo": periodo(a.trim.unique()), "estado": "separados", **medida(x, (x.CH07 == 3) * 1)}
            for k, s in ((2, "mujeres"), (1, "varones")) for x in [a[a.CH04 == k]]]


def hijos(b):
    """Con quién viven los hijos menores de 18 de un jefe o jefa de hogar separado o divorciado y sin pareja en la casa: la parte que vive con la
    madre. La encuesta anota a cada chico en una sola casa."""
    jefe = b[b.CH03 == 1][HOGAR + ["CH04", "CH07"]].drop_duplicates(HOGAR)
    pareja = b[b.CH03 == 2][HOGAR].drop_duplicates().assign(pareja=1)
    h = b[(b.CH03 == 3) & (b.CH06 < 18)][HOGAR + ["CH06", "PONDERA"]].merge(jefe, on=HOGAR).merge(pareja, on=HOGAR, how="left")
    h = h[(h.CH07 == 3) & h.pareja.isna()]
    return [{"dimension": "hijos", "grupo": g, "periodo": periodo(b.trim.unique()), "estado": "con la madre", **medida(x, (x.CH04 == 2) * 1)}
            for g, (i, f) in EDADES_HIJOS.items() for x in [h[h.CH06.clip(lower=0).between(i, f)]]]


def resumen(bases, destino):
    """Los cuatro últimos trimestres. Lo que ya estaba guardado de trimestres anteriores se conserva."""
    import pandas as pd
    b = preparar(bases)
    if b.trim.nunique() != 4:
        raise ValueError("EPH: el estado conyugal necesita cuatro trimestres")
    r = pd.DataFrame(por_trimestre(b) + por_aglomerado(b) + por_sexo(b) + hijos(b))[CAMPOS]
    ag = r[r.dimension == "aglomerado"]
    suma = r[r.dimension == "trimestre"].groupby(["grupo", "periodo"]).pct.sum()
    if ag.grupo.nunique() < 33 or ag.casos.min() < 1000 or (suma - 100).abs().max() > 0.1 or not ag[ag.estado == "separados"].pct.between(1, 20).all():
        raise ValueError("EPH: el estado conyugal salió fuera de lo esperado")
    if Path(destino).exists():
        v = pd.read_csv(destino, dtype={"grupo": str})
        v = v[(v.dimension == "trimestre") & ~v.periodo.isin(r[r.dimension == "trimestre"].periodo)]
        r = pd.concat([v, r])
    r["orden"] = [int(p.split()[0][2:] + p[0]) if d == "trimestre" else 99999 for d, p in zip(r.dimension, r.periodo)]
    r.sort_values("orden", kind="stable").drop(columns="orden").to_csv(destino, index=False, lineterminator="\n")


if __name__ == "__main__":
    import pandas as pd
    raiz = Path(__file__).resolve().parent.parent
    m = pd.read_csv(Path(sys.argv[1]) / "manifiesto.csv").set_index("periodo").ruta_txt_individuos
    leer = lambda p: preparar(pd.read_csv(m[p], sep=";", decimal=",", low_memory=False, usecols=COLUMNAS))
    # el segundo trimestre de cada año, desde 2016 (el primero de las bases actuales), hasta el anterior a los que baja 01_descargar.py
    B = {a: leer(f"{a}T2") for a in range(2016, 2026)}
    filas = [f for b in B.values() for f in por_trimestre(b)]
    filas += por_aglomerado(pd.concat([B[a] for a in (2016, 2017, 2018)]), ("casados",))
    filas += hijos(pd.concat([B[a] for a in (2016, 2017, 2018, 2019)]))
    pd.DataFrame(filas)[CAMPOS].to_csv(raiz / "datos/manual/divorcios/eph_historia.csv", index=False, lineterminator="\n")
