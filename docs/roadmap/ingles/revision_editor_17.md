# Decimoséptima revisión del editor: Seguridad (1 de diciembre de 2026)

Unos 184 textos de la página Seguridad en inglés: las interpretaciones de `LEAD`, las notas, los textos de `TXP.seguridad`, las cifras, tarjetas, indicadores y minigráficos de `scripts/en/comun.js`, las cinco fichas, la página, "Para entender los datos", las columnas y los 30 tipos de delito. Se tomaron 21 de sus 22 observaciones (la 22 es un aviso):

1. **"The lowest rate of any year from 2000 through 2025"**, no "the lowest since 2000", que en inglés da a entender que en 2000 fue igual o más baja.
2. y 12. **Las cifras destacadas de las cárceles** dicen "people per 100,000 residents" y "people deprived of liberty", el término de la ficha.
3. **La bajada de la página**: "records of incidents", no "of crimes". El registro cuenta hechos presuntos.
4. y 20. **"In use at the time"** y "filled in the national total" ("completed" se leía como "terminó").
5. **El SNIC explicado** donde una ficha lo nombra antes de su nota, y en la de las cárceles, que es del SNEEP.
6. **"Each province's figure covers its own prison service"**: una provincia no es un servicio penitenciario.
7. **Sin dos números pegados al empezar una oración** ("In 2025, 1,676 people…").
8. **"Traffic deaths" y "traffic crashes"**, como en Salud, a la que manda la nota de los homicidios.
9. **Un solo verbo para CABA**: "many people who live in other jurisdictions come into Buenos Aires City every day", en el texto, el explicador y la aclaración de la provincia elegida.
10., 11. y 17. Ramas de redacción:
    - "were more than half … without a conviction" (sin la doble negación);
    - "at 50.5%";
    - las tasas de robos y hurtos de los dos años, cada una con su nombre;
    - "The rate fell in all 24 jurisdictions".
13. y 14. **Los tipos de delito**:
    - "Sexual assault with penetration" (en Estados Unidos, "sexual abuse" se lee como abuso de menores);
    - "Other sexual offenses";
    - "Crimes against public trust (forgery and counterfeiting)";
    - "Drug law violations";
    - "Attempted intentional homicides";
    - y los nombres cortos "Public safety crimes", "Other vs. persons".
15. **"With force on property"**, no "against things".
16. **"Procesadas"**: "had been charged and their cases were still open", no "awaiting trial". El editor no pudo confirmar en el repositorio si para el SNEEP "procesado" incluye condenas no firmes.
18., 19. y 21. Más arreglos:
    - las cárceles federales "are not assigned to any province";
    - "had not been convicted" con la provincia elegida;
    - "Intentional homicides" en la tarjeta de la provincia.
    
    De paso, la tarjeta de Turismo dice "Tourists from abroad", como pide el glosario.

**Aviso para Departamentos** (22): `robos` y `homicidios` tienen un nombre general con unidad ("Robberies per 100,000 residents"), y `departamentos.csv` usa columnas con esos nombres. Cuando esa página pase al inglés, hay que mirar qué mide cada una o darles un nombre en "columnas_ficha".

## Lo que vio del castellano (para el autor, no se cambió)

- **"La tasa fue la más baja desde 2000"**: la serie empieza en 2000, y "desde" admite otra lectura.
- **"En 2002 eran 44.969, 120 cada 100.000 habitantes"**: dos cifras seguidas, separadas por una coma.
- **El texto de la serie de delitos**:
  - Las estafas "pasaron de 75 a 108" sin decir los años.
  - Nombra robos, hurtos y estafas, y el gráfico muestra robos, hurtos, amenazas y lesiones.
  - Su primera oración es casi igual a la de robos en su vista "Año por año".
- **"Bajó en las 24 jurisdicciones"**: el sujeto es "la tasa de robos del país".
- **"Cada provincia es su servicio penitenciario"** (nota de la parte sin condena) no se entiende.
- **"El país, sobre la población que usa el SNIC"**: la ficha es del SNEEP y nombra al SNIC sin explicarlo.
- **Quién más registra hechos**: la nota de delitos dice "el Ministerio Público Fiscal" y el explicador, "otros organismos que toman denuncias".
- **"Procesadas" y "las que esperan juicio"** se usan como si fueran lo mismo.
- **Los textos cortos de las cifras**: el de `f-delitos` no dice "en el país" y el de `f-robos` sí.
