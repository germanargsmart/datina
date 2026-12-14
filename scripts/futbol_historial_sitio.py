"""Los datos del historial entre clubes de Deportes (quinto PR de docs/roadmap/DEPORTES.md, 14 de diciembre de 2026).

Lee datos/manual/futbol_partidos_historia.csv (scripts/futbol_historial.py, los partidos de Primera desde 1891 de las páginas de la RSSSF)
y arma en sitio/datos/historial/ lo que baja la página, en archivos chicos para no bajar los 45.000 partidos de una vez:
- indice.json: los clubes (con su archivo, sus partidos y el primer y el último año), los clásicos y las series más jugadas con su
  paridad, las competencias y la fecha del último partido
- un archivo por club (boca-juniors.json...) con sus partidos: año de la temporada, fecha (vacía si la página no la da), rival, si fue local, goles a favor y en contra, resultado
  para el club (G, E o P), competencia y tipo (jugado, adjudicado, suspendido, sin_goles). El historial de dos clubes sale del
  archivo de uno de los dos

Decisiones del autor del 14 de diciembre de 2026: cuentan todos los partidos ("todos, con sus aclaratorias": la página dice cuántos son
de cada competencia), los adjudicados y los suspendidos que quedaron cuentan como quedaron (los goles, solo los de la cancha) y la
fusión de Atlanta y Argentinos Juniors de 1934 es de Argentinos (eso lo resuelve futbol_historial.py).

Debajo del selector van dos listas (decisión del autor del 14 de diciembre de 2026, "las dos listas"): los clásicos, con nombre
(CLASICOS), y las quince series más jugadas, que no son lo mismo (entre las más jugadas está Boca-Estudiantes y no están las de Rosario
ni La Plata). La paridad de una serie: la diferencia entre los partidos que ganó cada uno, como parte de los jugados. Cero es una serie
pareja.
"""
import collections
import csv
import json
import pathlib
import re
import unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "datos" / "manual" / "futbol_partidos_historia.csv"
COMPETENCIAS = ["liga", "liguilla", "promocion", "promocional", "copa_liga", "copa_1936"]
TIPOS = ["jugado", "adjudicado", "suspendido", "sin_goles"]
# Los clásicos, cada uno con los dos nombres de futbol_clubes.csv. Algunos se jugaron poco en Primera (Talleres-Belgrano): la página
# dice cuántos partidos son
CLASICOS = [("Boca Juniors", "River Plate"), ("Independiente", "Racing Club"), ("Rosario Central", "Newell's Old Boys"),
            ("Estudiantes de La Plata", "Gimnasia y Esgrima La Plata"), ("San Lorenzo", "Huracán"), ("Vélez Sarsfield", "Ferro Carril Oeste"),
            ("Banfield", "Lanús"), ("Atlanta", "Chacarita Juniors"), ("Colón", "Unión de Santa Fe"), ("Talleres de Córdoba", "Belgrano de Córdoba")]
SERIES = 15          # cuántas series van en el índice: las más jugadas
MINIMO_SERIE = 100   # y con al menos estos partidos


def archivo_de(club):
    s = unicodedata.normalize("NFKD", club).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def leer(origen=ORIGEN):
    with open(origen, encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    for x in filas:
        assert x["competencia"] in COMPETENCIAS, f"competencia desconocida: {x['competencia']}"
        assert x["tipo"] in TIPOS, f"tipo desconocido: {x['tipo']}"
        assert x["resultado"] in ("L", "E", "V"), f"resultado desconocido: {x['resultado']}"
        assert x["local"] != x["visitante"], f"un club contra sí mismo: {x}"
    return filas


def ordenados(filas):
    """Los partidos por año y fecha. Uno sin fecha (las semifinales del Clausura 2026 en la página de la RSSSF) va donde lo pone la página:
    después del último partido con fecha que lo precede en la misma página, no al comienzo del año"""
    ultima, clave = {}, []
    for i, x in enumerate(filas):
        if x["fecha"]:
            ultima[x["fuente"]] = x["fecha"]
        clave.append((int(x["anio"]), x["fecha"] or ultima.get(x["fuente"], ""), i))
    return [filas[k[2]] for k in sorted(clave)]


def series_todas(filas):
    """Cada par de clubes que se enfrentó en Primera, con lo que ganó cada uno, los empates y los goles (los de la cancha: un adjudicado
    sin jugar no tiene), para la tabla que se descarga. El primero de cada par, por orden alfabético"""
    pares = {}
    for x in filas:
        a, b = sorted((x["local"], x["visitante"]))
        p = pares.setdefault((a, b), {"club_a": a, "club_b": b, "partidos": 0, "ganados_a": 0, "empatados": 0, "ganados_b": 0,
                                      "goles_a": 0, "goles_b": 0, "desde": 9999, "hasta": 0})
        p["partidos"] += 1
        p["desde"], p["hasta"] = min(p["desde"], int(x["anio"])), max(p["hasta"], int(x["anio"]))
        ganador = x["local"] if x["resultado"] == "L" else x["visitante"] if x["resultado"] == "V" else None
        p["ganados_a" if ganador == a else "ganados_b" if ganador == b else "empatados"] += 1
        if x["goles_local"] != "":
            ga, gb = (int(x["goles_local"]), int(x["goles_visitante"])) if x["local"] == a else (int(x["goles_visitante"]), int(x["goles_local"]))
            p["goles_a"] += ga
            p["goles_b"] += gb
    return sorted(pares.values(), key=lambda p: (-p["partidos"], p["club_a"], p["club_b"]))


def duelo(indice, por_club, a, b):
    """Lo que dice la ficha de un par de clubes, desde el archivo del primero, como lo calcula la página (scripts/partes/deportes.js):
    los partidos, lo que ganó cada uno, los goles, quién va adelante y desde qué año, y la mayor ventaja de cada uno (los ganados por a
    menos los ganados por b, sumados partido a partido)"""
    nombres = [c["nombre"] for c in indice["clubes"]]
    arch = {c["nombre"]: c["archivo"] for c in indice["clubes"]}
    filas = [r for r in por_club[arch[a]] if r[2] == nombres.index(b)]
    s, saldo = 0, []
    for r in filas:
        s += 1 if r[6] == "G" else -1 if r[6] == "P" else 0
        saldo.append(s)
    signo = (s > 0) - (s < 0)
    desde_i = max((i for i, v in enumerate(saldo) if v * signo <= 0), default=-1) + 1 if signo else None
    i_max, i_min = max(range(len(saldo)), key=lambda i: (saldo[i], -i)), min(range(len(saldo)), key=lambda i: (saldo[i], i))
    return {"a": a, "b": b, "pj": len(filas), "ga": sum(r[6] == "G" for r in filas), "e": sum(r[6] == "E" for r in filas),
            "gb": sum(r[6] == "P" for r in filas), "fa": sum(r[4] or 0 for r in filas), "fb": sum(r[5] or 0 for r in filas),
            "desde": filas[0][0], "hasta": filas[-1][0], "adelante": a if signo > 0 else b if signo < 0 else None,
            "adelante_desde": filas[desde_i][0] if signo else None,
            "max_a": [max(saldo[i_max], 0), filas[i_max][0]], "max_b": [max(-saldo[i_min], 0), filas[i_min][0]]}


def calcular(filas):
    clubes = sorted({x["local"] for x in filas} | {x["visitante"] for x in filas})
    archivos = {c: archivo_de(c) for c in clubes}
    assert len(set(archivos.values())) == len(clubes), "dos clubes con el mismo nombre de archivo"
    idx = {c: i for i, c in enumerate(clubes)}
    por_club = collections.defaultdict(list)
    pares = collections.defaultdict(lambda: {"pj": 0, "ga": 0, "e": 0, "gb": 0, "desde": 9999})
    for x in ordenados(filas):
        anio, dia = int(x["anio"]), x["fecha"]
        gl = int(x["goles_local"]) if x["goles_local"] != "" else None
        gv = int(x["goles_visitante"]) if x["goles_visitante"] != "" else None
        comp, tipo = COMPETENCIAS.index(x["competencia"]), TIPOS.index(x["tipo"])
        for club, rival, local, gf, gc, gana in ((x["local"], x["visitante"], 1, gl, gv, "L"), (x["visitante"], x["local"], 0, gv, gl, "V")):
            res = "G" if x["resultado"] == gana else "E" if x["resultado"] == "E" else "P"
            por_club[club].append([anio, dia, idx[rival], local, gf, gc, res, comp, tipo])
        a, b = sorted((x["local"], x["visitante"]))
        p = pares[(a, b)]
        p["pj"] += 1
        p["desde"] = min(p["desde"], anio)
        ganador = x["local"] if x["resultado"] == "L" else x["visitante"] if x["resultado"] == "V" else None
        p["ga" if ganador == a else "gb" if ganador == b else "e"] += 1
    lista = [{"nombre": c, "archivo": archivos[c], "pj": len(por_club[c]), "desde": por_club[c][0][0], "hasta": por_club[c][-1][0]}
             for c in clubes]
    def serie(a, b):
        a, b = sorted((a, b))
        p = pares[(a, b)]
        return {"a": idx[a], "b": idx[b], "pj": p["pj"], "ga": p["ga"], "e": p["e"], "gb": p["gb"], "desde": p["desde"],
                "paridad": round(abs(p["ga"] - p["gb"]) / p["pj"], 4)}
    series = [serie(a, b) for (a, b), p in sorted(pares.items(), key=lambda kv: (-kv[1]["pj"], kv[0])) if p["pj"] >= MINIMO_SERIE][:SERIES]
    clasicos = []
    for a, b in CLASICOS:
        if a in idx and b in idx and tuple(sorted((a, b))) in pares:
            clasicos.append(serie(a, b))
        elif len(clubes) > 100:   # con el historial entero, cada clásico tiene partidos (la prueba usa unos pocos)
            raise SystemExit(f"el clásico {a}-{b} no tiene partidos: ¿cambió un nombre en futbol_clubes.csv?")
    fechas = [x["fecha"] for x in filas if x["fecha"]]
    indice = {"clubes": lista, "clasicos": clasicos, "series": series, "competencias": COMPETENCIAS, "tipos": TIPOS,
              "partidos": len(filas), "por_competencia": {c: sum(1 for x in filas if x["competencia"] == c) for c in COMPETENCIAS},
              "hasta": max(fechas) if fechas else "", "fuente": "https://www.rsssf.org/tablesa/argchamp.html"}
    return indice, {archivos[c]: por_club[c] for c in clubes}


def escribir(ruta, datos):
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")


def armar_json(destino, origen=ORIGEN):
    """Escribe destino/historial/ (indice.json y un archivo por club) y borra los archivos de clubes que ya no están."""
    indice, por_club = calcular(leer(origen))
    carpeta = destino / "historial"
    carpeta.mkdir(parents=True, exist_ok=True)
    for viejo in carpeta.glob("*.json"):
        if viejo.stem != "indice" and viejo.stem not in por_club:
            viejo.unlink()
    escribir(carpeta / "indice.json", indice)
    for nombre, partidos in por_club.items():
        escribir(carpeta / f"{nombre}.json", partidos)
    return f"historial entre clubes: {indice['partidos']} partidos de {len(por_club)} clubes en {carpeta.relative_to(destino.parent)}"


if __name__ == "__main__":
    print(armar_json(RAIZ / "sitio" / "datos"))
