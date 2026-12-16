# ¿Es la Argentina un país petrolero? (PetroleoPreguntas)

El tercer video del petróleo, armado el 14 de diciembre de 2026 con la voz de 86 segundos de Claudio Antoci
(`scripts/guion-voz-petroleo-preguntas.mjs`, `public/voz/petroleo-preguntas-40s-claudio-editada.wav`). Sigue los pedidos
de ese día (`video/BITACORA.md`, "Por qué te importa, la letra B y la fuente abajo"): una sola pregunta, las tres cosas
que hay que mirar dichas al comienzo, un hilo sin preguntas nuevas y un cierre con "Entonces" que deja la respuesta a los
comentarios.

## Cómo está armado

- `Escena.tsx`: la escena, con los momentos de afuera. `PetroleoPreguntas.tsx`: cada momento atado a una palabra de la
  voz (`cue()`), los sonidos y la duración. Registrado en `src/Root.tsx` como `PetroleoPreguntas`, con la letra B.
- La pregunta queda arriba todo el video, en su hoja, y debajo la etapa del hilo ("1 Cuánto produce", "2 Si vende más de
  lo que compra", "3 Cuánto pesa en lo que exporta" y "Entonces" en el cierre).
- Partes: el campo de Añelo con la hoja de las tres cosas, la hoja con el puesto y los cien barriles, las columnas de
  cada año (sin el mes más alto: la voz ya no lo dice), Neuquén con la cámara y los diez barriles (sin la lupa ni su
  puesto si fuera un país), los dólares de los combustibles (una barra por año desde 2011, gris si compró más y celeste
  si vendió más, con un óvalo a mano en 2020), los cinco primeros complejos exportadores con el petróleo en celeste, el
  barco a Houston (sin lo exportado en total ni sus veces) y el cierre con las tres respuestas.
- Lo que lee la voz se compara con lo que se dibuja (el aumento, los barriles de Neuquén, el saldo y sus años, los
  complejos, las partes de Estados Unidos y Chile y el puesto): si cambian los datos, el video no arma hasta que se
  vuelva a escribir el guion y a leer la voz.
- `controlarMomentos` controla que cada rótulo se vea entero 1,2 s antes de su corte. Para que entraran: el corte a los
  dólares va en "cuenta" (no en "En dólares"), lo de Vaca Muerta se escribe con "todo el aumento", Chile entra con
  "Otros" y el viaje del barco dura 72 cuadros (96 en el segundo video).
- Fuentes cortas abajo, con su año; las enteras y los créditos, en `guiones/petroleo-preguntas-descripcion.md`.

## Exportado

- El 14/12/2026, como estaba en la hoja de contacto (el autor: "Exportalo así"):
  `out/otros-datos/petroleo-preguntas.mp4` y `petroleo-preguntas-master.mp4` (90,4 s, de -16,3 a -14 LUFS). Tarda unos
  35 minutos: con un límite de 28 se corta (el primer intento se cortó en el cuadro 2126).
- Las partes de los dólares y de los complejos son nuevas y no tuvieron maqueta. Del segundo 1,4 al 8,8 no entra nada
  nuevo sobre el campo, mientras la voz dice por qué importa: se ofreció sumar algo que muestre los dólares.

## Dos frases cambiadas (14/12/2026)

- Después de ver el video, el autor pidió: "Si vivís en Neuquén" queda raro, mejor "De Neuquén salen..." y, al final,
  sin "lo decidís vos", solo "Dejá tu respuesta en los comentarios". Se cambió el guion, se volvió a grabar la voz entera
  (83,8 s, 1.600 caracteres de ElevenLabs) y la escena toma los cortes de "De" y "Dejá". La cámara a Neuquén sale 10
  cuadros después del nombre (antes 12): con la frase más corta, el 7 llega antes. La voz anterior quedó fuera del
  repositorio, en una copia de la sesión.
- Exportado como `out/otros-datos/petroleo-preguntas-v2.mp4` y su `-master.mp4`. La primera versión (con las frases
  viejas) queda en `petroleo-preguntas.mp4`.

## Sin "te importa" y con la pregunta al final (14/12/2026)

- Después de ver la v2, el autor pidió sacar "Te importa aunque no cargues nafta: de ahí sale una parte de los dólares
  que entran al país" ("me hace un poco de ruido") y que el final diga qué contestar: "Dejá tu respuesta en los
  comentarios" solo no se entendía. Quedó "¿Vos pensás que vivís en un país petrolero? Dejá tu respuesta en los
  comentarios", en la voz y en la hoja del cierre. Voz regrabada: 239 palabras, 80,3 s, 1.551 caracteres.
- Sin esa frase, la hoja de las tres cosas entra a los 4 s (antes, a los 13), y el campo ya no queda quieto al comienzo.
- El barco zarpa con "Unidos" (antes, con "adonde"): con la voz nueva no llegaba a Houston 1,2 s antes del cierre.
- Exportado como `out/otros-datos/petroleo-preguntas-v3.mp4` y su `-master.mp4`.

## La pregunta del título, otra vez sobre el país (14/12/2026)

- El autor: "mejor que quede si Argentina es un país petrolero". La pregunta volvió a ser "¿Es la Argentina un país
  petrolero?" y el cierre, "¿Vos pensás que la Argentina es un país petrolero? Dejá tu respuesta en los comentarios".
  Voz regrabada: 241 palabras, 83,8 s, 1.565 caracteres.
- Con la letra de siempre (0,075 L) la pregunta iba en tres renglones y no dejaba lugar a la cifra de los dólares ni a
  los complejos. Va a 0,066 L, en dos renglones ("¿Es la Argentina / un país petrolero?"): `EncabezadoAnimado` y
  `finPregunta` aceptan ahora un tamaño (`tamano`, 0,075 si no se dice), y los demás videos quedan iguales.
- Exportado como `out/otros-datos/petroleo-preguntas-v4.mp4` y su `-master.mp4`.

## La música hasta el Himno (14/12/2026)

- En la v4 la música terminaba a los 44 s. El autor pidió que siga: "Tango de Manzana" es ahora la grabación entera
  (`public/sonidos/ORIGEN.md`). `out/otros-datos/petroleo-preguntas-v5.mp4`, `-master.mp4` y `-celular.mp4` son la
  imagen de la v4 (copiada sin volver a comprimir) con el sonido armado otra vez (`--codec=wav`).
