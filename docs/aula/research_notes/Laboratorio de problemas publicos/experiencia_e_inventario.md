# Laboratorio de problemas públicos: qué hay, qué falta y qué experiencia conviene

Fecha: 1 de enero de 2027. Repositorio leído en el commit `46f17d4d5`, sin modificar código. Marcas:
- **[leído]**: se abrió la página. **[resumen]**: se leyó el resumen del paper. **[buscador]**: solo lo que dio el buscador, abrir antes de citar en público.
- **[medido]**: cuenta hecha para esta nota con los archivos del repositorio, desde los datos ya corregidos. Repetir antes de publicar una cifra.

Las cifras de distancia son posteriores a la corrección de 84 hospitales. Reemplazan a las de `problemas_en_datina.md` donde difieren.

## Respuesta corta

1. El laboratorio ya tiene su primer experimento posible: **poner un hospital imaginario en el mapa y ver a quién acerca y a quién no**. Los datos y las bibliotecas están. Falta publicar la distancia de cada escuela y construir la pantalla.
2. No conviene hacer una pantalla para elegir entre ocho metodologías. Los métodos ordenan el recorrido por dentro. El chico ve una pregunta, una cosa para mover y un resultado.
3. El nombre choca: `laboratorio.html` ya existe y es otra cosa.
4. El simulador no funciona igual en todas las provincias. En Chaco, el mejor punto baja una sola secundaria rural del límite de 30 km. En Jujuy, diez. Hay que elegir bien el caso de arranque.

---

# Parte A. Inventario

## A1. Qué es hoy `laboratorio.html`

**Citado**
- Es una galería de piezas visuales, inspirada en The Viz Lab de USAFacts. Su título es "¿Cómo se ve la Argentina dato por dato?" (`scripts/plantilla.html:326-338`).
- Tiene tres piezas: jueces de la Corte Suprema, pozos de Vaca Muerta, y natalidad con mortalidad infantil (`scripts/plantilla.html:339-376`). Cada una es un gráfico, un texto corto y un enlace.
- No se formula una hipótesis, no se cambia un supuesto y no se guarda un trabajo. Es para mirar.
- Está en el menú Historias (`scripts/03_construir_sitio.py:788`), con versión en inglés. 142 archivos HTML de `sitio/` (sin contar los de `sitio/en/`) enlazan a ella [medido].
- "Laboratorio" se usa además en la lupa (`scripts/datina.js:6434-6438`), en las migas (`03_construir_sitio.py:1548`) y como nombre de un plan interno (`docs/roadmap/DATINA_LAB.md`).

**Inferencia: sí, choca**
- Dos cosas llamadas "Laboratorio" confunden en la lupa, el menú y la conversación con docentes.
- Propuesta: la página nueva en otra dirección, por ejemplo `/laboratorio-de-problemas`. La actual conserva su dirección y cambia el nombre visible a "Piezas visuales". No reutilizar la dirección vieja para otra cosa: rompe enlaces.
- El cambio toca menú, lupa, migas, Catálogo, inglés y pruebas. Es chico, pero necesita el sí del autor.

## A2. Piezas que se pueden reutilizar

| Pieza | Dónde | Qué sirve | Límite |
|---|---|---|---|
| Mapa de escuelas y hospitales | `scripts/partes/provincia.js:355-610`, marcado en `plantilla.html:193-224` | Leaflet en lienzo, buscador, tabla y ficha de cada punto | Muestra escuelas **o** hospitales (`provincia.js:367`). Lo elegido no queda en la dirección |
| Manejo táctil | `provincia.js:519-521` | Un dedo baja la página, dos mueven el mapa | Arrastrar un hospital con el dedo chocaría con esto. Mejor tocar para ubicar |
| Distancia por escuela | `km_hospital` y `km_terapia` en `datos/manual/establecimientos/escuelas.csv`, fórmula en `scripts/establecimientos.py:458-467` | Ya calculada, con hospitales de cualquier provincia | **No se publica**: falta en `COLUMNAS`, `scripts/establecimientos_sitio.py:33` |
| Cruces | `scripts/datina.js:3405-3424` (estado), `:3588-3595` y `:3702` (sacar una provincia), `:3426-3441` (correlación) | Sacar un punto y ver cómo cambia la relación. Ya va en el enlace (`?cf=02,94`) | Solo 24 provincias. Es densa para empezar |
| Departamentos | `scripts/partes/departamentos.js:54-98` | Buscar el propio y ver en qué quinto del país queda | Un indicador y un departamento por vez, sin comparar dos |
| Migración interna | `scripts/mudanzas.js:428-436` | Mapa por departamento y estado en el enlace | Herramienta aparte de `datina.js` |
| Explorador de relaciones | `scripts/relaciones.js:425-436` | De dónde sale cada dato | Muestra relaciones entre fuentes, **no causas**. No sirve como mapa de causas de un problema |
| "Ver tabla" | `scripts/datina.js:131-142` | Alternativa accesible a cada gráfico | Hay que escribir la tabla del experimento |
| Imagen PNG | `scripts/datina.js:4700-4737` | Gráfico con título, texto y fuente | Trabaja con fichas. Un mapa con fondo de otro sitio no está resuelto |
| Copiar enlace y vista en la dirección | `scripts/datina.js:4774`, `:4835`, `:6708-6730` | Base para compartir un experimento | El experimento necesita sus propios parámetros |
| Impresión | `scripts/datina.js:6701-6706` | Dibuja todo y agrega la dirección | Está hecha para fichas |
| Cuadernillo | `scripts/aula_cuadernillo.py` | Hojas de un departamento con sus distancias ya controladas | No está en el sitio ni se probó en un aula |
| API y MCP | `functions/_datos/datos.mjs:177-200`, `functions/api/mcp.js` | Consultas de programas o de una IA | No hacen falta para el laboratorio. Alcanza con archivos fijos |

## A3. Peso real [medido]

| Archivo | Sin comprimir | Comprimido (gzip) |
|---|---|---|
| Escuelas y hospitales: la provincia más chica, Tierra del Fuego | 15 KB | 5 KB |
| Chaco | 221 KB | 65 KB |
| Santa Fe | 366 KB | 102 KB |
| Córdoba | 452 KB | 131 KB |
| **Buenos Aires, la más pesada** | 1.470 KB | **407 KB** |
| Las 24 | 4,9 MB | no hace falta bajarlas juntas |
| Versión mínima (punto, distancia, nivel, departamento, localidad): Chaco | 72 KB | 14 KB |
| Versión mínima: Buenos Aires | 459 KB | 111 KB |
| Hospitales de todo el país, solo punto y provincia | 27 KB | 9 KB |
| Leaflet, código y estilos | 161 KB | 45 KB |

- Sumar la distancia a la tabla actual de Buenos Aires la lleva de 407 a 428 KB.
- El peso de las páginas es mayor que el de estos datos: `laboratorio.html` baja 1.283 KB y `departamentos.html` 1.123 KB, según `scripts/peso_paginas.json`. Casi todo es lo común (`fichas.js` 256 KB, `datina.js` 179 KB, D3 92 KB, estilos 75 KB).
- **Inferencia**: una página aparte, que no pida `fichas.js`, podría quedar cerca de 200 a 300 KB más el fondo del mapa. Es una estimación. El fondo del IGN se baja aparte y tiene que ser optativo: los límites de los departamentos alcanzan para ubicarse.

## A4. Qué problemas sirven por debajo de la provincia

Entran en el laboratorio solo los que tienen unidades suficientes para experimentar.

| Problema | Archivo | Unidades | ¿Sirve? |
|---|---|---|---|
| **Distancia al hospital** | `datos/manual/establecimientos/escuelas.csv` y `hospitales.csv` | 35.338 escuelas con distancia y 1.467 hospitales con punto. 3.450 secundarias rurales | **Sí, el mejor.** Baja al edificio |
| Cómo se vive: gas, leña, hacinamiento, techos | `sitio/datos/departamentos.csv`, `vivienda_departamentos.csv` | 527 departamentos | Sí, sin mostrar "los peores" |
| Lugares que crecen o pierden población | `sitio/datos/mudanzas_departamentos.csv` | 525 comparables de 527, 28 perdieron población | Sí |
| Brecha de empleo entre mujeres y varones | `sitio/datos/empleo_mujeres_departamentos.csv` | 527 | Sí |
| Trabajo de jóvenes | `datos/manual/censo2022_actividad.csv`, no publicado con ese detalle | 527, por sexo y edad | Sí, después de publicarlo |
| Muertes en el tránsito | `sitio/datos/departamentos.csv`, columna `viales` | 527 | Solo para enseñar números chicos, con cuidado |
| Aprendizaje en primaria | `sitio/datos/aprender_departamentos.csv` | 514 | Con cuidado: 6.° grado, riesgo de estigma |
| Soja | `sitio/datos/soja_departamentos.csv` | 287 | Útil en Geografía, no es un problema por sí solo |
| Cloacas, agua, internet, abandono, vacunas, bosque | `censo2022_provincias.csv`, `abandono_provincias.csv`, `vacunas_provincias.csv`, `cobertura_suelo_provincias.csv`, en `sitio/datos/` | **24 provincias** | Para elegir problema y salir a medir. No para hablar de un barrio |

Aviso para una vista por departamento: 457 de los 527 tienen alguna secundaria rural, pero solo 243 tienen cinco o más [medido]. El experimento tiene que empezar por provincia y permitir acercarse.

## A5. Qué puede hacer un chico cambiando un supuesto

**1. Mover un hospital imaginario.** Secundarias rurales, línea recta. Se probó cada secundaria rural de la provincia como lugar posible [medido].

| Provincia | A más de 30 km hoy | Con el punto que más ayuda a cruzar ese límite | La más lejana, antes y después con ese punto |
|---|---|---|---|
| Jujuy | 36 de 109 | 10 dejan de estarlo (Casa Colorada) | 99,8 a 79,3 km |
| Corrientes | 17 de 130 | 8 (Pago Redondo) | 51,7 a 40,8 km |
| Santiago del Estero | 86 de 417 | 14 (Antilo) | 51,7 km, sin cambio |
| Buenos Aires | 41 de 419 | 6 (Oriente) | 55,1 km, sin cambio |
| Santa Fe | 14 de 212 | 3 (Gregoria Pérez de Denis) | 61,5 km, sin cambio |
| Chaco | 5 de 77 | 1 (Miraflores) | 52,1 km, sin cambio |

- Hallazgo para la clase: **el lugar que ayuda a más escuelas puede no cambiarle nada a la más lejana**. Pasa en cuatro de estas seis provincias.
- Puntos de ubicación aproximada entre esas escuelas: Jujuy 9,2%, Corrientes 52,3%, Santiago del Estero 88,0% [medido]. Por eso ni Corrientes ni Santiago convienen para empezar.
- No es un óptimo real: solo se probaron lugares donde hay una secundaria rural, y no se miró camino, población ni costo.

**2. Mover el umbral de kilómetros.** Cambia qué provincia parece peor [medido]:
- A más de 10 km: Santa Fe 75,5% (160 de 212) y Río Negro 64,7% (33 de 51).
- A más de 30 km: Santa Fe 6,6% (14 de 212) y Río Negro 45,1% (23 de 51).
- Con un corte gana una y con el otro, la otra. Pregunta: ¿quién decide qué es "lejos"? Para el país: 64,9% a más de 10 km, 31,8% a más de 20, 13,8% a más de 30 y 3,3% a más de 50.

**3. Sacar los datos dudosos.** Sin las escuelas de ubicación aproximada, las que están a más de 30 km pasan de 13,8% (477 de 3.450) a 12,5% (326 de 2.604) [medido]. La afirmación general resiste. En una provincia con muchos puntos aproximados puede no resistir.

**4. Promedio contra mediana.** En Chubut la distancia media de las secundarias rurales es 23,0 km y en Santiago del Estero 19,3. Con la mediana el orden se invierte: 12,3 en Chubut y 17,1 en Santiago del Estero [medido]. En Chubut unas pocas escuelas muy lejanas suben el promedio.

**5. Comparar lugares chicos.** Los 20 departamentos con la tasa de muertes viales más alta están todos en la mitad menos poblada. Con las más bajas pasa casi lo mismo: 21 departamentos tienen cero, y 20 de ellos están en esa misma mitad [medido]. Muestra el efecto de los números chicos. Usar "un departamento", sin nombres.

**6. Predecir y contrastar.** "¿Dónde pondrías el hospital para que más escuelas queden a menos de 30 km?". Se elige sin ver el resultado, se escribe por qué, se prueba y se explica la diferencia. Sin puntaje.

**7. Sacar un caso extremo de una relación.** Entre departamentos, cocinar con leña y hacinamiento tienen una correlación de 0,58. Sin los tres departamentos con más leña, baja a 0,47 [medido]. Sigue, más débil. No prueba que una cosa cause la otra.

## A6. Qué falta

| Falta | Tamaño estimado |
|---|---|
| Publicar `km_hospital` y las dos capas a la vez | Chico |
| Página propia liviana, con una pregunta, una perilla y un resultado | Mediano |
| Estado del experimento en la dirección, hoja imprimible y archivo para seguir otro día | Chico a mediano |
| Lista o buscador para elegir lugar sin mouse ni mapa | Chico |
| Salitas sin internación | Mediano: volver a leer y controlar el registro. Hasta entonces no se puede simular una salita |
| Caminos, tiempo de viaje y cantidad de alumnos | Grande. No prometerlo. Lo puede medir el grupo para su caso |
| Un caso con su evidencia para cada tipo de solución | Mediano, trabajo editorial |
| Responsable de cada decisión por provincia | Mediano, trabajo editorial |

## A7. Huecos del inventario
- Nada se midió en un celular barato ni en un proyector.
- El tamaño de las tareas es estimación.
- Los experimentos 3, 4, 5 y 7 se calcularon una sola vez. Los puntos del hospital imaginario y los cortes de 10 y 30 km de las provincias nombradas se repitieron con un segundo programa.

---

# Parte B. Experiencia de usuario

## B1. Qué dice la evidencia

**Guía corta, pero no cero**
- PhET, 210 universitarios, mismo simulador con tres hojas de trabajo. El uso de funciones no indicadas fue 85% con guía liviana, 68% con guía media y **9% con guía pesada**. — [Chamberlain et al., 2014](https://consensus.app/papers/details/w:76004f6b-6631-48fc-982c-145702680b40/?utm_source=claude_desktop) [resumen]. Mide exploración, no aprendizaje.
- Con unas 250 entrevistas, PhET concluye que funciona mejor una guía "mínima pero no nula" (traducción). — [Adams et al., 2008](https://consensus.app/papers/details/w:298483bd-2d14-4d02-a4df-93be140409c0/?utm_source=claude_desktop) [resumen]
- PhET llama "andamiaje implícito" a guiar con lo que la pantalla permite y limita, no con texto. — [Moore, Herzog y Perkins, 2013](https://arxiv.org/pdf/1306.6544) [buscador]
- Metaanálisis de 72 estudios: guiar la indagación mejora las actividades (d = 0,66), el desempeño (d = 0,71) y el aprendizaje (d = 0,50). — [Lazonder y Harmsen, 2016](https://consensus.app/papers/details/w:a76adb2f-a630-44bb-b41b-9c989c3f1d3f/?utm_source=claude_desktop) [resumen]
- Los dos resultados no se contradicen: uno mide cuánto se explora y el otro cuánto se logra. La libertad total no alcanza y la receta mata la exploración.

**Ayuda para formular hipótesis y experimentos**
- Go-Lab ofrece un armador de hipótesis con palabras para combinar. Su informe de pruebas dice que dar conceptos ya definidos funcionó mejor que pedir que los armen de cero, y que las herramientas ayudaron más a quienes sabían menos. — [Go-Lab, D8.3](https://premium.golabz.eu/sites/premium/files/inline-files/Go-Lab_D8.3-ilovepdf-compressed.pdf) [buscador, el documento no abrió]. Es un informe del propio proyecto.
- En secundaria, la herramienta para diseñar experimentos dio más aprendizaje a quienes tenían poco conocimiento previo. — [van Riesen et al., 2018](https://link.springer.com/article/10.1007/s11423-017-9568-4) [buscador]. En otro estudio, con 147 preuniversitarios, no hubo diferencias generales. — [van Riesen et al., 2018b](https://research.utwente.nl/en/publications/the-influence-of-prior-knowledge-on-experiment-design-guidance-in/) [buscador]
- Trabajos anteriores con armadores de hipótesis mejoraron la hipótesis escrita y no la nota final. — [van Joolingen et al., 2007](https://ris.utwente.nl/ws/files/6459573/Joolingen07issues.pdf) [buscador]

**Predecir antes de ver**
- Predecir aumenta la sorpresa y la atención a la respuesta. La revisión se limita a aprender datos simples, no a cambiar ideas. — [Brod, 2021](https://link.springer.com/10.3758/s13423-021-01904-1) [buscador]
- En contra: con gráficos del tipo "dibujá la tendencia" hubo más sorpresa y no más recuerdo ni cambio de opinión. — Rogha et al., 2024, ya relevado en `plataformas_y_patrones.md`.
- Desmos propone pedir una predicción y mostrar el resultado en una pantalla posterior, para que no se avance a puro tanteo. — [Guía de Desmos, 2021](https://blog.desmos.com/articles/desmos-guide-to-building-great-digital-math-2021/) [buscador, recomendación del proveedor]

**Interactividad**
- Una revisión en Distill reúne indicios de más interés, recuerdo y aprendizaje, pero advierte que la evidencia es limitada y que la interactividad puede distraer. Recoge que en el New York Times solo una parte de los lectores interactuaba, y que otros estudios ven más uso cuando es el centro del mensaje. — [Hohman et al., 2020](https://distill.pub/2020/communicating-with-interactive-articles/) [leído]
- Parable of the Polygons pone a la persona a ejecutar la regla y ver cómo un sesgo chico produce segregación. Distill lo describe, no lo evalúa. — [misma fuente](https://distill.pub/2020/communicating-with-interactive-articles/) [leído]
- Más de 600 adultos: las simulaciones mejoraron la comprensión de la IA y su transferencia. La participación sola no predijo el aprendizaje. — [Preprint, 2025](https://arxiv.org/html/2507.21090v1) [buscador]

**Revisar la propia explicación**
- WISE se basa en mostrar las ideas propias, sumar nuevas, distinguirlas con evidencia y reflexionar. En un estudio reciente con 610 estudiantes y 11 docentes, las explicaciones mejoraron de la primera versión a la revisada. — [publicaciones de WISE](https://wise-research.berkeley.edu/publications/) [buscador, falta confirmar el estudio exacto]
- El docente pesa: en una tesis sobre cuatro docentes que usaban WISE por primera vez, solo uno lo usó como estaba previsto, y en su forma más básica. — [tesis](https://escholarship.org/content/qt2fp19151/qt2fp19151.pdf?t=nxjl8a) [buscador]

**Our World in Data, Gapminder, Seeing Theory y CODAP**
- OWID tiene materiales para enseñar, y su propia encuesta muestra que llevar gráficos a presentaciones es un uso común. — [OWID](https://ourworldindata.org/owid-for-teaching-feedback) [buscador]. Lección: el docente copia el gráfico antes que el recorrido.
- CODAP permite bajar el trabajo como archivo a la computadora. — [ayuda de CODAP](https://concord-consortium.github.io/codap-data/SampleDocs/Science/E_Sciences/Climate_Change/save.html) [buscador]. También puede abrir datos desde una dirección y funcionar sin conexión si se cargó antes. — [ayuda](https://codap.concord.org/help/general-questions/will-codap-work-offline) [buscador]
- No se encontró evaluación de aprendizaje de Gapminder ni de Seeing Theory.

## B2. Qué patrones usar y cuáles evitar (inferencia)

| Usar | Evitar |
|---|---|
| Una pregunta y una sola cosa para mover al abrir | Una pantalla de bienvenida que explica el método |
| Predecir, ver, explicar la diferencia | Adivinar un número y pasar al siguiente |
| Hipótesis para completar: "Si pongo ___ en ___, entonces ___ porque ___" | Un cuadro vacío que dice "Escribí tu hipótesis" |
| Cambiar una cosa por vez y guardar dos intentos para comparar | Diez filtros a la vista |
| Mostrar a quién no le cambia nada | Un puntaje o "solución óptima" |
| Tocar para ubicar, o elegir de una lista | Arrastrar como única forma |
| Límites escritos al lado del resultado | Límites al final |
| Una hoja que obliga a salir de la pantalla y preguntarle a alguien | Hacer hablar a un vecino simulado |

El método queda adentro: Design Thinking aporta escuchar y probar, la indagación científica aporta predecir y contrastar. Al docente se le puede mostrar la equivalencia en la guía. Al chico, no.

## B3. Guardar sin cuentas

**Citado**
- Los datos en `localStorage` siguen después de cerrar la ventana. — [OWASP](https://wiki.owasp.org/index.php/Test_Local_Storage_(OTG-CLIENT-007)) [buscador]. OWASP aconseja no guardar ahí información sensible. — [OWASP, HTML5](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) [buscador]
- Datina ya usa `localStorage` para la provincia (`scripts/datina.js:1994-2002`) y el tema de noche (`scripts/noche.py:28-35`).

**Inferencia: cada cosa en su lugar**

| Qué | Dónde | Por qué |
|---|---|---|
| Lugar, umbral y opciones | La dirección de la página | Se comparte y se proyecta. Sin texto libre: nadie puede armar una página de Datina con una frase ajena |
| Predicción y argumento escritos | Solo en la hoja, a mano o al imprimir | No queda nada de un menor en el sitio |
| Trabajo de varias clases | Archivo para bajar y volver a abrir | Funciona en una computadora compartida. En un celular cuesta encontrarlo: probarlo |
| Recuperar un cierre accidental | `sessionStorage`, con botón "Empezar de nuevo" | En una computadora de la escuela, `localStorage` le mostraría a un curso lo del anterior |
| Entrega | Papel, foto de la hoja o captura, por el canal del docente | Sirve sin computadora ni impresora |

Un código corto escrito a mano ("JUJ-30-...") serviría donde no se puede pasar un enlace, pero hay que probar si alguien lo copia bien.

## B4. Con qué equipos se cuenta (dato ya relevado en las notas)

Todo de `../Datina en la secundaria argentina/secundaria_argentina.md:13-29` y `:88-104`, donde están los enlaces.
- 95% tiene celular propio con internet. 88% se conecta con el celular todos o casi todos los días, y con computadora 22%.
- En el nivel socioeconómico bajo, 3 de cada 10 pueden usar una computadora en su casa para la escuela.
- En hogares con adolescentes en secundaria, 28% tenía solo datos del celular (dato anterior a 2024).
- CABA prohíbe los celulares personales en clase y usa equipos de la escuela. Buenos Aires los permite si el docente lo pide con fin pedagógico.
- No hay un dato nacional abierto reciente de internet usable en el aula.

**Inferencia**: tres modos de la misma actividad. Proyector con decisiones del curso, equipos de la escuela por grupo y papel. El celular es para casa o donde se autorice. Con proyector, el curso vota a mano alzada el lugar, el docente lo toca y todos ven el resultado.

---

# Cierre. Tres conceptos distintos

## Concepto 1. La mesa de pruebas: cambiar el territorio
**Se prueba una solución.**
- **Primera pantalla**: el mapa de una provincia, ya cargado. "36 de las 109 secundarias rurales de Jujuy están a más de 30 km en línea recta de un hospital público con internación. Tenés un hospital más. ¿Dónde lo ponés?". Debajo, "Tocá el mapa o elegí una localidad" y "Cambiar de provincia".
- **Primeros 60 segundos**: 0 a 10, lee y ve los puntos. 10 a 25, toca un lugar. 25 a 35, elige qué espera: "ayuda a pocas, a varias o a muchas". 35 a 45, ve cuántas cruzan el límite y cuáles siguen igual. 45 a 60, lo mueve y compara el intento A con el B.
- **Qué manipula**: el lugar. Después, el umbral, y el objetivo: ayudar a más escuelas o a la más lejana.
- **Qué se lleva**: un enlace con sus dos intentos y una hoja con los dos mapas, "elegimos ___ porque ___", a quién no ayuda y una pregunta para alguien del lugar.
- **Reutiliza**: datos de escuelas, Leaflet, fórmula de distancia, límites de departamentos, tabla y cuadernillo.
- **Hay que construir**: la distancia publicada, las dos capas, el cálculo, la comparación A y B, la lista accesible y la hoja.
- **Tamaño**: mediano.
- **Riesgo principal**: que crean que la solución siempre es construir un hospital, o que menos kilómetros es mejor salud. Por eso la pantalla dice "acerca en línea recta", nunca "mejora la salud", y la hoja pide otra solución que no sea un edificio.

## Concepto 2. El banco de pruebas: romper una afirmación
**Se prueba una frase, no una solución.**
- **Primera pantalla**: una sola frase, como un titular: "En Santa Fe las secundarias rurales están más lejos del hospital que en Río Negro". Dos botones: "Le creo" y "Lo dudo". Sin mapa.
- **Primeros 60 segundos**: 0 a 10, elige. 10 a 20, ve la prueba con 10 km: la frase se sostiene (75,5% contra 64,7%). 20 a 40, mueve el corte a 30 y se da vuelta (6,6% contra 45,1%). 40 a 60, reescribe la frase con piezas para que sea cierta: "Si *lejos* es más de ___ km...".
- **Qué manipula**: el corte, promedio o mediana, qué datos entran y con quién se compara.
- **Qué se lleva**: una tarjeta con la frase original, la corregida, las pruebas que resistió y las que no.
- **Reutiliza**: los cálculos de Cruces, las tablas por departamento, la imagen descargable y el estado en la dirección.
- **Hay que construir**: una pantalla nueva, de 6 a 10 frases revisadas de varios temas y un armador de frases.
- **Tamaño**: mediano. Un prototipo con una sola frase es chico.
- **Riesgo principal**: que concluyan "con los números se dice cualquier cosa". Hace falta incluir frases que resisten todas las pruebas. Además puede sentirse como tarea de Matemática y quedar lejos de un problema propio.

## Concepto 3. La estación de medición: producir el dato que falta
**El grupo mide su lugar y lo contrasta con el dato oficial.**
- **Primera pantalla**: "El mapa dice 24 km. ¿Cuánto es de verdad?". Se elige la escuela y aparece lo que Datina sabe (línea recta) y tres casilleros vacíos: kilómetros por camino, minutos y medio de transporte.
- **Primeros 60 segundos**: 0 a 20, busca su escuela o una de ejemplo. 20 a 35, estima los minutos. 35 a 50, ve qué no sabe Datina. 50 a 60, baja o copia la planilla de medición. El experimento sigue afuera, con un adulto.
- **Qué manipula**: sus propias mediciones, repetidas. Al volver compara línea recta con camino, día seco con lluvia, y una medición con varias.
- **Qué se lleva**: un archivo propio y una lámina: dato oficial, dato nuestro, diferencia y cómo lo medimos. Si encontró un error de ubicación, puede mandarlo por Contacto con el docente.
- **Reutiliza**: buscador de escuelas, distancia, cuadernillo, archivos CSV y el aviso de error (`functions/api/contacto.js`).
- **Hay que construir**: una planilla en papel (chico) y una pantalla que lea el archivo y compare (mediano). Nada se sube.
- **Tamaño**: chico en papel. Mediano con pantalla. Una base común entre escuelas sería grande y necesita moderación.
- **Riesgo principal**: que no se vuelva de la salida con datos, y la seguridad. Alternativa sin salir: preguntar en casa o medir el camino en un mapa.

## Comparación

| | 1. Mesa de pruebas | 2. Banco de pruebas | 3. Estación de medición |
|---|---|---|---|
| Qué se pone a prueba | Una solución | Una afirmación | Un dato |
| Dónde pasa | Mapa | Frase y perillas | Afuera |
| Anda con proyector | Muy bien | Muy bien | Solo inicio y cierre |
| Anda sin internet | Con el cuadernillo | Con tarjetas | Sí |
| Cuán propio se siente | Medio a alto | Bajo a medio | Alto |
| Sirve para otros problemas | Solo con puntos y distancia | Sí, casi todos | Sí, con una planilla por tema |
| Depende del docente | Medio | Medio | Mucho |

## Recomendación

**Empezar por el Concepto 1, con un solo experimento, y usar la hoja del Concepto 3 como cierre.** Es el único donde se formula una solución, se la pone a prueba y se descubre un conflicto real en un minuto. El Concepto 2 es la segunda estación, y el que mejor permite sumar temas después.

Orden:
1. **Papel primero.** Probar el cuadernillo ya hecho en 3 a 5 cursos, de marzo a junio. Sumar una votación: cada grupo elige dónde va el hospital y lo defiende.
2. **Prototipo de una sola provincia: Jujuy.** Tiene efectos visibles y pocos puntos aproximados (9,2%). Santa Fe (el ejemplo del cuadernillo) y Chaco dan efectos chicos. Solo tocar, predecir, ver y comparar dos intentos.
3. Mirar a 5 o 6 chicos usarlo en un celular barato y con un proyector.
4. Recién ahí, las 24, la hoja imprimible y el segundo concepto.

Señales de que funciona: ponen un segundo punto sin que se lo pidan, nombran a una escuela que no ayudaron, y cambian su argumento después de ver el resultado. Señales de freno: necesitan que alguien les explique la pantalla, o terminan en menos de un minuto sin discutir.

Decisiones para el autor: el nombre de la página actual, la provincia del prototipo, y el umbral inicial. Los 30 km son una elección para la actividad, no una norma.

## Huecos generales
- No se encontró evidencia de ningún laboratorio de este tipo con datos públicos y adolescentes argentinos.
- Casi toda la evidencia citada es de ciencias naturales, y buena parte con universitarios o adultos.
- No se abrieron completos los papers. El de Go-Lab, el de PhET en la revista y el de Lazonder dieron error en su sitio: se citan por resumen o buscador.
- No se buscó evidencia sobre códigos cortos, archivos descargados en el celular ni impresoras en las escuelas.
- No se midió el efecto de ubicar hospitales con población, caminos o matrícula: esos datos no están en Datina.
