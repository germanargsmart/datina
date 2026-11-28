# LAPOP / Barómetro de las Américas (AmericasBarometer) como fuente longitudinal para la Argentina

Notas de investigación, 28 de noviembre de 2026. Fuentes primarias: notas técnicas por país y ronda de LAPOP (Vanderbilt), informe técnico general 2026, dos "Spotlights" de LAPOP sobre Argentina y las páginas de acceso a datos del Center for Global Democracy (CGD). Todo lo que no se pudo verificar en una fuente primaria está marcado.

Aviso de contexto institucional: desde otoño de 2024 LAPOP Lab funciona dentro del **Center for Global Democracy (CGD)** de Vanderbilt. Las direcciones viejas `vanderbilt.edu/lapop/...` siguen sirviendo los PDF, pero las páginas de país (`/lapop/argentina.php`) ya no listan documentos: hubo que recuperar la lista desde una copia de archive.org de abril de 2025 — [AmericasBarometer 2026 Technical Information](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf); [copia archivada de la página Argentina](https://web.archive.org/web/20250427074432/https://www.vanderbilt.edu/lapop/argentina.php)

---

## 1. Rondas con Argentina: fechas de campo, N, modo y socio local

### Takeaway
La Argentina está en **ocho rondas públicas: 2008, 2010, 2012, 2014, 2016/17 (campo 2017), 2018/19 (campo 2019), 2021 y 2023**, y en la **ronda 2026 (campo del 20 de marzo al 20 de mayo de 2026, N = 1.031)**, ya publicada el 9 de septiembre de 2026. Todas son cara a cara salvo **2021, telefónica (CATI a celulares, RDD, N = 3.011, muestra dividida)**. El trabajo de campo lo hizo CIO Research en 2008 y 2010 y MBC Mori desde 2012. La Universidad Torcuato Di Tella fue socia académica al menos en 2010, 2012 y 2014.

### Cited Findings

Tabla de rondas (todas las cifras de las notas técnicas oficiales de cada ronda):

| Ronda | Campo | N | Modo | Campo / socio | Ponderación | Margen declarado |
|---|---|---|---|---|---|---|
| 2008 | enero a febrero de 2008 | 1.486 | cara a cara, español | Vanderbilt + (ver advertencia) ; campo CIO Research ; financió el BID | sin ponderar | ±2,54 |
| 2010 | marzo a abril de 2010 | 1.410 (ver inconsistencia) | cara a cara | Vanderbilt + UTDT ; campo CIO Research | sin ponderar | ±2,53 |
| 2012 | 3 de marzo a 4 de abril de 2012 | 1.512 | cara a cara | Vanderbilt + UTDT ; campo MBC Mori Consultores | sin ponderar (autoponderada) | ±2,5 |
| 2014 | 28 de febrero a 22 de marzo de 2014 | 1.512 | cara a cara (tabletas, app Adgys) | Vanderbilt + UTDT ; campo MBC Mori Consultores | sin ponderar | ±2,5 |
| 2016/17 | 10 de marzo a 28 de mayo de 2017 | 1.528 | cara a cara (SurveyToGo) | campo "Mori" para LAPOP ; financiaron Vanderbilt, BID, USAID | autoponderada | ±2,5 |
| 2018/19 | 16 de febrero a 2 de abril de 2019 | 1.528 | cara a cara (SurveyToGo) | campo MBC Mori ; financiaron Vanderbilt y USAID | autoponderada | ±2,5 |
| 2021 | 1 de febrero a 27 de abril de 2021 | 3.011 | **telefónica CATI**, RDD de celulares | campo MBC MORI ; financiaron Vanderbilt, NSF, BID | **ponderada (usar `wt`)** | ±1,8 |
| 2023 | 31 de mayo a 21 de julio de 2023 | 1.540 | cara a cara (SurveyToGo) | campo MBC MORI ; financiaron Vanderbilt, BID, Duke, UC Berkeley | autoponderada | ±2,5 |
| 2026 | 20 de marzo a 20 de mayo de 2026 | 1.031 | no lo dice por país (ver Inferencias) | no lo dice | autoponderada | ±3,1 |

- 2008: N 1.486, enero a febrero de 2008, cara a cara, estratificada por regiones y urbano/rural, 74 unidades primarias (municipios) y 61 unidades finales que cubren **21 de las 24 provincias**, 1.327 urbanos y 159 rurales, ±2,54, campo CIO Research, financió el BID — [Argentina 2008 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2008_ti_eng_p.pdf)
- 2010: N 1.410, marzo a abril de 2010, Vanderbilt y UTDT, campo CIO Research, seis estratos regionales, 77 unidades primarias y 58 finales, **21 de 24 provincias**, ±2,53, informe del país escrito por Germán Lodola — [Argentina 2010 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2010_ti_eng_p.pdf)
- 2012: N 1.512, 3 de marzo a 4 de abril, Vanderbilt y UTDT, campo MBC Mori Consultores, 252 puntos muestrales (222 urbanos, 30 rurales) en 74 municipios, conglomerados de 6, ±2,5, informe del país de Germán Lódola — [Argentina 2012 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2012_ti_eng_p.pdf)
- 2014: N 1.512, 28 de febrero a 22 de marzo, Vanderbilt y UTDT, campo MBC Mori Consultores, mismo esquema de 252 puntos en 74 municipios, 1.332 urbanos y 180 rurales, ±2,5 — [Argentina 2014 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2014_ti_eng_p.pdf)
- 2016/17: N 1.528, 10 de marzo a 28 de mayo de 2017, campo "Mori", 84 unidades primarias y 252 finales "incluyendo todas las provincias", 1.345 urbanos y 183 rurales, ±2,5 — [Argentina 2016/17 Technical Information](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_Tech_Info_2016_17_W_rev_021219.pdf)
- 2018/19: N 1.528, 16 de febrero a 2 de abril de 2019, campo MBC Mori, marco muestral Censo 2010, 84 unidades primarias y 252 finales en todas las provincias, 3 conglomerados sustituidos, 123 entrevistas anuladas por control de calidad, tasa de respuesta RR1 0,12 y RR3 0,15 — [Argentina 2018/19 Technical Report](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_2018-19_Technical_Report_W_101019.pdf)
- 2021: N 3.011, 1 de febrero a 27 de abril de 2021, CATI por el COVID-19, marco de todos los números celulares del Sistema Nacional de Numeración (608.385 números generados y prevalidados), población de 16 años o más con celular (excluye a quien no tiene celular o solo tiene fijo), ±1,8, 1.271 entrevistas anuladas (98% incompletas), **RR1 0,7% y RR3 1,0%** — [Argentina 2021 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf)
- 2021, cuestionario dividido: objetivo de 3.000 casos y 25 minutos, con la mitad de los encuestados al azar en "Core A" y la otra mitad en "Core B" (variables con prefijo CA y CB, y la variable `core_a_core_b`) — [Argentina 2021 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf)
- 2023: N 1.540, 31 de mayo a 21 de julio de 2023, vuelta al cara a cara, campo MBC MORI, **marco muestral Censo 2022**, 84 unidades primarias y 252 finales, 1.357 urbanos y 183 rurales, 4 conglomerados sustituidos, 83 anuladas, RR1 8,8% y RR3 23,8% — [Argentina 2023 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf)
- 2026 (ronda 11): Argentina N 1.031, ±3,1%, autoponderada, campo del 20 de marzo al 20 de mayo de 2026, 23 conglomerados sustituidos (138 entrevistas), RR1 15,9% y RR3 16,0%. La ronda tiene 21 países y unos 25.277 casos, con campo de julio de 2025 a julio de 2026. Los países grandes (México, Argentina, Colombia, Chile y Perú) seleccionaron 84 unidades primarias. El tamaño bajó de 1.512 a 1.008 en la mayoría de los países. Las muestras se sacaron de nuevo con los censos más recientes y **ya no se estratifica por tamaño de municipio**, solo por región y urbano/rural — [AmericasBarometer 2026 Technical Information](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf)
- 2026: el informe "Pulse of Democracy" y los datos se publicaron el 9 de septiembre de 2026, con 25.282 entrevistas en 21 encuestas — [CGD, comunicado de prensa](https://www.vanderbilt.edu/cgd/press/new-americasbarometer-report-finds-modest-but-widespread-recovery-in-support-for-democracy-across-the-americas/); [CGD, 2026 AmericasBarometer](https://www.vanderbilt.edu/cgd/resource/2026-americasbarometer/)

Inconsistencias encontradas en las propias notas técnicas (se informan, no se corrigen):
- 2010: el encabezado dice N 1.410, pero 1.248 urbanos + 142 rurales suman 1.390 — [Argentina 2010 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2010_ti_eng_p.pdf)
- 2008: dice que la encuesta la hizo Vanderbilt con el "Central American Population Center of the University of Argentina", frase que parece copiada de la plantilla de Costa Rica (el Centro Centroamericano de Población es de la Universidad de Costa Rica). No se verificó cuál fue el socio académico de 2008 — [Argentina 2008 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2008_ti_eng_p.pdf)
- La nota 2018/19 dice que sigue a encuestas argentinas de **2004, 2006**, 2008, 2010, 2012, 2014 y 2017, y la de 2008 dice que sigue a una "encuesta nacional de 2006". Pero las notas de 2021 y 2023 enumeran solo desde 2008, y el repositorio de datos de LAPOP lista Argentina desde 2008 — [Argentina 2018/19 Technical Report](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_2018-19_Technical_Report_W_101019.pdf); [Argentina 2023 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf); [Repositorio de datos LAPOP](https://lapop.app.vanderbilt.edu/datasets/)
- 2023: la tabla por tamaño de municipio muestra un reparto de entrevistas muy distinto del diseño (953 contra 558 en más de 100.000 habitantes y 422 contra 234 en menos de 25.000). Las regiones, en cambio, coinciden con el diseño — [Argentina 2023 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf)

### Inferences
- Para una serie en el tiempo hay **siete puntos cara a cara comparables** (2008, 2010, 2012, 2014, 2017, 2019, 2023), **uno telefónico** (2021) y **uno nuevo** (2026) con otro diseño muestral y un N más chico. Conviene marcar 2021 en el gráfico (cambio de modo, universo desde 16 años con celular, tasa de respuesta del 1% y un 49% de universitarios sin ponderar contra 34% ponderado) y 2026 (muestra rediseñada, sin estratos por tamaño de municipio).
- Etiqueta de año: LAPOP nombra las rondas "2016/17" y "2018/19", pero en Argentina el campo fue en 2017 y 2019. Los propios Spotlights usan 2017 y 2019 en el eje. Usar el año del campo.
- El modo de 2026 en Argentina no figura por país. Por exclusión es cara a cara: el informe dice que solo Haití y Nicaragua fueron CATI y que EE. UU., Canadá y Cuba fueron por internet. Hay que confirmarlo en la nota técnica argentina 2026 si existe.

### Gaps
- No se encontró una nota técnica **solo de Argentina 2026** ni el nombre de la empresa de campo de 2026.
- No se verificó si existen datos argentinos de 2004 o 2006 (las notas se contradicen).
- Socio académico de 2008, 2017, 2019, 2021 y 2023: las notas nombran solo a la empresa de campo y a los financiadores. La UTDT figura como socia en 2010, 2012 y 2014.

---

## 2. Ítems de democracia y en qué rondas están para la Argentina

### Takeaway
Los códigos del cuestionario común son estables (ING4, PN4, B1 a B47A, D1 a D4, JC10, JC13, JC15A, EXC, VIC1EXT, IT1, Q3C, Q5A, Q5B), pero **no se pudo armar con fuentes primarias la matriz completa de ítem por año para la Argentina**. Está **confirmado**: B3 en las siete rondas de 2008 a 2021, B47A en las cinco de 2012 a 2021, ING4, IT1 y M1 en 2023 y 2026, y en 2021 ING4, PN4 (solo Core A), B47A (Core A), JC13 y JC15A (Core A), EXC6 (Core A), EXC2 (Core B), VIC1EXT (Core B) e IT1. El resto queda sin verificar.

### Cited Findings
- **B3** ("¿Hasta qué punto cree usted que los derechos básicos del ciudadano están bien protegidos por el sistema político argentino?", escala 1 a 7) está en Argentina **desde 2008** y tiene datos 2008, 2010, 2012, 2014, 2017, 2019 y 2021 — [LAPOP Spotlight, Grujic y Rhodes, abril de 2022](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Grujic-Rhodes-ARG-B3-eng-final.pdf)
- **B47A** ("¿Hasta qué punto tiene usted confianza en las elecciones en este país?", 1 a 7) está en Argentina **desde 2012** y tiene datos 2012, 2014, 2017, 2019 y 2021 — [LAPOP Spotlight, Aminmadani y Rounds, abril de 2022](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Aminmadani-Rounds-ARG-B47A-eng-final.pdf)
- **ING4** (apoyo a la democracia), **IT1** (confianza interpersonal) y **M1** (aprobación del presidente) se usaron para los efectos de diseño de la Argentina en 2026 y 2023 (la tabla trae la DEFT de 2023 para los tres) — [AmericasBarometer 2026 Technical Information](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf)
- En el cuestionario argentino 2021 (versión 15.0.5.0) se encontraron los códigos ING4, IT1, CA PN4, CA B47A, CA JC13 (y CA JC13COVID), CA JC15A, CA EXC6, CA M1, CA MIL10A, CB EXC2, CB VIC1EXT, CB AOJ11 e IDIO2. Prefijo CA = mitad "Core A", CB = mitad "Core B" — [Cuestionario Argentina 2021](https://www.vanderbilt.edu/lapop/argentina/ABArg2021-Argentina-Questionnaire-v15.0.5.0-Spa-210129-W.pdf); prefijos explicados en [Argentina 2021 Technical Information](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf)
- Cuestionarios argentinos disponibles para revisar cada ronda: [2008](https://www.vanderbilt.edu/lapop/argentina/2008-questionnaire.pdf), [2010](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2010_qd_spa_p.pdf), [2012](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2012_qd_spa_p_v10-0.pdf), [2014](https://www.vanderbilt.edu/lapop/argentina/LAPOPArg14-V15.2.3.0-Spa-140218_W.pdf), [2017](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2017_qd_spa_p_v18-0.pdf), [2019](https://www.vanderbilt.edu/lapop/argentina/ABArg18-v12.0.6.2-Spa-190215_W.pdf), [2021](https://www.vanderbilt.edu/lapop/argentina/ABArg2021-Argentina-Questionnaire-v15.0.5.0-Spa-210129-W.pdf), [2023](https://www.vanderbilt.edu/lapop/argentina/ABArg2023-Argentina-Questionnaire-V9.2.3.1-Spa-230530-W.pdf); cuestionario común 2026 en [inglés](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-Core-Questionnaire-V6.2-Eng-260811-W.pdf) y [español](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-Core-Questionnaire-V6.2-Spa-260811-W.pdf) (enlaces de la lista archivada en [archive.org](https://web.archive.org/web/20250427074432/https://www.vanderbilt.edu/lapop/argentina.php) y del [repositorio](https://lapop.app.vanderbilt.edu/datasets/))
- LAPOP pasa B3 y B47A a dos categorías (5 a 7 = "alta"; 1 a 4 = "baja") para informar porcentajes, con intervalos de confianza que tienen en cuenta el efecto de diseño — [Spotlight B47A](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Aminmadani-Rounds-ARG-B47A-eng-final.pdf); [Spotlight B3](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Grujic-Rhodes-ARG-B3-eng-final.pdf)

Matriz de disponibilidad (✔ = confirmado en fuente primaria, ? = no verificado, nunca "no se preguntó"):

| Ítem | 2008 | 2010 | 2012 | 2014 | 2017 | 2019 | 2021 | 2023 | 2026 |
|---|---|---|---|---|---|---|---|---|---|
| ING4 apoyo a la democracia | ? | ? | ? | ? | ? | ? | ✔ | ✔ | ✔ |
| PN4 satisfacción | ? | ? | ? | ? | ? | ? | ✔ (Core A) | ? | ? |
| B1, B2, B4, B6 apoyo al sistema | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| B3 derechos protegidos | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ? | ? |
| B47A confianza en elecciones | ? | ? | ✔ | ✔ | ✔ | ✔ | ✔ (Core A) | ? | ? |
| B10A, B12, B13, B18, B20, B20A, B21, B21A, B37 | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| D1 a D4 tolerancia | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| JC10, JC13 golpe militar | ? | ? | ? | ? | ? | ? | JC13 ✔ (Core A) | ? | ? |
| JC15A golpe del Ejecutivo | ? | ? | ? | ? | ? | ? | ✔ (Core A) | ? | ? |
| EXC victimización por corrupción | ? | ✔ (ver punto 3) | ? | ? | ? | ? | EXC6 Core A, EXC2 Core B ✔ | ? | ? |
| VIC1EXT victimización por delito | ? | ✔ (ver punto 3) | ? | ? | ? | ? | ✔ (Core B) | ? | ? |
| IT1 confianza interpersonal | ? | ? | ? | ? | ? | ? | ✔ | ✔ | ✔ |
| Q3C, Q5A, Q5B religión | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| M1 aprobación presidencial | ? | ? | ? | ? | ? | ? | ✔ (Core A) | ✔ | ✔ |

### Inferences
- La búsqueda de códigos en el cuestionario 2021 se hizo extrayendo el texto del PDF con un programa propio, y dio **falsos negativos**: no encontró B3, que el Spotlight confirma para 2021. Por eso un código que no aparece no prueba que no se haya preguntado.
- En 2021 los ítems con CA o CB tienen la mitad de casos (alrededor de 1.500), lo que agranda el margen de ese año.
- Para la serie de tiempo, la fuente más confiable de qué se preguntó cada año es el archivo combinado de Argentina 2008 a 2019 (ver punto 4) o, sin pagar, abrir los ocho archivos por año y mirar qué variables traen casos válidos.

### Gaps
- **Matriz completa de ítems por año**: no se pudo verificar. La extracción del cuestionario 2023 falló por completo (texto con fuentes incrustadas no legibles) y no se abrieron los cuestionarios 2008 a 2019.
- La redacción literal de ING4, PN4, JC10, JC13, JC15A, D1 a D4, Q3C, Q5A y Q5B no se transcribió desde una fuente primaria en esta sesión. Las escalas de IT1 (1 a 4) y M1 (1 a 5) y su sentido (si 1 es "muy confiable" o "nada confiable") tienen que confirmarse en el libro de códigos antes de graficar.
- No se identificó un ítem específico de libertad de expresión en Argentina. El artículo de El Observador menciona una pregunta sobre "muy poca libertad de expresión" comparada con 2016/17, sin código ni cifra — [El Observador, 20 de febrero de 2024](https://www.elobservador.com/argentina/encuesta-en-2023-retrocedio-el-apoyo-a-la-democracia-en-la-argentina-20242207355)

---

## 3. Cifras publicadas para Argentina (valores de validación)

### Takeaway
Las series primarias más sólidas para validar son las de los dos Spotlights de LAPOP: **B3 (porcentaje 5 a 7) 2008 a 2021** y **B47A (porcentaje 5 a 7) 2012 a 2021**. Para el apoyo a la democracia (ING4) y la satisfacción (PN4) solo hay valores sueltos, en **tres métricas distintas que no se pueden mezclar en una serie**: porcentaje 5 a 7, índice 0 a 100 y promedio 1 a 7. Además hay una contradicción entre fuentes de prensa sobre 2023.

### Cited Findings

Series primarias (porcentaje que responde 5, 6 o 7 en la escala de 1 a 7, intervalos con efecto de diseño):

| Ítem | 2008 | 2010 | 2012 | 2014 | 2017 | 2019 | 2021 |
|---|---|---|---|---|---|---|---|
| B3 derechos básicos bien protegidos | 24,7% | 26,8% | 38,7% | 41,3% | 24,8% | 19,7% | 30,0% |
| B47A confianza alta en las elecciones | sin dato | sin dato | 54,0% | 52,4% | 42,4% | 38,4% | 47,6% |

- B3: 24,7 (2008), 26,8 (2010), 38,7 (2012), 41,3 (2014, máximo), 24,8 (2017), 19,7 (2019), 30,0 (2021). En 2021 lo creen más quienes tienen menos riqueza (40,0% en el quintil más bajo contra 25,0% y 26,2% en los dos más altos) y menos educación (34,9% hasta primaria contra 25,5% con estudios superiores) — [Spotlight B3, Grujic y Rhodes, abril de 2022](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Grujic-Rhodes-ARG-B3-eng-final.pdf)
- B47A: 54,0 (2012, máximo), 52,4 (2014), 42,4 (2017), 38,4 (2019, mínimo), 47,6 (2021). En 2021 la confianza es mayor entre los de 56 a 65 años (58,5%) y 66 o más (57,2%) y menor en el quintil de riqueza más bajo (34,9%). El sexo no fue significativo — [Spotlight B47A, Aminmadani y Rounds, abril de 2022](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Aminmadani-Rounds-ARG-B47A-eng-final.pdf)
- Los dos Spotlights aclaran que en 2021 **no analizaron el lugar de residencia** "por los cambios en el modo de encuesta" — mismas fuentes.

Valores sueltos de apoyo y satisfacción (cada uno con su métrica):
- **ING4, porcentaje de acuerdo (5 a 7)**: 90% en 2008 y 68% en 2023, una caída de 22 puntos, según un artículo de prensa que cita el Barómetro de las Américas. Argentina figura entre los cuatro países con caídas más fuertes. El mismo artículo da 14% de "actitudes conducentes a una democracia estable" y 86% que cree que la economía empeoró — [El Observador, 20 de febrero de 2024](https://www.elobservador.com/argentina/encuesta-en-2023-retrocedio-el-apoyo-a-la-democracia-en-la-argentina-20242207355)
- **ING4, porcentaje 2018/19 (campo 2019)**: 58%, según el resumen de buscador de un capítulo de Lucas González (CAPII-UCA, 2021). No se abrió el PDF — [Repositorio UCA](https://repositorio.uca.edu.ar/handle/123456789/17077?locale=en)
- **ING4, porcentaje 2021**: 69% (promedio regional 61%), según una búsqueda que lo atribuye a una nota de prensa. No se abrió la fuente original — ver Gaps.
- Vanderbilt informó en noviembre de 2023 que las caídas de apoyo a la democracia fueron más fuertes en Argentina, Colombia, Jamaica y Surinam — [Vanderbilt News, 29 de noviembre de 2023](https://news.vanderbilt.edu/2023/11/29/support-for-democracy-in-the-americas-remains-low-opening-door-for-politicians-with-undemocratic-plans-vanderbilt-survey-finds)
- **Contradicción**: otro medio informa que el apoyo a la democracia "como sistema" pasó de 63% en 2010 a 48% en 2023. Choca con el 68% de 2023 de El Observador. Puede ser otra pregunta, otro corte u otra encuesta. No se verificó — [El Cronista](https://www.cronista.com/economia-politica/que-piensan-los-argentinos-de-la-democracia-y-donde-se-ubica-el-pais-en-el-ranking-latinoamericano)
- **ING4, promedio 1 a 7, 2026**: 5,39 (error estándar 0,06, DEFT 1,09; DEFT de 2023: 1,17). En la misma tabla, IT1 2,21 (DEFT 1,21) y M1 3,49 (DEFT 1,26) — [AmericasBarometer 2026 Technical Information, tabla 6](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf)
- **PN4, índice 0 a 100**: 50,2 en 2008 y 45,3 en 2010 ("una reducción módica"). La misma nota de la UTDT (13 de marzo de 2011) da para 2010: confianza en las elecciones 42 (0 a 100), confianza en los partidos 27,3 (0 a 100), victimización por corrupción 23,5% (región 17%), victimización por delito algo más de 20%, 55,5% que dice que las autoridades siempre deben respetar la ley, 18% que recibió una oferta de compra de voto, e ideología 5,1 en la escala de 1 a 10 (5,5 en 2008) — [UTDT, nota de prensa, 13 de marzo de 2011](https://www.utdt.edu/ver_nota_prensa.php?id_nota_prensa=4445&id_item_menu=6&print=true)
- 2026, región: el apoyo a la democracia subió entre 2023 y 2026 en casi todos los países relevados, el primer repunte regional amplio en una generación — [CGD, comunicado de prensa, 9 de septiembre de 2026](https://www.vanderbilt.edu/cgd/press/new-americasbarometer-report-finds-modest-but-widespread-recovery-in-support-for-democracy-across-the-americas/)
- Informe regional 2023 ("Pulse of Democracy"), con gráficos por país — [AB2023 Pulse of Democracy](https://vanderbilt.edu/lapop/ab2023/AB2023-Pulse-of-Democracy-final-20240604.pdf). Informe regional 2018/19 en español, con una sección sobre la satisfacción con la democracia en Argentina — [Informe regional 2018/19](https://www.vanderbilt.edu/cgd/wp-content/uploads/sites/157/lapop/ab2018/2018-19_AmericasBarometer_Regional_Report_Spanish_W_03.27.20.pdf). Informes de país: [Argentina 2010, Lodola](https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/1209/2013/12/Argentina2010sm.pdf)

### Inferences
- El 68% de 2023 de El Observador sigue el criterio habitual de LAPOP (porcentaje 5 a 7 en ING4). El 63% a 48% de El Cronista no coincide con eso y no conviene usarlo hasta saber de dónde sale.
- Con el promedio 5,39 de 2026 no se puede decir que el apoyo "subió" respecto del 68% de 2023: son métricas distintas. Hay que recalcular las dos con los microdatos.
- Un dato de 2026 que circula en prensa ("de 27% a 26%") no define qué mide y **no debe usarse** — [Diálogo Político](https://dialogopolitico.org/debates/analisis-debates/democracia-mejora-contrapesos-en-riesgo/)
- Recomendación: que el equipo calcule toda la serie desde los microdatos (porcentaje 5 a 7 y promedio, con `svy`) y use las cifras de esta sección solo para controlar que el cálculo da lo mismo. Las de los Spotlights son las mejores para ese control: salen de LAPOP, tienen año por año y declaran el recorte.

### Gaps
- No se encontró una serie primaria (de LAPOP) de ING4 ni de PN4 para Argentina año por año. Faltan 2010, 2012, 2014, 2017 y 2019 de ING4 y 2012 en adelante de PN4.
- El 69% de 2021 viene de un resumen de búsqueda. No se abrió la nota original.
- No se encontraron valores publicados de Argentina para la confianza en instituciones (B10A, B13, B18, B21, B21A, B12, B37, B20, B20A), tolerancia (D1 a D4), golpes (JC10, JC13, JC15A), IT1 en porcentaje ni religión (Q3C, Q5A, Q5B).
- No se abrió el informe "Pulse of Democracy 2026" ni existe, por lo visto, un informe de país argentino 2023 o 2026. El PDF regional 2023 pesa 21 MB y no se leyó entero.

---

## 4. Acceso a los datos, formatos, licencia y diseño muestral para errores estándar

### Takeaway
Los **archivos por país y año son gratuitos** (Stata `.dta` y, desde 2021, también SPSS `.sav`, con DOI). El **archivo combinado de Argentina 2008 a 2019 y los archivos combinados regionales son pagos** (suscripción). Las condiciones de uso **prohíben redistribuir los archivos de datos** y piden citar a LAPOP Lab con el año del campo, la versión y el DOI. No hay una frase explícita sobre publicar agregados derivados en un sitio. Para errores estándar correctos: `svyset upm [pw=wt], strata(estratopri)` (rondas hasta 2019) o `strata(strata)` (2021 en adelante).

### Cited Findings
- Repositorio de LAPOP con Argentina 2008, 2010, 2012, 2014, 2017, 2019, 2021 y la "Combinación de series de tiempo Argentina 2008-2019" — [Repositorio de datos LAPOP](https://lapop.app.vanderbilt.edu/datasets/)
- Argentina 2019: "Barómetro de las Américas - Argentina, 2019, v1.0 (STATA)", DOI 10.15695/lapop/GBHH6752, archivo `arg_2019_cy_spa-eng_p_v1-0.dta` con enlace directo — [Argentina 2019 en el repositorio](https://lapop.app.vanderbilt.edu/datasets/download/arg_2019)
- Argentina 2021: v1.2 en Stata (`arg_2021_cy_spa-eng_p_v1-2.dta`) y SPSS en español (`arg_2021_cy_spa_p_v1-2.sav`), DOI 10.15695/lapop/FWAN2243 — [Argentina 2021 en el repositorio](https://lapop.app.vanderbilt.edu/datasets/download/arg_2021)
- Combinado Argentina 2008 a 2019: "AmericasBarometer - Argentina 2008-2019", v1-0, DOI 10.15695/lapop/OMNI3434, marcado **"Premium"** — [Combinado de Argentina](https://lapop.app.vanderbilt.edu/datasets/download/arg_ts)
- La página de acceso del CGD describe los datos como "free, unrestricted" y los archivos de descarga como "free, publicly available data files". Los **archivos combinados** son un beneficio de la suscripción anual (con soporte y el archivo completo), en [lapop.vueinnovations.com](https://lapop.vueinnovations.com/). Hay además un **Data Playground** sin código y un paquete de R `lapop` en CRAN — [CGD, Data Access](https://www.vanderbilt.edu/cgd/data-access/)
- Condiciones: los autores **no deben compartir archivos de datos, "incluso con revistas"**, porque "viola el acuerdo de uso de CGD/LAPOP Lab". En su lugar se da un enlace al sitio del CGD y el código para replicar. Con archivos de suscriptor se puede entregar un archivo de replicación de hasta 20 variables — [CGD, Data Access](https://www.vanderbilt.edu/cgd/data-access/)
- Cita pedida: autor LAPOP Lab, título "AmericasBarometer [país]", **año del campo, no de publicación**, versión (está en el nombre del archivo), DOI si existe, editor Center for Global Democracy, Nashville, TN, y la dirección vanderbilt.edu/lapop. Recomiendan anotar versión y forma de acceso en tablas y gráficos — [CGD, Data Access](https://www.vanderbilt.edu/cgd/data-access/)
- Ponderación: en las rondas cara a cara la muestra argentina es autoponderada y `wt` vale 1 en cada caso. `weight1500` reescala cada país a 1.500 para comparaciones entre países o años — [Argentina 2016/17](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_Tech_Info_2016_17_W_rev_021219.pdf); [Argentina 2023](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf)
- 2012 y 2014 dicen que hay que "activar" `WEIGHT1500` para resultados nacionales representativos, aunque la muestra es autoponderada — [Argentina 2014](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2014_ti_eng_p.pdf)
- 2021 **sí está ponderada**: hay que usar `wt`. Diferencias grandes entre lo relevado y lo ponderado: universitarios 1.473 contra 1.014, primaria 381 contra 639, NOA 287 contra 408, CABA 313 contra 248. El objetivo era que el efecto de ponderación quedara por debajo de 1,5 — [Argentina 2021](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf)
- Diseño para errores estándar: 2017 y 2019 indican `svyset upm [pw=wt], strata(estratopri)` para un país y un año, y `svyset upm [pw=weight1500], strata(strata)` para varios países o años. 2021 y 2023 indican `strata(strata)` también para un país y un año. Los archivos Stata ya vienen con `svyset` y hay que usar el prefijo `svy` — [Argentina 2016/17](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_Tech_Info_2016_17_W_rev_021219.pdf); [Argentina 2018/19](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_2018-19_Technical_Report_W_101019.pdf); [Argentina 2021](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf); [Argentina 2023](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf)
- 2026: `svyset upm [pw=wt], strata(strata)` para un país y un año, y `weight1500` para combinados. Efectos de diseño de Argentina 2026: ING4 1,09, IT1 1,21, M1 1,26 (en 2023: 1,17, 1,40 y 1,28) — [AmericasBarometer 2026 Technical Information](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf)
- 2026: el CGD publica los datos y un Data Playground actualizado, y los cuestionarios y la documentación técnica gratis. La página de la ronda enlaza también un acceso de suscriptores — [CGD, 2026 AmericasBarometer](https://www.vanderbilt.edu/cgd/resource/2026-americasbarometer/); [CGD, comunicado](https://www.vanderbilt.edu/cgd/press/new-americasbarometer-report-finds-modest-but-widespread-recovery-in-support-for-democracy-across-the-americas/)

### Inferences
- Para el sitio basta con los ocho archivos gratuitos por año (más el de 2026 si es gratuito): el combinado pago solo ahorra el trabajo de unirlos y armonizar variables.
- Publicar porcentajes y promedios calculados (no los microdatos) con la cita pedida parece compatible con las condiciones, que prohíben compartir los archivos de datos y no dicen nada sobre resultados agregados. **Es una inferencia**: antes de publicar conviene pedir confirmación por escrito a centerforglobaldemocracy@vanderbilt.edu. La tabla descargable del sitio tiene que tener solo agregados (año, región, ítem, valor, intervalo, n), nunca filas por encuestado.
- Usar `wt` en todas las rondas (vale 1 cuando es autoponderada y corrige 2021). Para unir años, `weight1500` iguala el peso de cada año. Para una serie solo de Argentina no hace falta igualarlos, pero si se usa, cada año pesa lo mismo.
- El nombre de la variable de estratos cambió: `estratopri` hasta 2019 y `strata` desde 2021. Al combinar años hay que armar una variable de región propia y armonizada (ver punto 5).

### Gaps
- No se verificó si la descarga gratuita pide registrarse: el repositorio muestra "Iniciar sesión", pero el enlace al `.dta` de 2019 y 2021 aparece sin la marca "Premium".
- No se pudieron ver las páginas de Argentina 2023 (el servidor dio error 500) ni la de 2026: no se confirmó que sean gratuitas ni sus formatos y DOI.
- No se encontró una licencia formal (tipo Creative Commons) ni una cláusula sobre publicar resultados derivados en sitios web.
- No se verificó si existe un "Grand Merge" con ese nombre en 2026. La página del CGD habla solo de "merged files" para suscriptores.

---

## 5. Desagregación subnacional: variables, estratos y qué se puede mostrar

### Takeaway
El diseño argentino está estratificado por **regiones**, no por provincia. Lo defendible es mostrar **seis regiones armonizadas (Metropolitana, Pampeana, NOA, NEA, Cuyo y Patagonia) juntando varias rondas cara a cara**. Por ronda hay 72 casos en Patagonia y 108 en Cuyo: márgenes de alrededor de ±12 y ±9,5 puntos sin contar el efecto de diseño. **Las provincias no son defendibles**: la muestra nunca se diseñó para eso, en 2008 y 2010 faltaban 3 provincias y cada ronda tiene unos 50 a 84 municipios. 2021 (por teléfono) tiene otros estratos y LAPOP no analizó el lugar de residencia ese año.

### Cited Findings
- 2008 y 2010: estratos regionales "Área metropolitana y provincia de Buenos Aires, Centro, Noreste, Noroeste, Cuyo y Patagonia", subdivididos en urbano y rural. La muestra cubre **21 de las 24 provincias** — [Argentina 2008](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2008_ti_eng_p.pdf); [Argentina 2010](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2010_ti_eng_p.pdf)
- 2012: siete filas de estratos: Área Metropolitana de Buenos Aires 450, Pampeana 234, NEA 144, NOA 198, Cuyo 108, Patagonia 72 y Provincia de Buenos Aires 306 (total 1.512). Por tamaño de municipio: más de 100.000 habitantes 558, de 25.000 a 99.999 378, de 2.000 a 24.999 162 y menos de 2.000 414. Los municipios de más de 500.000 habitantes entran siempre (probabilidad 1) — [Argentina 2012](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2012_ti_eng_p.pdf)
- 2014: misma estructura, con Pampeana 288 y Provincia de Buenos Aires 252 — [Argentina 2014](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2014_ti_eng_p.pdf)
- 2017: el texto habla de "ocho regiones" y la tabla trae Gran Buenos Aires 331, Centro 290, NEA 144, NOA 200, Cuyo 108, Patagonia 72, Provincia de Buenos Aires 256 y Área Metropolitana 127 (total 1.528). Las muestras son representativas en el nivel del estrato. La nota dice que la estratificación permite analizar diferencias entre estratos con confianza, y que las unidades primarias son una parte chica del total y los intervalos por unidad primaria son anchos — [Argentina 2016/17](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_Tech_Info_2016_17_W_rev_021219.pdf)
- 2019: seis estratos, "representativa a nivel nacional y de las 6 regiones": Región Metropolitana (Capital Federal + GBA) 450, Pampeana (Centro + Provincia de Buenos Aires) 540, NEA 144, NOA 198, Patagonia 72, Cuyo 108. Las entrevistas se hicieron en "50 distritos" — [Argentina 2018/19](https://www.vanderbilt.edu/lapop/Argentina_AmericasBarometer_2018-19_Technical_Report_W_101019.pdf)
- 2023: los mismos seis estratos, con 457, 546, 148, 201, 74 y 114 entrevistas. "Representativa a nivel nacional y de las 6 regiones" — [Argentina 2023](https://www.vanderbilt.edu/lapop/argentina/ABARG2023-Technical-Report-v4.0-FINAL-eng-231117.pdf)
- 2021 (teléfono): siete estratos, sin ponderar y ponderados: Centro 550 y 569, NEA 260 y 287, NOA 287 y 408, Cuyo 193 y 213, Patagonia 167 y 145, GBA 1.232 y 1.131, Ciudad de Buenos Aires 313 y 248 — [Argentina 2021](https://www.vanderbilt.edu/lapop/argentina/ABARG2021-Technical-Report-v1.0-FINAL-eng-110921.pdf)
- LAPOP no analizó el lugar de residencia en sus Spotlights de 2021 "por los cambios en el modo de encuesta" — [Spotlight B47A](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Aminmadani-Rounds-ARG-B47A-eng-final.pdf)
- 2026: estratos "actualizados por completo", definidos por macrozonas o grandes regiones, solo región y urbano/rural (sin tamaño de municipio), 84 unidades primarias en Argentina y 2 segmentos por unidad primaria en países grandes — [AmericasBarometer 2026 Technical Information](https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/157/2026/09/AB2026-General-Technical-Report-v4.0-FINAL-260908.pdf)
- Desde 2012 LAPOP sumó casos en municipios chicos para hacer posible el análisis multinivel por municipio. La nota advierte que el mayor provecho vendrá de juntar rondas que repiten el diseño — [Argentina 2012](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2012_ti_eng_p.pdf). En 2014 se mantuvieron las mismas unidades (estratopri, municipios y segmentos censales) de 2012 — [Argentina 2014](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2014_ti_eng_p.pdf)

### Inferences
- Cuentas (margen al 95% para una proporción de 50% con muestreo aleatorio simple, 1,96 × raíz de 0,25/n, antes de multiplicar por la DEFT, que en Argentina anduvo entre 1,1 y 1,4):
  - Patagonia, una ronda (n = 72): ±11,5 puntos. Juntando 2017, 2019 y 2023 (n ≈ 218): ±6,6. Con 2012 a 2023 sin 2021 (5 rondas, n ≈ 362): ±5,2.
  - Cuyo, una ronda (n = 108): ±9,4. Tres rondas (n ≈ 330): ±5,4.
  - NEA (n ≈ 144): ±8,2 por ronda. NOA (n ≈ 198): ±7,0 por ronda.
  - Región Metropolitana (n ≈ 450) y Pampeana (n ≈ 540): ±4,6 y ±4,2 por ronda: se pueden mostrar año por año.
- Propuesta para el sitio: **seis regiones armonizadas** (Metropolitana = CABA + GBA, Pampeana = Centro + resto de la Provincia de Buenos Aires, NEA, NOA, Cuyo, Patagonia), que son las de 2019 y 2023. Las filas de 2012, 2014 y 2017 se agrupan así: "Área Metropolitana", "Gran Buenos Aires" y "Área Metropolitana" de 2017 van a Metropolitana, y "Pampeana", "Centro" y "Provincia de Buenos Aires" van a Pampeana. Esto es una inferencia y hay que comprobarlo con las etiquetas de `estratopri` en cada archivo. Para 2008 y 2010 el primer estrato junta "área metropolitana **y** provincia de Buenos Aires", así que la separación Metropolitana / Pampeana quizá no se pueda hacer en esos años.
- Mostrar regiones con varios años juntos (por ejemplo 2012 a 2023 sin 2021) y, año por año, solo el total del país y quizás Metropolitana contra el resto. No mostrar provincias: aunque los archivos tengan una variable de provincia, los casos por provincia no tienen diseño propio y en las provincias chicas son pocas decenas o ninguno.
- 2021 no se mezcla con las demás en los cortes por región (otro modo, otros estratos y CABA separada).

### Gaps
- **No se vio en ningún documento** el nombre ni el contenido de las variables `prov`, `municipio`, `ur` (urbano/rural), `tamano` o `estratopri` de los archivos argentinos. Que existan y cómo están codificadas hay que comprobarlo abriendo los `.dta`.
- No se encontró el reparto de casos por provincia de ninguna ronda.
- No se encontró la definición exacta de qué provincias forman "Centro/Pampeana" en el diseño de LAPOP (si Córdoba, Santa Fe, Entre Ríos y La Pampa) ni la composición de 2026.
- No se encontró el reparto por región de 2008, 2010 ni 2026.

---

## 6. Trabajos académicos que usan LAPOP para la Argentina

### Takeaway
Se verificaron dos referencias generales sobre legitimidad y apoyo a la democracia con datos de LAPOP. **Ninguna de las dos se confirmó como un trabajo sobre la Argentina en particular.** La producción con foco argentino que se encontró son los informes de país de Germán Lodola (UTDT) para 2010 y 2012 y los Spotlights de 2022. No se verificó literatura académica argentina sobre la crisis de 2001 ni sobre la etapa de Milei con estos datos.

### Cited Findings
- Booth, John A. y Mitchell A. Seligson (2009). *The Legitimacy Puzzle in Latin America: Political Support and Democracy in Eight Nations*. Cambridge University Press, 376 páginas. Usa las encuestas LAPOP de 2004 y se pregunta por qué los regímenes no caen cuando la legitimidad es baja (reseña de Ryan Carlin) — [Cambridge, reseña en Perspectives on Politics](https://www.cambridge.org/core/journals/perspectives-on-politics/article/legitimacy-puzzle-in-latin-america-political-support-and-democracy-in-eight-nations-by-booth-john-a-and-seligson-mitchell-a-new-york-cambridge-university-press-2009-376p-8399-cloth-2499-paper/A08074384692BED256EE970584988CF4); [ponencia asociada, Midwest 2009](https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/1209/2019/04/14113600/midwest-2009-LEGITIMACY-AND-PARTICIPATION-BOOTHSELIGSON.pdf)
- Carlin, Ryan E. y Matthew M. Singer (2011). "Support for Polyarchy in the Americas". *Comparative Political Studies* 44(11): 1500-1526. DOI 10.1177/0010414011407471 — según la lista de referencias de LAPOP: [LAPOP, referencias](https://www.vanderbilt.edu/lapop/references.php)
- Lodola, Germán. *Cultura política de la democracia en Argentina, 2010: consolidación democrática en las Américas en tiempos difíciles* (informe de país de LAPOP con la UTDT) — [informe 2010](https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/1209/2013/12/Argentina2010sm.pdf); autoría en [Argentina 2010 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2010_ti_eng_p.pdf)
- Lodola, Germán. *Cultura política de la democracia en Argentina y en las Américas, 2012: hacia la igualdad de oportunidades* (informe de país) — autoría en [Argentina 2012 Technical Information](https://lapop.app.vanderbilt.edu/datasets/resources/single/arg_2012_ti_eng_p.pdf); portada en la [lista archivada](https://web.archive.org/web/20250427074432/https://www.vanderbilt.edu/lapop/argentina.php)
- Aminmadani, Nikki y Alexandra Rounds (abril de 2022). "Spotlight on Trust in Elections in Argentina". LAPOP Lab — [PDF](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Aminmadani-Rounds-ARG-B47A-eng-final.pdf)
- Grujic, Mark y Abrianna Rhodes (abril de 2022). "Spotlight on Perceived Basic Rights Protection in Argentina". LAPOP Lab — [PDF](https://www.vanderbilt.edu/lapop/spotlights/Spotlight-Grujic-Rhodes-ARG-B3-eng-final.pdf)
- Un análisis vinculado a LAPOP sostiene que solo en Chile, Argentina y Uruguay el apoyo a la democracia va de la mano del apoyo a normas liberales (libertades civiles, división de poderes, protección de minorías) — [Americas Quarterly](https://americasquarterly.org/article/support-for-democracy-but-also-strongmen-is-rising-in-latin-america/). No se abrió el artículo completo ni se identificó el trabajo académico de base.
- La serie de LAPOP "Insights" no tiene, según lo encontrado, un número dedicado a la Argentina. El número enlazado desde la página argentina (I0842, sobre la normalización de la protesta) es regional — [Insights Series](https://vanderbilt.edu/lapop/insights)

- Trabajos con foco argentino que aparecieron en una búsqueda final. **Se tomaron del resumen del buscador, no se abrieron**: verificar autor, año y cifras antes de citarlos.
  - González, Lucas: capítulo sobre la Argentina en el libro del CAPII-UCA *Crisis y desencanto con la democracia en América Latina* (2021), con la ronda 2018/19 de LAPOP. Según el resumen, el apoyo a la democracia fue de 58% en esa ronda — [Repositorio UCA](https://repositorio.uca.edu.ar/handle/123456789/17077?locale=en); [PDF](https://repositorio.uca.edu.ar/bitstream/123456789/17077/1/argentina-lucas-gonzalez.pdf)
  - Vidal y Casalecchi (2018): comparan la legitimidad democrática de Brasil y la Argentina con el Barómetro de las Américas de 2008 a 2016, en *Teoria & Pesquisa* — [PDF](https://teoriaepesquisa.ufscar.br/index.php/tp/article/download/665/404/1227)
  - Artículo sobre legitimidad democrática en la Argentina (apoyo difuso relativamente alto y apoyo específico al sistema político muy bajo), en *Psykhe* (2024) — [Redalyc](https://www.redalyc.org/journal/7746/774683424006/774683424006.pdf)
  - Validación de una escala de confianza institucional con datos de LAPOP de la Argentina (N = 1.512), en la *Revista de Psicología* de la UNLP — [PDF](https://revistas.unlp.edu.ar/revpsi/article/download/19168/19436)
  - Un registro del CONICET apareció en la misma búsqueda, sin título visible — [RI CONICET](https://ri.conicet.gov.ar/handle/11336/253514)

### Inferences
- *The Legitimacy Puzzle* trabaja con ocho naciones de la ronda 2004. Según el repositorio, la Argentina no tiene datos públicos antes de 2008, así que **muy probablemente la Argentina no esté entre las ocho**. No se verificó la lista de países: no citarlo como trabajo sobre la Argentina. Sirve como marco de la medición de legitimidad (B1 a B6).
- Para la parte editorial del sitio, los informes de Lodola son la fuente argentina primaria de interpretación para 2010 y 2012.

### Gaps
- No se verificaron trabajos con datos LAPOP sobre la Argentina después de 2001, ni sobre las actitudes en la etapa de Milei (2023 a 2026).
- No se encontraron informes de país argentinos de 2008, 2014, 2017, 2019, 2021, 2023 ni 2026.
- No se verificaron obras colectivas de Carlin, Singer y Zechmeister ni artículos en revistas argentinas (POSTData, Revista SAAP, Desarrollo Económico) que usen el Barómetro de las Américas. Quedan para una búsqueda en Google Scholar.
