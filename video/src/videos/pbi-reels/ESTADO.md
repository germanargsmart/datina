# Los tres reels del PBI por persona: estado

Pedido del autor del 16 de diciembre de 2026: partir el video del estancamiento (`PbiEstancamiento`, que queda como
estaba) en tres reels de una sola tesis cada uno, con un sistema visual nuevo, más legible en el celular.

## Qué hay

| Composición | Tesis | Dura (con tiempos de borrador) | Fuente |
|---|---|---|---|
| `PbiReelRegion` | En 50 años, casi toda Sudamérica creció más que la Argentina | 27,5 s | Maddison, 1972 a 2022 |
| `PbiReelSerrucho` | 3 de cada 4 años, la Argentina quedó atrás de sí misma | 28,1 s | FMI hasta 2025 y Maddison |
| `PbiReelDoble` | ¿Cuánto tarda la Argentina en duplicar lo que produce? (2107) | 23,7 s | Maddison, 1972 a 2022 |

- `sistema.tsx`: fondo hueso con micro-trama, paleta, letra (Roboto Flex angosta y pesada para titulares y cifras),
  zonas seguras, portada, bandera de tela, ejes con escala y unidad, cifra gigante, placa de la pregunta, cierre corto
  de Datina (1,3 s, sin el Himno) y el sonido.
- `datos.ts`: todas las cifras, calculadas de `src/datos/pbi.json` (ninguna escrita a mano).
- `scripts/guion-voz-pbi-reels.mjs`: los tres guiones, con sus controles de verdad y de variedad, y unos tiempos de
  **borrador** (`src/datos/pbi-reel-*-palabras-borrador.json`) calculados con el ritmo medido de Claudio.
- `scripts/exportar-pbi-reels.mjs`: exporta los tres a `out/pbi-reels/`.

## Lo que falta

- **La voz no está grabada** (gasta crédito de ElevenLabs: solo con el sí del autor). Al grabar cada una
  (`node scripts/voz-elevenlabs.mjs pbi-reel-region claudio --velocidad 1.12`, y lo mismo con `serrucho` y `doble`),
  se cambia `VOZ` al comienzo de cada reel por el archivo y los tiempos de verdad, se vuelve a inspeccionar y se
  masteriza. Las duraciones de arriba van a cambiar.
- Los videos exportados llevan música ("Evil Plan") y efectos, sin voz, y no están masterizados.
- El Reel 3 queda en unos 24 s y el pedido era de 18 a 22: para llegar hay que sacar una frase de la voz.
- Nadie escuchó la mezcla.

## Decisiones de este sistema que el autor todavía no confirmó

- Zonas seguras propias: 200 px arriba, 320 abajo, 64 a la izquierda y 170 a la derecha (las de `zonas.tsx` son
  180, 320, 60 y 130). La bandera de la portada es lo único que pasa el margen derecho, arriba, y no lleva texto.
- 24 poses por segundo (la regla general es 12).
- Cierre de 1,3 s sin el Himno, como pidió. La regla de `REGLAS.md` es el Himno al final.
- Los "acercamientos" no agrandan la imagen: cambian la escala del gráfico, así las letras no crecen ni se salen.
- Bandera: dibujada por código como tela de raso que flamea, a partir de la foto que mandó el autor como referencia
  ("la bandera debería ser esta misma pero animada"). No se usa su imagen (es chica y no se conoce su licencia).
  `BanderaCollage` acepta una foto con `foto` si algún día se elige una con licencia.
- Títulos de los reels 1 y 2: son afirmaciones con cifras, como las pidió, y no preguntas como manda la regla general.

## Lo que se cambió del texto pedido, y por qué

- "Menos de un tercio" pasó a "menos de la mitad": al paso de Chile o de Uruguay son 35 y 36 años contra 85.
- "−9,6%" pasó a "−9,7%": con los datos del FMI sin redondear da −9,67%. `PbiEstancamiento` muestra −9,6% porque
  divide índices ya redondeados a un decimal: queda por corregir ahí.
- "¿Por qué casi toda Sudamérica nos pasó?" no se usó: es una pregunta de causa que el video no contesta, y en nivel
  solo Chile y Uruguay están arriba de la Argentina. Se usó la otra opción que dio el autor.
- "Solo Venezuela" vale para los diez países de Maddison, y la fuente de las barras lo dice ("Los diez países con datos").
- "Casi veinte años" pasó a "dieciocho años" (2025 menos 2007).
- El cruce: se marca el año desde el que cada uno queda arriba para no volver atrás (Chile 2012, Uruguay 2016).
- Sin "apenas" ni "mucho más rápido" (tono neutro), "la Argentina" con artículo.

## Antes de un commit

`BITACORA.md`, `REGLAS.md` y `src/Root.tsx` están en la carpeta con finales de línea CRLF y en git con LF: así, el
commit los mostraría cambiados enteros. Hay que volverlos a LF antes de subirlos. No se tocó porque otras sesiones
trabajan en la misma carpeta.

## Controles corridos (16/12/2026)

- `npm run lint` en verde.
- `npm run inspeccionar` con y sin guías de los tres, y las seis hojas miradas.
- Un cuadro cada diez de los tres reels medido por programa: fuera de la bandera de la portada, nada cae en los
  160 px de la derecha ni en los 300 px de abajo.
- Cada reel frena al armarse si la voz dice algo distinto de los datos o si un rótulo no llega a verse 1,2 s.
- Cada portada frena si sus renglones no dicen el título del guion.
- En el Reel 1, una marca de 160% acompaña a "más de 160%". En el Reel 2, el corte al medio siglo lleva "Fuente: Maddison Project".

## Respuestas del autor (16/12/2026, tarde)

- **Cierre:** primero dijo que sí al cierre corto sin Himno y enseguida pidió lo contrario: "agregá el himno y la
  portada final como siempre, y la lectura de la última pregunta con el dejanos en comentarios". Los tres reels cierran
  ahora como los demás videos: la voz lee la pregunta, dice "Te leemos en los comentarios" y "Más datos, en Datina",
  entra la frase final del Himno y cierra el sol (`CierreReel` y `SonidoReel` de `sistema.tsx`). La placa corta
  (`OutroDatina`) queda en `sistema.tsx` porque la usan los reels de la inflación, que son de otra sesión y no se tocaron.
- **Títulos:** sí a los títulos en afirmación en los reels 1 y 2. Anotado en `REGLAS.md` (Contenido).
- En el Reel 1, "Chile y Uruguay estaban atrás y hoy nos pasan." se ve arriba de la pregunta y la voz no la lee (acaba de decir "Hoy nos superan").
- Controles del 16/12 a la noche, con el cierre nuevo: lint en verde, las seis hojas de inspección miradas, el cierre visto en el mp4 y el Himno medido en los últimos 4 s. Reel 1 masterizado a -14 LUFS (`out/pbi-reels/pbi-reel-1-region-master.mp4`, 31,0 s). Nadie escuchó la mezcla.
- **Voz:** grabar solo una de prueba. El Reel 1 está grabado dos veces con Claudio a 1,12 (la segunda, con el cierre
  leído: 26,8 s de voz y 31,0 s de video). En el guion, "más de 160%" pasó a "arriba de 160%" para que "más" no vaya
  tres veces (control de variedad). Los reels 2 y 3 siguen sin grabar, con tiempos de borrador (34,7 s y 30,7 s).
- **Duración:** con el cierre de siempre los tres pasan lo pedido al comienzo (25 a 28 s y 18 a 22 s). El autor dijo
  que el Reel 3 se mira con la voz real.
- **Bandera:** la dibujada por código le pareció "horrible". Pidió una foto de verdad. Candidatas con licencia
  permitida, vistas en Wikimedia Commons (hoja en `out/pbi-reels/banderas-candidatas.png`): A "Argentine Flag 13.3.jpg"
  (Nigel Hoult, CC BY 2.0, 6000x4000, 5,0 MB), B "Argentine Flag - 4085414446.jpg" (dominio público, 3456x2304, 7,1 MB),
  C "Celeste (7565448520).jpg" (Leandro Neumann Ciuffo, CC BY 2.0) y D "Argentina (9443542299).jpg" (Juanedc, CC BY 2.0).
  No hay videos libres de la bandera flameando. Falta que elija, bajarla con su sí, registrarla en `licencias.ts` y
  `LICENCIAS.md` y pasarla por `foto` a `BanderaCollage`. Hasta entonces los tres reels llevan la dibujada.

## Segunda vuelta del autor (16/12/2026, noche)

- **Bandera:** eligió la foto B entre las cuatro candidatas ("Argentine Flag - 4085414446.jpg", Lark Ascending, dominio público, Wikimedia Commons). Bajada (7,1 MB), recortada sobre la bandera y achicada a 2000x1400 (`public/imagenes/bandera-argentina-flameando.jpg`), registrada en `licencias.ts`. Va en la portada de los tres reels con `FOTO_BANDERA`. No flamea: se acerca y se corre muy despacio adentro del recorte, con un poco más de color (`saturate(1.3)`) porque el celeste de la foto es grisáceo. La bandera dibujada (`BanderaDeTela`) quedó en el código sin uso.
- **Pedido de comentarios:** "no me gusta el te leemos en los comentarios con esa burbuja, hacé algo más lindo". Ahora es un globo de diálogo de línea con tres puntos que se escriben y la frase en la letra del reel, con "los comentarios" pasado por el marcador amarillo de la portada (`estilo="marcador"` de `CierrePregunta`, entra entero en `ENTRA_PEDIDO` cuadros). El texto no cambió, porque está en la voz grabada del Reel 1. La burbuja vieja sigue siendo el valor por defecto de `CierrePregunta`.
- **Pregunta del Reel 2:** "después del segundo video la pregunta no se entiende, tiene que ser algo más interesante vinculado al estancamiento". Pasó de "¿Qué creés que nos traba para sostener el crecimiento?" a "¿Por qué creés que no salimos del estancamiento?", con el dato arriba y sin voz: "Hoy cada argentino produce casi lo mismo que hace 18 años." Otras dos que se pensaron: "¿Qué frena a la Argentina cada vez que empieza a crecer?" y "En 50 años nunca crecimos más de seis años seguidos. ¿Por qué creés que pasa?" (la racha más larga de 1972 a 2022 es 2003 a 2008, con Maddison. Si se elige, el guion tiene que calcularla con su control).
- **Reel 3:** "podés mejorarlo un poco, hacer los gráficos un poco más grandes". El gráfico pasó de 600 a 764 px de alto (la cifra de arriba se achicó y la comparación con los vecinos va en un renglón), con trazos, puntos y letras más grandes (`tamano` nuevo en `EjeY` y `EjeX`) y el año 2107 escrito sobre el punto de llegada. Los gráficos de los reels 1 y 2 no se tocaron.
- `src/videos/inflacion-reels/` tiene desde las 19:10 su propia copia de `sistema.tsx`: los cambios de acá no le llegan.

## Voces de los reels 2 y 3 (16/12/2026, noche)

- El autor contestó "Si" a la pregunta de si grabar las voces de los reels 2 y 3 con estos textos. Se grabaron una vez cada una (Claudio Antoci, 1,12): `public/voz/pbi-reel-serrucho-40s-claudio-final.wav` (26,7 s) y `pbi-reel-doble-40s-claudio-final.wav` (23,8 s), con sus tiempos en `src/datos/pbi-reel-<id>-40s-claudio-palabras-final.json`.
- Con la voz real hubo que dar aire a dos pausas, sin regrabar (`pausar-voz.py`): después de "Y casi lo mismo que en 2007" (1.100 ms) y después de "menos de la mitad" (1.150 ms). En el Reel 2 el gráfico se abre hasta 1980 recién cuando la comparación con 2007 lleva 1,2 s a la vista.
- Duraciones con voz: 31,0 s (34,2 s desde la tercera toma del Reel 1, ver abajo), 30,9 s y 28,0 s. Los tres masterizados a -14 LUFS en `out/pbi-reels/*-master.mp4`.

## Reel 1: que se entienda que es crecimiento económico (16/12/2026, noche)

- El autor: "aclares al principio qué crecimiento, que creció el PBI, porque si no parece que puede ser crecimiento poblacional... hacé mucho énfasis en el crecimiento económico, en el PBI".
- Hecho en pantalla: "CRECIMIENTO ECONÓMICO" grande y en azul arriba del titular (`sobre` de `Portada`), la bajada más grande con "PBI por persona" en negrita, la bandera un poco más chica y más arriba para darle lugar, y el título de las barras pasó a "Cuánto creció el PBI por persona" con "Crecimiento económico · 1972 a 2022" arriba.
- La voz: el autor dijo "Graba de nuevo la voz, si" a la frase recomendada. Tercera grabación del Reel 1 (Claudio, 1,12, una sola toma): arranca con "Hablemos de economía. En medio siglo, el PBI por persona de casi toda Sudamérica creció más que el de la Argentina." En el guion la oración va partida en dos frases (`gancho.toda`, sin pausa, y `gancho.mas`) porque ninguna puede pasar de 14 palabras. `ReelRegion.tsx` frena si la frase no dice "PBI por persona".
- "PBI" se le manda a la voz como "pe be i" (`DECIR` de `scripts/voz-elevenlabs.mjs`): era la primera vez que una voz de Datina lo decía. Nadie escuchó todavía cómo quedó.
- En la portada, "PBI por persona" se marca en amarillo cuando la voz lo nombra (`M.pbi`). La pausa después de "Hoy nos superan" pasó de 1.500 a 1.750 ms para que los valores de 2022 se vean 1,2 s (sin regrabar). El reel dura 34,2 s.
- La toma anterior (sin "PBI" en el arranque) está guardada en `out/pbi-reels/voz-region-toma-anterior/` (fuera de git): con esos archivos se vuelve a la voz de antes sin pagar otra grabación.

## VOZ VIGENTE: "Datina - voz grave" (17/12/2026)

- El autor: "todos estos pasalos a la última voz". La última es la voz diseñada que eligió ese día (`grave` en `scripts/voz-elevenlabs.mjs`), la misma de los reels de inflación y del de petróleo, con los mismos ajustes: eleven_v4, velocidad 1,12 y estabilidad 0,3.
- Los tres reels se grabaron una vez cada uno: `node scripts/voz-elevenlabs.mjs pbi-reel-<id> grave --velocidad 1.12 --estabilidad 0.3`, `node scripts/editar-voz.mjs pbi-reel-<id>-40s-grave` y `python scripts/pausar-voz.py pbi-reel-<id> grave`. Archivos: `public/voz/pbi-reel-<id>-40s-grave-*` y `src/datos/pbi-reel-<id>-40s-grave-palabras*.json`.
- La voz de Claudio del 16/12 queda con "claudio" en el nombre, sin usar. Para volver a ella alcanza con cambiar la importación y `VOZ` en cada `Reel*.tsx` (y revisar las pausas: las de hoy están medidas para la voz grave).
- La voz grave habla más rápido. En el Reel 3 hubo que alargar dos pausas sin regrabar: después de la pregunta de la portada (450 ms) y después de "menos de la mitad" (1.350 ms).
- Duraciones: 31,9 s, 28,8 s y 26,7 s.

## Reel 1, versión 2: los países en tela (21/12/2026)

- El autor, sobre el máster del 17/12: "trabajemos la parte visual, está bien, pero quizás agregar algo de lo que estuvimos trabajando con las animaciones, el guion y demás está perfecto". No cambió la voz, la música, ningún texto, ninguna cifra ni la duración (959 cuadros).
- **Mapa** (`sudamerica.tsx`): en "Sudamérica" una hoja celeste tapa la portada, y los ocho países que crecieron más que la Argentina caen en el mapa con su bandera de tela. En "más" se despegan todos juntos y en "la Argentina" cae la Argentina. Venezuela queda en papel liso hasta las barras. Guyana, Surinam y la Guayana Francesa, siempre lisas. La Argentina lleva las Malvinas.
- **Barras:** cada silueta viaja del mapa a su fila y salta cuando la voz dice su cifra. Las barras conservan sus colores, ahora con textura de tela, y la escala pasó de 2,1 a 1,75 px por punto para hacerles lugar.
- **Cruce:** la bandera redonda de cada país corre en la punta de su línea.
- **Cierre:** hoja amarilla, con las siluetas de Uruguay y Chile. El marcador del pedido de comentarios va en blanco (`marcador`, opción nueva de `CierrePregunta`).
- **Sonido:** se sumaron los golpecitos de los países que caen.
- La versión anterior está en `out/pbi-reels/version-17-12/` (los dos videos y el código, como `.tsx.txt`). La nueva se exporta como `pbi-reel-1-region-v2*.mp4`.
- Todas las texturas y banderas son propias o de uso libre: no hay fotos sin licencia.
- Programada el 21/12/2026 y rechazada ese mismo día: el autor no quiere la portada con la bandera y le ve "demasiados detalles de IA". Las publicaciones quedaron como borrador. Copia en `out/pbi-reels/version-21-12/`. El texto va sin fuentes ni créditos, a su pedido.

## Reel 1, estilo nuevo (21 de diciembre de 2026, eligió la A)

- Tres direcciones en cuadros fijos (portada, barras y cierre), sin fotos, sombras, brillos, papel arrugado ni banderas: `muestras/Muestras.tsx`, que se dibujan con `node scripts/muestras-region.mjs` y salen en `out/pbi-reels/muestras/`.
- A, láminas: el mapa acostado y cada país con una lámina por cada 10 puntos de crecimiento. B, grabado de billete. C, afiche plano con las diez columnas.
- Letras de los afiches de comercio (Saira, Piazzolla y Chivo Mono) en lugar de Roboto Flex.
- De video-shotcraft (Apache-2.0), solo ideas para el movimiento, sin copiar código ni música: la línea que lleva de una escena a la otra (`line-carry-transition`), la tinta corrida que se acomoda de golpe (`riso-print-hits`) y texto de 32 px o más.
- Al rehacer el reel: sacar en `sudamerica.tsx` las islas francesas del Caribe, que venían pegadas a la Guayana Francesa.

## Reel 1, versión 3: láminas (21/12/2026, sin aprobar)

- El autor: "rehacé el reel con el estilo de láminas a". No cambiaron la voz, el guion, las cifras, la música ni la duración (959 cuadros).
- Código: `laminas.tsx` (las piezas) y `ReelRegion.tsx`. Se exporta como `out/pbi-reels/pbi-reel-1-region-v3*.mp4`.
- **Portada y mapa:** cada país es una pila con una lámina por cada 10 puntos. La Argentina se queda en cinco. Venezuela, que cayó, es un pozo.
- **Barras:** las mismas láminas vuelan y se acuestan en su barra, con tres acercamientos. Una ola recorre la barra que nombra la voz. La tinta corrida va una sola vez, en el 50% de la Argentina.
- **Cruce:** las barras de la Argentina, Chile y Uruguay se achican, van a 1972 y llevan la punta de su línea, con su nombre al lado.
- **Cierre:** Chile y Uruguay en pilas, la pregunta y "Te leemos en los comentarios".
- `sudamerica.tsx` ya no trae las islas francesas del Caribe.
- El cierre con el Sol de Mayo es el de todos los videos: no se tocó.
- Para mirar cuadros sueltos: `node scripts/cuadros-region.mjs 0 60 116 ... [--sin-armar]`, que arma solo este reel.

## Reel 1, versión 4: sin láminas en las líneas ni en el cierre (aprobada el 21/12/2026)

- El autor, sobre la v3: "el gráfico de líneas hacelo distinto, no laminado, el final de los países igual, queda raro, y las barras me gustaría un color tenue de cada país, distintivo". La portada, el mapa, la voz, las cifras y la duración no cambiaron.
- **Color de cada país:** `COLOR` en `laminas.tsx`. Las láminas salen crema del mapa y toman su color al llegar a la barra. Chile y Uruguay lo conservan en las líneas y en el cierre. La Argentina es la única con un color pleno.
- **Líneas:** la Argentina es el nivel del agua, lleno desde el cero de la escala. Chile y Uruguay vienen apagados por abajo y toman todo su color al pasar el nivel. Un punto y una onda marcan cuándo pasan para no volver atrás. La escala va ahora de 0 a 25.000.
- **Cierre:** el sur del mapa, plano, con la Argentina en el medio para que Chile y Uruguay se reconozcan.
- Se exporta como `pbi-reel-1-region-v4*.mp4`. La v3 y su código, en `out/pbi-reels/version-21-12-laminas/`.
- **Programada** en Buffer para el 22/12/2026 a las 18 en Instagram y X ("Sí, programalo"), con el video de Buffer `6b297461a722a1be931ff057` y la tapa en el segundo 3.

## Reel 1: dos pruebas de cierre (22/12/2026, eligió la 1)

- El autor: "cerrá con estos y otros datos encontralos en la página de datina.com.ar y otra prueba con cierre igual pero sumale en el link de mi perfil".
- `ReelRegionCierres.tsx`: `PbiReelRegionWeb` (34,8 s) y `PbiReelRegionPerfil` (35,8 s). Hasta "Te leemos en los comentarios" son la v4, cuadro por cuadro. Después, el sol con la frase escrita, cada renglón con su palabra.
- **Voz:** solo la frase nueva, grabada con la voz grave (1,12 y 0,3) y empalmada con `scripts/empalmar-cierre-region.py`. "datina.com.ar" se le manda como "Datina punto com punto ar" (`DECIR`).
- `CierreSol` acepta `pie` (opcional) y `Escena` acepta `cierre`: sin ellos, todo queda como antes.
- Se exportan con `node scripts/exportar-cierres-region.mjs` a `out/pbi-reels/cierres/`. La v4 y su voz no se tocaron.
- **Desde ese día es el cierre de todos los videos nuevos** ("Sí, en todos"): `CierreSitio`, en `cierre-sitio.tsx`.
- **Elegida la 1** (`PbiReelRegionWeb`): "Sí, usá la prueba 1". Reemplazó a la v4 en las dos publicaciones del 22/12 a las 18, en Instagram (Buffer 6b2913ad30765c7d27f3ddbf, tapa en el segundo 3) y X (6b2913ad47258d916e23bcf2), con el video de Buffer `6b2a69a105a31d0ef9dbde14`. El texto y la hora no cambiaron.
- Según las notas, al perfil de Instagram le faltaba el enlace a datina.com.ar: comprobarlo antes de usar la segunda.
