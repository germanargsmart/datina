"""Una lámina por propuesta, con sus tres cuadros: portada, años y cobertura."""
from base import *
NOMBRES = ["1-anillos", "2-domino", "3-tejido", "4-letra", "5-tablero", "6-tinta"]
for n in NOMBRES:
    s = Image.new("RGB", (3 * 810 + 40, 1440), "white")
    for i, k in enumerate("abc"): s.paste(Image.open(SALE / f"{n}-{k}.png").convert("RGB").resize((810, 1440), Image.LANCZOS), (i * 830, 0))
    s.save(SALE / f"lamina-{n}.png")
s = Image.new("RGB", (6 * 420 + 100, 747), "white")
for i, n in enumerate(NOMBRES): s.paste(Image.open(SALE / f"{n}-a.png").convert("RGB").resize((420, 747), Image.LANCZOS), (i * 440, 0))
s.save(SALE / "las-seis-portadas.png")
