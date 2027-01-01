# Democracia y creencias: plan

Pedido del autor del 28 de noviembre de 2026: tres grandes series longitudinales, "todos conectados y que se puedan ver interactivos, con algunas notas de papers académicos explicando", con interfaces "similares a la de rutas comerciales y migración interna". Las tres series son:

1. los indicadores de democracia de Latinobarómetro para la Argentina, y los subnacionales si hay;
2. Pew Research, de la encuesta más antigua a la más nueva: confesionalidad, religión, libertad de expresión;
3. V-Dem y LAPOP (Vanderbilt), sobre democracia y otros indicadores.

Estado: plan y una investigación. Nada en el sitio todavía. **El autor decidió el 28 de noviembre de 2026 que esta herramienta va antes que el inglés**, y respondió cuatro de las diez decisiones (al final, "Respuestas del autor"). Algunas partes de este plan quedan superadas por esas respuestas.

La investigación completa, con cada cifra, su fuente y si se leyó en el documento original ("Primaria"), en la prensa ("Prensa") o en un resumen de buscador ("Fragmento"): `docs/investigacion/reports/Democracia y religión en Argentina.md`. Las notas de cada fuente están en `docs/investigacion/research_notes/Democracia y religión en Argentina/`. Este plan no repite las cifras: las toma de ahí.

## Lo que dice la investigación, en seis puntos

1. **Latinobarómetro** tiene 24 oleadas con microdatos, de 1995 a 2024, y una medición de 2026 con informe y sin microdatos. El apoyo a la democracia y la satisfacción están publicados para todas, página por página (Informe 2024, pp. 34 y 42). La oleada 2000 aparece rotulada "1999" en una tabla. Por debajo del país hay una variable de región con muestras chicas (57 casos en la Patagonia en 2023). Juntando oleadas de a cuatro, cada una de las seis regiones del INDEC llega a 172 casos o más en cada período ("Las regiones de Latinobarómetro", más abajo). No hay datos por provincia.
2. **Pew** tiene dos encuestas de religión (2013-14 y 2024). Según Pew, entre ellas se pueden comparar solo la identidad religiosa, la creencia en Dios y la reencarnación: los católicos pasan de 71% a 58% y los sin religión de 11% a 24%. Además tiene la satisfacción con la democracia en siete años (2013 a 2025) y la libertad de expresión en 2015, 2019 y 2024. Las proyecciones religiosas de Pew vienen en dos versiones que no empalman. Sus bases de Global Attitudes traen la región de la Argentina, pero en cuatro zonas (AMBA, Centro, Norte y Sur), no en las seis del INDEC: están calculadas por período ("Las zonas de Pew", más abajo). Desde los microdatos se suma la serie de religión de 2009 a 2023 ("Pew desde los microdatos", más abajo). **La única fuente publicada con religión por región es el CONICET** (2008 y 2019, seis regiones), y tiene una inconsistencia entre sus tablas 5 y 7.
3. **LAPOP** tiene nueve rondas con la Argentina, de 2008 a 2026. La de 2021 fue telefónica y la de 2026 tiene otro diseño. Lo único que LAPOP publicó año por año para la Argentina son dos series: derechos básicos protegidos (B3) y confianza en las elecciones (B47A). Del apoyo a la democracia no hay serie primaria. Es la mejor encuesta para regiones: seis regiones, juntando rondas. Desde los microdatos están calculadas las nueve rondas y las regiones en tres períodos ("LAPOP desde los microdatos", más abajo).
4. **V-Dem v16** (marzo de 2026) cubre de 1789 a 2025, con bandas de incertidumbre. La democracia liberal llega a su máximo en 2023 (0,695) y cae a 0,524 en 2025, una caída mayor que las bandas. Lo que baja es la libertad de expresión, los medios, la libertad académica, la deliberación y los límites judiciales, no las elecciones. El Democracy Report 2026 pone a la Argentina entre los diez mayores procesos de autocratización del mundo. Los otros índices no coinciden en eso: Freedom House da 85 sobre 100 sin cambios y el Índice Léxico, "democracia plena". V-Dem no tiene datos por provincia.
5. **El cruce que conecta todo** es una divergencia. En 2024 el apoyo de las encuestas sube (de 62% a 75% en Latinobarómetro) y los índices de expertos bajan. Hay dos lecturas: la de la "opinión termostática" de Claassen, discutida por Tai, Hu y Solt, y la de la alternancia, que da el propio Latinobarómetro. Ninguna está probada. Ninguna fuente publica el cruce de religión con actitudes democráticas: solo se puede calcular con los microdatos.
6. **Permisos**. Solo V-Dem tiene una licencia abierta (CC BY-SA 4.0). Las condiciones de Latinobarómetro, leídas en su sitio el 28 de noviembre de 2026, dicen "Se prohíbe la redistribución: volver a publicar datos del Latinobarómetro en otros sitios web" y no dicen nada de agregados. LAPOP prohíbe compartir sus archivos. Pew limita la reproducción a extractos, con un descargo. La EIU no se puede redistribuir.

## Lo primero: los permisos

Datina publica cada cifra con su tabla descargable, y esas tablas van al Catálogo, los Dataset, `llms.txt`, el MCP y la API. **Hoy Latinobarómetro y LAPOP no pueden ir así.** El plan se ordena por eso:

- **Primera parte, publicable sin esperar a nadie**:
  - V-Dem completo, con su tabla y sus bandas;
  - las cifras de Latinobarómetro y de LAPOP que ya están impresas en sus informes, citadas por página;
  - Pew en extractos, con su descargo.
- **Segunda parte, solo con permiso escrito**:
  - porcentajes calculados con los microdatos;
  - las regiones;
  - el cruce de religión con democracia;
  - las tablas descargables de Latinobarómetro y LAPOP.

Para lo que se muestra y no se redistribuye ya hay un precedente: las tablas de COMNAP de la Antártida (`TABLAS_COMNAP` en `03_construir_sitio.py`, cerca de la línea 867). Tienen su propia licencia en el `.metadata.json`, `uso_libre: False`, y no entran en los Dataset ni en `llms.txt`. La herramienta nueva usa lo mismo, con un conjunto `TABLAS_SIN_REDISTRIBUIR`, o generaliza `TABLAS_COMNAP` en un solo conjunto con su motivo por tabla. La tabla de V-Dem, en cambio, se puede redistribuir, pero con CC BY-SA 4.0 y no con la licencia de Datina: va declarada como excepción en su metadata.

Borradores de los pedidos, para que los mande el autor desde su correo (ningún agente los manda):

- **Latinobarómetro** (latinobarometro@latinobarometro.org): Datina es un sitio de estadísticas públicas de la Argentina, sin fines comerciales ni publicidad. Quiere mostrar, para la Argentina, la serie anual de apoyo y satisfacción con la democracia, la confianza en instituciones y la religión declarada, como porcentajes por año y por región grande, calculados con los microdatos ponderados de cada oleada. Cada cifra iría con la cita que piden y con un enlace a su sitio. No se publicarían microdatos ni archivos de las oleadas. ¿Pueden ofrecerse esos porcentajes en una tabla descargable (año, pregunta, respuesta, porcentaje, casos), o solo en gráficos?
- **LAPOP** (centerforglobaldemocracy@vanderbilt.edu): el mismo pedido, en inglés. Agregados por ronda y por las seis regiones del diseño, con intervalos calculados con el diseño muestral, citando año de campo, versión y DOI, sin compartir los archivos.
- **Pew** (info@pewresearch.org): si los porcentajes por año de sus toplines publicados, con cita y descargo, entran como "extractos", y si se pueden poner en una tabla descargable.
- **CONICET**, Programa Sociedad, Cultura y Religión del CEIL: si las cifras por región del artículo de 2020 (CC BY-NC-SA) se pueden publicar en un sitio con licencia CC BY, y cuál de las tablas 5 o 7 vale para Cuyo, el NOA y la Patagonia en 2019.

## La herramienta

Una sola página, `democracia.html` (nombre a decidir), en Herramientas, con la forma de Rutas comerciales. Un conmutador arriba elige entre tres vistas que comparten el mismo eje de tiempo. Cada vista baja su JSON recién cuando se la elige, y la vista y lo elegido quedan en la dirección (`?vista=creencias&fuente=pew`), como `replaceState` en `rutas.js` y `mudanzas.js`.

| Vista | Qué muestra | Fuentes |
|---|---|---|
| **Lo que dicen los expertos** | La línea larga de 1810 (o 1900) a 2025 con su banda de incertidumbre: democracia electoral y liberal y, al elegirlos, los componentes (libertad de expresión, elecciones limpias, límites judiciales, libertad religiosa). Los golpes y las transiciones marcados en la línea, con el año del cambio junto al siguiente (1983 da 0,267 y 1984 0,830). Otros índices como puntos para comparar, cada uno cuando su licencia esté leída (hoy, solo el BTI). La EIU va solo en el texto, con enlace | V-Dem v16, Freedom House, Índice Léxico, BTI, RSF |
| **Lo que dice la gente** | Apoyo y satisfacción con la democracia desde 1995, con cada encuesta como puntos en su mes de campo (no como una línea que una fuentes distintas). La confianza en instituciones, de Latinobarómetro (la Iglesia, el Congreso, la Justicia, los partidos, las Fuerzas Armadas y la Policía) y LAPOP (B3, B47A), con un selector. La libertad de expresión de Pew en sus tres años | Latinobarómetro, Pew, LAPOP |
| **Lo que se cree** | La identidad religiosa como puntos de cada encuesta, cada uno con su universo, nunca unidos en una línea. Las seis regiones del CONICET en un mapa chico de la Argentina por regiones, 2008 y 2019, con un deslizador entre los dos años, si el permiso llega | Pew, CONICET, Latinobarómetro |

**La confesionalidad del Estado** (lo que el autor pidió primero de Pew) entra en "Lo que se cree" con dos datos de Pew, revisados aparte el 28 de noviembre de 2026:

- **Los índices de restricciones a la religión**, de 0 a 10. En 2023 la Argentina tiene 2,8 en restricciones del gobierno y 2,4 en hostilidades sociales, las dos "moderadas". Los dos valores están leídos en los gráficos de Pew de junio de 2026. La base va de 2007 a 2022 (doi 10.58094/tecg-6392), pide una cuenta gratis y tiene sus propios términos, todavía sin leer. Los años de 2007 a 2022 de la Argentina no se extrajeron: están en el apéndice A de cada informe.
- **La relación entre religión y Estado**: la clasificación de Pew de 2017 (situación de 2015, 199 países). La Argentina probablemente figura con "religión preferida", la católica, por el artículo 2 de la Constitución, pero no está confirmado: hay que leer el apéndice A de 2017.

Las dos cosas van al primer paso de la parte 3, antes de diseñar esa parte de la vista, y los términos de la base van a la lista de permisos.

Las tres vistas **se conectan** con una cuarta pieza, "Juntas" (o una tarjeta en cada vista), que pone la opinión y los expertos en el mismo tiempo, cada uno con su eje. Esa pieza cuenta la divergencia de 2024 sin explicar una cosa por la otra. "Cómo leer un cruce" queda a la vista y las dos lecturas de la literatura van en una nota, atribuidas.

De Rutas y Migración se usan (sin copiar código nuevo donde ya hay uno compartido):

- el CSS compartido `.rt-*` (`datina.css`, de 2427 a 2653): tarjetas, tira de cifras, frase que resume, panel de filtros en el celular, ficha con Escape, cuadro al señalar y aviso sin datos;
- el conmutador `.conmutador` con `data-propio`;
- "Ver tabla" como en Rutas;
- "Límites de estos datos" como desplegable.

El JS va en su propio archivo, `scripts/democracia.js`, aparte de `datina.js`, como `rutas.js` y `mudanzas.js`, con D3, que ya está en el sitio. No hace falta MapLibre: el único mapa es por regiones.

**Las notas académicas** van al lado de cada gráfico, una o dos oraciones con la cita completa, el enlace y el año: qué dice el trabajo y qué no. Van solo los trabajos leídos enteros. **El 28 de noviembre de 2026 se leyeron** los de la opinión termostática (Claassen, Tai, Hu y Solt), Foa y Mounk, Wuttke y otros, Lupu, Murillo y Oliveros, Annunziata y Peruzzotti, Ferre y los dos del CEIL-CONICET. De ahí salen cinco notas, tres para Salud democrática y dos para Mapa de creencias: `docs/investigacion/lecturas.md`, con el estado de cada trabajo y lo que falta. Pasquettaz y Bastias (2026) y Kessler y Vommaro (2026) no se consiguieron todavía, y Carlin y Singer y Booth y Seligson quedan fuera porque no tienen texto abierto.

**Los hechos de la línea de tiempo** (1989, 2001-2002, 2008, 2015, 2018, 2020, 2023 y 2025) llevan fuente oficial o académica, no la Wikipedia. Marcan el momento sin decir que movieron la serie.

## Los datos

- **V-Dem**: un programa que se corre una vez por año, en marzo (`scripts/democracia_vdem.py`, como `censo_2022_mudanzas.py`), baja de v-dem.net el archivo país-año v16 y deja en `datos/manual/democracia_vdem.csv` solo la Argentina y las variables elegidas, con sus límites `_codelow` y `_codehigh`. Desde v-dem.net y no desde la API de Our World in Data, por tres motivos:
  - se confirman los nombres de las variables;
  - se confirma el nivel de confianza de las bandas, en el codebook;
  - trae la libertad religiosa (`v2clrelig`) y las variables subnacionales, que Our World in Data no publica.

  La bajada pide la aprobación del autor (es un archivo grande).
- **Las encuestas**: tablas transcriptas a mano en `datos/manual/` (`democracia_encuestas.csv`: fuente, año y mes de campo, pregunta, respuesta, porcentaje, casos, documento y página), como `mesas_jurisdiccion.csv`. Cada fila con su documento y su página. Un programa de armado (`scripts/democracia_sitio.py`) controla tres cosas y frena el armado si alguna falla:
  - que cada fila tenga su fuente;
  - que cada serie no tenga dos valores en el mismo año;
  - que las cifras de Latinobarómetro den las 24 del Informe 2024.
- **Segunda parte**: los microdatos, si llegan los permisos, en una carpeta fuera del repositorio, como las fuentes de Elecciones por mesa. El programa reproduce primero los 24 valores publicados de Latinobarómetro y las dos series de LAPOP, con una diferencia máxima de un punto, y recién después calcula regiones y cruces. Los intervalos de las regiones salen del diseño muestral (`estratopri` y `upm` en LAPOP).
- 03 llama a `democracia_sitio.py` y escribe `sitio/datos/democracia_*.json`, uno por vista.

## Por partes, un PR por vez

0. **Permisos y V-Dem**. El autor manda los cuatro pedidos. Con su aprobación, la bajada de V-Dem y el extracto argentino. Se confirma el nivel de las bandas.
1. **Maqueta**. Dos o tres maquetas de la página entera en 1440 y 390 píxeles, con datos de verdad, antes de escribir código de la herramienta (regla: cambios visuales con aprobación). El autor elige.
2. **Lo que dicen los expertos**. V-Dem y el BTI, con su tabla, su catálogo y sus pruebas: son los dos índices con licencia verificada, y por eso esta vista es la que menos depende de los permisos. Freedom House, el Índice Léxico y RSF no tienen la licencia verificada: van en el texto, citados y con enlace, hasta leer sus condiciones (RSF no declara una licencia de datos).
3. **Lo que dice la gente y lo que se cree**, con las cifras publicadas. Sin tablas descargables de Latinobarómetro ni de LAPOP hasta que respondan.
4. **Juntas** y las notas académicas.
5. **Segunda parte**: microdatos, regiones y el cruce de religión con democracia, solo con permisos.
6. **Optativa**: un mapa provincial de competencia y alternancia (de quién ganó y por cuánto, no de "democracia"), con el Subnational Politics Project, si su licencia lo permite, o con los datos electorales que Datina ya tiene.

## Lo que la herramienta tiene que cumplir

Del repaso de Rutas y Migración del 28 de noviembre de 2026:

- **El JS nuevo y su registro**. `scripts/democracia.js` se registra a mano en `03_construir_sitio.py` en cuatro lugares: lectura y huella (como `__V_RUTAS_JS__`, líneas 112 a 117), la tupla del control de años escritos a mano (línea 161), la escritura achicada (973 a 976) y `CACHE_LARGO` (2031). La tupla es la que más importa: una herramienta de encuestas está llena de años y todos tienen que salir de los datos. Además:
  - va en `MENUS` (647) con su ícono (827) y su sección en la plantilla;
  - va en `HERRAMIENTAS` de `scripts/catalogo.py` (162), con cada tabla en `datos/manual/catalogo.json`;
  - no va en `relaciones.json`: las herramientas no son un indicador (`relaciones.py`, 20).
- **Las funciones auxiliares**. `esc`, `dec`, `yE` y `bandera` están copiadas en `rutas.js` y `mudanzas.js`, y `dec` redondea distinto los negativos en cada una. La herramienta nueva no suma una tercera copia: usa `r1()` (redondeo único, mitad hacia arriba) desde un archivo compartido, o la de `datina.js` si está a mano. Mejor arreglar eso en un commit propio antes.
- **El corte del celular**. Va en 760 píxeles, como el resto del sitio (Rutas usa 767). Todas las duraciones salen de `--dur-*`.
- **Las pruebas** (`.claude/rules/pruebas.md`, "Página o herramienta nueva"):
  - casos en `prueba_paginas.mjs`: el conmutador, cada vista, un selector, "Ver tabla", Escape, la dirección y 390 píxeles;
  - la página en `LIMITES_PAG`;
  - casos en `prueba_fallas.mjs`: sin sus datos, sin D3 y con un JSON cortado;
  - `prueba_320.mjs`, que la toma sola;
  - su peso en `peso_paginas.json` con `--guardar`;
  - que `texto_en_html.mjs` dé lo mismo en dos armados seguidos.
- **Los textos**: título y bajada como pregunta neutra y sin cifras, sin punto y coma, `yE()`, los términos de `TERMINOS` y tono neutro. De V-Dem se dice la clasificación ("democracia electoral") y qué componentes bajan, y los adjetivos del Democracy Report van entre comillas y atribuidos. Correlación no es causalidad, a la vista.
- **La cifra destacada**: las encuestas de opinión y las herramientas no la llevan (`.claude/rules/visualizaciones.md`). Las tarjetas con cifras de Rutas, acá, son una decisión del autor (decisión 6).

## Decisiones del autor

1. **Orden**: ¿esta herramienta va después de la etapa 1 del inglés, como dice la regla de un solo frente, o antes?
2. **Fuentes no nacionales**: la regla es "una fuente principal por indicador, la nacional". Ninguna de estas es nacional (salvo el CONICET). ¿Se acepta como excepción declarada en la página, como el Banco Mundial en la comparación con la OCDE?
3. **Permisos**: ¿manda el autor los cuatro pedidos? Mientras no respondan, ¿se publican solo las cifras impresas en sus informes, sin tabla descargable?
4. **V-Dem**: ¿se baja el archivo completo de v-dem.net una vez por año? ¿Desde 1810 o desde 1900? ¿La tabla sale con CC BY-SA 4.0 como excepción?
5. **Colores**: cuatro fuentes sin violeta (solo la OCDE), sin verde ni rojo (solo cambios buenos o malos indiscutidos, y Política no los usa). Propuesta: celeste fuerte para V-Dem, celeste para Latinobarómetro, el amarillo del Sol para Pew y gris para LAPOP, siempre con la forma del punto y el nombre al lado, nunca el color solo.
6. **Tarjetas con cifras**: ¿la tira de tarjetas de Rutas va con cifras (que la regla no pone en encuestas ni herramientas) o con frases sin número grande?
7. **Cortes de método** (LAPOP 2021 telefónica, LAPOP 2026 rediseñada, la oleada "1999" que es 2000, Pew 2013-14 contra 2024): ¿un punto hueco con su nota en el gráfico para todos, con la misma regla en las cuatro fuentes?
8. **Incertidumbre**: ¿bandas en V-Dem y margen en cada punto de encuesta, o margen solo en las regiones?
9. **Lo provincial**: ninguna encuesta llega a provincias. ¿Se suma más adelante el mapa de competencia y alternancia (parte 6), o la herramienta queda en el país y las regiones?
10. **Nombre**: ¿"Democracia y creencias", "¿Qué piensan los argentinos de la democracia?" u otro? (El título de la página es una pregunta.)

## Respuestas del autor (28 de noviembre de 2026)

1. **Orden**: va **antes que el inglés**. Cambia la decisión 9 de `INGLES.md` (que ponía el inglés primero). El trabajo del inglés que había sin commit en la carpeta principal ese día quedó como estaba, en la rama `claude/ingles-plan`.
3. **Permisos**: "usalos igual, no importa el tema acá somos open source y además buscamos llevar adelante la democratización de los datos, utilizando esta filosofía". No se piden permisos. Se calculan los porcentajes con los microdatos de Latinobarómetro y LAPOP, también por región y el cruce de religión con democracia, y van con su tabla descargable. El límite que queda, para no infringir lo que las condiciones sí prohíben de forma explícita: **nunca se publican los microdatos ni los archivos de las oleadas**. Se guardan fuera del repositorio, como las fuentes de Elecciones por mesa. En el sitio van solo los agregados (año, pregunta, respuesta, región, porcentaje, intervalo y casos), cada uno con la cita que pide cada organismo, el enlace a su sitio y, en Pew, su descargo. El `.metadata.json` de cada tabla dice de quién son los datos de base y cuáles son sus condiciones, como las tablas de COMNAP. Riesgo anotado: Latinobarómetro podría pedir que se saquen. Si lo pide, se sacan las tablas descargables y quedan los gráficos con su cita. Con esto, la "segunda parte" pasa a la primera y las partes 3 y 5 se juntan.
4. **V-Dem**: se baja completo de v-dem.net una vez por año, en marzo, y se guarda solo la Argentina. La línea arranca en **1810**. La tabla sale con CC BY-SA 4.0, declarada como excepción.
9. **Lo provincial**: **solo el país y las regiones**. Sin mapa provincial: la parte 6 sale del plan.

Quedan para el autor la 2 (fuentes no nacionales), la 5 (colores), la 6 (tarjetas con cifras), la 7 (cortes de método), la 8 (incertidumbre) y la 10 (nombre). Las cuatro bajadas (V-Dem y los microdatos de Latinobarómetro, LAPOP y Pew) se hacen con la aprobación del autor para cada una, como pide `CLAUDE.md` para las descargas.

## V-Dem, bajado (28 de noviembre de 2026)

Con la aprobación del autor, `scripts/democracia_vdem.py` dejó en `datos/manual/` la Argentina de V-Dem v16: `democracia_vdem.csv` (4.760 filas: año, variable, valor y los dos límites de la banda) y `democracia_vdem_variables.csv` (las 23 variables, qué mide cada una, desde qué año y si tiene banda). Las tres últimas se sumaron el 28 de noviembre de 2026 para explicar la libertad de religión ("La libertad de religión de V-Dem", más abajo). Se corre así: `python scripts/democracia_vdem.py --cache CARPETA`, con la carpeta fuera del repositorio y `python -m pip install rdata`.

- **De dónde**: del paquete público de V-Dem para R en GitHub (`vdeminstitute/vdemdata`, etiqueta V16), que trae el mismo archivo país-año Full+Others v16 (34 MB). v-dem.net pide un formulario con correo, género y el boletín, y el paquete no. El programa controla la huella del archivo y ocho cifras conocidas: da igual que Our World in Data.
- **Las bandas**: son el intervalo de 68% de mayor densidad posterior, más o menos un desvío estándar a cada lado, en las variables y en los índices (codebook v16, pp. 32 y 40). En la herramienta se rotulan así, no como "intervalo de confianza" a secas. La caída de la democracia liberal de 2023 a 2025 se ve con esas bandas: no se tocan.
- **La libertad de religión** (`v2clrelig`, en la escala del modelo, más alto es más libertad) baja de 2,548 en 2023 a 1,401 en 2024 y 2025. Hasta ahora ninguna nota la había mirado. Las bandas se tocan apenas (1,744 a 3,166 en 2023 y 0,886 a 1,817 en 2025). La nota de la herramienta tiene que decir eso con el mismo cuidado que el resto, y buscar en el Democracy Report o en el codebook qué la explica antes de escribir nada.
- **Una corrección del informe**: el 0,626 a 0,410 que daba como "componente deliberativo" es el índice de democracia deliberativa. El componente va de 0,706 a 0,523. Quedó corregido en el informe.
- **Lo subnacional** (`v2elsnlsff`, `v2clrgunev`) mide cuán parejas son las regiones, no una cifra por provincia, como decía la investigación.

## Las encuestas: lo publicado, en una tabla (28 de noviembre de 2026)

`datos/manual/democracia_encuestas.csv` tiene 146 cifras que las encuestas publicaron en sus informes, solo las de estado "Primaria" en la investigación. Cada una va con su fuente, año, meses de campo cuando se conocen, territorio, indicador, valor, unidad, universo, documento, lugar (página, tabla o gráfico), dirección y nota. Las transcribió un programa de una sola vez, desde la investigación, y la tabla queda como fuente a mano, como `mesas_jurisdiccion.csv`.

- **Latinobarómetro**: el apoyo en las 25 mediciones y la satisfacción en las 24 oleadas, con la nota de la oleada 2000, que la p. 34 rotula 1999, y la de 2023, anterior a la elección. También ocho cifras de 2024 que están en la prosa del informe. Los católicos de 2024 llevan una advertencia: la prosa dice 63% y el gráfico de la p. 113 parece decir 52.
- **Pew**: la religión de 2013-14 y 2024, con una nota en las preguntas que Pew dice que no se comparan, y la satisfacción en siete años. También la libertad de expresión en tres años, con el aviso de que esas filas se realinearon a mano y hay que mirarlas antes de publicar, y los dos índices de restricciones a la religión de 2023.
- **LAPOP**: las dos series de los Spotlights (B3 y B47A), con la ronda telefónica de 2021 marcada en cada fila, y el promedio de 2026 en la escala de 1 a 7, que es otra medida.
- **CONICET**: el total del país (tabla 6) y las seis regiones (tabla 7) de 2008 y 2019. Donde la tabla 5 da otra cifra, la nota la escribe. **Encontré un problema nuevo**: en la Patagonia 2019, católicos, sin filiación y evangélicos suman 100,1 (51,3 + 24,4 + 24,4), sin lugar para otras religiones. El 24,4 repetido parece un error de la tabla 7. Queda aceptado con su motivo en `prueba_democracia.py` hasta consultarlo.

`python scripts/prueba_democracia.py` controla las dos tablas, sin red. En las encuestas revisa:

- las columnas;
- que cada fila tenga su documento, su lugar y una dirección https;
- que no haya filas repetidas ni porcentajes fuera de 0 a 100;
- que no haya punto y coma en las notas;
- que estén las 24 oleadas de Latinobarómetro y la medición de 2026;
- que estén las seis regiones del CONICET y que no pasen de 100;
- que la ronda telefónica de LAPOP y las preguntas de Pew que no se comparan lo digan en la nota.

En V-Dem revisa los años seguidos y que cada valor quede dentro de su banda. También comprueba que el control marque una tabla rota a propósito.

**Cómo se bajan los microdatos** (revisado el 28 de noviembre de 2026, sin bajar nada):

- **Latinobarómetro**: cada oleada se baja de su página, sin formulario ni cuenta. Es un archivo con todos los países, en Stata, SPSS y, según el año, CSV, R o SAS. Por ejemplo, `documents/LAT-2024/latinobarometro-2024-stata-v20250817.zip`. Los tamaños no figuran. No hay un archivo con todas las oleadas juntas: la "serie de tiempo" es el diccionario XLSX que dice cómo se llama cada pregunta en cada oleada.
- **LAPOP**: los archivos de la Argentina de 2008 a 2023 son de la versión gratis, pero para bajarlos hay que aceptar un acuerdo de uso y elegir "Free" o entrar con una cuenta. Aceptar ese acuerdo lo tiene que hacer el autor. El de 2026 por país no apareció: solo el archivo de todos los países juntos.
- **Pew**: hace falta una cuenta de Pew, que crea el autor. Con ella se bajan "Religion in Latin America" (2013-14) y la encuesta Spring 2024.

**Lo que se bajó el 28 de noviembre de 2026**, con la aprobación del autor, a una carpeta fuera del repositorio:

- **LAPOP, nueve rondas de la Argentina.** Al bajar, se aceptó el acuerdo de uso de LAPOP: investigación sin fines comerciales, no pasar las bases completas a otros y citar cada ronda. Datina publica solo agregados. Las rondas 2008, 2010, 2012, 2014, 2016/17, 2018/19 y 2021 salen del repositorio viejo (`lapop.app.vanderbilt.edu/datasets/get/ARCHIVO`). La de 2023 y el archivo regional de 2026 (25.277 casos, 1.031 de la Argentina) salen del sitio nuevo del CGD, como usuario gratis ("Free User", `vanderbilt.edu/center-for-global-democracy/data/?lp_download=NÚMERO`). Cada archivo tiene su DOI en la página de la ronda. La de 2023 trae también su informe técnico y el cuestionario.
- **Pew, desde la ARDA** (Association of Religion Data Archives), que publica las bases de Pew sin cuenta. Al bajar se aceptan dos textos. El de la ARDA pide citarla junto a quien hizo la encuesta. El de Pew (la licencia de uso de las bases que Pew donó a la ARDA) es más estricto: da el uso solo para investigación o uso personal sin fines comerciales, no deja pasar los datos a nadie, y permite "incorporar porciones limitadas" de los datos en publicaciones de investigación o periodísticas, con la cita de Pew, sin atribuirle a Pew una posición política y, si hay recomendaciones de política, con su descargo. Datina publica solo porcentajes, sin fines comerciales, con la cita: es la lectura más cercana a "porciones limitadas". La licencia termina cuando termina el uso, y entonces hay que borrar las bases. Se bajaron "Religion in Latin America, 2014" (RELLA13, 1.512 casos de la Argentina, con ponderador `weight`) y once encuestas de primavera de Global Attitudes con la Argentina: 2009, 2010, 2013, 2014, 2015, 2017, 2018, 2019, 2023, 2024 y 2025 (de 800 a 1.035 casos cada una). Pew pide además su descargo ("Pew Research Center bears no responsibility for the analyses or interpretations of the data presented here").
- **Lo que falta de Pew**: 2002, 2007 y 2008 no están en la ARDA, y 2026 todavía no salió. Para esas hace falta la cuenta de Pew. El formulario de Pew tiene una verificación contra robots, que tiene que pasar el autor en su navegador.

## Latinobarómetro desde los microdatos (28 de noviembre de 2026)

Con la aprobación del autor se bajaron las 24 oleadas en Stata, de la página de cada una, sin formulario: 119 MB, fuera del repositorio. También se bajó el diccionario de la serie de tiempo. `scripts/democracia_latinobarometro.py --fuentes CARPETA` lee el archivo en castellano de cada oleada, toma la Argentina (país 32) con su ponderador y busca en el diccionario cómo se llama cada pregunta ese año. Deja `datos/manual/democracia_latinobarometro.csv`, con 773 filas de agregados de la Argentina: año, territorio, pregunta, respuesta, porcentaje, casos de la respuesta y casos del país. Toma cuatro preguntas: apoyo, satisfacción, religión y confianza en la Iglesia. Las regiones van en otra tabla ("Las regiones de Latinobarómetro", más abajo). Los microdatos no entran al repositorio.

- **Reproduce lo publicado.** El apoyo y la satisfacción de las 24 oleadas dan las cifras del Informe 2024 con una diferencia de un punto o menos (por ejemplo, 2002 da 8,3% de satisfacción y el informe publica 8). Hay tres excepciones, anotadas en `DIFERENCIAS` con su valor: el apoyo de 2000 (69,9 contra 71), de 2016 (69,8 contra 71) y de 2017 (66,5 contra 68). Si otra cifra se aleja más de un punto, el programa frena.
- **Los católicos de 2024 son 63,0%.** Coincide con la prosa del informe: el 52 que parecía decir el gráfico era un error de lectura. La tabla de cifras publicadas ya lo dice.
- **Las etiquetas** de varias oleadas vienen con la codificación rota ("mã¡s"). El programa las arregla antes de compararlas.
- `prueba_democracia.py` controla también esta tabla: que los porcentajes de cada oleada y pregunta sumen 100, que estén las 24 oleadas y que sea solo de la Argentina.

## Las regiones de Latinobarómetro (28 de noviembre de 2026)

La variable de región de cada oleada (REG) cambia de nombre y de corte. A veces trae la región ("AR: Cuyo/Cuyo"), a veces la provincia ("AR: Cuyo/Mendoza") y a veces una etiqueta que no dice dónde: "Interior del País", "Capital Federal" para todo el Gran Buenos Aires, un código vacío en 2024. Desde 1997 cada oleada trae también la ciudad (CIUDAD), con su provincia ("AR: Buenos Aires-Lanús"). Con las dos se arma `datos/manual/democracia_latinobarometro_regiones.csv`.

**El esquema son las seis regiones del INDEC**, las de la EPH, que ya usa el sitio: Gran Buenos Aires (la CABA y los 24 partidos del conurbano), Pampeana (el resto de Buenos Aires, Córdoba, Santa Fe, Entre Ríos y La Pampa), Noroeste, Noreste, Cuyo y Patagonia. Hay tres diferencias con otras fuentes, y el autor puede cambiarlas:

- Latinobarómetro pone Entre Ríos en el Noreste y, en 2023, La Rioja en Cuyo. Aquí van en la Pampeana y en el Noroeste.
- Pilar, Escobar, Presidente Perón, General Rodríguez, Marcos Paz y Cañuelas quedan fuera de los 24 partidos del INDEC y van en la Pampeana.
- **No son las seis regiones del CONICET** (AMBA, Centro, NEA, NOA, Cuyo y Patagonia) de `democracia_encuestas.csv`. Para mostrarlas juntas hace falta saber cómo arma el CONICET su AMBA y su Centro.

**Cómo se asigna cada persona** (`scripts/democracia_latinobarometro.py`):

1. La provincia de cada ciudad, y si es del conurbano, están en `datos/manual/democracia_latinobarometro_lugares.csv`: 405 filas, una por cada forma en que aparece escrita una ciudad. Una ciudad con casos que no está ahí frena el programa. Carmen de Patagones va en Río Negro: forma un aglomerado con Viedma que el INDEC pone en la Patagonia, y la encuesta lo anota así.
2. Cuando REG nombra una región o una provincia, manda REG. La ciudad sirve para separar el conurbano del resto de Buenos Aires, para las etiquetas que no dicen región y para la provincia.
3. Cuando la ciudad y REG no coinciden, casi siempre es un homónimo mal etiquetado en la ciudad: Rawson de San Juan anotado en Chubut, Maipú de Mendoza anotado en Buenos Aires, Mercedes y San Roque de Corrientes, Monteagudo de Tucumán anotado en Misiones, El Talar de Jujuy anotado en Buenos Aires. Son 15 grupos, de 10 a 51 personas cada uno, en 2003, 2004, 2018, 2023 y 2024. Cada grupo tiene su motivo en `datos/manual/democracia_latinobarometro_correcciones.csv`. En tres no se sabe la provincia y se toma la región de REG. Una discrepancia nueva sin fila ahí frena el programa. Si REG nombra otra provincia de la misma región (Villa Manzano anotada en Neuquén y no en Río Negro), manda REG sin corrección.
4. **Quedan fuera de las regiones 1995** (no trae región ni ciudad), **1996** (las dos dicen "No documentado") **y 2020**. En 2020, REG y la ciudad no coinciden en 180 de los 1.200 casos, y en bloques enteros: personas de ciudades del Gran Buenos Aires anotadas en Cuyo, en Salta o en Santa Cruz. Con lo que trae la base no se pudo determinar cuál de las dos está bien (falta mirar la ficha técnica de 2020). Las tres oleadas siguen en la tabla del país.

Se miraron una por una las ciudades de las etiquetas que no dicen región, donde la ciudad decide sola. Son "Interior del País" de 1998 (Córdoba, Rosario, Mendoza y Tucumán), "Interior del Pais" de 2023 (el interior de Buenos Aires, Colón de Entre Ríos y Leandro N. Alem de Misiones) y el código vacío de 2024 (solo el interior de Buenos Aires). Las tres son coherentes. Hay tres grupos de unos 50 casos donde manda REG sin un homónimo que lo explique:

- "Gran Rosario" en el Nordeste de 2003, junto a Gran Resistencia y Gran Posadas: puede ser Gran Corrientes;
- "Tucuman-Tucuman" en Corrientes de 2018;
- "Corrientes-Villa Cordoba" en la Pampeana de 2024, junto a ciudades de Córdoba y Santa Fe: por su tamaño puede ser la ciudad de Córdoba, que esa oleada no nombra de otra forma.

**Los períodos se fijaron antes de mirar los resultados**, de a cuatro oleadas (cinco la primera): 1997-2002, 2003-2006, 2007-2010, 2011-2016 y 2017-2024. Al juntar oleadas, el ponderador de cada una se divide por su promedio en la Argentina, y así cada oleada pesa por sus casos. Cada pregunta se resume en una proporción, igual en todas las oleadas: apoyo (la democracia es preferible), satisfacción (muy y más bien satisfecho), católicos y confianza en la Iglesia (mucha y algo). "No sabe" y "no contesta" quedan en el denominador. La tabla tiene 140 filas: cinco períodos, cuatro preguntas y siete territorios.

**Cada región se compara con el país en sus mismas oleadas** (`pais_mismas_oleadas`), no con la fila Argentina del período. En 1997-2002 hay regiones sin casos en todas las oleadas. Ahí la diferencia cambia la lectura. La satisfacción del Noreste, de 2001 y 2002, es 21,5%: contra 33,2% del país en las cinco oleadas parece 12 puntos más baja, y contra 14,3% del país en esas dos oleadas es 7 puntos más alta. `pais_mismas_oleadas` es el país en las oleadas de la región, con el mismo peso que cada oleada tiene en ella. En los otros cuatro períodos las seis regiones tienen casos en todas las oleadas, y las dos cifras del país se separan hasta 4 puntos. **El autor decidió el 28 de noviembre de 2026 dejar el primer período como está**, sin partirlo ni sacar las regiones que no tienen todas sus oleadas. Las otras dos opciones eran partirlo en 1997-2000 (sin Noreste ni Patagonia) y 2001-2002 (las seis regiones), o sacar esas cifras. Con eso, la herramienta tiene que mostrar en 1997-2002 de qué oleadas sale cada región y compararla con el país en esas mismas oleadas (`pais_mismas_oleadas`), nunca con la fila Argentina del período.

**El mínimo es de 100 casos sin ponderar** por celda: con menos, la celda no lleva cifra. Hoy ninguna queda debajo. Las más chicas son el Noreste y la Patagonia de 1997-2002, con 172 casos cada una. Con 172 casos, el margen de una proporción cercana a 50% es de unos 7,5 puntos con 95% de confianza, sin contar el efecto del diseño. Con los 2.750 del Gran Buenos Aires de ese período es de unos 2 puntos.

**El límite que la cifra no muestra es la composición.** La muestra de Latinobarómetro no está diseñada por región, y las ciudades sorteadas cambian en cada oleada. El Noreste de 1997-2002 es solo Misiones, en 2001 y 2002. La Patagonia de ese período es solo Neuquén y Río Negro, y el Cuyo de 1997-2002 y de 2011-2016 es solo Mendoza. De 1997 a 2000 no hay casos en el Noreste ni en la Patagonia. Por eso cada fila dice de qué oleadas (`oleadas`) y de qué provincias (`provincias`, con sus casos) salen los suyos, y la herramienta tiene que mostrarlo junto a la cifra. Un cambio entre dos períodos de una región puede venir de que cambiaron las ciudades encuestadas.

**Contra el CONICET**, que mide otra cosa en otro año, los católicos por región dan parecido. El CONICET de 2008 contra 2007-2010 y el de 2019 contra 2017-2024 se separan entre 1 y 7 puntos en cada región. El orden es el mismo en las dos fuentes: el Noroeste tiene la mayor proporción y la Patagonia la menor. El AMBA del CONICET da entre 6 y 7 puntos menos que el Gran Buenos Aires de aquí en los dos años. Ninguna región se aleja como para revisar su asignación.

`prueba_democracia.py` controla:

- que estén los cinco períodos, las cuatro preguntas, el país y las seis regiones;
- que ninguna celda tenga menos de 100 casos;
- que las provincias de cada región sumen sus casos;
- que las regiones más los casos sin región den los del país en cada período;
- que cada región traiga el país en sus mismas oleadas, y el país no.

Además rompe la tabla a propósito, sacando una región, achicando una celda y borrando una comparación, y controla que lo marque.

## LAPOP desde los microdatos (28 de noviembre de 2026)

`scripts/democracia_lapop.py --fuentes CARPETA` lee las nueve rondas de la Argentina (2008, 2010, 2012, 2014, 2016/17, 2018/19, 2021, 2023 y 2026) y deja dos tablas en `datos/manual/`. Los microdatos quedan fuera del repositorio.

**`democracia_lapop.csv`**, la Argentina por ronda: 52 filas, una por ronda y pregunta. Las preguntas son:

- apoyo a la democracia (ING4, 5 a 7 en la escala de 1 a 7);
- satisfacción (PN4, muy satisfecho y satisfecho);
- derechos básicos protegidos (B3) y confianza en las elecciones (B47A), 5 a 7;
- confianza en la Iglesia Católica (B20), 5 a 7;
- católicos y sin religión (Q3C, Q3CN en 2019 y 2023).

Cada fila trae el porcentaje, el promedio de la escala, el margen, los casos, el universo, el modo, el archivo y su DOI. El DOI es el de la página de donde se bajó cada archivo: el repositorio viejo de 2008 a 2021 (por ejemplo, 10.15695/lapop/GBHH6752 en 2019) y el sitio del CGD en 2023. El archivo regional de 2026 no tiene DOI propio.

- **Reproduce lo publicado.** Las 13 cifras que LAPOP publicó para la Argentina (B3 de 2008 a 2021, B47A de 2012 a 2021 y el promedio de 5,39 de ING4 en 2026) dan exactas. Si una se separa más de 0,15, el programa frena.
- **La base son las respuestas válidas**, como en los informes de LAPOP. Latinobarómetro, en cambio, deja "no sabe" y "no contesta" en el denominador. Por eso las dos fuentes no se comparan en nivel: cada una se lee contra sí misma.
- **El margen sale del diseño de la muestra** (estratos y unidades primarias, por linealización), como pedía este plan. Va de 2 a 5 puntos en el país. Con un muestreo simple daría menos, porque la muestra está en conglomerados.
- **Preguntas a media muestra.** En 2012 la satisfacción se preguntó a la mitad (735 casos), y en 2021, la satisfacción, B3 y B47A también (cerca de 1.450). Las mitades se reparten parejo entre los estratos, así que son al azar. La satisfacción de 2012 da 68,8%, bastante más que 45,9% en 2010 y 58,8% en 2014: es lo que da la base, y queda con su margen (4 puntos).
- **Cortes de método** (decisión 7, pendiente):
  - 2021 fue telefónica, a celulares, con otro marco muestral;
  - el universo es la edad de votar: 18 años hasta 2012 y 16 desde 2014, por la ley de noviembre de 2012 (las bases de 2014 en adelante tienen decenas de casos de 16 y 17 años). Las cifras publicadas de LAPOP de 2014, 2017 y 2019 en `democracia_encuestas.csv` decían 18 años y se corrigieron a 16;
  - la pregunta de religión cambia de Q3C a Q3CN en 2019, con otras categorías. Los católicos bajan de 68,7% en 2017 a 56,8% en 2019, y los sin religión suben de 13,4% a 23,9%. Pew muestra un cambio parecido entre 2013-14 y 2024, pero el salto de una ronda a la otra puede venir en parte del cambio de pregunta;
  - 2026 es cara a cara, pero con una muestra nueva, armada sobre el último censo, y más chica (1.031 casos), del archivo de los 21 países (informe técnico general de la ronda, versión 4.0).
- 2008 no tiene religión ni B47A. 2019, 2021 y 2026 no tienen B20.

**`democracia_lapop_regiones.csv`**: las seis regiones del INDEC y el país en tres períodos, con las mismas columnas y reglas que Latinobarómetro (`pais_mismas_oleadas`, mínimo de 100 casos, provincias de cada celda) y además el margen.

- Los períodos se fijaron antes de mirar los resultados, de a tres rondas cara a cara: 2008-2012, 2014-2019 y 2023-2026.
- **2021 queda fuera de las regiones**: fue telefónica, con otro marco, y la base no trae la provincia.
- **La región sale de la provincia de cada persona, no del estrato de LAPOP**, que cambia entre rondas. La Pampa está en el estrato de Buenos Aires en 2012 y en el de Centro en 2014, y La Rioja en Cuyo en 2008. El estrato se usa como control: si no es compatible con la región, el programa frena.
- En Buenos Aires, el municipio dice si es de los 24 partidos (`datos/manual/democracia_lapop_lugares.csv`, 74 filas: los partidos y las localidades que nombran algunas rondas, como Banfield o San Justo). En 2012 a 2019 la división de LAPOP entre "AMBA" y "Provincia de Buenos Aires" coincide con los 24 partidos. En 2008 y 2010, Pilar, Escobar, Campana, Zárate, La Plata y General Pueyrredón van a la Pampeana. En 2008 la base no trae la CABA, y el municipio Avellaneda tiene 134 casos, unas diez veces lo que le toca al partido: casi seguro reúne a la Capital, pero no hay cómo separarla (el tamaño del lugar no coincide con ese bloque). Va en el Gran Buenos Aires con la provincia "CABA o Avellaneda".
- Patagones va en la Pampeana, porque LAPOP lo anota en Buenos Aires. En Latinobarómetro va en Río Negro, porque esa encuesta lo anota así.
- **La muestra de LAPOP sí está estratificada por región**, a diferencia de Latinobarómetro, pero no todas las provincias entran en cada ronda. Por ejemplo, la Patagonia de 2014-2019 es solo Neuquén y Río Negro. Cada fila dice de qué provincias salen sus casos.
- Cuatro celdas quedan sin cifra por tener menos de 100 casos: la Patagonia en confianza en las elecciones de 2008-2012 (70 casos, solo de 2012) y en confianza en la Iglesia, católicos y sin religión de 2023-2026 (unos 72, solo de 2023).
- Los márgenes de las regiones van de 2 a 12 puntos. La diferencia entre una región y el país muchas veces queda dentro del margen, y la herramienta tiene que mostrarlo.

`prueba_democracia.py` controla las dos tablas:

- las nueve rondas, sin filas repetidas;
- los casos y los márgenes;
- que cada fila diga su universo, su modo, su archivo y su DOI (2026 no tiene DOI propio);
- que 2021 diga que fue telefónica;
- en las regiones, lo mismo que en Latinobarómetro, salvo las cuatro celdas sin cifra, anotadas en la prueba.

También rompe la tabla a propósito y controla que lo marque.

## Pew desde los microdatos (28 de noviembre de 2026)

`scripts/democracia_pew.py --fuentes CARPETA` lee doce bases de Pew bajadas de la ARDA y deja `datos/manual/democracia_pew.csv`: 53 filas, una por encuesta y pregunta. Las bases son "Religion in Latin America" (2013-14) y las encuestas de primavera de Global Attitudes con la Argentina: 2009, 2010, 2013, 2014, 2015, 2017, 2018, 2019, 2023, 2024 y 2025.

- **La base son todas las personas encuestadas**, con "no sabe" dentro del denominador y el ponderador de Pew, como en sus informes.
- **Reproduce lo publicado.** Las 19 cifras que Pew publicó para la Argentina y que están en estas bases dan a menos de un punto: seis de religión de 2013-14, la satisfacción de 2017 a 2025, la libertad de prensa, de expresión y de internet de 2019 y 2024, y la importancia de la religión de 2024. Si una se separa más de un punto, el programa frena. La columna `publicado` dice cuál es.
- **Cinco cifras publicadas no están en las bases de la ARDA**: la satisfacción de 2013 (57%) y las cuatro libertades de 2015. Quedan como cifras publicadas en `democracia_encuestas.csv`.
- **Pew por zona**: ver "Las zonas de Pew", más abajo.
- **Lo nuevo, que Pew no publicó para la Argentina**:
  - la importancia de la religión en 2009, 2010, 2015, 2017, 2018, 2019, 2023 y 2025;
  - los católicos y los sin religión de 2009 a 2023, y los evangélicos de 2014 a 2023;
  - la libertad religiosa de 2019.
- **La composición religiosa de 2024 y 2025 no se calcula.** Pew marca esas variables "NOT FOR POINT ESTIMATES" en la base pública. Para 2024 vale la cifra publicada (58% católicos, 24% sin religión).
- **Cortes de pregunta** (decisión 7):
  - de 2009 a 2013, Global Attitudes pregunta si la persona se considera católica, de otra religión cristiana, de otra religión o de ninguna;
  - desde 2014 pregunta cuál es su religión actual, con una lista. Los sin religión son "ninguna" en la primera forma, y ateos, agnósticos y "nada en particular" en la segunda.
- **Global Attitudes y "Religion in Latin America" no dan lo mismo el mismo año.** En 2013-14 los católicos son 71,5% en la de religión (1.512 casos) y entre 73,6% y 76,9% en las de primavera de 2013 y 2014. Los sin religión, 10,9% contra 13,9% y 11,7%. Los evangélicos se separan más: 9% en las de primavera de 2014 y 2015, contra 14,7% en la de religión. Son encuestas distintas, con otra pregunta y otra muestra: no se unen en una línea, y la serie de evangélicos de Global Attitudes no sirve para el nivel. Cada cifra de religión que Pew no publicó lleva una nota en la tabla (`nota`) que lo dice.
- **Las muestras de cada año:**

Todas son cara a cara, de 18 años o más. Lo que cambia es qué parte del país queda fuera, y cada fila lo dice en `universo`. De 2014 a 2025 sale de la base de métodos de Pew por país (`https://www.pewresearch.org/wp-json/prc-api/v2/interactive?slug=international-methodology-database`). Lo anterior sale de la metodología de cada informe: 2009 y 2010 del informe de cada año, 2013 de "Worldwide, many see belief in God as essential to morality" (2014) y "Religion in Latin America" de su apéndice A.
  - 2009 y 2010: muestra nacional, sin exclusiones declaradas.
  - 2013 a 2017: sin la población rural dispersa (8,8% en 2013 y 6,5% en 2014).
  - 2018 y 2019: también sin la población en instituciones (2018) o las localidades menos pobladas (2019). La base de Pew da el mismo campo para los dos años (22 de mayo a 10 de julio). Como puede ser un error de la base, el campo de 2018 queda vacío en la tabla.
  - 2023: además, sin el Gran Salta, por una emergencia sanitaria.
  - 2025: sin los municipios poco poblados, las zonas fuera de un municipio y las viviendas colectivas.
  - "Religion in Latin America": el 99% de la población adulta, sin Tierra del Fuego, zonas inaccesibles o poco pobladas ni pueblos de menos de 400 habitantes.

`prueba_democracia.py` controla que no haya filas repetidas, que cada cifra publicada quede a menos de un punto, que no haya composición religiosa en 2024 ni 2025 y que cada fila diga su universo y su archivo. También rompe la tabla a propósito y controla que lo marque.

## Las zonas de Pew (28 de noviembre de 2026)

`scripts/democracia_pew.py` deja también `datos/manual/democracia_pew_regiones.csv`: 65 filas, con las mismas columnas y reglas que las regiones de Latinobarómetro (`pais_mismas_oleadas`, mínimo de 100 casos y de dónde sale cada celda).

**Pew no usa las seis regiones del INDEC.** Desde 2017 divide la Argentina en cuatro zonas:

- AMBA;
- Centro;
- Norte, que junta el Noroeste y el Noreste;
- Sur, que junta Cuyo y la Patagonia (Gran Mendoza está en el Sur).

Las cuatro zonas no se pueden llevar a las seis regiones, pero lo de antes sí se lleva a las cuatro (`ZONA_DE`):

- de 2013 a 2015, Pew usa seis regiones (área metropolitana, Pampa, Noroeste, Noreste, Cuyo y Patagonia);
- en 2009 trae la provincia: la Capital y el Gran Buenos Aires van al AMBA y el resto de Buenos Aires, al Centro.

2010 y "Religion in Latin America" no traen la región y quedan fuera.

- **Los períodos se fijaron antes de mirar los resultados**, con los años que tienen región: 2009-2015 (2009, 2013, 2014 y 2015), 2017-2019 y 2023-2025.
- **Las preguntas**: satisfacción con la democracia (desde 2017), importancia de la religión, católicos, sin religión y libertad de expresión (2019 y 2024). Los católicos y los sin religión de 2023-2025 son solo de 2023, porque los de 2024 y 2025 no se calculan.
- **Ninguna celda queda debajo de 100 casos.** La más chica es el Sur en libertad de expresión de 2019, con 118.
- **Sin margen**: las bases de Pew no traen las unidades primarias de todos los años. Con 120 a 350 casos por zona y año, el margen de muestreo simple va de 5 a 9 puntos en un año, y con el diseño es mayor.
- **Lo que muestra**: el Norte es la zona más católica y la que da más importancia a la religión, y el AMBA la menos. En 2009-2015 el Norte tiene 84% de católicos y 4% sin religión, y el AMBA, 69% y 19%. La satisfacción con la democracia casi no cambia entre zonas: todas quedan a menos de 4 puntos del país. Coincide con Latinobarómetro y el CONICET en que el norte del país es lo más católico.
- **Para mostrar las tres encuestas en el mismo mapa**, Latinobarómetro y LAPOP también están en las cuatro zonas ("Las tres encuestas en las cuatro zonas", más abajo).

`prueba_democracia.py` controla las cuatro zonas como las regiones de las otras dos encuestas, salvo la satisfacción y la libertad de expresión de 2009-2015, que Pew no preguntó en esos años.

## Las tres encuestas en las cuatro zonas (28 de noviembre de 2026)

Pedido del autor del 28 de noviembre de 2026: un mapa común para las tres encuestas. Como Pew solo llega a cuatro zonas, Latinobarómetro y LAPOP se llevan a esas mismas zonas, juntando sus regiones del INDEC (`ZONA_DE_REGION`):

- Gran Buenos Aires pasa a AMBA;
- Pampeana pasa a Centro;
- Noroeste y Noreste pasan a Norte;
- Cuyo y Patagonia pasan a Sur.

`democracia_latinobarometro.py` y `democracia_lapop.py` dejan `democracia_latinobarometro_zonas.csv` (100 filas) y `democracia_lapop_zonas.csv` (105 filas). Tienen las mismas columnas, períodos y reglas que sus tablas por región, que no cambian. Ninguna celda queda debajo de 100 casos: las cuatro celdas de la Patagonia de LAPOP que no tenían cifra la tienen en el Sur.

**Dos diferencias de definición:**

- **El AMBA de Pew puede no ser el mismo Gran Buenos Aires.** En 2018 Pew lo llama "AMBA - 25 Partidos", y aquí el Gran Buenos Aires es la CABA y los 24 partidos del INDEC.
- **No está confirmado dónde pone Pew a La Pampa.** En 2009 y de 2013 a 2015 la pone en la Pampa, es decir en el Centro, igual que aquí.

**Lo que dan las tres juntas:**

- **Católicos.** El Norte es la zona más católica en las tres encuestas: entre 74% y 75%, contra 64% a 66% en el país, en Latinobarómetro 2017-2024, LAPOP 2014-2019 y Pew 2017-2019. El AMBA y el Sur quedan por debajo del país.
- **Satisfacción con la democracia.** Ninguna zona se separa del país de la misma forma en las tres encuestas. En el último período el Norte da 4 puntos menos que el país en Latinobarómetro, 3 más en LAPOP y 1 menos en Pew. Esas diferencias caben dentro del margen: no hay una geografía de la satisfacción que las tres encuestas confirmen.
- **Las tres se comparan entre zonas, no en nivel.** Cada encuesta tiene otra pregunta, otro año y otra base (Latinobarómetro y Pew dejan "no sabe" en el denominador, LAPOP no). El mapa común compara cómo se ordenan las zonas dentro de cada encuesta, no el porcentaje de una contra el de otra.

`prueba_democracia.py` controla las dos tablas nuevas como las regiones: las cuatro zonas y el país en cada período y pregunta, el mínimo de casos, que las zonas y los casos sin región den los del país, y que cada zona traiga el país en sus mismos años.

## Las maquetas (28 de noviembre de 2026)

`docs/roadmap/maqueta-democracia/` tiene dos propuestas sobre un mismo esqueleto, con datos de verdad. Sus capturas en 1440 y 390 píxeles quedan en `capturas/`, fuera del repositorio por `.gitignore`:

- `maqueta.py` toma `sitio/rutas.html`, con la barra, el pie y el CSS de verdad, y le cambia la sección por `seccion.html`;
- los datos salen de las tablas de `datos/manual/`, sin ninguna cifra ni año escrito a mano;
- no toca `sitio/`: la maqueta se sirve aparte.

Se borra al integrar la herramienta.

**El esqueleto**, el de Rutas comerciales y Migración interna:

- un conmutador con tres vistas de una palabra (Expertos, Encuestas y Creencias) y un selector de pregunta;
- la tira de cuatro tarjetas;
- el gráfico grande y, al costado, el panel por zona;
- la frase que interpreta;
- abajo, las seis regiones de Latinobarómetro por período y las notas académicas;
- "Ver tabla", las fuentes y "Límites de estos datos".

En Encuestas, cada encuesta va en su propio panel, con su pregunta y su base, y nunca en una línea con otra. Las notas académicas son recuadros pendientes, porque ningún trabajo está leído entero. La condición del autor sobre 1997-2002 se ve en la tabla de regiones: el Noreste y la Patagonia dicen "solo 2001 y 2002" y el país en esos años.

**Lo que cambia entre las propuestas** (las decisiones 5, 6 y 8):

| | A | B |
|---|---|---|
| Tarjetas | con cifras ("73%") | con frases ("Casi igual en 2026") |
| Encuestas | un color por encuesta (Latinobarómetro celeste, LAPOP gris, Pew amarillo del sol) | un solo color, con una forma por encuesta (círculo, cuadrado, rombo) |
| Margen | en cada punto y en las zonas | solo en las zonas |
| Mapa de zonas | geográfico, con el AMBA ampliado al costado | cuatro cuadros en su lugar aproximado |

En las dos, una zona que se separa del país menos que el margen va rayada, como el signo indeterminado de Migración interna. Latinobarómetro y Pew no tienen margen con el diseño de la muestra: el suyo es el de muestreo simple, un piso, y la nota lo dice.

**Lo que apareció al armarlas:**

- **Latinobarómetro 2020 da 41% de católicos**, contra 65% en 2018 y 68% en 2023, con 31% sin religión y 11% que no contesta. Es la misma oleada en la que la región y la ciudad no coinciden. En la maqueta va hueca, con su nota. Hay que decidir si entra en la serie de religión.
- **La libertad de religión de V-Dem (`v2clrelig`) no está en una escala de 0 a 1**, como los índices: es una medida sin límites fijos. No se puede poner en la misma lista que los componentes, y queda fuera de la maqueta hasta revisar su caída.
- **Desde 1900, V-Dem nunca clasifica a la Argentina como democracia liberal**: 46 años de democracia electoral, 64 de autocracia electoral y 16 de autocracia cerrada.

**El autor eligió la propuesta A el 28 de noviembre de 2026**, en sus cuatro puntos. Con eso quedan respondidas las decisiones 5 (colores), 6 (tarjetas) y 8 (incertidumbre):

- tarjetas con cifras, como Rutas comerciales;
- un color por encuesta: Latinobarómetro celeste, LAPOP gris, Pew amarillo del sol y V-Dem celeste fuerte, siempre con el nombre al lado;
- el margen en cada punto de los gráficos y en las zonas;
- el mapa de la Argentina con el AMBA ampliado al costado.

Quedan para el autor la 2 (fuentes no nacionales), la 7 (cortes de método), la 10 (nombre), si Latinobarómetro 2020 entra en la serie de religión y qué hacer con la libertad de religión de V-Dem.

## Respuestas del autor sobre las maquetas (28 de noviembre de 2026)

- **Dos herramientas, no una** (decisión 10): "una cosa es democracia y otra religión o creencias".
  - **Salud democrática**, con la pregunta "¿Qué piensan los argentinos de la democracia?" debajo del título: V-Dem y las encuestas de apoyo y satisfacción, con las vistas Expertos y Encuestas. El nombre lo eligió el autor sabiendo que puede leerse como un juicio: los textos de la página siguen en tono neutro.
  - **Mapa de creencias**, con la pregunta "¿En qué creen los argentinos?": la religión de las tres encuestas y del CONICET, por año y por zona, la libertad de religión de V-Dem y los índices de restricciones de Pew.
  - Las dos usan el esqueleto y las decisiones de la propuesta A, y se enlazan entre sí.
- **Cortes de método** (decisión 7): no se sacan ni cambian de forma. Se aclaran, con el mismo criterio en todas las fuentes: una nota junto al punto y en la tabla, que dice qué cambió (LAPOP 2021 por teléfono, LAPOP 2026 con muestra nueva, Pew 2013-14 contra 2024, la pregunta de religión de LAPOP desde 2019 y la de Pew desde 2014).
- **Latinobarómetro 2020 en religión**: entra, hueco y con su nota. No es un cambio de método sino una oleada en duda (la región y la ciudad no coinciden, y 11% no contesta la religión): por eso va distinto de los cortes.
- **Fuentes no nacionales** (decisión 2): se aceptan sin aviso en la página. Se citan como cualquier fuente.
- **Libertad de religión de V-Dem**: investigar por qué bajó de 2,5 en 2023 a 1,4 en 2024 (codebook e informe de V-Dem) y mostrarla aparte, en su propio gráfico y con su escala, en Mapa de creencias.

Con esto quedan respondidas las diez decisiones. Lo que sigue: investigar la libertad de religión de V-Dem y leer los trabajos académicos, y después integrar las dos herramientas, una por vez.

## La libertad de religión de V-Dem (28 de noviembre de 2026)

En V-Dem v16 la libertad de religión de la Argentina (`v2clrelig`) baja de 2,55 en 2023 a 1,40 en 2024, y sigue en 1,40 en 2025. Parece una caída enorme, pero sale de un solo experto.

**Qué mide.** La pregunta es "Is there freedom of religion?": si las personas y los grupos pueden elegir una religión, cambiarla, practicarla en privado o en público y hacer proselitismo en paz sin restricciones de las autoridades. Tiene cinco respuestas: 0 no se respeta, 1 poco, 2 en parte, 3 en general (restricciones menores, en pocos casos aislados) y 4 plenamente. Varios expertos contestan por país y por año. Un modelo estadístico junta sus respuestas y las lleva a una escala sin límites fijos: esa es `v2clrelig`. Por eso no se compara con los índices de 0 a 1.

**Lo que pasó en 2024**, en la base completa (variables `_mean`, `_nr`, `_ord` y `_osp`):

- contestaron nueve expertos, la misma cantidad que desde 2021 (la base no dice si son las mismas personas);
- en 2023 los nueve respondieron 4, "plenamente": el promedio da 4,00;
- en 2024 el promedio da 3,89, que con nueve respuestas solo puede ser ocho 4 y un 3. Un experto bajó su respuesta un escalón, de "plenamente" a "en general";
- la categoría del medio de los expertos (`v2clrelig_ord`) sigue en 4, "plenamente", como todos los años desde 2010;
- en la escala de la pregunta (`v2clrelig_osp`), el valor baja de 3,93 a 3,57, con una banda de 3,37 a 3,83: entre "en general" y "plenamente".

**Por qué en la escala del modelo cae tanto.** Cerca del techo casi no hay diferencias entre países, y con pocos expertos un solo cambio de respuesta mueve mucho la estimación. Lo mismo pasa con Uruguay, que también baja en 2024 (de 2,33 a 1,60). Los valores además se repiten en tramos de varios años (2018 a 2023 son iguales): los expertos cambian su respuesta pocas veces.

**El dato no dice por qué** ese experto cambió su respuesta: V-Dem no publica las respuestas una por una ni sus motivos. El informe de V-Dem de 2026 (Democracy Report), cuando habla de la Argentina, nombra la libertad de expresión, los medios y las organizaciones de la sociedad civil, no la religión: la caída de la libertad de religión que comenta es la de Estados Unidos. La lectura correcta es que la libertad de religión sigue "plenamente" respetada según la mayoría de los expertos, con una de nueve respuestas que la puso un escalón abajo desde 2024.

**Cómo se muestra en Mapa de creencias** (decisión del autor: aparte, en su propio gráfico y con su escala):

- la línea en la escala de la pregunta (`v2clrelig_osp`, de 0 a 4), con su banda y los nombres de las cinco respuestas en el eje, no la escala del modelo;
- junto al último año, la nota: "nueve expertos: en 2024 uno pasó de 'plenamente' a 'en general'. La mayoría sigue en 'plenamente'";
- en Salud democrática no va, porque no está en la escala de los índices.

`democracia_vdem.py` guarda ahora también `v2clrelig_osp` (con su banda), `v2clrelig_mean` y `v2clrelig_nr`, y frena si el promedio de 2023 o de 2024, la cantidad de expertos de 2024 o `v2clrelig` de esos dos años no dan lo esperado. La base de V-Dem quedó en `C:\Users\GCBA\Downloads\datina-encuestas\vdem`, fuera del repositorio.

## Salud democrática, integrada (28 de noviembre de 2026)

`salud-democratica.html`, en Herramientas, después de Migración interna. Sigue la propuesta A de las maquetas, con lo que decidió el autor después:

- **Dos vistas**: Encuestas (apoyo y satisfacción) y Expertos (V-Dem, con ocho índices y componentes). La religión va en Mapa de creencias.
- **Encuestas**: cada encuesta en su panel, con su pregunta y su base. El punto de cada medición va siempre igual. Un cambio de método lleva un asterisco y su aclaración debajo del panel, con el mismo criterio en las tres (`NOTAS` en `scripts/democracia_sitio.py`).
- **Las cifras de Latinobarómetro** son las de los microdatos, que tienen casos y margen. Las tres oleadas que se separan del informe en más de un punto lo dicen en su aclaración. La de 2026 es la del informe, sin margen.
- **El margen**: el de LAPOP sale del diseño de la muestra. El de Latinobarómetro y Pew es el de una muestra simple, un piso, y la página lo dice.
- **Las zonas** son las cuatro de Pew, con el mapa y el AMBA ampliado. Por encima del país van en celeste y por debajo en gris, no en amarillo, que es el color de Pew (decisión del autor). Van rayadas si la diferencia es menor que el margen. Debajo, las seis regiones del INDEC de Latinobarómetro.
- **Las notas académicas** son las tres de `docs/investigacion/lecturas.md`, con la cita y el enlace. Están en `NOTAS_ACADEMICAS` de `democracia_sitio.py`, no en la plantilla, porque llevan años de publicación.
- **El teclado**: Tab recorre los puntos y cada uno dice su cifra, su margen y su aclaración. Sobre el gráfico de V-Dem, las flechas recorren los años. "Ver tabla" abre los datos del gráfico de la vista.
- **Las tablas que se descargan** son `salud_democratica_encuestas`, `_zonas`, `_regiones` y `_vdem`. No tienen la licencia de Datina: V-Dem tiene la suya (CC BY-SA 4.0) y las encuestas se publican como agregados con la cita de cada una. Por eso quedan fuera de los Dataset, de `llms.txt`, del MCP y de la API, como las de COMNAP (`TABLAS_SIN_LICENCIA_DATINA` en 03, que reemplaza a `TABLAS_COMNAP`). `prueba_metadatos.py` reconoce una tabla sin la licencia de Datina por el comienzo de su licencia.
- **Cómo se arma**: 02 escribe las cuatro tablas y el resumen (`salud_democratica`: los años de cada fuente, para la plantilla). 03 corre `prueba_democracia.py`, copia `salud.js` y escribe `sitio/datos/salud_democratica.json`. Los programas de cada fuente se corren a mano, con los microdatos fuera del repositorio.
- La maqueta de `docs/roadmap/maqueta-democracia/` queda hasta integrar Mapa de creencias, que usa su vista de Creencias.
- **Antes de Mapa de creencias**: el mapa de las zonas, los paneles por encuesta y las funciones de ayuda de `salud.js` pasan a un archivo compartido, para no copiarlos en la segunda herramienta.
- **La nota de los votantes de Milei** no da las cifras ni la fecha de la encuesta que citan Murillo y Oliveros (Calvo 2023, en El Dipló): está detrás de una suscripción y no se pudo leer.
- **Tai, Hu y Solt (2024)** se leyó entero en la versión de los autores (preprint de OSF y manuscrito de noviembre de 2023, el mismo texto). La diagramada de la revista está cerrada. El 29 de noviembre de 2026 el autor decidió que la versión de los autores cumple la regla de "leído entero".

## Lo común de las dos herramientas (29 de noviembre de 2026)

Antes de Mapa de creencias, lo que iba a repetirse pasó de `salud.js` a `scripts/encuestas.js` (`window.DatinaEncuestas`). Son las funciones de ayuda, los paneles de una encuesta por vez, el mapa de las cuatro zonas con el AMBA ampliado, la lista de zonas y la tabla de las seis regiones. Lo piden las dos páginas antes de su propio archivo. Salud democrática no cambió: la huella de estilos dio igual antes y después. Va en su propio commit en `claude/democracia-plan`.

## Mapa de creencias, integrado (29 de noviembre de 2026)

`mapa-de-creencias.html`, en Herramientas, después de Salud democrática, en la rama `claude/mapa-creencias` (sale de `claude/democracia-plan`: su PR va después del de Salud democrática). Las dos páginas se enlazan entre sí desde su texto de entrada.

**Respuestas del autor de ese día:**

- un panel por encuesta, como Salud democrática (no un gráfico con una línea por fuente, como la maqueta);
- cinco preguntas: católicos, sin religión, evangélicos, confianza en la Iglesia e importancia de la religión;
- la libertad de religión en una segunda vista (Encuestas y Libertad), con tarjetas.

**Encuestas:**

- **Las series.** Pew va en dos paneles:
  - "Pew" son las encuestas de primavera (Global Attitudes), calculadas con sus bases;
  - "Pew (religión)" es la comparación que publica Pew entre "Religion in Latin America" (2013-14, desde su base) y las preguntas de religión de la encuesta de primavera de 2024, con la cifra del informe de enero de 2026, porque la base pública de 2024 no permite calcularla.

  En 2013 las dos dan cifras distintas, porque son encuestas distintas. La importancia de la religión de 2024 va solo en "Pew", calculada. En "Pew (religión)" queda solo la de 2013-14, que Pew dice que no se compara con la de 2024. El CEIL-CONICET va en su propio panel, con 2008 y 2019, sin margen.
- **Los evangélicos** salen de Latinobarómetro, las encuestas de religión de Pew y el CONICET. Los de Global Attitudes no sirven para el nivel y quedan fuera, y LAPOP no está calculado.
- **Sin religión** es "ninguna", ateos y agnósticos en las tres encuestas. Es lo que ya hacían LAPOP (códigos 4 y 11) y Pew. El informe 2024 de Latinobarómetro cuenta solo "ninguna" (20%, contra 26% con ateos y agnósticos), y la nota del punto lo dice.
- **Los grupos de religión de Latinobarómetro.** Las etiquetas cambian de oleada a oleada, así que `clase_religion()` en `democracia_latinobarometro.py` reparte cada una en un grupo, y una etiqueta nueva sin grupo frena el programa. Evangélicos son las iglesias evangélicas, sin protestantes, adventistas, mormones ni testigos de Jehová: da el 9% del informe 2024. Se volvió a correr el programa con los microdatos ya bajados. Las tablas por región y por zona suman evangélicos y sin religión, y las filas que ya había no cambiaron.
- **Latinobarómetro 2020** va hueco en las tres preguntas de religión, con su nota calculada (el 16% no contesta o no sabe, y la región y la ciudad no coinciden). En confianza en la Iglesia va lleno (30%, contra 52% en 2018), como decidió el autor el 29 de noviembre de 2026: la duda de esa oleada es la de la religión de cada encuestado, no la de la pregunta de confianza. Las regiones y las zonas ya no tenían 2020.
- **Las aclaraciones** van por serie, pregunta y año (`NOTAS_CREENCIAS`):
  - el cambio de pregunta de LAPOP en 2019 y el de Pew en 2014;
  - las de LAPOP de 2014, 2021 y 2026;
  - las cifras publicadas sin margen.

  `SIN_LINEA` (dos puntos que no se unen) queda vacío: la importancia de la religión de 2024 se repetía en los dos paneles de Pew y se sacó de "Pew (religión)".
- **Por región**: las seis del INDEC en Latinobarómetro y, abajo, las seis del CEIL-CONICET de 2008 y 2019, con las aclaraciones del artículo. La importancia de la religión no tiene regiones: la tarjeta se oculta.

**La frase** dice la dirección de cada serie entre su primera y su última medición solo si la diferencia pasa el margen, y deja fuera las series de un punto. Los cambios de pregunta van aclarados en cada panel.

**La tarjeta de las encuestas que faltan** dice que la pregunta no está calculada en la herramienta, no que la encuesta no la tenga: LAPOP pregunta la importancia de la religión, por ejemplo.

**Libertad:**

- la línea de V-Dem en la escala de la pregunta (`v2clrelig_osp`, de 0 a 4), con su banda y los nombres de las cinco respuestas en el eje;
- la aclaración de 2024 calculada con el promedio y la cantidad de expertos: con nueve, un escalón menos que "plenamente" es un experto;
- al costado, los tramos de años con el mismo promedio y la misma cantidad de expertos;
- en tarjetas, los dos índices de Pew de 2023, con la palabra que les da Pew ("moderado").

**Notas académicas**: las dos del CEIL-CONICET de `docs/investigacion/lecturas.md` (`NOTAS_ACADEMICAS_CREENCIAS`).

**Tablas**:

- `mapa_creencias_encuestas`, `_zonas`, `_regiones`, `_conicet` y `_libertad`, todas en `TABLAS_SIN_LICENCIA_DATINA`;
- la del CONICET con su licencia CC BY-NC-SA 4.0, y la de libertad con la de V-Dem y la cita de Pew.

**Ícono**: "personas", porque no hay uno de religión y dibujar uno nuevo es un cambio visual que el autor no aprobó.

**Color del CONICET**: celeste fuerte, el mismo que V-Dem, que va en la otra vista y nunca en el mismo gráfico.

El autor aprobó el ícono y el color el 29 de noviembre de 2026.

Con esto la maqueta de `docs/roadmap/maqueta-democracia/` se borró.

## Un solo gráfico y la cifra junto al punto (29 de noviembre de 2026)

Con las dos herramientas unidas (PR #201 y #202), el autor pidió cambios de diseño para las dos, "aplica para todos":

- **Un solo gráfico.** "Prefiero además que todo sea en un solo gráfico con tres líneas de latinobarómetro lapop, pew". Revierte la decisión del 28 de noviembre, un panel por encuesta.
  - Cada encuesta sigue en su propia línea, nunca unida a otra.
  - La bajada del gráfico, la ayuda y "Límites de estos datos" siguen diciendo que los niveles no se comparan entre encuestas.
  - El nombre de cada encuesta va al final de su línea, con su última cifra. En el celular, la lista de las preguntas, con el color de cada una, hace de referencia.
  - En Mapa de creencias se distinguen dos pares que comparten color: "Pew (religión)" lleva rombos y el CEIL-CONICET, guiones.
- **Líneas más suaves.** Con `d3.curveMonotoneX`, que pasa por cada medición sin pasarse. Lo mismo en las líneas y las bandas de V-Dem.
  - La línea une solo las mediciones firmes. El punto hueco (Latinobarómetro 2020 en religión, una medición en duda) queda suelto: con la curva suave, pasar por él dibujaba una caída que no es real.
- **La cifra, junto al punto.** Aparece con el mouse, tocando o con el teclado, en el mismo cuadro de Migración interna (`.rt-tip`). Antes iba escrita debajo del gráfico.
  - En las encuestas, el cuadro va arriba del punto. En V-Dem va al costado, con una guía y una marca en el año: arriba tapaba la línea.
  - El párrafo de antes queda solo para los lectores de pantalla.
- **Las preguntas y las aclaraciones, debajo del gráfico**, más chicas, a todo el ancho de su columna.
  - Ocupan el espacio que dejaba el panel por zona, más alto que el gráfico. Probé igualar el alto de las dos tarjetas y quedaba un hueco grande dentro de la del gráfico. En el celular van justo después del gráfico.
  - Cada aclaración lleva el nombre de su encuesta, porque ya no está debajo de su panel.
- **"Qué dicen los trabajos académicos", al fondo**, después de "Ver tabla". Las regiones pasan a todo el ancho.
- **La escala de 0 a 4 de la libertad de religión, como una regla** con la Argentina marcada. Las cinco respuestas van debajo, cada una con lo que dice el codebook de V-Dem v16 (`v2clrelig`, "responses"), resumido. La lista de antes le pareció "desbalanceada".
- **Las fuentes, una por fila**, y las descargas aparte. El aviso de Pew queda igual, en inglés.
- **Más aire entre los bloques**, todo dentro de `.sd`, para que Rutas comerciales y Migración interna no cambien.
- **Textos de ayuda y de la libertad de religión, reescritos.** La frase de la libertad dice ahora que Pew mide otra cosa, las restricciones.

## La vista Países (21 de diciembre de 2026)

El autor pidió comparar la religión de la Argentina con la de otros países y pasar el gráfico a Datina. Va como tercera vista de Mapa de creencias, entre Encuestas y Libertad (`?vista=paises`).

**Qué países**: los ocho de la primera oleada de Latinobarómetro (1995): Argentina, Brasil, Chile, México, Paraguay, Perú, Uruguay y Venezuela. Los demás entraron después y no tienen el mismo punto de partida.

**De dónde sale cada cifra**:

- 1995 y 2024, de los microdatos, con las definiciones y el ponderador de la herramienta, en `democracia_latinobarometro_paises.csv`. Se rehace con `python scripts/democracia_latinobarometro.py --fuentes CARPETA --solo-paises`.
- 2025/26, del informe "La religión en América Latina 1995-2025/2026" (p. 4), en `democracia_encuestas.csv`. No tiene microdatos ni margen. Es el mismo criterio de Salud democrática con la medición de 2026.
- `prueba_democracia.py` controla la primera oleada contra la p. 10 del informe.

**Qué hay que saber**:

- El gráfico lleva una raya corta en 2024. Sin ella, el 55% de la Argentina parecería contradecir el 63% de la vista Encuestas.
- Entre 2024 y 2025/26 hay saltos grandes en poco tiempo: Venezuela, Paraguay y la Argentina. La nota debajo del gráfico sale de los datos (ocho puntos o más) y dice que pueden venir de la muestra.
- En Paraguay, en 2024, casi un 15% no contestó y nadie quedó como "sin religión". La nota también lo dice.
- La muestra de Paraguay de 1995 tiene 587 casos, la mitad que las demás.
- El promedio es simple: cada país pesa lo mismo.

**Sin tabla descargable**: "Ver tabla" muestra todo, pero la vista no suma un CSV. La medición de 2025/26 es de un informe con derechos reservados.

**Para cuando salgan los microdatos de 2025/2026**: al sumar la oleada a `OLEADAS`, `creencias_paises()` se queda sin una medición posterior del informe y el armado frena. Hay que rehacer la vista para que la última medición salga de los microdatos, con su margen, y los evangélicos y los sin religión también.
