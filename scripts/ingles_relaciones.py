"""
Los datos en inglés del Explorador de relaciones (30 de diciembre de 2026, docs/roadmap/INGLES.md): sitio/en/datos/relaciones.json, armado desde
sitio/datos/relaciones.json, que escribe scripts/relaciones.py. Es el único archivo de datos que se copia en inglés: casi todo lo que muestra la página
son textos de ese archivo. Lo llama armar(), en scripts/ingles.py, con la página.

De dónde sale el inglés de cada cosa. Lo que ya estaba traducido no se repite:
- La pregunta, la fuente y la nota de cada ficha: de "fichas" de textos.json, como en el Catálogo (_de_fichas en ingles_listas.py).
- El nombre de cada organismo: de "organismos", la etiqueta del Catálogo ("INDEC (National Institute of Statistics and Censuses)"), y los tres que el
  Catálogo no lista, de los "organismos" de "relaciones". Su nombre corto sale de esa etiqueta (corto()), salvo los pocos de "siglas".
- Los temas, la frecuencia y el aviso de dato atrasado: de "comun", "frecuencia" y 03. El período y la cobertura, por su forma.
- En "relaciones" de textos.json: la descripción de cada archivo ("conjuntos", por su id y con la huella de su castellano), de quién depende cada
  organismo ("depende"), y las unidades que no están en "valores" ("unidades"), las dos por su castellano exacto.
Las rutas, los nombres de archivo y las líneas de código quedan como están: son del código del sitio, que está en castellano.

Un texto sin inglés frena el armado, y uno con inglés viejo se avisa, como en el resto (en la actualización automática, el inglés queda como estaba).
"""
import json
import re


def _punto(v):
    """Un extremo del período de una tabla, como está en la tabla, en inglés: "2024", "2017-03", "2026-04-09", "1T2017", "1S2017", "9"
    (un mes), "2023-paso", "1890 a 1899"."""
    from ingles import FallaIngles, MES_EN
    if re.fullmatch(r"\d{4}", v):
        return v
    # una tabla con los meses del año (las temperaturas y la demanda de electricidad de cada mes)
    if re.fullmatch(r"0?[1-9]|1[0-2]", v):
        return MES_EN[int(v) - 1]
    if m := re.fullmatch(r"(\d{4})-(\d{2})(?:-(\d{2}))?", v):
        return f"{MES_EN[int(m[2]) - 1]} {int(m[3])}, {m[1]}" if m[3] else f"{MES_EN[int(m[2]) - 1]} {m[1]}"
    if m := re.fullmatch(r"([1-4])T(\d{4})", v):
        return f"Q{m[1]} {m[2]}"
    if m := re.fullmatch(r"([12])S(\d{4})", v):
        return f"the {'first' if m[1] == '1' else 'second'} half of {m[2]}"
    # (el año alcanza: la tabla tiene también la elección general)
    if m := re.fullmatch(r"(\d{4})-paso", v):
        return m[1]
    # las décadas de los títulos de Primera
    if m := re.fullmatch(r"(\d{4}) a (\d{4})", v):
        return f"{m[1]}–{m[2]}"
    raise FallaIngles(f'relaciones: el período "{v}" de una tabla no se entiende (_punto() en scripts/ingles_relaciones.py)')


def periodo_tabla(extremos):
    """El primer período de una tabla y el último (extremos() en relaciones.py), en inglés."""
    a, b = (_punto(x) for x in extremos)
    t = a if a == b else f"{a} through {b}"
    return t[:1].upper() + t[1:]


def corto(etiqueta, sigla_es, siglas, ident):
    """El nombre corto de un organismo, el que va junto a su punto en el diagrama y en la tabla: el de "siglas", la sigla castellana si está en la etiqueta
    en inglés ("INDEC", "ESPN") o lo que la etiqueta tiene antes del paréntesis ("WHO (World Health Organization)")."""
    if ident in siglas:
        return siglas[ident]
    if sigla_es and re.search(rf"(?<!\w){re.escape(sigla_es)}(?!\w)", etiqueta):
        return sigla_es
    m = re.fullmatch(r"(.+?) \(.+\)", etiqueta)
    return m[1] if m else ""


def datos_en(D, T, resumen, paginas_es, frec_en, frase_frecuencia, atrasos, usados_paginas):
    """El JSON en inglés, desde el castellano D. frase_frecuencia: FRASE_FRECUENCIA de 03. atrasos: los avisos de dato atrasado, castellano -> inglés.
    usados_paginas: las páginas que ya están en inglés (los enlaces a las demás llevan a la castellana). Devuelve (datos, avisos de inglés viejo)."""
    from ingles import FallaIngles, huella
    from ingles_listas import _cobertura, _de_fichas
    from relaciones import extremos_fichas
    R, faltan, viejos = T["relaciones"], [], []
    de = _de_fichas(paginas_es, T, resumen, [*atrasos, *frase_frecuencia.values()])
    frases = {v: frec_en[k] for k, v in frase_frecuencia.items()}
    ext = extremos_fichas(n["csv"] for n in D["nodos"] if n["tipo"] == "indicador")
    sin_espacio = lambda t: re.sub(r" +([.,:])", r"\1", t)  # el que deja un enlace o una negrita (relaciones.texto)

    def falta(donde, t):
        faltan.append(f'{donde} "{t[:120]}" [{huella(t)}]')
        return t

    def frecuencia(t, donde):
        """"Se actualiza cada mes." con su aviso de atraso o sin él."""
        if t in frases:
            return frases[t]
        for f in frases:
            if t.startswith(f + " ") and " " + t[len(f) + 1:] in atrasos:
                return frases[f] + atrasos[" " + t[len(f) + 1:]]
        return falta(f"{donde}, frecuencia", t)

    def ficha(n):
        i, d, out = n["id"], de.get(n["id"], {}), dict(n)

        def campo(k, t):
            return sin_espacio(d[k][1]) if k in d and d[k][0] == t else falta(f"{i}.{k}", t)
        out["nombre"] = campo("h2", n["nombre"])
        out["seccion_nombre"] = T["comun"].get(n["seccion_nombre"]) or falta(f"{i}, tema", n["seccion_nombre"])
        if n["nota"]:
            out["nota"] = campo("nota", n["nota"])
        # la fuente y cada cuánto se actualiza, que en castellano van juntas cuando el dato está atrasado
        todo, f_es = f'{n["fuente_texto"]} {n["frecuencia"]}'.strip(), d.get("fuente", ("", ""))[0].rstrip(".")
        if not f_es or not todo.startswith(f_es):
            out["fuente_texto"] = falta(f"{i}.fuente", todo)
        else:
            out["fuente_texto"], resto = d["fuente"][1].rstrip(".") + ".", todo[len(f_es):].lstrip(". ")
            out["fuente_texto"] = out["fuente_texto"][:1].upper() + out["fuente_texto"][1:]
            out["frecuencia"] = frecuencia(resto, i) if resto else ""
        out["unidad"] = [u if u == "%" else R["unidades"].get(u) or T["valores"].get(u) or falta(f"{i}, unidad", u) for u in n["unidad"]]
        out["periodo"] = periodo_tabla(ext[tuple(n["csv"])]) if n["periodo"] else None
        out["cobertura"] = _cobertura(n["cobertura"]) if n["cobertura"] else None
        if n["url"] and n["url"].partition("#")[0] not in usados_paginas:
            out["url"] = "../" + n["url"]
        return out

    def propio(grupo, n):
        """[huella, inglés] de "conjuntos" o de "organismos", o nada."""
        en = R[grupo].get(n["id"])
        if en is None:
            falta(f'{grupo}.{n["id"]}', n["nombre"])
        elif en[0] != huella(n["nombre"]):
            viejos.append(f'relaciones.{grupo}.{n["id"]}')
        return en

    def archivo(n):
        en = propio("conjuntos", n)
        origen = R["origen"].get(n["origen"]) or falta(f'{n["id"]}, cómo llega', n["origen"])
        return {**n, "nombre": en[1] if en else n["nombre"], "origen": origen}

    def organismo(n):
        # (la huella de los del Catálogo la controla él: es la de su etiqueta)
        en = T["organismos"].get(n["id"]) or propio("organismos", n)
        if en is None:
            return n
        dep = (R["depende"].get(n["depende"]) or falta(f'{n["id"]}, depende de', n["depende"])) if n["depende"] else ""
        return {**n, "nombre": en[1], "sigla": corto(en[1], n["sigla"], R["siglas"], n["id"]), "depende": dep}

    hace = {"indicador": ficha, "conjunto": archivo, "fuente": organismo}
    nodos = [hace[n["tipo"]](n) for n in D["nodos"]]
    secciones = [[s, T["comun"].get(t) or falta(f"tema {s}", t)] for s, t in D["secciones"]]
    if faltan:
        faltan = list(dict.fromkeys(faltan))
        raise FallaIngles(f'relaciones: {len(faltan)} textos sin inglés en sus datos (van en "relaciones" de textos.json, o en "organismos"): ' + "; ".join(faltan[:80]))
    # lo que quedó en textos.json y ya no está en el Explorador
    ids, dep, uni = {n["id"] for n in D["nodos"]}, {n.get("depende") for n in D["nodos"]}, {u for n in D["nodos"] for u in n.get("unidad") or []}
    viejos += [f"relaciones.{k}: \"{x[:80]}\" ya no está en el Explorador" for k, hay in
               [("conjuntos", ids), ("organismos", ids), ("siglas", ids), ("depende", dep), ("unidades", uni)] for x in R[k] if x not in hay]
    return {**D, "secciones": secciones, "nodos": nodos}, viejos


def escribir(D, sitio):
    """Escribe sitio/en/datos/relaciones.json, con el mismo formato que el castellano. Devuelve su huella, para la dirección con la que lo pide la página."""
    from relaciones import huella
    t = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
    (sitio / "en" / "datos").mkdir(parents=True, exist_ok=True)
    (sitio / "en" / "datos" / "relaciones.json").write_text(t, encoding="utf-8", newline="\n")
    return huella(t)
