"""
Los títulos de campeón de Primera División del fútbol argentino masculino, de 1891 a hoy, club por club (sección Deportes, tercer PR del
plan de docs/roadmap/DEPORTES.md, pedido del autor del 12 de diciembre de 2026: "fútbol argentino: histórico de títulos").
Fuentes:
  - RSSSF, "Argentina - List of Champions and Runners-Up", de Osvaldo José Gorgazzi y Héctor Villa Martínez
    (https://www.rsssf.org/tablesa/argchamp.html): cada torneo con su campeón, la asociación que lo organizó y el torneo. Permite copiarla
    citando a sus autores ("You are free to copy this document [...] provided that proper acknowledgement is given to the authors").
  - AFA, "Campeones de Primera División" (https://www.afa.com.ar/es/pages/campeones-de-primera-division): es el criterio de qué cuenta
    como título, verificado el 13 de diciembre de 2026 (DEPORTES.md, "Títulos por club"). Cuenta los campeones amateurs desde 1891, los de
    las ligas disidentes (Federación Argentina de Football, 1912 a 1914, y Asociación Amateurs de Football, 1919 a 1926), los de la Liga
    Argentina de Football, profesional y también disidente, de 1931 a 1934, la Copa de Honor y la Copa de Oro de 1936, los Nacionales de
    1967 a 1985 y, desde 2025, el campeón de la tabla anual. La Copa de la Liga Profesional, la Copa Argentina y el Trofeo de Campeones van
    en otra lista, "Copas Nacionales", y acá no cuentan.
Guarda datos/manual/futbol_titulos.csv, una fila por título: año, temporada, torneo, época (amateur o profesional), la liga disidente que lo
organizó (vacía si fue la asociación oficial), el campeón con su nombre corto, si cuenta para la AFA y de dónde sale.
Controles (si algo no cierra, el programa frena sin escribir):
  - RSSSF: 55 títulos amateurs y 144 profesionales, y cada club con lo que dicen sus listas de títulos amateurs y profesionales (su lista
    de todos los títulos no se controla: trae a Huracán dos veces)
  - AFA: el mismo campeón en cada año que RSSSF. La única diferencia aceptada es la de DIFERENCIAS: en 1891 RSSSF da el título compartido
    entre Saint Andrew's y Caledonians, y la AFA solo a Saint Andrew's
  - cada club con su nombre corto (NOMBRES para RSSSF, NOMBRES_AFA para la AFA) y cada torneo con su nombre en castellano (TORNEOS): uno
    nuevo frena hasta que se lo suma
  - cada año de 1891 a hoy con al menos un campeón, salvo 1892, cuando no hubo torneo
  - AGREGADOS (torneos que ya terminaron y las dos fuentes todavía no cargaron, cada uno con su fuente): si RSSSF ya lo trae, frena para que
    se lo saque de AGREGADOS
Uso: python scripts/futbol_titulos.py --cache CARPETA (guarda ahí las dos páginas, unos 130 KB, fuera del repositorio). Se corre después de
cada torneo, y después va python scripts/correr_02_con_fecha.py.
"""
import argparse
import collections
import csv
import html
import re
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
RSSSF = "https://www.rsssf.org/tablesa/argchamp.html"
AFA = "https://www.afa.com.ar/es/pages/campeones-de-primera-division"
UA = {"User-Agent": "Mozilla/5.0 (datina.com.ar, datos abiertos)"}
TOTALES_RSSSF = {"amateur": 55, "profesional": 144}

# Los clubes con el nombre con que se los conoce. Se unen los nombres de un mismo club (Racing Football Club y Racing Club, English High
# School y Alumni, que es el mismo equipo con otro nombre desde 1901, Quilmes Athletic y Quilmes Atlético, Estudiantes (La Plata) y
# Estudiantes de La Plata). No se unen clubes distintos: Belgrano Athletic (de Buenos Aires, de 1896) y Belgrano de Córdoba, Porteño y
# Estudiantil Porteño, Lomas Athletic y Lomas Academicals
NOMBRES = {
    "Saint Andrew's Athletic Club": "Saint Andrew's", "Caledonians Football Club": "Caledonians",
    "Lomas Athletic Club": "Lomas Athletic", "Lomas Academicals": "Lomas Academicals", "Belgrano Athletic Club": "Belgrano Athletic",
    "English High School Athletic Club": "Alumni", "Alumni Football Team": "Alumni", "Alumni Athletic Club": "Alumni",
    "Quilmes Athletic Club": "Quilmes", "Quilmes Atlético Club": "Quilmes", "Club Atlético Porteño": "Porteño",
    "Racing Football Club": "Racing Club", "Racing Club": "Racing Club",
    "Club Estudiantes (La Plata)": "Estudiantes de La Plata", "Club Estudiantes de La Plata": "Estudiantes de La Plata",
    "Club Atlético Boca Juniors": "Boca Juniors", "Club Atlético River Plate": "River Plate", "Club Atlético Huracán": "Huracán",
    "Club Atlético Independiente": "Independiente", "Club Atlético San Lorenzo de Almagro": "San Lorenzo",
    "Club de Gimnasia y Esgrima (La Plata)": "Gimnasia y Esgrima La Plata", "Club Atlético Estudiantil Porteño": "Estudiantil Porteño",
    "Club Sportivo Barracas": "Sportivo Barracas", "Club Sportivo Dock Sud": "Dock Sud", "Club Atlético Vélez Sarsfield": "Vélez Sarsfield",
    "Club Atlético Chacarita Juniors": "Chacarita Juniors", "Club Atlético Rosario Central": "Rosario Central",
    "Club Atlético Newell's Old Boys": "Newell's Old Boys", "Club Ferro Carril Oeste": "Ferro Carril Oeste",
    "Asociación Atlética Argentinos Juniors": "Argentinos Juniors", "Club Atlético Lanús": "Lanús", "Club Atlético Banfield": "Banfield",
    "Arsenal Fútbol Club": "Arsenal", "Club Atlético Platense": "Platense", "Club Atlético Belgrano": "Belgrano de Córdoba",
}
NOMBRES_AFA = {
    "Saint Andrew's": "Saint Andrew's", "Lomas Athletic": "Lomas Athletic", "Lomas Academy": "Lomas Academicals",
    "Belgrano Athletic": "Belgrano Athletic", "English High School": "Alumni", "Alumni": "Alumni", "Quilmes": "Quilmes",
    "Porteño": "Porteño", "Racing Club": "Racing Club", "Racing": "Racing Club", "Estudiantes de La Plata": "Estudiantes de La Plata",
    "Estudiantes (LP)": "Estudiantes de La Plata", "Estudiantes LP": "Estudiantes de La Plata", "Estudiantes": "Estudiantes de La Plata",
    "Boca Juniors": "Boca Juniors", "Boca": "Boca Juniors", "River Plate": "River Plate", "Huracán": "Huracán",
    "Independiente": "Independiente", "San Lorenzo de Almagro": "San Lorenzo", "Gimnasia y Esgrima La Plata": "Gimnasia y Esgrima La Plata",
    "Estudiantil Porteño": "Estudiantil Porteño", "Sportivo Barracas": "Sportivo Barracas", "Dock Sud": "Dock Sud",
    "Vélez Sarsfield": "Vélez Sarsfield", "Vélez Sársfield": "Vélez Sarsfield", "Chacarita Juniors": "Chacarita Juniors",
    "Rosario Central": "Rosario Central", "Newell´s Old Boys": "Newell's Old Boys", "Newells Old Boys": "Newell's Old Boys",
    "Newell's Old Boys": "Newell's Old Boys", "Ferro Carril Oeste": "Ferro Carril Oeste", "Argentinos Juniors": "Argentinos Juniors",
    "Lanús": "Lanús", "Bánfield": "Banfield", "Banfield": "Banfield", "Arsenal F.C.": "Arsenal", "Arsenal": "Arsenal",
    "Platense": "Platense", "Belgrano (Córdoba)": "Belgrano de Córdoba",
}
# los torneos en castellano. "Campeonato" de 2012/13 es la final entre los campeones del Inicial y del Final (TORNEO_2013)
TORNEOS = {
    "Championship": "Campeonato", "Campeonato": "Campeonato", "Campeonato Estímulo": "Campeonato Estímulo", "Copa de Honor": "Copa de Honor",
    "Copa de Oro": "Copa de Oro", "Campeonato Metropolitano": "Campeonato Metropolitano", "Campeonato Nacional": "Campeonato Nacional",
    "Torneo Apertura": "Torneo Apertura", "Torneo Clausura": "Torneo Clausura", "Torneo Inicial": "Torneo Inicial",
    "Torneo Final": "Torneo Final", "Toneo Final": "Torneo Final", "Anual LPF": "Campeón de Liga (tabla anual)",
}
TORNEO_2013 = "Campeonato de Primera División (final entre el Inicial y el Final)"
# la asociación que organizó cada torneo, si no fue la oficial ("Asociación" o vacío en RSSSF)
DISIDENTES = {"Federación": "Federación Argentina de Football", "Amateurs": "Asociación Amateurs de Football",
              "Liga": "Liga Argentina de Football"}
# la única diferencia aceptada entre RSSSF y la AFA: (año, campeón) que RSSSF cuenta y la AFA no
DIFERENCIAS = {(1891, "Caledonians"): "RSSSF da el título de 1891 compartido con Saint Andrew's; la AFA lo da solo a Saint Andrew's"}
# torneos terminados que las dos fuentes todavía no cargaron, con su fuente (RSSSF se actualizó el 12 de noviembre de 2026 y la AFA no
# tiene fecha de actualización)
AGREGADOS = [
    {"anio": 2026, "temporada": "2026", "torneo": "Torneo Clausura", "campeon": "River Plate",
     "fuente": "Liga Profesional de Fútbol, 12 de diciembre de 2026 (ligaprofesional.ar/notas/primera/2026/12/12/todos-los-festejos-y-datos-millonarios)"},
]
CAMPOS = ["anio", "temporada", "torneo", "era", "liga_disidente", "campeon", "cuenta_afa", "fuente"]


def bajar(url, archivo, cache):
    destino = Path(cache) / archivo
    if not destino.exists():
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            destino.write_bytes(r.read())
        time.sleep(3)
    return destino.read_bytes()


def anio_de(temporada, torneo):
    """El año en que terminó el torneo: en las temporadas de dos años ("1991/92"), el Apertura y el Inicial se juegan en el primero"""
    m = re.fullmatch(r"(\d{4})(?:/(\d{2}))?", temporada)
    assert m, f"RSSSF: temporada que no se entiende: {temporada!r}"
    a = int(m.group(1))
    return a if not m.group(2) or torneo in ("Torneo Apertura", "Torneo Inicial") else a + 1


def prefijo(texto, opciones, que):
    """La opción más larga con la que empieza el texto (los nombres de RSSSF van en columnas, a veces sin dos espacios entre ellas)"""
    hay = [o for o in opciones if texto.startswith(o) and (len(texto) == len(o) or texto[len(o)] == " ")]
    assert hay, f"RSSSF: {que} que no está en el programa: {texto[:60]!r}"
    return max(hay, key=len)


def leer_rsssf(crudo):
    texto = crudo.decode("windows-1252")
    # las notas van en cursiva y pueden ocupar varias líneas: se sacan antes de leer las filas
    texto = re.sub(r"<i>.*?</i>", "", texto, flags=re.S)
    i_ama, i_pro = texto.index("Argentine Amateur First Division Champions"), texto.index("Argentine Professional First Division Champions")
    i_cama, i_cpro = texto.index("Number of Amateur Titles"), texto.index("Number of Professional Titles")
    i_tot = texto.index("Number of Titles overall")
    limpio = lambda s: html.unescape(re.sub(r"<[^>]+>", "", s))
    total_ama = int(re.search(r"Number of Amateur Titles 1891-1934 \((\d+)\)", limpio(texto[i_cama:i_cama + 80])).group(1))
    total_pro = int(re.search(r"Number of Professional Titles since 1931 \((\d+)\)", limpio(texto[i_cpro:i_cpro + 80])).group(1))
    assert {"amateur": total_ama, "profesional": total_pro} == TOTALES_RSSSF, f"RSSSF: cambiaron los totales ({total_ama} y {total_pro})"
    filas = []
    for era, bloque in (("amateur", texto[i_ama:i_cama]), ("profesional", texto[i_pro:i_cpro])):
        for linea in limpio(bloque).split("\n")[1:]:
            linea = linea.rstrip()
            if not linea.strip() or linea.startswith(("Season", "Argentine")) or "First Division Champions" in linea:
                continue
            m = re.match(r"(\d{4}(?:/\d{2})?)\s+(.*)$", linea)
            if not m:
                # la línea de abajo de una fila con dos campeones (1891, compartido)
                nombre = linea.strip()
                assert nombre in NOMBRES and filas and filas[-1]["era"] == era, f"RSSSF: línea que no se entiende: {linea!r}"
                filas.append({**filas[-1], "campeon": NOMBRES[nombre], "compartido": True})
                filas[-2]["compartido"] = True
                continue
            temporada, resto = m.groups()
            if resto.strip() == "no championship":
                continue
            cuerpo = resto.split(" ", 1)[0]
            liga = DISIDENTES.get(cuerpo, "")
            if cuerpo in DISIDENTES or cuerpo == "Asociación":
                resto = resto[len(cuerpo):]
            resto = resto.lstrip()
            torneo = prefijo(resto, TORNEOS, "torneo")
            resto = resto[len(torneo):].lstrip()
            campeon = prefijo(resto, NOMBRES, "campeón")
            t = TORNEOS[torneo]
            if temporada == "2012/13" and t == "Campeonato":
                t = TORNEO_2013
            filas.append({"anio": anio_de(temporada, t), "temporada": temporada, "torneo": t, "era": era, "liga_disidente": liga,
                          "campeon": NOMBRES[campeon], "compartido": False})
    # las listas de títulos de RSSSF por club, amateurs y profesionales, para el control
    listas = {}
    for era, bloque in (("amateur", texto[i_cama:i_pro]), ("profesional", texto[i_cpro:i_tot])):
        cuenta, n = collections.Counter(), None
        for linea in limpio(bloque).split("\n")[1:]:
            linea = re.sub(r"\[.*?\]", "", linea).strip()
            if not linea or linea.startswith(("Number of", "Argentine")):
                continue
            m = re.match(r"(\d+)\s+(.*)$", linea)
            if m:
                n, linea = int(m.group(1)), m.group(2).strip()
            assert linea in NOMBRES and n, f"RSSSF: club de la lista de títulos que no está en el programa: {linea!r}"
            cuenta[NOMBRES[linea]] += n
        listas[era] = cuenta
    return filas, listas


def leer_afa(crudo):
    """Las filas de la tabla "Primera División" de la AFA, hasta "Copas Nacionales" (la tabla que empieza con "Copa | Ganador")"""
    texto = crudo.decode("utf-8")
    filas = []
    for tr in re.findall(r"<tr>(.*?)</tr>", texto, re.S):
        celdas = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", c))).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S)]
        if celdas == ["Copa", "Ganador"]:
            break
        if len(celdas) != 2 or celdas[0] == "Temporada" or celdas[1] == "(No hubo torneo)":
            continue
        temporada, campeon = celdas
        assert campeon in NOMBRES_AFA, f"AFA: club que no está en el programa: {campeon!r} ({temporada})"
        dos = re.search(r"(\d{4})\s*/\s*\d{2,4}", temporada)
        if re.search(r"Apertura|Inicial|Torno Inicial", temporada):
            anio = int(re.search(r"\d{4}", temporada).group())
        elif dos:
            anio = int(dos.group(1)) + 1
        else:
            anio = int(re.search(r"\d{4}", temporada).group())
        filas.append((anio, NOMBRES_AFA[campeon], temporada))
    assert filas and filas[0][:2] == (1891, "Saint Andrew's"), "AFA: la tabla de campeones cambió de forma"
    return filas


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    ap.add_argument("--cache", required=True, help="carpeta para las dos páginas, fuera del repositorio")
    cache = Path(ap.parse_args().cache)
    cache.mkdir(parents=True, exist_ok=True)
    filas, listas = leer_rsssf(bajar(RSSSF, "rsssf_argchamp.html", cache))
    afa = leer_afa(bajar(AFA, "afa_campeones.html", cache))

    # RSSSF: los totales y cada club como en sus listas (el título compartido de 1891 cuenta para los dos)
    for era in ("amateur", "profesional"):
        propio = collections.Counter(f["campeon"] for f in filas if f["era"] == era)
        nom = {"amateur": "amateurs", "profesional": "profesionales"}[era]
        assert sum(propio.values()) == TOTALES_RSSSF[era], f"RSSSF: {sum(propio.values())} títulos {nom} en la tabla y no {TOTALES_RSSSF[era]}"
        assert propio == listas[era], f"RSSSF: la tabla y la lista de títulos {nom} no dan lo mismo: {(propio - listas[era]) or (listas[era] - propio)}"
    # las ligas disidentes: 3 de la Federación, 8 de la Asociación Amateurs y 4 de la Liga Argentina
    dis = collections.Counter(f["liga_disidente"] for f in filas if f["liga_disidente"])
    assert dis == {"Federación Argentina de Football": 3, "Asociación Amateurs de Football": 8, "Liga Argentina de Football": 4}, f"RSSSF: {dis}"
    assert all(f["era"] == "profesional" for f in filas if f["liga_disidente"] == "Liga Argentina de Football")

    # AGREGADOS: que RSSSF todavía no los tenga
    for a in AGREGADOS:
        assert a["torneo"] in TORNEOS.values() and a["campeon"] in NOMBRES.values(), f"AGREGADOS: {a}"
        assert not any(f["anio"] == a["anio"] and f["torneo"] == a["torneo"] for f in filas), \
            f"RSSSF ya trae el {a['torneo']} {a['anio']}: hay que sacarlo de AGREGADOS en scripts/futbol_titulos.py"

    # la AFA: el mismo campeón en cada año, salvo DIFERENCIAS. Lo de AGREGADOS puede estar ya en la AFA y no en RSSSF
    clave = collections.Counter((f["anio"], f["campeon"]) for f in filas if (f["anio"], f["campeon"]) not in DIFERENCIAS)
    de_afa = collections.Counter((a, c) for a, c, _ in afa)
    agregados = collections.Counter((a["anio"], a["campeon"]) for a in AGREGADOS)
    falta_afa, sobra_afa = clave - de_afa, de_afa - clave
    assert not falta_afa and not (sobra_afa - agregados), f"RSSSF y la AFA no dan lo mismo. Solo en RSSSF: {dict(falta_afa)}. Solo en la AFA: {dict(sobra_afa - agregados)}"
    assert all(k in clave or k[0] in {a for a, _ in DIFERENCIAS} for k in DIFERENCIAS) and all(k in {(f["anio"], f["campeon"]) for f in filas} for k in DIFERENCIAS)

    salida = []
    for f in filas:
        nota = DIFERENCIAS.get((f["anio"], f["campeon"]))
        salida.append({**{k: f[k] for k in ("anio", "temporada", "torneo", "era", "liga_disidente", "campeon")},
                       "cuenta_afa": "no" if nota else "sí", "fuente": "RSSSF (la AFA no lo cuenta)" if nota else "RSSSF y AFA"})
    for a in AGREGADOS:
        salida.append({"anio": a["anio"], "temporada": a["temporada"], "torneo": a["torneo"], "era": "profesional", "liga_disidente": "",
                       "campeon": a["campeon"], "cuenta_afa": "sí", "fuente": a["fuente"]})
    # cada año con al menos un campeón, salvo 1892
    anios = {f["anio"] for f in salida}
    faltan = [a for a in range(1891, max(anios) + 1) if a not in anios]
    assert faltan == [1892], f"años sin campeón: {faltan}"

    destino = MANUAL / "futbol_titulos.csv"
    with destino.open("w", encoding="utf-8", newline="\n") as fh:
        w = csv.DictWriter(fh, fieldnames=CAMPOS, lineterminator="\n")
        w.writeheader()
        w.writerows(salida)
    cuentan = collections.Counter(f["campeon"] for f in salida if f["cuenta_afa"] == "sí")
    print(f"{destino.relative_to(RAIZ)}: {len(salida)} filas, {sum(cuentan.values())} títulos para la AFA, {len(cuentan)} clubes")
    for c, n in cuentan.most_common(8):
        print(f"  {n:3d} {c}")


if __name__ == "__main__":
    main()
