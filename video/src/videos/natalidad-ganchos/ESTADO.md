# NatalidadGanchos: estado (15 de diciembre de 2026)

NatalidadPreguntas v2 (el video que más le gustó al autor) con el guion nuevo y tres piezas nuevas. Pedido y decisiones en
`BITACORA.md`, "Guion de natalidad con técnica y ganchos".

- **Guion:** `scripts/guion-voz-natalidad-ganchos.mjs`, que escribe `src/datos/natalidad-ganchos-voz.json` y
  `guiones/natalidad-ganchos-voz.md` (con el recurso de cada frase). Voz de Claudio a 1,12, 69,1 s (grabada otra vez el 16/12/2026, con el final sin ecos), editada sin cortes.
- **Composición:** `NatalidadGanchos.tsx`, registrada en `src/Root.tsx` como `NatalidadGanchos`.
- **Piezas:** `piezas.tsx` (las nubes de papel, en cuatro tonos, texturas y formas, y la flecha de papel que se dibuja). `Maqueta.tsx` es la maqueta de cuadro fijo
  que el autor miró para elegir (`MaquetaNubesFlechaCurva` y `MaquetaNubesFlechaRecta`).
- **Cambios fuera de esta carpeta, sin efecto en los otros videos:** `ArranqueSatelite.tsx` acepta `nubes` (una capa
  entre el satélite y las hojas) y exporta `ALTO_HOJA_DETALLE`.
- **Revisado:** las dos hojas de contacto, `npm run lint` y el sonido masterizado a −14 LUFS (pico −2,4 dB).
- **Salida:** `out/natalidad-ganchos/natalidad-ganchos-master.mp4`. Descripción: `guiones/natalidad-ganchos-descripcion.md`.
- **Pendiente:** la opinión del autor.
