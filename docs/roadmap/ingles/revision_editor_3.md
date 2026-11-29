# Tercera revisión del editor de inglés (28 de noviembre de 2026)

La página Trabajo entera en inglés (paso 3 de la etapa 1). El agente `editor-ingles` revisó unos 420 textos y marcó 23 problemas: unos 385 quedaron bien. Resumen de lo que marcó y qué se hizo (ver `docs/roadmap/INGLES.md`).

## Inglés

1. Los cuadros de desocupación e informalidad decían "Argentina: 7.5%" para el total de los 31 aglomerados. El error viene del castellano ("País: 7,5%"): se arregla en los dos idiomas, en un commit aparte (`paisLab` en `scripts/partes/trabajo.js`).
2. Las exportaciones escribían la moneda de cuatro formas: ahora siempre US$, y los totales en miles de millones ("US$87.1 billion").
3. La nota del seguro de desempleo pegaba las condiciones (despido, aportes) solo a la construcción.
4. La misma nota decía "each job": el SIPA cuenta personas.
5. "The highest" después de una oración sobre la variación se leía como la suba más alta: "The highest average salary".
6. "points" pasa a "percentage points".
7. Los cuadros de informalidad dejaban el período colgado: forma corta ("Q3 2025 through Q2 2026").
8. El minigráfico del salario no decía que es por mes.
9. EPH e INDEC sin su nombre en la descripción de desocupación e informalidad.
10. El SIPA seguía con tres nombres en la bajada y en "Para entender los datos": "social security registry".
11. "Greater Buenos Aires suburbs" lleva "the" dentro de una oración.
12. Lo que se suma con una provincia elegida no tenía verbo ("In Neuquén-Plottier, 3.1%.").
13. Dos números pegados en el cuadro del empleo ("148,336 12 months earlier"): "a year earlier".
14. Los miles escritos de dos formas en la misma ficha ("50K" y "50,000").
15. Los ordinales: "second-highest", con letras del primero al noveno.
16. y 17. Dos entradas del glosario (aguinaldo y SIPA).
18. La definición de las tasas en "Para entender los datos".
19. El texto de informalidad por grupo.
20. La descripción para buscadores agregaba una aclaración que el castellano no tiene.
21. El comienzo del texto de la OCDE.
22. FOB sin su nombre.
23. Cinco palabras de la interfaz y de las tablas.

Todas aplicadas.

## Castellano (para arreglar aparte)

- `desocupacion-nota` dice "El seguro de desempleo, en la ficha siguiente": la siguiente ahora es la informalidad.
- "Para entender los datos", bloque "Actividad, desocupación e informalidad", y su glosario: la informalidad "se aproxima con los asalariados sin descuento jubilatorio", que contradice la ficha de informalidad (usa la clasificación del INDEC, con patrones y cuentapropistas). El mismo bloque define la desocupación sin "sin trabajo", y "La tasa de empleo hace lo mismo" no se entiende. Dice además que la desocupación no tiene ficha propia (ya la tiene): el inglés ya lo dice bien.
- "Qué se mide" y la bajada de Trabajo no nombran la desocupación ni la informalidad.
- El glosario del SIPA: "al unificar el sistema anterior" (se unifican dos cosas).
- `DIB.exportaciones` en `datina.js`: "País 1.878" sin unidad, al lado de barras con "US$".
- Para revisar los datos: en el seguro de desempleo, el texto de "Evolución" da 103.654 de promedio en 2025 (tabla anual del boletín) y "Ver tabla" da 97.700,67 (tabla por provincia). Son dos tablas del mismo boletín y el lector ve dos promedios de 2025 en la misma ficha.
