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
3. **Títulos por club** (PR #225, rama `claude/deportes-titulos-clubes`, 13 de diciembre de 2026): con el criterio de la AFA, verificado, y la lista de la RSSSF, con los títulos amateurs, de las ligas disidentes y profesionales uno al lado del otro. Ver abajo.
4. **Fecha a fecha**: ESPN más la computadora del autor.
5. **Historial entre clubes desde 1891**: primero probar que tres temporadas de RSSSF transcriptas reproducen sus tablas finales.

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
- `f-mundiales-goleadores`: los goleadores con cuatro goles o más, de jugada y de penal (`mundial`). Desde el tercer PR lo dice también la descripción de la ficha.
- `f-seleccion-rivales`: los diez rivales que más enfrentó la Selección, ganados, empatados y perdidos (`a_mano`).

**En inglés**: la página sigue en castellano, pero sus cifras destacadas y sus preguntas salen en inglés en Datos destacados y en el menú. Van con "soccer" (inglés de Estados Unidos, decisión 2 de `INGLES.md`) y la Selección es "Argentina's men's national soccer team": sin el deporte, "World Cups" podía ser el hockey, que también ganó Mundiales. Revisado por `editor-ingles`.

**Lo que no dice**: la base no tiene los partidos de la Selección femenina ni de las juveniles. Los partidos de Copa América y de eliminatorias están en `futbol_seleccion_partidos.csv`, pero esta primera pasada no los grafica.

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
