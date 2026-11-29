# Cuarta revisión del editor de inglés (28 de noviembre de 2026)

La portada en inglés (paso 5 de la etapa 1). El agente `editor-ingles` revisó unos 150 textos y marcó 25 problemas: unos 120 quedaron bien. Todos aplicados (ver `docs/roadmap/INGLES.md`).

## Inglés

1. La tarjeta de la Corte Suprema aparecía dos veces en "Data stories". Era un error del armado: 03 ya la deja en la grilla y el inglés la copiaba otra vez de la portada castellana. Ahora la grilla entera sale de la castellana.
2. `aria-roledescription="carrusel"` quedaba en castellano. El armado y la prueba no miraban ese atributo, y ahora lo miran.
3. El título del artículo de los ATN decía *discretionary transfers*. La regla del castellano prohíbe "discrecionales": ahora dice *National Treasury Contributions (ATN)*.
4. Las aclaraciones del empleo decían *each job*: el SIPA cuenta personas, así que dicen *each employee*.
5. El petróleo decía *the highest on record*: la serie empieza en 2006, así que ahora es *the most since the series began in 2006*. Además, la cifra se redondea igual que en castellano.
6. *Explore Argentina by topic* (la regla 3 prohíbe *Explore*): queda *Argentina by topic*.
7. La descripción de la portada para buscadores ahora sigue a la castellana: el lema y la frase.
8. a 15. Títulos y preguntas más claros para un lector de afuera:
   - Vaca Muerta;
   - los circuitos electorales;
   - el sector externo (*Argentina* en lugar de *it*);
   - la energía (*Argentina* en lugar de *we*);
   - bancas y fondos;
   - Cruces (*go together*);
   - Consultas con IA;
   - los aportantes.
16. INDEC y los 31 aglomerados, con su explicación en las cifras de la inflación y de la pobreza.
17. *6th-grade math (Aprender)* en la tarjeta del mapa.
18. El título de las filas de los homicidios, con su unidad.
19. y 20. Las frases que quedan si no hay filas, con verbo.
21. Los meses cortos como en los diarios de Estados Unidos (de marzo a julio, enteros: *Sept. 2025 through Aug. 2026*, *Jan.–June 2024*).
22. a 24. Detalles de redacción:
   - *average for* en la mortalidad infantil;
   - *the latest the province has published*;
   - *Figures 1 through 4 of 12*;
   - *Unemployment rate, same quarter*;
   - *Rest of Argentina*;
   - *sewer connections*.
25. Los nombres de las filas pasan por el nombre corto (*Buenos Aires Prov.*), por si no entran.

## Castellano (para arreglar aparte)

- `datos/manual/distorsiones.json`: "Cada empleo se cuenta donde declara la empresa" (empleo y construcción). El SIPA cuenta personas: "Cada asalariado se cuenta donde lo declara la empresa".
- La tarjeta del mapa de la portada muestra cada valor sin su unidad ("Mortalidad infantil 5,5"), en los dos idiomas: `det` no se ve.
- `APOYO_DEST["f-ant-bases"]`: si `anual_top` no es la Argentina, la frase queda en "Según COMNAP, en noviembre de 2024.", que no dice nada.
- El título de las filas de los homicidios ("Promedio de 2023 a 2025") es el único sin unidad.
- El título de las filas del petróleo ("De sep. 2025 a ago. 2026") no dice que es la parte de cada provincia en la producción.
- "Explorá la Argentina por tema" (`plantilla.html`) es un imperativo en un título, como los "Conocé" y "Descubrí" que prohíbe la regla.
- Las frases de la desocupación y la pobreza que quedan si no hay filas no tienen verbo.
- En `distorsiones.json`, las aclaraciones de internet y de las motos no tienen `corto` y su `motivo` no termina en punto. Si una tarjeta las mostrara, la frase siguiente quedaría pegada.
