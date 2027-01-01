"""Los cuatro países con más exportaciones del último año y su parte, para la ficha de Rutas comerciales en el menú Herramientas.

Salen de sitio/datos/rutas.json (scripts/rutas_sitio.py). Hasta el 1 de enero de 2027 dibujaba además el mapa del mundo de los menús en cajas, que
el Menú B dejó de mostrar."""
import json
from collections import defaultdict


def partes(rutas_json):
    r = json.loads(rutas_json.read_text(encoding="utf-8"))
    total, por, con_camino = 0.0, defaultdict(float), set()
    for i, v in r["valores"][str(r["anio"])]:
        c = r["caminos"][i]
        total += v
        por[c[0]] += v
        if c[6]:
            con_camino.add(c[0])
    top = [k for k, _ in sorted(por.items(), key=lambda x: -x[1]) if k in con_camino][:4]
    return r["anio"], [(k, r["paises"][k], 100 * por[k] / total) for k in top]
