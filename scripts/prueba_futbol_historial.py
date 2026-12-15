"""
Prueba de scripts/futbol_historial.py, la lectura de las temporadas de la RSSSF desde 1891 (quinto PR de Deportes, 14 de diciembre de 2026),
sin red: arma páginas de juguete con las formas de escribir que tienen las de verdad y controla lo que el programa tiene que hacer con ellas.
  - las partes de una página: el campeonato entra, una copa no, una liguilla entra con su competencia y la otra división termina la página
    (también "1971 - PRIMERA" con la "B" en la línea de abajo)
  - los partidos especiales: suspendido que quedó así ("not continued", "score allowed to stand" en la línea de abajo), suspendido que se
    terminó otro día (vale solo el final, cerca o lejos en la página), anulado y vuelto a jugar, puntos para un club ("Platense won points"),
    adjudicado con el resultado del momento ("wp 1:1 lp") y "Round 1: 16 Aug", que no es un partido
  - la fecha de una temporada que empieza un año y termina el siguiente
  - los nombres con años: Estudiantes de Buenos Aires hasta 1930 y de La Plata después, las dos Gimnasia en 2026, Villa Urquiza
    (General San Martín, como en la tabla histórica) y los códigos de aeropuerto (CNQ, UAQ)
  - 1993: la suspensión anotada abajo de los goleadores, las notas que repiten un partido con el resultado que quedó (corrigen al de la
    fecha) y la Primera B Nacional anunciada con el título de la página. 1892, sin campeonato, no se lee
  - el control de las tablas: una que sale justo de sus partidos y otra a la que le falta uno
  - que el programa no escriba la tabla si los controles dan peor que la línea de base, y que la escriba si no
  - lo que baja la página (scripts/futbol_historial_sitio.py): un archivo por club con cada partido desde ese club, el índice y que
    se borren los archivos de clubes que ya no están
Usa las reglas de nombres de verdad (datos/manual/futbol_clubes_nombres.csv). Uso: python scripts/prueba_futbol_historial.py.
La corre cada PR (.github/workflows/pruebas.yml).
"""
import contextlib
import csv
import io
import pathlib
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import futbol_historial as H  # noqa: E402
import futbol_historial_sitio as S  # noqa: E402
import json  # noqa: E402

controles = []
VERBOSO = "-v" in sys.argv


def control(cond, texto):
    controles.append((bool(cond), texto))


RELLENO = "\n".join(f"  [Goleador {k}]" for k in range(45))

# 1925, una temporada de un solo año: un suspendido que quedó, otro que se terminó lejos (más de 40 líneas después), puntos para un club,
# un anulado que se volvió a jugar en la misma línea, una copa que no entra y la Primera B, que termina la página
PAGINA_1925 = f"""<html><body><pre>
Argentina 1925

Asociaci&oacute;n Amateurs de Football
Primera Divisi&oacute;n 1925

Round 1
[Aug 2]
Estudiantes BA       2-1    Villa Urquiza
  [Martino 23, Mayada 5]
Boca Juniors         1-0    Tigre                [Suspended at 85; not continued]
River Plate          0-1    Racing Club          [Suspended at 30; continued on Nov 29]
Round 1: 16 Aug
Hurac&aacute;n              1-1    Platense             [Suspended at 20; not continued, Platense won points]
Independiente        3:1    San Lorenzo          [abandoned 0:0 75m, annulled, replayed on Aug 15]
{RELLENO}
Round 2
[Nov 29]
River Plate          1-2    Racing Club          [remaining 60']

Final Table:
 1.Racing Club                    1   1   0   0   2-1   2
 2.Estudiantes BA                 1   1   0   0   2-1   2
 3.Independiente                  1   1   0   0   3-1   2
 4.Boca Juniors                   1   1   0   0   1-0   2
 5.Platense                       1   1   0   0   1-1   2
 6.Hurac&aacute;n                        1   0   0   1   1-1   0
 7.Tigre                          1   0   0   1   0-1   0
 8.River Plate                    1   0   0   1   1-2   0
 9.Villa Urquiza                  1   0   0   1   1-2   0
10.San Lorenzo                    1   0   0   1   1-3   0

Copa de Competencia 1925
Boca Juniors         5-0    River Plate

1925 - PRIMERA
B
Almagro              1-0    Banfield
</pre></body></html>
"""

# 2000/01: suspendidos de la forma "abd" (uno que quedó, con la nota en la línea de abajo, y otro que se terminó cerca), un adjudicado
# con "wp 1:1 lp", una liguilla y una tabla a la que le falta un partido
PAGINA_2001 = """<html><body><pre>
Argentina 2000/01

Torneo Apertura 2000

Round 1
[Aug 5]
Racing Club      abd  Independiente   abandoned 0-2 at 81' because of incidents
  [Cambiasso, Vuoso]                  score allowed to stand
River Plate      abd  Newell's Old Boys  [Abandoned 1-0 at 31' because of rain]
Lan&uacute;s            2-2  Banfield
Round 2
[Aug 12]
River Plate      2-0  Newell's Old Boys  [Remaining 59']
Independiente           wp 1:1 lp Racing Club              [abandoned at 1:1 in 62m, awarded on Jul 14]

Final Table:
 1.River Plate                    2   2   0   0   4-0   4
 2.Lan&uacute;s                          1   0   1   0   2-2   1
 3.Banfield                       1   0   1   0   2-2   1
 4.Newell's Old Boys              1   0   0   1   0-2   0

Liguilla Pre-Libertadores
[Jul 3, Tue]
Boca Juniors     1-0  Rosario Central
</pre></body></html>
"""

# 1993: la suspensión anotada abajo de los goleadores (vale el partido terminado otro día), las notas del final que repiten un partido
# con el resultado que quedó ("won the points:", en la línea de abajo o en la misma), dos adjudicados ("1-2 awd 1-0", jugado, y "awd"
# sin jugar) y la Primera B Nacional con el título de página
PAGINA_1993 = """<html><body><pre>
Argentina 1993

Clausura 1993

Round 1
[Apr 29]
V&eacute;lez Sarsfield       1-1    Boca Juniors
Belgrano (Cba.)       1-0    Hurac&aacute;n                [at C&oacute;rdoba]
  [Gonz&aacute;lez]
                                 [Suspended in 33'; continued May 2]
Talleres (Cba.)       2-2    River Plate
Round 2
[May 2]
Belgrano (Cba.)       2-0    Hurac&aacute;n                [at C&oacute;rdoba]
Independiente         1-2 awd 1-0  Racing Club
San Lorenzo           awd    Platense            [awarded 2-0]
Round 3
[Jan 10]
Lan&uacute;s                 1-0    Banfield

Notes:
. V&eacute;lez Sarsfield 1-1 Boca Juniors. Later, V&eacute;lez Sarsfield won the points:
  V&eacute;lez Sarsfield 1-0 Boca Juniors.
. Talleres (Cba.) 2-2 River Plate, suspended at 72'.
  Later, Talleres (Cba.) lost the points: Talleres (Cba.) 0-2 River Plate.

Argentina 1992/93 Nacional B.
Banfield             3-0    Almagro
</pre></body></html>
"""

INDICE = """<html><body>
<a href="arg1892.html">1892</a>
<a href="arg93.html">1993</a>
<a href="arg25.html">1925</a>
<a href="arg2001.html">2000/01</a>
<a href="argalltime.html">All-time</a>
</body></html>
"""

with tempfile.TemporaryDirectory() as d:
    cache = pathlib.Path(d)
    (cache / "arg25.html").write_text(PAGINA_1925, encoding="cp1252")
    (cache / "arg2001.html").write_text(PAGINA_2001, encoding="cp1252")
    (cache / "arg93.html").write_text(PAGINA_1993, encoding="cp1252")
    (cache / "arg1892.html").write_text("<html><pre>Argentina 1892\nLomas Athletic Club  3-1  Quilmes AC\n</pre></html>", encoding="cp1252")
    (cache / "argchamp.html").write_text(INDICE, encoding="cp1252")
    (cache / "argalltime.html").write_text("<html></html>", encoding="cp1252")
    reglas = H.leer_reglas()
    paginas = H.bajar(cache)
    control(paginas == ["arg2001.html", "arg25.html", "arg93.html"],
            f"la lista de temporadas sale de argchamp.html, sin la tabla histórica ni 1892, que no tuvo campeonato: {paginas}")
    ps, sin_club, tablas = H.partidos_de(cache, paginas, reglas)
    par = {(x["_pagina"], x["local"], x["visitante"]): x for x in ps}

    # 1925
    p25 = [x for x in ps if x["_pagina"] == "arg25.html"]
    control(len(p25) == 5, f"1925: cinco partidos (sin la copa, la B, el suspendido que se terminó ni la línea de la fecha): {len(p25)}")
    x = par.get(("arg25.html", "Estudiantes de Buenos Aires", "General San Martín"))
    control(x and x["fecha"] == "1925-08-02" and x["resultado"] == "L",
            "1925: Estudiantes es el de Buenos Aires, Villa Urquiza es General San Martín y la fecha sale de la línea de arriba")
    x = par.get(("arg25.html", "Boca Juniors", "Tigre"))
    control(x and x["tipo"] == "suspendido" and (x["goles_local"], x["goles_visitante"]) == (1, 0),
            "1925: el suspendido que no se terminó queda con su resultado")
    rp = [x for x in p25 if x["local"] == "River Plate"]
    control(len(rp) == 1 and rp[0]["goles_local"] == 1 and rp[0]["tipo"] == "jugado" and rp[0]["fecha"] == "1925-11-29",
            "1925: el suspendido que se terminó más de 40 líneas después vale una vez, con el resultado final")
    x = par.get(("arg25.html", "Huracán", "Platense"))
    control(x and x["resultado"] == "V" and x["tipo"] == "adjudicado", "1925: \"Platense won points\" da el partido a Platense")
    x = par.get(("arg25.html", "Independiente", "San Lorenzo"))
    control(x and (x["goles_local"], x["goles_visitante"]) == (3, 1) and x["tipo"] == "jugado",
            "1925: el anulado que se volvió a jugar sin otra línea vale con el resultado de la línea")
    control(not any(x["local"] == "Almagro" for x in ps), "1925: \"1925 - PRIMERA\" con la \"B\" abajo termina la página")
    control(not any(x["goles_local"] == 5 for x in ps), "1925: la Copa de Competencia no entra")
    control(all(x["competencia"] == "liga" and x["torneo"].startswith("Primera") for x in p25), "1925: todo es del campeonato")

    # 2000/01
    p01 = [x for x in ps if x["_pagina"] == "arg2001.html"]
    control(len(p01) == 5, f"2000/01: cinco partidos: {len(p01)}")
    x = par.get(("arg2001.html", "Racing Club", "Independiente"))
    control(x and x["tipo"] == "suspendido" and (x["goles_local"], x["goles_visitante"]) == (0, 2) and x["resultado"] == "V",
            "2000/01: \"abd\" con \"score allowed to stand\" en la línea de abajo queda con el resultado del momento")
    nob = [x for x in p01 if x["visitante"] == "Newell's Old Boys"]
    control(len(nob) == 1 and nob[0]["goles_local"] == 2 and nob[0]["fecha"] == "2000-08-12",
            "2000/01: el suspendido que se terminó en la fecha siguiente vale una vez, y agosto de 2000/01 es de 2000")
    x = par.get(("arg2001.html", "Independiente", "Racing Club"))
    control(x and x["tipo"] == "adjudicado" and x["resultado"] == "L" and (x["goles_local"], x["goles_visitante"]) == (1, 1),
            "2000/01: \"wp 1:1 lp\" gana el local con el resultado del momento")
    x = par.get(("arg2001.html", "Boca Juniors", "Rosario Central"))
    control(x and x["competencia"] == "liguilla", "2000/01: la liguilla entra marcada como liguilla")
    control(all(x["temporada"] == "2000/01" for x in p01), "2000/01: la temporada sale del título de la página")
    control(sum(sin_club.values()) == 0, f"ningún nombre sin club: {dict(sin_club)}")
    # el encabezado de una ronda de eliminatorias sin su fecha: la de la ronda anterior no vale (las semifinales del Clausura 2026)
    ronda = {s: bool(H.RONDA.match(s)) for s in ("Semi finals \u2013 Semifinales:", "Final:", "Round of 16 \u2013 Octavos de Final:",
                                                  "Quarter finals \u0096 Cuartos de final:", "Final Table:", "Final Standing", "Round 2")}
    control(list(ronda.values()) == [True, True, True, True, False, False, False],
            f"los encabezados de las eliminatorias borran la fecha y \"Final Table\" o \"Round 2\" no: {ronda}")

    # 1993
    p93 = [x for x in ps if x["_pagina"] == "arg93.html"]
    control(len(p93) == 6, f"1993: seis partidos (las notas no son otros partidos y la B Nacional no entra): {len(p93)}")
    x = par.get(("arg93.html", "Belgrano de Córdoba", "Huracán"))
    control(x and x["goles_local"] == 2 and x["fecha"] == "1993-05-02",
            "1993: con la suspensión anotada abajo de los goleadores, vale el partido terminado otro día")
    x = par.get(("arg93.html", "Vélez Sarsfield", "Boca Juniors"))
    control(x and x["resultado"] == "L" and x["tipo"] == "adjudicado" and (x["goles_local"], x["goles_visitante"]) == (1, 1)
            and x["marcador_adjudicado"] == "1-0" and (x["_cgl"], x["_cgv"]) == (1, 0),
            "1993: la nota \"won the points:\" con el partido en la línea de abajo corrige el resultado y deja los goles de la cancha")
    x = par.get(("arg93.html", "Talleres de Córdoba", "River Plate"))
    control(x and x["resultado"] == "V" and x["tipo"] == "adjudicado" and (x["goles_local"], x["goles_visitante"]) == (2, 2),
            "1993: la nota \"lost the points:\" con el partido en la misma línea corrige el resultado y deja los goles de la cancha")
    x = par.get(("arg93.html", "Independiente", "Racing Club"))
    control(x and x["resultado"] == "L" and x["tipo"] == "adjudicado" and (x["goles_local"], x["goles_visitante"]) == (1, 2)
            and x["marcador_adjudicado"] == "1-0" and (x["_cgl"], x["_cgv"]) == (1, 0),
            f"1993: \"1-2 awd 1-0\" gana el local, con los goles de la cancha y el resultado del escritorio aparte: {x}")
    x = par.get(("arg93.html", "San Lorenzo", "Platense"))
    control(x and x["resultado"] == "L" and x["tipo"] == "adjudicado" and (x["goles_local"], x["goles_visitante"]) == ("", "")
            and x["marcador_adjudicado"] == "2-0" and (x["_cgl"], x["_cgv"]) == (2, 0),
            f"1993: un adjudicado sin jugar no tiene goles, y los controles cuentan el 2-0: {x}")

    x = par.get(("arg93.html", "Lanús", "Banfield"))
    control(x and x["fecha"] == "1994-01-10", f"1993: una fecha de enero, después de un torneo que empezó en abril, es del año siguiente: {x and x['fecha']}")
    x = par.get(("arg25.html", "Boca Juniors", "Tigre"))
    control(x and x["fecha"] == "1925-08-02", f"1925: \"[Martino 23, Mayada 5]\" son goleadores, no una fecha: {x and x['fecha']}")
    x = par.get(("arg2001.html", "Boca Juniors", "Rosario Central"))
    control(x and x["fecha"] == "2001-07-03" and not x["_semana_mal"],
            f"2000/01: con \"[Jul 3, Tue]\" vale el año en que el 3 de julio fue martes (2001, no 2000): {x and x['fecha']}")
    dup = [dict(fecha="2001-08-12", local="A", visitante="B"), dict(fecha="2001-08-12", local="A", visitante="B"),
           dict(fecha="2001-08-12", local="B", visitante="A"), dict(fecha="", local="A", visitante="B")]
    control(len(H.repetidos(dup)) == 1 and len(H.repetidos(dup)[0]) == 2, "el mismo partido en la misma fecha se marca como repetido")
    liga = [{"_pagina": "x.html", "torneo": "T", "local": f"C{i}", "visitante": f"C{(i + d) % 12}"} for d in range(1, 12) for i in range(12)]
    control(H.inflados(liga) == [], "un torneo parejo no tiene clubes inflados")
    dos = [dict(x, local="C0" if x["local"] == "C1" else x["local"], visitante="C0" if x["visitante"] == "C1" else x["visitante"])
           for x in liga if {x["local"], x["visitante"]} != {"C0", "C1"}]
    control([m[2:4] for m in H.inflados(dos)] == [("C0", 40)], f"dos clubes leídos como uno se marcan: {H.inflados(dos)}")

    # tablas
    cuenta, mal = H.control_tablas(ps, tablas, reglas)
    control(cuenta["bien"] == 1, f"la tabla de 1925 sale justo de sus partidos: {dict(cuenta)}")
    control(cuenta["faltan"] == 1 and mal and mal[0][0] == "arg2001.html",
            f"a la tabla de 2000/01 le falta el River-Newell's de más y lo marca: {mal}")

    # programa entero: frena con la línea de base en cero y escribe con una que lo permite
    salida = cache / "salida.csv"
    H.SALIDA = salida
    sys.argv = ["futbol_historial.py", "--cache", str(cache)]
    H.BASE_CONTROLES = {"tablas_que_dan": 2, "historica_dif": 10 ** 9, "semana_mal": 0, "dos_el_mismo_dia": 0}
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            H.main()
        control(False, "con menos tablas que la línea de base, el programa no frenó")
    except SystemExit as e:
        control(e.code == 1 and not salida.exists(), "con menos tablas que la línea de base, frena y no escribe")
    H.BASE_CONTROLES = {"tablas_que_dan": 1, "historica_dif": 10 ** 9, "semana_mal": 0, "dos_el_mismo_dia": 0}
    salida_main = io.StringIO()
    try:
        with contextlib.redirect_stdout(salida_main):
            H.main()
    except SystemExit:
        control(False, "con la línea de base cumplida el programa frenó: " + salida_main.getvalue()[-600:])
        salida.write_text(",".join(H.CAMPOS) + "\n", encoding="utf-8")
    filas = list(csv.DictReader(open(salida, encoding="utf-8")))
    control(len(filas) == 16 and list(filas[0]) == H.CAMPOS, f"con la línea de base cumplida escribe los dieciséis partidos: {len(filas)}")
    control([f["anio"] for f in filas] == sorted(f["anio"] for f in filas), "la tabla va en orden de año")

    # lo que baja la página (scripts/futbol_historial_sitio.py), armado con esos dieciséis partidos
    datos = cache / "datos"
    (datos / "historial").mkdir(parents=True)
    (datos / "historial" / "club-que-ya-no-esta.json").write_text("[]", encoding="utf-8")
    S.armar_json(datos, origen=salida)
    ind = json.loads((datos / "historial" / "indice.json").read_text(encoding="utf-8"))
    nombres = [c["nombre"] for c in ind["clubes"]]
    control(ind["partidos"] == 16 and sum(c["pj"] for c in ind["clubes"]) == 32,
            "página: cada partido está en el archivo de sus dos clubes")
    control(not (datos / "historial" / "club-que-ya-no-esta.json").exists() and all(
        (datos / "historial" / f"{c['archivo']}.json").exists() for c in ind["clubes"]), "página: un archivo por club, y se borran los de clubes que ya no están")
    vsm = next(c for c in ind["clubes"] if c["nombre"] == "Vélez Sarsfield")
    control(vsm["archivo"] == "velez-sarsfield", f"página: el nombre del archivo, sin tildes: {vsm['archivo']}")
    rp = json.loads((datos / "historial" / "river-plate.json").read_text(encoding="utf-8"))
    nob = [x for x in rp if nombres[x[2]] == "Newell's Old Boys"]
    control(len(nob) == 1 and nob[0][:7] == [2001, "2000-08-12", nombres.index("Newell's Old Boys"), 1, 2, 0, "G"],
            f"página: River-Newell's de 2000/01 desde River: año de la temporada, fecha, rival, local, goles y resultado: {nob}")
    rac = [x for x in rp if nombres[x[2]] == "Racing Club"]
    control(len(rac) == 1 and rac[0][6] == "P" and rac[0][3] == 1 and ind["tipos"][rac[0][8]] == "jugado",
            f"página: el resultado va desde el club del archivo (River perdió de local con Racing en 1925): {rac}")
    boca = json.loads((datos / "historial" / "boca-juniors.json").read_text(encoding="utf-8"))
    control(any(ind["competencias"][x[7]] == "liguilla" for x in boca) and ind["por_competencia"]["liguilla"] == 1,
            "página: la competencia de cada partido y cuántos hay de cada una")
    sl = [x for x in json.loads((datos / "historial" / "san-lorenzo.json").read_text(encoding="utf-8")) if x[0] == 1993]
    control(len(sl) == 1 and sl[0][4:7] == [None, None, "G"] and ind["tipos"][sl[0][8]] == "adjudicado",
            f"página: el adjudicado sin jugar, ganado y sin goles: {sl}")
    ra = [c for c in ind["clasicos"] if {nombres[c["a"]], nombres[c["b"]]} == {"Racing Club", "Independiente"}]
    control(len(ra) == 1 and (ra[0]["pj"], ra[0]["ga"], ra[0]["e"], ra[0]["gb"], ra[0]["paridad"]) == (3, 3, 0, 0, 1.0)
            and nombres[ra[0]["a"]] == "Independiente",
            f"página: el clásico Independiente-Racing, con sus tres partidos (los tres de Independiente: paridad 1): {ind['clasicos']}")
    control(ind["series"] == [] and ind["hasta"] == "2001-07-03",
            f"página: sin series de cien partidos, y la fecha del último partido con fecha: {ind['hasta']}")
    # el historial de dos clubes (duelo, lo mismo que calcula la página), los partidos sin fecha y la tabla de los pares
    i2, pc2 = S.calcular(S.leer(salida))
    d = S.duelo(i2, pc2, "Racing Club", "Independiente")
    primero = min(int(f["anio"]) for f in filas if {f["local"], f["visitante"]} == {"Racing Club", "Independiente"})
    control((d["pj"], d["ga"], d["e"], d["gb"], d["adelante"], d["adelante_desde"], d["max_a"][0], d["max_b"][0], d["desde"])
            == (3, 0, 0, 3, "Independiente", primero, 0, 3, primero),
            f"historial: Racing-Independiente desde Racing, con Independiente adelante desde el primer partido: {d}")
    juguete = [{"anio": "2026", "fecha": "2026-12-01", "fuente": "p", "n": 0}, {"anio": "2026", "fecha": "", "fuente": "p", "n": 1},
               {"anio": "2026", "fecha": "2026-11-01", "fuente": "p", "n": 2}, {"anio": "2025", "fecha": "", "fuente": "q", "n": 3}]
    control([x["n"] for x in S.ordenados(juguete)] == [3, 2, 0, 1],
            "historial: un partido sin fecha va después del último con fecha que lo precede en su página, y uno sin ninguno, al comienzo de su año")
    pares = S.series_todas(filas)
    ir = [x for x in pares if (x["club_a"], x["club_b"]) == ("Independiente", "Racing Club")]
    control(sum(x["partidos"] for x in pares) == 16 and len(ir) == 1 and (ir[0]["partidos"], ir[0]["ganados_a"], ir[0]["ganados_b"]) == (3, 3, 0),
            f"tabla de los pares: cada partido una vez, y el primero de cada par por orden alfabético: {ir}")

H.SALIDA = H.MANUAL / "futbol_partidos_historia.csv"
esperado = {("Estudiantes", 1925): "Estudiantes de Buenos Aires", ("Estudiantes", 1935): "Estudiantes de La Plata",
            ("CA Gimnasia y Esgrima", 2026): "Gimnasia y Esgrima de Mendoza",
            ("Club de Gimnasia y Esgrima LP", 2026): "Gimnasia y Esgrima La Plata",
            ("Gimnasia y Esgrima", 1990): "Gimnasia y Esgrima La Plata", ("Huracán (CNQ)", 1968): "Huracán Corrientes",
            ("San Martín (UAQ)", 1968): "San Martín de San Juan", ("Rosario Athletic", 1894): "Rosario Athletic",
            ("Club Inventado de Prueba", 1950): None}
reglas = H.leer_reglas()
for (nombre, anio), club in esperado.items():
    dio = H.club_de(nombre, anio, reglas)
    control(dio == club, f"{nombre} en {anio}: {club} (dio {dio})")

malos = [t for ok, t in controles if not ok]
if malos or VERBOSO:
    for ok, t in controles:
        print(("bien  " if ok else "MAL   ") + t)
if malos:
    sys.exit(f"Historial del fútbol (RSSSF): {len(malos)} de {len(controles)} controles fallaron.")
print(f"Historial del fútbol (RSSSF): {len(controles)} controles bien, sin red.")
