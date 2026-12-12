# Familia D: gráfico sobre papel

**Referencias:** v1 (animación completa, 5 s) y la imagen del gráfico sobre papel cuadriculado (su cuadro final). Informe: `../fuentes/informe-v1-grafico-papel.md`.

**Qué es:** un gráfico de barras horizontales que se arma solo sobre papel de cuaderno crema, con título en serif, bajada chica y barras celestes con textura de tinta. Calma, orden, una cosa por vez. **Todo se hace en código**: es la familia más directa para datos.

## Paleta

| Papel | Hex |
|---|---|
| Papel | #f9f7e7 (de #f8f5e2 a #fcf9e9). La imagen adjunta da #f9f6e5 a #fcf8e9 |
| Cuadrícula | #dddaca (clara), #c6c3b2 (media), #898676 (oscura), cruces #4b4935 |
| Barra | #75b3d5 de base, manchas #62a3c9. La imagen adjunta da #6dadd5 |
| Título y etiquetas | #2a2622 y #28251d (negro cálido) |
| Bajada | #5e5c50 (el medido, #7f7c6e, está aclarado por el suavizado del texto chico) |

Un solo color: el celeste. Sin sombras.

## Tipografía

| Texto | Alternativa abierta | Peso | Tamaño (1080) | Color | Alineación |
|---|---|---|---|---|---|
| Título | **Tinos** (métricas de Times) | 700, con **una palabra en 700 cursiva** para el énfasis | cuerpo 0,059 H (64 px), interletrado 0 | #2a2622 | Centrado. Línea de base a 0,213 H |
| Bajada | **Poppins** (otras: Outfit, Urbanist, Jost) | 400 | cuerpo 0,024 H (26 px), interlínea 1,2. Medido 0,027 H, pero Poppins es más ancha que la del original: a 0,027 H la línea pasa un 13% el ancho del título | #5e5c50 | Centrada, ancho máximo 0,622 W (no más ancha que el título) |
| Etiquetas de barra | Poppins | 600 | cuerpo 0,029 H (31 px) | #28251d | A la izquierda, tipo oración |

Las tipografías del original son candidatas (Times New Roman Bold calzó en ancho y alturas medidas).

## Composición (1920x1080)

- **Columna de contenido:** de 0,19 W a 0,811 W (365 a 1557 px), 0,622 W de ancho, centrada en el cuadro.
- **Título:** de 0,174 H a 0,225 H. **Bajada:** de 0,244 H a 0,295 H.
- **Etiquetas y barras:** contra el borde izquierdo de la columna (x = 0,19 W). No se alinean con la cuadrícula.
- **Filas:** cada 0,126 H (136 px). Primera barra con borde superior en 0,444 H (480 px). La línea de base de la etiqueta va 0,02 H (22 px) arriba del borde de su barra.
- **Barras:** alto 0,053 H (57 px), esquinas rectas, opacas (tapan la cuadrícula). La más larga mide 0,413 W y termina en 0,60 W: el resto del ancho queda libre.
- **Sin ejes, sin valores, sin leyenda** en el original. Ver `../../REGLAS.md`, "Contenido": en Datina cada cifra va escrita.
- **Aire:** el tercio inferior queda vacío.
- **Cuadrícula:** paso de 0,1075 H (116 px) con una línea en el centro exacto, horizontal y vertical. Entrecortada (receta en `../04-texturas.md`). Fondo quieto: no hierve.
- **Capas:** papel, cuadrícula, contenido.

## Textura de las barras

- Base #75b3d5.
- Manchas #62a3c9 de borde blando, como acuarela, cubriendo un 30 a 40% (más abajo que arriba). `feTurbulence` fractalNoise con frecuencia "0.015 0.04", 3 octavas, y un `feColorMatrix` que pone el color de la mancha y lleva el canal rojo del ruido al alfa con pendiente 10 e intercepción -5,4. **El filtro necesita `colorInterpolationFilters="sRGB"`**: sin eso calcula en RGB lineal y las manchas salen más claras que la base. **Una semilla distinta por barra**: no comparten textura.
- Encima, un damero de 2 x 2 px con ±3% de luminancia (tramado de impresión).
- **La barra crece por máscara: la textura queda fija y el borde la va descubriendo.** Estirar la textura se nota.

## Línea de tiempo (en poses de 12 por segundo)

| Poses | Qué pasa |
|---|---|
| 0 a 2 | Solo el papel (0,25 s) |
| 3 a 12 | Entra el título con el entintado |
| 11 a 14 | Bajada, línea 1 |
| 16 a 20 | Bajada, línea 2 |
| 17 | Fila 1: etiqueta (8 poses) y barra (12 poses) arrancan juntas |
| 25 | Fila 2 |
| 33 | Fila 3 |
| 44 en adelante | Quieto (16 poses, 1,37 s en el original). Sin salida ni fundido |

**Regla de filas:** una fila nueva cada 8 poses (0,67 s). La etiqueta termina justo cuando arranca la fila siguiente y la barra anterior sigue frenando 4 poses más: nunca hay más de 3 cosas moviéndose.

## Recetas de movimiento

**Reloj:** `pose = Math.floor(frame / 2.5)` y todas las interpolaciones con `pose`, no con `frame`.

**Entintado del título** (poses 3 a 12):

- Sube de +52 px a 0 con `dy = 52 · (1 − k/9)²`, k = 0 a 9.
- A la vez "se entinta": primero aparecen motas en la base de los trazos, después los trazos gruesos y al final los finos, siempre en negro pleno y sin transparencia.
- Cómo se hace: filtro SVG sobre el texto. `feGaussianBlur` del alfa (desvío de 2,5 px a 1080), después `feComponentTransfer` del alfa en modo lineal con pendiente 10 e intercepción de -9,5 (solo pasan los núcleos de los trazos gruesos) a -4,5, **de la pose 3 a la 9 con `Easing.out(Easing.quad)`**: el entintado se carga al principio y en la pose 8 el título ya se lee. Para las motas iniciales, sumar al alfa un `feTurbulence` (frecuencia 0,4, amplitud ±0,15) antes del umbral. El resultado se aplica con `feComposite operator="in"` sobre el texto, así los bordes de las letras quedan nítidos.
- Desde la pose 12 se muestra el texto sin filtro, porque con ese desenfoque los trazos más finos no llegan a pasar el umbral.

**Bajada:** cada línea sube de +100 px a 0, con desenfoque de 12 px a 0 y opacidad de 0,3 a 1, en 3 a 5 poses con `Easing.out(Easing.quad)`.

**Etiqueta:** máquina de escribir de duración fija de 8 poses, sin cursor: `letras = Math.floor(largo * Math.min(1, (pose - inicio + 1) / 8))`.

**Barra:** `ancho = final * bezier(0.10, 0.05, 0.65, 1)(Math.min(1, (pose - inicio + 1) / 12))`. Arranca ya en el 9%. Error medido contra el original: ±1 px.

## Ejemplo probado

`video/src/videos/prueba-d/GraficoPapel.tsx` (composición `PruebaGraficoPapel` en el Studio) arma esta familia solo con esta guía. Se comparó cuadro a cuadro con v1 el 29 de noviembre de 2026 (cuadros 20, 30, 60 y 150): posiciones, tamaños, tiempos de entrada y color de barra coinciden (mediana #71adce contra #75b3d5). Diferencia que queda: las manchas de las barras salen algo más suaves y chicas que en el original. Sirve de base para cualquier video de esta familia: cambiar `defaultProps` por los datos.

## Errores a evitar

- Animar con `frame` en vez de `pose`: queda fluido y pierde el carácter.
- Estirar la textura de la barra en vez de descubrirla.
- Cuadrícula de líneas continuas y parejas: tiene que estar gastada.
- Fade-in del título: no hay transparencia, hay entintado.
- Agregar sombra, contorno o esquinas redondeadas a las barras.
