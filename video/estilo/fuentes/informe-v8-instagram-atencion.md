# Informe v8: tres cuentas de Instagram y un video de YouTube sobre atención y edición (15 de diciembre de 2026)

El 15 de diciembre de 2026, después de la devolución de que a los videos les falta "un poco de ritmo" y "más hook" (`../../ATENCION.md`), el autor pasó tres reels y pidió mirar todo lo que esas cuentas publicaron en los últimos 14 días:

- **@kallawaymarketing** (Kallaway): un consultor de crecimiento en redes. En el enlace explica cómo hacer que se entienda un video educativo.
- **@chrismoran__** (Chris Moran): explica estilos de edición. En el enlace muestra el corte que usa Vox para pasar de una escena a otra.
- **@seo.bros** (Seo Brothers): dos hermanos creadores. En el enlace explican los "lazos abiertos".

Después sumó un video largo de Kallaway en YouTube, sobre los ganchos, y un texto con su marco de los "ladrillos" (punto 3).

**Cómo se miró.** Todo con Claude in Chrome, en la cuenta del autor, sin bajar ningún archivo:

- Las fechas, las leyendas y los "me gusta", comentarios y envíos se leyeron en la página de cada publicación.
- Las vistas salen de la grilla de Reels de cada perfil.
- Los cuadros se tomaron pausando el video en la pestaña y llevándolo a cada segundo.
- El método está en la habilidad `analizar-reel`, en `.claude/skills/analizar-reel/SKILL.md` de la raíz del repositorio.

**Límites:**

- **No se escuchó el audio.** Lo que se dice sale de la leyenda (Kallaway publica el guion entero) o de los subtítulos quemados en el video (Chris Moran y seo.bros).
- **Las medidas son de a 1 a 3 segundos, no cuadro a cuadro.** Medir cortes exactos pide bajar los videos, con permiso del autor.
- **Las vistas son las del 15 de diciembre.** Las de los videos de pocas horas no se pueden comparar con las demás.
- **Todo lo que dicen estas cuentas es nivel C** (la escala de `ATENCION.md`): práctica o recomendación sin datos publicados. Kallaway, además, vende cursos y habilidades de Claude a partir de lo que recomienda.

Como en los informes v1 a v7, no se guarda ni se reutiliza nada de las referencias: ni imágenes ni música, y tampoco el texto de sus guiones, que acá van resumidos.

## 1. Los tres reels del autor, cuadro por cuadro

### Kallaway: cómo hacer que se entienda (25 de noviembre, 89,8 s)

4.959 "me gusta", 2.156 comentarios y 1.595 envíos. La pantalla va partida en tres franjas:

- **Arriba:** un título que mezcla dos letras, una grotesca negrita y una serif cursiva.
- **Al medio:** un diagrama sobre fondo negro con una cuadrícula de puntos y un solo acento rojo, y debajo, en blanco, una sola palabra de lo que dice en ese momento.
- **Abajo:** un tercio de la pantalla con él hablando a cámara.

| Segundo | Pantalla | Qué dice (resumido) |
|---|---|---|
| 0 a 4 | Título "el mejor truco para contar historias" y cinco miniaturas de videos alrededor de un círculo rojo | Que es el mejor truco para videos educativos |
| 5 | Corte a su cara a pantalla completa, con el nombre del concepto en serif cursiva | El nombre: "Comprehension Maxxing" |
| 7 a 9 | Título nuevo, una curva de retención roja que cae y una barra de "nivel de comprensión" que entra al costado, de verde a rojo | Que la gente se va porque deja de entender |
| 12 | Cara a pantalla completa | |
| 15 | "El atajo en 2 pasos": el nombre del concepto arriba y dos cajas numeradas | Que son dos pasos |
| 18 a 41 | Rótulo fijo arriba con un ícono y el nombre del primer paso ("Visual Alignment"). Debajo, fragmentos de otro creador, una barra de avance y una grilla de 9 cuadros | Que cada imagen coincide con cada palabra, y que eso lleva meses de trabajo |
| 45 a 49 | Cara a pantalla completa | |
| 53 a 66 | Rótulo del segundo paso ("Hawk Eye Narratives"): un halcón que baja en picada, un círculo rojo de foco y un cono que va de ancho a angosto | Que se cuenta de lo general a lo particular |
| 75 a 90 | "Comentá la palabra y te mando el documento", con las páginas del documento | El pedido, el seguir y el "22" para trabajar con él |

**Lo que se mide:**

- En casi cada muestra, tomadas cada 2 a 4 s, entró un elemento nuevo o cambió el diseño.
- Tiene tres diseños de pantalla que se alternan: la pantalla partida, la cara a pantalla completa y el rótulo fijo de una parte con su ejemplo.
- La parte con datos termina a los 75 s. El pedido dura 15 s, el 17% del video: casi lo mismo que nuestra cola de 12 a 14 s.

### Chris Moran: el corte de Vox (26 de junio, 29,3 s)

22,9 mil "me gusta", 87 comentarios y 5.609 envíos. Los subtítulos van de a una o dos palabras, en mayúsculas, dentro de una etiqueta gris chica.

| Segundo | Pantalla |
|---|---|
| 0 a 1 | Una foto de la Casa Blanca, con "mirá este corte de Vox" escrito arriba y una flecha roja dibujada a mano |
| 2 a 3 | Corte a un dibujo de líneas del mismo edificio, **con el mismo encuadre**: el edificio queda en el mismo lugar y del mismo tamaño |
| 4 a 6 | Vuelve a la foto y otra vez al dibujo, para que se vea el corte dos veces |
| 7 a 8 | Un diagrama, "cortar en la curva": una curva de velocidad que sube hasta un pico y baja. El clip 1 va hasta el pico, el clip 2 arranca ahí y el corte está en el pico |
| 9 | Acercamiento al dibujo: la cámara sigue moviéndose a través del corte |
| 10 a 27 | Él a cámara y la pantalla de After Effects: las dos capas se agrandan juntas, la segunda atada a la primera. La curva frena en los dos extremos y el corte cae en el pico. Al final, "Posterize Time" a 12 cuadros por segundo, que llama "el estilo Vox" |
| 29 | Termina en el dibujo, igual que como empezó: el video vuelve al comienzo sin salto |

**La receta:**

- Dos imágenes de lo mismo, con el mismo encuadre.
- Un acercamiento que acelera hasta el corte y frena después.
- El corte, seco, en el momento más rápido, donde el ojo no lo ve.
- Todo a 12 cuadros por segundo.

### seo.bros: los lazos abiertos (10 de diciembre, 56,2 s)

48,9 mil "me gusta", 318 comentarios, 1.294 republicaciones y 30,7 mil envíos.

| Segundo | Pantalla | Qué dice (resumido) |
|---|---|---|
| 0 a 3 | Un estudio de podcast. El subtítulo va al centro, de una a tres palabras, con una palabra en verde | Cómo se hace un video imposible de pasar de largo |
| 4,5 | **Cambia el diseño.** Fondo gris claro, el clip en una tarjeta arriba y el subtítulo en negro con la palabra clave en rojo. Abajo, dos círculos: "cerrado" y "abierto", este con un signo de pregunta | Que hay que cerrar los lazos, y qué es un lazo |
| 6 a 18 | Dos figuritas negras sobre una línea. Una habla (un globo) y a la otra le aparece un "?", después un "!" y después dos "?": **el dibujo cambia con cada frase** | Que la gente se queda para que le contesten |
| 20 a 24 | Vuelve a pantalla completa para una reacción, con un "?" rojo encima | |
| 26 a 44 | Un ejemplo: alguien desaparece dos días, lo encuentran en un aeropuerto, ¿por qué?, para ir a Las Vegas, ¿por qué?, por una chica... **Cada respuesta abre otra pregunta.** Abajo, una línea de tiempo con íconos (auto, avión, anillo) y, a la derecha, un círculo rojo que carga: el lazo que sigue abierto | El ejemplo, frase por frase |
| 46 a 52 | Un anzuelo rojo y, después, un celular con la lista de lo que el video fue contestando | Que el video contestó algo y vos te quedaste por lo que faltaba |
| 52 a 56 | A cámara, con la tarjeta del perfil para seguir | Seguir |

**Un mismo video con dos comienzos.**

- Una hora después del enlazado publicaron otro (`DgwBNw0RkcV`, 54,6 s) con la misma edición desde el segundo 3.
- Cambia el comienzo: el enlazado abre con una pregunta de once palabras y el otro, con una de cinco ("cómo hacerse viral").
- El de cinco palabras está en la grilla del perfil, con 986 mil vistas. El enlazado no aparece en la grilla, así que sus vistas no se ven.
- Es la prueba de dos comienzos que propone `ATENCION.md` (punto 8), hecha por una cuenta grande.

## 2. Lo que publicaron del 1 al 15 de diciembre

### Kallaway: 14 reels, uno por día salvo el 12

Vistas en miles. El del 15 tenía 4 horas cuando se midió.

| Fecha | Largo | Vistas | Me gusta | Comentarios | Envíos | Tema | Cómo abre |
|---|---|---|---|---|---|---|---|
| 15/12 | 66,5 s | 19,3 | 479 | 421 | 142 | La "era del esfuerzo alto": un mapa de formatos según cuánto cuestan | Anuncia un cambio de época |
| 14/12 | 87,3 s | 45,3 | 1.183 | 487 | 348 | Las 4 S del gancho | "El marco más fácil para..." |
| 13/12 | 115,8 s | 23,8 | 460 | 423 | 90 | Tres cosas que hizo distinto para crecer | Un resultado propio, con cifras |
| 11/12 | 56,9 s | 61,5 | 2.013 | 1.044 | 514 | La alineación del gancho | La causa de un problema del que mira |
| 10/12 | 84,7 s | 21,5 | 357 | 210 | 132 | Cómo armar la leyenda | Condición ("si querés más clientes...") |
| 9/12 | 127,0 s | 21,7 | 498 | 132 | 50 | Calidad contra cantidad | Condición |
| 8/12 | 82,5 s | 46,5 | 1.560 | 551 | 506 | Palabras de fuerza | "La forma más fácil de..." |
| 7/12 | 79,0 s | 61,9 | 2.456 | 634 | 739 | Pirámide del estilo visual propio, en 6 niveles | Una lista con su número |
| 6/12 | 86,3 s | 38,2 | 785 | 635 | 338 | Estructura de guion para profesionales | "El mejor formato para..." |
| 5/12 | 119,0 s | 32,8 | 610 | 135 | 178 | Plan para la cuenta de un cirujano plástico | Caso hipotético ("si tuviera que...") |
| 4/12 | 134,1 s | 36,8 | 948 | 523 | 236 | El "triple gancho" | Promesa con superlativo ("imposible de saltear") |
| 3/12 | 34,7 s | 46,6 | 1.099 | 1.337 | 396 | Su base de videos, buscable | "El recurso más valioso del mundo para..." |
| 2/12 | 112,0 s | 33,2 | 946 | 210 | 145 | La calidad de los seguidores | Condición |
| 1/12 | 50,3 s | 52,2 | 1.569 | 2.347 | 740 | Cobrar por publicar en X | Una novedad ("ahora se puede...") |

**Las cifras, del 1 al 14 (13 reels):**

- El largo va de 35 a 134 s, con una mediana de 86 s.
- Las vistas van de 21,5 a 61,9 mil, con una mediana de 38 mil.
- Los 8 de menos de 90 s tienen una mediana de 47 mil vistas. Los 5 de 90 s o más, de 33 mil.
- Ordenados por largo y por vistas, la correlación de Spearman da −0,73: los más cortos tuvieron más vistas.
- Es una sola cuenta, con 13 videos de temas distintos: no prueba que el largo cause nada.
- Los comentarios están inflados por los "comentá la palabra y te mando...", así que no miden interés.
- Mediana de los "me gusta" sobre las vistas: 2,6%. De los envíos: 0,8%.

**Cómo escribe (en los 14):**

- **La primera frase** es una de tres cosas:
  - una promesa con superlativo ("lo más fácil", "lo mejor", "lo más valioso")
  - una condición ("si querés X, hacé esto")
  - la causa de un problema del que mira.
- **La segunda frase suele nombrar el concepto** ("se llama...", "yo le digo...").
- **Anuncia cuántas partes hay** (2 pasos, 3 cosas, 4 S, 6 niveles) y las recorre de a una.
- **Cierra siempre igual:** "comentá la palabra y te mando el documento o la habilidad", seguir, y "22" para trabajar con él.
- **La leyenda es el guion entero**, con el gancho en la primera línea.

**Lo que dice que funciona (nivel C, sin datos publicados):**

1. **Comprensión.** Cada imagen tiene que coincidir con lo que se dice en ese momento, y lo que se cuenta va de lo general a lo particular.
2. **Las 4 S del gancho:**
   - el tema claro en la primera frase
   - lo que está en juego para el que mira
   - palabras simples
   - oraciones cortas, directas y en voz activa.
3. **Alineación del gancho.** Lo que se dice, lo que se escribe en pantalla y lo que se ve tienen que ir juntos. Si se contradicen, la gente se va. El escrito pesa más que el dicho, porque se lee más rápido de lo que se escucha.
4. **La leyenda.** El gancho en la primera línea, el guion entero debajo para leerlo con calma y los pedidos al final.
5. **Palabras de fuerza.** Un banco de palabras sacado de los videos que mejor funcionan en el tema. También sugiere escucharlos con los ojos cerrados para notar qué palabras frenan.
6. **Estilo visual propio, en seis niveles:**
   - la persona
   - el escenario
   - las imágenes que se eligen
   - los cambios de diseño de pantalla y su ritmo
   - la marca y las letras
   - el movimiento.
7. **Cuatro cosas en cada guion:** algo útil, una emoción, curiosidad y una prueba de lo que se dice.
8. **Calidad antes que cantidad**, y después subir la cantidad sin bajar la calidad.
9. **La "era del esfuerzo alto".** Los formatos fáciles se saturaron, así que gana la ejecución cuidada.
10. **Auditar los propios videos.** Comparar los que anduvieron con los que no, para encontrar diferencias de palabras: "convertí a Claude en..." le funcionaba y "usá Claude para..." no.

### Chris Moran: 2 reels

| Fecha | Largo | Vistas | Me gusta | Comentarios | Envíos | Qué es |
|---|---|---|---|---|---|---|
| 11/12 | 52,0 s | 59 mil | 1.181 | 7 | 147 | Un collage de revista. Publicidad paga de Photoshop: papel impreso y escaneado para sacar texturas, el collage armado en Photoshop y movido en After Effects |
| 2/12 | 41,6 s | 164 mil | 9.673 | 77 | 1.985 | Cómo recrear el tema visual del "Spotify Wrapped", publicado el mismo día del lanzamiento: degradés de colores sobre negro |

**Lo que se repite:**

- **Primero el resultado y después cómo se hace.** El collage abre y cierra con el mismo cuadro: el título en una grotesca angosta sobre una tira de semitono y una flecha roja a mano.
- **El que salió el día del lanzamiento casi triplicó al otro.** Es una observación de dos videos, no una prueba.

De antes del período, y cerca de lo nuestro: semitonos (16 de noviembre), "si tus fotos se ven planas" (fotos viejas con textura) y la música que cambia la emoción.

### seo.bros: 4 reels en la grilla y el enlazado

Es una cuenta nueva, de dos creadores que ya tenían cuentas grandes. Sus cifras no se comparan con las de una cuenta que empieza.

| Fecha | Largo | Vistas | Qué es |
|---|---|---|---|
| 15/12 | 74,5 s | 21 mil (17 horas) | Por qué un video les dio más seguidores |
| 10/12 | 54,6 s | 986 mil | Los lazos abiertos, con el comienzo corto |
| 10/12 | 56,2 s | No se ve (no está en la grilla) | El enlazado: los lazos abiertos, con el comienzo largo |
| 7/12 | 113,5 s | 89 mil | Cómo llegaron a 15 millones de seguidores |
| 4/12 | 111,0 s | 2,1 millones | Cuánto cobraron en su mejor mes |

## 3. Lo que sumó el autor después: un video largo de Kallaway y su marco de "ladrillos"

### "The Psychology of Killer Hooks" (YouTube, 5 de agosto de 2026, 31,5 min)

Tenía 273 mil vistas y 8.385 "me gusta" el 15 de diciembre. El autor lo pasó desde el minuto 7, el capítulo del texto en pantalla. Se leyeron la descripción y la transcripción automática de YouTube, y se miraron cuatro cuadros de ese capítulo.

En el cuadro de 7:08 hay cinco reels de ejemplo, de otros creadores. En todos, el texto del gancho va en el tercio de arriba o a media altura, con 5 a 10 palabras:

- en uno o dos renglones de letra común, a veces sobre una caja blanca
- o en tres renglones, con uno mucho más grande que los otros: una cifra o dos palabras en mayúsculas de color.

El resto del capítulo es él a cámara, con alguno de esos ejemplos a los costados.

| Capítulo | Qué dice (resumido) |
|---|---|
| Por qué alguien frena (0:52) | Quien pasa videos va en automático. Para que frene hace falta una reacción involuntaria ante algo nuevo, lo que la psicología llama respuesta de orientación. El gancho tiene que contestar dos preguntas: de qué es el video y qué se gana si se sigue mirando |
| Las 4 S (2:09) | El tema, lo que está en juego, la velocidad y la claridad. La velocidad no es hablar rápido sino decirlo en pocas palabras: un gancho de 8 palabras se entiende entero, uno de 28 no. La claridad es que se entienda de una sola manera, sin juegos de palabras |
| Los tres ganchos (4:56) | El texto en pantalla (no los subtítulos), la imagen y lo que se dice. Hay un cuarto, la primera línea de la descripción. Los tres tienen que decir lo mismo: si la imagen sola no deja adivinar el texto, confunde |
| El texto en pantalla (7:02) | Es el más importante, porque el ojo encuentra las palabras antes de entender la imagen. Va a un tercio de la pantalla desde arriba, sin tapar la cara. Nombra el tema con su nombre propio o técnico y le suma un problema, un resultado buscado o un cambio reciente. Mejor cifras precisas que vagas. Como mucho dos renglones, cortados donde se corta la frase al leerla. Sin signos de puntuación salvo comillas y paréntesis, y sin palabras de enlace ("y", "pero", "que"). Queda unos 3 s como mínimo: el ojo va del texto a la imagen y vuelve antes de decidir |
| Lo que se dice (16:28) | Una forma de frase que ya funcionó (pregunta, tutorial, problema y solución) más "palabras de fuerza". Recomienda buscarlas en los videos que mejor anduvieron y variarlas, no copiarlas |
| La imagen (23:11) | Es el menos importante de los tres. Hay cinco tipos: algo encima de la imagen, un cambio de imagen, que el sujeto se mueva, un efecto o una transición, y una imagen elegida para sorprender. Alcanza con un movimiento chico: los efectos grandes parecen un truco |
| La zona de enganche (26:11) | Las 2 a 4 frases que siguen al gancho, de los 5 a los 10 s. Ahí quien mira confirma que el video es de lo que prometía y decide si confía. Ayudan cuatro cosas: cómo se ve quien habla, la calidad de la producción, que se parezca a quien mira y, la más importante, una prueba (un estudio, una fuente de afuera, una captura) |

### El marco de los "ladrillos" (un texto que pasó el autor)

El texto no tiene firma. Por lo que cuenta (150 dueños de empresas, el orden de los tres ganchos) es de Kallaway. Resumido:

- **Cada video corto se arma con 11 piezas intercambiables,** en cinco grupos que se deciden en este orden:
  1. el formato (un desglose, un escenario, un viaje del héroe)
  2. la idea: el tema, la premisa en una línea y el contenido (los hechos, las opiniones y los ejemplos)
  3. el gancho: el texto, la imagen y lo que se dice, en ese orden de importancia
  4. el guion: la estructura del relato, el pedido final y lo que sostiene la atención
  5. la edición: el diseño de pantalla, el ritmo, los subtítulos y los elementos propios.
- **Un video se diagnostica pieza por pieza,** como un mecánico revisa un motor.
- **No hace falta ser original:** se toman las combinaciones que ya funcionan en el tema y se cambian algunas piezas. Cambiar una y dejar las otras diez ya da un video distinto.
- **Cuatro condiciones:**
  - publicar seguido: como mínimo 3 videos por semana, mejor de 5 a 7
  - cada video con una hipótesis de mejora: qué pieza se cambia y por qué
  - llevar a quien mira hacia algo que se ofrece
  - no parar: la mano se hace cerca del video 50, y la mayoría deja cerca del 25.

## 4. Lo que se repite en las tres cuentas

1. **Una persona a cámara** en todas, como en los 50 videos de datos que miró Bradshaw (`ATENCION.md`, punto 5).
2. **Poco texto en pantalla:** una palabra o una frase corta, al ritmo de la voz, con una palabra en color.
3. **Cambia el diseño de la pantalla, no solo lo que hay adentro.** Kallaway alterna tres diseños y seo.bros, dos.
4. **Un dibujo simple por idea:** un diagrama, un ícono o una figurita, que cambia con la frase.
5. **El concepto tiene nombre**, y el nombre tiene su propio plano.
6. **El video vuelve al comienzo** en los dos de Chris Moran: el último cuadro empalma con el primero.
7. **Duran entre 29 y 134 s.** Los nuestros, de 80 a 110 s, están dentro de ese rango.

## 5. Qué le sirve a Datina

Cada idea es nivel C, salvo que se diga otra cosa. "Confirma" quiere decir que va en la misma dirección que algo que ya se hace o se prueba. "Suma", que es nuevo. "Choca", que va contra una decisión del autor.

| Idea | De quién | Qué hace hoy Datina | Relación | ¿Decide el autor? |
|---|---|---|---|---|
| El texto en pantalla pesa más que la voz en el comienzo | Kallaway | La prueba de Natalidad: la pregunta escrita entera y la cifra en el primer cuadro | Confirma | Ya elegida (15/12) |
| Un elemento nuevo por frase | Kallaway, seo.bros | La prueba "un cambio por frase" | Confirma | Ya elegida (15/12) |
| De lo general a lo particular | Kallaway | El país, después las jurisdicciones, una provincia y las edades | Confirma | No |
| 12 cuadros por segundo | Chris Moran | Todo a 12 poses | Confirma | No |
| Dos comienzos del mismo video | seo.bros | `ATENCION.md`, punto 8: Reels de prueba | Confirma | Ya propuesta |
| Los más cortos tuvieron más vistas (una cuenta, 13 videos) | Kallaway | La versión de 60 s en prueba | Confirma que vale probarla | Ya elegida (15/12) |
| Lazos abiertos: cada parte termina abriendo la siguiente | seo.bros | Una sola pregunta y un hilo sin cortes | Suma, sin pregunta nueva: la frase que abre es una afirmación ("Pero no bajó igual en todas las jurisdicciones.") | Más adelante (15/12) |
| Anunciar cuántas partes hay y tener un rótulo fijo con la parte | Kallaway | Los videos "Preguntas" ya llevan la pregunta fija arriba y la parte abajo | Confirma la parte y suma el anuncio ("Tres cosas:" con tres cajas) | Sí |
| Nombrar la medida una vez, con su propio plano | Kallaway | La voz dice "contando los nacidos cada mil habitantes" al pasar | Suma | No: es redacción |
| Alternar dos o tres diseños de pantalla | Kallaway, seo.bros | Un plano que se va llenando | Suma, y choca con "llegada, una o dos acciones, espera" | Elegido para una maqueta (15/12) |
| Figuritas o íconos simples que cambian con la frase | seo.bros | Figuras de personas en naranja | Suma | Sin elegir (15/12) |
| Corte por coincidencia: dos imágenes de lo mismo con el mismo encuadre, el corte en el pico de velocidad | Chris Moran | Transiciones de zoom, viaje y papel partido ("Para confirmar" en `REGLAS.md`) | Suma: del satélite al mapa gris, de la foto de Añelo al collage | Elegido para una escena de prueba aparte (15/12). Entre las tres pruebas eligió alejarse, que pasó al catálogo como T15 (15/12). Todavía no está en ningún video |
| Texturas de papel impreso y escaneado | Chris Moran | Texturas en código y fotos libres | Suma: un escaneo propio no tiene problema de licencia | Sí |
| Publicar el día que sale el dato | Chris Moran (una observación) | El sitio se actualiza los días 5, 15 y 23 | Suma | Sí |
| La leyenda con el texto entero de la voz | Kallaway | La descripción lleva solo los créditos | Suma. Sirve también a quien mira sin sonido | Elegida (15/12): pasó a `REGLAS.md` |
| "Comentá la palabra y te mando..." | Kallaway | Una pregunta para los comentarios | Choca: no hay nada que mandar. Además, según Mosseri pesan más los "me gusta" y los envíos (nivel A) | Sí. No se recomienda |
| Promesa con superlativo ("lo mejor", "imposible de saltear") | Kallaway, seo.bros | Título neutro, sin cifras ni "te importa" | Choca con el tono neutro | No se recomienda |
| "Lo que está en juego" en el gancho | Kallaway | El por qué importa se muestra, no se dice | Choca en la forma. En el fondo suma: en Datina lo que está en juego es el tamaño del cambio ("casi la mitad"), que la voz ya dice | No: ya está cubierto |
| Una persona a cámara | Las tres | Voz sintética, sin cara | Ya en `ATENCION.md`, punto 6 | Sí |
| Un pedido final de 15 s | Kallaway | La prueba de un final de 6 a 7 s | No confirma ni contradice: él también tiene una cola larga, pero con algo para ofrecer | No |
| El texto en pantalla en dos renglones como mucho, cortados donde se corta la frase, y a la vista al menos 3 s | Kallaway (YouTube) | La prueba de Natalidad: la pregunta escrita entera arriba durante todo el comienzo | Confirma, y suma la regla de los renglones | No: se controla al revisar el guion |
| Sin signos de puntuación en el texto en pantalla | Kallaway (YouTube) | La pregunta del título lleva sus signos | Choca: en castellano la pregunta abre y cierra con signos | No se recomienda |
| Cifras precisas en el texto del gancho | Kallaway (YouTube) | El título sin cifras y, en la prueba, la cifra en grande debajo | Confirma la cifra en grande, fuera del título | No |
| La zona de enganche, de los 5 a los 10 s: confirmar lo que prometió el gancho y mostrar una prueba | Kallaway (YouTube) | La propuesta de Natalidad (`ATENCION.md`, punto 7) pone la fuente con la cifra, entre los 2,6 y los 4,5 s | Confirma. En Datina la prueba es la fuente oficial con su año, a la vista temprano | No |
| Describir cada video en sus 11 piezas y cambiar una por vez, con una hipótesis | Kallaway (ladrillos) | `ATENCION.md`, punto 8: probar un cambio por vez | Confirma, y suma una ficha por video | No: es una herramienta de trabajo (habilidad `revisar-guion-video`) |
| Publicar de 3 a 7 videos por semana | Kallaway (ladrillos) | Todavía no se publicó ninguno | Suma | Sí: depende de cuánto cuesta cada video |
| Llevar a quien mira hacia algo que se ofrece | Kallaway (ladrillos) | El llamado a datina.com.ar al final | Ya está: lo que se ofrece es el sitio | No |
| En la imagen del gancho alcanza un movimiento chico, y los efectos grandes parecen un truco | Kallaway (YouTube) | El estilo sobrio de la guía | Confirma | No |

## 6. Recetas propuestas, sin probar

Nada de esto entra en la guía sin la decisión del autor. Si se aprueba, la primera vez se mide contra su referencia, como se hizo con la familia D.

### Corte por coincidencia (sería T15 en `../03-transiciones.md`)

1. **Dos imágenes de lo mismo, con el mismo encuadre.** Lo que importa queda en el mismo lugar y del mismo tamaño en las dos: el contorno de la Argentina en el satélite y en el mapa gris, o la línea del horizonte en la foto de Añelo y en el collage. El satélite y el mapa tienen que salir de la misma proyección y del mismo recorte.
2. **Las dos con el mismo acercamiento.** La escala de la segunda sale de la misma función que la de la primera, para que no salte en el corte.
3. **El acercamiento acelera hasta el corte y frena después.** El corte es seco, de un cuadro, y cae en la pose de mayor velocidad. Como punto de partida, el empuje de escala T3, que ya está medido: sale de 1 a 1,08 y a 1,2 en 2 o 3 poses, y entra frenando con `Easing.out(Easing.exp)`. La diferencia con T3 es que la imagen nueva es la misma cosa, no otra escena.
4. **A 12 poses por segundo**, con `enPoses`, como todo lo demás.
5. **Sin fundido ni desenfoque:** si se ve el corte, el encuadre no coincide.

### Figuritas por frase

- Figuras de una sola tinta sobre una línea de base, y un solo acento: el naranja, que `REGLAS.md` reserva para las personas.
- Cada cambio entra con su palabra (`cue()`), y la figura cambia de estado en lugar de reemplazarse: aparece un signo, se suma otra, se mueve.
- Encaja con "un cambio por frase" sin cortar de escena.

### El lazo abierto en el guion

Un ejemplo con las frases de la prueba de Natalidad. Las frases puente no llevan cifras: se escriben en el generador del guion, como el resto.

| Parte | Cierra con | Abre la siguiente |
|---|---|---|
| El país | "Casi la mitad que hace 10 años." | "Pero no bajó igual en todas las jurisdicciones." |
| Las jurisdicciones | La baja más grande, Tierra del Fuego | "Y no pasó solo acá." |
| La OCDE | Casi el triple que en la OCDE | "Tampoco bajó igual en todas las edades." |
| Las edades | El grupo con más nacimientos cambió | "Entonces:" |

## 7. Repositorios y componentes

Consultados el 15 de diciembre de 2026 con la búsqueda de GitHub y el catálogo de remocn. **No se instaló ni se copió nada.**

| Qué | Licencia | Para qué serviría |
|---|---|---|
| `Ashad001/remotion-transitions` (73 estrellas) | MIT | Transiciones propias para `TransitionSeries`: un ejemplo de cómo armar el corte por coincidencia como transición |
| `vshukla7/remotion-captions-themes` (14) y `Fats403/remotion-captions-kit` (10) | MIT | Subtítulos de a una palabra con la palabra en color. Nosotros ya tenemos `subtitulos.tsx` y los tiempos por palabra: solo como ejemplo |
| `harper-carroll/reel-studio-skill` (11) | Otra, sin aclarar | Una habilidad de Claude Code para reels verticales con Remotion, subtítulos y pantalla partida. Se puede leer, no copiar |
| `riccivr/retention-analyzer` (0) | MIT | Un analizador de retención de Reels. Sin uso conocido: solo como referencia |
| remocn: `shared-axis-z`, `caption-stack`, `progress` y `lens-zoom` | Ver la licencia antes de instalar | De lo general a lo particular en texto, la palabra clave más grande, la barra de avance y un corte escondido en el pico de una distorsión (demasiado efecto para Datina, pero es la misma idea del corte en el pico) |
| Las habilidades de Claude de Kallaway ("Story Audit", palabras de fuerza, leyendas) | No se sabe | Se piden comentando en su cuenta. No se pidieron: habría que comentar desde la cuenta del autor e instalar archivos de terceros. Lo mismo vale para las cinco habilidades gratuitas que lista en la descripción del video de YouTube (análisis de un canal, videos que se salen de lo normal, una "máquina de ganchos"...): no se leyeron. Las habilidades de este repositorio (`revisar-guion-video`, `analizar-reel` y `descripcion-reel`, en `.claude/skills/` de la raíz) se escribieron desde cero |

## 8. Lo que queda por medir

- **Los cuadros exactos:** cortes por segundo, cuántos cuadros dura el corte de Vox y en qué cuadro llega el primer cambio. Hace falta bajar los videos, con permiso. Unos 3 a 10 MB cada uno.
- **El sonido:** la música, los efectos y las pausas de la voz.
- **Las vistas del gemelo de seo.bros.**
- **Los cuadros del video de YouTube:** se miraron cuatro, del capítulo del texto en pantalla. Los ejemplos de los demás capítulos se conocen solo por la transcripción.
- **La retención:** ninguna cuenta la publica. La única que podemos medir es la nuestra, en las estadísticas de Instagram (`ATENCION.md`, punto 8).
