# Modo nocturno

El sitio con fondo gris carbón, para leer de noche. Es la opción A de las tres que vio el autor el 28 de diciembre de 2026: gris carbón en todo, también en la portada, y nada de azul marino. Publicado con su botón el 29 de diciembre de 2026 (PR #246), después de que el autor lo aprobara.

## Cómo se prende

1. En `datos/manual/sitio.json`, `"noche": true`.
2. Armar el sitio (`python scripts/03_construir_sitio.py`).
3. `node scripts/prueba_noche.mjs` (se puede partir con `--parte 1/2` y `--parte 2/2`).

Para apagarlo, `false` y volver a armar. Apagado, las páginas no llevan nada del modo nocturno y `sitio/noche.css` no existe.

## Qué ve la gente

- Una luna en la barra, al lado del botón de idioma. En el celular va dentro de "Menú", debajo de "Buscar". De noche es un sol.
- La primera vez, el sitio sigue lo que tenga elegido la computadora o el celular. Si se toca el botón, el navegador recuerda la elección (`localStorage`, clave `tema`).
- Al tocarlo, la página se vuelve a cargar en el mismo lugar y con la misma dirección, con lo elegido que va en el enlace. Lo que no va en el enlace (un gráfico cambiado de vista, una tabla abierta) vuelve a su estado inicial.
- "Descargar imagen" baja la imagen con los colores que se están viendo.
- Al imprimir, la página sale de día. Los gráficos, ya dibujados con los colores de noche, se dan vuelta: el fondo sale blanco y cada color conserva su tono.

## Cómo está hecho

- `scripts/noche.css`: los valores de noche de las variables de `datina.css`, `portada-b.css` y `relaciones.css`, bajo `html[data-tema="noche"]` y dentro de `@media screen`. Casi no tiene reglas propias.
- `scripts/noche.py`: 03 lo corre al final, con las páginas ya escritas. Pone en cada una el guion del `<head>` y los dos botones. Va al final para que el texto que escribe `texto_en_html.mjs` salga siempre de las páginas de día.
- El guion del `<head>` decide el tema antes de los estilos y, solo de noche, escribe el enlace a `noche.css`. Quien ve el sitio de día no baja ese archivo, y de noche el navegador no pinta nada hasta tenerlo, así que no hay destello blanco.
- `scripts/datina.js`: `tono()` da los colores de noche del código y `tintaSobre()`, la tinta que se lee encima de un color. `DE_NOCHE` dice si la página se cargó de noche.
- `scripts/cdp.mjs` abre siempre las páginas con el tema claro, aunque la computadora esté en modo oscuro: el armado y las pruebas dan lo mismo en cualquier máquina.

## Cómo se agrega un color

- **En los estilos**: nunca un color escrito en una regla. Va una variable en el `:root` de `datina.css` con el valor de día, y su valor de noche en `noche.css`. Antes de sumar una, mirar si alcanza con las que hay: `--bg` (la tarjeta), `--superficie` a `--superficie-3`, `--ink`, `--muted`, `--line`.
- **Azul**: `--azul` es tinta (títulos, enlaces, bordes). Un botón o una marca llenos de azul van con `--azul-lleno` y su texto con `--sobre-azul`. La barra y la portada, con `--cabecera`. De día las tres son el mismo azul y de noche no.
- **Texto oscuro encima del celeste**: `--sobre-celeste`, no `--ink`, que de noche es clara.
- **En el código**: `tono("#2C74B5")` (ver su comentario). La tinta encima de un color, con `tintaSobre(color)`.
- **Lo que no se elige**: las filas y series que se atenúan al elegir una provincia quedan más firmes de noche (`ATENUADO()` en `datina.js`), porque sobre el fondo oscuro sus nombres no llegaban a 4,5 a 1.
- **El celeste de una serie**: `css("--celeste")` da de noche un celeste más lleno (#4F8DC4) que el de la interfaz (#74ACDF), para que se distinga del celeste fuerte, que de noche es el claro. En los estilos, si los dos van juntos en una leyenda, el celeste lleva ese valor en `noche.css` (`.pol-ley`, `--sd-lb`, `--gb-electores`).
- **Un texto que nombra la luz del color** ("más oscuro es más alto") se da vuelta de noche: así está en la leyenda de Elecciones por mesa y en la ayuda de Migración interna.
- Una variable que el código lee con `css("--...")` lleva su valor de noche en hexadecimal: D3 y MapLibre no entienden `color-mix()`.

## Qué queda igual de noche

- El consultor de pobreza (`sitio/pobreza/`): siempre claro, y no lleva el botón.
- El satélite del mapa de escuelas y hospitales. Los otros dos fondos, del IGN, se oscurecen.
- Las banderas, los escudos y las fotos, que solo suman un borde fino.
- Las imágenes para compartir (`sitio/og/`).
- La impresión.
