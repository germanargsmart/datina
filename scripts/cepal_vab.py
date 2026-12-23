"""
Valor agregado bruto de cada provincia por rama de actividad, 2004 a 2025, en millones de pesos de 2004 (CEPAL, oficina en Buenos Aires,
"Distribución geográfica del valor agregado bruto de la Argentina base 2004: Actualización preliminar 2025", 52 ramas y 24 jurisdicciones más
lo "No distribuido"), para la presión tributaria provincial (23 de diciembre de 2026, docs/roadmap/PRESION_TRIBUTARIA.md).
Se corre una sola vez por edición: la planilla la pasó el autor, porque el enlace de la CEPAL no andaba. Lee la hoja Datos y guarda
datos/manual/cepal_vab_provincias.csv con el código INDEC de dos dígitos ("99" lo no distribuido), la rama (su nombre y las ramas del INDEC que
le dan el precio están en datos/manual/cepal_ramas.csv, armada a mano), el año, el valor y la nota de la
CEPAL ("Datos provisorios", "Datos preliminares"). Frena si la suma de las jurisdicciones de cada año no da la del país de la hoja
"Por jurisdicción". 02_procesar.py la pasa a precios corrientes con el precio de cada rama del INDEC (indec_vab_ramas.csv).
Uso: python scripts/cepal_vab.py RUTA/Jurisdiccion_52sectores.xlsx
"""
import re
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "cepal_vab_provincias.csv"


def main(ruta):
    portada = pd.read_excel(ruta, sheet_name="Portada", header=None)
    titulo = " ".join(str(x) for x in portada.values.ravel() if pd.notna(x))
    assert "valor agregado bruto" in titulo.lower() and "base 2004" in titulo, "no es la planilla de la CEPAL del valor agregado por provincia"
    d = pd.read_excel(ruta, sheet_name="Datos")
    assert list(d.columns) == ["jur_nombre", "jur_id", "sector_nombre", "sector_id", "rama_nombre", "rama_id", "periodo", "valor", "nota"], \
        "la hoja Datos cambió de columnas"
    assert d.jur_id.nunique() == 25 and d.rama_id.nunique() == 52, "la hoja Datos no trae las 24 jurisdicciones, lo no distribuido y las 52 ramas"
    assert not d.duplicated(["jur_id", "rama_id", "periodo"]).any(), "hay filas repetidas en la hoja Datos"
    # control: la suma de cada año contra el total del país de la hoja "Por jurisdicción"
    pj = pd.read_excel(ruta, sheet_name="Por jurisdicción", header=None)
    anio = lambda v: int(re.match(r"(\d{4})", str(v).strip()).group(1)) if re.match(r"\d{4}", str(v).strip()) else None
    fila_cab = next(i for i in range(pj.shape[0]) if str(pj.iat[i, 0]).strip() == "Jurisdicción")
    fila_tot = next(i for i in range(fila_cab, pj.shape[0]) if str(pj.iat[i, 1]).strip() == "VAB nacional")
    for j in range(2, pj.shape[1]):
        a = anio(pj.iat[fila_cab, j])
        if a:
            suma = d[d.periodo == int(a)].valor.sum()
            assert abs(suma / float(pj.iat[fila_tot, j]) - 1) < 1e-6, f"la suma de {int(a)} no da el total del país de la CEPAL"
    # el nombre de cada rama va una sola vez, en datos/manual/cepal_ramas.csv (con las ramas del INDEC de su precio): se controla que coincida
    ramas = pd.read_csv(RAIZ / "datos" / "manual" / "cepal_ramas.csv", dtype=str).set_index("rama_id").rama
    nombres = d.drop_duplicates("rama_id").set_index("rama_id").rama_nombre
    assert set(nombres.index) == set(ramas.index) and (nombres.str.strip() == ramas.reindex(nombres.index)).all(), \
        "las ramas de la planilla no son las de datos/manual/cepal_ramas.csv"
    out = pd.DataFrame({"codigo_indec": d.jur_id.map(lambda c: f"{int(c):02d}"), "rama_id": d.rama_id,
                        "anio": d.periodo.astype(int), "millones_2004": d.valor.round(4), "nota": d.nota.replace("-", "")})
    out.sort_values(["codigo_indec", "rama_id", "anio"]).to_csv(SALIDA, index=False, lineterminator="\n")
    print(f"{SALIDA.relative_to(RAIZ)}: {len(out)} filas, {out.anio.min()} a {out.anio.max()}")


if __name__ == "__main__":
    main(sys.argv[1])
