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
- **Lo que queda en castellano** (para decidir): las tablas descargables, la API, el MCP y `llms.txt`.

## El inglés: reglas contra el "AI slop"

Las mismas ideas de `.claude/rules/redaccion.md`, pasadas al inglés. Van en una regla nueva y en la prueba de páginas, como `TERMINOS`.

1. **Cada oración dice un dato**: una cifra, un lugar, un período o una fuente. Ninguna oración presenta lo que viene ("This chart shows...", "It's worth noting that..."). La excepción es la bajada de cada página, que dice qué hay en ella, como en castellano.
2. **Palabras que no se usan**, controladas por la prueba en el texto visible: *delve, landscape, tapestry, crucial, pivotal, robust, vibrant, notably, underscore, showcase, testament, realm, multifaceted, navigate, key role, not only ... but also, in today's*. Tampoco la raya larga (—) en los textos que arma el código.
3. **Títulos en pregunta concreta**, con mayúscula solo al comienzo: "Where do registered private-sector jobs pay the most?". Nunca "Discover", "Explore" ni "Uncover".
4. **Números y fechas**: `1,234.5`, `7.5%`, "4,094,579 pesos", "July 2026", "the second quarter of 2026" en el texto y "Q2 2026" en rótulos, cuadros y descripciones largas, para no repetir "quarter". "The four quarters through Q2 2026" (en Estados Unidos, *through* y no *to*). Desde 10, siempre en números ("12 months", nunca "twelve months"). Los salarios dicen que son por mes ("a month", "monthly"): en inglés, *salary* se lee como anual. "Adjusted for inflation", no "real".
5. **Los menús**: Historias es *Stories* y Artículos, *Articles*, para que el menú no se nombre a sí mismo. Con la revisión del editor: Curiosidades, *Odd facts* (*curiosities* es un falso amigo). Departamentos, *Departments (counties)*. Justicia, *Justice*. Sector externo, *External sector* (*Trade* deja afuera la balanza de pagos y las reservas, y se confunde con *Trade routes*). Ordenar las 24, *Rank the 24 jurisdictions*. Cómo se hace, *How we make it*. Las migas, `aria-label="Breadcrumb"`.
6. **Términos fijos** (glosario, como `TERMINOS`): CABA es *Buenos Aires City*. La provincia de Buenos Aires es *Buenos Aires Province* donde puede confundirse, y siempre en las listas y los gráficos de las 24, que llevan también a CABA. En los rótulos cortos, *Greater BA suburbs*. Aglomerados: *urban areas*. Partidos del Gran Buenos Aires: *Greater Buenos Aires suburbs*. Asalariados registrados: *registered employees*. Desocupación: *unemployment*. Las 24 jurisdicciones: *the 24 jurisdictions*. INDEC, EPH, SIPA y ANSES quedan con su sigla y su nombre en inglés la primera vez en cada ficha, que se puede leer sola (INDEC, *National Institute of Statistics and Censuses*. SIPA, *Integrated Argentine Pension System*, y en el texto, siempre *social security registry*, con un solo nombre). Aguinaldo (*a mandatory bonus of half a month's pay*) y coparticipación (*Argentina's federal revenue sharing*), con su explicación la primera vez en cada ficha. Cuentas públicas (1 de diciembre de 2026): resultado financiero, *overall balance*, y resultado primario, *primary balance*. Recursos propios: *own-source revenue*. Ingresos brutos: *gross receipts tax*. Cargos: *positions*. Transferencias no automáticas: *non-automatic transfers*, nunca *discretionary*, que es la palabra que el castellano no usa (la prueba del inglés la frena). Secretaría de Hacienda: *Secretariat of the Treasury*. ARCA: *the federal tax and customs agency (ARCA)*. Los dólares, *US$474,198 million*. Los máximos de una serie, *From 2016 through 2025, the highest…* (no *Since 2016, the highest… was*). Sector externo y Turismo: *manufactures of agricultural origin* y *of industrial origin* (en los rótulos cortos, *Agro-industry* e *Industry*), *tourists from abroad* (no *foreign tourists*: la encuesta cuenta a los que viven afuera, también argentinos), *when the peso is weak* para "cuando el dólar está caro", *National Migration Directorate* para la Dirección Nacional de Migraciones. Instituciones políticas (decisiones del autor del 1 de diciembre de 2026): las 29 leyes y proyectos clave van enteros en inglés (nombre, qué cambia y cómo terminó). De los espacios políticos se traducen los genéricos (*Peronism*, *UCR and allies*, *Left*, *Provincial parties*, *Other parties*), y PRO, Cambiemos y Juntos por el Cambio y La Libertad Avanza quedan con su nombre propio. Los nombres de personas, partidos y bloques quedan como están ("tal_cual" de cada ficha en `textos.json`). Deportes (decisión del autor del 13 de diciembre de 2026): el fútbol es *soccer*, en inglés de Estados Unidos como el resto del sitio, y la Selección es *Argentina's men's national soccer team* (sin el deporte, *World Cups* podía ser el hockey). Los títulos de Primera, *Argentine first-division titles* (no *league titles*: la AFA cuenta también las tres copas de 1936), y los clubes, *soccer clubs*, con el deporte, como la Selección. Nada de *most successful*, que suma copas e internacionales: *the clubs with the most titles*. Los nombres de los clubes quedan como están. La temporada de la Liga Profesional (13 de diciembre de 2026, revisión de `editor-ingles`): *the Argentine first division*, la fase regular, *the group stages*, y el capítulo, *First-division season*. La fase regular de un solo torneo (14 de diciembre de 2026) es *the group stage*, en singular: el plural queda para la de la temporada, que suma los dos. El torneo, *the 2026 Clausura tournament*. Apertura y Clausura quedan en castellano.
7. **Correlación no es causalidad**, igual que en castellano: "Cómo leer un cruce" y "Límites de estos datos" tienen su versión.
8. **Revisión**: la prueba controla las palabras prohibidas, que no quede castellano a la vista (salvo los nombres propios) y que cada cifra de la página en inglés sea la misma que la de la página en castellano.

### Primera revisión del editor (28 de noviembre de 2026)

El agente `editor-ingles` revisó los 165 textos de la muestra y marcó 28 problemas: 128 textos quedaron bien. Lo que enseñó va en las reglas de arriba. Los más serios: una cifra destacada sin la medida ni el período, "por todo concepto" traducido como *from all sources* (que dice otra cosa), Buenos Aires al lado de *Buenos Aires City* en las barras, INDEC sin su nombre, el aguinaldo sin explicación en la vista inicial y *salary* sin decir que es por mes. Las correcciones se escriben en la etapa 1, en los textos de verdad: la muestra queda como estaba, como registro.

La segunda revisión (paso 2, el mismo día) revisó 41 textos nuevos y marcó 11 problemas, aplicados salvo uno: el aviso de dato atrasado decía lo contrario ("later than usual"), los cuadros del gráfico decían "País", la interpretación cambiaba el nombre de la medida, y "H1 2026" pasó a "January through June 2026". "Was unchanged" queda: el que está mal es el castellano. Encontró un tercer problema del castellano: `signo()` en `datina.js` escribe "creció 0,0%" cuando el cambio redondea a cero, en todas las fichas que lo usan.

Encontró también dos problemas del castellano, para arreglar aparte:
- La nota de los salarios (`salarios-nota`, `scripts/partes/trabajo.js`) dice "antes de los aportes y las contribuciones". El salario bruto es antes de los aportes del trabajador, pero nunca incluye las contribuciones del empleador.
- La bajada de Trabajo nombra el empleo, el salario, la antigüedad, el seguro de desempleo y las exportaciones, y no nombra la desocupación ni la informalidad.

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

## Etapa 1, en detalle (28 de noviembre de 2026)

Preparada con un mapa del código (qué toca `/en/` en 03, `datina.js`, `texto_en_html.mjs` y las pruebas) y revisada por el asesor. Dos respuestas del autor de ese día: **el inglés no se publica hasta tener todo el alcance** (un interruptor `"ingles"` en `datos/manual/sitio.json`, como `consulta_ia`: las páginas se arman y se prueban, pero sin botón, sin `hreflang`, con `noindex` y fuera del sitemap y de `llms.txt`, y el autor las ve en `/en/`), y **las tarjetas de los artículos se ven en la portada en inglés**, con el título en inglés y la aclaración "In Spanish".

**La regla de toda la etapa: el sitio en castellano sale del armado igual que antes.** Cada paso es un commit, con el armado en verde.

Cambio de enfoque del mismo día, revisado por el asesor: **cada página en inglés se arma a partir de la castellana ya armada** (el HTML que devuelve `pagina()` en memoria, no el archivo, que después toca `texto_en_html.mjs`), en un paso aparte de 03. Así el armado del castellano no cambia por construcción. Lo que se reemplaza son elementos con clave (la ficha y su papel: pregunta, descripción, cada botón, nota y fuente), no secciones enteras, porque 03 agrega a cada sección cosas que no están en la plantilla (las píldoras, las migas, "Se actualiza cada mes.", "Para entender los datos", "Seguí explorando", las siluetas de "En cifras" y el h1). Cada clave tiene que encontrar un solo elemento, y cada elemento que se traduce tiene que tener su clave: si no, el armado lo dice. Las claves y la huella del castellano salen de `plantilla.html` antes de completar los `{{ruta}}`. La cabeza de la página en inglés se arma de nuevo (sin los JSON-LD de las tablas, con su título, su descripción, su imagen al compartir con su propia clave, `lang="en"` y, con el interruptor apagado, `noindex`), sin pasar por `metadatos()` ni tocar `INDEXADAS`, `PAGINA_INFO` ni `PAGINAS_ARMADAS`. Las partes en inglés de `datina.js` van fuera de `sitio/partes/`. Si el paso del inglés falla en una actualización automática, el castellano se publica igual y el inglés queda como estaba (el período que no se entiende es lo más probable: se prueba contra todos los del resumen).

1. **El idioma en `datina.js`, solo en castellano.** Un `IDIOMA` que se lee de `<html lang>` antes de `loc`, y un prefijo para todo lo que piden las páginas y el código (`datos/`, banderas, mapas: 46 líneas en 13 archivos). Las páginas en castellano dan el mismo HTML, la misma huella de estilos (`huella_estilos.mjs`) y el mismo peso (`peso_paginas.mjs`).
2. **Una ficha de Trabajo de punta a punta**: el paso del inglés en 03, `/en/trabajo` con esa ficha, `texto_en_html.mjs` sobre `en/` y la página cargada sin ningún pedido fallido.
3. **El resto de Trabajo**: las siete fichas, "Para entender los datos", la barra, los menús y el pie, con las 28 correcciones del editor. Los enlaces a páginas que todavía no están en inglés llevan a la castellana.
4. **Las pruebas de `/en/`**: las que hoy miran solo la raíz de `sitio/` (navegación, metadatos, encabezados, páginas, 320 píxeles y peso) miran también `en/`, y se suman las de "Pruebas nuevas".
5. **La portada en inglés**, al final: toma textos de todas las secciones (los doce datos destacados, la tarjeta del mapa, las preguntas de cada tema y los artículos).

**Cómo quedó armado (paso 2, 28 de noviembre de 2026)**:

- `scripts/ingles.py` arma `sitio/en/` desde las páginas castellanas en memoria (`HTML_ES` en 03). Lo llama 03 al final, después de todo el castellano. Frena el armado si falla, salvo con `DATINA_INGLES_TOLERANTE` (la actualización automática, en `actualizar.yml`): ahí `sitio/en/` vuelve a como estaba (`respaldo_sitio.reponer`) y el castellano se publica igual. `python scripts/ingles.py f-...` lista las claves de una ficha con su castellano y su huella.
- `scripts/en/textos.json`: los textos fijos en inglés. Por página, su título, su descripción y las fichas que ya están en inglés. Por ficha, cada clave (`h2`, `sub`, `m.<botón>`, `o.<opción>`, `clave-color`, `nota`, `fuente`) con la huella del castellano. Las palabras de la interfaz van en `ui` y las frases de la frecuencia del pie en `frecuencia`, con las mismas claves que `FRASE_FRECUENCIA`. Una ficha traducida con un texto sin clave frena el armado. Un castellano que cambió aparece en "Inglés viejo" al final del armado.
- Los `{{ruta}}` en inglés llevan `|per` ("May 2026", "the second quarter of 2026") o `|corto` ("Q2 2026"). Sin nada, solo números y años. `periodo()` en `ingles.py` y `EN.per` en `scripts/en/nucleo.js` siguen las mismas reglas y dan lo mismo con los 101 períodos del resumen (los 14 textos con un mes que no entienden son frases y unidades, no períodos).
- `scripts/en/nucleo.js` (en todas las páginas en inglés) y `scripts/en/partes/<página>.js` (lo de cada página) se publican en `sitio/en/` y se piden antes de `../datina.js`. Anotan en `window.DATINA_EN` lo que reemplazan: `TX` y `CLAVE` antes de usarse, y lo de cada parte (sus gráficos) después de esa parte (`enIngles` en `datina.js`). `loc` da `1,234.5` cuando la página es inglesa.
- Todo lo que la página pide o enlaza con una dirección relativa va a la raíz (`../`): los enlaces a páginas que todavía no están en inglés llevan a la castellana. Con `"ingles"` apagado, `noindex` y sin las etiquetas para compartir ni los Dataset.
- `texto_en_html.mjs --en` escribe el texto de `sitio/en/` en una corrida aparte, sin lo de los artículos ("Artículos con este dato" no va en inglés por ahora: sus enlaces llevarían a artículos en castellano sin aviso).
- Comprobado: dos armados seguidos dan los mismos archivos, también en `en/`. Las páginas castellanas solo cambian en las huellas (`?v=`). Con el inglés roto a propósito y `DATINA_INGLES_TOLERANTE`, el castellano sale igual y `en/` queda como estaba (el modo que frena, el de los PR, no se probó aparte). `en/trabajo` carga sin errores, sin ningún pedido fallido y sin enlaces rotos al cargar. Pasan escala, fallas, cifras y páginas.

**Cómo quedó armado (paso 3, 28 de noviembre de 2026)**: `/en/trabajo` entera en inglés. Revisado por el asesor antes de empezar. Cuatro commits: el núcleo, las fichas, el resto de la página con la tercera revisión del editor, y un arreglo del castellano.

- **Los textos fijos de la interfaz de `datina.js`** pasan por `tr()`: en castellano devuelve el mismo texto y en inglés lo busca en `"ui"` de `textos.json`. Uno que falta es un error. Las frases con datos del núcleo (el nombre de los gráficos para lectores de pantalla, la nota de "Ver tabla", la cita, el puesto, el minigráfico, la vista "Cantidad", la OCDE, la lupa) van en `EN.f` de `nucleo.js`, con `if (IDIOMA === "en")` al lado del castellano, que no cambia. `sin0` reemplaza los `.replace(/,0$/, "")`. Quedan `bCorto` en `scripts/partes/economia.js` (`/,0+$/`) y los `toLocaleString("es-AR")` de la Antártida, que no están en Trabajo.
- **"Ver tabla"**: los encabezados salen de `"columnas"` (o de un patrón, como "promedio_2011") y los textos de las celdas, de `"valores"`. Los nombres de lugares pasan por `EN.nom` y los códigos y los números quedan como están. Uno que falta es un error.
- **Los gráficos no se copian**: cada parte guarda los textos de sus gráficos (rótulos, cuadros, lo que se suma con una provincia elegida) en `TXP.<parte>`, y la parte en inglés reemplaza esos mismos textos con `EN.textos`, que frena si falta o sobra uno. Los nombres de los lugares en las barras pasan al inglés en `barrasH` y, en el celular, por `EN.corto` ("Buenos Aires Prov."). La única excepción es `DIB.exportaciones`, una línea del núcleo copiada en la parte en inglés.
- **Ganchos nuevos** (`enIngles` en `datina.js`): `LEAD`, `INDP` (por "id|medida", para "En cifras" con una provincia elegida) y `SERIE_CIFRA` (el título de los minigráficos), además de `TX`, `CLAVE` y cada parte. Las notas de las partes van con `EN.notas`. **El control**: en inglés, cada `data-t` y cada cifra destacada de la página tiene que haber pasado por el inglés (`EN.cubierto`). Si no, la página da un error y el armado frena.
- **El resto de la página** (`_resto` en `ingles.py`): cada texto y cada atributo que se lee fuera de las fichas pasa al inglés. Los de la página (título, bajada, título corto) van por la huella de su castellano (`"textos"` de la página) y los comunes a todas (barra, menús, migas, pie) por su castellano (`"comun"`). "Para entender los datos" va bloque por bloque desde `datos/manual/explicadores.json` (`"explicadores"`, con la huella de cada texto). Uno sin inglés frena el armado. Una página en inglés va entera: `"fichas"` tiene que tener todas las de la página.
- **Las direcciones que arma el código** pasan por `enlaceIdioma` (`urlPagina`, `urlProv`, la lupa, el cambio de provincia). Van a la página inglesa si existe, según `EN.paginas`, que escribe 03 desde `"paginas"` de `textos.json`, y si no a la castellana.
- **Comprobado**:
  - Dos armados seguidos dan lo mismo y las páginas castellanas solo cambian en las huellas, salvo el arreglo del castellano de abajo, que va en su propio commit.
  - El modo que frena, el de los PR, se probó solo: un nombre repetido en `nucleo.js` frenó el armado y `sitio/` volvió a como estaba.
  - Un recorrido de `/en/trabajo` en 1440 y 390 píxeles, sin provincia y con Neuquén, abrió cada vista de cada ficha (botones, opciones y OCDE), su "Ver tabla", el cuadro de un gráfico, "Compartir y descargar", "Sobre los datos", los minigráficos de "En cifras" y la lupa (con resultados, sin resultados y vacía). Dio cero errores, cero pedidos fallidos, cero enlaces rotos y nada en castellano salvo lo decidido.
  - Pasaron escala, fallas, cifras y la prueba de páginas (67 páginas, "Todo en orden"). Capturas en 1440 y 390: `ingles/en_trabajo_1440.jpg`, y `ingles/en_trabajo_390.jpg`, con Buenos Aires elegida.
- **Comprobado al cerrar, con el asesor**: dos armados seguidos sin ningún cambio. Los 938 textos que se ven en la `trabajo` castellana, en todas sus vistas, comparados con los del armado anterior al paso 3 (una copia del repositorio en ese commit): la única diferencia es "País" por "31 aglomerados" en los dos cuadros. La huella de estilos, igual a la del comienzo. `/en/trabajo` no se corre de costado en 320, 360 ni 390 píxeles, en ninguna vista, con el menú abierto ni en la vista para insertar.
- **Quedó en castellano a propósito** (para que el autor lo confirme):
  - Los resultados de la lupa: salen del índice del sitio, que es castellano. Lo fijo de la lupa está en inglés.
  - Los nombres de los documentos de las fuentes en "Para entender los datos": son títulos de documentos en castellano, como un nombre propio.
  - "Artículos con este dato" no va en inglés.
- **Nombres en inglés de las secciones y los menús**, en `"comun"` de `textos.json`. Algunos: Trabajo es *Jobs*, Precios y actividad *Prices and output*, Seguridad *Public safety*, Movilidad *Transportation*, Cruces *Correlations*, Datos destacados *Key figures*, Curiosidades *Odd facts* y Explorador de relaciones *Relationship explorer*. La tarjeta de un artículo dice *Article in Spanish*.
- **Tercera revisión del editor** (`ingles/revision_editor_3.md`): unos 420 textos, 23 problemas, todos aplicados. Uno era del castellano y se arregló en los dos idiomas: los cuadros de desocupación e informalidad decían "País" para el total de los 31 aglomerados. Encontró además cinco problemas del castellano para arreglar aparte, anotados ahí.
- **Pendiente** (después del paso 4): la ficha de la provincia elegida en la barra corta "Buenos Aires Prov." en el celular, como el castellano corta los nombres largos. Lo que ninguna prueba abre todavía en `/en/`: el contenido de "Download image", la hoja de impresión, los mensajes de falla, el teclado y el movimiento reducido.

**Cómo quedó armado (paso 4, 28 de noviembre de 2026)**: las pruebas de `/en/`. Revisado por el asesor antes de empezar.

- **Al armar, en `ingles.py`**: lo que antes solo fallaba en el navegador del lector se controla al armar.
  - Cada columna y cada texto de las tablas de las fichas de la página (los CSV de su pie) tiene que tener su inglés. Los patrones de las columnas con un año ("promedio_2011") pasaron a `"columnas_patrones"` de `textos.json`, los mismos para Python y para la página.
  - Cada período del resumen que lee la página (`"resumen"` de la página, con `"nuevos.ex_*"` para leer solo esas claves) tiene que entenderse.
  - El inglés viejo de lo que escribe el código: `scripts/en/huellas.json` guarda la huella del castellano de la parte de cada página, de cada entrada de `datina.js` que el inglés reemplaza (`"js"` de la página) y de las funciones del núcleo que copia `EN.f`. Si el castellano cambia, hay inglés viejo. Después de poner al día el inglés, `python scripts/ingles.py --anotar` anota las huellas nuevas.
  - **El inglés viejo ahora frena el armado** (antes era un aviso al final), salvo en la actualización automática.
- **`scripts/prueba_ingles.py`**, sin Chrome y en segundos:
  - Los 97 períodos del resumen dan lo mismo en `periodo()` y en `EN.per`.
  - Rompe a propósito cada control del armado (una columna, un valor, un período y un castellano que cambió) y mira que frene, y que con los datos de hoy pase.
  - Busca las palabras de la regla 2 y los términos fuera del glosario (regla 6) en los textos fuente: `textos.json` y los textos de `scripts/en/*.js`. Así cubre también las vistas que nadie abre.
- **`scripts/prueba_ingles_paginas.mjs`**, en Chrome, unos 2 minutos por página. Recorre cada página en inglés, sin provincia y con Buenos Aires, y su gemela en castellano: cada vista, "Ver tabla", los cuadros, "En cifras" y la lupa, con movimiento reducido. Frena con:
  - un error, un pedido fallido o un enlace a un archivo que no existe;
  - castellano a la vista: un texto igual en las dos páginas, o uno con palabras que solo son castellanas, sacando los lugares de las tablas, las siglas y los nombres propios de `PROPIOS`;
  - cifras distintas en la vista inicial de cada ficha (la destacada, los rótulos del gráfico y "Ver tabla", leídas con el formato de cada idioma);
  - CABA, `lang` que no es `en` o un gráfico sin su nombre en inglés.

  Probada contra la página mezclada de antes del paso 3: frena con 355 problemas. Con 55 páginas tardaría casi dos horas: cuando el alcance crezca, conviene repartirla en varias máquinas del flujo o recorrer las vistas de a una ficha por página.
- **Las pruebas que ya había miran también `sitio/en/`**:
  - Navegación: la barra, los menús y el pie llevan a los mismos lugares que en la gemela castellana, en el mismo orden.
  - Metadatos: `lang`, título y descripción propios, y los enlaces resueltos desde `sitio/en/`. Con `"ingles"` apagado, también `noindex`, nada para compartir y ninguna mención en el sitemap, en `llms.txt` ni en una página castellana.
  - Encabezados: un h1.
  - 320 píxeles.
  - Peso: `--guardar-nuevas` anota solo las páginas nuevas, sin tocar lo anotado.

  Cada control se probó rompiendo la página a propósito.
- **03 y la actualización automática**: lo que navegación, metadatos y encabezados encuentran en el inglés frena el armado de los PR, pero en la actualización automática (`DATINA_INGLES_TOLERANTE`) queda como aviso: el castellano se publica igual. Las dos pruebas nuevas corren en cada PR (`pruebas.yml`) y no en la actualización.
- `CLAUDE.md` y `.claude/rules/pruebas.md` nombran `scripts/ingles.py`, `scripts/en/` y las pruebas nuevas.
- **Comprobado el camino de la actualización automática**:
  - Con dos roturas a la vez (una descripción en inglés demasiado corta y una huella cambiada) y `DATINA_INGLES_TOLERANTE`, el armado termina bien, avisa las dos y no cambia nada del castellano.
  - Sin la variable, cada rotura por separado frena el armado y `sitio/` vuelve a como estaba.
- **La lista `"js"` de cada página se controla**: la prueba en Chrome lee lo que el inglés reemplazó en la página (`EN.hechos()`) y frena si una clave de `TX`, `LEAD`, `CLAVE`, `INDP` o `SERIE_CIFRA` no está en `"js"`. Sin eso, no tendría huella y no avisaría si cambia el castellano. Las notas de las partes van aparte (`NOTAS.`), cubiertas por la huella de la parte.
- **Lo que hay que saber**:
  - **El inglés viejo frena los PR.** Cada arreglo del castellano que tiene inglés lleva también el inglés al día y, si es un texto del código, `python scripts/ingles.py --anotar`. Los cinco problemas del castellano anotados en `ingles/revision_editor_3.md` van a necesitarlo.
  - **`--anotar` solo anota**: no prueba que el inglés se haya puesto al día. Eso queda en el agente `editor-ingles`.
  - **Sin huella todavía**: `OCDE_BOTON` y el botón propio de `OCDE_VISTA` (están en una línea con otros), y lo que `datina.js` arma con `tr()` (las palabras de `"ui"` se buscan por su castellano: si el castellano cambia, `tr()` falla en la página, y la prueba en Chrome lo ve).
  - **Siguen mirando solo el castellano**: `linea_base.mjs`, `prueba_fallas.mjs` y `prueba_cifras.mjs`.
  - **Nada de esto corrió en Linux**: los pasos nuevos de `pruebas.yml` se ven recién cuando la rama se sube a GitHub.

**Cómo quedó armado (paso 5, 28 de noviembre de 2026)**: la portada en inglés, `sitio/en/index.html`. Revisada por el asesor antes de empezar.

- **03** guarda la portada en memoria (`HTML_ES["inicio"]`). `ingles.py` la arma como las demás, con su nombre (`index.html`). Desde las páginas en inglés, los enlaces a la portada (`../`, `../#tg-…`) llevan a la inglesa.
- **Lo que leen varias páginas va en `scripts/en/comun.js`**, que piden todas las páginas en inglés: las cifras destacadas (`CLAVE`), los indicadores por provincia (`INDP`) y los títulos de los minigráficos. Sus huellas van en `"js_comun"`. Las cifras de los diez datos destacados de otras secciones ya están en inglés, aunque sus fichas todavía no.
- **`textosDe(nombre, {...})`** en `datina.js`: una parte, o el núcleo, guarda sus textos en `TXP` y, en inglés, su parte en inglés los reemplaza en ese momento, antes de usarlos. Hace falta para el código que dibuja apenas corre, como el mapa de la portada.
- **Los datos destacados**: los textos en `TXP.destacados` (títulos, nombres de las filas, frases, rótulos del carrusel) y los datos en `RANGO_DEST` y `FILAS_DEST`, separados. Las frases de `APOYO_DEST` tienen su gancho. En inglés, el carrusel frena si una cifra destacada o una frase no pasó por el inglés.
- **El mapa** (`scripts/partes/inicio.js`): sus textos en `TXP.inicio`. Los cuatro indicadores de la tarjeta se buscan por "id|medida" y no por su nombre, que en inglés es otro.
- **Las aclaraciones de los datos distorsionados** (`datos/manual/distorsiones.json`) tienen su inglés en `"distorsiones"`, con la huella del castellano. Se ven en la tarjeta del mapa y en "En cifras" con una provincia elegida.
- **El estado** ("181 charts…") va por patrón (`"comun_patrones"`), porque los números cambian.
- **Las tarjetas de artículos**: cuáles van lo calcula el armado en la portada castellana, y se copian de ahí. Cada artículo tiene su título en inglés en `"articulos"`, con su huella, y la tarjeta dice "In Spanish.".
- **La prueba en Chrome** recorre también la portada: la tarjeta del mapa de CABA y de Neuquén (con sus aclaraciones), las cifras del carrusel y de la tarjeta comparadas con las castellanas, y el buscador. Con `?prov=`, la portada lleva al perfil de la provincia en los dos idiomas, así que ahí la provincia se elige como la deja el lector, guardada en el navegador. Mira también `aria-roledescription`.
- **Comprobado**:
  - La portada y el perfil de Neuquén en castellano dan los mismos textos que antes del paso 5: 620 y 460, comparados con una copia del repositorio.
  - Pasaron las dos pruebas del inglés en las dos páginas y la de 320 píxeles (75 páginas).
  - Capturas: `ingles/en_inicio_1440.jpg` y `ingles/en_inicio_390.jpg`.
- **Cuarta revisión del editor** (`ingles/revision_editor_4.md`): unos 150 textos, 25 problemas, todos aplicados. Uno era del armado: la tarjeta de la Corte Suprema salía dos veces. Anotó ocho problemas del castellano.

**El botón del idioma (cierra la etapa 1, 29 de noviembre de 2026)**:

- **Dónde va**: junto a la lupa, con la misma altura y el mismo borde. Lleva la bandera redonda del otro idioma (`img/paises/`, las mismas de Rutas comerciales, porque Windows no dibuja las banderas emoji) y su sigla:
  - en las páginas en inglés, "ESP" con la bandera argentina, a la gemela castellana;
  - en las castellanas que tienen versión en inglés, "EN" con la de Estados Unidos, solo con `"ingles"` prendido.
- **Para los lectores de pantalla** se llama como el idioma ("Español", "English") y lleva `lang` y `hreflang`.
- **Al tocarlo**, `datina.js` le suma la ficha (`#`) y la provincia elegida (`?prov=`) de la página: se llega al mismo lugar en el otro idioma.
- **En el celular** (hasta 520 píxeles) queda solo la bandera, en un cuadrado como el de la lupa. Con la sigla, el nombre de la provincia elegida quedaba ilegible: de 0 a 29 píxeles, contra 35 a 78 en castellano. Así queda de 13 a 62. El autor lo aprobó el 29 de noviembre de 2026, con las capturas.
- **Con `"ingles"` prendido** se suman también los `hreflang` en las dos versiones, con la dirección completa de `datos/manual/sitio.json`, como piden los buscadores. Se probó en un armado de prueba, sin guardar.
- **Con `"ingles"` apagado** (hasta el 28 de diciembre de 2026), el castellano no tiene el botón. La prueba de metadatos lo controla, y también que cada página en inglés tenga uno solo, a su gemela. Navegación y la prueba en Chrome no lo cuentan como parte de los menús.
- **Comprobado**:
  - El castellano solo cambia en las huellas, y la huella de estilos es la misma.
  - Ninguna página se corre de costado en 320, 360 ni 390 píxeles.
  - Capturas de las dos versiones (arriba el castellano, con el inglés prendido): `ingles/boton_idioma_1440.png` y `ingles/boton_idioma_390.png`.

**La navegación nueva (PR #199, unido el 29 de noviembre de 2026)** entró en la rama antes de unir la etapa 1. El armado frenó, como debía, por los 76 textos nuevos sin inglés (el campo de la lupa, los capítulos de cada tema en el menú Temas, el filtro de Provincias, el artículo destacado de Historias y la barra lateral de Trabajo): van en `"comun"`, y lo que escribe `datina.js` (el aviso del filtro y el botón de la barra lateral) pasa por `tr()`. La prueba en Chrome deja afuera el atajo de la lupa ("Ctrl K" es igual en los dos idiomas) y suma Comodoro Rivadavia a los nombres propios. En el celular el botón del idioma mide 44 píxeles, como la lupa nueva.

El editor revisó esos textos (quinta revisión, 29 de noviembre de 2026) y se tomaron sus 14 reescrituras: "The federal government and the provinces" ("the nation" es el país, no el gobierno), lo que creció es la producción de Vaca Muerta y no la formación, "The exchange rate and the money supply", "External accounts and reserves", "Employment" (Trabajo ya es "Jobs" en la misma columna), "Output", "Hide the sidebar" y el aviso del filtro con "match". Para la etapa 2:

- **Los capítulos, por su id y no por su texto.** `"comun"` se busca por el castellano exacto, y los `"textos"` de una página valen para toda la página, menú incluido. "Actividad" (tasa de actividad en Trabajo), "Ingresos" (*revenue* en Cuentas públicas) y "Generación" van a chocar. Conviene un `"capitulos"` por id (`g-...`) que sirva para el `h2.bloque-grupo` y para el enlace del menú.
- **La barra lateral en más páginas** va a pedir "Navegación de ..." por cada grupo. Hecho el 8 de diciembre de 2026, cuando pasó a todos los temas: los cuatro grupos están en "comun".
- **Lo que el editor vio del castellano** (para el autor, no se cambió):
  - "La cifra clave de cada ficha, tema por tema": no todas las fichas tienen una.
  - "Lo que deja" es vago: el capítulo trae empresas, empleo, regalías y la balanza energética.
  - "Ingresos" nombra un capítulo donde la mitad de las fichas son costos.
  - "¿Qué cuentan los datos cuando se los cruza?" (Artículos) no tiene una respuesta medible, y muchos artículos no cruzan datos.

**Publicado el 28 de diciembre de 2026** (pedido del autor: "Pasá a producción de lo inglés y el botón de inglés"). `"ingles": true` en `datos/manual/sitio.json`, y lo que faltaba:

- **Buscadores.** Cada página en inglés lleva su canonical, su título para Google (`titulo_google` en `textos.json`) y los `hreflang`, iguales en las dos versiones. Van al sitemap y a `llms.txt` (sección "In English").
- **Compartir.** Etiquetas en inglés y una imagen propia, `sitio/og/en-<página>.png`: la pregunta de la página y, en las provincias, su bandera. Sin el dato de las castellanas, porque sus leyendas no están en inglés.
- **El botón** lo pone `ingles.enlazar_gemelas()` después del paso del inglés, mirando qué páginas hay en `sitio/en/`. Si el inglés falla en la actualización automática, esas páginas vuelven a como estaban y el botón, el sitemap, `llms.txt` y las imágenes se conservan.
- **Páginas que siguen en castellano.** Los enlaces que llevan a una de ellas tienen `hreflang="es"` y, al lado del nombre, una marca chica, "ESP", la sigla del botón del idioma ("in Spanish" para los lectores de pantalla). Las tarjetas de los artículos ya decían "In Spanish".
- `prueba_metadatos.py` controla todo eso en las 46 páginas. Con `"ingles": false` vuelve a controlar lo contrario.

El alcance que decidió el autor está completo: la portada, los cuatro grupos de temas, Datos destacados, Tu provincia y las 24 provincias. Desde el 28 de diciembre de 2026 también Deportes, y desde el 29, Diagnóstico educativo, Departamentos, Ordenar las 24, Curiosidades, el Laboratorio, la Corte Suprema, Cruces, Sobre nosotros, Usar los datos, Contacto, la 404, la lista de Artículos, el Catálogo de datos, la página de Consultas con IA (que contesta en castellano), Salud democrática, el Mapa de creencias, Gobiernos, Migración interna y Rutas comerciales, y desde el 30, Elecciones por mesa, el Explorador de relaciones y los 9 artículos de cruces. Siguen en castellano los 17 artículos de series, el consultor de pobreza y los resultados de la lupa que llevan a esas páginas.

Lo que el mapa mostró que hay que cuidar:

- **Las direcciones.** Hoy todas son relativas. Se elige el mecanismo que falla a la vista: un prefijo en lo que piden las páginas y `datina.js` (si falta uno, la página da 404 y el armado frena) y no una etiqueta `base`, que manda en silencio cada `href="#..."` armado por el código a la portada en castellano. Se enlaza siempre a `en/` con la barra final: `/en` sin barra da 404 en los servidores de las pruebas y no se sabe qué hace Cloudflare (se mira en la vista previa del PR).
- **Lo que 03 lee de `datina.js`** con expresiones regulares (cada parte con su `parte("...")` y cada parte con su página), la única `fuerza()` que permite `prueba_escala.mjs` (las palabras en inglés pasan por ella) y los textos que busca `prueba_fallas.mjs`.
- **Lo que va por id de página**: las imágenes al compartir, `PAGINA_INFO`, `INDEXADAS` y los Dataset. Las páginas en inglés llevan su propia clave y no repiten ningún Dataset.
- **`texto_en_html.mjs`**: compara lo de los artículos por idioma y no escribe tarjetas en castellano en `en/index.html`.
- **El inglés viejo**: la huella del castellano se toma antes de completar los `{{ruta}}`. Si no, cada actualización de datos marcaría todo como viejo.
- **Los períodos**: 03 y `datina.js` los escriben en inglés igual. Una prueba controla que en `/en/` no quede ningún mes en castellano ni "trimestre". Si en lugar de leerlos de vuelta se cambia 02, va en su propio commit, con `correr_02_con_fecha.py` y el resumen comparado.
- **Las pruebas de enlaces** resuelven todo contra `sitio/`: darían por buenos enlaces que en `/en/` están rotos. Tienen que resolver contra la carpeta de cada página.
- **El botón con las banderas** es un cambio visual: va con capturas en 390 y 1440 y `prueba_320.mjs` antes de unirse (aunque con el interruptor apagado no se vea).

Antes del PR: lo de "Plantilla, constructor, CSS o JS" y "Página o herramienta nueva" de `.claude/rules/pruebas.md`, dos armados seguidos con los mismos archivos, `/en/trabajo` sin ningún pedido fallido y el agente `editor-ingles` sobre los textos de verdad. Los dos arreglos del castellano que encontró el editor van en commits aparte y no frenan la etapa.

## Etapa 2: las secciones (desde el 29 de noviembre de 2026)

Rama `claude/ingles-etapa2`, de a un grupo por PR, en el orden del menú: Personas y bienestar (Población, Migraciones, Salud, Educación y Pobreza y hogares), Trabajo y economía, Estado y sociedad, Territorio y recursos. El Diagnóstico educativo, que es una herramienta, va al final del grupo y se pregunta antes.

**Población, la sección piloto (29 de noviembre de 2026)**: `sitio/en/poblacion` entera en inglés: ocho fichas, "Para entender los datos", "En cifras" con y sin provincia, la comparación con la OCDE de la natalidad y "Ver tabla" con los encabezados en inglés.

**Cómo se pasa una sección** (lo que aprendió el piloto):

1. `python scripts/ingles.py --pagina <página>` (con el sitio armado) da en JSON lo que le falta: las fichas, los textos de la página fuera de las fichas con su huella, "Para entender los datos" con sus huellas y las claves de cada ficha con su castellano.
2. En `scripts/en/textos.json`:
   - la página en `"paginas"`: título, descripción, fichas, las partes del resumen con períodos, la lista `"js"` y los textos;
   - las fichas en `"fichas"`;
   - el explicador en `"explicadores"`.
3. En la parte castellana (`scripts/partes/<página>.js`), los rótulos, los cuadros y los textos que escribe un dibujo pasan a `const L = TXP.<página> = {...}`, sin cambiar el castellano. En inglés, `scripts/en/partes/<página>.js` da lo mismo con `EN.textos`, junto con las interpretaciones del núcleo (`EN.anotar("TX")`) y las notas de la parte (`EN.notas`).
4. En `scripts/en/comun.js`, lo que leen varias páginas: las cifras destacadas (`CLAVE`), las tarjetas extra de "En cifras" (`EXTRA`), los indicadores por provincia (`INDP`) y los títulos de los minigráficos (`SERIE_CIFRA`). Cada una se suma a `"js_comun"`.
5. Después, `python scripts/ingles.py --anotar`, y armar. El armado dice qué falta:
   - las columnas y los valores de las tablas;
   - un rótulo de la interfaz en `"ui"`;
   - la OCDE en `"ocde"`.
6. Para terminar, `node scripts/prueba_ingles_paginas.mjs <página>`, capturas de algunas fichas en 1440 y 390 píxeles, y el editor.

**Lo que se sumó al mecanismo con el piloto**:

- `ingles.py` reconoce las pestañas de una ficha (`tab.1`, `tab.2`...) y los enlaces de descarga de cada pestaña.
- **`EXTRA`** (las tarjetas "x-" de "En cifras") tiene su gancho para el inglés y su control: `pintarCifras` frena si una tarjeta de la página no tiene inglés.
- **Las pesas y la dispersión** pasan los nombres de los lugares al inglés, como las barras: CABA salía como "CABA". En el celular, las pesas usan el nombre corto ("Buenos Aires Prov."). El cuadro de las pesas ("Sin cambio", "Bajó", "País") pasa por `tr()`.
- **`EN.fuerza`** da la palabra en inglés de la misma escala de `fuerza()`, que sigue siendo una sola.
- **El control de TX** mira solo los párrafos con texto en TX: los que escribe solo un dibujo pasan por los textos de su parte.
- **Una medida de `INDP` que lleva el año del dato** (`k:ADO_ULT`) se anota con el nombre de su constante, así su huella no cambia cada año.
- **La prueba en Chrome** también busca las palabras de fuerza en castellano y acepta "de facto" y "de jure".
- **La prueba en Chrome elige CABA** (`?prov=02`) y no Buenos Aires: un nombre que no pasa por `EN.nom` queda "CABA" y lo marca el control. Así se vio el título de la pirámide.
- **En 390 píxeles se miran también las vistas que no se abren solas** (los botones, las pestañas y la OCDE): los ejes en miles van "600K" y "1.2M", como "600 mil".
- **Visto en el castellano, no lo trae el inglés**: en 390 píxeles, la vista "En chicos" de los chicos de 5 a 14 años corta la cifra de la provincia de Buenos Aires ("−1.037.595") contra el borde derecho.

**Migraciones (29 de noviembre de 2026)**: `sitio/en/migraciones` entera en inglés, con sus siete fichas, sus dos mapas por departamento, "En cifras" con y sin provincia y "Para entender los datos". Lo que se sumó:

- **Países y nacionalidades en diccionarios separados**: los países van en `"valores"` y las nacionalidades en `"nacionalidades"` (nuevo), porque "China" es un país en una tabla y una nacionalidad en otra. `EN.celda` y el control de tablas de `ingles.py` usan `"nacionalidades"` para la columna `nacionalidad`. En una oración, `EN.art` pone el artículo ("the United States").
- **Las interpretaciones del núcleo que están en `LEAD`** se reemplazan con `EN.anotar("LEAD")`: TX las toma de ahí, así que no hace falta repetirlas en TX. La página las anota como `"LEAD.<clave>"` en `"js"`.
- **El mapa por departamento** (`mapaDep`) y las barras apiladas (`apiladasH`) pasan los nombres de las provincias al inglés, y su aviso, su nombre para lectores de pantalla y "sin dato" van por `tr()`. En el celular, las barras apiladas usan el nombre corto.
- **`depsTop`** (los tres departamentos más altos) tiene su copia en inglés en la parte, y su huella en `"nucleo"`.
- **La prueba en Chrome** acepta los nombres de los 527 departamentos y los países que se escriben igual en los dos idiomas (los de `"valores"` con el mismo texto), y lee los ejes cortos ("50K", "1.2M").
- **El límite de la revisión de cada PR** (`pruebas.yml`) pasa de 30 a 45 minutos: cada página en inglés suma unos 2 minutos.
- Revisión del editor: `ingles/revision_editor_7.md`. **Las Malvinas son *Malvinas Islands*** (decisión del autor del 29 de noviembre de 2026, entre esa forma y "Falkland Islands (Malvinas)", la de la lista de las Naciones Unidas). `prueba_ingles.py` frena un texto en inglés que diga "Falkland".

**Salud (29 de noviembre de 2026)**: `sitio/en/salud` entera en inglés: sus quince fichas, con las cuatro de suicidio y muertes violentas, "En cifras" con y sin provincia, "Para entender los datos", la comparación con la OCDE del suicidio, los homicidios y las muertes viales, y las líneas de ayuda argentinas, con los mismos números y la aclaración de que atienden en castellano (decisión del autor). Las fichas de suicidio siguen las reglas del castellano: título descriptivo, sin ranking ni cifra destacada. Lo que se sumó:

- **Los períodos de dos años o dos temporadas** ("2012 a 2014", "2022/23 a 2025/26") pasan a "2012 through 2014" en `periodo()` y en `EN.per`.
- **El mapa de provincias** (`mapaProv`, el de suicidio) pasa los nombres al inglés, y su nombre para lectores de pantalla, "sin dato" y el error van por `tr()`. El rótulo del cuadrado de CABA dice "BA City": "Buenos Aires City" tapaba Entre Ríos en 390 píxeles.
- **El selector de causas de muerte** usa `tr()` y los grupos de `"valores"`, y **el de las temporadas del dengue**, `dgJuntas()` (en inglés, `EN.f.dgJuntas`). `ingles.py` reconoce el rótulo de un selector que tiene id (`dg-elige`).
- **Tres funciones del núcleo con su huella** (`NUCLEO_FUNCIONES`): `textoCenso` (el texto del censo sin cobertura, que en inglés es `TX.cobertura`), `CM_FRASE` (las causas de muerte en una oración, en inglés `EN.cmFrase` de `comun.js`) y `dgJuntas`.
- **El nombre de una columna por ficha** (`"columnas_ficha"` de `textos.json`, que lee `EN.col(c, ficha)` en "Ver tabla"): "casos" es "Cases" en todo el sitio y "Responses" en la rotación de Trabajo, "edad" es "Age" y en la pirámide de Población "Age (start of five-year group)", y en Salud la tasa de las causas de los bebés es cada 1.000 nacidos vivos y la de suicidio, cada 100.000 habitantes de 5 años y más. `ingles.py` sigue pidiendo el nombre de todo el sitio para cada columna.
- **La prueba en Chrome** toma como espacio común el que no corta de `sinViuda()` (al final de un párrafo, "Tierra del Fuego" no se reconocía) y acepta "Centro de Asistencia al Suicida" y "Médicos activos en Argentina", que van con su traducción al lado.
- **Suicidio en "Male" y "Female"** (cuenta desde los 5 años): la parte castellana suma `varonesSui` y `mujeresSui`, con el mismo castellano.
- Revisión del editor: `ingles/revision_editor_8.md`, con lo que vio del castellano (el eje del dengue de la temporada que recién empieza, la temporada 2025/26 contra la semana 39 de 2026, la terapia intensiva más baja que comparten siete jurisdicciones y la comparación de la OCDE en suicidio).

**Educación (30 de noviembre de 2026)**: `sitio/en/educacion` entera en inglés: sus nueve fichas, "En cifras", "Para entender los datos" y el bloque "Programas con evaluación oficial", con sus tres programas (los nombres quedan en castellano y los enlaces dicen "in Spanish"). Lo que se sumó:

- **El aviso de quiebre de serie** (`p.aviso-serie`, en f-escolarizacion) es una pieza más de la ficha en `ingles.py` ("aviso").
- **Los departamentos quedan como son**: `departamento` está entre los nombres propios del control de tablas y de `EN.celda`, como las provincias.
- **Los sí y no de "Ver tabla"** dicen "Yes" y "No" en inglés (en castellano siguen saliendo "true" y "false": anotado para el autor).
- **La aclaración de Aprender en Neuquén** sale de `"distorsiones"`, con su huella.
- **La dispersión de escuelas privadas** pasa a su rótulo si el gráfico es angosto: en inglés, "Comuna 13 (BA City)".
- **"Evolución" es "Over time"** en todas las secciones.
- La prueba en Chrome acepta los nombres de los tres programas y la sigla PISA.
- Revisión del editor: `ingles/revision_editor_9.md`, con lo que vio del castellano.

**Pobreza y hogares (30 de noviembre de 2026)**: `sitio/en/pobreza` entera en inglés: sus diez fichas, "En cifras", "Para entender los datos" y la comparación con la OCDE (la pobreza relativa). Con eso queda completo el grupo Personas y bienestar, salvo el Diagnóstico educativo, que se pregunta antes. Lo que se sumó:

- **El botón al consultor de pobreza** (`p.ir-consultas`) es una pieza más de la ficha en `ingles.py` ("consultar"). Lleva al consultor castellano y dice "(in Spanish)".
- **Las regiones de la EPH**: en las barras y las tablas, `EN.nom` ("Northeast", "Pampas"), y dentro de una oración, con su artículo, `EN.reg` ("the Northeast", "the Pampas region"), que también usa la cifra destacada en `comun.js`. "Partidos del GBA", como lo escribe la tabla de ingresos, también es "Greater Buenos Aires suburbs".
- **"Ver tabla"**: los semestres ("1S2026") salen como los cortos de la portada ("Jan.–June 2026"), la columna `clave` es un código y queda como está, `aglomerados` es una lista de lugares, y un `nombre` que está en "valores" no es un lugar (las asignaciones familiares de la AUH). Las mismas reglas en `EN.celda` y en el control de tablas de `ingles.py`.
- **El semestre corto de los minigráficos de "En cifras"** (`semCorto` en `datina.js`) sale en inglés ("Jan.–June 2026"): decía "1.er sem. 2026".
- **El texto del censo** de cada vista pasa por `TXP.pobreza` (`censo`), y en la parte castellana sigue siendo `textoCenso`.
- **La línea de los 31 aglomerados** en el cuadro de las barras dice "31 urban areas" (`paisLab`): en castellano sigue diciendo "País" (anotado para el autor).
- **El nombre de un mapa de provincias para los lectores de pantalla**, en inglés, conserva las mayúsculas de las siglas ("AUH"). En castellano no cambia.
- **El nombre de una vista en el texto de "Cantidad" va entre comillas** ("the “Per 1,000” view"), también en Trabajo.
- La prueba en Chrome acepta los códigos de la columna `clave`, "Mbps" y los tres programas que no publican datos por provincia (Volver al Trabajo, Acompañamiento Social y Prestación Alimentar), que van con su explicación al lado.
- Revisión del editor: `ingles/revision_editor_10.md`, con lo que vio del castellano.

**Precios y actividad, Economía (30 de noviembre de 2026)**: el primer tema del grupo Trabajo y economía (Trabajo ya estaba). `sitio/en/economia` entera en inglés: catorce fichas, "En cifras", "Para entender los datos", las dos calculadoras (actualizar un monto y tu inflación), el detalle del IPC por región y las 49 variables del BCRA con sus vistas. Lo que se sumó:

- **Las calculadoras y el detalle del IPC** se dibujan en `datina.js` (`calcInflacion`, `calcInflacionPersonal` e `ipcDetalle`), pero sus textos están en `TXP.economia`, la parte de la página, como los de los gráficos.
- **Las variables del BCRA**: sus nombres, grupos y unidades van en "valores" (el selector se arma en `datina.js`, en todas las páginas, con `EN.val`). Los textos de cada vista (`bcrTxt`) y los formatos de los montos (un "billón" castellano es un "trillion") pasan a `TXP.economia`. La tabla de "Ver tabla" arma sus encabezados con el nombre de la variable: en inglés los marca `EN.colYa`, las columnas que ya vienen en inglés.
- **El conmutador del BCRA** lleva más atributos que el nombre (`data-vistas`, el estado de los botones, que la parte rehace en inglés): la pieza "conmutador" de `ingles.py` los acepta.
- **"periodos_no" acepta comodines**: las unidades de las variables del BCRA ("índice, 2 de febrero de 2002 = 1") no son períodos (`externo.bcra.variables.*.u`).
- **El mes corto de los minigráficos** (`mesCorto` en `datina.js`) sale en inglés como en los diarios de Estados Unidos ("Oct. 2026", "June 2026").
- **Un error viejo del gráfico del BCRA, arreglado en los dos idiomas**: con el efectivo en los bancos (montos de 1984 que redondean a cero, en escala logarítmica) el gráfico no se dibujaba. Ahora empieza en el primer mes con un valor mayor que cero.
- La prueba en Chrome no toma como nombres de lugar las letras sueltas de "valores" (los códigos de los sectores), que borraban la letra de "By" o "Do".
- Revisión del editor: `ingles/revision_editor_11.md`, con lo que vio del castellano.

**Sector privado, Construcción, Cuentas públicas, Sector externo y Turismo (30 de noviembre y 1 de diciembre de 2026)**: con ellos queda en inglés el grupo Trabajo y economía entero. Cada página con sus fichas, "En cifras" y "Para entender los datos", y el castellano igual en todas las vistas, con y sin provincia elegida (los textos de los gráficos de cada parte pasaron a `TXP.<página>`). Lo que se sumó:

- **Construcción**: la parte suma una interpretación a `LEAD` después del momento del inglés (el empleo en la construcción), así que la parte en inglés la reemplaza con `Object.assign(LEAD, …)` en el momento de la parte.
- **Cuentas públicas**: el año de una ficha con jurisdicciones que todavía no lo publicaron ("2025 (La Pampa, 2024)") es un período más, en `periodo()` y en `EN.per`, y la prueba del inglés lo controla con CABA y Buenos Aires. El minigráfico de la deuda rotula los trimestres "Q2 2026".
- **Sector externo**:
  - Unos 160 países y territorios del INDEC y 56 complejos exportadores van en "valores".
  - Las claves de los países ("codigo", "destino" y "origen": "BR", "brasil") quedan como están, y en inglés "Ver tabla" no muestra la clave cuando la tabla trae el nombre al lado (`tablaDatos`). "codigo" queda como está en todas las tablas (salvo un código con inglés en "valores", como las categorías del IPC: "Regulados"). "destino" y "origen", solo cuando la tabla trae al lado "destino_nombre" u "origen_nombre" (`_CLAVE_CON_NOMBRE` en `ingles.py`): en otra tabla, como las de las mudanzas o los presidentes, sus valores pasan por el control del armado y por "valores", y sus encabezados son "Destination" y "Origin" (1 de diciembre de 2026).
  - Los rótulos de los rubros se leen al dibujar, y las opciones del selector de países se escriben después de la parte y de su inglés, con `DATINA_DESPUES` (un paso nuevo de `parte()` en `datina.js`): así salen en el idioma de la página y están antes de que se lea la vista de la dirección (`?vista=sq-a:AO`).
  - Dos botones con la misma clave y distinto texto en una ficha (las dos pestañas de las reservas) llevan "m.serie" y "m.serie#2".
  - Un rótulo de selector que en inglés dice otra cosa que la misma palabra en la interfaz va con la pieza adelante en "ui": "selector:País" es *Country*, y "País", el rótulo del país en los gráficos, *Argentina*.
- **Turismo**: las regiones de la Encuesta de Ocupación Hotelera llevan artículo dentro de una oración ("the North").
- **Términos de esta ronda** (regla 6): *overall balance*, *own-source revenue*, *gross receipts tax*, *positions*, *non-automatic transfers* (la prueba frena *discretionary transfers*), *US$474,198 million*, *From X through Y, the highest…*.
- Revisiones del editor: `ingles/revision_editor_12.md` (Sector privado), `13` (Construcción), `14` (Cuentas públicas), `15` (Sector externo) y `16` (Turismo), cada una con lo que vio del castellano.

**Estado y sociedad: Seguridad, Justicia e Instituciones políticas (1 de diciembre de 2026, rama `claude/ingles-etapa3`)**: sale de la rama del #200 y su PR se abre cuando el #200 esté unido. Las tres páginas en inglés, con sus fichas, "En cifras" y "Para entender los datos", y el castellano igual en todas las vistas (comparado con `scripts/herramientas_ingles/foto_textos.mjs` antes y después de pasar sus textos a `TXP.<página>`). Lo que se sumó con Instituciones políticas:

- **Decisiones del autor del 1 de diciembre de 2026**: las 29 leyes y proyectos clave van enteros en inglés (nombre, qué cambia y cómo terminó), en "leyes" de `textos.json`, con la huella de su castellano (`EN.ley`; `ingles.py` frena si falta una y avisa si cambió). Los espacios genéricos van en inglés (*Peronism*, *UCR and allies*, *Left*, *Provincial parties*, *Other parties*) y PRO, Cambiemos y Juntos por el Cambio y La Libertad Avanza quedan con su nombre. Los nombres de personas, partidos, bloques y lugares de nacimiento quedan como están.
- **"tal_cual" de `textos.json`**: las columnas con nombres propios de cada ficha, que "Ver tabla" deja como están (salvo un valor con su inglés en "valores", como "Militar" o "Independiente"). Vale también para las pestañas con tabla propia de la ficha ("f-votaciones-espacios") y se anota por el nombre viejo de la pestaña cuando lo tiene ("f-apoyo"). La prueba en Chrome toma esos nombres, los candidatos, las fuerzas y las listas de las elecciones del resumen, y los apellidos e iniciales de los presidentes como nombres propios.
- **Tramos de años y listas** en "Ver tabla": "1993 a 2001 y desde 2023" es "1993–2001, since 2023" (`EN.tramos`), y las columnas `espacios` y `provincias` son listas que se separan con los nombres que llevan "y" adentro (`EN.sepY`). Las mismas reglas en `ingles.py` (`_TRAMOS`, `_sep_y`), y `prueba_ingles.py` controla que los dos separen igual.
- **Un valor que el código ya puso en inglés** (las tablas propias de legisladores y votaciones arman los espacios, las leyes y los votos con `L.*`) pasa como está en `EN.celda`.
- **Piezas dentro de otra pieza** (los enlaces de descarga de la nota de legisladores) van con la de afuera, que se traduce entera. Dos piezas nuevas: el enlace a Elecciones por mesa (`mesas`, que dice "in Spanish") y una leyenda fija escrita en la plantilla (`leyenda`).
- **Las asignaciones sueltas de `TX` en `datina.js`** (`TX["anioscong"] = …`, `TX["presupuesto"] = …`) tienen huella como las demás entradas: van en "js" de la página.
- **"votos positivos"** se dice *votes cast for candidates* en el texto corrido, y el explicador define *affirmative (positive) votes*. "Período legislativo" es *legislative period* y *term* queda para el mandato.
- **"periodos_no"** suma los desenlaces de las leyes (`votaciones.leyes.*.desenlace`), que tienen meses y no son períodos.
- Revisiones del editor: `ingles/revision_editor_17.md` (Seguridad), `18` (Justicia) y `19` (Instituciones políticas), cada una con lo que vio del castellano.

**Territorio y recursos: Movilidad, Energía, Petróleo y gas y Naturaleza (8 y 9 de diciembre de 2026, rama `claude/ingles-etapa4`)**: con ellas quedan en inglés los cuatro grupos de temas. Cada página con sus fichas, "En cifras" y "Para entender los datos", y el castellano igual en todas las vistas, con y sin provincia elegida (comparado con `scripts/herramientas_ingles/foto_textos.mjs` antes y después de pasar los textos de cada parte a `TXP.<página>`). Lo que se sumó:

- **Movilidad**: lo que va del año dice "From January through May 2026" ("since" queda para lo que empieza y sigue), y los tramos de años, "through".
- **Energía**: la factura de luz dice qué paga cada casa y de qué es el porcentaje, y la cifra destacada, qué son Edenor y Edesur. INDEC y CAMMESA van con lo que son la primera vez. En el celular, la electricidad de CABA y la provincia juntas dice "BA City and Prov." (`CORTO` de `nucleo.js`), que se cortaba.
- **Petróleo y gas**: las cuencas llevan su nombre ("Neuquén Basin") para no confundirlas con la provincia, la bajada explica Vaca Muerta, y "the 15 top-producing areas" no se confunde con las empresas. Los nombres de las áreas, las empresas y los pozos quedan como vienen (`"tal_cual"`), también en la vista del mapa de pozos, y "Ver tabla" de una ficha con vistas usa el nombre viejo de la vista (`vistaDe`) para `"columnas_ficha"` y `"tal_cual"`. `ingles.py` lee la opción sin valor de un selector ("o.vacia").
- **Naturaleza**:
  - **Los lugares de la Antártida** (decisión del autor del 9 de diciembre de 2026): el nombre argentino primero, con la palabra genérica en inglés, y el internacional entre paréntesis la primera vez ("25 de Mayo Island (King George Island)", "Esperanza Bay (Hope Bay)", "Orcadas del Sur Islands (South Orkney Islands)"). Las Georgias son "South Georgia and South Sandwich Islands" y el Sector Antártico Argentino, "Argentine Antarctic Sector". Donde el nombre argentino y el internacional son el mismo ("South Shetland Islands", "Antarctic Peninsula", "Weddell Sea") va uno solo. Los lugares de las bases (`antartida_bases`) van así en "valores", y los nombres de las bases, de las cumbres y de las áreas protegidas quedan como son.
  - **`prueba_ingles.py`** frena "tonnes" (va "metric tons"), un nombre internacional de esos lugares sin el argentino delante ("King George Island", "Deception Island", "Seymour Island", "Half Moon Island", "South Orkney Islands", "Hope Bay", "Marguerite Bay", "Paradise Harbor" fuera de un paréntesis) y "South Georgia" sin "and South Sandwich Islands".
  - **Las pestañas con nombre** (`pt-evolucion`, `pt-mapa`, `pt-lista` de f-parques) son una pieza más de la ficha en `ingles.py` ("pt.lista"), y la tabla de las áreas de Parques Nacionales (`tablaAreas` en `datina.js`) pasa sus encabezados por `tr()` y la categoría y el lugar por "valores".
  - **Los nombres de las áreas, las especies y los países** que dibujan las barras y los mapas pasan por `L.area`, `L.v` y `L.prov` de `TXP.naturaleza` (en castellano, el mismo texto), y las comparaciones siguen con los valores castellanos de las tablas ("Todo el año", "Sin reclamar", "Chile", "Reino Unido").
  - **Un período de dos años sueltos** ("2025 y 2026", las visitas a cada parque) es "2025 and 2026" en `periodo()` y en `EN.per`. "naturaleza.ytd_frase" va en "periodos_no": la parte en inglés la lee con su propia regla.
  - **Los países dentro de una oración** llevan su artículo con `EN.art` ("the United States", "the United Arab Emirates"), también en los cuadros de los mapas y en la cifra destacada.
  - **La leyenda del mapa de la soja por departamento** pasa por `L.ejeMapa` (en castellano, `ejeMil`, "2 mil"; en inglés, "2K"): con `ejeMil` el inglés mostraba los cortes sin redondear.
  - **El límite de la revisión de cada PR** (`pruebas.yml`) pasa de 75 a 100 minutos: con dieciséis páginas en inglés tardó 63, y estas cuatro suman unos 15.
  - **La prueba en Chrome** toma también los nombres de la lista de áreas de Parques Nacionales (`parques_nacionales_lista`, que la ficha no ofrece en el pie) y acepta "Parque Nacional del Sud", que va con su traducción al lado.
  - **Términos de esta ronda** (regla 6): *metric tons*, *landed* (la pesca desembarcada), *season* (la campaña agrícola y la temporada antártica), *first- and second-crop soybeans*, *Antarctic Specially Protected/Managed Area*, *consultative party*, *ice shelf*, *sea ice extent*, *temperature anomaly*.
- Revisión del editor: `ingles/revision_editor_20.md` (Movilidad, Energía y Petróleo y gas) y `21` (Naturaleza), con lo que vio del castellano.

## Etapa 5: Datos destacados y las 24 provincias (desde el 10 de diciembre de 2026)

El autor pidió seguir con "la etapa 5" cuando se uniera el PR #219. Los PR del inglés se numeraron por grupo de temas (etapas 2, 3 y 4), así que la etapa 5 de los PR es lo que sigue del alcance que decidió el autor: Datos destacados y las 24 provincias (el punto 3 del "Orden propuesto"). Los artículos y las herramientas (puntos 4 y 5) siguen para después. Dos PR, uno por vez: Datos destacados primero, que es chico y ya estaba en `HTML_ES`, y después las provincias.

**Datos destacados (10 de diciembre de 2026, rama `claude/ingles-etapa5`)**: `sitio/en/datos-destacados` entera en inglés: los cuatro grupos, sus 158 celdas con la cifra, su texto y su minigráfico, y los enlaces de todas las páginas en inglés a "Key figures" llevan ahora a la página en inglés. Lo que se sumó:

- **Las preguntas de las fichas fuera de su página**: `_resto` de `ingles.py` busca el inglés de un texto también entre los `h2` de las fichas, por la huella del castellano. Si el castellano de una pregunta cambia, la ficha y Datos destacados avisan juntas.
- **Los botones de los grupos** llevan un nombre corto en inglés por su `data-g` (`"grupos"` de la página en `textos.json`: People, Work, State, Land) y no por su texto: "Trabajo" es ahí el grupo Trabajo y economía y en el menú la sección Trabajo ("Jobs").
- **`FECHA_DD`** (la fecha que se suma al texto de cuatro cifras) pasa al inglés con `enIngles("FECHA_DD", ...)`, y sus entradas están en `"js_comun"`. Los nombres de los minigráficos para lectores de pantalla, con `EN.f.ddSerie` y `EN.f.ddProv`, y las provincias de sus rótulos, con `EN.nom`.
- **Tres arreglos que se vieron con la página en inglés**:
  - la cifra en millones se cortaba ("US$21,198 mil" y "lion" en la línea de abajo): la expresión que separa la cifra de su texto probaba " mil" antes que " million";
  - en inglés cada función de `SERIE_CIFRA` va envuelta para cambiar su título, y Datos destacados buscaba en su código qué tablas bajar: ahora la envoltura guarda la original (`.orig`), y las reservas y el riesgo país vuelven a tener su minigráfico;
  - el minigráfico de los meses de la electricidad decía "ene" y "dic" también en inglés ("Jan." y "Dec.", con `EN.f.mesCorto`).
- **La prueba en Chrome** abre cada grupo de Datos destacados: lee sus textos y el nombre de cada minigráfico, y compara la cifra de cada celda y cuántos minigráficos se dibujan. El texto de la celda y los rótulos de los minigráficos no se comparan por cifras: dicen lo mismo con otras ("doce meses" y "12 months", "2.º sem." y "July–Dec.").
- Revisión del editor: `ingles/revision_editor_22.md`, con lo que vio del castellano.

**Las 24 provincias (10 de diciembre de 2026, rama `claude/ingles-etapa5-provincias`)**: `sitio/en/provincia` y las 24 páginas fijas (`sitio/en/provincia-chaco`...) enteras en inglés: las tarjetas por tema, Dónde se destaca, Comparar con otra provincia, Cómo cambió su puesto, los censos 2010 y 2022, las escuelas y los hospitales (el mapa, el buscador, la ficha de cada punto y la tabla por departamento), la historia de cada provincia y el pie (el CSV del perfil y la cita). Con esto queda completo el alcance que decidió el autor: los temas, las 24 provincias y Datos destacados. Lo que se sumó:

- **Las 24 copias salen de la entrada de `"provincia"`** en `textos.json` (`_provincias` de `ingles.py`): cada una toma el nombre de su título castellano ("Chaco en números") y arma su título y su descripción con `titulo_prov` y `descripcion_prov`. 03 deja las 25 páginas en `HTML_ES`.
- **Los textos del perfil** que escribe el código pasaron a `TP = textosDe("provincia", {...})` en `scripts/partes/provincia.js`, y su inglés está en `scripts/en/partes/provincia.js` con las mismas claves. Los temas (`PERFIL_GRUPOS`) y la capital (`CAP_P`) siguen escritos en castellano arriba, porque 03 los lee de ese archivo: el inglés los cambia por su clave. El castellano quedó igual en nueve vistas (con y sin provincia, con `?con=` y en 390 píxeles), comparadas antes y después con el texto, los nombres para lectores de pantalla, el CSV y la cita.
- **Lo que llega en castellano en las tablas** (los indicadores y las unidades de "Cómo cambió su puesto" y de los censos, y el nivel de los hospitales) pasa por `"valores"`. `_valores_perfil` de `ingles.py` frena el armado si uno no tiene inglés. La búsqueda de "terapia intensiva" sigue mirando el castellano de la fuente.
- **La historia de cada provincia** va en `"historia"` de `textos.json`: cada párrafo por la huella de su castellano (112 párrafos). Si el castellano de un párrafo cambia, el armado frena. Los títulos de las fuentes quedan en su idioma.
- **Lo que 03 escribe con un número o un nombre** (la línea de habitantes, "Chaco en números", "¿De dónde viene…?", "fundada en", la población de la ficha de datos) se pasa con una expresión exacta para cada forma (`_forma_prov`). Una forma nueva frena el armado, porque el número cambia de formato ("3.065.991" es "3,065,991"). "X en números" solo se traduce con el nombre de una de las 24 jurisdicciones (el lema del sitio también termina así).
- **Los enlaces a las páginas por indicador** (`pobreza-en-chaco`, `salarios-en-chaco`, la línea `prov-ind`) no van en inglés: esas páginas no son parte del alcance. Si falta la línea en una copia, el armado frena.
- **Arreglos que se vieron con el perfil en inglés**:
  - Leaflet se pedía con una dirección relativa (`data-leaflet`), que `_a_la_raiz` no corregía;
  - el selector de provincia decía "Todo el país" y "CABA";
  - la cita y el CSV del perfil armaban su dirección sin `en/`, y ahora la resuelven desde la página;
  - `texto_en_html.mjs` escribía los enlaces de las secciones de la provincia sin `enlaceIdioma`.
- **Las pruebas**:
  - `prueba_ingles.py` frena sin el inglés de un indicador de las tablas del perfil, sin un párrafo de la historia, con una línea de habitantes de forma nueva y en una copia sin la línea de las páginas por indicador.
  - `prueba_ingles_paginas.mjs` recorre `provincia` y tres copias (CABA, Tierra del Fuego y Chaco). En cada una:
    - compara con otra jurisdicción;
    - prueba cada capa, nivel y fondo del mapa;
    - busca, abre la ficha de un resultado y prueba una búsqueda sin resultados.

    Compara las cifras de las tarjetas, de los censos y de las escuelas y los hospitales. Los puestos no se comparan, porque en inglés van con letras ("third"). Los párrafos de la historia no pasan por las palabras castellanas, porque nombran en castellano lugares y personas.
- Revisión del editor: `ingles/revision_editor_23.md`, con lo que queda para el autor (tres nombres de Tierra del Fuego y siete cosas del castellano).

**Deportes (28 de diciembre de 2026, rama `claude/ingles-deportes`)**: `sitio/en/deportes` entera en inglés, con sus 19 fichas, el historial entre dos clubes y los paneles de cada fila. El castellano quedó igual en todas las vistas, en 1440 y 390 píxeles. Lo que se sumó:

- **Las piezas del historial entre clubes** (`hc-grupo`, `hc-rotulo`, `hc-desde`, `hc-club`, `hc-cambiar` y `hc-vs` en `piezas()` de `ingles.py`): los dos selectores, "VS" y el botón de cambiar de lado. Los nombres de los clubes no forman parte de la huella (`_NOMBRES_HC`): un club nuevo no pide inglés nuevo.
- **Formas de período nuevas** en `ingles.py` y en `EN.per`: "el 12 de diciembre de 2026", "del 5 al 12 de diciembre de 2026" y las que cruzan de mes o de año. Las fechas de las tablas ("23/10/2026") son "Oct. 23, 2026" en "Ver tabla".
- **Una fuente con su fecha** (el medio, el día y su dirección entre paréntesis, en las marcas de las deportistas) se traduce por partes (`_compuesta` en `ingles.py` y `EN.compuesta` en `nucleo.js`).
- **`"tablas_mas"`** de una página en `textos.json`: las tablas que la página muestra y ninguna ficha ofrece en su pie, con las columnas que se ven. Sus valores tienen que tener inglés como los demás.
- **Una celda con su propia regla** (`CELDA_PROPIA` en la parte en inglés): la prueba "Individual" es *Singles* en tenis y *Individual* en los demás deportes.
- **Los torneos y las fases**: Apertura y Clausura no se traducen ("the 2026 Clausura tournament"), la fase regular es *group stage*, las zonas son *Group A* y *Group B* y "clásicos" es *classic rivalries*. La Primera División es *first division* en las preguntas y las interpretaciones, y "Argentina's top division (Primera División)" en la descripción de cada ficha.
- **La prueba en Chrome** aprieta "Ver todos" y abre el panel de cada fila en cada vista (`PANELES`), y toma los nombres de personas y de clubes uno por uno de las tablas.
- **Los capítulos**: la prueba en Chrome no abría los capítulos de las páginas largas y solo leía las fichas del primero. En Deportes ya los abre. Falta lo mismo en las demás páginas con capítulos (Población, Salud, Precios y actividad, Construcción y vivienda, Sector externo, Instituciones políticas, Movilidad, Energía, Petróleo y gas y Naturaleza). `foto_textos.mjs` tiene el mismo límite.
- El agente `editor-ingles` revisó los textos: marcó 31 puntos.

**Diagnóstico educativo, Departamentos y Ordenar las 24 (29 de diciembre de 2026, rama `claude/ingles-diagnostico`)**: `sitio/en/diagnostico`, `sitio/en/departamentos` y `sitio/en/indice` enteras en inglés. Los textos que escribe el código de cada una pasaron juntos a `textosDe("<página>", ...)` en su parte, y el castellano dice lo mismo en los 168 estados comparados. Lo que se sumó:

- **Las piezas de una herramienta** en `piezas()` de `ingles.py`: el texto escrito en la plantilla (`lead`), el rótulo de sus controles (`campo`), el desplegable de los límites (`limites`), "Ver todo el mapa" (`alejar`) y el nombre del grupo de los pesos (`pesos`). Las fichas "explorador" no dicen cada cuánto se actualizan, tampoco en castellano, y ya no se les pide.
- **La unidad de un indicador con su período** ("víctimas cada 100.000 habitantes, promedio 2023 a 2025", en `R.departamentos.meta`): la parte en inglés la separa en la medida, que sale de "valores", y el período, que pasa por `EN.per`. Lee los quince indicadores al cargar y una forma nueva frena el armado. Por eso está en `"periodos_no"`.
- **Los encabezados de "Ver tabla" de las tres fichas** van en `"columnas_ficha"`, con su unidad: las mismas columnas miden otra cosa en otras páginas ("salario", "hogares", "n").
- **Vocabulario**: sobreedad es *students over-age for 6th grade*, matrícula neta *net rate*, y departamento *department*, con *similar to a county* la primera vez.
- **La prueba en Chrome** recorre además cada tema del Diagnóstico con ocho grupos de provincias, los quince indicadores del mapa con tres departamentos elegidos y uno que no existe, y cinco repartos de pesos, y compara las cifras de cada estado con las del castellano.
- El agente `editor-ingles` revisó unos 308 textos y marcó 29 puntos (`docs/roadmap/ingles/revision_editor_24.md`).

**Curiosidades, Laboratorio y Corte Suprema (29 de diciembre de 2026, rama `claude/ingles-curiosidades`)**: `sitio/en/curiosidades`, `sitio/en/laboratorio` y `sitio/en/corte-suprema` enteras en inglés. Los textos que escribe el código pasaron juntos a `textosDe(...)`, sin cambios a la vista en castellano. Lo que se sumó:

- **Una parte para dos páginas**: los textos de la Corte van una sola vez, en `scripts/partes/corte.js` y `scripts/en/partes/corte.js`, para el Laboratorio y para su página. `"partes": ["corte"]` en `textos.json` guarda la huella de esa parte en cada una.
- **Una página sin parte castellana**: los textos del Laboratorio están en `datina.js` (`LAB_TX`), y su inglés, en `scripts/en/partes/laboratorio.js`, que la página pide por `"partes_en"`. `03_construir_sitio.py` guarda ahora también el Laboratorio y sus piezas en `HTML_ES`, de donde sale el inglés.
- **El mapa de los pozos**, que está en Petróleo y gas y en el Laboratorio, tiene su inglés en `comun.js` (`TXP:pozos`), uno solo para las dos.
- **Las búsquedas de Google**: los títulos y las noticias llegan en castellano y quedan así. La página en inglés lo dice, los marca con `lang="es"` y da las horas de la Argentina, aclarándolo. El aviso de que en la computadora no hay conexión también está en inglés.
- **"Cargando los datos" y "No se pudieron cargar los datos"** pasan por `tr()`: salían en castellano en todas las páginas en inglés mientras cargaba un gráfico o cuando fallaba.
- **La tarjeta de la Corte en la portada** ya no dice *In Spanish* (`_articulos_portada`).
- **El título al compartir de la Corte** va en `"social"` de `textos.json`, con la pregunta de la página: "The Supreme Court" solo se confunde con la de Estados Unidos.
- **Vocabulario**: acuerdo del Senado es *the Senate's consent*, jura *swearing-in*, juicio político *impeached and removed*, gobierno de facto *de facto government* (explicado la primera vez), y salida de molino *mill shipments*. Los partidos quedan con su nombre, y los de un solo presidente, con el de ese presidente al lado.
- **La prueba en Chrome** recorre además el cuadro de cada juez, cada presidente, cada año, cada jurisdicción y cientos de pozos, el juego con cinco respuestas en cada pregunta y las búsquedas en cinco estados (con títulos en castellano aceptados solo ahí), y compara las cifras con las del castellano.
- El agente `editor-ingles` revisó unos 212 textos y marcó 31 puntos (`docs/roadmap/ingles/revision_editor_25.md`).

**Cruces, Sobre nosotros, Usar los datos, Contacto y la 404 (29 de diciembre de 2026, rama `claude/ingles-datina`)**: `sitio/en/cruces`, `nosotros`, `usar-datos`, `contacto` y `404`, enteras en inglés. Los textos castellanos no cambian a la vista. Lo que se sumó:

- **Cruces**: sus textos pasaron juntos a `textosDe("cruces", ...)` en `datina.js`, y su inglés está en `scripts/en/partes/cruces.js`. Los 62 indicadores van por su clave, cada uno con su nombre y su unidad en castellano al lado del inglés. La página los compara todos al cargar: uno nuevo, o uno que cambió, frena el armado. `prueba_escala.mjs` sigue mirando la única `fuerza()`.
- **La matriz y la regresión** cortan los nombres (a 16 letras en el celular), y en inglés algunos quedaban iguales: los largos llevan un nombre corto (`ROTULOS`), y dos iguales frenan el armado. Un rótulo corto no puede decir otra cosa que su indicador: "Government support" es la ayuda que da un gobierno, no el apoyo que recibe.
- **"Ver tabla" de Cruces** usa los encabezados de Ordenar las 24: en `"columnas_ficha"`, el nombre de otra ficha quiere decir "las mismas que esa" (`_col_ficha` en `ingles.py` y `COL_DE` en `nucleo.js`).
- **Los créditos de las imágenes**, en Sobre nosotros (258 líneas): los nombres quedan como están y se traduce solo lo que 03 escribe en castellano (`_creditos` en `ingles.py`: autor desconocido, obra derivada, dominio público). Un autor o una licencia de forma nueva frena el armado.
- **El calendario del INDEC**, en Usar los datos: el nombre de cada informe está en `scripts/en/partes/usar-datos.js` y la pregunta de cada ficha la pone `ingles.py` desde `textos.json`. Un informe nuevo, o una ficha sin su pregunta, frena el armado. En la actualización automática solo queda viejo el inglés.
- **La 404**: Cloudflare Pages contesta una dirección que no existe con el `404.html` más cercano hacia arriba en las carpetas (su documentación, "Serving Pages"), así que `sitio/en/404.html` es la de todo lo que empieza con `/en/`, sin tocar la configuración ni `_headers`. Lleva `<base href="/en/">`, porque se ve en cualquier dirección. Como la castellana, no se indexa, no se comparte y no está en el sitemap ni en `llms.txt`: `prueba_metadatos.py` lo controla aparte. Su botón de idioma va a la portada castellana. Mirada en la vista previa de Cloudflare del PR #249 (29 de diciembre de 2026): contesta 404 con el texto en inglés, también en `/en/a/b/no-existe`. Ese día se arregló en los dos idiomas "Saltar al contenido", que sin JavaScript llevaba a la portada por la etiqueta `base`: apunta a `404#contenido`, y la prueba de páginas lo toca de verdad, con y sin JavaScript.
- **Los enlaces a "Report an error"** de cada ficha van a Contacto en inglés, con la pregunta de la ficha. Los formularios siguen apagados.
- **La licencia Creative Commons** lleva a su resumen en inglés (`deed.en`).
- **Vocabulario**: dispersión es *scatter plot*, fuera del cálculo *left out of the calculation*, participación electoral *turnout*, recursos propios *own-source revenue*, y escrutinio provisorio *provisional count*.
- **La prueba en Chrome** recorre además los 62 indicadores de Cruces en tres combinaciones, los logaritmos, lo que se deja afuera, los años de tres pares, el cuadro de las celdas de la matriz y la regresión con hasta cinco variables, los créditos línea por línea, todo el calendario y cada aviso del formulario de Contacto (con respuestas de ejemplo, sin mandar nada).
- Al comparar las cifras, en Cruces no cuentan "6° grado", "Q1" a "Q4" ni "in 12 months": un idioma las escribe con números y el otro con letras (`NO_CIFRAS`).
- El agente `editor-ingles` revisó unos 350 textos y marcó 31 puntos, y en una segunda vuelta, los rótulos cortos (`docs/roadmap/ingles/revision_editor_26.md`).

**La lista de Artículos, el Catálogo de datos y Consultas con IA (29 de diciembre de 2026, rama `claude/ingles-catalogo`)**: `sitio/en/articulos`, `catalogo` y `consulta-ia`, enteras en inglés. Los textos castellanos no cambian a la vista. Lo que se sumó:

- **`scripts/ingles_listas.py`**: el inglés de las dos listas que se arman solas en cada actualización.
  - **La respuesta de cada artículo** se toma del castellano ya escrito en `sitio/articulos.html` y pasa por una lista cerrada de formas (`_FORMAS`): las cifras son las mismas porque salen del mismo texto. Una forma nueva frena el armado. En la actualización automática, esa tarjeta sale sin respuesta y el resto del inglés se publica igual.
  - **El Catálogo** toma la pregunta, la descripción, la fuente y la nota de cada tabla de lo que su ficha ya tiene en inglés. Lo que no sale de una ficha está en `"catalogo"` y `"organismos"` de `textos.json`, por su huella. Una tabla, un organismo, una cobertura o un tipo nuevos sin inglés frenan el armado y la lista de lo que falta sale en el aviso.
- **Lo que queda en castellano y la página lo dice**: los artículos ("In Spanish." en cada tarjeta. Desde el 30 de diciembre de 2026 solo los de series, abajo), los archivos, los nombres de sus columnas y lo que traen (marcados con `lang="es"`), y los enlaces a páginas que no están en inglés, con la marca "ESP" de todo el sitio.
- **Datos breves** usa los textos de las secciones: los que comparten están en `scripts/en/partes/breves.js`, que piden Artículos y las seis secciones (`"partes_en"`).
- **Consultas con IA**: la función no cambia. Busca las tablas por las palabras de la pregunta y contesta en castellano. Con tres preguntas de prueba a la función publicada, dos en inglés no encontraron tablas y la tercera se contestó en castellano. La página lo dice en la segunda oración, en el campo y en el aviso cuando no hay tablas. Los avisos de la función pasan al inglés por su texto exacto, y `prueba_ingles.py` frena si `functions/_ia/consulta.mjs` tiene uno sin inglés. Para que entienda preguntas en inglés hay que cambiar `functions/`: lo decide el autor.
- **Las pruebas**: `prueba_ingles.py` compara las cifras de cada respuesta y de cada tabla del Catálogo, rompe a propósito cada control y prueba cinco formas que hoy no salen. `prueba_ingles_paginas.mjs` recorre los filtros y los datos breves de Artículos, las 365 tablas del Catálogo con su diccionario abierto y tres vistas previas. `prueba_consulta_ia_pagina.mjs` hace en inglés el mismo recorrido que en castellano (también se pusieron al día dos controles que esperaban enlaces con `.html`).
- El agente `editor-ingles` revisó unos 400 textos y marcó 47 puntos (`docs/roadmap/ingles/revision_editor_27.md`).

**Salud democrática y Mapa de creencias (29 de diciembre de 2026, rama `claude/ingles-encuestas`)**: `sitio/en/salud-democratica` y `mapa-de-creencias`, enteras en inglés. Son las primeras herramientas con programa propio y dejan armado el mecanismo para las que siguen. El castellano no cambia: se compararon los textos y los nombres accesibles de 2.114 estados de las dos páginas, en 1440 y 390 píxeles, antes y después.

- **Los textos del programa**: cada programa (`scripts/encuestas.js`, `salud.js` y `creencias.js`) tiene todos sus textos juntos al comienzo, en un objeto `ES`, con las frases enteras como funciones. El resto del código no escribe ninguno. El inglés está en `scripts/en/herramientas/<programa>.js`, con las mismas claves.
- **`scripts/en/herramienta.js`** es lo común a todas las herramientas. Cada programa le pide sus textos con `DATINA_HERR.usar("programa", ES)`, que da los textos (`TX`), el inglés de un dato (`dato()`) y el camino hasta los datos (`RAIZ`). Si falta o sobra una clave, la página muestra su aviso de falla en inglés.
- **Los datos**: la página en inglés pide el mismo archivo que la castellana (`../datos/...`), sin copias. El inglés de lo que trae está en `"datos"` de `textos.json`, por su castellano exacto, y en `"datos_patrones"` lo que cambia solo en un número. Se traduce al mostrar: por dentro, las claves siguen en castellano.
- **El armado**: `ingles.py` junta todo en un solo archivo por página (`sitio/en/partes/<página>.js`), que va antes que sus programas. Frena si un texto de los datos no tiene inglés o cambió, si las claves no son las mismas (`scripts/claves_herramientas.mjs` corre los programas sin navegador y las compara) o si un programa cambió después de su inglés (huella del archivo entero en `huellas.json`). En la actualización automática, como siempre: el castellano se publica igual y, si falta un texto, `sitio/en/` queda como estaba.
- **La redacción de las fuentes**: los nombres de los índices, de las clasificaciones y de las respuestas de V-Dem son los suyos, y las respuestas de Latinobarómetro, LAPOP y Pew siguen sus cuestionarios en inglés donde se pudieron leer. La página dice que lo demás es traducción nuestra. Los trabajos académicos quedan citados como se publicaron.
- **Las pruebas**: `prueba_ingles.py` rompe a propósito cada control nuevo en las dos páginas. `prueba_ingles_paginas.mjs` recorre con `scripts/recorrido_encuestas.mjs` cada vista, pregunta, encuesta, período, punto y año, y la tabla, y compara las cifras de cada estado con el castellano. `prueba_fallas.mjs` tiene cinco casos en inglés de cada una.
- El agente `editor-ingles` revisó unos 260 textos y marcó 34 puntos (`docs/roadmap/ingles/revision_editor_28.md`).

**Gobiernos y Migración interna (29 de diciembre de 2026, rama `claude/ingles-gobiernos`)**: `sitio/en/gobiernos` y `migracion-interna`, enteras en inglés, con el mismo mecanismo. El castellano no cambia: se compararon los textos y los nombres accesibles de unos 1.100 estados de Gobiernos y 1.990 de Migración interna, en 1440 y 390 píxeles.

- **Gobiernos** es casi todo datos: 1.543 textos de `gobiernos.json` (épocas, biografías, cómo gobernó cada uno, sus hechos y los créditos de los retratos), que están en `"datos"` de `textos.json`. La página en inglés pide el mismo archivo y baja además su diccionario, `sitio/en/partes/gobiernos.js`: unos 350 KB sin comprimir y unos 100 KB comprimidos, porque lleva cada texto en los dos idiomas.
- **Los nombres**: los partidos y las alianzas van en castellano, con una aclaración corta la primera vez de cada época. Los cargos y las instituciones, en inglés, con su explicación entre paréntesis si hace falta.
- **Las fechas**: "27/10/1777" sale "Oct. 27, 1777", y "1976 a 1983", "1976–1983". Un patrón de `"datos_patrones"` o `"comun_patrones"` con `[[$1]]` da la fecha en inglés.
- **Migración interna** no tiene textos en sus datos, salvo los nombres. Las provincias salen de los del sitio y los departamentos quedan como son. "Partidos" y "comunas" también.
- **Donde el castellano dice algo que sus propios datos desmienten**, el inglés dice lo que muestran los datos. La lista, en `docs/roadmap/ingles/revision_editor_29.md`.
- **Las pruebas**: `scripts/recorrido_tableros.mjs` recorre las dos páginas (cada época, gobierno y pestaña, y cada provincia, par, medida y tabla). `prueba_ingles_paginas.mjs` compara las cifras de cada estado con el castellano, con los meses y las cantidades en letras pasados a números, así que ve también una fecha mal traducida. `prueba_fallas.mjs` tiene cuatro casos de Migración interna y dos de Gobiernos en inglés.
- El agente `editor-ingles` revisó unos 1.600 textos (`docs/roadmap/ingles/revision_editor_29.md`).

**Rutas comerciales (29 de diciembre de 2026, rama `claude/ingles-rutas`)**: `sitio/en/rutas` entera en inglés (exportaciones, importaciones, servicios, la cosecha, el mapa y las tablas), con el mismo mecanismo. El castellano no cambia: se compararon los textos y los nombres accesibles de 2.963 estados.

- **Los nombres** de productos, categorías y servicios están en `"datos"` de `textos.json`. No se encontró una lista oficial en inglés de los subrubros del INDEC: qué sale de cada fuente y qué es traducción nuestra, en `docs/roadmap/ingles/revision_editor_30.md`. El buscador encuentra por el nombre en inglés.
- **Buenos Aires, puerto y provincia**: en `"datos"`, "Buenos Aires" es "Buenos Aires Province". Por eso los puertos argentinos nunca pasan por `dato()`, y las salidas que no son un puerto (el ducto, la línea eléctrica) tienen su nombre en `salida` de `ES`.
- **Un año o una cantidad que cambia con los datos** en un texto fijo va en `"comun_patrones"` y no en los textos de la página, que se buscan por su huella exacta.
- **Las pruebas**: el recorrido de `scripts/recorrido_tableros.mjs` toca también el mapa (guarda la instancia de MapLibre al crearse). `prueba_fallas.mjs` tiene cinco casos de Rutas en inglés.
- El agente `editor-ingles` revisó unos 600 textos y marcó 26 puntos.

**Elecciones por mesa (30 de diciembre de 2026, rama `claude/ingles-elecciones`)**: `sitio/en/mesas` entera en inglés, del país a cada mesa, con el mapa, la historia, la búsqueda, el exterior y las cárceles, los gobernadores y las notas de cada elección. Con el mismo mecanismo. El castellano no cambia: se compararon los textos, los nombres accesibles y los colores del mapa de 8.119 estados.

- **Los datos no se copian**: la página en inglés pide los mismos 87 MB de `sitio/datos/mesas/`. Lo que cada archivo trae escrito se traduce al mostrarlo.
- **`"datos"` con comodines y con tablas**: una herramienta de muchos archivos los nombra con `*` (`mesas/mapa/**/*.json`), y de un CSV se leen sus columnas. `_datos_en` los recorre todos: 485 notas, 302 fuentes y los países y consulados.
- **Los nombres propios** (listas, fuerzas y secciones, 4.400) no van en `textos.json`: quedan en `scripts/en/mesas_nombres.txt`, y los que no son un nombre propio se traducen en `scripts/en/herramientas/mesas.js`. `prueba_mesas.py`, que 03 corre al final, frena si aparece uno que no está en ninguno de los dos.
- **Las fechas** de cada elección van por `"datos_patrones"`.
- **Las pruebas**: el recorrido elige cada elección en el país con los tres modos del mapa y cada una en cada jurisdicción. Va en 12 partes, cada una con la página cargada de nuevo, porque las tablas de todas no entran juntas en la memoria de una pestaña. Entero son unos 8.000 estados y una media hora, así que en cada PR `prueba_ingles_paginas.mjs` recorre dos de las doce partes (la 1 y la 7, con elecciones de todos los cargos y de todas las épocas). Entero, después de sumar una elección o de cambiar textos: `MESAS_ENTERA=1 node scripts/prueba_ingles_paginas.mjs mesas`. Lo que no puede faltar se controla siempre sin Chrome: `prueba_ingles.py` compara las cifras de cada nota y cada fuente con las de su inglés y busca castellano en todas. Los títulos, los organismos y las personas que el inglés cita en castellano están en `scripts/en/mesas_citas.txt`, leídos uno por uno. `prueba_fallas.mjs` tiene ocho casos en inglés.
- El agente `editor-ingles` hizo tres lecturas y marcó 135 puntos: `docs/roadmap/ingles/revision_editor_31.md`.

**Cómo se pasa una herramienta nueva** (no queda ninguna en castellano con este mecanismo):

1. Antes de tocar nada, guardar lo que muestra la página castellana en todos sus estados, para comparar después. El recorrido queda en un archivo como `scripts/recorrido_encuestas.mjs`, que después usa la prueba.
2. En su programa, juntar todos los textos en `const ES = {...}`, y debajo la línea de `H` de `scripts/salud.js`. Usar `TX.` donde había un texto, `dato()` donde se muestra uno de los datos y `RAIZ + "datos/..."` en cada pedido. El programa tiene que pedir sus textos antes de buscar su lugar en la página. Comparar: el castellano tiene que dar 0 diferencias.
3. Escribir `scripts/en/herramientas/<programa>.js` con las mismas claves.
4. Sumar la página a `"paginas"` de `textos.json`, con sus textos fijos (`python scripts/ingles.py --pagina <página>` los lista), `"programas"` (en el orden en que los pide la página) y `"datos"`: cada archivo con los caminos de lo que no se traduce: lo que no se ve, como `"zonas.*.4"`, y las citas de los trabajos (`"notas.*.citas.*"`), que se ven y quedan como en castellano, también con su "y" entre autores.
5. Armar. El aviso lista los textos de los datos sin inglés, que van en `"datos"` o en `"datos_patrones"`.
6. `python scripts/ingles.py --anotar`, que tiene que nombrar solo lo nuevo, las pruebas y la revisión del editor.

**El Explorador de relaciones (30 de diciembre de 2026)**: `sitio/en/relaciones` entera en inglés: el diagrama, la tabla, los filtros, el buscador y el detalle de los 559 puntos.

- **El programa**: `scripts/relaciones.js` tiene sus textos en `ES` y su inglés en `scripts/en/herramientas/relaciones.js`, como las otras herramientas. La página no usa `datina.js` ni `nucleo.js`: `armar()` la termina aparte (`_relaciones` en `ingles.py`).
- **Los datos**: casi todo lo que se ve sale de `datos/relaciones.json`. Es el único archivo de datos con copia en inglés, `sitio/en/datos/relaciones.json`, que arma `scripts/ingles_relaciones.py` desde el castellano. Los puntos, las relaciones y las líneas de código son los mismos. `prueba_ingles.py` controla que no haya otro archivo en `sitio/en/datos/`.
- **De dónde sale el inglés**: las preguntas, las fuentes y las notas de las fichas, de `"fichas"`. Los organismos, de `"organismos"`. Lo propio está en `"relaciones"` de `textos.json`: las 255 descripciones de archivos y los tres organismos que faltaban, con la huella de su castellano, y los "depende de", las unidades y las siglas, por su castellano exacto. El período y la cobertura se traducen por su forma.
- **Archivo, organismo, unidad o "depende de" nuevo**: el armado frena y dice cuál falta y su huella. Si cambió el castellano de una descripción, o sobra una traducción, avisa inglés viejo. En la actualización automática no frena: si falta un texto, toda `sitio/en/` vuelve a como estaba, y el Explorador en inglés queda con los puntos de antes hasta traducirlo.
- **Los enlaces**: "where it comes from", al pie de cada ficha, abre el Explorador en inglés en esa ficha, y las 220 fichas del Explorador llevan a su página en inglés.
- **La barra** no tiene lupa: el botón del idioma y el del modo nocturno van antes de "Volver a Datina", en las dos ediciones.
- **La prueba**: `scripts/recorrido_relaciones.mjs` recorre todos los estados de la página (más de 1.200) en cada idioma y `prueba_ingles_paginas.mjs relaciones` los compara: los mismos enlaces, las mismas cifras y nada en castellano. Suelto, sirve para comparar el castellano antes y después de un cambio.
- **Vocabulario**: organismo es *organization*, archivo *file*, ficha *chart*, "alimenta" *feeds*, "depende de" *affiliation* (hay dominios públicos, países y universidades). El resto y lo que revisó el editor: `ingles/revision_editor_32.md`.

**Los artículos, primera tanda: los 9 cruces (30 de diciembre de 2026, rama `claude/ingles-articulos`)**: `a-pobreza-desocupacion`, `a-alquiler-pobreza`, `a-viviendas-alquiler`, `a-atn-presupuesto`, `a-exportaciones-empleo`, `a-cloacas-mortalidad`, `a-cobertura-esperanza`, `a-internet-aprender` y `a-inversion-aprender`, enteros en inglés. Los de series van en las tandas que siguen. El castellano no cambia: los 26 artículos se compararon antes y después, con 180 estados.

- **El código**: en `scripts/partes/articulos.js`, las cuentas y los umbrales quedan una sola vez y las oraciones comunes de los cruces pasan a `CR`, enteras y como funciones. Cada artículo entrega sus textos con `textosDe("art:<id>", a)` antes de calcular, y ahí los reemplaza el inglés.
- **El inglés**: `scripts/en/partes/cruce.js` (las oraciones de `CR`), `indicadores.js` (los nombres y las unidades, los mismos de Cruces), `articulo.js` (lo común a todos los artículos) y un archivo por artículo, `a-<id>.js`, con la misma forma que su entrada de `ART`. Uno que falta, que sobra o una lista con otra cantidad frena el armado.
- **El estado va artículo por artículo**: está en inglés el que está en `"paginas"` de `textos.json`. De ahí salen el botón del idioma y `hreflang`, el sitemap, `llms.txt`, la imagen al compartir, "In Spanish." y "ESP" en las tarjetas, los menús, "Anterior" y "Siguiente", y la lupa.
- **Las huellas**: cada artículo tiene la suya (`articulo`) y los de cruces comparten la de las oraciones comunes (`cruce`). Un cambio en uno no marca los demás.
- **La respuesta corta** ("In brief") usa las mismas palabras que su tarjeta en Artículos: `_LX`, `_LY` y `_UY` de `ingles_listas.py`. La prueba exige que sean iguales en cada estado.
- **Si falla uno**: un armado común frena. En la actualización automática ese artículo sale en castellano (sin página en `en/`, con su tarjeta "In Spanish.") y el resto del inglés se publica igual. En la página, si no llega el archivo de sus textos, sale el aviso en inglés y nunca un artículo mitad en castellano.
- **Las frases que hoy no salen** ("en ninguna", una relación en contra, un caso extremo, una o varias capitales con poca precisión) se prueban en Chrome: `ESCENARIOS`, en `scripts/recorrido_articulos.mjs`, cambia los datos para que cada una salga. `prueba_ingles_paginas.mjs` compara los dos idiomas párrafo por párrafo en cada estado.
- **"Artículos con este dato"** sigue sin ir en las fichas en inglés: queda para cuando estén todos.
- **Vocabulario** y lo que revisó el editor: `ingles/revision_editor_33.md`.

**Los artículos, segunda tanda: siete de series (30 de diciembre de 2026, rama `claude/ingles-articulos-2`)**: `a-dolar-inversion`, `a-compras-dolares`, `a-turismo-dolar`, `a-nafta-dolares`, `a-exportaciones-dolar`, `a-salario-real` y `a-canasta-regiones` (con su calculadora), enteros en inglés. Quedan diez de series en castellano. El castellano no cambia: los 26 artículos se compararon antes y después.

- **El código**: cada uno de los siete separa las cuentas (`cuentas()`, que da los números y las condiciones) de las oraciones (`oraciones(k)`), y los rótulos de cada gráfico van en `rot`. `textoSerie` los junta. El inglés reemplaza `oraciones` y `rot`, nunca las cuentas.
- **Lo compartido** (`SER` en `articulos.js`): las oraciones sobre dos relaciones, los límites, los trimestres y los meses. Su inglés está en `scripts/en/partes/serie.js`, con las ayudas que usan los siete (dólares, "less than in", el sentido de un cambio, la respuesta corta). Tiene su propia huella, `serie`.
- **El control de la forma** se hace en cada estado: si una sección en inglés tiene más o menos piezas que la castellana, el artículo avisa en vez de salir mal.
- **Qué frases no salen nunca en la prueba**: `node scripts/recorrido_articulos.mjs --ramas sitio a-<id>` lo mide en Chrome. En los siete no queda ninguna (sí el error interno de una edad que no se entiende, en la calculadora).
- **El tiempo en GitHub**: con los tiempos de cada página en la última corrida y unos 40 segundos por artículo, la parte más larga de `ingles (k/5)` pasa de 27 minutos y medio a unos 31 (Deportes e Instituciones políticas son 19 de esos). Sigue en cinco partes. Con los diez que faltan pasaría de 32: esa tanda suma una sexta parte en `pruebas.yml`, que la baja a unos 21. El tope es 45.
- **Vocabulario**, lo que revisó el editor y los errores del castellano: `ingles/revision_editor_34.md`.

**Los artículos, tercera tanda: los diez que faltaban (30 de diciembre de 2026, rama `claude/ingles-articulos-3`)**: `a-paises-ricos`, `a-empleo-mujeres`, `a-nombres-provincias`, `a-vaca-muerta`, `a-migracion-interna`, `a-ganador-provincias`, `a-aportantes`, `a-madres-adolescentes`, `a-peso-voto` y `a-coparticipacion`. Con ellos, los 26 artículos están en inglés y ninguna tarjeta dice "In Spanish.". El castellano no cambia.

- **El código**: el mismo mecanismo de la segunda tanda. Lo que va antes o después de un gráfico y el bloque que lo reemplaza (`antes`, `despues` y `html`) pueden ser una función del artículo (`parteDe`), y una tabla propia lleva su título con `tablaTitulada`.
- **"In Spanish." queda en el código**: la actualización automática lo usa cuando un artículo falla y sale en castellano. Se probó rompiendo `a-aportantes` a propósito: quedó en castellano, con "In Spanish." en su tarjeta y en "Keep exploring", y el resto del inglés salió igual.
- **Cuando se una el PR #236** (los empates en el primer puesto de `a-nombres-provincias`), el armado va a decir "inglés viejo" y en `scripts/en/partes/a-nombres-provincias.js` hay que sumar: la frase del empate en la bajada y en la sección 1 ("In X, A and B tied for first among girls, with N registrations each. A tie does not count for either name."), "(tie)" en la celda de la tabla, la oración sobre los empates en `medimos`, el límite que habla de nombres empatados o casi empatados, los lugares con empate en el título, la síntesis y el pie de la sección 2, y las listas de otros nombres, que pueden quedar vacías. En la ficha `f-nombres` de Curiosidades, lo mismo si cambia su texto. En el castellano, el cambio entra en `cuentas()` (`filas`, `ganaF`, `ganaM`, `otrosF`, `otrosM`) y en el `html` del primer gráfico.
- **El tiempo en GitHub**: `ingles` pasa de cinco partes a seis en `pruebas.yml`. Con los tiempos de cada página en la última corrida y unos 40 segundos por artículo, dan 16, 21, 20, 16, 15 y 15 minutos (con cinco partes, la más larga pasaría de 31). El tope sigue en 45.
- **"Artículos con este dato"** todavía no va en las fichas en inglés: con los 26 listos ya se puede hacer, y es un cambio aparte.
- **Vocabulario**, lo que revisó el editor y los errores del castellano: `ingles/revision_editor_35.md`.
- **Cuatro errores del castellano corregidos con el visto bueno del autor (30 de diciembre de 2026)**, en los dos idiomas: la oración de la inflación alta de `a-salario-real`, que se sacó, los nombres cortados de tres gráficos, el eje que repetía cifras y la síntesis de los cruces, que ahora dice "una mediana de". Están marcados en los registros 33 y 34.

**Cómo se pasa un artículo nuevo**:

1. Guardar lo que muestra el castellano: `node scripts/recorrido_articulos.mjs sitio ANTES.json`, con la salida fuera del repositorio.
2. En un artículo de series (`ART_SERIE`), dejar cada texto en su entrada como texto o función, sin oraciones armadas de a pedazos en el código. Volver a correr el recorrido y comparar (`--comparar ANTES.json DESPUES.json`): 0 diferencias. Las claves que no se ven y no llevan inglés están en `ESTRUCTURA` de `scripts/en/partes/articulo.js`: puede haber que sumar alguna. El modelo es cualquiera de los siete de la segunda tanda: `cuentas()`, `oraciones(k)`, `graficos` y `rot`.
3. Escribir `scripts/en/partes/a-<id>.js` con `EN.articulo("a-<id>", () => ({...}))` y las mismas claves.
4. Sumarlo a `"paginas"` de `textos.json`: `titulo` (el mismo de `"articulos"`), `descripcion`, `resumen` (lo que lee) y `partes_en` (`"articulo"`, los comunes que use y el suyo). Un cruce lleva también `"indicadores"` y `"cruce"`, y uno de series, `"serie"`.
5. Sumar a `ESCENARIOS` los cambios de datos que hagan salir cada frase condicional, y controlar con `--ramas` que no quede ninguna.
6. `python scripts/ingles.py --anotar`, que tiene que nombrar solo lo nuevo, el armado, `node scripts/prueba_ingles_paginas.mjs a-<id> articulos inicio`, `python scripts/prueba_ingles.py` y la revisión del editor. El peso nuevo, con `node scripts/peso_paginas.mjs --guardar-nuevas`.

## Decisiones del autor (28 de noviembre de 2026)

El autor contestó las nueve el mismo día:

1. **Alcance**: los temas, las 24 provincias y Datos destacados. Los artículos y las herramientas, más adelante. Las etapas 4 y 5 quedan para después.
2. **Inglés de Estados Unidos**, que va con la bandera del botón.
3. **CABA** es *Buenos Aires City*.
4. **El lema** es *Argentina, province by province* (la muestra decía otro).
5. **Quién revisa**: un agente editor con el oficio de The New York Times y The New Yorker, que el autor pidió crear si no había uno. No había: es `.claude/agents/editor-ingles.md`, en solo lectura y con el modelo más fuerte. Compara cada texto con su original en castellano (fidelidad, cifras, "AI slop", estilo periodístico, glosario y lectores de afuera) y propone una reescritura que conserva las variables. Revisa cada etapa antes de unirla. Toma la disciplina de esos medios, no sus rarezas (sin diéresis, y las cifras siempre en números). No reemplaza a una persona de habla inglesa: si algún día hay una, lee antes de publicar.
6. **El botón**: junto a la lupa, "ESP" con la bandera argentina y "EN" con la de Estados Unidos. Siempre a mano, sin cambiar solo según el idioma del navegador. Las banderas van con el texto al lado: el nombre del botón para lectores de pantalla es el idioma ("English", "Español"), no el país.
7. **Tablas, API, MCP y `llms.txt`**: quedan en castellano. En inglés, "Ver tabla" muestra los encabezados en inglés.
8. **Suicidio**: las fichas van en inglés con las mismas reglas, las líneas de ayuda argentinas y la aclaración de que atienden en castellano.
9. **Primero el inglés**: el bot de Telegram espera a que se una la etapa 1 (regla de un solo frente).
