"""Historia de los gobiernos (gobiernos.html, 23 de diciembre de 2026, docs/roadmap/GOBIERNOS.md): quién gobernó desde el Virreinato hasta hoy,
cómo llegó, cuánto duró y qué Congreso, qué ministerios y qué tribunal había.

Los datos se armaron a mano, con su fuente en cada fila, en datos/manual/gobiernos/ (gobiernos, periodos, ministerios, acceso, tribunales,
congreso_cierres, corte_transicion y retratos). Los jueces de la Corte salen de corte_jueces.csv y corte_presidentes.csv, las tablas que ya
publica 02 para la pieza de la Corte Suprema, y los cargos de la Corte, de datos/manual/corte_tamano.csv: acá no se repiten.

- tablas(carpeta, hoy): las tres tablas que publica 02 (gobiernos, gobiernos_ministerios y gobiernos_congreso)
- resumen(carpeta, hoy): lo que usa la plantilla ({{gobiernos.…}})
- armar_json(carpeta, hoy): datos/gobiernos.json, lo único que baja scripts/gobiernos.js. Todo lo que la página dice de cada gobierno
  (duración, edad, ministerios al asumir y al terminar, jueces que designó) se calcula acá, donde lo revisa pruebas_datos.py
- problemas(carpeta, hoy): lo que controla pruebas_datos.py

"hoy" es la fecha de los datos (resumen["actualizado"]), nunca la del reloj."""
import csv, datetime as dt, json, pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
DIR = MANUAL / "gobiernos"
dd = dt.date.fromisoformat
DIA = dt.timedelta(1)
MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
CORTE_DESDE = dd("1862-10-16")   # la ley 27, la primera Corte que funcionó
NACION_DESDE = dd("1853-05-01")  # la Constitución: desde acá los ministerios los fija una norma nacional
# cómo llegó cada gobierno. "cuerpo" cambia de nombre con la época (acceso())
ACCESO = {"rey": "Nombrado por la Corona", "electores": "Colegio electoral", "directo": "Voto directo", "sucesion": "Reemplazo previsto en la ley",
          "fuerza": "Golpe o designación militar", "gobernador": "Gobernador de Buenos Aires", "sin": "Sin gobierno nacional"}


def lee(p):
    with open(p, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


# ---------------------------------------------------------------- fechas en palabras
def fecha(d):
    return f"{'1º' if d.day == 1 else d.day} de {MES[d.month - 1]} de {d.year}"


def corta(d):
    return f"{d.day}/{d.month}/{d.year}"


def _anios_meses(n):
    a = (n + 3) * 100 // 36525
    m = int((n - a * 365.25) / 30.44 + 0.5) if n > a * 365.25 else 0
    if m >= 12:
        a, m = a + 1, 0
    return " y ".join(x for x in (f"{a} {'año' if a == 1 else 'años'}" if a else "", f"{m} {'mes' if m == 1 else 'meses'}" if m else "") if x)


def duracion(n):
    if n < 1:
        return "menos de un día"
    if n < 62:
        return f"{n} {'día' if n == 1 else 'días'}"
    return _anios_meses(n)


def limpio(s):
    """Un texto de las tablas como se lee en la página: sin punto y coma y con las fechas en palabras"""
    s = re.sub(r"\s*;", ",", s or "")
    s = re.sub(r"\b(1[789]\d\d|20\d\d)-(\d\d)-(\d\d)\b", lambda m: "el " + fecha(dd(m[0])), s)
    s = re.sub(r"\b(desde|hasta) el el\b", r"\1 el", s)
    s = re.sub(r"\bel el\b", "el", s.replace(" a el ", " al ").replace(" de el ", " del "))
    # "(1862-10-12 a 1868-01-02" es "(del 12 de octubre de 1862 al 2 de enero de 1868", y "(1945-10 a ...", "(de octubre de 1945 al"
    return re.sub(r"\((?=\w+ de \d{4} al? )", "(de ", re.sub(r"\((?=el \S+ de \w+ de \d{4} al? )", "(d", s))


def mayus(s):
    return s[:1].upper() + s[1:]


def hechos(s):
    """Los hechos de un gobierno, con su fecha aparte. En la tabla: "AAAA-MM-DD: texto; AAAA-MM: texto; AAAA a AAAA: texto" """
    sale = []
    for x in filter(None, (y.strip() for y in s.split(";"))):
        dos = re.match(r"(\d{4}-\d\d-\d\d) y (\d{4}-\d\d-\d\d):\s*(.*)$", x, re.S)
        if dos:
            x = f"{dos[1]}: {dos[3]} ({fecha(dd(dos[1]))} y {fecha(dd(dos[2]))})"
        m = re.match(r"(\d{4})(?:-(\d\d))?(?:-(\d\d))?((?: a | al |-)[\d-]+)?:\s*(.*)$", x, re.S)
        if not m:
            sale.append(["", mayus(limpio(x))])
            continue
        otro = re.search(r"\d{4}", m[4] or "")
        cuando = (f"{m[1]} a {otro[0]}" if otro else m[1]) if m[4] else f"{int(m[3])}/{int(m[2])}/{m[1]}" if m[3] else f"{int(m[2])}/{m[1]}" if m[2] else m[1]
        sale.append([cuando, mayus(limpio(m[5]))])
    return sale


# ---------------------------------------------------------------- normas por fecha
def _escalones(filas, hoy, campo="cantidad"):
    """[desde, hasta, cantidad], con los tramos seguidos de la misma cantidad juntos"""
    sale = []
    for x in filas:
        if not x[campo]:
            continue
        a, b, n = dd(x["desde"]), dd(x["hasta"]) if x["hasta"] else hoy, int(x[campo])
        if sale and sale[-1][2] == n and sale[-1][1] == a:
            sale[-1][1] = b
        else:
            sale.append([a, b, n])
    return sale


def _valor(tramos, d):
    return next((n for a, b, n in tramos if a <= d < b), tramos[-1][2] if d >= tramos[-1][1] else None)


def _vigente(filas, d):
    r = [x for x in filas if dd(x["desde"]) <= d and (not x["hasta"] or d < dd(x["hasta"]))]
    return r[-1] if r else None


def datos(carpeta, hoy):
    """Todo lo de cada gobierno, calculado. carpeta: sitio/datos, donde 02 ya escribió las tablas de la Corte"""
    G, P = lee(DIR / "gobiernos.csv"), lee(DIR / "periodos.csv")
    mins = [x for x in lee(DIR / "ministerios.csv") if x["ambito"] == "nacion"]
    acc = [x for x in lee(DIR / "acceso.csv") if not x["prevista"]]
    tri = [x for x in lee(DIR / "tribunales.csv") if not x["prevista"] and not x["ambito"]]
    MIN = [t for t in _escalones(mins, hoy) if t[0] >= NACION_DESDE]
    COR = _escalones([x for x in lee(MANUAL / "corte_tamano.csv") if dd(x["desde"]) >= CORTE_DESDE and x["hasta"]] + lee(DIR / "corte_transicion.csv"), hoy, "cantidad_de_jueces")
    jueces = lee(carpeta / "corte_jueces.csv")
    presi = {x["inicio"]: x["presidente"] for x in lee(carpeta / "corte_presidentes.csv")}
    inicio_per = [dd(p["primer_dia"]) for p in P]
    vigente = max((g for g in G if g["ambito"] == "nacion" and not g["fin"]), key=lambda g: g["inicio"])["id"]
    sale, anterior = [], {}
    for g in sorted(G, key=lambda g: g["inicio"]):
        a = dd(g["inicio"])
        sigue = g["id"] == vigente
        b = dd(g["fin"]) if g["fin"] else hoy if sigue else a
        ep = sum(a >= i for i in inicio_per) - 1
        bsas = g["ambito"] == "estado-de-buenos-aires"          # separado de la Confederación
        encargado = g["ambito"] == "buenos-aires-relaciones-exteriores"  # gobernador a cargo de las relaciones exteriores
        provincia, vac, virr = bsas or encargado, g["ejecutivo"] == "vacante", g["ambito"] == "virreinato"
        k = "sin" if vac else "gobernador" if encargado else g["acceso"]
        # el mandato anterior de la misma persona, si siguió sin cortes: la Corte cuenta sus designaciones juntas
        previo = anterior.get((g["retrato"], bsas)) if g["ejecutivo"] == "unipersonal" and g["retrato"] else None
        serie = previo["serie"] if previo and abs((a - previo["b"]).days) < 2 else g["inicio"]
        anterior[(g["retrato"], bsas)] = {"b": b, "serie": serie}
        f = min(a + 14 * DIA, max(a, b - DIA))                   # las normas, dos semanas después de asumir: el decreto de ministerios sale en esos días
        nacional = a >= inicio_per[3] and not bsas
        # ministerios
        norma = _vigente(mins, f) if g["ministerios_regla"] == "norma" else None
        cart = norma["carteras"].split("; ") if norma and norma["carteras"] else []
        quien = {m[1].strip(): re.sub(r"\s*\(.*$", "", m[2]).strip() for m in (re.match(r"\s*([^:(]{4,60}): (.+)$", x) for x in g["ministerios_detalle"].split(";")) if m}
        n = int(norma["cantidad"]) if norma else int(g["ministerios_cantidad"] or 0)
        if not cart and len(quien) == n:
            cart = list(quien)
        nf = (_valor(MIN, max(a, b - DIA)) or 0) if nacional else 0
        varios = sorted({x[2] for x in MIN if x[0] < b and x[1] > a}) if nacional else []
        misma = any(_valor(MIN, d) == n for d in (a, a + 30 * DIA))   # lo que había al asumir y la norma cuentan lo mismo
        # la Corte
        corte = a >= dd("1862-10-12") and not bsas
        J = [j for j in jueces if dd(j["dib_desde"]) < b and (not j["hasta"] or dd(j["hasta"]) > a)] if corte else []
        nom = presi.get(g["inicio"]) or presi.get(serie)
        suyo = lambda j: j["designado_por"] == nom and a - 31 * DIA <= dd(j["dib_desde"]) < b
        # los tribunales de la tabla son los de Buenos Aires: la Confederación y la Nación no tuvieron Corte Suprema hasta 1862
        t = None if corte or virr and a < dd("1785-08-08") or a >= inicio_per[3] and "buenos-aires" not in g["ambito"] else _vigente(tri, f)
        cargos = _valor(COR, max(a, CORTE_DESDE)) if corte else int(t["cantidad_de_jueces"] or 0) if t else 0
        cargos_fin = _valor(COR, max(a, b - DIA)) if corte and b > CORTE_DESDE else 0
        regla = _vigente([x for x in acc if (x["ambito"] == "estado-de-buenos-aires") == (bsas and f >= dd("1854-04-08"))], f)
        nac = dd(g["nacimiento"]) if g["nacimiento"] else None
        sale.append(dict(g, a=a, b=b, ep=ep, bsas=bsas, provincia=provincia, virr=virr, vac=vac, k=k, sigue=sigue, dias=(b - a).days, corte=corte, nacional=nacional,
            corto="Sin gobierno nacional" if vac else g["nombre_corto"], edad=int((a - nac).days / 365.2425) if nac else None,
            min_n=n, min_fin=nf if misma else 0, min_varios=varios if misma else [], carteras=[[c, quien.get(c, "")] for c in cart], min_norma=norma["norma"] if norma else "",
            jueces=[(j, suyo(j)) for j in sorted(J, key=lambda j: j["dib_desde"])], designo=sum(suyo(j) for j in J), cargos=cargos, cargos_fin=cargos_fin, tribunal=t["tribunal"] if t else "",
            elige=regla["quien_elige"] if regla else "", vota=regla["quien_vota"] if regla else ""))
    return sale, P, MIN, COR


def acceso(g):
    if g["k"] == "cuerpo":
        return "Elegido por el Congreso" if g["ep"] > 3 else "Junta, cabildo o congreso" if g["ep"] == 1 else "Junta o legislatura"
    return ACCESO[g["k"]]


def _anios(g):
    a, b = str(g["a"].year), "hoy" if g["sigue"] else str(g["b"].year)
    return a if a == b else f"{a} a {b}"


def _dura(g):
    return "día final sin confirmar" if not g["fin"] and not g["sigue"] else duracion(g["dias"])


def _hasta(g):
    return corta(g["b"]) if g["fin"] else "Sigue" if g["sigue"] else "Sin confirmar"


# ---------------------------------------------------------------- las tres tarjetas del Estado
def estado(g):
    leg = "Legislatura" if "buenos-aires" in g["ambito"] else "Congreso"
    o = "o" if leg == "Congreso" else "a"
    cual = {"abierto": f"Abiert{o}", "cerrado": f"Cerrad{o}", "receso": "En receso", "no": "No había"}[g["congreso"]]
    sub = {"abierto": "Funcionaba cuando asumió", "cerrado": "No sesionó al comenzar este gobierno", "receso": "Lo suspendió un decreto en 1962",
           "no": "Todavía no existía" if g["a"] < dd("1853-01-01") else "No había uno reunido en ese momento"}[g["congreso"]]
    if g["vac"] and g["congreso"] == "abierto":
        sub = "Funcionaba en ese momento"
    cong = {"t": leg, "c": cual, "s": sub, "v": "Ver detalle", "h": leg, "p": [limpio(g["congreso_detalle"])]}
    n, bs = g["min_n"], "buenos-aires" in g["ambito"]
    if g["virr"]:
        s = "Gobernaba con un secretario y un asesor letrado"
    elif not n:
        s = "Sin gabinete propio"
    elif g["min_fin"] and g["min_fin"] != n:
        s = f"Al asumir. {'Hoy son' if g['sigue'] else 'Terminó con'} {g['min_fin']}"
    elif len(g["min_varios"]) > 1:
        s = f"Al asumir. Después varió entre {g['min_varios'][0]} y {g['min_varios'][-1]}"
    else:
        s = "Al asumir"
    mini = {"t": "Ministerios de la provincia" if bs else "Secretarías" if g["ep"] == 1 else "Ministerios", "c": n or "Ninguno", "s": s, "v": "Ver los ministerios" if n else "Ver detalle",
            "h": f"{'Ministerios de la provincia' if bs else 'Secretarías' if g['ep'] == 1 else 'Ministerios'} al comenzar el gobierno", "l": g["carteras"], "p": []}
    if g["virr"]:
        mini["p"] = ["El virrey no tenía ministros. Gobernaba con un secretario, un asesor letrado y las juntas de la Real Hacienda."]
    elif not g["carteras"]:
        mini["p"] = [limpio(g["ministerios_detalle"]) or "Sin dato"]
    if g["ministerios_nota"]:
        mini["p2"] = g["ministerios_nota"] + "."
    if g["min_norma"]:
        mini["norma"] = limpio(g["min_norma"])
    vieja = g["virr"] and g["b"] < dd("1785-08-08")
    tt = "Real Audiencia" if g["virr"] else "Corte Suprema" if g["corte"] else "Tribunal más alto"
    c = f"{g['cargos']} cargos" if g["cargos"] else ("No había" if vieja else "En funciones") if g["virr"] else "Sin Corte Suprema"
    if g["jueces"]:
        s = "Según la ley, al asumir. " + (f"Terminó con {g['cargos_fin']}. " if g["cargos_fin"] and g["cargos_fin"] != g["cargos"] else "") + (f"Designó a {g['designo']}" if g["designo"] else "No designó a ninguno")
    elif g["virr"]:
        s = "Se instaló en 1785" if vieja else "La integraban oidores, nombrados por el rey"
    else:
        s = "Los que fijaba la norma" if g["cargos"] else "El detalle dice qué tribunal funcionaba"
    cor = {"t": tt, "c": c, "s": s, "v": "Ver los jueces" if g["jueces"] else "Ver detalle", "h": "Jueces que integraron la Corte durante este gobierno" if g["jueces"] else tt,
           "p": [limpio(g["tribunal_detalle"])] if g["tribunal_detalle"] else []}
    if g["jueces"]:
        if g["designo"]:
            cor["p"].append(f"En azul, {'quien fue designado' if g['designo'] == 1 else 'quienes fueron designados'} por este gobierno.")
        cor["j"] = [[j["nombre"], f"{j['desde'][:4]} a {j['hasta'][:4] if j['hasta'] else 'hoy'}, por designación de {j['designado_por']}", int(s)] for j, s in g["jueces"]]
    return {"cong": cong, "min": mini, "cor": cor}


# ---------------------------------------------------------------- lo que se publica
def cierres():
    return lee(DIR / "congreso_cierres.csv")


def tablas(carpeta, hoy):
    G, P, MIN, _ = datos(carpeta, hoy)
    gob = [{"id": g["id"], "gobierno": g["nombre"], "cargo": g["cargo"], "periodo": P[g["ep"]]["nombre"], "ambito": g["ambito"].replace("-", " "), "inicio": g["inicio"], "fin": g["fin"],
            "dias": g["dias"] if g["fin"] or g["sigue"] else "", "como_llego": acceso(g), "como_termino": limpio(g["como_termino"]), "norma": limpio(g["norma"]), "vicepresidencia": limpio(g["vice"]),
            "congreso_al_asumir": estado(g)["cong"]["c"], "ministerios_al_asumir": g["min_n"] or "", "ministerios_al_terminar": g["min_fin"] or "",
            "cargos_corte_al_asumir": g["cargos"] if g["corte"] else "", "jueces_designados": g["designo"] if g["corte"] else "", "fuentes": g["fuentes"]} for g in G]
    m = [{"desde": x["desde"], "hasta": x["hasta"], "ministerios": x["cantidad"], "norma": x["norma"], "url": x["url"]} for x in lee(DIR / "ministerios.csv")
         if x["ambito"] == "nacion" and dd(x["desde"]) >= NACION_DESDE and x["cantidad"]]
    por = {g["id"]: g for g in G}
    c = [{"cierre": x["cierre"], "reapertura": x["reapertura"], "dias": (dd(x["reapertura"]) - dd(x["cierre"])).days, "gobierno": por[x["gobierno"]]["nombre"],
          "norma_cierre": x["norma_cierre"], "norma_reapertura": x["norma_reapertura"], "url": x["url"]} for x in cierres()]
    return {"gobiernos": gob, "gobiernos_ministerios": m, "gobiernos_congreso": c}


def _cuantos(L):
    c = {}
    for g in L:
        c[(g["k"], acceso(g))] = c.get((g["k"], acceso(g)), 0) + 1
    return sorted(([k, n, v] for (k, n), v in c.items()), key=lambda x: -x[2])


def resumen(carpeta, hoy):
    G, P, MIN, COR = datos(carpeta, hoy)
    return {"n": sum(not g["vac"] for g in G), "desde": G[0]["a"].year, "hoy": corta(hoy), "epocas": len(P), "ultimo": next(g["nombre"] for g in G if g["sigue"]), "ministerios": MIN[-1][2]}


def armar_json(carpeta, hoy):
    G, P, MIN, COR = datos(carpeta, hoy)
    ret = {x["persona"]: x for x in lee(DIR / "retratos.csv")}
    eps = []
    for i, p in enumerate(P):
        L = [g for g in G if g["ep"] == i]
        S = [g for g in L if not g["vac"] and not g["bsas"]]
        largo = max(S, key=lambda g: g["dias"])
        fin = int(p["hasta"]) if p["hasta"] else hoy.year
        grupos = [["Confederación y, desde 1862, Nación", [g["id"] for g in L if not g["bsas"]]], ["Estado de Buenos Aires, separado hasta 1861", [g["id"] for g in L if g["bsas"]]]] if any(g["bsas"] for g in L) else [["", [g["id"] for g in L]]]
        solos = [g for g in S if g["ejecutivo"] == "unipersonal"]
        eps.append({"n": p["nombre"], "c": p["corto"], "d": p["desde"], "h": p["hasta"] or "hoy", "r": p["resumen"], "cri": limpio(p["criterio"]), "si": limpio(p["autores_a_favor"]), "no": limpio(p["autores_otro_corte"]), "fu": [u for u in p["fuentes"].split(" | ") if u.startswith("http")], "gob": len(S), "anios": fin - int(p["desde"]), "lleg": _cuantos(S),
                    "largo": largo["id"], "prom": _anios_meses(round(sum(g["dias"] for g in S) / len(S))) or "menos de un mes", "psub": "Sin contar los de Buenos Aires" if len(grupos) > 1 else "Cada mandato por separado",
                    "grupos": grupos, "abre": (solos[0] if not p["hasta"] else max(solos, key=lambda g: g["dias"]))["id"]})
    por = {}
    for g in G:
        r = ret.get(g["retrato"])
        x = {"n": g["nombre"], "c": g["corto"], "cargo": limpio(g["cargo"]), "k": g["k"], "ka": acceso(g), "an": _anios(g), "du": _dura(g), "d": g["dias"], "ini": corta(g["a"]), "fin": _hasta(g), "e": g["edad"],
             "ia": g["inicio"], "ib": g["b"].isoformat(), "bio": limpio(g["biografia"]) or ("No había una persona a cargo del gobierno nacional." if g["vac"] else f"Era un gobierno de varias personas: {limpio(g['integrantes'])}." if g["integrantes"] else "Era un gobierno de varias personas."),
             "lle": [x for x in ([f"Cómo {'empezó' if g['vac'] else 'llegó'}", limpio(g["como_llego"])], ["Cómo terminó", limpio(g["como_termino"])], ["Vicepresidencia", limpio(g["vice"])], ["Quién lo elegía", limpio(g["elige"])], ["Quién votaba", limpio(g["vota"])], ["Con qué norma gobernó", limpio(g["norma"])]) if x[1]],
             "hec": hechos(g["hechos"]), "est": estado(g), "fu": [u for u in g["fuentes"].split(" | ") if u.startswith("http")]}
        if g["vac"]:
            x["vac"] = 1
        if r and r["foto"]:
            x["f"] = r["foto"]
            x["cred"] = [f"En la imagen, {g['retrato']}." if g["ejecutivo"] == "colegiado" else "", r["autor"], r["licencia"], r["licencia_url"], r["pagina"]]
        por[g["id"]] = x
    iso = lambda S: [[a.isoformat(), b.isoformat(), n] for a, b, n in S]
    ci = [[x["cierre"], x["reapertura"], (dd(x["reapertura"]) - dd(x["cierre"])).days, _anios_meses((dd(x["reapertura"]) - dd(x["cierre"])).days), x["gobierno"]] for x in cierres()]
    j = {"hoy": hoy.isoformat(), "epocas": eps, "g": por, "orden": [g["id"] for g in G], "congreso": ci, "ministerios": iso(MIN), "corte": iso(COR)}
    txt = json.dumps(j, ensure_ascii=False, separators=(",", ":"))
    (carpeta / "gobiernos.json").write_text(txt, encoding="utf-8", newline="\n")
    return f"gobiernos.json: {len(por)} gobiernos en {len(eps)} épocas, {len(txt.encode()) / 1e3:.0f} KB"


def problemas(carpeta, hoy):
    """[(clave, texto)]: lo que no cierra dentro de estas tablas o con presidentes.csv, presidentes_fuerza.csv y ministros.csv, que usa Instituciones políticas"""
    G, P, MIN, _ = datos(carpeta, hoy)
    sale = []
    ids = [g["id"] for g in G]
    sale += [(f"gobiernos|repetido|{i}", f"{i}: más de una fila") for i in sorted(set(ids)) if ids.count(i) > 1]
    for g in G:
        if g["b"] < g["a"]:
            sale.append((f"gobiernos|fechas|{g['id']}", f"{g['nombre']} termina antes de empezar"))
        if g["edad"] is not None and not 18 <= g["edad"] <= 90:
            sale.append((f"gobiernos|edad|{g['id']}", f"{g['nombre']} asume con {g['edad']} años"))
        if not g["fuentes"]:
            sale.append((f"gobiernos|fuente|{g['id']}", f"{g['nombre']}: sin fuente"))
    for grupo in (False, True):
        L = [g for g in G if g["bsas"] == grupo]
        for x, y in zip(L, L[1:]):
            h = (y["a"] - x["b"]).days
            if x["fin"] and h not in (0, 1):   # el que sigue asume ese día o el siguiente
                sale.append((f"gobiernos|continuidad|{x['id']}|{y['id']}", f"entre {x['nombre']} ({x['fin']}) y {y['nombre']} ({y['inicio']}) hay {h} días"))
    # los presidentes que ya publica el sitio: mismas fechas (los dos mandatos seguidos de una persona van juntos en presidentes.csv)
    ini = {g["inicio"]: g for g in G if not g["bsas"]}
    fines = {g["fin"]: g for g in G if not g["bsas"]}
    for arch in ("presidentes.csv", "presidentes_fuerza.csv"):
        col = "nombre" if arch == "presidentes.csv" else "presidente"
        for p in lee(MANUAL / arch):
            if p["inicio"] not in ini:
                sale.append((f"gobiernos|{arch}|inicio|{p[col]}|{p['inicio']}", f"{p[col]} asume el {p['inicio']} en {arch} y ningún gobierno empieza ese día"))
            if p["fin"] and p["fin"] not in fines:
                sale.append((f"gobiernos|{arch}|fin|{p[col]}|{p['fin']}", f"{p[col]} termina el {p['fin']} en {arch} y ningún gobierno termina ese día"))
    ids = set(ids)
    sale += [(f"gobiernos|cierre|{x['gobierno']}", f"el cierre del {x['cierre']} nombra un gobierno que no está") for x in cierres() if x["gobierno"] not in ids]
    ret = {x["persona"] for x in lee(DIR / "retratos.csv") if x["foto"]}
    sale += [(f"gobiernos|retrato|{g['id']}", f"{g['nombre']}: falta el retrato de {g['retrato']}") for g in G if g["retrato"] and g["retrato"] not in ret]
    return sale


if __name__ == "__main__":
    c, act = RAIZ / "sitio" / "datos", json.loads((RAIZ / "datos" / "ordenado" / "fichas.json").read_text(encoding="utf-8"))["resumen"]["actualizado"].split("/")
    hoy = dt.date(int(act[2]), int(act[1]), int(act[0]))
    print(resumen(c, hoy))
    for _, t in problemas(c, hoy):
        print("-", t)
