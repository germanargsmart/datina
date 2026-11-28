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
4. **Números y fechas**: `1,234.5`, `7.5%`, "4,094,579 pesos", "July 2026", "the second quarter of 2026" en el texto y "Q2 2026" en rótulos, cuadros y descripciones largas, para no repetir "quarter". "The four quarters through Q2 2026" (en Estados Unidos, *through* y no *to*). Desde 10, siempre en números ("12 months", nunca "twelve months"). Los salarios dicen que son por mes ("a month", "monthly"): en inglés, *salary* se lee como anual. "Adjusted for inflation", no "real".
5. **Los menús**: Historias es *Stories* y Artículos, *Articles*, para que el menú no se nombre a sí mismo. Con la revisión del editor: Curiosidades, *Odd facts* (*curiosities* es un falso amigo). Departamentos, *Departments (counties)*. Justicia, *Justice*. Sector externo, *External sector* (*Trade* deja afuera la balanza de pagos y las reservas, y se confunde con *Trade routes*). Ordenar las 24, *Rank the 24 jurisdictions*. Cómo se hace, *How we make it*. Las migas, `aria-label="Breadcrumb"`.
6. **Términos fijos** (glosario, como `TERMINOS`): CABA es *Buenos Aires City*. La provincia de Buenos Aires es *Buenos Aires Province* donde puede confundirse, y siempre en las listas y los gráficos de las 24, que llevan también a CABA. En los rótulos cortos, *Greater BA suburbs*. Aglomerados: *urban areas*. Partidos del Gran Buenos Aires: *Greater Buenos Aires suburbs*. Asalariados registrados: *registered employees*. Desocupación: *unemployment*. Las 24 jurisdicciones: *the 24 jurisdictions*. INDEC, EPH, SIPA y ANSES quedan con su sigla y su nombre en inglés la primera vez en cada ficha, que se puede leer sola (INDEC, *National Institute of Statistics and Censuses*. SIPA, *Integrated Argentine Pension System*, y en el texto, siempre *social security registry*, con un solo nombre). Aguinaldo (*a mandatory bonus of half a month's pay*) y coparticipación (*Argentina's federal revenue sharing*), con su explicación la primera vez en cada ficha.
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

Pendiente para el paso 3, visto en el paso 2:
- `en/trabajo` es una página mezclada: una ficha en inglés y el resto en castellano, con los números en formato inglés (`loc`). Siguen en castellano el pie de cada ficha que arma `datina.js` ("Sobre los datos", "Ver tabla", "Compartir y descargar", "Cómo se calcula y de dónde sale"), las anotaciones de los gráficos de barras ("la más alta", "tu provincia"), el nombre de los gráficos para lectores de pantalla y los encabezados de "Ver tabla".
- Las direcciones que arma el código al tocar algo pasan por `urlPagina` y `urlProv` en `datina.js` (la lupa, el selector de provincia, el salto de una ficha a su página, `location.replace` de las direcciones viejas): en `en/` llevarían a páginas que no existen. Tienen que llevar a la página inglesa si existe y, si no, a la castellana (`RAIZ`).
- En 390 píxeles, "Buenos Aires Province" no entra en los rótulos de las barras y se corta ("Buenos Aires Provi..."): hace falta un nombre corto en inglés (`cfg.corto`), como el castellano. "Ver más" también sigue en castellano. Capturas del paso 2: `ingles/en_trabajo_1440.jpg` y `ingles/en_trabajo_390.jpg`.
- Quedan 8 lugares que sacan un ",0" final y 5 `toLocaleString("es-AR")`, que no pasan por `loc`.
- Las pruebas semanales (`prueba_320.mjs`, `peso_paginas.mjs`, `linea_base.mjs`) y las de navegación, metadatos y encabezados leen solo la raíz de `sitio/`: no se rompen con `en/`, pero tampoco la miran (paso 4).
- `CLAUDE.md` y `.claude/rules/pruebas.md` todavía no nombran `scripts/ingles.py` ni `scripts/en/`: van con el paso 4, cuando estén las pruebas.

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
