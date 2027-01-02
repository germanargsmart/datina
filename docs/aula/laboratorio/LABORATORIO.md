# El laboratorio de problemas

Una página en la que cualquiera elige un problema de su lugar, averigua por qué pasa, prueba una idea que puede fallar y deja una ficha para que otro la siga. Sirve sola, sin docente, y también con un curso. Empezó como un prototipo el 1 de enero de 2027, se rediseñó ese mismo día y el 2 entró al sitio, con su propia pestaña en la barra. Nadie la usó todavía.

- La página: `laboratorio`, la quinta pestaña de la barra. Su menú está explicado en `docs/roadmap/NAVEGACION.md`, "Menú B".
- El prototipo, privado del autor: https://claude.ai/artifact/2ubbzEL65pRqJyczgm6pS9. Quedó como estaba el 2 de enero, antes de entrar al sitio, y no se actualiza más.
- La guía completa del proyecto, también privada: https://claude.ai/artifact/J64uiutq8rPLuq5XxMarki. Ahí están el método, la clase, el plan, los riesgos y las decisiones pendientes. Este documento explica solo cómo está hecho.
- Cómo se ve y por qué, las piezas y la revisión de accesibilidad: `DISENO.md`.
- La investigación de la que sale: `docs/aula/reports/` y `docs/aula/laboratorio-opciones.html`.

## Qué pidió el autor

1. Una interfaz en la página "para que cualquiera que entre pueda usarla", y además la guía para descargar.
2. No solo hospitales: "una herramienta mucho más amplia", con lugar para muchos problemas.
3. Problemas "del siglo XXI y más locales".
4. "Hay problemas nativos de cada provincia y/o núcleo urbano, tener una perspectiva muy generalista también creo que hace pecar de parroquialismo". Por eso la página empieza por los dos problemas propios de la provincia elegida, y no por una lista igual para todo el país.
5. La primera maqueta le pareció de molde: "pienses en el ux ui del usuario, que sea lindo y responsive". De ahí salió el rediseño: se entra por el lugar y su foto de satélite, y cada pantalla hace una sola pregunta.
6. El 2 de enero de 2027 dudó de la entrada: "no estoy seguro si la etiqueta este siglo funciona, incluso si el apartado funciona en sí". No funcionaba. Dos etiquetas decían dónde pasa algo y esa decía cuándo, y los 77 problemas son de este siglo. Además, las tres separaban por el dato que había detrás y no por lo que le preocupa a quien entra. Ahora no hay etiquetas: los 29 que no son de un lugar están todos a la vista, por tema.

7. El mismo 2 de enero pidió llevarla al sitio: "habría que crear otra pestaña del menú, como temas, para laboratorio, y cambiar a otro nombre el que es laboratorio ahora". La galería de gráficos que se llamaba así es ahora Dato por dato (`dato-por-dato`).
8. Ese día, después de decir que se publicara, pidió seguir con "la guía y las hojas para descargar". Es la parte de abajo que se llama "En papel".

## Cómo se arma

La arma `python scripts/03_construir_sitio.py` con el resto del sitio, también en la actualización de cada mes: los datos se renuevan solos. `scripts/laboratorio_sitio.py` controla los 48 problemas propios y, si a uno le falta algo, el sitio no se arma.

`node scripts/prueba_laboratorio.mjs` la recorre en Chrome, en un minuto y medio: las 24 jurisdicciones, sus problemas propios y los 29 por tema, cada paso y cada prueba, en 1280, 768, 390 y 320 píxeles, más de 10.000 pantallas. También el teclado, los colores de día y de noche, la letra al doble, las hojas que ofrece cada problema, la ficha impresa y su lugar en el sitio. Con `--parte 1/3`, `2/3` y `3/3` se reparte en tres corridas a la vez. La corre cada PR. La de páginas controla la pestaña y su menú, y la de fallas, qué se ve si no llegan los datos o el código.

| Archivo | Qué tiene |
|---|---|
| **En `datos/manual/laboratorio/`** | |
| `problemas.json` | Los 48 problemas propios, dos por jurisdicción |
| `hechos.json` | El dato y la fuente de cinco problemas que no salen de una tabla de Datina, como el de la inteligencia artificial o el de las apuestas |
| `fotos.json` | De cada uno de los 48 lugares, dónde se centra la foto, cuántos kilómetros abarca, de qué día es y su epígrafe |
| `fotos/` y `marcos.json` | Las fotos ya armadas, el relieve del país y el de cada jurisdicción, con sus bordes para ubicar puntos encima |
| `licencias.txt` | De dónde salen las fotos, el relieve, la letra y los íconos |
| **En `scripts/laboratorio/`** | |
| `temas.js` | Los otros 29 problemas y el que escribe cada uno, con la explicación de cada campo al comienzo, y los textos de la guía docente de cada paso. Los de Ver y Escuchar cambian según lo que muestra el problema: una tabla de provincias, la foto de un lugar, un número del país o ningún dato (`CONSEJOS`) |
| `motor.js` | Lo que no se ve: lo que escribió cada uno, los datos, las cuentas de las cuatro pruebas, la ficha y la nota |
| `lectura.js` | La pantalla para que quien vive en una provincia corrija sus dos problemas, y el mensaje que manda |
| `pantallas.js` | Lo que se ve: la entrada, los siete pasos, las piezas y lo que pasa al tocar |
| `arranque.js` | Baja los datos y pone a andar lo anterior. Si no llegan, deja la entrada a la vista con un aviso y un botón para probar de nuevo |
| `laboratorio.css` | Los estilos, de día y de noche. Todo va adentro de `#lab`, salvo el lugar y el color de las migas: ni los del sitio entran ahí ni los suyos salen |
| **En `scripts/`** | |
| `laboratorio_sitio.py` | Los controles, los datos y las preguntas de su menú (`EN_EL_MENU`) |
| `laboratorio_hojas.mjs` | La guía docente y las hojas para imprimir de cada problema. Con `laboratorio/hojas.css` (sus estilos), `laboratorio/marca.svg` (el logo), `qr.mjs` (el código para el teléfono) y `fuentes/papel/` (las letras) |
| `plantilla.html`, sección `laboratorio` | El lugar donde va todo, y la frase con las palabras que encuentra la lupa, que en la página no se ve |

De ahí salen `sitio/laboratorio.html`, `laboratorio.css`, `laboratorio.js` (los cinco archivos de código juntos), `datos/laboratorio.json`, `img/laboratorio/` y `hojas/`. No se editan a mano. La entrada va escrita en el HTML, para que se vea enseguida y la lean los buscadores (`scripts/texto_en_html.mjs`).

Los datos salen de las tablas que ya publica el sitio (`sitio/datos/`), de la tabla larga y de las escuelas y los hospitales de `datos/manual/establecimientos/`. Los nombres de Jujuy que el padrón escribe sin su tilde están en `TILDES`, en `scripts/laboratorio_sitio.py`.

Las direcciones: `laboratorio?problema=hospital-38` abre un problema. Cada paso tiene la suya (`#ver`, `#escuchar`, `#desarmar`, `#elegir`, `#probar`, `#mover` y `#dejar`): sirve para volver con el botón del navegador y para recargar, y a quien recibe el enlace sin haber empezado ese problema se le abre desde el principio. También `laboratorio?problema=ejemplo`, el ejemplo terminado, `laboratorio?leer=jujuy`, la lectura de una provincia, y `laboratorio#la-casa`, un tema. Con una provincia elegida en el sitio, el laboratorio empieza por ella. Al revés no: lo que se elige acá no cambia la del sitio.

Lo que escribe cada uno en un problema no sale de la página: queda en la pestaña y se pierde al cerrarla, salvo que elija guardarlo en su aparato. Lo único que sale es la lectura de una provincia, y solo cuando la persona la manda. Puede empezar varios problemas y volver a cualquiera. No hay cuentas, puntaje, orden de mérito ni inteligencia artificial.

## En papel

Cada problema tiene un PDF de ocho carillas A4, para usarlo sin pantalla ni internet: 78 archivos, los 77 problemas y uno en blanco, para el que elige cada equipo. La carilla 1 es la guía para quien da la clase. Las otras siete son un juego para cada equipo, una por paso, con los mismos nombres y las mismas preguntas que la página: se puede empezar en papel y seguir en la pantalla. Arriba de la guía y al final de la última hoja hay un código para abrir el problema con el teléfono.

- **Dónde se bajan.** En Ver, el primer paso, con el botón "Bajar las hojas en PDF", y adentro de "Para usarlo en clase", al pie de cada paso. Las que están en blanco, también en la entrada, debajo de la lista. Se abren en otra pestaña, sin forzar la descarga: los navegadores de adentro de otras aplicaciones, como el de Instagram, no la permiten.
- **Cómo se arman.** 03 corre `node scripts/laboratorio_hojas.mjs`. Los textos y los datos son los de la página: si cambia un problema o se actualiza un dato, cambia solo en el papel. Chrome imprime únicamente los que cambiaron, porque `sitio/hojas/huellas.json` guarda de qué salió cada uno. Un problema nuevo tiene sus hojas sin hacer nada más.
- **Qué controla.** El sitio no se arma si una hoja se pasa de su carilla, si en una no queda lugar para escribir o si un texto lleva un signo que no va. En la actualización de cada mes, en cambio, queda la hoja de antes y sale un aviso. La más justa es la guía docente del tránsito, a la que le sobran menos de 4 mm: un texto más largo ahí puede no entrar.
- **Para mirar una sin armar el sitio:** `node scripts/laboratorio_hojas.mjs --solo p38a,internet --en CARPETA`.
- **Las letras** son cuatro cortes de Roboto Flex, en `scripts/fuentes/papel/`. Los hizo `python scripts/laboratorio_letras.py`, que se corre a mano solo si cambia la letra o el logo del sitio.

**La ficha** se imprime con "Imprimir la ficha", en el último paso. Sale sola, en una carilla, con un renglón para el nombre, la fecha, sus tareas con casilleros y la dirección del problema. Los otros pasos también se pueden imprimir con el navegador. El botón no aparece adentro de Instagram o de Facebook, que no imprimen.

Ninguna se usó todavía en un aula, y cada guía lo dice.

## Las fotos

Las arma `python scripts/laboratorio_fotos.py --cache CARPETA`, que se corre a mano y necesita `rasterio` y `Pillow` instalados aparte. Con el nombre de un lugar (`p38a`) arma solo ese.

- **Los 48 lugares** son del satélite Sentinel-2, del programa europeo Copernicus: uso libre con la mención "Contiene datos modificados de Copernicus Sentinel" y el año. Cada punto de la foto son 10 metros. Cada una se miró para que se vea lo que dice su epígrafe, y en once hay dos fechas.
- **El relieve del país y de las jurisdicciones** es EOxCloudless 2016, con licencia CC BY 4.0: el crédito con su enlace va al lado de cada mapa. Las versiones de 2018 en adelante no permiten uso comercial y no se usan.
- **Un problema sin lugar propio** no lleva foto: se ve su número, el mapa pintado con el dato o su pregunta. No se usan fotos de banco de imágenes.

Un lugar nuevo: se suma a `fotos.json` con su centro, sus kilómetros, un día sin nubes y el epígrafe, se corre el programa y se mira.

## Los problemas

Son 77, más el que escribe cada uno:

| Cómo se llega | Cuántos | De dónde sale el dato |
|---|---|---|
| Por el lugar | 48 | Un documento puntual o un censo, con su año y su enlace |
| Por un tema | 16 | Las tablas de Datina, para comparar las 24. El del hospital no tiene dato en CABA, donde no hay secundarias rurales |
| Por un tema | 7 | Un dato de todo el país: cinco de `hechos.json` y dos de las tablas de Datina |
| Por un tema | 6 | Ninguna base: lo mide quien lo trabaja |

### Los que no son de un lugar

Van en ocho temas: la escuela, las pantallas, el trabajo, la casa, la calle, la salud, el ambiente y la población. El orden está en `INDICE`, al final de `temas.js`. La lista no lleva cifras: cada una aparece al abrir el problema, con qué mide, de cuándo es y con qué se compara.

Con una provincia elegida se resaltan hasta tres, los que ahí pesan más que en la mayoría (`pesan()`, en `motor.js`). Tienen que cumplir dos cosas: que la provincia esté entre las seis peores de las 24 y que dé peor que el país. No es un puntaje ni dice cuál conviene elegir.

Los 16 con dato por provincia también se abren sin haberla elegido, con el valor del país. Ahí la piden, y hasta elegirla no se pasa de Ver: las cuentas, las pruebas y la ficha hablan de un lugar.

### Cómo se escribe uno propio

Uno de los dos es de la provincia o de una región de ella, y el otro, de una ciudad, un pueblo o un barrio. El programa no arma la página si a uno le falta algo. Lo que tiene que cumplir:

- **Un hecho puntual**, con año y lugar, leído en el documento que se cita y no en el resumen de un buscador. Un diario vale solo si cita a un organismo, y se dice.
- **Que sea de ahí.** No un problema general con el nombre cambiado. `tam` dice en qué otro lugar del país pasa algo parecido y en qué se distingue.
- **Ocho causas posibles**, dos por cada pregunta. Ninguna es la falta de la solución: "falta un hospital" no es una causa, "no hay médicos que quieran quedarse" sí.
- **Tres ideas chicas**, que una escuela o un barrio puedan probar, y algo para medir ahí, sin plata y sin riesgo.
- **Neutralidad en lo que está en disputa** (minería, agua entre provincias, tierras): las voces y las causas incluyen miradas opuestas de buena fe.
- **Respeto.** Se describe lo que pasa, no a la gente. Los pueblos indígenas van por su nombre y en presente.
- **Nada** de suicidio, homicidios, narcotráfico ni abuso, y nada que mande a chicos a una orilla, una ruta, una obra o un incendio.

### Qué se comprobó y qué no

Los números de los 48 están en la fuente que cita cada uno. 30 los encontró un programa en el documento, nueve salen de tablas de Datina y nueve se leyeron a mano. No se leyó entero cada documento. Las causas, las preguntas, las ideas y la comparación con otro lugar las escribimos nosotros y no tienen una fuente detrás. La página lo dice al lado de las causas y de la comparación.

**Nadie de cada lugar los leyó.** Se buscaron en documentos, desde lejos. Una persona de cada provincia tiene que decir si el problema es ese, si está bien contado y cuál falta. Mientras tanto, la página lo avisa en la entrada y en cada problema, con un enlace a la lectura de esa provincia.

Para mirar primero:

- **El plomo de Abra Pampa** (`p38b`) es el más delicado: el dato es de 2006 y habla de la sangre de chicos de la ciudad. El autor decidió publicarlo el 2 de enero de 2027, con su año y su fuente a la vista. Si alguien de ahí pide sacarlo, hace falta otro problema de Jujuy, porque cada jurisdicción lleva dos.
- **Datos viejos**: Santa Fe (`p82b`, 2003), Santa Rosa (`p42b`, 2009), el Pilcomayo (`p66a`, 2009), el Reconquista (`p06a`, 2014), los pozos de La Rioja (`p46a`, 2015) y el río nuevo de San Luis (`p74a`, 2016). Cada texto dice su año.
- **La fuente es un medio que cita a un organismo** en seis: `p10a`, `p14a`, `p34b`, `p46b`, `p50a` y `p58a`.
- **Cambian rápido**: el cierre del paso de Clorinda (`p34b`, diciembre de 2026) y el pronóstico de nieve de Mendoza (`p50a`).

Las vacunas quedaron afuera: algunas provincias figuran con más de 100% de cobertura y confunde si no se explica.

## La lectura de cada provincia

Es la forma de que alguien del lugar diga si los dos problemas de su provincia están bien contados. `laboratorio?leer=jujuy` los muestra enteros en una sola pantalla: el dato con su fuente, las ocho causas y, en un desplegable, todo lo demás. Cada frase tiene al lado "Corregir", que abre un campo debajo. Al final de cada uno pregunta si conoce el lugar, y al pie, qué problema falta y, si la persona quiere una respuesta, su correo. Ese enlace es el que conviene mandar. También se llega desde "Avisanos", en la entrada y en cada problema propio. El nombre de la provincia va como en su página: `santiago-del-estero`, `caba`.

- **Qué se pide.** Solo corregir lo que está mal. Son unas 40 frases, y nadie contestaría una por una si están bien. No marcar nada también es una respuesta, y la página lo dice antes de enviar.
- **Por qué pregunta si conoce el lugar.** Una provincia es grande: quien vive en San Salvador de Jujuy puede no haber estado en Susques. Sin esa respuesta, alguien que no corrige nada porque no sabe se confunde con alguien que lo leyó y está de acuerdo. Un problema queda leído cuando contestó al menos una persona que vive ahí o que lo conoce.
- **Cómo llega.** Al correo de Datina, con el asunto "Datina, lectura de Jujuy", por la misma función que los mensajes de Contacto (`docs/deploy/CONTACTO.md`). Si esa función no tiene sus claves, la persona lo manda por WhatsApp a quien le pasó el enlace, lo manda por correo o lo copia. A quien llega desde "Avisanos", sin que nadie le pase nada, no se le ofrece WhatsApp. La página pregunta antes cuál de las dos cosas anda y muestra solo esos botones. Windows no abre un enlace de correo de más de unas 2.000 letras, y el navegador no avisa: ahí, con más de tres o cuatro correcciones, "Mandar por correo" copia la lectura y abre un correo con el lugar para pegarla. En un teléfono entra entera hasta unas quince correcciones.
- **Qué sale de la página.** Lo que la persona marcó y escribió ahí, cuando toca el botón. "Ver el mensaje" lo muestra entero antes. El sitio no guarda nada. Hasta que se manda, queda en la pestaña, también al recargar.
- **Qué hacer con lo que llega.** Una corrección no entra sola: primero se busca una fuente. Si cambia el hecho, van su año y su enlace en `problemas.json`, y al armar el sitio cambian la página y las hojas en papel. Si la persona dice que el problema es otro, hace falta escribir uno nuevo, con las reglas de arriba.

## La mesa de pruebas

`docs/aula/mesa/` tiene el prototipo anterior, solo con el hospital y solo con Jujuy, que en el laboratorio es una de las cuatro pruebas: `mesa-de-pruebas.html`, en pantalla, y `mesa-de-pruebas-en-papel.pdf`, cinco hojas A4 con una guía docente, que arma `python scripts/aula_mesa.py`. La mesa pregunta antes a quién ayudar. El laboratorio todavía no.

## Qué falta

1. Que una persona de cada provincia lea sus dos problemas. La pantalla ya está ("La lectura de cada provincia"): falta mandar los 24 enlaces.
2. Que cinco o seis personas, chicos y adultos, lo usen sin ayuda.
3. Que alguien la use con un lector de pantalla y en un teléfono de verdad.
4. Que dos o tres docentes den una clase con las hojas, y digan qué sobra y qué no se entiende.
5. El inglés. El menú está en los dos idiomas y la página, solo en castellano: conviene traducirla cuando los problemas ya estén leídos en cada lugar.
6. Decidir si va en la portada del sitio, que hoy no la nombra fuera de la barra y el pie.
