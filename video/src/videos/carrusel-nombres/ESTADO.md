# Carrusel "¿Qué nombre se elige más en tu provincia?"

Muestras del 22 de diciembre de 2026 (el autor: "Armá las de nombres"). **Aprobadas el 23 de diciembre de 2026 ("Las apruebo"), y programadas para el sábado 26 de diciembre de 2026 a las 21, en Instagram (Buffer 6b2b3e6ce4cc67a486e122de, las siete láminas) y X (6b2b3e6de4cc67a486e12326, las láminas 2 a 5).** El texto está en `guiones/nombres-descripcion.md` (lo escribe `scripts/texto-carrusel-nombres.py`). El cierre no lleva la frase: el autor pidió sacar el texto en negro y dejar el logo y la dirección del sitio, en blanco. Es el segundo carrusel de `estilo/fuentes/informe-v12-carruseles.md`, y el primero de un tema sin video: el autor notó que el de sueldos repetía el reel.

- **Láminas:** siete, de 1080x1350, en `out/carrusel-nombres/lamina-1.png` a `lamina-7.png`. La pregunta, las nenas en el mapa, los varones en el mapa, las 24 en dos listas por orden alfabético, qué cuenta el dato y el cierre.
- **Idea visual:** un cuaderno de la escuela. Forro de papel araña y papel rayado, dibujados por código, y etiqueta. La cursiva es Borel (SIL Open Font License). No hay fotos, así que no hace falta crédito.
- **Color:** ni rosa ni celeste según el sexo. En las listas, resaltado donde ganó otro nombre que en todo el país. Sin rojo: `REGLAS.md` lo reserva para el gorro del logo.
- **Armar:** desde `video/`, `python scripts/preparar-carrusel-nombres.py` (datos y controles) y `node scripts/laminas-carrusel-nombres.mjs`. Las piezas comunes están en `carrusel-sueldos/piezas.tsx`.
- **Datos:** RENAPER, 2024, el último año publicado en `datos/crudo/`, el mismo del sitio.
- **Empate:** en Tucumán, Isabella y Olivia tienen 328 inscripciones cada una. Acá suma en las dos (12 y 4). El artículo del sitio (`a-nombres-provincias`) se queda con la primera por el alfabeto y no lo dice.
