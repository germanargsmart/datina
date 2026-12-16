# NatalidadPrueba: la prueba de atención (15 de diciembre de 2026)

Lo que pidió el autor después de `ATENCION.md` ("Cifra a los 3 s", "Un cambio por frase", "Tres tomas cortas", "Final de 6 a 7 s", "Versión de 60 segundos" y "Bajar 4 o 5 referencias"), y lo que eligió después de ver la primera prueba, con sus palabras en `BITACORA.md`. No se publica.

## Lo que eligió el autor después de la primera prueba

- **La toma A, la de hoy,** escuchada a ciegas. Las tres medían casi igual.
- **El comienzo sin la frase de las cifras.** La voz ya no lee 777 mil, 413 mil ni 46,8%, que quedan escritos en la hoja, y el mapa llega antes.
- **El final 2,** en el guion corto.
- **Grabar el guion corto entero** con el "Entonces" revisado: es el video NatalidadCorto (`src/videos/natalidad-corto/ESTADO.md`).

## Qué hay

- **Los textos:** `node scripts/guion-voz-natalidad-prueba.mjs` escribe `src/datos/natalidad-prueba-{a,b,c,corta}-voz.json` y `guiones/natalidad-prueba-voz.md`: lo elegido, el comienzo en tres tomas, el guion corto (unos 59 s con el final 2) y las tres formas del final. El guion corto y el final, solo en texto.
- **Las tres tomas del comienzo,** grabadas una vez cada una (unos 410 caracteres cada una) con Claudio Antoci, `eleven_v4` y 1,12:
  - A, como hoy (stability 0,5)
  - B, con "..." antes de la respuesta y de la cifra y una palabra en mayúsculas por frase
  - C, con stability 0,3.
- **Para escuchar a ciegas:** `out/natalidad-prueba/tomas/toma-1.m4a` a `toma-3.m4a`, las tres a −16 LUFS. Cuál es cuál está en `CLAVE.txt`, en la misma carpeta.
- **El comienzo corto:** `node scripts/recortar-voz.mjs natalidad-prueba-a natalidad-prueba-corta` saca la frase de las cifras de la toma A, cortando dentro del silencio. No gasta créditos. Queda una pausa de 0,25 s, como las otras de la voz, y dura 12,7 s.
- **El video de prueba:** `NatalidadPrueba`, con el comienzo corto. Está exportado en `out/natalidad-prueba/natalidad-prueba-v2.mp4`, con `-master` (−13,8 LUFS, pico −2,5 dB) y `-celular`, y dura 13,7 s.
- **Las versiones anteriores:**
  - La primera prueba, con la frase de las cifras y la toma A entera: `natalidad-prueba-v1.mp4` (22,9 s).
  - Para comparar, `natalidad-antes-v2-celular.mp4` tiene los primeros 22,9 s de la v2 de NatalidadPreguntas.

## Cómo está hecho

- Las piezas son las de NatalidadPreguntas, que no se toca. La hoja del país y el encabezado van copiados, con sus momentos nuevos.
- `ArranqueSatelite` tiene una opción nueva, `capa`, para dibujar el satélite sin la hoja del título y la hoja aparte. Sin decirla, dibuja todo junto, como siempre.
- El satélite arranca quieto y claro: se le pasa el reloj adelantado lo que dura su alejamiento.
- La cámara se acerca despacio mientras se dice la pregunta. Con "Casi" va a la hoja, en 18 cuadros, tanto como entra la hoja debajo del encabezado: más cerca, sus letras asomaban al costado de la pregunta (primera hoja de contacto).
- Con "Casi" entra 2024 con su barra, y con "mitad", la caja de cuánto bajó.
- **El corte al mapa va con "todo el país" y no con "Y".** Con "Y", la caja no se veía entera 1,2 s antes de que la hoja se funda: el programa lo controla, y hoy sobran 5 cuadros.
- En el mapa, con "contando" se dibujan los límites, con "bajó" se pinta y con "todas" entra la referencia.
- La primera prueba tenía dos focos ("Foco (E)") sobre 2024 y la caja, atados a la frase de las cifras: salieron con ella.

## Lo que se midió

- **Con `scripts/medir-atencion.py`, en color, los primeros 13,7 a 13,9 s de cada uno:**

  | | Prueba v2 (sin la frase) | Prueba v1 | NatalidadPreguntas v2, hoy |
  |---|---|---|---|
  | Termina la pregunta | 2,1 s | 2,1 s | 2,3 s |
  | Lo que contesta, en palabras | "casi la mitad", 2,8 s | "casi la mitad", 2,8 s | "cada vez menos", 2,5 s |
  | 413.135 en pantalla | 2,6 s | 2,6 s | 8,9 s |
  | La caja de cuánto bajó, entera | 3,4 s | 4,5 s | 10,9 s |
  | El mapa de las jurisdicciones | 5,4 s | 13,7 s | 13,5 s |
  | Tiempo con un cambio grande | 22% | 30% | 26% |
  | Tramo más largo sin un cambio grande | 4,5 s | 3,5 s | 9,9 s |

- La v1 entera (22,9 s) tenía como tramo más largo sin un cambio grande 4,6 s, y el mismo largo de la v2 de hoy, 9,9 s.
- **A los 4 s se ven juntos los dos años, las dos cifras, la medida ("nacimientos registrados") y la fuente** (en el encabezado). La voz no dice ninguna cifra salvo "10 años".
- **En grises, el mapa que pasa de gris a amarillo casi no contaba** (1,96% de la pantalla, debajo del 2%). Por eso el programa mide ahora en color, y la tabla de `ATENCION.md` se rehízo así.
- **Las tres tomas se parecen mucho:**
  - Duran 21,7 a 22,9 s.
  - Todas tienen −14,5 a −14,7 LUFS antes de igualarlas.
  - El tono varía igual en las tres (un desvío de 4,4 a 4,8 semitonos entre palabras), y la C no sale más expresiva en la medida. La API aceptó stability 0,3 sin avisar nada. Su documentación la describe como un número cualquiera, con 0,5 si no se dice, y no dice si `eleven_v4` lo redondea a valores fijos.
  - La voz casi no hizo caso a los "..." de la B: la pausa antes de "Casi" quedó en 0,38 s (en la A, 0,32) y antes de "413", en 0,17 s. La documentación de ElevenLabs dice que los "..." dan pausas, pero "menos consistentes".
  - Para la B, esas dos pausas se alargaron en el audio de escuchar, repitiendo el silencio de la grabación: 0,6 s y 0,5 s. El autor eligió la A, así que no pasó a `editar-voz.mjs`.
- **Cinco videos de referencia** (FT, The Economist, The Guardian, Leo But y Kurzgesagt), medidos igual: `ATENCION.md`, punto 1.

## Para mirar

- **El primer cuadro** tiene el satélite, la pregunta, la fuente y 2014 con su cifra, pero la hoja queda casi vacía debajo hasta que entra 2024.
- **La cifra de 2014** va con la letra de siempre (0,063 del lado corto), no "grande" como decía la opción elegida. A 1,5 veces no entra en el ancho de la hoja. Se puede agrandar con la cámara desde el primer cuadro, a costa de cortar un poco el mapa.
- **El final de la prueba** termina con la referencia del mapa: no tiene el final 2 ni el Himno.

## Después de la prueba

- **El guion corto con el final 2 está grabado:** 1.068 caracteres y 56,8 s de voz. Es el video NatalidadCorto.

## La revisión del guion corto (15 de diciembre de 2026, habilidad `revisar-guion-video`)

- **Cambiado en el texto del guion, aprobado y grabado el 15/12/2026 (NatalidadCorto):**
  - El "Entonces" decía "casi la mitad en 10 años, en todo el país y en todas las edades", y se podía entender como que cada edad bajó a la mitad. Pero las de 40 años o más bajaron 20,2%. Ahora dice cuántos nacieron en 2024 (el video contesta su pregunta en voz alta) y "casi la mitad" queda solo para el país.
  - "Los 38 países de la OCDE" pasó a "los países de la OCDE": el 38 estaba escrito a mano.
  - La frase de las jurisdicciones es la misma de la prueba.
  - Con eso da unos 59 s.
- **No se tomó:** decir "la madre" en las edades, porque el autor pidió no decirlo el 13/12/2026.
- **Queda igual en NatalidadPreguntas,** que no se toca:
  - el "38" escrito a mano
  - un "Entonces" con la misma ambigüedad: "bajaron casi a la mitad, en las 24 jurisdicciones y en todas las edades".
- **Para el autor:** la fila de `REGLAS.md` "por qué le importa en los primeros 3 s y vos todo el video" choca con `BITACORA.md`, "Natalidad y pensiones con una sola pregunta", punto 2: ahí se sacó el gancho personal.
