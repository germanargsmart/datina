# Motor de video v2: revisión de los cuatro prompts (11 de diciembre de 2026)

Revisión de los cuatro prompts del motor Vox v2 contra lo que hay en `video/`. No se ejecutó ninguno: solo se probaron por separado las piezas técnicas que dan por ciertas. Cada hallazgo dice si se **comprobó** (con una prueba o leyendo el archivo) o si queda **por comprobar** al ejecutarlo.

## Decisiones del autor del 11 de diciembre de 2026, después de esta revisión

Reemplazan la tabla de abajo donde no coinciden, y los prompts ya las incluyen:

- **D1, música:** se saca la regla "sin música". El final del Himno queda al cierre. Se va a probar música de fondo argentina con licencia libre, para ver si mejora el video (prompt B, punto 4).
- **D2, zonas:** bajar `FirmaDatina` (sigue arriba a la derecha) y subir la fuente, para que entren en la zona segura (prompt A, punto 2). Al ejecutar el prompt A se vio que en Natalidad40 la fuente subida pisa los gráficos: quedó como opción (`zonaSegura`), apagada en los videos que ya existen, hasta que el autor decida cómo rehacerlos (ver "Lo que encontró el prompt A").
- **D3, archivo:** las imágenes de archivo quedan como opción de cada video (prompt A, punto 6).
- **D4, subtítulos:** apagados de entrada (prompt B, punto 5).
- **D5, chicos repetidos:** sin pregunta. Queda como excepción a propósito, porque ya estaba aprobado.

## 1. Lo que choca con decisiones del autor

La tabla muestra el estado anterior a las respuestas del autor.

| # | El prompt dice | Lo decidido | Dónde |
|---|---|---|---|
| D1 | "Sin música externa" | El final del Himno (Banda de la Marina de los EE. UU., dominio público) entra bajo el cierre | `07-datina.md`, Vox, punto 12, y `public/sonidos/ORIGEN.md` |
| D2 | Zonas prohibidas: arriba 180 px, a la derecha 130 px, abajo 320 px | `FirmaDatina` va arriba a la derecha a 0,035 L (38 px del borde) y la fuente de Natalidad40 va cerca de y = 1850: las dos caen en zona prohibida | `datina.tsx:93`, captura del cuadro 300 |
| D3 | Imágenes de archivo (AGN, grabados, mapas) | Para el estilo Vox: "sin fotos: todo sale del código". La regla general de imágenes acepta "dominio público o licencia libre", y el prompt la achica a dominio público o CC0 | `07-datina.md`, Vox, punto 2, y decisión 3 del 1 de diciembre |
| D4 | Subtítulos encendidos por defecto | Sin decisión. El titular ya escribe la frase clave: con subtítulos, el texto aparece dos veces | (nuevo) |
| D5 | "No repetir la misma metáfora visual en dos escenas" | Natalidad40 usa los chicos en la escena 2 y en la 5 ("los mismos chicos, más grandes"), aprobados en la segunda vuelta | `Natalidad40.tsx:601`, `07-datina.md`, punto 11 |

## 2. Lo que choca con la guía medida (`01-base.md` y `02-movimiento.md`)

La guía sale de medir las referencias cuadro por cuadro. Varias reglas del prompt 1 la contradicen:

- **"Cero interpolación lineal".** La guía mide como lineales el acercamiento lento de espera (+0,5 a +0,7% por segundo), el subrayado a mano, el contador, la caja que se barre, el foco y la barra de marcador (`02-movimiento.md`, líneas 59 a 89). Además, `interpolate(progreso, [0, 1], [a, b])` es lineal como función pero solo traslada un progreso que ya tiene su curva (`Natalidad40.tsx:433`). Prohibido sin matices, deja fuera a la propia guía. Comprobado.
- **"Cámara suave y texturas a 10–12 fps".** `01-base.md:17` dice que la cadencia de 12 poses vale "también a la cámara, los fundidos de opacidad, los trazos que se dibujan y el acercamiento lento". Comprobado.
- **Push-in "1,00 → 1,04" (prompt 1) y "1,035" (prompt 2).** La guía lo mide como velocidad (+0,5 a +0,7% por segundo), Natalidad40 usa 3% por escena y la guía pide "al menos una escena por video quieta de verdad" (`01-base.md:48`). Son tres números distintos para lo mismo. Comprobado.
- **Escalonado de 8 a 18 cuadros.** Sirve para grupos chicos. Con las 24 jurisdicciones serían de 6 a 14 segundos: Natalidad40 usa entre 0,5 y 0,7 cuadros por provincia. Comprobado.
- **El "gancho" en el cuadro 0.** El cuadro 15 de Natalidad40 muestra solo "¿Cuántos" arriba, con la mitad de abajo vacía: la regla nueva deja afuera al video que ya está hecho. Comprobado (hoja de contacto de prueba).

## 3. Piezas que ya existen y que los prompts duplican

| El prompt crea | Ya existe | Comprobado |
|---|---|---|
| `formato.ts` (`fmtNumero`, `fmtPorcentaje`) | `src/estilo/textos.ts`: `n0`, `n1`, `pct`, `cambioPct`, copiados de `datina.js` | Sí |
| `fmtPorcentaje(n, decimales = 1)`, que da "10,0%" | `pct()` da "10%" y no "10,0%" (regla del sitio desde el 2 de diciembre de 2026) | Sí |
| `pasoArtesanal(frame, fps, 12)` en `boil.ts` | `enPoses`, `pose` y `hervido` en `reloj.ts` ("boil" es el hervido) | Sí |
| `DesplazamientoLienzo` y el push-in | La hoja de papel rasgado entre escenas y el acercamiento de 3% de Natalidad40 (`Natalidad40.tsx:657`) | Sí |
| Grano, halftone y bordes con SVG, y `roughjs` | `05-remotion.md` dice que se usen `@remotion/effects` y `@remotion/rough-notation`, que no están en `package.json` ni se usan en `src/` | Sí |

Hay que elegir un solo camino y corregir `05-remotion.md` para que diga lo mismo.

## 4. Defectos técnicos

| Prompt | Defecto | Estado |
|---|---|---|
| 1 | Documenta `formato.ts`, `zonas.ts` e `inspeccionar-video.mjs` antes de que existan: tiene que ir último | Comprobado |
| 1 | `CLAUDE.md` no tiene sección de videos. Las reglas por tipo de archivo van en `.claude/rules/` con `paths:` (se cargan solas al tocar esos archivos) | Comprobado |
| 1 | `08-fuentes-motor.md`: `estilo/fuentes/` ya guarda los informes de las referencias (`informe-v1` a `v6`), y ahí va el que falta | Comprobado |
| 1 | De los cinco repositorios citados, todos existen. `remotion-dev/skills` y `htlin222/vox-styled-reels` no tienen licencia (se pueden leer, no copiar código) y el segundo tiene 10 estrellas. Los otros tres son MIT | Comprobado (API de GitHub) |
| 1 | En RawPixel conviven obras CC0 y obras con licencia paga: solo sirve su colección de dominio público, revisando cada archivo. Las fotos del AGN en Commons se revisan una por una (etiqueta PD-AR-Photo) | Por comprobar al usar |
| 2 | `zonas.ts` y `boil.ts` llevan componentes: tienen que ser `.tsx` | Comprobado |
| 2 | `licenciaId` con "string no vacío" no garantiza que exista en `LICENCIAS.md`. Hace falta un registro con tipos (`licencias.ts`) del que salga el `.md` | Comprobado |
| 2 | `roughjs` usa `Math.random` salvo que se le pase `seed`, y Remotion dibuja cuadros en paralelo: sin semilla, cada cuadro sale distinto | Por comprobar al usar |
| 2 y 3 | La comprobación del proyecto es `npm run lint` (eslint y tsc), no solo `tsc` | Comprobado |
| 3 | La cadena de voz (`highpass`, `acompressor`, `loudnorm`, con `-ar 48000`) **no cambia la duración**: 38,490 s antes y después, igual a `duracionMs`. Da −14,5 LUFS y pico de −1,5 dB | Comprobado |
| 3 | La voz sola a −14 LUFS no garantiza que lo esté el video: Remotion le suma efectos e himno. La normalización final va sobre el MP4, en dos pasadas | Comprobado por diseño del mezclado |
| 3 | Los subtítulos no pueden salir del texto de Whisper: la voz sintética dice "OCEE" y "mares menores". En la del autor, "casi el 70%" | Comprobado |
| 3 | Contraste sobre el papel `#f9f7e7`: sol `#f6b40e` 1,70 a 1 (no sirve para texto), celeste fuerte `#2c74b5` 4,56 (apenas pasa) y tinta sobre fondo sol 9,17 | Comprobado |
| 3 | `Subtitulos.tsx` rompe la convención de archivos en minúscula (`papel.tsx`, `sol.tsx`) | Comprobado |
| 3 | `--con-pulso` es música, aunque esté apagada | Después de D1, lo reemplaza la música de fondo con licencia libre |
| 4 | El id es `Natalidad40` (y `Natalidad40Autor`): con `natalidad40` falla | Comprobado |
| 4 | Las escenas no están en `tiempos.ts`: las arma `Natalidad40.tsx` por dentro (`escenas: [0, C.en2014, ...]`), y un `.mjs` no puede leerlas | Comprobado |
| 4 | Un `remotion still` por cuadro arma el proyecto cada vez. `npx remotion render <id> <carpeta> --frames=15,300 --sequence` saca todos los cuadros con un solo armado | Comprobado |
| 4 | `--props` con solo `mostrarGuias` conserva `voz`: se suma a los `defaultProps` | Comprobado |
| 4 | ffmpeg: una secuencia con saltos de número (015, 300) no abre; `%{n}` numera 0, 1, 2 y no el cuadro real; una ruta absoluta de Windows en `fontfile` falla y una relativa anda | Comprobado |
| 4 | `.inspeccion/` sobra: `out/` ya está en `.gitignore` y `05-remotion.md` usa `out/control` | Comprobado |

## 5. Orden y forma de trabajo

1. Antes de empezar: guardar en un commit lo que hay sin guardar en `claude/remotion` (guía, Natalidad40, Salarios40), para que cada prompt sea un cambio aparte (regla del proyecto: un cambio funcional, un commit).
2. Prompt A (piezas compartidas), B (voz, efectos y subtítulos), C (inspección) y D (documentación) al final, para documentar lo que ya existe.
3. Cada uno termina con `npm run lint`, la hoja de contacto (desde C) y un commit.

---

## Prompt A. Piezas compartidas (antes prompt 2)

```
Leé antes: video/estilo/README.md, 01-base.md, 02-movimiento.md, 05-remotion.md y 07-datina.md, y todo
video/src/estilo/ (reloj.ts, textos.ts, papel.tsx, datina.tsx, sol.tsx). Respetá sus nombres, colores
(constantes DATINA, PAPEL y SOL, nunca hex sueltos), medidas con el lado corto L y el reloj a 12 poses.

No cambies cómo se ven las composiciones que ya existen. Antes de tocar nada, exportá los cuadros 15, 300 y
900 de Natalidad40 y 60 de SalariosHistoria (npx remotion render <id> out/antes --frames=... --sequence
--image-format=png) y, al terminar, los mismos en out/despues: tienen que dar iguales.

1. Cifras: NO crees formato.ts. Ampliá src/estilo/textos.ts, que ya copia las funciones del sitio:
   - variacion(v): "−46,8%" con el signo menos tipográfico (U+2212) y "+12,3%", hecha con pct(), así
     "−10%" sale sin ",0".
   - Una prueba con casos fijos que corra con node (Node 24 ejecuta .ts): 1000 → "1.000",
     413135 → "413.135", pct(10) → "10%", pct(46.8) → "46,8%", variacion(-46.8) → "−46,8%". Ninguna salida
     con punto decimal.

2. src/estilo/zonas.tsx:
   - ZONAS_VERTICAL = { top: 180, bottom: 320, left: 60, right: 130 } para 1080x1920, anotado como
     aproximado (cada red cambia su interfaz: comprobar con capturas actuales de Reels, TikTok y Shorts).
     En horizontal no hay zonas (YouTube no tapa el video).
   - contenidoSeguro(W, H) → { x, y, width, height, yFuente }.
   - <GuiaZonasSeguras visible /> con líneas punteadas sutiles, solo para el Studio y la inspección.
   - Decisión del autor (11/12/2026): FirmaDatina baja hasta entrar en la zona segura y sigue arriba a la
     derecha, con el mismo tamaño. En vertical, la fuente de cada escena sube hasta quedar encima de yFuente.
     En horizontal, las dos quedan donde están.
   - [Hecho así el 11/12/2026] Las dos van con la opción zonaSegura, apagada en los videos que ya existen:
     en Natalidad40 la fuente subida pisaba los chicos y los gráficos. Los cuadros de antes y después dan
     iguales. Encenderla en un video existente es rehacer sus escenas, una tarea aparte.

3. Texturas que hierven, en papel.tsx (no en un archivo nuevo):
   - <TexturaPapelViva /> con grano SVG (feTurbulence) cuya semilla es hervido(frame, 3): cambia cada
     3 cuadros (10 por segundo). Halftone opcional muy sutil en multiply. Medí cuánto tarda en exportarse un
     cuadro con y sin la textura.
   - Elegí SVG o @remotion/effects (que no está instalado) y corregí la sección "Texturas y efectos" de
     05-remotion.md para que diga lo que se usa.

4. src/estilo/trazos.tsx: <TrazoMarcador> (subrayado, recuadro y tachado a mano) con roughjs
   (rough.generator() con la opción seed, nunca sin semilla) y evolvePath de @remotion/paths para dibujarlo.
   El sol va como marcador detrás de texto en tinta, nunca como color de texto: sobre el papel da 1,7 a 1.

5. src/estilo/camara.tsx: <CamaraEditorial>, con
   - acercamiento lento como lo mide 01-base.md (+0,5 a +0,7% por segundo, lineal, a 12 poses) y la opción
     quieta, porque cada video lleva al menos una escena sin acercamiento,
   - foco a un punto (focusX, focusY, zoomTo) con Easing.inOut(Easing.cubic), cuantizado con enPoses, para
     acercarse a una provincia,
   - un vaivén opcional con noise2D de @remotion/noise, con semilla y de 0,003 L como máximo.
   Llevá a src/estilo/ la transición de hoja de papel rasgado y el acercamiento que hoy están dentro de
   Natalidad40.tsx, y que Natalidad40 los use desde ahí sin cambiar cómo se ve.

6. Imágenes de archivo, como opción de cada video (decisión del autor del 11/12/2026). Leé antes
   06-imagenes.md.
   - src/estilo/licencias.ts: registro con tipos de cada imagen (archivo, obra, autor, fecha, licencia,
     dirección de origen y fecha de descarga). Solo dominio público, CC0 o CC BY. De RawPixel, solo su
     colección de dominio público. Las fotos del AGN en Commons, revisadas una por una.
   - Un script escribe public/imagenes/LICENCIAS.md desde ese registro. La carpeta public/imagenes/ todavía
     no existe.
   - src/estilo/archivo.tsx: <RecorteArchivo id={...}>, donde id es una clave del registro (un id que no
     está no compila). Tinta desaturada o duotono celeste y sol, borde de papel rasgado determinístico, sombra,
     rotación fija y el crédito discreto que sale del registro.
   - No sumes ninguna imagen a un video: queda la pieza lista.

7. Todas las composiciones aceptan la prop opcional mostrarGuias, que muestra <GuiaZonasSeguras>.

Comprobá: npm run lint sin errores, npx remotion compositions con las 13 composiciones y los cuadros de
out/antes y out/despues iguales. Un commit. Informe: archivos, qué cambió y qué cayó en zona prohibida.
```

## Prompt B. Voz, efectos y subtítulos (antes prompt 3)

```
Leé antes: video/scripts/editar-voz.mjs, scripts/sintetizar-efectos.mjs, public/sonidos/ORIGEN.md,
src/videos/natalidad40/tiempos.ts y Natalidad40.tsx, y los *-palabras-editadas.json de src/datos/.
Reglas: los efectos se fabrican, no se bajan. La música solo con licencia libre y su origen anotado (punto 4).

1. editar-voz.mjs: después de unir los tramos, aplicá
   highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=60:makeup=2,
   loudnorm=I=-14:TP=-1.5:LRA=9, manteniendo -ar 48000 (loudnorm, si no, sale a 192 kHz).
   Al final, el programa mide el WAV con ffprobe y frena si su duración difiere más de 1 ms de duracionMs.
   Volvé a correrlo para las dos voces de natalidad: los *-palabras-editadas.json tienen que quedar idénticos
   (git diff vacío), porque los tiempos salen de la grabación original.

2. scripts/masterizar.mjs <archivo.mp4>: normaliza la mezcla final (voz, efectos e himno) con loudnorm en
   dos pasadas (linear=true) a −14 LUFS y −1,5 dB de pico real, sin volver a comprimir el video
   (-c:v copy), y lo comprueba con ebur128. La voz sola a −14 LUFS no asegura que lo esté el video.

3. sintetizar-efectos.mjs: sumá whoosh-camara.wav (ruido rosa con un pasabanda que barre, volumen
   moderado) y tick-dato.wav (pulso seco de 30 a 40 ms), con semilla fija como los demás. Anotalos en
   public/sonidos/ORIGEN.md. Sin --con-pulso: la música va por el punto 4.

4. Música de fondo argentina (decisión del autor del 11/12/2026: probar si mejora el video). El final del
   Himno sigue en el cierre.
   - Buscá de 3 a 5 piezas instrumentales argentinas (folklore, tango, chamamé) con licencia de dominio
     público, CC0 o CC BY, en Wikimedia Commons, Musopen e Internet Archive. Nada con NC ni ND: ND no permite
     montarla con imagen. La obra y la grabación tienen que estar libres las dos: en la Argentina la grabación
     tiene derechos 70 años desde que se publicó y la obra, 70 años desde la muerte del autor. Revisá cada
     archivo y no supongas por la antigüedad.
   - Antes de bajar, mostrale al autor la lista con la licencia y el tamaño de cada una, y esperá su sí.
   - Cada una en public/sonidos/ con su origen en ORIGEN.md, como el Himno. Una CC BY se nombra en el cierre.
   - En Natalidad40, la prop musica (apagada de entrada): la elegida va baja, un 8 a 12% del volumen de la
     voz, con una curva de volumen que baja todavía más mientras habla la voz y se apaga antes del Himno.
   - Exportá el video con cada pieza y sin música para que el autor compare.

5. src/estilo/subtitulos.tsx: <Subtitulos voz={...} mostrar={...} />.
   - El texto NO sale tal cual de Whisper: la voz sintética dice "OCEE" y "mares menores". Usá los tiempos
     de *-palabras-editadas.json y una lista de correcciones por voz (CORRECCIONES en el mismo archivo del
     video), y frená el armado si una cifra del subtítulo no coincide con las formas que arma DICHO desde los
     datos.
   - Bloques de 3 a 5 palabras que cortan después de un signo de puntuación y nunca separan una cifra de su
     unidad.
   - Encima de yFuente de zonas.tsx, sin tapar titulares ni tarjetas.
   - Roboto Flex en tinta sobre papel translúcido. La palabra que suena se marca con un fondo sol detrás del
     texto en tinta (9,2 a 1), o en celeste fuerte #2c74b5 (4,6 a 1). Nunca texto en sol.
   - Prop mostrarSubtitulos en las composiciones, apagada de entrada (decisión del autor del 11/12/2026).

Comprobá: npm run lint, node scripts/sintetizar-efectos.mjs, editar-voz con los JSON idénticos y cuadros con
subtítulos en out/. Un commit.
```

## Prompt C. Inspección por hoja de contacto (antes prompt 4)

```
Leé antes: video/src/Root.tsx, src/videos/natalidad40/Natalidad40.tsx y tiempos.ts, y 05-remotion.md
("Ver mientras se trabaja").

1. Que cada video diga sus momentos: en Root.tsx, Natalidad40 y Natalidad40Autor pasan a usar
   calculateMetadata, que devuelve la duración (hoy duracionNatalidad) y props.marcas =
   { escenas: [...], cierre: <primer cuadro de CierreSol> }, con lo que hoy calcula Natalidad40 por dentro.

2. scripts/inspeccionar-video.mjs <id> [--con-guias]:
   - Lee la composición y sus marcas con selectComposition de @remotion/renderer (instalá @remotion/renderer
     y @remotion/bundler en 4.0.549, la versión de los demás; mirá la API en la habilidad remotion-docs).
   - Cuadros: 15, el medio de cada escena, 3 y 36 cuadros antes de cada corte (36 = 1,2 s legible) y uno a
     mitad del cierre. Sin marcas: 12 cuadros parejos.
   - Los exporta con UN solo comando: npx remotion render <id> out/inspeccion/<id> --frames=a,b,c --sequence
     --image-format=png (probado: arma el proyecto una sola vez).
   - --con-guias: --props con un archivo JSON {"mostrarGuias": true} (probado: conserva voz).
   - Hoja de contacto con ffmpeg en out/inspeccion/<id>-contacto.png, de 4 columnas. ffmpeg no abre una
     secuencia con saltos (015, 300): copiá los cuadros como 001, 002... Escribí en cada uno su cuadro REAL
     y su tiempo (%{n} da 0, 1, 2), con drawtext y RobotoFlex.ttf copiada de ../scripts/fuentes/ a la carpeta
     de trabajo: una ruta absoluta de Windows en fontfile falla.
   - Al final imprime la ruta de la hoja.

3. package.json: "inspeccionar": "node scripts/inspeccionar-video.mjs".

Probalo con Natalidad40, con y sin --con-guias, mirá las dos hojas y decime la ruta y lo que se ve mal
(sobre todo lo que cae en zona prohibida y si algún rótulo se corta antes de 1,2 s). Un commit.
```

## Prompt D. Documentación (antes prompt 1, va al final)

```
Leé antes: CLAUDE.md, .claude/rules/ (uno cualquiera, para ver el formato con paths:), video/estilo/README.md,
01-base.md, 02-movimiento.md, 05-remotion.md, 06-imagenes.md y 07-datina.md, y lo que hicieron los
prompts A, B y C.

1. En 07-datina.md, al final: "## Motor Vox v2 (diciembre de 2026)", con reglas que no contradigan
   01-base.md ni 02-movimiento.md (si algo cambia una medida de la guía, se cambia ahí y se dice):
   - Cifras solo con textos.ts (n0, n1, pct, variacion): ninguna cifra formateada en un componente.
   - Zonas seguras de zonas.tsx en vertical (aproximadas). La fuente, encima de yFuente.
   - Movimiento: entradas compuestas (2 o más propiedades) y nunca lineales (spring o bezier con clamp),
     salvo lo que 02-movimiento.md mide como lineal. Salidas más rápidas que las entradas. Escalonado de 8 a
     18 cuadros en grupos de hasta 6, y los valores de 02 en grupos grandes. Todo a 12 poses (01-base).
     Acercamiento lento como lo mide 01-base, y al menos una escena quieta. En el cuadro 15 algo ocupa la
     mitad de abajo (Natalidad40 no lo cumple: queda como pendiente).
   - Hervido de texturas y trazos con hervido(frame, 3).
   - Economía: el sello no repite la cifra del titular. Cada rótulo legible 1,2 s antes del corte
     (complementa 01-base.md:97). Una metáfora por video, salvo que la repetición sea a propósito
     (Natalidad40, punto 11).
   - Sonido: voz con la cadena de editar-voz.mjs y efectos de sintetizar-efectos.mjs. Música de fondo
     opcional, solo con licencia libre y su origen en ORIGEN.md. El final del Himno en el cierre. Mezcla final
     con masterizar.mjs. Anotá que el 11/12/2026 el autor sacó la regla "sin música" (cambia el punto 6 de
     "Video con voz").
   - Subtítulos: subtitulos.tsx, con correcciones por voz, apagados de entrada (decisión del 11/12/2026).
   - Firma y fuente dentro de la zona segura en vertical (decisión del 11/12/2026: cambia el punto 4 de las
     decisiones del 1 de diciembre), con la opción zonaSegura: encendida en cada video nuevo y apagada en los
     anteriores hasta rehacerlos. Escribí el estado en que quedó Natalidad40 según lo que decida el autor.
   - Imágenes de archivo como opción de cada video (decisión del 11/12/2026: cambia el "sin fotos" del punto
     2 de "Video con voz"), con licencias.ts. Pasalo también a 06-imagenes.md.
   - Ningún render final sin npm run inspeccionar <id> y la hoja de contacto mirada.
   - Bancos de imágenes permitidos: Wikimedia Commons (AGN, mapas y litografías), Smithsonian Open Access,
     The Met (dominio público), Public Domain Review y la colección de dominio público de RawPixel.

2. Las referencias del motor, en video/estilo/fuentes/informe-v7-motor-vox.md (ahí están los informes de
   las otras referencias): remotion-dev/skills (sin licencia: leer, no copiar código),
   haidrrrry/claude-remotion-skill (MIT), htlin222/vox-styled-reels (sin licencia, 10 estrellas),
   bangtutorial/bang-motion (MIT) y Alisa0808/vox-director (MIT), cada uno con lo que se tomó y la fecha de
   consulta. Las bibliotecas: @remotion/paths, @remotion/noise y roughjs. Sumalo a la lista de README.md.

3. .claude/rules/video.md con paths: ["video/**"]: reglas duras (textos.ts y zonas.tsx, nada de movimiento
   lineal fuera de lo medido, el sello sin repetir el titular, la hoja de contacto antes de entregar) que
   remiten a video/estilo/07-datina.md. En CLAUDE.md, solo una línea en "Estructura" para video/, que hoy
   no figura.

Es solo documentación: revisá el diff. Un commit. Resumen breve de los archivos.
```

## Lo que encontró el prompt A al ejecutarlo (11 de diciembre de 2026)

- **Las zonas seguras piden rehacer cada video.** Con las guías encima, casi todas las escenas de Natalidad40 usan las franjas que tapan las redes: los chicos y los mapas llegan hasta abajo, los sellos van abajo a la derecha y algunos titulares tocan arriba. La fuente subida pisaba los chicos y los ejes del gráfico. Por eso la firma y la fuente en la zona segura son una opción (`zonaSegura`), apagada en los videos que ya existen, y adoptarla en uno es rehacer sus escenas. Hoja de contacto con las guías: `out/guias/hoja-n.png` (fuera de git).
- Exportar cuadros sueltos con sonido falla en Remotion 4.0.549 (error al escribir el audio). Con `--muted` anda, y el video completo con sonido se exporta bien. El prompt C tiene que pasar `--muted`.
- `<TexturaPapelViva />` duplica el tiempo de exportación.
- Salen idénticos píxel por píxel antes y después del prompt A 20 cuadros de control: 4 de Natalidad40, 4 a mitad de sus transiciones, 3 de Natalidad40Autor, 3 de SalariosHistoria, 2 de ActoMapa con su fuente, 1 de SalariosPapel y los 3 bocetos.
- `RecorteArchivo` se probó con una imagen hecha en el momento y un registro temporal, que después se sacaron. Un id sin registro no compila. Una licencia NC no pasa los tipos ni `escribir-licencias.mjs`, que también frena si falta el archivo.
- roughjs, con semilla 0, usa `Math.random`: `TrazoMarcador` la sube a 1 como mínimo. Dos exportaciones seguidas de `PruebaPiezasV2` dan iguales.

## Lo que encontró el prompt B al ejecutarlo (11 de diciembre de 2026)

- **Cadena de voz:** con ella las voces del autor y alpa pasan de −17,5 y −19,5 LUFS a −14,5, con los mismos tiempos (los `*-palabras-editadas.json` no cambian). En `VOCES` de Natalidad40 el volumen bajó para conservar el equilibrio con los efectos que aprobó el autor: autor 0,88 → 0,62 y alpa 1 → 0,56.
- **Masterizado:** la segunda pasada de loudnorm con `linear=true` no sirve. Con la mezcla de Natalidad40 pasó sola al modo dinámico, que comprime toda la mezcla, porque subirla entera pasaba el pico. Con un tono a −41,8 LUFS hizo lo mismo aun con margen de sobra. `masterizar.mjs` sube o baja todo lo mismo y un limitador recorta solo los picos de más de −2 dB: la mezcla de Natalidad40 pasa de −17,9 a −14,2 LUFS, con el pico en −1,9 dB.
- **Subtítulos:** las voces alpa y ElevenLabs, con las correcciones (OCEE, mares y el lema con mayúscula), coinciden palabra por palabra con el guion (`natalidad-voz.json`). La del autor dice otro texto ("Eso representa", "si los consideramos a todos", "casi el 70%"): los subtítulos muestran lo que dice. Sobre el video de hoy pisan los chicos y el mapa. Los tiene en cuenta el rediseño de Natalidad40 para la zona segura (sesión aparte). Hoja: `out/prueba-subs/hoja-subs.png` (fuera de git).
- **Música:** la búsqueda (Wikimedia Commons, Musopen, Internet Archive, Free Music Archive, ccMixter, IMSLP) encontró solo tangos de la guardia vieja grabados entre 1907 y 1917, en dominio público en la Argentina y en los EE. UU. Nada de folklore ni grabaciones modernas con CC0 o CC BY. Son grabaciones acústicas con ruido y un 2x4 vivo. Con el sí del autor se bajaron las dos verificadas: "Adiós Buenos Aires" (Arolas, 1917) y "Don Juan" (Ponzio, por Vicente Greco, 1910). Se probaron en Natalidad40 con la voz de Claudio, junto con una versión sin música (`out/musica/`, fuera de git). El autor eligió "Don Juan" y pidió menos ruido de disco: va con `--limpiar-fuerte` (chasquidos de 2288 a 355 en 42 s, siseo entre notas unos 19 dB más bajo, corte en 5 kHz) y es la música de entrada de la composición `Natalidad40` (en `Root.tsx`, el componente sigue con `musica = null`). Medida con dos exportes solo de audio en WAV, con y sin música, restados: la música sola da −44,2 LUFS contra −16,3 de la mezcla, unos 28 dB abajo. Es más baja de lo que se calculó, porque el volumen de la voz (0,56) la baja también. La primera medida, restando los MP4 en AAC, daba mal.
- **Otra sesión en la misma carpeta:** mientras corría el prompt B, otra sesión sumaba la voz de ElevenLabs en `Natalidad40.tsx` y `Root.tsx`. Los subtítulos y la música se conectaron al video después de que guardó lo suyo (commit de04653d). Con las dos opciones apagadas, Natalidad40 se ve igual píxel por píxel.
- **Zonas seguras:** el autor eligió en la sesión de la zona segura otras medidas (arriba 250, abajo 480, a los lados 100 y 170). Cuando cambien en `zonas.tsx`, los subtítulos suben solos hasta más o menos y 1200 a 1343. Si alguna vez se encienden en Natalidad40, van a necesitar otra altura.

## Lo que encontró el prompt C al ejecutarlo (12 de diciembre de 2026)

- **Hecho:** las tres versiones de Natalidad40 (también `Natalidad40Alpa`, que no existía cuando se escribió el prompt) usan `calculateMetadata`: la duración y `props.marcas` (`{ escenas, cierre }`) salen de la voz elegida, también si se cambia en el Studio. Ocho cuadros de `Natalidad40` dan iguales píxel por píxel antes y después, y las duraciones de las 15 composiciones no cambian. `npm run inspeccionar -- <id> [--con-guias]` deja la hoja en `out/inspeccion/` en unos 20 segundos, con un solo armado (`@remotion/bundler` con Rspack, porque la API no lee `remotion.config.ts`), y la exportación de Remotion acepta la carpeta del armado en lugar del proyecto. `@remotion/bundler` y `@remotion/renderer` ya estaban en `node_modules` en 4.0.549 y quedaron fijados en `package.json`.
- **Rótulos que se cortan:** "CADA VEZ MENOS" (escena 1) aparece en el cuadro 104 y la hoja siguiente lo empieza a tapar en el 121: se lee unos 0,6 s. La voz lo dice al mismo tiempo. Los créditos del cierre (música e Himno) terminan de aparecer en el cuadro 1179 y el video termina en el 1208: se leen 1 s, y en letra chica. Los demás sellos y titulares están escritos 1,2 s antes de su corte. La prueba mira solo lo que llega tarde antes de un corte o del final: un rótulo que otro reemplaza en medio de la escena ("NACIMIENTOS REGISTRADOS", que deja lugar a "En 10 años...") no se mide.
- **El final también corta:** el programa suma 36 cuadros antes del final y el último, para ver los créditos.
- **El cuadro 15** muestra solo "¿Cuántos chicos" arriba, con la mitad de abajo vacía (ya anotado en la sección 2).
- **Zonas que tapan las redes** (medidas de hoy de `zonas.tsx`: arriba 180, abajo 320, izquierda 60, derecha 130; el autor eligió otras en la sesión de la zona segura, 250, 480, 100 y 170, que todavía no están en `zonas.tsx`): caen afuera la firma (arriba a la derecha) y la fuente (abajo) en todas las escenas, las dos últimas filas de chicos de la escena 2, los sellos −46,8%, −66,3% y −69,9% (abajo a la derecha) y −15,7% (a la derecha), el mapa de las escenas 3 y 4 (a la izquierda y abajo), la tarjeta de Tierra del Fuego (a la derecha), los años del eje de la escena 4 (apenas debajo de la línea de abajo) y los créditos del cierre (abajo). Los titulares quedan adentro (mirado en los cuadros 277, 820 y 1073 a tamaño completo). Es lo mismo que encontró el prompt A: arreglarlo es rehacer las escenas.

## Lo que hizo el prompt D (12 de diciembre de 2026)

- Reglas en `estilo/07-datina.md`, "Motor Vox v2" (diez puntos, con las decisiones del autor y el estado de Natalidad40), imágenes de archivo en `06-imagenes.md`, referencias en `estilo/fuentes/informe-v7-motor-vox.md` (y en `README.md`), `.claude/rules/video.md` (se carga sola al tocar `video/`) y una línea de `video/` en `CLAUDE.md`.
- Entre el prompt C y el D, Natalidad40 cambió en la sesión principal: la música pasó de "Don Juan" a "Tango de Manzana", de Kevin MacLeod, CC BY (`fe0178e6`, el autor rechazó "Don Juan"), sacó los créditos del cierre (`fe0178e6`), sumó el contador de la portada (`fcd9c44d`) y pasó la fuente debajo del título (`0a9f8845`). Los créditos que el prompt C encontró cortos ya no están. "CADA VEZ MENOS" se medía en unos 0,6 s antes del contador (no se volvió a medir), y el autor eligió dejarlo así. La escena 5 espera el guion nuevo del final: lo anotado de Natalidad40 es del 12 de diciembre de 2026.
- El "Qué se tomó" de cada repositorio repite lo que decía el prompt original: no se comprobó en su código.

## 6. Mejoras opcionales (fuera de los prompts)

- Que la inspección marque sola lo que cae en zona prohibida, comparando cajas de elementos con nombre.
- `@remotion/captions` ya está en `node_modules` (llegó con otro paquete). Si se usa, instalarlo en 4.0.549.
- Probar `@remotion/effects` contra el SVG en tiempo de exportación antes de decidir el punto 3 del prompt A.

## 7. El prompt original de una sola pasada, comparado con lo hecho (13 de diciembre de 2026)

El autor volvió a pasar el prompt original del motor v2 (cinco bloques en una sola pasada, el que se partió en A a D). Se comparó con el código del commit ed43e79f, sin cambiar nada. Lo que falta queda para cuando el autor pase todos los prompts juntos, después de publicar el video. El que se publica es el último que se editó: "natalidad completo" (decisión del autor del 13 de diciembre de 2026), no Natalidad40.

**Hecho con otro nombre:**
- **Formato:** `formato.ts` (`fmtNumero`, `fmtPorcentaje`, `fmtVariacion`) es `textos.ts` (`n0`, `n1`, `pct`, `variacion`).
- **Hervido:** `boil.ts` (`pasoArtesanal`) es `hervido` y `enPoses` de `reloj.ts`. La textura que hierve está en `papel.tsx` y los trazos en `trazos.tsx`.
- **Zonas:** `zonas.ts` es `zonas.tsx`.
- **Hoja de contacto:** `.inspeccion/` es `out/inspeccion/`.
- **Licencias:** `licenciaId` (un texto) es un registro con tipos en `licencias.ts`.

**Hecho:**
- `CamaraEditorial`, `RecorteArchivo` y `GuiaZonasSeguras`.
- La cadena de la voz (pasaaltos, compresor y −14 LUFS) y los efectos `whoosh-camara` y `tick-dato`.
- `npm run inspeccionar`.
- En Natalidad40: las cifras con coma, el contador de la portada con su tick y el zoom a Tierra del Fuego.

**Cambió por una decisión del autor:**
- **Sin música:** la reemplazó la música libre (`--con-pulso` no se hizo).
- **Subtítulos:** van apagados de entrada.
- **Whisper:** la voz es de ElevenLabs con sus propios tiempos.
- **Las madres menores de 20 (69,9% y 41,1%):** pasaron a las barras por edad.
- **La OCDE:** va con líneas, no con barras.
- **Las reglas:** `07-datina.md` ya no las tiene: están en `../REGLAS.md`.

**Pendiente:**
- **Lienzo continuo:** `DesplazamientoLienzo` no existe como pieza. Las transiciones de Natalidad40 (viaje, zoom y papel partido) están dentro del video.
- **Piezas sin usar:** `TexturaPapelViva` y `TrazoMarcador` solo los usa la prueba de piezas, y `RecorteArchivo` no lo usa ningún video de natalidad.
- **Zonas:** las medidas que eligió el autor (250, 480, 100 y 170) no están en `zonas.tsx`, y `zonaSegura` sigue apagada en Natalidad40.
- **Natalidad40:** el cuadro 15 tiene la mitad de abajo vacía y el sello repite la cifra del titular en las escenas 2 y 4.
- **La hoja de contacto "100% limpia"** que pedía el bloque 5 no se alcanzó por esos tres puntos.
