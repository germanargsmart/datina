# ¿Cuántos chicos nacen por año? (NatalidadPreguntas)

El video de natalidad con una sola pregunta, armado el 14 de diciembre de 2026 con la voz de 79 segundos de Claudio
Antoci (`scripts/guion-voz-natalidad-preguntas.mjs`, `public/voz/natalidad-preguntas-40s-claudio-editada.wav`). Sigue los
pedidos de ese día para el petróleo (`video/BITACORA.md`): una sola pregunta, un hilo sin preguntas nuevas, un cierre con
"Entonces" y una pregunta para los comentarios. NatalidadCompleto queda como está.

## Cómo está armado

- `NatalidadPreguntas.tsx` es una copia de `natalidad-completo/NatalidadCompleto.tsx` con sus cortes atados a la voz
  nueva (`cue()`). Registrado en `src/Root.tsx` como `NatalidadPreguntas`, en la carpeta de Natalidad.
- La pregunta queda arriba todo el video y debajo va la parte del hilo ("El país", "Las jurisdicciones", "La OCDE", "Las
  edades" y "Entonces"), con su fuente en itálica debajo. Cada parte controla que su encabezado no pase de su tope
  (`TOPE_ENCABEZADO`).
- `ArranqueSatelite.tsx` (de NatalidadCompleto) acepta ahora el alto de la hoja del título (`altoTitulo`, 0,33 si no se
  dice): acá lleva también la parte. El cuadro 215 de NatalidadCompleto dio idéntico antes y después del cambio.
- "Entonces": una hoja sube con "10" y trae cuatro respuestas en cajas (el país, las jurisdicciones, las edades y la
  OCDE), cada una con su nota, el límite ("Estos datos muestran cuánto bajaron los nacimientos, no sus causas") y la
  pregunta para los comentarios ("¿Vos por qué creés que nacen menos chicos?").
- Lo que lee la voz se compara con los datos ("casi a la mitad", "casi el triple", las cuatro jurisdicciones, las edades):
  si cambian, el video no arma hasta que se vuelva a escribir el guion y a leer la voz.

## Lo que se ajustó para esta voz

- La cámara a Tierra del Fuego espera a que el último rótulo de las cuatro jurisdicciones se vea entero 1,2 s
  (`FOCO`): con esta voz, "Tierra del Fuego" y "pasó" quedan a menos de un segundo. La fila de 2014 del detalle entra
  después de su nombre y su unidad.
- Las filas de las edades entran con el corte, una cada 20 cuadros ("Filas escalonadas (D)"). Las que todavía entran
  cuando empieza el foco en las más jóvenes se apagan cuando termina su nombre, y la que no llegaría a apagarse queda
  encendida.
- La respuesta de las jurisdicciones dice su medida (nacidos vivos cada 1.000 habitantes), porque la de arriba es en
  nacimientos.

## Exportado

- El 14/12/2026: `out/otros-datos/natalidad-preguntas.mp4`, `-master.mp4` (83,3 s, de -16,3 a -14 LUFS) y
  `-celular.mp4` (7,3 MB). Ahí la música terminaba a los 44 s.
- Con la música hasta el Himno (pedido del autor del mismo día: `public/sonidos/ORIGEN.md`):
  `out/otros-datos/natalidad-preguntas-v2.mp4`, `-master.mp4` y `-celular.mp4`. La misma imagen de la primera
  exportación (copiada sin volver a comprimir) con el sonido armado otra vez (`--codec=wav`).
