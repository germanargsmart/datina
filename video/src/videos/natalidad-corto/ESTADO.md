# NatalidadCorto: el guion corto de Natalidad (15 de diciembre de 2026)

El autor aprobó grabarlo el 15 de diciembre de 2026 ("Sí, grabalo"), después de la prueba de atención (`src/videos/natalidad-prueba/ESTADO.md`) y de ver citado el "Entonces" nuevo. Sus palabras y los motivos están en `BITACORA.md`. No está publicado.

## Qué hay

- **El texto:** `node scripts/guion-voz-natalidad-prueba.mjs` escribe `src/datos/natalidad-corto-voz.json`, una frase por oración, con los mismos controles de datos que NatalidadPreguntas. Se puede leer en `guiones/natalidad-prueba-voz.md`, punto 2.
- **La voz:** se grabó una vez, con los ajustes de la toma A (Claudio Antoci, `eleven_v4`, 1,12, stability 0,5). Son 1.068 caracteres y 56,8 s, y `editar-voz.mjs` no encontró ninguna pausa para acortar.
- **El video:** `NatalidadCorto`, de 59,7 s, con la música de siempre ("Tango de Manzana") y la frase final del Himno.

## Cómo está hecho

1. **El país (0 a 5,7 s).** Es el comienzo de NatalidadPrueba v2:
   - la pregunta, escrita desde el primer cuadro
   - con "Casi", la cámara va a la hoja y entra 2024
   - con "mitad", la caja de −46,8%
   - el corte al mapa, con "todo el país".
2. **Las jurisdicciones (5,7 a 21,3 s).** Con "contando" se dibujan los límites, con "bajó" se pinta y con "todas" entra la referencia.
   - Con "Tierra" la cámara va a Tierra del Fuego (la de NatalidadPreguntas: 48 cuadros, hasta 2,6) y se queda hasta el corte. Para volver no hay tiempo: la caja de cuánto bajó no se vería entera 1,2 s antes del corte a la OCDE.
   - El detalle tiene 2014 y 2024, cada uno con su cifra cuando la voz la dice, y la caja de −66,3%. Va 0,06 H más arriba que la referencia: en su lugar, la caja tapaba las Malvinas.
   - No hay rótulos de provincias: la voz ya no nombra las cuatro que más bajaron.
3. **La OCDE (21,3 a 28,9 s).** Es la de NatalidadPreguntas. La caja de la Argentina entra con "en la Argentina, casi el triple" y suena, porque entra 2,5 s después de la de la OCDE.
4. **Las edades (28,9 a 38,9 s).** Son las de NatalidadPreguntas:
   - el foco en las más jóvenes con "más baja la edad"
   - vuelven todas con "grupo"
   - las dos marcas, cuando la voz nombra cada grupo.
5. **Entonces (desde 38,9 s).**
   - La hoja sube con "en 2024" y no con "Entonces": con "Entonces", la marca del último grupo no se veía entera 1,2 s antes.
   - Tiene tres respuestas: cuántos nacieron en 2024 (413.135, frente a 777.012 en 2014), las 24 jurisdicciones y todas las edades.
   - Después vienen el límite ("Estos datos muestran...") y el pedido ("Contanos en los comentarios...").
6. **El final.** La frase del Himno entra con "Contanos", baja debajo de la voz, y el sol del cierre aparece con "Datina".

Ninguna cifra está escrita a mano. Si la voz deja de ser la lectura del texto, o los datos ya darían otro texto, el video no se arma. Los controles del 1,2 s están en el código: con esta voz, el corte al mapa tiene 9 cuadros de margen y la caja de la Argentina en la OCDE, 3.

## Lo que se midió (con `scripts/medir-atencion.py`, en color)

- **El archivo:** `out/natalidad-corto/natalidad-corto-v1-master.mp4` (−14,0 LUFS, pico −2,4 dB) y `-celular`, 59,7 s.
- **La voz:**
  - La pregunta termina a los 2,4 s y "Casi la mitad" empieza a los 2,6 s.
  - Habla a 169 palabras por minuto. Las pausas tienen una mediana de 0,20 s y ninguna llega a medio segundo.
  - Del "Contanos" al final pasan 7,4 s. En NatalidadPreguntas eran 13 s.
- **La imagen:**

  | | NatalidadCorto | NatalidadPreguntas v2 |
  |---|---|---|
  | Largo | 59,7 s | 83,3 s |
  | Tiempo con un cambio grande | 17% | 20% |
  | Tramo más largo sin un cambio grande | 17,1 s, desde 39,5 s | 13,6 s |
  | El mismo tramo, hasta el "Entonces" | 7,4 s, en la OCDE (21,5 a 28,9 s) | |

## Para mirar

- **La hoja de "Entonces" es lo más quieto del video:** de 39,5 a 56,6 s no hay ningún cambio grande. Las respuestas, el límite y el pedido entran de a uno, con la voz, pero ocupan poco de la pantalla. Es la misma hoja de NatalidadPreguntas, que ya era así.
- **La OCDE:** después de las líneas, en 7,4 s solo entran las dos cajas.
- **El detalle de Tierra del Fuego** tiene la letra de NatalidadPreguntas (0,024 L en el nombre), más chica que la de la hoja del país.
