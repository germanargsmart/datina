# Ideas de Argendata, con las fuentes primarias

Pedido del autor del 1 de diciembre de 2026: "Explorá los tópicos de acá: https://argendata.fund.ar/topico y empezá a elaborar planes para incorporar a datina, nunca uses como base FUNDAR si no las bases PRIMARIAS de datos que figuran allí. Queremos usar de forma exploratoria e inspiradora, pero siempre apelando a las bases de datos primarias y mejorar los análisis".

Estado: el autor respondió las decisiones 1 y 2 el mismo 1 de diciembre de 2026 ("Sí, por emisiones"): se pueden tratar temas que Argendata ya tiene por provincia si Datina suma algo propio, y la primera ficha es la de emisiones (lista corta, 1), en la rama `claude/emisiones`. Las otras cuatro decisiones siguen pendientes, al final.

## Las reglas de este plan

- **Argendata es una lista de preguntas, no una fuente.** Su sitio dice que sus trabajos tienen licencia CC BY-NC-ND 4.0, y sus repositorios de datos y de código (`github.com/argendatafundar`, `data`, `etl` y `biblioteca`) son CC BY-NC-SA 4.0. Las dos prohíben el uso comercial, y Datina publica en CC BY 4.0, que lo permite: no se copian sus tablas, sus títulos, sus textos ni el diseño de sus gráficos. Su código se leyó solo para saber de qué base sale cada gráfico.
- **Tampoco sus intermediarios.** Muchas fuentes que cita Argendata ya son un paso intermedio, igual que Fundar: CEDLAS y SEDLAC "con base en EPH", Kozlowski y otros "con base en EPH", Our World in Data "con base en" Ember, el Energy Institute, el Global Carbon Budget o Copernicus, la Fundación Norte y Sur, el Atlas de Complejidad de Harvard y BACI (los dos rearman UN Comtrade) y la RICyT (junta lo que publica cada país). Datina va a la base de abajo: los microdatos de la EPH, el inventario de gases, CAMMESA, el INDEC, la Secretaría de Energía.
- **Lo académico va último.** Donde la única base es un trabajo académico (Maddison, Prados de la Escosura, Lattes, Pantelides, Salles, Kulfas y Salles) se dice así y no entra en la lista corta. Precedente: el autor aceptó fuentes académicas con licencia, citadas, solo donde no hay una oficial (las elecciones anteriores a 1983, `ELECCIONES_PROVINCIAS.md`).
- **Mejorar el análisis es hacer lo propio de Datina**: por provincia y por departamento, cruzable en Cruces, con el dato más nuevo que trae la actualización automática y con sus límites a la vista. Casi todo Argendata es del país entero o compara países, y muchas de sus series terminan en 2022 o 2023. Donde Argendata ya tiene el dato por provincia, se dice, y lo que suma Datina tiene que ser concreto (decisión 1).
- **Una fuente principal por indicador, la nacional** (regla de siempre). Las bases internacionales, solo para comparar con otros países, y la del productor original (la OMC, la OCDE, la ONU, la OIT), no la de un compilador.

## Cómo se relevó (1 de diciembre de 2026)

- Los 23 tópicos de `argendata.fund.ar`. La dirección `/topico` del pedido da "página no encontrada": los tópicos están en `/topico/<nombre>/` y se listan desde `/categorias/`.
- El índice `biblioteca/manifest.json`: 355 gráficos de 17 tópicos, más uno suelto de Cambio climático, con la fuente que declara cada uno. Turismo, Industria y Sistema tributario no están en el índice, e Inflación tiene solo cinco gráficos: se leyeron sus páginas. Transición energética, Emisiones y Cambio climático, de los textos de `biblioteca/topicos_md`.
- Cada fuente primaria de la lista corta se verificó ese día pidiendo el archivo (sin bajarlo entero) o abriendo su página. "A verificar" quiere decir que no se pudo abrir o que no se buscó todavía.
- Lo que Datina ya tiene, de `sitio/datos/catalogo.json` (295 tablas) y de `FUENTES` en `01_descargar.py`. Los organismos se nombran como en el Catálogo (SAGyP, SE, SINTA, OEDE, CIAM).

## Los 23 tópicos

| Tópico de Argendata | La base primaria que hay abajo | Qué tiene Datina | Qué puede sumar Datina |
|---|---|---|---|
| Población | Censos del INDEC (1869 a 2022), nacidos vivos de la DEIS, proyecciones del INDEC. Para comparar países, World Population Prospects (ONU) | Proyecciones por provincia, nacimientos, madres adolescentes, nombres, Migraciones y Migración interna | Fecundidad por provincia ("Después": Argendata ya la tiene de 2010 a 2023). Población de cada provincia en cada censo |
| Trabajo y participación laboral | EPH (microdatos), Encuesta Nacional de Uso del Tiempo 2021 (INDEC), censos | Empleo de las mujeres (Censo 2022), informalidad, desocupación, empleo registrado | Trabajo no pago por sexo y región (lista corta, 6) |
| Informalidad y desempleo | EPH. Para comparar países, la OIT | Informalidad (EPH, desde el cuarto trimestre de 2023), desocupación por aglomerado | Poco: ya está. Desocupación por edad y nivel educativo por región, si la muestra alcanza |
| Salarios e ingresos | EPH, Índice de salarios del INDEC, SIPA (OEDE) | Salario real registrado, salario privado por provincia, salario docente, salario mínimo | Cuánto menos gana un asalariado no registrado (lista corta, 7) |
| Pobreza | EPH (cuadros y microdatos del INDEC), censos para las NBI | Pobreza por región y ciudad, niñez, canastas, consultor de pobreza | NBI por provincia en cada censo ("Después": Argendata la tiene de 1980 a 2022, de CEDLAS). La serie empalmada desde 1992 es de CEDLAS: no se usa |
| Desigualdad | EPH (informe de distribución del ingreso y microdatos), Cuenta de generación del ingreso (INDEC) | Ingreso por persona por ciudad. El Gini solo del Banco Mundial, sin ficha | Desigualdad por región (lista corta, 7). Qué parte del ingreso va al trabajo (Cuenta de generación del ingreso, desde 2016) |
| Desarrollo humano | PNUD, por país. Por provincia no hay serie oficial al día | Tu índice, esperanza de vida por provincia | Nada por provincia (ya descartado, ver "Lo que no entra") |
| Crecimiento | INDEC (cuentas nacionales). Por provincia, la desagregación del valor agregado de la CEPAL y el Ministerio de Economía. Maddison (académico) para el largo plazo | Actividad económica, construcción, industria | Valor agregado por provincia y sector (lista corta, 4: Argendata ya lo tiene) |
| Estructura productiva | INDEC (Cuenta de generación del ingreso), SIPA (OEDE), CEP XXI (empleo por departamento y actividad) | Empresas por provincia y sector, aperturas y cierres | Empleo registrado por departamento y actividad (lista corta, 5) |
| Comercio exterior | INDEC. Para comparar países, la OMC o UN Comtrade | Sector externo y Rutas comerciales | Exportaciones de cada provincia por intensidad tecnológica ("Después") |
| Industria | INDEC (cuentas, IPI), SIPA (OEDE), CEPAL y Ministerio de Economía por provincia. Salles y Kulfas y Salles (académicos) para el largo plazo | IPI, empleo y actividad por sector | Peso de la industria en cada provincia y departamento (listas 4 y 5) |
| Agroindustria | Estimaciones agrícolas y stock bovino de la SAGyP, INDEC. FAOSTAT para comparar países | Soja por departamento, la cosecha en Rutas comerciales, carne, yerba y vino | Rinde por departamento (lista corta, 3). Vacunos por departamento ("Después") |
| Pesca y acuicultura | Desembarques de la SAGyP (por puerto, flota, especie y mes). FAO para comparar países | Desembarques por especie (CIAM), pesca continental | Desembarques por puerto ("Después") |
| Minería | Secretaría de Minería (SIACAM), INDEC (exportaciones por provincia), SIPA. USGS para comparar países | IPI minero, regalías (sobre todo de petróleo y gas) | Peso de la minería en cada provincia (listas 4 y 5). El SIACAM abierto no se actualiza desde 2023 |
| Servicios basados en el conocimiento | INDEC (servicios por tipo en la balanza de pagos), SIPA (OEDE, CEP XXI) | Servicios en Rutas comerciales | Empleo en software y servicios profesionales por departamento (lista corta, 5) |
| Turismo | SINTA (viajes de los hogares, ocupación hotelera, turismo internacional), INDEC (cuenta satélite, balanza de pagos), ANAC, SIPA. OMT para comparar países | Cuatro fichas del SINTA y el artículo del dólar | Turismo interno ("Después"). Empleo en ramas turísticas por departamento (lista corta, 5) |
| Inflación | INDEC (IPC y Encuesta de Gastos de los Hogares). Para 2007 a 2015, los IPC de San Luis y de CABA. FMI para comparar países | IPC por región, rubros, detalle, mayoristas, expectativas, "Tu inflación" | Precios regulados, estacionales y núcleo por región ("Después") |
| Gasto público | Ministerio de Economía (gasto consolidado por función y nivel de gobierno desde 1980: el provincial suma todas las provincias), DNAP (ejecución de cada provincia). FMI para comparar países | Ingresos y gastos de la Nación, obra pública, transferencias no automáticas, cargos | Gasto de cada provincia por función ("Después") |
| Sistema tributario | DNIAF (recaudación por impuesto, gasto tributario), DNAP (recaudación de cada provincia). OCDE para comparar países | Recaudación nacional por impuesto, recursos propios por provincia, coparticipación | Ingresos brutos sobre el valor agregado de cada provincia ("Después", sobre la lista 4) |
| Ciencia y tecnología | Dirección Nacional de Información y Estudios (Subsecretaría de Ciencia y Tecnología), CONICET en cifras. UNESCO y OMPI para comparar países | Nada | Inversión en I+D (Argendata ya la tiene de 2023) e investigadores por provincia (lista corta, 2) |
| Emisiones de gases de efecto invernadero | Inventario Nacional de Gases de Efecto Invernadero (nacional y por provincia). Global Carbon Project o EDGAR para comparar países, no Our World in Data | Nada | Emisiones por provincia y sector (lista corta, 1: Argendata ya muestra la composición por provincia) |
| Cambio climático | Servicio Meteorológico Nacional, Copernicus (ERA5), Met Office (HadCRUT5) | Temperatura media del país (CIAM) y de las bases antárticas | Temperatura y olas de calor por capital ("Después", a verificar) |
| Transición energética | Balance Energético Nacional (SE), CAMMESA. Energy Institute y Ember directos para comparar países | Demanda eléctrica por provincia, centrales, gas, subsidios, petróleo y gas | Matriz energética y generación contra consumo por provincia (lista corta, 8) |

## La lista corta, en orden

Primero lo que es por provincia o departamento, se cruza con otros datos, tiene su fuente primaria al día y verificada y cuesta poco bajar. Cada una es un PR, de a uno (un solo frente). La 1, la 2 y la 4 tratan temas que Argendata ya tiene por provincia: dependen de la decisión 1.

Lo que pide toda ficha nueva, además del gráfico: su variable por `agregar()` de `02_procesar.py`, su origen en `datos/manual/relaciones.json`, su tabla en el Catálogo, su par en `datos/manual/mismo_dato.json` si repite una variable de la tabla larga, el período en la descripción con `{{ruta}}` (para el aviso de dato atrasado), su entrada en `CRUCES_META` si es una tasa por provincia, y el inglés si su sección ya está traducida (Trabajo en `main`, Población y Migraciones en el PR #200). Las pruebas, las de `.claude/rules/pruebas.md` para datos y para fichas.

### 1. Emisiones de gases por provincia

**Hecha** el 1 de diciembre de 2026 en la rama `claude/emisiones`: `f-emisiones`, "¿Cuántas toneladas de gases de efecto invernadero emite cada provincia?", en Naturaleza y ambiente. Lo que cambió del plan: el título pide una cantidad ("¿Cuántos gases...?" se leía como cuántos tipos de gas), la aclaración va en la nota de la ficha y no en "Límites de estos datos" (que es de los artículos y las herramientas), no hay barras apiladas por sector (el uso de la tierra es negativo en cuatro provincias: la composición va en la evolución, el cuadro y "Ver tabla"), y en la evolución los procesos industriales y los residuos van en una sola línea porque las dos se pisaban. En los datos se escribe "CO2" (en Windows, el "₂" rompía 02 al escribir la salida en un archivo) y en el sitio, "CO₂". El inventario no sale todos los años (el sitio ofrece el de 2018 y el de 2022): el pie dice "Se actualiza con cada inventario", como el de los glaciares, y por eso la ficha no lleva aviso de dato atrasado. Lleva su bloque en "Para entender los datos" de Naturaleza. No lleva tarjeta en "En cifras": esa fila tiene doce, armadas en tandas parejas.

- **Pregunta**: "¿Cuántos gases de efecto invernadero emite cada provincia?" (Naturaleza y ambiente).
- **Fuente**: Inventario Nacional de Gases de Efecto Invernadero y Monitoreo de Medidas de Mitigación (`inventariogei.ambiente.gob.ar`, del área de Ambiente nacional: el nombre del organismo, a confirmar al armar la ficha). `https://inventariogei.ambiente.gob.ar/files/desagregacion-provincial_hasta_2022.xlsx` (1,4 MB) e `inventario-nacional-gei-emisiones_hasta_2022.xlsx` (0,6 MB) en la misma carpeta, los dos del 26 de marzo de 2025 (verificados). El país de 1990 a 2022 por sector y por gas, y cada provincia por sector (los años de la desagregación, a confirmar al abrirla). Es el inventario más nuevo: los inventarios de gases salen con dos o tres años de demora.
- **Qué tiene Argendata**: la composición por sector de cada provincia en un año y un cruce de las emisiones con el producto por habitante.
- **Qué suma Datina**: las emisiones por habitante con la población del mismo año, el mapa, la serie de cada provincia si la desagregación trae varios años, y su lugar en Cruces junto a los demás indicadores provinciales. Con la lista 4, las emisiones por unidad de valor agregado.
- **Trampas**: la desagregación provincial asigna cada emisión a la jurisdicción donde ocurre, con los datos de actividad que se pueden ubicar, y lo tiene que decir la nota de la ficha. Agricultura, ganadería y uso de la tierra cambian mucho con la deforestación (se cruza con "¿Cuánto monte natural perdió cada provincia?", de MapBiomas). La metodología de la desagregación (`Metodologia_INGEI_por_jurisdiccion-new.pdf`, en la página de resultados) confirma que cada central eléctrica cuenta en la provincia donde está, aunque la electricidad se use en otra, y que lo que no se puede ubicar o es del Estado nacional queda "sin asignar".
- **Lo que mostraron los archivos** (1 de diciembre de 2026): la desagregación trae cada provincia de 2010 a 2022 por sector y categoría. Las 24 jurisdicciones más lo sin asignar dan exacto el total del país en cada año, y ese total es igual al del archivo nacional. En 2022, el país emitió 400,9 millones de toneladas de CO₂ equivalente, y 48,9 (12%) quedaron sin asignar: parte de la energía, buena parte de la industria del cemento, el acero y el aluminio, los gases refrigerantes y parte de los suelos agrícolas. En cinco jurisdicciones el uso de la tierra absorbió más de lo que emitió. El organismo que figura en el archivo es la Subsecretaría de Ambiente, y los gases se pasan a CO₂ equivalente con los potenciales de calentamiento a 100 años del Quinto Informe del IPCC.
- **Comparar con otros países** (opcional): Global Carbon Project o EDGAR (Comisión Europea), directos.
- **Descarga a aprobar**: los dos archivos, 2 MB.

### 2. Ciencia y tecnología por provincia

- **Preguntas**: "¿Cuánto se invierte en investigación y desarrollo en cada provincia?" y "¿Cuántas personas investigan en cada provincia?" (la sección es la decisión 5).
- **Fuente**: Dirección Nacional de Información y Estudios, Subsecretaría de Ciencia y Tecnología, Sistema Integrado de Indicadores (`https://www.argentina.gob.ar/ciencia/indicadores-cti/datasets`, 95 tablas). En `https://www.argentina.gob.ar/sites/default/files/`: `06._inversion_provincia.csv` (11 KB, 2004 a 2024, en pesos corrientes) y `12._ejc_funcion_provincia.csv` (60 KB, 2003 a 2024, personas en equivalente a jornada completa, investigadores y becarios aparte del personal técnico), los dos del 29 de diciembre de 2025 (verificados). Para el CONICET por provincia y por sexo, CONICET en cifras (`https://cifras.conicet.gov.ar`, la página responde: la tabla, a verificar).
- **Qué tiene Argendata**: la inversión en I+D por provincia y por habitante, de 2023.
- **Qué suma Datina**: 2024, la serie de 20 años descontada la inflación, los investigadores por provincia (cada 1.000 personas activas, con la EPH o el censo) y su lugar en Cruces.
- **Trampas**: los CSV vienen separados con punto y coma, con columnas vacías que dicen `#¡REF!` y valores "N/D": leerlos con cuidado y probar que las provincias sumen el total del país. La inversión se cuenta donde se ejecuta, y un organismo nacional con sede en CABA infla a CABA. Los pesos corrientes se pasan con el IPC.
- **Descarga a aprobar**: los dos archivos, 71 KB.

### 3. Rinde por departamento

- **Pregunta**: "¿Cuánto rinde una hectárea en cada departamento?" (Naturaleza y ambiente, junto a la soja).
- **Fuente**: estimaciones agrícolas de la SAGyP, el mismo archivo que Datina ya baja (`magyp_estimaciones_agricolas.csv`), que trae por departamento, cultivo y campaña la superficie sembrada y la cosechada, la producción y el rendimiento en kilos por hectárea. **Sin descarga nueva.**
- **Qué tiene Argendata**: el rinde del país de maíz, soja y trigo desde 1969.
- **Qué suma Datina**: el mapa por departamento de los cultivos principales y cómo cambió de una campaña a otra, con la sequía de 2022/23 a la vista.
- **Trampas**: el rinde es producción sobre superficie cosechada, no sembrada (la columna de la fuente tiene que dar lo mismo que la cuenta). Son campañas, no años (el aviso de dato atrasado ya las entiende). Los departamentos con poca superficie se cortan, como en la soja.

### 4. Valor agregado por provincia y sector

- **Pregunta**: "¿Qué parte de la economía de cada provincia es agro, industria, minería o servicios?" (Tu provincia y Precios y actividad), y el producto por habitante de cada provincia en Cruces.
- **Fuente**: CEPAL y Ministerio de Economía, "Desagregación provincial del valor agregado bruto de la Argentina, base 2004". Argendata la usa hasta 2022 en Crecimiento y hasta 2023 en Industria. El pedido automático al repositorio de la CEPAL dio 403: **a verificar** a mano, o la copia del Ministerio de Economía ("datasets provinciales y sectoriales").
- **Qué tiene Argendata**: el producto por provincia y por habitante, por sector y por región, y su peso en el país desde 1895 con una serie académica.
- **Qué suma Datina**: es el denominador que les falta a varias fichas y cruces: ingresos brutos sobre el valor agregado, emisiones por unidad de valor agregado, inversión en I+D sobre el producto, exportaciones sobre el producto. Y la estructura de cada provincia en su página.
- **Trampas**: el INDEC no publica producto por provincia: es una estimación de la CEPAL con el Ministerio de Economía (decisión 3). Las direcciones de estadística de cada provincia publican su propio producto con otros métodos: no se mezclan.
- **Descarga a aprobar**: tamaño a verificar.

### 5. Empleo y establecimientos por departamento y actividad

- **Pregunta**: "¿Qué actividades dan empleo registrado en cada departamento?" (Sector privado, y capas nuevas del mapa de Departamentos). De la misma tabla salen las piezas por departamento de Industria, Servicios basados en el conocimiento, Turismo y Minería.
- **Fuente**: CEP XXI (Centro de Estudios para la Producción, Ministerio de Economía), Mapa productivo-laboral, con datos del SIPA. `https://cdn.produccion.gob.ar/cdn-cep/establecimientos-productivos/Datos_por_departamento_y_actividad.csv` (10,5 MB, verificado). Columnas: año, departamento, provincia, actividad (CLAE de 6 dígitos), empleo, establecimientos y empresas exportadoras. **Trae solo 2021 y 2022**: el archivo se volvió a subir el 2 de junio de 2026, pero sus datos no pasan de 2022.
- **Qué tiene Argendata**: la densidad de empresas y el empleo turístico por provincia.
- **Qué suma Datina**: por departamento, en el mapa, con el peso de cada sector en el empleo de cada lugar. Es el dato más nuevo que hay por departamento, y la ficha tiene que decir que es de 2022.
- **Trampas**: es empleo asalariado registrado del sector privado (sin el Estado, sin monotributistas, sin informales), y hay que decirlo en cada vista. Falta confirmar cómo asigna el CEP XXI el empleo de una empresa con varios establecimientos y si oculta celdas chicas por secreto estadístico. Las listas se cortan en los departamentos chicos, como hoy. Hay otro archivo por sexo de 96 MB: no hace falta para empezar. Antes de armar, buscar si la OEDE o el CEP XXI publican algo por departamento más nuevo.
- **Descarga a aprobar**: 10,5 MB, resumido al bajar (como el SNIC por departamento). Se baja una vez: no cambia.

### 6. Trabajo no pago

- **Pregunta**: "¿Cuántas horas por día dedican mujeres y varones al trabajo no pago?" (Trabajo).
- **Fuente**: INDEC, Encuesta Nacional de Uso del Tiempo 2021, cuadros de resultados definitivos: `https://www.indec.gob.ar/ftp/cuadros/sociedad/resultados_definitivos_enut_2021.xls` (1 MB, del 4 de octubre de 2022, verificado). Los cortes por región, a confirmar al abrirlo. Los microdatos también están en el INDEC.
- **Qué tiene Argendata**: el trabajo no pago por sexo, edad y educación para el país.
- **Qué suma Datina**: por región, y al lado de "¿Dónde tienen más empleo las mujeres?" (Censo 2022) en el artículo de ese tema.
- **Trampas**: es de un solo año (2021, con efectos de la pandemia todavía): no lleva serie, y la ficha tiene que decir que no hay una encuesta más nueva. Trabajo ya está en inglés: lleva su texto en `scripts/en/`.
- **Descarga a aprobar**: 1 MB.

### 7. Ingresos y desigualdad con los microdatos de la EPH

- **Preguntas**: "¿Cuánto menos gana un asalariado no registrado?" (Trabajo) y "¿Cuánta desigualdad de ingresos hay en cada región?" (Pobreza y hogares).
- **Fuente**: EPH, bases usuarias del INDEC. `01_descargar.py` las baja en cada actualización (las lee `eph_antiguedad` para la antigüedad y la informalidad) pero no las guarda: guarda solo los resúmenes. Para la evolución del salario no registrado, el Índice de salarios del INDEC, que Datina ya tiene en `datos/crudo/indec_indice_salarios.csv` (columna `IS_sector_no_registrado`).
- **Qué tiene Argendata**: series armadas por CEDLAS y por un trabajo académico con la misma EPH.
- **Qué suma Datina**: el cálculo propio con las bases, por región y por aglomerado donde la muestra alcanza, con el último trimestre.
- **Trampas**: muestras chicas por aglomerado (se juntan cuatro trimestres, como en la informalidad). Los ingresos de la EPH son declarados y los más altos quedan cortos, así que la desigualdad medida es menor que la real. Si el INDEC publica el Gini por región en su informe de distribución del ingreso, el cálculo tiene que dar lo mismo, como la informalidad dio las tasas de su cuadro 1.1. Si publica solo el total de los aglomerados, el control es ese total y las regiones no tienen uno oficial: a verificar.
- **Descarga**: ningún archivo nuevo en la actualización, pero sí una función de resumen nueva en `01_descargar.py`. Para armarla en la computadora hay que bajar las bases de cuatro trimestres del INDEC (a aprobar) o correr la actualización sobre la rama del PR. La parte del Índice de salarios no necesita nada.

### 8. La energía del país y la de cada provincia

- **Preguntas**: "¿De qué fuentes sale la energía que usa la Argentina?" y "¿Qué provincias generan más electricidad de la que consumen?" (Energía).
- **Fuente**: Balance Energético Nacional, SE (`https://www.argentina.gob.ar/economia/energia/planeamiento-energetico/balances-energeticos`, verificada: enlaza los balances de 2021 a 2025, el de 2025 provisorio, y balances provinciales sueltos: Buenos Aires de 2015 a 2023 y otras cinco provincias de 2015 y 2016). Los balances anteriores a 2021 y la generación por provincia de CAMMESA, **a verificar** (Datina ya baja de CAMMESA la demanda por provincia).
- **Qué tiene Argendata**: la matriz y la generación de la Argentina con el Energy Institute y Ember a través de Our World in Data, y la potencia renovable por región de CAMMESA.
- **Qué suma Datina**: el balance oficial del país, y por provincia la generación contra la demanda que ya publica.
- **Trampas**: el balance viene en una planilla por año y en miles de toneladas equivalentes de petróleo: la serie se arma con cuidado. Los balances provinciales no están para todas: no sirven para comparar.
- **De paso**: `f-centrales` compara la eólica y la solar con la OCDE con datos de Ember "publicados por Our World in Data", y los puntajes de PISA también llegan por Our World in Data (`02_procesar.py`). Pasar las dos a la fuente original es un cambio chico en el mismo sentido.

## Después

Con la fuente verificada en parte, o que esperan una de la lista corta:

- **Desembarques de pescado por puerto**: SAGyP (`https://www.magyp.gob.ar/sitio/areas/pesca_maritima/desembarques/`, verificada: tablas por puerto, flota, especie y mes hasta 2026, en páginas que se leen de a una). Un mapa de puertos. Hoy Datina usa los desembarques por especie del CIAM.
- **Turismo interno, quién viaja y adónde**: Encuesta de Viajes y Turismo de los Hogares, SINTA. El portal de datos del SINTA dio 403 en la página de los microdatos: a verificar (Datina ya baja de ese portal otras tablas).
- **Ingresos brutos sobre el valor agregado de cada provincia**: la DNAP, que Datina ya baja (ingresos brutos y total de cada provincia desde 1984), sobre la lista 4. Argendata lo tiene de 2023.
- **Gasto de cada provincia por función** (educación, salud, seguridad): la DNAP publica la ejecución de cada provincia por trimestre (hasta el segundo de 2026), y falta confirmar que la abra por función. El archivo del Ministerio de Economía de "gasto público provincial" suma todas las provincias: no sirve para compararlas.
- **Fecundidad por provincia**: la tasa global, con los nacimientos por edad de la madre de la DEIS y las mujeres por edad de las proyecciones del INDEC. Argendata la tiene de 2010 a 2023: lo propio sería el cálculo con la población de las proyecciones base 2022, el último año de la DEIS y Cruces (decisión 1).
- **NBI por provincia en cada censo** de 1980 a 2022: Argendata la tiene, de CEDLAS. Lo propio sería tomarla de los cuadros del INDEC, y por departamento en 2022 (decisión 1).
- **Exportaciones de cada provincia por intensidad tecnológica**: `03.a_expo_prov_it_sector_datos.csv` (138 KB, del 20 de marzo de 2026, verificado), de la misma Dirección que la lista 2. A mirar qué clasificación usa.
- **Minería por provincia**: los archivos abiertos del SIACAM no se actualizan desde 2023 (las exportaciones, desde enero, y el empleo, desde diciembre). Buscar la fuente al día de la Secretaría de Minería, o usar la lista 5 para el empleo y el INDEC para las exportaciones.
- **Vacunos por departamento**: SAGyP. La página de informes responde, los archivos a verificar.
- **Precios regulados, estacionales y núcleo por región**: las categorías del IPC del INDEC.
- **Población de cada provincia en cada censo desde 1869** (INDEC).
- **Temperatura y olas de calor por capital**: Servicio Meteorológico Nacional, a verificar qué publica en datos abiertos.

## Lo que no entra

- **Desarrollo humano por provincia**: ya descartado (el IDH provincial del PNUD es de 2016, según `docs/historico/etapas-previas.md`, y el de Global Data Lab tiene seis regiones, según `PLAN_MEJORA.md`).
- **Series largas armadas por académicos o fundaciones** (el producto desde 1820, la industria desde 1914, la inflación desde 1935 con la Fundación Norte y Sur), salvo la decisión 4.
- **Comparaciones de América Latina con SEDLAC o CEDLAS**: son una armonización académica de las encuestas. Si hace falta comparar, la CEPAL (CEPALSTAT) o la OIT.
- **Pobreza multidimensional**: el INDEC no la publica, y un índice propio sería otra decisión.
- **Lo que Datina ya cubre mejor**: el comercio exterior (Sector externo y Rutas comerciales), la inflación por región y la pobreza oficial.

## Decisiones del autor

Las decisiones 1 y 2, respondidas el 1 de diciembre de 2026 ("Sí, por emisiones"): la propuesta de la 1 (se trata un tema que Argendata tiene si Datina suma algo propio) y empezar por las emisiones. Las demás, pendientes.

1. **La regla de septiembre de 2026** (`docs/historico/etapas-previas.md`, "Datos provinciales que no están en Argendata") pedía no duplicar lo que Argendata tiene por provincia: producto por habitante, NBI, fecundidad, informalidad, empleo, I+D y pernoctes. Hoy Argendata también tiene las emisiones de cada provincia. Este pedido la cambia en parte. Propuesta: se puede tratar un tema que Argendata tiene si Datina suma algo concreto (provincia o departamento, fuente primaria, dato más nuevo o cruce), y cada ficha lo dice en este plan. La otra opción es mantenerla: deja afuera o achica la 1, la 2 y la 4 de la lista corta y, de "Después", la fecundidad, las NBI y los ingresos brutos.
2. **Por cuál empezar.** Con la propuesta de la decisión 1: las emisiones por provincia (tema nuevo en Datina, fuente verificada, 2 MB). Sin ella: el rinde por departamento (Argendata lo tiene solo del país, y no necesita descarga).
3. **El valor agregado por provincia de la CEPAL y el Ministerio de Economía**: el INDEC no publica producto por provincia. ¿Se usa como fuente principal por provincia, con la aclaración?
4. **Fuentes académicas para el largo plazo**: no (propuesta), o solo citadas y con licencia donde no hay una oficial, como en las elecciones anteriores a 1983.
5. **Ciencia y tecnología**: una sección nueva o dentro de Educación.
6. **Dónde sube este plan**: va con la ficha de las emisiones, en la rama `claude/emisiones`, en su propio commit.
