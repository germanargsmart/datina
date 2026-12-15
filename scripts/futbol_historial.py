"""
Todos los partidos de Primera División del fútbol argentino masculino desde 1891, para el historial entre clubes (sección Deportes, quinto
PR del plan de docs/roadmap/DEPORTES.md, pedido del autor del 12 de diciembre de 2026: "paridad entre clubes en los enfrentamientos entre
ellos", "desde 1891, todo").
Fuente: las páginas de cada temporada de la RSSSF (https://www.rsssf.org/tablesa/arg1891.html y siguientes, enlazadas desde la lista de
campeones), de Osvaldo José Gorgazzi y otros autores. Permiten copiarlas citando a sus autores ("You are free to copy this document in whole
or part provided that proper acknowledgement is given to the author"). Cada partido lleva la página de donde sale.
Qué partidos entran: los de Primera de cada temporada, con la competencia de cada uno en su columna, para elegir después qué se cuenta:
  liga         el campeonato: los amateurs desde 1891 con los de las ligas disidentes, los profesionales, Metropolitanos y Nacionales,
               Apertura, Clausura, Inicial, Final y la Liga Profesional, con sus desempates y finales
  liguilla     las liguillas (para la Libertadores o para el descenso)
  promocion    las promociones y los reclasificatorios con equipos de la otra división
  promocional  los torneos promocionales de los años ochenta
  copa_liga    la Copa de la Liga, la Copa de la Superliga y la Copa Diego Maradona
  copa_1936    la Copa de Honor y la Copa de Oro de 1936
No entran las otras copas (Copa Argentina, copas de los años treinta y cuarenta), los regionales que clasificaban al Nacional, las otras
divisiones ni la Selección.
Los clubes: datos/manual/futbol_clubes.csv (los 173 de la tabla histórica de la RSSSF con el nombre que usa Datina, y los que llegaron
después) y datos/manual/futbol_clubes_nombres.csv (cada forma de escribirlos en las páginas, por núcleo y lugar, con años cuando el mismo
nombre fue de dos clubes). La continuidad de los clubes es la de la tabla histórica, que sigue la de la AFA (Villa Urquiza es General San
Martín, el Platense de la Asociación Argentina es Universal y los partidos de 1934 de la fusión de Atlanta y Argentinos Juniors son de
Argentinos, decisión del autor del 14 de diciembre de 2026).
Controles: los nombres sin club, la tabla histórica de la RSSSF hasta 2021 (argalltime.html, partidos jugados, ganados, empatados, perdidos
y goles de cada club, con liga, liguilla, promoción, promocional y las copas de 1936) y cada tabla de cada página, reproducida con sus partidos. Todavía no
cierran del todo: BASE_CONTROLES guarda lo que dan hoy y el programa frena sin escribir si algo da peor.
Uso: python scripts/futbol_historial.py --cache CARPETA (baja las páginas que falten, unos 4 MB, a una carpeta fuera del repositorio, con
4 segundos entre pedidos) y escribe datos/manual/futbol_partidos_historia.csv. Con --informe muestra lo que no cierra sin frenar.
"""
import argparse
import bisect
import collections
import csv
import datetime
import html
import re
import statistics
import sys
import time
import unicodedata
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
BASE = "https://www.rsssf.org/tablesa/"
UA = {"User-Agent": "Mozilla/5.0 (datina.com.ar, datos abiertos)"}
SALIDA = MANUAL / "futbol_partidos_historia.csv"
# Renglones que parecen partidos y no lo son (notas, encabezados, el resto de un suspendido), cada uno con su motivo
NOTAS = MANUAL / "futbol_historial_notas.csv"
CAMPOS = ["temporada", "anio", "competencia", "torneo", "fecha", "local", "visitante", "goles_local", "goles_visitante", "resultado", "tipo",
          "marcador_adjudicado", "fuente"]
NO_TEMPORADA = {"argchamp.html", "argcuphist.html", "argchamp-performances.html", "arghist.html", "argalltime.html", "argall.html",
                # 1892: la liga se disolvió y se jugaron partidos sin campeonato ("1892 no championship" en argchamp.html)
                "arg1892.html"}

# Encabezados de una página. Después del primer partido, uno de FIN (otra división, la Selección) termina la página. Uno de EXCLUYE empieza
# una parte que no entra (una copa, una promoción) y uno de INCLUYE, una que sí (un torneo de Primera). Al final, COPA: cualquier otra copa.
FIN = re.compile(r"(?i)2nd level|second level|third level|fourth level|fifth level|primera\s+b\s+nacional|primera\s+\"?b\"?\b|primera\s+\"?c\"?\b|nacional\s+b\b|\bb\s+nacional|"
                 r"primera divisi[oó]n [\"“”«»]?[bcd]\b|primera nacional|torneo argentino|"
                 r"torneo federal|national teams?\b|selecci[oó]n")
EXCLUYE = re.compile(r"(?i)copa argentina|friendl|amistos|\bu-?\d\d\b|sub-?\d\d|reserve|copa de la liga|copa diego|superliga cup|"
                     r"copa de la superliga|copa superliga|supercopa|super cup|trofeo de campeones|champions trophy|promoci[oó]n|promotion|"
                     r"copa de competencia|competencia jockey|copa ibarguren|copa escobar|adri[aá]n c\. escobar|copa brit[aá]nica|"
                     r"copa de oro|copa de honor|liguilla|reducido|pre-libertadores|pre-sudamericana|torneo regional|regional tournament|"
                     r"copa de la rep[uú]blica|copa est[ií]mulo|copa de verano|torneo de verano|summer|copa chevallier|copa newton|"
                     r"copa lipton|copa competencia|b nacional")
PARECE_PARTIDO = re.compile(r"\s\d{1,2}\s*[-:]\s*\d{1,2}(\s|$)|\[\d\]|\s(abd|awd|ann|n/p|void)\s")
COPA = re.compile(r"(?i)\bcup\b|\bcopa\b")
# Partes que no son el campeonato pero que la tabla histórica de la RSSSF cuenta como partidos de Primera (se miran antes que EXCLUYE).
# Cada partido lleva su competencia, y el autor elige cuáles entran en el historial.
OTRAS = [(re.compile(r"(?i)liguilla"), "liguilla"),
         (re.compile(r"(?i)promocional"), "promocional"),
         (re.compile(r"(?i)promoci[oó]n|promotion|relegation playoff|reclasificatorio"), "promocion"),
         (re.compile(r"(?i)copa de la liga|copa lpf|copa de (la )?superliga|diego armando maradona|copa diego"), "copa_liga")]
# Las dos páginas de las copas de 1936 que la AFA cuenta como título
PAGINAS_COPA = {"arg-hon36.html": "Copa de Honor 1936", "arg-oro36.html": "Copa de Oro 1936"}
INCLUYE = re.compile(r"(?i)championship|campeonato|torneo (apertura|clausura|inicial|final|de transici[oó]n)|apertura|clausura|metropolitano|"
                     r"nacional|liga profesional|\blpf\b|superliga argentina|primera divisi[oó]n|first division|first level|tournament|"
                     r"copa campeonato|domestic|^(asociaci[oó]n|federaci[oó]n|liga argentina)")


def bajar(cache):
    cache.mkdir(parents=True, exist_ok=True)
    def traer(nombre):
        f = cache / nombre
        if not f.exists():
            f.write_bytes(urllib.request.urlopen(urllib.request.Request(BASE + nombre, headers=UA), timeout=60).read())
            time.sleep(4)
        return f
    texto = traer("argchamp.html").read_bytes().decode("cp1252", errors="replace")
    paginas = sorted({h.split("#")[0] for h in re.findall(r'href="([^"]+)"', texto, re.I)
                      if re.match(r"arg[\w-]*\.html", h) and h.split("#")[0] not in NO_TEMPORADA})
    for p in paginas + ["argalltime.html"]:
        traer(p)
    return paginas


INDICE = "\x01"


def lineas(f):
    b = f.read_bytes()
    t = b.decode("utf-8") if b"charset=utf-8" in b[:3000].lower() else b.decode("cp1252", errors="replace")
    t = re.sub(r"(?is)<(script|style).*?</\1>", "", t)
    # Una línea con un enlace es del índice de la página (a otra parte o a otra página): no abre ni cierra una parte
    t = "\n".join(INDICE + l if re.search(r"(?i)<a\s+href", l) else l for l in t.split("\n"))
    t = re.sub(r"(?i)<br\s*/?>|</?(p|h[1-6]|div|tr|li|table|pre|dt|dd|ul|ol|center)\b[^>]*>", "\n", t)
    t = re.sub(r"(?i)</?(td|th)\b[^>]*>", "    ", t)
    t = html.unescape(re.sub(r"<[^>]+>", "", t)).replace("\t", "    ").replace("\xa0", " ").replace("–", "-").replace("—", "-")
    return t.splitlines()


def anio_de(pagina):
    m = re.match(r"arg(\d{4})", pagina)
    if m:
        return int(m[1])
    m = re.match(r"arg(\d\d)", pagina)
    if m:
        x = int(m[1])
        return 2000 + x if x < 10 else 1900 + x
    return 1900 + int(re.search(r"(\d\d)", pagina)[1])


# --- Los nombres de los clubes -------------------------------------------------------------------------------------------------------

ABREV = [(r"\bdep\b", "deportivo"), (r"\batl\b", "atletico"), (r"\bgral\b", "general"), (r"\bindep\b", "independiente"),
         (r"\bnob\b", "newells old boys"), (r"\bnewells ob\b", "newells old boys"), (r"\bsta\b", "santa"), (r"\bsgo\b", "santiago"),
         (r"\bc de\b", "club de"), (r"\bsp\b", "sportivo"), (r"\bargentinos j\b", "argentinos juniors"), (r"\bginmasia\b", "gimnasia"), (r"\btallares\b", "talleres"),
         (r"\btaalleres\b", "talleres"), (r"\bnewell s ob\b", "newells old boys"), (r"\bcom rivadavia\b", "comodoro rivadavia"), (r"\bcs y deportivo\b", ""), (r"\basociacion civil\b", ""), (r"\bafbc\b", ""), (r"\bcd\b", "")]
PREFIJOS = ["club atletico", "club social y deportivo", "club social y sportivo", "club deportivo", "club de", "club", "csyd", "csyb", "csys",
            "cayd", "cays", "acyd", "amsyd", "cad", "csd", "cs", "ca", "aa", "ac", "asociacion atletica", "asociacion mutual social y deportiva",
            "sociedad", "amd"]
SUFIJOS = ["athletic club", "football club", "futbol club", "fbc", "fc", "ac", "acc", "sc", "club"]
LUGAR = {"lp": "la plata", "lpg": "la plata", "la plata": "la plata", "ba": "buenos aires", "bue": "buenos aires", "bs as": "buenos aires",
         "buenos aires": "buenos aires", "bsas": "buenos aires", "capital": "buenos aires", "a": "avellaneda", "ave": "avellaneda",
         "avellaneda": "avellaneda", "cba": "cordoba", "cordoba": "cordoba", "c": "c", "sf": "santa fe", "santa fe": "santa fe", "sfn": "santa fe",
         "tuc": "tucuman", "sm de tucuman": "tucuman", "san miguel tucuman": "tucuman", "san miguel de tucuman": "tucuman", "tucuman": "tucuman", "sj": "san juan", "san juan": "san juan", "m": "mendoza", "mza": "mendoza",
         "mendoza": "mendoza", "j": "jujuy", "jujuy": "jujuy", "mdp": "mar del plata", "mar del plata": "mar del plata", "ldz": "lomas de zamora",
         "lomas de zamora": "lomas de zamora", "rde": "remedios de escalada", "re": "remedios de escalada",
         "remedios de escalada": "remedios de escalada", "r": "rosario", "ros": "rosario", "rosario": "rosario", "ctes": "corrientes",
         "corrientes": "corrientes", "rc": "rio cuarto", "rio cuarto": "rio cuarto", "rio iv": "rio cuarto", "gsm": "mendoza", "sm": "mendoza", "cr": "comodoro rivadavia",
         "comodoro rivadavia": "comodoro rivadavia", "iwh": "ingeniero white", "bahia blanca": "bahia blanca", "bb": "bahia blanca",
         "rn": "rio negro", "juj": "jujuy", "mis": "misiones", "c u": "concepcion del uruguay", "ta": "tres arroyos", "mdq": "mar del plata", "cnq": "corrientes", "uaq": "san juan", "er": "concepcion del uruguay",
         "mdz": "mendoza", "sfn": "santa fe", "ldz": "lomas de zamora", "cor": "cordoba", "vl": "vicente lopez", "vicente lopez": "vicente lopez",
         "sde": "santiago del estero", "santiago del estero": "santiago del estero", "santiago": "santiago del estero"}
NO_LUGAR = re.compile(r"^(\*+|aet|a e t|et|pen|pens|penalties|on pk|pk|asdet|after extra time|\d+-\d+ pen|\d+-\d+ on pk)$")


def base(n):
    n = unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode().lower()
    n = n.replace("&", " and ").replace("'", "").replace("`", "").replace("´", "").replace("’", "")
    n = re.sub(r"[.,]", " ", n)
    for a, b in ABREV:
        n = re.sub(a, b, " ".join(n.split()))
    return " ".join(n.split())


def nucleo_lugar(n):
    b = re.sub(r"\s+at\s+.*$", "", base(n))
    while True:
        m = re.search(r"\(([^)]*)\)\s*$", b)
        if m and NO_LUGAR.match(m[1].strip()):
            b = b[:m.start()].strip()
        else:
            break
    lugar = ""
    m = re.search(r"\(([^)]*)\)\s*$", b)
    if m:
        lugar, b = m[1].strip(), b[:m.start()].strip()
    else:
        ws = b.split()
        for k in (3, 2, 1):
            if len(ws) > k and " ".join(ws[-k:]) in LUGAR:
                lugar, b = " ".join(ws[-k:]), " ".join(ws[:-k])
                break
    lugar = LUGAR.get(lugar, lugar)
    cambio = True
    while cambio:
        cambio = False
        for p in PREFIJOS:
            if b.startswith(p + " "):
                b, cambio = b[len(p) + 1:], True
        for s in SUFIJOS:
            if b.endswith(" " + s):
                b, cambio = b[:-len(s) - 1], True
    return b, lugar


def leer_reglas():
    reglas = collections.defaultdict(list)
    for r in csv.DictReader(open(MANUAL / "futbol_clubes_nombres.csv", encoding="utf-8")):
        reglas[(r["nucleo"], r["lugar"])].append((int(r["desde"] or 0), int(r["hasta"] or 9999), r["club"]))
    return reglas


# Nombres que se leen distinto en una página. En 1913 la Asociación escribe "Club de Estudiantes" (el de Buenos Aires) y la
# Federación, "CA Estudiantes" (el de La Plata, que salió campeón, con su sede en la tabla). Las demás son erratas de la página,
# mirando la fecha entera (en 1934 Platense es el único club de esa fecha que no tiene partido)
NOMBRE_EN_PAGINA = {("arg13.html", "CA Estudiantes"): "Estudiantes de La Plata",
                    ("arg13.html", "Club Atlético Estudiantes"): "Estudiantes de La Plata",
                    ("arg34.html", "PlatenseBoca Juniors"): "Platense",
                    ("arg49.html", "Estudiantes de La Plata Banfield"): "Estudiantes de La Plata",
                    ("arg87.html", "Newell's Old Boys 0"): "Newell's Old Boys",
                    ("arg91.html", "San LorenzoO"): "San Lorenzo",
                    ("arg98.html", "Rosario"): "Rosario Central",
                    # Desde 2026 juega en Primera la Asociación Atlética Estudiantes, de Río Cuarto: la página la llama "AA Estudiantes",
                    # sin el lugar, y desde 1931 un "Estudiantes" solo es el de La Plata (los dos sumados daban 33 partidos en un Apertura de 16)
                    ("arg2026.html", "AA Estudiantes"): "Estudiantes de Río Cuarto",
                    ("arg2026.html", "Asociación Atlética Estudiantes"): "Estudiantes de Río Cuarto"}
# Lo que no se arregla acá: la página de la temporada en curso se completa de a poco (en la de 2026 faltan seis partidos de la fecha 7
# del Clausura, y por eso no dan sus tablas), y el desempate River 5-3 Boca del 11 de febrero de 1939 por el primer puesto de la primera
# rueda de 1937 queda en la liga de 1937, porque la tabla histórica de la AFA lo cuenta (sin él, Boca queda un partido más lejos)


def club_de(nombre, anio, reglas, pagina=""):
    if (pagina, nombre) in NOMBRE_EN_PAGINA:
        return NOMBRE_EN_PAGINA[(pagina, nombre)]
    nombre = re.sub(r"\s*\(\d{1,2} [A-Za-z]{3}\)\s*$", "", nombre)   # "Atlanta (18 Nov)": la fecha del partido
    if nombre.count("(") > nombre.count(")"):
        nombre += ")"   # "San Martín (Tucumán"
    c = club_de_1(nombre, anio, reglas)
    if not c and re.search(r"\)\s+\S", nombre):
        # "Ferro Carril Oeste (BA) Boca Juniors": la cancha pegada al nombre, con un solo espacio
        c = club_de_1(nombre[:nombre.index(")") + 1], anio, reglas)
    if c or "," not in nombre:
        return c
    ws = nombre.split(",")[0].split()
    for k in range(len(ws) - 1, 0, -1):
        c = club_de_1(" ".join(ws[:k]), anio, reglas)
        if c:
            return c
    return None


def club_de_1(nombre, anio, reglas):
    nu, lu = nucleo_lugar(nombre)
    for clave in ((nu, lu), (nu, "*")):
        c = {club for d, h, club in reglas.get(clave, []) if d <= anio <= h}
        if len(c) == 1:
            return c.pop()
        if len(c) > 1:
            return None
    return None


# --- Las páginas -----------------------------------------------------------------------------------------------------------------------

MARCA = r"~?(?:\d{1,2}|wp|lp|wo|lo|w|l|d)"
# Los penales de una definición van entre corchetes junto al resultado, pegados ("[3]0-0[1]", 1988/89) o con espacios
# ("[5] 1- 1  [3]", desde 2013): el partido es el empate, y los penales no son goles
PARTIDO = re.compile(r"^\s*(?P<a>[A-Za-zÀ-ÿ'\"][^\[\]]*?)\s+(?:\[\d+\]\s*)?(?P<ga>" + MARCA + r")\s*[:\-]\s*(?P<gb>" + MARCA + r")(?:\s*\[\d+\])?\s+(?P<b>[A-Za-zÀ-ÿ'\"][^\[\]]*?)"
                     r"(?:\s{2,}(?P<resto>[^\[]*?))?\s*(?:\[(?P<nota>.*?)\]?)?\s*$")
# Abandonado y adjudicado con el resultado del momento entre las dos marcas: "Independiente  wp 1:1 lp Racing Club"
PARTIDO_WP = re.compile(r"^\s*(?P<a>[A-Za-zÀ-ÿ'\"][^\[\]]*?)\s+(?P<ga>wp|lp)\s+(?P<sa>\d+)\s*[:\-]\s*(?P<sb>\d+)\s+(?P<gb>wp|lp)\s+"
                        r"(?P<b>[A-Za-zÀ-ÿ'\"][^\[\]]*?)(?:\s{2,}(?P<resto>[^\[]*?))?\s*(?:\[(?P<nota>.*?)\]?)?\s*$")
# Partidos sin resultado en la cancha: suspendido (abd), adjudicado (awd), anulado (ann) o no jugado (n/p), con su nota
ESPECIAL = re.compile(r"^\s*(?P<a>[A-Za-zÀ-ÿ'\"][^\[\]]*?)\s+(?P<clase>abd|awd|ann|n/p|ppd)\s+(?P<b>[A-Za-zÀ-ÿ'\"][^\[\]]*?)"
                      r"(?:\s{2,}(?P<resto>[^\[]*?))?\s*(?:\[(?P<nota>.*?)\]?)?\s*$")
ADJ = re.compile(r"(?i)awarded\s+(?P<ga>wp|lp|\d+)\s*[:\-]\s*(?P<gb>wp|lp|\d+)")
SUSP = re.compile(r"(?i)abandoned (?:at\s+)?(?P<ga>\d+)\s*[:\-]\s*(?P<gb>\d+)")
SIGUE = re.compile(r"(?i)continued|resumed|replayed|see |completed|to be|rescheduled|remaining")
CABEZA_FILA = re.compile(r"^\s*(?:(?P<pos>\d+)\s*\.?\s*)?(?P<club>[A-Za-zÀ-ÿ'\"][^\d|\[]*?)\s+(?P<nums>~?\d[\d\s:\-~]*)")


def fila(ln):
    """Una fila de tabla: club, PJ, G, E, P, GF y GC (o None). Entiende las tablas con columnas de local y visitante."""
    m = CABEZA_FILA.match(ln)
    if not m:
        return None
    n = [int(x) for x in re.findall(r"\d+", m["nums"])]
    if len(n) < 7 or n[1] + n[2] + n[3] != n[0]:
        return None
    if len(n) >= 13 and n[4] + n[7] == n[1] and n[5] + n[8] == n[2] and n[6] + n[9] == n[3]:
        gf, gc = n[10], n[11]
    else:
        gf, gc = n[4], n[5]
    return {"club": m["club"].strip(), "g": n[0], "w": n[1], "d": n[2], "l": n[3], "gf": gf, "gc": gc}


MESES = {m: i + 1 for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split())}
# Los meses con su nombre entero o abreviado ("Martino 53", un goleador, no es el 53 de marzo), el año, si lo dice ("[Jan 19, 1930]",
# "[Jan 6, Tue 1931]") y el día de la semana ("[Mar 16, Mon]")
MES = r"jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?"
FECHA = re.compile(r"(?i)\b(?:(?P<m1>" + MES + r")\.?\s+(?P<d1>\d{1,2})\b|(?P<d2>\d{1,2})\s+(?P<m2>" + MES + r")\b)(?:,?\s*(?P<y>1[89]\d\d|20[0-4]\d)\b)?(?:,?\s*(?P<dia_semana>mon|tue|wed|thu|fri|sat|sun)[a-z]*\b)?(?:,?\s*(?P<y2>1[89]\d\d|20[0-4]\d)\b)?")
SEMANA = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
# un renglón que termina con una fecha entre corchetes y no es un partido: "First Playoff [Jan 19, 1930]:"
# un encabezado de las eliminatorias ("Semi finals - Semifinales:"): si no trae su fecha, la de la ronda anterior ya no vale. En la página
# de 2026, las semifinales del Clausura no tienen línea de fecha y quedaban con el día de los cuartos (14 de diciembre de 2026)
RONDA = re.compile(r"(?i)^(?:semi[\s-]*finals?|quarter[\s-]*finals?|finals?|round of \d+|third[\s-]place)\b(?:\s*[-\u2013\u2014\u0096]\s*[^:]*)?:?\s*$")
CON_FECHA = re.compile(r"(?i)\[[^\]]*\b(?:" + MES + r")\b[^\]]*\]\s*:?\s*$")
VECINO = re.compile(r"(?i)^(round|fecha|first leg|second leg|playoff|replay|\[|group|zona|zone|grupo|phase|fase|quarter|semi|final\b|octavos|cuartos|table|tabla|no\.|#|-{3,}|note|nb\b|n\.b\.|champion|runner|teams|matchday)")
# "Round 1: 16 Aug" no es un partido
NO_EQUIPO = re.compile(r"(?i)^(round|fecha|jornada|matchday|jan|feb|mar|apr|abr|may|jun|jul|aug|ago|sep|set|oct|nov|dec|dic|total|xxx)$")
# Frases de notas, no de encabezados
NO_CABECERA = re.compile(r"(?i)won the|line-?ups|following|qualif|\bplayed\b|\bwere\b|\bwas\b")


def leer_pagina(f, anio):
    """Devuelve (título, partidos, tablas). Cada partido: dict con los dos nombres, los goles, el torneo, la fecha y la línea."""
    copa = PAGINAS_COPA.get(f.name, "")
    items, dentro, torneo, fecha, visto, seccion, comp = [], True, copa, "", False, copa, "copa_1936" if copa else "liga"
    tablas, tabla = [], []
    titulo = ""
    todas = lineas(f)
    for i, ln in enumerate(todas):
        indice = INDICE in ln
        ln = ln.replace(INDICE, "")
        # "3-2 aet  Boca Juniors", "1-0 aet PK 6-5  Unión (SF)": vale el resultado del alargue (los penales no son goles)
        ln = re.sub(r"(\d+\s*[-:]\s*\d+)\s+aet(?:\s+PK\s+\d+\s*-\s*\d+)?(?=\s)", r"\1", ln)
        # "1-2 awd 1-0  Boca Juniors": se jugó 1-2 y se dio 1-0 (quedan los goles de la cancha y el resultado del escritorio)
        aw = re.search(r"(\d+\s*-\s*\d+)\s+awd\s+(\d+)\s*-\s*(\d+)", ln)
        if aw:
            ln = ln[:aw.start()] + aw[1] + ln[aw.end():] + f" [awarded {aw[2]}-{aw[3]}]"
        s = ln.strip()
        if not s:
            continue
        if not titulo:
            titulo = s
        f_ = fila(ln)
        if f_:
            if dentro:
                tabla.append((i, f_, torneo))
            continue
        if tabla:
            tablas.append(tabla)
            tabla = []
        fm = FECHA.search(s) if (s.startswith("[") or re.match(r"(?i)(round|fecha|first leg|second leg|playoff|replay|matchday)", s)
                                 or (CON_FECHA.search(s) and not PARTIDO.match(s))) else None
        if fm and s.startswith("[") and fm.start() > 8:
            fm = None   # "[Tornaroli 34, Martino 53 / ...]": los goleadores, no una fecha
        if fm:
            mes = MESES[(fm["m1"] or fm["m2"]).lower()[:3]]
            dia = int(fm["d1"] or fm["d2"])
            fecha = (mes, dia, int(fm["y"] or fm["y2"]) if (fm["y"] or fm["y2"]) else None, SEMANA.index(fm["dia_semana"].lower()) if fm["dia_semana"] else None)
        elif RONDA.match(s):
            fecha = ""
        previa = next((todas[j] for j in range(i - 1, max(i - 4, -1), -1) if todas[j].strip()), "")
        if re.search(r"(?i)\bwrote:\s*$", previa) and (PARTIDO.match(ln) or ESPECIAL.match(ln)):
            continue
        en_linea = re.search(r"(?i)\b(?:won|lost) the points:\s*(.+)$", ln)
        if en_linea:   # "Later, Talleres (Cba.) lost the points: Talleres (Cba.) 0-2 River Plate."
            previa, ln = "points:", en_linea[1]
        if re.search(r"(?i)(awarded|points|stood|result|score)\s*:\s*$", previa) and (
                PARTIDO.match(ln) or PARTIDO_WP.match(ln) or ESPECIAL.match(ln)):
            # "Later, Vélez Sarsfield won the points:" / "Vélez Sarsfield 1-0 Boca Juniors.": una nota que repite un partido ya
            # cargado con el resultado que quedó. No es otro partido: corrige al de la fecha (partidos_de)
            m = PARTIDO.match(ln)
            if m and dentro and con_cifras(m["ga"], m["gb"]):
                items.append(dict(m.groupdict(), linea=i, torneo=torneo, fecha=fecha, clase="correccion", dentro=dentro, seccion=seccion,
                                  competencia=comp))
            continue
        m = PARTIDO_WP.match(ln)
        if m:
            visto = True
            d = dict(m.groupdict(), linea=i, torneo=torneo, fecha=fecha, clase="wp", dentro=dentro, seccion=seccion,
                     competencia=comp if dentro else "")
            items.append(d)
            continue
        m = PARTIDO.match(ln)
        if m and (re.search(r"\s(abd|awd|ann|n/p|ppd)(\s|$)", m["a"]) or NO_EQUIPO.match(m["a"].strip())):
            m = None   # "Racing Club  abd  Independiente  abandoned 0-2": es un partido especial, no un resultado
        if m:
            visto = True
            d = dict(m.groupdict(), linea=i, torneo=torneo, fecha=fecha, clase="", dentro=dentro, seccion=seccion, competencia=comp if dentro else "")
            nota = " ".join(x for x in (d["resto"], d["nota"]) if x)
            for sig in todas[i + 1:i + 5]:
                # la suspensión anotada abajo, después de los goleadores: "[Suspended in 43'; continued Mar 14, 1990]"
                sig = sig.replace(INDICE, "")
                if PARTIDO.match(sig) or ESPECIAL.match(sig) or PARTIDO_WP.match(sig):
                    break
                if sig.strip().startswith("[") and re.search(r"(?i)suspended|abandoned", sig):
                    nota += " " + sig.strip()
                    break
            anulado = re.search(r"(?i)\bannulled\b", nota)
            if anulado:
                if not re.search(r"(?i)replayed", nota):
                    continue
                # "abandoned 0:0 75m, annulled, replayed on Aug 15": si la revancha está en otra línea vale esa, si no esta
                d["sigue"] = "lejos"
            pts = re.search(r"(?i)([A-Za-zÀ-ÿ][\w .'()-]*?)\s+(won|lost) points", nota)
            if pts:
                d["puntos"] = (pts[1], pts[2].lower())   # "not continued, Tigre won points": el resultado es para Tigre
            a = ADJ.search(nota)
            if a:
                # lo que se jugó queda como goles, y lo que se dio en el escritorio como resultado
                d.update(campo=(d["ga"], d["gb"]), ga=a["ga"], gb=a["gb"], clase="awd")
            elif re.search(r"(?i)suspended|abandoned", nota) and not anulado:
                # el resultado del momento. "not continued" o "score stood": quedó así y cuenta (las tablas de los años veinte
                # lo cuentan). "continued on", "played again": vale la línea de después, esté donde esté en el torneo.
                # Sin nada de eso, vale la línea de después si está cerca (partidos_de)
                d["clase"] = "abd"
                d["sigue"] = ("firme" if re.search(r"(?i)not (continued|resumed|completed|replayed)|stood|stand", nota)
                              else "lejos" if re.search(r"(?i)continued|played again|replayed|resumed|remaining", nota) else "cerca")
            items.append(d)
            continue
        m = ESPECIAL.match(ln)
        if m:
            visto = True
            d = dict(m.groupdict(), linea=i, torneo=torneo, fecha=fecha, dentro=dentro, seccion=seccion, competencia=comp if dentro else "")
            nota = " ".join(x for x in (d["resto"], d["nota"]) if x)
            for sig in todas[i + 1:i + 5]:
                sig = sig.replace(INDICE, "")
                if PARTIDO.match(sig) or ESPECIAL.match(sig) or not sig.strip() or not sig[:1].isspace():
                    break
                nota += " " + sig.strip()
            a, s_ = ADJ.search(nota), SUSP.search(nota)
            if d["clase"] in ("ann", "ppd"):
                continue
            if a:
                d.update(ga=a["ga"], gb=a["gb"], clase="awd")
            elif d["clase"] == "abd" and s_ and not SIGUE.search(nota):
                d.update(ga=s_["ga"], gb=s_["gb"])
            else:
                continue
            items.append(d)
            continue
        if visto and re.match(r"(?i)argentina\s+\d{4}", s) and FIN.search(s):   # "Argentina 1997/98 Nacional B."
            break
        if re.search(r"(?i)\bfriendl", s) and s.endswith(":") and not PARECE_PARTIDO.search(s) and (visto or i > 3):
            dentro, seccion = False, s[:100]   # "Originally official matches but played friendly:": amistosos
            continue
        if indice or VECINO.match(s) or NO_CABECERA.search(s) or len(s) > 120 or s.endswith(".") or PARECE_PARTIDO.search(s) or s[0].islower():
            continue
        siguiente = todas[i + 1].replace(INDICE, "").strip() if i + 1 < len(todas) else ""
        if visto and (FIN.search(s) or (len(siguiente) <= 2 and FIN.search(s + " " + siguiente))):   # "1971 - PRIMERA" / "B"
            break
        if copa:
            continue
        otra = next((c for r, c in OTRAS if r.search(s)), None)
        if otra and (visto or i > 3):
            dentro, torneo, seccion, comp, fecha = True, s[:100], s[:100], otra, ""
        elif EXCLUYE.search(s) and (visto or i > 3):
            dentro, seccion = False, s[:100]
        elif INCLUYE.search(s):
            dentro, torneo, seccion, comp, fecha = True, s[:100], s[:100], "liga", ""
        elif COPA.search(s) and (visto or i > 3):
            dentro, seccion = False, s[:100]
    if tabla:
        tablas.append(tabla)
    return titulo, items, tablas


def marcador(ga, gb):
    ga, gb = ga.strip("~"), gb.strip("~")
    if ga.isdigit() and gb.isdigit():
        return int(ga), int(gb), "jugado"
    r = {("w", "l"): (1, 0), ("l", "w"): (0, 1), ("d", "d"): (0, 0), ("wp", "lp"): (1, 0), ("lp", "wp"): (0, 1), ("wo", "lo"): (1, 0),
         ("lo", "wo"): (0, 1)}.get((ga, gb))
    if r is None:
        return None
    return r[0], r[1], "adjudicado" if ga in ("wp", "lp", "wo", "lo") else "sin_goles"


def con_cifras(ga, gb):
    return ga.strip("~").isdigit() and gb.strip("~").isdigit()


def temporada_de(titulo, anio):
    m = re.search(r"(\d{4}/\d{2,4})", titulo)
    return m[1] if m else str(anio)


# Renglones que repiten un partido ya cargado en la misma página, cada uno con su motivo: se sacan después de leerla. Si uno deja de
# aparecer, el programa frena (main)
QUITAR = {("arg21.html", "1921-12-11", "Independiente", "Quilmes", 3, 0):
          "repite el Independiente-Quilmes de esa fecha que se dio a Independiente porque Quilmes se retiró (wp-lp, unas líneas más abajo): "
          "la tabla de 1921 sale justa sin este renglón"}
QUITADOS = set()


def repetidos(partidos):
    """Los partidos que aparecen más de una vez con la misma fecha, el mismo local y el mismo visitante."""
    g = collections.defaultdict(list)
    for x in partidos:
        if x["fecha"]:
            g[(x["fecha"], x["local"], x["visitante"])].append(x)
    return [v for v in g.values() if len(v) > 1]


def inflados(partidos):
    """Los clubes con muchos más partidos que el resto de su torneo: dos clubes con el mismo nombre leídos como uno solo. Solo en los
    torneos de liga (una mediana de diez partidos o más): en una liguilla o un torneo con eliminación, los que llegan a la final juegan más."""
    por = collections.defaultdict(collections.Counter)
    for x in partidos:
        por[(x["_pagina"], x["torneo"])].update((x["local"], x["visitante"]))
    malos = []
    for (p, t), c in por.items():
        med = statistics.median(c.values())
        malos += [(p, t, club, n, med) for club, n in c.items() if med >= 10 and n >= 1.6 * med and n - med >= 6]
    return malos


ANIO_TITULO = re.compile(r"(?<!\d)(18[89]\d|19\d\d|20[0-4]\d)(?!\d)")


def anio_inicial(torneo, temporada, anio, mes):
    """El año de la primera fecha de un torneo: el del título del torneo ("Apertura 2007", "Copa de la Liga Profesional 2020"), y si
    el título dice dos años ("2019/2020") o ninguno, el de la temporada (de julio a diciembre, el primero de los dos)."""
    r = re.search(r"(?<!\d)(18[89]\d|19\d\d|20[0-4]\d)\s*/\s*\d{2,4}", torneo)
    if r:
        return int(r[1]) if mes >= 7 else int(r[1]) + 1
    ys = [int(y) for y in ANIO_TITULO.findall(torneo) if anio - 1 <= int(y) <= anio]
    if ys:   # sin "Campeonato Libertadores de América 1980", que se jugó en 1979
        return ys[0]
    return anio - 1 if "/" in temporada and mes >= 7 else anio


def fecha_de(y, mes, dia):
    try:
        return datetime.date(y, mes, dia)
    except ValueError:
        return None


def poner_fechas(partidos):
    """El año de cada fecha de una página. Con el año escrito ("[Jan 19, 1930]"), ese. Si no, el de anio_inicial, y un año más si así
    la fecha queda más de un mes antes del comienzo del torneo: el 5 de enero de un campeonato que empezó en marzo es del año
    siguiente, y un postergado de julio de un Clausura que empezó en febrero, también. El comienzo del torneo es la más temprana de
    sus diez primeras fechas, o de su primer tercio si tiene menos de treinta (en las páginas van por fecha del torneo,
    y la primera puede ser un partido postergado)."""
    por_torneo = collections.defaultdict(list)
    for x in partidos:
        if x["_f"]:
            por_torneo[x["torneo"]].append(x)
    for xs in por_torneo.values():
        k = max(1, min(10, len(xs) // 3))   # en un torneo de pocos partidos, menos: la última puede ser la del año siguiente
        base = [fecha_de(x["_f"][4], x["_f"][0], x["_f"][1]) for x in xs[:k] if not x["_f"][2]]
        base = [d for d in base if d]
        inicio = min(base) if base else None
        for x in xs:
            mes, dia, explicito, semana, y = x["_f"]
            d = fecha_de(explicito or y, mes, dia)
            if d and not explicito and inicio and (inicio - d).days > 31:
                d = fecha_de(y + 1, mes, dia) or d
            if d and not explicito and semana is not None and d.weekday() != semana:
                # "[Dec 23, Wed]": si la página dice el día de la semana, vale el año (de los dos de al lado) en que cae ese día
                # sin salir del torneo: de un mes antes de su comienzo a quince meses después (si no, es una errata del día)
                otro = [o for o in (fecha_de(d.year - 1, mes, dia), fecha_de(d.year + 1, mes, dia)) if o and o.weekday() == semana
                        and (not inicio or -31 <= (o - inicio).days <= 450)]
                d = otro[0] if len(otro) == 1 else d
            x["fecha"] = d.isoformat() if d else ""
            x["_semana_mal"] = bool(d and semana is not None and d.weekday() != semana)


def partidos_de(cache, paginas, reglas, todos=False):
    """Los partidos de las partes que entran (con todos=True, también los de las que no, marcados con _dentro)."""
    partidos, sin_club, tablas_todas, correcciones = [], collections.Counter(), [], []
    for p in paginas:
        desde = len(partidos)
        anio = anio_de(p)
        titulo, items, tablas = leer_pagina(cache / p, anio)
        temporada = temporada_de(titulo, anio)
        for x in items:
            if not x["dentro"] and not todos:
                continue
            r = marcador(x["ga"], x["gb"])
            if r is None:
                continue
            gl, gv, tipo = r
            if x["clase"] == "wp":
                gl, gv, tipo = int(x["sa"]), int(x["sb"]), "adjudicado"
            elif x["clase"] == "awd":
                tipo = "adjudicado"
            elif x["clase"] == "abd":
                tipo = "suspendido"   # con x["sigue"]: firme, lejos o cerca (leer_pagina)
            a, b = x["a"].strip(), x["b"].strip()
            ca, cb = club_de(a, anio, reglas, p), club_de(b, anio, reglas, p)
            if x["clase"] == "correccion":
                if ca and cb:
                    correcciones.append((p, x["linea"], ca, cb, gl, gv))
                continue
            if not ca or not cb:
                for n, c in ((a, ca), (b, cb)):
                    if not c and x["dentro"]:
                        sin_club[(n, p)] += 1
                continue
            # los goles de los controles (los que cuentan las tablas de las páginas: el resultado del escritorio, si tiene cifras) y los
            # que se publican (solo los de la cancha, decisión del autor del 14 de diciembre de 2026)
            cgl, cgv = (gl, gv) if con_cifras(x["ga"], x["gb"]) or x["clase"] == "wp" else ("", "")
            pgl, pgv, adj = cgl, cgv, ""
            if x["clase"] == "awd":
                campo = x.get("campo")
                pgl, pgv = (int(campo[0].strip("~")), int(campo[1].strip("~"))) if campo and con_cifras(*campo) else ("", "")
                adj = f"{gl}-{gv}" if con_cifras(x["ga"], x["gb"]) else ""
            f_ = None
            if x["fecha"]:
                mes, dia, explicito, semana = x["fecha"]
                f_ = (mes, dia, explicito, semana, anio_inicial(x["torneo"], temporada, anio, mes))
            res = "L" if gl > gv else "V" if gl < gv else "E"
            if x.get("puntos"):
                cp = club_de(x["puntos"][0].strip(), anio, reglas)
                if cp in (ca, cb):
                    gana_local = (cp == ca) == (x["puntos"][1] == "won")
                    res, tipo = ("L" if gana_local else "V"), "adjudicado"
            if x["clase"] == "wp":
                res = "L" if x["ga"] == "wp" else "V"
            partidos.append({"temporada": temporada, "anio": anio, "torneo": x["torneo"], "fecha": "", "_f": f_, "local": ca, "visitante": cb,
                             "goles_local": pgl, "goles_visitante": pgv, "_cgl": cgl, "_cgv": cgv,
                             "resultado": res, "tipo": tipo, "marcador_adjudicado": adj, "fuente": BASE + p, "_linea": x["linea"], "_pagina": p,
                             "competencia": x["competencia"], "_dentro": x["dentro"], "_seccion": x["seccion"],
                             "_sigue": x.get("sigue", "cerca" if x["clase"] == "abd" else "")})
        poner_fechas(partidos[desde:])
        for t in tablas:
            tablas_todas.append((p, anio, t))
    # Un partido suspendido que se terminó o se volvió a jugar aparece dos veces con el mismo local y el mismo visitante
    # en el mismo torneo: vale la última (el resultado final), y la suspensión se descarta
    # (a menos de 40 líneas: en las páginas la continuación va en la misma fecha o en la siguiente)
    siguiente = {}
    for i in range(len(partidos) - 1, -1, -1):
        x = partidos[i]
        clave = (x["_pagina"], x["torneo"], x["local"], x["visitante"])
        if (x["_sigue"] in ("lejos", "cerca") and clave in siguiente
                and (x["_sigue"] == "lejos" or partidos[siguiente[clave]]["_linea"] - x["_linea"] < 40)):
            x["_reemplazado"] = True
        siguiente[clave] = i
    partidos = [x for x in partidos if not x.get("_reemplazado")]
    # Las notas que dicen con qué resultado quedó un partido ("won the points:", "awarded:"): vale ese, como adjudicado (el último de
    # esos clubes antes de la nota). Los goles de la cancha no cambian: el resultado del escritorio va en marcador_adjudicado
    for p, linea, ca, cb, gl, gv in correcciones:
        antes = [x for x in partidos if x["_pagina"] == p and x["local"] == ca and x["visitante"] == cb and x["_linea"] < linea]
        if antes and (antes[-1]["_cgl"], antes[-1]["_cgv"]) != (gl, gv):
            antes[-1].update(_cgl=gl, _cgv=gv, resultado="L" if gl > gv else "V" if gl < gv else "E", tipo="adjudicado",
                             marcador_adjudicado=f"{gl}-{gv}")
    QUITADOS.clear()
    for x in partidos:
        k = (x["_pagina"], x["fecha"], x["local"], x["visitante"], x["goles_local"], x["goles_visitante"])
        if k in QUITAR:
            x["_quitar"] = True
            QUITADOS.add(k)
    partidos = [x for x in partidos if not x.get("_quitar")]
    return partidos, sin_club, tablas_todas


# --- Controles ------------------------------------------------------------------------------------------------------------------------

def totales(partidos):
    t = collections.defaultdict(lambda: [0, 0, 0, 0, 0, 0])
    for x in partidos:
        for club, propio, ajeno, gana in ((x["local"], "_cgl", "_cgv", "L"), (x["visitante"], "_cgv", "_cgl", "V")):
            r = t[club]
            r[0] += 1
            r[1 if x["resultado"] == gana else 2 if x["resultado"] == "E" else 3] += 1
            if x["_cgl"] != "":
                r[4] += int(x[propio]); r[5] += int(x[ajeno])
    return t


# Lo que cuenta la tabla histórica de la RSSSF ("AFA First Division championship matches"): el campeonato, las liguillas, las promociones,
# los torneos promocionales y reclasificatorios y la Copa de Honor y la Copa de Oro de 1936 (la AFA las cuenta como campeonatos). No cuenta
# la Copa de la Liga (va en la tabla de copas). Medido club por club el 14 de diciembre de 2026: con 1936, los 18 clubes de ese año
# quedan más cerca en los seis números, y la suma de las diferencias de todos los clubes baja de 3.494 a 2.544
COMPETENCIAS_HISTORICA = {"liga", "liguilla", "promocional", "promocion", "copa_1936"}

# Lo que no cierra hoy (14 de diciembre de 2026), para frenar si algo empeora. Cuando se arregla algo, se ajustan estos números.
#  - tablas_que_dan: tablas de las páginas que salen justo de sus partidos (o de un tramo seguido de ellos), de 540. Las que no dan,
#    por clase: faltan o sobran partidos, el mismo partido con otro resultado (casi siempre un gol de diferencia entre la tabla y los
#    partidos de la misma página), nombres sin club, tablas de desempate o de promedios armadas con una parte de los partidos
#  - historica_dif: la suma, club por club, de las diferencias en los seis números de la tabla histórica hasta 2021 (partidos, ganados,
#    empatados, perdidos, goles a favor y en contra), sobre unos 84.000 partidos de club. Casi toda es de la época amateur
#  - semana_mal: partidos cuya fecha no cae en el día de la semana que dice la página ("[Mar 16, Mon]"), de unos 21.000 que lo dicen.
#    Son erratas del día de las páginas (en 1915, "[May 23, Thu]", que fue domingo, y en 1949, "[Aug 17, Sun]", que fue miércoles):
#    con el año mal puesto serían muchos más (con la regla de antes del 14 de diciembre de 2026, 2.068)
# dos_el_mismo_dia: un club con dos partidos con la misma fecha. Pasa cuando la página pone una sola fecha a una ronda entera con
# partidos postergados (el Clausura 2004, "[Feb 12]" en las rondas 2 y 3) y en la era amateur. Desde el 14 de diciembre de 2026
BASE_CONTROLES = {"tablas_que_dan": 412, "historica_dif": 2022, "semana_mal": 35, "dos_el_mismo_dia": 197}


def control_historico(partidos, competencias=COMPETENCIAS_HISTORICA):
    esperado = {r["club"]: [int(r[k]) for k in ("pj_2021", "g_2021", "e_2021", "p_2021", "gf_2021", "gc_2021")]
                for r in csv.DictReader(open(MANUAL / "futbol_clubes.csv", encoding="utf-8")) if r["pj_2021"]}
    calc = totales([x for x in partidos if x["anio"] <= 2021 and x["competencia"] in competencias])
    difs = []
    for c in sorted(set(esperado) | set(calc)):
        e, k = esperado.get(c, [0] * 6), calc.get(c, [0] * 6)
        if e != k:
            difs.append((c, e, k))
    return difs


COLUMNAS = ("g", "w", "d", "l", "gf", "gc")


def sumas(ps, idx):
    """G, W, D, L, GF y GC de cada club de idx en los partidos ps."""
    r = [[0] * 6 for _ in idx]
    for x in ps:
        for club, propio, ajeno, gana in ((x["local"], "_cgl", "_cgv", "L"),
                                          (x["visitante"], "_cgv", "_cgl", "V")):
            if club not in idx:
                continue
            f = r[idx[club]]
            f[0] += 1
            f[1 if x["resultado"] == gana else 2 if x["resultado"] == "E" else 3] += 1
            if x["_cgl"] != "":
                f[4] += int(x[propio]); f[5] += int(x[ajeno])
    return r


def tramo_exacto(ps, idx, objetivo):
    """¿Hay un tramo seguido de ps (en el orden de la página) que dé exactamente la tabla? Sirve para las tablas que dejan
    afuera un desempate o una final de la misma parte, y para las de una zona que juega contra otra."""
    total = sum(o[0] for o in objetivo)
    acum = [[0] * 6 for _ in idx]
    pref, apar = [[r[:] for r in acum]], [0]
    for x in ps:
        for club, propio, ajeno, gana in ((x["local"], "_cgl", "_cgv", "L"),
                                          (x["visitante"], "_cgv", "_cgl", "V")):
            if club not in idx:
                continue
            r = acum[idx[club]]
            r[0] += 1
            r[1 if x["resultado"] == gana else 2 if x["resultado"] == "E" else 3] += 1
            if x["_cgl"] != "":
                r[4] += int(x[propio]); r[5] += int(x[ajeno])
        pref.append([r[:] for r in acum])
        apar.append(apar[-1] + (x["local"] in idx) + (x["visitante"] in idx))
    for s in range(len(ps)):
        e = bisect.bisect_left(apar, apar[s] + total)
        if e < len(apar) and apar[e] == apar[s] + total and all(
                [pref[e][k][c] - pref[s][k][c] for c in range(6)] == objetivo[k] for k in range(len(objetivo))):
            return True
    return False


def control_tablas(partidos, tablas, reglas):
    """Cada tabla distinta de cada página contra los partidos leídos. Devuelve un contador por resultado y la lista de las que no dan:
    bien (la parte de la tabla da justo), tramo (un tramo seguido la da: la parte tiene además un desempate o una final),
    agregada (la suma de las partes del campeonato de la página), y si no da, por qué: nombres, resultados (los mismos partidos
    pero otro resultado), faltan, sobran o mezcla."""
    por_parte, por_pagina = collections.defaultdict(list), collections.defaultdict(list)
    for x in sorted(partidos, key=lambda x: (x["_pagina"], x["_linea"])):
        por_parte[(x["_pagina"], x["torneo"])].append(x)
        por_pagina[x["_pagina"]].append(x)
    cuenta, mal, vistas = collections.Counter(), [], set()
    for p, anio, t in tablas:
        clave = (p, tuple((f["club"], f["g"], f["gf"], f["gc"]) for _, f, _ in t))
        if clave in vistas:
            continue
        vistas.add(clave)
        equipos = [club_de(f["club"].strip(), anio, reglas, p) for _, f, _ in t]
        if None in equipos or len(set(equipos)) != len(equipos):
            cuenta["nombres"] += 1
            mal.append((p, t[0][0], "nombres", [f["club"].strip() for (_, f, _), e in zip(t, equipos) if e is None]))
            continue
        idx = {e: k for k, e in enumerate(equipos)}
        objetivo = [[f[k] for k in COLUMNAS] for _, f, _ in t]
        parte = [x for x in por_parte[(p, t[0][2])] if x["local"] in idx or x["visitante"] in idx]
        calc = sumas(parte, idx)
        if calc == objetivo:
            cuenta["bien"] += 1
            continue
        pagina = [x for x in por_pagina[p] if x["local"] in idx or x["visitante"] in idx]
        if tramo_exacto(pagina, idx, objetivo):
            cuenta["tramo"] += 1
            continue
        liga = [x for x in pagina if x["competencia"] == "liga"]
        if sumas(liga, idx) == objetivo:
            cuenta["agregada"] += 1
            continue
        dg = [o[0] - c[0] for o, c in zip(objetivo, calc)]
        clase = ("resultados" if not any(dg) else "faltan" if min(dg) >= 0 else "sobran" if max(dg) <= 0 else "mezcla")
        cuenta[clase] += 1
        detalle = [(e, o, c) for e, o, c in zip(equipos, objetivo, calc) if o != c]
        mal.append((p, t[0][0], clase, sum(dg), t[0][2][:40], detalle[:3]))
    return cuenta, mal


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    ap.add_argument("--informe", action="store_true")
    a = ap.parse_args()
    paginas = bajar(a.cache)
    reglas = leer_reglas()
    partidos, sin_club, tablas = partidos_de(a.cache, paginas, reglas)
    print(f"{len(partidos)} partidos de {len(paginas)} páginas, por competencia: "
          f"{dict(collections.Counter(x['competencia'] for x in partidos).most_common())}")
    problemas = []
    nombres = collections.Counter()
    for (n, p), c in sin_club.items():
        nombres[n] += c
    notas = {(r["pagina"], r["texto"]) for r in csv.DictReader(open(NOTAS, encoding="utf-8"))} if NOTAS.exists() else set()
    nuevos = sorted({(p, n) for (n, p) in sin_club} - notas)
    print(f"nombres sin club: {len(nombres)}, {len(nuevos)} fuera de {NOTAS.name}")
    for p, n in nuevos[:60 if a.informe else 15]:
        print(f"   {p}  {n!r}  [{nucleo_lugar(n)}]")
        problemas.append(f"un nombre sin club que no está en {NOTAS.name}: {n!r} en {p}")
    for p, n in sorted(notas - {(p, n) for (n, p) in sin_club}):
        if p in paginas:
            problemas.append(f"un renglón de {NOTAS.name} que ya no aparece: {n!r} en {p}")
    solos = [x for x in partidos if x["local"] == x["visitante"]]
    for x in solos:
        problemas.append(f"un club contra sí mismo: {x['local']} en {x['_pagina']}, línea {x['_linea']}")
    for v in repetidos(partidos):
        problemas.append(f"el mismo partido dos veces en la misma fecha: {v[0]['local']}-{v[0]['visitante']} el {v[0]['fecha']} "
                         f"en {v[0]['_pagina']}, líneas {[x['_linea'] for x in v]}")
    for p, t, club, n, med in inflados(partidos):
        problemas.append(f"un club con muchos más partidos que el resto de su torneo (¿dos clubes con el mismo nombre?): {club}, "
                         f"{n} partidos en {t} ({p}), la mediana es {med}")
    for k in QUITAR:
        if k[0] in paginas and k not in QUITADOS:
            problemas.append(f"un renglón de QUITAR que ya no aparece: {k}")
    semana_mal = [x for x in partidos if x.get("_semana_mal")]
    print(f"fechas que no caen en el día de la semana que dice la página: {len(semana_mal)} (línea de base {BASE_CONTROLES['semana_mal']})")
    if len(semana_mal) > BASE_CONTROLES["semana_mal"]:
        problemas.append(f"más fechas que no caen en su día de la semana que la línea de base: {len(semana_mal)}")
    mismo_dia = collections.Counter()
    for x in partidos:
        if x["fecha"]:
            mismo_dia[(x["fecha"], x["local"])] += 1
            mismo_dia[(x["fecha"], x["visitante"])] += 1
    dos = sorted(k for k, v in mismo_dia.items() if v > 1)
    print(f"clubes con dos partidos el mismo día: {len(dos)} (línea de base {BASE_CONTROLES['dos_el_mismo_dia']}), el último el {dos[-1][0] if dos else '-'}")
    if len(dos) > BASE_CONTROLES["dos_el_mismo_dia"]:
        problemas.append(f"más clubes con dos partidos el mismo día que la línea de base: {len(dos)}, el último {dos[-1]}")
    sin_partidos = [p for p in paginas if not any(x["_pagina"] == p for x in partidos)]
    for p in sin_partidos:
        problemas.append(f"una página sin partidos: {p}")
    difs = control_historico(partidos)
    dif_pj = sum(abs(k[0] - e[0]) for c, e, k in difs)
    dif_6 = sum(abs(a - b) for c, e, k in difs for a, b in zip(e, k))
    print(f"tabla histórica hasta 2021: {len(difs)} clubes con diferencias, {dif_pj} partidos jugados de diferencia sumando cada club, "
          f"{dif_6} sumando los seis números (línea de base {BASE_CONTROLES['historica_dif']})")
    for c, e, k in sorted(difs, key=lambda d: -abs(d[2][0] - d[1][0]))[:60 if a.informe else 15]:
        print(f"   {c:40} esperado {e}  calculado {k}  dif PJ {k[0] - e[0]}")
    if dif_6 > BASE_CONTROLES["historica_dif"]:
        problemas.append(f"más diferencia con la tabla histórica que la línea de base: {dif_6}")
    cuenta, mal = control_tablas(partidos, tablas, reglas)
    dan = cuenta["bien"] + cuenta["tramo"]
    print(f"tablas de las páginas: {dan} dan de {sum(cuenta.values())} (línea de base {BASE_CONTROLES['tablas_que_dan']}): {dict(cuenta)}")
    for x in mal[:400 if a.informe else 15]:
        print("   ", x)
    if dan < BASE_CONTROLES["tablas_que_dan"]:
        problemas.append(f"menos tablas que dan que la línea de base: {dan}")
    if a.informe:
        return
    if problemas:
        print("No se escribe la tabla:")
        for x in problemas:
            print("  -", x)
        sys.exit(1)
    partidos.sort(key=lambda x: (x["anio"], x["_pagina"], x["_linea"]))
    with open(SALIDA, "w", encoding="utf-8", newline="\n") as o:
        w = csv.DictWriter(o, fieldnames=CAMPOS, extrasaction="ignore", lineterminator="\n")
        w.writeheader()
        w.writerows(partidos)
    print(f"escrito {SALIDA}: {len(partidos)} partidos")


if __name__ == "__main__":
    main()
