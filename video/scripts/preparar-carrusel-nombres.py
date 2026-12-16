"""Los datos del carrusel "¿Qué nombre se elige más en tu provincia?" (22 de diciembre de 2026). Uso, desde video/:
python scripts/preparar-carrusel-nombres.py

Sale de la tabla del sitio (sitio/datos/nombres_top.csv, RENAPER) y se controla contra el archivo del RENAPER ya bajado. No baja nada.
Un empate en el primer puesto queda como empate: la tabla los ordena por el alfabeto, y sin esto ganaría el primero de la lista.
"""
import json
from pathlib import Path

import pandas as pd

VIDEO = Path(__file__).resolve().parents[1]
RAIZ = VIDEO.parent
top = pd.read_csv(RAIZ / "sitio/datos/nombres_top.csv", dtype={"codigo_indec": str})
nombres = dict(pd.read_csv(RAIZ / "sitio/datos/salarios_provincias.csv", dtype=str)[["codigo_indec", "territorio"]].values)
crudo = pd.read_csv(RAIZ / "datos/crudo/renaper_nombres_frecuentes.csv", encoding="utf-8-sig")
ANIO = int(crudo.anio.max())
crudo = crudo[crudo.anio == ANIO]
assert json.loads((RAIZ / "sitio/datos/nombres_top.metadata.json").read_text(encoding="utf-8"))["anio_hasta"] == ANIO


def primeros(codigo, sexo):
    g = top[(top.codigo_indec == codigo) & (top.sexo == sexo)].sort_values(["cantidad", "nombre"], ascending=[False, True])
    maximo = int(g.cantidad.max())
    c = crudo[(crudo.provincia_id.astype(int) == (99 if codigo == "00" else int(codigo))) & (crudo.sexo == sexo)]
    assert int(c.cantidad.max()) == maximo and sorted(c[c.cantidad == maximo].nombre.str.strip().str.title()) == sorted(g[g.cantidad == maximo].nombre), (codigo, sexo)
    sigue = g[g.cantidad < maximo].iloc[0]
    return {"nombres": g[g.cantidad == maximo].mostrar.tolist(), "cantidad": maximo, "sigue": sigue.mostrar, "sigueCantidad": int(sigue.cantidad)}


sin_tilde = str.maketrans("áéíóúñ", "aeioun")
filas = [{"codigo": c, "nombre": n, "nena": primeros(c, "F"), "varon": primeros(c, "M")} for c, n in nombres.items() if c != "00"]
filas.sort(key=lambda f: f["nombre"].lower().translate(sin_tilde))
assert len(filas) == 24


def cuenta(quien):
    r = {}
    for f in filas:
        for n in f[quien]["nombres"]:
            r.setdefault(n, []).append(f["codigo"])
    return [{"nombre": n, "codigos": c} for n, c in sorted(r.items(), key=lambda x: (-len(x[1]), x[0]))]


salida = {"anio": ANIO, "pais": {"nena": primeros("00", "F"), "varon": primeros("00", "M")}, "nenas": cuenta("nena"), "varones": cuenta("varon"), "filas": filas}
(VIDEO / "src/datos/carrusel-nombres.json").write_bytes((json.dumps(salida, ensure_ascii=False, indent=1) + "\n").encode())
print(ANIO, salida["pais"])
print([(x["nombre"], len(x["codigos"])) for x in salida["nenas"]], [(x["nombre"], len(x["codigos"])) for x in salida["varones"]])
print("Empates:", [(f["nombre"], q, f[q]["nombres"]) for f in filas for q in ("nena", "varon") if len(f[q]["nombres"]) > 1])
print("Corte:", filas[11]["nombre"], "/", filas[12]["nombre"])
