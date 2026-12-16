"""Las cuentas del guion guiones/pobreza-medio-siglo-voz.md que miran el país entero y la región.
Baja la serie de pobreza de la CEPAL (CEPALSTAT, indicador 3328) y la población de cada país (Banco Mundial, PIP), y frena si
una frase del guion deja de ser cierta. Escribe datos-fuente/pobreza-medio-siglo.csv, que lee guion-voz-pobreza-medio-siglo.mjs. Las cifras de 1974 salen de pobreza-1974.py y las de 1980, de los libros de la CEPAL.
Uso: python video/scripts/pobreza-pais-region.py CARPETA     (la carpeta, fuera del repositorio)"""
import csv, json, sys, urllib.request
from pathlib import Path

carpeta = Path(sys.argv[1]); carpeta.mkdir(parents=True, exist_ok=True)
def bajar(url, nombre):
    destino = carpeta / nombre
    if not destino.exists():
        with urllib.request.urlopen(url, timeout=100) as r: destino.write_bytes(r.read())
    return destino

# ---------- 1974: del Gran Buenos Aires al país
POB_1974, POB_GBA = 25.628, 9.193  # millones: INDEC-CELADE (Serie 30) y la propia encuesta
TASAS = {"Arakaki": 5.6, "cálculo propio": 7.5, "Tornarolli": 11.1}
# cuánto más pobre era el país que el Gran Buenos Aires en 1980: con la CEPAL (10,4% y 5,8% de las personas) y con los hogares
# con necesidades básicas insatisfechas (22,3% y 16,8%, este último de la Ciudad y los partidos, con hogares aproximados)
VECES = {"CEPAL": 10.4 / 5.8, "NBI": 22.3 / 16.8}
pobres = {(t, v): TASAS[t] * VECES[v] / 100 * POB_1974 for t in TASAS for v in VECES}
for k, x in pobres.items(): print(f"1974, {k[0]} con {k[1]}: {x:.1f} millones ({100 * x / POB_1974:.0f}%)")
hoy = 0.323 * 46.467  # INDEC, 31 aglomerados, primer semestre de 2026, llevado a la población del país
print(f"2026: {hoy:.1f} millones")
assert max(pobres.values()) < 5.2 and 14.5 < hoy < 15.5, "1974 o 2026 ya no son los del guion"

# ---------- la región
api = "https://api-cepalstat.cepal.org/cepalstat/api/v1/indicator/3328/"
dims = {d["id"]: {m["id"]: m["name"] for m in d["members"]} for d in json.loads(bajar(api + "dimensions?format=json&lang=es", "dim.json").read_text())["body"]["dimensions"]}
serie = {}
for f in json.loads(bajar(api + "data?format=json&lang=es", "datos.json").read_text())["body"]["data"]:
    if f["dim_1361"] == 1362:
        serie.setdefault((dims[208][f["dim_208"]], dims[1364][f["dim_1364"]]), {})[int(dims[29117][f["dim_29117"]])] = float(f["value"])
PAISES = {"Bolivia (Estado Plurinacional de)": "BOL", "Brasil": "BRA", "Chile": "CHL", "Colombia": "COL", "Ecuador": "ECU", "Paraguay": "PRY", "Perú": "PER", "Uruguay": "URY"}
url = "https://api.worldbank.org/pip/v1/pip?country=ARG&" + "&".join(f"country={c}" for c in PAISES.values()) + "&year=all&povline=15&fill_gaps=true&format=csv"
pob = {(r["country_code"], int(r["reporting_year"])): float(r["reporting_pop"]) / 1e6 for r in csv.DictReader(bajar(url, "pob.csv").open())}
arg = serie["Argentina", "Total del área urbana"]
al = serie["América Latina", "Nacional"]
print(f"CEPAL 2025: América Latina {al[2025]:.1f}%, Argentina urbana {arg[2025]:.1f}%. En 1980: 40,5% y 10,4%")
assert abs(al[2025] - 25) < 2.5 and abs(arg[2025] - 25) < 2.5, "ya no están las dos en una de cada cuatro"
sumas = {}
for desde in (2011, 2012):
    total = 0
    for nombre, c in PAISES.items():
        s = serie[nombre, "Nacional"]; a = desde if desde in s else 2011; b = max(s)
        assert s[b] < s[a], f"{nombre}: la pobreza no bajó"
        cambio = (s[b] * pob[c, 2025] - s[a] * pob[c, desde]) / 100; total += cambio
        print(f"  {nombre}: {s[a]:.1f}% ({a}) a {s[b]:.1f}% ({b}), {cambio:+.1f} millones")
    propio = (arg[2025] * pob["ARG", 2025] - arg[desde] * pob["ARG", desde]) / 100
    print(f"{desde} a 2025: los ocho {total:+.1f} millones, la Argentina {propio:+.1f} ({arg[desde]:.1f}% a {arg[2025]:.1f}%)")
    sumas[desde] = total, propio
    assert total < -10 and propio > 2, "los millones ya no son los del guion"

filas = [
    ("pobres_1974_max", max(pobres.values()), "Datina, a partir de la EPH del Gran Buenos Aires"), ("poblacion_1974", POB_1974, "INDEC-CELADE"),
    ("poblacion_hoy", 46.467, "INDEC, proyecciones base Censo 2022"),
    ("region_1980", 40.5, "CEPAL, Panorama Social 2014"), ("argentina_1980", 10.4, "CEPAL, Magnitud de la pobreza en los años ochenta"),
    ("region_2025", al[2025], "CEPALSTAT 3328, total nacional"), ("argentina_2025", arg[2025], "CEPALSTAT 3328, área urbana"),
    ("ocho_desde_2011", sumas[2011][0], "CEPALSTAT 3328 y población del Banco Mundial"), ("ocho_desde_2012", sumas[2012][0], "CEPALSTAT 3328 y población del Banco Mundial"),
    ("argentina_desde_2011", sumas[2011][1], "CEPALSTAT 3328 y población del Banco Mundial"),
]
salida = Path(__file__).resolve().parent.parent / "datos-fuente" / "pobreza-medio-siglo.csv"
salida.write_bytes(("dato,valor,fuente\n" + "".join(f'{d},{v:.4f},"{f}"\n' for d, v, f in filas)).encode())

# ---------- las series de los gráficos (src/datos/pobreza-region-series.json)
# 1980: CEPAL, Magnitud de la pobreza en los años ochenta, anexo F.2, personas en el total de cada país (los diez que midió)
DIEZ = {"Argentina": (1980, 10.4), "Brasil": (1979, 45.1), "Colombia": (1980, 42.3), "Costa Rica": (1981, 23.6), "Guatemala": (1980, 71.1),
        "México": (1977, 39.5), "Panamá": (1979, 42.1), "Perú": (1980, 52.9), "Uruguay": (1981, 14.6), "Venezuela": (1981, 25.0)}
hoy_de = lambda n: arg if n == "Argentina" else serie.get((n, "Nacional"), {})
diez = []
for n, (a, v) in DIEZ.items():
    s = hoy_de(n); u = max(s) if s else None
    diez.append({"nombre": n, "antes": v, "anioAntes": a, "hoy": round(s[u], 1) if u else None, "anio": u})
con = sorted((d for d in diez if d["hoy"]), key=lambda d: -d["hoy"])
assert min(diez, key=lambda d: d["antes"])["nombre"] == "Argentina", "la Argentina ya no era la más baja de 1980"
puesto = [d["nombre"] for d in con].index("Argentina") + 1
urbanos = sorted(((serie[d["nombre"], "Total del área urbana"][max(serie[d["nombre"], "Total del área urbana"])], d["nombre"]) for d in con), reverse=True)
puesto_urbano = [n for _, n in urbanos].index("Argentina") + 1
print(f"De los {len(con)} con dato, la Argentina es la {puesto} más alta, y la {puesto_urbano} si a todos se les mira solo la población urbana")
assert puesto <= 3 and puesto_urbano <= 3
nombres = {"Bolivia (Estado Plurinacional de)": "Bolivia"}
paises = []
for nombre, c in {**PAISES, "Argentina": "ARG"}.items():
    s = hoy_de(nombre) if c == "ARG" else serie[nombre, "Nacional"]; b_ = max(s)
    paises.append({"codigo": c, "nombre": nombres.get(nombre, nombre), "antes": round(s[2011], 1), "hoy": round(s[b_], 1), "anio": b_, "poblacion": round(pob[c, 2025], 1),
                   "millones": round((s[b_] * pob[c, 2025] - s[2011] * pob[c, 2011]) / 100, 2)})
assert [p["codigo"] for p in paises if p["hoy"] > p["antes"]] == ["ARG"], "la Argentina ya no es la única que subió"
linea = lambda s: [[a, round(v, 1)] for a, v in sorted(s.items())]
cruce = next(a for a in sorted(arg) if a > 2011 and all(arg[x] > al[x] for x in arg if x >= a))
print(f"La Argentina está arriba de la región desde {cruce}")
destino = Path(__file__).resolve().parent.parent / "src" / "datos" / "pobreza-region-series.json"
destino.write_bytes((json.dumps({"region": linea(al), "argentina": linea(arg), "cruce": cruce, "paises": paises, "diez": diez}, ensure_ascii=False, indent=1) + "\n").encode())
