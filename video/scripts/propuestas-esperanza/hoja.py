import sys
from base import *
n = sys.argv[1:]; s = Image.new("RGB", (600 * len(n), 1056), "white")
for i, p in enumerate(n): s.paste(Image.open(SALE / f"{p}.png").convert("RGB").resize((590, 1049), Image.LANCZOS), (i * 600, 0))
s.save(SALE / "_prueba.png")
