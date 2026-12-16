"""Recortes de papel para el video del petróleo (PetroleoViaje), en estilo collage.

Pedido del autor del 14 de diciembre de 2026: las cigüeñas, la torre y el barco "en formato bricolaje o collage con
textura de imágenes reales que pueden ser antiguas". Cada máquina sale de una foto de dominio público (registrada en
src/estilo/licencias.ts) y se recorta acá una sola vez:

- el cielo se quita por color (azul en la cigüeña de 2014, blanco en la torre de 1907) y, debajo del horizonte, solo
  queda lo que marcan los polígonos medidos a mano sobre la foto;
- todo pasa a una sola tinta (de casi negro a papel) con grano, para que una foto en color de 2014 y una de 1907 se
  vean del mismo papel;
- alrededor queda un borde de papel blanco, un poco irregular, como recortado con tijera.

Una sola imagen por foto. La cigüeña es una hoja de piezas: a la izquierda la máquina sin la biela (con la caja de
engranajes rellenada donde la tapaba), a la derecha la biela sola y el puente del cable. El código recorta cada pieza
de esa hoja y la mueve (src/videos/petroleo-viaje/collage.tsx), con las medidas que este programa escribe en
src/videos/petroleo-viaje/collage.json.

Uso, desde video/ (las fotos, bajadas de Wikimedia Commons a una carpeta fuera del repositorio):

    python -I scripts/preparar-collage-petroleo.py CARPETA

CARPETA tiene que tener:
    ciguena-electra.jpg   la foto de Carol M. Highsmith, 3840 px de ancho (la miniatura de Commons)
    torre-comodoro.jpg    la del Archivo General de la Nación, 3840 px de ancho
    standard-arrow.jpg    el petrolero Standard Arrow en la bahía de San Francisco (1916-1917), el original de Commons,
                          900 x 568 px
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public" / "imagenes"
MEDIDAS = RAIZ / "src" / "videos" / "petroleo-viaje" / "collage.json"

# Las dos tintas: casi negro tibio y papel. Lo de en medio, en línea recta entre las dos.
TINTA = np.array([30, 26, 23], dtype=np.float32)
PAPEL = np.array([238, 230, 212], dtype=np.float32)
BORDE = np.array([250, 247, 238], dtype=np.float32)  # el blanco del borde de papel


def poligono(tam, puntos, escala=1.0, desplazamiento=(0, 0)):
    """Máscara (0 o 1) de un polígono, en coordenadas de la foto."""
    m = Image.new("L", tam, 0)
    dx, dy = desplazamiento
    ImageDraw.Draw(m).polygon([((x - dx) * escala, (y - dy) * escala) for x, y in puntos], fill=255)
    return np.asarray(m) > 127


def abrir(mascara, n):
    """Saca las líneas finas (cables de luz) de menos de n px: erosión y después dilatación."""
    im = Image.fromarray((mascara * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MinFilter(n)).filter(ImageFilter.MaxFilter(n))
    return np.asarray(im) > 127


def cerrar(mascara, n):
    """Tapa agujeros chicos: dilatación y después erosión."""
    im = Image.fromarray((mascara * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n))
    return np.asarray(im) > 127


def una_tinta(rgb, mascara, semilla, gamma=0.8, grano=0.045):
    """De la foto a una sola tinta con grano: luminancia, contraste estirado dentro de la máscara y grano con semilla."""
    lum = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]) / 255.0
    dentro = lum[mascara] if mascara.any() else lum.ravel()
    lo, hi = np.percentile(dentro, 2), np.percentile(dentro, 98)
    t = np.clip((lum - lo) / max(hi - lo, 1e-3), 0, 1) ** gamma
    azar = np.random.default_rng(semilla)
    t = np.clip(t + azar.normal(0, grano, t.shape), 0, 1)
    return TINTA + (PAPEL - TINTA) * t[..., None]


def con_borde(rgb, mascara, ancho, semilla):
    """Junta la tinta y el borde de papel: el borde es la máscara agrandada `ancho` px, con el filo un poco irregular."""
    duro = Image.fromarray((mascara * 255).astype(np.uint8))
    grande = duro.filter(ImageFilter.MaxFilter(2 * ancho + 1))
    # el filo de la tijera: la máscara agrandada, suavizada y cortada con un poco de ruido
    suave = np.asarray(grande.filter(ImageFilter.GaussianBlur(ancho * 0.45)), dtype=np.float32) / 255.0
    azar = np.random.default_rng(semilla)
    ruido = np.asarray(
        Image.fromarray((azar.random((mascara.shape[0] // 8 + 1, mascara.shape[1] // 8 + 1)) * 255).astype(np.uint8))
        .resize((mascara.shape[1], mascara.shape[0]), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0
    papel = np.clip((suave - 0.35 - 0.25 * (ruido - 0.5)) * 6, 0, 1)
    tinta = np.asarray(duro.filter(ImageFilter.GaussianBlur(0.7)), dtype=np.float32) / 255.0
    color = BORDE + (rgb - BORDE) * tinta[..., None]
    alfa = np.maximum(papel, tinta)
    return np.dstack([color, alfa * 255]).clip(0, 255).astype(np.uint8)


def sin_motas(mascara, minimo):
    """Saca las manchas sueltas de menos de `minimo` px (copas de árboles, postes lejanos)."""
    etiquetas, n = ndimage.label(mascara)
    if n == 0:
        return mascara
    tamanos = ndimage.sum(mascara, etiquetas, range(1, n + 1))
    return np.isin(etiquetas, 1 + np.nonzero(tamanos >= minimo)[0])


def caja(mascara, margen):
    ys, xs = np.nonzero(mascara)
    return (max(xs.min() - margen, 0), max(ys.min() - margen, 0), xs.max() + margen + 1, ys.max() + margen + 1)


# ─── La cigüeña (Electra, Texas, 2014) ───────────────────────────────────────────────────────────────────────────
# Medidas en la miniatura de 3840 x 4023 px. Las copas de los árboles más altas llegan a y = 2870.
HORIZONTE = 2870
# Arriba del horizonte: todo lo que no es cielo dentro de este contorno (deja afuera el poste de luz de la izquierda)
CONTORNO = [(1400, 700), (3480, 700), (3480, HORIZONTE), (845, HORIZONTE), (845, 2875), (1000, 2470), (1230, 2390), (1400, 2390)]
# Debajo del horizonte, a mano: la caja de engranajes, el motor y su banco, la base con su cerco, el pozo
ABAJO = [
    [(1222, HORIZONTE - 10), (1658, HORIZONTE - 10), (1658, 3345), (1222, 3345)],
    [(598, 2898), (852, 2898), (852, 3118), (598, 3118)],
    [(492, 3108), (1232, 3108), (1232, 3200), (492, 3200)],
    [(478, 3325), (3178, 3325), (3178, 3665), (372, 3665)],
    [(2920, 3215), (2990, 3215), (2990, 3480), (2920, 3480)],
    [(3345, 3290), (3480, 3290), (3480, 3600), (3345, 3600)],
]
# Debajo del horizonte, detrás de las patas y la escalera hay árboles: en estas franjas, solo lo oscuro y sin verde
PATAS = [
    [(1965, HORIZONTE - 5), (2080, HORIZONTE - 5), (1908, 3345), (1798, 3345)],  # la pata de adelante
    [(2440, HORIZONTE - 5), (2600, HORIZONTE - 5), (2660, 3345), (2468, 3345)],  # la escalera
    [(2620, HORIZONTE - 5), (2785, HORIZONTE - 5), (2945, 3345), (2722, 3345)],  # las patas de atrás
]
# La caja de engranajes entera (para rellenar lo que tapaba la biela)
CAJA = [(1222, 2416), (1682, 2416), (1682, 3345), (1222, 3345)]
# La biela: la de adelante (de la cola a la manivela, por delante de la caja) y la de atrás (arriba de la caja)
BIELA = [(1555, 2185), (1630, 2185), (1508, 2995), (1415, 2995)]
BIELA_ATRAS = [(1572, 2185), (1660, 2185), (1660, 2425), (1572, 2425)]
# El cable y el vástago: se dibujan en el código. El puente del cable es una pieza aparte.
CABLE = [(3300, 1640), (3432, 1640), (3432, 3290), (3300, 3290)]
PUENTE = [(3312, 2040), (3428, 2040), (3428, 2200), (3312, 2200)]
# El balancín con la cabeza, la silla del eje y el ecualizador de la cola (gira alrededor del eje)
BALANCIN = [
    (1415, 1630), (2855, 735), (3000, 735), (3470, 1500), (3460, 1690), (3296, 1690), (2565, 1520), (2528, 1566),
    (2338, 1566), (2300, 1598), (1708, 1778), (1708, 2196), (1518, 2196), (1518, 1872),
]
EJE = (2440, 1525)  # el cojinete de la silla, arriba del poste
COLA = (1590, 2190)  # el perno de arriba de la biela, en el ecualizador
MUNEQUILLA = (1460, 2950)  # el perno de abajo de la biela, en la manivela
CABEZA = (3356, 1612)  # donde el cable deja la cara de la cabeza
POZO = (3374, 3300)  # arriba del prensaestopas, donde entra el vástago
PUENTE_Y = 2054  # arriba del puente del cable


def ciguena(carpeta: Path):
    foto = Image.open(carpeta / "ciguena-electra.jpg").convert("RGB")
    rgb = np.asarray(foto, dtype=np.float32)
    tam = foto.size
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    cielo = (b - r > 28) & (b > 95)
    y = np.arange(tam[1])[:, None]
    arriba = poligono(tam, CONTORNO) & ~cielo & (y < HORIZONTE)
    arriba = abrir(arriba, 5)
    verde = (g - r > 4) & (g >= b)
    franjas = np.zeros_like(arriba)
    for p in PATAS:
        franjas |= poligono(tam, p)
    patas = franjas & (lum < 80) & ~verde & ~cielo
    patas = abrir(patas, 5)
    abajo = np.zeros_like(arriba)
    for p in ABAJO:
        abajo |= poligono(tam, p)
    todo = sin_motas(cerrar(arriba | patas | abajo, 7), 6000)

    biela = poligono(tam, BIELA) | poligono(tam, BIELA_ATRAS)
    cable = poligono(tam, CABLE)
    puente = poligono(tam, PUENTE)
    caja_engranajes = poligono(tam, CAJA)
    # la máquina sin la biela ni el cable: donde la biela tapaba la caja, se rellena fila por fila
    maquina = todo & ~((biela & ~caja_engranajes) | cable)
    relleno = rgb.copy()
    tapa = biela & caja_engranajes
    for fila in np.nonzero(tapa.any(axis=1))[0]:
        xs = np.nonzero(tapa[fila])[0]
        a, z = xs.min() - 6, xs.max() + 6
        izq, der = rgb[fila, a - 4 : a].mean(axis=0), rgb[fila, z : z + 4].mean(axis=0)
        n = z - a
        relleno[fila, a:z] = izq + (der - izq) * (np.arange(n) / n)[:, None]
    tinta_maquina = una_tinta(relleno, maquina, semilla=11)
    tinta_piezas = una_tinta(rgb, todo, semilla=12)

    escala = 0.42
    borde = 7  # px del borde de papel, ya achicado

    def pieza(mascara, tinta, semilla):
        x0, y0, x1, y1 = caja(mascara, 40)
        recorte = (slice(y0, y1), slice(x0, x1))
        m = Image.fromarray((mascara[recorte] * 255).astype(np.uint8))
        t = Image.fromarray(tinta[recorte].astype(np.uint8))
        nuevo = (round((x1 - x0) * escala), round((y1 - y0) * escala))
        m = np.asarray(m.resize(nuevo, Image.LANCZOS)) > 127
        t = np.asarray(t.resize(nuevo, Image.LANCZOS), dtype=np.float32)
        return con_borde(t, m, borde, semilla), (x0, y0)

    hoja_maquina, origen_maquina = pieza(maquina, tinta_maquina, 21)
    hoja_biela, origen_biela = pieza(todo & biela, tinta_piezas, 22)
    hoja_puente, origen_puente = pieza(todo & puente, tinta_piezas, 23)
    # la hoja: la máquina a la izquierda, la biela y el puente apilados a la derecha
    sep = 12
    ancho = hoja_maquina.shape[1] + sep + max(hoja_biela.shape[1], hoja_puente.shape[1])
    alto = max(hoja_maquina.shape[0], hoja_biela.shape[0] + sep + hoja_puente.shape[0])
    hoja = np.zeros((alto, ancho, 4), dtype=np.uint8)
    hoja[: hoja_maquina.shape[0], : hoja_maquina.shape[1]] = hoja_maquina
    bx = hoja_maquina.shape[1] + sep
    hoja[: hoja_biela.shape[0], bx : bx + hoja_biela.shape[1]] = hoja_biela
    py = hoja_biela.shape[0] + sep
    hoja[py : py + hoja_puente.shape[0], bx : bx + hoja_puente.shape[1]] = hoja_puente
    Image.fromarray(hoja).save(SALIDA / "collage-ciguena-texas.png", optimize=True)

    # Las medidas, en px de la hoja. Cada pieza: dónde está en la hoja (x, y, ancho, alto) y dónde va en la máquina.
    def en(p, origen, desp=(0, 0)):
        return [round((p[0] - origen[0]) * escala + desp[0], 2), round((p[1] - origen[1]) * escala + desp[1], 2)]

    def poli(puntos, origen):
        return [en(p, origen) for p in puntos]

    om = origen_maquina
    return {
        "archivo": "collage-ciguena-texas.png",
        "hoja": [ancho, alto],
        "maquina": [0, 0, hoja_maquina.shape[1], hoja_maquina.shape[0]],
        "biela": {
            "hoja": [bx, 0, hoja_biela.shape[1], hoja_biela.shape[0]],
            "lugar": en(origen_biela, om),
        },
        "puente": {
            "hoja": [bx, py, hoja_puente.shape[1], hoja_puente.shape[0]],
            "lugar": en(origen_puente, om),
        },
        "balancin": poli(BALANCIN, om),
        "eje": en(EJE, om),
        "cola": en(COLA, om),
        "munequilla": en(MUNEQUILLA, om),
        "cabeza": en(CABEZA, om),
        "pozo": en(POZO, om),
        "puenteY": en((0, PUENTE_Y), om)[1],
        "cables": [en((3339, 0), om)[0], en((3373, 0), om)[0]],
        "piso": en((0, 3665), om)[1],
        "escala": escala,
    }


# ─── La torre del primer pozo de Comodoro Rivadavia (1907) ─────────────────────────────────────────────────────────
# Medidas en la miniatura de 3840 x 2678 px. Se queda con lo oscuro (la madera) dentro del contorno de la torre y la
# corta abajo, arriba de la gente, con un filo rasgado.
TORRE = [
    (2478, 392), (2742, 398), (2745, 470), (2742, 1290), (2448, 1290), (2455, 1100), (2462, 760), (2470, 470),
]
TORRE_PIE = 1290


def torre(carpeta: Path):
    foto = Image.open(carpeta / "torre-comodoro.jpg").convert("RGB")
    rgb = np.asarray(foto, dtype=np.float32)
    tam = foto.size
    lum = 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]
    dentro = poligono(tam, TORRE)
    madera = dentro & (lum < 104)
    madera = sin_motas(cerrar(abrir(madera, 3), 3), 800)
    tinta = una_tinta(rgb, madera, semilla=31, gamma=1.0, grano=0.05)
    escala = 0.8
    borde = 6
    x0, y0, x1, y1 = caja(madera, 40)
    recorte = (slice(y0, y1), slice(x0, x1))
    m = Image.fromarray((madera[recorte] * 255).astype(np.uint8))
    t = Image.fromarray(tinta[recorte].astype(np.uint8))
    nuevo = (round((x1 - x0) * escala), round((y1 - y0) * escala))
    m = np.asarray(m.resize(nuevo, Image.LANCZOS)) > 127
    t = np.asarray(t.resize(nuevo, Image.LANCZOS), dtype=np.float32)
    hoja = con_borde(t, m, borde, 32)
    Image.fromarray(hoja).save(SALIDA / "collage-torre-comodoro-1907.png", optimize=True)
    return {
        "archivo": "collage-torre-comodoro-1907.png",
        "hoja": [hoja.shape[1], hoja.shape[0]],
        # el pie de la torre (el medio de la base), en px de la hoja
        "pie": [round(((2448 + 2742) / 2 - x0) * escala, 2), round((TORRE_PIE - y0) * escala, 2)],
    }


# ─── El petrolero Standard Arrow (1916-1917, bahía de San Francisco) ────────────────────────────────────────────────
# Agregado el 14/12/2026 para la escena del barco. Medidas en el original de 900 x 568 px. Es de perfil: el video lo
# lleva derecho por el recorrido y lo da vuelta según para qué lado va (collage.tsx). Se queda con lo oscuro (el casco,
# los mástiles, las chimeneas) sobre el cielo parejo, con la casa del puente y los botes blancos enteros, y con una
# franja de su propia agua debajo, cortada con un filo ondulado. El nombre del casco y la letra de la chimenea se tapan
# con el color del casco: no se lee ninguna marca.
AGUA = 353  # la línea de flotación: el casco termina acá
BARCO = [(4, 150), (886, 150), (886, AGUA), (4, AGUA)]
BLANCOS = [
    [(565, 274), (618, 274), (622, 288), (636, 296), (636, 314), (553, 314), (553, 300), (560, 288)],  # el puente
    [(66, 306), (75, 300), (150, 300), (160, 306), (165, 318), (62, 318)],  # los botes y la casa de popa
]
TAPAR = [(286, 331, 524, 352), (165, 249, 190, 273)]  # el nombre del casco y la letra de la chimenea (x0, y0, x1, y1)
POPA_X, PROA_X = 17, 873


def barco(carpeta: Path):
    foto = Image.open(carpeta / "standard-arrow.jpg").convert("RGB")
    rgb = np.asarray(foto, dtype=np.float32).copy()
    tam = foto.size
    lum = 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]
    # tapar las letras: lo claro de cada caja toma el oscuro de su propia fila
    for x0, y0, x1, y1 in TAPAR:
        for fila in range(y0, y1):
            tramo_ = rgb[fila, x0:x1]
            l = lum[fila, x0:x1]
            oscuro = tramo_[l < 45]
            if len(oscuro):
                tramo_[l >= 45] = np.median(oscuro, axis=0)
    lum = 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]
    y = np.arange(tam[1])[:, None]
    x = np.arange(tam[0])[None, :]
    casco = poligono(tam, BARCO) & (lum < 196)
    blancos = np.zeros_like(casco)
    for pol in BLANCOS:
        blancos |= poligono(tam, pol)
    # el agua: de la popa a la proa, de la línea de flotación a un filo ondulado unos 20 px más abajo
    filo = AGUA + 15 + 4 * np.sin(x / 23.0) + 2.5 * np.sin(x / 7.3 + 1.1)
    agua = (y >= AGUA) & (y < filo) & (x >= POPA_X - 8) & (x <= PROA_X + 14)
    todo = sin_motas(cerrar(casco | blancos, 3), 250) | agua  # 250: la bandera suelta de proa, sin su mástil, se va
    tinta = una_tinta(rgb, todo, semilla=41, gamma=0.9, grano=0.05)
    borde = 9
    x0, y0, x1, y1 = caja(todo, 30)
    recorte = (slice(y0, y1), slice(x0, x1))
    hoja = con_borde(tinta[recorte], todo[recorte], borde, 42)
    Image.fromarray(hoja).save(SALIDA / "collage-barco-standard-arrow.png", optimize=True)
    return {
        "archivo": "collage-barco-standard-arrow.png",
        "hoja": [hoja.shape[1], hoja.shape[0]],
        # en px de la hoja: la popa y la proa sobre la línea de flotación (el barco mira a la derecha)
        "popa": [int(POPA_X - x0), int(AGUA - y0)],
        "proa": [int(PROA_X - x0), int(AGUA - y0)],
    }


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    carpeta = Path(sys.argv[1])
    medidas = {"ciguena": ciguena(carpeta), "torre": torre(carpeta), "barco": barco(carpeta)}
    MEDIDAS.write_text(json.dumps(medidas, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    for k, v in medidas.items():
        print(k, v["archivo"], v["hoja"])


if __name__ == "__main__":
    main()
