# Los cuadros de "Toda una vida" en una hoja. Uso, desde video/: python scripts/hoja-vida.py
from PIL import Image
B = "out/esperanza-vida/cuadros/"
h = Image.new("RGB", (4 * 560 + 5 * 20, 996 + 40), "white")
for k in range(4):
    h.paste(Image.open(f"{B}vida-{k + 1}.png").convert("RGB").resize((560, 996), Image.LANCZOS), (20 + k * 580, 20))
h.save(B + "hoja-vida.png")
