"""Índice de precios de supermercados con la base SEPA (docs/roadmap/SEPA.md, fases 1 y 2).

Se corre en la computadora del autor, donde está la captura (C:\\Users\\<usuario>\\datina-sepa\\captura, unos 20 MB por día). No lo corren ni 02 ni
la actualización automática: deja tablas chicas en datos/manual/, que son las que lee el sitio.

  python scripts/sepa_indice.py --captura CARPETA --clases      clasifica los productos y escribe datos/manual/sepa_categorias.csv
  python scripts/sepa_indice.py --captura CARPETA               calcula el índice semanal y escribe datos/manual/sepa_indice.csv
  python scripts/sepa_indice.py --captura CARPETA --medir       además, los controles del método (pesos, ruido, comparación con el INDEC)

Necesita duckdb. El método y sus límites: docs/roadmap/SEPA.md.
"""
import argparse
import collections
import csv
import datetime
import re
from pathlib import Path

import duckdb
import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
CATEGORIAS = RAIZ / "datos" / "manual" / "sepa_categorias.csv"
INDICE = RAIZ / "datos" / "manual" / "sepa_indice.csv"
# Las clases del IPC del INDEC (COICOP) que se publican por región y que un supermercado vende. Son toda la división "Alimentos y bebidas no
# alcohólicas" menos pescados y otros alimentos, que el INDEC no publica por separado
CLASES = {"01.1.1": "Pan y cereales", "01.1.2": "Carnes y derivados", "01.1.4": "Leche, productos lácteos y huevos", "01.1.5": "Aceites, grasas y manteca",
          "01.1.6": "Frutas", "01.1.7": "Verduras, tubérculos y legumbres", "01.1.8": "Azúcar, dulces, chocolate, golosinas, etc.",
          "01.2.1": "Café, té, yerba y cacao", "01.2.2": "Aguas minerales, bebidas gaseosas y jugos"}
# Las que se clasifican pero no entran en la división: quedan aparte para que no caigan en otra clase
FUERA = {"01.1.9": "Condimentos, caldos y otros alimentos", "02.1": "Bebidas alcohólicas"}

# Una descripción con cualquiera de estas palabras no es un alimento (o es para mascotas, o un objeto): el producto queda afuera aunque otra
# cadena lo describa de otro modo
NO = re.compile(r"\b(" r"GATOS?|PERROS?|CACHORROS?|MASCOTAS?|CAN|FELINO|CANINO|DENTAL|JABON|SHAMPOO|SH|ACONDICIONADOR|ENJUAGUE|CORPORAL|FACIAL|CAPILAR|"
                r"BUCAL|ANTITRANSPIRANTE|DESODORANTE|DEO|PANALES?|PANAL|TOALL\w*|PROTECTOR\w*|DETERGENTE|LAVANDINA|LIMPIADOR\w*|LIMPIA\w*|"
                r"SUAVIZANTE|DESINFECTANTE|AEROSOL|INSECTICIDA|PAPEL|ROLLO|SERVILLETAS?|BOLSAS?|COLOR PERM|TINTURA|COLORACION|LAMPARA|PILA|"
                r"CEPILLO|MAQUINA|AFEITAR|REM|REMERA|HAV|PIJAMA|SHORT|SABANAS?|ACOLCHADO|PLATO|VASO|TAZA|BOWL|OLLA|SARTEN|MOLDE|JARRA|TERMO|"
                r"MATE ACERO|BOMBILLA|COPA|CUBIERTOS|CUCHILLO|FRASCO|ENVASE|VELA|VELAS|AROMATIZ\w*|DIFUSOR|JUGUETE|MUNECA|LIBRO|CUADERNO|FUNDA|"
                r"ALMOHADA|TOALLON|CREMA (DE|PARA) (MANOS|PIES|PEINAR|AFEITAR|ENJUAGUE|TRATAMIENTO)|MAQUILLAJE|LABIAL|ESMALTE|PERFUME|COLONIA|"
                r"EAU|BEBE|BABY|SERUM|SUPLEMENTO|CAPSULAS? BLANDAS|COMPRIMIDOS|CARBON|LENA|CERA|BLEM|DISPENSER|MAQUINA|CAFETERA|PAVA|EXPRIMIDOR|"
                r"RALLADOR|PRENSA|CORTA\w*|PISTOLA|BICICLETA|ACEITE (DE )?(AUTO|MOTOR|ARGAN|COCO CAP|CORP\w*|ESENCIAL|LUBRI\w*)|LUBRICANTE|"
                r"10W40|20W50|15W40|5W30|SKIN|HAIR|TALCO|PRESERVATIVO\w*|INCIENSO|SAHUMERIO\w*|SHAM\w*|JAB|DET|GUANTES?|SET|JUEGO|TOSTADORA|"
                r"SACACORCHO\w*|ESPONJA|TRAPO|PANO|ESCOBA|BALDE|MACETA|SEMILLA\w*|TIERRA|FERTILIZANTE|PINTURA|MEDIAS?|CALZA|PANTUFLA\w*|BUZO|"
                r"PANTALON|CAMISETA|BOXER|BOMBACHA|CORPINO|COLONIA|FRAGANCIA|CREMA (ANTI\w*|HIDRAT\w*|NUTRITIVA|HUMECT\w*|CURATIVA)|LOCION|GEL|"
                r"MASCARILLA|MASCARA|BALSAMO|SPRAY|REPELENTE|FOSFOROS|ENCENDEDOR|VITAMINA\w*|COLAGENO|PROTEINA|WHEY|CREATINA|MAMADERA|CHUPETE|"
                r"PISO\w*|INODORO|LAVAVAJ\w*|QUITAMANCHAS|QUITA|APRESTO|SUAV|TOALL|HIGIENICO|CUCHARA|TENEDOR|ESPATULA|BANDEJA|ASADERA|PARRILLA|"
                r"MANTEL|CORTINA|INDIVIDUAL|LAPIZ|LAPICERA|MARCADOR\w*|PELOTA|MUNEC\w*|AUTO|PELUCHE|ROMPECABEZAS|CONSERVADORA|BOTELLA TERMICA|"
                r"BOT TERMICA|HERVIDOR|MIXER|LICUADORA|BATIDORA|HORNO ELEC\w*|SANDWICHERA|YOGURTERA|PICADORA|MOLINILLO|FREIDORA|DECANTER|"
                r"HORNILLO|CITRONELLA|GNC|GULF|TOTAL QUARTZ|\d+W ?\d+|MICELAR|DESMINERAL\w*|DESTILADA|COCINA|DESTORNILL\w*|ADORNO|PISA|SEM|"
                r"PLANTA|VINCHA|BRUJA|HG|TDB|RESALT\w*|FILTRO|FILTROS|STITCH|PRETZEL|ALCOHOL (EN GEL|FINO|ETILICO)|OXIGENADA|AGUA (OXIG\w*|"
                r"DE COLONIA|TERMAL|ROSAS)|SOLAR|BRONCEADOR\w*|F[PS][SP] ?\d+|LITIO|MOTOGULF|SONIDO|CARTAS|ANTIPARRAS|ANIMAL PRINT|PLA? (TE|POSTRE)|ANTITR|LAVAV|DETER|DETERG|AROM|ELAION|JGO ACEIT|CUCH|GLOBO|BARRO|NN35|RAINBOCORN|BIODERMA|NIVEA|DERMAGLOS"
                r")\b")
# La palabra que manda es la primera de la descripción que coincide con alguna regla
REGLAS = [(c, re.compile(r"\b(" + p + r")\b")) for c, p in [
    ("02.1", r"VINO|VNO|CERVEZA|CZA|APERITIVO|FERNET|WHISK\w*|GIN|VODKA|ESPUMANTE|CHAMPA\w*|SIDRA|RON|LICOR|TEQUILA|MALBEC|CABERNET|"
              r"CHARDONNAY|TORRONTES|VERMOUTH|VERMUT|ANANA FIZZ|FRIZZANTE"),
    ("01.1.9", r"SAL (FINA|GRUESA|ENTREFINA|MARINA)|VINAGRE|ACETO|MAYONESA|KETCHUP|MOSTAZA|CALDO|CALDOS|SOPA|SOPAS|CONDIMENTO|PIMIENTA|"
              r"PIMENTON|OREGANO|ADEREZO|SALSA GOLF|SABORIZADOR|LEVADURA|POLVO (DE|PARA) HORNEAR|SALSA (DE )?SOJA|COMINO|PROVENZAL|"
              r"CHIMICHURRI|AJI MOLIDO|CURCUMA"),
    ("01.1.8", r"AZUCAR|DULCE DE (BATATA|MEMBRILLO)|MERMELADA|JALEA|CHOCOLATE|CHOC|BOMBON\w*|CARAMELO\w*|CHICLE\w*|CHUPETIN\w*|GOLOSINA\w*|"
              r"ALFAJOR\w*|HELADO\w*|TURRON|MIEL|BARRA|BARRITA|GOMITAS|PASTILLAS|OBLEA|MANTECOL|EDULCORANTE|GELATINA|BAÑO|CONFITES|TABLETA"),
    ("01.1.5", r"ACEITE|ACE|MANTECA|MARGARINA|GRASA|ROCIO VEGETAL"),
    ("01.2.1", r"CAFE|YERBA|TE|MATE COCIDO|CACAO|CAPUCCINO|CAPPUCCINO|MALTA|TE EN SAQUITOS"),
    ("01.2.2", r"AGUA|GASEOSA|GAS|JUGO|JGO|SODA|ISOTONICA|ENERGIZANTE|BEBIDA|AMARGO|GATORADE|POWERADE|COCA COLA|SPRITE|FANTA|PEPSI"),
    ("01.1.1", r"PAN|PANES|PREPIZZA|PIZZA|GALLETITAS?|GALLETAS?|GALL|GALLET|FIDEOS?|ARROZ|HARINA|PREMEZCLA|TAPAS?|COPOS|CEREAL\w*|AVENA|"
              r"POLENTA|SEMOLA|NOQUIS|RAVIOLES|SORRENTINOS|CAPELETINES|TALLARINES|BIZCOCH\w*|BUDIN|TOSTADAS?|GRISINES|FECULA|ALMIDON|GRANOLA|"
              r"MAGDALENAS?|MADALENAS?|MUFFIN|FACTURAS?|MEDIALUNAS?|PIONONO|BAGUETTE|FLAUTA|FIGAZ\w*|CHIPA|REBOZADOR|LASAGNA|CANELONES|PASTA"),
    ("01.1.4", r"LECHE|YOGUR\w*|YOG|QUESO|QSO|RICOTA|CREMA DE LECHE|CREMA DOBLE|CREMA PARA BATIR|POSTRE|POSTRECITO|FLAN|DANONINO|HUEVOS?|"
              r"MUZZARELLA|MOZZARELLA|DULCE DE LECHE|ACTIMEL|CASANCREM|FINLANDIA"),
    ("01.1.2", r"CARNE|POLLO|MILANESAS?|HAMBURGUESAS?|MEDALLON\w*|SALCHICHAS?|JAMON|SALAME|SALAMIN|MORTADELA|CHORIZO|MORCILLA|ASADO|NALGA|BIFE|"
              r"CERDO|PANCETA|PALETA|PATE|VACIO|SUPREMA|MATAMBRE|PECETO|CUADRIL|LOMO|OSOBUCO|ROAST BEEF|PICADA|BONDIOLA|PECHUGA|MUSLO|ENTRANA|"
              r"TAPA DE|CUADRADA|CARRE|PALOMITA|TORTUGUITA|LEBERWURST|CANTIMPALO|NUGGETS|PATITAS|FALDA|AGUJA|HIGADO|MENUDO\w*|NOVILLITO|"
              r"TERNERA"),
    ("01.1.6", r"MANZANAS?|BANANAS?|NARANJAS?|LIMON(ES)?|MANDARINAS?|PERAS?|UVAS?|KIWI|DURAZNOS?|CIRUELAS?|PELON(ES)?|CEREZAS?|FRUTILLAS?|"
              r"ANANA|MELON(ES)?|SANDIA|POMELOS?|PALTAS?|PASAS|NUEZ|NUECES|ALMENDRAS?|ARANDANOS?|DATILES|CASTANAS?|MANI|HIGOS?|MANGO|"
              r"DAMASCOS?|COCO RALLADO|FRUTOS? SECOS?|FRUTAS?"),
    ("01.1.7", r"TOMATES?|PURE|PULPA|PAPAS?|BATATAS?|CEBOLLAS?|ZANAHORIAS?|ZAPALLOS?|ZAPALLITOS?|LECHUGA|ACELGA|ESPINACA|BROCOLI|MORRON(ES)?|"
              r"PIMIENTOS?|BERENJENAS?|CHOCLOS?|ARVEJAS?|LENTEJAS?|POROTOS?|GARBANZOS?|JARDINERA|CHAMPIGNON\w*|ACEITUNAS?|PALMITOS|REMOLACHA|"
              r"APIO|AJO|PEREJIL|RUCULA|REPOLLO|PEPINOS?|PEPINILLOS?|RADICHETA|VERDE(O|S)|VERDURAS?|ENSALADA|CHAUCHAS?|COLIFLOR|PUERRO|SOJA|"
              r"PICKLES")
]]
# En estas clases la palabra tiene que ser la primera de la descripción ("SALSA FRUTAS", "HELADO LIMON" o "ATUN ACEITE" no son fruta ni aceite). En
# las demás puede haber una palabra antes, casi siempre la marca
SOLO_PRIMERA = {"01.1.2", "01.1.5", "01.1.6", "01.1.7"}
# Palabras que, aunque empiecen bien, son de otra clase del IPC o de ninguna
CASOS = [(re.compile(p), c) for p, c in [
    (r"^TAPA (DE )?(ASADO|NALGA|CUADRIL)", "01.1.2"), (r"^(MILANESAS?|MEDALLON\w*|HAMBURGUESAS?|NUGGETS|SALCHICHAS?)\b.*\b(SOJA|VEG\w*|LENTEJAS?|PLANT\w*|ESPINACA|CHOCLO|"
     r"MERL\w*|PESCADO|GARBANZO|CALABAZA|PAPA)\b", None), (r"^(SANDWICH|EMPANADAS?|EMANADAS)\b", None), (r"^(PURE|BATATAS?)\b.*\b(MANZANA|FRUTA\w*|PERA|BANANA|ALMIBAR)", None),
    (r"^(MANI|NUEZ|ALMENDRAS?|CASTANAS?)\b.*\b(CHO|CHOC|CHOCOLATE|RELLENAS?|GARRAP\w*|CONFIT\w*)\b", "01.1.8"), (r"^MANTECA (DE )?(MANI|CACAO|ALMENDRA\w*|P PREMIO)", None),
    (r"^(PASAS|CAS|ALMENDRAS?)\b.*\b(CHO|CHOC|CHOCO|CHOCOLATE)\b|LACASITOS|KINDER HUEVO|^POSTRE HELADO", "01.1.8"), (r"^SORRENTINO", "01.1.1"), (r"^BARRITAS? (DE )?MU?O?Z", "01.1.4"), (r"^BARRA\b.*\b(CHEDDAR|QUESO|MUZZA\w*)\b", "01.1.4"), (r"^MEDALLON\w*\b.*\b(QUINOA|DURAZNO|BROCOLI)\b", None), (r"^PASTA (DE )?MANI", None),
    (r"^(AJO|CEBOLLA) (GRANULAD\w|EN POLVO|DESHIDRATAD\w)", "01.1.9"), (r"^(POSTRE|MOUSSE)\b.*\b(ICE CREAM|EXQUISITA|ROYAL|GODET)\b", "01.1.8"), (r"^FULL MANI", "01.1.8")]]


def limpia(t):
    return re.sub(r"\s+", " ", re.sub(r"[.,/\-*()&']", " ", t)).strip()


def clase_de(d):
    """La clase de una descripción ya limpia: su código, "x" si no es un alimento o None si ninguna regla la reconoce."""
    if NO.search(d):
        return "x"
    for p, c in CASOS:
        if p.search(d):
            return c
    halladas = [(m.start(), c) for c, r in REGLAS for m in [r.search(d)] if m]
    if not halladas:
        return None
    donde, c = min(halladas, key=lambda h: h[0])
    return c if d[:donde].count(" ") <= (0 if c in SOLO_PRIMERA else 1) and not (c in SOLO_PRIMERA and donde) else None


def categorias(captura):
    """Una clase por producto. Un código de barras lleva la clase en que coinciden más cadenas. Un código propio (carnes, frutas y verduras por
    peso) es de su cadena. Con un empate entre clases, o con una sola cadena que diga que no es un alimento, el producto queda afuera."""
    filas = duckdb.sql(f"""select case when es_ean then '' else id_comercio end k, id_producto, id_comercio,
        strip_accents(upper(coalesce(descripcion, ''))) d from read_parquet('{captura}/productos_*.parquet') group by all""").fetchall()
    votos, texto = collections.defaultdict(lambda: collections.defaultdict(set)), {}
    for k, p, co, d in sorted(filas):
        d = limpia(d)
        votos[k, p][clase_de(d)].add(co)
        texto.setdefault((k, p), d)
    sale = []
    for clave, v in votos.items():
        orden = sorted(((len(x), c) for c, x in v.items() if c and c != "x"), reverse=True)
        if "x" in v or not orden or (len(orden) > 1 and orden[0][0] == orden[1][0]):
            continue
        sale.append((*clave, orden[0][1], texto[clave]))
    sale.sort()
    with open(CATEGORIAS, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["id_comercio", "id_producto", "clase_ipc", "descripcion"])
        w.writerows(sale)
    print(len(votos), "productos,", len(sale), "con clase:", dict(sorted(collections.Counter(s[2] for s in sale).items())))



# ---------------------------------------------------------------- el índice
REGION = {**dict.fromkeys(["02"], "GBA"), **dict.fromkeys(["14", "30", "42", "82"], "Pampeana"), **dict.fromkeys(["18", "22", "34", "54"], "Noreste"),
          **dict.fromkeys(["10", "38", "46", "66", "86", "90"], "Noroeste"), **dict.fromkeys(["50", "70", "74"], "Cuyo"),
          **dict.fromkeys(["26", "58", "62", "78", "94"], "Patagonia")}
# Una relación de precios entre semanas fuera de este rango es un error de carga o un cambio de presentación, no un aumento
TOPE = float(np.log(2.5))
MIN_PRODUCTOS = 5     # productos que una cadena tiene que tener en las dos semanas, en una clase y un lugar, para entrar
MIN_CADENAS = 3       # una jurisdicción con menos cadenas no se publica


def ipc():
    """El índice del INDEC de cada clase, por región y mes (números de índice, base diciembre de 2016)."""
    a = pd.read_csv(RAIZ / "datos" / "crudo" / "indec_ipc_aperturas.csv", sep=";", encoding="cp1252", dtype=str)
    a["v"] = pd.to_numeric(a.Indice_IPC.str.replace(",", "."), errors="coerce")
    return {r: g.pivot_table(index="Periodo", columns="Codigo", values="v").sort_index() for r, g in a.groupby("Region")}


def pesos(tabla, hasta=None):
    """Cuánto pesa cada clase en la división, por región, a precios del último mes publicado.

    El INDEC no publica estos pesos por región en un archivo. Como su índice es una suma con pesos fijos, se despejan de la serie: los que, aplicados a
    los índices de las clases, dan el de la división en todos los meses. Después se llevan a los precios del último mes (peso por índice)."""
    sale, error = {}, {}
    for r, m in tabla.items():
        m = m.dropna(subset=["01", *CLASES])
        aj = m[m.index <= hasta] if hasta else m
        x = aj[list(CLASES)].values / aj[["01"]].values
        w = np.linalg.lstsq(x, np.ones(len(aj)), rcond=None)[0]
        if w.min() <= 0:
            raise SystemExit(f'una clase quedó con peso negativo en {r}: {w}')
        error[r] = pd.Series((m[list(CLASES)].values @ w) / m["01"].values * 100 - 100, index=m.index)
        act = w * m[list(CLASES)].iloc[-1].values
        sale[r] = pd.Series(act / act.sum(), index=list(CLASES))
    return sale, error


def prepara(captura):
    """Precio medio (en logaritmos) de cada producto, cadena y lugar en cada semana de lunes a domingo."""
    q = duckdb.connect()
    q.sql(f"create table cat as select coalesce(id_comercio, '') k, id_producto pr, clase_ipc c from read_csv('{CATEGORIAS.as_posix()}', all_varchar=true) "
          f"where clase_ipc in {tuple(CLASES)}")
    # una celda vacía del CSV se lee como faltante: sin el coalesce, los productos con código de barras no encontraban su clase
    if not q.sql("select count(*) from cat where k = ''").fetchone()[0]:
        raise SystemExit("sepa_categorias.csv no tiene productos con código de barras")
    q.sql("create table reg (cod varchar, z varchar, reg varchar)")
    q.executemany("insert into reg values (?, ?, ?)", [(c, "", r) for c, r in REGION.items()] + [("06", "gba", "GBA"), ("06", "resto", "Pampeana")])
    # la descripción de cada producto en cada cadena, para reconocer el mismo artículo cargado con muchos códigos
    q.sql(f"""create table des as select id_comercio co, id_producto pr, min(strip_accents(upper(trim(coalesce(descripcion, ''))))) de
        from read_parquet('{captura}/productos_*.parquet') group by all""")
    q.sql(f"""create table sem as select date_trunc('week', f)::date s, co, ba, cod, z, reg, pr, c, ean, any_value(de) de, avg(lp) lp, max(n) n, count(*) dias from (
        select strptime(regexp_extract(filename, 'precios_([0-9-]+)', 1), '%Y-%m-%d')::date f, p.id_comercio co, p.id_bandera ba, r.cod, r.z, r.reg,
               p.id_producto pr, p.es_ean ean, c.c, d.de, ln(precio_lista) lp, sucursales n
        from read_parquet('{captura}/precios_*.parquet', filename = true) p
        join cat c on c.pr = p.id_producto and c.k = (case when p.es_ean then '' else p.id_comercio end)
        join des d on d.co = p.id_comercio and d.pr = p.id_producto
        join reg r on r.cod = p.codigo_indec and r.z = coalesce(p.zona, '')
        where precio_lista > 0) group by all""")
    return q


def variacion(q, lugar, antes, ahora, filtro="true"):
    """La variación de cada clase entre dos grupos de semanas. Mismo producto, misma cadena y mismo lugar en los dos: media geométrica de las relaciones
    de precio (Jevons) en cada cadena, y entre cadenas el promedio por cantidad de sucursales.

    Los códigos con la misma descripción y los mismos precios en una cadena cuentan una sola vez: en diciembre de 2026 una cadena tenía la misma cubeta de
    arándanos con unos cien códigos, y ella sola movía las frutas del Noroeste 12%."""
    lista = lambda s: "(" + ", ".join(f"date '{x}'" for x in s) + ")"
    return q.sql(f"""with x as (select {lugar} lugar, co, ba, cod, z, pr, c, any_value(de) de, max(n) n, avg(lp) filter (s in {lista(antes)}) a, avg(lp) filter (s in {lista(ahora)}) b
        from sem where s in {lista([*antes, *ahora])} and {filtro} group by all having a is not null and b is not null and abs(b - a) < {TOPE}),
      u as (select lugar, c, co, ba, cod, z, de, avg(a) a, avg(b) b, max(n) n from x group by lugar, c, co, ba, cod, z, de, round(a, 3), round(b, 3)),
      k as (select lugar, c, co, ba, cod, z, avg(b - a) r, count(*) p, max(n) n from u group by all having p >= {MIN_PRODUCTOS})
      select lugar, c, sum(r * n) / sum(n) r, sum(p)::int p, count(distinct co)::int cadenas from k group by all order by all""").df()


def junta(v, w, region=lambda l: l):
    """De las clases a la división, con el peso de cada una en su región. Una clase sin datos no cuenta y las demás ocupan su lugar."""
    sale = {}
    for l, g in v.groupby("lugar"):
        p = w[region(l)].reindex(g.c)
        sale[l] = float((p.values * np.exp(g.r.values)).sum() / p.sum() * 100 - 100)
    return pd.Series(sale, dtype=float)


def semanas(q):
    """Las semanas enteras (con al menos cinco días guardados), en orden."""
    return [r[0] for r in q.sql("select s from sem group by s having max(dias) >= 5 order by s").fetchall()]


def indice(q, w):
    """Una fila por semana, lugar y clase ("total" es la división), con base 100 en la primera semana."""
    ss, filas = semanas(q), []
    de_prov = lambda c: REGION.get(c, "Pampeana")
    # Buenos Aires junta el Gran Buenos Aires y el resto: su peso es el de Pampeana, donde está el resto de la provincia
    for tipo, lugar, region in [("region", "reg", lambda l: l), ("jurisdiccion", "cod", de_prov)]:
        nivel = collections.defaultdict(lambda: 100.0)
        # las cadenas se cuentan en las semanas enteras: una semana a medio guardar puede no tener todavía a una
        enteras = "(" + ", ".join(f"date '{s}'" for s in ss) + ")"
        cad = q.sql(f"select {lugar} l, min(c) from (select {lugar}, s, count(distinct co) c from sem where s in {enteras} group by all) group by 1").fetchall()
        sirve = {l for l, c in cad if c >= MIN_CADENAS}
        for i, s in enumerate(ss):
            if i:
                v = variacion(q, lugar, [ss[i - 1]], [s])
                v = v[v.lugar.isin(sirve)]
                tot = junta(v, w, region)
            for l in sorted(sirve):
                for c in [*CLASES, "total"]:
                    r = np.nan
                    if i:
                        h = v[(v.lugar == l) & (v.c == c)]
                        r = tot.get(l, np.nan) if c == "total" else (float(np.exp(h.r.iloc[0]) * 100 - 100) if len(h) else np.nan)
                        if r == r:
                            nivel[l, c] *= 1 + r / 100
                    filas.append([str(s), tipo, l, c, round(nivel[l, c], 4), "" if r != r else round(r, 4)])
    with open(INDICE, "w", encoding="utf-8", newline="") as f:
        e = csv.writer(f, lineterminator="\n")
        e.writerow(["semana", "tipo", "lugar", "clase_ipc", "indice", "variacion_semanal"])
        e.writerows(filas)
    print(len(ss), "semanas enteras, de", ss[0], "a", ss[-1], "-", len(filas), "filas en", INDICE.name)


def medir(q, tabla, w):
    ss = semanas(q)
    ver = lambda t: print(t.round(2).to_string(), "\n")
    print("\n1. Pesos: error al rehacer la división del INDEC con los pesos ajustados hasta diciembre de 2023, en % (máximo antes y después)")
    _, e = pesos(tabla, "202312")
    ver(pd.DataFrame({r: {"hasta 2023": x[x.index <= "202312"].abs().max(), "desde 2024": x[x.index > "202312"].abs().max()} for r, x in e.items()}))
    ver(pd.DataFrame(w) * 100)
    a, b = ss[:1], ss[-1:]
    print(f"2. Por región, semana del {b[0]} contra la del {a[0]}: con pesos de hoy, con los de 2016, solo códigos de barras y dos mitades de productos")
    viejo = {r: (p / tabla[r][list(CLASES)].dropna().iloc[-1]) for r, p in w.items()}
    viejo = {r: p / p.sum() for r, p in viejo.items()}
    v = variacion(q, "reg", a, b)
    mitad = lambda lugar, k: variacion(q, lugar, a, b, f"hash(pr) % 2 = {k}")
    ver(pd.DataFrame({"hoy": junta(v, w), "pesos 2016": junta(v, viejo), "solo ean": junta(variacion(q, "reg", a, b, "ean"), w),
                      "mitad 1": junta(mitad("reg", 0), w), "mitad 2": junta(mitad("reg", 1), w)}))
    print("3. Por jurisdicción: el total, las dos mitades, los productos y las cadenas")
    de_prov = lambda c: REGION.get(c, "Pampeana")
    p = variacion(q, "cod", a, b)
    t = pd.DataFrame({"total": junta(p, w, de_prov), "mitad 1": junta(mitad("cod", 0), w, de_prov), "mitad 2": junta(mitad("cod", 1), w, de_prov),
                      "productos": p.groupby("lugar").p.sum(), "cadenas": p.groupby("lugar").cadenas.max()}).sort_values("total")
    ver(t)
    ok = t[t.cadenas >= MIN_CADENAS]
    dif = (ok["mitad 1"] - ok["mitad 2"]).abs()
    print(f"   {len(ok)} jurisdicciones con {MIN_CADENAS} cadenas o más. Entre mitades: diferencia media {dif.mean():.2f} puntos, correlación "
          f"{ok['mitad 1'].corr(ok['mitad 2']):.2f}. Entre la primera y la última: {ok.total.max() - ok.total.min():.2f} puntos\n")
    print("4. Por clase y región, el mismo período")
    ver(np.expm1(v.pivot(index="c", columns="lugar", values="r")) * 100)
    # un mes contra el anterior solo se compara con el INDEC si los dos están casi enteros
    mes = lambda s: (s + datetime.timedelta(days=3)).strftime("%Y%m")
    meses = collections.Counter(mes(s) for s in ss)
    enteros = [m for m in sorted(meses) if meses[m] >= 4]
    print("5. Contra el INDEC: semanas por mes", dict(meses), "- meses enteros:", enteros)
    for m0, m1 in zip(enteros, enteros[1:]):
        if m1 not in tabla["GBA"].index:
            print("   falta el IPC de", m1)
            continue
        v = variacion(q, "reg", [s for s in ss if mes(s) == m0], [s for s in ss if mes(s) == m1])
        v["sepa"] = np.expm1(v.r) * 100
        v["indec"] = [(tabla[l].loc[m1, c] / tabla[l].loc[m0, c] - 1) * 100 for l, c in zip(v.lugar, v.c)]
        ver(v[["lugar", "c", "sepa", "indec"]])
        ver(pd.DataFrame({"sepa": junta(v, w), "indec": {r: (x.loc[m1, "01"] / x.loc[m0, "01"] - 1) * 100 for r, x in tabla.items()}}))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--captura", required=True)
    a.add_argument("--clases", action="store_true")
    a.add_argument("--medir", action="store_true")
    a = a.parse_args()
    if a.clases:
        categorias(a.captura)
    else:
        con, tab = prepara(a.captura), ipc()
        pes, _ = pesos(tab)
        indice(con, pes)
        if a.medir:
            medir(con, tab, pes)
