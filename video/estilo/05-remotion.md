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

- `npx remotion add @remotion/effects` instala los efectos (`paper()`, `noise()`, `halftone()`, `gridlines()`, `roughenEdges()`, `tear()`, `grayscale()`, `duotone()`...). Se aplican con la propiedad `effects` de `<CanvasImage>`, `<Solid>` o `<HtmlInCanvas>` (para un grupo).
- Los efectos usan WebGL. Para exportar hay que agregar en `remotion.config.ts`: `Config.setChromiumOpenGlRenderer('angle');`
- Filtros SVG (`feTurbulence`, `feDisplacementMap`, `feComponentTransfer`) para lo que necesita forma exacta: el entintado de D, la cuadrícula gastada, los bordes rasgados.
- Resaltado detrás de texto: `@remotion/rough-notation` (`<Highlight>`) sirve para la barra de marcador. Para los óvalos y círculos de C y E, mejor paths propios: rough-notation da un trazo más "boceto" que el de las referencias.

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
