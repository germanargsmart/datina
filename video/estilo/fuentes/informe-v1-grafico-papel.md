# Informe del video de referencia v1

Archivo: `From Klickpin.com- Explore Modern wedding hair ideas ... .mp4`. Mide 736 x 414 (16:9) a 29,97 fps, dura 5,04 s y tiene 151 cuadros.
Convenciones del informe:
- Cuadro `cNNNN` = archivo `B/cuadros/cNNNN.png`. Su tiempo es (N-1)/29,97 s.
- Las medidas en píxeles son del original de 736 x 414. Para llevarlas a 1920 x 1080 se multiplican por **2,609**.
- Las fracciones se dan como "W" (ancho, 736) y "H" (alto, 414).
- Las mediciones se hicieron con los scripts de `scratchpad/scripts_v1/` (`medir.py`, `perfil.py`, `desplaz_titulo.py`, `ajuste_blur.py`, `ajuste_curva.py`, `barras.py`). `bbox.py` quedó reemplazado por `perfil.py` y `desplaz_titulo.py` para el título, porque su ventana cortaba las primeras poses. Las salidas están en `scripts_v1/medidas.txt` y los recortes ampliados en `scripts_v1/out/`.

Ojo con `B/tiempos/cambios.csv`: la columna `cuadro` va corrida en uno respecto de los archivos. La fila "10" es el cambio de c0010 a c0011. Este informe siempre cita el archivo del cuadro.

---

## 1. Resumen en 5 líneas

1. Es la animación de entrada de un gráfico de barras horizontales: título, bajada y tres barras con su etiqueta ("Unemployment", "Banks that failed", "Growth of Banks").
2. La estética es editorial y analógica: papel de cuaderno cuadriculado crema con líneas punteadas gastadas, título en serif bold (tipo Times) y textos chicos en una sans geométrica.
3. Las barras son celestes planas, con manchas más oscuras y un tramado fino de 1 px, como tinta o acuarela impresa en riso. Son rectángulos de esquina recta.
4. Todo se mueve a unos 12 poses por segundo: cada pose dura 2 o 3 cuadros, alternados, sobre un reloj global. Eso le da un aire "hecho a mano / stop-motion" aunque las curvas sean suaves.
5. La sensación es calma, ordenada y didáctica. Las cosas aparecen una por una, de arriba abajo y sin transiciones de escena, y cierra con 1,37 s de cuadro quieto.

---

## 2. Guion (una sola escena, sin cortes)

| Tiempo (s) | Cuadros | Qué pasa | Evidencia |
|---|---|---|---|
| 0,000 – 0,234 | c0001–c0008 | Solo el papel cuadriculado vacío. | `h001`, c0001 |
| 0,267 | c0009 | Primeras motas sueltas del título, unos 20 px por debajo de su lugar final (filas 101–108). | `out/titulo2.png`, `desplaz_titulo.py` |
| 0,334 – 1,001 | c0011–c0031 | **Entra el título** "How the U.S. *economy* changed in the 1930s": se "entinta" (primero los trazos gruesos, después los finos) mientras sube unos 20 px. A c0021 (0,667 s) ya está legible y en c0029 se asienta. | `out/titulo2.png`, `out/economy.png`, `out/how.png` |
| 0,934 – 1,168 | c0029 (casi invisible), c0031, c0034, c0036 | **Línea 1 de la bajada** ("Data based on historical records from the U.S. Bureau of Labor Statistics and Federal Reserve"): sube 37 px desde abajo, desenfocada y transparente, y queda nítida en c0036. | `out/sub1.png`, `perfil.py` |
| 1,335 – 1,668 | c0041–c0051 | **Línea 2 de la bajada** ("reports covering the Great Depression era."), centrada, con el mismo efecto: sube unos 40 px. | `out/sub1.png` |
| 1,435 – 2,336 | c0044–c0071 | **Fila 1**: la etiqueta "Unemployment" se escribe letra por letra (c0044–c0061) y la barra 1 crece de izquierda a derecha (c0044–c0071). | `out/et1.png` |
| 2,102 – 3,003 | c0064–c0091 | **Fila 2**: "Banks that failed" y la barra 2. | `out/et2.png` |
| 2,769 – 3,670 | c0084–c0111 | **Fila 3**: "Growth of Banks" y la barra 3. | `out/et3.png` |
| 3,670 – 5,005 | c0111–c0151 | Cuadro final quieto (41 cuadros, 1,37 s), sin salida ni fundido. | `medidas.txt`: sin diferencias salvo el ruido del códec |

---

## 3. Paleta (medida con Pillow sobre cuadros completos)

| Papel | Hex | Proporción de pantalla (c0151) | Evidencia |
|---|---|---|---|
| Fondo: papel crema | **#f9f7e7** (mediana). Varía entre #f8f5e2 (percentil 10) y #fcf9e9 (percentil 90) | ≈ 89 % | c0001 |
| Líneas de grilla, tramo claro | #dddaca / #f0eedd (tramos casi borrados) | grilla en total ≈ 2,9 % (c0001, L<225) | c0001, filas y=207 y x=368 |
| Líneas de grilla, tramo medio | **#c6c3b2** (mediana de los píxeles de línea, #c4c1b0) | ídem | c0001 |
| Líneas de grilla, tramo oscuro y cruces | #898676, el más oscuro #4b4935 | ídem | c0001 |
| Barras: celeste base | **#75b3d5** (mediana). Tono claro #7ebbdc | ≈ 5,7 % (las tres barras) | c0151, x 150–430, y 188–202 |
| Barras: manchas oscuras | **#62a3c9** (cuartil oscuro, percentil 10 #61a1c8) | dentro de ese 5,7 % | c0151 |
| Barras: canto claro (1 px) | #ecfdfd arriba, #e6ece2 a la derecha | despreciable | c0151, fila 182 y columna 444 (puede ser rebote del códec, ver sección 11) |
| Texto del título | **#2a2622** (mediana de la tinta). Núcleo #19150d: negro cálido | tinta oscura en total ≈ 1,35 % | c0151, y 70–92 |
| Etiquetas de las barras | **#28251d**. Núcleo #120e06: el mismo negro cálido | ídem | c0151, y 164–229 |
| Bajada | **#7f7c6e** (mediana). Núcleo #666454: gris oliva medio. El color real del texto probablemente esté entre #55534a y #666454, porque el texto de 11 px queda muy suavizado | ≈ parte del 4,2 % "gris" | c0151, y 100–122 |

No hay acento cálido: el único color es el celeste. No hay sombras proyectadas.

---

## 4. Tipografía

Ninguna fuente quedó identificada con certeza: todo lo que sigue son candidatas.

### Título: "How the U.S. *economy* changed in the 1930s"
- **Familia**: serif de transición, bold, con apariencia de **Times New Roman Bold**. La palabra "economy" va en **Bold Italic**.
  - Prueba hecha: Times New Roman Bold y Bold Italic de Windows a 24–25 px dan 447–467 px de ancho. El medido es 458 px (x=140–597, c0151). A unos 24,5 px coinciden el ancho, la altura de la H (16–17 px) y la altura de x (12 px).
  - Alternativa de Google Fonts: **Tinos** Bold / Bold Italic, con las mismas métricas que Times. Más lejanas: Libre Caslon Text o Source Serif 4 Bold.
- **Peso**: 700. **Caja**: mayúsculas y minúsculas normales.
- **Tamaño**: cuerpo de unos 24,5 px = **0,059 H**. Las ascendentes empiezan en y=72 (0,174 H), la línea base está en y=88 (0,213 H) y las descendentes llegan a y=93. Altura de la H ≈ 16–17 px (0,040 H).
- **Interletrado**: ≈ 0. El ancho calza con Times sin tracking. Aproximado.
- **Color**: #2a2622 sobre el papel, sin fondo ni resaltado.
- **Alineación**: centrado horizontal. El bloque va de 140 a 597 y su centro (368,5) cae en el centro del cuadro (368).
- **Textura**: en c0151 (`out/how.png`) se ven algunos píxeles más claros dentro de los trazos, una tinta levemente irregular. Aproximado: puede ser compresión.

### Bajada (dos líneas)
- **Familia**: sans geométrica de "a" de un piso, con aspecto de **Poppins Regular**. Es de Google Fonts, pero no está instalada en esta máquina y no se pudo comprobar. Otras candidatas: Outfit, Urbanist o Jost.
- **Peso**: 400. **Caja**: normal.
- **Tamaño**: aproximado. Altura de mayúscula ≈ 8 px (y 101–108) y altura de x ≈ 6 px, así que el cuerpo es de unos **11 px = 0,027 H**.
  - Interlínea: la línea base 1 está en y=108 y la 2 en y=121, o sea 13 px (≈ 1,2 veces el cuerpo).
- **Interletrado**: normal. Aproximado.
- **Color**: gris #7f7c6e medido. Sugerido #5e5c50. Sin fondo ni resaltado.
- **Alineación**: **centrada**. La línea 1 ocupa 138–596 (el mismo ancho que el título) y la línea 2, 263–473, centrada en 368. Es un párrafo centrado con un ancho máximo de unos 458 px (0,622 W).

### Etiquetas de las barras ("Unemployment", "Banks that failed", "Growth of Banks")
- **Familia**: la misma sans geométrica, en **SemiBold** (600). Candidata: Poppins SemiBold. Aproximado.
- **Caja**: tipo oración (solo la primera mayúscula), salvo "Banks" en la tercera. **Interletrado**: normal (≈ 0). Aproximado.
- **Tamaño**: altura de mayúscula ≈ 8–9 px (la "U" empieza en y=166/167 y la línea base está en y=174). El cuerpo ronda los **12 px = 0,029 H**. Aproximado.
- **Color**: #28251d. Sin fondo.
- **Alineación**: a la izquierda, en x=140 (el mismo borde izquierdo que el título). Líneas base en y=174, 227 y 279.

---

## 5. Composición y diseño

- **Columna de contenido**: x=140 a 597 (0,190 W a 0,811 W), 458 px (0,622 W) centrados en el cuadro.
  - El título y la bajada van centrados en esa columna.
  - Etiquetas y barras van a la izquierda, contra x=140. No se alinean con la grilla: la línea vertical más cercana está en x=145.
- **Posiciones verticales** (c0151):
  - Título: y 72–93 (0,174–0,225 H).
  - Bajada: y 101–122 (0,244–0,295 H).
  - Hueco hasta la primera etiqueta: unos 44 px.
  - Etiqueta 1: y 166–174 (línea base en 0,420 H). Barra 1: y **184–205** (0,444–0,495 H).
  - Etiqueta 2: línea base en y 227. Barra 2: y **236–257** (0,570–0,621 H).
  - Etiqueta 3: línea base en y 279. Barra 3: y **288–309** (0,696–0,746 H).
  - **Paso de fila: 52 px (0,126 H)**. Hueco entre la línea base de la etiqueta y su barra: 9–10 px.
- **Barras**: alto **22 px (0,053 H)**. Todas arrancan en x=140.
  - Anchos finales: **304 px (0,413 W)**, **216 px (0,293 W)** y **252 px (0,342 W)**, en proporción 1 : 0,711 : 0,829. La más larga termina en x=443 (0,602 W).
  - No hay ejes, números, valores ni leyenda.
- **Aire**: el tercio inferior (y 310–414, 25 % de H) queda vacío, y lo mismo el margen derecho después de x≈443 en la zona de barras.
- **Grilla de fondo**:
  - Cuadrados de **44,5 px** (0,0605 W = 0,1075 H), centrados en el cuadro: hay una línea vertical en x=368 y una horizontal en y=207, que son el centro exacto.
  - Verticales en 12, 56,5, 101, 145, 190, 234, 279, 323, 368, 412, 457, 501, 545,5, 590, 634,5, 679 y 723,5.
  - Horizontales en 29, 73, 118, 162, 207, 251, 296, 340 y 384,5.
  - Líneas de 1 px.
- **Capas** (de atrás hacia adelante): papel, grilla, contenido.
  - Las barras son **opacas** y tapan la grilla: en `out/barra_zoom.png` la línea x=412 se ve arriba y abajo de la barra pero no dentro.
  - El texto va por encima de la grilla.
  - No hay superposición entre elementos de contenido.

---

## 6. Texturas y tratamiento de imagen

- **Papel**: crema plano con un moteado muy suave. La luminancia por bloques de 16 x 16 px va de 240 a 245 (desvío 1,3 niveles), así que el grano es casi imperceptible. Aproximado.
  - **Sin viñeta**: centro 243,0 y esquinas entre 241,7 y 243,7 (c0001).
  - El fondo **no cambia en el tiempo**: no tiembla ni hierve. Los únicos cambios dispersos de todo el cuadro están en c0061 y c0121, que son fotogramas clave del códec (ffprobe: cuadros I en 1, 61 y 121), no animación.
- **Grilla**: líneas de 1 px **entrecortadas de forma irregular**, como papel cuadriculado fotocopiado o gastado. En la línea y=207, el 65 % de los píxeles tiene tinta y el resto son cortes. Hay tramos de 2 a 15 px alternados con huecos de 1 a 8 px, con tres intensidades (#dddaca, #c6c3b2, #898676) y **cruces más oscuros** (#4b4935) en algunas intersecciones (`out/grilla.png`, c0001).
- **Barras** (`out/barra_zoom.png`, `out/barra_ini.png`):
  - Celeste plano #75b3d5 con **manchas irregulares más oscuras** (#62a3c9), de borde blando y forma de nube o acuarela. Cubren un 30–40 % de la superficie, con mayor concentración en la mitad inferior. Aproximado.
  - Encima hay un **tramado tipo damero de 1 px**: la diferencia media entre píxeles vecinos es de 7 niveles. A 736 px no se puede saber si es un semitono real o efecto del submuestreo. Aproximado.
  - Bordes rectos y esquinas a 90°, con un canto claro de 1 px. Es probable que sea compresión.
  - Cada barra tiene **su propia textura**: la correlación de luminancia entre barras va de 0,27 a −0,22, así que no es una textura fija de pantalla compartida.
- **Texto**: color plano, sin sombra ni contorno. El título tiene tinta levemente irregular. Aproximado.
- **Color**: todo es color plano en capas normales. No hay multiplicado visible porque las barras tapan la grilla. La imagen no está en blanco y negro con color selectivo: el único color de toda la pieza es el celeste.

---

## 7. Inventario de movimientos

**Cadencia general (confirmada)**: todo cambia sobre un **reloj global de 12 poses por segundo**. La pose k empieza en el cuadro `ceil(k · 2,4975) + 1` (k=4 da c0011 y k=17 da c0044), de modo que las poses duran **3, 2, 3, 2...** cuadros.
- Barra 1: cambios en c0044, 46, 49, 51, 54, 56, 59, 61, 64, 66, 69 y 71.
- Título: c0009, 11, 14, 16, 19, 21, 24, 26, 29 y 31.
- Bajada: c0031, 34, 36 y c0041, 44, 46, 49, 51.
- Entre pose y pose no hay ningún cuadro intermedio distinto (`medidas.txt`: diferencia 0 dentro de cada pose).

| # | Elemento | Tipo | Poses (cuadros) | Distancia / parámetros | Curva |
|---|---|---|---|---|---|
| 1 | Título | Entra subiendo y "se entinta" | 10 poses (poses globales 3 a 12), c0009 → c0031 (0,267–1,001 s) | Sube unos **20 px (0,048 H)**. Según `desplaz_titulo.py` (el desplazamiento que mete la tinta observada dentro de la final), el desplazamiento por pose es 21, 19, 12, 8, 6, 3, 2, 1, 0, 0 px (c0009, 11, 14, 16, 19, 21, 24, 26, 29, 31). La altura visible de la tinta crece: 8 px (c0009), 14 (c0011), 20 (c0014) y 22 (c0016 en adelante). Primero aparecen motas en la base de los trazos (sobre la línea base), después los trazos verticales gruesos y al final las patas y los trazos finos (`out/economy.png`). **No hay desenfoque ni transparencia**: el negro es pleno desde c0014. Es un umbral que va bajando sobre el texto (como un "choke" o erosión invertida) | **easeOutQuad**: `20·(1−k/9)²` con k=0..9 da 20, 16, 12, 9, 6, 4, 2, 1, 0, 0 px, que calza con lo medido (±3 px en la segunda pose). La mayor parte del entintado ocurre en c0011–c0019 |
| 2 | Bajada, línea 1 | Entra subiendo con desenfoque y transparencia | Poses c0029 (casi invisible), c0031, c0034 y c0036 (final). Unos 0,23 s | Desplazamiento hacia abajo respecto del lugar final: 37, 19 y 0 px. Desenfoque (sigma gaussiano ajustado, aproximado): 4–5, 2–3 y 0 px. Opacidad ajustada: 0,4, 0,56 y 1 | Salida suave y rápida, casi lineal en 3 pasos |
| 3 | Bajada, línea 2 | Igual que la línea 1, con desfase | 5 poses: c0041, 44, 46, 49 y 51 (1,335–1,668 s) | Desplazamiento: 40, 24, 12, 5 y 0 px (0,097 H en total). Sigma: 4–5, 2,5–3, 1,5, ~1 y 0. Opacidad: 0,33, 0,62, 0,8, 0,93 y 1. En c0049 queda un resto de borrón vertical (sigma_y ≈ 5, sigma_x ≈ 0,7), como un leve desenfoque de movimiento | Salida suave (pasos 16, 12, 7, 5) |
| 4 | Etiqueta 1 "Unemployment" (12 letras) | Máquina de escribir, sin cursor | 8 poses, c0044 → c0061 | Letras visibles por pose: 1, 3, 4, 6, 7, 9, 10, 12. Las letras salen enteras, sin corte de máscara | Lineal: largo/8 letras por pose |
| 5 | Barra 1 | Crece hacia la derecha desde x=140, por máscara | 12 poses, c0044 → c0071 (1,435–2,336 s) | Ancho por pose: 28, 62, 96, 130, 164, 192, 222, 246, 268, 286, 300, 304 px. **La textura queda fija y el borde derecho la descubre**: el error medio contra el cuadro final es de 3,9–4,6 niveles con textura fija y de 10–11 con textura estirada | Progreso = **cubic-bezier(0.10, 0.05, 0.65, 1)** evaluado en t=(k+1)/12, k=0..11. Error máximo 0,4 % (±1 px). Lineal en la primera mitad, salida suave en la segunda. Arranca ya en el 9 % |
| 6 | Etiqueta 2 "Banks that failed" (17) | Máquina de escribir | 8 poses, c0064 → c0081 | Letras: 2, 4, 5, 8, 10, 13, 15, 17 | Lineal, misma duración que la 1 aunque es más larga: la **duración es fija**, no las letras por segundo |
| 7 | Barra 2 | Crece | 12 poses, c0064 → c0091 | Ancho: 20, 44, 68, 92, 116, 136, 156, 174, 190, 204, 212, 216 px | La misma curva normalizada que la barra 1 |
| 8 | Etiqueta 3 "Growth of Banks" (15) | Máquina de escribir | 8 poses, c0084 → c0101 | Letras: 2, 4, 6, 6–7 ("Growth" o "Growth "), 9, 11, 13, 15 | Lineal |
| 9 | Barra 3 | Crece | 12 poses, c0084 → c0111 | Ancho: 24, 52, 80, 108, 134, 160, 184, 204, 222, 238, 248, 252 px | La misma curva |

Nada flota, tiembla, rota ni cambia de escala. No hay movimiento de cámara. Después de c0111 todo queda quieto.

---

## 8. Transiciones entre escenas

No hay. Es una sola escena continua, sin cortes, fundidos ni salida. El video termina en el cuadro quieto (c0111–c0151). Las únicas "transiciones" son las entradas de cada elemento descritas en la sección 7.

---

## 9. Ritmo general

- **Escalonado en pasos de 12 fps**:
  - título: pose 3 (0,25 s);
  - bajada, línea 1: pose 11–12 (≈ 1,0 s);
  - bajada, línea 2: pose 16 (1,33 s);
  - fila 1: pose 17 (1,42 s);
  - fila 2: pose 25 (2,08 s);
  - fila 3: pose 33 (2,75 s).
- **Entre filas hay 8 poses (20 cuadros, 0,667 s)**. Cada barra dura 12 poses (1,0 s) y su etiqueta, 8 poses (0,667 s): la etiqueta termina justo cuando arranca la fila siguiente, y la barra anterior sigue frenando 4 poses más.
- **Simultaneidad**: como mucho 3 cosas a la vez, por ejemplo en c0064–c0071 la barra 1 frenando, la etiqueta 2 escribiéndose y la barra 2 creciendo. Al principio va de a una (título) o de a dos (título y bajada en c0029–c0031, bajada 2 y fila 1 en c0044–c0051).
- **Densidad**: muy baja. Hay 6 elementos de texto y 3 barras sobre un fondo vacío al 89 %.
- **Proporción de tiempo**: 0,27 s vacío al inicio, 3,4 s de construcción y 1,37 s quieto al final.

---

## 10. Recetas para recrearlo en código

Se expresan para 30 fps a 1920 x 1080 (factor 2,609). Todo es procedural salvo, opcionalmente, la textura de las barras.

1. **Reloj de 12 fps (posterizado)**: `pose = floor(frame / 2.5)` y `tiempo = pose / 12`. Todas las interpolaciones se calculan con `tiempo`, nunca con `frame`. Eso da la alternancia 3-2 de cuadros sin hacer nada más.
2. **Papel**:
   - Fondo #f9f7e7 con ruido muy suave: feTurbulence fractalNoise, baseFrequency ≈ 0,02–0,05, amplitud ±2 niveles de luminancia. Procedural.
   - Sin viñeta. Estático: el ruido no cambia por pose.
3. **Grilla**:
   - Líneas de 1 px (≈ 2,5–3 px a 1080) cada 44,5 px (116 px a 1080), con una línea en el centro exacto, horizontal y vertical.
   - Cada línea es una sucesión aleatoria con semilla fija de tramos de 2–15 px (×2,6) y huecos de 1–8 px, con colores elegidos al azar entre #dddaca, #c6c3b2 y #898676. Cerca del 65 % de la longitud con tinta.
   - En algunas intersecciones, una cruz de 3–5 px en #4b4935.
   - Se puede hacer con SVG (`stroke-dasharray` generado por semilla) o en canvas. Estática.
4. **Título**:
   - Tinos (o Times New Roman) Bold a 64 px (24,5 × 2,609), con "economy" en Bold Italic. Color #2a2622, centrado, tracking 0, con la línea base en 0,213 H.
   - **Entrada (poses 3 a 12, unos 0,75 s)**: translateY de +52 px (20 × 2,609) a 0 con easeOutQuad sobre las 9 poses: `dy = 52·(1−k/9)²`.
   - El entintado se hace con un filtro SVG sobre el texto: feGaussianBlur (stdDeviation ≈ 3–4 px a 1080) del alfa, luego feComponentTransfer en alfa con `type="linear"`, slope ≈ 10 e intercept animado de −9,5 (solo pasan los núcleos de los trazos gruesos) a −4,5 (umbral 0,5, para que el glifo no salga engordado).
   - En la última pose del entintado (pose global 12, c0031) se cambia al texto sin filtro, porque con ese desenfoque los trazos finos no llegan a pasar el umbral 0,5.
   - Para las motas iniciales, sumar al alfa antes del umbral un feTurbulence (baseFrequency ≈ 0,3–0,5, amplitud ±0,15).
   - Resultado: negro pleno, bordes duros y sin transparencia intermedia.
5. **Bajada**:
   - Poppins Regular a unos 29 px (11 × 2,609), color #5e5c50, centrada, ancho máximo 1195 px (458 × 2,609), interlínea 1,2.
   - Cada línea es un elemento separado. Línea 1: poses 11 a 14. Línea 2: poses 16 a 20.
   - Por línea: translateY de +100 px (≈ 38–40 × 2,6) a 0, filter blur de unos 12 px (4,5 × 2,6) a 0 y opacidad de 0,3 a 1, en 3 a 5 poses con salida suave (easeOutQuad).
6. **Etiquetas**:
   - Poppins SemiBold a unos 31 px (12 × 2,609), color #28251d, alineadas a la izquierda en x=365 (140 × 2,609).
   - Máquina de escribir de duración fija (8 poses): `letras = floor(largo · min(1, (pose − inicio + 1) / 8))`, sin cursor. Es exacta para la etiqueta 1 (1, 3, 4, 6, 7, 9, 10, 12). En las otras dos lo medido se aparta en ±1 letra.
7. **Barras**:
   - Rectángulo de 57 px de alto (22 × 2,609) en x=365, con anchos finales de 793, 564 y 657 px (304, 216 y 252 × 2,609). Filas cada 136 px (52 × 2,609). Barra 1 con el borde superior en y=480 (184 × 2,609). Opaca, por encima de la grilla.
   - Crecimiento por **máscara o clip** (la textura no se estira): `ancho = final · bezier(0.10, 0.05, 0.65, 1)(min(1, (pose − inicio + 1) / 12))`.
   - Inicios: poses 17, 25 y 33. Cada etiqueta arranca en la misma pose que su barra.
   - Textura procedural:
     - Base #75b3d5.
     - Manchas #62a3c9: feTurbulence fractalNoise, baseFrequency ≈ 0,015 x 0,04 (a 1080), 3 octavas, umbral suave para cubrir un 35 %, con una semilla distinta por barra.
     - Encima, un damero de 2 x 2 px a 1080 con ±3 % de luminancia (patrón SVG) para el tramado.
   - La alternativa es un recorte de imagen de una mancha de acuarela celeste. No hace falta.
8. **Final**: dejar quieto el último estado unas 16 poses (1,37 s) sin salida.

---

## 11. Lo que no pude determinar

- **Las tipografías exactas**:
  - Times o Tinos calza en ancho y alturas, pero no se comparó glifo por glifo.
  - Poppins no está instalada y no se pudo comprobar. La "a" de un piso y el aspecto geométrico son coherentes con ella, pero también con Outfit o Urbanist.
- **El mecanismo exacto del entintado del título**: umbral sobre texto desenfocado, erosión o "choke", o una máscara de ruido. El resultado visible (primero los trazos gruesos, sin semitransparencia) es lo que hay que imitar. La subida de unos 20 px es aproximada en las dos primeras poses (c0009 y c0011), porque solo muestran partes de los glifos.
- **Los valores de desenfoque y opacidad de la bajada**: son ajustes con un modelo gaussiano sobre video comprimido de 736 px y deben tomarse como aproximados (±1 px de sigma). No pude decidir si el resto vertical de c0049 es desenfoque de movimiento intencional o mezcla de cuadros.
- **El tramado de 1 px de las barras y su canto claro**: pueden ser un semitono real o efecto de la compresión H.264 o del reescalado. Tampoco se puede saber si las manchas son una imagen o ruido procedural.
- **La primera pose de la bajada 1** (c0029, casi invisible): no se pudo medir su posición ni su opacidad.
- **Audio**: el encargo dice "sin audio", pero el archivo trae una pista AAC HE-AACv2 estéreo de 44,1 kHz (ffmpeg). No verifiqué si es silencio.
- **El nombre del archivo** ("Modern wedding hair ideas...") no tiene relación con el contenido: es un nombre de agregador.
- **Si el original estaba a otra resolución**: este archivo de 736 x 414 es probablemente una copia reducida. Detalles finos como el grano del papel o los bordes de las manchas pueden haberse perdido.
