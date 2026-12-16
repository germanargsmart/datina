# ¿Cuánto tardaría la Argentina en duplicar lo que produce?

**El sol, con otro guion (25 de diciembre de 2026).** El autor eligió el aspecto de la D ("sin dudas el mejor es el segundo") y la narración de la A. Pidió decir qué es el PBI, qué implica duplicarlo ("se traduce en riqueza? mejora de nivel de vida?") y que los soles arranquen más chicos y crezcan. Guion nuevo: `node scripts/guion-voz-pbi-sol.mjs`, probado con lectores sin contexto, **sin aprobar ni grabar**. Escenas nuevas en `src/videos/pbi-sol/` (`node scripts/reel-sol.mjs sol ...`), con tiempos de borrador y sin voz. La superficie del sol pasa a ser cuánto creció cada país desde 1975 (un punto al arrancar, el aro lleno con el doble), no el nivel. No usar "un tercio del camino": hace calcular 150 años en lugar de 119, porque el crecimiento es compuesto.
Borrador sin voz enviado el 25 de diciembre: `out/pbi-sol/pbi-sol-borrador-sin-voz.mp4` (46,2 s, 540 x 960). La voz dice "69 años más" y ya no dice 119 ni "un tercio": con esas cifras los lectores se confundían. Falta su sí al guion para grabar.

**Guion aprobado y voz grabada el 25 de diciembre** ("dale, grabá la voz y armá el video"). El orden lo pidió: la Argentina lleva 50 años, después Chile, Uruguay y Colombia, por qué importa, los ritmos (3% y 0,6%) y los 69 años. La definición del PBI va solo escrita: dicha, los lectores dejaban de mirar. Final: `out/pbi-sol/pbi-sol-master.mp4`, unos 50 s, voz `pbi-sol-40s-grave-final.wav`. Sin publicar. Falta que lo vea y que escuche "encontralos". En la descripción va el crédito de Michelle Maria (CC BY 3.0).

**La carrera (24 de diciembre de 2026).** El autor: "dale, grabá la voz con la carrera y rehacé los dos videos". Carpeta nueva `src/videos/pbi-carrera/` (`node scripts/reel-carrera.mjs franjas|sol ...`), guion `scripts/guion-voz-pbi-duplicar-carrera.mjs`, videos en `out/pbi-carrera/`. Una sola cuenta desde 1975: Chile 20 años, Uruguay 35, Colombia 38, la Argentina 119 en total (50 que pasaron y 69 más, 2094). Antes de grabar la leyeron cinco lectores sin contexto y se aclararon frases. La descripción sale de `guiones/pbi-duplicar-carrera-voz.md`, con el crédito de Michelle Maria en la D. **Los videos de `out/pbi-duplicar/` no se publican.** Con 1973 o 1974 como partida, Chile da 24 o 23 años: el orden no cambia.

Los dos: 37,8 s, 1134 cuadros, −13,9 LUFS, pico de −2,5 dB, sin cuadros en negro. Enviados al autor el 24 de diciembre, **sin aprobar ni publicar**. Falta que alguien escuche la voz, sobre todo "encontralos" en el cierre (cerca del segundo 31): Whisper escribió "encontraros" y "encontrarlos", y no se pudo comparar con la grabación anterior.

**El guion, en revisión (24 de diciembre de 2026).** Después de ver los dos videos, el autor: "no me gusta que diga después cómo se mide", "tampoco queda claro lo de a su ritmo tarda o tardaría [...] o tardo, el guión es medio pelo". La causa: mezclaba el promedio (Chile, 24 años) con el año en que duplicó (1995, que son 20 desde 1975). Se le propusieron dos guiones con una sola cuenta, todo desde 1975: Chile 20 años, Uruguay 35, Colombia 38, y la Argentina 119 en total, hasta 2094 (no 2144, que es duplicar lo de hoy). Falta que elija: no publicar los dos videos ni grabar antes.

**Rechazada el 23 de diciembre de 2026, a la noche:** "no me gustó para nada lo de los autos, no sé, pensemos tres o cuatro opciones y revisemos todo, no es atractivo para nada". La cuarta versión, más abajo, no se publica.

**Quinta versión, dos reels** (24 de diciembre de 2026). De los cuatro caminos en cuadros fijos eligió dos: "arma la a y la d, pero la a con el naranja que usamos en el video de exportaciones y socios comerciales". **Sin publicar: falta que los vea.**

| | A. Años a escala | D. El sol y el aro |
|---|---|---|
| Escenas | `ReelFranjas.tsx` | `ReelSol.tsx` |
| La forma es el dato | El alto de cada hoja de papel son los años que tarda cada país | La superficie del sol es lo que produce cada país, por habitante. El aro, el doble |
| Color | `#e8642c`, el de la portada de `comercio-afiches/ReelQuien.tsx`, para la Argentina y la portada | Un solo horizonte: tarde, noche y amanecer |
| Fotos | Ninguna | `buenos-aires-horizonte` (Michelle Maria, CC BY 3.0: **va en los créditos de la descripción**) |
| Video (fuera de git) | `out/pbi-duplicar/pbi-duplicar-franjas-master.mp4` | `out/pbi-duplicar/pbi-duplicar-sol-master.mp4` |

- `comun.tsx`: los datos, los momentos de la voz, el montaje y los controles. `index-dos.tsx`: el registro, aparte de `Root.tsx`.
- `node scripts/reel-duplicar-dos.mjs franjas|sol portada|cuadros|video|sonido`. El horizonte se prepara con `python scripts/preparar-horizonte-duplicar.py public/duplicar`.
- En la D, "A su propio ritmo" crece con el ritmo promedio de cada país (llega al aro en 24, 35 y 39 años) y "Los tres ya lo lograron" es un gráfico de líneas con la serie año por año (1995, 2010 y 2013).
- **La voz es la aprobada, con las mismas palabras y otro orden:** "Se mide con el PBI..." va después de "La Argentina, todavía no" (el autor, 24 de diciembre: "correlo en los dos"). Los países entran en el segundo 9,7 y no en el 14,5. Se arma sin créditos con `python scripts/reordenar-voz-duplicar.py` y `python scripts/pausar-voz.py pbi-duplicar-orden grave`. La voz anterior no se tocó, y la A con el orden anterior está en `out/pbi-duplicar/version-orden-anterior/`.
- **Los soles, más grandes** (el autor, el mismo día: "jugá un poco con la dimensiones de los países que tienen forma de sol, a ver si se nota mejor visualmente"): llevan el país escrito adentro y siguen creciendo después de tocar el aro. La superficie sigue siendo el dato. Esa versión, con cuatro soles en las dos escenas, está en `out/pbi-duplicar/version-cuatro-soles/`.
- **Un gráfico de líneas** (después de ver esos cuadros: "son demasiados soles, probá con una parte hacerlo tipo grafico de lineas con los soles en movimiento y dejando una estela de línea con los páises"): es "Los tres ya lo lograron", con la serie de cada año. El PBI por persona pasó de 24 soles a uno solo, cortado en porciones.
- **Los dos videos:** 46,9 s, 1080 x 1920, 1407 cuadros, −13,9 LUFS, pico de −2,5 dB. La portada es el cuadro 0, y suelta está en `pbi-duplicar-franjas-portada.png` y `pbi-duplicar-sol-portada.png`.
- **Las uniones de la voz** (cerca de 9,7, 24,3 y 29,5 s) caen en silencio y Whisper entiende todas las palabras, pero falta que alguien las escuche.
- **La descripción** sale del orden nuevo, `src/datos/pbi-duplicar-orden-voz.json`: `guiones/pbi-duplicar-voz.md` sigue con el anterior.
- **Posible ajuste en la A:** cerca del segundo 24,4 hay medio segundo con solo "Se mide con el", hasta que entra la hoja con "PBI".
- El cierre sigue siendo solo el sol y el logo. La música, Don Juan.
- Los caminos que no eligió (el tronco y la carrera hacia el doble) están en `propuestas.tsx`.

## La cuarta versión

23 de diciembre de 2026. **Sin publicar.** El autor aprobó Colombia, sus frases y las dos fotos nuevas ("dale, grabá las frases, bajá las fotos y armá el video"). Falta que vea el video y diga cuándo sale.

## Cómo se llegó

1. **Casa de ladrillos** (22 de diciembre): rechazada, con la pregunta "¿Qué edad tendrías vos en 2144?". Después rechazó unos frascos de masa y una ruta ("muy ia slop"): **nada de objetos dibujados por código, solo fotos de verdad**.
2. **El Fitito, con Paraguay y Chile** (23 de diciembre): "me encantó el guión, hay un abuso del fiat600". Las fotos de Buenos Aires le parecieron "muy horrendas", salvo la de las luces de la avenida Rivadavia. Quedó en `out/pbi-duplicar/version-fitito/` (fuera de git).
3. **Cuatro países, con Brasil y su Fusca** (23 de diciembre): "sacá la parte del final [...] que está escrito en la portada final en negro, queda horrible", otras fotos en lugar de las luces borrosas, Recoleta "para nada", la iglesia de Salta "pegada como rookie" y "brasil no me sirve porque no dobló, queda raro". Quedó en `out/pbi-duplicar/version-brasil/` (fuera de git).
4. **Esta:** Colombia en lugar de Brasil, un campo de Santa Fe para los 119 años, la iglesia San Francisco en capas (el número sube desde atrás de la torre) y la pregunta en una ruta de Entre Ríos. El cierre es solo el sol y el logo: la frase la dice la voz. Ese cierre vale para este reel, `pbi-reels/cierre-sitio.tsx` no se tocó.

**No publicar las tres primeras.**

En Sudamérica, con esta serie y estos años, duplicaron solo Chile (24 años, en 1995), Paraguay (33, en 2010), Uruguay (35, en 2010) y Colombia (39, en 2013).

## La idea

En la carrera (escena 5), cada auto llega a "El doble" en los años que tarda su país, a su propio ritmo. En la comparación (6 y 7), un auto es lo que producía cada país, por habitante, en 1975, y la pantalla lo dice.

Los autos son los modelos. Solo el de Colombia y los de la Argentina están fotografiados en su país:

| País | Auto de la foto | Por qué |
|---|---|---|
| Chile | Citroën 3CV | De la familia del 2CV. La Citroneta, su versión chilena, se armaba en Arica. No escribir "Citroneta": la de la foto es argentina |
| Uruguay | Citroën Méhari | Lo armaba Nordex, de 1970 a 1982, con carrocería uruguaya ([Citroënet](https://citroenet.org.uk/foreign/latin-america/uruguay/uruguay.html), Wikipedia, Autoblog Uruguay). El de la foto está en España |
| Colombia | Renault 4 | Lo armaba Sofasa en Envigado, de 1970 a comienzos de los 90 ([Portafolio](https://www.portafolio.co/tendencias/el-renault-4-cumple-seis-decadas-de-produccion-548894)). El de la foto está en Medellín |
| Argentina | Fiat 600 | Fabricado de 1960 a 1982 en Caseros y El Palomar, casi 300.000. Marca y diseño italianos: no escribir "100% argentino" |

## Qué hay

| Archivo | Qué es |
|---|---|
| `scripts/guion-voz-pbi-duplicar.mjs` | El guion y las cuentas. Escribe `guiones/pbi-duplicar-voz.md` y `src/datos/pbi-duplicar*.json` |
| `scripts/preparar-fitito.py`, `preparar-autos-duplicar.py`, `preparar-fotos-duplicar.py`, `preparar-iglesia-duplicar.py` | Los autos recortados y las fotos al tamaño en que se ven (`public/duplicar/`) |
| `scripts/empalmar-cierre-duplicar.py`, `empalmar-paises-duplicar.py` | Las dos uniones de la voz |
| `ReelDuplicar.tsx`, `voz.ts` | Las escenas y los tiempos |
| `scripts/reel-pbi-duplicar.mjs` | `portada`, `cuadros`, `video` y `sonido` |

`npm run inspeccionar` lee `Root.tsx`, que no se tocó: la inspección es `cuadros`, con y sin `--con-guias`. Un tramo se reemplaza con `video --desde --hasta --mudo`. Si un rótulo se ve entero menos de 1,2 s, el armado frena y dice cuál.

## La voz

Grave, velocidad 1,12, estabilidad 0,3, en tres partes unidas, todas con la misma voz:

- **Las frases de los países** ("A su propio ritmo..." a "...todavía no."): grabadas aparte el 23 de diciembre de 2026 con Colombia, 225 caracteres.
- **El cierre** ("Estos y otros datos..."): de la primera grabación.
- **Ojo:** `src/datos/pbi-duplicar-paises-voz.json` se armó a mano con esas tres frases. No lo escribe el programa del guion: si cambian, rehacerlo antes de grabar.
- **El resto:** la segunda grabación, que le gustó al autor.

El volumen es parejo en las uniones (0,1 dB de diferencia en las frases de los países) y Whisper entiende todas las cifras, también las de Colombia, pero **nadie escuchó las uniones**: están cerca de los 14,5, los 29,4 y los 38,9 segundos.

Para rearmarla sin gastar créditos: `empalmar-paises-duplicar.py out/pbi-duplicar/version-fitito/voz` y `pausar-voz.py pbi-duplicar grave`. Necesita esa carpeta, que no está en git. Cambiar una pausa: se cambia en el guion, se corre y después `pausar-voz.py`.

Música: Don Juan, tango (dominio público).

## El video

`out/pbi-duplicar/version-autos/pbi-duplicar-master.mp4` (fuera de git): 46,7 s, 1080 x 1920, −14,0 LUFS, pico de −2,5 dB, 1400 cuadros en un solo render (`video --paralelo 3`). La portada es el cuadro 0, y suelta está en `pbi-duplicar-portada.png`. Mirado en el video exportado: todas las escenas, los países cada 0,4 s, la salida de los autos y el sol del cierre cada 0,1 s (`hoja-video.png`), y ningún cuadro suelto roto.

## Fotos y créditos

Van en la descripción, nunca en el video. Todas de Wikimedia Commons, recortadas. Se bajaron con permiso del autor el 23 de diciembre de 2026.

| Foto | Autoría | Licencia | Archivo en Commons |
|---|---|---|---|
| Tractor arando en Las Colonias, Santa Fe (119 años) | OSangao | CC BY 4.0 | Arado y pájaros.jpg |
| El Congreso al atardecer (2144) | Carolfly photo | CC BY 4.0 | Anochece en el Congreso.jpg |
| Colectivo frente al Congreso (No es un pronóstico) | Beatrice Murch | CC BY 2.0 | Colectivo frente el Congreso, Buenos Aires.jpg |
| Citroën 3CV, espejado | Horacio Cambeiro | CC BY 4.0 | Citroën 3CV en Jardín América, Misiones, Argentina.jpg |
| Renault 4, sin la patente | JLaw45 | CC BY 2.0 | Renault 4, Colombia.jpg |

Sin crédito obligatorio: el Méhari (Chixoy, dominio público, "Citroën Méhari a Formentera.JPG", espejado), el Fitito (RoRo, CC0, "Trenque Lauquen - fitito (Fiat 600) celeste estacionado.JPG", con la patente tapada), la iglesia San Francisco de Salta (José María Pérez Nuñez, CC0, "48709278262 - Flickr - 'J' Jose Maria Perez Nuñez.jpg"), la ruta de Victoria, Entre Ríos (Diego Vitali, CC0, "Night traffic at BordeRío (Unsplash).jpg") y el satélite (NASA).

**Pendiente:** salvo el satélite, estas fotos no están anotadas en `src/estilo/licencias.ts`, que otra sesión tiene cambiado sin guardar.

## Comparación con otras cuentas

En `estilo/fuentes/informe-v11-pbi-otras-cuentas.md`.
