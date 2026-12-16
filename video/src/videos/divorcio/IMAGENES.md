# Imágenes de los dos reels sobre separaciones

El video y la publicación no llevan créditos (decisión del autor del 21 de diciembre de 2026): el registro queda acá. Los recortes están en `public/comercio-fotos/divorcio/`, que no se sube. Los hace `scripts/preparar-recortes-divorcio.py` con las fotos originales, bajadas de Wikimedia Commons el 22 de diciembre de 2026.

| Pieza | Qué es | Autor | Licencia | Origen |
|---|---|---|---|---|
| torta-novia, torta-novio, novia, novio, frambuesa | Muñequitos de torta de casamiento | Pixel.la Free Stock Photos | CC0 (dominio público) | [Food-couple-sweet-married](https://commons.wikimedia.org/wiki/File:Food-couple-sweet-married_(24242390121).jpg) |
| mochila-roja, azul, amarilla y verde | Una mochila bordó, teñida en cuatro colores | safaritravelplus | CC0 (dominio público) | [Backpacks](https://commons.wikimedia.org/wiki/File:Backpacks.png) |
| puerta-turquesa | Puerta en Buenos Aires, 2012 | Martin Gersbach | **CC BY 2.0: pide nombrar al autor** | [P1000490](https://commons.wikimedia.org/wiki/File:15122012-P1000490_(8337419658).jpg) |
| puerta-madera | Puerta en Buenos Aires, 2012 | Martin Gersbach | **CC BY 2.0: pide nombrar al autor** | [P1000909](https://commons.wikimedia.org/wiki/File:22122012-P1000909_(8337442982).jpg) |
| torta-arriba | Torta de crema vista desde arriba, con las frutas borradas | Cup of Couple, en Pexels | Licencia de Pexels: gratis, se puede modificar, no pide crédito | [8015235](https://www.pexels.com/photo/close-up-shot-of-a-delicious-birthday-cake-on-white-surface-8015235/) |
| par-conviven, par-separados, par-solteros | Los pares de muñequitos de cada grupo, recortados de la torta | Imágenes que pasó el autor el 22 de diciembre de 2026 | No dijo de dónde salieron | `originales/autor-*.webp` |
| par-casados | Los novios de torta-novia y torta-novio, juntos | Pixel.la Free Stock Photos | CC0 (dominio público) | El mismo de arriba |
| corte | El bizcochuelo del corte | Fabricado por código | Propio | `scripts/preparar-recortes-divorcio.py` |

- **Lo que se cambió:** a la mochila se le sacó la marca estampada y se le aclararon las sombras. A la puerta turquesa, un aviso comercial con teléfono. A la de madera se le enderezó la base. De las dos quedó afuera la firma del fotógrafo, que estaba al pie de cada foto.
- **Las dos puertas:** su licencia permite usarlas y modificarlas, y a cambio pide nombrar al autor. Sin crédito en ningún lado no se cumple. Antes de publicar hay que decidir si va el nombre en la descripción o si se cambian por fotos propias. Se buscaron puertas de dominio público en Commons y no apareció ninguna que sirva.
- **Las fotos originales:** en `public/comercio-fotos/divorcio/originales/` (tampoco se suben). 39 es la de los muñequitos, 60 la de la mochila, 76 la puerta turquesa y 89 la de madera. Para rehacer los recortes: `python scripts/preparar-recortes-divorcio.py public/comercio-fotos/divorcio/originales`.

El 22 de diciembre de 2026 el autor decidió nombrar a Martin Gersbach en el copy del reel de los hijos (`guiones/divorcio-chicos-descripcion.md`), nunca en el video.

Los pares de cada grupo los recorta `python scripts/preparar-munecos-divorcio.py`. En la torta de 40 a 49 años son diez, uno por cada 10%, y la cantidad sale de los datos (`cuantos`, en `ReelSeparados.tsx`). Antes se probaron muñequitos de Pexels (10010694, 7083136 y 1767434), que ya no se usan.
