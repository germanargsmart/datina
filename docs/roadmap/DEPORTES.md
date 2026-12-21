# Deportes

Pedido del autor del 12 de diciembre de 2026: "Agregar deportes, datos sobre medallas olímpicas históricas de la Argentina, en cada disciplina, desde cuándo compite en olimpíadas, también sección de fútbol y la historia de la Argentina en los mundiales, goles, goleadores, partidos, etc., todo lo que sea una gran página de historia del fútbol argentino que se actualiza todos los fines de semana que haya fútbol", y "además fútbol argentino: histórico de títulos, paridad entre clubes en los enfrentamientos entre ellos".

## Decisiones del autor (12 de diciembre de 2026)

- **Lugar en el menú**: un quinto grupo de Temas, "Cultura y deportes" (`GRUPOS` en `03_construir_sitio.py`, clave `cultura`), con la página `deportes.html`. Más adelante pueden sumarse otras páginas culturales al grupo. La portada lo pone en la columna con menos páginas (Estado y sociedad), el menú Temas en una fila a todo el ancho y el pie en una quinta columna.
- **Historial entre clubes**: desde 1891, todo (amateur y profesional), transcribiendo las temporadas de RSSSF.
- **Fecha a fecha**: la API de ESPN desde GitHub Actions y la computadora del autor como respaldo, como los precios de SEPA. Un flujo programado nuevo es infraestructura: se activa solo con la revisión del autor.
- **Cuándo**: "Ya, en paralelo", con los PR #221 y #222 abiertos.

## Orden de los PR

1. **Juegos Olímpicos** (rama `claude/deportes-olimpicos`): unido a `main` con el PR #223 el 13 de diciembre de 2026.
2. **Selección y Mundiales** (rama `claude/deportes-futbol`, 13 de diciembre de 2026, unido a `main` con el PR #224): con los deportistas con más medallas olímpicas, que el autor pidió el mismo día. Ver abajo.
3. **Títulos por club** (PR #225, rama `claude/deportes-titulos-clubes`, 13 de diciembre de 2026, unido a `main` el mismo día): con el criterio de la AFA, verificado, y la lista de la RSSSF, con los títulos amateurs, de las ligas disidentes y profesionales uno al lado del otro. Ver abajo.
4. **Fecha a fecha** (PR #226, rama `claude/deportes-fecha-a-fecha`, 13 de diciembre de 2026, desde `main` después de unir el PR #225, unido a `main` el 14 de diciembre de 2026): la temporada de la Liga Profesional con la API de ESPN, por la actualización de los días 5, 15 y 23. El flujo semanal queda propuesto, sin subir, para la revisión del autor. Ver abajo. Encima, el 14 de diciembre de 2026 (rama `claude/deportes-ultimos-partidos`, pedido del autor: "Sí, sumalas"), dos fichas que tenía una versión anterior del mismo PR: los partidos de los últimos días y el último torneo por zona, con el campeón y hasta dónde llegó cada club.
5. **Historial entre clubes desde 1891** (rama `claude/deportes-historial`, 14 de diciembre de 2026): las temporadas de la RSSSF transcriptas, el tablero de dos clubes, las listas de clásicos y de series más jugadas, y los escudos en todas las fichas del fútbol. Ver «Historial entre clubes (quinto PR)».

6. **Caras, banderas, asistencias y filtros** (rama `claude/deportes-caras`, 18 de diciembre de 2026, desde `main`): la Selección y los Juegos Olímpicos rehechos. Ver «Caras, banderas y filtros (sexto PR)».

7. **Candidatas a mejor deportista argentina** (rama `claude/mejor-deportista`, 20 de diciembre de 2026, desde `main`): un capítulo nuevo, "Las deportistas", con la ficha `f-deportistas-candidatas`. La investigación, las decisiones y lo que queda afuera están en `MEJOR_DEPORTISTA.md`.

Fuera de la primera pasada: Juegos Paralímpicos y Juegos Olímpicos de la Juventud.

## Juegos Olímpicos (primer PR)

**Fuente**: Olympedia (OlyMADMen), la base de los historiadores olímpicos, en `https://www.olympedia.org/countries/ARG` y la página de cada edición (`/countries/ARG/editions/N`). No publica licencia: sus tres tablas van en `TABLAS_SIN_LICENCIA_DATINA` de 03, como las de COMNAP, y quedan fuera de la API, de los Dataset y de `llms.txt`. Su `robots.txt` pide 10 segundos entre pedidos.

**Programa**: `scripts/olimpicos_historia.py --cache CARPETA`, una vez después de cada Juego (las 48 páginas guardadas en la carpeta, fuera del repositorio). Escribe:

- `datos/manual/olimpicos_ediciones.csv`: una fila por edición (verano e invierno) con atletas, varones, mujeres y medallas.
- `datos/manual/olimpicos_medallas.csv`: una fila por medalla, con deporte, prueba, categoría, ganador y, en los equipos, los integrantes (los que recibieron medalla sin jugar van con "(no jugó)", como el fútbol de 2004).

Controla que lo sumado por edición dé la tabla del país y que el verano hasta 2024 dé 22 oros, 27 platas y 31 bronces (80 medallas). Los Juegos Ecuestres de Estocolmo 1956 van dentro de Melbourne 1956, con su nota. Los nombres de deportes y pruebas están en castellano rioplatense (`DEPORTES` y `PRUEBAS` del programa: "Hasta 48 kg", "Peso liviano").

**En 02**: el bloque `olim_` publica `olimpicos_ediciones`, `olimpicos_medallas` y `olimpicos_deportes` (por deporte, con el primer y el último año) y `resumen["deportes"]`. Las ediciones con más medallas y los últimos oros van como listas, porque hay empates (1928, 1936 y 1948 con 7).

**Página**: `deportes.html`, capítulo "Juegos Olímpicos", tres fichas que se actualizan después de cada Juego (frecuencia `juegos`, que no da aviso de dato atrasado):

- `f-olimpicos-medallas`: oro, plata y bronce por edición de verano.
- `f-olimpicos-deportes`: medallas por deporte.
- `f-olimpicos-atletas`: atletas por edición, varones y mujeres.

El código está en `scripts/partes/deportes.js`. Los colores de las medallas son `--sol`, `--plata` y `--bronce` (los dos últimos nuevos en `:root`). Desde 1924 la Argentina fue a todos los Juegos de verano salvo Moscú 1980, que boicoteó. En 1900, 1908 y 1920 tuvo un solo atleta en cada edición.

## Quiénes ganaron más medallas (segundo PR)

Pedido del autor del 13 de diciembre de 2026: "sumá los personajes con mayor cantidad de medallas de la historia argentina". Ficha `f-olimpicos-medallistas` en el capítulo de los Juegos, después de la de deportes, con la tabla `olimpicos_medallistas` (Olympedia, sin licencia, en `TABLAS_SIN_LICENCIA_DATINA`).

- Cada medalla de un equipo cuenta para cada integrante. Los que la recibieron sin jugar ("(no jugó)" en `olimpicos_medallas.csv`, como el fútbol de 2004) no se cuentan: así lo hace la tabla de deportistas de Olympedia (Mascherano es el único argentino con dos oros, no Ustari).
- La tabla lleva a quien ganó dos medallas o más (46 deportistas a los Juegos de 2024). El gráfico, a quien ganó tres o más (10), con un círculo del color de cada medalla y su año.
- Los nombres son los de la página de cada deportista en Olympedia, salvo los apodos de las jugadoras de hockey, que van con su nombre (`OLIM_NOMBRE` en 02: "Lucha Aymar" es Luciana Aymar).
- A los Juegos de 2024, Carlos Espínola (vela) y Luciana Aymar (hockey sobre césped) son quienes más ganaron, cuatro cada uno.

## Selección y Mundiales (segundo PR)

**Fuentes**:

- `martj42/international_results` (Mart Jürisoo, CC0): cada partido de selecciones mayores masculinas desde 1872, con los goles (con quién los hizo y en qué minuto) y las definiciones por penales. `scripts/futbol_seleccion.py --cache CARPETA` baja tres archivos de un commit fijo (`COMMIT`, del 13 de diciembre de 2026, después de la final de 2026) y escribe `datos/manual/futbol_seleccion_partidos.csv` (los 1.077 partidos de la Argentina) y `datos/manual/futbol_mundiales_goles.csv` (los goles en Mundiales). Pone los rivales y los torneos en castellano (`RIVALES`, `TORNEOS`), y la Unión Soviética y Alemania Federal con su nombre de entonces (`HISTORICOS`). Se corre de nuevo cuando la Selección juega un torneo, cambiando el commit.
- `datos/manual/futbol_mundiales.csv`, a mano con la historia de la Copa del Mundo de la FIFA: sede, si la Argentina participó y hasta dónde llegó en cada Mundial (1938, 1950 y 1954 no participó, 1970 no clasificó).

**Controles del programa** (frena si no da): los goles de cada partido de Mundial suman su resultado, hasta 2022 la Argentina jugó 88 partidos en Mundiales (47 ganados, 17 empatados, 24 perdidos, 152 goles a favor y 101 en contra, el registro de la FIFA), la final de 2026 es España 1, Argentina 0, y la tabla a mano coincide con la base (los Mundiales jugados, quién llegó a la final y quién la ganó).

**Convenciones**: un partido definido por penales cuenta como empate, como lo cuenta la FIFA, y los penales van aparte. Los goles en contra no tienen goleador. La base de goles está completa en los Mundiales, no en los amistosos: por eso solo se publican los goleadores de los Mundiales.

**Verificado**: la final de 2026 en la página oficial de la FIFA (España 1, Argentina 0 en el alargue, gol de Ferran Torres a los 106 minutos, 19 de julio de 2026) y en la prensa, y los 21 goles de Messi en Mundiales.

**En 02**: el bloque `fut_` publica `futbol_mundiales` (cada Mundial con su instancia, sus partidos, sus goles y su goleador), `futbol_mundiales_goleadores`, `futbol_mundiales_goles`, `futbol_seleccion_rivales` y `futbol_seleccion_partidos`, y las claves `fut_` de `resumen["deportes"]`. Todo en `DIFERIDAS`.

**Página**: capítulo "La Selección" de `deportes.html`, con cuatro fichas:

- `f-mundiales-instancia`: hasta dónde llegó en cada Mundial, con campeón en `--sol` y subcampeón en `--plata` (frecuencia `mundial`).
- `f-mundiales-partidos`: ganados, empatados y perdidos en cada Mundial (`mundial`).
- `f-mundiales-goleadores`: los goleadores, de jugada y de penal, y desde el sexto PR las asistencias (`mundial`).
- `f-seleccion-rivales`: los diez rivales que más enfrentó la Selección, ganados, empatados y perdidos (`a_mano`).

**En inglés**: la página sigue en castellano, pero sus cifras destacadas y sus preguntas salen en inglés en Datos destacados y en el menú. Van con "soccer" (inglés de Estados Unidos, decisión 2 de `INGLES.md`) y la Selección es "Argentina's men's national soccer team": sin el deporte, "World Cups" podía ser el hockey, que también ganó Mundiales. Revisado por `editor-ingles`.

**Lo que no dice**: la base no tiene los partidos de la Selección femenina ni de las juveniles. Los partidos de Copa América y de eliminatorias están en `futbol_seleccion_partidos.csv`, pero esta primera pasada no los grafica.

## Caras, banderas y filtros (sexto PR)

Pedido del autor del 18 de diciembre de 2026: "mini caras de cada jugador que aparezca en una tabla", "goles y asistencias, separados por filtros", "usá el criterio de rutas comerciales", "en la parte de países poné la bandera, unificá criterios", "en la descripción de deportes poné historia del deporte argentino y abajo la descripción resumida [...] más pequeño", los Juegos Olímpicos "todo de nuevo también", "sumá emoticones de calidad" y "hacé todo mucho más lindo, interactivo, ux ui".

**Título de la página**: "Historia del deporte argentino", sin pregunta, como lo pidió el autor. Es la excepción a la regla de que el título de cada página es una pregunta (las fichas la siguen). La barra y la portada conservan la pregunta corta (`data-corta`).

**Un solo componente** (`scripts/partes/deportes.js`): `depLista` (una fila por persona, país o deporte) y `depTiempo` (una columna por Mundial o por Juego, y en el celular una fila, con el más nuevo arriba). Cada fila es un botón que abre su detalle: al lado o abajo en la computadora, y debajo de la fila en el celular. Con las flechas del teclado se pasa de una a otra. Las cifras usan las clases de Rutas comerciales (`.rt-kpi`, `.rt-b-*`). "Ver tabla" lleva las mismas caras, banderas y emojis (`CELDA_PROPIA`, en `datina.js` junto a `TABLA_PROPIA`), y "Descargar imagen" dibuja su propio SVG (`el.paraImagen`).

**Caras**: `scripts/caras.py` busca la foto de cada deportista en Wikipedia y Wikimedia Commons, acepta solo licencias libres (dominio público, CC0, CC BY y CC BY-SA), recorta la cara y la guarda en `datos/manual/caras/` (WebP chico), con el autor, la licencia y la dirección de cada una en `fuentes.csv`. De 213 personas hay 163 con foto, y las demás llevan sus iniciales. Se miraron las 163 una por una: `NO_USAR` tiene las que no se pueden recortar o no son de esa persona, y `RECORTES` las que se recortan a mano. Los créditos están en Sobre nosotros. Se corre a mano cuando aparece un deportista nuevo, y `--hoja ARCHIVO.html` arma la hoja para mirarlas todas. Hace falta Pillow y OpenCV en un entorno aparte.

**Banderas y emojis**: las banderas son las de `scripts/banderas_paises/` (se sumaron Inglaterra, Escocia, Gales, Irlanda del Norte, la Unión Soviética, Yugoslavia, Cataluña y el País Vasco). Los emojis son 24 de Fluent 3D, de Microsoft (licencia MIT), en `scripts/emojis/`, servidos desde el sitio para que se vean igual en todos los teléfonos. Qué bandera lleva cada país y sede y qué emoji cada deporte está en `datos/manual/deportes_imagenes.json`: 03 frena si un país, una sede o un deporte de los datos no tiene la suya (en la actualización automática solo avisa).

**Asistencias**: `scripts/futbol_asistencias.py` las tomó una vez de los relatos de partidos de Sporting Life, con datos de Opta, y las cruzó con los goles de la base de Jürisoo. Escribe `datos/manual/futbol_mundiales_asistencias.csv`: cada gol de la Argentina en los Mundiales desde 1966 con quién dio el pase. Los totales calzan con los que publica Opta (Messi 12, Maradona 8). Antes de 1966 no hay registro, y el filtro lo dice. La FIFA cuenta distinto algún pase de 2006, y la nota de la ficha lo aclara.

- **Pendiente del autor**: Sporting Life no publica condiciones de reutilización claras. La tabla va en `TABLAS_SIN_LICENCIA_DATINA` de 03, con su fuente a la vista, y queda fuera del MCP, la API y los Dataset. Si el autor prefiere no publicarla, se saca el conmutador "Asistencias" y su columna.

**Filtros**: goles o asistencias y Mundial (goleadores), torneo (rivales), medalla y deporte (medallas), "Más medallas" o "Más oros" y deporte (medallistas).

**Movimiento**: las barras crecen y las filas entran una sola vez, la primera vez que se ven, y el detalle entra con un fundido corto. Todo dura 300 ms o menos, y con movimiento reducido quedan solo los fundidos. Con las flechas del teclado el detalle cambia de una vez, sin fundido.

**Lo que queda afuera**: las caras de los goleadores de la temporada de la Liga Profesional (`f-temporada-goleadores`), que cambian todas las semanas.

## Títulos por club (tercer PR)

**Qué cuenta la AFA** (verificado el 13 de diciembre de 2026 en la página bajada entera, no en un resumen): la página "Campeones de Primera División" de la AFA (`https://www.afa.com.ar/es/pages/campeones-de-primera-division`, sin fecha de actualización) tiene dos partes, "Amateurismo 1891-1934" y "Profesionalismo desde 1931". Cuenta:

- los campeonatos de la era amateur desde 1891, con los de las dos ligas disidentes: la Federación Argentina de Football (1912 a 1914) y la Asociación Amateurs de Football (1919 a 1926, la AFA la llama "Asociación Amateur Argentina de Football").
- la Liga Argentina de Football (1931 a 1934), la primera liga profesional, en la parte del profesionalismo. En esos cuatro años la parte amateur tiene a los campeones de la liga amateur oficial (Estudiantil Porteño, Sportivo Barracas y Dock Sud), que también cuentan.
- las tres copas de 1936 (la Copa de Honor de San Lorenzo y la Copa Campeonato y la Copa de Oro de River). La Copa de Honor y la Copa de Oro las sumó la AFA el 4 de julio de 2013 según la prensa (La Página Millonaria, 6 de julio de 2013, y Diario de Cuyo, 6 de agosto de 2013: no se encontró el boletín de la AFA).
- los Metropolitanos y los Nacionales, los Apertura y Clausura, los tres títulos de 2012/13 (Inicial, Final y la final entre los dos) y, desde 2025, el campeón de la tabla anual ("Liga Profesional Campeón Tabla Anual 2025", Rosario Central, y "Campeón de la Liga 2026", Boca Juniors). La Liga Profesional dice lo mismo: el Campeón de Liga es uno de los títulos en juego de cada año (`ligaprofesional.ar`, "Las competencias de 2026", y la nota de Rosario Central campeón de Liga 2025, del 20 de noviembre de 2025).

No cuenta, y lo lista aparte en "Copas Nacionales": la Copa de la Liga Profesional, la Copa Diego Maradona, la Copa de la Superliga, la Copa Campeonato 2013/14, el Trofeo de Campeones, la Copa Argentina y las Supercopas. Una nota de Goal del 5 de mayo de 2024 habla de una resolución que hizo título de liga a la Copa de la Liga: no se encontró y la lista de la AFA no la refleja. Los "títulos nacionales" de la prensa (River 55 y Boca 54 en La Nación) suman esas copas y no se usan.

La AFA da el campeonato de 1891 solo a Saint Andrew's. La RSSSF lo anota compartido con Caledonians: va en `DIFERENCIAS` del programa, en la tabla con "cuenta_afa" en "no", y no se cuenta. Por eso la lista amateur de la AFA tiene 54 títulos y la de la RSSSF, 55. La profesional tiene 144 en las dos el 13 de diciembre de 2026, sin el Torneo Clausura 2026, que terminó ese fin de semana.

**Fuente de cada fila**: la lista "Argentina - List of Champions" de la RSSSF (`https://www.rsssf.org/tablesa/argchamp.html`), de Osvaldo José Gorgazzi y Héctor Villa Martínez, al día al 12 de noviembre de 2026, comparada año por año con la de la AFA. La RSSSF deja copiar sus listas citando a los autores y se reserva los demás derechos: las tres tablas van en `TABLAS_SIN_LICENCIA_DATINA` de 03, como Olympedia, y quedan fuera de la API, de los Dataset y de `llms.txt`.

**Programa**: `scripts/futbol_titulos.py --cache CARPETA` baja las dos páginas (la de la RSSSF y la de la AFA) a una carpeta fuera del repositorio y escribe `datos/manual/futbol_titulos.csv`, con una fila por título: año, temporada, torneo, era (amateur o profesional), liga disidente, campeón, si la AFA lo cuenta y fuente. Lee cada fila por el nombre conocido más largo de torneo y de club: uno que no está en `TORNEOS`, `NOMBRES` o `NOMBRES_AFA` lo frena. Junta los nombres de una misma institución (Racing FC con Racing Club, English High School con Alumni, Quilmes Athletic con Quilmes) y separa Belgrano Athletic de Belgrano de Córdoba. Se corre de nuevo después de cada torneo, cuando la RSSSF lo suma.

**Controles del programa** (frena si no da): 55 títulos amateurs y 144 profesionales en la RSSSF, los de cada club iguales a los de sus listas por era (la lista general no sirve: nombra dos veces a Huracán), 3, 8 y 4 títulos de las tres ligas disidentes, la lista de la AFA igual a la de la RSSSF año por año y campeón por campeón salvo `DIFERENCIAS`, un campeón cada año desde 1891 salvo 1892, que no tuvo campeonato, y que lo de `AGREGADOS` todavía no esté en la RSSSF. Probado roto a propósito: otro campeón de la AFA en 1959, un nombre desconocido de la AFA, otro campeón de la RSSSF en 1978 y un torneo desconocido. En los cuatro casos frenó y la tabla quedó igual.

**`AGREGADOS`**: el Torneo Clausura 2026, de River Plate, que la RSSSF todavía no tenía. Fuente: la nota de la Liga Profesional del 12 de diciembre de 2026 (`ligaprofesional.ar/notas/primera/2026/12/12/todos-los-festejos-y-datos-millonarios`): River campeón ante Rosario Central, 0 a 0 y 4 a 2 por penales, en La Plata. Cuando la RSSSF lo sume, el programa frena y hay que sacarlo de `AGREGADOS`.

**En 02**: el bloque `tit_` publica `futbol_titulos` (los 199 títulos que cuenta la AFA, con su fuente), `futbol_titulos_clubes` (cada club con sus títulos amateurs, de las ligas disidentes y del profesionalismo, el primero y el último) y `futbol_titulos_decadas` (los de los cinco clubes con más títulos y los de los demás, con los campeones de cada década), y las claves `tit_` de `resumen["deportes"]`. Controla que las sumas cierren, que el quinto club tenga más títulos que el sexto (si empatan, "los cinco" deja de tener sentido) y que el que más tiene hoy sea el primero de la tabla. Todo en `DIFERIDAS`.

**Página**: capítulo "Los clubes" de `deportes.html`, con tres fichas (frecuencia nueva `torneo`):

- `f-titulos-clubes`: los títulos de cada club con tres o más, en tres tramos: profesionalismo (`--celeste-fuerte`, primero, para comparar desde el cero), era amateur (`--celeste`) y ligas disidentes (`--plata`).
- `f-titulos-historia`: los títulos sumados año a año, en escalones, de los cinco clubes con más títulos y del que estuvo más años solo arriba antes del actual (Alumni, de 1906 a 1939). River y Boca van más gruesos, y Alumni punteado.
- `f-titulos-decadas`: los títulos de cada década, de los cinco clubes con más títulos y de los demás.

A los datos del 13 de diciembre de 2026: River Plate 39 (38 profesionales), Boca Juniors 36, Racing Club 18, Independiente 16 y San Lorenzo 15, 29 clubes campeones, 19 en el profesionalismo. Los cinco ganaron 124 de los 199 títulos (62,3%) y 103 de los 145 profesionales (71%), todos los de las décadas de 1940 y 1950, y 14 de los 27 desde 2010, cuando hubo 13 campeones distintos. River es el que más tiene desde 1986.

**Decisiones que se pueden cambiar** (para el autor): 1891 como lo cuenta la AFA, sin Caledonians. El Clausura 2026 cargado a mano con la nota de la Liga Profesional. La Liga Argentina de Football con el profesionalismo. La tabla anual desde 2025 como título, como la AFA.

**En inglés**: las cifras destacadas, las preguntas y el capítulo, revisados por `editor-ingles`: *soccer clubs* y *Argentine first-division titles*, sin *league* (la AFA cuenta también las copas de 1936) y sin *most successful*, que suma copas e internacionales. Agregar *soccer* va más allá del castellano, como en la Selección: se puede sacar si el autor lo prefiere.

**Lo que no dice**: las copas nacionales y los títulos internacionales (Libertadores, Sudamericana, Intercontinental) quedan para otra pasada, con su propia lista.

## Historial entre clubes (quinto PR)

**Decisiones del autor del 14 de diciembre de 2026**: cuentan todas las competencias de Primera, con sus aclaraciones ("Todos, con sus aclaratorias": la Copa de la Liga cuenta, y la nota dice que la tabla histórica de la AFA no la cuenta). La fusión de 1934 de Atlanta y Argentinos Juniors es de Argentinos. Los partidos adjudicados y los suspendidos cuentan como quedaron, con los goles de la cancha. El diseño es el tablero de Rutas comerciales y Migración interna ("Tablero, variante A"): dos clubes con sus escudos, un botón para darlos vuelta, la tira de cinco cifras, la línea de quién va adelante y los últimos partidos. Debajo, las dos listas ("Las dos listas"): los diez clásicos, del más parejo al menos parejo, y las quince series con más partidos. Los escudos van sueltos, sin círculo ("Sueltos"), en todas las fichas del fútbol, y un club sin escudo libre lleva sus iniciales en un círculo gris ("Iniciales"). Los rivales de la Selección llevan las banderas redondas de Rutas.

**Programas**:
- `scripts/futbol_historial.py --cache CARPETA` lee las páginas de cada temporada de la RSSSF y escribe `datos/manual/futbol_partidos_historia.csv` (45.402 partidos de 174 clubes). Frena si los controles dan peor que su línea de base (`BASE_CONTROLES`): las tablas de las páginas que salen justas de sus partidos (412 de 540), la diferencia con la tabla histórica de la RSSSF, las fechas que no caen en el día de la semana que dice la página y los clubes con dos partidos el mismo día (197: las fechas postergadas que la RSSSF anota con el día de la fecha original).
- `scripts/futbol_historial_sitio.py`: 02 publica la tabla de los partidos y la de cada par de clubes (`futbol_historial_partidos.csv` y `futbol_historial_series.csv`) y el resumen (Boca Juniors y River Plate, los clásicos y la serie más jugada), y 03 arma `sitio/datos/historial/`: un índice y un archivo por club, que la página baja al dibujar el tablero. La cuenta de dos clubes (`duelo`) es la misma en Python, para el texto que deja escrito el armado, y en `scripts/partes/deportes.js` (`hcDuelo`), para el par que se elige.
- `scripts/escudos.py --cache CARPETA` baja los escudos de Wikimedia Commons (70 clubes, `datos/manual/escudos/`, con su autor y licencia en `fuentes.csv`, que 03 lleva a Sobre nosotros). 03 frena si un club que se dibuja con su escudo (la temporada, el gráfico de títulos y las dos listas) no tiene escudo ni motivo en `SIN_ESCUDO`, salvo en la actualización automática.

**Prueba**: `python scripts/prueba_futbol_historial.py` (56 controles, sin red: páginas de juguete con las formas de escribir de las de la RSSSF, lo que baja la página y el historial de dos clubes). La corre cada PR.

**Sin resolver**: las semifinales del Clausura 2026 no tienen fecha en la RSSSF y van al final de su temporada. Los partidos de 2026 que la RSSSF todavía no sumó no están: el historial llega hasta la última página de la RSSSF, no hasta ESPN.

## La temporada, fecha a fecha (cuarto PR)

**Fuente**: la API pública de ESPN para la Liga Profesional, sin clave: `site.api.espn.com/apis/site/v2/sports/soccer/arg.1/scoreboard?dates=AAAA&limit=1000` (un pedido por año con todos sus partidos, resultados y goles: un rango de fechas da error) y la tabla de posiciones de cada torneo (`site.api.espn.com/apis/v2/sports/soccer/arg.1/standings?season=AAAA&seasontype=N`). ESPN no publica una licencia: las cuatro tablas van en `TABLAS_SIN_LICENCIA_DATINA` de 03, como Olympedia, y quedan fuera de la API, de los Dataset y de `llms.txt`. La API tiene partidos desde 2001, pero de 2001 a 2024 faltan muchos: solo se usan el año en curso y el anterior. ESPN no publica el número de fecha de cada partido.

**Programa**: `scripts/futbol_lpf.py`, que 01 corre como una fuente más (en `SOLO_FUNCIONES`, en su lista de funciones y en `ARCHIVOS_DEL_REGISTRO`, que da la fecha de los tres archivos al Explorador de relaciones). `python scripts/01_descargar.py --solo futbol_lpf_partidos.csv` baja el año anterior y el actual (unos 5 MB de JSON por año) y escribe tres tablas reducidas en `datos/crudo/`: `futbol_lpf_partidos.csv` (cada partido con su temporada, su torneo, su fase, su zona, la fecha en hora argentina, el resultado, los penales de una definición, el estado y quién pasó de ronda) y `futbol_lpf_goles.csv` (cada gol con su autor y su número de jugador de ESPN, su club, el minuto, si fue de penal y si fue en contra: el gol en contra se anota al club que lo recibió a favor) y, desde el 14 de diciembre de 2026, `futbol_lpf_zonas.csv` (la zona de cada club en cada torneo, de la tabla de posiciones de ESPN: la que ESPN le pone a cada partido no sirve, porque a los interzonales les pone una de las dos y en el Clausura 2026 tenía mal la de 126 partidos entre clubes de la misma zona). Pasa los nombres de ESPN a los de Datina (`NOMBRES`: "Belgrano (Córdoba)" a "Belgrano de Córdoba", "Godoy Cruz Antonio Tomba" a "Godoy Cruz"). Los nombres cortos de los gráficos ("Belgrano", "Gimnasia LP") están en `clubCorto` de `scripts/partes/deportes.js`: las tablas llevan el completo.

**Controles** (frena y conserva los archivos anteriores): un club, un torneo, una fase o un estado de partido que no conoce, un partido terminado con un estado que no está en `TERMINADOS`, los goles de un partido que no suman su resultado, un año sin ningún partido jugado, un pedido que llega al tope de 1.000 partidos, una eliminatoria sin ganador claro y la tabla de cada torneo, calculada con los resultados, distinta de la que publica ESPN (partidos, puntos y goles a favor y en contra), y desde el 14 de diciembre de 2026 una zona que no conoce (`ZONAS`), un club en dos zonas del mismo torneo, un club de la fase regular sin zona o un torneo con partidos jugados y todavía sin tabla de posiciones en ESPN (así 02 nunca recibe un partido sin la zona de sus clubes). Con los datos del 13 de diciembre de 2026, los goles suman el resultado en los 1.020 partidos de 2025 y 2026, y las tablas del Apertura y del Clausura de los dos años dan iguales a las de ESPN. Lo calculado coincide con `futbol_titulos.csv`: Rosario Central primero de la tabla anual 2025 y Boca Juniors de la de 2026, y Platense, Estudiantes de La Plata, Belgrano de Córdoba y River Plate campeones de los cuatro torneos. `scripts/prueba_futbol_lpf.py` prueba el programa con respuestas de juguete y sin red (42 controles desde el 14 de diciembre de 2026, en cada PR): un torneo a la mitad con partidos postergados, en juego y por jugar, el partido de las 23.30 que cuenta en la fecha argentina, un gol en contra, la tabla, los empates de puesto, el jugador que cambió de club y dos con el mismo nombre, una final por penales, el paso de una temporada a la otra y cada freno.

**Godoy Cruz en 2025**: ESPN anota una quita de puntos a Godoy Cruz en el Apertura 2025 ("sanctioned by AFA due to crowd trouble in previous game"), pero sus puntos son los de los resultados: la AFA le quitó tres puntos en febrero de 2025 y se los devolvió en abril, después de la apelación (La Gaceta, C5N y Los Andes). El control compara los puntos y no el texto de la quita, que muestra si alguna vez no dan. Una quita que quede firme va en `DESCUENTOS` del programa, con su fuente.

**En 02**: el bloque `lpf_` toma la temporada más reciente con algún partido jugado de la fase regular (entre el final de una y el comienzo de la siguiente sigue la que terminó) y publica `futbol_temporada_tabla` (la fase regular del Apertura y del Clausura sumadas, como la tabla anual de la AFA, con los puntos de cada torneo), `futbol_temporada_evolucion` (los puntos acumulados de cada equipo partido a partido), `futbol_temporada_goleadores` (de jugada y de penal, sin los goles en contra ni las definiciones por penales, por número de jugador: los goles de uno que cambió de club en la temporada se suman, con sus clubes en el orden en que hizo goles con cada uno, "Talleres de Córdoba · Vélez Sarsfield") y `futbol_temporada_partidos` (los partidos jugados, con su zona, que desde el 14 de diciembre de 2026 es la de los dos clubes en `futbol_lpf_zonas.csv` o "interzonal", y cómo terminó: en el tiempo reglamentario, en el alargue o por penales), y las claves `lpf_` de `resumen["deportes"]`. Desde el 14 de diciembre de 2026 también `futbol_temporada_zonas`: el torneo del último partido jugado, con la fase regular de cada zona (puntos, partidos, goles y el puesto de `LPF.posiciones` dentro de la zona) y hasta dónde llegó cada club en las eliminatorias, con el campeón. Frena si un club no tiene zona o si las zonas no tienen la misma cantidad de clubes. Mientras se juegan los octavos, un club que todavía no jugó el suyo queda sin fase, y la página marca igual a los ocho primeros de cada zona (un control de 16 clubes en las eliminatorias frenaba la actualización con los octavos a medio jugar: lo mostró una simulación con los partidos cortados en seis momentos de la temporada, del primer día del Apertura a la final pendiente). Las claves `lpf_ut_` son de ese torneo (en qué está: la fase regular, las eliminatorias o terminado, los primeros de cada zona y la final) y las `lpf_ud_`, de los partidos del último día que se jugó y de los tres anteriores (una fecha va de viernes a lunes, y ESPN no publica su número). Nada depende del día en que se arma: todo sale de los partidos jugados, y la descripción de cada ficha dice hasta qué día llega. Todo en `DIFERIDAS`.

**Página**: capítulo "La temporada" de `deportes.html`, después de "Los clubes", con cinco fichas (frecuencia nueva `fecha`: "Se actualiza los días 5, 15 y 23 de cada mes, durante los torneos de Primera División", que es lo que pasa sin el flujo semanal):

- `f-temporada-partidos` (14 de diciembre de 2026): los partidos del último día que se jugó y de los tres anteriores, agrupados por día, con el que ganó en negrita y los penales debajo del resultado. "Ver tabla" muestra esos partidos (`TABLA_PROPIA`) y el CSV, los de toda la temporada. Sin cifra destacada (`SIN_CIFRA`: es una lista de resultados). Su texto dice cuántos partidos fueron, de qué fase, cuántos goles y cuántos se definieron por penales, y los goles de todo el torneo.
- `f-temporada-zonas` (14 de diciembre de 2026): los puntos de la fase regular del último torneo, una zona por vez con el conmutador, en dos tramos (de partidos ganados, `--celeste-fuerte`, y de empates, `--celeste`), con los que jugaron las eliminatorias en negrita (en la fase regular y con los octavos a medio jugar, los ocho primeros de cada zona) y "campeón" junto a los puntos del que ganó la final. El texto dice quién ganó el torneo, cómo fue la final y en qué puesto de su zona había terminado, y el primero de cada zona. Con los datos del 14 de diciembre de 2026: River Plate ganó el Clausura 2026 por penales (4 a 2, 0 a 0 con Rosario Central) después de terminar cuarto de la Zona B, e Instituto y Rosario Central fueron primeros de sus zonas con 34 puntos.
- `f-temporada-tabla`: los puntos de cada equipo en dos tramos, Apertura (`--celeste-fuerte`) y Clausura (`--celeste`), con el total al final y, en el cuadro, los partidos y los goles.
- `f-temporada-puntos`: los puntos acumulados partido a partido de los cinco equipos con más puntos, en escalones, con los colores de las líneas de los títulos. El eje es la cantidad de partidos jugados por cada equipo y no la fecha del torneo: ESPN no la publica, y un partido postergado se cuenta cuando se juega. Sin cifra destacada (`SIN_CIFRA` en `prueba_cifras.mjs`: es la de la tabla).
- `f-temporada-goleadores`: los diez que más goles hicieron, con los que empatan con el décimo, de jugada y de penal. Los goles de un jugador que cambió de club se suman: Ronaldo Martínez hizo 4 con Talleres y 11 con Vélez Sarsfield en 2026, y con 15 queda segundo, empatado con Jordy Caicedo.

A los datos del 13 de diciembre de 2026, con la temporada 2026 terminada: Boca Juniors 63 puntos en 32 partidos de la fase regular, uno más que Rosario Central, y arriba de todos, solo o empatado, desde su partido 29. Belgrano de Córdoba ganó el Apertura y River Plate el Clausura. El goleador es Cristian Tarragona (Unión de Santa Fe), con 17 goles, 3 de penal.

**Textos con la temporada en curso**: la cifra destacada de los puntos dice "hasta el" día del último partido mientras falta jugar la fase regular, y la de los goles mientras no se jugó la final del Clausura. Si el primero tiene los mismos puntos que el segundo y queda arriba por el desempate, lo dice ("los mismos que…"), y con un empate en el primer puesto o entre los goleadores dice "cada uno", para que no se lea como una suma. Se probó con los archivos de ESPN cortados el 20 de enero (sigue la temporada 2025), el 15 de marzo y el 1 de julio de 2026, y con empates armados a mano. **Al comienzo de un torneo** (probado el 14 de diciembre de 2026 con los archivos cortados el 22, 23, 25 y 28 de enero y el 1 y el 8 de febrero de 2026): con más de tres empatados en el primer puesto, los textos y las cifras destacadas dicen cuántos son y no sus nombres (el 22 de enero eran cuatro goleadores con un gol), y con un gol o un punto, en singular. El gráfico de goleadores, que con los empatados con el décimo llegaba a 55 barras el 1 de febrero, muestra solo a los que hicieron más goles que el décimo cuando pasan de quince (`TEMP_GOLEADORES_MAX` en `scripts/partes/deportes.js`), y su nota lo dice. Si nadie hizo más goles que el décimo, muestra a todos los empatados.

**En inglés** (revisado por `editor-ingles`): el capítulo es *First-division season* (no *This season*: en enero se ve la temporada anterior), la fase regular es *the group stages* (no *regular phase*, un calco, ni *regular season*, que choca con *season*), la liga es *the Argentine first division*, como en los títulos, y las preguntas van en presente perfecto, porque la página cambia mientras se juega. Con un empate, *each of* y *each*, como en los deportistas con más medallas. Cuando se traduzca la página: *the Liga Profesional de Fútbol, Argentina's first division*, y Apertura y Clausura en castellano, con su explicación la primera vez. `prueba_ingles_paginas.mjs` toma los nombres de los clubes de `futbol_temporada_tabla` y `futbol_titulos_clubes` como nombres propios: las cifras destacadas los nombran en Datos destacados y en la portada, y "Unión de Santa Fe" o "Gimnasia y Esgrima La Plata" se leían como castellano.

**Decisiones que se pueden cambiar** (para el autor): el eje de partidos jugados en lugar de la fecha. La tabla de la fase regular, sin las eliminatorias, como la tabla anual de la AFA. Los nombres de ESPN pasados a los de Datina. Godoy Cruz 2025 con los puntos de sus resultados. 2001 a 2024 fuera, por incompletos.

**Sin verificar**: que ESPN conteste a las máquinas de GitHub. Desde la computadora del autor contesta. Si no contesta, 01 anota el error en el registro, conserva los dos archivos anteriores y el sitio se publica igual, con la fecha del último partido en la descripción de cada ficha. La primera actualización automática (el 15 de diciembre de 2026) lo dice: la fila `futbol_lpf_partidos.csv` de `datos/crudo/_registro.csv` queda en "ok" o en "error". Con un error, la computadora del autor es el respaldo: `python scripts/01_descargar.py --solo futbol_lpf_partidos.csv`, `python scripts/correr_02_con_fecha.py` y el armado, sobre la rama del PR abierto, como SEPA.

**Antes de la temporada 2027**: los clubes que asciendan a Primera van en `NOMBRES` de `scripts/futbol_lpf.py` (y, si su nombre es largo, en `clubCorto` de `scripts/partes/deportes.js`) antes de su primer partido. Si no, la captura frena a propósito con el club que no conoce, conserva los archivos de 2026 y el capítulo queda en la temporada 2026 hasta que se sume.

**Propuesta: un flujo semanal (no está en el repositorio)**. Un flujo programado nuevo es infraestructura: se sube solo con el sí del autor, y conviene empezar sin horario, a mano desde la pestaña Actions, hasta ver que ESPN contesta desde GitHub. Corre solo esta fuente, con la fecha del resumen, y comparte el grupo `actualizar-datos` con la actualización de los días 5, 15 y 23, para que nunca corran juntas:

```yaml
name: Fecha a fecha
on:
  workflow_dispatch:
  # cuando ande a mano: schedule, los lunes a las 13 UTC (10 de la Argentina), después de cada fecha
  # schedule:
  #   - cron: "0 13 * * 1"
permissions:
  contents: write
concurrency:
  group: actualizar-datos
  cancel-in-progress: false
jobs:
  fecha:
    runs-on: ubuntu-24.04
    timeout-minutes: 90
    env:
      DATINA_INGLES_TOLERANTE: "1"
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - uses: actions/setup-node@v7
        with:
          node-version: "22"
      - run: python scripts/01_descargar.py --solo futbol_lpf_partidos.csv
      - run: python scripts/correr_02_con_fecha.py
      - run: python scripts/pruebas_datos.py
      - run: python scripts/03_construir_sitio.py
      - run: node scripts/prueba_paginas.mjs
      - name: Guardar cambios
        run: bash scripts/guardar_actualizacion.sh
```

Falta antes de subirlo: `guardar_actualizacion.sh`, cuando la rama cambió mientras corría, vuelve a armar con `02_procesar.py`, que pone la fecha de hoy. Para este flujo tiene que usar `correr_02_con_fecha.py` (un parámetro o una variable del flujo), o el sitio cambiaría su fecha de actualización cada lunes sin datos nuevos. `01_descargar.py --solo` ya termina con error si la fuente falla: el flujo se detiene en rojo con los archivos anteriores, sin armar ni publicar.
