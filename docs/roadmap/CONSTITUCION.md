# La Constitución, en Instituciones políticas

Pedido del autor de diciembre de 2026: la Constitución de 1994 "con toda su historia y las versiones anteriores". Eligió entre maquetas un libro de dos hojas que se pasan ("como si fuera un libro"), con una portada histórica en cada versión y sin el recuadro de fuentes y faltantes que tenía la maqueta.

## Qué es

El último capítulo de Instituciones políticas (`politica.html#g-constitucion`), en castellano y en inglés, que la lupa también encuentra. Son siete versiones: 1853, 1860, 1866, 1898, 1949, 1957 y 1994. De cada una, la tapa de una edición, el documento original, los cambios más importantes y el texto completo, artículo por artículo.

- Se pasa con los botones, las flechas del teclado, la barra de páginas, las pestañas de los años o el dedo. En el celular va una hoja por vez. Con movimiento reducido las hojas cambian sin girar.
- Las páginas se arman con el ancho de cada pantalla, así que la cantidad cambia de una a otra.
- El texto legal va en castellano también en la edición en inglés, y la página lo dice.
- Sin JavaScript, o si el libro no se puede armar, queda la lista de las siete versiones con sus cambios, que está escrita en el HTML. Al imprimir va esa lista.

## Los datos

`datos/manual/constitucion/`:

- `versiones.json`: título, notas y, por versión, la fecha, el resumen, los cambios y el epígrafe de la tapa.
- `AÑO.json`: el texto, en bloques (`h`, título de parte o capítulo, `a`, artículo, `p`, párrafo, y `f`, fórmula final).
- `tapa_AÑO.webp`, `mini_AÑO.webp` y `documento_AÑO.webp`. La de 1957 no tiene documento.

`scripts/constitucion_sitio.py` controla la cantidad de artículos de cada versión y escribe la lista en la página, `sitio/datos/constitucion/AÑO.json` y `sitio/img/constitucion/`. El libro está en `scripts/partes/constitucion.js`, el estilo en `scripts/constitucion.css` (lo pide solo Instituciones políticas) y los textos en inglés en `scripts/en/textos.json` ("politica") y `scripts/en/partes/constitucion.js`.

## Fuentes

- Documentos: Biblioteca del Congreso de la Nación (los manuscritos de 1853 a 1898) y Boletín Oficial (1949 y 1994).
- Textos: Boletín Oficial (1949 y 1994), Ministerio de Justicia (reformas de 1860 a 1957), Casa Rosada y transcripciones de Wikisource.
- Tapas: cada una dice qué edición es. Las fotos de 1853 (CC BY-SA 3.0) y 1860 (CC BY 2.5) son del Museo Casa Rosada, recortadas.

**Pendiente del autor**: las fotos de las tapas de 1957 y 1994 las mandó el autor el 31 de diciembre de 2026 y falta anotar de dónde salieron y si se pueden publicar.

## Pruebas

`node scripts/prueba_paginas.mjs` recorre el libro: las siete pestañas, las imágenes, la hoja que pasa, el teclado y el texto completo de cada versión hoja por hoja (cada artículo una sola vez y ninguna hoja cortada) en 1280 píxeles, y dos en 390. `node scripts/prueba_fallas.mjs` lo abre sin un texto y sin su código.
