# Deportes

Pedido del autor del 12 de diciembre de 2026: "Agregar deportes, datos sobre medallas olímpicas históricas de la Argentina, en cada disciplina, desde cuándo compite en olimpíadas, también sección de fútbol y la historia de la Argentina en los mundiales, goles, goleadores, partidos, etc., todo lo que sea una gran página de historia del fútbol argentino que se actualiza todos los fines de semana que haya fútbol", y "además fútbol argentino: histórico de títulos, paridad entre clubes en los enfrentamientos entre ellos".

## Decisiones del autor (12 de diciembre de 2026)

- **Lugar en el menú**: un quinto grupo de Temas, "Cultura y deportes" (`GRUPOS` en `03_construir_sitio.py`, clave `cultura`), con la página `deportes.html`. Más adelante pueden sumarse otras páginas culturales al grupo. La portada lo pone en la columna con menos páginas (Estado y sociedad), el menú Temas en una fila a todo el ancho y el pie en una quinta columna.
- **Historial entre clubes**: desde 1891, todo (amateur y profesional), transcribiendo las temporadas de RSSSF.
- **Fecha a fecha**: la API de ESPN desde GitHub Actions y la computadora del autor como respaldo, como los precios de SEPA. Un flujo programado nuevo es infraestructura: se activa solo con la revisión del autor.
- **Cuándo**: "Ya, en paralelo", con los PR #221 y #222 abiertos.

## Orden de los PR

1. **Juegos Olímpicos** (rama `claude/deportes-olimpicos`): unido a `main` con el PR #223 el 13 de diciembre de 2026.
2. **Selección y Mundiales** (rama `claude/deportes-futbol`, 13 de diciembre de 2026): con los deportistas con más medallas olímpicas, que el autor pidió el mismo día. Ver abajo.
3. **Títulos por club**: RSSSF, con amateur, disidentes y profesional uno al lado del otro. Verificar el criterio de la AFA para contar títulos antes de elegir cuál va primero.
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
- `f-mundiales-goleadores`: los goleadores con cuatro goles o más, de jugada y de penal (`mundial`).
- `f-seleccion-rivales`: los diez rivales que más enfrentó la Selección, ganados, empatados y perdidos (`a_mano`).

**En inglés**: la página sigue en castellano, pero sus cifras destacadas y sus preguntas salen en inglés en Datos destacados y en el menú. Van con "soccer" (inglés de Estados Unidos, decisión 2 de `INGLES.md`) y la Selección es "Argentina's men's national soccer team": sin el deporte, "World Cups" podía ser el hockey, que también ganó Mundiales. Revisado por `editor-ingles`.

**Lo que no dice**: la base no tiene los partidos de la Selección femenina ni de las juveniles. Los partidos de Copa América y de eliminatorias están en `futbol_seleccion_partidos.csv`, pero esta primera pasada no los grafica.
