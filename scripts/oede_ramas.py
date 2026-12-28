"""
Lectura de la planilla de empleo registrado por provincia y rama del OEDE (provinciales_serie_empleo_trimestral_2dig_N.xlsx), aparte de la
descarga para poder probarla sin red (28 de diciembre de 2026). La usa oede_empleo() de scripts/01_descargar.py.
La edición de diciembre de 2026 frenó la descarga por dos cambios del organismo: una hoja de trabajo de más ("Hoja1", con los totales del país,
restas de control y rótulos viejos) y la hoja de CABA, que pasó a llamarse "Capital Federal". Por eso las 25 hojas de provincia se buscan por su
nombre y las demás se dejan de lado con un aviso, y cada hoja se guarda siempre con el mismo nombre (02_procesar.py busca "CABA").
Frena, con la hoja y el texto que no entiende, si falta una provincia, si un encabezado no es un trimestre o si los trimestres no son seguidos.
Prueba: python scripts/prueba_oede_ramas.py
"""
import io
import re
import unicodedata

import pandas as pd

# el nombre con el que se guarda cada hoja, el mismo desde la primera edición. Buenos Aires viene en dos partes
PROVINCIAS = ["Partidos de GBA", "CABA", "Resto de Buenos Aires", "Catamarca", "Cordoba", "Corrientes", "Chaco", "Chubut", "Entre Rios", "Formosa",
              "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquen", "Rio Negro", "Salta", "San Juan", "San Luis", "Santa Cruz",
              "Santa Fe", "Santiago del Estero", "Tucuman", "Tierra del Fuego"]
SIN_DATOS = ("caratula", "indice", "descriptores de actividad")  # las hojas de siempre que no son provincias: sin aviso
FILA_TRIMESTRES = 3


def _norm(t):
    t = unicodedata.normalize("NFKD", str(t)).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", t).strip()


NOMBRES = {_norm(p): p for p in PROVINCIAS} | {"capital federal": "CABA"}


def trimestres(d, hoja):
    """{columna: (año, trimestre)} del encabezado de una hoja. Frena si algo no es un trimestre o si falta o se repite alguno."""
    if len(d) <= FILA_TRIMESTRES:
        raise ValueError(f"OEDE {hoja}: la hoja no tiene la fila de los trimestres")
    res = {}
    for j in range(2, d.shape[1]):
        v = d.iat[FILA_TRIMESTRES, j]
        if pd.isna(v) or not str(v).strip():
            if d.iloc[FILA_TRIMESTRES + 1:, j].notna().any():
                raise ValueError(f"OEDE {hoja}: la columna {j + 1} tiene datos y no dice de qué trimestre son")
            continue
        m = re.fullmatch(r"([1-4])\D*trim\D*(\d{4})", str(v).strip(), re.I)
        if not m:
            raise ValueError(f"OEDE {hoja}: no se entiende el encabezado {str(v)!r} de la columna {j + 1}")
        res[j] = (int(m[2]), int(m[1]))
    if not res:
        raise ValueError(f"OEDE {hoja}: no se encontró ningún trimestre")
    orden = [a * 4 + t - 1 for a, t in res.values()]
    for antes, n in zip(orden, orden[1:]):
        if n != antes + 1:
            raise ValueError(f"OEDE {hoja}: después del trimestre {antes % 4 + 1} de {antes // 4} viene el {n % 4 + 1} de {n // 4}")
    return res


def leer_planilla(contenido):
    """La planilla (bytes) como tabla hoja, rama, anio, trimestre, valor: el total, la construcción, el petróleo y el gas, y cada sección."""
    x = pd.ExcelFile(io.BytesIO(contenido))
    hojas, otras = {}, []
    for h in x.sheet_names:
        nombre = NOMBRES.get(_norm(h))
        if nombre is None:
            otras += [h] if _norm(h) not in SIN_DATOS else []
        elif nombre in hojas:
            raise ValueError(f"OEDE: dos hojas para {nombre} ({hojas[nombre]} y {h})")
        else:
            hojas[nombre] = h
    faltan = [p for p in PROVINCIAS if p not in hojas]
    if faltan:
        raise ValueError(f"OEDE: faltan las hojas de {', '.join(faltan)}. Hojas sin reconocer: {', '.join(otras) or 'ninguna'}")
    if otras:
        print(f"  aviso: la planilla de empleo del OEDE trae hojas que no son provincias y no se usan: {', '.join(otras)}")
    filas, periodos = [], None
    for hoja, original in hojas.items():
        d = pd.read_excel(x, original, header=None)
        trims = trimestres(d, hoja)
        if periodos is None:
            periodos = list(trims.values())
        elif list(trims.values()) != periodos:
            raise ValueError(f"OEDE {hoja}: no tiene los mismos trimestres que {PROVINCIAS[0]}")
        cod = d[0].astype(str).str.strip()
        sel = {"construccion": cod.eq("F"), "petroleo_gas": cod.eq("11"), "total": d[1].astype(str).str.strip().str.upper().eq("TOTAL")}
        # las secciones: una fila por letra, salvo las que la provincia no tiene (se saltean)
        for letra in "ABCDEFGHIJKLMNOPQ":
            if cod.eq(letra).sum() > 1:
                raise ValueError(f"OEDE {hoja}: la sección {letra} está repetida")
            if cod.eq(letra).sum() == 1 and letra != "F":
                sel[f"letra_{letra}"] = cod.eq(letra)
        for rama, m in sel.items():
            if m.sum() != 1:
                raise ValueError(f"OEDE {hoja}: no se encontró una única fila de {rama}")
            f = d[m].iloc[0]
            filas += [{"hoja": hoja, "rama": rama, "anio": a, "trimestre": t, "valor": f[j]} for j, (a, t) in trims.items()]
    out = pd.DataFrame(filas)
    out["valor"] = pd.to_numeric(out.valor, errors="coerce")  # "s.d.": secreto estadístico
    return out
