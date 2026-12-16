"""Los datos del carrusel "¿Dónde se gana más?" (22 de diciembre de 2026). Uso, desde video/: python scripts/preparar-carrusel-sueldos.py

Lee lo que ya estaba bajado y no baja nada: datos/neuquen/sueldos_zonas.csv (OEDE, el mismo archivo y el mismo mes que el reel de
sueldos) y el empleo registrado del OEDE, para unir las dos zonas de Buenos Aires igual que scripts/02_procesar.py.
"""
import json
import unicodedata
from pathlib import Path

import pandas as pd

VIDEO = Path(__file__).resolve().parents[1]
RAIZ = VIDEO.parent
MES = "2026-09"
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
PATAGONIA = {"26", "58", "62", "78", "94"}
ZONA_EMPLEO = {"GRAN BUENOS AIRES": "Partidos de GBA", "BUENOS AIRES": "Resto de Buenos Aires"}

norm = lambda s: unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().upper().strip()

sueldos = pd.read_csv(VIDEO / "datos/neuquen/sueldos_zonas.csv").pivot_table(index="mes", columns="zona", values="sueldo_bruto")
empleo = pd.read_csv(RAIZ / "datos/crudo/oede_empleo_ramas.csv")
empleo = empleo[empleo.rama == "total"].assign(q=lambda x: x.anio.astype(str) + "Q" + x.trimestre.astype(str)).pivot_table(index="q", columns="hoja", values="valor")
sitio = pd.read_csv(RAIZ / "sitio/datos/salarios_provincias.csv", dtype={"codigo_indec": str})


def del_mes(mes):
    q = min(f"{mes[:4]}Q{(int(mes[5:]) + 2) // 3}", empleo.index.max())
    s, e = sueldos.loc[mes], empleo.loc[q]
    pesos = {z: e[h] for z, h in ZONA_EMPLEO.items()}
    filas = []
    for codigo, nombre in zip(sitio.codigo_indec, sitio.territorio):
        if codigo == "00":
            continue
        if codigo == "06":
            valor = sum(s[z] * p for z, p in pesos.items()) / sum(pesos.values())
        else:
            zona = "CAPITAL FEDERAL" if codigo == "02" else next(z for z in s.index if norm(z) == norm(nombre))
            valor = s[zona]
        filas.append({"codigo": codigo, "nombre": nombre, "sueldo": round(float(valor), 2), "patagonia": codigo in PATAGONIA})
    return sorted(filas, key=lambda f: -f["sueldo"]), float(s["Total"]), q


filas, pais, trimestre = del_mes(MES)
por = {f["codigo"]: f["sueldo"] for f in filas}
assert len(por) == 24, len(por)
# las cifras que ya dicen el reel de sueldos y el de Neuquén
assert (por["58"], por["78"], por["02"], por["86"], pais) == (4488822, 4095453, 2830951, 1524600, 2368158)
arriba = {f["codigo"] for f in filas if f["sueldo"] > pais}
assert arriba == PATAGONIA | {"02"}, arriba
assert 2.9 < filas[0]["sueldo"] / filas[-1]["sueldo"] < 3 and filas[0]["codigo"] == "58" and filas[-1]["codigo"] == "86"
assert 2195424 < por["06"] < 2341676 and filas[6]["codigo"] == "06"
# la misma cuenta, en el mes del sitio: el OEDE corrige sus meses, así que no da idéntico
mayo, _, _ = del_mes("2026-05")
publicado = sitio.set_index("codigo_indec").salario
dif = {f["codigo"]: f["sueldo"] / publicado[f["codigo"]] - 1 for f in mayo}
assert max(map(abs, dif.values())) < 0.01, dif

salida = {"mes": f"{MESES[int(MES[5:]) - 1]} de {MES[:4]}", "anio": MES[:4], "pais": pais, "arriba": len(arriba), "filas": filas}
(VIDEO / "src/datos/carrusel-sueldos.json").write_bytes((json.dumps(salida, ensure_ascii=False, indent=1) + "\n").encode())
print("Empleo de", trimestre, "| Buenos Aires contra el sitio en mayo:", f"{dif['06']:+.3%}", "| la mayor diferencia:", f"{max(dif.values(), key=abs):+.3%}")
for i, f in enumerate(filas, 1):
    print(i, f["nombre"], f"{f['sueldo']:,.0f}")
