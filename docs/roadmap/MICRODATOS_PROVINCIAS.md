# Las provincias por dentro: quién lidera y de qué se vive

Pedido del autor del 27 de diciembre de 2026: "un plan de microdatos de las provincias argentinas [...] qué empresas lideran la producción o el valor dentro de cada provincia, datos de facturación de las provincias, quiénes facturan más, otros datos curiosos [...] de la vida económica, social, quizás demográfica, que no esté contemplando, pero sobre todo también de la vida económica".

**Estado al 29 de diciembre de 2026**: el autor eligió empezar por la etapa 3, las empresas que lideran, y la maqueta 1, el mapa con nombres. Después de la investigación de fuentes aprobó la lista de grandes empresas con establecimiento comprobado en cada provincia. Esa primera parte está hecha, y la segunda (petróleo, gas, nafta y gasoil, bancos y autos nuevos), que pidió el 29 de diciembre, también (`GRANDES_EMPRESAS.md`). Faltan las demás etapas.

**Dónde vive este archivo**: en la rama `claude/grandes-empresas`, desde `main`. La copia de la carpeta principal es anterior.

## La respuesta corta

1. **Qué empresas lideran en cada provincia: sí, por rubro.** Hay registros oficiales que nombran a la empresa y dicen la provincia, con datos de 2026: petróleo y gas, combustibles, bancos, autos, supermercados, minas y vuelos. No existe una lista única de "las empresas más grandes de Formosa".
2. **Cuánto factura cada provincia: no hay un dato oficial comparable.** Se abrieron los 353 cuadros del anuario 2025 de ARCA (ex AFIP). Por provincia trae solo recaudación, empleados y remuneraciones, no ventas. La recaudación tampoco sirve de reemplazo: va por domicilio fiscal, y por eso CABA junta más de la mitad.
3. **Quién factura más: no se puede saber para todas.** Las declaraciones de cada empresa son secretas (Ley 11.683, artículo 101) y las del INDEC también (Ley 17.622, artículo 10). Solo publican sus ventas las que cotizan en bolsa y algunas estatales, y su domicilio legal no es el lugar donde producen. No se usan rankings de revistas ni estimaciones.
4. **Lo más parecido a "cuánto genera cada provincia"** es el valor agregado de la CEPAL y el Ministerio de Economía, por actividad, hasta 2025. Depende de una decisión del autor que sigue abierta (la 3 de `ARGENDATA.md`).
5. **El hallazgo que no se buscaba**: empleo y sueldo privado registrado por departamento, todos los meses, hasta marzo de 2026. El sitio no lo tiene.

## Lo que ya mostraron las pruebas

Son pruebas para saber si la fuente contesta la pregunta. **No son cifras para publicar ni para un guion**: falta el control de cada una.

| Pregunta | Qué dio la prueba | Período de la prueba |
|---|---|---|
| ¿Quién produce más petróleo en cada provincia? | YPF en Neuquén (53%) y Mendoza (36%), Pan American Energy en Chubut (52%), Tecpetrol en Salta (63%), Total en Tierra del Fuego (80%), CGC en Santa Cruz (28%), Phoenix en Río Negro (28%), PCR en La Pampa (52%) | 2026, los meses que trae el archivo ya bajado |
| ¿Quién vende más nafta y gasoil al público? | YPF en las 24, entre el 49% de Entre Ríos y el 98% de Tierra del Fuego | Octubre de 2026, quizás incompleto |
| ¿Qué banco tiene más sucursales? | En casi todas, el banco provincial o el privado que se quedó con el banco de la provincia. En Catamarca, Mendoza y San Luis, el Nación. En CABA, el Galicia | Junio de 2026 |
| ¿Qué marca de auto se patenta más? | Toyota en 14 de las 24. Fiat en Córdoba, Jujuy, Salta y Tucumán. Chevrolet en Entre Ríos, Formosa y Misiones. Volkswagen en Buenos Aires y La Rioja. Peugeot en Catamarca | Noviembre de 2026, un solo mes |
| ¿Qué cadena de supermercados tiene más locales? | La Anónima en la Patagonia y La Pampa, Vea en Mendoza, San Juan, Tucumán y Chaco, DIA en Buenos Aires, CABA, Entre Ríos y Salta, Comodín en Jujuy | 29 de noviembre de 2026, primera captura |
| ¿Quién controla las minas en producción? | 29 minas en seis provincias (Jujuy, Salta, Catamarca, San Juan, Santa Cruz y Río Negro), con el nombre del controlante | Planilla cambiada el 21 de diciembre de 2026 |
| ¿Qué aerolínea lleva más pasajeros? | Aerolíneas en Aeroparque, Córdoba, Ushuaia y Formosa. Flybondi en Jujuy, Corrientes y Ezeiza. En Salta y Neuquén, Aerolíneas y JetSmart casi empatadas | Vuelos de cabotaje, 1 de enero al 5 de marzo de 2026 |
| ¿Dónde se pagan los sueldos más altos? | Departamentos mineros y petroleros: Lago Buenos Aires y Magallanes (Santa Cruz), Susques y Rinconada (Jujuy), Antofagasta de la Sierra (Catamarca), Pehuenches y Añelo (Neuquén) | Marzo de 2026, departamentos con 1.000 empleos o más |

## Las etapas, en orden

Cada etapa es un PR. Todas usan el dato más nuevo y suman su tabla al Catálogo.

### Etapa 1. Sueldos y empleo por departamento

- **Preguntas**: "¿En qué departamentos se pagan los sueldos más altos?" y "¿De qué trabaja la gente en cada departamento?". En Trabajo, con dos capas nuevas en el mapa de Departamentos.
- **Fuente**: Observatorio de Empleo (OEDE), Ministerio de Capital Humano, `departamento_series_empleo_y_salarios_mensual_sector_2.csv`, 22 MB. Mensual, de enero de 2019 a marzo de 2026, con siete sectores más "sin rama". Verificado: archivo leído entero.
- **Por qué primero**: una sola fuente oficial, con dato de 2026 y las provincias enteras a la vista. Reemplaza la idea 5 de `ARGENDATA.md`, que contaba con los datos de 2021 y 2022 del CEP XXI (otro archivo del mismo organismo, el de puestos, llega a noviembre de 2023). Las empresas que lideran van en la etapa 3 porque necesitan maquetas aprobadas y juntar cuatro fuentes. Si el autor prefiere empezar por ahí, se puede: el petróleo y el gas ya están bajados.
- **Cuidados**: es empleo privado registrado, no todo el empleo. Los sectores son solo siete. Una de cada cuatro celdas de marzo (805 de 3.220) dice "s.d.", sin dato, sobre todo en minería, electricidad y construcción (seguramente por secreto estadístico, a confirmar): no se muestra como cero. Marzo puede traer bonos o pagos extra, y conviene el promedio de doce meses. Hay que confirmar si cuenta donde vive o donde trabaja la persona, y sacar de la vista los departamentos con pocos empleos. Un sueldo alto en un departamento minero no dice cuánto gana la mayoría de sus vecinos. Los códigos de CABA y de los partidos no son todos los del INDEC.
- **Descarga a aprobar**: 22 MB, resumidos al bajar.
- **Hecho el 1 de enero de 2027, primera parte**: las dos capas del mapa de Departamentos ("Salario promedio del empleo privado registrado" y "Empleos privados registrados", cada 100 habitantes). En lugar del archivo por sector se usa el de totales (`departamento_serie_empleo_remuneraciones_N.xlsx`, 0,9 MB), que no tiene celdas tapadas: 496 códigos y 6,3 millones de puestos en marzo de 2026. `oede_departamentos()` de `01_descargar.py` guarda los últimos 24 meses en `oede_departamentos.csv`.
  - Cuenta **donde se trabaja**, no donde se vive. El salario es el bruto, con aguinaldo y vacaciones. Se publica el promedio de 12 meses, cada mes llevado a precios del último con el IPC nacional.
  - El organismo lo llama **experimental** y lo puede corregir: la nota del mapa lo dice.
  - La edición de octubre de 2026 le pone a Lezama el código de Exaltación de la Cruz (06266). Se corrige por el nombre. Río Grande y Ushuaia llevan otro código que en el mapa, como en el SNIC. CABA viene entera y va igual en sus 15 comunas.
  - Quedan sin dato 17 departamentos chicos. Las listas piden 1.000 empleos o más (`min_emp`).
  - Contraste: en marzo de 2026, el promedio de los departamentos de cada provincia queda a menos de 9% del boletín provincial del mismo organismo (Buenos Aires, 2,07 contra 2,05 a 2,08 millones).
- **Falta**: "¿De qué trabaja la gente en cada departamento?", con el archivo por sector (22 MB).

### Etapa 2. De qué vive cada provincia

- **Preguntas**: "¿Qué exporta cada provincia?" y "¿En qué sectores trabaja la gente de cada provincia?". Con la decisión 3 de `ARGENDATA.md`, también "¿Qué produce cada provincia?".
- **Fuentes**: la hoja "Prov-rubros" del INDEC y el empleo por rama del OEDE, las dos ya bajadas. El valor agregado de la CEPAL pesa 2 MB.
- **Ya adelantado**: las tablas de `video/datos/provincias/`, hechas para los videos.
- **Cuidados**: las exportaciones son de un semestre y tienen celdas reservadas por secreto estadístico. En el valor agregado de la CEPAL, si no se juntan administración, enseñanza y salud públicas, el Estado deja de ser lo primero en casi todas las provincias: la ficha lo tiene que decir. **La copia del empleo por rama quedó en la del 16 de diciembre de 2026**, porque la actualización del 23 no pudo leer la planilla nueva del OEDE: hay que arreglar esa lectura antes de esta etapa.

### Etapa 3. Quién lidera en cada provincia

- **Pregunta**: "¿Qué empresas lideran en cada provincia?". En Sector privado, un mapa por rubro. En la página de cada provincia, un bloque con el líder de cada rubro, qué parte tiene y quién sigue. El diseño va antes en maquetas para que el autor elija.
- **Primera tanda, cuatro rubros**:

| Rubro | Qué mide | Fuente y último dato | Descarga | Cuidado |
|---|---|---|---|---|
| Petróleo y gas | Metros cúbicos producidos | Secretaría de Energía, 2026 | Ninguna, `se_produccion_areas.csv` | La empresa es la que opera el área. Puede tener socias |
| Combustibles | Metros cúbicos vendidos al público | Secretaría de Energía, octubre de 2026 | El archivo entero pesa 751 MB. El servidor deja bajar solo el final: 9 MB trajeron de mayo a octubre | El orden de las filas no está garantizado. El último mes puede estar incompleto. Es la petrolera que vende, no el dueño de la estación |
| Bancos | Cantidad de sucursales | BCRA, junio de 2026, mensual desde 2019 | 0,7 MB | No mide depósitos ni clientes. Algunos bancos aparecen en más de una fila y hay que sumarlas |
| Autos | Autos nuevos inscriptos por marca | DNRPA, noviembre de 2026 | 9,5 MB por mes. Se usan doce meses | Es la marca, no una empresa de la provincia. El archivo trae sexo y año de nacimiento del titular: se guarda solo el conteo |

- **Segunda tanda**:
  - **Supermercados**: con la captura semanal de `SEPA.md`. Solo informan las cadenas obligadas, así que faltan los autoservicios y muchas cadenas locales. Hay que sacar las farmacias y volver a probar con la captura corregida.
  - **Minas**: planilla del SIACAM (Secretaría de Minería), 46 KB. Lista de minas y dueños, sin producción de cada una. No permite decir quién produce más.
  - **Vuelos**: ANAC, noviembre de 2026, 57 MB por año. Hace falta una tabla de aeropuerto y provincia. El archivo marca si cada dato es definitivo: mirar eso en los últimos meses.
- **Por resolver antes de publicar**: el archivo de autos trae una fila por titular y puede contar dos veces los que tienen dos dueños. Las maquetas usan un solo mes de autos (noviembre) y tres de combustibles (julio a septiembre).
- **Regla para todos**: el título dice qué se mide. "Más sucursales" no es "el banco más grande".

### Etapa 4. Quién le vende al Estado nacional desde cada provincia

- **Pregunta**: "¿Qué empresas de cada provincia le venden más al Estado nacional?". En Cuentas públicas.
- **Fuente**: COMPR.AR, adjudicaciones de 2016 a 2026 (87 MB) y registro de proveedores (12 MB), de la Jefatura de Gabinete. Se unen por CUIT. Es lo más cercano a "cuánto cobran" con nombre y monto.
- **Cuidados**: la provincia es el domicilio del proveedor, no donde se gasta. No incluye las compras de las provincias ni de los municipios. Hay montos en pesos de distintos años y en dólares, así que hay que descontar la inflación. **Trae personas con nombre y CUIT: se publican solo sociedades.** Falta mirar cómo cuenta las ampliaciones, las anulaciones y los acuerdos marco.

### Etapa 5. Vida social y demográfica

| Pregunta | Fuente y último dato | Estado |
|---|---|---|
| ¿Qué parte de los adultos tiene una deuda con el sistema financiero? | BCRA, por provincia, junio de 2026 (55,2 en el país, de 46,0 en Jujuy a 78,5 en CABA) | Leído. Falta confirmar la unidad y a quién cuenta |
| ¿Dónde se inician más juicios laborales? | SRT, por jurisdicción, enero de 2010 a septiembre de 2026 | Leído. Son juicios por accidentes y enfermedades del trabajo, contados donde se tramitan |
| ¿Qué autos se roban más en cada provincia? | DNRPA, noviembre de 2026, por marca y modelo | Columnas leídas. Hay que dividir por los autos que circulan |
| ¿Cuántas personas trabajan por su cuenta y cuántas son patrones en cada departamento? | Censo 2022, INDEC | Visto solo el título del cuadro de Chaco. Faltan las 24 |

## Lo que no entra, y por qué

- **Facturación por provincia y ranking de las que más facturan**: ver "La respuesta corta". Se reabre si alguna provincia publica ventas por actividad, pero no serviría para comparar entre provincias.
- **Contratistas de obra pública (CONTRAT.AR)**: 517 contratos desde 2017 y solo 15 desde 2024. Además, 223 no tienen el número de obra que permite saber la provincia.
- **Centrales eléctricas por empresa**: el archivo nombra a la central y no a su dueño. Necesita armar a mano una tabla de dueños.
- **Bodegas, molinos, ingenios, prestadores de internet**: no apareció una fuente oficial con nombre y provincia.
- **Barrios populares** (diciembre de 2023), **gasto de los hogares** (2017 y 2018), **censo agropecuario** (2018), **registro MiPyME** (2024) y **puestos por departamento del CEP XXI** (noviembre de 2023): existen, son viejos. Sirven como contexto, con su fecha.
- **Depósitos y préstamos del sector público provincial (BCRA)**: ya descartado en `BCRA_Y_RIESGO_PAIS.md`.

## Lo que quedó sin verificar

- **Todo lo de la Secretaría de Agricultura.** Sus dos portales (`magyp.gob.ar` y `datos.magyp.gob.ar`) dieron error 404 el 27 de diciembre, también en Chrome. Ahí estarían la faena por frigorífico, el tabaco comprado por cada empresa, los exportadores de granos y la pesca por puerto. Son buenos candidatos para la etapa 3: volver a probar.
- **Depósitos y préstamos privados por provincia (BCRA)**: el archivo existe y llega a marzo de 2026, pero viene con códigos sin nombre. Falta el diccionario.
- **Cooperativas y mutuales (INAES), alojamientos y parques industriales**: solo se vieron las páginas.

## Investigación de fuentes del 28 de diciembre de 2026

Informe completo, fuera de git: `reports/Principales empresas por provincia.md`. Notas y controles: `research_notes/Principales empresas por provincia/`.

- **Recaudación por empresa: es secreta** (artículo 101 de la Ley 11.683 y fallo de la Corte del 23 de octubre de 2025). No volver a buscarla.
- **El atajo**: ARCA publica la lista de "empresas grandes" con CUIT (1.172 empresas, últimas altas de septiembre de 2026), sin montos ni provincia. El Registro Nacional de Sociedades da el domicilio fiscal por CUIT, no la planta.
- **Propuesta para el mapa con nombres, a decidir por el autor**: hasta tres grandes empresas por provincia, sin orden, que estén en la lista de ARCA y tengan planta, mina, área o puerto comprobado ahí. Primera prueba: 20 jurisdicciones con al menos una y 16 con dos o más. La marca de "va primera en su actividad", solo donde es firme (Toyota en Buenos Aires, Ledesma en Jujuy, YPF en Neuquén).
- **Los portales de Agricultura volvieron a andar** el 28 de diciembre de 2026.
- **CAMMESA** publica el consumo eléctrico por planta, pero prohíbe reproducirlo sin autorización: solo como pista interna.

## Mapa con nombres: decisión y lista del 28 de diciembre de 2026

El autor aprobó la opción 1: hasta tres grandes empresas que producen en cada provincia. Se bajó el Registro Nacional de Sociedades (119 MB, fuera del repositorio) y une 1.130 de las 1.172 empresas de ARCA. Las plantas se confirmaron una por una en `research_notes/Principales empresas por provincia/plantas/` (cuatro CSV, 297 filas, fuera de git).

- **Resultado:** 67 nombres en las 24 jurisdicciones, 19 con tres y cinco con dos (Catamarca, Chaco, Formosa, Jujuy y La Pampa). Chaco, Formosa y Río Negro no tienen ninguna fábrica entre las confirmadas.
- **Reglas de elección (de Claude, a confirmar por el autor):** primero fábricas, después industrias distintas, una sola por grupo, orden alfabético. Las 14 abiertas con paradas o recortes, según la prensa, van aparte (falta una vara pareja), en el costado de la provincia.
- **Más amplio que lo aprobado:** cuenta también campos, parques y centrales. Sin ellos quedan 23 jurisdicciones con nombre y 15 con tres, y el Chaco vacío. El autor decidió dejarlos ("Dejalos", 28 de diciembre de 2026).
- **Flojas:** Pampa Bio entra por Alea y Cía, del mismo grupo. Pluspetrol en La Pampa vendió su parte a Pecom en mayo y seguía operando en diciembre. Seis tienen su última señal en 2025.
- **Cambio respecto del informe:** PCR perdió El Medanito, en La Pampa.
- **Antes de publicar:** revisar otra vez cada planta (cambian rápido) y decidir cada cuánto se actualiza la lista.

## Reglas para publicar

- Solo se nombra a empresas y entidades que nombra una fuente oficial. Nunca a personas, aunque el archivo las traiga.
- Se publican resúmenes, nunca las filas de cada trámite o cada persona.
- Cada líder va con qué se mide, su parte del total, el período y el segundo. Si la diferencia es chica, se dice que están parejos.
- Tono neutro: no se dice "domina" ni "monopolio".
- Una empresa puede figurar con varios nombres. Se juntan solo con una fuente que lo respalde, como `GRUPO_EMP` en `02_procesar.py`.
- Lo de siempre para cada ficha: origen en `relaciones.json`, tabla en el Catálogo, período con `{{ruta}}`, su inglés y las pruebas de `.claude/rules/pruebas.md`.

## Decisiones del autor

1. **Por dónde empezar.** Decidido el 28 de diciembre de 2026: la etapa 3.
2. **La CEPAL como fuente de lo que produce cada provincia**, con la aclaración de que es una estimación (es la decisión 3 de `ARGENDATA.md`). Solo frena una parte de la etapa 2.
3. **Dónde se muestra "Quién lidera"**: propuesto, un mapa en Sector privado y un bloque en la página de cada provincia. Se decide con maquetas.

## Enlaces de las fuentes

- OEDE: `https://www.argentina.gob.ar/trabajo/estadisticas/oede-estadisticas-provinciales`
- Combustibles, ventas por empresa y provincia: `http://datos.energia.gob.ar/dataset/refinacion-y-comercializacion-de-petroleo-gas-y-derivados-tablas-dinamicas`, recurso "Ventas, (excluye ventas a empresas del sector)"
- Bancos y deudores: `https://www.bcra.gob.ar/indicadores-inclusion-financiera/`
- Autos nuevos: `https://datos.jus.gob.ar/dataset/inscripciones-iniciales-de-autos`. Robados: `https://datos.jus.gob.ar/dataset/robos-y-recuperos-de-autos`
- Minas: `https://www.mecon.gob.ar/dataset/Cartera-de-Proyectos-Mineros-Metaliferos-y-Litio-del-SIACAM.xlsx`
- Vuelos: `https://datos.transporte.gob.ar/dataset/aterrizajes-y-despegues-procesados-por-la-administracion-nacional-de-aviacion-civil-anac`
- COMPR.AR: `https://datos.gob.ar/dataset/sistema-de-contrataciones-electronicas` (el conjunto se encontró por la API: los archivos son `infra.datos.gob.ar/catalog/jgm/dataset/4/distribution/4.22/download/Adjudicaciones.csv` y `4.23/download/SiPRO.csv`)
- Juicios laborales: `https://www.srt.gob.ar/estadisticas/lit_serie_historica.php`
- Anuario de ARCA: `https://contenidos.afip.gob.ar/institucional/estudios/archivos/estadisticasTributarias/Estadisticas-Tributarias-2025.zip`
- Licencias: Energía, Justicia, Transporte, Minería y COMPR.AR publican con Creative Commons Atribución. La del OEDE, el BCRA y la SRT, a confirmar antes de publicar.
