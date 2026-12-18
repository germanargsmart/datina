"""
Las asistencias de los goles de la Argentina en los Mundiales, desde 1966 (Deportes, 18 de diciembre de 2026, pedido del autor: "en goles
sería goles y asistencias, separados por filtros").

La base de resultados de Mart Jürisoo (scripts/futbol_seleccion.py) dice quién hizo cada gol, pero no quién dio el pase. La única fuente que
lo registra gol por gol, con un mismo criterio para todos los Mundiales desde 1966, son las fichas de partido de Sporting Life, con datos
de Opta (la misma serie de la que salen los totales que publica Opta: Messi 12, Maradona 8, Verón 5). Antes de 1966 no hay dato.

Este programa busca la ficha de cada partido por su fecha, lee sus goles y los une con los de datos/manual/futbol_mundiales_goles.csv,
partido por partido y en orden. Guarda datos/manual/futbol_mundiales_asistencias.csv: un renglón por gol, con su asistente o el motivo por el
que no lo tiene ("penal", "en contra" o "sin asistencia registrada") y la dirección de la ficha. Controles: todos los partidos desde 1966
tienen su ficha, la misma cantidad de goles que nuestra base, el mismo goleador en cada uno y los totales que publica Opta.

Los datos de Opta no tienen una licencia que permita redistribuirlos como propios: se citan con su enlace, como los de ESPN, Olympedia y la
RSSSF, y la tabla queda fuera de la API, los Dataset y llms.txt (TABLAS_SIN_LICENCIA_DATINA en 03).

Se corre una vez por Mundial. Uso: python scripts/futbol_asistencias.py --cache CARPETA   (lo bajado, fuera del repositorio)
"""
import argparse, collections, csv, datetime as dt, json, pathlib, re, time, unicodedata, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
SALIDA = MANUAL / "futbol_mundiales_asistencias.csv"
SITIO = "https://www.sportinglife.com/football"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Datina/1.0; estadisticas publicas de la Argentina)"}
DESDE = 1966
# Cómo nombra la ficha a algunos jugadores y cómo van en Datina (los goleadores, como en futbol_mundiales_goles.csv)
NOMBRES = {"Mario Alberto Kempes": "Mario Kempes", "Jorge Luis Burruchaga": "Jorge Burruchaga", "Alberto Mario González": "Alberto González",
           "Nico González": "Nicolás González", "José Antonio Chamot": "José Chamot"}
# Los que dieron una asistencia y no hicieron ningún gol en un Mundial: van con el nombre de la ficha
SOLO_ASISTENTES = {"Diego Milito", "Diego Simeone", "Fernando Redondo", "Jorge Olguín", "José Chamot", "Enrique Wolff", "Ezequiel Lavezzi", "Facundo Medina", "Gonzalo Montiel", "Héctor Enrique", "Jorge Solari",
                   "José Luis Cuciuffo", "José Manuel López", "Juan Pablo Sorín", "Juan Román Riquelme", "Juan Sebastián Verón", "Julio Olarticoechea",
                   "Nicolás Burdisso", "Nicolás Otamendi", "Omar Larrosa", "Oscar Ortiz", "Rodrigo De Paul", "Éver Banega"}
# Los totales que publica Opta (theanalyst.com/articles/world-cup-most-assists, 20 de julio de 2026): si no dan, algo se leyó mal
OPTA = {"Lionel Messi": 12, "Diego Maradona": 8, "Juan Sebastián Verón": 5}

simple = lambda s: re.sub(r"[^a-z ]", "", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("-", " ")).strip()


def pagina(url, archivo):
    """Los datos de una página de Sporting Life (van en un bloque de JSON), guardada en la carpeta de lo bajado."""
    if not archivo.exists():
        for intento in range(4):
            try:
                datos = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
                break
            except OSError as e:
                error = e
                time.sleep(2 + 3 * intento)
        else:
            raise RuntimeError(f"no se pudo bajar {url}: {error}")
        archivo.write_bytes(datos)
        time.sleep(.5)
    h = archivo.read_text(encoding="utf-8")
    return json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', h, re.S).group(1))["props"]["pageProps"]


def fichas_del_dia(o, res):
    """Los partidos de la Argentina en la lista de un día."""
    if isinstance(o, dict):
        if "match_reference" in o and "team_score_a" in o:
            equipos = [o[k]["team"]["name"] for k in ("team_score_a", "team_score_b")]
            if "Argentina" in equipos:
                res.add(o["match_reference"]["id"])
        for v in o.values():
            fichas_del_dia(v, res)
    elif isinstance(o, list):
        for v in o:
            fichas_del_dia(v, res)
    return res


def ficha(cache, fecha):
    for dias in (0, 1, -1):
        d = (dt.date.fromisoformat(fecha) + dt.timedelta(days=dias)).isoformat()
        ids = fichas_del_dia(pagina(f"{SITIO}/fixtures-results/{d}", cache / f"d_{d}.html"), set())
        if ids:
            assert len(ids) == 1, f"{fecha}: {len(ids)} partidos de la Argentina el mismo día"
            n = ids.pop()
            url = f"{SITIO}/live/{n}/argentina/commentary"
            return url, pagina(url, cache / f"p_{n}.html")
    raise SystemExit(f"{fecha}: no hay ficha del partido")


def goles(f):
    """Los goles de la Argentina en una ficha, en orden: (minuto, goleador, asistente, en contra, penal)."""
    m = f["match"]
    lado = "a" if m["team_score_a"]["team"]["name"] == "Argentina" else "b"
    res = []
    antes = 0
    for e in sorted(f["events"]["match_event"], key=lambda e: e["match_sequence"]):
        ev = e["event"]
        tipo = ev["event_type"]["event_type"]
        if tipo not in ("GOAL", "OWN_GOAL", "PENALTY_SCORED"):   # sin los anulados ni los penales de una definición
            continue
        ahora = e[f"team_score_{lado}"]["score"][0]["score"]
        c = ev["comment"]
        if ahora <= antes:   # el gol fue del rival
            continue
        antes = ahora
        a = re.search(r"Assisted by (.+?)(?: with an? .+?| following .+?)?\.(?:\s|$)", c)
        res.append({"minuto": re.sub(r"[^0-9+]", "", e.get("match_time") or ""), "quien": ((e.get("player") or {}).get("display_name")) or "",
                    "asistente": a.group(1).strip() if a else "", "contra": tipo == "OWN_GOAL", "penal": tipo == "PENALTY_SCORED", "texto": c})
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=pathlib.Path)
    ap.add_argument("--ver", action="store_true", help="muestra cada gol con el texto de la ficha")
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    lee = lambda n: list(csv.DictReader(open(MANUAL / n, encoding="utf-8")))
    partidos = [p for p in lee("futbol_seleccion_partidos.csv") if p["torneo"] == "Copa del Mundo" and int(p["anio"]) >= DESDE]
    propios = collections.defaultdict(list)
    for g in lee("futbol_mundiales_goles.csv"):
        propios[g["fecha"]].append(g)
    filas, problemas, sin_nombre = [], [], set()
    conocidos = {simple(g["goleador"]): g["goleador"] for gs in propios.values() for g in gs if g["goleador"]}
    nombre = lambda n: NOMBRES.get(n) or conocidos.get(simple(n)) or (n if n in SOLO_ASISTENTES else None)
    for p in partidos:
        url, f = ficha(a.cache, p["fecha"])
        gs, mios = goles(f), propios.get(p["fecha"], [])
        if len(gs) != len(mios) or len(mios) != int(p["goles_argentina"]):
            problemas.append(f"{p['fecha']} {p['rival']}: {len(gs)} goles en la ficha, {len(mios)} en la base y {p['goles_argentina']} en el resultado")
            continue
        for g, m in zip(gs, mios):
            if a.ver:
                print(p["fecha"], p["rival"], "|", m["goleador"] or "en contra", m["minuto"], "|", g["texto"])
            contra, penal = m["en_contra"] == "sí", m["penal"] == "sí"
            if contra != g["contra"] or penal != g["penal"] or (not contra and simple(m["goleador"]).split()[-1] not in simple(g["quien"])):
                problemas.append(f"{p['fecha']} {p['rival']}: {m['goleador']} {m['minuto']} (penal {m['penal']}, en contra {m['en_contra']}) no es «{g['texto']}»")
            quien = ""
            if g["asistente"] and not contra and not penal:
                quien = nombre(g["asistente"]) or g["asistente"]
                if not nombre(g["asistente"]):
                    sin_nombre.add(g["asistente"])
            filas.append({"anio": p["anio"], "fecha": p["fecha"], "rival": p["rival"], "goleador": m["goleador"], "minuto": m["minuto"], "asistente": quien,
                          "sin_asistente": "" if quien else "en contra" if contra else "penal" if penal else "sin asistencia registrada", "ficha": url})
    problemas += [f"{n} no está entre los goleadores: sumarlo a NOMBRES o a SOLO_ASISTENTES" for n in sorted(sin_nombre)]
    cuenta = collections.Counter(x["asistente"] for x in filas if x["asistente"])
    problemas += [f"{n}: {cuenta[n]} asistencias, y Opta publica {t}" for n, t in OPTA.items() if cuenta[n] != t]
    for x in problemas:
        print("PROBLEMA:", x)
    print(len(partidos), "partidos,", len(filas), "goles,", sum(cuenta.values()), "con asistente,", len(cuenta), "jugadores:", cuenta.most_common(12))
    if problemas:
        raise SystemExit(1)
    with open(SALIDA, "w", encoding="utf-8", newline="") as s:
        w = csv.DictWriter(s, list(filas[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(filas)


if __name__ == "__main__":
    main()
