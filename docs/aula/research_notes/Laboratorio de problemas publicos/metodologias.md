# Metodologías para un laboratorio de problemas públicos con datos

Notas al 1 de enero de 2027. Complementa `../Resolver problemas con datos/metodos.md` (IDEO, PDIA, Design Justice, aprendizaje-servicio y sus críticas), que no se repite.

**Cómo se leyó cada fuente.** [TEXTO] documento abierto, completo o por secciones. [PÁGINA] página oficial leída con un lector automático. [BUSCADOR] solo lo que devolvió el buscador: confirmar antes de citar en público. [MEMORIA] conocimiento general, sin fuente abierta en esta búsqueda: no citar sin verificar.

Los cierres "Robar" y "No robar", las tablas y la sección final son **inferencia propia**, salvo donde hay enlace.

## 1. Fundación Bunge y Born (FBB)

### Citado
- **No apareció una metodología propia con nombre.** La portada actual lista programas y habla en general de "mirada humanista" y de soluciones "basadas en evidencia", que invita a cofinanciar. No nombra un método ni muestra mapas o índices. [PÁGINA] — [fundacionbyb.org](https://www.fundacionbyb.org/)
- **Fenomenautas**, su plataforma de enseñanza de las ciencias, hecha con Expedición Ciencia, es lo más cercano a un método de aula. Lema: "Explorar fenómenos, compartir ideas". Una secuencia dice: "Observamos fenómenos, experimentamos y analizamos episodios de historia de las ciencias". Tiene Primaria 1, Primaria 2 y Secundaria, materiales cotidianos y mapas curriculares con un recorrido posible, no único. Entre los autores figuran Melina Furman y Gabriel Gellon. La portada no le pone nombre al enfoque ni enumera etapas. [PÁGINA] — [fenomenautas.org](https://www.fenomenautas.org/)
- **Prueba con grupo de control.** Vektor, aplicación de matemática, se probó en 80 escuelas rurales de Entre Ríos con 1.943 chicos. La fundación informa mejoras de 54% en matemática y 42% en lo visoespacial. Su anuario 2019 cuenta un grupo de comparación que recibió un libro y una propuesta didáctica, y llama al resultado prometedor. [BUSCADOR] — [Vektor](https://www.fundacionbyb.org/vektor), [Anuario 2019](https://fundacionbyb.org/wp-content/uploads/2026/04/FBB_Anuario2019.pdf)
- **Programa de Aceleración en Educación (2022):** convocatoria de soluciones que se pudieran escalar y evaluar, con premio y acceso a un fondo para hacerlo. Ya terminó. [BUSCADOR] — [ganadores](https://fundacionbyb.org/programa-de-aceleracion-en-educacion-conoce-a-los-ganadores/), [cierre](https://fundacionbyb.org/finalizo-el-programa-de-aceleracion-en-educacion/)

**El mapa que sí toca a Datina: Mapa de Vulnerabilidad Sanitaria (2018, FBB y UNSAM)** [TEXTO] — [Vazquez Brust, Olego y Rosati](https://arxiv.org/pdf/1901.08105v2)
- Cruza la cercanía a efectores públicos con un índice socioeconómico del Censo 2010, por radio censal (52.406 analizados).
- Reúne 16.564 hospitales públicos, centros de salud y postas. Partió de 4.419 con coordenadas.
- Toma 5 puntos al azar por radio, busca el efector más cercano y calcula el **tiempo a pie por calles** con OSRM y OpenStreetMap, por separado para hospital, centro de salud y posta.
- Los 10 radios sin camino peatonal se imputaron con el máximo de su departamento.
- Los autores declaran dudas sobre la confiabilidad de los datos de postas, que igual entran en el indicador.

### Inferencia
| | Mapa de la FBB | Datina |
|---|---|---|
| Desde | radio censal, toda la población | cada escuela |
| Hasta | hospital, centro de salud y posta | hospital público con internación, y con terapia intensiva |
| Medida | minutos a pie por calles | kilómetros en línea recta |
| Suma | vulnerabilidad social | no |
| Datos | Censo 2010, trabajo de 2018 | padrones más nuevos |

- **Se superponen en el tema, no en el dato.** Son complementarios. Datina no debería presentarse como el primero en mapear acceso a la salud, y conviene citar a la FBB como antecedente.
- El contraste es una gran actividad: la misma pregunta con dos maneras de medir distancia. ¿Cambia quién queda lejos?
- Lo que distingue a la FBB es un **hábito**, no un método: piloto, grupo de comparación, medir y recién después escalar. Llamarlo "método Bunge y Born" sería inventarlo.

**Robar:** partir de un fenómeno observable, los recorridos sugeridos pero no obligatorios y la pregunta "¿comparado con qué?". **No robar:** la evaluación experimental, que una escuela no puede hacer, ni el índice compuesto, que esconde las decisiones de quien lo arma.

### Huecos
- No se revisaron todos los anuarios ni los sitios viejos: "no apareció" no es "no existe". Conviene preguntarle a la fundación.
- No se confirmó si el mapa sigue en línea, si tiene una versión posterior a 2018 ni bajo qué licencia están sus datos.
- No se verificó si las pruebas de Vektor fueron con asignación al azar.
- No apareció información sobre Sapiens ligada a una metodología de aula. Queda sin responder.

## 2. Mario Bunge, el filósofo

No hay que mezclarlo con la fundación: que compartan apellido no los hace la misma fuente.

### Citado
**La pauta de la investigación científica**, en *La ciencia, su método y su filosofía*, sección 10 [TEXTO] — [PDF en la UNAM](https://posgrado.unam.mx/musica/lecturas/LecturaIntroduccionInvestigacionMusical/epistemologia/Mario-Bunge-la-Ciencia-su-Metodo-y-Filosofia.pdf)
1. **Planteo del problema:** reconocer los hechos, descubrir la laguna o la incoherencia, formular la pregunta.
2. **Construcción de un modelo teórico:** elegir los factores pertinentes, inventar hipótesis, traducir a matemática cuando se pueda.
3. **Deducción de consecuencias particulares:** buscar soportes racionales y empíricos, hacer predicciones.
4. **Prueba de las hipótesis:** diseñar, ejecutar, elaborar los datos, inferir la conclusión.
5. **Introducción de las conclusiones en la teoría:** comparar con lo predicho, reajustar el modelo, sugerir trabajo nuevo.

- El propio Bunge avisa que el método es "cualquier cosa menos un conjunto de recetas". Lo valora por **autocorrectivo**. (mismo libro, secciones 9 y 11)
- **Tecnología:** es "el enfoque científico de los problemas prácticos", más que ciencia aplicada, y forma un ciclo con la ciencia. (mismo libro)
- **Modelo CESM:** describir un sistema es decir su **c**omposición (partes), **e**ntorno, e**s**tructura (relaciones) y **m**ecanismo (procesos que lo hacen funcionar). Para Bunge, explicar es mostrar el mecanismo. [TEXTO, fuente secundaria] — [Gräbner-Radkowitsch y Kapeller 2024](https://jku.at/fileadmin/gruppen/108/ICAE_Working_Papers/wp155.pdf), que remite a Bunge 2004, "How Does It Work?", *Philosophy of the Social Sciences*.

### Inferencia
- **Qué produce:** una hipótesis puesta a prueba y un modelo corregido. **Tiempo:** el libro no lo fija. **Evidencia en secundaria:** es filosofía de la ciencia, no un método didáctico. No se buscó ni apareció una evaluación de aula. **Debilidad:** no dice con quién hablar, quién decide ni cómo actuar.
- CESM en lenguaje de aula, con un hospital lejano: **quiénes y qué hay** (pacientes, médicos, ambulancias), **qué lo rodea** (ruta, clima, presupuesto), **cómo se conectan** (derivaciones, turnos, quién manda), **cómo funciona y dónde se traba**. Ordena mejor que la espina de pescado, que lista causas sueltas.

**Robar:** la predicción escrita **antes** de mirar el dato ("si mi explicación es cierta, en el mapa tendría que ver..."), el volver a corregir y las cuatro preguntas de CESM. **No robar:** los 15 subpasos, las palabras "modelo teórico" y "nomológico", ni presentarlo como receta, porque el autor lo desaconseja.

### Huecos
- El ciclo del **diseño tecnológico** de Bunge (libros como *Tecnología y filosofía*) no se leyó. Lo de tecnología sale solo del libro citado.
- El artículo de 2004 no se abrió: CESM va por fuente secundaria.

## 3. Finlandia y Helsinki

### Citado
**La escuela**
- El currículo básico exige **al menos un módulo multidisciplinario por año escolar**: un tema, proyecto o curso bien delimitado. Los alumnos **participan en planificarlo**, el tema y la duración son locales y se evalúa con los objetivos de cada materia. [PÁGINA] — [Agencia Nacional de Educación](https://www.oph.fi/en/education-and-qualifications/national-core-curriculum-primary-and-lower-secondary-basic-education)
- La página **no usa la palabra "fenómeno"**. La literatura sí llama así a estos módulos. El currículo es de 2014 y se aplica desde agosto de 2016. Finlandia no eliminó las materias. [BUSCADOR] — [Symeonidis y Schwarz 2016](https://mycourses.aalto.fi/pluginfile.php/1935220/mod_resource/content/1/SymeonidisSchwarz2016.pdf)
- **Crítica conceptual:** la idea no es nueva, es prometedora por lo colaborativa, pero choca con una política educativa que fragmenta el saber y exige medir. También recuerda que el conocimiento de cada disciplina sigue haciendo falta. [TEXTO, por secciones] — [Schaffar y Wolff 2024](https://doi.org/10.1080/2331186X.2024.2309733)
- **Crítica con datos:** la investigadora Aino Saarinen informó que a los estudiantes con más factores de riesgo les va peor con estos métodos, porque piden mucha autonomía. Anda mejor con quienes ya rinden y tienen apoyo en casa. Es una asociación contada por la prensa, no el estudio. [BUSCADOR] — [Yle 2018](https://yle.fi/news/3-10514984)

**La ciudad**
- **Juego de mesa OmaStadi** (presupuesto participativo, hecho por Hellon con la ciudad) [TEXTO] — [instrucciones oficiales](https://omastadi.hel.fi/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBEdz09IiwiZXhwIjpudWxsLCJwdXIiOiJibG9iX2lkIn19--88e6d99934b700703f669447eed029d68a57d4b3/OmaStadi_How_to_play.pdf)
  - Dura de 45 a 90 minutos. Cuatro roles: dirige, escribe, comodín y controla el tiempo.
  - Etapa 1, qué ciudad queremos (5 a 10 min): una o dos cartas de objetivos, un distrito y **un** problema.
  - Etapa 2, ideas (15 a 20 min): cartas de ideas y, si se quiere, cartas de vecinos para cambiar la mirada.
  - Etapa 3, de idea a solución (10 a 15 min): se filtra con **cartas de límites** y se puntúa contra los objetivos.
  - Etapa 4, llevarla: nombre, lugar, por qué importa y qué cambiaría. Se sube al sitio, la ciudad calcula el costo, se vota y se ejecuta.
  - Si no se presenta, ofrece otras salidas: hacerla uno mismo, armar una comunidad o buscar fondos.
  - Licencia CC BY-NC-SA.
- **Evidencia del juego:** una tesis de maestría con diez entrevistas concluye que "parece" ayudar a la inclusión. Es chica. [BUSCADOR] — [Aalto](https://aaltodoc.aalto.fi/items/d5b7ec2b-ddfe-49b9-89eb-671c083d4a97/full)
- **Helsinki Education Hub:** plataforma que junta empresas de tecnología educativa, escuelas, investigadores, docentes y estudiantes para crear y probar productos. No es un método de alumnos. [BUSCADOR] — [Universidad de Helsinki](https://www.helsinki.fi/en/networks/helsinki-education-hub/about-us)
- La ciudad tiene además un banco de pruebas en sus escuelas. [BUSCADOR] — [Testbed Helsinki](https://testbed.hel.fi/en/edtech)

### Inferencia
- **Qué produce la escuela:** un proyecto de varias materias. El currículo **no fija pasos**, así que nadie puede vender "los pasos del método finlandés".
- OmaStadi es lo más copiable de toda esta búsqueda: tiempos cortos, roles, límites a la vista y una ventanilla real del otro lado. **Su hueco es justo lo que Datina tiene:** los problemas salen de lo que el equipo notó, sin un dato, y no se buscan causas.
- Sin la ventanilla, el juego es un simulacro. En la Argentina hay que nombrar un destinatario real o decir que es un ejercicio.

**Robar:** un tema y varias materias una vez por año, que los alumnos elijan, los roles, las cartas de límites (plata, de quién depende, plazo) y las cartas de personas. **No robar:** la autonomía sin guía, el marketing del "modelo finlandés", ni inventar testimonios en las cartas. Si se adapta el juego, respetar la licencia: con cita, sin fines comerciales y con la misma licencia. Hacer cartas propias lo evita.

### Huecos
- No apareció una versión escolar o juvenil del juego.
- **Helsinki Design Lab** (que fue de Sitra, el fondo nacional, no de la ciudad [MEMORIA]) y **MyData** se buscaron una sola vez, sin resultados. Sin verificar.
- El estudio original de Saarinen no se leyó.

## 4. Las demás

### 4.1 Doble Diamante y Framework for Innovation (Design Council)
- **Origen y versión:** el Doble Diamante sigue dentro del *Framework for Innovation* (2019). El *Systemic Design Framework* es una evolución posterior y no lo anula. [BUSCADOR] — [Framework](https://designcouncil.org.uk/our-resources/framework-for-innovation), [Systemic](https://www.designcouncil.org.uk/our-resources/systemic-design-framework/)
- **Pasos:** descubrir, definir, desarrollar, entregar. En el sistémico: explorar, reencuadrar, crear, catalizar.
- **Principios de 2019:** centrarse en las personas, comunicar de forma visual e inclusiva, colaborar y cocrear, iterar. [BUSCADOR] — [lámina 2019](https://www.designcouncil.org.uk/fileadmin/uploads/dc/Documents/Case_Studies_Documents/Double_Diamond_Model_2019.pdf)
- **Produce:** un problema redefinido y una solución probada. **Tiempo:** no se encontró uno fijo. **Evidencia en secundaria:** no se encontró propia. **Debilidad:** describe el ritmo, no dice qué hacer el lunes.
- **Robar:** el dibujo como mapa de progreso y la regla "primero abrir, después cerrar". Del sistémico, mirar de cerca y de lejos. **No robar:** los nombres de las fases como menú, porque a un alumno no le dicen nada.

### 4.2 PPDAC (ciclo estadístico)
- **Origen:** Wild y Pfannkuch (1999) toman el ciclo de MacKay y Oldford (1994). [BUSCADOR] — [artículo](https://www.stat.auckland.ac.nz/~iase/publications/isr/99.Wild.Pfannkuch.pdf), [ficha](https://ideas.repec.org/a/bla/istatr/v67y1999i3p223-248.html)
- **Pasos:** problema, plan, datos, análisis, conclusión.
- **Clave:** distingue el problema real del problema estadístico, que es su versión medible. [BUSCADOR] — [resumen comercial, a confirmar en el artículo](https://thinkinsights.net/index.php/consulting/ppdac-problem-solving-cycle)
- **Produce:** una conclusión con sus límites. **Tiempo:** no fijado. **Evidencia:** es un marco descriptivo, armado en parte con entrevistas a estadísticos. No se encontró un efecto medido en secundaria. **Debilidad:** termina en saber, no en hacer. No pregunta quién decide.
- **Robar:** es la **columna vertebral de la parte de datos**. Sobre todo el paso de pregunta real a pregunta medible, y el Plan: "¿qué dato necesito, existe en Datina y qué me va a faltar?". **No robar:** la sigla, ni la recolección propia como obligación, porque acá los datos ya están.
- **Hueco:** su uso en las escuelas de Nueva Zelanda (CensusAtSchool) es conocido [MEMORIA], pero no se abrió una fuente.

### 4.3 Aprendizaje basado en desafíos (CBL)
- **Pasos exactos** [PÁGINA] — [challengebasedlearning.org](https://www.challengebasedlearning.org/framework/)
  1. *Involucrarse:* gran idea, pregunta esencial, desafío.
  2. *Investigar:* preguntas guía, recursos y actividades, síntesis.
  3. *Actuar:* concepto de solución, desarrollo, implementación y evaluación.
  - Todo el tiempo: reflexionar, documentar y compartir.
- **Produce:** una solución implementada y su registro. **Tiempo:** la página no lo fija. **Evidencia en secundaria:** ver la nota anterior, no se encontró efecto medido. **Debilidad:** la "gran idea" es tan amplia que se puede perder ahí, y exige implementar.
- **Robar:** la cadena **tema, pregunta, desafío** y que el concepto se apruebe antes de construir. **No robar:** implementar como obligación.

### 4.4 Indagación: 5E y ciclo de Pedaste
- **5E (BSCS):** enganchar, explorar, explicar, elaborar, evaluar. Referencia de origen: Bybee y otros 2006, no abierta.
- **Pedaste y otros 2015:** orientación, conceptualización, investigación, conclusión y discusión, que puede ocurrir en cualquier momento. Sale de una revisión de artículos. [BUSCADOR] — [Universidad de Twente](https://research.utwente.nl/en/publications/phases-of-inquiry-based-learning-definitions-and-the-inquiry-cycl/)
- **Evidencia, la mejor del grupo:**
  - 5E en ciencias: g = 0,82 (0,67 a 0,97), con mucha heterogeneidad y cautela de los autores. [BUSCADOR] — [Polanin y otros 2024](https://doaj.org/article/1cb8d26439d249b4ab45c81a1f080399)
  - **Pero no hay ensayos aleatorizados sobre rendimiento general en ciencias de 9.° a 12.° grado.** [BUSCADOR] — [AIR 2023](https://air.org/sites/default/files/2023-10/5E-EGM-brief-Oct-2023.pdf)
  - **La guía importa:** 72 estudios, d = 0,50 en aprendizaje, 0,71 en desempeño y 0,66 en las actividades, a favor de indagar con guía. [BUSCADOR] — [Lazonder y Harmsen 2016](https://research.utwente.nl/en/publications/meta-analysis-of-inquiry-based-learning-effects-of-guidance/)
- **Produce:** comprensión de un contenido. **Tiempo:** de una clase a una unidad (estimación propia). **Debilidad:** pensado para ciencias con una respuesta conocida, no para un problema público en disputa.
- **Robar:** **explorar antes de explicar** (primero el mapa, después la definición) y las ayudas en cada paso: comienzos de frase, ejemplos resueltos y pistas que se abren. **No robar:** decir que 0,82 prueba el laboratorio. Midieron otra cosa.

### 4.5 Teoría del cambio
- Origen, pasos y fuente, en la nota anterior: se parte de la meta y se va hacia atrás, con los supuestos escritos. — [Banco Mundial](https://dimewiki.worldbank.org/Theory_of_Change)
- **Produce:** una cadena de "si, entonces, porque". **Tiempo y evidencia en secundaria:** no se encontró. **Debilidad:** prolija en el papel, da falsa seguridad.
- **Robar:** una sola frase: "Si hacemos X, va a pasar Y, porque Z. Lo sabremos mirando W". **No robar:** el diagrama de cajas, ni las palabras insumo, producto e impacto.

### 4.6 Design Sprint (Google Ventures)
- **Pasos** [PÁGINA] — [GV](https://www.gv.com/sprint/): lunes, mapa y blanco. Martes, bocetos individuales. Miércoles, decidir y guionar. Jueves, prototipo. Viernes, probar con personas reales.
- **Produce:** un prototipo realista y lo que dijeron cinco usuarios (la cifra viene de la nota anterior). **Tiempo:** cinco días completos. **Evidencia en secundaria:** no se encontró. **Debilidad:** saltea las causas y está hecho para productos.
- **Robar:** **idear en silencio y por separado antes de discutir**, cada etapa con un entregable, y el reloj. **No robar:** la semana entera ni el prototipo lindo.

### 4.7 Canvas
- **Mission Model Canvas** (Blank, Osterwalder y Newell, 2016): adapta el de negocios a organizaciones con misión. Clientes pasa a **beneficiarios**, ingresos a **logro de la misión**, costos a **presupuesto**, canales a **despliegue** y relación con clientes a **apoyo**. CC BY-SA 3.0 según el PDF. [BUSCADOR] — [Steve Blank](https://steveblank.com/2016/02/23/the-mission-model-canvas-an-adapted-business-model-canvas-for-mission-driven-organizations/), [PDF](https://innovation.ucsd.edu/startup/startup-toolkit/The-Mission-Model-Canvas.pdf)
- **Mission Design Canvas** (en el observatorio de innovación pública de la OCDE) es un derivado. [BUSCADOR] — [PDF](https://oecd-opsi.org/wp-content/uploads/2021/01/MissionDesignCanvas_v4.1-1.pdf)
- **Lean Canvas** (Ash Maurya) [MEMORIA]: problema, segmentos, propuesta de valor, solución, canales, ingresos, costos, métricas y ventaja. Hay una versión social. No se abrió fuente.
- **"Problem canvas":** no se encontró una versión única y canónica. Es un nombre genérico.
- **Produce:** una hoja que se lee de un vistazo. **Tiempo:** no encontrado. **Evidencia en secundaria:** no encontrada. **Debilidad:** llenar casilleros parece pensar, y el vocabulario es de empresa.
- **Robar:** **una sola hoja que se completa sola a medida que se avanza** y termina siendo el entregable. Del de misión: beneficiario, apoyo y logro. **No robar:** nueve casilleros vacíos al comienzo, ni ingresos y ventaja competitiva.

## 5. Comparación y recomendación (inferencia)

| Metodología | Sirve sobre todo para | Arranca de un dato | Busca causas | Lleva a la acción | Evidencia en secundaria | Pieza a robar |
|---|---|---|---|---|---|---|
| FBB | evaluar antes de escalar | sí | algo | sí, adultos | una prueba propia, en primaria o nivel a confirmar | "¿comparado con qué?" |
| Mario Bunge | explicar | sí, hechos | **sí** | poco | no encontrada | predicción previa y CESM |
| Módulos finlandeses | unir materias | no | según el docente | según el caso | discutida | un tema, varias materias |
| OmaStadi | proponer en grupo | no | no | **sí, con ventanilla** | una tesis, adultos | roles y cartas de límites |
| Doble Diamante | ordenar el recorrido | no | algo | sí | no encontrada | abrir y cerrar |
| PPDAC | investigar con datos | **sí** | algo | no | no encontrada | pregunta medible |
| CBL | llegar a un desafío | no | algo | **sí** | no encontrada | tema, pregunta, desafío |
| 5E y Pedaste | aprender contenido | fenómeno | sí | no | **la mejor, con reservas** | explorar antes, con guía |
| Teoría del cambio | justificar la propuesta | no | sí | prepara | no encontrada | "si, entonces, porque" |
| Design Sprint | decidir rápido | no | no | hasta el prototipo | no encontrada | idear solo, después juntos |
| Canvas | dejar todo en una hoja | no | no | prepara | no encontrada | la hoja que se arma sola |

**Ninguna hace todo.** PPDAC y Bunge son fuertes en saber y flojas en actuar. OmaStadi y CBL, al revés. El laboratorio es la costura entre las dos mitades.

**Recomendación: PPDAC de esqueleto, CESM en el medio, OmaStadi para la propuesta y una hoja única de salida.** Con los seis pasos de la nota anterior (Ver, Escuchar, Desarmar, Elegir, Probar, Mover), que no hace falta cambiar:

| Paso | Qué se agrega | De dónde |
|---|---|---|
| Ver | predicción escrita antes de mirar, y pregunta medible | Bunge, PPDAC, 5E |
| Escuchar | qué dice la persona que el dato no | ya estaba |
| Desarmar | cuatro preguntas: qué hay, qué lo rodea, cómo se conecta, dónde se traba | CESM |
| Elegir | idear solo, juntar, filtrar con cartas de límites | Sprint, OmaStadi |
| Probar | "si, entonces, porque, lo sabremos mirando" | Teoría del cambio |
| Mover | destinatario con nombre, o pedido del dato que falta | OmaStadi, CBL |

**Qué lo hace laboratorio y no taller:** una hipótesis que puede fallar, un registro de qué se cambió y por qué, y una segunda vuelta. El taller termina en una idea. El laboratorio, en una idea puesta a prueba.

**Para la experiencia de uso en un sitio estático**
- Una decisión por pantalla, con ayudas que se abren. La guía tiene respaldo, la autonomía total no.
- La hoja se arma sola con lo escrito, se imprime y se descarga. Lo que se escribe puede quedar en el navegador, sin cuentas ni datos de menores enviados.
- No mostrar nombres de metodologías al alumno. Van en la guía docente, con su fuente.
- Una misma actividad de 80 minutos como puerta, y la versión larga para quien sigue.

## 6. Huecos generales
- Ninguna fuente prueba la combinación propuesta. Hay que decir "propuesta en prueba" y hacer un piloto con dos o tres cursos.
- Muchas fuentes quedaron en [BUSCADOR]. Antes de publicar, abrir Wild y Pfannkuch, Polanin, Lazonder y Harmsen, el Design Council y el anuario de la FBB.
- No se buscaron experiencias latinoamericanas de presupuesto participativo escolar, que pueden ser mejor modelo que Helsinki para la parte de propuesta.
