# El diseño del laboratorio

Cómo se ve y cómo se usa el laboratorio de problemas, desde el rediseño del 1 de enero de 2027. Lo pidió el autor: "la maqueta que me pasaste es extremadamente IA slop, te pido por favor que pienses en el ux ui del usuario, que sea lindo y responsive". Qué es y cómo se arma está en `LABORATORIO.md`. Acá están los valores, las piezas con sus estados y la revisión de accesibilidad.

## Las decisiones

1. **Empieza por un lugar y no por una lista.** La entrada es el relieve del país con los 48 lugares marcados, y cada problema propio se ve desde arriba, en su foto de satélite. En once son dos fechas del mismo lugar, que se comparan corriendo una línea.
2. **Una sola pregunta por pantalla.** El título es lo que hay que contestar. Lo contestado queda en un renglón con "Cambiar", y el foco pasa a la pregunta que sigue.
3. **Siempre se puede seguir.** "Seguir" nunca se apaga, tampoco sin contestar. Lo que hay que hacer lejos de la pantalla, como hablar con alguien o medir, queda en la ficha como "Lo que falta hacer".
4. **Las causas pasan de a una, como cartas.** Ocho casillas juntas se marcan sin leer.
5. **La ficha se escribe sola**, al costado en la computadora y detrás de un botón en el celular. Nadie llega al final a llenar un formulario.
6. **Lo que es para docentes va plegado al pie de cada paso.** Quien entra por su cuenta no lo necesita. Las hojas en papel son la excepción: su botón está a la vista en Ver, porque quien prepara una clase las busca antes de empezar, y repetido en lo plegado de los demás pasos.
7. **Lo que no es de un lugar va por tema, todo a la vista** (2 de enero de 2027). Hasta ese día eran tres pestañas, "De este siglo", "En toda la provincia" y "Del barrio o la escuela", que mezclaban cuándo con dónde y dejaban ver un solo grupo por vez. Un índice se recorre de un vistazo y agrupa con un solo criterio. Las cifras salieron de la lista porque había filas con y sin número, y aparecen al abrir cada problema.
8. **La lectura de una provincia va entera en una pantalla, y se corrige sobre el texto** (2 de enero de 2027). Quien vive ahí lee los dos problemas como los lee cualquiera, y toca "Corregir" al lado de la frase que no es así. Un cuestionario con "¿está bien?" en cada frase tendría unas 40 preguntas. En la computadora, la foto queda fija al costado mientras se lee.

Lo que no va, porque es lo que hacía que la primera maqueta pareciera de molde: etiquetas en mayúsculas arriba de los títulos, tarjetas iguales repetidas, íconos o dibujos de adorno, barras de avance, "Paso 1 de 7", textos encima de las fotos, emojis, degradés y más de un color de acento.

## Los valores

Son los de Datina (`scripts/datina.css` y `scripts/noche.css`), con un nombre corto, y están en `#lab`, al comienzo de `scripts/laboratorio/laboratorio.css`. Se usan siempre por su nombre. Los de noche son los del botón de la luna del sitio (`docs/roadmap/NOCHE.md`).

Nada de lo que `datina.css` le da a un título, un botón o un texto entra al laboratorio, y nada de lo suyo sale: `#lab` corta lo que se hereda (`all: initial`) y cada cosa de adentro vuelve a lo del navegador (`all: revert`). Lo que depende de la barra del sitio va aparte, sobre `html[data-lab]`.

| Valor | De día | De noche | Para qué |
|---|---|---|---|
| `--bg`, `--sup`, `--sup2` | `#ffffff`, `#f6f8fb`, `#edf2f8` | `#1a1d20`, `#1f2326`, `#272c31` | El fondo y sus dos grises |
| `--agua` | `#dcebf8` | `#26333e` | La entrada, lo elegido y las preguntas para hacer |
| `--tinta`, `--gris` | `#18212b`, `#56606c` | `#e9ebee`, `#aeb5bd` | El texto y lo que acompaña |
| `--azul`, `--hondo` | `#2c74b5`, `#1f5e97` | `#8fc1ec`, `#b4d6f3` | El único acento. `--hondo` es para texto sobre un fondo de color |
| `--lleno`, `--enlleno` | `#2c74b5`, `#ffffff` | `#74acdf`, `#0e1012` | El botón principal y su letra |
| `--sol`, `--marca`, `--solsuave` | `#f6b40e`, `#fbdb82`, `#fdf0cc` | `#f6b40e`, `#604d1a`, `#3d3519` | Solo para marcar: un lugar en el mapa, la cifra del dato, los problemas que más pesan en la provincia, la frase que se corrige y un aviso |
| `--mal` | `#b34700` | `#ff9e63` | Un error |
| `--m0`, `--m1` | `#d5e5f3`, `#174a79` | `#33424f`, `#c3e0f8` | Los extremos del mapa pintado con el dato |
| `--borde`, `--linea` | `#7f8c99`, `#dfe6ee` | `#7c858f`, `#33383e` | El borde de lo que se toca y la línea que separa |
| `--r`, `--r2` | 10 y 16 px | iguales | Los controles y las piezas grandes |
| `--m` | 16 a 40 px, según el ancho | igual | El margen de la página |

**La letra** es Roboto Flex, condensada en los títulos (ancho 55) y normal en el texto. El texto va de 16 a 19 px y lo que acompaña en 15. Lo más chico mide 13 y es solo para créditos y rótulos.

**Los espacios** son los de la escala de Datina: 8 y 12 dentro de una pieza, 24 y 32 entre preguntas, 64 entre las partes de la entrada.

**El lugar en el sitio** (2 de enero de 2027). En la entrada se ven la barra, las migas, "Seguí explorando" y el pie de siempre, y el relieve va de borde a borde. En los siete pasos queda arriba una sola barra, la del problema: la del sitio se va al bajar y vuelve si se abre uno de sus menús. Las migas y "Seguí explorando" no se muestran ahí, para no sacar del problema.

**El movimiento** tiene tres usos, todos de 250 ms: la pantalla que llega, la carta que pasa y la ficha que sube. Avisan que algo cambió. Además, el botón que se toca se achica apenas. Con el movimiento reducido no hay ninguno.

**Los cortes** son 360, 480, 560, 600, 860 y 1180 px, escritos en em. Hasta 860 hay una sola columna. Desde 860, la foto y la ficha van a la izquierda y el trabajo a la derecha. Desde 1180, el encabezado de los pasos entra en un renglón.

## Las piezas

Cada una es una función de `pantallas.js` y una clase de `laboratorio.css`.

| Pieza | Función y clase | Variantes | Estados |
|---|---|---|---|
| Botón | `bt()`, `.lleno`, `.borde`, `.texto`, `.redondo` | Principal, uno por pantalla. Con borde, para lo demás. Subrayado, para lo secundario. Redondo, con un ícono y su nombre en `aria-label` | Al pasar, al tocar (se achica 3%), con foco y apagado |
| Opción | `opciones()`, `.op` | Con una bajada, o de a dos o de a tres en un renglón (en el celular, siempre una debajo de la otra) | Elegida: fondo celeste, círculo lleno y letra más gruesa |
| Tramo | `.tramo` | Dos a cuatro valores de lo mismo | Elegido: fondo blanco con borde azul |
| Casilla | `.marcas` | Varias a la vez | Marcada: fondo celeste y tilde |
| Campo | `campo()`, `sel()`, `.campo` | De un renglón, de varios, numérico, fecha y lista | La etiqueta va arriba y la ayuda entre la etiqueta y el campo. El error va debajo y dice cómo se arregla |
| Pregunta | `preg()`, `.preg` | | Sin contestar: las respuestas. Contestada: un renglón con "Cambiar" |
| Carta | `.mazo` | | La pila de atrás se achica a medida que quedan menos. Al final dice cuántas causas pasan |
| Desplegable | `det()`, `summary` | | Recuerda si estaba abierto |
| Lugar | `tarjeta()`, `.lugar` | Grande y chico | Al pasar o con foco, se marca su punto en el mapa |
| Índice por tema | `indice()`, `.temas` | Dos columnas en el celular y tres en la computadora. Con la letra muy grande, una | Resaltado: pesa más ahí que en la mayoría, y el lector de pantalla lo dice. Sin dato en esa provincia: lo avisa y no se puede tocar |
| Dato | `.dato-g` con `mark` | | La cifra marcada es la misma que dice el texto |
| Fotos | `foto()`, `.par`, `.cuad` | Una, o dos para comparar | La línea se mueve con el dedo, el mouse o las flechas |
| Línea de lugares | `tira()`, `.tira` | Provincias o departamentos | El propio en amarillo y el que se compara, con su nombre |
| Ficha | `hoja()`, `.hoja` | Al costado, o en una ventana en el celular | Arranca con el problema y su dato. Lo que no se contestó no aparece. Las tareas de afuera van al final, en "Lo que falta hacer" |
| Hojas en papel | `papel()`, `enPapel()`, `.papel` | Con borde y su ayuda al lado, en Ver. Con borde, en la mitad de "¿Lo vas a usar en clase?", en la entrada. Subrayado, adentro de lo plegado | Los del botón. Es un enlace: el lector de pantalla dice que es un PDF y que se abre aparte |
| Frase para corregir | `fila()`, en `lectura.js`, `.frases` | El dato, con su fuente, o una frase sola | Con "Corregir" a la derecha. Corregida: fondo amarillo claro, "Deshacer" y su campo debajo, con el foco adentro. Deshacer no borra lo escrito: vuelve si se corrige otra vez |
| Cierre de la lectura | `cierre()`, en `lectura.js`, `.manda` | Con "Enviar" o, si el sitio no puede mandarlo, con correo y copiar, y con WhatsApp si se entró por un enlace | Dice cuántas frases se marcaron. El correo mal escrito se avisa debajo del campo. Mientras sale dice "Enviando". Si no salió, no se pierde nada y ofrece probar de nuevo o mandarlo de otra forma. Si llegó, la pantalla pasa a ser el agradecimiento |
| Falta de datos | `#fallo`, en `arranque.js` | | Se ve la entrada, que viene escrita en la página, con el aviso al pie y "Probar de nuevo". Lo que se tocó mientras cargaba se hace al llegar los datos |
| Aviso | `avisa()`, `#avi` | Arriba de la barra de abajo o, si no hay barra, al pie | Dura seis segundos y lo lee el lector de pantalla. Nunca tapa lo que hay que tocar |

Una pieza nueva usa estos valores. Si hace falta otro color u otra medida, primero se suma arriba.

## El papel

Dos cosas se imprimen: las hojas de cada problema (`scripts/laboratorio/hojas.css`) y, desde la página, la ficha (el final de `laboratorio.css`).

**Las hojas** llevan la misma letra y los mismos azules que la página, y se entienden igual en una fotocopia en blanco y negro: ningún color dice algo que no esté escrito. Arriba están los siete pasos con el de esa hoja marcado, como en la barra. Después, la pregunta, lo que hay que hacer y el lugar para escribir.

| Valor | Cuánto | Para qué |
|---|---|---|
| Margen | 16 mm a los costados y 9 arriba y abajo | Lo que una impresora común alcanza a imprimir |
| Renglón | 8,2 mm | Como el de una carpeta. Nunca menos |
| Casillero | 4 mm | Marcar con lápiz |
| Texto | 10,5 puntos, y 9,25 la ayuda | Lo más chico, 7,75, es solo para créditos |
| Título | 25 puntos, condensada | La pregunta del paso |
| `--gris` | `#4c5762` | Más oscuro que en la página, para que salga en la fotocopia |
| `--raya` | `#8b97a4` | Todo lo que se usa para escribir o dibujar: los renglones, los recuadros y la cuadrícula |
| `--fina` | `#c9d2db` | Solo las líneas que separan. En una fotocopia clara se pierden |

Lo que sobra de cada hoja se llena de renglones: el programa mide cuántos entran. El PDF lleva su título y sus etiquetas, para que lo lea un lector de pantalla.

**La ficha** sale sola, en dos columnas y en colores claros aunque la página esté de noche. Lo que solo sirve en papel, como el renglón para el nombre, no se ve en la pantalla.

## La revisión de accesibilidad

Con la norma WCAG 2.1, nivel AA, el 1 de enero de 2027. Salieron ocho problemas, cinco importantes y tres menores. Están los ocho corregidos.

| Qué pasaba | Criterio | Gravedad | Cómo quedó |
|---|---|---|---|
| En cinco lugares, al tocar un botón con el teclado se perdía el lugar y había que volver a empezar desde arriba | 2.4.3, orden del foco | Importante | El foco pasa a lo que sigue |
| En el celular, la ficha no se podía recorrer con el teclado | 2.1.1, teclado | Importante | Recibe el foco y se mueve con las flechas |
| "La primera medición" tenía un contraste de 4,36 sobre su fondo gris | 1.4.3, contraste | Importante | Pasó a `--hondo`, con 6,01 |
| Con la letra al doble, el logo y "Problemas" se encimaban | 1.4.4, tamaño del texto | Importante | Los cortes van en em: con letra grande se ve el diseño de una pantalla más chica |
| El alto contraste de Windows borraba los bordes de los botones y las marcas de los gráficos | 1.4.11, contraste de lo que no es texto | Importante | Tiene sus propias reglas |
| A 320 píxeles, los nombres de los siete pasos se tocaban | 1.4.10, reajuste | Menor | La letra es más angosta en esas pantallas |
| A 320 píxeles, "Ver" medía 23 de ancho | 2.5.8, tamaño del objetivo | Menor | Mide 28, y todo lo demás, al menos 44 |
| El texto alternativo de la foto repetía el epígrafe | 1.1.1, contenido no textual | Menor | Dice qué lugar es, y el epígrafe, qué se ve |

El contraste de lo que más se usa. Hace falta 4,5 para el texto y 3 para los bordes:

| Qué | De día | De noche |
|---|---|---|
| Texto sobre el fondo | 16,26 | 14,17 |
| Texto gris sobre el fondo | 6,39 | 8,18 |
| Texto gris sobre celeste | 5,26 | 6,24 |
| Azul sobre el fondo | 4,92 | 8,87 |
| Letra del botón principal | 4,92 | 7,91 |
| La cifra marcada | 12,05 | 6,83 |
| Un problema resaltado | 5,01 | 5,38 |
| Un error sobre el fondo | 5,50 | 8,32 |
| Borde de un campo | 3,43 | 4,52 |

**Con el teclado:** Tab recorre la pantalla en el orden en que se lee, Enter o la barra espaciadora tocan, las flechas mueven la línea que compara dos fotos y Escape cierra la ficha. Al cambiar de pantalla, el foco va al título. El botón de volver del navegador vuelve una pantalla.

**Con qué se revisó:** axe-core 4.14 en 33 pantallas distintas, y el 2 de enero de 2027 en las cinco de la lectura de una provincia, de día y de noche, en la computadora y en el celular, la prueba de este laboratorio, el árbol de accesibilidad del navegador, el espaciado de texto del criterio 1.4.12 y la letra al doble.

**Lo que falta:** nadie la usó con un lector de pantalla de verdad (NVDA, VoiceOver o TalkBack) ni en un teléfono de verdad. Un programa encuentra una parte de los problemas. El resto aparece cuando la usa alguien.
