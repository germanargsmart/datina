"""
Los partidos y los goles de la Liga Profesional de Fútbol (Primera División masculina) de la temporada en curso y de la anterior, de la API de
ESPN, para el capítulo "La temporada" de deportes.html (cuarto PR del plan de docs/roadmap/DEPORTES.md, "fecha a fecha": decisión del autor del 12
de diciembre de 2026, la API de ESPN, sin clave).

Fuente: la API pública y sin documentar de ESPN (site.api.espn.com, liga "arg.1"). No publica licencia: las tablas que salen de acá van en
TABLAS_SIN_LICENCIA_DATINA de 03 y quedan fuera de la API, de los Dataset y de llms.txt. Un pedido por año trae todos sus partidos
(scoreboard?dates=AAAA&limit=1000), con el resultado, la fase de cada torneo, la zona y los goles con su autor. La API no dice el número de
fecha: el sitio cuenta los partidos jugados por cada equipo.

Lo llama 01_descargar.py (función de SOLO_FUNCIONES, "futbol_lpf_partidos.csv"): la actualización de los días 5, 15 y 23 lo baja con todo lo
demás, y a mano, `python scripts/01_descargar.py --solo futbol_lpf_partidos.csv`. Escribe en datos/crudo/ tres tablas reducidas (los JSON de
ESPN pesan unos 5 MB por año):
  - futbol_lpf_partidos.csv: una fila por partido, jugado o no, con el resultado, los penales de una definición y quién pasó de ronda.
  - futbol_lpf_goles.csv: una fila por gol de los partidos jugados, sin los penales de las definiciones, para el equipo al que se le cuenta
    (un gol en contra va para el rival, como en el resultado).
  - futbol_lpf_zonas.csv (14 de diciembre de 2026): la zona de cada club en cada torneo, de la tabla de posiciones de ESPN. La zona de cada
    partido no alcanza: ESPN les pone una de las dos a los interzonales, y en el Clausura 2026 contar la de sus partidos daba 16 clubes en
    una zona y 14 en la otra.
Controles (si algo no cierra, frena sin escribir y quedan los archivos anteriores, como con cualquier fuente que falla):
  - cada torneo y fase conocidos (TORNEOS), cada club con su nombre (NOMBRES: el mismo que en futbol_titulos.csv cuando el club tiene
    títulos) y cada partido terminado con un estado conocido (TERMINADOS). Uno nuevo frena hasta que se lo suma
  - los goles de cada partido jugado suman su resultado
  - la tabla de cada torneo que se calcula con los resultados (partidos jugados, puntos, goles a favor y en contra de cada equipo en la fase
    regular) es la que publica ESPN. Un descuento de puntos vigente va en DESCUENTOS con su fuente: sin eso, la tabla no da igual y frena
  - cada club de la fase regular de un torneo con tabla está en una sola zona conocida (ZONAS)
  - menos partidos que el tope del pedido (si llega al tope, faltan partidos) y al menos un partido jugado
Uso aparte, para probar sin red: scripts/prueba_futbol_lpf.py. Las funciones de abajo (tabla, evolución y goleadores) las usa también
02_procesar.py, para que la tabla del sitio sea la misma que se controla.
"""
import csv
import datetime
import json
import pathlib
import urllib.request

API = "https://site.api.espn.com/apis"
LIGA = "arg.1"
LIMITE = 1000
UA = {"User-Agent": "Mozilla/5.0"}
ARCHIVO_PARTIDOS = "futbol_lpf_partidos.csv"
ARCHIVO_GOLES = "futbol_lpf_goles.csv"
ARCHIVO_ZONAS = "futbol_lpf_zonas.csv"
# la hora argentina, sin horario de verano desde 2009: el día de cada partido es el de Buenos Aires, no el de Greenwich
BA = datetime.timezone(datetime.timedelta(hours=-3))

# el torneo y la fase de cada "slug" de ESPN. La temporada es la de ESPN (season.year), no el año del pedido
TORNEOS = {}
for _t in ("apertura", "clausura"):
    TORNEOS.update({f"torneo-{_t}": (_t.capitalize(), "regular"), f"{_t}---round-of-16": (_t.capitalize(), "octavos"),
                    f"{_t}---quarterfinals": (_t.capitalize(), "cuartos"), f"{_t}---semifinals": (_t.capitalize(), "semifinal"),
                    f"{_t}---final": (_t.capitalize(), "final")})
FASES = ["regular", "octavos", "cuartos", "semifinal", "final"]
# los estados de un partido terminado: en los 90 minutos, en el alargue y por penales
TERMINADOS = {"STATUS_FULL_TIME", "STATUS_FINAL_AET", "STATUS_FINAL_PEN"}
# el nombre de cada club en el sitio. Los que tienen títulos de Primera, como en futbol_titulos.csv
NOMBRES = {
    "Aldosivi": "Aldosivi", "Argentinos Juniors": "Argentinos Juniors", "Atlético Tucumán": "Atlético Tucumán", "Banfield": "Banfield",
    "Barracas Central": "Barracas Central", "Belgrano (Córdoba)": "Belgrano de Córdoba", "Boca Juniors": "Boca Juniors",
    "Central Córdoba (Santiago del Estero)": "Central Córdoba de Santiago del Estero", "Defensa y Justicia": "Defensa y Justicia",
    "Deportivo Madryn": "Deportivo Madryn",  # ascendió a Primera para la temporada 2027, con Godoy Cruz
    "Deportivo Riestra": "Deportivo Riestra", "Estudiantes de La Plata": "Estudiantes de La Plata",
    "Estudiantes de Río Cuarto": "Estudiantes de Río Cuarto", "Gimnasia (Mendoza)": "Gimnasia y Esgrima de Mendoza",
    "Gimnasia La Plata": "Gimnasia y Esgrima La Plata", "Godoy Cruz Antonio Tomba": "Godoy Cruz", "Huracán": "Huracán",
    "Independiente": "Independiente", "Independiente Rivadavia": "Independiente Rivadavia", "Instituto (Córdoba)": "Instituto",
    "Lanús": "Lanús", "Newell's Old Boys": "Newell's Old Boys", "Platense": "Platense", "Racing Club": "Racing Club",
    "River Plate": "River Plate", "Rosario Central": "Rosario Central", "San Lorenzo": "San Lorenzo",
    "San Martín (San Juan)": "San Martín de San Juan", "Sarmiento (Junín)": "Sarmiento de Junín", "Talleres (Córdoba)": "Talleres de Córdoba",
    "Tigre": "Tigre", "Unión (Santa Fe)": "Unión de Santa Fe", "Vélez Sarsfield": "Vélez Sarsfield",
}
# puntos que descontó el tribunal de disciplina, con su fuente: {(temporada, torneo, club): (puntos, fuente)}. Hasta hoy, ninguno
DESCUENTOS = {}

CAMPOS_PARTIDOS = ["id", "temporada", "torneo", "fase", "zona", "fecha", "local", "visitante", "goles_local", "goles_visitante",
                   "penales_local", "penales_visitante", "estado", "jugado", "pasa"]
CAMPOS_GOLES = ["id", "temporada", "torneo", "fase", "club", "jugador", "jugador_id", "minuto", "penal", "en_contra"]
CAMPOS_ZONAS = ["temporada", "torneo", "zona", "club"]
# el nombre de cada grupo de la tabla de posiciones de ESPN
ZONAS = {"Group A": "A", "Group B": "B"}


def nombre(espn):
    if espn not in NOMBRES:
        raise ValueError(f"club que no está en NOMBRES de futbol_lpf.py: {espn!r}")
    return NOMBRES[espn]


def _torneo(evento):
    slug = evento["season"]["slug"]
    if slug not in TORNEOS:
        raise ValueError(f"torneo o fase que no está en TORNEOS de futbol_lpf.py: {slug!r} (partido {evento['id']})")
    return TORNEOS[slug]


def _jugado(evento):
    """Si el partido terminó. Uno en juego, por jugar, postergado o suspendido no cuenta. Uno terminado con un estado desconocido frena."""
    est = evento["status"]["type"]
    if est.get("state") not in ("pre", "in", "post"):
        raise ValueError(f"estado desconocido en el partido {evento['id']}: {est}")
    if est.get("completed") and est.get("state") == "post":
        if est.get("name") not in TERMINADOS:
            raise ValueError(f"partido {evento['id']} terminado con un estado que no está en TERMINADOS: {est.get('name')!r}")
        return True
    return False


def partidos_de(respuesta):
    """Las filas de futbol_lpf_partidos.csv de una respuesta del scoreboard de ESPN."""
    filas = []
    for ev in respuesta.get("events") or []:
        torneo, fase = _torneo(ev)
        comp = ev["competitions"][0]
        lados = {c["homeAway"]: c for c in comp["competitors"]}
        if set(lados) != {"home", "away"}:
            raise ValueError(f"el partido {ev['id']} no tiene local y visitante")
        jugado = _jugado(ev)
        local, visitante = nombre(lados["home"]["team"]["displayName"]), nombre(lados["away"]["team"]["displayName"])
        fila = {"id": ev["id"], "temporada": ev["season"]["year"], "torneo": torneo, "fase": fase,
                "zona": (comp.get("group") or {}).get("abbreviation", "").replace("Group ", "") if fase == "regular" else "",
                "fecha": datetime.datetime.fromisoformat(ev["date"].replace("Z", "+00:00")).astimezone(BA).date().isoformat(),
                "local": local, "visitante": visitante, "goles_local": "", "goles_visitante": "", "penales_local": "",
                "penales_visitante": "", "estado": ev["status"]["type"].get("name", ""), "jugado": "sí" if jugado else "no", "pasa": ""}
        if jugado:
            fila["goles_local"], fila["goles_visitante"] = int(lados["home"]["score"]), int(lados["away"]["score"])
            if fila["estado"] == "STATUS_FINAL_PEN":
                fila["penales_local"] = int(lados["home"]["shootoutScore"])
                fila["penales_visitante"] = int(lados["away"]["shootoutScore"])
            if fase != "regular":
                ganador = [c for c in comp["competitors"] if c.get("winner")]
                if len(ganador) != 1:
                    raise ValueError(f"el partido {ev['id']} de {fase} no dice quién pasó")
                fila["pasa"] = nombre(ganador[0]["team"]["displayName"])
        filas.append(fila)
    return filas


def goles_de(respuesta):
    """Las filas de futbol_lpf_goles.csv de una respuesta del scoreboard: cada gol de los partidos jugados, sin las definiciones por penales,
    para el club al que se le cuenta (ESPN pone el gol en contra en el equipo beneficiado y al jugador con su propio equipo)."""
    filas = []
    for ev in respuesta.get("events") or []:
        if not _jugado(ev):
            continue
        torneo, fase = _torneo(ev)
        comp = ev["competitions"][0]
        clubes = {c["team"]["id"]: nombre(c["team"]["displayName"]) for c in comp["competitors"]}
        for d in comp.get("details") or []:
            if not d.get("scoringPlay") or d.get("shootout"):
                continue
            atletas = d.get("athletesInvolved") or [{}]
            filas.append({"id": ev["id"], "temporada": ev["season"]["year"], "torneo": torneo, "fase": fase, "club": clubes[d["team"]["id"]],
                          "jugador": atletas[0].get("displayName", ""), "jugador_id": atletas[0].get("id", ""), "minuto": (d.get("clock") or {}).get("displayValue", ""),
                          "penal": "sí" if d.get("penaltyKick") else "no", "en_contra": "sí" if d.get("ownGoal") else "no"})
    return filas


def controlar_goles(partidos, goles):
    """Los partidos jugados cuyos goles no suman el resultado: [(id, local, visitante, resultado, goles contados)]."""
    cuenta = {}
    for g in goles:
        cuenta[(str(g["id"]), g["club"])] = cuenta.get((str(g["id"]), g["club"]), 0) + 1
    mal = []
    for p in partidos:
        if p["jugado"] != "sí":
            continue
        contados = (cuenta.get((str(p["id"]), p["local"]), 0), cuenta.get((str(p["id"]), p["visitante"]), 0))
        if contados != (int(p["goles_local"]), int(p["goles_visitante"])):
            mal.append((p["id"], p["local"], p["visitante"], (p["goles_local"], p["goles_visitante"]), contados))
    return mal


def tabla(partidos, temporada, torneo=None):
    """La tabla de la fase regular de una temporada (o de uno de sus torneos), calculada con los resultados: {club: {pj, g, e, p, gf, gc,
    puntos}} con 3 puntos por partido ganado y 1 por empatado, menos los DESCUENTOS."""
    t = {}
    for p in partidos:
        if str(p["temporada"]) != str(temporada) or p["fase"] != "regular" or (torneo and p["torneo"] != torneo):
            continue
        for club in (p["local"], p["visitante"]):
            t.setdefault(club, {"pj": 0, "g": 0, "e": 0, "p": 0, "gf": 0, "gc": 0, "puntos": 0})
        if p["jugado"] != "sí":
            continue
        gl, gv = int(p["goles_local"]), int(p["goles_visitante"])
        for club, a, b in ((p["local"], gl, gv), (p["visitante"], gv, gl)):
            f = t[club]
            f["pj"] += 1
            f["gf"] += a
            f["gc"] += b
            res = "g" if a > b else "e" if a == b else "p"
            f[res] += 1
            f["puntos"] += {"g": 3, "e": 1, "p": 0}[res]
    for (temp, torn, club), (pts, _fuente) in DESCUENTOS.items():
        if str(temp) == str(temporada) and (torneo is None or torn == torneo) and club in t:
            t[club]["puntos"] -= pts
    return t


def posiciones(t):
    """El orden de una tabla: puntos, diferencia de gol y goles a favor. Los que empatan en las tres comparten el puesto (el reglamento
    desempata con otros criterios, como los partidos entre ellos, que acá no se inventan): [(puesto, club)]."""
    clave = lambda c: (-t[c]["puntos"], -(t[c]["gf"] - t[c]["gc"]), -t[c]["gf"])
    orden = sorted(t, key=lambda c: (clave(c), c))
    salida, puesto = [], 0
    for i, c in enumerate(orden):
        if i == 0 or clave(c) != clave(orden[i - 1]):
            puesto = i + 1
        salida.append((puesto, c))
    return salida


def temporada_actual(partidos):
    """La temporada más reciente con algún partido jugado de la fase regular, o None. Entre una temporada que terminó y la próxima que no
    empezó, sigue la que terminó."""
    jugadas = [int(p["temporada"]) for p in partidos if p["jugado"] == "sí" and p["fase"] == "regular"]
    return max(jugadas) if jugadas else None


def evolucion(partidos, temporada):
    """Los puntos que suma cada club partido a partido en la fase regular de la temporada, en el orden en que los jugó: {club: [puntos
    después del 1.º, del 2.º...]}. Es el número de partidos jugados por cada equipo, no el de la fecha: un partido postergado se cuenta
    cuando se juega."""
    sumas = {}
    jugados = sorted((p for p in partidos if str(p["temporada"]) == str(temporada) and p["fase"] == "regular" and p["jugado"] == "sí"),
                     key=lambda p: (p["fecha"], str(p["id"])))
    for p in jugados:
        gl, gv = int(p["goles_local"]), int(p["goles_visitante"])
        for club, a, b in ((p["local"], gl, gv), (p["visitante"], gv, gl)):
            serie = sumas.setdefault(club, [])
            serie.append((serie[-1] if serie else 0) + (3 if a > b else 1 if a == b else 0))
    return sumas


def goleadores(goles, temporada):
    """Los goles de cada jugador en la temporada, en todas sus fases y sin los goles en contra: {clave: {"jugador", "clubes", "goles",
    "de_penal"}}. La clave es el número de jugador de ESPN (el nombre, si no lo trae): un jugador que cambió de club en la temporada suma sus
    goles en una sola fila, con sus clubes en el orden en que hizo goles con cada uno, y dos jugadores con el mismo nombre quedan separados.
    En Primera, el 13 de diciembre de 2026, Ronaldo Martínez hizo 4 goles con Talleres y 11 con Vélez Sarsfield en 2026."""
    g = {}
    for x in goles:
        if str(x["temporada"]) != str(temporada) or x["en_contra"] == "sí" or not x["jugador"]:
            continue
        j = g.setdefault(x.get("jugador_id") or x["jugador"], {"jugador": x["jugador"], "clubes": [], "goles": 0, "de_penal": 0})
        if x["club"] not in j["clubes"]:
            j["clubes"].append(x["club"])
        j["goles"] += 1
        j["de_penal"] += x["penal"] == "sí"
    return g


def tablas_espn(respuestas):
    """Las tablas de ESPN de cada torneo de la fase regular: {(temporada, torneo): {club: {pj, puntos, gf, gc}}}. `respuestas` son las
    respuestas de standings?season=AAAA&seasontype=N, una por torneo."""
    salida = {}
    for r in respuestas:
        hijos = r.get("children") or []
        if not hijos:
            continue
        nombre_tipo = r.get("_torneo")
        temporada = r.get("_temporada")
        filas = {}
        for h in hijos:
            for e in h["standings"]["entries"]:
                st = {s["name"]: s for s in e["stats"]}
                fila = {k: int(float(st[s]["value"])) for k, s in
                        (("pj", "gamesPlayed"), ("puntos", "points"), ("gf", "pointsFor"), ("gc", "pointsAgainst"))}
                # la nota de un descuento de puntos, que solo explica una diferencia: ESPN la deja aunque el descuento se haya revocado (Godoy
                # Cruz en el Apertura 2025, con sus 17 puntos de los resultados: la AFA le devolvió los tres puntos en abril de 2025)
                ded = str(st.get("deductions", {}).get("displayValue") or "").strip()
                if ded not in ("", "0", "-"):
                    fila["nota"] = ded
                filas[nombre(e["team"]["displayName"])] = fila
        salida[(temporada, nombre_tipo)] = filas
    return salida


def controlar_tablas(partidos, espn):
    """Las diferencias entre la tabla calculada y la de ESPN: [texto]."""
    mal = []
    for (temporada, torneo), filas in espn.items():
        propia = tabla(partidos, temporada, torneo)
        for club in sorted(set(filas) | set(propia)):
            a = {k: propia.get(club, {}).get(k) for k in ("pj", "puntos", "gf", "gc")}
            b = {k: v for k, v in (filas.get(club) or {}).items() if k != "nota"}
            if a != b:
                nota = (filas.get(club) or {}).get("nota")
                mal.append(f"{torneo} {temporada}, {club}: calculada {a}, ESPN {b}" +
                           (f" (ESPN anota un descuento: {nota!r}. Si sigue vigente, va en DESCUENTOS con su fuente)" if nota else ""))
    return mal


def zonas_espn(respuestas):
    """La zona de cada club en cada tabla de ESPN (las mismas respuestas que tablas_espn): [{temporada, torneo, zona, club}]. Frena con un
    grupo que no está en ZONAS o con un club en dos zonas del mismo torneo."""
    filas, vistos = [], {}
    for r in respuestas:
        for h in r.get("children") or []:
            if h.get("name") not in ZONAS:
                raise ValueError(f"ESPN tiene un grupo que no está en ZONAS de futbol_lpf.py: {h.get('name')!r} ({r.get('_torneo')} {r.get('_temporada')})")
            for e in h["standings"]["entries"]:
                club, clave = nombre(e["team"]["displayName"]), (r.get("_temporada"), r.get("_torneo"))
                zona = ZONAS[h["name"]]
                if vistos.setdefault(clave + (club,), zona) != zona:
                    raise ValueError(f"{club} está en dos zonas del {clave[1]} {clave[0]} en la tabla de ESPN")
                filas.append({"temporada": clave[0], "torneo": clave[1], "zona": zona, "club": club})
    return filas


def controlar_zonas(partidos, zonas):
    """Los torneos en los que la lista de clubes con zona no es la de los clubes de su fase regular: [texto]. Entran los que tienen tabla
    de ESPN y los que tienen algún partido jugado de la fase regular: un torneo que empezó y todavía no tiene tabla en ESPN frena la
    captura, y quedan los archivos anteriores (02 necesita la zona de cada club del último torneo)."""
    mal = []
    torneos = {(str(z["temporada"]), z["torneo"]) for z in zonas} | \
              {(str(p["temporada"]), p["torneo"]) for p in partidos if p["fase"] == "regular" and p["jugado"] == "sí"}
    for temporada, torneo in sorted(torneos):
        con_zona = {z["club"] for z in zonas if (str(z["temporada"]), z["torneo"]) == (temporada, torneo)}
        de_partidos = set(tabla(partidos, temporada, torneo))
        if con_zona != de_partidos:
            mal.append(f"{torneo} {temporada}: sin zona {sorted(de_partidos - con_zona)}, con zona y sin partidos {sorted(con_zona - de_partidos)}")
    return mal


def _leer(url):
    pedido = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(pedido, timeout=120) as r:
        return json.loads(r.read().decode("utf-8"))


def bajar(crudo, hoy=None, leer=_leer):
    """Baja los partidos de este año y del anterior y sus tablas, controla y escribe las dos tablas en `crudo`. Devuelve la dirección para el
    registro de descargas. Si algo no cierra, frena sin escribir."""
    hoy = hoy or datetime.date.today()
    anios = [hoy.year - 1, hoy.year]
    partidos, goles, vistos = [], [], set()
    for anio in anios:
        r = leer(f"{API}/site/v2/sports/soccer/{LIGA}/scoreboard?dates={anio}&limit={LIMITE}")
        eventos = r.get("events") or []
        if len(eventos) >= LIMITE:
            raise ValueError(f"ESPN devolvió {len(eventos)} partidos de {anio}, el tope del pedido: pueden faltar")
        nuevos = {"events": [e for e in eventos if e["id"] not in vistos]}
        vistos |= {e["id"] for e in eventos}
        partidos += partidos_de(nuevos)
        goles += goles_de(nuevos)
    if not any(p["jugado"] == "sí" for p in partidos):
        raise ValueError(f"ESPN no devolvió ningún partido jugado de {anios[0]} ni de {anios[1]}")
    mal = controlar_goles(partidos, goles)
    if mal:
        raise ValueError(f"{len(mal)} partidos cuyos goles no suman el resultado, como {mal[0]}")
    respuestas = []
    for temporada in sorted({int(p["temporada"]) for p in partidos if p["jugado"] == "sí" and p["fase"] == "regular"}):
        tipos = (leer(f"{API}/v2/sports/soccer/{LIGA}/standings?season={temporada}").get("seasons") or [])
        tipos = [t for s in tipos if s.get("year") == temporada for t in s.get("types", []) if t.get("hasStandings")]
        for t in tipos:
            torneo = {"Torneo Apertura": "Apertura", "Torneo Clausura": "Clausura"}.get(t["name"])
            if torneo is None:
                raise ValueError(f"ESPN tiene una tabla de un torneo desconocido en {temporada}: {t['name']!r}")
            r = leer(f"{API}/v2/sports/soccer/{LIGA}/standings?season={temporada}&seasontype={t['id']}")
            respuestas.append({**r, "_temporada": temporada, "_torneo": torneo})
    mal = controlar_tablas(partidos, tablas_espn(respuestas))
    if mal:
        raise ValueError(f"la tabla calculada no es la de ESPN en {len(mal)} casos, como {mal[0]}")
    zonas = zonas_espn(respuestas)
    mal = controlar_zonas(partidos, zonas)
    if mal:
        raise ValueError(f"las zonas de la tabla de ESPN no son los clubes de la fase regular en {len(mal)} torneos, como {mal[0]}")
    partidos.sort(key=lambda p: (int(p["temporada"]), p["fecha"], int(p["id"])))
    goles.sort(key=lambda g: (int(g["temporada"]), int(g["id"])))
    zonas.sort(key=lambda z: (int(z["temporada"]), z["torneo"], z["zona"], z["club"]))
    crudo = pathlib.Path(crudo)
    for archivo, campos, filas in ((ARCHIVO_PARTIDOS, CAMPOS_PARTIDOS, partidos), (ARCHIVO_GOLES, CAMPOS_GOLES, goles),
                                   (ARCHIVO_ZONAS, CAMPOS_ZONAS, zonas)):
        with open(crudo / archivo, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, campos, lineterminator="\n")
            w.writeheader()
            w.writerows(filas)
    return f"{API}/site/v2/sports/soccer/{LIGA}/scoreboard?dates={anios[0]} y {anios[1]} (con las tablas de standings)"


def leer_csv(ruta):
    with open(ruta, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))
