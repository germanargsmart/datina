# El reel de Luciana Aymar: estado

21 de diciembre de 2026. Segunda versión, con el guion aprobado por el autor, con voz y sin publicar. Composición `AymarReel` (52,8 s, carpeta Futbol en el estudio). Lo que pidió el autor: la portada es la pregunta sola y Aymar no aparece hasta "otra dueña", una sola pregunta al final ("¿Y para vos, quién es?", desde el 21/12/2026 a la tarde), y más datos suyos (los 14 títulos en una repisa, partidos y goles, la edad del último premio y la despedida). El mismo día el autor sacó "Entonces: la mejor de todos es Luciana Aymar", con su escena: el video no dice quién es el mejor. La música es la del reel de Messi, "Tango de Manzana", hasta que el autor elija otra.

- Guion y datos: `node scripts/guion-voz-aymar.mjs --video`. Lee `datos/deportes/deportistas_candidatas.csv` (copia de `datos/manual/deportistas_candidatas.csv` del sitio, PR #231), `datos/deportes/externos.csv` y `datos/futbol/externos.csv`, y escribe `guiones/aymar-voz.md`, `src/datos/aymar.json`, `aymar-voz.json` y los tiempos de borrador.
- Fotos: `scripts/preparar-fotos-aymar.py`, con los originales de Wikimedia Commons en una carpeta aparte (unos 35 MB, no se suben). Origen y licencia de cada una en `src/estilo/licencias.ts`.
- Exportar: `node scripts/exportar-aymar.mjs` y después `node scripts/masterizar.mjs out/aymar-reel/aymar.mp4`.
- Descripción y créditos: `guiones/aymar-descripcion.md`.

## Falta

- Que el autor apruebe el video con la voz, y su sí para publicarlo.

## La voz

Una toma con la voz grave (21/12/2026, 786 caracteres, 48,6 s con las pausas, con el sí del autor): `node scripts/voz-elevenlabs.mjs aymar grave --velocidad 1.12 --estabilidad 0.3`, `node scripts/editar-voz.mjs aymar-40s-grave` y `python scripts/pausar-voz.py aymar grave`. Transcripta con Whisper, dice el guion. `exportar-aymar.mjs` arma con `entrada.tsx`, este reel solo, para que no lo frene otro video a medio hacer.

## Sin imagen libre

- No hay video libre de Aymar. Las fotos de la final de 2010 `gira`, `festejo`, `trofeo` y `saludo` quedaron de versiones anteriores y no se usan.
- No hay foto libre de la despedida de 2014 ni de Jamie Dwyer: van con dibujo y texto. La foto de la escena de los 36 años es de 2010 y lo dice.
- Carlos Espínola va solo por su nombre: no se buscó su foto.
- Fangio: recortado de una foto del Archivo General de la Nación con Oscar Gálvez (PD-AR-Photo, hacia 1950). La figurita de Panini de 1975 que estaba en Commons se descartó: su etiqueta, PD-Italy, cubre fotos simples, y la figurita parece retocada.
