"""V-Dem para Democracia y creencias: la Argentina, de 1789 a 2025, con sus bandas.

Se corre una vez por año, cuando sale una versión nueva de V-Dem (en marzo), y deja en datos/manual/:
- democracia_vdem.csv: una fila por año y variable, con el valor y los límites de su banda (anio, variable, valor, bajo, alto).
- democracia_vdem_variables.csv: qué mide cada variable, su nombre en V-Dem y su escala.

De dónde sale: el paquete público de V-Dem para R (github.com/vdeminstitute/vdemdata), etiqueta V16, que trae el
archivo país-año Full+Others v16 entero (vdem.RData, unos 34 MB). Es el mismo que se baja de v-dem.net, que pide un
formulario con correo: el paquete no. Las cifras coinciden con las que publica Our World in Data con V-Dem v16.

Las bandas (_codelow y _codehigh) son el intervalo de 68% de mayor densidad posterior del modelo de medición, más o menos
un desvío estándar a cada lado. Para las variables lo dice el codebook v16 en la p. 32, y para los índices en la p. 40.
Las variables ordinales (v2x_regime) no tienen banda.

Licencia de V-Dem: CC BY-SA 4.0. Lo que se publique con esto va con esa licencia, declarada como excepción, y con la cita:
Coppedge, Michael y otros. 2026. "V-Dem Country-Year Dataset v16". Varieties of Democracy (V-Dem) Project.
https://doi.org/10.23696/vdemds26

Uso (necesita "python -m pip install rdata", que no está en requirements.txt porque solo lo usa este programa):
    python scripts/democracia_vdem.py --cache CARPETA
CARPETA va fuera del repositorio: ahí queda vdem.RData para no volver a bajarlo. Para una versión nueva, cambiar
VERSION, URL y HUELLA, correrlo, y revisar los controles de CONTROLES, que frenan si una cifra conocida cambió.
"""
import argparse
import csv
import hashlib
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "manual" / "democracia_vdem.csv"
SALIDA_VARIABLES = RAIZ / "datos" / "manual" / "democracia_vdem_variables.csv"

VERSION = "v16"
URL = "https://raw.githubusercontent.com/vdeminstitute/vdemdata/V16/data/vdem.RData"
HUELLA = "39b412d39a061c18f20c98e4ad4d6355b05a0441df31be4ee9aec420dc3d95ea"  # sha256 del archivo bajado el 28 de noviembre de 2026

# variable de V-Dem: (qué mide, en castellano). El orden es el de la herramienta: índices, componentes y lo subnacional
VARIABLES = {
    "v2x_polyarchy": "Índice de democracia electoral",
    "v2x_libdem": "Índice de democracia liberal",
    "v2x_partipdem": "Índice de democracia participativa",
    "v2x_delibdem": "Índice de democracia deliberativa",
    "v2x_egaldem": "Índice de democracia igualitaria",
    "v2x_regime": "Regímenes del mundo: 0 autocracia cerrada, 1 autocracia electoral, 2 democracia electoral, 3 democracia liberal",
    "v2x_liberal": "Componente liberal",
    "v2xdl_delib": "Componente deliberativo",
    "v2x_freexp_altinf": "Libertad de expresión y fuentes alternativas de información",
    "v2xel_frefair": "Elecciones limpias",
    "v2x_jucon": "Límites judiciales al Poder Ejecutivo",
    "v2xlg_legcon": "Límites legislativos al Poder Ejecutivo",
    "v2x_civlib": "Libertades civiles",
    "v2clrelig": "Libertad de religión (escala del modelo de V-Dem, sin límites fijos: no se compara con los índices de 0 a 1)",
    # la misma libertad de religión en la escala de la pregunta, y lo que contestaron los expertos sin el modelo: hacen falta para
    # explicar su caída de 2024 (docs/roadmap/DEMOCRACIA_RELIGION.md, "La libertad de religión de V-Dem")
    "v2clrelig_osp": "Libertad de religión en la escala de la pregunta: 0 no se respeta, 1 poco, 2 en parte, 3 en general y 4 plenamente",
    "v2clrelig_mean": "Libertad de religión: promedio de las respuestas de los expertos, de 0 a 4, sin el modelo",
    "v2clrelig_nr": "Libertad de religión: cantidad de expertos que contestaron",
    "v2mecenefm": "Censura del gobierno a los medios (más alto, menos censura)",
    "v2xca_academ": "Libertad académica",
    "v2x_gender": "Participación política de las mujeres",
    "v2x_corr": "Corrupción política (más alto, más corrupción)",
    "v2elsnlsff": "Diferencias entre regiones en la limpieza de las elecciones subnacionales (más alto, más parejas)",
    "v2clrgunev": "Diferencias entre regiones en el respeto de las libertades civiles (más alto, más parejas)",
}

# cifras conocidas: las de la investigación del 28 de noviembre de 2026 (Our World in Data con V-Dem v16). Frenan si no dan
CONTROLES = [
    (1983, "v2x_polyarchy", 0.267), (1984, "v2x_polyarchy", 0.830), (2023, "v2x_polyarchy", 0.838),
    (2025, "v2x_polyarchy", 0.690), (2023, "v2x_libdem", 0.695), (2024, "v2x_libdem", 0.558), (2025, "v2x_libdem", 0.524),
    (1977, "v2x_libdem", 0.047), (2023, "v2clrelig_mean", 4.0), (2024, "v2clrelig_mean", 3.889), (2024, "v2clrelig_nr", 9),
    (2023, "v2clrelig", 2.548), (2024, "v2clrelig", 1.401),
]


def bajar(cache: Path) -> Path:
    archivo = cache / "vdem.RData"
    if not archivo.exists():
        print(f"Bajando {URL}")
        urllib.request.urlretrieve(URL, archivo)
    huella = hashlib.sha256(archivo.read_bytes()).hexdigest()
    if huella != HUELLA:
        sys.exit(f"vdem.RData no es el esperado: su huella es {huella}. Si es una versión nueva, actualizar HUELLA y VERSION")
    return archivo


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--cache", required=True, type=Path, help="carpeta fuera del repositorio donde queda vdem.RData")
    args = ap.parse_args()
    cache = args.cache.resolve()
    if RAIZ in cache.parents or cache == RAIZ:
        sys.exit("La carpeta de --cache tiene que estar fuera del repositorio")
    cache.mkdir(parents=True, exist_ok=True)

    import rdata  # aparte: solo lo usa este programa
    print("Leyendo vdem.RData (tarda alrededor de un minuto)")
    vdem = rdata.read_rda(str(bajar(cache)))["vdem"]
    arg = vdem[vdem.country_text_id == "ARG"].sort_values("year")
    faltan = [v for v in VARIABLES if v not in arg.columns]
    assert not faltan, f"faltan variables en V-Dem {VERSION}: {faltan}"
    anios = arg.year.astype(int)
    assert anios.min() == 1789 and anios.is_unique and len(anios) == anios.max() - 1789 + 1, "los años de la Argentina no son seguidos desde 1789"

    filas = []
    for _, fila in arg.iterrows():
        for v in VARIABLES:
            valor = fila[v]
            if valor != valor:  # NaN: V-Dem no tiene esa variable ese año
                continue
            bajo, alto = (fila.get(f"{v}_codelow"), fila.get(f"{v}_codehigh"))
            con_banda = bajo is not None and bajo == bajo
            filas.append([int(fila.year), v, round(float(valor), 4),
                          round(float(bajo), 4) if con_banda else "", round(float(alto), 4) if con_banda else ""])

    tabla = {(a, v): val for a, v, val, _, _ in filas}
    for anio, v, esperado in CONTROLES:
        assert abs(tabla[(anio, v)] - esperado) < 0.0015, f"{v} {anio} da {tabla[(anio, v)]} y se esperaba {esperado}"
    for a, v, val, bajo, alto in filas:
        assert bajo == "" or bajo <= val <= alto, f"{v} {a}: el valor queda fuera de su banda"

    with open(SALIDA, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "variable", "valor", "bajo", "alto"])
        w.writerows(filas)
    with open(SALIDA_VARIABLES, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["variable", "descripcion", "desde", "hasta", "con_banda", "version"])
        for v, descripcion in VARIABLES.items():
            suyas = [x for x in filas if x[1] == v]
            w.writerow([v, descripcion, suyas[0][0], suyas[-1][0], "si" if suyas[-1][3] != "" else "no", VERSION])
    print(f"{SALIDA.name}: {len(filas)} filas, {len(VARIABLES)} variables, de {anios.min()} a {anios.max()}")


if __name__ == "__main__":
    main()
