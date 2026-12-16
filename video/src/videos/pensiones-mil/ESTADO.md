# ¿Cuántas pensiones por invalidez paga el Estado? Con el formato del petróleo

Video vertical con voz, de alrededor de 50 segundos (`PensionesMil` en el Studio, carpeta "Otros-datos"). Pedido del
autor del 13 de diciembre de 2026, después de ver `PetroleoViaje`: "hacé el de pensiones con el mismo formato, me
gusta". El primer video de las pensiones (`src/videos/pensiones-invalidez/`, `PensionesInvalidez`) queda como estaba:
este usa su misma voz, sus mismos datos y sus mismas preguntas, sin volver a grabar nada.

## Qué toma del formato del petróleo

- **Una sola unidad, el cuadrito:** en el petróleo era el barril. Cada columna de la serie es un año hecho de cuadritos
  (cada uno, 50.000 pensiones por mes, y el de arriba lleno hasta su parte) y en el mapa hay mil cuadritos, mil
  habitantes: se encienden los del país (24,7) en celeste claro y, con la cámara en Chaco, los que tiene de más (hasta
  76,6) en celeste fuerte, el color de Chaco en su fila de la lista. "Más de 3 veces" va en Anton, como "16 veces".
  Cuadritos neutros: ninguna figura de persona ni de silla de ruedas.
- **El lugar:** no hay una foto libre del Chaco que sirva (dominio público, CC0 o CC BY). Las de Wikimedia Commons son
  CC BY-SA o no muestran el lugar, y la de la Casa de Gobierno quedaría política. El lugar es el satélite de la NASA
  (dominio público, `satelite-argentina` en `licencias.ts`): el video abre sobre el Chaco y la cámara se aleja hasta el
  país, como el arranque de NatalidadCompleto, y en la segunda parte Chaco se llena con el satélite, como Neuquén con la
  foto de sus bardas.
- **La hoja que sube y tapa el paisaje, las cifras en Anton sin caja, la flecha de las veces y la cámara a la
  provincia:** las mismas piezas (`Asienta`, `Cifra` y `dibujada` se importan de `petroleo-viaje/Escena.tsx`).
- **La ficha:** mientras la voz explica qué son estas pensiones, sube una ficha de cartulina que se escribe renglón por
  renglón con cada palabra (discapacidad, ANSES, trabajar, tienen).

## Cómo está hecho

- **Los datos y la voz:** los del primer video (`src/datos/pensiones-invalidez.json` y
  `guiones/pensiones-invalidez-voz.md`). `PensionesMil.tsx` frena si la voz leyó otra cosa que lo que dan los datos,
  como el primero, y además si cambian las veces.
- **Dos partes** (`Escena.tsx`):
  1. "¿Cuántas pensiones por invalidez paga el Estado?": el satélite sobre el Chaco, con los límites de las provincias,
     se aleja mientras se escribe la pregunta. La hoja sube y las columnas se llenan del primer año al más alto al ritmo
     de "En 2001... En 2024", con "76 mil", "1,2 millones", la flecha de "16 veces" y los dos años que bajan con su
     último mes. Con "pensiones por discapacidad" sube la ficha.
  2. "¿Dónde hay más?" (corte): el mapa gris a la izquierda y, en una hoja a la derecha, los mil cuadritos, las dos
     cifras y las cuatro más altas. Tierra del Fuego como rótulo pasajero (sin viaje de la cámara al sur), las cuatro
     del norte en celeste cuando la voz las nombra, Chaco hecho del satélite, la cámara en Chaco (el mapa pasa por
     debajo de la hoja) y una tira de papel con lo que no dicen estas cifras.
- **El satélite:** se calcula una sola vez por proyección (`clave` fija) y la cámara lo mueve con una transformación. El
  del arranque, al doble del cuadro (como ArranqueSatelite). El de Chaco, solo el rectángulo de la provincia, al triple,
  con una proyección que pasa cada píxel del recorte al mapa.
- **Créditos para la publicación:** `guiones/pensiones-mil-descripcion.md`.

## Controles del 13 de diciembre de 2026

- `controlarMomentos`: cada rótulo entero al menos 1,2 s antes de lo que lo tapa o lo corta (el último mes antes de la
  ficha, la más baja antes de las más altas, la ficha antes del corte, el límite y las veces antes del cierre).
- Hojas de contacto con y sin guías, y tiras de cuadros seguidos del arranque y de la cámara a Chaco antes de exportar.
- `npm run lint` sin errores.
- **Exportar con más tiempo de espera:** `npx remotion render PensionesMil out/otros-datos/pensiones-mil.mp4 --codec=h264
  --image-format=png --timeout=180000`. Sin `--timeout`, la primera vez se cortó leyendo `tecla.wav`: cada pestaña del
  exportador calcula el satélite píxel por píxel al empezar y la página queda ocupada.
- Después de la revisión: los colores del país y de Chaco al revés (Chaco, la cifra que importa, era la más pálida),
  las veces del país en Anton, letras más grandes en la ficha, la hoja de la derecha, el rótulo de Tierra del Fuego y la
  tira del final, el borde de Chaco dividido por el acercamiento (`non-scaling-stroke` no ve la escala de CSS), la
  flecha de las veces por arriba de "76 mil" y el control de la voz también sobre las veces del país.

## Guion nuevo, sin grabar (14 de diciembre de 2026)

El autor: "El guión de pensiones no me gusta para nada". Le gustó solo cuánto crecieron desde 2001. Pidió las
provincias en números absolutos (la que más y la que menos), cerrar con otro dato, un texto más largo y una comparación
con otros países, con el Reino Unido y con "algún país en guerra también".

- **El texto:** `node scripts/guion-voz-pensiones-mil.mjs` escribe `guiones/pensiones-mil-voz.md` y
  `src/datos/pensiones-mil-voz.json` (unos 96 s, contados por palabras). Cuatro partes: cuánto crecieron, las
  provincias en números absolutos (Buenos Aires, la que más; Chaco, segunda y por encima de Córdoba, que tiene más de
  tres veces sus habitantes; Santiago del Estero, más que Santa Fe y CABA juntas; Tierra del Fuego, la que menos), otros
  países (una cada cuántos habitantes) y el cierre (entre el promedio de 2025 y mayo de 2026 bajaron en las 24
  jurisdicciones, más que en ninguna en Santiago del Estero, y lo que no cuentan estas cifras). Cada frase se controla
  contra los datos. Para el cierre, `preparar-pensiones-invalidez.mjs` suma a cada provincia el promedio del año
  anterior (`pensionesAnioAnt`, de la tabla del sitio): lo demás del JSON quedó igual.
- **Otros países:** `src/datos/pensiones-otros-paises.json`, transcripta a mano de las fuentes oficiales (excepción a
  "ninguna cifra a mano", en `BITACORA.md`): Uruguay, Chile, España, Gran Bretaña hoy y Gran Bretaña en 1922, después de
  la Primera Guerra Mundial. Ucrania y Brasil quedaron afuera porque no hay un conteo oficial comparable (`sinDato`).
  La población de cada país es la de su instituto de estadística. Las de Gran Bretaña son solo Inglaterra, Gales y
  Escocia, como las cifras del DWP. Cada cuántos se calcula también en las puntas de su margen (una cifra redondeada por
  su fuente, una población de otro año): si cambia, la voz dice "alrededor de". Releídas en el original: Gran Bretaña
  hoy (página del DWP), España (informe del IMSERSO de junio de 2026) y Uruguay (Principales Indicadores 2026 del BPS).
  Chile y Gran Bretaña en 1922, solo en la primera búsqueda.
- **Antes de grabar:** las fuentes de otros países van a `guiones/pensiones-mil-descripcion.md`, y en pantalla, el año y
  lo que cuenta cada país (campo `que`): España y Chile cubren solo de 18 a 64 años.
- **Sin tocar:** la voz del primer video (`guion-voz-pensiones-invalidez.mjs` y su JSON), que leen PensionesInvalidez y
  PensionesMil. Se graba la voz nueva y se rehacen las escenas solo cuando el autor apruebe el texto.

## Grabado y armado con el guion nuevo (14 de diciembre de 2026)

El autor aprobó el texto ("avanzá también con el de pensiones"), con Gran Bretaña en 1922 como única comparación de
guerra.

- **Antes de grabar:** Hansard (26/4/1922) da por separado oficiales 32.000, enfermeras 1.400 y soldados 890.000
  ("approximate numbers"): suman los 923.400 de la tabla, sin viudas ni deudos. Chile, 204.192 en noviembre de 2025,
  leído en la página de la Superintendencia. `voz-elevenlabs.mjs` lee ahora "CABA" como "Caba" y "41 habitantes" como
  "cuarenta y un habitantes" (solo delante de habitantes, años, países y millones): los textos ya grabados se mandarían
  igual que antes (controlado contra sus `-tiempos.json`).
- **La voz:** Claudio Antoci a 1,12, 87,9 s (`public/voz/pensiones-mil-40s-claudio-editada.wav`, que no se sube).
  `PensionesMil.tsx` lee `pensiones-mil-voz.json` y controla que la voz haya leído lo que dan los datos de hoy: las
  provincias por código, cada país con su "una cada", la Argentina y la que más bajó.
- **Las escenas** (`Escena.tsx`, la parte 1 quedó igual):
  2. Las provincias: el mapa gris y una fila por provincia que nombra la voz, con una barra en la escala de Buenos Aires
     y la cifra al lado. Buenos Aires con cuatro cuadritos, uno lleno; Córdoba y Santa Fe con CABA (dos barras seguidas)
     en gris, porque se comparan. Tierra del Fuego entra entera con "menos", para verse 1,2 s antes del corte.
  3. Otros países: una fila por país en el orden de la voz, sin ranking, con lo que cuenta y su fecha (de la tabla,
     campos `corto`, `fecha` y `edades`). La barra crece con las pensiones por habitante (más corta, menos), la de la
     Argentina en celeste fuerte. Gran Bretaña en 1922 en una tira de papel viejo con la barra rayada: es otra cosa.
     Solo el tic en cada fila, sin la marimba (series rápidas).
  4. El cierre: "Bajaron en las 24", las 24 que se llenan de norte a sur, Santiago del Estero con "−4%" y lo que no
     cuentan estas cifras.
- **Controles:** `controlarMomentos` con los de las cuatro partes, hojas de contacto con y sin guías (todo dentro de la
  zona segura después de acortar las barras), `npm run lint`.
- **Exportado a un archivo nuevo:** `out/otros-datos/pensiones-mil-v2.mp4` (y su `-master`), para comparar con el
  anterior, que ya se mandó.

## La letra B y la fuente abajo (14 de diciembre de 2026)

- **Letra B:** nombres y rótulos a 0,04 L y notas a 0,035 L (`LETRAS` en `src/videos/otros-datos/letra.tsx`). Es el valor
  por defecto de `letra`. A queda para comparar.
- **La fuente abajo del todo:** `FuenteAbajo` (`src/videos/otros-datos/fuente.tsx`), a 0,025 L, en el último renglón de
  la zona segura y cuando lo de abajo ya no es una foto. Lleva el organismo y, entre paréntesis, el año de lo que se
  muestra de él. La entera va en la descripción. Todo lo demás de cada escena termina en `pisoFuente`.
- **Renglones parejos:** `ConLetra` pone `textWrap: "balance"`: ningún texto termina con una palabra sola en el último
  renglón, con la misma cantidad de renglones de siempre.
- Detalle: `video/BITACORA.md`, "Por qué te importa, la letra B y la fuente abajo".
- **Fuentes:** la serie con sus años (2001 a 2026), el mapa con su mes (ningún rótulo lo dice), otros países como
  "Fuentes oficiales de cada país" con sus años, y el cierre con los dos años que compara.
- **Exportado:** `out/otros-datos/pensiones-mil-v3.mp4` y su `-master`, con la letra B y las fuentes nuevas.

## La música hasta el Himno (15 de diciembre de 2026)

- Hasta el 14 de diciembre "Tango de Manzana" era un recorte de 44 s, y de ahí al Himno (84,9 s) el video iba sin
  música. Ahora es la grabación entera, con sus primeros 42 s idénticos (`public/sonidos/ORIGEN.md`), y se apaga antes
  del Himno como siempre (`musica-curva.ts`). El autor pidió rehacer este video así ("Sí, rehacelos").
- **Control antes de mezclar:** el sonido armado de nuevo con la música de 44 s dio igual al de la v3 en todo el largo
  (la diferencia, entre −43 y −64 dB cada 5 s, es el ruido de la compresión): nada de lo que suena cambió desde esa
  exportación. Con la música entera, idéntico muestra por muestra hasta los 42 s.
- **Exportado:** `out/otros-datos/pensiones-mil-v4.mp4`, su `-master` y su `-celular`: la imagen de la v3 (la misma,
  controlada) con el sonido nuevo (`--codec=wav`). Pico de −3 dBFS antes de masterizar. Master: −14 LUFS y pico de
  −2,1 dB. Los picos de la diferencia del control (−16 dBFS, cada uno de 50 ms a −32 dB) caen en el ataque de las teclas
  y los tics, sin ningún corrimiento: la compresión los redondea.
