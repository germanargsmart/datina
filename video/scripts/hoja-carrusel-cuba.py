from PIL import Image
from pathlib import Path
h=Image.new("RGB",(5*400,2*500),"white")
for i in range(10):
    f=Path(f"out/carrusel-cuba/lamina-{i+1}.png")
    if f.exists(): h.paste(Image.open(f).convert("RGB").resize((392,490),Image.LANCZOS),((i%5)*400+4,(i//5)*500+5))
h.save("out/carrusel-cuba/hoja.png")
