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

## PISA y sueldo docente, guiones gancheros (21 de diciembre de 2026)

El autor pidió "sigamos explotando formatos populares: dos guiones gancheros de pruebas PISA en Argentina y en las provincias y sueldo docente en las provincias". Los dos siguen el de Salarios collage: una frase de portada que engancha, la pregunta de la ficha, dos o tres partes que empiezan con una pregunta y el final hacia datina.com.ar. Solo la voz: las escenas se piensan cuando el autor apruebe el texto.

1. **PISA:** `scripts/guion-voz-pisa.mjs` escribe `guiones/pisa-voz.md`. Portada: "La nota más baja de la Argentina en matemática" (frena si el último puntaje deja de ser el más bajo de la serie, que empieza en 2006). El giro: la OCDE bajó más que la Argentina desde 2006, y por eso la distancia se achicó sin que la Argentina mejorara.
2. **PISA no tiene provincias en el sitio:** la parte de las provincias usa Aprender 2025 (6° grado, la prueba nacional) y la voz lo dice. Nunca se comparan las dos pruebas.
3. **Sueldo docente:** `scripts/guion-voz-docentes.mjs` escribe `guiones/docentes-voz.md`. Portada: "Mismo trabajo, casi el triple de sueldo" (Neuquén contra Misiones, un maestro de grado con 10 años de antigüedad). Dice la suma extraordinaria de Neuquén y frena si sin ella dejara de ser la primera.
4. **Sin el cruce con Aprender:** la primera versión cerraba con el sueldo de cada provincia en septiembre de 2025 contra Aprender 2025 en matemática (correlación casi nula, 0,03, y Neuquén, la que más pagaba, en el puesto 17 de 24). El autor eligió sacarlo el mismo día: el video termina en la serie descontada la inflación y queda en unos 59 segundos.
5. **Los datos:** los dos programas leen el sitio armado de `main` (`DATINA_RAIZ`), porque el `sitio/` de esta rama es anterior al sueldo de septiembre de 2026.

## La voz grave femenina (22 de diciembre de 2026)

El autor aprobó los guiones de PISA y del sueldo docente y pidió grabarlos con una voz "grave como los últimos videos, pero de mujer".

1. **La voz:** "Datina - voz grave femenina" (`grave-femenina` en `voz-elevenlabs.mjs`), diseñada en ElevenLabs como la grave: voz femenina rioplatense, grave, de narradora de documental. De tres vistas previas (medianas de 172, 146 y 158 Hz) se eligió la tercera: grave y con más variación de tono que la segunda, que casi no cambiaba. Grabada, la mediana queda en unos 176 Hz (una voz femenina suele andar por los 200).
2. **Velocidad 1,3, no 1,12:** lee más despacio que la grave masculina (143 palabras por minuto contra 186). A 1,3, con la misma grabación (`--reusar`, sin gastar créditos), PISA dura 72,7 s y el sueldo docente 52,9 s. `editar-voz.mjs` no acortó ninguna pausa: ninguna pasa de 450 ms.
3. **Control:** Whisper (faster-whisper small) entiende los dos guiones enteros. Solo escribe "Cava" y "Neuken", que suenan igual que CABA y Neuquén.
4. **Comandos:** `node scripts/voz-elevenlabs.mjs <pisa|docentes> grave-femenina --velocidad 1.3 --estabilidad 0.3`, `node scripts/editar-voz.mjs <tema>-40s-grave-femenina` y `node scripts/usar-voz.mjs <tema> grave-femenina`. Las voces quedan en `public/voz/`, fuera de git.
5. **Segunda toma (mismo día):** el autor pidió mejorar la voz ("se traba"), que dijera la plata completa ("1 millón doscientos, o equivalente", no "1 coma 2") y "OCDE" de corrido, porque con "o ce de e" decía "ocedee". Cambios: la plata va en cifras completas redondeadas a decenas de miles ("1.400.000 pesos", que la voz lee "un millón cuatrocientos mil pesos", y `cifra()` de `voz-elevenlabs.mjs` entiende el punto de miles y los millones), OCDE se manda tal cual, la estabilidad sube de 0,3 a 0,5 y la velocidad baja de 1,3 a 1,2 para acelerar menos el audio. PISA dura 79,5 s y el sueldo docente 57,5 s. Whisper sigue entendiendo los dos guiones enteros. El parámetro de velocidad de la API no cambia la duración con `eleven_v4` (prueba del mismo día): la velocidad sigue saliendo de ffmpeg.
