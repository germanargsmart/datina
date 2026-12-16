"""Baja de Wikimedia Commons las fotos del carrusel de Cuba y anota su licencia. Uso, desde video/: python scripts/bajar-fotos-cuba.py"""
import json, time, urllib.parse, urllib.request
from pathlib import Path

SALIDA = Path("datos/cuba/originales")
FOTOS = {
    "fidel-1979": "Fidel Castro, Prime Minister of Cuba. Castro at the United Nations, New York.jpg",
    "fidel-brazo-2003": "Fidel Castro7.jpeg",
    "lastiri-1973": "Lastiri 1973.png",
    "falcon-pacheco": "Ford pacheco falcon ensamble.jpg",
    "alfonsin-1986": "Argentine President Raul Alfonsin says good-bye to US State Department officials before leaving the country.jpg",
    "menem-1995": "Menem con banda presidencial.jpg",
    "kirchner-2003": "Néstor Kirchner habla por cadena nacional.jpg",
    "macri-2015": "Macri recibió el bastón y la banda presidencial.jpg",
    "fernandez-2019": "Alberto fernandez presidente.jpg",
}
UA = {"User-Agent": "historical-photo-search/1.0"}
def pedir(u):
    for i in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e:
            print("  reintento", i, e); time.sleep(4 * (i + 1))
    raise SystemExit("no se pudo bajar " + u)
q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 2400, "titles": "|".join("File:" + t for t in FOTOS.values())})
paginas = {p["title"]: p["imageinfo"][0] for p in json.loads(pedir("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values() if "imageinfo" in p}
ficha = {}
for clave, t in FOTOS.items():
    i = paginas["File:" + t]
    m = i["extmetadata"]
    v = lambda k: m.get(k, {}).get("value", "")
    url = i["thumburl"] if i["width"] > 2400 else i["url"]
    destino = SALIDA / (clave + "." + url.split("?")[0].rsplit(".", 1)[-1].lower())
    if not destino.exists():
        destino.write_bytes(pedir(url)); time.sleep(1.5)
    ficha[clave] = {"titulo": t, "pagina": i["descriptionurl"], "licencia": v("LicenseShortName"), "url_licencia": v("LicenseUrl"), "autor": v("Artist"), "fecha": v("DateTimeOriginal"), "medidas": [i["width"], i["height"]]}
    print(clave, destino.stat().st_size // 1024, "KB", i["width"], i["height"], "|", v("LicenseShortName"), "|", v("DateTimeOriginal")[:40])
(SALIDA / "fichas.json").write_text(json.dumps(ficha, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
