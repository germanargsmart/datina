# Reel de las pensiones por invalidez, versión afiches (22/12/2026)

- **Pedido del autor:** pasarlo al formato de hoy y sacar la última parte.
- **Qué salió:** los otros países (Uruguay, Chile, España y Gran Bretaña) y el repaso, que los nombraba. Salen todos para no dejar una comparación elegida.
- **Voz:** la misma, de Claudio, recortada sin gastar crédito (`scripts/guion-voz-pensiones-corto.mjs` y `scripts/recortar-voz.mjs pensiones-preguntas pensiones-corto`). Transcrita de nuevo: están todas las palabras del guion.
- **Imagen:** una carpeta de expediente es la unidad. 50.000 pensiones en la serie y 10.000 en las provincias, siempre dicho en pantalla. Ninguna figura de persona.
- **Cómo se arma:** `node scripts/reel-pensiones.mjs cuadros 1 5 9` o `node scripts/reel-pensiones.mjs video`, desde `video/`. Sale en `out/pensiones-reel/`.
- **Falta:** el cierre nuevo de los videos ("Estos y otros datos...") no está en esta voz. Cambiarlo pide otra toma, con el sí del autor.
- **Corregido en el código después del primer máster (22/12, 21:06), falta en el video:** "1.304" se veía entero 35 cuadros y la regla pide 36, "Después, bajaron" pasó a "Desde entonces, bajaron" y "en las 24" pasó a "en todas las provincias y en CABA", como dice la voz. Entra en el próximo render.
- **Nadie escuchó** el empalme de la voz ni la mezcla: solo se midieron (-14 LUFS, pico -2,3 dB) y se transcribieron.
- `npm run lint` falla por `src/videos/voto-reel/entrada.tsx`, de otra sesión. Esta carpeta está limpia.
