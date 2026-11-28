# Rediseño de la navegación (28 de noviembre de 2026)

Pedido del autor del 28 de noviembre de 2026: rediseñar la navegación entera (barra, cuatro menús, buscador, menú del celular, barra lateral y modo oscuro) con referencias de navbar.gallery (Asana, Cloudflare, Tiquo, ActNow, Lattice, Function, Mistral). Rama `claude/navegacion`.

## Respuestas del autor (28 de noviembre de 2026)

| Pregunta | Respuesta |
|---|---|
| Modo oscuro (choca con "Solo modo claro" y hay unos 245 colores fijos en los gráficos) | En un PR aparte, después de la navegación. El botón aparece recién cuando todo el sitio, gráficos incluidos, esté adaptado |
| Barra lateral (angosta las páginas de temas) | A prueba en una página de tema (Trabajo) y una de provincia (Chaco), con capturas, antes de pasarla a todas |
| Movimientos del pedido que cambian decisiones anteriores | Mover Datos destacados a Temas y la Corte Suprema dentro del Laboratorio, sin rótulos en mayúscula ni flechas. Los nombres siguen con una letra y un tamaño, sin negrita. Las descripciones en gris, más chicas, quedan para confirmar (abajo) |
| La edición en inglés a medio hacer | Seguir la navegación en su propia rama, sin tocar la del inglés |

## Lo que se conservó del pedido y lo que no

- Sin React, Tailwind ni Lucide: el sitio es HTML que arma `03_construir_sitio.py`, con `datina.css` y `datina.js`. Los íconos son los del sitio (`ICONOS`, los mismos de la portada) y dibujos en línea.
- La barra sigue con el logo a la izquierda y los menús junto al buscador a la derecha (decisión del autor del 6 de noviembre de 2026: en la portada el logo está oculto arriba y, con los menús a la izquierda, quedaba un hueco).
- Ninguna dirección cambió. Ningún destino se sacó. Los únicos movimientos son los de la tabla de arriba.
- El texto de ayuda de los dos campos de búsqueda sigue siendo "Tema, provincia o pregunta" (el autor lo eligió midiendo que entrara en 360 y 768 píxeles). El botón de la barra, desde 1081 píxeles, dice "Buscar datos, temas, provincias".
- Sin datos inventados: el artículo destacado de Historias es el primero de la lista de Artículos, con su ícono, su título y su bajada. La descripción de cada herramienta y de cada parte de Historias es la pregunta de entrada de su página.
- "Comparar provincias" no se sumó al menú Provincias: no hay una página con ese nombre. Están los tres atajos que existen (Tu provincia, Ordenar las 24 y Departamentos).

## Para confirmar con el autor

- Las líneas grises de descripción, en un tamaño más chico, debajo de cada parte de Historias, de cada herramienta y del pie de Temas, y el rótulo "Artículo" en mono sobre el artículo destacado. La regla del 4 de octubre de 2026 pide un solo tamaño en los menús: si no las quiere, se sacan y quedan solo los nombres.
- El fondo de los menús, blanco al 97% con un desenfoque leve, en lugar del vidrio al 72% que pidió el 11 de octubre de 2026 (con texto debajo, el vidrio se leía mal).
- La barra lateral de prueba (Trabajo y Chaco): si se queda, se pasa a todas las páginas de temas y de provincias. Si no, se vacían `LATERAL_PRUEBA` y `LATERAL_PRUEBA_PROV`.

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
| Historias | Laboratorio | `laboratorio` | lista de piezas | Historias con datos |
| Historias | La Corte Suprema | `corte-suprema` | pieza del Laboratorio con página propia | Laboratorio |
| Historias | Curiosidades | `curiosidades` | página | Historias con datos |
| Historias | (artículo destacado) | el primero de la lista de Artículos | artículo | Artículos |
| Herramientas | Cruces | `cruces` | herramienta | Herramientas |
| Herramientas | Elecciones por mesa | `mesas` | herramienta | Herramientas |
| Herramientas | Rutas comerciales | `rutas` | herramienta | Herramientas |
| Herramientas | Migración interna | `migracion-interna` | herramienta | Herramientas |
| Herramientas | Catálogo de datos | `catalogo` | descargas | Herramientas |

Fuera de los menús, como antes: Consultas con IA (solo con `consulta_ia`), el consultor de pobreza (desde Pobreza y hogares), el Explorador de relaciones, Sobre nosotros, Usar los datos y Contacto (en el pie).

## Barra lateral (a prueba)

`LATERAL_PRUEBA` (Trabajo) y `LATERAL_PRUEBA_PROV` (Chaco) en 03. En Trabajo, desde 1200 píxeles: los temas de su grupo (adónde ir) y, aparte, "En esta página" con las preguntas de las fichas (dónde estoy), plegable, con la preferencia en `localStorage` (`datina.lateral.v1`). En Chaco, arriba del menú del costado que ya existía, la jurisdicción anterior, la siguiente y el menú con las 24. Pasarla a todas espera el visto bueno del autor.

## Pendiente

- Modo oscuro: PR aparte (respuesta del autor). Hace falta pasar a variables los colores fijos de los gráficos (`datina.js`, sus partes, `rutas.js`, `mesas.js`, `mudanzas.js`), los mapas de Leaflet y MapLibre y el consultor de pobreza, y después el botón en la barra.
- Barra lateral en todas las páginas de temas y de provincias: con el visto bueno del autor sobre la prueba.
