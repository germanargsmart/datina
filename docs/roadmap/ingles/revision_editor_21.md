# Vigesimoprimera revisión del editor: Naturaleza (9 de diciembre de 2026)

Unos 330 textos de la página Naturaleza en inglés: la parte en inglés (`TX`, `LEAD`, las notas y los rótulos de `TXP.naturaleza`), las 22 fichas, la página, "Para entender los datos", las columnas, los valores de la Antártida, los parques y la pesca, y lo nuevo de `scripts/en/comun.js`. Tema de soberanía: se revisó que el tono describa sin tomar posición. 34 observaciones. Se tomaron todas, salvo donde se dice.

## Importantes

1. **Los países sin artículo**: "In capacity, United States is far ahead", "Claimed by Argentina, Chile and United Kingdom". Ahora los países dentro de una oración pasan por `EN.art` ("the United States", "the United Arab Emirates"), también en los cuadros del mapa, el nombre para lectores de pantalla y la cifra destacada de f-ant-paises.
2. **"Tonnes"** en dos descripciones: "Metric tons", como el resto. `prueba_ingles.py` frena "tonnes" desde ahora.
3. **La nota del mapa antártico**: "Listed as closed for now: 11." parecía una lista sin terminar. Dice "COMNAP lists 11 facilities as closed for now", y "the country that is its main operator".
4. **Los glaciares de las cumbres**: los cubiertos son *debris-covered glaciers* y los de escombros, *rock glaciers*.
5. **La pregunta de f-parques** preguntaba otra cosa ("How much land…", y la cifra incluye el mar): "How many areas does the National Parks Administration protect?".

## Menores

- "points" es "percentage points", y el botón de los meses de los parques dice "Jan.–June 2026", como los minigráficos.
- Las visitas "rose" o "fell" siempre, como el castellano ("visits was unchanged" no concordaba).
- Las oraciones que empezaban con una cifra se reordenaron (los reclamos, el Tratado, las cumbres, las emisiones sin provincia, las instalaciones abiertas todo el año).
- Un nombre por cosa: *sea ice*, *natural vegetation*, *terrain* (antes también *relief*), *land* y *closed for now*.
- La logística antártica la paga el Estado Mayor Conjunto (*Armed Forces Joint Staff*) "for the Antarctic campaign" (el castellano no dice "summer").
- Para lectores de afuera: qué es un departamento, que la primavera es la del hemisferio sur, "degrees Celsius", IANIGLA y el mapa bicontinental explicados, "Argentine Law 26,552", y la isla principal de Tierra del Fuego (Isla Grande).
- "1° de Mayo Bay" se leía "1 grado": "Primero de Mayo Bay". "Supreme Decree 1747" sin separador de miles, como los otros decretos.
- "funciones hídricas" es *hydrological function*.
- Tres preguntas más naturales (soja, cumbres y bases) y "the national government" en la del presupuesto.

## Sin tomar

- "the South Atlantic islands" en el texto de los reclamos ("contando ese sector y las islas"): el editor lo proponía solo si el autor lo aprueba, y es un texto de soberanía. Queda "and the islands", como el castellano, hasta que el autor decida.
- El nombre internacional de la bahía Primero de Mayo y de los lugares sin paréntesis (Foca Point, Barry Islet, Observatorio Island, Bertrab Nunatak): el editor no pudo verificarlos sin red. Quedan con el nombre argentino solo.

## Lo que vio del castellano (anotado para el autor, sin cambiar)

- `f-parques`: la pregunta dice "¿Cuántas áreas…?" y la cifra y el gráfico contestan en hectáreas.
- `f-cobertura-suelo`: la pregunta dice "monte natural" y todo lo demás, "vegetación natural", que incluye pastizales y turberas.
- La bajada de Naturaleza no nombra la Antártida, las emisiones, la cobertura del suelo ni las cumbres, que son la mitad de la página.
- `ant-reclamos`: "contando ese sector y las islas" no dice qué islas.
- `ant-zonas`: "en Orcadas" puede ser la base o las islas Orcadas del Sur.
- `f-clima` y `f-ant-temperatura`: "en grados" no dice la escala.
- La nota del turismo antártico: "Hasta 1998-99 no hay dato" no dice si 1998-99 tiene dato, y "sin científicos ni funcionarios" queda pegado al 98%.
- `cumbres`: "en otras N provincias" daría "otras 1 provincias" si quedara una sola.
- `ant-paises`: "Chile lista 14 instalaciones" se lee raro ("lista" parece un sustantivo).
- Cifras escritas a mano en textos fijos: el explicador dice "13 bases: 7 … y 6" y los km², y la nota de IAATO, "98%".
- `movio()` escribe "subieron 0%" cuando el cambio redondea a cero.
