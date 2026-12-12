# Informe v7: referencias del motor Vox v2 (diciembre de 2026)

A diferencia de los informes v1 a v6, este no analiza un video. Reúne los repositorios y bibliotecas que citaban los cuatro prompts del motor Vox v2, que el autor pasó el 11 de diciembre de 2026 (`video/prompts/motor-v2.md`). Las reglas que salieron de ahí están en `../../BITACORA.md`, "Motor Vox v2", y lo que vale hoy en `../../REGLAS.md`.

## Repositorios

Licencia y estrellas, consultadas con la API de GitHub el 11 y el 12 de diciembre de 2026. **De ninguno se copió código**: las piezas de `src/estilo/` se escribieron desde cero sobre las que ya había (`reloj.ts`, `papel.tsx`, `textos.ts`).

| Repositorio | Licencia | Qué es | Qué tomó el prompt del autor | Dónde quedó |
|---|---|---|---|---|
| `remotion-dev/skills` | Sin licencia: se puede leer, no copiar | Las habilidades oficiales de Remotion para agentes | Las reglas generales de Remotion | Instaladas como habilidades (`remotion-best-practices` y las demás), que `05-remotion.md` pide leer antes de escribir |
| `haidrrrry/claude-remotion-skill` | MIT | Una habilidad para hacer gráficos animados con Remotion, con subtítulos y diseño de sonido | Reglas contra el movimiento lineal, cinco capas y revisión de cuadros | Punto 3 de "Motor Vox v2" (con las excepciones medidas de `02-movimiento.md`), las capas de `01-base.md` y la hoja de contacto |
| `htlin222/vox-styled-reels` | Sin licencia, 10 estrellas | Videos de estilo Vox en Remotion, con voz sintética y subtítulos tipo karaoke sobre collage de papel | Zonas seguras de 1080x1920, acercamiento lento y tiempos por palabra | `zonas.tsx`, `<CamaraEditorial>` (con la velocidad de `01-base.md`) y `cue()`, que ya existía. Sin licencia y con pocas estrellas: solo como ejemplo |
| `bangtutorial/bang-motion` | MIT | Una habilidad de gráficos animados en el navegador, con cinco estilos de video explicativo | Nada de video que parezca una presentación, cámara y tipografía en movimiento | Puntos 3 y 5 de "Motor Vox v2" |
| `Alisa0808/vox-director` | MIT | De un tema a un video explicativo de estilo Vox, con collage de papel, de punta a punta | Escenas pensadas por golpes y puntos de aprobación del autor | El orden de trabajo de "Video con voz" (la voz manda) y la hoja de contacto antes de exportar (punto 10) |

La columna "Qué tomó el prompt del autor" repite lo que el prompt decía de cada repositorio, y "Dónde quedó" es una lectura de este informe: varias de esas piezas ya existían antes del motor v2 (`cue()`, "la voz manda" y las nueve capas de `01-base.md`, contra cinco del prompt). Ninguna de las dos se comprobó en el código de los repositorios.

## Bibliotecas

Todas en la misma versión que Remotion (4.0.549) o fijadas en `package.json`:

- `@remotion/paths`: `evolvePath` para dibujar los trazos de `<TrazoMarcador>`.
- `@remotion/noise`: `noise2D` para el vaivén de `<CamaraEditorial>`, siempre con semilla.
- `roughjs` (4.6.6): la forma de los trazos a mano, con `rough.generator()` y la opción `seed`. Con semilla 0 usa `Math.random`: `<TrazoMarcador>` la sube a 1 como mínimo.
- `@remotion/bundler` y `@remotion/renderer`: arman el proyecto una vez y leen las marcas de cada video para la hoja de contacto (`scripts/inspeccionar-video.mjs`).

No se usan `@remotion/effects` ni `@remotion/rough-notation`: ver "Texturas y efectos" en `05-remotion.md`.
