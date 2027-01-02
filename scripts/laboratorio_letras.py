"""Las letras y la marca de las hojas para imprimir del laboratorio de problemas (scripts/laboratorio_hojas.mjs, 2 de enero de 2027).

Se corre a mano, solo si cambian la letra o la marca del sitio. Necesita fontTools y brotli, que no usa ningún otro programa: se instalan aparte.

    python scripts/laboratorio_letras.py

Las páginas usan Roboto Flex variable. En un PDF, Chrome mete cada letra de una fuente variable como un dibujo suelto y el archivo pesa el triple. Por eso el
papel usa cuatro cortes fijos de la misma letra, con los signos del castellano, en scripts/fuentes/papel/: texto, fuerte, angosta (la barra de los pasos y el
pie) y titulo. La marca (DATINA con el gorro, como en la barra) va dibujada en scripts/laboratorio/marca.svg, por el mismo motivo.
"""
from pathlib import Path

from fontTools import subset
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

AQUI = Path(__file__).resolve().parent
CORTES = {"texto": dict(opsz=12, wght=400, wdth=100), "fuerte": dict(opsz=12, wght=650, wdth=100), "titulo": dict(opsz=72, wght=600, wdth=58),
          "angosta": dict(opsz=12, wght=500, wdth=75)}
SIGNOS = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2212]
# el gorro de la barra, con sus tres partes (scripts/plantilla.html y datina.css)
GORRO = ('<path fill="#c8102e" d="M8.5,33 C7.6,23.5 9.6,14.6 16,8.6 C21.2,3.8 29.4,2.8 34.6,6.8 C38.2,9.6 38,14.8 34.6,16.6 C32.2,17.9 29.6,16.8 28.6,14.6 '
         'C27.9,13.1 26.4,12.3 24.8,12.8 C29.4,17.4 31.6,24.4 31.6,33 Z"/><path fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" '
         'stroke-linecap="round" d="M13.2,27 C13,20.6 14.8,15.2 18.6,11.4"/><path fill="#8a1422" d="M6.4,31.2 Q20,29.4 33.6,31.2 L33.6,36.6 Q20,38.4 6.4,36.6 Z"/>')


def corte(**ejes):
    f = TTFont(AQUI / "fuentes/RobotoFlex.ttf")
    return instancer.instantiateVariableFont(f, {**{a.axisTag: a.defaultValue for a in f["fvar"].axes}, **ejes})


def letras():
    destino = AQUI / "fuentes/papel"
    destino.mkdir(exist_ok=True)
    for nombre, ejes in CORTES.items():
        f, o = corte(**ejes), subset.Options()
        o.layout_features, o.hinting, o.notdef_outline = ["kern", "liga", "mark", "mkmk", "ccmp", "locl"], False, True
        s = subset.Subsetter(o)
        s.populate(unicodes=SIGNOS)
        s.subset(f)
        f.flavor = "woff2"
        f.save(destino / f"{nombre}.woff2")
        print(nombre, ejes, f"{(destino / f'{nombre}.woff2').stat().st_size // 1024} KB")
    (destino / "RobotoFlex-LICENSE.txt").write_bytes((AQUI / "fuentes/RobotoFlex-LICENSE.txt").read_bytes())


def marca():
    """En milésimos del cuerpo de la letra, con la línea de base en 0. Las medidas del gorro son las de la barra del sitio, tomadas en Chrome."""
    f = corte(opsz=144, wght=500, wdth=25)
    signos, mapa, k = f.getGlyphSet(), f.getBestCmap(), 1000 / f["head"].unitsPerEm
    x, d = 0, ""
    for i, l in enumerate("DATINA"):
        p = SVGPathPen(signos, ntos=lambda v: f"{v:.0f}")
        signos[mapa[ord(l)]].draw(TransformPen(p, (k, 0, 0, -k, x, 0)))
        d += p.getCommands()
        x += signos[mapa[ord(l)]].width * k + 10 - 22 * ("DATINA"[i:i + 2] == "AT")     # la separación de .marca y el ajuste entre la A y la T
    (AQUI / "laboratorio/marca.svg").write_text(
        f'<svg class="marca" viewBox="0 -1040 {x:.0f} 1050" role="img" aria-label="Datina"><path fill="#2c74b5" d="{d}"/>'
        f'<g transform="rotate(-8 738.5 -567.6) translate(518.5 -1007.6) scale(11)">{GORRO}</g></svg>\n', encoding="utf-8", newline="\n")


if __name__ == "__main__":
    letras()
    marca()
