# Rediseño de la navegación (28 de noviembre de 2026)

Pedido del autor del 28 de noviembre de 2026: rediseñar la navegación entera (barra, cuatro menús, buscador, menú del celular, barra lateral y modo oscuro) con referencias de navbar.gallery (Asana, Cloudflare, Tiquo, ActNow, Lattice, Function, Mistral). Rama `claude/navegacion`.

## Respuestas del autor (28 de noviembre de 2026)

| Pregunta | Respuesta |
|---|---|
| Modo oscuro (choca con "Solo modo claro" y hay unos 245 colores fijos en los gráficos) | En un PR aparte, después de la navegación. El botón aparece recién cuando todo el sitio, gráficos incluidos, esté adaptado |
| Barra lateral (angosta las páginas de temas) | A prueba en una página de tema (Trabajo) y una de provincia (Chaco), con capturas, antes de pasarla a todas. El 8 de diciembre de 2026, con las capturas, el autor eligió "pasarla a todas" |
| Movimientos del pedido que cambian decisiones anteriores | Mover Datos destacados a Temas y la Corte Suprema dentro del Laboratorio, sin rótulos en mayúscula ni flechas. Las descripciones en gris, más chicas, quedan para confirmar (abajo) |
| El menú Temas ("sigue siendo feo, sin jerarquizar") | Después de cuatro rondas de maquetas (once opciones, con referencias de navbar.gallery, Our World in Data, The Guardian y Statistics Netherlands), eligió el vidrio con capítulos: "me encanta este". Ver "Menú Temas" abajo |
| La edición en inglés a medio hacer | Seguir la navegación en su propia rama, sin tocar la del inglés |

## Lo que se conservó del pedido y lo que no

- Sin React, Tailwind ni Lucide: el sitio es HTML que arma `03_construir_sitio.py`, con `datina.css` y `datina.js`. Los íconos son los del sitio (`ICONOS`, los mismos de la portada) y dibujos en línea.
- La barra sigue con el logo a la izquierda y los menús junto al buscador a la derecha (decisión del autor del 6 de noviembre de 2026: en la portada el logo está oculto arriba y, con los menús a la izquierda, quedaba un hueco).
- Ninguna dirección cambió. Ningún destino se sacó. Los únicos movimientos son los de la tabla de arriba.
- El texto de ayuda de los dos campos de búsqueda sigue siendo "Tema, provincia o pregunta" (el autor lo eligió midiendo que entrara en 360 y 768 píxeles). El botón de la barra, desde 1081 píxeles, dice "Buscar datos, temas, provincias".
- Sin datos inventados: el artículo destacado de Historias es el primero de la lista de Artículos, con su ícono, su título y su bajada. La descripción de cada herramienta y de cada parte de Historias es la pregunta de entrada de su página.
- "Comparar provincias" no se sumó al menú Provincias: no hay una página con ese nombre. Están los tres atajos que existen (Tu provincia, Ordenar las 24 y Departamentos).

## Menú B (29 de diciembre de 2026, vigente)

Diseño del autor, con su instructivo, sus hojas (`menu-b.css` y `menu-b.js`) y sus capturas. Aprobó el plan, las recomendaciones y las traducciones ("Sí, arrancá"). Reemplaza el contenido de los cuatro menús de la barra, que desde el 2 de enero de 2027 son cinco ("Laboratorio", abajo). No cambia el menú del celular, ni cómo se abren y se cierran (`menuBarra` en `datina.js`), ni el filtro de provincias.

- Cada menú es una lista de enlaces y, a la derecha, una ficha blanca que muestra el enlace que se apoya con el mouse (espera 90 ms) o se enfoca con el teclado (en el acto). Al cerrar vuelve la ficha inicial. Sin `menu-b.js`, los enlaces andan igual y la ficha queda fija.
- **Temas:** los 15 temas en tres columnas, en el orden de `GRUPOS`, con una pregunta corta debajo (`data-corta` en la plantilla), y los subtemas en el pie. La ficha de un tema es el primer dato destacado de la portada (`DESTACADOS`) que sea suyo o de un subtema. El que no tiene muestra la ficha genérica, con "Ver el tema". Se abre con los precios (`MN_TEMAS_INICIAL`).
- **Las preguntas de los temas (2 de enero de 2027, pedido del autor: "cambiá las preguntas [...] con algún hook, pero describiendo en términos generales qué se encuentra uno ahí"):** 12 de las 15 empezaban con "¿Cuánt..." y 11 nombraban un solo dato de su página ("¿Cuántos jueces hay?"). Ahora cada una empieza por lo que se pregunta quien entra y junta dos o tres cosas distintas de la página ("¿Dónde faltan jueces y cuánto resuelve la Corte?"). El criterio, en `docs/redaccion/CRITERIOS_REDACCION.md`, "La pregunta corta de cada tema". `CONTESTAN` en 03 dice qué ficha contesta cada parte y frena el armado si esa ficha se va, si una parte queda sin ficha o si la pregunta pasa de 60 letras. Las 15 ocupan dos renglones desde 1100 píxeles (en inglés, desde 1180). Son las mismas de las tarjetas de temas de la portada. El título de cada página no cambia. Ese día la línea de "También:" recuperó los 12 píxeles de separación del diseño: los anulaba `.grupo-panel .mn p`, en el mismo archivo.
- **Provincias:** las 24 en orden alfabético, con su región en la ficha (`REGIONES`) y el buscador adentro. Entre 1081 y 1239 píxeles, tres columnas.
- **Historias:** las tres partes, Dato por dato (hasta el 2 de enero de 2027 se llamaba Laboratorio) y ocho artículos. Se abre con el último artículo, su respuesta y su gráfico (`MINI_ART`, que desde el 31 de diciembre de 2026 dibuja también las Historias de la portada y lleva una frase corta de cada artículo). Los demás muestran su respuesta.
- **Herramientas:** Mapas, Datos, y Encuestas y cruces (`MN_HERRAMIENTAS`). Consultas con IA vuelve a este menú, y no al del celular (decisión del autor). Se abre con Salud democrática, y Rutas comerciales tiene su ficha.
- **Laboratorio (2 de enero de 2027, pedido del autor: "habría que crear otra pestaña del menú, como temas, para laboratorio, y cambiar a otro nombre el que es laboratorio ahora"):** la quinta parte de la barra y de "Menú", para el laboratorio de problemas (`docs/aula/laboratorio/LABORATORIO.md`), que ese día entró al sitio en `laboratorio`. Lo arma `_mn_laboratorio()` en 03.
  - Tiene la forma de Temas: los ocho temas del laboratorio en dos columnas, cada uno con una pregunta corta (`EN_EL_MENU` en `scripts/laboratorio_sitio.py`), con el mismo criterio que las de Temas. La ficha de un tema lista sus problemas, que salen de `scripts/laboratorio/temas.js`. Se abre con los de cada provincia, con la foto de Río Grande.
  - Va a lugares que ya existen: cada tema, a su parte del índice (`laboratorio#la-casa`), "Elegir provincia" a `laboratorio#donde`, el ejemplo terminado y el problema propio.
  - **El nombre:** la página que se llamaba Laboratorio, la de los gráficos grandes en los que cada punto es un dato, es **Dato por dato** (`dato-por-dato`, en inglés *Point by point*) y sigue en Historias. Lo eligió la conversación, porque el autor no propuso uno. Los enlaces viejos a una de sus piezas (`laboratorio#l-pozos`) pasan solos a la página nueva (`datina.js`), y `en/laboratorio` redirige a `en/dato-por-dato` (`REDIRECCIONES_EN` en 03).
  - **El lugar en la barra:** con cinco partes y una provincia elegida, su nombre no entraba en la computadora en castellano. Ahí la lupa dice solo "Buscar" desde 1201 píxeles (`.lupa-corto`), y entre 1081 y 1200 es un ícono, como ya era. Sin provincia elegida no cambia. Medido sin provincia y con cinco (Santiago del Estero, Tierra del Fuego, Buenos Aires, CABA y Jujuy), en los dos idiomas y en nueve anchos de 1081 a 1440 píxeles: todo en un renglón y el nombre entero.
  - **Con la letra del navegador más grande:** los cortes de la barra, de "Menú" y del pie van en em y no en píxeles (1080 píxeles son 67.5em). Con la letra al doble, la barra no entraba y la página se corría de costado: 39 píxeles en 1280 con cuatro partes y 262 con cinco. Ahora ahí se ve "Menú", que entra. Con la letra de siempre no cambia nada.
  - **Solo en castellano:** el menú está en los dos idiomas y la página no. En inglés lo dice una vez, al lado del título del menú (y de *Lab*, en el del celular), y no en cada uno de sus once enlaces. La regla mira si los enlaces llevan `hreflang="es"`: el día que la página tenga su inglés, la marca se va sola.
- **De dónde salen las cifras:** nada va escrito a mano. Las fichas de Temas son copia de las de la portada: 03 deja el lugar (`data-mn-dato`) y `texto_en_html.mjs` escribe en todas las páginas, también en la 404, lo mismo que escribió en la portada. Las respuestas de los artículos llegan igual (`data-mn-art`). Si queda un lugar vacío, el armado frena. Con una provincia elegida, la ficha del menú sigue con el dato del país.
- **Inglés:** las mismas fichas, con las de la portada en inglés. Las respuestas de los artículos salen de la página Artículos en inglés (primero iban vacías, hasta que esa página tuvo su inglés, el mismo día).
- **Noche:** los colores están en `noche.css`, con los de la portada.
- **Pruebas:** `prueba_navegacion.py` (una sola ficha inicial por menú y cada fila con su ficha) y `prueba_paginas.mjs` (la ficha inicial, Salud, Educación, Tab, volver a abrir, la fila de la página, el último artículo y Rutas).
- **Segundo cambio, hecho el 1 de enero de 2027:** se sacaron de `datina.css` las 31 clases `.mx-…` y las seis variables que nadie usaba, y el mapa `sitio/img/menu-mundo.svg`. Siguen `.mx-filtro`, `.mx-tarj`, `.mx-tarj-t`, `.mx-pill`, `.mx-fuera` y `.mx-ir-ico`. `menu_mundo.py` da solo los porcentajes de Rutas. El aspecto se comparó con `huella_estilos.mjs`: igual.

## Menús en cajas (30 de noviembre de 2026, reemplazados por el Menú B el 29 de diciembre)

Pedido del autor: "portadas" de cada menú con las características de una referencia (un menú de una agencia con íconos en cuadrados, renglones y tarjetas). Se le mostraron seis direcciones por menú, después maquetó él mismo dos opciones con un generador de imágenes y eligió la primera ("es la que más me gusta"). Aprobó también los otros tres menús con el mismo estilo, con las regiones y los nombres de las cajas ("Sí, quedan así"), y pidió hacerlo en su propio PR aunque el del inglés (#200) siguiera abierto ("Hacerlo ya, aparte").

- Un panel blanco del ancho del contenido. Cada grupo va en su caja, con un ícono de línea en un cuadrado celeste (`LINEA` en 03), su nombre en azul hondo y sus páginas en renglones con borde fino y › a la derecha. La página actual va en celeste (aria-current, de `datina.js`). A la derecha, una tarjeta con datos de verdad, y abajo una fila de accesos con ícono.
- **Temas:** las cuatro cajas de `GRUPOS`, con las páginas que cuelgan de cada sección en el mismo nivel. La tarjeta de Rutas comerciales lleva el mapa del mundo (`scripts/menu_mundo.py`, un SVG fijo que arma 03 en cada armado, `sitio/img/menu-mundo.svg`) con el recorrido principal de los cinco destinos con más exportaciones del último año, y la parte de los cuatro primeros con el año, de `rutas.json`. Abajo: Datos destacados, Todos los temas, el Catálogo y Ordenar las 24. Los capítulos ya no van en este menú: quedan en cada página y en el menú del celular.
- **Provincias:** las 24 por región estadística del INDEC (`REGIONES` en 03), con CABA junto a la región pampeana porque la región Gran Buenos Aires del INDEC parte la provincia de Buenos Aires. El ícono de cada región es el mapa con su región en azul (con `<use>`, sin repetir las formas). A la derecha, el mapa de las 24 (`provincias.geojson` simplificado), que pinta y nombra la jurisdicción que toca el mouse o el foco, y la tarjeta lleva a su página. El campo que filtraba la lista quedó solo en el menú del celular.
- **Historias:** Historias con datos (Artículos, Laboratorio, Curiosidades), el Laboratorio con sus tres piezas (la de la Corte Suprema como `li.sub`), ocho artículos en dos columnas y, a la derecha, lo que responden tres artículos (`span.art-resp`, que escribe `texto_en_html.mjs` en cada página, también en la 404). En inglés la respuesta va vacía y la tarjeta queda con los títulos.
- **Herramientas:** "Mapas" (Elecciones por mesa, Rutas comerciales, Migración interna) y "Encuestas y cruces" (Salud democrática, Mapa de creencias, Cruces), cada una con la pregunta de su página, la tarjeta de Elecciones por mesa con el mapa y abajo el Catálogo, Ordenar las 24 y Departamentos.
- Cada tema va una sola vez en los menús (`prueba_navegacion.py`): por eso el Diagnóstico educativo no está en la fila de Herramientas. Las herramientas sí se repiten entre menús.
- El menú del celular ("Menú") no cambió en este paso.
- El mapa de Provincias sigue al mouse y al foco del teclado, no al foco que pone el menú al abrirse (arranca en "Las 24 jurisdicciones"). En inglés, las partes de los destinos de Rutas van con punto decimal (`ingles.py`).
- Contra lo decidido antes y por pedido del autor: vuelven los íconos (el 28/11 los había llamado "emojis") y las flechas ›.
- Alto: Temas 664 píxeles, Provincias 676, Historias 672, Herramientas 612. Con una ventana de 768 de alto sin el marco del navegador entran enteros. Con menos (1366 x 650, medido), el panel se desplaza adentro (alto máximo de `.menu-panel`). Hasta 1279 píxeles de ancho Provincias va sin el mapa grande, en tres columnas: con cuatro, los nombres de dos palabras partían en dos renglones.

### Más chicos y la maqueta combinada (1 de diciembre de 2026)

El mismo día en que se unió el #205, el autor pidió tres cosas: "siento que todo está demasiado grande", "ponele un poco más de color a los mapas" y que se balanceara Historias, que "quedó feo". Después mandó una imagen con otro estilo y se iteraron maquetas con él. Pidió que no hubiera un mapa de la Argentina en cada tarjeta ("parece demasiado IA"), que Mapa de creencias no tuviera una estrella, que las regiones tuvieran su propio ícono y que las banderas fueran más sutiles. Pidió también una prueba de usabilidad de los dos lotes: no se pudo hacer con personas, así que hubo mediciones y seis recorridos simulados. El informe, la guía para cinco sesiones y las tareas están en `maquetas/prueba-usabilidad/`, fuera de git. Con eso eligió la maqueta combinada: el aspecto del estilo de su imagen con los renglones y todos los destinos de los menús en cajas. Rama `claude/menus-compactos`, desde `main`, en un PR aparte del #200 como el #205.

- **Íconos de dos tonos** (`LINEA` en 03): la línea en azul hondo, un relleno celeste (`ic-r`) y a veces un detalle en el amarillo del sol (`ic-s`) o en blanco (`ic-b`), en un cuadrado de 40 píxeles con relieve. Las regiones de Provincias tienen cada una el suyo: un molino (región pampeana), un cardón (Noroeste), las cataratas (Noreste), uvas (Cuyo) y el Fitz Roy (Patagonia). Mapa de creencias lleva un gráfico de torta y las herramientas, un ícono chico en su renglón.
- **El nombre del grupo:**
  - Cuando lleva a algún lado, es un enlace en azul con una flecha: los grupos de Temas, a su lugar en la portada (`./#tg-personas`), el Laboratorio y Artículos.
  - Si no, es un rótulo en tinta (las regiones, "Mapas", "Encuestas y cruces", "Historias con datos").
  - En la prueba, un nombre que parecía enlace y no lo era confundía a todos.
- **Renglones sin caja:** un velo celeste al pasar, el › en celeste y, en la página actual, la raya del sol a la izquierda, sin el fondo amarillo de `.menu-panel`. Las banderas de los renglones, algo apagadas, se encienden al pasar.
- **Una tarjeta distinta en cada menú, con datos reales:**
  - **Temas:** el mapa del mundo de Rutas, con los cinco destinos principales en el amarillo del sol (`scripts/menu_mundo.py`).
  - **Provincias:** un buscador. Apaga las jurisdicciones que no coinciden y, si queda una, la tarjeta la nombra y su botón lleva a ella. Es el mismo código y los mismos textos que el filtro del menú del celular (`.prov-filtro.mx-filtro` en `datina.js`). No se ve hasta 1279 píxeles, como antes el mapa.
  - **Historias:** el último artículo. Siempre es el más nuevo (decisión del autor): el primero de `ART_SERIE` en `scripts/partes/articulos.js`, que tiene que ser también el primero de la plantilla. Lleva su pregunta, un gráfico chico de su tabla (las 24 jurisdicciones de mayor a menor con la línea del país, que dibuja 03 con `MINI_ART`), lo que mide con el año del resumen y su respuesta (`span.art-resp`, vacía en inglés). Un artículo nuevo arriba necesita su gráfico en `MINI_ART`, que tiene que medir lo mismo que su respuesta: si no está, 03 frena.
  - **Herramientas:** la línea de la democracia electoral de V-Dem de 1810 al último año, de `salud_democratica_vdem.csv`.
- **El botón de las tarjetas** es el secundario del sitio, redondeado y en la letra del texto (`boton mx-pill`).
- **Variables nuevas en `:root`:** `--mx-linea`, `--mx-relieve`, `--mx-tarjeta`, `--ic-relleno`, `--sombra-icono`, `--sombra-menu`, `--r-pildora` y otras.
- **Lo que salió:** el mapa de la Argentina de Provincias y Herramientas (`_MAPA_ARG`, los íconos de región con `<use>` y el código de `datina.js` que pintaba la jurisdicción) y la tarjeta "Lo que responden los artículos".
- **Lo que no cambió:** el menú del celular, idéntico píxel por píxel, con su propio artículo destacado (`_ART_MENU`).
- **Alto en 1440 píxeles:** Temas 558, Provincias 544, Historias 563 y Herramientas 431. Ninguno se desplaza adentro en 1366 x 768. En inglés, Historias llega a 618.
- **Pruebas:** la prueba de páginas controla el buscador (con "cha" queda Chaco, la tarjeta la nombra y al borrar vuelve todo), los enlaces de los grupos de Temas y que la tarjeta de Historias sea el primer artículo con sus 24 puntos.
- Capturas de las maquetas y de la prueba: `maquetas/` del worktree `menus-cajas`, fuera de git.


## Menú Temas (28 de noviembre de 2026, reemplazado por los menús en cajas del 30 de noviembre)

- Un vidrio de verdad, más transparente que los otros menús, con un brillo arriba: deja ver la página desenfocada (el autor había pedido el vidrio el 11 de octubre de 2026). Sin desenfoque en el navegador o con transparencia reducida, blanco.
- Los cuatro grupos con su nombre en celeste y seminegrita, cada uno en su columna. El grupo con más renglones (hoy Trabajo y economía) va en dos columnas debajo de su nombre (`_GRUPO_ANCHO` en 03).
- Tres rangos: la sección; la página que cuelga de ella con una línea fina (las categorías de `GRUPOS`: Migraciones de Población, Sector privado de Precios y actividad, sin el rótulo "Economía"); y, un paso más adentro y en gris, los capítulos de cada página (los de su `nav.capitulos`, 26 en siete secciones, `_caps_de` en 03). Las otras 13 secciones no tienen capítulos.
- Una luz blanca sigue al mouse o al foco de renglón en renglón, también de una columna a otra (datina.js), y el texto que toca se pone celeste. Con movimiento reducido se prende y se apaga en su lugar.
- La página actual: una raya recta del sol a la izquierda (antes, el fondo amarillo).
- Contraste medido con la página detrás (portada arriba, Rutas, Elecciones por mesa, Trabajo con gráficos y al pie, Chaco): la letra chica da 4,7 a 1 o más y los títulos de grupo, en negrita (letra grande, piden 3 a 1), 4 a 1 o más. Sobre el azul de la portada el vidrio dejaba títulos y capítulos en 2,9 a 1: con la barra azul, el panel va casi lleno (93%).
- Sin íconos: el autor los rechazó ("emojis").
- Deja atrás, solo en este menú, la regla del 4 de octubre de 2026 (un tamaño, sin negrita). Siguen fuera los rótulos dorados en mayúscula, las flechas y los degradés en líneas.
- El menú del celular lleva lo mismo (respuesta del autor del mismo día: "sí, también"): cada grupo plegable, con las páginas que cuelgan de cada sección y sus capítulos, sin el vidrio ni la luz.
- `prueba_navegacion.py` controla que cada capítulo de una sección esté en el menú y que cada capítulo del menú exista. Los capítulos no cuentan como otra entrada de su sección.

## Para confirmar con el autor


- Las líneas grises de descripción, en un tamaño más chico, debajo de cada parte de Historias, de cada herramienta y del pie de Temas, y el rótulo "Artículo" en mono sobre el artículo destacado. La regla del 4 de octubre de 2026 pide un solo tamaño en los menús: si no las quiere, se sacan y quedan solo los nombres.
- El fondo de Provincias, Historias y Herramientas, blanco al 97% con un desenfoque leve. Temas ya lleva el vidrio que eligió el autor: si le gusta, los otros tres pueden seguirlo.
- La barra lateral: desde el 8 de diciembre de 2026 en todas las páginas de temas y de provincias (ver "Barra lateral").

## Para la edición en inglés

Textos nuevos a la vista: en `03_construir_sitio.py` ("Buscar datos, temas, provincias", "Buscar provincia", "Las 24 jurisdicciones", "La cifra clave de cada ficha, tema por tema", "Todos los temas", "Los cuatro grupos en la portada", "Artículo", "Otra jurisdicción", "Ocultar el índice", "En esta página", "Navegación de…"), en la plantilla (el campo de la barra) y en `datina.js` ("Mostrar el índice", "Quedan N jurisdicciones", "Ninguna jurisdicción coincide").

## Inventario (sale de `GRUPOS`, `MENUS`, `TEMAS_EXTRA` y `PAG_PROV` en 03)

Todos los destinos existen en `sitio/` (lo controla `prueba_navegacion.py`).

| Menú | Nombre | Dirección | Tipo | Grupo o padre |
|---|---|---|---|---|
| Temas | Población | `poblacion` | tema, entrada de categoría | Personas y bienestar |
| Temas | Migraciones | `migraciones` | tema | Población |
| Temas | Salud | `salud` | tema | Personas y bienestar |
| Temas | Educación | `educacion` | tema, entrada de categoría | Personas y bienestar |
| Temas | Diagnóstico educativo | `diagnostico` | herramienta en un tema | Educación |
| Temas | Pobreza y hogares | `pobreza` | tema | Personas y bienestar |
| Temas | Trabajo | `trabajo` | tema | Trabajo y economía |
| Temas | Economía | (sin dirección) | rótulo de categoría: su entrada se llama Precios y actividad | Trabajo y economía |
| Temas | Precios y actividad | `economia` | tema | Economía |
| Temas | Sector privado | `empresas` | tema | Economía |
| Temas | Construcción y vivienda | `construccion` | tema | Economía |
| Temas | Cuentas públicas | `gobierno` | tema | Economía |
| Temas | Sector externo | `externo` | tema | Trabajo y economía |
| Temas | Turismo | `turismo` | tema | Trabajo y economía |
| Temas | Instituciones políticas | `politica` | tema | Estado y sociedad |
| Temas | Historia de los gobiernos | `gobiernos` | herramienta en un tema (23 de diciembre de 2026) | Instituciones políticas |
| Temas | Justicia | `justicia` | tema | Estado y sociedad |
| Temas | Seguridad | `seguridad` | tema | Estado y sociedad |
| Temas | Energía | `energia` | tema, entrada de categoría | Territorio y recursos |
| Temas | Petróleo y gas | `petroleo` | tema | Energía |
| Temas | Movilidad | `movilidad` | tema | Territorio y recursos |
| Temas | Naturaleza y ambiente | `naturaleza` | tema | Territorio y recursos |
| Temas (pie) | Datos destacados | `datos-destacados` | página de datos (antes en Historias) | Temas |
| Temas (pie) | Todos los temas | `./#secciones` | entrada de Temas en la portada | Temas |
| Provincias | Las 24 jurisdicciones | `provincia-buenos-aires` … `provincia-tucuman` | 24 páginas fijas | Provincias |
| Provincias | Tu provincia | `provincia` | entrada de Provincias | Provincias |
| Provincias | Ordenar las 24 | `indice` | herramienta | Provincias |
| Provincias | Departamentos | `departamentos` | herramienta | Provincias |
| Historias | Artículos | `articulos` | entrada de Historias, lista | Historias con datos |
| Historias | Dato por dato | `dato-por-dato` (hasta el 2 de enero de 2027, Laboratorio, en `laboratorio`) | lista de piezas | Historias con datos |
| Historias | La Corte Suprema | `corte-suprema` | pieza de Dato por dato con página propia | Dato por dato |
| Historias | Curiosidades | `curiosidades` | página | Historias con datos |
| Historias | (artículo destacado) | el primero de la lista de Artículos | artículo | Artículos |
| Herramientas | Cruces | `cruces` | herramienta | Herramientas |
| Herramientas | Elecciones por mesa | `mesas` | herramienta | Herramientas |
| Herramientas | Rutas comerciales | `rutas` | herramienta | Herramientas |
| Herramientas | Migración interna | `migracion-interna` | herramienta | Herramientas |
| Herramientas | Catálogo de datos | `catalogo` | descargas | Herramientas |
| Laboratorio | El laboratorio de problemas | `laboratorio` | herramienta (2 de enero de 2027) | Laboratorio |

Fuera de los menús, como antes: Consultas con IA (solo con `consulta_ia`), el consultor de pobreza (desde Pobreza y hogares), el Explorador de relaciones, Sobre nosotros, Usar los datos y Contacto (en el pie).

## Barra lateral

Desde el 8 de diciembre de 2026 (decisión del autor, con capturas de Trabajo y Chaco frente a Economía y Corrientes: "pasarla a todas") va en todas las páginas de los cuatro grupos de temas (`LATERAL` en 03, que sale de `GRUPOS`) y en las 24 de provincia. Antes estuvo a prueba en Trabajo y Chaco. En cada tema, desde 1200 píxeles: los temas de su grupo (adónde ir) y, aparte, "En esta página" con las preguntas de las fichas (dónde estoy), plegable, con la preferencia en `localStorage` (`datina.lateral.v1`). En Chaco, arriba del menú del costado que ya existía, la jurisdicción anterior, la siguiente y el menú con las 24. Pasarla a todas espera el visto bueno del autor.

## Pendiente


- Modo oscuro: PR aparte (respuesta del autor). Hace falta pasar a variables los colores fijos de los gráficos (`datina.js`, sus partes, `rutas.js`, `mesas.js`, `mudanzas.js`), los mapas de Leaflet y MapLibre y el consultor de pobreza, y después el botón en la barra.
- Barra lateral en todas las páginas de temas y de provincias: hecho el 8 de diciembre de 2026. Excepción, desde el 23 de diciembre de 2026: Historia de los gobiernos va sin ella, porque su tablero se aprobó a todo el ancho (`LATERAL` en 03). En las páginas con capítulos, "En esta página" lista las fichas de todos los capítulos y el enlace abre el capítulo de la ficha.
