"""
La Selección argentina de fútbol, de 1902 a hoy, y en las Copas del Mundo, desde 1930 (sección Deportes, segundo PR del plan de
docs/roadmap/DEPORTES.md, pedido del autor del 12 de diciembre de 2026: "la historia de la Argentina en los mundiales, goles,
goleadores, partidos").
Fuente: la base de resultados internacionales de Mart Jürisoo (github.com/martj42/international_results), con licencia CC0: todos los
partidos de selecciones mayores desde 1872, los goleadores y las definiciones por penales. Se baja de un commit fijo (COMMIT), para que
dos corridas den lo mismo. Guarda en datos/manual/:
  futbol_seleccion_partidos.csv  una fila por partido de la Selección mayor: fecha, rival, dónde, resultado, penales y torneo
  futbol_mundiales_goles.csv     una fila por gol de la Argentina en los Mundiales: edición, partido, goleador, minuto, si fue de penal
                                 y si fue en contra (un gol de un rival en su propio arco, que no es de ningún argentino)
La instancia a la que llegó la Selección en cada Mundial está en datos/manual/futbol_mundiales.csv, escrita a mano con la FIFA: los
nombres de las rondas cambiaron con cada formato (1950, 1974 a 1982, 2026) y no se pueden sacar de la base.
Convención, la de la FIFA: un partido que se definió por penales es un empate, y la definición se cuenta aparte.
Controles (si algo no cierra, el programa frena sin escribir):
  - los goles de cada partido de un Mundial suman el resultado del partido (la base no tiene todos los goleadores de los amistosos: por
    eso solo se publican los goleadores de los Mundiales)
  - hasta Catar 2022, 88 partidos en Mundiales, 47 ganados, 17 empatados y 24 perdidos, con 152 goles a favor y 101 en contra, la
    cifra de la FIFA
  - la final de 2026: España 1, Argentina 0, el 19 de julio en East Rutherford (verificada el 13 de diciembre de 2026 en ESPN y La Nación)
  - cada Mundial de la tabla a mano con partidos en la base, y al revés, y la Argentina en el último partido del torneo solo en los que
    jugó la final
  - cada rival y cada torneo con su nombre en castellano (RIVALES y TORNEOS): uno nuevo frena hasta que se lo suma
Uso: python scripts/futbol_seleccion.py --cache CARPETA (guarda ahí los tres archivos de la base, unos 7 MB, fuera del repositorio).
Se corre después de cada fecha FIFA o cada Mundial, con el COMMIT nuevo.
"""
import argparse
import collections
import csv
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
COMMIT = "ca84241bb3eed854a1956a2fab442fe4daad40dd"  # 23 de noviembre de 2026
BASE = f"https://raw.githubusercontent.com/martj42/international_results/{COMMIT}/"
UA = {"User-Agent": "Mozilla/5.0 (datina.com.ar, datos abiertos)"}
CONTROL_2022 = {"partidos": 88, "ganados": 47, "empatados": 17, "perdidos": 24, "favor": 152, "contra": 101}

# Los rivales en castellano. La base pone a la Unión Soviética como Rusia y a la Alemania Federal como Alemania: acá van con el nombre
# que tenían el día del partido (HISTORICOS)
RIVALES = {
    "Albania": "Albania", "Algeria": "Argelia", "Angola": "Angola", "Australia": "Australia", "Austria": "Austria",
    "Basque Country": "País Vasco", "Belarus": "Bielorrusia", "Belgium": "Bélgica", "Benin": "Benín", "Bolivia": "Bolivia",
    "Bosnia and Herzegovina": "Bosnia y Herzegovina", "Brazil": "Brasil", "Bulgaria": "Bulgaria", "Burkina Faso": "Burkina Faso",
    "Cameroon": "Camerún", "Canada": "Canadá", "Cape Verde": "Cabo Verde", "Catalonia": "Cataluña", "Chile": "Chile", "China": "China",
    "Colombia": "Colombia", "Costa Rica": "Costa Rica", "Croatia": "Croacia", "Curaçao": "Curazao", "Czechoslovakia": "Checoslovaquia",
    "Denmark": "Dinamarca", "Ecuador": "Ecuador", "Egypt": "Egipto", "El Salvador": "El Salvador", "England": "Inglaterra",
    "Estonia": "Estonia", "France": "Francia", "German DR": "Alemania Oriental", "Germany": "Alemania", "Ghana": "Ghana",
    "Greece": "Grecia", "Guatemala": "Guatemala", "Haiti": "Haití", "Honduras": "Honduras", "Hong Kong": "Hong Kong",
    "Hungary": "Hungría", "Iceland": "Islandia", "India": "India", "Indonesia": "Indonesia", "Iran": "Irán", "Iraq": "Irak",
    "Israel": "Israel", "Italy": "Italia", "Ivory Coast": "Costa de Marfil", "Jamaica": "Jamaica", "Japan": "Japón", "Jordan": "Jordania",
    "Libya": "Libia", "Lithuania": "Lituania", "Mauritania": "Mauritania", "Mexico": "México", "Morocco": "Marruecos",
    "Netherlands": "Países Bajos", "Nicaragua": "Nicaragua", "Nigeria": "Nigeria", "Northern Ireland": "Irlanda del Norte",
    "Norway": "Noruega", "Panama": "Panamá", "Paraguay": "Paraguay", "Peru": "Perú", "Poland": "Polonia", "Portugal": "Portugal",
    "Puerto Rico": "Puerto Rico", "Qatar": "Catar", "Republic of Ireland": "Irlanda", "Romania": "Rumania", "Russia": "Rusia",
    "Saudi Arabia": "Arabia Saudita", "Scotland": "Escocia", "Serbia": "Serbia", "Singapore": "Singapur", "Slovenia": "Eslovenia",
    "South Africa": "Sudáfrica", "South Korea": "Corea del Sur", "Spain": "España", "Sweden": "Suecia", "Switzerland": "Suiza",
    "Trinidad and Tobago": "Trinidad y Tobago", "Tunisia": "Túnez", "United Arab Emirates": "Emiratos Árabes Unidos",
    "United States": "Estados Unidos", "Uruguay": "Uruguay", "Venezuela": "Venezuela", "Wales": "Gales", "Yugoslavia": "Yugoslavia",
    "Zambia": "Zambia",
}
# (rival de la base, el día desde el que se llama así): antes, el nombre de la derecha
HISTORICOS = {"Russia": ("1992-01-01", "Unión Soviética"), "Germany": ("1990-10-03", "Alemania Federal")}
TORNEOS = {
    "Friendly": "Amistoso", "Copa América": "Copa América", "FIFA World Cup qualification": "Eliminatorias del Mundial",
    "FIFA World Cup": "Copa del Mundo", "Copa Chevallier Boutell": "Copa Chevallier Boutell", "Copa Lipton": "Copa Lipton",
    "Copa Newton": "Copa Newton", "Copa Roca": "Copa Roca", "Copa Carlos Dittborn": "Copa Carlos Dittborn",
    "Copa Premio Honor Uruguayo": "Copa Premio Honor Uruguayo", "Copa Premio Honor Argentino": "Copa Premio Honor Argentino",
    "Pan American Championship": "Campeonato Panamericano", "Confederations Cup": "Copa de las Confederaciones",
    "Brazil Independence Cup": "Copa Independencia de Brasil", "Copa Ramón Castilla": "Copa Ramón Castilla",
    "Copa Félix Bogado": "Copa Félix Bogado", "Olympic Games": "Juegos Olímpicos", "Atlantic Cup": "Copa del Atlántico",
    "Australia Bicentenary Gold Cup": "Copa de Oro del Bicentenario de Australia", "Superclásico de las Américas": "Superclásico de las Américas",
    "Nehru Cup": "Copa Nehru", "Kirin Cup": "Copa Kirin", "Taça das Nações": "Taça das Nações", "Mundialito": "Mundialito",
    "Four Nations Tournament": "Torneo de las Cuatro Naciones", "CONMEBOL–UEFA Cup of Champions": "Copa de Campeones Conmebol-UEFA",
    "Real Madrid 75th Anniversary Cup": "Copa 75 aniversario del Real Madrid", "FIFA 75th Anniversary Cup": "Copa 75 aniversario de la FIFA",
}
FINALISTA = {"campeon", "final"}


def bajar(nombre, cache):
    dest = cache / nombre
    if not dest.exists():
        req = urllib.request.Request(BASE + nombre, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as r:
            dest.write_bytes(r.read())
    with open(dest, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def rival_es(nombre, fecha):
    if nombre not in RIVALES:
        raise SystemExit(f"Falta el rival {nombre!r} en RIVALES (scripts/futbol_seleccion.py)")
    desde, viejo = HISTORICOS.get(nombre, ("", ""))
    return viejo if fecha < desde else RIVALES[nombre]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    clave = lambda r: (r["date"], r["home_team"], r["away_team"])
    resultados = [r for r in bajar("results.csv", a.cache) if "Argentina" in (r["home_team"], r["away_team"])]
    goles = collections.defaultdict(list)
    for g in bajar("goalscorers.csv", a.cache):
        goles[clave(g)].append(g)
    penales = {clave(s): s["winner"] for s in bajar("shootouts.csv", a.cache)}

    partidos, goles_mundial = [], []
    for r in sorted(resultados, key=clave):
        if r["home_score"] == "NA":
            continue  # un partido sin resultado (suspendido): la base lo lista, la Selección no lo jugó entero
        loc = r["home_team"] == "Argentina"
        rival_base = r["away_team"] if loc else r["home_team"]
        fav, con = (int(r["home_score"]), int(r["away_score"])) if loc else (int(r["away_score"]), int(r["home_score"]))
        if r["tournament"] not in TORNEOS:
            raise SystemExit(f"Falta el torneo {r['tournament']!r} en TORNEOS (scripts/futbol_seleccion.py)")
        pen = penales.get(clave(r), "")
        # en los Mundiales los penales siguen a un empate. En las copas de ida y vuelta (la Félix Bogado de 1977) pueden seguir a un
        # partido ganado, si la serie quedó pareja
        assert not pen or fav == con or r["tournament"] != "FIFA World Cup", f"{clave(r)}: penales en un partido del Mundial que no terminó empatado"
        partidos.append({
            "fecha": r["date"], "anio": int(r["date"][:4]), "rival": rival_es(rival_base, r["date"]),
            "condicion": "neutral" if r["neutral"] == "TRUE" else ("local" if loc else "visitante"),
            "goles_argentina": fav, "goles_rival": con,
            "resultado": "ganó" if fav > con else ("empató" if fav == con else "perdió"),
            "penales": "" if not pen else ("ganó" if pen == "Argentina" else "perdió"),
            "torneo": TORNEOS[r["tournament"]], "ciudad": r["city"],
        })
        if r["tournament"] == "FIFA World Cup":
            gs = goles[clave(r)]
            a_favor = [g for g in gs if g["team"] == "Argentina"]
            assert (len(a_favor), len(gs) - len(a_favor)) == (fav, con), f"{clave(r)}: los goles no suman el resultado {fav} a {con}"
            for g in a_favor:
                goles_mundial.append({"anio": int(r["date"][:4]), "fecha": r["date"], "rival": partidos[-1]["rival"],
                                      "goleador": g["scorer"] if g["own_goal"] == "FALSE" else "", "minuto": g["minute"],
                                      "penal": "sí" if g["penalty"] == "TRUE" else "no", "en_contra": "sí" if g["own_goal"] == "TRUE" else "no",
                                      "en_contra_de": g["scorer"] if g["own_goal"] == "TRUE" else ""})

    mundial = [p for p in partidos if p["torneo"] == "Copa del Mundo"]
    hasta22 = [p for p in mundial if p["anio"] <= 2022]
    cuenta = {"partidos": len(hasta22), "ganados": sum(p["resultado"] == "ganó" for p in hasta22),
              "empatados": sum(p["resultado"] == "empató" for p in hasta22), "perdidos": sum(p["resultado"] == "perdió" for p in hasta22),
              "favor": sum(p["goles_argentina"] for p in hasta22), "contra": sum(p["goles_rival"] for p in hasta22)}
    assert cuenta == CONTROL_2022, f"los Mundiales hasta 2022 no dan la cifra de la FIFA: {cuenta}"
    fin26 = [p for p in mundial if p["fecha"] == "2026-07-19"]
    assert fin26 and (fin26[0]["rival"], fin26[0]["goles_argentina"], fin26[0]["goles_rival"]) == ("España", 0, 1), f"la final de 2026: {fin26}"

    # la tabla a mano de cada Mundial contra la base
    with open(MANUAL / "futbol_mundiales.csv", encoding="utf-8", newline="") as f:
        ediciones = list(csv.DictReader(f))
    jugo = {int(e["anio"]) for e in ediciones if e["participo"] == "sí"}
    assert jugo == {p["anio"] for p in mundial}, f"los Mundiales jugados de futbol_mundiales.csv no son los de la base: {sorted(jugo ^ {p['anio'] for p in mundial})}"
    ultimo = {}
    for r in bajar("results.csv", a.cache):
        if r["tournament"] == "FIFA World Cup":
            ultimo[int(r["date"][:4])] = max(ultimo.get(int(r["date"][:4]), ""), r["date"])
    for e in ediciones:
        anio = int(e["anio"])
        if anio not in jugo:
            continue
        ult = max(p["fecha"] for p in mundial if p["anio"] == anio)
        assert (ult == ultimo[anio]) == (e["instancia"] in FINALISTA), f"{anio}: la instancia {e['instancia']!r} no coincide con el último partido del torneo"
        if e["instancia"] in FINALISTA:
            fin = next(p for p in mundial if p["fecha"] == ult)
            gano = fin["resultado"] == "ganó" or fin["penales"] == "ganó"
            assert gano == (e["instancia"] == "campeon"), f"{anio}: la final no coincide con la instancia {e['instancia']!r}"

    with open(MANUAL / "futbol_seleccion_partidos.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, list(partidos[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(partidos)
    with open(MANUAL / "futbol_mundiales_goles.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, list(goles_mundial[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(goles_mundial)
    print(len(partidos), "partidos de la Selección,", len(mundial), "en Mundiales,", len(goles_mundial), "goles en Mundiales; hasta 2022:", cuenta)


if __name__ == "__main__":
    main()
