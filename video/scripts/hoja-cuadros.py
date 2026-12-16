# Una hoja con los cuadros fijos de out/<tema>/, para mirarlos juntos. Uso, desde video/: python scripts/hoja-cuadros.py <tema> <salida.png>
import glob, sys
from PIL import Image
f = sorted(glob.glob(f"out/{sys.argv[1]}/[0-9]-*.png")); o = Image.new("RGB", (540 * len(f), 960))
for i, p in enumerate(f): o.paste(Image.open(p).convert("RGB").resize((540, 960), Image.LANCZOS), (540 * i, 0))
o.save(sys.argv[2])
