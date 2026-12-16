# ¿Es la Argentina un país petrolero? El viaje del barril

Video vertical con voz, de alrededor de un minuto (`PetroleoViaje` en el Studio, carpeta "Otros-datos"; la maqueta sin
voz es `MaquetaPetroleoViaje`). Pedido del autor del 13 de diciembre de 2026, sobre el primer video del petróleo: "hay
mucho espacio para mejorar [...] con vigías, torres, fotos de Neuquén, la Patagonia, etc. Hacelo dando una vuelta de
tuerca. Y donde se exporta o consume eso con un barco y el principal consumido de petróleo argentino". "Vigías" se
tomó como las cigüeñas (los aparatos de bombeo). El primer video (`src/videos/petroleo/`) queda como estaba.

## Qué cambia respecto del primero

- **Una sola metáfora, el barril:** cien barriles del mundo (uno de la Argentina, que se llena hasta su parte), una
  columna de barriles por año (cada uno, 100 mil barriles por día) y diez barriles del país, siete de Neuquén.
- **El lugar:** abre con una foto de la estepa y las bardas de Añelo, en Vaca Muerta, con dos cigüeñas que bombean y
  una torre de perforación paradas sobre la barda. En la segunda parte Neuquén se llena con la foto de sus bardas, la
  cámara va a la provincia y aparecen las máquinas en Añelo.
- **El barco:** la tercera parte (antes, los diez años por provincia) es quién compra el petróleo crudo que se exporta:
  5.959 millones de dólares en 2025, 8,8 veces lo de 2019. Estados Unidos paga el 58,5% y un petrolero va de Bahía
  Blanca a Houston. Chile, el segundo (32,3%), se pinta sin recorrido. La voz dice "comprador" y no "consumidor": la
  mayor parte del petróleo se refina en el país, y no se pasan toneladas a barriles.
- **Sin cajas amarillas:** las cifras van en Anton sin caja (al comentarista de NatalidadCompleto no le gustó "la
  cajita amarilla"), y la marimba de NatalidadCompleto suena con cada cifra grande.

## Cómo está hecho

- **Los datos:** `node scripts/preparar-petroleo-viaje.mjs` arma `src/datos/petroleo-viaje.json` desde el sitio
  (`sitio/datos/rutas_exportaciones.csv`, subrubro 401, petróleo crudo: lo exportado por año y país), el recorrido
  `Bahía Blanca|US` de `datos/manual/rutas_mar.json` y el mapa de América (world-atlas 2.0.2). Lo de la producción sigue
  saliendo de `src/datos/petroleo.json` (`scripts/preparar-petroleo.mjs`).
- **La voz:** `node scripts/guion-voz-petroleo-viaje.mjs` escribe el texto y frena si una frase deja de ser cierta
  (además de las del primero: que el primer comprador sea Estados Unidos, que el segundo sea Chile, que el barco vaya a
  Estados Unidos y las veces). Lo leyó Claudio Antoci a 1,12 el 13/12/2026 (59,5 s después de acortar dos pausas). Lo
  que se lee está en `guiones/petroleo-viaje-voz.md`. `voz-elevenlabs.mjs` lee ahora las cifras con punto de miles
  ("5.959").
- **Las fotos:** se piden por `IMAGENES` de `src/estilo/licencias.ts` (`anelo-estepa` y `anelo-bardas`), como manda
  la regla de imágenes de archivo. Su crédito va en la descripción, no en el video (`REGLAS.md`).
- **Las máquinas:** `maquinas.tsx` dibuja la cigüeña (el balancín y la biela se calculan con el giro del contrapeso),
  la torre, el barril y el barco. Las fotos libres de cigüeñas y equipos argentinos de Wikimedia Commons son CC BY-SA,
  que `licencias.ts` no admite.
- **Tres partes** (`Escena.tsx`, que usan la maqueta y el video):
  1. "¿Es la Argentina un país petrolero?": la foto de Añelo con dos cigüeñas lejanas y la torre que iza su mástil sobre
     la barda, una cigüeña grande adelante y un empuje parejo (las máquinas de la segunda versión, abajo). Con "número" sube una hoja con el puesto 21 y los cien barriles. Con "Pero" la hoja tapa el paisaje y se
     llenan las columnas de cada año (el resto abajo, Vaca Muerta arriba), con una flecha del primero al último y el
     mes más alto como una línea.
  2. "¿De qué provincias sale el petróleo?" (corte): el mapa, diez barriles que se llenan con "7", Neuquén con la foto
     con "Neuquén" y, con "Si fuera un país", la cámara en Neuquén, las máquinas en Añelo y su puesto entre sus vecinos.
  3. "¿Quién compra el petróleo que se exporta?" (corte): América en vertical, lo exportado y las veces en el Pacífico,
     Estados Unidos en sol, el barco que zarpa con "adonde" (sale con la popa en Bahía Blanca, llega con la proa en
     Houston y cuenta los kilómetros mientras navega) y Chile en sol claro. El mapa se apaga en papel debajo de la
     pregunta, para que la fuente se lea sobre Estados Unidos.
- **Cada momento en su palabra:** `PetroleoViaje.tsx`, con `src/videos/otros-datos/voz.tsx`. Créditos para la
  publicación (las fotos son CC BY): `guiones/petroleo-viaje-descripcion.md`.

## Controles del 13 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura, también el recorrido del barco (el mapa se ubica
  para que su punto más al este, frente a Brasil, quede adentro con lugar para medio barco).
- Cada rótulo entero al menos 1,2 s antes de su corte o del cierre (`controlarMomentos`), y `npm run lint` sin errores.
- Un país del mapa venía con un anillo dado vuelta (el redondeo a 0,1°) y d3 pintaba todo el mar: `derecho()` los
  da vuelta antes de dibujar.

## Las máquinas, segunda versión (13 de diciembre de 2026)

Después de ver el video, el autor aprobó el formato y pidió rehacer las máquinas: "las animaciones de vigías y demás
no están buenas, tiene que estar más pro, elaborada". `maquinas.tsx` se escribió de nuevo:

- **Ilustraciones planas de costado,** con dos o tres tonos por pieza (luz, base y sombra), sombra de contacto en el
  piso y la mecánica que se entiende. Lo que se mueve va en amarillo y lo que está quieto en gris acero.
- **La cigüeña:** la base de hormigón, el patín, el motor con aletas y la correa con su protector, la caja reductora,
  la manivela que gira con su contrapeso amarillo, la biela, el caballete en A, el balancín de doble T, la cabeza de
  caballo, el cable, la barra que lo cuelga, la varilla pulida y la boca de pozo con su válvula y su manómetro. Arranca
  desde quieta (`avanceConArranque`) y las lejanas se pierden en la bruma (`niebla`).
- **La torre:** los tanques de lodo, la subestructura en celeste, la rampa, las escaleras, el mástil que se iza, la
  plataforma del enganchador, la corona con su luz que titila y el aparejo amarillo que baja despacio y sube rápido.
- **El barco,** visto desde arriba: el casco, la cubierta con su pasarela y sus caños, la superestructura con alas, la
  chimenea y el bote salvavidas.
- **Dónde aparecen:** en el campo, dos cigüeñas lejanas y la torre sobre la barda (el mástil arranca a medio izar para
  no salirse del cuadro) y una cigüeña grande adelante. En Neuquén, una lupa sobre Añelo con la foto de la estepa, la
  torre y una cigüeña, unida al mapa por una línea. En el barco, la cámara se acerca al petrolero mientras navega, la
  estela se afina detrás y solo se ve sobre el agua, y el viaje corre a 30 cuadros por segundo (la excepción de los
  mapas con paneo continuo de `estilo/01-base.md`).
- **Controles:** tiras de cuadros seguidos del arranque, la lupa y el viaje sacadas del video exportado, y las hojas de
  contacto con y sin guías.

## Las máquinas en collage, prueba del comienzo (14 de diciembre de 2026)

El autor rechazó también la segunda versión dibujada: "las vigías y demás del video de petróleo tiene que ser en
formato bricolaje o collage con textura de imágenes reales que pueden ser antiguas", con dos referencias de Instagram
(animación de recortes de papel: fotos en blanco y negro recortadas con su borde, papel rasgado, tramas de puntos y
formas de color lisas, y texturas de imprenta). Primero se rehízo solo el comienzo, para que lo apruebe antes de la
lupa, el barco y el video entero.

- **Las fotos,** de dominio público y registradas en `licencias.ts`: la cigüeña de Electra, Texas (Carol M. Highsmith,
  2014, Biblioteca del Congreso) y la torre del primer pozo de Comodoro Rivadavia (Archivo General de la Nación, 1907).
  Ninguna es de Añelo: la descripción lo dice.
- **El recorte:** `python -I scripts/preparar-collage-petroleo.py CARPETA` (CARPETA con las miniaturas de 3840 px de
  Commons, fuera del repositorio) saca el cielo por color, deja debajo del horizonte solo lo que marcan polígonos medidos
  a mano, pasa todo a una sola tinta con grano y agrega el borde de papel. Escribe `public/imagenes/collage-*.png` y las
  medidas de cada pieza en `collage.json`.
- **El títere:** `collage.tsx`. La cigüeña es una hoja de piezas: la máquina quieta, el balancín que gira alrededor del
  eje de la silla, la biela de largo fijo que la manivela (escondida detrás de la caja) hace subir y bajar, y el puente
  del cable que sube con la cabeza. Los cables y el vástago se dibujan. Todo a 12 poses por segundo, con un temblor de
  papel con semilla seis veces por segundo, y cada recorte se pega de golpe al entrar (llega torcido y un poco grande y
  se asienta en cuatro poses). La torre se despliega desde la barda.
- **Dos fondos para elegir** (`FONDO_CAMPO` en `Escena.tsx`): "foto", la estepa a sangre, o "papel", la estepa como
  una tira rasgada sobre papel, con un papel celeste liso y una trama de puntos.
- **Sin cambiar todavía:** la lupa de Neuquén y el barco siguen con los dibujos de `maquinas.tsx`. La descripción ya
  nombra las fotos de las máquinas: si el autor no aprueba el collage, vuelve la línea de antes.

## El fondo de papel, la lupa y el barco en collage (14 de diciembre de 2026)

El autor eligió el segundo fondo ("me gustó la b"): `FONDO_CAMPO` queda en "papel", con la otra opción a mano.

- **La lupa de Añelo:** la torre y la cigüeña dibujadas pasan a `TorreCollage` y `CiguenaCollage`, con ids propios
  (`lupa-torre`, `lupa-ciguena`) para que sus filtros no se crucen con los del comienzo. Se pegan cuando la lupa termina
  de abrirse. Con el tamaño de la lupa se leen bien: no hizo falta cambiar el borde ni el grano.
- **El barco:** un recorte del petrolero Standard Arrow en la bahía de San Francisco (1916-1917, autor desconocido,
  dominio público por haberse publicado en los Estados Unidos antes de 1931, PD-US-expired en Commons). Es de perfil:
  va derecho por el recorrido, como un barquito de papel, con un vaivén de 1,5 s y el temblor del papel, y se da vuelta
  (cuatro poses, como una tarjeta) cuando el recorrido pasa a ir para el otro lado, al doblar el noreste de Brasil.
  Llega a Houston mirando a la izquierda, con la proa en el puerto. Ya no tiene estela: queda la línea del recorrido
  hecho. Mide 0,19 del ancho (el dibujado medía 0,12): de perfil pesa menos.
- **El recorte del barco:** `barco()` en `preparar-collage-petroleo.py`, con el original de 900 x 568 px de Commons
  (`standard-arrow.jpg` en la misma carpeta que las otras dos fotos). Saca el cielo por brillo, deja enteros la casa del
  puente y los botes (blancos sobre el cielo blanco), corta debajo una franja de su propia agua con un filo ondulado y
  tapa con el color del casco el nombre ("Standard Arrow, New York") y la letra de la chimenea: no se lee ninguna marca.
  Volver a correrlo da iguales la cigüeña y la torre.
- **Licencias:** `collage-barco-standard-arrow` en `licencias.ts`, `LICENCIAS.md` vuelto a escribir y el barco nombrado
  en la línea de fotos de `guiones/petroleo-viaje-descripcion.md`.
- **Lo que queda dibujado:** los barriles (`maquinas.tsx`). `Barco`, `Torre` y `Ciguena` siguen ahí como respaldo, sin
  uso en este video.
- **Exportado entero:** `out/otros-datos/petroleo-viaje-collage.mp4` y `-master.mp4` (64 s, −14 LUFS, pico −1,9 dB), el
  14 de diciembre de 2026, con el fondo de papel, la lupa y el barco en collage. Se mandó al autor. El contador del
  recorrido termina en el largo de `petroleo-viaje.json` (12.594 km). Con guías, el barco pasa un momento sobre el margen
  derecho mientras la cámara lo sigue: es parte del mapa, no un texto.

## La letra B y la fuente abajo (14 de diciembre de 2026)

- **Letra B:** nombres y rótulos a 0,04 L y notas a 0,035 L (`LETRAS` en `src/videos/otros-datos/letra.tsx`). Es el valor
  por defecto de `letra`. A queda para comparar.
- **La fuente abajo del todo:** `FuenteAbajo` (`src/videos/otros-datos/fuente.tsx`), a 0,025 L, en el último renglón de
  la zona segura y cuando lo de abajo ya no es una foto. Lleva el organismo y, entre paréntesis, el año de lo que se
  muestra de él. La entera va en la descripción. Todo lo demás de cada escena termina en `pisoFuente`.
- **Renglones parejos:** `ConLetra` pone `textWrap: "balance"`: ningún texto termina con una palabra sola en el último
  renglón, con la misma cantidad de renglones de siempre.
- Detalle: `video/BITACORA.md`, "Por qué te importa, la letra B y la fuente abajo".
- **Fuentes:** el mundo con EIA (2025) y la Secretaría de Energía (2019 a 2026), Neuquén con sus doce meses (dos
  renglones: en la nota del 7 de cada 10 no entraban con la letra B) y el barco como "Fuente: INDEC (2019 y 2025)": con
  "en dólares de cada año" eran tres renglones y tapaba a Chile, y eso queda en la descripción.
- **Voz nueva sin escena:** el 14/12/2026 se grabó el texto que contesta la pregunta del título, con una sola pregunta y
  un hilo (`scripts/guion-voz-petroleo-preguntas.mjs`, `public/voz/petroleo-preguntas-40s-claudio-editada.wav`, 86 s).
  Este video sigue con la voz vieja: para usar la nueva hay que rehacer la escena (cada animación entra con una palabra
  de la voz, `cue()`) y sumar dos partes, los dólares de los combustibles (balanza energética) y lo segundo que más
  exporta, detrás de la soja (complejos exportadores). No se exportó con la letra B.
- **La escena de la voz nueva (14/12/2026):** es un video aparte, `PetroleoPreguntas` (`src/videos/petroleo-preguntas/`),
  que usa el campo de este (`EscenaCampo`, exportado) y copia la hoja, las columnas, Neuquén y el barco. Este queda como
  estaba, con la voz vieja.
