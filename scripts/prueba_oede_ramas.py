"""
Prueba de scripts/oede_ramas.py, la lectura de la planilla de empleo por provincia y rama del OEDE, sin red: arma planillas de juguete con la
forma de las del organismo, incluida la de diciembre de 2026 (una hoja de trabajo de más y CABA con otro nombre), y las rompe a propósito.
Uso: python scripts/prueba_oede_ramas.py. La corre cada PR (.github/workflows/pruebas.yml).
"""
import io
import pathlib
import sys

import openpyxl

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import oede_ramas as O  # noqa: E402

controles = []
TRIMS = ["3° Trim 2025", "4º Trim 2025 ", "1° Trim 2026", "2° Trim 2026"]


def control(cond, texto):
    controles.append((bool(cond), texto))


def planilla(cambiar=None, caba="Capital Federal", trims=TRIMS):
    """Una planilla con las 25 hojas. `cambiar(libro)` la rompe antes de guardarla."""
    wb = openpyxl.Workbook()
    wb.active.title = "Carátula"
    wb.create_sheet("Indice")
    for i, p in enumerate(O.PROVINCIAS):
        w = wb.create_sheet(caba if p == "CABA" else p)
        for c, v in enumerate([None, "Ramas de actividad", *trims], 1):
            w.cell(4, c, v)
        for r, (cod, nombre, base) in enumerate([("C", "MINAS", 20), (11, "Petróleo", 10), ("F", "CONSTRUCCION", 50), (None, "TOTAL", 100)], 6):
            for c, v in enumerate([cod, nombre, *[base + i + k for k in range(len(trims))]], 1):
                w.cell(r, c, v)
    wb["Chaco"].cell(7, 3, "s.d.")
    if cambiar:
        cambiar(wb)
    b = io.BytesIO()
    wb.save(b)
    return b.getvalue()


def frena(cambiar, texto, *fragmentos):
    try:
        O.leer_planilla(planilla(cambiar))
        control(False, f"{texto}: no frenó")
    except ValueError as e:
        control(all(f in str(e) for f in fragmentos), f"{texto}: {e}")


def hoja1(wb):
    w = wb.create_sheet("Hoja1")
    w["A4"], w["C4"], w["B77"], w["C77"] = "Empleo. Trimestres corridos 1° 1996 - 2° 2013", "1er trim 1996", "TOTAL", 999


def celda(hoja, donde, valor):
    def f(wb):
        wb[hoja][donde] = valor
    return f


t = O.leer_planilla(planilla(hoja1))
control(list(t.hoja.unique()) == O.PROVINCIAS, "la hoja de más no entra y CABA conserva su nombre")
control(len(t) == 25 * 4 * 4 and set(t.rama) == {"total", "construccion", "petroleo_gas", "letra_C"}, "todas las ramas y los trimestres")
v = t.set_index(["hoja", "rama", "anio", "trimestre"]).valor
control(v["CABA", "total", 2026, 2] == 104 and v["Partidos de GBA", "construccion", 2025, 3] == 50, "cada valor en su trimestre")
control(t.valor.isna().sum() == 1 and v.isna()["Chaco", "petroleo_gas", 2025, 3], "s.d. queda sin dato")
control(O.leer_planilla(planilla(caba="CABA")).equals(O.leer_planilla(planilla())), "CABA y Capital Federal dan lo mismo")
frena(celda("Salta", "E4", "Primer trimestre"), "un encabezado que no se entiende", "Salta", "Primer trimestre")
frena(celda("Salta", "E4", "5° Trim 2026"), "un trimestre que no existe", "Salta", "5° Trim 2026")
frena(celda("Salta", "E4", 2026), "un encabezado que es un número", "Salta", "2026")
frena(celda("Salta", "E4", None), "una columna con datos y sin trimestre", "Salta", "columna 5")
frena(celda("Salta", "E4", "2° Trim 2026"), "un trimestre salteado", "Salta", "trimestre 4 de 2025")
frena(celda("Salta", "F4", "1° Trim 2026"), "un trimestre repetido", "Salta", "trimestre 1 de 2026")
frena(lambda wb: wb["Salta"].delete_cols(6), "una provincia con un trimestre menos", "Salta", "mismos trimestres")
frena(lambda wb: setattr(wb["Salta"], "title", "Hoja2"), "una provincia con otro nombre", "Salta", "Hoja2")
frena(lambda wb: wb.create_sheet("CABA"), "dos hojas para la misma provincia", "CABA", "Capital Federal")
frena(celda("Salta", "A8", "Z"), "una provincia sin la fila de la construcción", "Salta", "construccion")

mal = [c for ok, c in controles if not ok]
for c in mal:
    print("MAL:", c)
print(f"{len(controles) - len(mal)} de {len(controles)} controles bien")
sys.exit(1 if mal else 0)
