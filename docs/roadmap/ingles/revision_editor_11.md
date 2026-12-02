# Undécima revisión del editor: Precios y actividad (30 de noviembre de 2026)

Unos 520 textos de la página Economía (Precios y actividad) en inglés: las once interpretaciones de `LEAD` y `TX` con todas sus ramas, las catorce notas, unos 80 textos de `TXP.economia` (con los del BCRA, las dos calculadoras y el detalle del IPC), las catorce fichas, la página, "Para entender los datos", unos 170 valores (las variables del BCRA, los rubros, las ramas y los sectores), unas 110 columnas y las entradas de `scripts/en/comun.js`. Se tomaron sus 25 observaciones:

1. **El aguinaldo** no es un "year-end bonus": se paga en junio y en diciembre. La nota de la crianza dice "the aguinaldo, a mandatory bonus of half a month's pay paid in June and December", y el salario es "monthly".
2. Las secciones se nombran como en el menú en inglés: "External sector" y "Jobs".
3. **El título es "Prices and output"**, como en el menú, y la pregunta de la página, "How fast are prices rising, and how much is economic activity changing?".
4. La columna `var_mes` de supermercados es el último mes frente al mismo mes del año anterior, no un cambio mensual (`"columnas_ficha"`).
5. Las listas de sectores con "and" adentro llevan coma antes del último ("financial intermediation, mining and quarrying, and agriculture"), y la medida se llama siempre "registered private-sector employment".
6. "129.1-fold" pasa a "129.1 times their level of December 2016", "1 month" en singular, y la calculadora dice "buy as much as".
7. y 8. La nota del BCRA (el PBI, el dólar ajustado por las dos inflaciones, la escala logarítmica, el redondeo y "through") y los puntos porcentuales ("0.3 percentage point", "percentage points").
9. y 20. Los textos del BCRA no repiten la unidad ("BADLAR at private banks: 22.6% nominal annual"), las tasas para juicios dicen "interest accumulated since…" y la tasa real, "positive in all 12" cuando corresponde.
10. y 11. Sin "pesos pesos" en los montos ínfimos de la serie histórica, sin "$" en el eje (en esta página los dólares son "US$"), y los rótulos "Inflation-adjusted" y "Not adjusted".
12. y 13. **Las tasas se llaman tasas** ("Personal loan rate", "Overdraft rate"), para no confundirlas con los montos de préstamos, y las normas y fechas como se leen en Estados Unidos ("Law 27,802", "February 2, 2002").
14. a 16. La crianza ("the value of care time", "the basket for children under 1…"), el salario real ("wages peaked in…": es un índice, no un salario) y la industria ("manufacturing and mining output", con el mes del dato).
17. a 19. "Wholesale and retail trade", "Activity in the economy as a whole", los supermercados ("sales were 22.4% below their level in January 2017") y "Nationwide, prices rose".
21. Los 24 partidos son "municipalities of the Greater Buenos Aires suburbs", y el rótulo corto, "Greater BA suburbs".
22. a 25. Sin "The chart shows", las cifras destacadas del BCRA y del salario mínimo, "Starting month", "Clothing and fabrics" y "Year to date".

Además, antes de la revisión: el gráfico del BCRA no se dibujaba en ningún idioma con el efectivo en los bancos (sus montos de 1984 redondean a cero y la escala es logarítmica). Ahora empieza en el primer mes con un valor mayor que cero, y el texto no cambia.

## Lo que vio del castellano (para el autor, no se cambió)

- **El salario mínimo** compara la canasta alimentaria de hoy ("pagaba 51,4% de su canasta alimentaria") con la total de un año antes ("26,5% de la total"): son dos medidas distintas en la misma comparación.
- **Inflación por rubro**: el control de "Alimentos" mira solo el rubro que más subió. Si el que menos sube es Alimentos, se nombra dos veces.
- **Crianza frente al salario**: hay un empate (Santiago del Estero y Tucumán, 48,3%) y el texto nombra solo una provincia.
- **BCRA**: "BADLAR de bancos privados, nominal anual: 22,6% nominal anual" repite la unidad, las tasas para juicios dicen dos veces "acumulado", la serie histórica da "X pesos de pesos" con menos de un millón, y "Préstamos personales" (la tasa) se confunde con "Personales en pesos" (el monto).
- "Positiva en 12 y negativa en 0", "1 meses" si el rezago fuera de un mes, y "+0,0%" en las variaciones que redondean a cero.
- "Ninguna de las N ramas produjo más que en X" y el texto mes a mes del EMAE no dicen el mes del dato.
- "El salario privado registrado más alto de la serie" es el índice descontada la inflación, no un salario.
- "Puntos" donde va "puntos porcentuales" (los sectores) y "tres décimas" sin decir de qué (tu inflación).
- **"Gran Buenos Aires" dice dos cosas en la misma página**: en el IPC incluye a CABA, y en la confianza del consumidor son solo los partidos.
- La nota de las expectativas manda a "la última ficha de la página", que está en otro capítulo, y la serie del REM hay que elegirla en el selector de variables.
- Supermercados: "por debajo de enero de 2017, el mes más alto de la serie, que empieza en 2017" repite la fecha cuando el máximo es el primer mes.
- En inglés, el capítulo "Actividad" de Construcción va a salir "Output" por `"comun"`, que traduce "Actividad" para el menú de esta página: ahí no corresponde (a resolver con Construcción).
