"""
Argentina en los Juegos Olímpicos, de 1900 a 2026 (Olympedia), pedido del autor del 12 de diciembre de 2026 (sección Deportes).
Se corre una vez después de cada edición de los Juegos: lee la página de Argentina en Olympedia (olympedia.org/countries/ARG) y la de
cada edición en la que compitió (los Juegos de verano y de invierno, sin los de la Juventud) y guarda en datos/manual/:
  olimpicos_ediciones.csv  una fila por edición: año, temporada, sede, atletas (hombres, mujeres y total) y medallas
  olimpicos_medallas.csv   una fila por medalla: edición, deporte, prueba, categoría, medalla, quién la ganó y los integrantes del equipo
Olympedia es la base histórica de los Juegos que arma un grupo de historiadores (OlyMADMen). No publica licencia: se citan sus datos
y se enlaza cada página, sin copiar sus textos. Los atletas por edición son los que cuenta Olympedia. Las medallas de equipo cuentan una vez, como en el medallero del COI. Los Juegos ecuestres
de Estocolmo 1956 son una edición aparte en Olympedia: acá se suman a Melbourne 1956, con una nota.
Controles: cada edición suma lo mismo que el cuadro "Medals by Games" de la página del país (controla la lectura de las páginas), y el
total de verano hasta París 2024 da 22 oros, 27 platas y 31 bronces, la cifra de Olympedia al 12 de diciembre de 2026. Si algo no
cierra, el programa frena sin escribir.
Uso: python scripts/olimpicos_historia.py --cache CARPETA (guarda ahí las páginas, fuera del repositorio, y no vuelve a pedir las que
ya tiene). Olympedia pide diez segundos entre pedidos (robots.txt): la primera vez tarda unos ocho minutos.
"""
import argparse
import csv
import html
import re
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
MANUAL = RAIZ / "datos" / "manual"
BASE = "https://www.olympedia.org"
UA = {"User-Agent": "Mozilla/5.0 (datina.com.ar, datos abiertos)"}
ESPERA = 10  # segundos entre pedidos, lo que pide robots.txt de Olympedia

# Las sedes, en castellano. Tokio 2020 se jugó en 2021: va con el año de su nombre, como lo cuenta el COI.
SEDES = {
    ("verano", 1900): "París", ("verano", 1908): "Londres", ("verano", 1920): "Amberes", ("verano", 1924): "París",
    ("verano", 1928): "Ámsterdam", ("verano", 1932): "Los Ángeles", ("verano", 1936): "Berlín", ("verano", 1948): "Londres",
    ("verano", 1952): "Helsinki", ("verano", 1956): "Melbourne", ("verano", 1960): "Roma", ("verano", 1964): "Tokio",
    ("verano", 1968): "Ciudad de México", ("verano", 1972): "Múnich", ("verano", 1976): "Montreal", ("verano", 1980): "Moscú",
    ("verano", 1984): "Los Ángeles", ("verano", 1988): "Seúl", ("verano", 1992): "Barcelona", ("verano", 1996): "Atlanta",
    ("verano", 2000): "Sídney", ("verano", 2004): "Atenas", ("verano", 2008): "Pekín", ("verano", 2012): "Londres",
    ("verano", 2016): "Río de Janeiro", ("verano", 2020): "Tokio", ("verano", 2024): "París",
    ("invierno", 1928): "Saint-Moritz", ("invierno", 1948): "Saint-Moritz", ("invierno", 1952): "Oslo",
    ("invierno", 1960): "Squaw Valley", ("invierno", 1964): "Innsbruck", ("invierno", 1968): "Grenoble", ("invierno", 1972): "Sapporo",
    ("invierno", 1976): "Innsbruck", ("invierno", 1980): "Lake Placid", ("invierno", 1984): "Sarajevo", ("invierno", 1988): "Calgary",
    ("invierno", 1992): "Albertville", ("invierno", 1994): "Lillehammer", ("invierno", 1998): "Nagano",
    ("invierno", 2002): "Salt Lake City", ("invierno", 2006): "Turín", ("invierno", 2010): "Vancouver", ("invierno", 2014): "Sochi",
    ("invierno", 2018): "Pyeongchang", ("invierno", 2022): "Pekín", ("invierno", 2026): "Milán-Cortina",
}
MEDALLA = {"Gold": "oro", "Silver": "plata", "Bronze": "bronce"}
CONTROL_VERANO = {"oro": 22, "plata": 27, "bronce": 31}  # hasta París 2024, según Olympedia

# Deportes y pruebas con medalla, en castellano (los encabezados de Olympedia). Las pruebas van sin el sexo, que queda en la columna
# categoria, y con su deporte, porque Olympedia usa el mismo nombre en varios ("Welterweight" en boxeo y en taekwondo). El programa
# frena si aparece una medalla en un deporte o una prueba que no está acá.
DEPORTES = {
    "Athletics": "Atletismo", "Basketball": "Básquet", "Boxing": "Boxeo", "Cycling BMX Freestyle": "Ciclismo BMX estilo libre",
    "Cycling Track": "Ciclismo de pista", "Equestrian Eventing": "Equitación", "Fencing": "Esgrima", "Football": "Fútbol",
    "Hockey": "Hockey sobre césped", "Judo": "Judo", "Polo": "Polo", "Rowing": "Remo", "Rugby Sevens": "Rugby 7", "Sailing": "Vela",
    "Shooting": "Tiro", "Swimming": "Natación", "Taekwondo": "Taekwondo", "Tennis": "Tenis", "Volleyball": "Vóley",
    "Weightlifting": "Halterofilia",
}
PRUEBAS = {
    ("Athletics", "Long Jump"): "Salto en largo", ("Athletics", "Marathon"): "Maratón", ("Athletics", "Triple Jump"): "Salto triple",
    ("Basketball", "Basketball"): "Básquet", ("Boxing", "Featherweight"): "Peso pluma", ("Boxing", "Flyweight"): "Peso mosca",
    ("Boxing", "Heavyweight"): "Peso pesado", ("Boxing", "Light-Heavyweight"): "Peso mediopesado",
    ("Boxing", "Light-Middleweight"): "Peso superwélter", ("Boxing", "Lightweight"): "Peso liviano", ("Boxing", "Middleweight"): "Peso mediano",
    ("Boxing", "Welterweight"): "Peso wélter", ("Cycling BMX Freestyle", "Park"): "Park", ("Cycling Track", "Madison"): "Madison",
    ("Equestrian Eventing", "Individual"): "Concurso completo individual", ("Fencing", "Foil, Team"): "Florete por equipos",
    ("Football", "Football"): "Fútbol", ("Hockey", "Hockey"): "Hockey sobre césped", ("Judo", "Extra-Lightweight"): "Hasta 48 kg",
    ("Polo", "Polo"): "Polo", ("Rowing", "Coxless Pairs"): "Dos sin timonel", ("Rowing", "Double Sculls"): "Doble par",
    ("Rowing", "Single Sculls"): "Single", ("Rugby Sevens", "Rugby Sevens"): "Rugby 7", ("Sailing", "Multihull"): "Multicasco",
    ("Sailing", "One-Person Dinghy"): "Bote individual", ("Sailing", "Three-Person Keelboat"): "Quilla para tres tripulantes",
    ("Sailing", "Two-Person Dinghy"): "Bote para dos tripulantes", ("Sailing", "Windsurfer"): "Windsurf",
    ("Shooting", "Rapid-Fire Pistol"): "Pistola de tiro rápido", ("Swimming", "100 metres Freestyle"): "100 metros libre",
    ("Swimming", "400 metres Freestyle"): "400 metros libre", ("Swimming", "400 metres Individual Medley"): "400 metros combinados",
    ("Taekwondo", "Welterweight"): "Hasta 80 kg", ("Tennis", "Doubles"): "Dobles", ("Tennis", "Singles"): "Individual",
    ("Volleyball", "Volleyball"): "Vóley", ("Weightlifting", "Heavyweight"): "Peso pesado",
}
SEXO = ((", Men", "Hombres"), (", Women", "Mujeres"), (", Mixed", "Mixto"), (", Open", "Abierto"))


def bajar(url, archivo):
    """La página, desde la carpeta si ya está, o de Olympedia con la espera que pide."""
    if archivo.exists() and archivo.stat().st_size > 1000:
        return archivo.read_text(encoding="utf-8")
    time.sleep(ESPERA)
    texto = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read().decode("utf-8")
    archivo.write_text(texto, encoding="utf-8")
    return texto


def celdas(fila):
    return [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", c))).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", fila, re.S)]


def tabla(pagina, titulo):
    """Las filas de la tabla que sigue al subtítulo h2 dado."""
    parte = pagina[pagina.index(f"<h2>{titulo}</h2>"):]
    parte = parte[:parte.index("</table>")]
    return re.findall(r"<tr.*?</tr>", parte, re.S)


def edicion(nombre):
    """'1956 Equestrian Olympics' -> (1956, 'verano'). None para los Juegos de la Juventud."""
    m = re.match(r"(\d{4}) (Summer|Winter|Equestrian) Olympics$", nombre)
    if not m:
        return None
    return int(m.group(1)), "invierno" if m.group(2) == "Winter" else "verano"


def categoria(prueba):
    """('Welterweight', 'Hombres'): la prueba sin el sexo y Hombres, Mujeres, Mixto o Abierto, según cómo termina su nombre en Olympedia."""
    for fin, cat in SEXO:
        if prueba.endswith(fin):
            return prueba[:-len(fin)], cat
    return prueba, ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    a = ap.parse_args()
    (a.cache / "ed").mkdir(parents=True, exist_ok=True)
    pais = bajar(f"{BASE}/countries/ARG", a.cache / "arg.html")

    # atletas por edición y medallas por edición (para controlar)
    ediciones, control = {}, {}
    for fila in tabla(pais, "Participations by edition")[1:]:
        c = celdas(fila)
        e = edicion(c[0])
        ide = re.search(r'href="/countries/ARG/editions/(\d+)"', fila)
        if not e or not ide:
            continue
        ediciones.setdefault(e, {"ids": [], "hombres": 0, "mujeres": 0, "atletas": 0, "equestre": False})
        d = ediciones[e]
        d["ids"].append(ide.group(1))
        d["hombres"] += int(c[2]); d["mujeres"] += int(c[3]); d["atletas"] += int(c[4])
        d["equestre"] |= "Equestrian" in c[0]
    for fila in tabla(pais, "Medals by Games")[1:]:
        c = celdas(fila)
        e = edicion(c[0])
        if e:
            k = control.setdefault(e, {"oro": 0, "plata": 0, "bronce": 0})
            k["oro"] += int(c[2]); k["plata"] += int(c[3]); k["bronce"] += int(c[4])

    medallas, sin_traducir = [], set()
    for (anio, temporada), d in sorted(ediciones.items()):
        for ide in d["ids"]:
            pagina = bajar(f"{BASE}/countries/ARG/editions/{ide}", a.cache / "ed" / f"{ide}.html")
            deporte = ""
            for fila in re.findall(r"<tr.*?</tr>", pagina[pagina.index("<table"):], re.S):
                c = celdas(fila)
                if len(c) == 1:  # encabezado del deporte
                    deporte = c[0]
                    continue
                if len(c) < 4 or c[3] not in MEDALLA:
                    continue
                prueba = c[0]
                if not prueba:
                    continue  # segundo atleta de la misma prueba sin medalla propia (no pasa con medallas: se controla abajo)
                # los integrantes del equipo. Olympedia marca "(DNS)" a los que estaban en el plantel y no jugaron: quedan, como "(no
                # jugó)", porque desde hace décadas también reciben la medalla (los suplentes del oro del fútbol de 2004, por ejemplo)
                integrantes = c[5].replace(" • ", " · ").replace("(DNS)", "(no jugó)") if len(c) > 5 else ""
                prueba, cat = categoria(prueba)
                if deporte not in DEPORTES:
                    sin_traducir.add(("deporte", deporte))
                if (deporte, prueba) not in PRUEBAS:
                    sin_traducir.add(("prueba", f"{deporte} | {prueba}"))
                medallas.append({
                    "anio": anio, "temporada": temporada, "sede": SEDES[(temporada, anio)],
                    "deporte": DEPORTES.get(deporte, deporte), "prueba": PRUEBAS.get((deporte, prueba), prueba), "categoria": cat,
                    "medalla": MEDALLA[c[3]], "ganador": c[1], "equipo": "sí" if integrantes else "no", "integrantes": integrantes,
                    "olympedia": BASE + (re.search(r'href="(/results/\d+)"', fila) or re.search(r'href="([^"]+)"', fila)).group(1),
                })
    if sin_traducir:
        for t in sorted(sin_traducir):
            print("sin castellano:", *t)
        raise SystemExit("faltan deportes o pruebas en castellano (DEPORTES y PRUEBAS)")

    # controles
    cuenta = {}
    for m in medallas:
        k = cuenta.setdefault((m["anio"], m["temporada"]), {"oro": 0, "plata": 0, "bronce": 0})
        k[m["medalla"]] += 1
    assert cuenta == control, f"las medallas por edición no dan lo mismo que el cuadro del país: {cuenta} contra {control}"
    verano = {t: sum(k[t] for (anio, temp), k in cuenta.items() if temp == "verano" and anio <= 2024) for t in CONTROL_VERANO}
    assert verano == CONTROL_VERANO, f"el total de verano no da 22, 27 y 31: {verano}"

    with open(MANUAL / "olimpicos_ediciones.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "temporada", "sede", "atletas", "hombres", "mujeres", "oro", "plata", "bronce", "medallas", "nota"])
        for (anio, temporada), d in sorted(ediciones.items(), key=lambda x: (x[0][1] != "verano", x[0][0])):
            k = cuenta.get((anio, temporada), {"oro": 0, "plata": 0, "bronce": 0})
            nota = "Suma los Juegos ecuestres de Estocolmo" if d["equestre"] else ""
            w.writerow([anio, temporada, SEDES[(temporada, anio)], d["atletas"], d["hombres"], d["mujeres"],
                        k["oro"], k["plata"], k["bronce"], sum(k.values()), nota])
    orden = {"oro": 0, "plata": 1, "bronce": 2}
    with open(MANUAL / "olimpicos_medallas.csv", "w", encoding="utf-8", newline="") as f:
        campos = ["anio", "temporada", "sede", "deporte", "prueba", "categoria", "medalla", "ganador", "equipo", "integrantes", "olympedia"]
        w = csv.DictWriter(f, campos, lineterminator="\n")
        w.writeheader()
        w.writerows(sorted(medallas, key=lambda m: (m["anio"], orden[m["medalla"]], m["deporte"], m["prueba"])))
    print(len(ediciones), "ediciones,", len(medallas), "medallas; verano hasta 2024:", verano)


if __name__ == "__main__":
    main()
