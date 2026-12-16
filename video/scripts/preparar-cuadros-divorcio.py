# Los datos de los cuadros de los dos reels sobre separaciones, desde las tablas de datos/divorcio. Las cifras se comparan con las
# de los guiones aprobados el 22/12/2026. Uso, desde video/: python scripts/preparar-cuadros-divorcio.py
import csv
import json


def filas(f):
    crudo = open(f"datos/divorcio/{f}", "rb").read()
    try:
        texto = crudo.decode("utf-8-sig")
    except UnicodeDecodeError:
        texto = crudo.decode("cp1252")
    return list(csv.DictReader(texto.splitlines()))


edad = {(r["periodo"], r["edad"][:2]): r for r in filas("eph_estado_conyugal_edad.csv")}
GRUPOS = ["casados", "conviven", "separados_divorciados", "solteros", "viudos"]
grupo = lambda p, e: {g: float(edad[p, e][g + "_pct"]) for g in GRUPOS}
hijos = {(r["grupo"], r["periodo"]): float(r["pct"]) for r in filas("eph_hijos_separados.csv")}
busca = lambda ini: next(v for (g, p), v in hijos.items() if g.startswith(ini) and p == "2025")
d = {"periodo": "segundo trimestre de 2026", "anio": 2026, "adultos": grupo("2026T2", "18"), "de40a49": grupo("2026T2", "40"),
     "hijos": {"anio": 2025, "madre": busca("chicos con la madre"), "jefas": busca("mujeres separados"), "jefes": busca("varones separados")}}
for k in ("adultos", "de40a49"):
    assert abs(sum(d[k].values()) - 100) < 0.1, k
r = lambda v: int(v + 0.5)
assert [r(d["adultos"]["separados_divorciados"]), r(d["de40a49"]["casados"]), r(d["de40a49"]["conviven"]), r(d["hijos"]["madre"]), r(d["hijos"]["jefas"] / 10)] == [8, 32, 36, 86, 7], "Los guiones dicen otra cosa"
# Lo que suman los videos: 2016, las edades de los chicos, los varones y las 31 ciudades del mapa
d["antes"] = {"anio": 2016, "adultos": grupo("2016T2", "18"), "de40a49": grupo("2016T2", "40")}
d["hijos"].update(antes=next(v for (g, p), v in hijos.items() if g.startswith("chicos con la madre") and p == "2016 a 2019"),
                  hasta5=busca("chicos de 0"), adolescentes=busca("chicos de 13"))
voz = [d["antes"]["adultos"]["separados_divorciados"], d["antes"]["de40a49"]["casados"], d["antes"]["de40a49"]["conviven"], d["hijos"]["antes"], d["hijos"]["hasta5"], d["hijos"]["adolescentes"]]
assert [r(v) for v in voz] == [8, 47, 26, 90, 91, 85] and abs(d["hijos"]["jefes"] - 25) < 3, voz
# Código del INDEC: longitud, latitud y provincia. El control es que cada punto caiga en su provincia
CIUDADES = {91: (-65.2, -43.28, "26"), 36: (-64.35, -33.13, "14"), 20: (-69.25, -51.63, "78"), 31: (-68.3, -54.75, "94"), 8: (-59.02, -27.45, "22"),
            38: (-60.3, -33.36, "06"), 19: (-65.3, -24.2, "38"), 22: (-65.78, -28.46, "10"), 26: (-66.33, -33.3, "74"), 4: (-60.72, -32.95, "82"),
            3: (-62.27, -38.7, "06"), 5: (-60.72, -31.62, "82"), 10: (-68.84, -32.89, "50"), 2: (-57.99, -34.95, "06"), 6: (-60.47, -31.75, "30"),
            29: (-65.22, -26.83, "90"), 1: (-58.55, -34.62, "06"), 27: (-68.53, -31.54, "70"), 13: (-64.18, -31.42, "14"), 14: (-58.06, -31.39, "30"),
            25: (-66.86, -29.41, "46"), 9: (-67.52, -45.86, "26"), 93: (-63.0, -40.82, "62"), 30: (-64.29, -36.62, "42"), 12: (-58.8, -27.5, "18"),
            18: (-64.27, -27.79, "86"), 23: (-65.42, -24.79, "66"), 15: (-58.2, -26.18, "34"), 34: (-57.6, -38.0, "06"), 7: (-55.93, -27.42, "54"), 17: (-68.12, -38.95, "58")}
provincias = {f["properties"]["codigo_indec"]: f["geometry"] for f in json.load(open("src/datos/provincias.json", encoding="utf-8"))["features"]}


def adentro(lon, lat, geo):
    dentro = False
    for poligono in [geo["coordinates"]] if geo["type"] == "Polygon" else geo["coordinates"]:
        for anillo in poligono:
            for (x1, y1), (x2, y2) in zip(anillo, anillo[1:]):
                if (y1 > lat) != (y2 > lat) and lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1:
                    dentro = not dentro
    return dentro


zonas = filas("eph_casados_aglomerados.csv")
assert {int(z["codigo_aglomerado"]) for z in zonas} == set(CIUDADES) and len(zonas) == 31
fuera = [k for k, (lon, lat, p) in CIUDADES.items() if not adentro(lon, lat, provincias[p])]
assert not fuera, f"No caen en su provincia: {fuera}"
d["ciudades"] = [{"codigo": int(z["codigo_aglomerado"]), "lon": CIUDADES[int(z["codigo_aglomerado"])][0], "lat": CIUDADES[int(z["codigo_aglomerado"])][1],
                  "antes": float(z["casados_2016_2018_pct"]), "hoy": float(z["casados_2025_pct"])} for z in zonas]
assert all(c["hoy"] < c["antes"] for c in d["ciudades"]), "En alguna ciudad no bajaron los casados"
# Los años de cada comparación, para los rótulos y las fuentes: [desde, hasta]
d["periodos"] = {"hijosAntes": [2016, 2019], "ciudadesAntes": [2016, 2018], "ciudadesHoy": 2025}
assert f"casados_{d['periodos']['ciudadesAntes'][0]}_{d['periodos']['ciudadesAntes'][1]}_pct" in zonas[0] and f"casados_{d['periodos']['ciudadesHoy']}_pct" in zonas[0]
open("src/datos/divorcio-cuadros.json", "w", encoding="utf-8", newline="\n").write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
print(json.dumps(d, ensure_ascii=False))
