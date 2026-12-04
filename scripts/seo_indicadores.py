"""Las páginas de un indicador en una provincia (4 de diciembre de 2026, estrategia de posicionamiento: docs/roadmap/SEO_Y_CONTACTO.md).

Una página por jurisdicción para dos preguntas que la gente escribe en el buscador: ¿cuánta pobreza hay en Chaco? y ¿cuánto se gana en Chaco?
(`pobreza-en-chaco`, `salarios-en-chaco`). Cada una lleva la cifra de esa jurisdicción, su puesto entre las 24, la comparación con el país, las
advertencias de la fuente, la lista de las 24 con enlace a la de cada una y las tablas para descargar. Todo el texto sale de las tablas de
fichas.json y de su resumen: no hay cifras escritas a mano, y todo queda escrito en el HTML (no hace falta JavaScript).

No arma páginas de suicidio ni de ningún tema sensible.
"""
import html
from decimal import Decimal, ROUND_HALF_UP

e = lambda t: html.escape(str(t), quote=True)


def _mitad_arriba(x, dec):
    q = Decimal(1).scaleb(-dec)
    return Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP)


def num(x, dec=1):
    """Número con coma decimal y punto de miles; sin ',0' (decisión del autor del 2 de diciembre de 2026: «10%», no «10,0%»)."""
    d = _mitad_arriba(x, dec)
    if dec and d == d.to_integral_value():
        d = d.quantize(Decimal(1))
    s = f"{d:,}".replace(",", "§").replace(".", ",").replace("§", ".")
    return s.replace("-", "−")


pct = lambda x, dec=1: num(x, dec) + "%"
pesos = lambda x: "$" + num(x, 0)

CLAVES = {"pobreza": "pobreza-en-", "salarios": "salarios-en-"}


def _puesto(valor, todos):
    """Puesto de `valor` entre `todos`, de mayor a menor (1 es el más alto)."""
    return 1 + sum(1 for t in todos if t > valor)


def _extremos(puesto, n, alto, bajo):
    """«La más alta es X y la más baja, Y», sin nombrar a la jurisdicción de la página como si fuera otra."""
    if puesto == 1:
        return f"Es la más alta. La más baja es {bajo}."
    if puesto == n:
        return f"Es la más baja. La más alta es {alto}."
    return f"La más alta es {alto} y la más baja, {bajo}."


def _lista(filas, actual, pagina_de, valor_de, fmt, tope):
    """Las 24 jurisdicciones de mayor a menor, cada una con su barra y el enlace a su página. La actual va marcada."""
    li = []
    for f in sorted(filas, key=lambda f: -valor_de(f)):
        v = valor_de(f)
        ancho = max(0.0, min(100.0, 100.0 * v / tope)) if tope else 0
        nombre = e(f["territorio"])
        if f["codigo_indec"] == actual:
            li.append(f'<li class="rank-actual" aria-current="true"><span class="rank-nombre">{nombre}</span>'
                      f'<span class="rank-barra"><i style="width:{ancho:.1f}%"></i></span><span class="rank-valor">{fmt(v)}</span></li>')
        else:
            li.append(f'<li><a class="rank-nombre" href="{pagina_de(f["codigo_indec"])}">{nombre}</a>'
                      f'<span class="rank-barra"><i style="width:{ancho:.1f}%"></i></span><span class="rank-valor">{fmt(v)}</span></li>')
    return '<ol class="rank-lista">' + "".join(li) + "</ol>"


def _pie(fuente, csv, extra=""):
    return (f'<div class="pie"><span>Fuente: {e(fuente)}</span><a href="datos/{csv}" download>Descargar tabla (CSV)</a>{extra}</div>')


def pobreza(cod, datos, resumen, pagina_de, enlaces):
    """(título de la página, título para Google, descripción, cifra y leyenda para la imagen al compartir, marcado) de la pobreza de `cod`."""
    filas = datos["pobreza_provincias"]
    f = next(x for x in filas if x["codigo_indec"] == cod)
    r = resumen["pobreza_aglomerados"]
    n = f["territorio"]
    sem = r["semestre"]
    pais = r["pais"]
    puesto = _puesto(f["pobreza"], [x["pobreza"] for x in filas])
    alto, bajo = r["prov_max"], r["prov_min"]
    dif = round(f["pobreza"] - pais, 1)
    if abs(dif) < 0.05:
        comp = f"igual al promedio de los 31 aglomerados urbanos del país ({pct(pais)})"
    else:
        comp = (f"{num(abs(dif))} puntos porcentuales {'por encima' if dif > 0 else 'por debajo'} del promedio de los 31 aglomerados urbanos del país "
                f"({pct(pais)})")
    ag = f["aglomerados"]
    cuidado = n in r.get("prov_cuidado", []) or f["cv_pobreza_max"] > 16
    aviso = ""
    if cuidado:
        aviso = (f'<p class="ind-aviso"><strong>Cifra menos precisa.</strong> La estimación de al menos uno de los aglomerados de {e(n)} tiene un '
                 f'coeficiente de variación de {num(f["cv_pobreza_max"])}%: la encuesta tiene pocos casos ahí. Conviene leerla como un orden de magnitud y no como '
                 f'una cifra exacta.</p>')
    lead = (f"En el {sem}, el {pct(f['pobreza'])} de las personas que viven en {e(ag)} estaba bajo la línea de pobreza y el {pct(f['indigencia'])} bajo la de "
            f"indigencia. Es el puesto {puesto} entre las 24 jurisdicciones, ordenadas de la pobreza más alta a la más baja: {comp}. "
            + _extremos(puesto, len(filas), f"{e(alto[0])} ({pct(alto[1])})", f"{e(bajo[0])} ({pct(bajo[1])})"))
    nota = ("Personas en hogares cuyos ingresos no alcanzan la canasta básica total (pobreza) o la canasta básica alimentaria (indigencia), según la Encuesta "
            "Permanente de Hogares del INDEC. La encuesta releva 31 aglomerados urbanos y no mide las zonas rurales ni las ciudades chicas, así que esta cifra "
            f"no describe toda la provincia. La pobreza por provincia es un cálculo de Datina, no un dato del INDEC: junta los aglomerados de la encuesta de "
            f"cada provincia ({e(ag)}), cada uno pesado por las personas que representa ({num(f['personas_aglomerados'], 0)} en total). "
            "San Nicolás-Villa Constitución, que abarca dos provincias, no entra en ninguna. La pobreza se mide por hogar: una persona es pobre si su hogar lo es. "
            "Un cambio de un semestre a otro puede estar dentro del margen de error de la encuesta.")
    tope = max(x["pobreza"] for x in filas)
    seccion = (
        f'<section class="ind-pagina" id="{e(cod)}-pobreza" aria-labelledby="ind-tit">'
        f'<h2 id="ind-tit">¿Cuánta pobreza hay en {e(n)}?</h2>'
        f'<p class="ficha-sub">Personas bajo la línea de pobreza en los aglomerados urbanos de {e(n)}, {sem}</p>'
        f'<p class="ind-cifra"><span class="ind-num">{pct(f["pobreza"])}</span><span class="ind-que">de las personas, bajo la línea de pobreza '
        f'({pct(f["indigencia"])} bajo la de indigencia)</span></p>'
        f'<p class="lead">{lead}</p>{aviso}'
        f'<h2 class="ind-sub">Las 24 jurisdicciones, de mayor a menor pobreza</h2>'
        + _lista(filas, cod, lambda c: pagina_de("pobreza", c), lambda x: x["pobreza"], pct, tope) +
        f'<p class="nota">{nota}</p>'
        + _pie("INDEC, Encuesta Permanente de Hogares, incidencia de la pobreza y la indigencia", "pobreza_provincias.csv") +
        f'<p class="ind-mas">Más sobre {e(n)}: {enlaces}</p>'
        '</section>')
    titulo = f"¿Cuánta pobreza hay en {n}?"
    google = f"Pobreza en {n}: cuántas personas son pobres | Datina"
    descr = (f"El {pct(f['pobreza'])} de las personas de {ag} estaba bajo la línea de pobreza en el {sem}: el puesto {puesto} entre las 24 jurisdicciones. "
             f"Con la indigencia, la comparación con el país, la fuente y la tabla para descargar.")
    return titulo, google, descr, (pct(f["pobreza"]), f"de las personas bajo la línea de pobreza en {n}, {sem}"), seccion


def salarios(cod, datos, resumen, pagina_de, enlaces):
    """Lo mismo, para el salario del empleo privado registrado."""
    filas = [x for x in datos["salarios_provincias"] if x["codigo_indec"] != "00"]
    f = next(x for x in filas if x["codigo_indec"] == cod)
    r = resumen["salarios"]
    n = f["territorio"]
    mes, ant = r["mes"], r["ant"]
    puesto = _puesto(f["salario"], [x["salario"] for x in filas])
    pais = r["pais"]
    cociente = f["salario"] / pais
    if abs(cociente - 1) < 0.005:
        comp = f"igual al promedio del país ({pesos(pais)})"
    else:
        comp = f"un {pct(abs(cociente - 1) * 100, 0)} {'más' if cociente > 1 else 'menos'} que el promedio del país ({pesos(pais)})"
    v = f["var_real_12m"]
    if abs(v) < 0.05:
        var = f"Descontada la inflación, no cambió respecto de {ant}."
    else:
        var = (f"Descontada la inflación, {'subió' if v > 0 else 'bajó'} un {pct(abs(v))} respecto de {ant}, el mismo mes del año anterior "
               f"(el salario de {ant} era de {pesos(f['salario_ant'])} en pesos de ese mes).")
    alto, bajo = r["top"], r["bajo"]
    lead = (f"En {mes}, la remuneración bruta promedio de los asalariados registrados del sector privado de {e(n)} fue de {pesos(f['salario'])} por mes, "
            f"{comp}. Es el puesto {puesto} entre las 24 jurisdicciones, de mayor a menor. "
            + _extremos(puesto, len(filas), f"{e(alto[0])} ({pesos(alto[1])})", f"{e(bajo[0])} ({pesos(bajo[1])})") + f" {var}")
    nota = ("Remuneración bruta promedio por todo concepto (antes de los aportes y las contribuciones) de los asalariados registrados del sector privado, por puesto "
            "de trabajo: una persona con dos empleos cuenta dos veces. Cada puesto se cuenta en la provincia donde el trabajador está declarado. Es un promedio y no "
            "una mediana, así que unos pocos sueldos muy altos lo suben. Junio y diciembre incluyen el aguinaldo: por eso la comparación entre provincias usa "
            f"{mes}, el último mes sin aguinaldo. No incluye el empleo público ni el trabajo no registrado. Los dos últimos años son provisorios. "
            "La variación real descuenta la inflación del INDEC del país: no considera diferencias de precios entre provincias.")
    tope = max(x["salario"] for x in filas)
    seccion = (
        f'<section class="ind-pagina" id="{e(cod)}-salarios" aria-labelledby="ind-tit">'
        f'<h2 id="ind-tit">¿Cuánto se gana en {e(n)} en un empleo privado registrado?</h2>'
        f'<p class="ficha-sub">Salario bruto promedio de los asalariados registrados del sector privado de {e(n)}, {mes}</p>'
        f'<p class="ind-cifra"><span class="ind-num">{pesos(f["salario"])}</span><span class="ind-que">por mes, bruto, en promedio</span></p>'
        f'<p class="lead">{lead}</p>'
        f'<h2 class="ind-sub">Las 24 jurisdicciones, de mayor a menor salario</h2>'
        + _lista(filas, cod, lambda c: pagina_de("salarios", c), lambda x: x["salario"], pesos, tope) +
        f'<p class="nota">{nota}</p>'
        + _pie("Observatorio de Empleo y Dinámica Empresarial (OEDE), Secretaría de Trabajo, con datos del SIPA, e INDEC, índice de precios al consumidor",
               "salarios_provincias.csv") +
        f'<p class="ind-mas">Más sobre {e(n)}: {enlaces}</p>'
        '</section>')
    titulo = f"¿Cuánto se gana en {n} en un empleo privado registrado?"
    google = f"Salarios en {n}: cuánto se gana en un empleo registrado | Datina"
    descr = (f"El salario bruto promedio de un empleo privado registrado en {n} fue de {pesos(f['salario'])} por mes en {mes}: el puesto {puesto} entre las 24 "
             f"jurisdicciones. Con la variación real, la comparación con el país, la fuente y la tabla para descargar.")
    return titulo, google, descr, (pesos(f["salario"]), f"por mes, salario bruto promedio del empleo privado registrado en {n}, {mes}"), seccion
