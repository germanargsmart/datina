# Herramientas para pasar una página al inglés

Las usa el procedimiento de `docs/roadmap/INGLES.md`, "Etapa 2". No las corren el armado ni las pruebas.

- `foto_textos.mjs`: los textos de cada vista de las fichas de una página, en castellano o en inglés, con y sin provincias elegidas.
  Se saca una foto del castellano antes de mover los textos de una parte a `TXP.<página>` y otra después: tienen que dar igual.
  `node scripts/herramientas_ingles/foto_textos.mjs "$(pwd)" es <página> - 02 06 22 > antes.txt`
- `faltan_tablas.py`: todas las columnas y los valores sin inglés de las tablas de una página (el armado corta la lista en 80).
  `python scripts/herramientas_ingles/faltan_tablas.py <página> salida.json`
- `encabezados.py`: el encabezado en inglés que tendría cada columna de "Ver tabla" de cada ficha, y de dónde sale (de la ficha, el
  general o un patrón). Sirve para encontrar nombres generales que en una tabla quieren decir otra cosa.
  `python scripts/herramientas_ingles/encabezados.py <página>...`
