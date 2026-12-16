# ¿Qué vendemos los argentinos al mundo? (`ExportacionesReel`)

Armado el 19 de diciembre de 2026, en pareja con `../compradores-reel`. El autor pidió dos videos distintos. Con voz, sin aprobar.

- **Dibujo:** un buque visto de frente con 100 contenedores. Cada uno es 1% del valor exportado en el año.
- **Guion:** `guiones/exportaciones-incognita-voz.md`, que escribe `scripts/guion-voz-exportaciones-incognita.mjs` con los datos (`src/datos/exportaciones-incognita*.json`).
- **Voz:** grabada el 19/12/2026 con el sí del autor ("Grabá la voz"), una toma con "Datina - voz grave", velocidad 1,12, estabilidad 0,3 y las pausas del guion: 32,2 s. Whisper transcribió lo mismo que dice el guion. Si cambia una palabra hay que grabar de nuevo. Los controles del archivo frenan si algo no se ve entero 1,2 segundos.
- **Música:** Tango de Manzana.
- **Exportar:** `node scripts/exportar-comercio-reels.mjs ExportacionesReel` y después `node scripts/masterizar.mjs` con el archivo que deja en `out/comercio-reels/`.
- **Falta:** la devolución del autor y la descripción de la publicación.
