# El reel de Luciana Aymar: estado

21 de diciembre de 2026. Segunda versión, con el guion aprobado por el autor, sin voz y sin publicar. Composición `AymarReel` (unos 57 s, carpeta Futbol en el estudio). Lo que pidió el autor: la portada es la pregunta sola y Aymar no aparece hasta "otra dueña", una sola pregunta al final ("¿Estás de acuerdo?"), y más datos suyos (los 14 títulos en una repisa, partidos y goles, la edad del último premio y la despedida). La voz toma partido para polemizar ("la mejor de todos es Luciana Aymar"). La música es la del reel de Messi, "Tango de Manzana", hasta que el autor elija otra.

- Guion y datos: `node scripts/guion-voz-aymar.mjs --video`. Lee `datos/deportes/deportistas_candidatas.csv` (copia de `datos/manual/deportistas_candidatas.csv` del sitio, PR #231), `datos/deportes/externos.csv` y `datos/futbol/externos.csv`, y escribe `guiones/aymar-voz.md`, `src/datos/aymar.json`, `aymar-voz.json` y los tiempos de borrador.
- Fotos: `scripts/preparar-fotos-aymar.py`, con los originales de Wikimedia Commons en una carpeta aparte (unos 35 MB, no se suben). Origen y licencia de cada una en `src/estilo/licencias.ts`.
- Exportar: `node scripts/exportar-aymar.mjs` y después `node scripts/masterizar.mjs out/aymar-reel/aymar-borrador-sin-voz.mp4`.
- Descripción y créditos: `guiones/aymar-descripcion.md`.

## Falta

- La voz, con el sí del autor. Al grabarla cambian `VOZ.archivo` y `VOZ.palabras` en `ReelAymar.tsx`: las escenas se acomodan solas a las palabras y el archivo frena si un rótulo queda menos de 1,2 s a la vista.

## Sin imagen libre

- No hay video libre de Aymar. Las fotos de la final de 2010 `gira`, `festejo` y `trofeo` quedaron de la primera versión y no se usan.
- No hay foto libre de la despedida de 2014 ni de Jamie Dwyer: van con dibujo y texto. La foto de la escena de los 36 años es de 2010 y lo dice.
- Carlos Espínola va solo por su nombre: no se buscó su foto.
- Fangio: recortado de una foto del Archivo General de la Nación con Oscar Gálvez (PD-AR-Photo, hacia 1950). La figurita de Panini de 1975 que estaba en Commons se descartó: su etiqueta, PD-Italy, cubre fotos simples, y la figurita parece retocada.
