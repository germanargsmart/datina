"""Las dos páginas de la edición en inglés que son una lista armada por 03 (docs/roadmap/INGLES.md, 29 de diciembre de 2026): Artículos y el Catálogo de
datos. Las llama scripts/ingles.py antes de pasar el resto de la página.

Artículos: la lista lleva a cada uno, con "In Spanish" en los que todavía no están en inglés (los que no están en "paginas" de textos.json). Cada respuesta corta la calcula el armado castellano
(DATINA_ARMADO_ARTICULOS, scripts/partes/articulos.js) y acá se pasa al inglés la oración ya escrita, forma por forma: las cifras se copian, con el formato
del inglés, y no se vuelven a calcular. Una respuesta con otra forma, o con una palabra que no está en las listas de abajo, frena el armado.

Catálogo: cada tabla con su pregunta, su descripción, su fuente y su nota. Las de una ficha salen de su inglés en "fichas" de textos.json, y las demás, de
"catalogo" (por la huella de su castellano). Los archivos, los nombres de las columnas y lo que dicen adentro quedan en castellano (decisión del autor): van
marcados con lang="es" y la página lo dice."""
import html, re, unicodedata

from ingles import MES_EN, MES_ES, NOM_PROV, FallaArticulo, FallaIngles, _completar, _ficha, _sep_y, huella, periodo, piezas

_N = r"-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:,\d+)?"
_MES = "(?:" + "|".join(MES_ES) + ")"
_FECHA = rf"(?:(?:\d{{1,2}} de )?{_MES} de )?\d{{4}}"


def num(s):
    """"1.234,5" en inglés: "1,234.5"."""
    if not re.fullmatch(_N, s):
        raise FallaIngles(f'"{s}" no es un número')
    return s.translate(str.maketrans(".,", ",."))


def lista_en(xs):
    return xs[0] if len(xs) == 1 else " and ".join(xs) if len(xs) == 2 else ", ".join(xs[:-1]) + " and " + xs[-1]


def _nom(p):
    return NOM_PROV.get(p) or re.sub(r"^Gran ", "Greater ", p)


# ---------- las respuestas de los artículos ----------
_RESP = {"Sí": "Yes", "En parte": "In part", "Apenas": "Only slightly", "No hay un patrón claro": "There is no clear pattern",
         "No: la relación va en sentido contrario": "No: the relationship runs the other way"}
_FUERZA = {"fuerte": "strong", "moderada": "moderate", "débil": "weak", "casi nula": "nearly nonexistent"}
_PLURAL = {"fuertes": "strong", "moderadas": "moderate", "débiles": "weak", "casi nulas": "nearly nonexistent"}
_REG = {"el Gran Buenos Aires": "Greater Buenos Aires", "la región Pampeana": "the Pampas region", "el Noreste": "the Northeast", "el Noroeste": "the Northwest",
        "Cuyo": "Cuyo", "la Patagonia": "Patagonia"}
_UNIDADES = {"capitales": "capitals", "jurisdicciones": "jurisdictions"}
# lo que compara cada cruce: el primer dato (lx en ART) con más y con menos, entero y corto, y el segundo (ly) con su unidad (uy)
_LX = {"desocupación": ("higher unemployment", "lower unemployment", "higher unemployment", "lower unemployment"),
       "pobreza": ("higher poverty", "lower poverty", "higher poverty", "lower poverty"),
       # (la segunda parte de los artículos con dos cruces no sale en las tarjetas, pero sí en el artículo en inglés: scripts/en/partes/cruce.js usa estas listas)
       "empleo": ("a higher employment rate", "a lower employment rate", "a higher rate", "a lower rate"),
       "departamentos": ("a higher share of apartments", "a lower share of apartments", "a higher share", "a lower share"),
       "ATN por habitante": ("more ATN funding per resident", "less ATN funding per resident", "more", "less"),
       "exportaciones por habitante": ("higher exports per resident", "lower exports per resident", "higher exports", "lower exports"),
       "hogares con cloacas": ("a higher share of households with sewer connections", "a lower share of households with sewer connections", "a higher share",
                              "a lower share"),
       "personas sin obra social ni prepaga": ("a higher share of people without health insurance or a government health plan",
                                              "a lower share of people without health insurance or a government health plan", "a higher share", "a lower share"),
       "hogares con internet": ("a higher share of households with internet", "a lower share of households with internet", "a higher share", "a lower share"),
       "inversión en educación por alumno": ("higher spending on education per student", "lower spending on education per student", "higher spending", "lower spending")}
_LY = {"pobreza": "Poverty", "hogares que alquilan": "Households that rent", "apoyo al presupuesto": "Support for the budget",
       "empleo privado registrado": "Registered private-sector employment", "mortalidad infantil": "Infant mortality", "esperanza de vida": "Life expectancy",
       "maternidad adolescente": "Births to teenage mothers",
       "chicos con nivel satisfactorio o avanzado en matemática": "Children at a satisfactory or advanced level in math"}
_UY = {"de las personas": "of people", "de los hogares": "of households", "de los votos": "of votes",
       "asalariados cada 100 habitantes": "employees per 100 residents", "muertes cada 1.000 nacidos vivos": "deaths per 1,000 live births", "años": "years",
       "de los nacimientos": "of births", "de los chicos de 6° grado": "of 6th graders"}


def marcas_cruce():
    """Las palabras de las respuestas de los cruces, para las oraciones de los artículos (scripts/en/partes/cruce.js): el artículo y su tarjeta dicen lo mismo."""
    return {"__CRUCE_LX__": _LX, "__CRUCE_LY__": _LY, "__CRUCE_UY__": _UY, "__CRUCE_UNIDADES__": _UNIDADES}


def _de(dic, k, que):
    if k not in dic:
        raise FallaIngles(f'artículos: {que} "{k}" no tiene inglés (scripts/ingles_listas.py)')
    return dic[k]


def _cruce(m):
    """"Pobreza en las 12 capitales con más desocupación: una mediana de 34,7% de las personas. En las 12 con menos: 34,5%." """
    ly, h, u, d1, lx, v1, py, uy, h2, d2, v2, py2, resto, fza = (m[k] for k in ("ly", "h", "u", "d1", "lx", "v1", "py", "uy", "h2", "d2", "v2", "py2", "resto", "fza"))
    if h != h2 or py != py2 or d1 == d2:
        raise FallaIngles(f"artículos: la comparación de las dos mitades no cierra: {m[0]}")
    x = _de(_LX, lx, "el dato")
    a, b = (x[0], x[3]) if d1 == "más" else (x[1], x[2])
    s = (f"{_de(_LY, ly[0].lower() + ly[1:], 'el dato')} in the {h} {_UNIDADES[u]} with {a}: a median of {num(v1)}{py} {_de(_UY, uy, 'la unidad')}. "
         f"In the {h} with {b}: {num(v2)}{py}.")
    return s + (f" Without {_nom(resto)}, the relationship becomes {_FUERZA[fza]}." if resto else "")


_NUM_LETRAS = {"un": "one", "uno": "one", "dos": "two", "tres": "three", "cuatro": "four", "cinco": "five", "seis": "six", "siete": "seven", "ocho": "eight", "nueve": "nine"}


def _mitades(m):
    """"Mediana de 2022: 28,8% donde hay más departamentos, 20,3% donde menos" (la primera fila de las Historias de la portada)"""
    if m["d1"] == m["d2"]:
        raise FallaIngles(f"portada: la comparación de las dos mitades no cierra: {m[0]}")
    x = _de(_LX, m["lx"], "el dato")
    a, b = (x[0], x[3]) if m["d1"] == "más" else (x[1], x[2])
    uni = f' {_de(_UY, m["uy"], "la unidad")}' if m["uy"] else ""
    pres = re.fullmatch(r"los presupuestos de (\d{4}) a (\d{4})", m["per"])
    per = f"the {pres[1]} through {pres[2]} budgets" if pres else periodo(m["per"])
    return f'Median for {per}: {num(m["v1"])}{m["py"]}{uni} in places with {a}, {num(m["v2"])}{m["py2"]} in those with {b}'


def _corte(m):
    """"La Corte desde abril de 2025: dos por Mauricio Macri, uno por Néstor Kirchner y dos lugares vacantes": quién designó a los jueces de hoy (portada)"""
    out = []
    for parte in re.split(r", | y (?=(?:un|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve) )", m[2]):
        n, _, resto = parte.partition(" ")
        en = _de(_NUM_LETRAS, n.lower(), "el número")
        out.append(f"{en} vacant {'seat' if n == 'un' else 'seats'}" if resto.startswith("lugar") else f"{en} {'by' if out else 'justice appointed by' if en == 'one' else 'justices appointed by'} {resto[4:]}")
    t = lista_en(out)
    # con los lugares vacantes al final de tres partes o más va una coma: sin ella parecen del último presidente
    if len(out) > 2 and "vacant" in out[-1]:
        t = f"{', '.join(out[:-1])}, and {out[-1]}"
    return f"The court since {periodo(m[1])}: {t}"


def _pesos(s):
    m = re.fullmatch(rf"({_N}) (mil pesos|millones de pesos)", s)
    if not m:
        raise FallaIngles(f'artículos: "{s}" no es una cantidad de pesos')
    return f"{num(m[1])} {'thousand' if m[2] == 'mil pesos' else 'million'} pesos"


_CRUCE = (rf"(?P<ly>[^:.]+) en las (?P<h>\d+) (?P<u>capitales|jurisdicciones) con (?P<d1>más|menos) (?P<lx>[^:]+): una mediana de (?P<v1>{_N})(?P<py>%?) (?P<uy>[^.]+(?:\.000[^.]+)?)\. "
          rf"En las (?P<h2>\d+) con (?P<d2>más|menos): (?P<v2>{_N})(?P<py2>%?)\.(?: Sin (?P<resto>[^,]+), la relación pasa a ser (?P<fza>fuerte|moderada|débil|casi nula)\.)?")
_FZA = "(fuerte|moderada|débil|casi nula)"
_mas = lambda s, mas="more", menos="fewer": mas if s == "más" else menos
# cada forma con su expresión exacta, y cómo se dice en inglés. Una respuesta puede ser la palabra de _RESP y una de estas, o una sola
_FORMAS = [
    (_CRUCE, _cruce),
    (rf"Del ({_N})% del PBI por habitante de Europa occidental en (\d{{4}})-(\d{{4}}) al ({_N})% en (\d{{4}})-(\d{{4}})(\.?)",
     lambda m: f"From {num(m[1])}% of Western Europe's GDP per capita in {m[2]}–{m[3]} to {num(m[4])}% in {m[5]}–{m[6]}{m[7]}"),
    (rf"En ([^:]+): el ({_N})% de las mujeres de 25 a 54 años tiene empleo, frente al ({_N})% en ([^.]+)\.",
     lambda m: f"In {_nom(m[1])}: {num(m[2])}% of women ages 25 to 54 are employed, compared with {num(m[3])}% in {_nom(m[4])}."),
    # las frases de las Historias de la portada (31 de diciembre de 2026)
    (rf"Mediana del? (?P<per>[^:]+): (?P<v1>{_N})(?P<py>%?)(?: (?P<uy>[^:]+?))? donde hay (?P<d1>más|menos) (?P<lx>[^:]+), (?P<v2>{_N})(?P<py2>%?) donde (?P<d2>más|menos)", _mitades),
    (rf"Con empleo, del ({_N})% en (.+) al ({_N})% en (.+) \((\d+) a (\d+) años, (\d{{4}})\)",
     lambda m: f"From {num(m[1])}% employed in {_nom(m[2])} to {num(m[3])}% in {_nom(m[4])} (ages {m[5]} to {m[6]}, {m[7]})"),
    (rf"En ({_FECHA}) compra (?:({_N})% (más|menos)|lo mismo) que en ({_FECHA}) \(sector privado registrado\)",
     lambda m: f"In {periodo(m[1])}, it bought " + (f"{num(m[2])}% {_mas(m[3], 'more', 'less')} than" if m[2] else "the same as") + f" in {periodo(m[4])} (registered private-sector jobs)"),
    (rf"La Corte desde ({_FECHA}): ((?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve) por .+)", _corte),
    (r"(.+), el nombre de varón más elegido en (\d+) de las (\d+) jurisdicciones, en (\d{4})", lambda m: f"{m[1]}, the most popular boys' name in {m[2]} of the {m[3]} jurisdictions in {m[4]}"),
    (r"([^.]+) para los varones [ye] ([^.]+) para las nenas, en todo el país en (\d{4})\.", lambda m: f"{m[1]} for boys and {m[2]} for girls, nationwide in {m[3]}."),
    (rf"({_N}) mil barriles de petróleo por día, el ({_N})% del país, entre ({_FECHA}) y ({_FECHA})\.",
     lambda m: f"{num(m[1])} thousand barrels of oil a day, {num(m[2])}% of the country's output, from {periodo(m[3])} through {periodo(m[4])}."),
    (rf"A ([^:]+): en ([^,]+), ({_N})% de quienes viven nacieron en otra provincia\.",
     lambda m: f"To {lista_en([_nom(x) for x in _sep_y(m[1])])}: {num(m[3])}% of the people who live in {_nom(m[2])} were born in another province."),
    (r"([^.]+?) (?:votó|votaron) a la fórmula más votada del país en las (\d+) vueltas desde (\d{4})\.",
     lambda m: f"{lista_en([_nom(x) for x in _sep_y(m[1])])} voted for the ticket with the most votes nationwide in all {m[2]} rounds since {m[3]}."),
    (r"Ninguna provincia votó a la fórmula más votada del país en todas las vueltas desde (\d{4})\.",
     lambda m: f"No province voted for the ticket with the most votes nationwide in every round since {m[1]}."),
    (rf"(?:({_N})% (más|menos)|Lo mismo) que en ({_FECHA}), en el sector privado registrado\.",
     lambda m: (f"{num(m[1])}% {_mas(m[2], 'more', 'less')} than" if m[1] else "The same as") + f" in {periodo(m[3])}, in registered private-sector jobs."),
    (rf"({_N}) aportantes por cada jubilación o pensión, en ({_FECHA})\.",
     lambda m: f"{num(m[1])} contributors for each retirement or survivor benefit, in {periodo(m[2])}."),
    (rf"De ({_N}) a ({_N}) de cada 100 nacimientos del país, entre (\d{{4}}) y (\d{{4}})\.",
     lambda m: f"From {num(m[1])} to {num(m[2])} of every 100 births nationwide, between {m[3]} and {m[4]}."),
    (rf"({_N}) veces lo que le tocaría por su población en ([^,]+), y ({_N}) veces en ([^.]+)\.",
     lambda m: f"In {_nom(m[2])}, {num(m[1])} times the weight its population would give it, and in {_nom(m[4])}, {num(m[3])} times."),
    (rf"De ((?:{_N}) (?:mil pesos|millones de pesos)) por habitante en (.+?) a ((?:{_N}) (?:mil pesos|millones de pesos)) en ([^,]+), en (\d{{4}})\.",
     lambda m: f"From {_pesos(m[1])} per resident in {_nom(m[2])} to {_pesos(m[3])} in {_nom(m[4])}, in {m[5]}."),
    (rf"De ({_N}) pesos por mes en (.+?) a ({_N}) en ([^.]+)\.",
     lambda m: f"From {num(m[1])} pesos a month in {_de(_REG, m[2], 'la región')} to {num(m[3])} in {_de(_REG, m[4], 'la región')}."),
    (r"Desde (\d{4}), (sí|en parte|apenas|no hay un patrón claro)\. Antes, la relación era más marcada\.",
     lambda m: f"Since {m[1]}, " + ("there has been no clear pattern" if m[2] == "no hay un patrón claro" else _RESP[m[2][0].upper() + m[2][1:]].lower())
               + ". Before that, the relationship was stronger."),
    (r"Desde el (\w+ trimestre de \d{4}), con el dólar más caro en términos reales, las máquinas y equipos importados pesaron (menos|más) en la inversión, y cuando "
     r"construir fue más barato en dólares, la inversión en construcción tendió a crecer (más|menos) en el año siguiente\.",
     lambda m: f"From {periodo(m[1])} on, imported machinery and equipment accounted for {_mas(m[2], 'more', 'less')} of investment when the peso was weak in real terms, "
               f"and construction investment tended to grow {_mas(m[3], 'more', 'less')} over the following year when building was cheaper in dollars."),
    (rf"({_N}) millones de dólares en (\d{{4}})\. Es lo que compraron en neto, en billetes y divisas, las personas y las empresas en el mercado oficial de cambios: "
     r"las compras menos las ventas\.",
     lambda m: f"US${num(m[1])} million in {m[2]}. That is what people and companies bought on net, in cash and in transfers, on the official exchange market: "
               f"purchases minus sales."),
    (rf"Cuando el dólar real sube frente al mismo mes del año anterior, viajan (menos|más) residentes al exterior y llegan (más|menos) turistas extranjeros: "
     rf"(?:las dos relaciones son (fuertes|moderadas|débiles|casi nulas)|la primera relación es {_FZA} y la segunda, {_FZA})\.",
     lambda m: f"When the dollar rises in real terms from the same month a year earlier, {_mas(m[1])} residents travel abroad and {_mas(m[2])} tourists from abroad arrive: "
               + (f"both relationships are {_PLURAL[m[3]]}." if m[3] else f"the first relationship is {_FUERZA[m[4]]} and the second, {_FUERZA[m[5]]}.")),
    (rf"Al tipo de cambio oficial, cuando el petróleo Brent sube frente al mismo mes del año anterior, la nafta en dólares tiende a (subir|bajar): la relación es {_FZA}\.",
     lambda m: f"At the official exchange rate, when Brent crude rises from the same month a year earlier, the price of gasoline in dollars tends to "
               f"{'rise' if m[1] == 'subir' else 'fall'}: the relationship is {_FUERZA[m[2]]}."),
    (rf"Cuando el dólar real sube frente al año anterior, las cantidades que exporta el país medio año después tienden a (crecer|caer): la relación es {_FZA}\.",
     lambda m: f"When the dollar rises in real terms from a year earlier, the volume of the country's exports half a year later tends to "
               f"{'grow' if m[1] == 'crecer' else 'fall'}: the relationship is {_FUERZA[m[2]]}."),
]


def respuesta_en(t):
    """La respuesta de un artículo en inglés, desde su castellano ya armado."""
    t = t.replace("\u00a0", " ").strip()
    for patron, f in _FORMAS:
        if m := re.fullmatch(patron, t):
            return f(m)
    for es, en in _RESP.items():
        if t == es + ".":
            return en + "."
        if t.startswith(es + ". "):
            return f"{en}. {respuesta_en(t[len(es) + 2:])}"
    raise FallaIngles(f'artículos: la respuesta "{t}" no tiene una forma conocida (_FORMAS en scripts/ingles_listas.py)')


def nota_en(aid, frec, T):
    """Cada cuánto se actualiza un artículo, y "In Spanish." si el artículo todavía no está en inglés: va artículo por artículo ("paginas" de textos.json)."""
    return frec if aid in T["paginas"] else f'{frec} {T["ui"]["En castellano."]}'


def metas_articulos(T, sitio, frec_en, frase_frecuencia):
    """La línea de arriba de cada artículo que ya está en inglés ("Health. Updated yearly"): la sección y cada cuánto se actualiza, leídas de su tarjeta en la
    página Artículos castellana. Una frase propia, la misma de la lista ("textos" de la página Artículos)."""
    frases, propias = {v.rstrip("."): k for k, v in frase_frecuencia.items()}, dict(T["paginas"].get("articulos", {}).get("textos", []))
    out = {}
    for m in _TARJETA.finditer((sitio / "articulos.html").read_text(encoding="utf-8")):
        if m["id"] not in T["paginas"]:
            continue
        sec, _, frec = html.unescape(m["nota"]).partition(". ")
        en = frec_en[frases[frec]] if frec in frases else propias.get(huella(frec))
        if sec not in T["comun"] or not en:
            raise FallaArticulo(m["id"], f'{m["id"]}: "{sec}. {frec}" no tiene inglés (la sección, en "comun" de textos.json, y la frecuencia, en "frecuencia" o en "textos" de articulos)')
        out[m["id"]] = f'{T["comun"][sec]}. {en.rstrip(".")}'
    return out


_TARJETA = re.compile(r'(?P<pre><a class="tarjeta art-card" href="(?P<id>[\w-]+)"[^>]*>(?:(?!</a>).)*?<span class="art-txt"><b[^>]*>)(?P<tit>[^<]*)</b>'
                      r'<span class="art-resp" data-art="(?P<art>[\w-]+)">(?P<resp>[^<]*)</span><span class="art-dek">(?P<dek>[^<]*)</span><small>(?P<nota>[^<]*)</small></span></a>', re.S)


def articulos_lista(h, conf, T, sitio, frec_en, frase_frecuencia, viejos, hechos, tolerante):
    """Las tarjetas de la página Artículos. Las respuestas las escribió texto_en_html.mjs en sitio/articulos.html, antes de este paso: se toman de ahí. El
    título sale de "articulos", la bajada, de "textos" de la página (por la huella), y la sección y la frecuencia, de "comun" y "frecuencia"."""
    es = {m["id"]: m for m in _TARJETA.finditer((sitio / "articulos.html").read_text(encoding="utf-8"))}
    textos = dict(conf.get("textos", []))
    frases = {v.rstrip("."): k for k, v in frase_frecuencia.items()}
    q = lambda t: html.escape(t, quote=False)
    faltan, n = [], 0

    def propio(t, que):
        if huella(t) not in textos:
            faltan.append(f'{que} ["{huella(t)}", "{t}"]')
            return ""
        return textos[huella(t)]

    def tarjeta(m):
        nonlocal n
        n += 1
        aid, tit = m["id"], html.unescape(m["tit"])
        if aid not in es or m["art"] != aid:
            raise FallaIngles(f"artículos: la tarjeta de {aid} no está en sitio/articulos.html")
        if aid not in T["articulos"]:
            raise FallaIngles(f'artículos: falta el título en inglés de {aid} en "articulos" de textos.json')
        hu, en_tit = T["articulos"][aid]
        if hu != huella(tit):
            viejos.append(f"articulos.{aid}")
        try:
            resp = html.unescape(es[aid]["resp"]).strip()
            if not resp:
                raise FallaIngles(f"artículos: la respuesta de {aid} está vacía en sitio/articulos.html")
            en_resp = respuesta_en(resp)
        except FallaIngles as e:
            # en la actualización automática, esa tarjeta sale sin respuesta y el resto del inglés se publica igual
            if not tolerante:
                raise
            print(f"::warning::Inglés: {e}")
            en_resp = ""
        nota = html.unescape(m["nota"])
        sec, _, frec = nota.partition(". ")
        if sec not in T["comun"] or not frec:
            raise FallaIngles(f'artículos: la nota "{nota}" de {aid} no tiene su sección en "comun"')
        en_frec = frec_en[frases[frec]] if frec in frases else propio(frec, "frecuencia")
        hechos.append(f'{m["pre"]}{q(en_tit)}</b><span class="art-resp" data-art="{aid}">{q(en_resp)}</span><span class="art-dek">'
                      f'{q(propio(html.unescape(m["dek"]), "bajada"))}</span><small>{q(T["comun"][sec])}. {q(nota_en(aid, en_frec, T))}</small></span></a>')
        return f"<!--en:{len(hechos) - 1}-->"
    h = _TARJETA.sub(tarjeta, h)
    if faltan:
        raise FallaIngles(f'artículos: textos sin inglés, que van en "textos" de la página: ' + "; ".join(faltan))
    if n != h.count("<!--en:") or 'class="tarjeta art-card"' in h or n != len(T["articulos"]):
        raise FallaIngles(f"artículos: se entendieron {n} tarjetas de {len(T['articulos'])}")
    return h


# ---------- el Catálogo de datos ----------
_TIPOS = {"Número": "Number", "Texto": "Text", "Código": "Code", "Año": "Year", "Fecha": "Date"}
_BOTONES = {"Ver la ficha": "See the chart", "Ver el artículo": "See the article", "Ver la pieza": "See the piece", "Ver la página": "See the page",
            "De dónde sale": "Where it comes from", "Vista previa": "Preview", "Descargar CSV": "Download CSV"}
_DT = {"Fuente": "Source", "Cobertura": "Coverage", "Período": "Period", "Actualización": "Updates", "Tamaño": "Size"}
_FRASE_COMPL = "No tiene gráfico propio: sus cifras van en el texto de la ficha o la complementan."


def _rango(t):
    """"2012 a 2024", "marzo de 2017 a septiembre de 2026" o "27 de abril de 2003 a 22 de octubre de 2023" (rango() de catalogo.py)."""
    if m := re.fullmatch(rf"({_FECHA}) a ({_FECHA})", t):
        return f"{periodo(m[1])} through {periodo(m[2])}"
    # las campañas, como están en la tabla ("1992-93 a 2025-26")
    if m := re.fullmatch(r"(\d{4}-\d{2}) a (\d{4}-\d{2})", t):
        return f"{m[1]} through {m[2]}"
    return periodo(t)


def _cobertura(t):
    fijas = {"Departamentos": "Departments (counties)", "Países del mundo": "Countries of the world", "Sin desglose territorial": "No breakdown by place",
             "Total del país": "National total"}
    if t in fijas:
        return fijas[t]
    m = re.fullmatch(r"(Las 24|\d+) jurisdicciones( y el total del país)?", t)
    if not m:
        raise FallaIngles(f'catalogo: la cobertura "{t}" no se entiende (scripts/ingles_listas.py)')
    return f"{'The 24' if m[1] == 'Las 24' else m[1]} jurisdictions{' and the national total' if m[2] else ''}"


def _tamanio(t):
    m = re.fullmatch(rf"({_N}) filas?, ({_N}) (KB|MB)", t)
    if not m:
        raise FallaIngles(f'catalogo: el tamaño "{t}" no se entiende (scripts/ingles_listas.py)')
    return f"{num(m[1])} {'row' if m[1] == '1' else 'rows'}, {num(m[2])} {m[3]}"


def _valores(tipo, t):
    """La tercera columna del diccionario de una tabla (columnas() de catalogo.py), como HTML. Los valores que copia del archivo quedan en castellano."""
    q = lambda x: html.escape(x, quote=False)
    if t == "Vacía":
        return "Empty"
    m = re.fullmatch(r"(.*?)(?: \((\d+) celdas? vacías?\))?", t, re.S)
    v, vacias = m[1], f" ({m[2]} empty {'cell' if m[2] == '1' else 'cells'})" if m[2] else ""
    if x := re.fullmatch(r"(\d+) valores distintos", v):
        return f"{x[1]} different values{vacias}"
    if tipo == "Código" and (x := re.fullmatch(r"(\d+) códigos?", v)):
        return f"{x[1]} {'code' if x[1] == '1' else 'codes'}{vacias}"
    if tipo in ("Año", "Fecha"):
        return _rango(v) + vacias
    if tipo == "Número":
        x = re.fullmatch(rf"({_N})(?: a ({_N}))?", v)
        if not x:
            raise FallaIngles(f'catalogo: los valores "{t}" no se entienden (scripts/ingles_listas.py)')
        return num(x[1]) + (f" to {num(x[2])}" if x[2] else "") + vacias
    if tipo == "Texto":
        return f'<span lang="es">{q(v)}</span>{vacias}'
    raise FallaIngles(f'catalogo: el tipo "{tipo}" con "{t}" no se entiende (scripts/ingles_listas.py)')


def _de_fichas(paginas_es, T, resumen, colas):
    """Lo que el catálogo toma de cada ficha (datos_de_usos de catalogo.py), en los dos idiomas: {ficha: {"h2" | "sub" | "nota" | "fuente": (castellano, inglés)}}.
    La fuente va sin su cada cuánto (colas: las frases de FRASE_FRECUENCIA y los avisos de atraso), que en el Catálogo es otra fila."""
    from relaciones import texto
    sin = lambda x: texto(x)
    out = {}
    for h in paginas_es.values():
        for ident in re.findall(r'<article class="ficha[^"]*" id="([\w-]+)">', h):
            if ident in out or ident not in T["fichas"]:
                continue
            d = out[ident] = {}
            for k, _, ui, m in piezas(_ficha(h, ident)[1]):
                if ui or k not in ("h2", "sub", "nota", "fuente") or k not in T["fichas"][ident]:
                    continue
                es, en = sin(m[m.lastindex]), html.unescape(sin(_completar(T["fichas"][ident][k][1], resumen, f"{ident}.{k}")))
                if k == "fuente":
                    es, en = re.sub(r"^Fuentes?: ", "", es), re.sub(r"^Sources?: ", "", en)
                    for cola in colas:
                        es = es.removesuffix(cola).rstrip()
                d[k] = (es, en)
    return out


def titulos_propios(h_es, T):
    """Las preguntas de las tablas que no salen de una ficha: castellano -> inglés (para las fuentes de Consultas con IA)."""
    dic, art = dict(T["catalogo"]), {hu: en for hu, en in T["articulos"].values()}
    out = {}
    for t in re.findall(r'<h2 class="cat-tit"><a href="([^"]*)">([^<]*)</a>', h_es):
        ficha, t = "#f-" in t[0], html.unescape(t[1])
        # (las de una ficha llegan por su id, salvo la del mapa de Departamentos, que no está en "fichas")
        en = dic.get(huella(t)) or (None if ficha else art.get(huella(t)) or T["comun"].get(t))
        if en:
            out[t] = en
    return out


def catalogo_en(h, T, resumen, paginas_es, frec_en, frase_frecuencia, atraso_es_en, hechos):
    """La lista de tablas y los dos textos con datos de la cabecera del catálogo. atraso_es_en: el aviso de dato atrasado, castellano -> inglés."""
    q = lambda t: html.escape(t, quote=False)
    # (la descripción de una tabla de un artículo es la bajada de su tarjeta en la página Artículos)
    propios, fichas = {**dict(T["paginas"].get("articulos", {}).get("textos", [])), **dict(T["catalogo"])}, _de_fichas(paginas_es, T, resumen, [*atraso_es_en, *frase_frecuencia.values()])
    titulos_art = {hu: en for hu, en in T["articulos"].values()}
    # (las preguntas, por el castellano ya completado: la de las muertes violentas lleva sus años)
    preguntas = {huella(d["h2"][0]): d["h2"][1] for d in fichas.values() if "h2" in d}
    frases = {v: frec_en[k] for k, v in frase_frecuencia.items()}
    faltan = {}

    def propio(t, donde):
        if huella(t) in propios:
            return propios[huella(t)]
        faltan.setdefault(huella(t), (donde, t))
        return ""

    def titulo(t, donde):
        return html.unescape(preguntas.get(huella(t)) or titulos_art.get(huella(t)) or T["comun"].get(t) or propio(t, donde))

    def frecuencia(t, donde):
        if t in frases:
            return frases[t]
        m = re.fullmatch(r"(Se actualiza [^.]*\.)( El último dato es [^.]*\.)", t)
        if m and m[1] in frases and m[2] in atraso_es_en:
            return frases[m[1]] + atraso_es_en[m[2]]
        return propio(t, donde)

    def item(m):
        c, tabla, hecho = m[0], m[1], []
        prin = re.search(r'<h2 class="cat-tit"><a href="([^"]*)">', c)[1]
        de = fichas.get(prin.partition("#")[2], {})

        def g(x):
            hecho.append(x)
            return f"<\x01{len(hecho) - 1}\x01>"

        def campo(k, t):
            """Un texto del catálogo que sale de su ficha: su inglés, si el castellano es el mismo. Si no, el de "catalogo"."""
            t = html.unescape(t)
            # la fuente de una ficha con el último dato publicado lo dice también acá
            if k == "fuente" and (fr := next((x for x in frases if t.endswith(". " + x)), None)):
                return f"{campo(k, html.escape(t[:-len(fr) - 1], quote=False))} {frases[fr]}"
            # (la fuente termina en punto o no, según el pie de su ficha)
            if k in de and (de[k][0] == t or k == "fuente" and de[k][0].rstrip(".") == t.rstrip(".")):
                en = de[k][1]
                return q(en.rstrip(".") + "." if t.endswith(".") else en)
            return q(propio(t, f"{tabla}.{k}"))
        def dato(x):
            k, v = x[1], html.unescape(x[2])
            en = {"Fuente": lambda: (lambda f: f[:1].upper() + f[1:])(campo("fuente", x[2])), "Cobertura": lambda: _cobertura(v), "Período": lambda: _rango(v),
                  "Actualización": lambda: q(frecuencia(v, f"{tabla}.frecuencia")), "Tamaño": lambda: _tamanio(v)}[k]()
            return g(f"<div><dt>{_DT[k]}</dt><dd>{en}</dd></div>")
        def boton(x):
            # (el que lleva a una página en castellano ya se ve marcado, "ESP", por su hreflang: datina.css)
            t = _BOTONES[x[2]]
            return x[1] + g(f'<span class="lbl">{t}</span>')
        sec = lambda x: g(f'<span class="etiqueta">{q(T["comun"][html.unescape(x[1])])}</span>')
        c = re.sub(r'<span class="etiqueta">([^<]*)</span>', sec, c)
        c = re.sub(r'<code class="cat-archivo">[^<]*</code>', lambda x: g(x[0]), c)
        c = re.sub(r"<code>([^<]*)</code>", lambda x: g(f'<code lang="es">{x[1]}</code>'), c)
        c = re.sub(r'(<h2 class="cat-tit"><a href="[^"]*">)([^<]*)(</a></h2>)', lambda x: x[1] + g(q(titulo(html.unescape(x[2]), f"{tabla}.titulo"))) + x[3], c)
        c = re.sub(r'(<p class="cat-sub">)([^<]*)(</p>)', lambda x: x[1] + g(campo("sub", x[2])) + x[3], c)
        c = re.sub(r"<div><dt>([^<]*)</dt><dd>([^<]*)</dd></div>", dato, c)
        c = re.sub(r'((?:<a class="boton[^>]*>|<button[^>]*>))<span class="lbl">([^<]*)</span>', boton, c)
        c = c.replace("<h3>Diccionario de variables</h3>", g("<h3>Data dictionary</h3>")).replace("<h3>Cómo se calcula</h3>", g("<h3>How it is calculated</h3>"))
        c = re.sub(r'aria-label="Columnas de ([\w.]+)"', r'aria-label="Columns in \1"', c)
        c = re.sub(r'(<caption class="solo-lector">)Columnas de ([\w.]+): nombre, tipo y valores(</caption>)', lambda x: x[1] + g(f"Columns in {x[2]}: name, type and values") + x[3], c)
        c = c.replace('<th scope="col">Columna</th><th scope="col">Tipo</th><th scope="col">Valores</th>', g('<th scope="col">Column</th><th scope="col">Type</th><th scope="col">Values</th>'))
        c = re.sub(r"<td>([^<]*)</td><td>([^<]*)</td>", lambda x: g(f"<td>{_TIPOS[x[1]]}</td><td>{_valores(x[1], html.unescape(x[2]))}</td>"), c)
        c = re.sub(r'<p class="cat-otros">Unidades: ([^<]*)\.</p>', lambda x: g(f'<p class="cat-otros">Units: <span lang="es">{x[1]}</span>.</p>'), c)
        c = c.replace(f'<p class="cat-otros">{_FRASE_COMPL}</p>', g('<p class="cat-otros">It has no chart of its own: its figures appear in the text of the chart page or supplement it.</p>'))
        c = re.sub(r'(<p class="cat-otros">)También se usa en: (.*?)(</p>)', lambda x: x[1] + g("Also used in: ") + re.sub(
            r'(<a href="[^"]*">)([^<]*)(</a>)(, )?', lambda y: y[1] + g(q(titulo(html.unescape(y[2]), f"{tabla}.uso"))) + y[3] + (g(", ") if y[4] else ""), x[2]) + x[3], c)
        c = re.sub(r'(<p class="cat-nota">)([^<]*)(</p>)', lambda x: x[1] + g(campo("nota", x[2])) + x[3], c)
        # nada de la entrada puede quedar sin pasar: ni un texto ni un atributo que se lee
        sobra = [t.strip() for t in re.findall(r">([^<]+)<", c) if t.strip()] + [t for t in re.findall(r'(?:aria-label|title|alt)="([^"]*)"', c) if not t.startswith("Columns in ")]
        if sobra:
            raise FallaIngles(f"catalogo: {tabla} tiene textos que no se pasaron al inglés: {sobra[:5]}")
        return re.sub(r"<\x01(\d+)\x01>", lambda x: hecho[int(x[1])], c)

    m = re.search(r'(<ol class="cat-lista" id="cat-lista">)(.*?)(</ol>)', h, re.S)
    if not m:
        raise FallaIngles("catalogo: no se encontró la lista de tablas")
    lista, n = re.subn(r'<li class="cat-item" id="cat-(\w+)".*?</li>', item, m[2], flags=re.S)
    if n != m[2].count('class="cat-item"') or re.sub(r'<li class="cat-item".*?</li>', "", m[2], flags=re.S).strip():
        raise FallaIngles("catalogo: la lista de tablas no tiene la forma de siempre")
    hechos.append(lista)
    h = h[:m.start(2)] + f"<!--en:{len(hechos) - 1}-->" + h[m.end(2):]
    # los organismos, por su id y con la huella de su nombre, ordenados por el nombre en inglés
    orgs, viejos = T["organismos"], []

    def organismos(m):
        ops = []
        for o, es in re.findall(r'<option value="([^"]+)">([^<]*)</option>', m[2]):
            es = html.unescape(es)
            if o not in orgs:
                faltan.setdefault(huella(es), (f"organismos.{o}", es))
                continue
            if orgs[o][0] != huella(es):
                viejos.append(f"organismos.{o}")
            ops.append((orgs[o][1], o))
        orden = lambda x: unicodedata.normalize("NFD", x[0]).encode("ascii", "ignore").decode().casefold().lstrip("¿")
        hechos.append("".join(f'<option value="{o}">{q(en)}</option>' for en, o in sorted(ops, key=orden)))
        return m[1] + f"<!--en:{len(hechos) - 1}-->" + m[3]
    h, n = re.subn(r'(<select id="cat-org"><option value="">[^<]*</option>)(.*?)(</select>)', organismos, h, flags=re.S)
    if n != 1:
        raise FallaIngles("catalogo: no se encontró la lista de organismos")

    def completa(m):
        hechos.append(f"Download the full table with all the indicators (CSV, {num(m[1])} {m[2]})")
        return f"<!--en:{len(hechos) - 1}-->"
    h, n = re.subn(rf"Descargar la tabla completa con todos los indicadores \(CSV, ({_N}) (KB|MB)\)", completa, h)
    if n != 1:
        raise FallaIngles("catalogo: no se encontró el enlace a la tabla completa")
    if faltan:
        raise FallaIngles(f"catalogo: {len(faltan)} textos sin inglés, que van en \"catalogo\" u \"organismos\" de textos.json: "
                          + "\n".join(f'{d} ["{hu}", "{t}"]' for hu, (d, t) in faltan.items()))
    return h, viejos


if __name__ == "__main__":
    # las respuestas en inglés de unas castellanas ({estado: [respuesta, ...]} por la entrada): lo usa scripts/prueba_ingles_paginas.mjs
    import json, sys
    if sys.argv[1:] != ["--respuestas"]:
        sys.exit("Uso: python scripts/ingles_listas.py --respuestas < respuestas.json")
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps({k: [respuesta_en(t) for t in v] for k, v in json.load(sys.stdin).items()}, ensure_ascii=False))
