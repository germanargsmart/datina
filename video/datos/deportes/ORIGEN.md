# De dónde salen estos datos

Reunidos el 20 de diciembre de 2026 para el guion "¿Quién es el mejor deportista argentino de la historia?" (`guiones/aymar-voz.md`).

- `deportistas_candidatas.csv`: copia de `datos/manual/deportistas_candidatas.csv` de la rama `claude/mejor-deportista`, la que suma la ficha "¿En qué es primera cada candidata a mejor deportista argentina?" a Deportes. Esta rama todavía no la tiene. Una fila por medida, con con qué se compara, el alcance, la fecha de corte, la fuente, su dirección y cuánta confianza da. El guion usa solo las filas de confianza "alta", las mismas que publica el sitio. Cuando esa rama se una a `main`, se vuelve a copiar desde ahí.
- El Balón de Oro de Messi sale de `../futbol/externos.csv` (`balones_messi`).

- `externos.csv` (21 de diciembre de 2026): títulos, partidos, goles y premios de Aymar que no están en las tablas de Datina, cada uno con su fuente, abierta y leída ese día. Mismas columnas que `../futbol/externos.csv`.

Las fotos están en `src/estilo/licencias.ts`.
