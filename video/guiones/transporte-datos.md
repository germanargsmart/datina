# Rutas y trenes en la Argentina: los datos (23 de diciembre de 2026)

Investigación previa a dos videos de transporte, pedida por el autor. No hay guion ni premisa aprobada. Las tablas están en `../datos/transporte/`.

## Lo primero
- **La Argentina tiene unos 621.000 km de rutas y caminos, y cerca del 14% está pavimentado.** Son 40.950 km nacionales, 198.791 provinciales y 381.440 de caminos rurales, que son una estimación (2023). Las calles de las ciudades van aparte.
- **El pavimento nacional pasó de 4.566 km en 1940 a 37.269 en 2023:** se multiplicó por ocho.
- **Las vías de tren llegaron a su máximo en 1952, con 43.968 km.** En 2025 la red de cargas tiene 15.799 km en explotación y 14.467 sin operación.
- **El cruce:** en 1960 había 4,5 km de vía por cada km de ruta nacional pavimentada. En la segunda mitad de los noventa se igualaron (29.327 km de pavimento en 1996 y 29.478 de vías en 1998). Ese final depende de una sola fuente para las vías, Benedetti.
- **La ruta más larga es la 40:** 5.194 km y 11 provincias. **El tren de pasajeros más largo de los que circulaban en noviembre de 2026 es Viedma-Bariloche:** unos 820 km.
- **Una ruta que crece y una vía que se cierra en los mismos años no prueban que una causó la otra.** Los datos muestran las dos cosas a la vez, nada más.

# RUTAS

## Cuántos kilómetros hay (2023)
| Red | Total | Pavimento | Qué es |
|---|---|---|---|
| Nacional | 40.950 | 37.269 (91%) | La que administra Vialidad Nacional |
| Provincial | 198.791 | 48.457 (24%) | Rutas primarias y secundarias de las provincias |
| Terciaria | 381.440 | sin dato, se toma como tierra | Caminos rurales, una estimación |
| **Total** | **621.181** | **85.726 (14%)** | Suma propia del pavimento |

- **La respuesta cambia según qué rutas se cuenten:** 91% pavimentado en las nacionales, 36% si se suman las provinciales (85.726 de 239.741 km) y 14% con los caminos rurales. El 14% depende de una estimación, y de tomar esos caminos como si fueran todos de tierra.
- El INDEC publica el mismo total, pero lo toma de la Cámara de la Construcción: no son dos fuentes que se confirman. Suma aparte 158.928 km de calles urbanas.
- **La red nacional por dentro:** 33.738 km de una calzada, 2.199 de autovía, 1.333 de autopista, 2.918 de ripio y 762 de tierra.
- **Autopistas y autovías nacionales:** 1.883 km en 2011, 2.774 en 2014 y 3.532 en 2023 (los dos primeros años, sin cotejar).
- El Consejo Profesional de Ingeniería Civil da otra cuenta para 2025: 40.492 km nacionales, 37.553 pavimentados.

## La evolución de la red nacional
| Año | Pavimento | Ripio | Tierra | Total |
|---|---|---|---|---|
| 1940 | 4.566 | 8.321 | 27.627 | 40.514 |
| 1950 | 7.322 | 7.401 | 45.921 | 60.643 |
| 1960 | 9.699 | 14.264 | 33.093 | 57.056 |
| 1970 | 20.778 | 8.773 | 16.622 | 46.173 |
| 1980 | 26.475 | 6.808 | 4.538 | 37.821 |
| 1990 | 28.309 | 6.196 | 3.238 | 37.743 |
| 1996 | 29.327 | 6.277 | 3.197 | 38.801 |
| 2023 | 37.269 | 2.918 | 762 | 40.950 |

De 1940 a 1996, CEPAL. 2023, Cámara de la Construcción con datos de Vialidad.
- **El salto fue en los sesenta:** el pavimento nacional pasó de 9.699 a 20.778 km, más del doble en diez años. Son unos 1.100 km por año. Entre 1996 y 2023 fueron unos 290 por año.
- **El total baja entre 1960 y 1980, pero no se perdieron rutas:** según la CEPAL, sobre todo pasaron a las provincias.
- **Con el pavimento provincial:** 60.900 km en 1989, 80.107 en 2014 y 85.726 en 2023. Las fuentes cambian de un año a otro.
- **Año por año desde 1936** (`rutas_nacionales_pavimento_anual_aprox.csv`): son valores leídos de la posición de los puntos de un gráfico. Se apartan de la CEPAL hasta unos 1.200 km. Sirven para dibujar la forma de la curva, no para decir una cifra.
- **Antes de 1940 no hay una serie de pavimento.** Lo que hay es "tránsito permanente", que no es lo mismo: 2.000 km en 1931 y 22.171 en 1943.

**Fechas:** en 1932 la ley 11.658 crea Vialidad Nacional. En 1936 y 1937 se pavimenta Buenos Aires-Rosario y se llega a Córdoba. En 1938 se inaugura la ruta 2 a Mar del Plata. En 1990 empiezan las concesiones con peaje, sobre unos 9.000 km.

## Cuántas rutas nacionales hay y por dónde pasan
- **98 rutas con número**, más 18 accesos y 20 variantes o tramos con letra (capa oficial de Vialidad, conteo propio, la capa no dice de qué fecha es). No encontramos un número oficial publicado.

| Ruta | Km medidos | Por dónde pasa |
|---|---|---|
| 40 | 5.092 (oficial: 5.194) | Santa Cruz, Chubut, Río Negro, Neuquén, Mendoza, San Juan, La Rioja, Catamarca, Tucumán, Salta y Jujuy |
| 3 | 3.044 | Buenos Aires, Río Negro, Chubut, Santa Cruz y Tierra del Fuego |
| 9 | 1.942 | Buenos Aires, Santa Fe, Córdoba, Santiago del Estero, Tucumán, Salta y Jujuy |
| 12 | 1.590 | Buenos Aires, Entre Ríos, Corrientes y Misiones |
| 34 | 1.460 | Santa Fe, Santiago del Estero, Tucumán, Salta y Jujuy |
| 7 | 1.231 | Buenos Aires, Santa Fe, Córdoba, San Luis y Mendoza |
| 14 | 1.109 | Entre Ríos, Corrientes y Misiones |
| 188 | 1.019 | Buenos Aires, La Pampa, San Luis y Mendoza |

Los km son una medición propia sobre el trazado de Vialidad, y las provincias salen de cruzarlo con el mapa del IGN. Para la 40, en un video va el número oficial. La capa trae además el último mojón de cada ruta, que suele dar entre 1% y 3% más (la 3, 3.079 km). La excepción es la 11: su último mojón dice 1.294 km y el trazado mide 983. No sabemos por qué, así que no usar el mojón como largo. Todas: `rutas_nacionales_largo.csv` y `rutas_nacionales_por_provincia.csv`.

- **La ruta 40** va de Cabo Vírgenes a La Quiaca. Todavía tiene tramos sin pavimentar, sobre todo en Jujuy y Salta. No hay un total oficial: el mapa del IGN da al menos 750 km y el sitio ruta0, que no es oficial, unos 1.100.
- **La más corta con número:** la 175, unos 3 km.
- **La más transitada:** la avenida General Paz, 264.600 vehículos por día en promedio en su tramo más cargado (2017). Le siguen los accesos Norte (228.044) y Oeste (175.036). En el otro extremo, hay tramos de la ruta 73, en La Rioja, con 10 por día.

## Por provincia
Tabla completa en `provincias.csv`, con nacionales, provinciales y vías.
- **Más km de pavimento, nacional y provincial (2023):** Buenos Aires 15.068, Córdoba 8.048, Santa Fe 6.416, Mendoza 4.723 y San Luis 4.349.
- **Más pavimento para su tamaño, cada mil km²:** Tucumán 74,7, Misiones 73,1, San Luis 56,7 y Formosa 52,3. **Menos:** Chubut 11,8, Santa Cruz 13,2, Río Negro 14,1 y Tierra del Fuego 14,2 (sin la Antártida ni las islas).
- Faltan los km de la Ciudad de Buenos Aires, que la fuente no separa.

## En qué estado están
- **2023-24: 47,5% bueno, 23,5% regular y 29% malo**, sobre los 19.171 km que se evaluaron, no sobre toda la red (La Nación, con datos de Vialidad).
- 2024-25: 42,4%, 25,7% y 31,8%, sobre el 49% de la red. Lo procesó un gremio de Vialidad y no se cotejó. No comparar con el anterior: cambia qué se evaluó.

## Quién las administra hoy
- Vialidad Nacional sigue existiendo. El decreto 461 de 2025 la disolvía y las dos cámaras del Congreso lo rechazaron (leído por un agente, no cotejado).
- Están en marcha nuevas concesiones con peaje sobre 9.342 km. En agosto de 2026 se adjudicó una etapa de más de 3.900 km.

# TRENES

## Cuántos kilómetros de vías hay
**No hay una sola respuesta, y no se suman entre sí:**
| Qué cuenta | Km | Fuente |
|---|---|---|
| Vías de carga en explotación | 15.799 (52%) | CNRT, 2025 |
| Vías de carga sin operación | 14.467 (48%) | CNRT, 2025 |
| Líneas del área metropolitana, en uso | 955 de 1.007 | CNRT, octubre de 2026 |
| Trazas del mapa del IGN | 21.108 activas, 12.652 abandonadas y 5.220 desmanteladas | IGN, medición propia |

- "Activa" para el IGN no es "en explotación" para la CNRT. Para un video, usar la CNRT.
- La CNRT aclara que no tiene información del estado de las vías sin operación.
- El mapa de Transporte, sin fecha, clasifica 30.979 km según su estado: 12.619 malo, 9.182 regular, 8.052 bueno y 1.127 muy bueno.
- Por operador: `vias_por_operador_2025.csv`. El Belgrano es el más largo, 7.562 km, con 4.233 en explotación.

## La evolución
| Año | Km de vías | Fuente |
|---|---|---|
| 1860 | 39 | Benedetti |
| 1880 | 2.516 | Benedetti |
| 1900 | 16.563 | Regalsky |
| 1914 | 33.586 | Regalsky |
| 1948 | 42.838 | Müller |
| **1952** | **43.968** | Müller, el máximo |
| 1960 | 43.923 | Müller |
| 1970 | 39.905 | Müller |
| 1980 | 34.011 | Müller |
| 1990 | 31.793 | Benedetti |
| 1998 | 29.478 | Benedetti |
| 2025 | 15.799 en explotación | CNRT, otra definición |

- **Año por año de 1948 a 1989** en `vias_serie.csv`. Entre 1915 y 1947 no encontramos una serie oficial.
- **Las dos fuentes no coinciden:** para 1970 Benedetti da 41.596 km y Müller 39.905. Para 1980, 35.659 y 34.011. La tabla pasa de una a otra entre 1980 y 1990, porque Müller termina en 1989, con 34.059. En un gráfico, no unirlas en una sola línea sin aclararlo.
- **Las dos grandes bajas:** de 43.923 km en 1964 a 39.905 en 1970, y de 39.779 en 1976 a 34.061 en 1983.
- **De 1952 a 2025 no es una resta limpia.** Las dos cifras cuentan cosas distintas. Se puede decir "hoy se usa para cargas alrededor de un tercio de lo que llegó a tener la red", no "se levantaron 28.000 km".
- **En el mundo:** en 1948, solo Estados Unidos, Rusia, la India, Canadá y Alemania tenían redes más grandes, según Müller. "La sexta" es una deducción.
- **No usar 47.000 ni 50.000 km**, que se repiten mucho: no encontramos quién los midió ni qué cuentan.

**Fechas:** 1857, primer tren, de unos 10 km. 1948, los ferrocarriles pasan al Estado. 1962, el Plan Larkin recomienda cerrar 10.441 km. 1991 a 1993, se concesionan las cargas. 1992, el decreto 1168 suprime los trenes interurbanos de pasajeros, salvo Constitución-Mar del Plata-Miramar, y deja que las provincias los sostengan. 2013, el Estado toma tres líneas de carga. 2026, licitación del Belgrano Cargas: 7.594 km, 16 provincias, 50 años. No encontramos la adjudicación.

## Por dónde pasan
Capa de la Secretaría de Transporte, sin fecha. La traza incluye tramos sin trenes.
| Línea | Provincias |
|---|---|
| Belgrano | Buenos Aires, Santa Fe, Córdoba, Santiago del Estero, Chaco, Formosa, Tucumán, Salta, Jujuy, Catamarca, La Rioja, San Juan y Mendoza |
| Mitre | Buenos Aires, Santa Fe, Córdoba, Santiago del Estero y Tucumán |
| Roca | Buenos Aires, La Pampa, Río Negro y Neuquén |
| San Martín | Buenos Aires, Santa Fe, Córdoba, San Luis, Mendoza y San Juan |
| Sarmiento | Buenos Aires y La Pampa, con puntas en Córdoba y San Luis |
| Urquiza | Buenos Aires, Entre Ríos, Corrientes y Misiones |

- **Más vías activas según el IGN:** Buenos Aires 6.723 km, Santa Fe 3.203 y Córdoba 3.072. Las tres juntas tienen el 62%.
- **Formosa no tiene ninguna vía activa en ese mapa:** 506 km figuran desmantelados.

## Pasajeros
- **Localidades que perdieron el tren:** con servicio de pasajeros había 719 en 1980 y 159 en 1998, 560 menos. Mide lugares sin servicio, no pueblos que desaparecieron.
- **Trenes del área metropolitana, boletos pagos:** 481 millones en 1999, el máximo desde 1993. 301,2 millones en 2025, 37% menos. De enero a noviembre de 2026 hubo 242,3 millones, 12,8% menos que un año antes. Quien no paga no figura.
- **Por línea, 2025, en millones de boletos:** Roca 111,7, Sarmiento 70,3, San Martín 31,4, Mitre 28,2, Belgrano Norte 27,2, Urquiza 17,6, Belgrano Sur 13,2 y Tren de la Costa 1,6.
- **Larga distancia:** 2,2 millones en 2022 y 1,26 millones en 2025, 43% menos.
- **Servicios de larga distancia con pasajeros en noviembre de 2026:** Constitución-Mar del Plata, Retiro-Rosario, Retiro-Junín, Once-Bragado, Viedma-Bariloche, Jacobacci-Bariloche y dos del Chaco. Retiro-Córdoba, Retiro-Tucumán y Villa María-Córdoba no tienen pasajeros desde octubre de 2025.
- **Regionales, ese mismo mes:** Salta, Chaco, Córdoba (Tren de las Sierras), Neuquén-Cipolletti y Posadas-Encarnación. Turísticos: Tren a las Nubes, Tren Solar de la Quebrada y La Trochita.
- **El más largo de los que circulaban ese mes:** Viedma-Bariloche, 817 km según la Bolsa de Comercio de Rosario y 820 medidos en el mapa.
- **El más alto:** el Tren a las Nubes llega a 4.220 metros, en el viaducto La Polvorilla.

## Cargas
- **21,3 millones de toneladas en 2025.** El máximo desde 1994 fue 2007, con 24,9 millones.
- De enero a noviembre de 2026, 20,6 millones, 4,4% más que un año antes.
- **En 1912 fueron unos 40 millones**, casi el doble que hoy, con una red parecida a la de 1914 (Regalsky, leído por un agente).

# EL CRUCE
| Año | Rutas nacionales pavimentadas | Vías de tren |
|---|---|---|
| 1950 | 7.322 | 42.865 |
| 1960 | 9.699 | 43.923 |
| 1970 | 20.778 | 39.905 |
| 1980 | 26.475 | 34.011 |
| 1990 | 28.309 | 31.793 |
| 1996 y 1998 | 29.327 | 29.478 |
| 2023 y 2025 | 37.269 | 15.799 en explotación, otra definición |

Las vías de 1950 a 1980 son de Müller y las de 1990 y 1998, de Benedetti. Es solo el pavimento nacional. Si se suma el provincial, las rutas ya superaban a las vías en 1989 (60.900 contra 34.059), y no sabemos en qué año se cruzaron.

# DOS IDEAS DE VIDEO (propuestas, sin aprobar)

**1. Rutas: "¿Cuánto de las rutas argentinas está pavimentado?"**
- La respuesta tiene tres escalones: 91% de las nacionales, 36% con las provinciales y 14% con los caminos rurales.
- Hilo: el total de 621.000 km, el pavimento que apenas existía en 1940, el salto de los sesenta y qué queda sin pavimentar. La 40 sirve de recorrido: ella misma tiene tramos de ripio.
- Cuidado: el 14% nunca va solo, porque depende de una estimación. Siempre decir qué caminos cuenta.

**2. Trenes: "¿Cuántas vías de tren se usan hoy en la Argentina?"**
- La respuesta: 15.799 km para cargas, la mitad de la red de cargas que figura en los registros.
- Hilo: de 10 km en 1857 al máximo de 1952, las dos bajas, las 560 localidades sin tren de pasajeros entre 1980 y 1998 y lo que circula hoy.
- Cuidado: no culpar a un gobierno ni a una medida. Las bajas empiezan en los sesenta y siguen con gobiernos de distinto signo.

El cruce de rutas y vías puede cerrar el primero y abrir el segundo.

# LO QUE NO HAY QUE DECIR
- "La Argentina tiene 40.000 km de rutas": esas son solo las nacionales.
- "Se perdieron 20.000 km de rutas nacionales": en su mayoría pasaron a las provincias.
- "El 29% de las rutas está en mal estado": es el 29% de lo evaluado.
- "Desaparecieron 560 pueblos": perdieron el tren de pasajeros.
- "Los camiones mataron al tren": los datos no prueban la causa.

# LO QUE NO ENCONTRAMOS
- El total oficial de km sin pavimentar de la ruta 40.
- Cuántos km de rutas nacionales pasaron a las provincias.
- Una serie oficial de vías entre 1915 y 1947.
- Una cifra con fuente de pueblos que desaparecieron al irse el tren.
- Una comparación confiable de cuánta carga lleva el tren y cuánta el camión.

Es "no encontramos", no "no existe".

# QUÉ SE COTEJÓ
- **Con el documento original:** los totales de 2023, el cuadro de la CEPAL, las series de Müller, Benedetti y Regalsky, los datos de la CNRT, el largo de la 40, el decreto 1168, la licitación del Belgrano Cargas y el estado de 2023-24.
- **Leído por un agente, sin cotejar:** las sumas de pavimento provincial de 1989, 2002, 2009, 2012 y 2014, el estado de 2024-25, el rechazo del decreto 461, las toneladas de 1912 y parte de las fechas viales. Revisarlas antes de que entren en un guion.
- **Medición propia sobre mapas oficiales:** la cantidad de rutas, las provincias que cruzan y las vías del IGN.

# FUENTES
- Cámara de la Construcción, red vial (2024): https://www.camarco.org.ar/wp-content/uploads/2025/04/06-RED-VIAL-Bernardino-Capra-2.pdf
- Cámara de la Construcción, plan 2010-2020: https://biblioteca.camarco.org.ar/wp-content/uploads/2016/02/PLAN-DE-INFRAESTRUCTURA-DE-TRANSPORTE-TERRESTRE.pdf
- Consejo Vial Federal: https://www.cvf.gov.ar/wp/red-vial-provincial/
- INDEC, documento de trabajo 52: https://www.indec.gob.ar/ftp/cuadros/economia/productividad_stock_capital_10_26.pdf
- Consejo Profesional de Ingeniería Civil: https://cpic.org.ar/wp-content/uploads/Nota-La-infraestructura-via-nacional.pdf
- CEPAL: https://repositorio.cepal.org/server/api/core/bitstreams/e2c7aee1-dc38-41c2-9237-a6eec4af0c58/content
- Vialidad, libro historiográfico: https://argentina.gob.ar/sites/default/files/2023/08/libro_historiografico.pdf
- Pavimento provincial: https://www.edutecne.utn.edu.ar/transporte/infraestructura.pdf, https://revistavial.com/los-cambios-de-la-red-vial-argentina/ y https://www.magyp.gob.ar/sitio/areas/ss_mercados_agropecuarios/infraestructura/_archivos/000050_Rutas/000030_Infraestructura%20Vial.php
- Ruta 40: https://www.argentina.gob.ar/noticias/ruta-40-un-puente-al-conocimiento y https://www.ruta0.com/estado-de-rutas/rn-40/
- Vialidad, trazado y tránsito: https://datos.gob.ar/dataset/rutas-nacionales y https://datos.gob.ar/dataset/tmda
- IGN: https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG
- Estado de las rutas: https://www.lanacion.com.ar/economia/rutas-nacionales-uno-de-cada-dos-kilometros-no-esta-en-buen-estado-nid25052025/ y https://www.lanacion.com.ar/economia/el-presupuesto-para-las-rutas-nacionales-toco-el-nivel-mas-bajo-en-treinta-anos-y-hay-provincias-con-nid23082026/
- Decreto 461 de 2025: https://www.argentina.gob.ar/normativa/nacional/decreto-461-2025-414868
- Concesiones, etapa III: https://www.argentina.gob.ar/noticias/el-gobierno-nacional-adjudico-los-tramos-que-conforman-la-etapa-iii-de-la-red-federal-de
- CNRT: https://www.argentina.gob.ar/transporte/cnrt/estadisticas-ferroviarias y https://www.argentina.gob.ar/sites/default/files/datos_generales_de_cargas_-_2025.pdf
- Müller (UBA): https://www.economicas.uba.ar/wp-content/uploads/2016/03/N%C2%BA-42-ANTE-UN-NUEVO-CICLO-final.pdf y https://revistas.uva.es/index.php/tst/es/article/view/9140/6755
- Benedetti: https://www.iade.org.ar/system/files/2850-6089-1-sm.pdf
- Regalsky: https://www.docutren.com/HistoriaFerroviaria/Alicante1998/pdf/10.pdf
- Bolsa de Comercio de Rosario: https://www.bcr.com.ar/sites/default/files/transporte%2520-%2520infraestructura%2520ferroviaria.pdf
- Decreto 1168 de 1992: https://www.argentina.gob.ar/normativa/nacional/norma-9199/texto
- Belgrano Cargas: https://www.argentina.gob.ar/noticias/avanza-la-privatizacion-del-belgrano-cargas
- Tren a las Nubes: https://www.argentina.travel/actividades/tren-a-las-nubes
