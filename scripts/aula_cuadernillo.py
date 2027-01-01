"""El cuadernillo para la escuela secundaria "¿Qué tan lejos queda el hospital?": seis hojas para el equipo y una para el docente, en A4.

Desde el 1 de enero de 2027 (docs/aula/reports/Resolver problemas con datos.md, etapa 1, el piloto en papel). Se corre a mano, una vez por
departamento, y no publica nada en sitio/:

    python scripts/aula_cuadernillo.py 82077            (con --html deja también la página de la que sale el PDF)

Lee las secundarias y los hospitales de datos/manual/establecimientos/ y, si existe, docs/aula/cuadernillo/<código>.json, con una noticia del lugar
y su fuente, y los nombres de localidades que el padrón escribe sin tilde. Escribe docs/aula/cuadernillo/<código>.pdf (con Chrome: la variable CHROME o el de la nube).
"""
import base64
import csv
import html
import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
EST, SALIDA = RAIZ / "datos/manual/establecimientos", RAIZ / "docs/aula/cuadernillo"
ESCALAS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]          # kilómetros por centímetro
ANCHO, ALTO = 174, 188                                          # milímetros del mapa
JUNTAS_KM = 3                                                   # las escuelas a menos de esto, en la misma localidad, van en un solo punto


def leer(nombre):
    with open(EST / nombre, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def km(a, b):
    f1, f2 = math.radians(a[0]), math.radians(b[0])
    h = math.sin((f2 - f1) / 2) ** 2 + math.cos(f1) * math.cos(f2) * math.sin(math.radians(b[1] - a[1]) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def coma(x, d=1):
    return f"{math.floor(x * 10 ** d + 0.5) / 10 ** d:.{d}f}".replace(".", ",")


NOMBRES = {}                                                    # el nombre bien escrito de una localidad, del archivo del departamento


def titulo(t):
    """TOSTADO -> Tostado, GREGORIA PEREZ DE DENIS -> Gregoria Perez de Denis"""
    if t in NOMBRES:
        return NOMBRES[t]
    return re.sub(r"\b(De|Del|La|Las|Los|Y)\b(?<!^)", lambda m: m[0].lower() if m.start() else m[0], t.title())


def contornos():
    t = json.loads((RAIZ / "sitio/datos/departamentos.topo.json").read_text(encoding="utf-8"))
    (sx, sy), (tx, ty) = t["transform"]["scale"], t["transform"]["translate"]
    arcos = []
    for a in t["arcs"]:
        x = y = 0
        p = []
        for dx, dy in a:
            x, y = x + dx, y + dy
            p.append((y * sy + ty, x * sx + tx))
        arcos.append(p)
    for g in t["objects"]["departamentos"]["geometries"]:
        polis = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
        anillos = []
        for anillo in (r for p in polis for r in p):
            pts = []
            for i in anillo:
                tramo = arcos[i] if i >= 0 else arcos[~i][::-1]
                pts += tramo if not pts else tramo[1:]
            anillos.append(pts)
        yield g["properties"], anillos


def juntar(codigo):
    hosp = [h for h in leer("hospitales.csv") if h["lat"] and h["tipologia"] != "ESCIRES" and h["ubicacion"] != "sin confirmar"]
    for h in hosp:
        h["p"] = (float(h["lat"]), float(h["lon"]))
    esc = [e for e in leer("escuelas.csv") if e["codigo_dep"] == codigo and e["secundaria"] == "1" and e["km_hospital"]]
    if not esc:
        sys.exit(f"{codigo}: no hay secundarias con distancia")
    grupos = []
    for e in sorted(esc, key=lambda e: -float(e["lat"])):
        e["p"] = (float(e["lat"]), float(e["lon"]))
        e["h"] = min(hosp, key=lambda h: km(e["p"], h["p"]))
        d = km(e["p"], e["h"]["p"])
        if abs(d - float(e["km_hospital"])) > 0.15:
            sys.exit(f"{e['nombre']}: la distancia ({d:.1f}) no es la de la tabla ({e['km_hospital']}). Correr establecimientos.py --solo-distancias")
        g = next((g for g in grupos if g[0]["localidad"] == e["localidad"] and km(g[0]["p"], e["p"]) < JUNTAS_KM), None)
        g.append(e) if g else grupos.append([e])
    return esc, grupos, hosp


def mapa(codigo, grupos, hosp):
    todos = list(contornos())
    nombre, anillos = next((p["nombre"], a) for p, a in todos if p["id"] == codigo)
    usados = [h for g in grupos for h in {e["h"]["refes_id"]: e["h"] for e in g}.values()]
    pts = [q for a in anillos for q in a] + [h["p"] for h in usados] + [g[0]["p"] for g in grupos]
    la0, la1, lo0, lo1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)
    mid, kx = ((la0 + la1) / 2, (lo0 + lo1) / 2), 111.195 * math.cos(math.radians((la0 + la1) / 2))
    escala = next(s for s in ESCALAS if (lo1 - lo0) * kx / s * 10 <= ANCHO - 16 and (la1 - la0) * 111.195 / s * 10 <= ALTO - 12)
    xy = lambda p: (ANCHO / 2 + (p[1] - mid[1]) * kx / escala * 10, ALTO / 2 - (p[0] - mid[0]) * 111.195 / escala * 10)
    camino = lambda an: "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in map(xy, a)) + "Z" for a in an)
    s = [f'<svg viewBox="0 0 {ANCHO} {ALTO}" style="width:{ANCHO}mm;height:{ALTO}mm" role="img" aria-label="Mapa de {html.escape(nombre)} con sus secundarias y los hospitales">']
    for p, a in todos:
        q = [xy(z) for r in a for z in r]
        if p["id"] != codigo and max(x for x, _ in q) > 0 and min(x for x, _ in q) < ANCHO and max(y for _, y in q) > 0 and min(y for _, y in q) < ALTO:
            s.append(f'<path class="vecino" d="{camino(a)}"/>')
    s.append(f'<path class="depto" d="{camino(anillos)}"/>')
    vistos = []
    for h in hosp:
        x, y = xy(h["p"])
        if 3 < x < ANCHO - 3 and 3 < y < ALTO - 3 and not any(abs(x - a) + abs(y - b) < 1 for a, b in vistos):
            vistos.append((x, y))
            s.append(f'<g transform="translate({x:.1f} {y:.1f})"><rect class="hosp" x="-2.3" y="-2.3" width="4.6" height="4.6"/><path class="cruz" d="M0-1.5V1.5M-1.5 0H1.5"/></g>')
    puestos = []
    for n, g in enumerate(grupos, 1):
        x, y = xy(g[0]["p"])
        s.append(f'<circle class="esc" cx="{x:.1f}" cy="{y:.1f}" r="1.5"/>')
        # el número, en el primer lugar libre alrededor del punto
        q = 5.6 if n > 9 else 4.6
        for dx, dy in ((q, 1.4), (-q, 1.4), (0, -3), (0, 6), (q, -2.6), (-q, -2.6), (q, 5.4), (-q, 5.4)):
            c = (x + dx, y + dy)
            if all(abs(c[0] - a) > 4.6 or abs(c[1] - b) > 3.8 for a, b in puestos) and all(abs(c[0] - a) > 4.4 or abs(c[1] - 1.4 - b) > 4 for a, b in vistos) \
               and all(abs(c[0] - xy(o[0]["p"])[0]) > 3.4 or abs(c[1] - 1.4 - xy(o[0]["p"])[1]) > 3 for o in grupos if o is not g):
                break
        else:
            sys.exit(f"mapa: el número {n} no tiene lugar libre")
        puestos.append(c)
        s.append(f'<text x="{c[0]:.1f}" y="{c[1]:.1f}">{n}</text>')
    x0, y0 = 6, ALTO - 7
    s.append(f'<g class="escala"><path d="M{x0} {y0 - 1.5}V{y0}H{x0 + 30}V{y0 - 1.5}M{x0 + 10} {y0 - 1.5}V{y0}M{x0 + 20} {y0 - 1.5}V{y0}"/>'
             + "".join(f'<text x="{x0 + i * 10}" y="{y0 + 4}">{escala * i}{" km" if i == 3 else ""}</text>' for i in range(4)) + "</g></svg>")
    return nombre, escala, "".join(s)


def lineas(n=1):
    return '<span class="lin"></span>' * n


def armar(codigo):
    esc, grupos, hosp = juntar(codigo)
    nombre, escala, svg = mapa(codigo, grupos, hosp)
    with open(RAIZ / "datos/ordenado/tabla_larga.csv", encoding="utf-8", newline="") as f:
        prov = next(r["territorio"] for r in csv.DictReader(f) if r["codigo_indec"] == codigo[:2])
    propio = SALIDA / f"{codigo}.json"
    del_lugar = json.loads(propio.read_text(encoding="utf-8")) if propio.exists() else {}
    noticia = del_lugar.get("noticia")
    NOMBRES.update(del_lugar.get("nombres", {}))
    ds = [float(e["km_hospital"]) for e in esc]
    lejos = [e for e in esc if float(e["km_hospital"]) > 30]
    ultima = max(esc, key=lambda e: float(e["km_hospital"]))
    nult = next(i for i, g in enumerate(grupos, 1) if ultima in g)
    aprox = sum(e["ubicacion"] == "aproximada" for e in esc)
    if len(grupos) > 20:
        sys.exit(f"{nombre}: {len(grupos)} puntos no entran en la hoja 2 (hasta 20). Elegir un departamento con menos")
    filas = []
    for n, g in enumerate(grupos, 1):
        d = sorted(float(e["km_hospital"]) for e in g)
        r = coma(d[0]) if coma(d[0]) == coma(d[-1]) else f"{coma(d[0])} a {coma(d[-1])}"
        filas.append(f"<tr><td>{n}</td><td>{html.escape(titulo(g[0]['localidad']))}</td><td>{len(g)}</td><td>{html.escape(titulo(g[0]['h']['localidad']))}</td><td>{r}</td></tr>")
    fuente = ("Fuentes: Padrón Oficial de Establecimientos Educativos (junio de 2026) y Mapa Educativo Nacional, Secretaría de Educación, y Registro Federal de "
              "Establecimientos de Salud (noviembre de 2026), Ministerio de Salud. Cálculo de Datina.")
    pie = lambda q: f'<footer><span>Datina · datina.com.ar</span><span>{q}</span></footer>'
    hoja = lambda n, paso, h1, sub, cuerpo: (f'<section><header><b>{n}</b><span>{paso}</span></header><h1>{h1}</h1><p class="sub">{sub}</p>{cuerpo}{pie(f"Hoja {n} de 6")}</section>')
    no = (f'<div class="nota"><h3>{html.escape(noticia["titulo"])}</h3><p>{html.escape(noticia["texto"])}</p><p class="f">{html.escape(noticia["fuente"])}.</p></div>'
          if noticia else f'<div class="nota"><h3>Una noticia del lugar</h3><p>Pegá o copiá acá una noticia sobre hospitales, ambulancias o caminos de la zona, con su fuente y su fecha.</p>{lineas(3)}</div>')
    h = []
    h.append(hoja(1, "Ver", "¿Qué tan lejos queda el hospital?",
      f"Las secundarias de {html.escape(nombre)}, {html.escape(prov)}, y los hospitales públicos con internación de la zona.",
      f'<div class="mapa">{svg}</div><p class="ley"><span class="c"></span> Secundaria <span class="q">+</span> Hospital público con internación. Un punto sobre la cruz: misma localidad.</p>'
      f'<ol><li>Cada uno, sin hablar: marcá la secundaria que te parece más lejos de un hospital. Anotá cuántos kilómetros calculás. <i class="h"></i></li>'
      f'<li>Ahora medí con la regla y la escala del mapa. ¿Cuánto da? <i class="h"></i> kilómetros. Uní con una línea la secundaria y el hospital más cercano.</li>'
      f'<li>¿Qué explica esa distancia? Escribí tu primera idea. Al final vas a volver a leerla.{lineas(1)}</li></ol>'))
    h.append(hoja(2, "Ver", "¿Qué dice el dato y qué no dice?",
      "La distancia en línea recta de cada secundaria al hospital público con internación más cercano.",
      f'<table class="d{" ap" if len(grupos) > 13 else ""}"><thead><tr><th>N.º</th><th>Localidad</th><th>Secundarias</th><th>Hospital más cercano</th><th>Kilómetros</th></tr></thead><tbody>{"".join(filas)}</tbody></table>'
      f'<p class="f">{fuente}{f" {aprox} de las {len(esc)} escuelas están ubicadas en el centro de su localidad." if aprox else ""}</p>'
      f'<h2>La oración del equipo</h2><p class="or">"La secundaria de <i class="h l"></i> está a <i class="h"></i> kilómetros en línea recta del hospital público con internación más cercano, que queda en '
      f'<i class="h l"></i>, según <i class="h l"></i> de <i class="h"></i>. Es <i class="h l"></i> que la de <i class="h l"></i>."</p>'
      f'<h2>¿Lo dice este dato?</h2><table class="si"><tbody>' + "".join(f"<tr><td>{q}</td><td>Sí</td><td>No</td></tr>" for q in (
        "Cuántos kilómetros hay en línea recta", "Cuánto se tarda en llegar", "Si el camino se corta cuando llueve", "Si hay una salita o un centro de salud más cerca", "Cuántos chicos van a esa escuela")) +
      f'</tbody></table><p>¿Algún número del mapa o de la tabla no coincide con lo que conocés? Anotalo.</p>{lineas(1)}'))
    voz = lambda n: (f'<div class="voz"><h3>Voz {n}</h3><p>¿Qué relación tiene con el tema? No anotes su nombre.</p>{lineas(1)}<p>Lo que contó, con sus palabras.</p>{lineas(12)}<p>Algo que no esperábamos.</p>{lineas(4)}</div>')
    h.append(hoja(3, "Escuchar", "¿Quién lo vive y quién trabaja en esto?",
      "Hablen con dos personas: una que viva lejos del hospital y otra que trabaje en salud, en la escuela o manejando.",
      '<div class="dos"><div><h2>Tres preguntas</h2><ol><li>¿Cómo se llega desde acá a un hospital? ¿Qué cambia si llueve o es de noche?</li><li>¿Qué se hace hoy en la escuela o en el pueblo cuando hay una urgencia?</li>'
      '<li>¿Qué se intentó o se prometió para mejorarlo? ¿Qué pasó?</li></ol></div><div><h2>Tres cuidados</h2><ul><li>No se pregunta por la salud de nadie.</li><li>La charla la acuerda el docente. La persona puede no contestar.</li>'
      '<li>Se escucha sin proponer soluciones todavía.</li></ul></div></div>'
      f'<div class="dos voces">{voz(1)}{voz(2)}</div>'))
    h.append(hoja(4, "Desarmar", "¿Por qué pasa?", "Anoten tres causas posibles. Todavía no se proponen soluciones.",
      no + '<p>¿Cambia en algo lo que escribiste en la hoja 1? ¿Qué falta averiguar?</p>' + lineas(1) +
      '<table class="w"><thead><tr><th>Una causa posible</th><th>¿De dónde sale?</th><th>¿Quién decide sobre esto?</th></tr></thead><tbody>' +
      '<tr><td></td><td class="op">Dato<br>Testimonio<br>Sospecha</td><td></td></tr>' * 3 + '</tbody></table>'
      '<p class="f">Marquen una. Al menos una causa tiene que apoyarse en un dato. Deciden, según el caso, la escuela, el municipio o la comuna, la provincia o la Nación. Hay que confirmarlo.</p>'
      f'<h2>¿Qué se prometió ya?</h2><p>Busquen en noticias, ordenanzas o anuncios. ¿Qué se dijo, cuándo y en qué quedó?</p>{lineas(6)}'))
    alt = "".join(f'<div class="voz"><h3>{t}</h3><p>{q}</p>{lineas(7)}</div>' for t, q in (
        ("Construir o poner algo", "Por ejemplo, un cartel, un equipo o un lugar."), ("Acercar un servicio", "Por ejemplo, un turno que viaja o un traslado."), ("Cambiar una regla", "Por ejemplo, un horario, un aviso o quién hace qué.")))
    h.append(hoja(5, "Elegir y probar", "¿Qué tendría que ser cierto para que funcione?", "Elijan una causa en la que puedan hacer algo, aunque sea chico.",
      f'<p class="or">¿Cómo podríamos <i class="h xl"></i><br>para <i class="h l"></i> sin <i class="h l"></i>?</p>'
      f'<h2>Tres ideas de tipos distintos</h2><p>Primero cada uno piensa solo. Después las comparten y otro equipo las critica.</p><div class="tres">{alt}</div>'
      f'<h2>Con el mapa de la hoja 1</h2><p>Si una idea acerca la atención, dibujen el punto y midan. ¿Cuántas secundarias quedan más cerca? <i class="h"></i> ¿Cuál sigue siendo la más lejana? <i class="h l"></i> '
      f'¿Hay camino? ¿Quién atiende? ¿Quién decide?</p>{lineas(1)}'
      f'<h2>La prueba</h2><p>Elegimos la idea <i class="h l"></i>. Funciona solo si es cierto que</p>{lineas(1)}<p>Lo probamos con <i class="h"></i> personas. Hicimos esto y pasó esto.</p>{lineas(4)}<p>Después de la prueba, cambiamos</p>{lineas(1)}'))
    h.append(hoja(6, "Mover", "¿A quién se lo llevamos?", "La tarjeta del equipo. Una carilla que alguien de afuera pueda entender sin que ustedes la expliquen.",
      '<table class="t"><tbody>' + "".join(f'<tr class="{c}"><th>{a}</th><td>{b}</td></tr>' for a, b, c in (
        ("El problema, con su dato", "", "x"), ("Fuente y año", "", ""), ("Lo que el dato no dice", "", ""), ("A quién escuchamos", "", ""), ("La causa que elegimos", "", ""), ("Lo que ya se hizo o se prometió", "", ""),
        ("Lo que probamos y lo que cambió", "", "x"), ("Lo que podemos hacer nosotros", "", ""), ("Lo que pedimos, y a quién le toca", "", ""))) + '</tbody></table>'
      '<h2>El seguimiento</h2><table class="s"><thead><tr><th>Presentado</th><th>Recibido</th><th>Respondido</th><th>Aprobado</th><th>Hecho</th><th>Verificado un año después</th></tr></thead><tbody><tr>' + "<td></td>" * 6 + '</tr></tbody></table>'
      '<p class="f">Una fecha en cada casillero. Aprobado no es hecho.</p>'
      f'<p>Volvemos a preguntar el <i class="h"></i>. Se ocupa <i class="h l"></i>.</p><p>En la hoja 1 creíamos que era por <i class="h l"></i>. Ahora creemos que <i class="h xl"></i></p>'))
    cerca = min(float(e["km_hospital"]) for e in esc)
    fila = lambda a, b, c: f"<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>"
    guia = (f'<section class="guia"><header><b>D</b><span>Para el docente</span></header><h1>¿Qué tan lejos queda el hospital?</h1>'
      f'<p class="sub">Geografía, Matemática o Ciudadanía, de 3.º año en adelante. Equipos de tres o cuatro. Una regla y un juego de hojas por equipo. No hace falta internet.</p>'
      f'<p><b>La idea.</b> El dato muestra dónde mirar, las personas explican lo que el dato no dice y el equipo prueba una idea antes de pedir nada. No se busca que salga un hospital.</p>'
      '<table class="g"><thead><tr><th>Una clase, 80 minutos</th><th>Qué se hace</th><th>Qué conviene decir</th></tr></thead><tbody>'
      + fila("25 min, hoja 1", "Cada uno estima solo. Después miden con la regla y la escala dibujada. La hoja 2 se reparte recién después, porque trae las respuestas.", "¿Qué te hizo pensar en esa?")
      + fila("20 min, hoja 2", "Leen la tabla y completan la oración. Antes, armá una con otra escuela, en el pizarrón.", "¿De qué total, de qué año, según quién?")
      + fila("25 min, hoja 4", "Leen la noticia y anotan tres causas. Si aparece una solución, se guarda para después.", "¿Eso es un dato, un testimonio o una sospecha?")
      + fila("10 min, cierre", "Cada uno reescribe su primera idea de la hoja 1.", "¿Qué no sabemos todavía?")
      + '</tbody></table><p><b>Si siguen cuatro clases más:</b> la 2, preparar las charlas (hoja 3), que se hacen entre clases. La 3, volver a la hoja 4 y elegir (hoja 5). La 4, probar y corregir. La 5, completar la tarjeta y entregarla (hoja 6). '
      'Antes de empezar, buscá a quién se le va a entregar y avisale.</p>'
      f'<h2>Las respuestas</h2><p>La secundaria más lejana es la del número {nult}, en {html.escape(titulo(ultima["localidad"]))}: {coma(float(ultima["km_hospital"]))} kilómetros hasta {html.escape(titulo(ultima["h"]["localidad"]))}. '
      f'Son {len(lejos)} de {len(esc)} las que están a más de 30 kilómetros, un corte que usamos para comparar y no una norma. Con la regla es normal errar 2 o 3 kilómetros. '
      f'De las cinco preguntas de la hoja 2, el dato contesta solo la primera.</p>'
      '<h2>Lo que hay que saber del dato</h2><ul><li>Mide línea recta, no camino ni tiempo. Cuenta escuelas, no alumnos.</li><li>"Hospital" es un establecimiento público con internación. No figuran salitas, centros de salud sin internación ni clínicas privadas.</li>'
      '<li>Puede tener errores. Si el curso encuentra uno, mandalo con "Avisar de un error", en datina.com.ar, con la dirección y la fuente. Corregir un dato público ya es un resultado.</li></ul>'
      '<h2>Cuidados</h2><ul><li>Nadie tiene que contar una enfermedad ni una urgencia propia o de su familia. Si alguien lo cuenta igual, se lo escucha aparte.</li>'
      '<li>Las charlas las acuerda y las acompaña un adulto de la escuela. Las notas y los pedidos los firma la escuela.</li><li>Las hojas quedan en la escuela. No se suben a internet ni llevan nombres de los entrevistados.</li>'
      '<li>Resolver el acceso a la salud no les toca a los chicos. La hoja 6 separa lo que pueden hacer, lo que pueden pedir y a quién le corresponde.</li></ul>'
      '<h2>Cómo evaluar</h2><p>Un punto por cada una: la oración tiene lugar, cifra, fuente y año. Dice algo que el dato no muestra. Hay tres causas con su marca. La última idea cambió o se defiende con una razón nueva. Que el municipio conteste no cuenta.</p>'
      f'<p class="f">{fuente}{" Noticia de la hoja 4: " + html.escape(noticia["fuente"]) + "." if noticia else ""} Material de prueba: todavía no se usó en un aula.</p>{pie("Guía docente")}</section>')
    letra = base64.b64encode((RAIZ / "scripts/fuentes/web/roboto-flex-latin.woff2").read_bytes()).decode()
    css = """@font-face{font-family:RF;src:url(data:font/woff2;base64,LETRA) format("woff2");font-weight:100 1000;font-stretch:25% 151%}
@page{size:A4;margin:0}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#e9eef3;color:#17202a;font:400 11pt/1.4 RF,Roboto,Verdana,sans-serif}
section{position:relative;width:210mm;height:297mm;padding:12mm 18mm 16mm;margin:0 auto;background:#fff;overflow:hidden;break-after:page}
@media screen{section{margin:8mm auto}}
header{display:flex;align-items:center;gap:3mm;font-weight:600;color:#22609a}header b{display:grid;place-items:center;width:8mm;height:8mm;border-radius:50%;background:#f6b40e;color:#17202a;font-size:12pt}
h1{font-size:23pt;line-height:1.08;margin:2.5mm 0 1.5mm;font-weight:700}h2{font-size:13pt;margin:4mm 0 1mm;line-height:1.2}h3{font-size:11.5pt;margin:0 0 1mm;line-height:1.25}
p{margin:0 0 2mm}.sub{font-size:12pt;margin-bottom:3mm}ol,ul{margin:0;padding-left:5.5mm}li{margin-bottom:2mm}.f{font-size:8.5pt;line-height:1.35;color:#45525f}
.lin{display:block;height:7.5mm;border-bottom:.25mm solid #7c8894}.h{display:inline-block;width:20mm;border-bottom:.25mm solid #7c8894;height:1.1em;vertical-align:baseline}.h.l{width:42mm}.h.xl{width:118mm}.or{line-height:2.1;font-size:12pt}
.mapa{line-height:0}.mapa text{font:700 3.6px RF,Roboto,sans-serif;text-anchor:middle;fill:#17202a}.vecino{fill:none;stroke:#b9c3cd;stroke-width:.25}.depto{fill:#e3f0fa;stroke:#22609a;stroke-width:.5}
.esc{fill:#22609a;stroke:#fff;stroke-width:.3}.hosp{fill:#f6b40e;stroke:#17202a;stroke-width:.3}.cruz{fill:none;stroke:#17202a;stroke-width:.8}.escala path{fill:none;stroke:#17202a;stroke-width:.35}.escala text{font-weight:500;font-size:3px}
.ley{font-size:9.5pt;margin:1.5mm 0 3mm}.ley .c{display:inline-block;width:3mm;height:3mm;border-radius:50%;background:#22609a;margin-right:1mm}.ley .q{display:inline-grid;place-items:center;width:4.4mm;height:4.4mm;background:#f6b40e;border:.3mm solid #17202a;margin:0 1mm 0 6mm;font-weight:800;line-height:1}
table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:1mm 2mm 1mm 0;border-bottom:.2mm solid #b9c3cd}thead th{border-bottom:.4mm solid #17202a;font-size:9.5pt}
.d td:nth-child(3),.d td:last-child,.d th:nth-child(3),.d th:last-child{text-align:right;font-variant-numeric:tabular-nums}.d{margin-bottom:2mm;font-size:10.5pt}.d td:nth-child(3),.d th:nth-child(3){padding-right:10mm}
.d.ap{font-size:9pt;line-height:1.25}.d.ap td{padding:.45mm 2mm .45mm 0}
.si td:nth-child(n+2){width:14mm;text-align:center}.si{margin-bottom:2.5mm}.dos{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.tres{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}.voces{margin-top:5mm}.voz p{font-size:10pt;margin:2mm 0 0}
.nota{background:#e3f0fa;padding:4mm 5mm;margin-bottom:3mm}.nota p:last-child{margin:0}
.w{margin:3mm 0 2mm}.w tbody td{height:30mm;border:.25mm solid #7c8894;padding:2mm}.w th:nth-child(2){width:30mm}.w th:nth-child(3){width:50mm}.w .op{font-size:10pt;line-height:1.6}
.t th{width:48mm;font-size:10.5pt}.t td,.t th{height:15.5mm;padding-top:2mm;border-color:#7c8894}.t .x td,.t .x th{height:26mm}.s th{font-size:8.5pt;width:16.6%}.s td{height:11mm;border:.25mm solid #7c8894}.s+p{margin:1.5mm 0 4mm}
.guia{font-size:9.6pt;line-height:1.32}.guia .sub{font-size:11pt}.guia h1{font-size:20pt}.guia h2{font-size:11.5pt;margin-top:2.2mm}.guia li{margin-bottom:1mm}.g{table-layout:fixed}.g th:first-child{width:36mm}.g th:last-child{width:56mm}.g th{font-size:9.5pt}.g{margin-bottom:3mm}
footer{position:absolute;left:18mm;right:18mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#45525f}""".replace("LETRA", letra)
    doc = (f'<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><title>¿Qué tan lejos queda el hospital? {html.escape(nombre)}, {html.escape(prov)}</title><style>{css}</style></head><body>'
           + "\n".join([guia] + h) + "</body></html>\n")
    visible = re.sub(r"<style>.*?</style>|<[^>]+>", " ", doc, flags=re.S)
    if ";" in html.unescape(visible):
        sys.exit("hay un punto y coma en un texto")
    SALIDA.mkdir(parents=True, exist_ok=True)
    sal = SALIDA / f"{codigo}.html"
    sal.write_text(doc, encoding="utf-8", newline="\n")
    chrome = os.environ.get("CHROME", "/opt/pw-browsers/chromium")
    subprocess.run([chrome, "--headless", "--no-sandbox", "--no-pdf-header-footer", f"--print-to-pdf={sal.with_suffix('.pdf')}", sal.as_uri()], check=True, capture_output=True, timeout=90)
    if "--html" not in sys.argv:
        sal.unlink()
    print(f"{nombre}, {prov}: {len(esc)} secundarias en {len(grupos)} puntos, {len(lejos)} a más de 30 km, de {coma(cerca)} a {coma(max(ds))} km. 1 cm = {escala} km")


if __name__ == "__main__":
    if len(sys.argv) < 2 or not re.fullmatch(r"\d{5}", sys.argv[1]):
        sys.exit(__doc__)
    armar(sys.argv[1])
