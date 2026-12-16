"""Cuántas personas eran pobres en el Gran Buenos Aires en octubre de 1974, con la canasta actual del INDEC.

Auditoría del 27 de diciembre de 2026 (video/guiones/pobreza-investigacion.md, "Cálculo propio y auditoría").
Se corre a mano, una sola vez. No escribe nada en el sitio.

    python video/scripts/pobreza-1974.py CARPETA

CARPETA va fuera del repositorio: ahí se bajan (unos 3 MB) las bases originales de la Encuesta Permanente de Hogares
de octubre de 1974 a 2002 y el índice de precios histórico, todo del INDEC.

Cómo: la canasta básica total por adulto equivalente de abril de 2016 (3.663,66 pesos) se lleva a diciembre de 2006 con
el índice de precios de San Luis y de ahí al mes de la encuesta con el del INDEC. Un hogar es pobre si su ingreso no
llega a esa canasta por sus adultos equivalentes. Los hogares sin ingreso declarado quedan afuera, como hacía el INDEC.
"""
import csv, os, struct, subprocess, sys, urllib.request, zipfile

SITIO = "https://sitioanterior.indec.gob.ar/dbindec/"
BASES = {  # año: archivos, unidades de la base por peso actual, pobreza publicada por Tornarolli
    1974: (["eph/bases_usuarias/BT32374.zip", "eph/bases_usuarias/BT33374.zip"], 1e12, 11.1),
    1980: (["eph/bases_usuarias/DEM01380.zip"], 1e11, 17.3),
    1986: (["eph/bases_usuarias/DEM01386.zip"], 1e4, 26.2),
    1993: (["eph/bases_usuarias/PBT01393.zip"], 1, 24.0),
    1996: (["EPH/Oct1996/Bua01396.zip"], 1, 37.9),
    2001: (["EPH/Oct2001/Gba/Bua01301.zip"], 1, 44.5),
    2002: (["EPH/Oct2002/Gba/Bua01302.zip"], 1, 63.7),
}
# 1974: los ingresos están guardados en décimos de peso ley. Con cualquier otra escala, la mediana queda en 20 canastas
# o en 0,2. Con esta queda en 2,0, contra 1,8 en 1980, y un asalariado gana 1.900 pesos ley por mes.
CBT_ABRIL_2016 = 3663.66        # INDEC, citada en Arakaki (2018)
AJUSTE_SAN_LUIS = 83.86         # lo que le falta a la de 2006 llevada con San Luis para dar la oficial (Arakaki, 2018)
SAN_LUIS = ("https://apis.datos.gob.ar/series/api/series/?ids=197.1_NIVEL_GENERAL_2014_0_13"
            "&start_date=2006-12-01&end_date=2016-04-01&format=csv&limit=1000")
IPC = "https://www.indec.gob.ar/ftp/nuevaweb/cuadros/10/sh_ipc_2008.xls"

NINOS = [.35, .37, .46, .51, .55, .60, .64, .66, .68, .69]
VARON = {10: .79, 11: .82, 12: .85, 13: .90, 14: .96, 15: 1, 16: 1.03, 17: 1.04}
MUJER = {10: .70, 11: .72, 12: .74, 13: .76, 14: .76, 15: .77, 16: .77, 17: .77}
ADULTOS = [(29, 1.02, .76), (45, 1, .77), (60, 1, .76), (75, .83, .67), (999, .74, .63)]


def adulto_equivalente(edad, sexo):
    if edad < 10:
        return NINOS[edad]
    if edad < 18:
        return (VARON if sexo == "1" else MUJER)[edad]
    return next(v if sexo == "1" else m for tope, v, m in ADULTOS if edad <= tope)


def numero(x):
    try:
        return float(x.strip().replace(",", "."))
    except ValueError:
        return 0.0


def bajar(url, destino):
    if not os.path.exists(destino):
        pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(pedido, timeout=60) as r, open(destino, "wb") as f:
            f.write(r.read())
    return destino


def leer_dbf(datos):
    filas, inicio, largo = struct.unpack("<IHH", datos[4:12])
    campos, pos = [], 32
    while datos[pos] != 13:
        campos.append((datos[pos:pos + 11].split(b"\0")[0].decode(), datos[pos + 16]))
        pos += 32
    for i in range(filas):
        fila = datos[inicio + i * largo:inicio + (i + 1) * largo]
        if fila[:1] == b"*":
            continue
        q, salida = 1, {}
        for nombre, ancho in campos:
            salida[nombre] = fila[q:q + ancho].decode("latin1").strip()
            q += ancho
        yield salida


def hogares(carpeta, rutas):
    juntos = {}
    for ruta in rutas:
        with zipfile.ZipFile(bajar(SITIO + ruta, os.path.join(carpeta, os.path.basename(ruta)))) as z:
            nombre = next(n for n in z.namelist() if "PER" in n.upper() and n.upper().endswith(".DBF"))
            for p in leer_dbf(z.read(nombre)):
                juntos.setdefault((ruta, p.get("COD") or p.get("CODUSU")), []).append(p)
    for q in juntos.values():
        peso = numero(q[0]["PONDERA"])
        if peso and q[0].get("REALIZADA") != "0":
            canastas = sum(adulto_equivalente(min(int(numero(p["H12"])), 98) if p["H12"] not in ("", "99") else 35, p["H13"])
                           for p in q)
            yield peso * len(q), canastas, numero(q[0]["ITF"]), q[0]["DECCF"] not in ("12", "13", "14", "")


def main(carpeta):
    os.makedirs(carpeta, exist_ok=True)
    xls = bajar(IPC, os.path.join(carpeta, "sh_ipc_2008.xls"))
    subprocess.run(["libreoffice", "--headless", "--convert-to",
                    "csv:Text - txt - csv (StarCalc):44,34,76,1,,0,false,true,false,false,false,-1",
                    "--outdir", carpeta, xls], check=True, capture_output=True)
    hoja = next(f for f in os.listdir(carpeta) if f.startswith("sh_ipc_2008-Serie") and f.endswith(".csv"))
    with open(os.path.join(carpeta, hoja), encoding="utf-8") as f:
        ipc = {(int(r[0]), int(r[1])): numero(r[2]) for r in csv.reader(f) if r and r[0].isdigit()}
    with open(bajar(SAN_LUIS, os.path.join(carpeta, "san_luis.csv")), encoding="utf-8") as f:
        sl = [numero(r[1]) for r in list(csv.reader(f))[1:]]
    cbt_2006 = (CBT_ABRIL_2016 - AJUSTE_SAN_LUIS) * sl[0] / sl[-1]
    print(f"Canasta de diciembre de 2006 por adulto equivalente: {cbt_2006:.2f} pesos\n")
    print("Octubre de | población | sin ingresos | pobreza propia | publicada (Tornarolli) | personas pobres")
    for anio, (rutas, escala, publicada) in BASES.items():
        linea = cbt_2006 * ipc[anio, 10] / ipc[2006, 12] * escala
        todos = list(hogares(carpeta, rutas))
        con = [h for h in todos if h[3]]
        poblacion = sum(h[0] for h in todos)
        tasa = sum(h[0] for h in con if h[2] < h[1] * linea) / sum(h[0] for h in con)
        sin = 1 - sum(h[0] for h in con) / poblacion
        print(f"{anio} | {poblacion / 1e6:.2f} M | {100 * sin:.0f}% | {100 * tasa:.1f}% | {publicada}% | {poblacion * tasa / 1e6:.2f} M")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
