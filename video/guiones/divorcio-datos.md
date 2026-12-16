# Divorcio en la Argentina y en la región: los datos (22 de diciembre de 2026)

Investigación previa a un video, pedida por el autor: "primero los datos". No hay guion ni premisa aprobada. Las tablas están en `../datos/divorcio/`.

## Lo primero: no encontramos un total nacional
- La DEIS, que publica las estadísticas vitales del país, no difunde divorcios. El diagnóstico de UNFPA (2025) dice que la Argentina no presenta ninguna información sobre divorcios para 2010 a 2023 (página 12).
- La Argentina no figura en la tabla de divorcios de la ONU en las ediciones de 2022, 2023 y 2024.
- Lo que existe son registros de cada provincia, que cuentan cosas distintas. Por eso **no se puede decir "en la Argentina hay tantos divorcios"** ni ubicar al país en un ranking.
- No se abrieron los anuarios viejos del INDEC: es "no encontramos", no "nunca existió".

## Quién tiene el registro: los dos poderes
- **La Justicia lo dicta.** El divorcio se decreta judicialmente (Código Civil y Comercial, artículos 435 y 437). Hubo un proyecto de 2024 para hacerlo en el Registro Civil. Lo último que encontramos dice que no es ley, sin fuente oficial.
- **El Registro Civil lo anota** en el acta de matrimonio (ley 26.413, artículo 51).
- **No cuentan lo mismo.** La Justicia cuenta causas que entran, donde vive la pareja. El Registro cuenta anotaciones, que quedan en el acta de la boda (deducido de la ley) y pueden llegar años después. No sumar unas con otras.
- **Cuando hay cifra de los dos para el mismo año, a veces se parecen:** en Misiones, 1.907 causas y 1.855 anotaciones en 2024.

**Quién da el dato más nuevo** (detalle en `../datos/divorcio/divorcio_quien_registra.csv`)
| | Jurisdicciones |
|---|---|
| La Justicia (11) | Córdoba, Corrientes (solo un porcentaje), Chaco (mezclado con separaciones), Entre Ríos, Formosa, La Pampa, Misiones, Neuquén, Río Negro, Santa Fe y Santiago del Estero (Capital y La Banda) |
| El Ejecutivo (6) | Ciudad y provincia de Buenos Aires, con datos abiertos. Jujuy, La Rioja, Mendoza y Salta, por prensa o noticias oficiales |
| Los dos (2) | Catamarca y San Juan |
| No encontramos cifra provincial (5) | Chubut, San Luis, Santa Cruz, Tierra del Fuego y Tucumán |

**Las que tienen cifra de toda la provincia en 2025.** Son dos listas porque cuentan cosas distintas: no comparar una con la otra.

| Anotaciones en el Registro Civil | 2025 | Cada mil habitantes |
|---|---|---|
| Provincia de Buenos Aires | 23.621 | 1,35 |
| Ciudad de Buenos Aires | 5.351 | 1,74 |
| Mendoza (al 19 de diciembre) | 4.592 | 2,24 |

| Causas o trámites en la Justicia | 2025 | Cada mil habitantes |
|---|---|---|
| Córdoba | 5.632 | 1,42 |
| Misiones | 1.919 | 1,43 |
| Entre Ríos (puede quedar corta) | 1.713 | 1,17 |
| Neuquén (piso) | 1.355 | 1,93 |
| Río Negro | 1.277 | 1,62 |
| Formosa | 776 | 1,24 |
| La Pampa | 561 | 1,49 |
| Santa Fe | 8.679 | no usar, ver abajo |

- La Rioja informó 248 hasta el 22 de diciembre, sin decir qué cuenta. San Juan, 462, pero sus cifras se contradicen.
- **Bajan desde 2023** en Córdoba (de 6.681 a 5.632), Entre Ríos (de 2.447 a 1.713, con faltantes), La Pampa (de 636 a 561) y Misiones (de 2.170 a 1.919).
- **Santa Fe 2025 no se compara.** Los divorcios pasan de 6.656 a 8.679, 30% más, pero todas las causas de familia del cuadro suben casi lo mismo, 29% (de 58.457 a 75.205). Parece que cambió lo que se cuenta. Para Santa Fe, usar 2024: 6.656 causas.
- Todas las cifras, con su dirección y si se cotejaron: `../datos/divorcio/divorcios_por_provincia.csv`. Las de los tableros interactivos de Entre Ríos, La Pampa y San Juan las leyó un agente en pantalla y no se cotejaron.

## Separados y divorciados según la encuesta de hogares
INDEC, Encuesta Permanente de Hogares, 31 aglomerados urbanos, donde vive el 65% de la población del país. Personas de 14 años o más. La pregunta junta separados y divorciados. Mide el estado actual: quien se divorció y volvió a casarse o a convivir no figura.
- **2025, promedio de los cuatro trimestres: 1.800.000 personas, 7,6%.** Entre las mujeres, alrededor de 9%. Entre los varones, alrededor de 6%.
- **Casi no se movió:** 7,0% en el segundo trimestre de 2016 y 7,5% en el de 2026.
- **Lo que sí cambió es el matrimonio:** los casados bajaron de 30,9% a 24,9%. Los que conviven sin casarse pasaron de 20,0% a 22,9%.
- **Por edad, el máximo está entre los 50 y los 69 años:** unas 17 de cada 100 mujeres y entre 12 y 14 de cada 100 varones.
- **El cambio más grande está entre los 40 y los 49 años** (segundo trimestre de 2016 contra el de 2026): casados, de 46,9% a 31,6%. Conviven sin casarse, de 26,1% a 36,4%. Solteros, de 14,7% a 20,8%. Separados y divorciados, casi igual, de 11,1% a 10,2%.
- **Los casados bajan en los 31 aglomerados** (adultos, 2016 a 2018 contra 2025), y en 25 la baja supera el margen de error.
- **Los aglomerados con más:** Gran Mendoza (11,1%), Viedma-Carmen de Patagones (10,5%) y Rawson-Trelew (10,3%). **Los que menos:** Gran Catamarca (4,1%), Gran Resistencia (4,3%) y Formosa (4,7%). El margen de error, aproximado, va de 0,5 a 1,6 puntos: los de adelante están empatados entre sí, y los de atrás también.
- El segundo trimestre de 2020 se relevó en pandemia y no se compara.
- Tablas, en `../datos/divorcio/`: `eph_separados_aglomerados_2025.csv`, `eph_estado_conyugal_serie.csv`, `eph_estado_conyugal_edad.csv` y `eph_casados_aglomerados.csv`.

## Qué catálogos de datos abiertos se revisaron
- **Con divorcios:** la Ciudad (un registro por divorcio, de 2018 a 2025, y las tablas de IDECBA desde 1987) y la provincia de Buenos Aires (total por año, de 2020 a noviembre de 2026).
- **Sin nada de divorcios:** datos.gob.ar, la API de series de tiempo, Justicia, Salud, Interior, Mendoza, Entre Ríos, Chaco, Misiones y Tucumán. En Entre Ríos, Chaco y Misiones el dato está en el sitio de la Justicia, no en el catálogo.
- **El archivo diario de la Ciudad no da igual que la tabla oficial:** 5.647 filas en 2024 y 5.437 en 2025, contra 5.577 y 5.351 de IDECBA. Tiene 24 y 30 filas repetidas y algunas fechas de matrimonio imposibles. Para los totales, usar IDECBA.

## Lo que sí hay en la Argentina

**Ciudad de Buenos Aires** (inscriptos, IDECBA, serie de 1987 a 2025). Es la mejor serie.
| | 2000 | 2025 |
|---|---|---|
| Divorcios | 6.007 | 5.351 (11% menos) |
| Matrimonios | 16.766 | 9.549 (43% menos) |
| Divorcios cada 100 matrimonios del mismo año | 36 | 56 |
| Divorcios cada mil habitantes | 2,0 | 1,7 |

- **Lleva treinta años casi quieta:** 6.005 en 1995 y 5.351 en 2025, con un pico en 2017. Desde la ley solo dos años tuvieron menos que 2025: 2002 (5.348, tres menos) y 2020 (3.243, pandemia). El texto del informe 2068 da 5.351 como mínimo y no coincide con su propia tabla: no decir "el mínimo desde 2000".
- El máximo desde 2000 fue 2017 (8.217). El organismo lo asocia, como probable, al Código Civil de 2015.
- Con la ley de 1987 se anotaron 42.908 divorcios en tres años. **El récord es 1988: 18.112**, más del triple que en 2025. Se regularizaron separaciones viejas (informe 1383).
- **40% de los divorcios de 2025 fueron de matrimonios de 20 años o más.** De 0 a 4 años, 13%. En 2016 los de 20 años o más eran 34%, y en 2019, 43%: no sube todos los años.
- Las uniones civiles y convivenciales heterosexuales fueron 6.231 en 2025: hay 1,5 matrimonios por cada unión. En 2005 había 131.
- La edad media al primer matrimonio es 37,2 años en los varones y 35,6 en las mujeres, unos siete años más que en 2000.
- Más de siete de cada diez personas que se divorciaron tenían 40 años o más. Tenían 60 o más el 18,4% de los varones y el 12,1% de las mujeres.

**Provincia de Buenos Aires** (Registro de las Personas, datos abiertos)
| Año | Divorcios | Matrimonios | Cada 100 matrimonios | Cada mil habitantes |
|---|---|---|---|---|
| 2007 | 14.694 | 45.160 | 33 | |
| 2010 | 17.522 | 48.848 | 36 | |
| 2019 | 13.318 | 43.334 | 31 | |
| 2022 | 30.581 | 58.710 | 52 | 1,76 |
| 2023 | 25.323 | 54.331 | 47 | 1,45 |
| 2024 | 25.017 | 50.899 | 49 | 1,44 |
| 2025 | 23.621 | 45.970 | 51 | 1,35 |

**Acá la historia es la contraria.** De 2007 a 2019 hubo en promedio 14.512 divorcios por año, y nunca más de 17.522. En 2025 fueron 23.621: 63% más que ese promedio. Los matrimonios casi no cambiaron entre 2007 y 2025 (45.160 y 45.970). Desde el pico de 2022 los divorcios bajaron 23%, pero siguen muy por encima de antes de la pandemia.

Cuidado: la serie de 2007 a 2019 sale de prensa que cita al Registro (suma exacto el total que dio el organismo) y puede tener menos cobertura: salta mucho de un año a otro, y los matrimonios de 2018 están incompletos (21.346). Parte de la suba puede ser mejor registro o atraso de la pandemia. 2026 llega a noviembre (20.118) y no se compara.

## La región, cada mil habitantes
| Lugar | Año | Tasa | Origen |
|---|---|---|---|
| Costa Rica | 2024 | 2,5 | ONU |
| Brasil | 2024 | 2,0 | cálculo propio con datos del IBGE |
| Cuba | 2023 | 2,0 | ONU |
| Chile | 2023 | 1,9 | cálculo propio, Registro Civil por prensa |
| **Ciudad de Buenos Aires** | 2025 | **1,7** | IDECBA |
| Ecuador | 2024 | 1,4 | INEC, por prensa |
| **Provincia de Buenos Aires** | 2025 | **1,4** | cálculo propio |
| México | 2025 | 1,2 | cálculo propio con datos del INEGI |
| Panamá | 2023 | 0,7 | ONU |
| Guatemala | 2023 | 0,6 | ONU |
| Perú | 2023 | 0,5 | ONU |

Los años y lo que cuenta cada país no son iguales: sirve para ver el orden de magnitud, no un podio. La Ciudad es una ciudad puesta entre países. El INEGI publica para México 1,7, pero cada mil **adultos**: acá va sobre toda la población.

**Lo que se repite afuera**
- Brasil: 428.301 divorcios en 2024, 2,8% menos que en 2023. Duraban unos 16 años en 2010 y 13,8 en 2024.
- México: 155.254 en 2025, tercer año seguido de baja. Un tercio duró 21 años o más.

## Trampas
1. **"56 divorcios cada 100 matrimonios" no es "el 56% de los matrimonios termina en divorcio".** Compara los divorcios de un año con las bodas de ese mismo año, que son otras parejas. El informe de la Ciudad lo aclara. De ahí sale también "Chile, 59 de cada 100" y "el país con más divorcios de la región".
2. **Uruguay en la tabla de la ONU parece ser solo Montevideo.** Los 2.555 de 2020 coinciden con lo que muestra el buscador del cuadro del INE uruguayo de juicios iniciados en Montevideo, y UNFPA dice que Uruguay da datos solo de la capital. La tasa de 0,7 quedaría muy por debajo de la real. En todo el país se iniciaron 6.867 en 2024 (El País), que son demandas.
3. **Chile 2023 tiene dos cifras:** 38.093 (Emol, El Mostrador) y 40.524 (Diario Concepción).
4. **Quedan afuera** Colombia (solo notarías), Paraguay (de 1.000 a 7.300 según la fuente) y Uruguay.
5. Menos divorcios no quiere decir que se separen menos: quien convive sin casarse no figura al separarse.

## La ley
- 1954: la ley 14.394 permitió el divorcio (art. 31). Se suspendió en 1956 (decreto-ley 4070).
- 3 de junio de 1987: se sanciona la ley 23.515. Pedía tres años de matrimonio o de separación, salvo causales.
- 1 de agosto de 2015: el Código Civil y Comercial permite que lo pida uno solo, sin causa (art. 437).
- En la región, para confirmar con cada ley: Uruguay 1907, Brasil 1977, Paraguay 1991 y Chile 2004, el último de Sudamérica (NBC).

## Lo que puede sostener un video
No se sostiene "hay menos divorcios" ni "hay más divorcios" para el país. Caminos que sí:

1. **La General Paz.** Dos vecinas con historias opuestas: en la Ciudad los divorcios llevan treinta años casi quietos y se desplomaron los casamientos. En la provincia los casamientos están igual que en 2007 y subieron los divorcios. Las dos llegan al mismo lugar: más de 50 divorcios por cada 100 bodas del año. Es el más propio de Datina, y depende de confirmar la serie bonaerense vieja.
2. **Se divorcian los que llevan más tiempo.** Cuatro de cada diez divorcios de la Ciudad son de matrimonios de 20 años o más. Es la cifra más sólida y fácil de decir.
3. **El país que no cuenta sus divorcios.** Brasil y México los publican todos los años. La Argentina, no.
4. **Los separados son casi los mismos, los casados no.** Desde 2016 los separados y divorciados pasaron de 7,0% a 7,5%, y los casados cayeron de 30,9% a 24,9%. Es la de mayor alcance: 31 aglomerados, el 65% de la población.

## Falta
- Confirmar con el Registro de las Personas bonaerense la serie de 2007 a 2019 y su cobertura.
- Bajar los matrimonios de todo el país, que la DEIS sí publica.
- Pedir a la DEIS o al Renaper si tienen el total nacional.
- Confirmar Mendoza y Chile en su fuente original, y Ecuador en el boletín del INEC.
- Preguntar a la Corte de Santa Fe por el salto de 2025.
- Cotejar en pantalla los tableros de Entre Ríos, La Pampa y San Juan.
- Corrientes (memorias en imagen), San Luis, Santa Cruz, Tierra del Fuego, Chubut y Tucumán: pedir el dato al Registro Civil o a la Justicia.

## Fuentes
- Provincias: la dirección de cada cifra está en `../datos/divorcio/divorcios_por_provincia.csv`
- INDEC, bases de la EPH: https://www.indec.gob.ar/indec/web/Institucional-Indec-BasesDeDatos
- Ley 26.413: https://www.argentina.gob.ar/normativa/nacional/ley-26413-145345/texto
- IDECBA: https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2026/11/ir_2026_2068.pdf, https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2021/09/ir_2021_1590.pdf y https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2019/08/ir_2019_1383.pdf
- IDECBA, tablas: https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2024/12/DivMat.xlsx y https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2024/12/FA3_12.xlsx
- Provincia de Buenos Aires: https://catalogo.datos.gba.gob.ar/dataset/matrimonios y, de 2007 a 2019, https://www.lanacion.com.ar/sociedad/efecto-pandemia-en-2021-hubo-una-separacion-cada-21-minutos-en-provincia-de-buenos-aires-nid07062022/
- UNFPA: https://lac.unfpa.org/sites/default/files/pub-pdf/2025-10/Diagnostico%20RCEV%20de%20America%20Latina%20y%20El%20Caribe%20-%20HD.pdf
- ONU: https://unstats.un.org/unsd/demographic-social/products/dyb/
- INEGI: https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/ed/ED2025_RR.pdf
- IBGE: https://agenciagov.ebc.com.br/noticias/202512/numero-de-divorcios-cai-em-2024-apos-tres-anos-de-alta
- Chile: https://www.emol.com/noticias/Nacional/2024/05/07/1130103/divorcios-chile-cifras-evolucion-matrimonios.html
- Ecuador: https://www.metroecuador.com.ec/noticias/2025/06/04/ecuador-registro-25-555-divorcios-en-el-2024-la-separacion-de-parejas-es-una-tendencia-en-alza/
- Uruguay: https://gda.com/detalle-de-la-noticia/?article=5721030
- Mendoza: https://www.sitioandino.com.ar/sociedad/fuerte-caida-nacimientos-y-aumento-divorcios-mendoza-n5714186
- Santa Fe: https://www.lacapital.com.ar/la-ciudad/hasta-aca-llegamos-rosario-hay-un-divorcio-cada-cuatro-horas-n10165453.html
- Santa Fe, 2024 y ciudad: https://www.airedesantafe.com.ar/actualidad/santa-fe-2024-menos-nacimientos-menos-bodas-y-un-dato-curioso-los-divorcios-n604971 y https://www.ellitoral.com/area-metropolitana/ciudad-capital-santafe-mandato-nupcial-matrimonios-uniones-convivenciales-divorcios-vinculos-afectivoscambio-epoca_0_Kg5l1VCDPY.html
- Entre Ríos: https://www.unidiversidad.com.ar/menos-casamientos-mas-uniones-civiles-y-una-cantidad-estable-de-divorcios
- Ciudad, archivo diario: https://data.buenosaires.gob.ar/dataset/divorcios
- Río Negro: https://www.noticiasnqn.com.ar/noticias/2024/04/12/294781-cada-vez-mas-divorcios-en-rio-negro-el-ultimo-ano-hubo-1529-sentencias-para-ponerle-fin-al-matrimonio
- Río Negro, 2025: https://www.noticiasnqn.com.ar/noticias/2026/04/21/331680-aumentan-los-divorcios-en-rio-negro-en-2025-hubo-1277-tramites-en-la-justicia-de-familia
- Leyes: https://servicios.infoleg.gob.ar/infolegInternet/anexos/20000-24999/21776/norma.htm y https://servicios.infoleg.gob.ar/infolegInternet/anexos/235000-239999/235975/norma.htm

## Con quién viven los hijos de padres separados

INDEC, Encuesta Permanente de Hogares, 31 aglomerados urbanos, los cuatro trimestres de 2025. Cálculo propio (`video/datos/divorcio/eph_hijos.py`). Chicos de menos de 18 años que viven en un hogar cuyo jefe o jefa es su madre o su padre, separado o divorciado y sin pareja en la casa.

- **Con la madre, 86,2%** (margen de 2,5 puntos). Con el padre, 13,8%. Son unos 804.000 chicos en total.
- **Bajó un poco:** de 2016 a 2019, con los cuatro segundos trimestres juntos, era 89,5% (margen de 2). La baja es de 3,3 puntos, con un margen de 3,1. Comparar solo con 2016 (87,2%) engaña: fue el más bajo de esos cuatro años.
- **Sumando a los que contestan "soltero":** 87,5%, casi lo mismo.
- **Por edad:** 91,4% hasta los 5 años, 85,7% de 6 a 12 y 84,8% de 13 a 17.
- **Visto desde los adultos,** separados de 30 a 49 años: son jefas de un hogar con un hijo menor el 69,1% de las mujeres y el 24,3% de los varones.
- **Límites:** la encuesta anota a cada chico en una sola casa, así que no muestra cuántos reparten la semana. No entran los que viven en la casa de un abuelo ni los hijos de quien ya tiene otra pareja en la casa. Incluye separaciones de parejas que no estaban casadas.

## Lo que se probó y no se sostiene

- **"Hay más separadas porque los varones vuelven a formar pareja más rápido".** En 2025 había 17 mujeres separadas por cada 10 varones, pero al seguir a las mismas personas un año después (`eph_panel.py`), volvió a estar en pareja el 7,4% de ellos y el 6,1% de ellas, con márgenes de 1,7 y 1,1. No alcanza para afirmarlo.
- **La respuesta "separado" es inestable:** un año después, el 24% de los varones y el 19% de las mujeres que habían dicho separado contestan soltero. Hay que tenerlo en cuenta en cualquier guion que cuente separados.
