# Cómo se escribe en Remotion

Reglas para pasar la guía a código en el proyecto `video/` (Remotion 4.0.549). Complementan las guías oficiales de Remotion (skills `remotion-best-practices` y `remotion-markup`), que se leen antes de escribir.

## Organización

```
video/
  estilo/                  esta guía
  src/
    estilo/                piezas compartidas: reloj, papel, cuadrícula, trazos, rótulos, transiciones
    videos/<nombre>/       un video por carpeta, con sus escenas
    Root.tsx               registra las composiciones
  public/
    imagenes/              recortes ya preparados (ver 06-imagenes.md)
    texturas/              escaneos de papel
    fuentes/               tipografías locales
    datos/                 tablas de Datina que usa cada video
  out/                     exportaciones (fuera de git)
```

Cada pieza que aparece en más de un video (papel, cuadrícula, rótulo, círculo a mano, barra) va en `src/estilo/` y se reutiliza. Así cada video nuevo se arma con piezas probadas y sale igual que el anterior.

## El reloj a saltos

Es la pieza central. **Todo** lo que se anima recibe el cuadro cuantizado, no el cuadro real:

```ts
// src/estilo/reloj.ts
// Cuadro "visible" en una grilla de n poses por segundo. A 30 cuadros y 12 poses da 3, 2, 3, 2...
export const enPoses = (frame: number, fps: number, poses = 12) =>
  (Math.floor((frame * poses) / fps) * fps) / poses;

// Número de pose, para recetas que cuentan poses (familia D)
export const pose = (frame: number, fps: number, poses = 12) =>
  Math.floor((frame * poses) / fps);

// Semilla del hervido: cambia cada `cada` cuadros (familia A: 15)
export const hervido = (frame: number, cada = 15, desfase = 0) =>
  Math.floor((frame + desfase) / cada);
```

Uso, con el `interpolate()` en línea como pide Remotion para que el Studio lo pueda editar:

```tsx
const frame = useCurrentFrame();
const {fps, height: H} = useVideoConfig();
const f = enPoses(frame, fps);

<Interactive.Div
  name="Titular"
  style={{
    translate: interpolate(f, [0, 13], [`0px ${0.71 * H}px`, '0px 0px'], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }),
  }}
/>
```

- `interpolate` trae la opción `posterize`, pensada para tomar una muestra cada N cuadros enteros: con N = 3 da 10 poses por segundo, no 12. Usar `enPoses`, que da el 3, 2, 3, 2 medido.
- `useCurrentFrame()` dentro de una `Sequence` devuelve el cuadro local de la escena: así la grilla se reinicia en cada corte, como en la familia C.
- Familia B: `enPoses(frame, fps, 24)` para cámara, fundidos y objeto principal, y `enPoses(frame, fps, 12)` para lo demás.
- Familia F: sin `enPoses`, y la composición a 60 cuadros por segundo.
- Las "claves por pose" de la guía van como arrays en `interpolate(f, [cuadros], [valores])`.

## Medidas

Todo en fracción del alto: `const {height: H, width: W} = useVideoConfig()` y después `fontSize: 0.059 * H`. Nunca px fijos. Así la misma escena sirve para 1920x1080, 1080x1920 y 3840x2160.

## Azar

Nunca `Math.random()`. Usar `random(semilla)` de `remotion`, que da siempre el mismo número para la misma semilla. Para ruido continuo (sacudidas), `@remotion/noise`. Para el hervido, la semilla es `hervido(frame)`.

## Movimiento

- Animar solo con `useCurrentFrame()` e `interpolate()`. Las animaciones y transiciones de CSS, y las de Tailwind, no se exportan bien.
- Usar `scale`, `translate` y `rotate` como propiedades sueltas, no `transform`.
- Las curvas de la guía: `Easing.bezier(...)`, `Easing.out(Easing.cubic)`, `Easing.inOut(Easing.sin)`. Para un resorte, `spring()` con la `f` cuantizada como cuadro.
- Trazos que se dibujan: path SVG con `strokeDasharray` igual al largo y `strokeDashoffset` de largo a 0. El largo se mide con `getLength()` de `@remotion/paths`.
- Máquina de escribir: `texto.slice(0, cantidad)`, nunca letras con opacidad.

## Texturas y efectos

Desde el 11 de diciembre de 2026 (motor v2, `prompts/motor-v2.md`) se usan **filtros SVG y roughjs**, no `@remotion/effects` ni `@remotion/rough-notation`, que no están instalados: los efectos piden WebGL (`Config.setChromiumOpenGlRenderer('angle')`) y rough-notation da un trazo más "boceto" que el de las referencias.

- Filtros SVG (`feTurbulence`, `feDisplacementMap`, `feComponentTransfer`) para el papel, el entintado de D, la cuadrícula gastada y los bordes rasgados.
- `<TexturaPapelViva />` (`src/estilo/papel.tsx`): grano que cambia de semilla con `hervido(frame, 3)` (10 veces por segundo) y semitono opcional. Duplica el tiempo de exportación (60 cuadros: 50 s contra 25 s con un proceso): ponerla solo donde se note.
- `<TrazoMarcador />` (`src/estilo/trazos.tsx`): subrayado, recuadro, tachado y círculo con roughjs, siempre con semilla (sin ella usa `Math.random`), dibujados con `evolvePath` de `@remotion/paths`. El marcador en sol va **debajo** del texto en tinta: el sol como color de letra sobre el papel da 1,7 a 1.
- `<RecorteArchivo />` (`src/estilo/archivo.tsx`): imagen de archivo a tinta o duotono celeste o sol, con borde rasgado, sombra, rotación fija y crédito. Solo imágenes de `src/estilo/licencias.ts`, de donde `node scripts/escribir-licencias.mjs` escribe `public/imagenes/LICENCIAS.md`.
- Sombra y recorte en capas distintas: el `clip-path` corta también el `drop-shadow` de su misma capa.

## Piezas del motor v2 (11 de diciembre de 2026)

- `src/estilo/zonas.tsx`: zonas seguras de Reels, TikTok y Shorts en vertical (aproximadas), `contenidoSeguro()`, `cajaFuente()`, las guías (`mostrarGuias`, que acepta toda composición registrada con `conGuias()` en `Root.tsx`) y la opción `zonaSegura` de `FirmaDatina` y `cajaFuente()`. Va apagada en los videos hechos antes de esa fecha: sus escenas usan el cuadro entero y la fuente subida los pisaría.
- `src/estilo/camara.tsx`: `<CamaraEditorial>` con acercamiento por escena (el de Natalidad40), por ritmo (el de `01-base.md`) o quieta, foco a un punto y vaivén.
- `src/estilo/transiciones.tsx`: la hoja de papel rasgado que entra desde la derecha.
- `src/estilo/textos.ts`: todas las cifras, con `variacion()` para el signo ("−46,8%"). Prueba: `node scripts/prueba-textos.mjs`.
- Composición `PruebaPiezasV2` (Pruebas de estilo): todas juntas, para mirarlas en el Studio.
- Sonido (prompt B): `editar-voz.mjs` deja cada voz en −14 LUFS (pasaaltos, compresión suave y loudnorm) y frena si cambia la duración. `node scripts/masterizar.mjs out/<video>.mp4` deja la mezcla final en −14 LUFS y el pico en −1,5 dB, sin volver a comprimir la imagen. `sintetizar-efectos.mjs` suma `whoosh-camara.wav` y `tick-dato.wav`.
- `src/estilo/subtitulos.tsx` y `subtitulos-bloques.ts`: subtítulos de 3 a 5 palabras con la palabra que suena sobre fondo sol, apagados de entrada. Cada video corrige lo que entendió Whisper (`CORRECCIONES`) y frena si una cifra no sale de los datos. Prueba: `node --no-warnings scripts/prueba-subtitulos.mjs`.
- Música de fondo: `src/estilo/musicas.ts` (registro de cada pieza con su licencia: Natalidad40 usa "Tango de Manzana", de Kevin MacLeod, CC BY, elegido el 12 de diciembre de 2026), `musica-curva.ts` (0,1 del volumen de la voz, más baja mientras habla, apagada antes del Himno; prueba: `scripts/prueba-musica.mjs`) y `node scripts/preparar-musica.mjs <original> <nombre>`, que recorta la pieza y la deja a −14 LUFS.
- Exportar cuadros sueltos de un video con sonido pide `--muted`: con sonido, Remotion 4.0.549 da un error al escribir el audio.

## Tipografías

- De Google Fonts: `npx remotion add @remotion/google-fonts` y `loadFont()` de cada familia, con solo los pesos que se usan.
- Locales (Roboto Flex y Roboto Mono de Datina, en `scripts/fuentes/web/`): copiarlas a `public/fuentes/` y cargarlas con `loadFont()` de `@remotion/fonts`.
- Medir texto que tiene que entrar en una caja: `@remotion/layout-utils` (`fitText`, `measureText`).

## Imágenes

`<CanvasImage src={staticFile('imagenes/mano-senala.png')} />` para recortes, con `effects` para desaturar, contrastar o semitonar. Las imágenes preparadas van en `public/imagenes/`.

## Transiciones

- T1 (corte seco): escenas en `<Series>` o `<Sequence>` una detrás de otra.
- T2 (barrido partido por un corte): no es una transición con superposición. Cada escena se desplaza sola: la que sale en sus últimas 3 o 4 poses, la que entra en sus primeras 6. Hacer una pieza `<Barrido>` que reciba "sale" o "entra".
- T5 (fundido encadenado de B): `<TransitionSeries>` con `fade()` y `linearTiming({durationInFrames: 39})`.
- Las demás, como presentaciones propias (`TransitionPresentationComponentProps`) que reciben el progreso y lo cuantizan.

## Composiciones

- Cada video se registra en `Root.tsx` con su versión horizontal y vertical.
- Si la duración depende de los datos (cantidad de barras), calcularla con `calculateMetadata`.
- Los datos se leen de `public/datos/` (copias de las tablas de `datos/ordenado/`) con `staticFile` y `delayRender`, o se importan como JSON. **Ninguna cifra escrita a mano**: es la misma regla que el sitio.

## Ver mientras se trabaja

`npm run dev` dentro de `video/` abre Remotion Studio. Se trabaja con el Studio abierto en el navegador para ver cada cambio. Para comparar con una referencia, exportar cuadros sueltos:

```powershell
npx remotion render <id> out/control --frames=0,30,60,90 --image-format=png --is-production=false
```

Con varios cuadros los archivos salen como `element-060.png`, con ceros. Con uno solo, sin ceros (`element-60.png`): borrar o mirar el nombre nuevo, no el viejo de una exportación anterior.

### Hoja de contacto antes de exportar

```powershell
npm run inspeccionar -- Natalidad40
```

```powershell
npm run inspeccionar -- Natalidad40 --con-guias
```

`scripts/inspeccionar-video.mjs` arma el proyecto una vez y pone en una sola imagen de 4 columnas el cuadro 15, el medio de cada escena, 36 y 3 cuadros antes de cada corte, el medio del cierre, 36 cuadros antes del final y el último, cada uno con su número de cuadro, su tiempo y por qué se eligió. Los momentos salen de `props.marcas`, que el video calcula solo con `calculateMetadata` (en `Root.tsx`, hoy las tres versiones de Natalidad40). Un video sin marcas da 12 cuadros parejos. Con `--con-guias` dibuja encima las zonas que tapan las redes (`src/estilo/zonas.tsx`) y deja otra hoja, con "-guias" en el nombre. Las hojas quedan en `out/inspeccion/`. Tarda unos 20 segundos.

Cómo leerla: un rótulo que se ve a 3 cuadros del corte pero no a 36 (1,2 s) se corta antes de poder leerlo.

## Exportar en alta calidad

| Destino | Comando |
|---|---|
| Video final (H.264) | `npx remotion render <id> out/<nombre>.mp4 --codec=h264 --crf=16 --image-format=png` |
| Para editar en otro programa | `npx remotion render <id> out/<nombre>.mov --codec=prores --prores-profile=hq --image-format=png` |
| 4K desde un diseño de 1080 | sumar `--scale=2` |
| Prueba rápida | `--crf=23 --is-production=false` |

- `--image-format=png` evita que la compresión intermedia en JPEG ensucie las texturas de papel y semitono. Tarda más.
- El primer render baja el navegador de Remotion (Chrome Headless Shell). Dejarlo: Remotion recomienda no usar el Chrome instalado.
- Licencia: gratis para equipos de hasta 3 personas. En una organización más grande hace falta una licencia y pasar `--license-key` en cada exportación.
