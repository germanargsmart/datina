# Qué problemas públicos reales puede mostrar Datina hoy, y con qué detalle

> **Actualización del 1 de enero de 2027:** las cifras de distancia de estas notas son anteriores a la corrección de 84 hospitales. Las secundarias rurales a más de 30 km pasan de 502 a 477 (13,8%), y las que están a más de 10 km, de 2.275 a 2.238 (64,9%). Detalle: `docs/roadmap/ESTABLECIMIENTOS.md`.

Auditoría del repositorio en modo lectura, 1 de enero de 2027, sobre el commit `7d14b4071`. No se corrió 02, 03 ni ninguna descarga. Las fuentes son archivos del repositorio, con su línea (la línea 1 de un CSV es el encabezado). Las líneas de código valen para ese commit. "Calculado" quiere decir que la cuenta la hizo esta auditoría y que no está publicada así en el sitio. El suicidio queda afuera por completo.

Abreviaturas: `EST/` es `datos/manual/establecimientos/`, `SD/` es `sitio/datos/`, `PLAN` es `docs/roadmap/ESTABLECIMIENTOS.md`.

## 1. ¿Qué hay a nivel de cada escuela y cada hospital?

### Takeaway
Es el único dato de Datina que llega al edificio: 35.346 escuelas y 1.468 hospitales públicos con internación, con domicilio y casi siempre con punto. Alcanza para ver la distancia en línea recta, pero no para hablar de servicios, camas, turnos, caminos ni salitas. La distancia de cada escuela ya está calculada y no se publica.

### Cited Findings

**Cobertura y campos**
- 35.346 localizaciones (CUE-anexo) de educación común: 22.629 con primaria, 13.750 con secundaria y 1.033 con las dos. 13.225 son rurales — `PLAN:50`, `EST/control.json`.
- Una "escuela" es una localización, no un edificio ni una institución. Un edificio puede tener dos — `PLAN:24`.
- Especial y adultos quedan afuera — `PLAN:25`. Un estudiante de un CENS o de una escuela especial no encuentra la suya.
- Campos de escuela: nombre, departamento, localidad, sector, ámbito, niveles, técnica, domicilio, coordenadas, calidad de la ubicación, correcciones, `km_hospital` y `km_terapia` — `EST/escuelas.csv:1`.
- Campos de hospital: nombre, departamento, localidad, dependencia, tipología, complejidad, domicilio y coordenadas — `EST/hospitales.csv:1`.
- **No hay servicios ni especialidades.** Solo un nivel de complejidad: 923 con internación simple, 224 con cuidados especiales y 321 con terapia intensiva (241 más 80 especializada). Calculado con la columna `complejidad` de `EST/hospitales.csv`. No hay camas, guardia, partos, ambulancia, personal ni horarios.
- Dependencia de los hospitales: 1.033 provinciales, 409 municipales, 12 nacionales, 10 universitarios y 4 mixtos. Los privados no están — `PLAN:89`, `PLAN:31`. El registro anota como municipales a los de CABA — `PLAN:244`.
- Los centros de atención primaria sin internación no están (`PLAN:27`) y el programa los descarta al leer el registro (`scripts/establecimientos.py:70`).

**Calidad de las coordenadas**
- Escuelas: 31.052 con punto preciso, 732 mejorado con su domicilio, 3.555 aproximado (centro de la localidad) y 7 sin confirmar. Calculado con la columna `ubicacion` de `EST/escuelas.csv`.
- En las secundarias rurales el aproximado es mucho más común: 846 de 3.454 (24,5%). Llega a 87,4% en Santiago del Estero, 60,3% en Catamarca, 52,3% en Corrientes y 51,0% en Río Negro. Calculado.
- Hospitales: 42 sin dato y 1 sin confirmar, 43 de 1.468 (2,9%). 16 están en Córdoba. Calculado, coincide con `PLAN:89`.
- El control de calidad solo detecta puntos que caen **fuera del departamento** declarado (`PLAN:124-131`). Uno equivocado dentro de un departamento grande no se detecta.

**Problemas de datos encontrados en esta auditoría (no estaban documentados)**
- **El hospital de San Martín de los Andes no tiene coordenadas** (`EST/hospitales.csv:822`, con terapia intensiva). Por eso sus escuelas secundarias figuran a unos 30 km de un hospital, por ejemplo 32,7 km el CPEM 13 (`EST/escuelas.csv:26086`), aunque el hospital declara domicilio en la misma ciudad.
- **Eso altera una cifra publicada.** La mediana de Neuquén a una terapia intensiva, 185,5 km (`SD/distancia_hospital_provincias.csv:15`, y el resumen que alimenta el texto de la ficha), baja a unos **150,5 km** si se ubica ese hospital en el centro de las escuelas de su localidad. Calculado dos veces (Python con haversine y JavaScript con la ley del coseno). La parte a más de 100 km baja de 90,9% a cerca de 73%. El total del país casi no cambia (51,2 a 50,4 km).
- **Varios hospitales marcados como "precisa" parecen mal ubicados.** De 1.052 hospitales con punto y con escuelas urbanas en su misma localidad y departamento, 41 están a más de 10 km del centro de esas escuelas y 28 a más de 20 km. Calculado. Ejemplos:

| Hospital | Fila de `EST/hospitales.csv` | Distancia al centro de las escuelas urbanas de su localidad |
|---|---|---|
| Municipal San José, Balnearia (Córdoba) | 402 | 49,0 km |
| Zonal Campo Gallo (Santiago del Estero) | 1112 | 43,3 km |
| Justo Daract (San Luis) | 949 | 32,2 km |

- No son 41 errores confirmados: algunos son legítimos, como el Hospital Sommer o un hogar geriátrico de otro pueblo que declara la localidad cabecera. Hay que revisarlos uno por uno, con la regla de `PLAN:137-139`.
- **"Hospital" es más amplio que lo que entiende un estudiante.** La tipología incluye 54 especializados en salud mental (`ESCIESM`) y 31 `ESCIETE`, entre ellos hogares geriátricos. También hay nombres como "Dispensario de Ticino" o "Hogar para personas con discapacidad" clasificados con internación. Calculado con `tipologia` y `nombre`.

**Licencias**
- Padrón y REFES: CC BY 4.0. El servicio del Mapa Educativo, de donde salen las coordenadas de las escuelas, **no declara licencia**: se cita a la DIEE — `PLAN:11-13`, `EST/control.json`.
- Del fondo de mapa del IGN no se encontró licencia escrita. El uso comercial de las imágenes de Esri no está claro — `PLAN:234`.

**Qué puede hacer hoy un estudiante (página de provincia)**
- Ver las escuelas **o** los hospitales, filtrar primaria o secundaria y cambiar el fondo (gris, color, satélite) — `scripts/plantilla.html:193-224`, `scripts/partes/provincia.js:396-407`.
- Tocar un punto y leer nombre, tipo, domicilio, departamento y la aclaración de su ubicación — `provincia.js:586-597`.
- Buscar por nombre, localidad o domicilio (hasta 15 resultados) — `provincia.js:579-585`.
- Ver la tabla por departamento y descargar el CSV de la provincia — `provincia.js:491-507`.
- En Salud, comparar provincias por la mediana de las escuelas rurales — `scripts/plantilla.html:1111-1122`.

**Qué no puede hacer**
- **Ver escuelas y hospitales a la vez**: la capa es una u otra — `provincia.js:366`.
- **Saber a cuántos km está su escuela del hospital.** `km_hospital` y `km_terapia` existen en `EST/escuelas.csv`, pero no pasan al archivo publicado — columnas en `scripts/establecimientos_sitio.py:33`.
- Filtrar rurales o por departamento, medir en el mapa, guardar o compartir un punto elegido. La selección no queda en la dirección — `provincia.js:586-597`.
- Ver el hospital más cercano si está en otra provincia: cada página baja solo la suya (`provincia.js:438`). Pasa en 664 escuelas, 548 de ellas rurales. Calculado, ver la sección 4.
- Usar estas tablas desde el Catálogo — `PLAN:230`.

### Inferences
- El error de San Martín de los Andes es un buen arranque para la clase: el mapa muestra un "problema" y quien vive ahí sabe que es falso. Enseña que un dato se contrasta antes de diseñar.
- Antes de usar este territorio en el aula conviene revisar los 43 hospitales sin punto y los 41 sospechosos, y volver a medir.

### Gaps
- No se comprobó en otra fuente dónde está cada hospital sospechoso: el encargo era solo el repositorio.
- No hay matrícula por escuela. Existe una base 2025, pero hay que bajarla a mano y su contenido no se verificó — `PLAN:16`, `PLAN:257`.

## 2. ¿Qué hay por departamento, provincia, mesa y en el tiempo?

### Takeaway
Vivienda, muertes viales, migración y Aprender llegan al departamento. Cloacas, agua, internet, abandono, vacunas, dengue y bosque llegan solo a la provincia. Casi nada permite seguir un departamento en el tiempo.

### Cited Findings

**Departamento (527 unidades, con las 15 comunas de CABA)**
- La página Departamentos tiene 15 indicadores: homicidios, robos, muertes viales, mayores de 65, menores de 15, nacidos en otro país y en otra provincia, hogares que alquilan, hacinamiento, pisos y techos de peor calidad, gas de red, leña o carbón, viviendas de uso temporal, escuelas privadas y crecimiento proyectado — `resumen.departamentos.meta` en `datos/ordenado/fichas.json`, tabla `SD/departamentos.csv`.
- Permite buscar un departamento, ver su valor y en qué quinto del país está. Muestra **un indicador y un departamento elegido por vez** — `scripts/partes/departamentos.js:54-93`.
- La página dice que con poca población unos pocos casos mueven mucho una tasa. Las listas exigen 10.000 personas, 3.000 hogares o 20 escuelas — `departamentos.js:51`, `95-98`.
- Otras tablas: `SD/mudanzas_departamentos.csv` (población 2010 y 2022, llegadas, viviendas vacías), `SD/vivienda_departamentos.csv`, `SD/empleo_mujeres_departamentos.csv`, `SD/migraciones_departamentos.csv`, `SD/soja_departamentos.csv`, `SD/aprender_departamentos.csv` (514 departamentos, 6° grado, no secundaria).
- **Ya está en el repositorio y no se publica con ese detalle:** población, ocupados y desocupados por sexo y grupo de edad (15 a 19, 20 a 24...) de cada departamento, Censo 2022 — `datos/manual/censo2022_actividad.csv:1`.

**Provincia**
- La tabla larga cubre salud, educación, servicios, trabajo, seguridad, ambiente y cuentas públicas — `SD/tabla_larga.csv`.
- Hay pobreza e informalidad para los aglomerados urbanos de la EPH, que no representan al resto de la provincia ni al campo — `scripts/partes/trabajo.js:25` y siguientes.

**Mesa de votación**
- Mesas y circuitos de 2011 a 2025, y departamentos en años anteriores — `docs/roadmap/MESAS.md:7`. Sirve para la participación. No hay locales de votación publicados — `MESAS.md:279`.

**Series en el tiempo (`SD/tabla_larga.csv`)**

| Tema | Años | Nivel |
|---|---|---|
| Mortalidad infantil | 1990 a 2024 | provincia |
| Vegetación natural y bosques | 1985 a 2025 | provincia |
| Triple viral | 2009 a 2024 | provincia |
| Abandono de la secundaria | 2012 a 2024 | provincia |
| Dengue, tasa por temporada | 2022/23 a 2025/26 | provincia |
| Temperatura media | 1961 a 2025 | **solo país** |
| Cloacas, agua, internet en el hogar, vivienda | 2022 (censo) | un solo corte en `tabla_larga` |
| Población de cada departamento | 2010 y 2022 | departamento |

### Inferences
- "Mi zona" significa cosas distintas según el tema: un edificio, un departamento, una ciudad de la EPH o una provincia. La consigna tiene que decirlo desde el principio.

### Gaps
- Nada por barrio o radio censal. Los radios del Censo se pueden bajar (unos 800 MB, con aprobación del autor) — `PLAN:256`, `scripts/censo_2022.py:3`.
- Algunos censos anteriores están en `SD/censos_provincias.csv`. No se revisó cuáles de estos indicadores son comparables entre censos.

## 3. ¿Qué diez territorios de problemas se pueden sostener hoy?

### Takeaway
Los más fuertes son la distancia a la salud, la vivienda y las muertes viales, porque bajan del nivel provincial. Los demás sirven para elegir un problema y salir a averiguar, no para diagnosticar un barrio.

### Cited Findings

Cada territorio lleva sus cifras con la fila. El nivel de decisión, el trabajo de campo y el riesgo son inferencias de esta auditoría, y las competencias reales cambian por provincia.

**1. Lejos del hospital.** Página de provincia y `/salud#f-distancia-hospital`, padrón de junio de 2026 y registro de noviembre de 2026.
- Nivel mínimo: la escuela.
- Muestra: la mitad de las escuelas rurales está a 15,2 km o más — resumen `distancia_hospital` de `fichas.json`.
- Oculta: caminos, tiempo, transporte, salitas, privados y si el hospital resuelve lo que hace falta. Todo lo de la sección 1.
- Decide: provincia y municipio. Campo: cronometrar el viaje, ubicar salitas, preguntar por la ambulancia y el horario.
- Riesgo: **medio**. Revela la zona de un estudiante y no reemplaza un plan de emergencia.

**2. Cloacas y agua.** `/pobreza#f-censo`, Censo 2022.
- Nivel mínimo: **provincia**.
- Muestra: cloaca en 24,8% de los hogares de Misiones, 25,7% de Santiago del Estero y 97,2% de CABA — `SD/censo2022_provincias.csv:15`, `:23`, `:2`.
- Oculta: el departamento y el barrio, si el agua es potable, los cortes, y qué usan los hogares sin red. Sin cloaca de red no quiere decir sin baño.
- Decide: provincia, empresa o cooperativa de agua y municipio. La Nación financia obras. Campo: cuadras con red, cortes, pozos, costo de conexión.
- Riesgo: **medio**. No analizar agua por cuenta propia ni exponer las casas de compañeros.

**3. Vivienda y calor de hogar.** `/departamentos#f-mapa`, Censo 2022.
- Nivel mínimo: departamento.
- Muestra: en Ramón Lista (Formosa), 23,0% de hacinamiento crítico y 72,4% de hogares que cocinan con leña o carbón — `SD/departamentos.csv:162`. En Rivadavia (Salta), 17,2% y 62,8% — `:476`.
- Oculta: diferencias dentro del departamento, costo del combustible, humo, salud y elección cultural.
- Decide: provincia y municipio, con programas nacionales. Campo: encuesta anónima sobre ambientes comunes, ventilación y combustible.
- Riesgo: **alto**. Son condiciones de vida de los propios estudiantes, y Ramón Lista y Rivadavia pueden quedar estigmatizados. Nunca preguntar en clase quién vive hacinado.

**4. Conectividad.** `/pobreza#f-censo` y `#f-internet`.
- Nivel mínimo: **provincia**.
- Muestra: internet en la vivienda en 46,7% de los hogares de Santiago del Estero y computadora en 37,4% — `SD/censo2022_provincias.csv:23`. Accesos fijos cada 100 hogares: 50,1 en Formosa y 119,9 en CABA — `SD/internet_fijo_provincias.csv:10`, `:2`.
- Oculta: calidad real, cobertura móvil, precio y **conexión de las escuelas**. Los accesos incluyen empresas, por eso pasan de 100 — `scripts/partes/pobreza.js:129`.
- Decide: Nación (regulación), prestadoras, provincia (escuelas). Campo: mapa de señal y prueba de velocidad.
- Riesgo: bajo.

**5. Dejar la secundaria.** `/educacion#f-abandono`, de 2024 a 2025.
- Nivel mínimo: **provincia**.
- Muestra: 13,1% en Misiones, 12,6% en Chaco y 4,1% en Buenos Aires — `SD/abandono_provincias.csv:15`, `:7`, `:3`. El país pasó de 11,4% (2012) a 6,9% (2024) — `SD/abandono_pais.csv`, primera y última fila.
- Oculta: motivos, edad, sexo y escuela. Buenos Aires cambió su régimen académico, y la fuente avisa que eso puede afectar el total — `scripts/partes/educacion.js:89` y siguientes.
- Decide: provincia y escuela. Campo: entrevistas a docentes o preceptores, horarios y transporte.
- Riesgo: **alto**. No identificar a quienes dejaron ni pedir motivos personales.

**6. Muertes en el tránsito.** `/departamentos#f-mapa` y `/salud#f-transito`, 2023 a 2025.
- Nivel mínimo: departamento (sin esquina ni ruta).
- Muestra: 16,6 muertes por año cada 100.000 habitantes en Santiago del Estero y en Misiones, contra 8,0 en el país — `SD/transito_provincias.csv:23`, `:15`, `:26`.
- Oculta: tipo de vehículo, edad, casco, alcohol, heridos y lugar exacto. Cuenta dónde ocurrió y no dónde vivía la víctima, así que un departamento chico atravesado por una ruta puede dar una tasa altísima — `scripts/partes/salud.js:120` y siguientes.
- Decide: municipio (calles), provincia o Nación según la ruta. Campo: conteo de cruces, casco y velocidad desde un lugar seguro.
- Riesgo: **alto**. Duelo cercano y peligro físico: observar desde la vereda, con un adulto.

**7. Vacunas y dengue.** `/salud#f-vacunas` (2024) y `#f-dengue` (temporadas).
- Nivel mínimo: **provincia**.
- Muestra: segunda dosis de triple viral en 30,8% en Buenos Aires y 83,4% en Salta. Ninguna de las 24 llega al 95% — `SD/vacunas_provincias.csv:3`, `:18`, `SD/vacunas_serie.csv` (última fila). Dengue 2023/24: 4.715 casos cada 100.000 en Tucumán — `SD/dengue_provincias.csv:48`.
- Oculta: el municipio, las dosis mal registradas y los casos no notificados. La cobertura es administrativa y puede pasar de 100% — `scripts/partes/salud.js:153` y siguientes.
- Decide: provincia (vacunatorios), municipio (descacharreo), Nación (compra). Campo: buscar criaderos en la escuela, horarios del vacunatorio.
- Riesgo: **medio**. No preguntar quién está vacunado ni mandar a revisar casas ajenas.

**8. Monte que se pierde.** `/naturaleza#f-cobertura-suelo`, 1985 y 2025. `#f-clima`, 1961 a 2025.
- Nivel mínimo: provincia. El calor, **solo país**.
- Muestra: los bosques de Santiago del Estero pasaron de 76,9% a 51,2% de su superficie. Entre Ríos perdió 27,2 puntos de vegetación natural — `SD/cobertura_suelo_provincias.csv:23`, `:9`.
- Oculta: dónde, quién y si fue legal. MapBiomas no es estadística oficial — `scripts/partes/naturaleza.js:115` y siguientes. No hay olas de calor ni temperatura por ciudad.
- Decide: provincia (ordenamiento de bosques) y Nación (presupuestos mínimos). Campo: temperatura a la sombra y al sol, arbolado de la cuadra.
- Riesgo: bajo en la escuela. **Alto** si se investiga un desmonte particular: conflictos de tierras.

**9. Primer trabajo.** `/trabajo#f-informalidad`, cuatro trimestres hasta el segundo de 2026.
- Nivel mínimo: 31 aglomerados para el total. **La edad, solo para el conjunto.**
- Muestra: 68,6% de los ocupados de hasta 24 años tiene un empleo informal — `SD/informalidad_grupos.csv:8`.
- Oculta: el campo, los pueblos, el salario y quienes no buscan. No se puede cruzar edad con ciudad.
- Decide: Nación (ley laboral), provincia y municipio (formación, intermediación). Campo: entrevistas a egresados y comercios.
- Riesgo: **alto** si un menor cuenta que trabaja o que lo hace su familia sin registrar. Preguntar por el sector, nunca por personas.

**10. Lugares que crecen y lugares que se vacían.** `/migracion-interna`, censos 2010 y 2022.
- Nivel mínimo: departamento.
- Muestra: 28 de 525 departamentos comparables perdieron población. Añelo (Neuquén) creció 68,4% y Valcheta (Río Negro) bajó 39,2% — calculado con `cambio_pct` de `SD/mudanzas_departamentos.csv`. Formosa pierde 21,2 personas cada 1.000 por mudanzas — `SD/mudanzas_provincias.csv:10`.
- Oculta: motivos, edad y qué pasa dentro del departamento. Muchas personas no dijeron desde qué provincia llegaron (36,2% en Formosa, misma fila). Una caída grande en un lugar chico puede venir de cómo se contó en cada censo.
- Decide: los tres niveles. Campo: historias de llegada y de partida, servicios que cerraron o faltan.
- Riesgo: **medio**. Xenofobia y situación migratoria: no preguntar papeles ni nacionalidad de compañeros.

### Inferences
- **Para empezar:** 1, 6 (con cuidados) y 7 (criaderos en la escuela) tienen acciones locales visibles. El 4 es el de menor riesgo.
- **Temas de la base que no conviene ofrecer como punto de partida:** homicidios, femicidios, embarazo adolescente, cárceles y nacionalidad. Son sensibles para menores y el detalle departamental estigmatiza.
- Para todos: trabajar con datos agregados y espacios públicos, sin nombres, fotos de personas, domicilios ni encuestas de salud. La ubicación de la escuela junto con el nombre del equipo identifica a un menor.
- Los filtros mínimos de población no evitan el azar. Hay que mirar casos además de tasas.

### Gaps
- El repositorio no dice quién decide cada obra o servicio. Ese mapa de responsables hay que armarlo y verificarlo por provincia.

## 4. ¿Qué hechos pueden abrir el territorio de escuelas y hospitales?

### Takeaway
Una de cada siete secundarias rurales está a más de 30 km en línea recta del hospital público con internación más cercano. El hecho resiste todos los controles. Los rankings finos de departamentos no siempre.

### Cited Findings

Método. Primera cuenta: la columna `km_hospital` de `EST/escuelas.csv`, con pandas. Segunda cuenta: programa aparte con la biblioteca estándar, que no usa esa columna, parte de los puntos publicados en `SD/establecimientos/*.csv` y mide con vectores en tres dimensiones. **Las dos dan las mismas cantidades en los hechos 1, 2 y 6.** Los hechos 3, 4 (columna "Según los datos"), 5 y 8 y el ejemplo del simulador se repitieron con un tercer programa, en JavaScript, también desde los puntos publicados, con el mismo resultado. El hecho 7 se contó con pandas y con la biblioteca estándar. Las pruebas de sensibilidad se hicieron una sola vez, salvo la de Neuquén. Los umbrales son "más de", con la distancia redondeada a un decimal.

| Grupo | Con distancia / total | Mediana | Más de 10 km | Más de 30 km | Más de 50 km |
|---|---|---|---|---|---|
| Todas las escuelas | 35.338 / 35.346 | 2,8 km | 10.257 (29,0%) | 2.034 (5,8%) | 357 (1,0%) |
| Rurales | 13.218 / 13.225 | 15,2 km | 9.130 (69,1%) | 1.900 (14,4%) | 345 (2,6%) |
| Secundarias | 13.745 / 13.750 | 2,0 km | 2.737 (19,9%) | 553 (4,0%) | 116 (0,8%) |
| **Secundarias rurales** | **3.450 / 3.454** | **14,6 km** | **2.275 (65,9%)** | **502 (14,6%)** | **113 (3,3%)** |
| Secundarias urbanas | 10.295 / 10.296 | 1,5 km | 462 (4,5%) | 51 (0,5%) | 3 (0,0%) |

1. **Dos de cada tres secundarias rurales están a más de 10 km** en línea recta: 2.275 de 3.450 (65,9%). En las urbanas, 462 de 10.295 (4,5%). — Calculado, `EST/escuelas.csv`, columnas `ambito`, `secundaria` y `km_hospital`.
2. **502 secundarias rurales (14,6%) están a más de 30 km y 113 (3,3%) a más de 50.** — Misma fuente.
3. **La provincia cambia mucho la respuesta.** Secundarias rurales a más de 30 km: Río Negro 23 de 51 (45,1%), Jujuy 36 de 109 (33,0%), San Luis 60 de 216 (27,8%), Santiago del Estero 87 de 417 (20,9%), Buenos Aires 44 de 419 (10,5%), Tucumán 7 de 252 (2,8%). En cantidad, Santiago del Estero es la primera. — Calculado. Río Negro y Santiago tienen muchos puntos aproximados (51,0% y 87,4%).
4. **En algunos departamentos estar lejos es lo normal.** Secundarias, urbanas y rurales, a más de 30 km. — Calculado.

| Departamento | Según los datos | Si se corrigen los puntos dudosos |
|---|---|---|
| General San Martín (La Rioja) | 12 de 15 | 9 de 15 |
| Alberdi (Santiago del Estero) | 12 de 17 | 10 de 17 |
| Bermejo (Formosa) | 10 de 19, 6 a más de 50 km | 10 de 19 |
| Valle Fértil (San Juan) | 9 de 19 | 9 de 19 |

   San Justo (Córdoba), con 13 de 91, **no debe usarse**: sale de los primeros puestos al corregir el hospital de Balnearia. Lácar (Neuquén), con 7 de 10, es un artefacto y queda en 0 al ubicar el hospital de San Martín de los Andes.
5. **La secundaria más alejada está a 133 km en línea recta**: Colegio Secundario La Reforma, en Limay Mahuida, La Pampa — `EST/escuelas.csv:22354`. Le siguen la Escuela 4-227 de Agua Escondida, Mendoza (123,0 km, punto aproximado, `:24041`, con otra secundaria en el mismo lugar), y Puelches, La Pampa (115,0 km, `:22353`). Conviene no nombrar una escuela sin avisarle. En clase puede decirse "una secundaria de La Pampa".
6. **La terapia intensiva está mucho más lejos**: la mitad de las escuelas rurales está a 51,2 km o más, y el 21,8% (2.876 de 13.218) a más de 100 km — calculado dos veces y publicado en el resumen `distancia_hospital` de `fichas.json`. **No usar la cifra de Neuquén** hasta corregirla.
7. **26 departamentos del mapa no tienen ningún hospital público con internación en el registro**, y hay 740 escuelas en ellos — calculado con `codigo_dep`. Hay un departamento 27, el antártico, con una escuela. Incluyen las comunas 1 y 5 de CABA y Luján de Cuyo: **un límite administrativo sin hospital no significa estar lejos.** Sirve para enseñar por qué medir distancia y no contar por departamento.
8. **Para 664 escuelas el hospital más cercano está en otra provincia**, 548 rurales — calculado con dos programas (Python y JavaScript). Muestra que la solución puede pedir acuerdos entre provincias.

**Qué pasa con los hospitales sin punto o mal ubicados**

| Prueba | Secundarias rurales a más de 30 km |
|---|---|
| Datos tal como están | 502 (14,6%) |
| 42 hospitales sin punto ubicados en su localidad, con todas sus escuelas | 494 (14,3%) |
| Además, los 41 sospechosos movidos al centro de las escuelas urbanas de su localidad | 492 (14,3%) |
| Solo escuelas con punto preciso o mejorado | 344 de 2.604 (13,2%) |
| Solo hospitales generales | 515 (14,9%) |
| Contar una vez cada punto repetido | 499 de 3.416 (14,6%) |

El titular se mueve entre 13,2% y 14,9%. — Calculado. La tercera prueba usa solo escuelas urbanas para ubicar los 43 sin punto, y con otra fórmula de distancia el valor base da 501 en lugar de 502, por una escuela en el borde del redondeo.

### Inferences
- **Arranque recomendado:** "Una de cada siete secundarias rurales está a más de 30 kilómetros en línea recta de un hospital público con internación. ¿Y la tuya?". Después, los límites a la vista.
- No decir "chicos sin hospital", "sin atención" ni "tardan X minutos". Se cuentan escuelas, no alumnos, y no se sabe si hay salita o clínica.

### Gaps
- Sin matrícula no se puede decir cuántos estudiantes son.
- Las pruebas de sensibilidad usan el centro de las escuelas de la localidad, no el lugar real del hospital.

## 5. ¿Qué falta para el ciclo completo y se puede hacer un simulador honesto?

### Takeaway
Datina cubre bien "ver el problema" y a medias "comparar". Faltan "entender causas", "diseñar" y "revisar el efecto". Un simulador de distancia es viable en el navegador con lo que hay, pero tiene que llamarse así y no simular salud.

### Cited Findings

| Paso | Qué hay | Qué falta | Tamaño (estimación propia) |
|---|---|---|---|
| Ver el problema | Fichas, mapas, notas de límites | Una entrada por problema y no por tema estadístico | Chico: contenido |
| Acercarse a mi zona | Mapa de la provincia, buscador de escuelas y departamentos | La ficha "mi escuela" con su distancia, y las dos capas juntas | **Chico**: el dato existe (`EST/escuelas.csv`), falta publicarlo (`establecimientos_sitio.py:33`) |
| Mi departamento | Página Departamentos | Cloacas, agua, internet y NBI por departamento | **Mediano**: hay que volver a bajar el Censo por radio (unos 800 MB, con aprobación) y adaptar `scripts/censo_2022.py`, que ya los calcula por provincia |
| Trabajo joven en mi zona | El dato por edad y departamento está en `datos/manual/censo2022_actividad.csv` | Una tabla y una vista | Chico a mediano |
| Comparar | Cruces entre provincias, quintos por departamento | Dos departamentos o dos escuelas lado a lado, y "lugares parecidos al mío" | Mediano |
| Entender causas | Cruces con sus límites | Datos de caminos, transporte, salitas, matrícula y presupuesto local. Una correlación entre 24 provincias no explica un barrio | **Grande** |
| Salitas (CAPS) | Nada publicado | Volver a leer el REFES, que trae 39.445 establecimientos de todo tipo (`PLAN:13`), y controlar sus coordenadas | Mediano. **Es la primera que haría** |
| Diseñar | Nada | Ficha de trabajo del equipo, con supuestos, responsables y costo | Mediano, puede empezar en papel |
| Revisar el efecto | Series provinciales | Una línea de base guardada y una medición propia. Un proyecto escolar no mueve un dato provincial | **Grande**: lo mide el propio grupo |

**Simulador "¿qué cambia si...?"**
- Se puede calcular sin servidor: un punto nuevo contra las 35.338 escuelas tardó 6,6 ms en Node, y contra una provincia, 0,6 ms. Leaflet ya está en la página. Recalcular todo contra todos tardó 1,9 s. — Medido en esta auditoría, en un servidor y no en un celular.
- Bastan el CSV de la provincia (Corrientes: unos 50 KB comprimidos) y `km_hospital`, o un archivo con los hospitales de todo el país: unos 12 KB comprimidos con latitud, longitud y provincia. — Medido.
- La cuenta es exacta: `distancia nueva = mínimo(distancia actual, distancia al punto nuevo)`. Usa la misma fórmula que `scripts/establecimientos.py:450-458`.
- **Ejemplo verificado con dos programas:** un hospital con internación imaginario en Pago Redondo (Corrientes) acercaría a 48 escuelas, y 46 de las 138 de la provincia que hoy están a más de 30 km dejarían de estarlo. En Puelches (La Pampa), 4 escuelas mejoran y 2 cruzan los 30 km. — Calculado.
- Ese contraste es lo más formativo: el punto que mueve más escuelas no es el que ayuda a la más aislada. Eficiencia y equidad dan respuestas distintas.

**Qué daría a entender mal**
- Que acercar un hospital mejora la salud. Solo baja una distancia recta.
- Que **una salita equivale a un hospital con internación**. Hoy no se puede simular una salita con honestidad: no se sabe dónde están las existentes. Mostrarla en el mismo contador sería falso.
- Que el lugar sirve: no sabe de ríos, caminos, terreno, personal, costo ni demanda.
- Que 46 escuelas son 46 comunidades iguales: una puede tener 6 alumnos y otra 600.
- Que el hospital más cercano es al que se va.
- Que el resultado es firme, con puntos aproximados de escuelas y hospitales mal ubicados.
- Que la única solución es construir. Una ambulancia, un transporte, turnos itinerantes o telemedicina no mueven el contador.

### Inferences
- **Recomendación:** nombrarlo "Probador de distancias", con el resultado "X escuelas quedarían más cerca en línea recta", el antes y el después, la escuela que sigue más lejos y tres preguntas obligatorias (camino, personal, quién decide). Sin puntaje ni "solución óptima".
- **Orden sugerido:** 1) revisar los hospitales sin punto y sospechosos, 2) publicar la distancia por escuela y las dos capas juntas, 3) sumar las salitas, 4) el probador, 5) cloacas y agua por departamento.
- El trabajo de campo puede volver como corrección de datos ("este hospital no está donde dice el mapa"). Es un aporte real y verificable, por el canal de aviso de error que ya existe y con revisión de una persona.
- Este ciclo no reemplaza la línea "sostener una afirmación con datos" de `docs/aula/reports/Datina en la secundaria argentina.md:5`: la continúa hacia la propuesta.

### Gaps
- No se probó el rendimiento en celulares reales ni se construyó un prototipo.
- No se volvió a bajar el REFES: no se sabe cuántas salitas tienen coordenadas utilizables.
- No se evaluó si los estudiantes entienden "línea recta" o "mediana". Hay que probarlo con ellos.
- Los tamaños de la tabla son estimaciones, no un plan técnico.
