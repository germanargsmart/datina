# Investigación: ¿Somos más pobres que el resto de América Latina?

**Estado:** investigación previa del 27 de diciembre de 2026. Ese día el autor eligió el enfoque B con datos de 2026. El guion está en `pobreza-voz.md`: lo escribe `scripts/guion-voz-pobreza.mjs` con los datos, y reemplaza a los borradores de este documento. El autor escribió la segunda versión, con sus bloques.

## La respuesta

**Depende de con qué línea se mida.** Las dos mediciones que sirven para comparar países dan respuestas opuestas sobre los mismos 16 países:

| Último dato de cada país (2025 en la Argentina) | Línea | Argentina | Región | Puesto de la Argentina entre 16 |
|---|---|---|---|---|
| Banco Mundial | La misma para todos: 8,30 dólares por persona por día, a paridad de poder adquisitivo de 2021 | 11,2% | 24,0% | Cuarta menos pobre |
| CEPAL | Una por país: lo que cuesta cubrir lo básico en cada uno | 26,1% | 24,4% | Quinta más pobre |

**Coinciden en el recorrido:** desde 2017 la pobreza bajó en la región y subió en la Argentina.

| | Argentina 2017 | Argentina 2025 | Región 2017 | Región 2025 |
|---|---|---|---|---|
| Banco Mundial | 9,8% | 11,2% | 32,6% | 24,0% |
| CEPAL | 18,8% | 26,1% | 29,9% | 24,4% |

2017 es el año más bajo de la Argentina en las dos series, así que exagera la suba. Desde 2016 la CEPAL también da una suba (21,8% a 26,1%). El Banco Mundial da 11,5% en 2016 y 11,2% en 2025, casi igual, pero de dos publicaciones distintas. Lo que se sostiene con cualquier año de partida es **"la región mejoró y la Argentina no"**.

## Qué no se puede decir

- **"Somos más pobres que la región"**, a secas. Con la línea común es falso, y con la de la CEPAL la diferencia es de 1,7 puntos.
- **"El INDEC da 32,3% y Chile 17,3%, así que tenemos casi el doble de pobreza."** Son canastas distintas.
- **"La pobreza real es 11,2%"**, o que el INDEC exagera. 8,30 dólares es una línea para comparar países, no lo que cuesta vivir acá. Es el uso político más probable del dato.
- **Por qué pasó.** Estos datos no lo explican.

## La canasta argentina

Es pobre quien vive en un hogar cuyos ingresos no alcanzan la **canasta básica total** (CBT). Es indigente si no alcanzan la **alimentaria** (CBA).

- **Cuánto vale (octubre de 2026, Gran Buenos Aires):** para un hogar de cuatro personas, 761.261 pesos la alimentaria y 1.690.000 la total. Para un adulto, 246.363 y 546.926. Fuente: `sitio/datos/canasta_mensual.csv`.
- **Comida, por adulto y por mes (Gran Buenos Aires):** 6,75 kg de pan, 6,6 kg de carnes, 9,3 litros de leche, 6,5 kg de papa, 1,2 kg de arroz, 1,7 kg de fideos y 600 g de huevos, entre otros. Cubre 2.750 kilocalorías por día.
- **Lo demás:** ropa, vivienda, transporte y comunicaciones, salud, educación, esparcimiento y otros. No se suma producto por producto: se multiplica la alimentaria por un coeficiente (el inverso del de Engel). En octubre de 2026 era 2,22.
- **De cuándo es:** los alimentos salen de la encuesta de gastos de 1996/97, controlada con la de 2004/05, y lo demás, de la de 2004/05. Los precios sí se actualizan todos los meses.
- **La discusión:** hay una encuesta más nueva, de 2017/18, sin usar. Con ella, el CEDLAS (Universidad Nacional de La Plata) estima entre 4,9 y 8,1 puntos más de pobreza que la oficial, según el semestre.

## En qué se diferencia de las otras

| | Encuesta de gastos | Hogares que se toman de modelo | Energía por día |
|---|---|---|---|
| INDEC | 1996/97 y 2004/05 | Del 29% al 48% de la escala de ingresos (2004/05) | 2.750 kcal por adulto equivalente |
| CEPAL, para la Argentina | 2012/13 | Los elige con un método común a todos los países | 2.130 kcal por persona |
| Chile (desde 2024) | 2021/22 | El 20% de menores ingresos | 2.000 kcal por persona |
| Uruguay (desde 2025) | 2017 | Del 6% al 25% de la escala | Sin revisar |

Las kilocalorías no se comparan entre sí: un adulto equivalente no es una persona promedio. El INDEC toma de modelo hogares de un tramo más alto que Chile y Uruguay, y eso empuja la línea hacia arriba.

**Los mejores ejemplos de cuánto pesa la canasta** (la misma gente y el mismo año):

- **Chile, 2022:** 6,5% con la canasta vieja y 20,5% con la nueva.
- **Uruguay, 2024:** 8,3% con la vieja y 17,3% con la nueva.

**Brasil** no tiene línea oficial de pobreza, según el IBGE. **México** no mide solo ingresos: suma carencias como salud, educación y vivienda.

## Con la línea argentina, ¿cuántos pobres tendrían los demás?

Cálculo propio con la herramienta del Banco Mundial (PIP), para 2024. La línea que da el 38,1% del INDEC (segundo semestre de 2024) equivale a unos **15 dólares por día**, casi el doble de 8,30. Aplicada a los 16 países (El Salvador y Guatemala, dato de 2023):

| País | Con la línea argentina | País | Con la línea argentina |
|---|---|---|---|
| Uruguay | 21,2% | Paraguay | 50,3% |
| Chile | 22,3% | México | 52,8% |
| Costa Rica | 34,9% | Ecuador | 60,0% |
| **Argentina** | **38,1%** | Colombia | 61,8% |
| Panamá | 41,3% | El Salvador | 62,9% |
| República Dominicana | 41,3% | Perú | 69,6% |
| Bolivia | 43,6% | Guatemala | 75,2% |
| Brasil | 44,6% | Honduras | 75,5% |

Es el dato más original de la investigación, y el que más cuidado pide: no lo publica ningún organismo. Si entra, el video dice que es un cálculo de Datina. Es la base del enfoque B, más abajo.

## Todos los países

Pobreza en porcentaje de personas, último dato de cada país. CEPAL: Chile y México, 2024. Guatemala, 2023. El resto, 2025.

| País | Banco Mundial | CEPAL |
|---|---|---|
| Chile | 4,5 | 6,5 |
| Uruguay | 5,9 | 3,8 |
| Costa Rica | 9,7 | 10,1 |
| **Argentina** | **11,2** | **26,1** |
| República Dominicana | 14,0 | 13,6 |
| Panamá | 18,6 | 13,9 |
| Brasil | 19,5 | 13,7 |
| Paraguay | 20,5 | 12,8 |
| Bolivia | 20,9 | 34,9 |
| México | 21,4 | 22,5 |
| El Salvador | 24,0 | 22,6 |
| Ecuador | 30,1 | 23,6 |
| Colombia | 33,1 | 28,4 |
| Perú | 36,2 | 15,2 |
| Honduras | 43,4 | 49,7 |
| Guatemala | 47,3 | 54,5 |

La Argentina es el país donde la CEPAL más se aparta hacia arriba del Banco Mundial (14,9 puntos). El segundo es Bolivia (14,0).

## Advertencias

- **La Argentina se mide solo en ciudades** (31 aglomerados, cerca del 62% de la población) y los demás países, enteros. La pobreza rural suele ser más alta, así que la comparación puede favorecer a la Argentina.
- **El dato del INDEC es más nuevo:** 32,3% es del primer semestre de 2026. En el segundo de 2025 era 28,2%. El de los organismos es de 2025: en pantalla, cada cifra con su año.
- **De 2007 a 2015** el índice de precios oficial no sirve y el Banco Mundial usó estimaciones privadas. El video no debería arrancar antes de 2016.
- **El 11,2% es preliminar:** el Banco Mundial avisa que los microdatos de 2025 lo son.
- **Hay dos promedios regionales del Banco Mundial:** 24,7% en su base general y 25,4% en su informe regional, los dos para 2024. No mezclar.
- **Sin confirmar en la fuente original:** las cifras y el método de Uruguay (salen de la prensa, que cita al INE) y lo que dice el IBGE sobre la línea de Brasil (visto en un buscador). Hay que abrir los informes antes de grabar.

## Borrador de guion

Formato de los últimos videos: la pregunta, la respuesta, "Entonces:", la pregunta para los comentarios y el cierre. Unos 60 a 70 segundos.

1. ¿Somos más pobres que el resto de América Latina?
2. Depende de dónde pongas la línea.
3. El INDEC la pone en la canasta básica: 1.690.000 pesos por mes para una familia de cuatro.
4. Incluye comida, y también ropa, transporte, salud y vivienda.
5. En los 31 aglomerados urbanos que mide, 32,3% de las personas no llega.
6. Pero cada país arma su canasta, y esos porcentajes no se pueden comparar.
7. El Banco Mundial usa la misma línea para todos: 8,30 dólares por día, ajustados por lo que se compra en cada lugar.
8. Así, la Argentina tiene 11,2% de pobreza, y la región, 24%.
9. La CEPAL calcula cuánto cuesta lo básico en cada país.
10. Y ahí se da vuelta: 26,1% acá, 24,4% en la región.
11. ¿En qué coinciden? Desde 2017, la región mejoró. La Argentina, no.
12. Entonces: no somos los más pobres, pero la ventaja que teníamos se achicó.
13. ¿Dónde pondrías vos la línea?
14. Te leemos.
15. Estos y otros datos, encontralos en la página de datina.com.ar.

**Título para la ficha o la publicación:** "¿Hay más pobreza en la Argentina que en América Latina?" Es más neutro que "somos más pobres".

**Frase a cuidar:** la 12. Con el Banco Mundial la ventaja se achicó (de 22,8 puntos menos que la región a 12,8) y con la CEPAL se perdió (de 11,1 puntos menos a 1,7 más). "Se achicó" vale con las dos. "La perdimos", solo con la CEPAL.

**La imagen:** una fila de personas de papel, ordenadas por ingreso, y una línea horizontal que sube y baja sobre ellas. La gente no cambia, cambia la línea, y con ella cuántos quedan abajo. Es una sola metáfora y no repite la regla de medir del video del sueldo docente.

## Otros enfoques

Pedido del autor del 27 de diciembre de 2026: probar otros enfoques, "tipo PPP". PPP es la paridad de poder adquisitivo (PPA): dólares ajustados por lo que se compra con ellos en cada país. El borrador de arriba queda como enfoque A. Estos son otros tres, con los datos ya buscados.

### B. La canasta argentina, en todos los países (recomendado)

**Pregunta:** ¿Cuánta pobreza tendrían los demás países con la línea argentina?

En vez de traer la línea de afuera, se lleva la nuestra. Reúne la canasta y la PPA, y se entiende sin explicar tres métodos. 
**El año: 2026** (pedido del autor del 27 de diciembre de 2026). De este año, lo único medido es el dato del INDEC. Para los demás hay una estimación del Banco Mundial, que lleva la última encuesta de cada país a 2026 según el crecimiento de la economía.

| 2026 | Con la línea argentina | 2026 | Con la línea argentina |
|---|---|---|---|
| Uruguay | 19,6% | Paraguay | 46,8% |
| Chile | 20,6% | México | 52,5% |
| Costa Rica | 27,7% | Ecuador | 55,9% |
| **Argentina (INDEC, primer semestre)** | **32,3%** | El Salvador | 59,1% |
| Panamá | 39,0% | Colombia | 60,6% |
| República Dominicana | 39,0% | Perú | 67,7% |
| Brasil | 43,1% | Guatemala | 71,8% |
| Bolivia | 46,6% | Honduras | 74,4% |

- **Resultado (2026):** la Argentina es la cuarta con menos pobreza de 16, igual que en 2024, el último año con encuestas de casi todos. En 2017, con la misma línea de 15 dólares, era la segunda: 27,8%, detrás de Uruguay (19,6%) y delante de Chile (34,4%).
- **El puesto no depende de la estimación:** es cuarta con el dato del INDEC (32,3%), con la estimación del Banco Mundial para la Argentina (35,2%) y con cualquier línea probada entre 14 y 17 dólares.
- **Los porcentajes sí dependen.** La estimación no ve los cambios de cada encuesta: para la Argentina de 2025, con la línea de 8,30, daba 14,2%, y con los datos de la encuesta dio 11,2%. Por eso, para la Argentina va el INDEC, y los demás se dicen redondeados y como estimación.
- **Control de la línea:** la que reproduce el dato del INDEC da 14,2 dólares en el segundo semestre de 2017, 15,5 en el de 2023 y 15,0 en el de 2024. Es estable.
- **Límites:** es un cálculo de Datina. El INDEC mide por adulto equivalente y el Banco Mundial por persona, así que 15 dólares es una equivalencia y no el precio de la canasta. El dato del INDEC es de un semestre y los demás, del año entero.

1. ¿Cuánta pobreza tendrían los demás países con la línea argentina?
2. Acá, una familia es pobre si no llega a la canasta básica: comida, y también ropa, transporte, salud y vivienda.
3. Cada país arma la suya, y por eso los porcentajes oficiales no se comparan.
4. Hicimos la cuenta: llevamos la línea argentina a los demás.
5. Son unos 15 dólares por persona por día, ajustados por lo que se compra en cada lugar.
6. En el primer semestre de 2026, la pobreza argentina fue de 32,3%.
7. Con una línea equivalente, Brasil tendría cerca de 43%, y Perú, 68%.
8. Pero Chile y Uruguay, alrededor de 20%.
9. Son estimaciones para 2026: las encuestas de este año todavía no salieron.
10. De 16 países, somos el cuarto con menos pobreza. En 2017 éramos el segundo.
11. Entonces: no somos los más pobres, pero nos pasaron.
12. ¿Qué no puede faltar en una canasta básica?
13. Te leemos.
14. Estos y otros datos, encontralos en la página de datina.com.ar.

**La imagen:** una sola canasta de papel que viaja de país en país. En cada uno, las personas que no la alcanzan quedan abajo.

**Frase a cuidar:** la 11. En 2017 faltan México y Guatemala, que en los años cercanos están muy por encima. Los que pasaron a la Argentina son Chile y Costa Rica.

### C. La persona del medio

**Pregunta:** ¿Con cuánto vive la persona del medio en cada país?

No usa ninguna línea de pobreza. Se ordena a la población por ingreso y se mira a la del medio (la mediana), en dólares por día a PPA de 2021. Es el más sólido: sale directo de la base del Banco Mundial.

| Dólares PPA por persona por día | 2017 | 2024 | Cambio |
|---|---|---|---|
| Uruguay | 27,9 | 26,8 | -3,9% |
| Chile | 19,5 | 24,6 | +26,2% |
| Costa Rica | 18,2 | 20,9 | +14,8% |
| **Argentina** | **24,0** | **19,1** | **-20,4%** |
| Panamá | 18,5 | 18,6 | +0,5% |
| Brasil | 13,9 | 16,9 | +21,6% |

- **Resultado:** la Argentina pasó del segundo lugar al cuarto entre 16. De los 13 países con dato en los dos años, es la que más bajó.
- **En 2026** solo hay estimación: 20,4 dólares en la Argentina, 28,0 en Uruguay, 25,5 en Chile, 24,1 en Costa Rica y 17,5 en Brasil. También es la cuarta, pero acá no hay un dato medido de la Argentina para apoyarse. Conviene quedarse en 2024.
- **Límites:** 2017 está cerca del máximo de la serie. Desde 2016 (22,8) la baja es de 16%. Habla de ingresos y no de pobreza: el video tiene que decirlo.

1. ¿Con cuánto vive la persona del medio en cada país?
2. Poné a toda la población en fila, de la que menos gana a la que más.
3. En la Argentina, la del medio vive con 19 dólares por día.
4. No son dólares del banco: están ajustados por lo que se compra en cada país.
5. En Brasil son 17. En Chile, 25. En Uruguay, 27.
6. De 16 países, es el cuarto ingreso más alto.
7. Pero en 2017 era el segundo, con 24 dólares.
8. Desde entonces, acá bajó 20%. En Chile subió 26%, y en Brasil, 22%.
9. Entonces: estamos arriba de la mitad de la tabla, y somos los que más bajamos.
10. ¿Con cuánto por día se vive bien en tu ciudad?
11. Te leemos.
12. Estos y otros datos, encontralos en la página de datina.com.ar.

**La imagen:** la fila de personas de papel, y una sola en naranja: la del medio.

**Frase a cuidar:** la 9. "Los que más bajamos" vale entre los 13 países con dato en 2017 y 2024, y en pantalla va escrito.

### D. Lo que falta, más allá del ingreso

**Pregunta:** ¿Qué les falta a los hogares, además de ingresos?

El índice de pobreza multidimensional de la CEPAL no mira el ingreso. Suma carencias de vivienda, salud, educación y empleo, y cuenta a quien junta al menos un tercio. Acá sí se comparan solo ciudades con ciudades, porque la CEPAL publica el dato urbano de todos.

| Población urbana | 2008 | 2022 | 2025 |
|---|---|---|---|
| Argentina | 30,8% | 10,6% | 12,8% |
| Brasil | 24,5% | sin dato | 3,8% |
| Uruguay | 17,5% | 5,4% | 3,9% |
| América Latina (promedio ponderado) | 35,3% | 15,8% | 12,3% |

- **Resultado:** la Argentina bajó mucho desde 2008, pero desde 2022 subió mientras la región bajaba, y hoy está a la par.
- **Lo que más pesa en la Argentina (2025):** la calidad del empleo (19,1% del índice), el hacinamiento (16,9%), la inserción laboral (15,2%) y la falta de seguro de salud (15,0%).
- **En 2026** no hay dato: la CEPAL llega a 2025.
- **Límites:** no usa PPA ni habla de la canasta, y pide explicar un índice. Sirve más como segundo video.

### Descartados

- **La dieta saludable de la FAO.** Parecía la mejor canasta en PPA: cuesta 4,49 dólares por día acá y 4,76 en la región (2025), y no la puede pagar 14,5% de la Argentina, contra 25,6%. Pero al costo de la comida le suma otros gastos según el grupo de ingreso del país, y por eso a Chile le da 36,8%. No es la misma línea para todos.
- **La pobreza multidimensional del Banco Mundial.** Da 1% en la Argentina (2024): el piso es tan bajo que no distingue.
- **El producto por habitante en PPA.** Es un promedio de la economía y no dice cómo vive la gente.

## Qué falta decidir

1. **El enfoque.** Resuelto: el B, la canasta argentina en todos los países, con 2026.
2. **De dónde salen las cifras de la región.** El sitio no las tiene, y dos reglas lo limitan: el Banco Mundial se usa solo para comparar con la OCDE, y no se duplica Argendata, que tiene una sección de pobreza (falta revisar qué compara). Recomiendo una ficha en Pobreza y hogares con las dos líneas lado a lado, porque el video cierra mandando a la gente al sitio. La otra opción es guardarlas solo para el video, en `datos-fuente/`.

## Fuentes

- Banco Mundial, [Tendencias recientes de pobreza y desigualdad en América Latina y el Caribe](https://worldbank.github.io/LACST-FY27/poverty-update/es/) (2017 y 2025), [Poverty and Inequality Platform](https://pip.worldbank.org/) (versión del 22 de septiembre de 2026), [Argentina: Poverty & Equity Brief](https://documents1.worldbank.org/curated/en/099329104212518903/pdf/IDU-fb10b282-%09e2a0-497c-b3f9-bbaa6b56f7cc.pdf) (octubre de 2026) e [indicador SI.POV.UMIC](https://datos.bancomundial.org/indicator/SI.POV.UMIC?locations=AR).
- Enfoques B y C: [Poverty and Inequality Platform](https://pip.worldbank.org/), consultas por país con la línea de 15 dólares y la mediana, solo encuestas de ingreso. Las de 2025 y 2026 son las que la base marca como extrapolación (versión del 22 de septiembre de 2026).
- Enfoque D: CEPAL, CEPALSTAT, indicadores 5595 y 5554 (actualizados el 14 de diciembre de 2026), e [Índice de pobreza multidimensional para América Latina](https://repositorio.cepal.org/server/api/core/bitstreams/cb327d69-bacb-4ee0-98b3-ca647a88440b/content) (2025).
- FAO, [Cost and Affordability of a Healthy Diet](https://www.fao.org/faostat/en/#data/CAHD) (versión de diciembre de 2026) y [su método](https://openknowledge.fao.org/server/api/core/bitstreams/39dbc6d1-58eb-4aac-bd8a-47a8a2c07c67/content/state-food-security-and-nutrition-2024/cost-affordability-healthy-diet.html).
- CEPAL, CEPALSTAT, indicador 3328 (actualizado el 10 de diciembre de 2026), [Panorama Social 2026](https://repositorio.cepal.org/server/api/core/bitstreams/478e062f-c7a8-4aef-9f6d-c3d788a0476f/content), gráfico I.5, y [Medición de la pobreza por ingresos](https://repositorio.cepal.org/server/api/core/bitstreams/60b5f962-5ec5-4b6c-b36a-e0545ce6c2f4/content) (2018).
- INDEC, [Metodología 22](https://www.indec.gob.ar/ftp/cuadros/sociedad/EPH_metodologia_22_pobreza.pdf) (2016), y las tablas `canasta_mensual.csv` y `pobreza_serie.csv` de Datina.
- CEDLAS, Albina, Gasparini y Tornarolli, [Documento de Trabajo 370](https://www.cedlas.econo.unlp.edu.ar/wp/wp-content/uploads/doc_cedlas370.pdf?dl=0) (abril de 2026).
- Gasparini, [El desafío de la pobreza](https://revistas.unlp.edu.ar/econo/article/download/18519/18507/83941), Revista Econo 29: con otra línea comparable llega a lo mismo, "el resto en promedio avanza y nosotros retrocedemos".
- Chile, Ministerio de Desarrollo Social y CEPAL, [metodología 2024](https://observatorio.ministeriodesarrollosocial.gob.cl/storage/docs/casen/2024/Medicion_de_pobreza_por_ingresos_en_Chile_metodologia_2024_Casen_2024_CEPAL.pdf) y [resultados de Casen 2024](https://www.gob.cl/noticias/resultados-casen-2024-disminuye-pobreza-chile/).
- Uruguay, [Montevideo Portal](https://www.montevideo.com.uy/Noticias/La-pobreza-en-2025-alcanzo-el-16-6-de-las-personas-los-datos-que-presento-el-INE-uc959636) y [El Observador](https://www.elobservador.com.uy/uno-cada-tres-ninos-es-pobre-uruguay-segun-nueva-metodologia-adoptada-el-ine-n5998686), que citan al INE.
- Brasil, IBGE, [Síntese de Indicadores Sociais 2026](https://biblioteca.ibge.gov.br/visualizacao/livros/liv102368.pdf).

## Enfoque de los 50 años (27 de diciembre de 2026)

Pedido del autor, después de ver el video de la región: "me enfocaría en cuántas personas metió Argentina en la pobreza en los últimos 50 años también, o algo así hasta 2023 quizás, si no queda demasiado político con los últimos dos años". Es investigación: falta que el autor elija.

**Qué hay.** No existe una serie oficial tan larga, ni un empalme del INDEC. Existe desde noviembre de 2026 una serie de 1974 a 2025 con la metodología actual del INDEC, solo del Gran Buenos Aires, de Leopoldo Tornarolli (CEDLAS), en el libro "Pobreza, la grieta que importa" (editor: Andrés Schipani). La serie completa está en el libro. En la prensa están estos años, casi siempre de octubre:

| Año | Pobreza, Gran Buenos Aires, % de las personas |
|---|---|
| 1974 | alrededor de 11 |
| 1980 | 17,3 |
| 1983 | cerca de 40 |
| 1986 | 26,2 |
| 1989 | 59 |
| 1993 | 24 |
| 2001 | 44,5 |
| 2002 | 63,7 |
| 2011 | 25,2 |
| 2017 | 24,5 |

Desde 1992, Argendata publica la serie del CEDLAS para 10 aglomerados y, desde 2016, para los 31.

**Cálculo propio y auditoría (27 de diciembre de 2026).** El INDEC publica las bases originales de la encuesta de octubre de 1974, con los ingresos y las edades de cada hogar (3.878 hogares). `video/scripts/pobreza-1974.py` las baja y recalcula la pobreza con la canasta actual del INDEC llevada hacia atrás con el índice general de precios. Para saber si el método sirve, se hizo lo mismo en otros seis años con valor publicado:

| Octubre de | Cálculo propio | Tornarolli | Diferencia, en puntos |
|---|---|---|---|
| 1974 | 7,5 | 11,1 | -3,6 |
| 1980 | 15,1 | 17,3 | -2,2 |
| 1986 | 21,7 | 26,2 | -4,5 |
| 1993 | 29,9 | 24,0 | +5,9 |
| 1996 | 40,4 | 37,9 | +2,5 |
| 2001 | 47,2 | 44,5 | +2,7 |
| 2002 | 63,0 | 63,7 | -0,7 |

El recorrido es el mismo, el nivel de cada año no: difiere hasta 6 puntos. El 11% no se pudo reproducir. Con la misma cuenta haría falta una canasta 17% más cara. No se sabe de dónde sale la diferencia: el capítulo del libro no se leyó. Arakaki (2018), con una canasta que cambia con la época, da alrededor de 5,6% para 1974 (leído de su gráfico 4). El azar de la muestra explica poco (de 6,4% a 8,7%) y los hogares que no declararon ingresos (21%), casi nada si se parecen a los que sí. Los precios de 1974 estaban controlados: si los de verdad eran más altos que el índice, la pobreza también.

| Gran Buenos Aires | Arakaki | Cálculo propio | Tornarolli |
|---|---|---|---|
| Pobreza en octubre de 1974 | 5,6% | 7,5% | 11,1% |
| Personas pobres en 1974 (población de la encuesta: 9,19 millones) | 0,5 millones | 0,7 millones | 1,0 millón |
| Personas pobres en el primer semestre de 2026 (INDEC) | 5,2 millones | 5,2 millones | 5,2 millones |
| Diferencia | 4,7 millones | 4,5 millones | 4,2 millones |
| De esa diferencia, por la suba de la tasa y no de la población* | 4,3 millones | 4,0 millones | 3,4 millones |
| Cuántas veces la tasa de 1974 es la de hoy (32,1%) | 5,7 | 4,3 | 2,9 |

*Los pobres de hoy menos los que habría con la tasa de 1974 y la población de hoy.

**Lo que se puede decir.** En 1974 había, como mucho, alrededor de un millón de pobres en el Gran Buenos Aires. Hoy son unos 5 millones: alrededor de 4 millones más, como mínimo. La población no lo explica: más de 3 millones se deben a que la tasa es más alta. La tasa es, por lo menos, casi el triple.

**Lo que no se puede decir.**

- "11 de cada 100" en 1974 como un dato cerrado: va con "como mucho" o "según la estimación más alta".
- "Nunca volvió a bajar del 24%": depende del método. Arakaki da cerca de 17% a comienzos de los noventa. Con los datos del INDEC, desde 2016 el mínimo del Gran Buenos Aires es 25,5% (segundo semestre de 2017).
- El 59% de 1989: no se verificó, la base pública de ese año trae los ingresos en tramos. El de 2002 sí: 63% en las dos cuentas.
- El 51,4% de 2023: Infobae y El Cronista citan el mismo libro y dan 51,4% y 41,6%. El INDEC da 41,0% para el segundo semestre. No se usa el 51,4%.
- "Todo el país": la encuesta de 1974 es solo del Gran Buenos Aires.

**La población.** Los 9,19 millones de 1974 son la suma de la propia encuesta (3,26 de la Ciudad y 5,93 de los 19 partidos de entonces). Las de los censos de 1970 y 1980 dan 8,9 millones para esa fecha. El área de hoy suma zonas de siete partidos más, que en 1998 eran el 3,3% de la población. La de hoy está algo inflada: la encuesta suma 16,3 millones con proyecciones del Censo 2010, y el Censo 2022 contó 15,2 millones en la Ciudad, los 24 partidos y los otros siete enteros. Por eso, "unos 5 millones" y no "5,2".

**Límites.** No se puede pasar a todo el país: en 1974 la medición era solo del Gran Buenos Aires. El propio Tornarolli había dicho que es "prácticamente imposible" fijar un nivel de 1974 comparable con el actual, porque se consumían otras cosas. El 4% o 5% que se repite para 1974 usaba otra línea y sumaba a los ingresos ajustes que hoy no se hacen. Medido por carencias y no por ingresos, el país mejoró: los hogares con necesidades básicas insatisfechas pasaron de 22,3% en 1980 a 6,7% en 2022.

**El corte en 2023.** No se recomienda. Chequeado calificó de insostenible la frase presidencial de que la pobreza "se multiplicó por 10 entre 1974 y fines de 2023": un video con esas mismas dos fechas se leería como una respuesta o un apoyo a esa frase. Además, la regla del sitio es usar siempre el dato más reciente. La propuesta es llegar a 2026 y no nombrar gobiernos.

Fuentes: [Infobae, entrevista a Tornarolli](https://www.infobae.com/economia/2026/11/29/las-sorpresas-que-revela-la-medicion-de-la-pobreza-desde-los-anos-setenta/) (29 de noviembre de 2026), [Argendata, Pobreza](https://argendata.fund.ar/topico/pobreza/), [Arakaki, 2018](https://www.iade.org.ar/system/files/articulos/4arakaki.pdf), [Chequeado, 2025](https://chequeado.com/ultimas-noticias/javier-milei-en-la-apertura-de-sesiones-2025-somos-un-pais-en-donde-la-pobreza-se-multiplico-por-10-entre-1974-y-fines-de-2023/), [INDEC, primer semestre de 2026](https://www.indec.gob.ar/uploads/informesdeprensa/eph_pobreza_09_2670733F4C4D.pdf) [bases de la encuesta desde 1974](https://sitioanterior.indec.gob.ar/bases_EPH_puntual.asp), [diseño de las muestras, 1974 a 2003](https://www.indec.gob.ar/ftp/cuadros/sociedad/eph_muestras_74-03.pdf), [El Cronista](https://www.cronista.com/economia-politica/medio-siglo-de-pobreza-bajo-la-lupa-de-los-picos-a-la-nueva-arma-de-doble-filo-en-el-mercado-laboral/) e [INDEC, segundo semestre de 2023](https://www.indec.gob.ar/uploads/informesdeprensa/eph_pobreza_03_2442F61D046F.pdf).
