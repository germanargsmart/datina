# ¿Cuántas pensiones por invalidez paga el Estado? (PensionesPreguntas)

El video de las pensiones por invalidez con una sola pregunta, armado el 14 de diciembre de 2026 con la voz de 103
segundos de Claudio Antoci (`scripts/guion-voz-pensiones-preguntas.mjs`,
`public/voz/pensiones-preguntas-40s-claudio-editada.wav`). Sigue los pedidos de ese día para el petróleo
(`video/BITACORA.md`): una sola pregunta, un hilo sin preguntas nuevas, un cierre con "Entonces" y una pregunta para los
comentarios, que eligió el autor: "¿Qué otro dato querés que miremos? Dejalo en los comentarios". PensionesMil queda como
está.

## Cómo está armado

- `Escena.tsx` es una copia de `pensiones-mil/Escena.tsx` con la pregunta fija y "Entonces". `PensionesPreguntas.tsx`:
  cada momento atado a una palabra de la voz (`cue()`), los sonidos y la duración. Registrado en `src/Root.tsx` como
  `PensionesPreguntas`, con la letra B. No toca ningún archivo de otro video.
- La pregunta queda arriba todo el video, a 0,062 L en tres renglones (a 0,075 eran cuatro): sobre el satélite, en su
  hoja (`HojaPregunta`), y después directo sobre el papel, como en NatalidadPreguntas. Debajo va la parte del hilo, en
  celeste: "Cada año", "Las provincias", "Otros países" y "Entonces".
- Partes: el satélite que se aleja del Chaco, la hoja con las columnas de cuadritos y la ficha, las provincias en filas
  y, con "Entre", el mapa de las 24 que bajaron (era el cierre de PensionesMil, sin la tira del límite), los países y
  "Entonces": una hoja sube con tres respuestas ("16 veces", "Bajan" y "Una cada 41 habitantes", con los países con los
  que se compara), lo que no cuentan estas cifras y lo de los comentarios.
- Para entrar debajo de la pregunta y la parte, las filas de las provincias y de los países van más finas y más juntas
  que en PensionesMil, cada barra pegada a su nombre. "76 mil" va contra el margen: con la serie más alta, más a la
  derecha tocaba las columnas.
- Lo que lee la voz se compara con los datos (las provincias, los países, las veces, el último mes y con qué países la
  Argentina tiene más o menos pensiones por habitante): si cambian, el video no arma hasta que se vuelva a escribir el
  guion y a leer la voz.
- `controlarMomentos` controla que cada rótulo se vea entero 1,2 s antes de su corte. Con esta voz "Contadas" llega
  menos de 1,2 s después de "4%": el corte a los países espera y la voz de esa parte empieza un poco antes, sobre el mapa.
- Fuentes cortas abajo, con su año. Las enteras y los créditos, en `guiones/pensiones-preguntas-descripcion.md`.

## La música

- Hasta el 14/12/2026 "Tango de Manzana" era un recorte de 44 s y la segunda mitad del video iba sin música hasta el
  Himno. Ese día el autor pidió que siga: el archivo es ahora la grabación entera (`public/sonidos/ORIGEN.md`), con sus
  primeros 42 s iguales a los de antes, y la música se apaga antes del Himno como siempre (`musica-curva.ts`).

## Exportado

- El 14/12/2026: `out/otros-datos/pensiones-preguntas.mp4`, `-master.mp4` (106,9 s, de -16,4 a -14 LUFS) y
  `-celular.mp4` (8 MB).
- Con la música hasta el Himno: `out/otros-datos/pensiones-preguntas-v2.mp4`, `-master.mp4` y `-celular.mp4`. La misma
  imagen de la primera exportación (copiada sin volver a comprimir) con el sonido armado otra vez (`--codec=wav`).
