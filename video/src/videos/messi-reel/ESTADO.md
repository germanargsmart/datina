# El reel de Messi: estado

20 de diciembre de 2026. Con voz desde esa noche, sin publicar. Ese día el autor pidió afirmar cada récord ("¿Qué lo hace a Messi el mejor de la historia?"): salió el giro del equipo y entraron los Balones de Oro. Después pidió los goles y las asistencias de toda la carrera: entraron dos escenas, la carrera contra Cristiano Ronaldo y los 91 goles de 2012. Composición `MessiReel` (unos 78 s, carpeta Futbol en el estudio).

- Guion y datos: `node scripts/guion-voz-messi-microdata.mjs`. Escribe el guion, los datos que lee el video y los tiempos de borrador.
- Fotos: `scripts/preparar-fotos-messi.py`, con los originales de Wikimedia Commons en una carpeta aparte. Origen y licencia de cada una en `src/estilo/licencias.ts`.
- Banderas: `public/banderas/`, las mismas del sitio (MIT, HatScripts).
- Voz: grave, una toma del 20 de diciembre de 2026 (1.124 caracteres): `node scripts/voz-elevenlabs.mjs messi-microdata grave --velocidad 1.12 --estabilidad 0.3`, `node scripts/editar-voz.mjs messi-microdata-40s-grave` y `python scripts/pausar-voz.py messi-microdata grave` (solo este último si cambian las pausas: no gasta créditos). Whisper entiende todo menos "Mbappé", que oye como "en vape": lo tiene que oír el autor.
- Título: el 21 de diciembre de 2026 el autor pidió que diga "el mejor futbolista de la historia". La palabra sale de la frase siguiente de la misma toma, sin gastar créditos: `python scripts/injertar-messi.py`, que va antes de `editar-voz.mjs`. Por eso "futbolista" se oye en dos frases seguidas. Si se graba otra toma, la segunda pasa a "ningún otro juntó tantos", sobran `injertar-messi.py` y los archivos `-original`, y sale la excepción de `guion-voz-messi-microdata.mjs`.
- Música: `upbeatForever`, elegida por el autor el 21 de diciembre de 2026 entre tres.
- Exportar: `node scripts/exportar-messi.mjs` (con nombres de músicas, un video por cada una) y después `node scripts/masterizar.mjs out/messi-reel/<archivo>.mp4`.
- Descripción y créditos: `guiones/messi-microdata-descripcion.md`.

## Falta

- Revisar el día de publicar los títulos de Messi y los de Marquinhos (43 a 45 según la fuente). Los dos siguen jugando.

## Sin imagen libre

- Messi en el PSG: se usa el escudo del club. Barcelona, Inter Miami y la Selección van con las camisetas de las fotos.
- Messi en el Mundial de 2006: va la camiseta de ese año.
- La copa del Mundo: las copas de la línea de tiempo son una silueta con textura de oro.
