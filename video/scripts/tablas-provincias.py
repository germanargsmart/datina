"""Tablas para los videos de exportaciones, empresas y de qué vive cada provincia (27 de diciembre de 2026).
Uso, desde la raíz:  python video/scripts/tablas-provincias.py CARPETA
CARPETA trae lo bajado a mano: cepal.xlsx (CEPAL), tot.csv, emp.csv y priv.csv (CEP XXI, datos.gob.ar) y est.csv (establecimientos).
Direcciones: CEPAL, https://repositorio.cepal.org/server/api/core/bitstreams/7936eea2-1c7e-426f-bda1-b5ca3701b74f/content
CEP XXI, https://cdn.produccion.gob.ar/cdn-cep/datos-por-provincia/por-provincia/puestos/puestos_todos.csv (y puestos_prod.csv, puestos_priv.csv)
Establecimientos, https://cdn.produccion.gob.ar/cdn-cep/establecimientos-productivos/Datos_por_departamento_y_actividad.csv
Lo demás sale de origin/main. Escribe video/datos/provincias/ y no toca el sitio."""
import io, re, subprocess, sys, unicodedata, warnings
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import pandas as pd
warnings.filterwarnings("ignore")
D = Path(sys.argv[1]); S = Path("video/datos/provincias")
git = lambda r: io.BytesIO(subprocess.run(["git", "show", "origin/main:" + r], capture_output=True, check=True).stdout)
sitio = lambda t: pd.read_csv(git(f"sitio/datos/{t}.csv"), dtype={"codigo_indec": str})
r1 = lambda v, n=1: float(Decimal(repr(float(v))).quantize(Decimal(1).scaleb(-n), ROUND_HALF_UP))
norm = lambda s: re.sub("[^a-z]", "", unicodedata.normalize("NFD", str(s).lower()).encode("ascii", "ignore").decode())

exp = sitio("exportaciones_provincias"); exp = exp[exp.codigo_indec != "00"]
NOM = dict(zip(exp.codigo_indec, exp.territorio)); assert len(NOM) == 24
IND = {norm(v): v for v in NOM.values()}
IND |= {"capitalfederal": "CABA", "ciudadautonomadebuenosaires": "CABA", "gcba": "CABA"}
def prov(s):
    k = norm(s)
    if k.startswith("tierradelfuego"): return "Tierra del Fuego"
    return IND.get(k)
orden = sorted(NOM.values(), key=norm)

# ---------------------------------------------------------------- 1. exportaciones
x = pd.ExcelFile(git("datos/crudo/exportaciones_semestre.xls")); d = x.parse("Prov-rubros 2026 y 2025", header=None)
filas, actual = [], None
for a, b, c in d.iloc[3:, :3].values.tolist():
    if not isinstance(a, str) or pd.isna(b): continue
    a = re.sub(r"\s*,\s*", ", ", a.strip()); p = prov(a)
    if p: actual = p
    elif a in ("Total", "Extranjero", "Plataforma continental", "Indeterminado"): actual = None; continue
    if actual: filas.append((actual, "Total" if p else a, b, c))
P = pd.DataFrame(filas, columns=["Provincia", "Producto", "s26", "s25"])
assert P[P.Producto == "Total"].Provincia.nunique() == 24
tot = P[P.Producto == "Total"].set_index("Provincia").s26.astype(float)
v = lambda z: "dato reservado" if str(z).strip() == "s" else 0.0 if str(z).strip() == "-" else r1(z)
P["pct"] = [("dato reservado" if str(b).strip() == "s" else 0.0 if str(b).strip() == "-" else r1(float(b) / tot[p] * 100)) for p, b in zip(P.Provincia, P.s26)]
prod = pd.DataFrame({"Provincia": P.Provincia, "Producto": P.Producto, "% de lo que exporta la provincia, 1er semestre 2026": P.pct,
                     "Millones de dólares, 1er semestre 2026": P.s26.map(v), "Millones de dólares, 1er semestre 2025": P.s25.map(v)})
prod["_o"] = prod.Provincia.map(orden.index); prod = prod.sort_values("_o", kind="stable").drop(columns="_o")
def tres(p):
    q = P[(P.Provincia == p) & (P.Producto != "Total") & ~P.Producto.str.startswith("Resto de")].head(3)
    return "; ".join(f"{a} ({'dato reservado' if isinstance(b, str) else str(b).replace('.', ',').removesuffix(',0') + '%'})" for a, b in zip(q.Producto, q.pct))
for p in orden:  # la planilla viene de mayor a menor: si no, los "tres principales" no lo serían
    z = [float(b) for a, b in zip(P[P.Provincia == p].Producto, P[P.Provincia == p].s26) if a != "Total" and not a.startswith("Resto de") and str(b).strip() not in ("s", "-")]
    if any(y > x_ + 1e-9 for x_, y in zip(z, z[1:])): print("DESORDEN", p, [round(k, 1) for k in z][:6])
PAIS_EXP = 87111.0  # suma de las regiones, el exterior y lo indeterminado del cuadro anual del INDEC (la fila Total de ese cuadro está corrida un año)
an = x.parse("Region-prov 2016-2025 anual", header=None)
suma = sum(float(r[11]) for r in an.values.tolist() if isinstance(r[0], str) and not r[0].startswith("Total") and isinstance(r[11], (int, float)) and pd.notna(r[11]))
assert abs(suma - PAIS_EXP) < 1.5, suma
emp = sitio("empleo_provincias").set_index("territorio")
E1 = pd.DataFrame([{ "Provincia": r.territorio, "Exportaciones 2025 (millones de dólares)": r1(r.millones_usd, 0), "% de lo que exporta el país": r1(r.millones_usd / PAIS_EXP * 100) or "menos de 0,1",
      "Dólares por habitante, 2025": r1(r.usd_por_habitante, 0), "Asalariados privados registrados, julio 2026": int(r1(emp.miles[r.territorio] * 1000, 0)),
      "Asalariados privados cada 100 habitantes": r1(emp.cada_100[r.territorio]), "Tres productos principales, 1er semestre 2026": tres(r.territorio)}
      for r in exp.sort_values("millones_usd", ascending=False).itertuples()])

# ---------------------------------------------------------------- 2. empresas
# La tabla corregida (cada empresa una sola vez) todavía no está en main: sale de la rama claude/zen-kapitsa-98e080, copiada a CARPETA
em = pd.read_csv(D / "empresas_provincias_2026-12-27.csv", dtype={"codigo_indec": str}); assert int(em.empresas.sum()) == 519180
ts = sitio("empresas_tamano_sector").set_index("territorio")
est = pd.read_csv(D / "est.csv"); est = est[est.anio == 2022]; est["p"] = est.provincia.map(prov); assert est.p.nunique() == 24
est = est.groupby("p").Establecimientos.sum()
M1 = pd.DataFrame([{ "Provincia": r.territorio, "Empresas con empleados, 2024": int(r.empresas), "Cada 1.000 habitantes": r1(r.cada_1000_hab), "Abrieron en 2024": int(r.aperturas_2024),
      "Cerraron en 2024": int(r.cierres_2024), "Diferencia": int(r.aperturas_2024 - r.cierres_2024), "% microempresas (*)": r1(ts.pct_micro[r.territorio]), "% comercio": r1(ts.pct_comercio[r.territorio]),
      "% servicios": r1(ts.pct_servicios[r.territorio]), "% industria, minería y energía": r1(ts.pct_industria_mineria_energia[r.territorio]), "% agro": r1(ts.pct_agro[r.territorio]),
      "% construcción": r1(ts.pct_construccion[r.territorio]), "Establecimientos, 2022": int(est[r.territorio])} for r in em.sort_values("empresas", ascending=False).itertuples()])
se = sitio("empresas_serie_pais")
M2 = pd.DataFrame({"Año": se.anio, "Abrieron": se.aperturas.astype(int), "Cerraron": se.cierres.astype(int), "Diferencia": (se.aperturas - se.cierres).astype(int)})
u = M2.iloc[-1]; assert M1["Abrieron en 2024"].sum() == u.Abrieron and M1["Cerraron en 2024"].sum() == u.Cerraron, (M1["Abrieron en 2024"].sum(), u)

# ---------------------------------------------------------------- 3. de qué vive: lo que produce (CEPAL, 2025)
c = pd.ExcelFile(D / "cepal.xlsx").parse("Por rama", header=None); ult = c.shape[1] - 1
assert str(c.iat[2, ult]).startswith("2025")
f = c[c[2].astype(str).str.match(r"^[A-P]\d+$") & (c[1] != "No distribuido")].copy()
f["p"] = f[1].map(prov); assert f.p.nunique() == 24 and f.p.notna().all()
LET = {"A": "Agro", "B": "Pesca", "D": "Industria", "E": "Electricidad, gas y agua", "F": "Construcción", "G": "Comercio", "H": "Hoteles y restaurantes", "I": "Transporte y comunicaciones",
       "J": "Bancos y seguros", "K": "Servicios inmobiliarios y a empresas", "M": "Enseñanza privada", "N": "Salud privada", "O": "Otros servicios", "P": "Otros servicios"}
act = lambda k: "Estado (administración, enseñanza y salud públicas)" if k in ("L1", "M1", "N1") else "Petróleo, gas y carbón" if k == "C1" else "Minería" if k == "C2" else LET[k[0]]
f["a"] = f[2].map(act); f["v"] = f[ult].astype(float)
W = f.pivot_table(index="p", columns="a", values="v", aggfunc="sum")
hoja = pd.ExcelFile(D / "cepal.xlsx").parse("Por jurisdicción", header=None)
for r in hoja.values.tolist():
    if isinstance(r[1], str) and prov(r[1]): assert abs(W.loc[prov(r[1])].sum() - float(r[-1])) < 1, r[1]
Q = W.div(W.sum(axis=1), axis=0) * 100; pais = W.sum() / W.sum().sum() * 100
cols = [k for k in pais.sort_values(ascending=False).index]
V1 = pd.DataFrame([{"Provincia": p, **{f"{n}.ª actividad": f"{k} ({str(r1(z)).replace('.', ',').removesuffix(',0')}%)" for n, (k, z) in enumerate(Q.loc[p].nlargest(3).items(), 1)}} for p in orden])
V2 = pd.DataFrame([{"Provincia": p, **{k: r1(Q.loc[p, k]) for k in cols}} for p in orden] + [{"Provincia": "Total de las 24", **{k: r1(pais[k]) for k in cols}}])

# ---------------------------------------------------------------- 4. de qué trabaja: estatal y privado (CEP XXI) y privado por sector (OEDE)
def cep(n):
    t = pd.read_csv(D / f"{n}.csv"); t = t[t.fecha.between("2022-12-01", "2023-11-01")]; t["p"] = t.zona_prov.map(prov)
    assert t.p.nunique() == 24 and t.fecha.nunique() == 12 and len(t) == 288 and (t.puestos > 0).all()
    return t.groupby("p").puestos.median()
T, PR = cep("tot"), cep("priv")
def estatales(n):  # el promedio de los estatales en un año, para ver saltos que son de la fuente y no de la provincia
    a, b = (pd.read_csv(D / f"{k}.csv").set_index(["fecha", "zona_prov"]).puestos for k in ("tot", "priv")); z = (a - b).dropna().unstack(); return z[(z.index >= n[0]) & (z.index <= n[1])].median()
SALTO = estatales(("2022-12-01", "2023-11-01")) / estatales(("2021-12-01", "2022-11-01")); print("Salto de los estatales en un año:", SALTO.round(2).nlargest(4).to_dict(), SALTO.round(2).nsmallest(3).to_dict())
assert set(SALTO.index[(SALTO > 1.15) | (SALTO < 0.9)]) == {"SANTA CRUZ"}
T, PR = T.drop("Santa Cruz"), PR.drop("Santa Cruz")
T1 = pd.DataFrame({"Provincia": T.index, "Puestos registrados": T.round().astype(int), "Privados": PR.round().astype(int), "Estatales": (T.round() - PR.round()).astype(int),
                   "% estatal": [r1(z) for z in (T - PR) / T * 100], "Estatales por cada 100 privados": [int(r1(z, 0)) for z in (T - PR) / PR * 100]}).sort_values("% estatal", ascending=False)
o = pd.read_csv(git("datos/crudo/oede_empleo_ramas.csv")); o["q"] = o.anio * 10 + o.trimestre; ul = sorted(o[o.valor.notna()].q.unique())[-4:]
o = o[o.q.isin(ul)]; o["p"] = o.hoja.map(lambda h: "Buenos Aires" if h in ("Partidos de GBA", "Resto de Buenos Aires") else prov(h)); assert o.p.notna().all() and o.p.nunique() == 24
OL = {"A": "Agro", "B": "Pesca", "C": "Minería y petróleo", "D": "Industria", "E": "Electricidad, gas y agua", "G": "Comercio", "H": "Hoteles y restaurantes", "I": "Transporte y comunicaciones",
      "J": "Bancos y seguros", "K": "Servicios inmobiliarios y a empresas", "M": "Enseñanza", "N": "Salud", "O": "Otros servicios"}
o["a"] = o.rama.map(lambda k: "Construcción" if k == "construccion" else "total" if k == "total" else OL.get(k[6:]) if k.startswith("letra_") else None)
O = o[o.a.notna()].pivot_table(index="p", columns="a", values="valor", aggfunc="sum") / 4; O = O.fillna(0); TO = O.pop("total")
assert ((O.sum(axis=1) / TO - 1).abs() < 0.01).all(), (O.sum(axis=1) / TO)
OQ = O.div(TO, axis=0) * 100; oc = list(O.sum().sort_values(ascending=False).index)
T2 = pd.DataFrame([{"Provincia": p, "Asalariados privados": int(round(TO[p])), "Sector principal": OQ.loc[p].idxmax(), **{k: r1(OQ.loc[p, k]) for k in oc}} for p in orden]
                  + [{"Provincia": "Suma de las 24", "Asalariados privados": int(round(TO.sum())), "Sector principal": O.sum().idxmax(), **{k: r1(O[k].sum() / TO.sum() * 100) for k in oc}}])

# ---------------------------------------------------------------- salida
def celda(z):
    if isinstance(z, str): return z
    if float(z) == int(z): return f"{int(z):,}".replace(",", ".")
    return f"{z:,.1f}".replace(",", "_").replace(".", ",").replace("_", ".")
def md(t):
    fijo = t.columns[0] == "Año"
    f_ = ["| " + " | ".join(t.columns) + " |", "|" + "---|" * len(t.columns)]
    return "\n".join(f_ + ["| " + " | ".join(str(z) if (i == 0 and fijo) else celda(z) for i, z in enumerate(r)) + " |" for r in t.itertuples(index=False)])
F = {
 "exportaciones": "INDEC, Origen provincial de las exportaciones (año 2025 y primer semestre de 2026, datos provisorios), y SIPA (empleo privado registrado, julio de 2026).",
 "empresas": "OEDE, Secretaría de Trabajo, con datos del SIPA (empresas, 2024), y CEP XXI, publicado en datos.gob.ar (establecimientos, 2022).",
 "cepal": "CEPAL y Ministerio de Economía, valor agregado bruto por provincia y rama, 2025 (preliminar), edición del 18 de diciembre de 2026.",
 "cep": "CEP XXI, Ministerio de Economía, con datos del SIPA, publicado en datos.gob.ar. Mes típico (mediana) de diciembre de 2022 a noviembre de 2023, el último mes publicado.",
 "oede": f"OEDE, Secretaría de Trabajo, con datos del SIPA. Promedio de los cuatro trimestres del {str(ul[0])[4]}.º de {str(ul[0])[:4]} al {str(ul[-1])[4]}.º de {str(ul[-1])[:4]}."}
(S / "1-exportaciones-por-provincia.md").write_text(f"""# Cuánto y qué exporta cada provincia

**Fuente:** {F['exportaciones']}

**Cómo leerlo:** son exportaciones de bienes, sin servicios, según la provincia donde se produjeron. El país exportó 87.111 millones de dólares en 2025, y una parte (el 2%) no se asigna a ninguna provincia. El empleo cuenta solo a los asalariados de empresas privadas registrados: quedan afuera los estatales, los que trabajan por su cuenta y los no registrados. "Dato reservado" es una cifra que el INDEC no publica por secreto estadístico. Los nombres de los productos son los rubros del INDEC.

## Total, empleo privado y productos principales

{md(E1)}

## Todos los productos de cada provincia

{md(prod)}
""", encoding="utf-8", newline="\n")
(S / "2-empresas.md").write_text(f"""# Cuántas empresas hay en la Argentina

**Fuente:** {F['empresas']}

**La cifra del país:** en 2024 había **519.180** empresas privadas con al menos un empleado registrado. Abrieron {celda(u.Abrieron)} y cerraron {celda(u.Cerraron)}.

**Cómo leerlo:** cada empresa cuenta una sola vez, en la provincia donde tiene más personal, así que las 24 suman el total del país. No entran los monotributistas ni los autónomos sin empleados. Un establecimiento es un lugar de trabajo: una empresa puede tener varios, e incluye a las empresas del Estado.

(*) El tamaño se mide solo en industria, comercio y servicios. Los porcentajes por tamaño y por sector salen de otro cuadro, que cuenta a cada empresa en todas las provincias donde tiene personal.

## Por provincia

{md(M1)}

## Empresas que abrieron y cerraron cada año en el país

{md(M2)}
""", encoding="utf-8", newline="\n")
(S / "3-de-que-vive-cada-provincia.md").write_text(f"""# De qué vive cada provincia

Hay dos respuestas distintas y no se mezclan: lo que la provincia **produce** y de qué **trabaja** su gente.

**No mezclar con otros empleos de estas tablas:** el empleo privado sale de tres registros (SIPA en exportaciones, CEP XXI y OEDE acá), con fechas y criterios distintos. No se suman ni se comparan entre sí.

## A. Lo que produce: las tres actividades más grandes

**Fuente:** {F['cepal']}

**Cómo leerlo:** es la parte de cada actividad en todo lo que produce la provincia, calculada a precios de 2004. "Estado" suma la administración pública (de la Nación, la provincia y los municipios) y la enseñanza y la salud públicas, y no incluye a las empresas estatales. Es una agrupación de Datina: si no se juntan las tres, el Estado deja de ser lo primero en casi todas las provincias.

{md(V1)}

### El detalle, en % de lo que produce cada provincia

{md(V2)}

## B. De qué trabaja: empleo estatal y privado

**Fuente:** {F['cep']}

**Cómo leerlo:** son puestos de trabajo registrados, no personas. "Estatales" es el total menos los privados: según la fuente, el sector público más las empresas estatales. En las 23 provincias de la tabla el resultado supera a los cargos que declara el gobierno provincial, así que esos están contados. No pudimos confirmar que estén todos los municipales. No cuenta a los no registrados ni a quienes trabajan por su cuenta. La serie no se actualiza desde marzo de 2024: hay que decir siempre que es de 2023. Santa Cruz queda afuera: hasta fines de 2022 la fuente le cuenta unos 14.000 puestos estatales, menos de la mitad de los 35.859 cargos que declara solo la provincia, y en 2023 salta a unos 42.000.

{md(T1)}

## C. De qué trabaja: el empleo privado por sector

**Fuente:** {F['oede']}

**Cómo leerlo:** en % de los asalariados privados registrados de cada provincia. No incluye a los estatales.

{md(T2)}
""", encoding="utf-8", newline="\n")
with pd.ExcelWriter(S / "tablas-provincias.xlsx", engine="openpyxl") as w:
    hojas = [("Exportaciones", E1, F["exportaciones"]), ("Productos exportados", prod, F["exportaciones"]), ("Empresas", M1, F["empresas"] + " Cada empresa cuenta una vez, en la provincia donde tiene más personal."), ("Empresas por año", M2, F["empresas"]),
             ("Qué produce, resumen", V1, F["cepal"]), ("Qué produce, detalle", V2, F["cepal"] + " En %, a precios de 2004."), ("Empleo estatal y privado", T1, F["cep"] + " Son 23: Santa Cruz queda afuera: hasta fines de 2022 la fuente le cuenta unos 14.000 puestos estatales, menos de la mitad de los 35.859 cargos que declara solo la provincia, y en 2023 salta a unos 42.000."), ("Empleo privado por sector", T2, F["oede"] + " En %.")]
    for n, t, fu in hojas:
        t.to_excel(w, sheet_name=n, index=False, startrow=2); h = w.sheets[n]; h["A1"] = "Fuente: " + fu; h.freeze_panes = "B4"
        for i, k in enumerate(t.columns):
            h.column_dimensions[h.cell(3, i + 1).column_letter].width = min(70, max(13, max(len(str(z)) for z in t[k]) + 2))
            h.cell(3, i + 1).alignment = h.cell(3, i + 1).alignment.copy(wrap_text=True, vertical="top")
(S / "csv").mkdir(exist_ok=True)
for i, (n, t, fu) in enumerate(hojas, 1):  # con coma, punto decimal y la fuente en la última columna
    t.assign(Fuente=fu).to_csv(S / "csv" / f"{i}-{re.sub('[^a-z]+', '-', unicodedata.normalize('NFD', n.lower()).encode('ascii', 'ignore').decode())}.csv", index=False, encoding="utf-8-sig", lineterminator="\n")
for n, t in (("E1", E1), ("M1", M1), ("V1", V1), ("T1", T1), ("T2", T2)): print("##", n); print(md(t))
