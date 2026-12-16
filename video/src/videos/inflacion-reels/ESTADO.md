# Los dos reels de la inflación: cómo están

16 de diciembre de 2026. El autor pidió partir el video de los ceros (`../inflacion-ceros/`, que queda como estaba, con la toma 7) en dos piezas para Instagram, con su texto de voz para cada una, sin las conversiones de 1983 (el peso de hoy, los 416, los 6.600 y el colectivo), sin título fijo arriba y con fondo claro. De las tres aperturas que se le mostraron eligió la lluvia de billetes.

A la noche vio los borradores sobre fondo claro y pidió otra cosa: "probá el fondo color negro como en el primer video largo, me gustaba, con el mismo fondo del banco central, pero mucho más nítido atrás que se vea y probá una lluvia de billetes también", y "el final es con himno y comentario". Mandó además la foto de la hiperinflación de 1989 y dos billetes de pesos argentinos. Lo que sigue describe esa versión oscura. La clara quedó guardada en `video/datos/respaldos/inflacion-reels-claro-2026-12-16.tgz` (el código) y en `out/inflacion-reels/inflacion-reel-*-claro.mp4` (los videos).

## Qué hay

| Pieza | Composición | Archivo | Largo con la voz grabada |
|---|---|---|---|
| Reel 1, los 13 ceros y la hiperinflación de 1989 | `InflacionReelCeros` | `ReelCeros.tsx` | 34,8 s |
| Reel 2, Perú, Uruguay y la Argentina | `InflacionReelVecinos` | `ReelVecinos.tsx` | 26,4 s |

- `datos.ts`: las cifras de los dos, desde `src/datos/inflacion.json`.
- `sistema.tsx`: el sistema visual oscuro. Es una copia del de los reels del PBI (`../pbi-reels/sistema.tsx`, como estaba el 16/12/2026 a las 19:10) con otra paleta: fondo casi negro, letra clara, celeste en lugar de celeste fuerte, un rojo aclarado y la letra oscura sobre las franjas amarillas. Va aparte porque aquel archivo es de los reels del PBI, cambia con ellos y dice "nada oscuro". Las zonas son las mismas: 200 / 320 / 64 / 170.
- `piezas.tsx`: el Banco Central de fondo (`FondoBanco`), el velo que separa la lluvia del texto, la lluvia de billetes en tres planos (`LluviaBilletes`), los billetes y la foto de archivo en collage, las banderas, el eje que cambia de escala y el golpe de una cifra.
- Guion: `node scripts/guion-voz-inflacion-reels.mjs` escribe `src/datos/inflacion-reel<n>-voz.json`, los tiempos de borrador y `guiones/inflacion-reels-voz.md`.
- Exportar: `node scripts/exportar-inflacion-reels.mjs [ceros|vecinos]`, a `out/inflacion-reels/`.

## Cómo se ve

- **El Banco Central** va de fondo en todo el reel, a cuadro entero y nítido: es la foto de Wikimedia Commons entera (1536 x 2048 px), que alcanza para un cuadro de 1080 x 1920 sin agrandarla. La foto que había pasado el autor mide 399 x 501 px y a ese tamaño queda borrosa. En la portada se ve casi a pleno. Detrás de los gráficos queda apagado, para que se lean. La vereda con gente queda siempre en negro.
- **La lluvia** cae sin parar en tres planos: billetes chicos y fuera de foco atrás, nítidos en el medio y unos pocos grandes que asoman por el borde derecho. La nítida cae en la portada, en la placa de los 4.000 millones y, más suave, en el cierre. Detrás de los gráficos quedan solo los de atrás. Un velo negro entre la lluvia y el texto hace que los billetes pasen por detrás de las cifras sin pisarlas.
- **Los 13 ceros** van en el amarillo del sol, como en el video largo.
- **El cierre** es el de siempre: la voz lee la pregunta, dice "Te leemos en los comentarios" y nombra a Datina sobre la frase del Himno, con el cierre del sol.

## La voz vigente: "Datina - voz grave" (17/12/2026)

El autor pidió: "usá la nueva voz para los dos videos". Es la voz diseñada en ElevenLabs que eligió ese día para el reel del petróleo (`grave` en `voz-elevenlabs.mjs`), con los mismos ajustes: `eleven_v4`, 1,12, estabilidad 0,3. Una toma por reel: el primero, 593 caracteres, 28,7 s grabados y 30,5 s con las pausas, a −14,3 LUFS. El segundo, 418 caracteres, 20,8 s grabados y 22,2 s con las pausas, a −14,2 LUFS. Los reels duran 34,8 s y 26,4 s. Como esta voz lee más rápido, la pausa después de "Cuatro cambios de moneda..." pasó de 0,45 a 0,8 s, para que la suma de los ceros se vea 1,2 s antes de su corte. Archivos: `public/voz/inflacion-reel<n>-40s-grave-*`. Lo de Claudio que sigue quedó como historia, con sus archivos.

Publicación (17/12/2026): el autor pidió programar el primero para el 18 de diciembre a las 10 y el segundo a las 17. Se le preguntó por las imágenes sin licencia (la foto de 1989, con personas que se reconocen, y los billetes) y eligió "Tal como están", y por las redes, "Instagram y X". Programados en Buffer con los archivos `-master`: Instagram 6b241d90253b16deab917619 (10 h) y 6b241d92917ccef3f2e56ee4 (17 h), X 6b241da421fcde8f6c7d1ec0 (10 h) y 6b241da521fcde8f6c7d21d1 (17 h), en X como hilo de tres. Portadas: el cuadro del título (0,9 s y 2 s). Créditos: `guiones/inflacion-reels-descripcion.md`.

## La primera voz, con Claudio (16/12/2026, a la noche)

Con el sí del autor ("Deja el de 41 segundos con la voz. Graba todos así veo la versión final"): Claudio Antoci, `eleven_v4`, velocidad 1,12, una toma por reel. El primero, 593 caracteres, 31,8 s grabados y 33,1 s con las pausas del guion (`pausar-voz.py`), a −14,8 LUFS. El segundo, 418 caracteres, 23,0 s grabados y 24,1 s con las pausas, a −14,4 LUFS. Para escuchar la voz sola: `out/inflacion-reels/voz-sola-reel1.mp3` y `voz-sola-reel2.mp3`.

La voz leyó más rápido que los tiempos de borrador: el primer reel quedó en 37,3 s (no en 41,3) y el segundo en 28,4 s. No se sacó ninguna escena. En el segundo, la pausa después de "Y fueron años sueltos" pasó a 0,9 s para que los rótulos de 2004 y 2006 se vean 1,2 s antes de la pregunta (se puso con `pausar-voz.py`, sin regrabar).

Exportados: `out/inflacion-reels/inflacion-reel-ceros.mp4` y `inflacion-reel-vecinos.mp4`, sus `-master` (−14 LUFS, `masterizar.mjs`) y sus `-celular` (el master, más liviano). Nadie escuchó todavía las tomas: falta el oído del autor (pronunciación de las cifras y del "Te leemos").

## Lo que cambió frente al texto pedido

- "Argentina" pasó a "la Argentina", como en el sitio.
- La pregunta del título va en pantalla desde el primer cuadro y la voz arranca con la respuesta.
- "Inflación de dos dígitos" pasó a "cerraron con al menos dos dígitos" en la voz y "10% o más" en pantalla: entre los 65 años hay varios de tres y cuatro cifras.
- "4.923,5%" se dice "cerca de 5.000 por ciento" y la cifra exacta va en pantalla.
- "En democracia" pasó a "Entonces, en democracia" (regla del cierre).
- El titular "Perú: 29 años. Uruguay: 22. Argentina: 2" con "(1997-2025)" no se puede usar: desde 1997 la Argentina tuvo 8 años de un dígito. Los 2 valen para los 22 años que lleva Uruguay (2004 a 2025). La voz lo dice así y el gráfico marca esa franja.
- La línea de la Argentina sale del INDEC con el IPC de San Luis de 2007 a 2016, no del FMI, que trae las cifras oficiales de esos años (con ellas serían más de 2).
- El gráfico de la región arranca en 1992 y no en 1997, para que se vea de dónde bajan Perú y Uruguay.

## Lo que el autor eligió al ver los borradores (16/12/2026)

Primera vuelta, sobre fondo claro:

- El primer reel queda en 35 s, con su texto entero.
- La línea de la inflación del primer reel va roja, con el 4.923,5% también en rojo. En el segundo, la Argentina sigue en celeste, porque ahí el rojo es Perú.
- La foto del Banco Central es la de Wikimedia Commons, en dominio público.
- Grabar las voces: todavía no (en la primera vuelta).

Segunda vuelta, a la noche:

- Fondo negro como en el video largo, con el Banco Central nítido atrás y lluvia de billetes.
- El final con Himno y comentario, como antes.
- Sus imágenes: la foto de la hiperinflación de 1989 y dos billetes de pesos argentinos (de 1.000 y de 5.000).

Tercera vuelta, al ver los borradores oscuros:

- El primer reel no se acorta: queda entero, con la voz.
- Grabar las dos voces para ver la versión final.

## Decisiones de diseño que el autor no comentó

- Perú en rojo y Uruguay en el amarillo del sol: los dos rojos son excepciones de `video/REGLAS.md`. Sobre el negro, el rojo es uno aclarado (`REEL.rojo`), porque el de la guía se hunde.
- "Domaron" se dejó como lo escribió el autor.
- En el segundo reel, mientras la voz presenta el tema, el gráfico dice "En 1992, los tres tenían inflación de dos dígitos" (no estaba en el pedido: es para que se entienda de dónde bajan las líneas).
- La leyenda "Zona de un dígito: menos de 10%" va debajo del gráfico y no sobre la línea punteada, donde la tapaban las tres curvas.
- En la fila del peso argentino va el billete de 5.000. El de 1.000 mide 270 px de ancho y solo se usa en la lluvia.
- La portada ya no lleva la bandera pegada: la foto del Banco Central tiene la suya arriba.

## Imágenes

- **Banco Central:** la foto de Elsapucai de Wikimedia Commons (dominio público, 1536 x 2048 px), registrada en `licencias.ts` como `banco-central-reconquista`. Muestra la entrada de la calle Reconquista de costado, no de frente: las fotos de frente que hay en Commons tienen licencia CC BY-SA, que no se usa.
- **Billetes:** todos son del autor, sin licencia conocida (`datos/billetes/` y `public/local/`, que git ignora). Los reels no se pueden publicar así (`BITACORA.md`, "Inflación: los ceros de la moneda", punto 15).
- **Foto de la hiperinflación de 1989:** la que pasó el autor, también sin origen ni licencia conocidos, y con personas que se reconocen (`public/local/hiperinflacion-1989.jpg`). Sirve para la maqueta. Para publicar tiene que entrar por `src/estilo/licencias.ts` con el id `hiperinflacion-1989`, o salir.

## Controles

`npm run lint` y las dos hojas de contacto de cada reel (`npm run inspeccionar -- <id>` y `--con-guias`). Cada reel frena si la voz dice otra cosa que los datos, si los momentos no van en el orden del texto o si un rótulo no se ve entero 1,2 s antes de su corte.
