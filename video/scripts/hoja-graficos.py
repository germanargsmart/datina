# Una hoja por paisaje: portada, años y cobertura. Uso, desde video/: python scripts/hoja-graficos.py
from PIL import Image
B = "out/esperanza-vida/cuadros/"
for nombre, ids in {"espigas": ["cien-1-gancho", "graf-espigas-2", "graf-espigas-3"], "barriletes": ["mundo-a-1", "graf-barriletes-2", "graf-barriletes-3"]}.items():
    h = Image.new("RGB", (3 * 720 + 4 * 24, 1280 + 48), "white")
    for k, n in enumerate(ids):
        h.paste(Image.open(f"{B}{n}.png").convert("RGB").resize((720, 1280), Image.LANCZOS), (24 + k * 744, 24))
    h.save(f"{B}hoja-graf-{nombre}.png")
