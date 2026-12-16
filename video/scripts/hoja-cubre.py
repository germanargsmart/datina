# Las tres opciones de la cobertura en una hoja. Uso, desde video/: python scripts/hoja-cubre.py
from PIL import Image
B = "out/esperanza-vida/cuadros/"
h = Image.new("RGB", (3 * 640 + 4 * 20, 1138 + 40), "white")
for k in range(3):
    h.paste(Image.open(f"{B}cubre-{k + 1}.png").convert("RGB").resize((640, 1138), Image.LANCZOS), (20 + k * 660, 20))
h.save(B + "hoja-cubre.png")
