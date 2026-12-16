# ¿Por qué dejamos de crecer? (PbiEstancamiento)

Armado el 16 de diciembre de 2026 sobre la voz de Claudio Antoci (`scripts/guion-voz-pbi-estancamiento.mjs`,
`public/voz/pbi-estancamiento-40s-claudio-final.wav`, 36,8 s con las pausas). Dura 40,9 s con el cierre y el Himno.

## Se puede publicar

Sin fotos ni imágenes de archivo: papel, líneas y barras. Nada de `public/local/` ni del video de la inflación. La
música ("Evil Plan", Kevin MacLeod, CC BY, desde el 16/12/2026. Antes, "Tango de Manzana") pide su crédito en la descripción.

## Qué eligió Claude y falta que el autor confirme

- El estilo: papel claro, letra B y fuente abajo, como los videos de petróleo y pensiones (lo que pide `REGLAS.md`). El
  de la inflación, hermano de este, va sobre fondo oscuro: eso se eligió para aquel video, no para este.
- La música, "Evil Plan" (`evilPlan` en `musicas.ts`): la eligió el autor el 16/12/2026 entre tres.
- Nadie escuchó la mezcla: se midió, no se oyó. La voz termina justo en el final del archivo, sin silencio después de
  "Datina": conviene escuchar la última sílaba.

## Cómo está armado

- `PbiEstancamiento.tsx`: cada momento atado a una palabra de la voz (`cue()`), los sonidos y la duración. Registrado en
  `src/Root.tsx` como `PbiEstancamiento`, en la carpeta "Pbi". A 12 poses por segundo.
- Una sola idea visual, la línea de lo que produce cada habitante. Seis escenas:
  1. Hoy (FMI, 2000 al último año): la línea se entinta, el pico de 2011, la caída hasta hoy y la regla que vuelve
     hasta 2007. Con "Pero no es algo nuevo" la ventana se abre hasta 1980, sin cortar.
  2. El medio siglo (Maddison, 1972 a 2022): la línea entera, el +50%, los años debajo de alguno anterior pintados en
     sol (38 de 50, con un cuadrito por año) y, con "Crecemos, caemos y volvemos a empezar", la montaña rusa (pedido del autor del 16/12/2026): la cámara se
     acerca 1,8 veces, la línea pasa a ser una vía con pilares y un carrito celeste y blanco la recorre entera, más
     lento en las subidas que en las bajadas (`PESOS`). El eje de años se va mientras la cámara está cerca.
  3. Sudamérica (Maddison): cuánto creció cada país en esos 50 años, de más a menos. La Argentina en celeste.
  4. Chile y Uruguay (Maddison): las tres líneas desde 1972, con los nombres al final.
  5. Entonces: a +0,8% por año, 85 años para duplicar lo de 2022. La línea sigue punteada hasta el doble.
  6. "¿Qué creés que nos frena?" y "Te leemos en los comentarios", con la línea de fondo.
- Una serie por gráfico. Lo de hoy sale del FMI (llega a 2025) y el medio siglo de Maddison (llega a 2022), que es la
  serie con la que dan las cifras de la voz: +50% ("como mucho, la mitad"), 38 de 50 ("tres de cada cuatro"), solo
  Venezuela creció menos ("casi toda Sudamérica") y 85 años ("más de ochenta"). Con el Banco Mundial darían +34%, 41 de
  50 y 119 años, que también hacen cierta a la voz (`guiones/pbi-estancamiento-voz.md`), pero no se mezclan en pantalla.
- El cambio de fuente se ve: cambia el rótulo ("a precios constantes" y después "a igual poder de compra"), los años
  del eje y la fuente de abajo.
- Guyana no figura como dato en ninguna pantalla (pedido del autor) y el video frena si aparece. La aclaración
  "Sin Guyana ni Surinam" de la fuente de las barras se sacó el 16/12/2026, por pedido del autor: qué países entran
  va en la descripción al publicar. Maddison no trae Surinam.
- El título pregunta por qué y el video no da causas: ningún rótulo nombra crisis ni gobiernos. La causa queda para
  los comentarios.
- Lo que leyó la voz se compara con `datos/pbi.json`: si los datos cambian (otro pico, más de la mitad, otro país
  debajo de la Argentina, menos de 80 años), el video no arma hasta volver a leer la voz. Cada rótulo se controla
  entero 1,2 s antes de su corte: por eso "Pero no es algo nuevo" no tiene escena propia y el corte va en "En medio
  siglo", y los nombres de Chile y Uruguay entran con "atrás" y no con "superan".
- Las cifras salen de `textos.ts` (`n0` y `variacion`). Lo que creció cada país en medio siglo va sin decimal
  ("+50%" por 50,3%): `variacion()` sobre el entero, para que la pantalla diga lo mismo que la voz ("la mitad").

## Exportado

- El 16/12/2026: `node scripts/exportar-pbi.mjs` da `out/pbi-estancamiento/pbi-estancamiento.mp4`,
  `node scripts/masterizar.mjs` el `-master.mp4` (40,9 s, de -16,5 a -14 LUFS, pico -2,4 dB) y con ffmpeg (`-crf 28`)
  el `-celular.mp4` (3,1 MB).
- Las dos hojas de contacto se miraron (`npm run inspeccionar -- PbiEstancamiento`, con y sin `--con-guias`) y
  `npm run lint` pasa. Lo que corrigieron las hojas: la fila de Venezuela pisaba la fuente, los nombres de las barras
  quedaban debajo de su barra, y el año de hoy, la cifra de Paraguay, "Argentina" y "volvemos a empezar" tocaban el
  borde derecho de la zona segura. En la última pasada: los años de los ejes a 0,035 L (iban a 0,03, debajo del piso
  de los rótulos) y dos resaltados que llegaban tarde (la Argentina entre las barras entra con "mayor" y Chile y
  Uruguay con "hoy", para verse 1,2 s antes del corte).

## Falta

- Que el autor lo mire y lo escuche.
- La descripción para publicar (skill `descripcion-reel`), con el crédito de la música y las fuentes enteras.
- Sin commit: el repositorio es público y el trabajo de `video/` no se sube sin preguntar.

## Segunda vuelta (16/12/2026)

El autor pidió otra música "mucho más movida" y con congoja, sacar la aclaración de Guyana, la montaña rusa en el
serrucho y pensar las caras de los presidentes en círculos con lo que creció cada uno.

- Hecho: la aclaración afuera y la montaña rusa. Exportado y masterizado de nuevo, todavía con "Tango de Manzana".
- Música: tres candidatas de Kevin MacLeod en Wikimedia Commons, CC BY 3.0, elegidas por su ficha de incompetech
  (Claude no las puede oír): "Evil Plan" (piano, 172 pulsos por minuto, 1 min, 2,1 MB), "Constancy Part One" (cuerdas
  y campanas, 128, 1 min 5 s, 2,6 MB) y "Amazing Plan" (piano, 129, 1 min 27 s, 3,5 MB). "Tango de Manzana" figura
  con 127. Ninguna bajada: falta el sí del autor.
- Presidentes, medido con `indice.ARG` del FMI (el único que llega a 2025), cada año para quien gobernó la mayor
  parte (1989 Alfonsín, 2002 Duhalde, 2003 Kirchner): Alfonsín −12,6%, Menem +31,8%, De la Rúa −7,1%, Duhalde −11,8%,
  Kirchner +45,0%, Fernández de Kirchner +5,9%, Macri −7,8%, Fernández −0,4% (+2,3% con el Banco Mundial: el signo
  cambia con la fuente) y Milei +1,3% (dos años). Maddison llega a 2022. Con la voz de hoy no entran nueve caras con
  su cifra 1,2 s cada una: "Crecemos, caemos y volvemos a empezar" dura unos 3 s. Retratos: hay uno con licencia
  CC BY de cada uno en Commons según sus metadatos, pero el de De la Rúa y el de Duhalde no traen autor y falta leer
  la ficha de cada archivo. Nada bajado ni armado: falta que el autor decida.

### Lo que eligió el autor (16/12/2026, por la tarde)

- Música: "Evil Plan". Bajada de Commons, recortada (57,2 s) y anotada en `musicas.ts` y `public/sonidos/ORIGEN.md`.
  Va en `defaultProps` de la composición. Nadie escuchó la mezcla todavía.
- Idea visual sumada, entre tres que le propuso Claude: el contador de los 85 años (`Cuentakm`), un cuentakilómetros
  de cuatro cifras que acompaña la punta de la línea punteada de 2022 a 2107 y frena cuando la voz dice "ochenta",
  con un tecleo bajo mientras corre. Las otras dos (la carrera con Chile y Uruguay, y el "38 de 50" que sube con el
  carrito) no las eligió.
- Presidentes: en un video aparte, no en este. Propuesta de Claude: "¿Cuánto creció el país con cada presidente?",
  los nueve desde 1983 con el FMI. De 1983 a 2025, +34,9% (0,72% por año). Por año de mandato: Alfonsín −2,2%,
  Menem +2,8%, De la Rúa −3,6%, Duhalde −11,8%, Kirchner +7,7%, Fernández de Kirchner +0,7%, Macri −2,0%,
  Fernández −0,1% y Milei +0,6%. Falta que el autor elija la medida (total del mandato o promedio por año), el guion
  y los retratos.
- Exportado y masterizado de nuevo (de −16,5 a −13,9 LUFS, pico −2,4 dB), 40,9 s, celular de 3,3 MB. Las dos hojas
  miradas y el lint en verde.
