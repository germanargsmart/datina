# Reel del petróleo (PetroleoReel)

Hecho el 17 de diciembre de 2026 por pedido del autor: el video del petróleo en el formato de los reels cortos (35 a 40 s), con título grande en pregunta de gancho, sin la imagen satelital y con el barco yendo de la Argentina a donde va lo exportado. Los tres videos anteriores del petróleo no se tocaron.

## Qué es

- Una sola tesis: quién compra el crudo que se exporta. 38,8 s con la voz grabada, 1080x1920.
- Portada: una gota de petróleo cae hacia la pantalla, revienta (un filtro funde las salpicaduras como un líquido y les pone brillo en los bordes) y la cubre de negro, y de ahí sale la pregunta en claro: "¿Quién compra el petróleo argentino?" (la eligió el autor). A los 2,1 s el petróleo escurre dejando hilos y queda la pregunta en tinta sobre el papel, con el petrolero en collage sobre un mar de papel. Es el único tramo con fondo oscuro. La gota va con el cuadro real, no en poses.
- Un solo gráfico (cuarta versión, pedido del autor del 17 de diciembre de 2026: "unificar todo en un gráfico", porque tres gráficos eran "demasiada información fragmentada"). Va de 2004 a 2026, no se va de pantalla y cambia con la voz en tres momentos: (a) por año, lo exportado en combustibles y energía hacia arriba y lo importado hacia abajo (INDEC), con una franja en 2011 a 2023, cuando se importó más, (b) encima, la línea de la producción de petróleo (Secretaría de Energía), que no comparte eje y lleva sus dos cifras, (c) dentro de lo exportado se pinta la parte del crudo desde 2015 y entra la barra rayada de 2026, solo crudo y solo enero a octubre, con 7.834 millones arriba. El programa del guion controla que el crudo de cada año entre en lo exportado.
- El mapa: primero muy de cerca, Neuquén hecho de la foto de las bardas de Añelo (la misma técnica del video de las preguntas), con su parte de lo exportado en combustibles y energía. La cámara va a Bahía Blanca, sigue al barco hasta Houston mientras corren los kilómetros (la voz ya no los dice), y al llegar aparece Estados Unidos con su parte de los dólares de 2025. Después Chile, pintado en azul y "por tierra", sin flecha, y "9 de cada 10 dólares" con diez monedas. El 17 de diciembre de 2026 el autor pidió sacar la flecha a Chile y la línea de Neuquén a Bahía Blanca: no volver a ponerlas.
- Cierre: "Con estos datos, ¿pensás que somos un país petrolero?" (la escribió el autor el 17 de diciembre de 2026), "Te leemos" y el sol.

## Archivos

- `ReelBarco.tsx`: el video. Usa el sistema de los reels del PBI (`../pbi-reels/sistema.tsx`) sin cambiarlo y el barco de `../petroleo-viaje/collage.tsx`.
- `datos.ts`: las cifras, desde `src/datos/petroleo-viaje.json`, `src/datos/petroleo-reel.json` y la forma de Neuquén de `src/datos/provincias.json`.
- `scripts/guion-voz-petroleo-reel.mjs`: escribe el guion (`guiones/petroleo-reel-voz.md`), controla que cada frase diga lo que dan los datos y la variedad de palabras, y deja tiempos de borrador. Lee de `datos/crudo/` (sin cambiarlo) lo que va del año en curso y de `sitio/datos/exportaciones_provincias.csv` lo de Neuquén.
- `scripts/exportar-petroleo-reel.mjs`: exporta el borrador y la portada con las tres preguntas pensadas a `out/petroleo-reel/`. Tarda unos 3 minutos.

## Qué falta


- **La voz no está grabada.** El video corre con tiempos de borrador. Grabar gasta crédito de ElevenLabs: solo con el sí del autor. Con la voz, cambiar `VOZ` en `ReelBarco.tsx`.
- Música: por ahora "Evil Plan", la del reel del PBI.
- Decidir si el reparto de compradores sigue con 2025 o pasa a lo que va de 2026 (ver abajo).

## Límites de los datos

- El saldo de 2004 a 2025 es de todos los combustibles y la energía (gas, gasoil, GNL, electricidad), en dólares, no solo del petróleo: por eso la voz y la pantalla dicen "combustibles". La producción está en barriles por día y empieza en 2006. Lo exportado solo en crudo empieza en 2015. Son tres tablas con tres comienzos distintos.

- No hay crudo por subrubro antes de 2015: la tabla de la API del INDEC empieza ahí. Ir más atrás pide otra descarga, con aprobación del autor.
- 2026 son diez meses (enero a octubre) y es provisorio. El sitio publica años completos, así que esa cifra no está en Rutas comerciales: el guion la lee de la tabla descargada y controla que cubra los mismos meses que la tabla mensual. Cuando el año cierre, el guion frena y pide rehacerlo.
- Quién compró, el viaje y "9 de cada 10" son de 2025. En lo que va de 2026 el reparto es otro: Estados Unidos 36,6%, Chile 24,9%, y aparecen Tailandia (9,5%), China (5,3%) y Australia (5,2%). Entre los dos primeros serían 6 de cada 10.
- Neuquén: 55,5% es su parte de todo lo exportado en combustibles y energía en 2025 (crudo, gas y derivados), por provincia de origen (INDEC, dato provisorio). No es la parte del crudo solo. La línea a Bahía Blanca es ilustrativa, no el trazado de un oleoducto, y en pantalla lo dice.
- La salida por Bahía Blanca y el recorrido por mar son la estimación de Rutas comerciales (firmeza "prensa"). En pantalla dice "recorrido estimado".
- Lo de Chile figura "por tierra" por el paso Cristo Redentor en la tabla de Rutas comerciales.
- Son dólares de cada año, no barriles. La foto del barco es el Standard Arrow, de 1916-1917 (dominio público): es una ilustración, no un barco de hoy.

## La voz

- VOZ VIGENTE (17 de diciembre de 2026): "Datina - voz grave", la voz diseñada en ElevenLabs que eligió el autor ("dejá la voz original que te compartí"). Era una vista previa (s9GtCYvVNi3u3UZ3vYVh) y se guardó en su biblioteca con ese nombre. En voz-elevenlabs.mjs es `grave`. Tercera toma: eleven_v4, 1,12, estabilidad 0,3, 609 caracteres, 30,5 s grabados y 34,6 s con las pausas. El reel dura 38,8 s. Archivos: public/voz/petroleo-reel-40s-grave-*. pausar-voz.py ahora recibe la voz como segunda palabra (`python scripts/pausar-voz.py petroleo-reel grave`). Lo de Claudio que sigue abajo quedó como historia.

- Voz más grave (17 de diciembre de 2026): el autor mandó un audio de la prueba de natalidad con la voz más grave (131 Hz de tono mediano, contra 180 de Claudio) y pidió ir "por acá", con "unos años menos". La segunda toma se bajó 4 semitonos con ffmpeg (rubberband, dos pasos de 2: uno con formantes y otro sin), sin grabar de nuevo: queda en 143 Hz, con la misma duración y los mismos tiempos. La toma sin bajar: public/voz/petroleo-reel-40s-claudio-toma2-final.wav. No se sabe con qué se hizo el audio de referencia.

- Segunda toma, con el guion del gráfico único y el sí del autor ("si, grabá", 17 de diciembre de 2026): Claudio Antoci, eleven_v4, 1,12, estabilidad 0,3, 609 caracteres, 33,5 s grabados y 36,3 s con las pausas. El reel dura 40,5 s. Exportado en out/petroleo-reel/petroleo-reel-con-voz.mp4 (-14,2 LUFS). La primera toma, del texto anterior, quedó en public/voz/petroleo-reel-40s-claudio-toma1-final.wav. Lo que sigue en esta sección es de la primera toma.

- Con el sí del autor ("ponele la voz ahora, super enfática, con cadencias"): Claudio Antoci, eleven_v4, velocidad 1,12, estabilidad 0,3 (más baja que el 0,5 de siempre, para que sea más expresiva), 583 caracteres, una sola toma. 30,8 s grabados y 34,0 s con las pausas del guion. Falta que el autor la escuche.
- Después de grabar se alargaron cuatro pausas con pausar-voz.py, sin regrabar, para que la gota, las barras, el viaje del barco y las monedas se vean el tiempo que piden los controles: 1,9 s después de la pregunta, 0,4 s después del monto, 0,95 s después de "Estados Unidos." y 0,8 s después de las monedas.
- Exportado con voz, música y efectos: out/petroleo-reel/petroleo-reel-con-voz.mp4 (subido a unos -14 LUFS). La voz sola: out/petroleo-reel/voz-sola.mp3.

## Notas de antes de grabar

- La voz dice "combustible" y no da el año de lo de Neuquén: la pantalla lo completa (combustibles y energía, 2025, INDEC).
- Las portadas de `out/petroleo-reel/`: `portada-quien.png` es la clara con el barco, las otras dos son la versión sobre el petróleo.
