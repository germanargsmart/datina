# De dónde salen estos datos

Reunidos el 20 de diciembre de 2026 para los guiones "¿Es Messi el mejor futbolista de la historia?" y "¿Por qué el Río de la Plata es tan bueno en el fútbol?". No pasan por `01_descargar.py` ni entran al sitio.

- `futbol_mundiales.csv`, `futbol_mundiales_goles.csv`, `futbol_mundiales_asistencias.csv` y `futbol_titulos.csv`: copias de las tablas que publica Datina en Deportes (rama `origin/main`, commit 956ed104b). Esta rama todavía no las tiene. Los goles son de la base de Mart Jürisoo (CC0), las asistencias, de Sporting Life con datos de Opta (sin condiciones de reutilización claras), y los títulos, de la RSSSF y la AFA.
- `externos.csv`: cifras que Datina no publica, cada una con su fecha de corte, su fuente y su dirección. Varias se leyeron en Wikipedia: antes de grabar conviene verlas en la fuente original.
- `onu_poblacion_2026.csv`: Naciones Unidas, World Population Prospects, proyección media de 2026, por Our World in Data. https://ourworldindata.org/grapher/population-with-un-projections
- `fao_carne_total.csv`: FAO, carne de todo tipo disponible por habitante (no solo vacuna, sin pescado), kilos por año, con el puesto entre los países con dato, por Our World in Data. https://ourworldindata.org/grapher/meat-supply-per-person

El estudio sobre la carne: Rossi, M. A. y Ruzzier, C. A. (2022), "Making a Maradona: Meat Consumption and Soccer Prowess", documento de trabajo RedNIE 161. https://rednie.eco.unc.edu.ar/files/DT/161.pdf

`messi_microdata.csv` (20 de diciembre de 2026, para "¿Por qué dicen que Messi es el mejor de la historia?"): una fila por medida, siempre con quién se la compara, el alcance, la fecha de corte, la fuente y cuánta confianza da. Las de messivsronaldo.app son de un sitio de aficionados que no declara sus fuentes: no van en la voz.

El control de los remates de 2022 (51 de 101, 50,5%) se hizo con los datos abiertos de StatsBomb (https://github.com/statsbomb/open-data). Su licencia no permite redistribuir los datos ni el uso comercial, y pide el logo de StatsBomb en lo que se publique con ellos. Por eso acá no se guarda ninguna de sus tablas.

`messi_titulos.csv`: un título por fila, 48, contados con la lista del FC Barcelona, Sports Illustrated y Wikipedia. Coinciden con el total que publicó la MLS en septiembre de 2026.

`messi_mundiales_partidos.csv`: los partidos de la Argentina en Mundiales desde 2006, de `futbol_seleccion_partidos.csv` de Datina (Mart Jürisoo, CC0). La columna `jugo_messi` es agregada: no jugó contra Costa de Marfil ni contra Alemania en 2006.

Sumadas el 20 de diciembre de 2026 a `messi_microdata.csv`, tema "Carrera", a pedido del autor ("goles y asistencias totales a nivel global"): asistencias de carrera (405 al pasar a Puskás, World Soccer Talk), goles más asistencias (1.350 contra 1.240 de Cristiano Ronaldo, World Soccer Talk, septiembre de 2026), 91 goles en 2012 (Guinness) y 672 goles con el Barcelona (FC Barcelona). En `externos.csv`, las 261 asistencias de Cristiano Ronaldo de la misma nota. World Soccer Talk es un medio que no dice de qué proveedor toma los datos: por eso la voz redondea ("400 y pico", "supera los 1.300").

Sumadas el 21 de diciembre de 2026 a `messi_microdata.csv`, a pedido del autor ("cuántas veces fue elegido MVP" y datos curiosos): `figura_carrera` (WhoScored, 389 en 756 partidos desde 2009/10: es el puntaje de un sitio, no un premio, y no hay un recuento oficial), `ultimo_en_correr` y `pases_ko_total` (OptaJoe), `racha_liga` (FC Barcelona) y `edad_gol_pase`. Circulan en X otros totales de carrera, de 349 a 474, sin decir quién cuenta: no se usan.

`messi_figura_mundiales.csv`: los premios al mejor del partido de Messi en cada Copa del Mundo, de Guinness World Records (16 en total). En `externos.csv` se sumaron los partidos con registro en WhoScored (756) y los goles de la fase de grupos de 2026 (6 de Messi, 4 de los que siguen).
