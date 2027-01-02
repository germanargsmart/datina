# El zócalo de efemérides de la portada

Pedido del autor de diciembre de 2026 ("un zócalo infinito con efemérides"). El diseño lo eligió entre maquetas: la opción "Letras y línea", en el alto "Más baja" (78 píxeles más la línea). La lista de hechos la aprobó como está ("Dejar la lista así").

## Qué es

Una cinta al pie del bloque del mapa de la portada, solo en la portada, en castellano y en inglés. A la izquierda va la fecha y a la derecha pasan, sin fin, los hechos de ese día: el año con la letra del logo y una frase de hasta 90 letras. Al pasar el mouse la cinta frena, el hecho se pinta de amarillo y la fecha pasa a decir hace cuántos años fue. Los hechos de un gobierno llevan a Historia de los gobiernos.

- El día es el de la Argentina, no el de la computadora de quien mira.
- El botón de pausa la frena. Con el teclado, las flechas pasan de un hecho al otro, sin animación. Con movimiento reducido la cinta no corre: se desliza con el dedo o el mouse.
- Sin JavaScript, sin los datos o en un día sin hechos no se ve, y la portada queda como siempre. No se imprime.

## Los datos

`datos/manual/efemerides.csv`, 1.150 hechos, con al menos tres por cada día del año (también el 29 de febrero). Columnas: `dia` (MM-DD), `anio`, `efemeride`, `efemeride_en`, `tema`, `gobierno` (la clave de Historia de los gobiernos, si el hecho lleva ahí), `fuentes` y `url`, separadas por " | " cuando hay más de una.

`scripts/efemerides_sitio.py` los controla (al menos tres hechos por día, hasta 90 letras, sin punto y coma, cada hecho con su fuente, nada sobre suicidio) y publica un archivo por mes en cada idioma (`sitio/datos/efemerides/MM.json` y `en-MM.json`) y la tabla `sitio/datos/efemerides.csv`, que está en el Catálogo. La portada baja solo el mes que corre.

El 2 de enero de 2027 el autor pidió que ningún día pase con una sola efeméride. Había 862 hechos, con 54 días de uno y 180 de dos, y se sumaron 288. Como la primera vez, quedan afuera los hechos sobre suicidios, también la muerte de quienes murieron así. Cada fecha tomada de Wikipedia se leyó en su página, y los nacimientos y las muertes tomados de El Historiador se compararon con Wikidata: donde no coincidían se eligió otro hecho, salvo unos pocos en los que la fecha de El Historiador es la conocida (Esquiú, Yrigoyen, Cándido López). Los demás hechos de El Historiador tienen esa sola fuente. Ese día se corrigió también uno publicado: el 24 de mayo de 1889 el Museo Histórico Nacional se creó, y abrió el 15 de febrero de 1891.

## Cómo se suma o se corrige un hecho

1. Cambiar la fila en `datos/manual/efemerides.csv`, con su fuente (oficial, si hay) y su inglés.
2. `python scripts/03_construir_sitio.py`: si algo no cumple, frena y dice cuál.
3. `node scripts/prueba_paginas.mjs` (las del día, la pausa, el teclado y el alto reservado en 1280 y 390 píxeles) y `node scripts/prueba_fallas.mjs` (sin los datos).

El dibujo está en `scripts/partes/efemerides.js`, el estilo al final de `scripts/portada-b.css` y los textos en inglés en `scripts/en/partes/efemerides.js`. Sus clases empiezan con `ef-`: una que se llamaba `elige` chocaba con la de elegir provincia y corría la cinta.
