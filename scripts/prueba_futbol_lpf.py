"""
Prueba de scripts/futbol_lpf.py, la captura de los partidos de la Liga Profesional desde la API de ESPN (cuarto PR de Deportes, 13 de diciembre de
2026), sin red: arma respuestas de juguete con la forma de las de ESPN y controla lo que la captura tiene que hacer con una temporada en curso,
no solo con una terminada, que es lo único que se puede ver con los datos de verdad en diciembre.
  - un año nuevo sin partidos, y una temporada terminada con la próxima solo programada (sigue la terminada)
  - la mitad de un torneo con un partido postergado, otro en juego y otro por jugar: solo cuentan los terminados, y la evolución sigue los
    partidos jugados por cada equipo
  - un estado, un torneo o un club desconocidos frenan
  - una final por penales: el resultado es empate, los penales van aparte, pasa el ganador y no suma a la tabla
  - el gol en contra va para el rival y los penales de la definición no son goles
  - la hora argentina: un partido de las 23 del sábado es del sábado, aunque en Greenwich ya sea domingo
  - los controles de goles y de la tabla de ESPN, el tope del pedido, y que si algo falla no se escribe nada
Uso: python scripts/prueba_futbol_lpf.py. La corre cada PR (.github/workflows/pruebas.yml).
"""
import pathlib
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import futbol_lpf as F  # noqa: E402

controles = []


def control(cond, texto):
    controles.append((bool(cond), texto))


def frena(funcion, texto, fragmento=""):
    try:
        funcion()
    except ValueError as e:
        control(fragmento in str(e), f"{texto} (frena: {e})")
        return
    control(False, f"{texto} (no frenó)")


def ev(ident, local, visitante, gl=None, gv=None, temporada=2027, slug="torneo-apertura", fecha="2027-02-01T22:00Z", estado="STATUS_FULL_TIME",
       state="post", completo=True, zona="A", goles=(), pen=None, ganador=None):
    """Un partido de juguete con la forma del scoreboard de ESPN. `goles`: [(equipo, jugador, penal, en_contra, definicion)]. El número de
    jugador de ESPN es el nombre sin lo que va después de "#": "Uno#2" es otro jugador que se llama "Uno"."""
    ids = {local: "1", visitante: "2"}
    comp = []
    for lado, eq, g, p in (("home", local, gl, pen[0] if pen else None), ("away", visitante, gv, pen[1] if pen else None)):
        c = {"homeAway": lado, "team": {"id": ids[eq], "displayName": eq}, "score": str(g) if g is not None else "0"}
        if p is not None:
            c["shootoutScore"] = p
        if ganador is not None:
            c["winner"] = ganador == eq
        comp.append(c)
    detalles = [{"scoringPlay": True, "shootout": defi, "penaltyKick": penal, "ownGoal": contra, "team": {"id": ids[eq]},
                 "clock": {"displayValue": "10'"}, "athletesInvolved": [{"displayName": jugador.split("#")[0], "id": f"id-{jugador}"}]}
                for eq, jugador, penal, contra, defi in goles]
    detalles.append({"scoringPlay": False, "shootout": False, "team": {"id": "1"}, "type": {"text": "Yellow Card"}})
    return {"id": str(ident), "date": fecha, "season": {"year": temporada, "slug": slug},
            "status": {"type": {"name": estado, "state": state, "completed": completo}},
            "competitions": [{"group": {"abbreviation": f"Group {zona}"}, "competitors": comp, "details": detalles}]}


R, B, I, H = "River Plate", "Boca Juniors", "Independiente", "Huracán"
G = lambda eq, j, penal=False, contra=False, defi=False: (eq, j, penal, contra, defi)  # noqa: E731

# 1. la mitad de un torneo: River jugó dos, Boca uno (el otro se postergó), un partido en juego y otro por jugar
mitad = {"events": [
    ev(1, R, B, 2, 1, goles=[G(R, "Uno"), G(R, "Dos", penal=True), G(B, "Tres")]),
    ev(2, I, H, 0, 0, fecha="2027-02-02T02:30Z"),  # sábado 1 a las 23.30 en la Argentina
    ev(3, H, R, 0, 1, fecha="2027-02-08T22:00Z", goles=[G(R, "Contra", contra=True)]),  # gol en contra de un jugador de Huracán, para River
    ev(4, B, I, estado="STATUS_POSTPONED", state="post", completo=False, fecha="2027-02-08T20:00Z"),
    ev(5, I, R, 1, 0, estado="STATUS_SECOND_HALF", state="in", completo=False, fecha="2027-02-15T20:00Z"),
    ev(6, B, H, estado="STATUS_SCHEDULED", state="pre", completo=False, fecha="2027-02-15T22:00Z"),
]}
p = F.partidos_de(mitad)
gol = F.goles_de(mitad)
control([x["jugado"] for x in p] == ["sí", "sí", "sí", "no", "no", "no"], "solo cuentan los partidos terminados (no el postergado, el que se juega ni el que falta)")
control(p[1]["fecha"] == "2027-02-01", "un partido de las 23.30 del sábado en la Argentina es del sábado")
control(p[0]["zona"] == "A" and p[0]["torneo"] == "Apertura" and p[0]["fase"] == "regular", "torneo, fase y zona de la fase regular")
control(p[4]["goles_local"] == "" and p[3]["goles_local"] == "", "el partido sin terminar no tiene resultado")
control(F.controlar_goles(p, gol) == [], "los goles de cada partido suman su resultado, con el gol en contra para el rival")
control([g["club"] for g in gol if g["id"] == "3"] == [R] and gol[-1]["en_contra"] == "sí", "el gol en contra se cuenta para River")
t = F.tabla(p, 2027)
control(t[R] == {"pj": 2, "g": 2, "e": 0, "p": 0, "gf": 3, "gc": 1, "puntos": 6}, f"River, dos ganados: {t[R]}")
control(t[B]["pj"] == 1 and t[I]["pj"] == 1 and t[H]["pj"] == 2, "Boca con un partido postergado, Independiente sin el que se juega")
control(F.evolucion(p, 2027) == {R: [3, 6], B: [0], I: [1], H: [1, 1]}, f"la evolución sigue los partidos de cada equipo: {F.evolucion(p, 2027)}")
gl = {j["jugador"]: (j["clubes"], j["goles"], j["de_penal"]) for j in F.goleadores(gol, 2027).values()}
control(gl == {"Uno": ([R], 1, 0), "Dos": ([R], 1, 1), "Tres": ([B], 1, 0)}, f"goleadores sin el gol en contra: {gl}")
# un jugador que cambió de club suma sus goles en una fila, con los dos clubes, y otro con el mismo nombre queda aparte
pase = gol + F.goles_de({"events": [ev(7, I, H, 2, 1, fecha="2027-08-01T22:00Z", slug="torneo-clausura",
                                       goles=[G(I, "Tres", penal=True), G(I, "Uno#2"), G(H, "Cuatro")])]})
gl = sorted((j["jugador"], j["clubes"], j["goles"], j["de_penal"]) for j in F.goleadores(pase, 2027).values())
control(gl == [("Cuatro", [H], 1, 0), ("Dos", [R], 1, 1), ("Tres", [B, I], 2, 1), ("Uno", [I], 1, 0), ("Uno", [R], 1, 0)],
        f"el que cambió de club suma sus goles y los homónimos quedan separados: {gl}")
control(F.posiciones(t)[0] == (1, R), "River primero")
control([c for _, c in F.posiciones(t)] == [R, I, H, B], "con los mismos puntos, primero la mejor diferencia de gol")
empate = {"A": {"puntos": 3, "gf": 1, "gc": 0}, "B": {"puntos": 3, "gf": 1, "gc": 0}, "C": {"puntos": 0, "gf": 0, "gc": 1}}
control(F.posiciones(empate) == [(1, "A"), (1, "B"), (3, "C")], "los iguales en puntos, diferencia y goles comparten el puesto")

# 2. lo que frena
frena(lambda: F.partidos_de({"events": [ev(7, R, B, 1, 1, estado="STATUS_ABANDONED_POST")]}), "un partido terminado con un estado desconocido",
      "TERMINADOS")
frena(lambda: F.partidos_de({"events": [ev(8, R, B, 1, 1, slug="torneo-de-verano")]}), "un torneo desconocido", "TORNEOS")
frena(lambda: F.partidos_de({"events": [ev(9, R, "Club Nuevo", 1, 1)]}), "un club que no está en NOMBRES", "NOMBRES")
frena(lambda: F.partidos_de({"events": [ev(10, R, B, 1, 1, state="raro")]}), "un estado desconocido", "estado desconocido")
control(F.controlar_goles(F.partidos_de({"events": [ev(11, R, B, 2, 0, goles=[G(R, "Uno")])]}),
                          F.goles_de({"events": [ev(11, R, B, 2, 0, goles=[G(R, "Uno")])]})) != [], "un partido cuyos goles no suman el resultado")

# 3. una final por penales: empate, penales aparte, pasa el ganador y no suma a la tabla
final = F.partidos_de({"events": [ev(12, R, B, 1, 1, slug="clausura---final", estado="STATUS_FINAL_PEN", pen=(4, 3), ganador=R,
                                      goles=[G(R, "Uno"), G(B, "Tres"), G(R, "Penal", penal=True, defi=True)])]})
control(final[0]["goles_local"] == 1 and final[0]["penales_local"] == 4 and final[0]["pasa"] == R and final[0]["zona"] == "",
        "la final por penales: 1 a 1, 4 a 3 en los penales y pasa River")
control(F.tabla(final, 2027) == {}, "la final no suma a la tabla de la fase regular")
fg = F.goles_de({"events": [ev(12, R, B, 1, 1, slug="clausura---final", estado="STATUS_FINAL_PEN", pen=(4, 3), ganador=R,
                                goles=[G(R, "Uno"), G(B, "Tres"), G(R, "Penal", penal=True, defi=True)])]})
control(len(fg) == 2, "los penales de la definición no son goles")
frena(lambda: F.partidos_de({"events": [ev(13, R, B, 1, 1, slug="clausura---final", estado="STATUS_FINAL_PEN", pen=(4, 3))]}),
      "una eliminatoria terminada que no dice quién pasó", "quién pasó")

# 4. entre temporadas: la que terminó sigue hasta que la nueva tenga un partido jugado
vieja = F.partidos_de({"events": [ev(14, R, B, 1, 0, temporada=2026, fecha="2026-11-01T20:00Z")]})
nueva = F.partidos_de({"events": [ev(15, B, R, estado="STATUS_SCHEDULED", state="pre", completo=False, temporada=2027)]})
control(F.temporada_actual(vieja + nueva) == 2026, "con la temporada nueva solo programada, sigue la que terminó")
control(F.temporada_actual(vieja + p) == 2027, "con un partido jugado de la nueva, pasa a la nueva")
control(F.temporada_actual(nueva) is None and F.partidos_de({"events": []}) == [], "un año sin partidos jugados")

# 5. la tabla de ESPN
espn = {"children": [{"standings": {"entries": [
    {"team": {"displayName": R}, "stats": [{"name": "gamesPlayed", "value": 2}, {"name": "points", "value": 6}, {"name": "pointsFor", "value": 3},
                                            {"name": "pointsAgainst", "value": 1}, {"name": "deductions", "value": 0, "displayValue": ""}]}]}}],
    "_temporada": 2027, "_torneo": "Apertura"}
solo_river = [x for x in p if R in (x["local"], x["visitante"]) and x["jugado"] == "sí"]
control(F.controlar_tablas(solo_river, {k: v for k, v in F.tablas_espn([espn]).items()}) ==
        [f"Apertura 2027, {B}: calculada {{'pj': 1, 'puntos': 0, 'gf': 1, 'gc': 2}}, ESPN {{}}",
         f"Apertura 2027, {H}: calculada {{'pj': 1, 'puntos': 0, 'gf': 0, 'gc': 1}}, ESPN {{}}"],
        "la tabla de ESPN que coincide con River y le faltan los demás")
espn["children"][0]["standings"]["entries"][0]["stats"][1]["value"] = 3
espn["children"][0]["standings"]["entries"][0]["stats"][4]["displayValue"] = "sanción del tribunal"
mal = F.controlar_tablas([x for x in solo_river if x["id"] == "1"] + [x for x in solo_river if x["id"] == "3"], F.tablas_espn([espn]))
control(any("descuento" in m and "sanción del tribunal" in m for m in mal), f"un descuento que no está en DESCUENTOS: {mal[:1]}")

# 5b. las zonas de la tabla de ESPN (14 de diciembre de 2026): una por club, de un grupo conocido, y los mismos clubes que la fase regular
fila_espn = lambda c: {"team": {"displayName": c}, "stats": []}
dos_zonas = {"children": [{"name": "Group A", "standings": {"entries": [fila_espn(R), fila_espn(B)]}},
                          {"name": "Group B", "standings": {"entries": [fila_espn(H), fila_espn(I)]}}], "_temporada": 2027, "_torneo": "Apertura"}
zs = F.zonas_espn([dos_zonas])
control(sorted((z["zona"], z["club"]) for z in zs) == [("A", B), ("A", R), ("B", H), ("B", I)] and all(z["torneo"] == "Apertura" for z in zs),
        f"la zona de cada club, del nombre del grupo de ESPN: {zs}")
control(F.controlar_zonas(p, zs) == [], "con los cuatro clubes de la fase regular en alguna zona, no hay diferencias")
control(F.controlar_zonas(p, zs[:3]) != [] and I in F.controlar_zonas(p, zs[:3])[0], "un club de la fase regular sin zona")
control(len(F.controlar_zonas(p, [])) == 1 and "Apertura 2027" in F.controlar_zonas(p, [])[0],
        "un torneo con partidos jugados y sin tabla de ESPN todavía frena (02 necesita la zona de cada club)")
control(all("2027" not in m for m in F.controlar_zonas(vieja + nueva, [])),
        "un torneo solo programado, sin partidos jugados, no necesita zonas")
frena(lambda: F.zonas_espn([{**dos_zonas, "children": [{"name": "Zona C", "standings": {"entries": [fila_espn(R)]}}]}]),
      "un grupo que no está en ZONAS", "no está en ZONAS")
frena(lambda: F.zonas_espn([{**dos_zonas, "children": dos_zonas["children"] + [{"name": "Group B", "standings": {"entries": [fila_espn(R)]}}]}]),
      "un club en las dos zonas", "dos zonas")


# 6. bajar: escribe solo si todo cierra
def leer_de(respuestas):
    def leer(url):
        for clave, r in respuestas.items():
            if clave in url:
                return r
        return {}
    return leer


with tempfile.TemporaryDirectory() as carpeta:
    c = pathlib.Path(carpeta)
    tabla_espn = {"seasons": [{"year": 2027, "types": [{"id": "1", "name": "Torneo Apertura", "hasStandings": True}]}]}
    calc = F.tabla(p, 2027, "Apertura")
    entradas = [{"team": {"displayName": k}, "stats": [{"name": "gamesPlayed", "value": v["pj"]}, {"name": "points", "value": v["puntos"]},
                                                         {"name": "pointsFor", "value": v["gf"]}, {"name": "pointsAgainst", "value": v["gc"]}]}
                for k, v in calc.items()]
    respuestas = {"dates=2026": {"events": []}, "dates=2027": mitad,
                  "seasontype=1": {"children": [{"name": "Group A", "standings": {"entries": entradas}}]}, "standings?season=2027": tabla_espn}
    F.bajar(c, hoy=F.datetime.date(2027, 2, 16), leer=leer_de(respuestas))
    escritos = (c / F.ARCHIVO_PARTIDOS).read_text(encoding="utf-8")
    control(escritos.count("\n") == 7 and "\r" not in escritos, "bajar escribe los seis partidos, con LF")
    zonas_escritas = F.leer_csv(c / F.ARCHIVO_ZONAS)
    control(sorted(z["club"] for z in zonas_escritas) == sorted(calc) and {z["zona"] for z in zonas_escritas} == {"A"},
            f"bajar escribe la zona de cada club: {zonas_escritas}")
    antes = (c / F.ARCHIVO_PARTIDOS).read_bytes()
    respuestas["seasontype=1"] = {"children": [{"name": "Group A", "standings": {"entries": entradas[:1]}}]}
    frena(lambda: F.bajar(c, hoy=F.datetime.date(2027, 2, 16), leer=leer_de(respuestas)), "la tabla de ESPN que no coincide", "no es la de ESPN")
    control((c / F.ARCHIVO_PARTIDOS).read_bytes() == antes, "si la tabla no coincide, queda el archivo anterior")
    frena(lambda: F.bajar(c, hoy=F.datetime.date(2027, 1, 5), leer=leer_de({"dates=2026": {"events": []}, "dates=2027": {"events": []}})),
          "un comienzo de año sin partidos jugados", "ningún partido jugado")
    tope = {"events": [ev(100 + i, R, B, estado="STATUS_SCHEDULED", state="pre", completo=False) for i in range(F.LIMITE)]}
    frena(lambda: F.bajar(c, hoy=F.datetime.date(2027, 2, 16), leer=leer_de({"dates=2026": {"events": []}, "dates=2027": tope})),
          "una respuesta que llega al tope del pedido", "tope")
    control((c / F.ARCHIVO_PARTIDOS).read_bytes() == antes, "después de cada falla sigue el archivo anterior")

malos = [t for ok, t in controles if not ok]
for ok, t in controles:
    if not ok or "-v" in sys.argv:
        print(("bien  " if ok else "MAL   ") + t)
if malos:
    sys.exit(f"Captura de la Liga Profesional (ESPN): {len(malos)} de {len(controles)} controles fallaron.")
print(f"Captura de la Liga Profesional (ESPN): {len(controles)} controles bien, sin red.")
