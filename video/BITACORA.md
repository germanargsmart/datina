# Bitácora de los videos de Datina

Las decisiones del autor sobre los videos, con su fecha y en el orden en que se tomaron. Es el texto de `estilo/07-datina.md` tal como estaba el 12 de diciembre de 2026 (commit 4ce0da92), con tres cambios: sin su título ni su párrafo de entrada (decía para qué era el archivo, sin ninguna regla), las secciones sin fecha llevan la de cuando se armó la guía, y en el punto 6 de "Motor Vox v2" las referencias dicen a qué lista remiten. Las guías que se nombran (`01-base.md`, `02-movimiento.md`...) están en `estilo/`.

Una decisión posterior puede reemplazar a una anterior sin decirlo. **Lo que vale hoy está en `REGLAS.md`**: esta bitácora sirve para saber de dónde sale cada regla. Cada punto conserva su sección y su número ("Video con voz", punto 12).

| Fecha | Sección |
|---|---|
| 29 de noviembre de 2026 | Lo que no cambia nunca, Lo que choca entre el sitio y las referencias, Ideas que encajan con Datina |
| 1 de diciembre de 2026 | Decisiones del autor, Primeras opciones |
| 11 y 12 de diciembre de 2026 | Video con voz, estilo Vox (puntos 1 a 16) |
| 11 y 12 de diciembre de 2026 | Motor Vox v2 (puntos 1 a 10) |
| 12 y 13 de diciembre de 2026 | Videos con lugares (puntos 1 a 5) |
| 13 de diciembre de 2026 | Comentario sobre NatalidadCompleto (puntos 1 a 5) |

## Lo que no cambia nunca (29 de noviembre de 2026, cuando se armó la guía)

Son reglas de contenido del sitio y valen igual en video:

- **Cada cifra se explica completa:** qué mide, unidad, año y población de referencia. Fuente y año a la vista en el video, aunque sea al final.
- **Ninguna cifra escrita a mano:** el video lee las tablas de Datina (`05-remotion.md`, "Composiciones").
- **El dato más reciente** disponible.
- **Títulos en forma de pregunta**, concreta, neutra y sin cifras ni años ("¿Dónde se gana más?").
- **Sin punto y coma.** "y" pasa a "e" delante del sonido de la i.
- **Tono neutro en temas políticos.** Correlación no es causalidad: si un video cruza dos datos, lo dice.
- **Suicidio:** no entra en videos (ni rankings, ni cifras destacadas, ni juegos), salvo que el autor lo pida y con las reglas de la sección "Temas sensibles" del `CLAUDE.md`.

## Lo que choca entre el sitio y las referencias (29 de noviembre de 2026)

| Tema | Regla del sitio | Referencias | Propuesta |
|---|---|---|---|
| Tipografía | Roboto Flex y Roboto Mono, nada de serif | Serif en C y D, condensadas en B, Cinzel en E, ocho familias en F | Roboto Flex en todo, con su eje de ancho y peso para imitar a cada familia (condensada en B, ancha en E). Serif solo si el autor la aprueba |
| Acento | Celeste #74acdf y #2c74b5, sol #f6b40e | Naranja-rojo, amarillo, violeta, rojo | Celeste como acento principal y sol como segundo. El celeste de Datina (#74acdf) es casi el mismo de las barras de la familia D (#75b3d5) |
| Fondo | Blanco, solo modo claro | Papel crema, kraft, negro, azul marino | Papel claro (crema o gris muy claro) sí. Negro y azul marino no |
| Rojo y verde | Solo para cambios buenos o malos indiscutidos | Rojo como acento en A, B y E | No usar el rojo de acento. En B, las chinches, sellos e hilo pasan a celeste fuerte o a sol |
| Violeta | Solo para la OCDE | Violeta de tinte en C | No usarlo |
| Duración de animaciones | Ninguna animación de interfaz pasa de 300 ms | Movimientos de 0,3 a 2 s | La regla es para la interfaz del sitio, no para video. Propuesta: no aplica |
| Valores en los gráficos | Toda cifra escrita | La familia D no muestra valores | Valor al final de cada barra en Roboto Mono, que aparece cuando la barra termina de crecer |

## Ideas que encajan con Datina (29 de noviembre de 2026)

- **Familia D** es la más cercana al sitio: gráfico de barras con datos reales, celeste, papel claro y todo en código. Buena primera prueba.
- **Familia E** con las 24 jurisdicciones: una provincia resaltada en celeste con halo, retratos o íconos en círculo, logo de disco con el sol.
- **Familia F** con los censos (1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010, 2022): cada año con una tipografía de su época, contando cuánta gente había.
- **Familia C** con grabados y láminas de la historia argentina para artículos de historia.

## Decisiones del autor (1 de diciembre de 2026)

Reemplazan las propuestas de la tabla de arriba donde no coinciden:

1. **Identidad:** cada familia usa **sus tipografías, texturas y tratamientos de las referencias** (serif, condensadas, papel, grabado), pero **los colores de acento son siempre el celeste y el sol de Datina** (#74acdf, #2c74b5 y #f6b40e, con sus variantes de `datina.css`). Donde una referencia usa rojo, naranja, amarillo o violeta, va celeste o sol. Los neutros (papel, grises, negro de tinta) se mantienen.
2. **Primera prueba:** dos videos para comparar, uno de la familia D (gráfico sobre papel) y otro de la E (mapas documentales), con el mismo dato real.
3. **Imágenes:** de dominio público o licencia libre, y generadas solo para objetos genéricos (nunca personas reales ni documentos), con la licencia o el origen anotado en `public/imagenes/LICENCIAS.md`.
4. **Marca:** el logo de Datina fijo arriba a la derecha durante todo el video, **con el Sol de Mayo del sitio en movimiento** (pedido del 1 de diciembre de 2026): el sol en su color, de 0,085 del lado corto, girando, con las flamas latiendo y pestañeando, y "DATINA" con su gorro en gris al 70% (`FirmaDatina` en `src/estilo/datina.tsx`). En la firma el sol va en color y no en gris: a ese tamaño, gris no se reconoce como sol. Desde el 11 de diciembre de 2026, en vertical baja hasta la zona segura en los videos nuevos ("Motor Vox v2", punto 8).
5. **Cierre:** solo Datina, con el sol (pedido del 1 de diciembre de 2026): un Sol de Mayo gigante, más grande que el cuadro, se cierra de afuera hacia adentro como un iris sobre un fondo celeste con la ráfaga del sitio, el disco hueco deja ver la última escena hasta que se llena de sol, le aparece la cara, guiña un ojo y sonríe, y debajo salen "DATINA" y "datina.com.ar" (`CierreSol`, 150 cuadros, se pone encima de la última escena). La fuente y el año del dato van antes, dentro del video, como exige la regla de cada cifra.

El sol es el mismo de la portada (`src/estilo/sol.tsx` copia la geometría de `scripts/datina.js` y los colores `--sol` y `--sol-borde`), con las animaciones del CSS rehechas con el cuadro: una vuelta de los rayos cada 90 s, la ráfaga al revés cada 240 s, el latido de las flamas, el pestañeo de 6,4 s y la boca de 4,2 s.

## Primeras opciones (1 de diciembre de 2026)

Dos videos con el mismo dato, la ficha "¿Dónde se gana más en un empleo privado registrado?" (salario bruto de mayo de 2026, de `sitio/datos/salarios_provincias.csv`):

- `SalariosPapel` (familia D, 9,5 s): la pregunta entintada en serif, las cuatro jurisdicciones más altas en celeste y el país en sol, con su valor al final de cada barra.
- `SalariosMapa` (familia E, 10 s): mapa sobre índigo con grilla, la cámara se acerca a Neuquén, que se pinta de sol con halo, su cifra cuenta hasta el valor, y al alejarse se pintan de celeste las otras tres y aparece la lista con el país.

El 1 de diciembre de 2026 el autor eligió combinar las dos en un video largo con guion: `SalariosHistoria` (vertical 1080x1920, 73 s), guion en `video/guiones/salarios-donde-se-gana-mas.md`. Cada acto está registrado también como composición propia en el Studio (`ActoMapa`, `ActoJurisdicciones`, `ActoTiempo`) para revisarlos por separado. Las piezas compartidas miden con el lado corto (L) para servir en horizontal y en vertical.

Los datos se copian con `node scripts/preparar-salarios.mjs` (desde `video/`), que lee la tabla, el mes y la fuente del sitio armado. Las piezas compartidas están en `src/estilo/` (`papel.tsx`, `datina.tsx`, `reloj.ts`). El logo y la letra de Datina salen de `public/fuentes/`, copia de `scripts/fuentes/web/`.

## Video con voz, estilo Vox (11 de diciembre de 2026)

El autor pidió videos "estilo Vox" de unos 40 segundos que expliquen un dato, con su voz. Decisiones:

1. **Herramienta:** Remotion, en este proyecto. Sin Higgsfield ni otros servicios pagos (lo único que agregan son personajes e imágenes generadas, que la regla de imágenes no permite).
2. **Estilo:** el de la referencia de RandomAI ("Vox-Style Motion Graphics"): papel cuadriculado, tarjetas y barras de papel rasgado, titular en serif cursiva con la palabra clave resaltada en sol, rótulos condensados, cifras y fuente a máquina. Con los colores de Datina y sin fotos: todo sale del código (desde el 11 de diciembre de 2026 las imágenes de archivo son opción de cada video: "Motor Vox v2", punto 9). Boceto: composiciones `BocetoSalarios40Horizontal` y `BocetoSalarios40Vertical`.
3. **La voz manda:** primero el texto (lo escribe un programa con las cifras de los datos, `scripts/guion-voz-*.mjs`), después la grabación del autor, después el momento de cada palabra con Whisper (`node scripts/transcribir-voz.mjs`, instalado en `C:\Users\<usuario>\whisper-datina`) y recién ahí las escenas, que entran con su palabra.
4. **Voz:** grabada por el autor con el celular (no clonada). Las grabaciones van en `public/voz/` y **no se suben a git**: el video se arma solo desde la computadora del autor.
5. **Formato:** vertical, 1080x1920.
6. **Sonido:** la voz y efectos cortos (papel, máquina de escribir, sello, lápiz). Sin música (el 11 de diciembre de 2026 el autor sacó esa regla: "Motor Vox v2", punto 6). Los efectos no se bajan de ningún lado: los fabrica `node scripts/sintetizar-efectos.mjs` con ffmpeg, a partir de ruido y tonos, así que no hay licencias que anotar.
7. **Primer tema:** natalidad (la ficha "¿Cuántos chicos nacen por año?"), en lugar de salarios. Datos con `node scripts/preparar-natalidad.mjs` y texto para grabar en `guiones/natalidad-40s-voz.md`. La propuesta de escenas sobre salarios (`guiones/salarios-40s-escenas.md`) queda como ejemplo del método.
8. **Las pausas:** `node scripts/editar-voz.mjs <nombre>` deja cada pausa larga de la grabación en medio segundo y escribe la voz editada (`public/voz/<nombre>-editada.wav`, fuera de git) y el momento de cada palabra en ella (`src/datos/<nombre>-palabras-editadas.json`). Corta solo donde el volumen y Whisper coinciden en que no hay voz. Whisper adelanta la palabra que sigue a un silencio (puso "¿Cuántos" casi 2 segundos antes de que empiece), y el programa la corre al comienzo de la voz. El original no se toca. Ojo: una palabra que Whisper puso dentro de una pausa cortada pasa al comienzo de la frase siguiente (en natalidad, el "menos" después de "66,3%" cae sobre "En los 38"). Antes de usar una palabra como momento de una escena, mirar su tiempo en el archivo editado.
9. **Cada escena entra con su palabra:** `cue("palabra", { vez, antes })` de `src/videos/natalidad40/tiempos.ts`. Si la palabra no está, o los datos ya no son del año que dice la grabación, el video no se arma.
10. **Cierre:** `CierreSol` acepta `velocidad`. En los videos de 40 segundos va a 1,5 (100 cuadros).
11. **Segunda vuelta (11 de diciembre de 2026, pedido del autor):** en lugar de personas, **chicos** (un nene, una nena con colitas y un nene que saluda, que se alternan) en **naranja** (`#f0861a`, del lado del sol de la paleta; para texto, `#a85300`), y los que faltan como siluetas del color del papel. El mapa va **matizado por la natalidad de cada jurisdicción**: primero la de 2014 y, cuando la voz dice "bajó", una por una pasan a la de 2024, con escalones más juntos donde caen las tasas de cada año para que se vean las diferencias. Las escenas cambian con una hoja de papel rasgado que entra desde la derecha, y dentro de cada escena la cámara se acerca un 3%.
12. **Himno:** el final del Himno Nacional entra despacio bajo "Datina" y sube cuando termina la voz. Desde el 12 de diciembre de 2026 es la frase final entera (con el acorde final, 7,1 s), elegida por el autor entre cuatro tramos porque los últimos 4 segundos sonaban poco: entra 3 segundos antes de que termine la voz y el video se alarga hasta que termina (Natalidad40 pasó de 40,3 a 43,2 s). La grabación es de la Banda de la Marina de los Estados Unidos, de dominio público (origen en `public/sonidos/ORIGEN.md`), y desde el 12 de diciembre de 2026 el cierre no lo nombra (ver el punto 15). El Decreto 10.302/1944 pide la versión de Esnaola solo en actos oficiales y no prohíbe usar un fragmento.
13. **Voces sintéticas rioplatenses, para comparar con la del autor:** `scripts/voz-sintetica.py` lee el guion con alpa-es o TTSLibre (las dos de Francisco Carlos Erra en Hugging Face, entrenadas con OpenSLR 61, grabaciones de voluntarios porteños publicadas por Google con licencia CC BY-SA 4.0). Se instalan aparte, en `C:\Users\<usuario>\tts-datina` (un entorno de Python con PyTorch para procesador). Ninguna lee cifras: el programa las pasa a palabras. Un video con una de estas voces nombra el corpus en el cierre. No se probaron Piper (es_AR-daniela), porque el autor prefirió buscar otras, ni las voces de Microsoft, que tienen condiciones dudosas para publicar.
14. **La voz elegida: Claudio Antoci, de ElevenLabs (11 de diciembre de 2026).** El autor descartó alpa-es y TTSLibre, pagó ElevenLabs (plan Creator) y eligió a Claudio Antoci (voz de la biblioteca, hombre adulto, acento rioplatense) entre cuatro muestras de la frase de las cifras: Claudio Antoci, Nicolás, Azul María y Myrna. Modelo `eleven_v4`, el más natural en español. La lee `node scripts/voz-elevenlabs.mjs natalidad claudio --velocidad 1.12` (la clave, en `video/.env`, que no se sube: la guarda `npx -y @elevenlabs/cli@latest onboard init`) y después `node scripts/editar-voz.mjs natalidad-40s-claudio`. Decisiones:
    - **Sin Whisper:** el momento de cada palabra sale de los tiempos por carácter que devuelve ElevenLabs. En el JSON las palabras quedan escritas como en el texto ("2014", "46,8%"), que es como las busca `cue()`.
    - **Las cifras se mandan en palabras** ("dos mil catorce", "cuarenta y seis coma ocho por ciento"), que el programa escribe solo. Con dígitos, ElevenLabs lee bien pero reparte mal los tiempos: le dio a "2014" 0,16 s y el "dos mil catorce" quedó dentro de la palabra siguiente. "OCDE" se manda como "o ce de e" (`DECIR` en el programa).
    - **Velocidad:** `eleven_v4` no tiene ajuste de velocidad y lee con pausas cortas (`editar-voz.mjs` no encontró ninguna de más de medio segundo). La lectura duraba 42,5 s, así que el audio se acelera un 12% con ffmpeg (`atempo`, sin cambiar el tono) y los tiempos se dividen por lo mismo: 37,9 s. El 11 de diciembre de 2026 el autor pidió que la frase de las madres menores dijera "en la Argentina" (venía después de la OCDE y parecía hablar de ella): con esa frase la lectura dura 39,0 s y el video 40,3 s. Solo cambió la voz: la pantalla de la escena 5 quedó igual, por decisión del autor. `--reusar` rearma con el audio ya bajado, sin gastar créditos (cada lectura completa gasta unos 713).
    - **Cierre:** a pedido del autor sale el crédito de OpenSLR (era de alpa) y queda solo el del himno. La composición `Natalidad40` usa esta voz. `Natalidad40Alpa` y `Natalidad40Autor` salieron el 12 de diciembre de 2026: leen el guion viejo, con las madres menores de 20.
15. **Segunda vuelta de sonido y cierre (12 de diciembre de 2026, pedidos del autor):**
    - **Música:** rechazó "Don Juan" ("no me gusta para nada"). No hay grabaciones modernas de música argentina con licencia que sirva (las de Commons son CC BY-SA). Eligió "Tango de Manzana", de Kevin MacLeod (CC BY, grabación moderna y limpia), entre cuatro de MacLeod: es la música de entrada de `Natalidad40`. Su licencia obliga a nombrarla: va en la descripción de la publicación (`guiones/natalidad-40s-descripcion.md`).
    - **Sin créditos en el video:** primero pidió los créditos "en el mismo color que el fondo" y después eligió sacarlos. Solo queda el de la voz sintética descartada, cuya licencia (CC BY-SA) pide nombrarla.
    - **DATINA con la letra del sitio:** el logo de los videos tiene `"wdth" 25, "opsz" 144`, como `.barra .marca` y `.pie-sitio .marca` en `scripts/datina.css`. Antes salía con el ancho normal. Cambia también la firma chica de arriba y los otros videos.
16. **Contador y transiciones (12 de diciembre de 2026, pedido del autor a partir de cinco referencias de Vox y de videos de datos):** eligió "arrancar con una cifra" y "transiciones que siguen".
    - **Contador:** desde el cuadro 0 (es la portada) se ven los nacimientos registrados de 2014. Mientras la voz pregunta, pasan los de cada año hasta 2024, uno por uno, con un tic. Son solo valores de la serie, sin cifras inventadas entre años, y llevan su rótulo y su fuente. Cuando la voz dice "2014", la cifra de 2024 se achica y baja a su rótulo de la escena 2. Por eso ese rótulo ya no se tipea cuando la voz dice "2024", y sale "En la Argentina," de la escena 1, porque el rótulo del contador ya lo dice.
    - **Transiciones:** de los chicos al mapa, la cámara entra por el último chico naranja y sale en el mapa. Del mapa a la OCDE, entra por Tierra del Fuego. De la OCDE a las madres, el papel se parte en dos (`PASOS` en `Natalidad40.tsx`). La hoja que entra desde la derecha (`HojaQueEntra`) queda para los otros videos.
    - **Escena 5:** los chicos entran con el titular y no 2 segundos después, y la pantalla ya no queda casi vacía.
    - **Imagen:** pidió dos opciones, gris claro y oscuro como Vox, y eligió la gris clara. El mapa va en grises, con escalones más juntos donde caen las tasas de 2024, y en color solo lo que nombra la voz: Tierra del Fuego en sol. Los chicos siguen en naranja y la OCDE en violeta. La fuente va debajo del título, en cursiva y más grande (`Fuente` con `arriba`). En la portada va debajo del contador, porque el título todavía no está. La escena 5 espera el guion nuevo del final.
    - **Final por edades (12 de diciembre de 2026):** la frase de las madres menores de 20 quedaba sin contexto. El autor pidió verlo por edad de la madre, con una mirada de dato y en preguntas, sin palabras como "falta". Eligió la "B": "¿En qué edades bajó más? En todas, y más cuanto más joven la madre. ¿A qué edad se tienen hijos hoy?", y el grupo con más nacimientos de cada año. Los nacimientos por edad salen de los archivos de la DEIS (`datos/crudo/deis_nacidos_<año>.csv`, los mismos de la serie): `preparar-natalidad.mjs` controla que sumen lo mismo que la serie, y `guion-voz-natalidad.mjs` no escribe la frase si alguna edad no bajó, si la baja no es más fuerte cuanto más joven la madre o si el grupo con más nacimientos no cambió. La escena 5 son barras por edad en gris: primero la variación, con las menores de 20 en naranja desde que la voz dice "joven" y hasta el final, y después, apenas termina "¿A qué edad", los nacimientos de 2014 y de 2024, con el grupo de cada año en sol. El año grande y la cifra más larga quedan dentro de la zona segura de la derecha. La edad sin especificar va aparte, en una línea debajo. Con la lectura nueva (45 s) y la frase del himno, el video dura 49,2 s.

## Motor Vox v2 (diciembre de 2026)

Reglas para los videos con voz desde el 11 de diciembre de 2026. Salen de cuatro prompts del autor, revisados y ejecutados en orden (`video/prompts/motor-v2.md`, con lo que encontró cada uno). No cambian ninguna medida de `01-base.md` ni de `02-movimiento.md`: donde parecen chocar, gana la guía medida y se dice abajo. Cada regla dice qué pieza de `src/estilo/` la cumple.

1. **Cifras:** solo con `src/estilo/textos.ts` (`n0`, `n1`, `pct`, `variacion`), las mismas reglas del sitio: "10%" y no "10,0%", coma decimal, punto de miles y el signo menos tipográfico ("−46,8%"). Ningún componente arma una cifra por su cuenta. Prueba: `node scripts/prueba-textos.mjs`.
2. **Zonas seguras** en vertical: `src/estilo/zonas.tsx` (hoy arriba 180, abajo 320, izquierda 60 y derecha 130 píxeles de 1080x1920). Son **aproximadas**: no se encontraron medidas publicadas para las publicaciones comunes de ninguna red. La fuente de cada escena va encima de `yFuente`. En horizontal no hay zonas.
3. **Movimiento:**
   - Las entradas combinan dos propiedades o más (por ejemplo, posición y escala) y nunca son lineales: `spring()` o una curva bezier, con `clamp`. Quedan afuera los movimientos que `02-movimiento.md` mide como lineales, por ejemplo el acercamiento lento de espera, el subrayado a mano, el contador, la caja que se barre, el foco y la barra de marcador.
   - Las salidas son más rápidas que las entradas (ver "Salidas" en `02-movimiento.md`).
   - Escalonado: de 8 a 18 cuadros entre elementos en grupos de hasta 6. En grupos grandes, los valores de `02-movimiento.md` (con las 24 jurisdicciones, Natalidad40 usa entre 0,5 y 0,7 cuadros por provincia).
   - Todo a 12 poses por segundo, también la cámara, los fundidos y los trazos (`01-base.md`, "Cadencia").
   - Cámara con `<CamaraEditorial>` (`src/estilo/camara.tsx`): acercamiento lento como lo mide `01-base.md` (+0,5 a +0,7% por segundo) y al menos una escena quieta por video.
   - En el cuadro 15 algo ocupa la mitad de abajo, para que la vista previa de la red no muestre medio cuadro vacío. Natalidad40 no lo cumple del todo: desde el 12 de diciembre de 2026 el contador de nacimientos llena el centro, pero la mitad de abajo sigue vacía hasta que entra "CADA VEZ MENOS". Queda pendiente.
4. **Texturas y trazos que hierven** con `hervido(frame, 3)` de `reloj.ts`: cambian 10 veces por segundo (`<TexturaPapelViva />` en `papel.tsx` y `<TrazoMarcador hierve />` en `trazos.tsx`). La textura duplica el tiempo de exportación: solo donde se note.
5. **Economía:**
   - El sello no repite la cifra del titular.
   - Cada rótulo se ve entero al menos 1,2 s (36 cuadros) antes de su corte. Complementa `01-base.md` ("Las anotaciones y rótulos de una escena no cruzan el corte"). Excepción aceptada por el autor el 12 de diciembre de 2026: en Natalidad40, "CADA VEZ MENOS" se leía unos 0,6 s (medido antes del contador de la portada) y queda así, porque la voz lo dice al mismo tiempo.
   - Una metáfora visual por video, salvo que la repetición sea a propósito: Natalidad40 usa los chicos en las escenas 2 y 5 (punto 11 de "Video con voz").
6. **Sonido:**
   - Voz con la cadena de `scripts/editar-voz.mjs` (pasaaltos, compresión suave y −14 LUFS, sin cambiar la duración) y efectos fabricados con `scripts/sintetizar-efectos.mjs`.
   - **Música de fondo opcional.** El 11 de diciembre de 2026 el autor sacó la regla "sin música" (cambia el punto 6 de "Video con voz"). Solo con dominio público, CC0 o CC BY, nada con NC, ND ni SA, registrada en `src/estilo/musicas.ts` y con su origen en `public/sonidos/ORIGEN.md`. Se prepara con `node scripts/preparar-musica.mjs` y va baja (`musica-curva.ts`: un 10% del volumen de la voz, menos mientras habla, y se apaga antes del Himno). Una CC BY se nombra en la descripción de la publicación, no en el video (decisión del 12 de diciembre de 2026, "Video con voz", punto 15).
   - El final del Himno, en el cierre ("Video con voz", punto 12).
   - La mezcla final se deja en −14 LUFS y −1,5 dB de pico con `node scripts/masterizar.mjs out/<video>.mp4`.
7. **Subtítulos:** `src/estilo/subtitulos.tsx`, con las correcciones de cada voz (`CORRECCIONES`) y apagados de entrada (decisión del 11 de diciembre de 2026). Se encienden por video con `mostrarSubtitulos`.
8. **Firma y fuente dentro de la zona segura** en vertical. Es una decisión del 11 de diciembre de 2026 y cambia el punto 4 de las "Decisiones del autor (1 de diciembre de 2026)": la firma sigue arriba a la derecha, pero más abajo. Se activa con la opción `zonaSegura` de `FirmaDatina` y `cajaFuente()`: encendida en cada video nuevo y apagada en los anteriores hasta rehacerlos, porque en ellos la fuente subida pisa los gráficos.
   - **Estado de Natalidad40 (12 de diciembre de 2026):** sigue con `zonaSegura` apagada. Las escenas se rehicieron para la zona segura en una rama aparte (`claude/natalidad40-zona-segura-f7761c`, con las zonas 250, 480, 100 y 170 que eligió el autor). Al verlo, al autor no le gustó y cerró esa rama sin subirla, y Natalidad40 siguió en `claude/remotion` con las escenas de siempre. Por eso `zonas.tsx` conserva las medidas de antes. Desde la opción A (mismo día) la fuente de las escenas 1 a 4 va debajo del título y queda adentro. La hoja de contacto con guías muestra afuera la firma, las últimas filas de chicos de la escena 2, los sellos de abajo y de la derecha, el mapa y los años del gráfico de la OCDE.
9. **Imágenes de archivo:** opción de cada video (decisión del 11 de diciembre de 2026, que cambia el "sin fotos" del punto 2 de "Video con voz"). Van con `<RecorteArchivo id>` (`src/estilo/archivo.tsx`), y cada imagen tiene su fila en `src/estilo/licencias.ts`. Un id que no está ahí no compila. Bancos y reglas: `06-imagenes.md`.
10. **Antes de exportar el video final:** `npm run inspeccionar -- <id>` y `npm run inspeccionar -- <id> --con-guias`, y mirar las dos hojas de contacto (`05-remotion.md`, "Hoja de contacto antes de exportar"). Ningún video final sale sin eso.

## Videos con lugares (12 de diciembre de 2026)

El autor pidió videos que hablen de lugares de la Argentina, comparen provincias y muestren la Antártida, con tres videos de Vox como referencia: el satélite de Vox Atlas, la foto con cifras encima y el mapa gris con color. Detalle y piezas: `src/videos/lugares/ESTADO.md`.

1. **Imágenes:** un paisaje por región y la Antártida, solo con dominio público, CC0 o CC BY (sin SA). La imagen satelital es el Blue Marble de la NASA, reproyectado con la misma proyección de las provincias para que los límites coincidan.
2. **Mapa gris:** eligió la opción G de `Maquetas.tsx`. Las 24 jurisdicciones van en un degradé continuo según cuánto bajó, con una barra de referencia, y solo las que más bajaron llevan rótulo. El rótulo va apenas afuera del mapa, a la altura de su provincia, con una línea corta. Antes había rechazado los círculos con la cifra adentro de las provincias porque las tapaban.
3. **Satélite:** eligió la opción C. El nombre y la cifra van sobre el mapa, junto a la provincia, sin cuadro, y ningún rótulo tapa las Malvinas. Probó la misma opción con el cuadro blanco y se quedó con la que no lo tiene.
4. **Puntos de referencia:** cada punto va en el centro visual de su provincia y no en el centroide. Con el centroide, Salta (que rodea a Jujuy) y Jujuy parecían la misma provincia. Si la línea de un rótulo pasaría por otra provincia marcada, sale primero hacia afuera del mapa.
5. **Comienzo de NatalidadCompleto (13 de diciembre de 2026):** el mapa gris del comienzo le pareció "un mapa gris nomás" y pidió algo más llamativo, sin tocar las jurisdicciones. Entre tres maquetas (puntos de mil nacimientos que se vacían, un contador que baja año por año y el satélite) eligió el satélite: la cámara se aleja desde dentro del país, se marca su borde y la imagen se funde en el mapa gris antes del corte. No quiso pasarle el final de Natalidad40 si había que grabar otra vez la voz.

## Comentario sobre NatalidadCompleto (13 de diciembre de 2026)

El autor recibió un comentario de otra persona sobre el video y eligió qué aplicar. El comentario elogió el video ("muy entretenido", "es re por acá") y pidió tres cosas: un formato propio, efectos de sonido cuando entra o se escribe algo, y guiar el ojo hacia lo que nombra la voz. Detalle: `src/videos/natalidad-completo/ESTADO.md`.

1. **Guiar el ojo:** cuando la voz nombra algo puntual, la cámara va hacia eso y lo demás se apaga, para que se vea primero el conjunto y después lo que importa. En NatalidadCompleto, la cámara se acerca a Tierra del Fuego y vuelve, y en las edades queda encendida solo la fila o la barra que nombra la voz, con un acercamiento chico. El foco en las líneas de la OCDE no se eligió.
2. **Sonido:** los efectos tienen que oírse. Los de NatalidadCompleto quedaban unos 20 dB debajo de la voz y quien vio el video pidió "sumar" efectos que ya estaban. Se suben, y se suma la tecla de máquina cuando se escribe cada título. El autor eligió la mezcla B entre tres del mismo tramo: los efectos 2,5 veces más fuertes que antes, unos 8 dB. Y pidió que cada caja con una cifra suene con algo que llame la atención. Primero fue un golpe de marimba de 0,4 s (`caja-dato.wav`), en lugar del pulso de 35 ms que tenía. Después de oírla pidió efectos "más llamativos": se fabricaron un pop, la campanita de una máquina de escribir y un golpe de sello, La versión 3 llevó la campanita, la más fuerte de las tres medida. Con las muestras de las otras dos, el autor eligió el golpe de sello, y pidió sacar el sonido de las seis cajas de las edades: seis golpes en 3,5 s quedaban "horribles", "insostenibles".
3. **Sin nota sobre el mapa:** la línea a máquina "La natalidad bajó en las 24 jurisdicciones, 2014 a 2024. Con su cifra, las 4 donde más bajó" sale de NatalidadCompleto. El autor entendió que es el "antetítulo" que el comentario vio genérico. La voz lo dice. La fuente debajo del título no se toca (cada cifra con su fuente y año a la vista).
4. **Formato propio, en los próximos videos:** el comentario dijo que el formato (el mapa que se acerca y se aleja, la cajita amarilla, las mismas letras) se ve en muchos videos hechos con IA, y sugirió partir de esta base hacia formatos distintos. El autor eligió encararlo en los videos que vienen, no en este.
5. **NatalidadCompleto queda con su voz y su duración:** ninguno de estos cambios pidió leer la voz otra vez.
6. **Letras grandes en los cuadros:** después de ver la versión final pidió agrandar las letras del cuadro blanco de la Argentina al comienzo ("queda pequeñísimo"). Las del detalle de dos años (`DetalleAnios`) miden de 0,019 a 0,024 L en los rótulos y 0,042 L en las cifras: para él son demasiado chicas. En NatalidadCompleto van de 0,026 a 0,036 L y 0,063 L, con las barras debajo de las cifras. En los videos que vienen, los rótulos de un cuadro no bajan de unos 0,033 L.

## Otros datos: pensiones por invalidez y petróleo (13 de diciembre de 2026)

El autor pidió "videos de otros datos: petróleo, discapacidad, etc". Se hicieron dos, con el formato de NatalidadProvincias (mapa gris con degradé, voz de Claudio Antoci a 1,12, "Tango de Manzana" y el Himno), y los demás temas quedan para que los elija. Detalle de cada uno: `src/videos/pensiones-invalidez/ESTADO.md` y `src/videos/petroleo/ESTADO.md`.

1. **Más que un mapa:** sobre los primeros textos, que eran solo el mapa, pidió hacerlos "entretenidos, gancheros". Petróleo empieza por "¿Es la Argentina un país petrolero?" (su parte del mundo y seis años de Vaca Muerta) y pensiones por cuánto crecieron desde 2001. Cada video tiene dos o tres partes, cada una con su pregunta.
2. **Sin la comparación con una guerra:** pidió comparar las pensiones con las de alguna guerra. Esa comparación es la de una de las partes del debate político y el dato no la sostiene (el Reino Unido de 1922 tenía 21,6 pensiones de guerra cada mil habitantes y la Argentina hoy, 24,7): eligió dejarla afuera.
3. **Piezas que comparten:** `src/videos/otros-datos/voz.tsx` tiene lo que NatalidadCompleto escribe adentro (la voz comparada palabra por palabra con el texto, `cue()`, el orden de los momentos y el bloque de sonido). `MapaGrisAnimado` y `disposicionGris` suman `alCostado`, para poner los rótulos al costado del mapa cuando arriba no entran: los videos anteriores dan los mismos cuadros.
4. **Cuadro 15:** las barras de pensiones y los cien cuadrados de petróleo entran con la pregunta, para que la mitad de abajo no quede vacía en la vista previa.
5. **Efectos que se oyen:** como en NatalidadCompleto (sección anterior, punto 2), los efectos se multiplican por el mismo nivel provisorio (`NIVEL_EFECTOS` en `src/videos/otros-datos/voz.tsx`, 2,5) y cada palabra de los títulos lleva la tecla. Cuando el autor elija el nivel entre las tres mezclas, cambia en los dos lugares.
6. **Pendiente del autor:** estos dos videos se armaron con el formato de NatalidadProvincias, que el autor aprobó en esta sesión. La sesión del comentario sobre NatalidadCompleto anotó, el mismo día, que los próximos videos busquen un formato propio y que la cámara vaya a cada cifra que nombra la voz. Queda que el autor diga si estos dos quedan así o se rehacen con otro formato (la voz sirve igual).

## El petróleo con otro formato: el viaje del barril (13 de diciembre de 2026)

Sobre el primer video del petróleo el autor pidió "dando una vuelta de tuerca" cigüeñas ("vigías"), torres, fotos de Neuquén y la Patagonia, y un barco hacia el principal comprador. Se hizo un video nuevo, `PetroleoViaje`, y el primero quedó como estaba. Detalle: `src/videos/petroleo-viaje/ESTADO.md`.

1. **Una metáfora, el barril:** el puesto en el mundo con cien barriles, cada año como una columna de barriles y Neuquén como siete de diez. Las cifras sin la caja amarilla.
2. **El lugar con fotos libres:** dos fotos CC BY 3.0 de Gervacio Rosales de Añelo (Neuquén), en `licencias.ts`. Las cigüeñas, la torre y el barco se dibujan en el código: las fotos libres de cigüeñas argentinas son CC BY-SA.
3. **El barco reemplaza los diez años:** quién compra el petróleo crudo que se exporta (INDEC, en dólares), con un petrolero de Bahía Blanca a Houston por el recorrido estimado de Rutas comerciales, aclarado en pantalla. La voz dice "compra", no "consume": casi todo el petróleo se refina en el país. Chile, el segundo, sin recorrido.
4. **Pendiente del autor:** que lo mire y diga si este formato sirve para los próximos videos, y si las cigüeñas dibujadas alcanzan o prefiere otra cosa.

## El formato del petróleo para las pensiones y las máquinas nuevas (13 de diciembre de 2026)

Después de ver `PetroleoViaje` el autor dijo del formato "me gusta" y pidió dos cosas: hacer las pensiones con el mismo formato y rehacer las máquinas del petróleo ("no están buenas, tiene que estar más pro, elaborada"). Detalle: `src/videos/pensiones-mil/ESTADO.md` y la última sección de `src/videos/petroleo-viaje/ESTADO.md`.

1. **El formato aprobado:** una sola unidad que se repite en todo el video (el barril, el cuadrito), el lugar de verdad al comienzo, la hoja que sube y lo tapa, las cifras en Anton sin caja y la cámara a la provincia. Responde al pendiente de la sección "Otros datos" (punto 6) y del viaje del barril (punto 4).
2. **Las máquinas dibujadas, con oficio:** ilustraciones planas de costado con luz, base y sombra, sombra en el piso y mecánica legible. Los dibujos simples de la primera versión no alcanzan.
3. **Pensiones, sin foto:** ninguna foto libre del Chaco sirve. El lugar es el satélite de la NASA, que se aleja del Chaco al comienzo y llena Chaco en el mapa. El video nuevo, `PensionesMil`, usa la voz del primero sin grabar otra, y `PensionesInvalidez` queda como estaba.
4. **Cuadritos neutros:** ni personas ni sillas de ruedas para contar pensiones.

## Las máquinas del petróleo en collage y un guion nuevo para las pensiones (14 de diciembre de 2026)

1. **Collage, no dibujo:** el autor rechazó también las máquinas dibujadas con oficio: "tiene que ser en formato bricolaje o collage con textura de imágenes reales que pueden ser antiguas", con dos referencias de Instagram (recortes de papel animados y texturas de imprenta). Las máquinas pasan a ser recortes de fotos de dominio público (una cigüeña de Texas de 2014 y la torre del primer pozo de Comodoro Rivadavia, de 1907), en una sola tinta con grano y borde de papel, movidos como títeres a 12 poses por segundo. Se rehízo solo el comienzo para que lo apruebe, con dos fondos para elegir: la foto de Añelo a sangre o la foto rasgada sobre papel. Detalle: última sección de `src/videos/petroleo-viaje/ESTADO.md`.
2. **Pensiones, guion nuevo:** del texto de las pensiones le gustó solo cuánto crecieron desde 2001. Pidió las provincias en números absolutos (la que más y la que menos, "como hiciste con las otras") y no cada mil, cerrar con otro dato, un texto más largo y trabajado, y comparar con otros países: el Reino Unido y "algún país en guerra también". Revierte la decisión del 13/12 de dejar afuera la comparación con una guerra (sección "Otros datos", punto 2): la pidió dos veces. Para que no quede como el argumento de una de las partes del debate (la usaron Manuel Adorni en 2024 y Santiago Caputo en 2026), va un caso de guerra entre varios países de hoy, cada uno con lo que cuenta, sin conclusión y con la aclaración de que los programas se parecen pero no son iguales.
3. **Excepción a "ninguna cifra a mano":** las cifras de otros países no están en el sitio. Van en `src/datos/pensiones-otros-paises.json`, transcriptas de la fuente original con su fecha, su población y lo que cuenta cada una, y las lee `scripts/guion-voz-pensiones-mil.mjs`. Las de la Argentina siguen saliendo del sitio. La voz del primer video no se toca: el texto nuevo se graba solo con la aprobación del autor.
4. **El fondo de papel y todo el petróleo en collage:** el autor eligió el fondo de papel con la foto rasgada ("me gustó la b"). Con eso la lupa de Añelo y el barco pasaron también a collage: la lupa con los mismos recortes del comienzo y el barco con un recorte de perfil del petrolero Standard Arrow (1916-1917, dominio público), que va derecho por el recorrido y se da vuelta como una tarjeta al doblar por Brasil. El nombre del barco y la letra de la chimenea se taparon para que no se lea ninguna marca. De `maquinas.tsx` el video usa solo el barril y los aros: los dibujos de la cigüeña, la torre y el barco quedan en el archivo, sin uso.
5. **Pensiones, grabado y armado:** aprobó el texto ("avanzá también con el de pensiones"), con Gran Bretaña en 1922 como única comparación de guerra (Hansard da oficiales, enfermeras y soldados por separado y "aproximados": suman los 923.400 de la tabla). Las provincias van en filas con barras en números absolutos (las que se comparan, en gris), los países en el orden de la voz con lo que cuenta cada uno y una barra que crece con las pensiones por habitante, 1922 en una tira de papel viejo con la barra rayada, y el cierre con las 24 jurisdicciones que bajaron. Se exportó a un archivo nuevo para comparar con el anterior. Detalle: `src/videos/pensiones-mil/ESTADO.md`.
6. **La voz lee "cuarenta y un habitantes":** `voz-elevenlabs.mjs` corta "uno" en "un" delante de habitantes, años, países y millones (no en "puesto 21 del mundo"), y lee CABA como "Caba". Los textos ya grabados se mandarían igual.

## Por qué te importa, la letra B y la fuente abajo (14 de diciembre de 2026)

1. **Por qué te importa:** una persona que vio los videos escribió que quería saber por qué le importan los datos y en qué la afectan. El autor eligió: el ángulo según lo que sostiene cada dato (natalidad: los chicos de 5 a 14 años en 2040, `chicos_escuela_provincias`; petróleo: los dólares de los combustibles; salarios: el tuyo frente a otra provincia o a 2017; pensiones: a cuántos alcanza y quién puede pedirla, nunca "lo pagás vos", que es el encuadre de una parte del debate), "vos" en todo el video, ese gancho en los primeros 3 segundos y un llamado a Datina al final ("Conocé más datos de tu provincia en Datina": "Conocé" no va en los títulos, en un cierre sí). Dos datos lado a lado sí, decir que uno causa el otro no: por eso el costo de criar no va junto a la baja de nacimientos.
2. **Cada video contesta su pregunta:** otro comentario sobre el petróleo fue que "¿Es la Argentina un país petrolero?" nunca se respondía. El sitio no define "país petrolero": el video mira tres cosas (cuánto produce, si vende más combustibles de los que compra y cuánto pesa en lo que exporta) y cierra sin veredicto, con un repaso que el autor aprobó ("Entonces: el número 21 del mundo, que vende más combustibles de los que compra y para el que el petróleo es lo segundo que más exporta") y la pregunta para los comentarios.
3. **Una sola pregunta y un hilo:** un tercer comentario pidió un guion "más audiovisual": a lo sumo una pregunta al comienzo bien enunciada, o todas anunciadas al inicio, después un hilo sin cortarlo con otra pregunta y su respuesta, y una conclusión que empiece con "Entonces". Revierte "cada una con su pregunta" (sección "Otros datos", punto 1). El texto del petróleo lo escribe `scripts/guion-voz-petroleo-preguntas.mjs` (con `scripts/preparar-petroleo-preguntas.mjs`, que suma la balanza energética y los complejos exportadores del sitio) y se grabó con Claudio Antoci a 1,12: 86 s. Falta rehacer la escena: cada animación de `PetroleoViaje` entra con una palabra de la voz vieja, y hay dos partes nuevas (los dólares de los combustibles y lo segundo que más exporta, detrás de la soja).
4. **La letra B:** al autor le dijeron que las letras chicas no se leían (iban de 0,0175 a 0,027 L). Entre dos juegos, A (nombres a 0,034 L) y B (0,04 L), eligió B para `PensionesMil` y `PetroleoViaje`. `LETRAS` guarda A para comparar.
5. **La fuente abajo, chica y resumida:** pidió la fuente "abajo del todo cuando no se superponga con imágenes o información y lo ponés en pequeño", después "pequeñas, resumidas y abajo" y por último "entre paréntesis el año". Va a 0,025 L (excepción al piso de los rótulos), con el organismo y el año de lo que se muestra de él ("Fuente: Secretaría de Seguridad Social (2001 a 2026)"), y la entera en `guiones/<tema>-descripcion.md`. Tres quedan más largas porque ningún rótulo dice su período: Neuquén ("doce meses hasta agosto de 2026", dos renglones: en la nota del 7 de cada 10 no entraban), el mapa de pensiones ("mayo de 2026") y otros países ("Fuentes oficiales de cada país (1922, 2025 y 2026)"). La del barco perdió "en dólares de cada año", que queda en la descripción: con eso eran tres renglones y tapaba a Chile.
6. **Renglones parejos:** pidió "balanceá un poco más el texto". Se leyó como el corte de los renglones: `ConLetra` pone `textWrap: "balance"` y el navegador reparte las palabras para que el último renglón no quede con una sola ("De cada / 10 barriles"). Deja la misma cantidad de renglones, así que `renglones()` y los controles de "no entran" siguen valiendo.
7. **Exportado:** `out/otros-datos/pensiones-mil-v3.mp4` (y su `-master`). `PetroleoViaje` no se exportó: espera la escena nueva con la voz nueva.

## Natalidad y pensiones con una sola pregunta (14 de diciembre de 2026)

Después del petróleo el autor pidió "pasá al de natalidad y el de pensiones de discapacidad", con el mismo formato. Detalle: `src/videos/natalidad-preguntas/ESTADO.md` y `src/videos/pensiones-preguntas/ESTADO.md`.

1. **Videos nuevos, los aprobados quedan:** `NatalidadPreguntas` y `PensionesPreguntas` son copias de `NatalidadCompleto` y `PensionesMil`, que quedan como estaban. Cada uno con su voz nueva (Claudio Antoci a 1,12: 79 s y 103 s), la pregunta fija arriba todo el video, la parte del hilo debajo y "Entonces" con las respuestas, sin veredicto.
2. **Sin "Si vivís en...":** en los dos se sacó el gancho personal, como en el petróleo.
3. **La pregunta para los comentarios:** natalidad, "¿Vos por qué creés que nacen menos chicos?", después de que los datos no dicen las causas. Pensiones, "¿Qué otro dato querés que miremos? Dejalo en los comentarios", que eligió el autor: pedir una opinión sobre pensiones podía leerse como tomar partido.
4. **Las cifras nuevas de la voz, con control:** "casi a la mitad" y "casi el triple que en la OCDE" (natalidad) y "más que en Uruguay, Chile y España, y menos que en Gran Bretaña" (pensiones) salen de los datos, y los generadores del guion y los videos frenan si dejan de ser ciertas.
5. **La pregunta de pensiones, más chica:** "¿Cuántas pensiones por invalidez paga el Estado?" va a 0,062 L en tres renglones (con la letra de siempre eran cuatro) y, después del satélite, sin su hoja. Las filas de las provincias y de los países van más finas y más juntas que en `PensionesMil` para entrar debajo de la pregunta y la parte.
6. **La música, hasta el Himno:** "Tango de Manzana" era un recorte de 44 s, y en los videos de más de 44 s (los de otros datos, NatalidadCompleto y NatalidadPreguntas, de 50 a 107 s) la segunda mitad iba sin música. El autor: "Sí, que siga". No se repite el recorte (se oiría el corte cada 44 s): el archivo es ahora la grabación entera, del mismo original y con la misma ganancia, así que sus primeros 42 s dan idénticos y los videos ya aprobados no cambian hasta ahí. No cambió nada del código: `musica-curva.ts` ya la apagaba antes del Himno. Se volvieron a exportar `NatalidadPreguntas` (v2), `PensionesPreguntas` (v2) y `PetroleoPreguntas` (v5) con la misma imagen y el sonido nuevo, y el 15 de diciembre, a pedido del autor ("Sí, rehacelos"), `PensionesMil` (v4) y `NatalidadCompleto` (v6). En estos dos, antes de mezclar, el sonido armado de nuevo con la música de 44 s dio igual al exportado en todo el largo (solo el ruido de la compresión): nada de lo que suena había cambiado. Los demás (`PensionesInvalidez`, `Petroleo` y `PetroleoViaje`) la toman cuando se vuelvan a exportar.

## La atención: una prueba con Natalidad (15 de diciembre de 2026)

El autor recibió una devolución: los videos y los datos están bien, pero "falta un poco de ritmo" y "más hook", en la voz y en los ganchos. Pidió "investigar mucho más las reglas de la atención y de instagram para iterar y mejorar". La investigación y las medidas de los tres videos de una sola pregunta están en `ATENCION.md`, y las medidas se repiten con `scripts/medir-atencion.py`. Sobre eso eligió, para una prueba con Natalidad que no se publica:

1. **"Cifra a los 3 s":** el primer cuadro ya muestra el mapa claro, la pregunta escrita entera y la cifra de 2014 grande. La voz dice la pregunta y enseguida "casi la mitad que hace diez años". La pregunta sigue siendo el título, pero deja de escribirse palabra por palabra.
2. **"Un cambio por frase":** dentro del mismo tema (la cámara va a lo que se nombra, entra la cifra grande o cambia el encuadre), ningún tramo de más de 5 o 6 s sin un cambio grande. En la prueba reemplaza "llegada, una o dos acciones y espera". El umbral es nuestro: no hay estudios con un número.
3. **"Tres tomas cortas":** la misma voz, para escuchar sin saber cuál es cuál. Una como hoy, una con una pausa antes de la cifra y una palabra marcada por frase, y una más expresiva (stability más baja).
4. **Además:** "Final de 6 a 7 s" (la pregunta para los comentarios y Datina en una sola frase, con el Himno debajo), "Versión de 60 segundos" para comparar con la de 83 s, y "Bajar 4 o 5 referencias" para medirlas igual que los nuestros, diciendo antes el tamaño.

## Tres cuentas de Instagram: la descripción, el corte de Vox y los diseños alternados (15 de diciembre de 2026)

El autor pasó tres reels (Kallaway, Chris Moran y seo.bros), un video largo de Kallaway en YouTube sobre los ganchos y un texto con su marco de los "ladrillos", y pidió mirar todo lo que esas cuentas publicaron en los últimos 14 días. El análisis está en `estilo/fuentes/informe-v8-instagram-atencion.md` y el resumen, en `ATENCION.md`, punto 9. Todo es nivel C. Sobre eso eligió:

1. **La descripción con el texto de la voz:** la pregunta en la primera línea, el texto entero de la voz, la pregunta para los comentarios y los créditos al final. Reemplaza la descripción con solo los créditos, y sirve también a quien mira sin sonido. La arma la habilidad `descripcion-reel` (`.claude/skills/` en la raíz del repositorio).
2. **El corte por coincidencia, probado aparte:** una escena de prueba de pocos segundos, del satélite al mapa gris con el mismo encuadre y el corte en el momento más rápido del acercamiento, antes de decidir si entra al catálogo de transiciones como T15. No toca NatalidadPrueba, que ya prueba otras cosas.
3. **Alternar dos o tres diseños de pantalla, en una maqueta:** en lugar de llenar siempre el mismo plano. Se mira antes de que entre a un video.
4. **Más adelante:** los lazos abiertos entre partes (cada parte termina con una frase que abre la siguiente). Siguen como propuesta.
5. **Sin elegir:** las figuritas por frase. Siguen como propuesta.

Lo que el informe no recomienda (pedir comentarios a cambio de algo, promesas con superlativo, sacar los signos de la pregunta) no se le preguntó.

## La prueba de Natalidad: la toma, el comienzo corto y el final (15 de diciembre de 2026)

Después de ver la primera prueba (`out/natalidad-prueba/natalidad-prueba-v1.mp4`) y escuchar las tres tomas sin saber cuál era cuál, el autor eligió:

1. **La toma A, la de hoy** (era la toma 3 de las copias). Las tres medían casi igual: `eleven_v4` no hizo caso a los "..." y stability 0,3 no dio más variación de tono. Se anota como "la voz no cambia", no como una preferencia por un ajuste.
2. **Sacar la frase de las cifras** ("En 2014 se registraron 777 mil nacimientos. En 2024, 413 mil: 46,8% menos."), para que el mapa llegue antes. Las cifras quedan escritas en la hoja del país. Es la toma A recortada con `scripts/recortar-voz.mjs`, sin grabar de nuevo. El corte al mapa pasó de "Y" a "todo el país", porque con "Y" la caja no se veía entera 1,2 s antes de fundirse. El mapa llega a los 5,4 s, y no a los 13,7 s.
3. **El final 2:** "Contanos en los comentarios por qué creés que nacen menos chicos. Más datos, en Datina." (se recomendaba el 1). Queda en el texto del guion corto, sin grabar.
4. **Bajar las referencias** con yt-dlp, instalado desde PyPI, sin iniciar sesión ni cookies, primero las versiones de YouTube Shorts y fuera del repositorio. Fueron cinco, 15 MB en total. Las medidas están en `ATENCION.md`, punto 1.

El guion corto empieza igual que la prueba (`guiones/natalidad-prueba-voz.md`). La revisión con `revisar-guion-video` propuso otro "Entonces", que diga cuántos nacieron en 2024 y deje "casi la mitad" solo para el país, porque las de 40 años o más bajaron 20,2% y no la mitad. También sacó el "38" escrito a mano de "los 38 países de la OCDE". "La madre" en las edades no se tomó: el autor pidió no decirlo el 13/12/2026.

## El guion corto, grabado: NatalidadCorto (15 de diciembre de 2026)

Con el "Entonces" nuevo citado entero ("Entonces: en 2024 se registraron 413 mil nacimientos, casi la mitad que hace 10 años. La baja llegó a las 24 jurisdicciones y a todas las edades."), el autor respondió "Sí, grabalo".

1. **Una sola grabación,** con los ajustes de la toma A (Claudio Antoci, `eleven_v4`, 1,12, stability 0,5): 1.068 caracteres y 56,8 s de voz, como se había calculado. Toda la voz es nueva, también el comienzo, que no se recortó de la prueba.
2. **El video,** `NatalidadCorto` (detalle en `src/videos/natalidad-corto/ESTADO.md`):
   - el comienzo de NatalidadPrueba v2
   - el medio de NatalidadPreguntas (Tierra del Fuego, la OCDE y las edades)
   - la hoja de "Entonces" con tres respuestas (la primera, cuántos nacieron en 2024)
   - el final 2, con la frase del Himno desde "Contanos".
   - Dura 59,7 s.
3. **Lo que cambió para que entre:**
   - La cámara va a Tierra del Fuego y se queda hasta el corte a la OCDE: para volver no había tiempo, porque la caja de cuánto bajó no se habría visto entera 1,2 s antes del corte.
   - La hoja de "Entonces" sube con "en 2024" y no con "Entonces", por la misma regla, con la marca del último grupo de edad.
   - El detalle de Tierra del Fuego sube 0,06 H: con su caja, tapaba las Malvinas.
   - Las filas de las edades entran cada 8 cuadros y no cada 20: con esta voz, el foco en las más jóvenes llegaba con medio gráfico sin dibujar, y las últimas filas se apagaban y volvían a encenderse en menos de un segundo (versión 1). La versión 2 es la que va.

## El corte por coincidencia: alejarse (15 de diciembre de 2026)

Entre las tres pruebas del corte por coincidencia (`src/videos/corte-coincidencia/`, tres clips de 4,4 s sin texto ni sonido), el autor eligió "A, alejarse":

- la cámara se aleja del satélite
- en su pose más rápida corta seco al mapa gris
- el mapa gris termina de alejarse y frena en su lugar de siempre.

No eligió acercarse ni el fundido de hoy. Al acercarse, el salto en el corte era de solo un 2,5%, por el borde de la imagen de la NASA.

1. **Entra al catálogo de transiciones como T15** (`estilo/03-transiciones.md`), con los valores de la prueba: de 1,8 a 1 en 12 poses, con el corte en un salto del 11%. Son nuestros, no se midieron en el video de Vox.
2. **Todavía no está en ningún video.** NatalidadCompleto, NatalidadPreguntas, NatalidadPrueba y NatalidadCorto siguen con el fundido de 14 cuadros hasta que se pruebe en su arranque, donde el satélite tiene encima la hoja del título.

## Guion de natalidad con técnica y ganchos (15 de diciembre de 2026)

El autor vio NatalidadCorto con el corte por coincidencia y respondió: "el guion es una cagada". Pidió:

- **una técnica de guion para este tipo de video,** con ganchos que sigan una metodología, no sueltos
- **lenguaje variado:** "repetís mil veces bajó, bajaron", con sinónimos
- **una flecha de baja que llame la atención**
- **el zoom del comienzo** y, "quizás", nubes medianas de collage sobre el satélite
- **todo sobre NatalidadPreguntas v2,** el video que más le gustó (`out/otros-datos/natalidad-preguntas-v2-celular.mp4`, que guardó como "Elegido natalidad.mp4").

**Lo propuesto, sin aprobar todavía:**

- **El guion:** `scripts/guion-voz-natalidad-ganchos.mjs` (`guiones/natalidad-ganchos-voz.md`). Usa "Y, Pero, Entonces" (ABT, de Randy Olson), el gancho con su tamaño en 3 s, lazos abiertos al final de cada parte, una cifra con escala humana ("por cada 10 que nacían entonces, ahora nacen poco más de 5") y un cierre en espejo. El programa frena si "bajar" vuelve o si otro verbo de la caída se repite más de dos veces.
- **Las nubes y la flecha:** en una maqueta de cuadro fijo (`MaquetaNubesFlechaCurva` y `MaquetaNubesFlechaRecta`, `out/natalidad-ganchos/maqueta-nubes-flechas.png`).

La voz no se grabó: espera su sí.

**Lo que eligió (el mismo día):**

- **El guion:** "grabalo de nuevo, pero aclará que es la ocde [...] o desarrollados, y hacelo más corto". La OCDE se presenta como "los 38 países de la OCDE, la mayoría desarrollados", y el guion quedó en 16 frases y 200 palabras (71,4 s de voz, contra 79 de la v2).
- **La flecha:** curva, del final de la barra de 2014 al final de la de 2024, dibujada de la cola a la punta en 10 cuadros cuando la voz dice "413 mil", en el color del borde del sol (nunca rojo).
- **Las nubes:** "que se muevan". Tres nubes de papel recortado (dibujadas en el código, sin imágenes de afuera) derivan despacio y, cuando la cámara se aleja, se achican más rápido que la Tierra.
- **El zoom:** "se va con el corte". Con "Por cada 10 bebés" la cámara se acerca a la hoja de la Argentina y, con "Pero el cambio no fue igual en todo el mapa", se aleja con T15 y corta seco al mapa gris en "mapa". La hoja y la caja se ven hasta el último cuadro.

Se armó como `NatalidadGanchos` (`src/videos/natalidad-ganchos/`), una copia de NatalidadPreguntas, que no se tocó. En pantalla tampoco dice "bajó": "Cuánto cayó", "Menos en las 24", "Menos en todas". Los tres lazos se dicen sobre la parte que terminan y cortan en su última palabra ("mapa", "ritmo" y "edades"). Video: `out/natalidad-ganchos/natalidad-ganchos-master.mp4` (75,5 s). Espera su opinión.

Después pidió sumar en pantalla la respuesta del comienzo ("Sí, sumalo"): en los primeros 4,5 s solo se veían el título y el satélite. Ahora "Casi la mitad / que hace 10 años", con el texto de la voz, entra en un recorte de papel debajo de la hoja del título, sobre Bolivia y el Pacífico, con la caja de sol barrida en "mitad" y su golpe de sello. Va dentro de la cámara del país, así que sale sola cuando la cámara se acerca a la hoja de la Argentina.

**16 de diciembre de 2026.** Al verlo: "ahora repetís mucho menos, más que nada en la parte final, fijate de cambiar eso", y pidió nubes "más lindas, full collage, [...] algunas blancas otras grises" y mejorar la flecha.

- **El final, sin ecos:** "Entonces: en una década, los nacimientos anotados quedaron en poco más de la mitad, con retrocesos en todo el territorio y en cada grupo de edad. Estas cifras dicen cuánto, no por qué. ¿Y vos, a qué lo atribuís?". El lazo a las edades pasó a "Y donde más se nota es en las edades" (antes, "cambio" tres veces). El programa del guion ahora frena si el cierre repite una palabra de cinco letras o más de lo anterior, salvo el tema ("nacimientos") y el espejo con el gancho ("mitad"). En pantalla, las respuestas de Entonces son "−46,8%", "24 de 24" y "Todos los grupos". La voz se volvió a grabar (69,1 s).
- **Las nubes:** cinco, en cuatro papeles (blanco, gris claro, gris y gris celeste), con trama de puntos, renglones, grano o lisas, cuatro formas de bultos separados sobre una base plana, el rasgado con su fibra blanca de ancho desparejo y, en dos, un recorte más chico pegado encima.
- **La flecha:** de papel recortado como las nubes: una cinta que engorda hacia la punta llena, con borde blanco y sombra. Sale del final de la barra de 2014, da la vuelta por afuera de la hoja y llega derecho a la barra de 2024.
