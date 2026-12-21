# Salarios collage: estado

"¿Dónde se gana más en un empleo privado registrado?" en papel recortado, con afiches, un mapa satelital, pilas de
billetes y el salario descontada la inflación. Cierre con CierreSol y la frase final del Himno.

## Cómo se arma

1. `DATINA_RAIZ=/ruta/al/sitio node scripts/preparar-salarios.mjs` (con el sitio armado): escribe `src/datos/salarios.json`.
   La primera vez, o para poner al día los índices de precios, con `--bajar-ipc`.
2. `node scripts/guion-voz-salarios-collage.mjs`: escribe las frases de la voz con las cifras de ese JSON.
3. La voz: `python scripts/voz-sintetica.py salarios-collage --voz femenina --velocidad 1.22` (con `TTS_DATINA` apuntando a la
   carpeta donde está instalada alpa-es). Escribe el WAV en `public/voz/` y `src/datos/salarios-collage-alpa-femenina-frases.json`,
   con dónde empieza y termina cada frase.
4. El video toma los tiempos de cada escena de esas frases (`T` en `SalariosCollage.tsx`): cada escena entra con su frase.

## La serie larga del salario (21 de diciembre de 2026)

El sitio usa solo el IPC del INDEC y su serie real empieza en 2017. El video va desde enero de 1996, con un índice de precios
empalmado: el IPC-GBA del INDEC hasta 2006, el IPC de San Luis de 2007 a julio de 2012, el de la Ciudad de Buenos Aires hasta
2016 y el IPC nacional del INDEC desde 2017. San Luis y la Ciudad son los índices que el INDEC difundió como alternativos en
2015 y 2016. Controles en `preparar-salarios.mjs`: cada tramo da la inflación que publicó su organismo (2002, 2010 y 2014) y,
desde 2017, la serie larga da la del sitio. Cambiar San Luis por la Ciudad desde 2012 mueve la comparación con 1996 menos de
un punto. El gráfico lo dice en una nota al pie.

## Voz

Narra "Datina - voz grave" (ElevenLabs, `grave` en `voz-elevenlabs.mjs`), la voz diseñada que el autor eligió el 17 de
diciembre de 2026 y usan los reels de inflación, petróleo y PBI. El 21 de diciembre de 2026 pidió "la voz de siempre" y
aclaró que es esta, no Claudio Antoci. Con la clave en
`video/.env`, o como secreto de red del entorno de la nube (cargado el 21 de diciembre de 2026). En la nube el proxy pone
la clave: el programa necesita una variable cualquiera y que Node use el proxy:

    export ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1
    node scripts/voz-elevenlabs.mjs salarios-collage grave --velocidad 1.12 --estabilidad 0.3
    node scripts/editar-voz.mjs salarios-collage-40s-grave
    node scripts/usar-voz.mjs salarios-collage grave

`usar-voz.mjs` escribe `src/datos/salarios-collage-frases.json` (la voz que lee el video y dónde está cada frase) y el video
acomoda sus escenas a esa voz. Sin crédito de voz en la descripción. Desde la versión 10 (21 de diciembre de 2026) lee
la voz grave: 43,9 s de voz, video de 63,7 s, Whisper entiende todo el guion. La versión 9 la leyó Claudio, descartada.

La versión 10 se trababa: el corte de cada frase tenía un margen fijo y traía 50 a 290 ms del comienzo de la frase
siguiente, que volvía a sonar. Desde la versión 11 `usar-voz.mjs` corta en el medio del silencio entre dos frases,
medido en el audio y en un cuadro entero, y anota cuándo empieza cada palabra (`marcas`). Con eso la voz entra con su
palabra: "Neuquén" cuando se ilumina, "Las cuatro jurisdicciones" con la lista y "De las 24 jurisdicciones" mientras
crecen las pilas. Ningún silencio pasa de 2 s, salvo el del cierre de marca (2,5 s). Video de 57,7 s.

Antes leía la voz femenina de alpa-es (`node scripts/usar-voz.mjs salarios-collage alpa-femenina`), que el autor pidió
seguir trabajando. Pruebas del 21 de diciembre de 2026, con Whisper (palabras mal entendidas contra el guion) y el desvío del
tono en semitonos:

| Voz | Palabras mal | Desvío del tono |
|---|---|---|
| alpa-es femenina, tono 1 | 5,5% | 3,0 |
| alpa-es femenina, tono 1,3 (la elegida) | 4,1% | 3,9 |
| alpa-es femenina, tono 1,6 | 3,4% | 4,7, pero dos afirmaciones suenan a pregunta |
| Piper es_AR "daniela" (alta), velocidad 1 | 13% ("curidicciones", "esneoquen") | 1,4 |

La elegida: `python scripts/voz-sintetica.py salarios-collage --voz femenina --velocidad 1.22 --tono 1.3`. Piper se puede probar
con `--voz daniela` (ver `motor_piper`). Las dos se entrenaron con OpenSLR 61 (CC BY-SA 4.0): con cualquiera de ellas, el
crédito va en la descripción de la publicación.

## Imágenes

Una foto adentro de cada provincia que se nombra (`FOTO_EN`): araucarias en Neuquén, el glaciar Perito Moreno en Santa Cruz,
un pingüino en Chubut, el faro Les Éclaireurs en Tierra del Fuego y el río Dulce desde el dique en Santiago del Estero.
Todas de Wikimedia Commons, CC BY o CC0, registradas en `licencias.ts`. Para Santiago del Estero no se encontró una foto libre
del monte o del quebracho: las que hay son CC BY-SA o de dominio público solo en la Argentina.

## Créditos para la descripción

Tango de Manzana (CC BY), las fotos CC BY de `licencias.ts` que usa el video, la imagen satelital de la NASA (dominio público)
y OpenSLR 61 (la voz).

## Versión 12 (21 de diciembre de 2026)

Pedidos del autor: "casi el triple" en vez de "2,9 veces", sacar el agua y las pilas, un gráfico de barras, una portada
que provoque, un repaso por región, un gancho antes de "¿Se gana más que antes?" y el cierre de los otros reels.

- **Guion:** 14 frases (`guion-voz-salarios-collage.mjs`). "Casi el doble", "casi el triple" salen de una regla (a menos
  de 0,05 de un entero, "el triple". Entre 0,05 y 0,2 por debajo, "casi el triple". Si no, la cifra). El programa frena
  si las que superan el promedio dejan de ser las cinco de la Patagonia y CABA, o si las que menos pagan dejan de ser
  del norte. Escribe también `pantalla` en `salarios-collage-voz.json`: lo que el video escribe con las mismas palabras.
- **Portada:** "Mismo país, / CASI EL / TRIPLE / de sueldo", un fajo de billetes contra tres.
- **Barras:** las 24 de mayor a menor, la línea del promedio, la Patagonia y CABA encendidas con "cinco" y las siete del
  norte con "siete", con su llave al costado. Reemplaza a las pilas bajo el agua.
- **Cierre:** "¿Te sorprende el lugar de tu provincia? Te leemos en los comentarios." y "Más datos, en Datina." con el sol.
- 73,5 s, sin cuadros rotos, −13,9 LUFS.

## Versión 13 (21 de diciembre de 2026)

El final, elegido por el autor entre cuatro: "¿Cuánto se gana en tu provincia? Buscala en datina.com.ar." Lleva a las
páginas `salarios-en-<provincia>` del sitio. Se descartó "¿Querés saber por qué?": el sitio no explica por qué en la
Patagonia se gana más. Solo esas dos frases se grabaron aparte (tema `salarios-collage-final`, 70 caracteres) y se
pegaron en el silencio después de "maximo" (`salarios-collage-40s-grave-editada.wav` y sus palabras). Para volver a grabar
todo de una vez alcanzan los tres comandos de arriba. `DECIR` lee "datina.com.ar" como "datina punto com punto ar".
74,6 s, sin cuadros rotos, −13,9 LUFS.
