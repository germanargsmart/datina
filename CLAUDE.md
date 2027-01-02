# Datina

Números de las 24 Argentinas. Sitio estático de estadísticas públicas de la Argentina con valor agregado: cada cifra trae qué mide, de qué año es, de dónde sale y su tabla descargable. Lema: "Las 24 Argentinas en números". El diferencial es la desagregación subnacional y los cruces entre fuentes. Inspiración: The Pudding, Our World in Data, USAFacts. Antecedente local que no se duplica: Argendata (Fundar). La carpeta conserva el nombre viejo del proyecto.

El autor no programa. Claude Code es el asistente principal: explicar cada cambio en lenguaje simple, ejecutar los scripts y verificar el resultado antes de dar algo por terminado.

## Al empezar una sesión

1. Leer `docs/roadmap/ESTADO.md` (qué se hizo y cuál es la próxima tarea) y solo el documento del tema de la tarea.
2. Revisar `git status` y no pisar trabajo local.
3. Un solo frente de trabajo (pedido del autor del 24 de octubre de 2026): antes de cambiar algo, mirar los PR abiertos del repositorio. Si hay uno abierto, no abrir otro: seguir en su rama, o esperar a que se una y empezar desde `main`. Qué está abierto y qué es cada rama: "Trabajo en curso", al comienzo de `docs/roadmap/ESTADO.md`. La actualización mensual se lanza a mano solo sobre la rama de ese PR.
4. Las reglas por tipo de archivo están en `.claude/rules/` (se cargan solas al tocar esos archivos). La historia completa de las etapas 1 a 38 (decisiones del autor, advertencias de cada fuente, medidas) está en `docs/historico/etapas-previas.md`: buscar ahí por título de sección antes de cambiar algo que ya tiene historia, sin leerla entera.
5. Cada tarea: un cambio funcional, un commit. Informe final breve: archivos, qué cambió, pruebas y resultado, riesgos, siguiente tarea.
6. Cada conversación con su nombre (pedido del autor del 31 de diciembre de 2026): apenas se sabe de qué es la tarea, ponerle a la propia conversación un título con la forma "emoji Apodo · Proyecto · Tema", por ejemplo "📜 Alberdi · Datina web · Historia constitucional". El apodo es una palabra corta que se relacione con el tema, y ni el emoji ni el apodo pueden repetir los de otra conversación sin archivar (se ven en la lista de sesiones). Proyecto: "Datina web" para el sitio, "Datina videos" para videos y redes, o el nombre del proyecto si es otro. Si ya tiene un título con esa forma, se conserva, y si cambia el tema se cambia solo esa parte. Se hace con la herramienta que cambia el título de la sesión (`set_session_title`). Si no está disponible, como puede pasar en la computadora del autor, decirle en el primer mensaje qué título ponerle. No renombrar conversaciones ajenas sin que el autor lo pida.

## Estructura

```
scripts/01_descargar.py        baja cada fuente tal como la publica el organismo a datos/crudo/ (FUENTES: archivo -> URL)
scripts/indec_api.py           desde el 2 de noviembre de 2026, tablas de la API del INDEC con el token del autor (INDEC_API_TOKEN, secreto de
                               GitHub, vence el 1 de mayo de 2027). Sin token no baja nada. Qué baja y qué ficha usa cada una: docs/deploy/INDEC_API.md
scripts/02_procesar.py         arma datos/ordenado/tabla_larga.csv, datos/ordenado/fichas.json (desde el 14 de noviembre de 2026 no se publica) y un CSV por tabla
scripts/03_construir_sitio.py  corre pruebas_datos.py y escribe sitio/datos/fichas.js, sitio/datina.css, sitio/datina.js y una página por sección
scripts/plantilla.html         el marcado de todas las secciones: títulos, textos fijos y fichas
scripts/datina.css / datina.js el diseño (valores en :root) y los textos calculados, gráficos (D3 7.8.5) y comportamiento
scripts/menu-b.css / .js       desde el 29 de diciembre de 2026, el diseño de los menús de la barra ("Menú B", del autor) y el cambio de su ficha: los pide toda página
                               con la barra. El contenido lo escribe 03 (docs/roadmap/NAVEGACION.md)
scripts/efemerides_sitio.py    desde el 31 de diciembre de 2026, el zócalo de efemérides de la portada: controla datos/manual/efemerides.csv y publica un archivo por mes. Lo dibuja
                               scripts/partes/efemerides.js: docs/roadmap/EFEMERIDES.md
scripts/constitucion_sitio.py  desde el 31 de diciembre de 2026, el libro de la Constitución de Instituciones políticas (datos/manual/constitucion/): la lista de las versiones en el HTML,
                               los textos y las imágenes. El libro es scripts/partes/constitucion.js, con scripts/constitucion.css: docs/roadmap/CONSTITUCION.md
scripts/portada-b.css / .js    desde el 28 de diciembre de 2026, el diseño de los cuatro bloques de la portada debajo del mapa (opción B, del autor) y las pestañas de
                               los temas. Los pide solo la portada. Los gráficos chicos del pie de cada dato destacado los dibuja datina.js (PIE_DEST)
scripts/lib/                   D3 7.8.5, topojson-client 3.1.0, Leaflet 1.9.4 (solo el mapa de escuelas y hospitales) y, desde el 24 de noviembre de 2026,
                               MapLibre GL 5.24.0 y el mapa del mundo a 1:50 millones (world-atlas 2.0.2), solo Rutas comerciales, con sus licencias: 03 los copia a
                               sitio/lib/ (ninguna página los pide a una CDN)
scripts/imagenes/              desde el 24 de noviembre de 2026, las imágenes del diseño: por ahora, el paisaje del pie de todas las páginas (la llanura
                               pampeana grabada en celeste, elegida por el autor entre doce maquetas). 03 las copia a sitio/img/ y las pide con su huella
scripts/caras.py               desde el 18 de diciembre de 2026, las fotos chicas de los deportistas de la página Deportes (Wikimedia Commons, solo licencias libres) en
                               datos/manual/caras/, con su autor y su licencia. Se corre a mano cuando aparece un deportista nuevo. 03 las copia a sitio/img/caras/
scripts/emojis/                desde el 18 de diciembre de 2026, los emojis Fluent 3D de Microsoft (MIT) de la página Deportes: 03 los copia a sitio/img/emojis/
scripts/futbol_asistencias.py  se corrió una vez: las asistencias de la Argentina en los Mundiales desde 1966 (docs/roadmap/DEPORTES.md)
scripts/fuentes/web/           desde el 17 de noviembre de 2026, Roboto Flex y Roboto Mono (latín y latín extendido, los mismos archivos que daba Google Fonts)
                               con sus licencias: 03 los copia a sitio/fuentes/ y escribe sus @font-face en cada página. Ninguna página pide letras a Google
scripts/achicar_js.py          saca comentarios y sangría de sitio/datina.js, sin cambiar el código: los comentarios se leen en scripts/datina.js
scripts/partes/                desde el 24 de noviembre de 2026 (plan técnico, fase 5), el código de datina.js que usa una sola página, un archivo por
                               página (catalogo.js, departamentos.js...). 03 lo publica en sitio/partes/ y lo pide solo esa página, antes de datina.js,
                               que ya no es una función que se llama a sí misma: cada parte se anota y datina.js la corre con parte("...") donde
                               estaba su código, con todo lo de datina.js a mano. Una parte de varias páginas lleva su propio nombre y sus páginas
                               van en PARTE_EN de 03 (desde el 25 de noviembre de 2026, corte.js: dato-por-dato y corte-suprema, y articulos.js: las
                               páginas de los artículos, a-*.html, no la página Artículos). Desde el 26 de noviembre de 2026 cada página de sección
                               tiene la suya con sus gráficos y sus notas (entradas de DIB, MED y TABLA_PROPIA en un Object.assign, y las notas de
                               TX en textosParte, que las escribe en su lugar). Los textos de TX que lee la lupa y los de LEAD quedan en datina.js
scripts/imagen_social.py       la imagen al compartir de cada página (og:image, sitio/og/): 03 la dibuja con Pillow y Roboto Flex (scripts/fuentes/), solo si cambió lo que lleva
scripts/pruebas_datos.py       pruebas de los datos: si fallan, no se arma ni se publica
scripts/ingles.py              desde el 28 de noviembre de 2026, la edición en inglés (docs/roadmap/INGLES.md): 03 la llama al final y arma sitio/en/ desde
                               las páginas castellanas en memoria. Los textos fijos en inglés están en scripts/en/textos.json (con la huella del castellano),
                               lo que escribe el código en scripts/en/nucleo.js y scripts/en/partes/<página>.js, y las huellas del castellano de lo que
                               escribe el código en scripts/en/huellas.json (python scripts/ingles.py --anotar). Artículos y el Catálogo los pasa
                               scripts/ingles_listas.py: una respuesta de artículo con una forma nueva lleva ahí su inglés, o el armado frena. Publicada desde el 28 de diciembre de 2026
                               ("ingles": true en datos/manual/sitio.json, con el botón de idioma. Con false: noindex y sin enlaces). Si falla en la actualización automática, el castellano se publica igual.
                               En castellano, los textos fijos de la interfaz de datina.js pasan por tr() y dan el mismo texto
scripts/seo_indicadores.py     desde el 4 de diciembre de 2026, las 48 páginas pobreza-en-<provincia> y salarios-en-<provincia> (estrategia de posicionamiento,
                               docs/roadmap/SEO_Y_CONTACTO.md): el texto sale de fichas.json y 03 las arma sobre la página de Contacto. Se miden de muestra
                               pobreza-en-chaco y salarios-en-neuquen en las pruebas de peso, de 320 píxeles y de páginas
scripts/relaciones.py          arma el Explorador de relaciones (relaciones.html) desde datos/manual/relaciones.json y lo valida
scripts/catalogo.py            arma la lista del Catálogo de datos (catalogo.html) y valida que cada tabla publicada tenga dónde se usa (datos/manual/catalogo.json).
                               Desde el 13 de noviembre de 2026 da también lo de sitio/datos/catalogo.json (03 lo escribe): una entrada por tabla con sus
                               organismos y la fecha de cada archivo del que sale. De ahí salen el .metadata.json de cada tabla, los Dataset y llms.txt
scripts/prueba_paginas.mjs     prueba de las páginas armadas en Chrome sin ventana (usa scripts/cdp.mjs)
scripts/texto_en_html.mjs      desde el 16 de noviembre de 2026 (plan técnico, fase 4), el último paso de 03: abre cada página en Chrome sin ventana, con el reloj
                               en la fecha de los datos, y deja escrito en el HTML el texto de los artículos y de cada interpretación (data-t), que antes
                               escribía solo datina.js al cargar. Por eso 03 necesita Node 22 o más y Chrome, como la prueba de páginas. Desde el 25 de
                               noviembre de 2026 escribe también lo de los artículos fuera de sus páginas (las tarjetas de la portada, las respuestas de
                               Artículos y "Artículos con este dato" de cada ficha), que calcula DATINA_ARMADO_ARTICULOS, en scripts/partes/articulos.js. Desde el 1 de diciembre de 2026, también
                               los doce datos destacados de la portada
scripts/elecciones_mesas.py    desde el 4 de noviembre de 2026, arma sitio/datos/mesas/ (resultados por mesa y circuito, 87 MB), que 03 no toca. Se corre una vez por
                               elección. La página es scripts/mesas.js, aparte de datina.js, y la prueba scripts/prueba_mesas.py: docs/roadmap/MESAS.md
scripts/elecciones_mapa.py     desde el 5 de noviembre de 2026, el mapa de esa herramienta: une la cartografía de los circuitos con los resultados (sitio/datos/mesas/geo/ y mapa/). Los colores de
                               cada fuerza, en datos/manual/mesas_fuerzas.json. Se corre después de elecciones_mesas.py
scripts/elecciones_departamentos.py  los departamentos de 1983 a 2009 de esa herramienta, con datos de 257arg: se corre una vez, después de los dos anteriores
scripts/elecciones_antiguas.py lo mismo de 1912 a 1973: se corre una vez, después de elecciones_departamentos.py
scripts/elecciones_definitivo.py desde el 5 de noviembre de 2026, el escrutinio definitivo de cada jurisdicción de esa herramienta (DINE y actas de la Cámara transcriptas
                               en datos/manual/mesas_definitivo_actas.csv) y el padrón del exterior: se corre después de los cuatro anteriores
scripts/elecciones_jurisdiccion.py desde el 7 de noviembre de 2026, los gobernadores y los senadores por la Capital de 1983 a 1995 de esa herramienta, solo con fuentes
                               oficiales transcriptas en datos/manual/mesas_jurisdiccion.csv (por departamento y por mesa, mesas_jurisdiccion_departamentos.csv y mesas_gobernador/):
                               se corre después de los cinco anteriores (docs/roadmap/ELECCIONES_PROVINCIAS.md)
scripts/elecciones_oficiales.py desde el 15 de noviembre de 2026, 03 lo corre en cada armado: los resultados oficiales por jurisdicción de esa herramienta,
                               en cinco tablas del Catálogo (elecciones_oficiales_*) para el MCP y la API. Qué entra y qué no: docs/ia/MCP.md
scripts/sepa_indice.py         desde el 1 de enero de 2027, el índice de precios de supermercados con esa captura: clasifica los productos en las clases del IPC
                               (datos/manual/sepa_categorias.csv) y calcula el índice semanal por región y jurisdicción (datos/manual/sepa_indice.csv). Se
                               corre en la computadora del autor y todavía no se publica: docs/roadmap/SEPA.md
scripts/sepa_captura.py        desde el 29 de noviembre de 2026, la captura de los precios de supermercados de SEPA (Precios Claros): baja los siete ZIP
                               de la última semana y guarda de cada día un resumen reducido. El portal bloquea a GitHub Actions: lo corre scripts/sepa_local.py
                               desde la computadora del autor, con la tarea programada de scripts/sepa_tarea.ps1, y lo sube a una release de GitHub por semana
                               (sepa-AAAA-Www). Nada de eso queda en el repositorio: docs/roadmap/SEPA.md
scripts/rutas.js               desde el 23 de noviembre de 2026, la herramienta Rutas comerciales (rutas.html), aparte de datina.js. 02 publica su tabla
                               (rutas_exportaciones.csv: lo exportado por subrubro y país, de la API del INDEC, con la salida y el camino de cada fila) y 03
                               arma sitio/datos/rutas.json con scripts/rutas_sitio.py. Los recorridos por mar los calculó una vez scripts/rutas_mar.py:
                               docs/roadmap/RUTAS_COMERCIALES.md
scripts/salud.js              desde el 28 de noviembre de 2026, la herramienta Salud democrática (salud-democratica.html), aparte de datina.js.
                               02 publica sus cuatro tablas y 03 arma sitio/datos/salud_democratica.json con scripts/democracia_sitio.py, desde los
                               agregados que dejan en datos/manual/ los programas de cada fuente (democracia_vdem.py, democracia_latinobarometro.py,
                               democracia_lapop.py y democracia_pew.py), que se corren a mano con los microdatos fuera del repositorio. Sus tablas
                               no tienen la licencia de Datina: quedan fuera de los Dataset, llms.txt, el MCP y la API. docs/roadmap/DEMOCRACIA_RELIGION.md
scripts/encuestas.js           desde el 29 de noviembre de 2026, lo común de las herramientas de encuestas (window.DatinaEncuestas: las funciones de ayuda,
                               los paneles de una encuesta por vez, el mapa de las cuatro zonas y la tabla de las regiones). Lo pide cada una antes de su archivo
scripts/creencias.js           desde el 29 de noviembre de 2026, la herramienta Mapa de creencias (mapa-de-creencias.html): la religión de las mismas encuestas
                               y del CEIL-CONICET, la comparación con otros países y la libertad de religión de V-Dem. 03 arma sitio/datos/mapa_creencias.json con democracia_sitio.py
scripts/cafe_yerba.py          desde el 29 de diciembre de 2026, el comercio exterior del café y de la yerba (INDEC) y la yerba y la población de otros países (Naciones
                               Unidas y Banco Mundial) en datos/manual/, para el bloque "Mate y café" de Curiosidades. Se corre a mano una vez por año
scripts/establecimientos.py    desde el 9 de noviembre de 2026, las escuelas primarias y secundarias y los hospitales públicos con internación de cada
                               provincia (padrón, Mapa Educativo, REFES y Georef) en datos/manual/establecimientos/. Se corre a mano con un padrón nuevo.
                               03 publica una tabla por provincia con scripts/establecimientos_sitio.py para la sección de la página de provincia (Leaflet
                               y el mapa del IGN). La prueba es scripts/prueba_establecimientos.py: docs/roadmap/ESTABLECIMIENTOS.md
scripts/*_historia.py, censo_2022_*.py, banderas.py, iconos_isometricos.py, geometria_*.py (y antartida_zonas_mapa.py, que como geometria_antartida.py escribe en sitio/datos/), *_presupuesto.py, justicia_provincias.py, antartida_datos.py, maddison.py (una vez por versión de la Maddison Project Database)
                               programas que se corren una sola vez o una vez por año y guardan en datos/manual/
scripts/aula_cuadernillo.py    desde el 1 de enero de 2027, el cuadernillo para la escuela secundaria (docs/aula/cuadernillo/), en PDF, con los datos de un departamento. Se corre a
                               mano y no publica nada en sitio/: docs/aula/reports/Resolver problemas con datos.md
scripts/laboratorio_sitio.py   desde el 2 de enero de 2027, el laboratorio de problemas (laboratorio.html, la quinta pestaña de la barra): 77 problemas, dos propios de cada
                               jurisdicción, que cualquiera trabaja en siete pasos. Su código, aparte de datina.js, está en scripts/laboratorio/ (03 junta los cinco
                               archivos en sitio/laboratorio.js) y sus problemas y fotos, en datos/manual/laboratorio/. 03 arma con cada actualización sus datos
                               (sitio/datos/laboratorio.json) y, con scripts/laboratorio_hojas.mjs, la guía docente y las hojas para imprimir de cada problema
                               (sitio/hojas/, un PDF por problema). Con laboratorio?leer=jujuy, quien vive en una provincia corrige sus dos problemas y lo manda por
                               /api/contacto. La prueba es scripts/prueba_laboratorio.mjs: docs/aula/laboratorio/LABORATORIO.md. El diseño, sus piezas
                               y la accesibilidad: DISENO.md, en esa carpeta. Las fotos de satélite, scripts/laboratorio_fotos.py, a mano. La página que hasta ese
                               día se llamaba Laboratorio, la de los gráficos grandes, es Dato por dato (dato-por-dato.html)
scripts/aula_mesa.py           las hojas en papel de la mesa de pruebas (docs/aula/mesa/), a mano
datos/manual/                  datos armados a mano o una sola vez, explicadores.json, distorsiones.json, banderas, íconos
pobreza/                       consultor de pobreza aparte (Observable Framework, DuckDB, Parquet): ver pobreza/README.md
functions/                     consultas con IA: la función de Cloudflare Pages /api/consulta, con dos motores ("consulta_ia_motor"): el gratis,
                               Cloudflare Workers AI (el elegido), o Claude con la biblioteca de Anthropic empaquetada. Apagadas salvo
                               "consulta_ia": true en datos/manual/sitio.json y la conexión AI o el secreto del autor: docs/ia/CONSULTAS.md.
                               También /api/tendencias (desde el 2 de noviembre de 2026): las búsquedas que más crecen en Google en la Argentina,
                               del RSS público de Google Trends, sin clave ni costo, para Curiosidades. Y desde el 14 de noviembre de 2026 el MCP
                               (/api/mcp) y la API de datos (/api/datos/...), de solo lectura, en functions/_datos/: docs/ia/MCP.md
sitio/                         lo único que se publica (Cloudflare Pages, _headers). Nunca se edita a mano: sale de scripts/
docs/roadmap/                  plan vigente, estado, decisiones, criterios de aceptación e inventario
.github/workflows/actualizar.yml  actualización automática, los días 5, 15 y 23 de cada mes (desde el 14 de noviembre de 2026): descarga, procesa, prueba, arma y publica
.github/workflows/pruebas.yml     en cada PR: arma sin descargar y corre las pruebas (un PR en rojo no se une)
.github/workflows/deportes.yml    desde el 1 de enero de 2027, los partidos de la Liga Profesional una vez por semana, a mano hasta que arranque el torneo (docs/roadmap/DEPORTES.md)
.github/workflows/semanal.yml     desde el 24 de noviembre de 2026 (T2), los lunes sobre main: prueba_320.mjs, peso_paginas.mjs y linea_base.mjs
```

## Comandos

- Todo: `python scripts/01_descargar.py && python scripts/02_procesar.py && python scripts/03_construir_sitio.py`, y después `node scripts/prueba_paginas.mjs` (Node 22 o más y Chrome, de 3 a 5 minutos).
- No correr `01_descargar.py` para cambios visuales ni sin aprobación del autor: baja cientos de MB. Para sumar una fuente, `python scripts/01_descargar.py --solo archivo` baja solo ese archivo de `FUENTES` y cambia solo su fila del registro.
- Armar sin descargar: `python scripts/03_construir_sitio.py` (corre antes `pruebas_datos.py`). No toca `sitio/pobreza/`: el consultor de pobreza se arma aparte (`pobreza/README.md`) y entra al sitio solo con `python scripts/03_construir_sitio.py --con-pobreza`.
- Sintaxis del JavaScript, después de tocar `datina.js`: `node -e "new Function(require('fs').readFileSync('sitio/datina.js','utf8'))"`, y las partes de cada página: `for f in sitio/partes/*.js; do node --check $f; done`.
- Catálogo del Explorador de relaciones: `python scripts/relaciones.py` (lo valida) y `python scripts/prueba_relaciones.py` (prueba el validador). 03 corre los dos.
- Ver el sitio: `python scripts/servir.py` (en http://localhost:8765). Desde el 16 de noviembre de 2026 los enlaces van sin el `.html`, como los sirve Cloudflare, y `python -m http.server` ya no los entiende.
- Detalle por tipo de cambio y la prueba sin acceso a las CDN: `.claude/rules/pruebas.md`.

## Reglas de datos (resumen; completas en `.claude/rules/pipeline-datos.md`)

- `tabla_larga.csv` siempre con `codigo_indec, territorio, periodo, variable, valor, unidad, fuente`. Toda variable nueva entra por `agregar()` de `02_procesar.py`. Códigos INDEC de dos dígitos ("02" CABA, "06" Buenos Aires), "00" total país, y "AGLO" para los 31 aglomerados urbanos de la EPH (decisión del autor del 12 de noviembre de 2026). Un solo nombre por código: "CABA" para el "02".
- Una fuente principal por indicador, la nacional. El Banco Mundial (`bm_*`) solo en la comparación con la OCDE.
- Un solo módulo de población: proyecciones del INDEC base Censo 2022, del mismo año que el dato (`pob_anio()`, decisión del autor del 12 de noviembre de 2026) y, sin año propio, del año en curso (`POB`). Cada ficha dice el año de su población. Excepciones declaradas en cada ficha.
- Redondeo único, al mostrar (`r1()`, mitad hacia arriba). Las tablas guardan cuatro decimales.
- Ningún año que cambia con los datos va escrito a mano: sale del resumen (`{{ruta}}` en la plantilla). El constructor frena el sitio si encuentra uno.
- Los textos se generan desde `resumen`, nunca con cifras escritas a mano.
- Toda ficha nueva necesita su origen en `datos/manual/relaciones.json` (Explorador de relaciones, `docs/roadmap/EXPLORADOR.md`): sin eso, 03 no arma el sitio.
- No tocar `datos/crudo/` a mano ni ejecutar descargas masivas sin aprobación.
- Un hallazgo nuevo de `pruebas_datos.py` sin motivo en `ACEPTADAS` frena el armado y la publicación.

## Reglas de redacción (obligatorias)

- Español rioplatense. Desde la etapa 37, el título de cada ficha y el de cada página es una pregunta. Regla del autor: "Pregunta concreta + respuesta cuantificable" ("¿Dónde se gana más?", nunca "Conocé…", "Descubrí…" o "Mirá…"). Neutra, sin cifras ni años, nunca retórica. Debajo va la descripción con su período (`p.ficha-sub`, "Tasa de mortalidad infantil por provincia, 2021 a 2023"), fija y con `{{ruta}}`. Las fichas de suicidio y la de muertes violentas conservan su título descriptivo, sin pregunta, y la página Deportes se titula "Historia del deporte argentino" (pedido del autor del 18 de diciembre de 2026).
- Orden de prioridad visual del autor, que no se invierte: la pregunta, el dato o el gráfico, la interpretación, la fuente y la metodología. En la plantilla el texto (`p.lead`) va después del gráfico (el constructor lo controla), salvo en las fichas de suicidio y las anchas.
- Toda cifra se explica completa: qué mide, unidad, año y población de referencia.
- Usar siempre el dato más reciente disponible.
- No usar punto y coma en ningún texto visible.
- Tono neutro en temas políticos: describir, no adjetivar.
- "y" pasa a "e" delante del sonido de la i: todo texto que une datos con " y " usa `yE()`.
- Correlación no es causalidad: los cruces y artículos lo dicen siempre ("Cómo leer un cruce", a la vista), con sus límites en el desplegable "Límites de estos datos" (desde el 26 de noviembre de 2026, antes "Qué no dice este dato", que no se entendía).

## Temas sensibles (suicidio)

- Nunca usar ni mostrar las columnas de modalidad, lugar u hora de la base SAT del SNIC. Solo año, edad y sexo.
- Las líneas de ayuda (135 desde CABA y GBA, (011) 5275-1135 desde todo el país, 107 en emergencias) van justo antes de la primera ficha que muestra suicidios, al final de Salud.
- Sin rankings, cifra destacada, juegos ni lenguaje dramático. Las tasas de suicidio no entran en el perfil provincial, Cruces, "En cifras" ni artículos. Aclarar que el SNIC es un registro policial y que la DEIS usa otra metodología.

## Diseño (resumen; completo en `.claude/rules/visualizaciones.md`)

- Roboto Flex con reemplazos medidos (Roboto, Verdana). Nada de serif ni Arial. Roboto Mono para etiquetas. La bajada de cada página, en Roboto Flex 340 con su propio reemplazo (`--f-bajada`).
- Colores de la bandera sobre fondo blanco: celeste (`--celeste`, `--celeste-fuerte`) y el amarillo del Sol de Mayo (`--sol`). Nada de azul marino. Desde el 29 de diciembre de 2026, modo nocturno en gris carbón con su botón (aprobado por el autor): un color nuevo va con su valor de noche, `docs/roadmap/NOCHE.md`. Violeta solo para la OCDE. Verde y rojo solo para cambios buenos o malos indiscutidos.
- Todo valor sale de `:root` en `datina.css` (colores, letra, espacios, radios, sombras, duraciones). Espacios en la escala del autor (4, 8, 12, 16, 24, 32, 48, 72, 96 y 144) con tres ritmos: dentro de un componente, entre bloques (`--bloque`, de 24 a 40) y entre capítulos (`--capitulo`, de 48 a 72, solo donde cambia el tema de la página). El autor pidió el 10 de octubre de 2026 menos espacio en blanco: lo que va junto, junto. Ninguna animación de interfaz pasa de 300 ms. Respetar movimiento reducido.
- Las secciones se ordenan en grupos y categorías que salen de `GRUPOS` y `MENUS` en `03_construir_sitio.py`: la barra (desde el 23 de octubre de 2026, Temas, Provincias, Historias y Herramientas y, desde el 2 de enero de 2027, Laboratorio, cada uno con su menú, y "Menú" hasta 1080 píxeles; desde el 6 de noviembre de 2026, logo a la izquierda y menús con la lupa a la derecha), migas, pie, portada y recorrido. Barra y portada usan siempre el mismo orden y los mismos nombres. `scripts/prueba_navegacion.py` lo controla.
- Seis tipos de botón y nada más. Sin viñetas. Sin flechas decorativas.
- La provincia se elige solo en `provincia.html` y en las 24 páginas fijas que salen de ella (`provincia-neuquen.html`, desde el 3 de noviembre de 2026).
- Accesibilidad: foco visible, teclado completo, contraste 4,5 a 1, "Ver tabla" como alternativa a los gráficos, nada que dependa solo del mouse.
- Cambios visuales que el autor no aprobó explícitamente: consultarlos antes.

## Errores que ya pasaron (no repetir)

- Ids y claves repetidas: antes de sumar un id, una clave o un alias, buscar si ya existe (en la etapa 25 una ficha pisó a otra).
- Nombres auxiliares cortos en `02_procesar.py` (`_pv`, `_nq`, `_pr`) pisaron otros: usar un prefijo propio del bloque y buscar antes.
- En `datina.js`, `TX` y `LEAD` se evalúan al cargar y solo pueden usar lo definido antes en el archivo.
- Al editar con Python desde la terminal, las barras invertidas pueden llegar cambiadas: escribir el script en un archivo. En Windows, `Path.write_text` escribe CRLF: en archivos con LF, leer y escribir bytes.
- Finales de línea: desde el 23 de octubre de 2026 (plan de estabilización, P1-4) todo lo que escriben 02 y 03 sale en LF, también en Windows (`newline="\n"` y `lineterminator="\n"`), y `.gitattributes` lo fija para `sitio/` y `datos/ordenado/`. Armar en Windows o en Linux da los mismos archivos. Una escritura nueva en 02 o 03 lleva lo mismo. `datos/crudo` y `datos/manual` tienen archivos con CRLF que se guardan como llegaron.

## Publicación

Desde el 23 de octubre de 2026 (decisión del autor), Cloudflare Pages publica la carpeta `sitio/` en `https://datina.com.ar` (dominio propio desde el 1 de noviembre de 2026, `"url"` de `datos/manual/sitio.json`. Antes, desde el 26 de octubre, `https://datina.pages.dev`, que sigue andando): sin armado propio, con la caché de `sitio/_headers` (la escribe 03) y sin formularios (`"formularios"` vacío en `datos/manual/sitio.json`). Ningún archivo de `sitio/` puede pasar de 25 MB. La actualización del día 5 republica sola cuando el repositorio está conectado. Cómo conectarlo y verificar: `docs/deploy/CLOUDFLARE.md`. Cambios de infraestructura, DNS, servidores o secretos: siempre con revisión del autor, nunca desde un agente.
