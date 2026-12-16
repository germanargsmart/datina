# ¿Cuántos ceros le sacó la Argentina a su moneda? (InflacionCeros)

Armado el 16 de diciembre de 2026 con la sexta toma y rehecho ese día con la séptima de la voz de Claudio Antoci (guion "desde 1983",
`scripts/guion-voz-inflacion-ceros.mjs`, `public/voz/inflacion-ceros-40s-claudio-final.wav`, 50 s con las pausas) en el
estilo 3, documental, que eligió el autor ese día: fondo oscuro, el Banco Central apagado atrás, billetes recortados en
color, cifras en el amarillo del sol y la lluvia de billetes de `Serio.tsx`.

## NO SE PUEDE PUBLICAR TODAVÍA

- Los billetes y la foto del edificio son las imágenes que pasó el autor (`public/local/`, `datos/billetes/`, fuera de
  git, sin licencia conocida). La foto del edificio es de un fotógrafo. Hay fotos libres en Commons sin bajar (ver
  BITACORA.md, punto 15): bajarlas pide el sí del autor.
- Falta mirar qué dice el BCRA sobre reproducir billetes.

## Cómo está armado

- `InflacionCeros.tsx`: cada momento atado a una palabra de la voz (`cue()`), los sonidos y la duración. Registrado en
  `src/Root.tsx` como `InflacionCeros`, con "Tango de Manzana". Todo a 24 poses por segundo (familia B, como la lluvia).
- Nueve escenas: la lluvia con el 13 y el 7, "$1 de hoy = 10.000.000" con los ceros de a uno, la fila de billetes del
  Obelisco a La Quiaca sobre el mapa (1.550 km calculados, 1.558 en línea recta, las dos cifras a la vista), las cuatro
  monedas con sus ceros (el peso argentino de 1983 va como ficha a máquina: no hay imagen), la grilla de los 82 años con
  los de 10% o más pintados (65), el 4.923,5% de 1989 con los australes, Perú, Uruguay y la Argentina en filas de años,
  "Entonces" con la lluvia y los 4.000 millones, y la pregunta para los comentarios sobre la pila quieta.
- La pregunta va arriba todo el video, palabra por palabra con la voz, con una sombra en las escenas con lluvia.
- Lo que lee la voz se compara con `datos/inflacion.json` (13 y 7, La Quiaca, los 4.000 millones, 29, 22 y las 2 veces,
  el último mes): si cambian, el video no arma. Cada rótulo se controla entero 1,2 s antes de su corte: por eso la fila
  llega 12 cuadros antes de "Quiaca" y el 4.923,5% entra con "llegó" y no con "hiperinflación".
- La lluvia es `Lluvia` de `Serio.tsx` (capas "fondo" y "frente"), la misma de `PruebaInflacionLluvia`.
- Fuentes cortas abajo, con su año. San Luis de 2007 a 2016 en las tres que usan el IPC de esos años.

## Exportado

- El 16/12/2026: `node scripts/exportar-inflacion.mjs` da `out/inflacion-ceros/inflacion-ceros.mp4` y
  `node scripts/masterizar.mjs` el `-master.mp4` (54,3 s, de -16,6 a -14 LUFS, pico -1,7 dB), y con ffmpeg
  (`-crf 28`) el `-celular.mp4` (7,6 MB). Nadie lo escuchó todavía: la mezcla se midió, no se oyó. La música ("Tango de
  Manzana") la eligió Claude y falta que el autor la confirme.
- Antes de exportar se corrigió lo que mostraron las hojas: los rótulos de las monedas dicen "desde" el año (el billete
  de 10.000 pesos es de hoy, no de 1992), sin australes sueltos debajo de "pesos argentinos de fines de 1983", textos
  más chicos para no pasar de x = 950, sin los billetes grandes de adelante en "Entonces" (cruzaban el texto) y una
  sombra debajo de la pregunta en las dos escenas con lluvia.

## Toma 7 (16/12/2026)

- Camila López Garciarena: "¿Qué se podía comprar con un peso en 1983?" y "no me cierra mucho eso de los billetes del
  obelisco a la Quiaca". El autor eligió "las dos juntas" y el colectivo, y aprobó grabar después de ver el guion.
- La fila se reemplazó por tres frases: "Pero uno de aquellos compraba lo que ahora cuesta 416" (IPC, diciembre de 1983
  a octubre de 2026, con San Luis), "Y todo el efectivo de entonces, hoy suma unos 6.600 pesos" (circulación monetaria
  al 31/12/1983, BCRA, Memoria Anual 1983, pág. 195: $a 66.137.545.105) y "No alcanza ni para 7 viajes en colectivo"
  (boleto mínimo de la Ciudad, $996,60 desde el 1/12/2026, solo en la prensa: se ajusta todos los meses, mirarlo antes de
  publicar. El video frena si el efectivo llega a pagar casi el séptimo boleto).
- En pantalla: la tarjeta "$a 1" contra "$416 de hoy" debajo del 10.000.000, y una escena nueva con "$a 66.138 millones"
  tachado, "hoy, unos $6.600", la pila de billetes que se achica y siete boletos, el último pagado en parte ("falta").
- Toma 7: 55,2 s grabados, 58,2 s con las pausas, -14,6 LUFS. Video: 62,4 s, master a -14 LUFS (pico -2,1 dB),
  celular de 8,3 MB. La toma 6 quedó en `public/voz/toma6-inflacion/` y `src/datos/toma6-inflacion/`, y su video en
  `out/inflacion-ceros/inflacion-ceros-toma6-*.mp4`.

## La montaña rusa (16/12/2026, a la tarde)

- Pedido del autor: "el gráfico de inflación debería ser un gráfico de línea que veas con magnitud la inflación más que
  unas cajas, quizás hasta puede verse como una montaña rusa roja, algo un poco más exagerado. Me faltan cosas más
  creativas acá, todavía no entiendo bien qué le falta, pero algo seguro para un hook".
- La grilla de 82 cajas se fue. Las escenas 5 y 6 comparten ahora un solo gráfico (`MontanaRusa`): la inflación de cada
  año en una línea roja (el rojo del gorro, `DATINA.rojo`, por pedido del autor) con pilares, en gris los años de menos
  de 10%, y un billete de 100 pesos montado en la punta. El eje es siempre lineal y arranca en cero. Lo que cambia es el
  techo, con sus marcas a la vista: 130% hasta 1974, sube a unos 757% cuando llega 1975, y 1989 y 1990 se van por arriba
  ("1989 y 1990: no entran"). Con "llegó la hiperinflación" el techo se aleja hasta 5.268% y todo lo anterior queda
  chato al pie del pico de 4.923,5%. La cuenta "65 de 82 años, con 10% o más" sube mientras pasa la línea.
- En el corte de la hiperinflación ya no suena el papel: el gráfico sigue y no hay corte a la vista.
- La voz no cambió (toma 7). Video: 62,4 s, master a -14 LUFS (pico -2,2 dB), celular de 8,2 MB. La versión con la
  grilla quedó en `out/inflacion-ceros/inflacion-ceros-toma7-grilla-*.mp4`.
- Comienzos de prueba, sin decidir: `InflacionCeros` acepta `apertura` ("lluvia", la del autor y la que sale sola,
  "ceros" y "rusa"). En "ceros" se ve "10.000.000.000.000 pesos moneda nacional de 1969" y los trece ceros se caen de a
  uno antes del "13". En "rusa", la línea roja recorre los años hasta irse por arriba mientras se escribe la pregunta.
  Clips de 7 s: `node scripts/exportar-inflacion.mjs --apertura=ceros --hasta=215` (quedan en
  `out/inflacion-ceros/apertura-*.mp4`). Cuadros sueltos de cualquier video: `node scripts/cuadros-sueltos.mjs`.
- Los tres comienzos se le mandaron al autor el 16/12/2026 como clips de 7 s sin masterizar (`apertura-lluvia.mp4`,
  `apertura-ceros.mp4` y `apertura-rusa.mp4`): falta que elija. Si elige "rusa", la montaña rusa se ve dos veces (al
  comienzo y en su escena, 26 s después). Si ninguno le sirve, lo que queda por cambiar son las palabras del comienzo, y
  eso pide una toma nueva con su sí.
- El código de la versión con la grilla de cajas quedó guardado en `out/inflacion-ceros/InflacionCeros-con-grilla.tsx.txt`.
