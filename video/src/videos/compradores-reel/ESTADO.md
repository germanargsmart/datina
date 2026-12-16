# ¿Quién nos compra y qué se lleva? (`CompradoresReel`)

Armado el 19 de diciembre de 2026, en pareja con `../exportaciones-reel`. El autor pidió dos videos distintos. Con voz, sin aprobar.

- **Dibujo:** un globo que gira de la Argentina a China, los Estados Unidos, Suiza y Brasil. Cada silueta se llena con lo que más compró, hasta la parte que pesó en su compra (contada en lugares, no en altura). De los Estados Unidos, solo el territorio continental.
- **Mapa:** `src/datos/mundo.json`, de `scripts/preparar-mundo.mjs` (Natural Earth, dominio público). Las Malvinas y las Georgias del Sur van con la Argentina, como en Rutas comerciales.
- **Guion:** `guiones/compradores-incognita-voz.md`, que escribe `scripts/guion-voz-compradores-incognita.mjs` con los datos (`src/datos/compradores-incognita*.json`).
- **Cuidado con el dato:** una parte de lo exportado no informa el país (12,7% en 2025). Por eso la pantalla dice "entre los países informados". Suiza no está entre los cinco mayores compradores, y la lista del final no la lleva.
- **Voz:** grabada el 19/12/2026 con el sí del autor ("Grabá la voz"), una toma con "Datina - voz grave", velocidad 1,12, estabilidad 0,3 y las pausas del guion: 31,4 s. Whisper transcribió lo mismo que dice el guion. Si cambia una palabra hay que grabar de nuevo. Los controles del archivo frenan si algo no se ve entero 1,2 segundos.
- **Música:** Evil Plan.
- **Exportar:** `node scripts/exportar-comercio-reels.mjs CompradoresReel` y después `node scripts/masterizar.mjs` con el archivo que deja en `out/comercio-reels/`.
- **Falta:** la devolución del autor y la descripción de la publicación.
