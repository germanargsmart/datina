# Separa las estelas de los autos de la foto de la ruta: solo las luces, sobre negro, para que el video las mueva sin mover el cielo.
# Uso, desde video/: python scripts/preparar-luces-ruta.py
# Lee public/imagenes/ruta-victoria-entre-rios.jpg (CC0, licencias.ts) y escribe, en public/texturas/, ruta-luces.jpg (las estelas) y ruta-apagada.jpg (la foto con las
# estelas a media luz, para que se note cuando pasa un auto)
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

foto = Image.open("public/imagenes/ruta-victoria-entre-rios.jpg").convert("RGB")
a = np.asarray(foto, float)
alto = a.shape[0]
y = np.arange(alto)[:, None, None] / alto
desenfoca = lambda n: np.asarray(foto.filter(ImageFilter.GaussianBlur(n)), float)
borroso = np.where(y < 0.69, desenfoca(16), desenfoca(70))  # arriba de la ruta, fino: el resplandor del atardecer no es una estela
resalta = np.clip((a - borroso).max(axis=2) - 22, 0, None) / 60  # cuánto brilla más que su alrededor
fuerza = np.asarray(Image.fromarray((np.clip(resalta, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(3)), float)[..., None] / 255
zona = np.clip((y - 0.28) / 0.04, 0, 1) * np.clip((0.88 - y) / 0.05, 0, 1)  # ni las estrellas ni el pasto
zona = zona * np.where(y < 0.685, np.clip((0.645 - y) / 0.02, 0, 1), 1)  # ni el filo de la loma contra el cielo
Image.fromarray(np.clip(a * fuerza * zona * 1.25, 0, 255).astype("uint8")).save("public/texturas/ruta-luces.jpg", quality=88)
Image.fromarray(np.clip(a * (1 - 0.3 * fuerza * zona), 0, 255).astype("uint8")).save("public/texturas/ruta-apagada.jpg", quality=92)
print(Path("public/texturas/ruta-luces.jpg").stat().st_size // 1024, "KB")
