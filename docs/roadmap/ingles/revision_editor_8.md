# Octava revisión del editor: Salud (29 de noviembre de 2026)

Unos 290 textos de la página Salud en inglés: los 21 de `TX` y `LEAD`, las 12 notas, las 40 entradas de `TXP.salud`, las cifras destacadas, tarjetas, indicadores y minigráficos de `scripts/en/comun.js`, las 15 fichas, la página, "Para entender los datos", las columnas, los valores, la OCDE y la interfaz. Se tomaron 27 de sus 28 observaciones:

1. **Las líneas de ayuda**: en inglés, *Suicide Assistance Center* se lee como un centro que ayuda a suicidarse (*assisted suicide*). Ahora dice "The Centro de Asistencia al Suicida, a free suicide prevention helpline", con los mismos números que el castellano, qué es el 107 ("the medical emergency number") y "All three numbers are answered in Spanish" (decisión del autor). No se sumó lo que el castellano no dice (un número para quien está afuera de la Argentina).
2. **"Con más población sin cobertura"** es una parte de la población, no una cantidad: "where a larger share of the population has no health insurance".
3. **"Homicidios dolosos"** había perdido el "dolosos" en el explicador: "intentional homicides".
4. y 5. **El SNIC y la DEIS** con su nombre en cada ficha que los nombra (las fuentes de f-muertes, f-suicidio-prov, f-edad y f-causas-infantiles, el texto de f-muertes y la nota de f-suicidio).
6. y 7. **Una sola forma para la cobertura**: *health insurance* (obra social o prepaga, con la explicación "an obra social, which is employment-based, or a private plan" y "PAMI, which covers retirees" donde aparecen), *government health plan* y *no health insurance or government health plan*. La leyenda dice "No coverage", como el botón.
8. La descripción de CABA ya no queda pegada a su cifra en las causas de muerte.
9. **Suicidio en "Male" y "Female"**: la serie cuenta desde los 5 años y la pirámide tiene la fila "<15". La parte castellana suma dos claves (`varonesSui` y `mujeresSui`) con el mismo castellano, así la esperanza de vida sigue en "Men" y "Women". Población dice "Men" y "Women" en una pirámide de 0 a 100 años: el editor señala el mismo problema, queda para cuando se revise Población.
10. a 12. **Las temporadas del dengue** con "through" y "combined", sin repetir la temporada con una provincia elegida, y la nota dice que el verano y el otoño de la Argentina van de fines de diciembre a fines de junio. Se conserva "2022/23": es el valor de la tabla, del selector y de los rótulos.
13. Las oraciones con una provincia elegida llevan su sustantivo ("the share was", "hospitals").
14. **PAHO** con su nombre donde aparece.
15. y 16. El informe de los médicos con su nombre en castellano en la fuente, y "doctors who appear as working".
17. y 18. La vista de terapia intensiva empieza por las escuelas, y la cifra destacada dice "the median distance from rural schools".
19. y 20. **INDEC** ("the national statistics institute") en la primera fuente de cada ficha que lo nombra, y la **ICD-10** con su nombre en las notas.
21. Las columnas de distancia y de terapia dicen qué miden.
22. a 24. En el explicador: "the ICD-10" en lugar de "it", "care of the newborn", y "travestis (a gender identity used in Latin America)".
25. El título de f-edad conserva "Distribution" (el gráfico está en porcentajes) y sigue siendo descriptivo.
26. "The traffic death rate" en la OCDE, como el resto de la página.
27. La pregunta del cruce: "Is life expectancy lower and teenage motherhood more common where fewer people have health insurance?"
28. "Map of the 24 jurisdictions" y "OECD average, 2024".

No se tomó: **"BA City"** en el glosario. Es solo el rótulo del cuadrado de CABA en el mapa de provincias, donde "Buenos Aires City" tapaba Entre Ríos en 390 píxeles. En el resto, CABA sigue siendo *Buenos Aires City*.

Pedidos que no cambiaron nada: "MMR vaccine", "intensive care" e "inpatient care" quedan. Los rótulos cortos entran en 390 píxeles (se miró con capturas: "Argentina, by year" entra en su botón).

## Lo que vio del castellano (para el autor, no se cambió)

- **Hospitales con terapia intensiva**: "la más baja, la de San Juan, 0,4". Siete jurisdicciones dan 0,4 al redondear (Neuquén, Chaco, Entre Ríos, Santa Fe, Tucumán, Jujuy y San Juan): nombrar una sola engaña.
- **Dengue**: la nota dice que los datos llegan hasta la semana 39 de 2026, y la temporada 2025/26 termina en la semana 30 de 2026. O falta una temporada 2026/27 incompleta, o el rótulo está corrido. Con eso, el texto de la serie compara 70 casos de una temporada recién empezada con 17.963 de la anterior. Además, en la vista 2025/26 el eje dice "0 | 0 | 0 | 1 | 1 | 1": redondea a enteros valores menores que 1.
- **Esperanza de vida**: la nota dice que el INDEC publica tablas para 2020, 2021 y 2022, y el explicador, que cubren 2019 y 2020 a 2022.
- **El ministerio**: `transito-nota` dice "Ministerio de Seguridad" y la fuente, "Ministerio de Seguridad Nacional".
- **Doble signo**: el nombre de los gráficos para lectores de pantalla sale "¿…provincia?. Los datos están…".
- **Causas de muerte**: "(997, con la población más envejecida)" pega la descripción a la cifra.
- **OCDE y suicidio**: el texto de la comparación con la OCDE dice cuántos países tienen una tasa más alta que la Argentina. Conviene que el autor confirme si eso choca con la regla de no hacer rankings en suicidio.
- **f-edad**: la nota dice "los mayores de 80 se agrupan", y la fila del gráfico es "80 y más" (incluye a los de 80). El inglés dice "those 80 and older".
