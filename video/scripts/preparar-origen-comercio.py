"""De qué provincias sale cada producto, para los afiches de comercio exterior (20 de diciembre de 2026).

Cada producto con la mejor medida que hay, y todas distintas: no se suman ni se comparan entre sí.
- soja: dónde se cosecha, % de la producción del país (soja_provincias.csv, campaña 2024/25)
- petróleo: de dónde salen los combustibles y la energía exportados en 2025 (exportaciones_provincias.csv)
- vehículos y carnes: solo el orden, sin cifra. El INDEC los da por provincia para cada semestre, con celdas bajo secreto
  estadístico, y "carnes" suma también la de ave. Quedan las provincias que están primeras en 2025 y en 2026.
Uso, desde video/:  python scripts/preparar-origen-comercio.py   -> src/datos/origen-comercio.json
"""
import csv, json
from pathlib import Path
import xlrd

V = Path(__file__).resolve().parent.parent
R = V.parent
leer = lambda n: list(csv.DictReader(open(R / "sitio" / "datos" / n, encoding="utf-8-sig")))

soja = sorted((f for f in leer("soja_provincias.csv") if f["codigo_indec"] != "00"), key=lambda f: -float(f["pct_pais"]))[:3]
prov = leer("exportaciones_provincias.csv")
tot = float(next(f for f in leer("exportaciones_rubros_anual.csv") if f["anio"] == "2025")["combustibles"])  # con la plataforma marina y lo indeterminado
ener = sorted(prov, key=lambda f: -float(f["combustibles_energia"]))[:3]
cod = {f["territorio"]: f["codigo_indec"] for f in prov}

h = xlrd.open_workbook(R / "datos" / "crudo" / "exportaciones_semestre.xls").sheet_by_name("Prov-rubros 2026 y 2025")
assert h.row_values(3)[1:] == ["2026*", "2025*"]
def primeras(rubro, n):
    filas, p = [], None
    for i in range(5, h.nrows):
        a, b, c = h.row_values(i)
        a = a.strip()
        if a in cod: p = a
        elif a == "Ciudad Autónoma de Buenos Aires": p = "CABA"
        elif a == rubro and isinstance(b, float) and isinstance(c, float): filas.append((p, b, c))
    o26 = [f[0] for f in sorted(filas, key=lambda f: -f[1])[:n]]
    o25 = [f[0] for f in sorted(filas, key=lambda f: -f[2])[:n]]
    assert o26 == o25, (rubro, o26, o25)
    print(rubro, sorted(filas, key=lambda f: -f[1])[:5])
    return [{"codigo": cod[x], "nombre": x} for x in o26]

salida = {
    "soja": {"medida": "% de la cosecha del país, campaña 2024/25", "provincias": [{"codigo": f["codigo_indec"], "nombre": f["territorio"], "pct": float(f["pct_pais"])} for f in soja]},
    "petroleo": {"medida": "% de los combustibles y la energía exportados, 2025", "provincias": [{"codigo": f["codigo_indec"], "nombre": f["territorio"], "pct": 100 * float(f["combustibles_energia"]) / tot} for f in ener]},
    "autos": {"medida": "las dos primeras, primer semestre de 2025 y de 2026", "provincias": primeras("Material de transporte terrestre", 2)},
    "carne": {"medida": "las dos primeras, primer semestre de 2025 y de 2026, con carne de ave", "provincias": primeras("Carnes y sus preparados", 2)},
}
(V / "src" / "datos" / "origen-comercio.json").write_bytes((json.dumps(salida, ensure_ascii=False, indent=1) + "\n").encode())
print(json.dumps(salida, ensure_ascii=False, indent=1))
