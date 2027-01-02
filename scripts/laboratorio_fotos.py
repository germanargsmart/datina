"""Las fotos satelitales del laboratorio de problemas: una de cada uno de los 48 lugares y, donde el cambio se ve, otra de una fecha distinta.

Desde el 1 de enero de 2027 (docs/aula/laboratorio/LABORATORIO.md). Se corre a mano cuando se suma o se cambia una foto de
datos/manual/laboratorio/fotos.json: 03 las copia a sitio/img/laboratorio/. Necesita rasterio, que no usa ningún otro programa: se instala aparte.

    python scripts/laboratorio_fotos.py --cache CARPETA [id ...]   (sin id, todas. --pais arma solo los recortes del país y de las jurisdicciones.
                                                                La carpeta guarda lo que se baja y va fuera del repositorio)

Las fotos son de Sentinel-2, de la Unión Europea (datos modificados de Copernicus Sentinel), de uso libre con esa mención. Se leen del catálogo abierto
Earth Search y se baja solo el recorte de cada lugar. El país y las 24 jurisdicciones salen de EOxCloudless 2016, un mosaico sin nubes del mismo
satélite que EOX publica con licencia CC BY 4.0 (la de los años siguientes no deja uso comercial), recortado con los contornos que ya publica el sitio.
Nada está retocado ni generado: se ajusta la luz igual en toda la foto, y las dos de un par, con el mismo ajuste.

fotos.json, por lugar: lat y lon (el centro), km (el lado), dia (la fecha de la foto) y, si hay par, antes u otra (la segunda fecha), pie (qué se ve, lo
que se comprobó mirando la foto) y luz (cuánto de la foto puede quedar blanco: se baja donde la nieve o la sal dejan todo lo demás a oscuras).
"""
import json
import math
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
os.environ.setdefault("GDAL_HTTP_MAX_RETRY", "3")
os.environ.setdefault("GDAL_HTTP_RETRY_DELAY", "1")
if os.environ.get("SSL_CERT_FILE"):
    os.environ.setdefault("CURL_CA_BUNDLE", os.environ["SSL_CERT_FILE"])

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
LAB = RAIZ / "datos/manual/laboratorio"
CATALOGO = "https://earth-search.aws.element84.com/v1/search"
MOSAICO = ("https://tiles.maps.eox.at/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=s2cloudless&STYLES=&FORMAT=image/jpeg&SRS=EPSG:4326"
           "&BBOX={o},{s},{e},{n}&WIDTH={ancho}&HEIGHT={alto}")
LADO, CHICA = 1100, 360                                         # píxeles de la foto y de la miniatura


# ---------------------------------------------------------------- las fotos de cada lugar

def escenas(lat, lon, km, dia):
    """Los cuadros de ese día que tocan el lugar. Los archivos más nuevos y los reprocesados están en dos colecciones."""
    d = km / 2 / 111.2
    e = d / math.cos(math.radians(lat))
    for coleccion in ("sentinel-2-l2a", "sentinel-2-c1-l2a"):
        pedido = {"collections": [coleccion], "bbox": [lon - e, lat - d, lon + e, lat + d], "datetime": f"{dia}T00:00:00Z/{dia}T23:59:59Z", "limit": 50}
        r = urllib.request.Request(CATALOGO, json.dumps(pedido).encode(), {"Content-Type": "application/json"})
        with urllib.request.urlopen(r, timeout=40) as f:
            hay = json.load(f)["features"]
        if hay:
            return hay
    sys.exit(f"no hay foto del {dia} en {lat}, {lon}")


def bandas(lat, lon, km, dia, cache):
    """Rojo, verde y azul en reflectancia, en un cuadrado con centro en el lugar, uniendo los cuadros vecinos de ese día."""
    guardada = cache / f"{lat}_{lon}_{km}_{dia}.npy"
    if guardada.exists():
        return np.load(guardada).astype("float32") / 10000
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.transform import from_origin
    from rasterio.vrt import WarpedVRT
    from rasterio.warp import transform
    ancho = int(min(LADO, km * 100))                            # la foto da 10 metros por píxel: no se inventa detalle
    res, crs, todo = km * 1000 / ancho, None, None
    for x in escenas(lat, lon, km, dia):
        b = []
        for color in ("red", "green", "blue"):
            with rasterio.open(x["assets"][color]["href"]) as d:
                if crs is None:
                    crs = d.crs
                    (ox,), (oy,) = transform("EPSG:4326", crs, [lon], [lat])
                    t = from_origin(ox - km * 500, oy + km * 500, res, res)
                with WarpedVRT(d, crs=crs, transform=t, width=ancho, height=ancho, resampling=Resampling.cubic if res <= 10 else Resampling.average) as v:
                    b.append(v.read(1).astype("float32"))
        b = np.stack(b)
        hay = (b > 0).all(0)
        if not hay.any():
            continue
        # desde 2022 los valores llevan 1.000 de más, y el catálogo no siempre dice si ya los sacó: se mira si falta todo lo oscuro
        if np.percentile(b[:, hay][:, ::7], 1, axis=1).min() > 1000:
            b -= 1000
        if todo is None:
            todo, ok = b, hay
        else:
            todo[:, ~ok] = b[:, ~ok]
            ok |= hay
        if ok.mean() > .9995:
            break
    todo = np.clip(todo, 0, 60000)
    np.save(guardada, todo.astype("uint16"))
    return todo / 10000


def revelar(pares, luz=99.7):
    """De la reflectancia a la foto: se saca la bruma y se estira la luz, igual para los tres colores, para no cambiar el tono. Las dos fotos de un par
    usan los mismos números: así, lo que cambia entre una y otra es el lugar."""
    junto = np.concatenate([p[:, ::4, ::4].reshape(3, -1) for p in pares], 1)
    bruma = np.percentile(junto, .4, axis=1) * .6
    techo = np.percentile(junto.mean(0), luz) - bruma.mean()
    salida = []
    for p in pares:
        z = np.clip((p - bruma[:, None, None]) / techo, 0, None)
        gris = z.mean(0)
        suave = np.where(gris > .78, .78 + .22 * (1 - np.exp(-(gris - .78) / .22)), gris) ** .66        # lo muy claro no se quema de golpe
        z *= suave / np.maximum(gris, 1e-4)
        gris = z.mean(0)
        salida.append(Image.fromarray((np.clip(gris + (z - gris) * .94, 0, 1) * 255 + .5).astype("uint8").transpose(1, 2, 0)))
    return salida


def foto(k, f, cache):
    dias = [f["dia"]] + [f[c] for c in ("antes", "otra") if c in f]
    imagenes = revelar([bandas(f["lat"], f["lon"], f["km"], d, cache) for d in dias], f.get("luz", 99.7))
    for im, fin in zip(imagenes, ("", "-2")):
        im.save(LAB / f"fotos/{k}{fin}.webp", quality=74, method=6)
    imagenes[0].resize((CHICA, CHICA), Image.LANCZOS).save(LAB / f"fotos/{k}-c.webp", quality=70, method=6)
    return f"{k}: {', '.join(dias)}"


# ---------------------------------------------------------------- el país y las jurisdicciones, recortados

def contornos():
    """El contorno de cada jurisdicción, como lo publica el sitio, sin la Antártida ni las islas del Atlántico Sur que quedan lejos del mapa."""
    salida = {}
    for f in json.loads((RAIZ / "sitio/datos/provincias.geojson").read_text(encoding="utf-8"))["features"]:
        g = f["geometry"]
        partes = [p[0] for p in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])]
        salida[f["properties"]["codigo_indec"]] = [r for r in partes if min(z[1] for z in r) > -56 and max(z[0] for z in r) < -50]
    return salida


def recorte(nombre, partes, mayor, cache, angosto=None):
    """La imagen de un territorio con la forma de su contorno y el fondo transparente. Devuelve su marco, para poder ubicar puntos encima."""
    lon, lat = [z[0] for r in partes for z in r], [z[1] for r in partes for z in r]
    o, s, e, n = min(lon), min(lat), max(lon), max(lat)
    aire = max(e - o, n - s) * .008
    o, s, e, n = (round(x, 4) for x in (o - aire, s - aire, e + aire, n + aire))
    angosto = angosto or math.cos(math.radians((n + s) / 2))    # a esta latitud, un grado de longitud mide menos que uno de latitud
    k = mayor / max((e - o) * angosto, n - s)
    ancho, alto = round((e - o) * angosto * k), round((n - s) * k)
    bajada = cache / f"{nombre}_{ancho}x{alto}.jpg"
    if not bajada.exists():
        with urllib.request.urlopen(MOSAICO.format(o=o, s=s, e=e, n=n, ancho=ancho, alto=alto), timeout=60) as r:
            bajada.write_bytes(r.read())
    z = (np.asarray(Image.open(bajada).convert("RGB")).astype("float32") / 255) ** .8 * 1.12        # el mosaico es oscuro: se aclara entero
    borde = Image.new("L", (ancho * 3, alto * 3))               # el borde se dibuja al triple y se achica, para que no quede dentado
    d = ImageDraw.Draw(borde)
    for r in partes:
        d.polygon([((x - o) * angosto * k * 3, (n - y) * k * 3) for x, y in r], fill=255)
    im = Image.fromarray((np.clip(z, 0, 1) * 255).astype("uint8"))
    im.putalpha(borde.resize((ancho, alto), Image.LANCZOS))
    im.save(LAB / f"fotos/{nombre}.webp", quality=78, alpha_quality=90, method=6)
    return [o, s, e, n, ancho, alto]


def recortes(cache):
    """El país y las 24 jurisdicciones. El marco de cada uno queda en marcos.json, que lee la página."""
    c = contornos()
    with ThreadPoolExecutor(4) as ex:
        uno = {p: ex.submit(recorte, f"r{p}", partes, 860, cache) for p, partes in c.items()}
        marcos = {"00": recorte("pais", sum(c.values(), []), 1700, cache, math.cos(.66)), **{p: f.result() for p, f in uno.items()}}
    with open(LAB / "marcos.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(marcos, f, separators=(",", ":"))
    return f"el país y {len(c)} jurisdicciones"


def main():
    args = sys.argv[1:]
    if "--cache" not in args:
        sys.exit(__doc__)
    cache = Path(args.pop(args.index("--cache") + 1))
    args.remove("--cache")
    cache.mkdir(parents=True, exist_ok=True)
    fotos = json.loads((LAB / "fotos.json").read_text(encoding="utf-8"))
    if "--pais" in args or not args:
        print(recortes(cache))
    elegidas = [k for k in args if k != "--pais"] or ([] if "--pais" in args else list(fotos))
    with ThreadPoolExecutor(4) as ex:
        for linea in ex.map(lambda k: foto(k, fotos[k], cache), elegidas):
            print(linea, flush=True)


if __name__ == "__main__":
    main()
