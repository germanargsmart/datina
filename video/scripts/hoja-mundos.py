# Junta los cuatro mundos en una hoja. Uso, desde video/: python scripts/hoja-mundos.py
from PIL import Image, ImageDraw, ImageFont
B, W, H, M, T = "out/esperanza-vida/cuadros/", 540, 960, 24, 70
I = [("a", "A. Cien barriletes"), ("b", "B. Cien estrellas"), ("c", "C. Cien hilos"), ("d", "D. Cien corrientes")]
h = Image.new("RGB", (4 * W + 5 * M, T + 2 * H + 2 * M), "white")
f = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 36)
for k, (a, n) in enumerate(I):
    x = M + k * (W + M)
    ImageDraw.Draw(h).text((x, 12), n, font=f, fill="#18212b")
    for j in (0, 1):
        h.paste(Image.open(f"{B}mundo-{a}-{j + 1}.png").convert("RGB").resize((W, H), Image.LANCZOS), (x, T + j * (H + M)))
h.save(B + "hoja-mundos.png")
