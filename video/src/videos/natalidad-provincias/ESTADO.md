# ¿En qué jurisdicciones bajó más la natalidad?

Video vertical con voz, unos 40 segundos (`NatalidadProvincias` en el Studio, carpeta "Lugares"). Pedido del autor del
12 de diciembre de 2026: el video nuevo con el mapa gris con degradé (G) como primera versión. El autor eligió el tema
(natalidad por provincia), con voz y de unos 40 segundos, y aprobó el texto de la voz con una frase más, la de dónde
menos bajó.

## Cómo está hecho

- **La voz:** `node scripts/guion-voz-natalidad-provincias.mjs` escribe el texto con los datos de
  `src/datos/natalidad.json` y frena si una frase deja de ser cierta: que bajó en las 24, "más de 40%" en todas, la que
  menos bajó y las cuatro que más (sin empates), que esas cuatro estén en el norte y en el sur, y la que más bajó. Lo
  lee Claudio Antoci (`voz-elevenlabs.mjs natalidad-provincias claudio --velocidad 1.12`, 36,2 s, sin pausas para
  acortar en `editar-voz.mjs`). Lo que se lee está en `guiones/natalidad-provincias-voz.md`. Para rearmar sin gastar
  créditos: `--reusar`.
- **Un solo mapa de punta a punta:** la pieza `MapaGrisAnimado` (`src/videos/lugares/piezas.tsx`), con cada parte en su
  palabra (`cue()` de `natalidad40/tiempos.ts`):
  1. La pregunta entra palabra por palabra con la voz, sobre el mapa gris quieto.
  2. "entre": las provincias se pintan de norte a sur con el degradé y entra la nota. "todas": la referencia.
  3. "Chaco": su rótulo entra y se va cuando la voz dice "Donde más" (rótulo pasajero de la pieza).
  4. Cada una de las cuatro donde más bajó entra con su nombre, de la que menos a la que más.
  5. "pasó": foco en Tierra del Fuego (lo demás baja al 35% y la referencia se va) y, en su lugar, el detalle con su tasa
     de 2014 y de 2024, cada barra con su cifra.
  6. "Datina": el cierre con el sol, a velocidad 1,5.
- **Sonido:** la voz, "Tango de Manzana" bajo la voz (la música de Natalidad40, prop `musica`), efectos cortos y la
  frase final del Himno. Es una copia a propósito del bloque de sonido de `Natalidad40.tsx`, que no se tocó. Créditos
  para la publicación: `guiones/natalidad-provincias-descripcion.md`.
- **Para la pieza** se sumaron, sin cambiar lo aprobado (`LugaresMapaGris` da los mismos cuadros que antes): la pregunta
  con el cuadro de cada palabra, el rótulo pasajero, el foco y `useMapaGris`, que da dónde queda lugar encima del mapa.
  `tasa()` se sumó a `src/estilo/textos.ts` ("20,5", "6,9"), con su caso en `prueba-textos.mjs`.

## Controles del 12 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura, el mapa ocupa la mitad de abajo en el cuadro 15.
- Cada rótulo queda entero al menos 1,2 s antes del foco y del cierre (el foco espera a "pasó" por eso).
- `npm run lint` sin errores. Exportado a `out/natalidad-provincias/natalidad-provincias.mp4` (40,4 s) y masterizado a
  −14 LUFS (`-master.mp4`).

## Pendiente

- Que el autor vea esta primera versión. Puede pedir el satélite C en lugar del mapa gris: la voz y los momentos sirven
  igual, porque el texto no nombra colores.
- Los dos colores de las puntas del degradé (#e2ddcf y #8f5c00, también en la barra de 2024 del detalle) no están en la
  tabla de colores de `REGLAS.md`.
