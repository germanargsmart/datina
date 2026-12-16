# Junta los tres cuadros de "Cien vidas" o de "La noche". Uso, desde video/: python scripts/hoja-cien.py [noche]
import sys
from PIL import Image
B = "out/esperanza-vida/cuadros/"
h = Image.new("RGB", (3 * 720 + 4 * 24, 1280 + 48), "white")
noche = "noche" in sys.argv
for k, n in enumerate(["noche-1", "noche-2", "noche-3"] if noche else ["cien-1-gancho", "cien-2-comparacion", "cien-3-cobertura"]):
    h.paste(Image.open(f"{B}{n}.png").convert("RGB").resize((720, 1280), Image.LANCZOS), (24 + k * 744, 24))
h.save(B + ("hoja-noche.png" if noche else "hoja-cien-vidas.png"))
