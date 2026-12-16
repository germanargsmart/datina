"""Una hoja con los cuadros pedidos. Uso: python hoja.py salida.png ancho cuadro..."""
import pathlib, sys
from PIL import Image
c = pathlib.Path(__file__).resolve().parents[2] / "out/esperanza-vida/metaforas"; w = int(sys.argv[2]); n = sys.argv[3:]; h = w * 16 // 9
s = Image.new("RGB", (len(n) * (w + 14) - 14, h), "white")
for i, k in enumerate(n): s.paste(Image.open(c / f"{k}.png").convert("RGB").resize((w, h), Image.LANCZOS), (i * (w + 14), 0))
s.save(c / sys.argv[1])
