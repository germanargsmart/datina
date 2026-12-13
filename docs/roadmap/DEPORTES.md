# Deportes

Pedido del autor del 12 de diciembre de 2026: "Agregar deportes, datos sobre medallas olímpicas históricas de la Argentina, en cada disciplina, desde cuándo compite en olimpíadas, también sección de fútbol y la historia de la Argentina en los mundiales, goles, goleadores, partidos, etc., todo lo que sea una gran página de historia del fútbol argentino que se actualiza todos los fines de semana que haya fútbol", y "además fútbol argentino: histórico de títulos, paridad entre clubes en los enfrentamientos entre ellos".

## Decisiones del autor (12 de diciembre de 2026)

- **Lugar en el menú**: un quinto grupo de Temas, "Cultura y deportes" (`GRUPOS` en `03_construir_sitio.py`, clave `cultura`), con la página `deportes.html`. Más adelante pueden sumarse otras páginas culturales al grupo. La portada lo pone en la columna con menos páginas (Estado y sociedad), el menú Temas en una fila a todo el ancho y el pie en una quinta columna.
- **Historial entre clubes**: desde 1891, todo (amateur y profesional), transcribiendo las temporadas de RSSSF.
- **Fecha a fecha**: la API de ESPN desde GitHub Actions y la computadora del autor como respaldo, como los precios de SEPA. Un flujo programado nuevo es infraestructura: se activa solo con la revisión del autor.
- **Cuándo**: "Ya, en paralelo", con los PR #221 y #222 abiertos.

## Orden de los PR

1. **Juegos Olímpicos** (rama `claude/deportes-olimpicos`): este.
2. **Selección y Mundiales**: openfootball/worldcup y martj42/international_results (las dos CC0, hasta el Mundial 2026). Antes de publicar, verificar la final de 2026 en una fuente oficial de la FIFA: las dos bases dicen España 1, Argentina 0 en el alargue.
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

## Lo que falta en este PR

- Que el autor vea el quinto grupo en el menú, la portada y el pie (capturas del PR) antes de unir.
