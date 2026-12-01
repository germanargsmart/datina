# Decimotercera revisión del editor: Construcción (1 de diciembre de 2026)

Unos 190 textos de la página Construcción en inglés: las interpretaciones de `LEAD` y `TX`, las notas, los textos de `TXP.construccion`, las cifras destacadas, tarjetas y minigráficos de `scripts/en/comun.js`, las ocho fichas, la página, "Para entender los datos", las columnas y los nombres de los insumos. Se tomaron 21 de sus 22 observaciones:

1. **La cifra del costo**: "X% more does it cost to build…" no es gramatical. Ahora es "rise (o drop) in the cost of building in Greater Buenos Aires since…, adjusted for inflation".
2. **El texto del empleo**: "made up 6.0% of … and 8.6 per 1,000 residents" no se entendía, y "had more than a year earlier" no decía más qué. Ahora: "construction accounted for X% of registered private-sector jobs, or Y jobs per 1,000 residents", y "had more construction jobs than a year earlier".
3. **Hipotecas, la rama que hoy no se ve** (el último año es el de más créditos): ya no queda una aposición colgada de "billion".
4. **"Model homes"** son en Estados Unidos las casas de muestra de una constructora: ahora "a set of standard reference homes".
5. **La columna `pct_construccion`** de la tabla del empleo tenía el nombre de Empresas: ahora "Share of registered private-sector employment (%)".
6. y 7. Las cifras de la obra pública ("the highest since the series began in…") y de las hipotecas (sin voz pasiva, y "inflation-indexed UVA mortgage loans").
8. **SIPA, OEDE e INDEC explicados** en la nota del empleo, en "Para entender los datos", en la fuente del empleo y en la bajada de la página.
9. **El trimestre en la descripción** del empleo y en su indicador por provincia va en la forma corta ("Q1 2026").
10. **Un solo nombre para cada cosa**:
    - "material", no "input";
    - "approved in building permits";
    - "private-sector construction";
    - "homes" y "private homes", no "dwellings";
    - "terrazzo and cement tiles";
    - "Moving average" en la columna.
11. Inglés de Estados Unidos: "Drywall" y "Ceramic bathroom fixtures".
12. a 16. La redacción de las notas:
    - de los permisos;
    - de la vivienda ("under “Your province,”" y la oración de los precios);
    - del censo ("calculated out of", "registered and unregistered employees");
    - de la obra pública;
    - y la última oración del ISAC.
17. "Para entender los datos":
    - "in 11 cities";
    - qué es el CER;
    - "Inflation-adjusted value" en lugar de "Real value";
    - "Year-over-year change" en lugar de "12-month change".
18. Sin coma serial en la pregunta de la página y en su descripción.
19. "per 1,000 homes" con su denominador, en la tarjeta, el selector y la columna.
20. La columna `obras_hab`: "National government projects per resident (pesos)".
21. **El nombre del mapa por departamento** para lectores de pantalla en inglés conserva la mayúscula de "IV" (`mapaDep` en `datina.js`, como ya hacía `mapaProv`). El castellano no cambia.

No se tomó la 22: escribir "13.2 trillion" en lugar de "13,225 billion", o "1.3 million m²" en lugar de "1,292 thousand m²". Se leería mejor, pero la prueba compara las cifras de los dos idiomas y el castellano dice "13.225 miles de millones".

## Lo que vio del castellano (para el autor, no se cambió)

- **"de los 13 insumos que sigue el ISAC"** (rama "en lo que va del año"): el ISAC sigue 15 insumos. 13 son las categorías publicadas, una de ellas un grupo de tres. El explicador lista los 15.
- **TX isac**: si el último mes es el máximo, dice "0,0% por encima del máximo de la serie". Y `creceCae` escribe "creció 0,0%".
- **Ramas que hoy no se ven**:
  - "Entre enero y enero de…" (insumos, isac y permisos), cuando el último mes es enero.
  - En hipotecas, si el año con menos créditos es el último, el texto lo nombra dos veces.
  - En hipotecas, la misma aposición colgada que el punto 3.
- **"La tasa promedio fue de X% anual"** no dice de qué mes es la tasa.
- **"Construcción privada"** (cifra destacada y descripción del empleo) puede leerse como obras para clientes privados. Lo que mide es el empleo del sector privado.
- **"Cada 1.000" sin denominador** en la tarjeta de las viviendas en construcción y en "Viviendas en construcción cada 1.000".
- **El explicador "La vivienda en el Censo 2022"** define el combustible para cocinar, que la página no muestra.
- **Las mismas obras** se llaman "Obras de la Nación" en la leyenda y el cuadro, y "obras propias" en el texto y la nota.
- **El texto del censo** ("trabajadores") dice "El porcentaje se calcula…" sin haber dicho antes de qué porcentaje se trata.
