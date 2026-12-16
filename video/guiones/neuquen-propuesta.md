# Neuquén, la provincia más rica: propuesta de guion (21 de diciembre de 2026)

Pedido del autor: "salió el dato de que Neuquén es la provincia más rica que destronó a CABA. Pensemos un guion para entender por qué Neuquén es la provincia hoy más rica de Argentina y por qué es la provincia donde se gana mayor sueldo en Argentina este año".

**Aprobada la premisa A, con "más rica" en el título (21 de diciembre de 2026).** El guion vigente es `neuquen-voz.md`, que escribe `scripts/guion-voz-neuquen.mjs` con los datos. El borrador de abajo queda como estaba.

**Cómo contesta el "por qué":** muestra de qué está hecha la riqueza y de qué están hechos los sueldos. Es una cuenta, no una opinión. No atribuye nada a gobiernos, leyes ni al RIGI, como sí hacen algunas notas.

## Tres premisas

**A. Rica por lo que produce (la que recomiendo).**
**Y** Neuquén es la que más produce por habitante y la que paga el sueldo promedio más alto.
**Pero** las dos cosas salen en buena parte de una sola actividad, que da pocos de los puestos.
**Entonces** cuánto de esa riqueza te toca depende de en qué trabajás.

**B. El ida y vuelta.**
**Y** Neuquén ya era de las más ricas en 2004.
**Pero** se quedó atrás casi diez años, mientras caía su producción de petróleo.
**Entonces** la misma actividad que la bajó la volvió a subir, y eso dice de qué depende.

**C. El relevo en la Patagonia.**
**Y** Santa Cruz pagó el sueldo promedio más alto todos los años de 2002 a 2024.
**Pero** en 2025 la pasó Neuquén.
**Entonces** en los mismos años cambiaron la provincia que más petróleo saca y la que mejor paga. Los datos muestran que pasó a la vez, no que una cosa causó la otra.

## El borrador (premisa A)

| # | Parte | Voz | Qué se ve |
|---|---|---|---|
| 1 | Gancho | ¿Por qué Neuquén es la provincia más rica del país? | La pregunta sobre el mapa, con Neuquén pintada |
| 2 | Respuesta | Porque ninguna produce tanto por habitante: el triple del promedio. | País 100, Neuquén 318. Chico: "producción por habitante, no ingreso de las familias" |
| 3 | La noticia | En 2025 pasó a CABA, que venía primera. | Dos líneas que se cruzan: 2024, 291 y 297. 2025, 318 y 301 |
| 4 | Por qué | La explicación está bajo tierra. | La cámara baja del mapa al subsuelo |
| 5 | Por qué | De cada 10 pesos que genera, casi 6 salen del petróleo y el gas. | Diez bloques, seis se pintan de negro (58,3%) |
| 6 | Por qué | Hace una década aportaba el 21% de los barriles argentinos. Ahora, el 73%. | Barriles: agosto de 2016 y agosto de 2026 |
| 7 | Los sueldos | Si trabajás ahí, también se nota en el sueldo. | El mapa cambia de producción a sueldos |
| 8 | Los sueldos | En un empleo privado registrado se cobran 4,5 millones brutos por mes, casi el doble de la media nacional. | Neuquén 4,5 y país 2,4 millones, septiembre de 2026 |
| 9 | Los sueldos | Santa Cruz le disputa el puesto, y lideraba hasta 2024. | Las dos líneas, que se cruzan varias veces. Chico: en julio de 2026 ganó Santa Cruz |
| 10 | El giro | Pero no todos ganan eso. | El promedio se parte en dos |
| 11 | El giro | Un comercio minorista paga 2,1 millones. El petróleo, 9,7. | Dos recibos de sueldo, uno al lado del otro |
| 12 | El giro | Esa actividad da uno de cada seis puestos y un tercio de todos los sueldos. | Seis personas, una pintada. Tres billetes, uno pintado |
| 13 | El giro | Sin ella, la cifra baja a 3,5 millones: todavía supera a la de CABA. | 3,5 contra 2,8 millones |
| 14 | Entonces | Entonces: la riqueza sale del subsuelo, y cuánto te toca depende de tu oficio. | Vuelve el mapa del comienzo |
| 15 | Cierre | ¿Te mudarías a Neuquén? | La pregunta para los comentarios |
| 16 | Cierre | Te leemos. | "Te leemos en los comentarios" |
| 17 | Cierre | Más datos, en Datina. | El cierre del sol y Datina |

Unas 165 palabras, cerca de un minuto de voz. Pasa el control de palabras repetidas (`scripts/variedad.mjs`).

**Presupuesto:**

| Cifra | Papel |
|---|---|
| Uno de cada seis puestos, un tercio de los sueldos | Protagonista |
| El triple del promedio por habitante | Apoyo |
| Casi 6 de cada 10 pesos salen del petróleo y el gas | Apoyo |
| 4,5 millones de promedio, 9,7 un petrolero, 2,1 un comercio minorista | Apoyo |
| El 21% y el 73% de los barriles, y los 3,5 millones sin petroleros | Las primeras que salen de la voz si hay que acortar |

## De dónde sale cada cifra

| Cifra | Valor exacto | Fuente y período |
|---|---|---|
| Producción por habitante, país = 100 | Neuquén 317,7, CABA 301,4, Tierra del Fuego 216,6. En 2024: CABA 297,4, Neuquén 290,7 | Cálculo propio: valor agregado bruto a precios de 2004 (CEPAL, archivo actualizado el 18/12/2026) sobre proyecciones de población del INDEC. 2024 provisorio, 2025 preliminar |
| "Venía primera" | CABA, primera todos los años de 2014 a 2024 | Hasta 2023, serie de Fundar (Argendata). 2024, cálculo propio |
| Peso del petróleo y el gas | 58,3% en 2025 (36,6% en 2013, 57% en 2004) | CEPAL, rama C1, a precios de 2004 |
| Producción por habitante sin la minería ni el petróleo (para la pantalla, junto a la frase 5) | Neuquén 132, CABA 299, con el promedio completo del país = 100 | CEPAL e INDEC, 2025 |
| Petróleo de Neuquén en el del país | 21,1% y 72,9% | Secretaría de Energía, agosto de 2016 y de 2026 |
| Sueldo promedio | Neuquén 4.488.822, Santa Cruz 4.095.453, CABA 2.830.951, país 2.368.158 | OEDE, septiembre de 2026, bruto, sector privado registrado |
| Santa Cruz | Primera en el promedio anual de 2002 a 2024. De enero a septiembre de 2026, Neuquén está 1,6% arriba | OEDE |
| Sueldo por rama en Neuquén | Petróleo y gas 9.684.511, comercio minorista 2.123.239 | OEDE, septiembre de 2026 |
| Puestos petroleros | 25.355 de 160.763 (15,8%) | OEDE, segundo trimestre de 2026 |
| Un tercio de los sueldos, y 3,5 millones sin petróleo | 34,0% y 3.515.935 | Cálculo propio: puestos del segundo trimestre por sueldos de septiembre. Aproximado |

## Lo que hay que cuidar

- **"Más rica" es por producción por habitante.** En producción total Neuquén está quinta (4,8% del país). Lo producido ahí tampoco queda todo ahí.
- **En ingreso de las familias CABA sigue arriba, por poco.** Segundo trimestre de 2026, mediana por persona del hogar: 900.000 pesos en CABA y 866.667 en Neuquén-Plottier (EPH). Es una encuesta, compara una ciudad con un aglomerado y no descuenta los precios. Por eso no va en la voz.
- **El primer puesto en sueldos es ajustado.** En febrero y en julio de 2026 lideró Santa Cruz. El programa tiene que frenar si Neuquén deja de estar primera.
- **"Sin petróleo" no es "si no hubiera petróleo".** Saca a los petroleros del promedio, pero el transporte, la construcción y los servicios también trabajan para esa industria.
- **Los sueldos son del empleo privado registrado:** no entran el empleo público ni el informal.
- **Los pesos de la frase 5 y el índice de 318 son a precios de 2004,** no a los de hoy. Va en pantalla o en la descripción.
- **El alquiler y el costo de vida quedan afuera:** no apareció un dato firme para comparar con CABA.
- **No repetir:** los videos del petróleo ya dicen "7 de cada 10 barriles" y el de salarios ya muestra a Neuquén primera. Lo nuevo es unir las dos cosas y abrir el promedio.

## Antes del programa

- La serie de CEPAL y los sueldos por rama no están en las tablas del sitio. Hay que sumarlos a la descarga: el archivo de sueldos ya se baja, pero solo se guarda la hoja del total.
- Los sueldos guardados en el proyecto llegan a junio de 2026 y el OEDE ya publicó septiembre. Hay que actualizar esa descarga.

## Para decidir

1. La premisa: A, B o C.
2. Si "más rica" queda en el título o se cambia por "¿Por qué Neuquén es la que más produce por habitante?", que es más exacto y menos directo.
3. La pregunta final: "¿Te mudarías a Neuquén?" u otra.
4. Si quedan todas las cifras en la voz o se acorta según el presupuesto.

## Fuentes

- CEPAL, valor agregado bruto por jurisdicción, 2004 a 2025: https://www.cepal.org/es/publicaciones/47900-desagregacion-provincial-valor-agregado-bruto-la-argentina-base-2004
- Fundar, Argendata, serie hasta 2023: https://argendata.fund.ar/data/CRECIM/provincia_pib_pc_relativo.csv
- OEDE, estadísticas provinciales: https://www.argentina.gob.ar/trabajo/estadisticas/oede-estadisticas-provinciales
- La noticia: https://www.filo.news/noticia/2026/12/20/neuquen-supero-a-caba-y-lidera-el-ranking-de-pib-per-capita-en-argentina
- INDEC (proyecciones de población y EPH) y Secretaría de Energía, por las tablas de `datos/crudo/`
