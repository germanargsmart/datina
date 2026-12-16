# El cierre nuevo del reel de sueldos

22 de diciembre de 2026. El reel "Mismo país, casi el triple de sueldo" (programado en Buffer para el 24 de diciembre a las 21, en Instagram y X) se armó en otro lado y su proyecto no está en esta computadora. Para ponerle el cierre de todos los videos nuevos se trabaja sobre el video terminado.

- `entrada.tsx` dibuja solo el cierre (`CierreSitio`), con fondo transparente. `montaje.json` tiene el cuadro del corte (1940, 64,7 s).
- `node scripts/cierre-sueldos.mjs` y después `python scripts/cierre-sueldos.py`, desde `video/`, con el video programado en `out/sueldos-cierre/programado.mp4`. Sale `out/sueldos-cierre/sueldos-cierre-nuevo.mp4` (72,9 s).
- La voz es la frase del reel de la región, ya grabada, con la misma voz grave: no se grabó nada nuevo.
- Se quitó "Buscala en datina.com.ar" (la frase nueva ya dice la dirección). El cartel "¿Cuánto se gana en tu provincia?" parpadeaba tres veces: la versión nueva no tiene parpadeos.
- En Buffer desde el 22 de diciembre, con el sí del autor.
- `python scripts/recorte-sueldos.py` arma otra versión sin "¿Se gana más que antes?" (`sueldos-sin-antes.mp4`, 59,1 s), porque el sitio no muestra 1996 ni 2013. Falta el sí del autor: no está en Buffer.
- Pendiente antes de publicar: el video dice septiembre de 2026 y el sitio, el 22 de diciembre, muestra mayo de 2026.
