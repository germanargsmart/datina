# Datina en inglés

**Propuesta, sin aprobar.** Pedido del autor del 28 de noviembre de 2026: "un botón de traducción a inglés, pero un inglés anti AI slop". El autor pidió el plan con una página de muestra. Nada de esto está en el sitio todavía.

## La muestra

Tres fichas de Trabajo (empleo, salarios y desocupación) con la cabecera de la página, "En cifras", la barra y el pie, en inglés. Se arma aparte, sin tocar `sitio/` ni el armado: `docs/roadmap/ingles/muestra/armar_muestra.py` copia `trabajo.html` y lo que pide a una carpeta fuera del repositorio, y `en.js` escribe los textos en inglés con los mismos datos que el castellano.

- Capturas: `ingles/comparacion_1440.jpg` (castellano a la izquierda, inglés a la derecha, 1440 píxeles) y `ingles/muestra_390.jpg` (celular).
- Sin errores en Chrome, en 1440 y en 390 píxeles. `capturar.mjs` lista el castellano que queda a la vista y `vistas.mjs` abre la segunda vista de cada conmutador, la comparación con la OCDE y los nombres de los gráficos para lectores de pantalla. En inglés, comprobado: los textos, los gráficos y sus nombres en las dos vistas de cada ficha, "Ver tabla" y "Compartir y descargar".
- Ninguna cifra ni ningún año está escrito a mano: cada oración sale del resumen, como en castellano, y con la próxima actualización cambian solas.
- Quedan en castellano: la comparación con la OCDE de la desocupación (su texto y su nota) y el minigráfico que aparece al pasar el mouse por una tarjeta de "En cifras". Los cuadros que aparecen al pasar el mouse por una barra están escritos en inglés, pero la captura no llegó a mostrarlos.
- Lo que no tiene: la oración y el resaltado de la provincia elegida, "Para entender los datos", las otras cuatro fichas, la lupa, los artículos y la imagen al compartir.

Para verla de nuevo, desde la raíz del repositorio, con el sitio armado:

    python -I docs/roadmap/ingles/muestra/armar_muestra.py . CARPETA_FUERA_DEL_REPO
    python -m http.server 8790   (desde esa carpeta, y abrir http://localhost:8790/trabajo.html)

## Qué se aprendió con la muestra

1. **No se puede traducir el HTML armado.** El sitio se arma solo los días 5, 15 y 23, y las cifras cambian. Cada oración con un número tiene que salir del código, como en castellano. Un traductor automático en la página o una llamada a un modelo al armar quedan descartados: no dan el mismo resultado dos veces y el control "El sitio subido es el que arman las fuentes" fallaría.
2. **El costo está en los textos que arma el código, no en las páginas.** Cada ficha toca unos ocho lugares: la plantilla (pregunta, descripción, botones, nota y fuente), `CLAVE`, `LEAD` o `TX`, los rótulos y los cuadros del gráfico en `DIB`, el minigráfico de "En cifras", las palabras de la lupa y los encabezados de "Ver tabla". Medido el 28 de noviembre de 2026: unas 1.400 líneas con texto en castellano en `datina.js`, 1.250 en la parte de los artículos y 1.300 en las otras partes, 3.680 líneas de plantilla con 170 fichas, 331 KB de "Para entender los datos" (`explicadores.json`) y 30 artículos.
3. **El formato de los números es un solo cambio.** `datina.js` formatea todo con `loc` (`1.234,5`). En la muestra alcanzó con cambiar esa línea para que gráficos, tablas y textos dijeran `1,234.5`. Quedan 5 `toLocaleString("es-AR")` y 8 lugares que sacan un ",0" final, que hay que pasar a la misma función.
4. **Hay castellano dentro de los datos.** El resumen trae 240 períodos ya escritos ("mayo de 2026", "los cuatro trimestres hasta el segundo de 2026"). La muestra los lee de vuelta. Lo correcto es que `02_procesar.py` dé también el período en una forma neutra (`2026-05`, `2026-T2`) y que cada idioma lo escriba. Lo mismo con los nombres: las provincias quedan como son, pero CABA, los "Gran ..." de los aglomerados y los partidos del conurbano necesitan su nombre en inglés.
5. **Los encabezados de "Ver tabla" son los nombres de las columnas de los CSV** (1.322 nombres distintos en `sitio/datos/`). La muestra los cambia con una lista. Las tablas descargables pueden quedar en castellano: es lo que hacen los organismos.

## Cómo se haría

- **Una página en inglés por cada página, en `/en/`** (`datina.com.ar/en/trabajo`), armada por 03 en el mismo armado. El botón lleva de una a la otra, a la misma ficha. Los buscadores las reconocen como la misma página en otro idioma (`hreflang`) y el sitemap lleva las dos.
- **Los textos fijos de la plantilla, en un archivo por idioma**, con una clave por elemento (`f-salarios.pregunta`, `f-salarios.nota`). Cada texto en inglés guarda la huella del castellano del que sale: si alguien cambia el castellano y no el inglés, la prueba avisa que quedó viejo.
- **Los textos que arma el código, con su versión en inglés al lado**, escrita como en castellano y no frase por frase: la misma información (qué mide, unidad, año, población de referencia), con la redacción de un medio de datos en inglés. Las funciones de apoyo (`cambio`, `de24`, la comparación con el país, las fechas) tienen su versión en inglés en el núcleo, y cada página en inglés pide su parte en inglés.
- **La lupa, "En cifras" y la imagen al compartir**, con su índice y su título en inglés.
- **Las direcciones relativas, a resolver en la etapa 1.** Todas las páginas piden sus archivos y enlazan a las otras con direcciones relativas (`datina.js`, `datos/...`, `href="trabajo"`). En `/en/` llevarían a `/en/datina.js` y `/en/datos/...`, que no existen. La muestra se sirvió en la raíz y no lo probó. Opciones: direcciones desde la raíz (`/datina.js`) en las páginas en inglés, o una etiqueta `base`.
- **Lo que queda en castellano** (para decidir): las tablas descargables, la API, el MCP, `llms.txt` y el Explorador de relaciones.

## El inglés: reglas contra el "AI slop"

Las mismas ideas de `.claude/rules/redaccion.md`, pasadas al inglés. Van en una regla nueva y en la prueba de páginas, como `TERMINOS`.

1. **Cada oración dice un dato**: una cifra, un lugar, un período o una fuente. Ninguna oración presenta lo que viene ("This chart shows...", "It's worth noting that..."). La excepción es la bajada de cada página, que dice qué hay en ella, como en castellano.
2. **Palabras que no se usan**, controladas por la prueba en el texto visible: *delve, landscape, tapestry, crucial, pivotal, robust, vibrant, notably, underscore, showcase, testament, realm, multifaceted, navigate, key role, not only ... but also, in today's*. Tampoco la raya larga (—) en los textos que arma el código.
3. **Títulos en pregunta concreta**, con mayúscula solo al comienzo: "Where do registered private-sector jobs pay the most?". Nunca "Discover", "Explore" ni "Uncover".
4. **Números y fechas**: `1,234.5`, `7.5%`, "4,094,579 pesos", "July 2026", "the second quarter of 2026" en el texto y "Q2 2026" en rótulos, cuadros y descripciones largas, para no repetir "quarter".
5. **Los menús**: Historias es *Stories* y Artículos, *Articles*, para que el menú no se nombre a sí mismo.
6. **Términos fijos** (glosario, como `TERMINOS`): CABA es *Buenos Aires City*. La provincia de Buenos Aires es *Buenos Aires Province* donde puede confundirse. Aglomerados: *urban areas*. Partidos del Gran Buenos Aires: *Greater Buenos Aires suburbs*. Asalariados registrados: *registered employees*. Desocupación: *unemployment*. Las 24 jurisdicciones: *the 24 jurisdictions*. INDEC, EPH, SIPA y ANSES quedan con su sigla y su nombre en inglés la primera vez. Aguinaldo y coparticipación, con su explicación la primera vez.
7. **Correlación no es causalidad**, igual que en castellano: "Cómo leer un cruce" y "Límites de estos datos" tienen su versión.
8. **Revisión**: la prueba controla las palabras prohibidas, que no quede castellano a la vista (salvo los nombres propios) y que cada cifra de la página en inglés sea la misma que la de la página en castellano.

## Pruebas nuevas

- Las mismas cifras en las dos versiones de cada ficha (con el formato de cada idioma).
- Ningún texto en castellano a la vista en `/en/`, salvo una lista de nombres propios.
- Las palabras de la regla 2 y los términos del glosario (regla 6).
- Ningún texto en inglés viejo (la huella del castellano).
- La barra igual en todas las páginas de cada idioma (`prueba_navegacion.py`) y el botón que lleva a la misma ficha.
- Costo: el armado y la prueba de páginas tardan casi el doble con las páginas en inglés (hoy, de 3 a 5 minutos la prueba). `texto_en_html.mjs` también corre dos veces.

## Orden propuesto

Un PR por vez, como siempre.

1. **Lo común**: el idioma de cada página, el formato de los números, las fechas desde el período neutro de 02, los nombres en inglés, `/en/`, `hreflang`, el botón y la prueba de que no queda castellano. Con la portada y Trabajo entera.
2. **Las secciones**, de a un grupo por PR (Personas y bienestar, Trabajo y economía, Estado y sociedad, Territorio y recursos), con "Para entender los datos".
3. **Las 24 páginas de las provincias** y Datos destacados.
4. **Los artículos**, de a varios por PR: son la parte más larga.
5. **Las herramientas** (Cruces, Rutas comerciales, Migración interna, Elecciones por mesa), solo si el autor las quiere en inglés.

## Decisiones del autor

1. **Alcance.** Opciones: (a) todo el sitio, por etapas, (b) los temas, las provincias y Datos destacados, sin artículos ni herramientas por ahora, (c) solo la portada y las provincias. Recomendación: (b), y los artículos después.
2. **Inglés de Estados Unidos o británico.** Recomendación: Estados Unidos (USAFacts, AP), que es el de la muestra.
3. **El nombre de CABA.** *Buenos Aires City* (la muestra), *City of Buenos Aires* o *CABA*.
4. **El lema.** *The 24 Argentinas in numbers* (la muestra) u otro.
5. **Quién revisa el inglés.** El autor, una persona de habla inglesa antes de publicar cada etapa, o solo las pruebas y la lectura de Claude.
6. **El botón.** Dónde va ("EN" junto a la lupa en la barra, o en el pie) y si se abre solo según el idioma del navegador (recomendación: no, siempre a mano).
7. **Tablas, API, MCP y `llms.txt`.** En castellano (recomendación) o también en inglés.
8. **Suicidio.** Las fichas de suicidio con las líneas de ayuda argentinas y la aclaración de que atienden en castellano (recomendación), o fuera de la edición en inglés.
9. **El bot de Telegram**, que era la próxima tarea del plan (aprobado el 23 de noviembre de 2026): antes o después de la etapa 1 del inglés. Con la regla de un solo frente, no van a la vez.
