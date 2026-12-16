# Natalidad, de lo general a lo particular

Video vertical con voz, 72 s (`NatalidadCompleto` en el Studio, carpeta "Lugares"). Pedido del autor del 12 de
diciembre de 2026, después de ver `NatalidadProvincias`: juntar todo con ese formato, de lo más general a lo más
particular. Primero el país, después las jurisdicciones y dónde bajó más, y al final la OCDE y las edades. El autor
aprobó el texto de la voz (170 palabras) antes de grabarlo.

El 13 de diciembre de 2026 el autor pidió un comienzo más llamativo que "un mapa gris nomás", sin tocar lo que viene
después. De tres maquetas (puntos de mil nacimientos que se vacían, un contador que baja año por año y el satélite) eligió
el satélite. La voz y el final quedaron como estaban: el autor no quiso pasar el final de Natalidad40, porque pedía
grabar otra vez la voz.

## Partes

Cada una entra con su palabra de la voz. El momento se busca dentro de su frase, porque "2014", "En" o "bajó" se
repiten.

| Parte | Desde | Qué muestra |
|---|---|---|
| El país | 0 | "¿Cuántos chicos nacen por año?" sobre el satélite de la NASA: la cámara arranca dentro del país y se aleja hasta mostrarlo entero, con "Argentina" se marca su borde en sol, y a su lado, sobre una hoja de papel, los nacimientos registrados de 2014 y de 2024 (777.012 y 413.135) y la caja con cuánto bajaron. Antes del corte la imagen se funde y queda el mapa gris de una sola pieza |
| Las jurisdicciones | "¿En" (cuadro 429) | El título cambia, el detalle del país se funde, el país se divide en sus 24 con "jurisdicciones" y siguen los momentos de `NatalidadProvincias`: el degradé, Chaco, las cuatro y el detalle de Tierra del Fuego. Con "pasó" la cámara se acerca a Tierra del Fuego y los rótulos se apagan, y con "66,3%" se aleja y vuelven. Sin la nota a máquina sobre el mapa |
| La OCDE | "En los 38 países" (1327, corte) | "¿Cuánto bajaron los nacimientos en la OCDE?". Dos líneas con el cambio desde 2014, año por año: la Argentina en el marrón del degradé y la OCDE en violeta, cada una con su caja cuando la voz dice la cifra |
| Las edades | "¿En qué edades" (1598, corte) | Una fila por edad al tener un hijo, con la barra de 2014 (gris) y la de 2024 (marrón) y cuánto bajó en su caja. Con "y más cuanto" queda encendida la fila de menores de 20 y la cámara se acerca un poco, con "grupo" vuelven todas, y los dos grupos con más nacimientos se marcan con un borde de tinta y quedan solos encendidos cuando la voz los nombra |
| Cierre | "Datina" (1949) | El sol, a velocidad 1,5 |

## Cómo está hecho

- **La voz:** `node scripts/guion-voz-natalidad-completo.mjs` escribe el texto con los datos. Junta las frases
  aprobadas de Natalidad40 y de NatalidadProvincias, con los controles de los dos guiones. Lo lee Claudio Antoci
  (`voz-elevenlabs.mjs natalidad-completo claudio --velocidad 1.12`, 68 s, unos 900 créditos cada lectura). El 13 de
  diciembre de 2026 el autor pidió no decir "madre": la frase de las edades pasó de "más cuanto más joven la madre" a
  "más cuanto más baja la edad" (la eligió entre tres) y la voz se volvió a leer entera. En pantalla dice "Edad al tener
  un hijo". Lo que se lee está en `guiones/natalidad-completo-voz.md`. Los archivos de la voz
  dicen "40s" en el nombre porque `voz-elevenlabs.mjs` lo pone siempre.
- **Tres medidas en un video:** el país, la OCDE y las edades cuentan nacimientos registrados. Las jurisdicciones
  cuentan nacidos cada mil habitantes. La voz marca el cambio ("Contando los nacidos cada mil habitantes", "los
  nacimientos bajaron") y cada parte tiene su fuente en el título. El sitio no publica la tasa del país, y por eso el
  país va en nacimientos.
- **Controles:** el video no se arma en estos casos:
  - la voz no es la lectura de este texto, palabra por palabra;
  - los datos ya darían otro texto;
  - un momento no está en su frase, o no está en el orden del texto;
  - las líneas de la OCDE no terminan en las cifras que dice la voz;
  - las filas o el gráfico no entran sobre la zona de abajo.
- **El satélite del comienzo** (`ArranqueSatelite.tsx`): la imagen `satelite-argentina` de `licencias.ts`, reproyectada
  con la misma proyección del mapa gris y al doble del cuadro, para que la cámara empiece cerca sin verse borrosa. El
  mapa gris está debajo todo el tiempo: cuando el satélite se funde, el borde del país cae justo sobre la silueta. El
  título y el detalle del país van sobre hojas de papel que el satélite se lleva al fundirse (los rótulos del satélite C
  van sin cuadro, pero estos son bloques de texto, y el autor eligió la maqueta con las hojas). El texto del título
  queda en el mismo lugar que en las otras partes. La hoja del título está desde el primer cuadro, porque la voz empieza
  en el cuadro 1 y con la hoja creciendo la primera palabra quedaba sobre la imagen.
- **Piezas:** el mapa es `MapaGrisAnimado` sin su marco (`marco={false}`): el video pone el papel, el título de cada
  parte y la firma. Empieza como una sola pieza (`bordes`). El detalle de dos años es `DetalleAnios`, que comparte con
  `NatalidadProvincias`. `Dato` acepta otra caja (la violeta de la OCDE). `NatalidadProvincias` y `LugaresMapaGris`
  dan los mismos cuadros que antes de estos cambios.
- **Movimiento del satélite:** la cámara es "Alejarse desde dentro de un país (E)", 90 cuadros con las claves medidas
  (de 3,3 a 1), desde el centro del país. Termina antes de que la voz diga la primera cifra. La hoja del detalle crece
  con "Escala al entrar (A, tarjeta)", ya opaca. El borde del país se dibuja en 14 cuadros, como los límites de
  `SateliteAnimado`. El fundido dura 14 cuadros con `Easing.inOut(Easing.quad)` y termina 4 cuadros antes del corte. La
  guía no mide su curva. Si la cámara no terminara antes de "777" o el fundido empezara antes de que la caja del país
  esté entera, el video no se arma.
- **Movimiento:** las líneas de la OCDE se dibujan en 24 cuadros con `Easing.inOut(Easing.quad)`, como en
  Natalidad40. El fundido del país dura 15 cuadros con la misma curva, porque la guía no mide la suya. El borde de las
  barras es el "Subrayado a mano (E)": 22 cuadros, lineal como se midió.
- **Sonido:** el comienzo suma el "whoosh" de cámara de Natalidad40 (volumen 0,3) mientras la cámara se aleja. El resto
  es una copia a propósito del de `Natalidad40.tsx` y `NatalidadProvincias.tsx`. Créditos para la
  publicación: `guiones/natalidad-completo-descripcion.md`.

## El comentario del 13 de diciembre de 2026

Una persona vio el video y pidió un formato propio, efectos de sonido cuando entra o se escribe algo, y guiar el ojo hacia
lo que nombra la voz (Tierra del Fuego, el grupo más joven). El autor eligió: la cámara a Tierra del Fuego, el foco en
las edades, subir los efectos y sacar la nota sobre el mapa. El formato propio queda para los próximos videos
(`BITACORA.md`, "Comentario sobre NatalidadCompleto"). La voz y la duración no cambiaron.

- **Cámara a Tierra del Fuego** (`CamaraTierra`): se acerca desde "pasó" (el momento del foco) y vuelve desde "66,3%",
  48 cuadros cada vez con la curva de "Alejarse para revelar (C)", hasta 2,6 veces, con Tierra del Fuego en (0,30 W,
  0,76 H). La guía no mide un acercamiento a un detalle: la escala y el lugar se eligieron mirando los cuadros, para que
  la isla quede dentro de la zona y las Malvinas debajo del detalle. Se mueve el mapa. Los rótulos se apagan en el primer
  40% del camino (agrandados tapaban el detalle) con la opción `luzRotulos` de `MapaGrisAnimado`, nueva y sin efecto en
  los otros videos. Arriba, el mapa agrandado se desvanece antes del título. El país entero vuelve 82 cuadros antes del
  corte.
- **Foco en las edades** (`luzEdad`): "Foco (E)", 12 cuadros lineales, lo demás al 35%, como en el mapa. La leyenda no
  se apaga. La cámara llega a 1,12 en 48 cuadros, con el borde izquierdo quieto: más, y las cajas salían de la zona de
  la derecha. Pasa de fila en fila en 24 cuadros. La fila de 40 o más años (apagada) queda justo encima de la zona de
  abajo.
- **Sonido:** `nivelEfectos` multiplica los efectos de antes (1 es como estaban). Se suman la tecla en cada palabra de
  los cuatro títulos (la de la OCDE, cada 5 cuadros, como entran sus palabras), el barrido de la cámara al ir y volver
  de Tierra del Fuego y al acercarse a las edades, el papel del detalle de Tierra del Fuego, el lápiz de las líneas de
  la OCDE y el sonido de cada caja de las edades. Antes de este comentario los efectos quedaban unos 20 dB debajo de la voz.
  Remotion acepta volúmenes de más de 1 (probado: la diferencia con la mezcla de nivel 1 pasó de −12,3 a −2,8 dB de
  pico al sacar el tope), así que no hay tope. Ojo: el limitador de `masterizar.mjs` no arregla una saturación que pase
  dentro de la mezcla de Remotion, y el masterizado sube unos 2 dB, así que con un nivel alto recorta los golpes y el
  final no suena igual a la mezcla. Con el nivel elegido, medir el pico del video entero antes de masterizar. El lápiz de la OCDE suena su segundo
  entero: cortarlo a los 24 cuadros de la línea lo terminaba en seco (a los 0,8 s todavía suena a −13 dB). Tres mezclas
  de los primeros 19 s para elegir el nivel, en `out/natalidad-completo/mezclas/` (fuera de git): A como estaba (1), B
  más alto (2,5, unos 8 dB más) y C mucho más alto (5, unos 14 dB más). Lo que suman los efectos, medido restando A:
  pico de −15,0 dB en B y −6,3 en C. Picos de esos 19 s: −6,0, −5,2 y −2,3 dBFS, sin saturar (el resto del video no se midió). La primera C (4,
  con tope de 1) daba casi lo mismo que B y se rehízo. El autor eligió la B el 13 de diciembre de 2026:
  `NIVEL_EFECTOS` queda en 2,5.
- **Las cajas con cifra:** el mismo día pidió "un sonido o efecto que llame la atención" cuando salen. Cada caja (la de
  cuánto bajó en el país, las cinco de las jurisdicciones y las dos de la OCDE) suena en el cuadro en que empieza a
  barrerse. Las seis de las edades sonaron hasta la versión 3: seis golpes en 3,5 s le parecieron "insostenibles" y no
  suenan más. Primero fue `caja-dato.wav`, un golpe de marimba de 0,4 s en sol (784 Hz: el tango
  del fondo está en do menor y sol es la nota que más suena). Después de oírla pidió efectos "más llamativos": se
  fabricaron tres con `scripts/sintetizar-efectos.mjs` (`caja-pop`, un pop de burbuja de 0,15 s, `caja-campana`, la
  campanita de una máquina de escribir de 0,6 s, en sol agudo, y `caja-golpe`, un golpe de sello con brillo de 0,35 s).
  La versión 3 llevaba la campanita, elegida midiendo (la más fuerte y la única que no pierde nada sin graves). Con las
  muestras de los otros dos, el autor eligió el golpe (`SONIDO_CAJA`). A nivel 2,5 mide −22,4 LUFS de sonoridad
  momentánea, y sin graves, como en el parlante de un celular, −31,4: su peso está en un grave de 55 a 120 Hz, y en
  un celular se oyen sobre todo el chasquido y el ding. `sonidoCaja` cambia el sonido al armar el video. Muestras de 12 s de
  los tres (los cuadros 320 a 400, 850 a 970 y 1600 a 1760, a media escala y sin masterizar) en
  `out/natalidad-completo/cajas/`. Las cifras sin caja (las de los años en las barras) siguen con el pulso de
  `tick-dato`. Solo sonido: la caja se ve igual que antes.
- **El cuadro de la Argentina, más grande:** el autor vio la versión 4 y pidió agrandar las letras del cuadro blanco del
  comienzo ("queda pequeñísimo"): el de "Argentina", no el del título. `DetallePais` ya no usa `DetalleAnios` (que sigue
  igual para Tierra del Fuego y los otros videos): las letras van entre 1,4 y 1,5 veces más grandes (el nombre de 26 a
  39 px, los años de 24 a 36, las cifras de 45 a 68, la caja de 49 a 76) y "nacimientos registrados" 1,37 (de 20 a 28:
  más grande no entra en un renglón). Al costado de las cifras grandes no quedaba lugar para las barras: cada barra va
  debajo de su año y su cifra, a todo el ancho. "Cuánto bajó en 10 años" va en dos renglones (`renglones` de
  `CifraEnCaja`, para que el nombre siga escondido hasta su entrada). La hoja de papel crece hacia abajo, de 0,2 H a
  0,31 H (`ALTO_HOJA_DETALLE` en `ArranqueSatelite.tsx`), sobre el mar: la costa llega a x ≈ 500 hasta y ≈ 1100 y las
  Malvinas, a x ≈ 445, y la hoja empieza en x ≈ 526. El detalle de Tierra del Fuego quedó con las letras de antes.

## Controles del 12 y 13 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura.
- Cada rótulo y cada caja quedan enteros al menos 1,2 s (36 cuadros) antes de su corte: la caja del país a 68 cuadros,
  el detalle de Tierra del Fuego a 181, la caja de la Argentina en la OCDE a 49 y la marca de 2024 en las edades a 44.
- Los tres cambios de parte, mirados cuadro por cuadro en el video exportado.
- `npm run lint` sin errores. Exportado a `out/natalidad-completo/natalidad-completo.mp4` (72 s) y masterizado a −14 LUFS
  (`-master.mp4`), sin huecos de silencio. El sonido se midió, pero nadie lo escuchó todavía.

## Controles del 13 de diciembre de 2026 (el satélite)

- Desde el cuadro 426, todos los cuadros de la inspección son iguales, píxel por píxel, a los del video con el mapa gris.
  Solo cambia el comienzo.
- Las dos hojas de contacto, mirados además los cuadros 0, 3, 5, 8, 15, 40, 61, 63, 64, 66, 70, 90, 200, 380, 414, 420,
  426, 428 y 429: el título, el detalle y el borde del país dentro de la zona segura. La hoja del título se pasa un poco
  del borde izquierdo de la zona y la del detalle, del derecho: es solo el papel, el texto queda adentro.
- Solo cuadros quietos: el movimiento (la cámara, el borde del país y el fundido) no se miró en el video.
- `npm run lint` sin errores. Exportado y masterizado a −14 LUFS, 72,15 s, sin huecos de silencio. El "whoosh" se midió,
  pero nadie lo escuchó todavía.

## Controles del 13 de diciembre de 2026 (el comentario)

- `npm run lint` sin errores. Exportado a `out/natalidad-completo/natalidad-completo-v2.mp4` (H.264, `--crf=16
  --image-format=png`, 72,15 s) con el nivel B y la marimba: pico de −3,5 dBFS antes de masterizar, sin saturar.
  Masterizado a `-v2-master.mp4`: −14 LUFS y pico de −2,4 dB, con el limitador recortando algún golpe (el masterizado
  subió 2,3 dB). El master anterior, `natalidad-completo-master.mp4`, no se tocó.
- Las 14 marimbas, buscadas en el sonido del video por correlación con `caja-dato.wav`: en los cuadros 343 (el país),
  741, 871, 887, 927 y 948 (las jurisdicciones), 1433 y 1531 (la OCDE) y de 1627 a 1727 cada 20 (las edades). Nadie lo
  escuchó todavía.

- Exportado de nuevo con la campanita a `natalidad-completo-v3.mp4` (la versión con la marimba, `-v2`, queda para
  comparar): 72,15 s, pico de −2,8 dBFS antes de masterizar, sin saturar. Masterizado a `-v3-master.mp4`: −14 LUFS y pico de −2 dB,
  con el limitador recortando algún golpe (el masterizado subió 2,2 dB, con el limitador en −2,5 dB que la sesión del
  petróleo estaba cambiando en `masterizar.mjs`, todavía sin guardar). Las 14 campanitas, buscadas por correlación
  con `caja-campana.wav`, en los mismos 14 cuadros que la marimba (los otros picos de la búsqueda caen dentro de los
  0,4 s siguientes a cada golpe: es el sonido de la campana que sigue). Que cada muestra lleva su sonido también se
  comprobó así. Nadie lo escuchó todavía.
- Exportado de nuevo con el golpe y sin sonido en las cajas de las edades, a `natalidad-completo-v4.mp4`: 72,15 s, pico de −1,2 dBFS
  antes de masterizar (el grave del golpe es lo más fuerte), sin saturar. Masterizado a `-v4-master.mp4`: −14 LUFS y
  pico de −2,4 dB (subió 2,3 dB, con el mismo limitador en −2,5 dB). Los golpes, buscados por correlación con
  `caja-golpe.wav`: 8, en los cuadros 343, 741, 871, 887, 927, 948, 1433 y 1531 (entre 0,75 y 0,97). En las edades, de
  1600 a 1760, nada pasa de 0,37, lo mismo que en el resto del video sin golpes. `npm run lint` sin errores. Nadie lo
  escuchó todavía.
- Con el cuadro de la Argentina agrandado: las dos hojas de contacto (todo el texto dentro de la zona segura; la hoja de
  papel se pasa del borde derecho, como antes, y el texto queda adentro), los cuadros 15, 215, 355, 360 y 400 mirados
  uno por uno (en una primera prueba "Cuánto bajó" se veía desde el cuadro 15, suelto sobre el satélite: corregido con
  `renglones`) y `npm run lint` sin errores. Exportado a `natalidad-completo-v5.mp4` y masterizado: 72,15 s, el mismo sonido que la v4 (−14 LUFS y
  pico de −2,4 dB después de masterizar).

## La música hasta el Himno (15 de diciembre de 2026)

- Hasta el 14 de diciembre "Tango de Manzana" era un recorte de 44 s, y de ahí al Himno (65 s) el video iba sin música.
  Ahora es la grabación entera, con sus primeros 42 s idénticos (`public/sonidos/ORIGEN.md`), y se apaga antes del Himno
  como siempre (`musica-curva.ts`). El autor pidió rehacer este video así ("Sí, rehacelos").
- **Control antes de mezclar:** el sonido armado de nuevo con la música de 44 s dio igual al de la v5 en todo el largo
  (la diferencia, entre −45 y −63 dB cada 5 s, es el ruido de la compresión): los golpes, las campanitas y el "whoosh"
  no cambiaron desde esa exportación. Con la música entera, idéntico muestra por muestra hasta los 42 s.
- **Exportado:** `out/natalidad-completo/natalidad-completo-v6.mp4`, su `-master` y su `-celular`: la imagen de la v5 (la
  misma, controlada) con el sonido nuevo (`--codec=wav`). Pico de −1,2 dBFS antes de masterizar, sin saturar (el golpe,
  como en la v4). Master: −14 LUFS y pico de −2,3 dB. Los picos de la diferencia del control (−16 dBFS, cada uno de
  50 ms a −32 dB) caen en el ataque de las teclas y los tics, sin ningún corrimiento: la compresión los redondea.

## Pendiente

- Del comentario del 13 de diciembre de 2026: que el autor escuche el sonido de las cajas en el video entero, y que
  diga si le gustan la cámara a Tierra del Fuego y el foco de las edades en movimiento
  (`out/natalidad-completo/mezclas/movimiento-tierra-y-edades.mp4`, cuadros 960 a 1960, a media escala). Solo se
  miraron cuadros quietos.
- En las edades, las filas 4 a 6 entran ya apagadas: del corte (cuadro 1598) a "y" (1667, donde empieza el foco) hay 69
  cuadros, y las seis filas necesitan unos 140 para entrar. Las primeras tres se ven encendidas y las otras aparecen al
  35%.
- `src/videos/otros-datos/voz.tsx` (petróleo y pensiones, de otra sesión) limita cada efecto a 1: con el nivel B no
  cambia nada. Esos videos no tienen todavía el sonido de las cajas.
- `luzRotulos` multiplica por 1 en los otros videos, así que no los cambia: no se comparó cuadro por cuadro.

- El autor vio el video completo el 13 de diciembre de 2026 y le gustó. Falta que vea el satélite en movimiento: la
  cámara, el borde del país y el fundido al mapa gris.
- El primer tercio de segundo es oscuro: la imagen se aclara en 15 cuadros, como en `SateliteAnimado`.
- Sobre el satélite, la palabra "DATINA" de la firma se lee poco (como en `SateliteAnimado`): el sol sí se ve.
- El "whoosh" de la cámara empieza con la primera palabra de la voz: se midió, no se escuchó.
- El marrón oscuro del degradé (#8f5c00), que ahora es "2024" y "la Argentina" en todas las partes, no está en la tabla
  de colores de `REGLAS.md`.
