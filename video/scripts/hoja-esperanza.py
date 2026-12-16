# Junta los cuadros de las cinco ideas en una hoja, con el nombre de cada una arriba. Uso, desde video/: python scripts/hoja-esperanza.py
from PIL import Image, ImageDraw, ImageFont
B = "out/esperanza-vida/cuadros/"
I = [("1-marco", "1. El marco de la puerta"), ("2-almanaque", "2. El almanaque"), ("3-velitas", "3. Las velitas"), ("4-mapa", "4. El mapa de los años (nueva)"), ("5-lamparitas", "5. Las lamparitas (nueva)")]
W, H, M, T = 540, 960, 24, 70
h = Image.new("RGB", (5 * W + 6 * M, T + 2 * H + 2 * M), "white")
f = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 34)
for k, (a, n) in enumerate(I):
    x = M + k * (W + M)
    ImageDraw.Draw(h).text((x, 14), n, font=f, fill="#18212b")
    for j, c in enumerate("ab"):
        h.paste(Image.open(f"{B}{a}-{c}.png").convert("RGB").resize((W, H), Image.LANCZOS), (x, T + j * (H + M)))
h.save(B + "hoja-ideas.png")
