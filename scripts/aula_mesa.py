"""La mesa de pruebas en papel, "¿Dónde pondrías un hospital más?", con las secundarias rurales de Jujuy: la guía docente, el mapa, la lista con los
círculos para recortar, la ficha de experimento y la hoja de medición, en A4.

Desde el 1 de enero de 2027 (docs/aula/laboratorio/LABORATORIO.md). Se corre a mano y no publica nada en sitio/:

    python scripts/aula_mesa.py                         (con --html deja también la página de la que sale el PDF)

Lee docs/aula/mesa/datos.json (las escuelas y los hospitales de Jujuy, con las tildes que el padrón no escribe, los mismos de la mesa en pantalla) y
escribe docs/aula/mesa/mesa-de-pruebas-en-papel.pdf con Chrome. Controla que contar con el círculo sobre el papel dé lo mismo que la cuenta.
"""
import base64
import html
import json
import math
import os
import re
import subprocess
import sys

import aula_cuadernillo as ac

AQUI = ac.RAIZ / "docs/aula/mesa"
D = json.loads((AQUI / "datos.json").read_text(encoding="utf-8"))
km, coma, e = ac.km, ac.coma, html.escape
E_, W, H = 20, 174, 163                                     # kilómetros por centímetro y tamaño del mapa en milímetros
S, HO = D["s"], D["h"]
far = sorted((s for s in S if s[2] > 30), key=lambda s: -s[2])
n50 = sum(s[2] > 50 for s in far)
an = [a for p, a in ac.contornos() if p["id"][:2] == "38"]
q = [z for d in an for r in d for z in r]
m0, m1 = [(min(z[i] for z in q) + max(z[i] for z in q)) / 2 for i in (0, 1)]
K, C = 111.195 / E_ * 10, math.cos(math.radians(m0))
xy = lambda p: (W / 2 + (p[1] - m1) * K * C, H / 2 - (p[0] - m0) * K)


def prueba(nombre):
    c = next(s for s in S if s[3] == nombre and not s[4])
    k = [(min(s[2], km(s, c)), s[3]) for s in S]
    return sum(km(c, s) <= 30 for s in far), sum(km(c, s) <= 50 for s in far[:n50]), max(k)


def mapa():
    s = [f'<svg viewBox="0 0 {W} {H}" style="width:{W}mm;height:{H}mm" role="img" aria-label="Mapa de Jujuy con sus secundarias rurales y los hospitales públicos con internación">']
    s += [f'<path class="dep" d="{"".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in map(xy, r)) + "Z" for r in d)}"/>' for d in an]
    s += ['<circle class="cer" cx="%.1f" cy="%.1f" r=".9"/>' % xy(p) for p in S if p[2] <= 30]
    hs = []
    for h in HO:
        x, y = xy(h)
        if 3 < x < W - 3 and 3 < y < H - 3 and not any(abs(x - a) + abs(y - b) < 1.5 for a, b in hs):
            hs.append((x, y))
            s.append(f'<g transform="translate({x:.1f} {y:.1f})"><rect class="ho" x="-1.7" y="-1.7" width="3.4" height="3.4"/><path class="cr" d="M0-1.1V1.1M-1.1 0H1.1"/></g>')
    fp, cajas = [xy(p) for p in far], []
    for i, (n, dx, dy, a) in enumerate((("La Quiaca", 3, 0, "start"), ("Abra Pampa", 3, 1, "start"), ("Humahuaca", 3, 1, "start"), ("Tilcara", 3, 1, "start"), ("Susques", -3, 3.4, "end"), ("San Salvador de Jujuy", -3, 1, "end"), ("Libertador General San Martín", 3.5, -3.2, "start"), ("San Pedro de Jujuy", 3, 4.6, "start"))):
        h = next((h for h in HO if h[2].startswith(n.split(" de Jujuy")[0])), None)
        if not h:
            print("sin hospital con ese nombre:", n); continue
        x, y = xy(h); x, y = x + dx, y + dy; w = len(n.replace(" General San Martín", "").replace("Pedro de Jujuy", "Pedro")) * 1.65
        cajas.append((x - (w if a == "end" else w / 2 if a == "middle" else 0), y - 2.6, w, 3.4))
        s.append(f'<text class="lu" x="{x:.1f}" y="{y:.1f}" text-anchor="{a}">{n.replace(" General San Martín", "").replace("Pedro de Jujuy", "Pedro")}</text>')
    choca = lambda a, b: a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]
    obst = [(x - 1.5, y - 1.5, 3, 3) for x, y in fp] + [(x - 1.9, y - 1.9, 3.8, 3.8) for x, y in hs]
    pts, txt = [], []
    for n, (x, y) in enumerate(fp, 1):
        w = 2.1 * len(str(n)) + .3
        for r, g in ((r, g) for r in (3.2, 4.2, 5.4, 6.8, 8.4) for g in range(0, 360, 20)):
            cx, cy = x + r * math.cos(math.radians(g)) * 1.1, y + r * math.sin(math.radians(g))
            c = (cx - w / 2, cy - 1.5, w, 3)
            if not any(choca(c, o) for o in obst + cajas) and 1 < cx < W - 1:
                break
        else:
            sys.exit(f"el número {n} no tiene lugar")
        cajas.append(c)
        if r > 4.2:
            txt.append(f'<path class="gu" d="M{x:.1f} {y:.1f}L{cx - math.cos(math.radians(g)) * 1.9:.1f} {cy - math.sin(math.radians(g)) * 1.7:.1f}"/>')
        pts.append(f'<circle class="le" cx="{x:.1f}" cy="{y:.1f}" r="1.3"/>')
        txt.append(f'<text class="nu" x="{cx:.1f}" y="{cy + 1.15:.1f}">{n}</text>')
    y0 = H - 7
    s += txt + pts + [f'<g class="es"><path d="M6 {y0 - 1.5}V{y0}H36V{y0 - 1.5}M16 {y0 - 1.5}V{y0}M26 {y0 - 1.5}V{y0}"/>' + "".join(f'<text x="{6 + i * 10}" y="{y0 + 3.6}">{E_ * i}{" km" if i == 3 else ""}</text>' for i in range(4)) + "</g></svg>"]
    return "".join(s)


lin = ac.lineas
h_ = lambda c="": f'<i class="h {c}"></i>'
FU = ("Fuentes: Padrón Oficial de Establecimientos Educativos (junio de 2026) y Mapa Educativo Nacional, Secretaría de Educación, y Registro Federal de Establecimientos de Salud "
      "(noviembre de 2026), Ministerio de Salud. Cálculo de Datina.")
def hoja(n, paso, h1, sub, c):
    return f'<section><header><b>{n}</b><span>{paso}</span></header><h1>{h1}</h1><p class="sub">{sub}</p>{c}<footer><span>Datina · datina.com.ar</span><span>{"Guía docente" if n == "D" else f"Hoja {n} de 4"}</span></footer></section>'

fila = lambda a, b, c: f"<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>"
R = {n: prueba(n) for n in ("Casa Colorada", "Cusi Cusi", "Catua", "Valle Grande")}
resp = "".join(f"<tr><th>{n}, N.º {next(i for i, s in enumerate(far, 1) if s[3] == n)}</th><td>{a}</td><td>{b}</td><td>{z}, a {coma(d)} km</td></tr>" for n, (a, b, (d, z)) in R.items())
guia = hoja("D", "Para el docente", "¿Dónde pondrías un hospital más?",
  "Geografía, Matemática o Ciudadanía, de 3.º año en adelante. Una clase de 80 minutos, en equipos.",
  f'<p><b>La idea.</b> Cada equipo ubica un hospital imaginario, escribe qué espera, lo prueba en el mapa y prueba otra vez cambiando solo el lugar. Ningún lugar ayuda a todos: el que más acerca en el noroeste deja a Catua igual de lejos.</p>'
  '<p><b>Por equipo de tres o cuatro:</b> las hojas 1 a 4, tijera, lápiz y regla. Sin internet. Imprimí todo al mismo tamaño, para que el mapa y los círculos coincidan. Con pantalla, la mesa de pruebas reemplaza las hojas 1 y 2.</p>'
  '<table class="g"><thead><tr><th>Minutos</th><th>Qué se hace</th><th>Qué conviene preguntar</th></tr></thead><tbody>'
  + fila("0 a 10, hoja 1", "Miran el mapa. Cada punto negro es una escuela a más de 30 km de un hospital.", "¿Dónde se juntan? ¿Qué no muestra este mapa?")
  + fila("10 a 20, sin hojas", "Cada uno escribe solo por qué cree que pasa. Después lo comparten.", "¿Eso lo sabés, te lo contaron o lo suponés?")
  + fila("20 a 30, hoja 3", "Eligen a quién ayudar primero y por qué.", "¿A quién dejan para después?")
  + fila("30 a 55, hojas 1 a 3", "Prueba 1: eligen el lugar, escriben lo que esperan y recién después apoyan el círculo. Prueba 2: cambian solo el lugar.", "¿Qué resultado los haría cambiar de idea?")
  + fila("55 a 70, hoja 3", "Otro equipo la lee y critica, solo con preguntas.", "¿Quién sigue igual de lejos?")
  + fila("70 a 80, hojas 3 y 4", "Cierran la ficha. La hoja 4 se hace entre clases.", "¿Qué tendría que saber el próximo curso?")
  + '</tbody></table>'
  f'<h2>Lo que da cada lugar</h2><table class="re"><thead><tr><th>Hospital en</th><th>De las {len(far)}, quedan a 30 km o menos</th><th>De las {n50} más aisladas, quedan a 50 km o menos</th><th>La más lejana pasa a ser</th></tr></thead><tbody>{resp}</tbody></table>'
  '<p class="f">Son cuatro ejemplos entre muchos. Con el círculo es normal contar una de más o de menos en el borde.</p>'
  '<h2>Si se traban</h2><ul><li><b>"Falta un hospital y listo."</b> ¿Qué cambiaría una ambulancia, un médico que viaja o un camino mejor? El mapa no lo puede mostrar.</li>'
  '<li><b>"El que suma más gana."</b> Pediles que le expliquen la decisión a alguien de Catua, la número 7.</li><li><b>"No acertamos."</b> Equivocarse en la predicción es parte de la prueba. Lo que vale es explicar la diferencia.</li></ul>'
  '<h2>Lo que hay que saber del dato</h2><p>Mide línea recta, no camino ni minutos. Cuenta escuelas, no alumnos. No figuran salitas, clínicas privadas ni hospitales de Bolivia. Los 30 kilómetros son un corte nuestro, no una norma. Un círculo en el mapa es una simulación: no prueba que un hospital ahí funcione.</p>'
  '<h2>Cuidados</h2><p>Nadie tiene que contar una enfermedad ni una urgencia. Las charlas de la hoja 4 las acuerda un adulto de la escuela. Las hojas no llevan nombres y quedan en la escuela.</p>'
  '<h2>Cómo evaluar</h2><p>Un punto por cada una: escribieron la predicción antes de probar. Explican la diferencia con lo que pasó. Nombran a quién no ayuda su lugar. Otro equipo puede repetir la prueba leyendo solo la ficha. La opción "ninguna", bien explicada, vale lo mismo.</p>'
  f'<p class="f">{FU} Material de prueba: todavía no se usó en un aula.</p>').replace("<section>", '<section class="guia">')

h1 = hoja(1, "Mirar y probar", "¿Dónde pondrías un hospital más?", f"Las {len(S)} secundarias rurales de Jujuy y los hospitales públicos con internación.",
  f'<div class="mapa">{mapa()}</div><p class="ley"><span><i class="k1"></i> A más de 30 km de un hospital ({len(far)})</span><span><i class="k2"></i> A 30 km o menos ({len(S) - len(far)})</span><span><i class="k3">+</i> Hospital</span></p>'
  f'<ol><li>El número 1 es la escuela más lejana. ¿En qué parte de la provincia se juntan las {n50} primeras? {h_("l")}</li>'
  '<li>Elegí un lugar para el hospital y anotalo en la ficha, con lo que esperás que pase. Todavía no midas.</li>'
  '<li>Apoyá el centro del círculo en ese lugar, marcá el borde con lápiz y sacalo. Contá los puntos negros que quedaron adentro.</li></ol>'
  '<p class="f">Las distancias son en línea recta. Cada centímetro son 20 kilómetros si la hoja se imprimió sin achicar. Si se achicó, guiate por la escala dibujada.</p>')

def lista(a, b):
    f = []
    for n, s in list(enumerate(far, 1))[a:b]:
        h = min(HO, key=lambda h: km(s, h))
        f.append(f'<tr{" class=co" if n == n50 else ""}><td>{n}</td><td>{e(s[3])}</td><td>{e(h[2].replace("Libertador General San Martín", "Libertador"))}</td><td>{coma(s[2])}</td></tr>')
    return '<table class="d"><thead><tr><th>N.º</th><th>Lugar</th><th>Hospital más cercano</th><th>km</th></tr></thead><tbody>' + "".join(f) + "</tbody></table>"
def circ(u):
    r = u / E_ * 10
    return (f'<svg viewBox="{-r - 1} {-r - 1} {2 * r + 2} {2 * r + 2}" style="width:{2 * r + 2}mm;height:{2 * r + 2}mm" role="img" aria-label="Círculo de {u} kilómetros"><circle class="ci" r="{r}"/><path class="ce" d="M-2.5 0H2.5M0-2.5V2.5"/>'
            f'<text class="ct" y="{r * .55:.1f}">{u} km</text></svg>')
h2 = hoja(2, "Mirar y probar", f"Las {len(far)} escuelas que quedan lejos", f"Distancia en línea recta al hospital público con internación más cercano. Las {n50} primeras están a más de 50 kilómetros.",
  f'<div class="dos">{lista(0, 18)}{lista(18, 36)}</div><p class="f">{FU}</p>'
  f'<h2>Los círculos para recortar</h2><div class="ccs">{circ(30)}{circ(50)}<div><p><b>El de 30 km</b> muestra qué escuelas dejarían de estar lejos.</p><p><b>El de 50 km</b> sirve para las {n50} más aisladas: ¿cuántas quedan adentro?</p>'
  '<p>Pinchá el centro con la punta del lápiz para ubicarlo bien.</p></div></div>'
  f'<h2>Lo que estos números no dicen</h2><p>¿Qué haría falta saber antes de decidir?</p>{lin(2)}')

op = lambda *t: "".join(f'<span class="op"><i></i>{x}</span>' for x in t)
def pr(n):
    return (f'<div class="pr"><h3>Prueba {n}</h3><p>Lo ponemos en {h_("m")}</p><p class="an">Antes de medir</p><p>Esperamos que queden a 30 km o menos {h_("c")} de las {len(far)}, porque</p>{lin(2)}'
            f'<p>Cambiaríamos de idea si</p>{lin(1)}<p class="an">Después de medir</p><p>Quedaron a 30 km o menos: {h_("c")}</p><p>De las {n50} primeras, a 50 km o menos: {h_("cc")}</p>'
            f'<p>¿Quién sigue lejos? N.º {h_("s")}</p><p>¿Por qué creemos que dio eso?</p>{lin(2)}</div>')
h3 = hoja(3, "La ficha", "Ficha de experimento", "Una carilla que otro curso pueda leer, repetir y seguir sin llamarlos.",
  f'<p><b>La pregunta:</b> ¿dónde pondríamos un hospital público con internación más en Jujuy? <span class="gr">Para repetirla hacen falta el mapa de la hoja 1 y los círculos de la hoja 2.</span></p><p>Curso {h_("m2")} Fecha {h_("s")} Seguimos el trabajo de {h_("m2")}</p>'
  f'<p><b>¿A quién queremos ayudar primero?</b></p><p>{op("A la mayor cantidad de escuelas", "A las más aisladas", "A la más lejana de todas")}</p><p>Porque {h_("xx")}</p>'
  f'<div class="dos pp">{pr(1)}{pr(2)}</div><p class="f">En la prueba 2 se cambia una sola cosa: el lugar.</p>'
  f'<p><b class="et">Nos quedamos con</b>{op("La prueba 1", "La prueba 2", "Ninguna, otra solución")}</p><p>Porque {h_("xx")}</p>{lin(1)}'
  f'<p class="sp"><b class="et">Lo que esperábamos</b>{op("Se sostuvo", "No se sostuvo", "No alcanza para saber")}</p>'
  f'<p><b>Lo que falta averiguar y dejamos para el próximo curso</b></p>{lin(2)}')
h4 = hoja(4, "Medir", "¿Cuánto se tarda de verdad?", "El mapa sabe la línea recta. El camino y los minutos los sabe la gente del lugar.",
  f'<p>Desde {h_("l")} hasta el hospital de {h_("l")}</p><p>Línea recta, según el mapa: {h_("s")} km. <span class="gr">En Jujuy está en la hoja 2. En otro lugar, medila con regla sobre un mapa con escala.</span></p>'
  '<h2>Tres maneras de averiguarlo</h2><ul><li>Preguntarle a alguien que haga ese camino.</li><li>Seguir la ruta en un mapa, no en línea recta.</li><li>Anotarlo en un viaje que se iba a hacer igual, con un adulto. Nadie viaja solo para completar esta hoja.</li></ul>'
  '<table class="me"><thead><tr><th>Fecha y hora</th><th>¿Cómo viajó?</th><th>Km por camino</th><th>Minutos</th><th>¿Seco, lluvia o nieve?</th><th>¿Medido o contado?</th></tr></thead><tbody>' + ("<tr>" + "<td></td>" * 6 + "</tr>") * 5 + "</tbody></table>"
  f'<h2>Comparar</h2><p>El camino más corto que anotamos tiene {h_("s")} km. Son {h_("s")} km más que la línea recta.</p><p>El viaje más rápido fue de {h_("s")} minutos y el más lento, de {h_("s")}. La diferencia se explica por</p>{lin(1)}'
  f'<p>¿Cambia esto el lugar que eligieron en la ficha? ¿Por qué?</p>{lin(2)}'
  '<h2>¿Encontraron un error?</h2><p>Si el hospital no está donde dice el mapa, el docente puede avisarlo en datina.com.ar, en "Avisar de un error", con la dirección y la fuente.</p>'
  f'<p>Lo que vimos y cómo lo comprobamos</p>{lin(2)}<p class="f">Es una medición del curso y no representa a la provincia. No se anotan nombres ni motivos de salud.</p>')

L = base64.b64encode((ac.RAIZ / "scripts/fuentes/web/roboto-flex-latin.woff2").read_bytes()).decode()
css = '@font-face{font-family:RF;src:url(data:font/woff2;base64,' + L + ''') format("woff2");font-weight:100 1000;font-stretch:25% 151%}
@page{size:A4;margin:0}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;color:#17202a;font:400 11pt/1.4 RF,Roboto,Verdana,sans-serif}
section{position:relative;width:210mm;height:297mm;padding:12mm 18mm 16mm;background:#fff;overflow:hidden;break-after:page}section:last-child{break-after:auto}
header{display:flex;align-items:center;gap:3mm;font-weight:600;color:#22609a}header b{display:grid;place-items:center;width:8mm;height:8mm;border-radius:50%;background:#f6b40e;color:#17202a;font-size:12pt}
h1{font-size:23pt;line-height:1.08;margin:2.5mm 0 1.5mm}h2{font-size:13pt;margin:4mm 0 1mm;line-height:1.2}h3{font-size:13pt;margin:0 0 1mm}p{margin:0 0 2mm}.sub{font-size:12pt;margin-bottom:3mm}
ol,ul{margin:0;padding-left:5.5mm}li{margin-bottom:1.5mm}.f{font-size:8.5pt;line-height:1.35;color:#45525f}.gr{color:#45525f;font-size:9.5pt}
.lin{display:block;height:7.3mm;border-bottom:.25mm solid #7c8894}.lin+p{margin-top:2mm}.h{display:inline-block;border-bottom:.25mm solid #7c8894;height:1.1em;width:20mm}.h.c{width:13mm}.h.cc{width:9mm}.h.xx{width:156mm}.h.s{width:22mm}.h.m{width:46mm}.h.m2{width:34mm}.h.l{width:56mm}
.mapa{line-height:0}.dep{fill:#eef5fb;stroke:#9db4c8;stroke-width:.25}.cer{fill:#fff;stroke:#45525f;stroke-width:.3}.le{fill:#17202a;stroke:#fff;stroke-width:.25}.ho{fill:#f6b40e;stroke:#17202a;stroke-width:.3}.cr{stroke:#17202a;stroke-width:.65}.gu{stroke:#5b6976;stroke-width:.2}
.nu{font:700 3.2px RF;text-anchor:middle;fill:#17202a;paint-order:stroke;stroke:#eef5fb;stroke-width:.5}.lu{font:500 2.9px RF;fill:#22609a;paint-order:stroke;stroke:#eef5fb;stroke-width:.6}.es path{fill:none;stroke:#17202a;stroke-width:.35}.es text{font:500 3px RF;text-anchor:middle}
.ley{display:flex;gap:8mm;font-size:9.5pt;margin:1.5mm 0 3mm}.ley span{display:flex;align-items:center;gap:1.5mm}.ley i{font-style:normal}.k1,.k2{width:3mm;height:3mm;border-radius:50%;background:#17202a}.k2{width:2.2mm;height:2.2mm;background:#fff;border:.3mm solid #45525f}.k3{display:grid;place-items:center;width:4mm;height:4mm;background:#f6b40e;border:.3mm solid #17202a;font-weight:800;line-height:1}
table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:1mm 2mm 1mm 0;border-bottom:.2mm solid #b9c3cd}thead th{border-bottom:.4mm solid #17202a;font-size:9.5pt}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.d{font-size:9.2pt;line-height:1.2;white-space:nowrap;margin-bottom:2mm}.d td:last-child,.d th:last-child{text-align:right;font-variant-numeric:tabular-nums;padding-right:0}.d .co td{border-bottom:.5mm solid #17202a}
.ccs{display:flex;align-items:center;gap:7mm;margin-top:2mm}.ccs svg{flex:none}.ci{fill:#fff;stroke:#17202a;stroke-width:.3;stroke-dasharray:1.6 1}.ce{stroke:#17202a;stroke-width:.3}.ct{font:600 4px RF;text-anchor:middle}
.op{display:inline-flex;vertical-align:middle;align-items:center;gap:1.5mm;margin-right:6mm}.op i{width:4mm;height:4mm;border:.3mm solid #17202a}.et{margin-right:4mm}.pp{margin:3mm 0 1.5mm;gap:6mm}.pr{border:.3mm solid #7c8894;padding:3mm 4mm 4mm}.pr .h.m{width:42mm}.an{font-weight:700;color:#22609a;margin:3mm 0 1mm}.sp{margin-top:4mm}
.me{margin:3mm 0}.me th{font-size:9pt;width:16.6%}.me td{height:10mm;border:.25mm solid #7c8894}
.guia{font-size:9.7pt;line-height:1.34;padding-top:9mm}.guia td,.guia th{padding-top:.7mm;padding-bottom:.7mm}.guia p{margin-bottom:1.4mm}.guia .f{font-size:8.5pt}.guia .sub{font-size:11pt;margin-bottom:2mm}.guia h1{font-size:20pt}.guia h2{font-size:11.5pt;margin-top:2.2mm;margin-bottom:.5mm}.guia li{margin-bottom:.6mm}.g{margin-bottom:2mm}.g th:first-child{width:36mm}.g th:last-child{width:54mm}.re th,.re td{width:25%}
footer{position:absolute;left:18mm;right:18mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#45525f}'''
doc = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>¿Dónde pondrías un hospital más? Jujuy</title><style>' + css + "</style></head><body>" + guia + h1 + h2 + h3 + h4 + "</body></html>"
if ";" in html.unescape(re.sub(r"<style>.*?</style>|<[^>]+>", " ", doc, flags=re.S)):
    sys.exit("hay un punto y coma en un texto")
sal = AQUI / "mesa-de-pruebas-en-papel.html"
sal.write_text(doc, encoding="utf-8", newline="\n")
subprocess.run([os.environ.get("CHROME", "/opt/pw-browsers/chromium"), "--headless", "--no-sandbox", "--no-pdf-header-footer", f"--print-to-pdf={sal.with_suffix('.pdf')}", sal.as_uri()], check=True, capture_output=True, timeout=90)
if "--html" not in sys.argv:
    sal.unlink()
print(f"{len(far)} escuelas a más de 30 km, {n50} a más de 50. Las cuatro pruebas de la guía: {R}")
# lo que se cuenta con el círculo sobre el papel tiene que dar lo mismo que la cuenta
for c in far:
    d = lambda s: math.dist(xy(c), xy(s)) / 10 * E_
    pap, cta = (sum(d(s) <= 30 for s in far), sum(d(s) <= 50 for s in far[:n50])), prueba(c[3])[:2]
    if pap != cta: print("papel distinto", c[3], pap, cta)
