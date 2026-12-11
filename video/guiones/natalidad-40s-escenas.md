# Escenas: ¿Cuántos chicos nacen por año? (40 segundos, con la voz del autor)

**Estado:** aprobada por el autor el 11 de diciembre de 2026 ("Sí, a 40 segundos") y programada en `src/videos/natalidad40/` (composición `Natalidad40`).
**Voz:** la grabación del autor (`public/voz/natalidad-40s.m4a`, 42,7 segundos, fuera de git) y el momento de cada palabra en `src/datos/natalidad-40s-palabras.json` (`node scripts/transcribir-voz.mjs`).
**Datos:** `src/datos/natalidad.json` (`node scripts/preparar-natalidad.mjs`), de la ficha "¿Cuántos chicos nacen por año?" y de la natalidad por provincia de Cruces.
**Formato:** vertical 1080x1920, 30 cuadros por segundo, a 12 poses por segundo. Voz y efectos cortos, sin música.
**Boceto de las escenas 3 y 4:** `out/boceto-natalidad-40s.png` (composición `BocetoNatalidad40`).

## El estilo

El de `../estilo/07-datina.md`, "Video con voz, estilo Vox": papel cuadriculado, papel rasgado, titular en serif cursiva con la palabra clave resaltada en sol, rótulos condensados, cifras y fuente a máquina, sin fotos. La fuente va siempre abajo y la firma de Datina arriba a la derecha, las dos dentro de la zona segura de las redes (`src/estilo/zonas.tsx`; desde el 11 de diciembre de 2026 todo lo importante de cada escena queda adentro, y en la franja de abajo, que tapa la app, van un lápiz y un clip).

Color: celeste para la Argentina, sol para resaltar y, en la escena 6, **violeta para la OCDE**, que es el único uso de violeta que permite el sitio.

## Lo que dijo el autor

Lo grabado se aparta un poco del texto, sin cambiar ninguna cifra. En pantalla va siempre la redacción y la cifra exacta del sitio:

- "Eso representa una baja de 46,8%" (texto: "Es una baja").
- "si los consideramos a todos, la baja de esos años fue en un 15,7%".
- "casi el 70%": en pantalla, 69,9%.

## Las escenas

Cada escena entra con la palabra marcada en **negrita**. Los segundos son los de la grabación y son aproximados: el código busca cada palabra por su texto y, si no la encuentra, frena.

| # | Voz | Entra con | Qué se ve |
|---|---|---|---|
| 1 | "¿Cuántos chicos nacen por año?" (0 a 2,9 s) | **¿Cuántos**, **año** | Papel vacío. La pregunta se escribe en serif cursiva y en **año** el marcador sol pasa por debajo de "por año" |
| 2 | "En la Argentina, cada vez menos." (3,5 a 4,7 s) | **menos** | Una tira de papel rasgado cae inclinada con "CADA VEZ MENOS" en letra condensada |
| 3 | "En 2014 se registraron 777.000 nacimientos, en 2024 413.000." (5,5 a 10,1 s) | **2014**, **777**, **2024**, **413** | Es el boceto. En **2014**, el rótulo "2014: 777.012" a máquina. En **777**, las 78 figuras caen de a filas (cada una, 10.000 nacimientos), en celeste. En **2024**, su rótulo. En **413**, 37 figuras pierden el color y quedan como contorno punteado: quedan 41 llenas |
| 4 | "Eso representa una baja de 46,8% en 10 años." (11,8 a 14,8 s) | **46,8%** | El sello "−46,8%" en sol cae sobre las figuras vacías, y el titular "En 10 años, los nacimientos bajaron 46,8%" se escribe arriba |
| 5 | "Contando cada mil habitantes, la natalidad bajó en las 24 jurisdicciones, donde más cayó fue en Tierra del Fuego, un 66,3% menos." (15,3 a 24,3 s) | **habitantes**, **24**, **Tierra**, **66,3%** | Corte al mapa de las 24 jurisdicciones recortado en papel. En **habitantes**, el rótulo "nacidos vivos cada 1.000 habitantes". En **24**, las 24 se oscurecen de a una muy rápido (todas bajaron). En **Tierra**, Tierra del Fuego se levanta del papel en sol. En **66,3%**, una tarjeta a máquina: "Tierra del Fuego: 20,5 en 2014 y 6,9 en 2024, nacidos vivos cada 1.000 habitantes" y el sello "−66,3%" |
| 6 | "En los 38 países de la OCDE, si los consideramos a todos, la baja de esos años fue en un 15,7%." (25,2 a 31,1 s) | **En**, **OCDE**, **15,7%** | Corte a papel limpio. Al empezar la frase se dibuja la línea celeste de la Argentina, de 2014 a 2024 (índice 2014 = 100), que termina en "−46,8%". En **OCDE**, la línea violeta de los 38 países, que baja mucho menos. En **15,7%**, su sello "−15,7%". La fuente cambia: "DEIS e índice de la OCDE con datos del Banco Mundial" |
| 7 | "Y los nacimientos de madres menores de 20 años bajaron todavía más, casi el 70% desde 2013." (32,4 a 38,5 s) | **madres**, **70%**, **2013** | Vuelven las figuras, ahora de madres menores de 20 años: 12 en 2013 (117.386). En **70%**, 8 pierden el color y quedan 3 y media (35.292 en 2024), y cae el sello "−69,9%". En **2013**, el rótulo "2013: 117.386 · 2024: 35.292" |
| 8 | "Datina, las 24 Argentinas en números." (39,7 a 41,9 s) | **Datina** | El cierre con el sol que ya existe (`CierreSol`) |

## Duración

La voz dura 42,7 segundos. El cierre con el sol dura 5 segundos y empieza en "Datina", así que el video termina en unos 44,7 segundos. Para llegar a 40 se puede acortar el cierre a 3 segundos (el sol se cierra más rápido) y recortar las pausas de más de medio segundo entre frases.

## Sonido

Cuatro efectos, cortos y bajitos, fabricados con ffmpeg por `scripts/sintetizar-efectos.mjs` (sin archivos de terceros ni licencias):

- papel que cae (tiras, mapa, tarjetas),
- máquina de escribir (rótulos y cifras),
- sello (los porcentajes),
- un trazo de lápiz (las líneas de la escena 6).

## Controles que lleva el código

- Las cifras en pantalla salen de `natalidad.json`. Si el último año de los datos no es el de la grabación (2024), el video no se arma: la voz diría un dato viejo.
- Cada momento se busca por la palabra ("2014", "OCDE", "Tierra"), no por el segundo. Si Whisper no la encuentra, frena.
- Las figuras se cuentan con los datos (cada una, 10.000 nacimientos, redondeado). El sello dice la baja exacta del sitio, no la de las figuras.

## Para aprobar

- El estilo del boceto (figuras llenas y vacías, sello en sol).
- Las figuras de chicos para las madres menores de 20 años de la escena 7, o un dibujo distinto para que no se confundan con las de la escena 3.
- El final: 44,7 segundos con el cierre entero, o recortar a unos 40.
