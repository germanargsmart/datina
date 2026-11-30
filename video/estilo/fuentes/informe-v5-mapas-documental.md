# Informe v5: compilado de motion graphics documental (736x414, 30 fps, 55,0 s)

Convenciones. B = `scratchpad/ref/v5`. Tiempos en segundos del original; cuadro n = n/30 s (numeración de ffmpeg, igual a la columna `cuadro` de `B/tiempos/cambios.csv`). Medidas en píxeles del original y como fracción del ancho (W = 736) o del alto (H = 414). Las ráfagas están en `B/rafagas/tXX/` (cuadros a tamaño completo) con su hoja `B/rafagas/tXX_hoja.png`; los cuadros medidos sueltos, en `B/medir/pNNNNN.png` (NNNNN = número de cuadro) y los recortes ampliados en `B/medir/z_*.png`. Los scripts de medición están en `scratchpad/scripts_v5/`. Duraciones medidas en ráfagas con paso de 2, 3 o 6 cuadros: margen de ±3 cuadros salvo cuando se indica "cuadro a cuadro".

## 1. Resumen en 5 líneas

1. No es un video con un solo estilo: es un **compilado de 14 clips sin relación entre sí**, unidos por cortes secos, de canales distintos de "explainer" documental (mapas, recortes de diario, grabados, retratos en burbuja, paneles verticales tipo reel).
2. Hay seis familias visuales que se repiten: (a) mapa plano con un país resaltado y glow, (b) papel/pergamino con texto y marcador amarillo, (c) fondo oscuro con grilla tenue y una imagen circular o enmarcada, (d) imagen de archivo con empuje lento (push-in), (e) retratos recortados en círculo con línea punteada, (f) dos paneles verticales 9:16 con grilla deformada y etiquetas de papel.
3. El color siempre se usa por acento: un rojo-naranja (#cb4339 a #ed4c25) o un amarillo marcador (#ded414) sobre fondos neutros (azul marino, crema, negro, gris lavanda).
4. El movimiento es de cámara lenta y suave (push-in, paneo, pull-back) más apariciones por opacidad y texto que se escribe palabra por palabra o letra por letra. No hay rebotes ni resortes.
5. Casi todo está escalonado a 12 imágenes por segundo (cada pose dura 2 o 3 cuadros a 30 fps), salvo el clip de Estados Unidos (30 fps reales) y el de reels (un panel a 12 y otro a 6 por segundo). Los componentes que se repiten entre clips están en la sección 10.


## 2. Guion (lista temporal)

Cortes medidos en `B/tiempos/cambios.csv` (cuadros con más de 45% de píxeles cambiando) y verificados en ráfagas.

| # | Tiempo (s) | Cuadros | Clip | Qué pasa | Evidencia |
|---|---|---|---|---|---|
| 1 | 0,00–3,07 | 0–91 | Venezuela + diario | Mapa lavanda con Venezuela roja y rótulo "VENEZUELA". A 0,40 s sube desde abajo un panel de pergamino semitransparente que cubre todo (1,0 s); trae un titular de diario con la segunda línea resaltada en amarillo (barrido de izquierda a derecha) y, abajo, una foto de un cartel institucional rojo oscuro que sube. | `t00_hoja.png`, `p00006.png`, `p00084.png` |
| 2 | 3,07–5,37 | 92–160 | Kenmure | Corte a fondo casi negro con grilla tenue. Foto ByN en círculo con aro blanco, ya en pantalla, crece y se ilumina; rótulo "KENMURE CASTLE" a la izquierda, palabra por palabra; línea discontinua en L que va del rótulo al círculo. | `t03_hoja.png`, `z_kenmure.png` |
| 3 | 5,37–6,77 | 161–202 | Castillo grabado | Corte a blanco puro. Grabado de un castillo (tinta negra, recortado) sube desde abajo con desaceleración; aparece "ARISTOCRATIC POWER" en gris, palabra por palabra. | `t05_hoja.png`, `z_castillo.png` |
| 4 | 6,77–14,63 | 203–438 | SIGLO XI / Ruta de la seda | Corte a mapa azul marino con China roja y logo "SIGLO XI". Gráfico de barras: contador 0 → 200000, barra EUROPE celeste, rótulo CHINA letra por letra, barra CHINA que crece y se vuelve roja. Empuje de cámara acelerado hasta que la barra roja llena la pantalla (10,33 s). Rojo plano hasta 11,0 s; aparece una línea de ruta y la cámara se aleja (pull-back) desde dentro de China hasta mostrar Eurasia, mientras la ruta se dibuja hacia el Mediterráneo. | `t07_hoja.png`, `t10_hoja.png`, `full_siglo.png`, `full_ruta.png` |
| 5 | 14,63–16,67 | 439–499 | Línea de texto | Corte a pergamino claro con marca de agua arriba a la derecha. Una sola línea de texto negro en minúscula se desliza a la izquierda; subrayado amarillo a mano bajo "mansion" y luego un óvalo a mano alrededor de "10 bedrooms". | `t14_hoja.png`, `full_mansion.png` |
| 6 | 16,67–20,33 | 500–609 | Retratos Gates–KSI | Corte a papel crema cuadriculado. Aro naranja con retrato recortado (la cabeza sobresale del aro), nombre debajo palabra por palabra; el grupo se corre a la izquierda, una línea punteada naranja se dibuja hacia la derecha y aparece un segundo retrato con su nombre. | `t17_hoja.png`, `z_gates.png` |
| 7 | 20,33–23,07 | 610–691 | "UNITED STATES IS BROKE" | Corte a mapa azul rey con grilla. Paneo continuo a la izquierda (30 fps). "UNITED STATES" aparece por opacidad; el territorio de EE. UU. (antes del color del océano) se llena de rojo; "IS BROKE" aparece a la derecha. | `t20_hoja.png`, `full_eeuu.png` |
| 8 | 23,07–25,13 | 692–753 | China / Xi Jinping | Corte a mapa índigo con China rellena con la bandera china. Retrato en círculo aparece por opacidad arriba a la derecha de China, nombre palabra por palabra. Paneo que acelera hacia arriba a la izquierda; una línea discontinua naranja entra desde la izquierda. | `t23_hoja.png`, `full_china.png` |
| 9 | 25,13–27,33 | 754–819 | Canadá / Mark Carney | Corte (continuidad de la ruta) a Canadá rellena con la bandera canadiense; línea discontinua naranja sale hacia el este; retrato en círculo y nombre palabra por palabra. | `t23_hoja.png`, `full_canada.png`, `z_carney.png` |
| 10 | 27,33–31,07 | 820–931 | 1839 | Corte a fondo marrón casi negro con grilla tenue. Una pintura enmarcada en paspartú blanco aparece por opacidad muy lenta (3,6 s) mientras crece; logo "1839" con disco rojo arriba a la izquierda. | `t27_hoja.png`, `full_1839.png`, `z_1839.png` |
| 11 | 31,07–35,03 | 932–1050 | Pintura de fumadores de opio | Corte a fondo ocre con salpicaduras de tinta. Pintura sobre papel con bordes difuminados que crece lento; dos círculos rojos dibujados a mano rodean las pipas. | `t31_hoja.png`, `full_opio.png`, `z_opio_linea.png` |
| 12 | 35,03–39,83 | 1051–1194 | "The Opium Fleet" | Transición de empuje vertical (la escena ocre baja y sale, entra desde arriba la nueva sobre negro). Grabado sepia con bordes difuminados y empuje lento. | `t35_hoja.png`, `t36`, `full_fleet.png` |
| 13 | 39,83–45,90 | 1195–1376 | Inventos | Corte al mapa de la ruta de la seda, que en 6 cuadros se oscurece y se desenfoca. Tres círculos blancos con imagen (papel, pólvora, imprenta) y rótulos PAPEL, PÓLVORA, IMPRENTA. El grupo se achica y se mete dentro de China mientras el mapa vuelve a enfocarse; después todo se oscurece salvo Europa (foco). | `t39_hoja.png`, `t42_hoja.png`, `full_inventos.png`, `full_brillo.png` |
| 14 | 45,90–55,00 | 1377–1649 | Paneles "reels" | Corte a negro con grilla tenue. Dos paneles verticales 9:16 (azul a la izquierda, marrón a la derecha) con grilla deformada tipo ojo de pez y el texto "social media reels" en cursiva entre ambos. Etiquetas de papel que se escriben letra por letra, fotos que suben y bajan, una mancha negra con "?" que tiembla, y al final una foto ByN que aparece en el panel marrón. Termina cortado en mitad de un movimiento. | `t46_hoja.png`, `t47_hoja.png`, `t50_hoja.png`, `full_reels.png` |

## 3. Paleta (por clip; hex medidos con Pillow en cuadros a tamaño completo, promedio 3x3 salvo indicación)

Proporciones de `paleta.py` (cuantización a 8 colores, `B/medir/`), redondeadas.

**Clip 1, Venezuela + diario** (`p00006`, `p00084`)
- Mapa (tierra y mar, mismo tono): #8c8fb1 a #9b9dbb, gris lavanda, ~85% del cuadro.
- Bordes de países: gris oscuro azulado, línea de 1 px (aproximado, ver `z_venezuela.png`).
- Venezuela: #eb2112 a #ee2413, rojo puro saturado, ~9%. Contorno blanco fino y halo blanco.
- Rótulo "VENEZUELA": #fcfdff con halo blanco.
- Pergamino: #ded3c1 a #e3d9ca (~55% al final), con manchas más oscuras.
- Marcador amarillo del titular: #ded414 (medio de la barra), ~4%.
- Texto del titular: negro cálido, medio #3e362e (con antialias).
- Foto del cartel: rojo muy oscuro #460902 a #120101, ~27%.

**Clip 2, Kenmure** (`p00135`)
- Fondo: #1d1d16 (~85%), casi negro verdoso. Grilla: líneas apenas más claras, contraste de 2–3 niveles sobre 255.
- Aro y foto ByN: blanco #ffffff en el aro; foto en grises (medio #c4c4c4 al final de la entrada).
- Rótulo: blanco roto #cccccc a #ccccc8 (texto fino con antialias).
- Línea discontinua: gris medio (aproximado #8a8a8a).

**Clip 3, Castillo** (`p00189`)
- Fondo: #ffffff / #fdfdfd (~78%).
- Tinta del grabado: #1c1c1c a #232323 (~14%) y grises de trama.
- "ARISTOCRATIC POWER": gris medio, medio #7d7d7d a #8a8a8a.

**Clip 4, SIGLO XI y ruta** (`full_siglo.png`, `p00414`)
- Mar: #000b2f (~60%), azul marino casi negro.
- Tierra (resto de Asia): #1c4870 a #2c496c, azul acero.
- China: #cd4639 con contorno blanco y halo blanco.
- Logo, disco: #d93f27 a #da4226; letras #fafdfd.
- Ejes del gráfico y cifras: blanco #fefeff.
- Barra EUROPE: #25bbe6 (celeste). Barra CHINA: arranca gris azulado (#878f9e → #a56161) y termina #cb433a.
- Rojo plano de pantalla completa: #cb4437 a #cb4339 (sin ruido: desvío 0,00 en `p00318`).
- Mapa de la ruta: tierra #ddd6cf (~55%), mar #000b2e (~30%), China #cc380a (~8%), ruta #8a1b18 (medio), mar Caspio #f6eae0, bordes gris azulado.

**Clip 5, línea de texto** (`p00492`)
- Pergamino: #e2dcd2 a #e5dfd5 (~95%), manchas de agua más oscuras abajo a la derecha.
- Texto: #080605 (medio).
- Marcador: #e3de3a (medio con antialias).
- Marca de agua: gris translúcido #bab3ac.

**Clip 6, Gates–KSI** (`p00606`)
- Papel crema: #f4e8d0 a #f5e9d3 (~90%), cuadrícula tenue y manchas.
- Aro: #ed4c25 (núcleo #f1481d). Relleno del círculo detrás del retrato: #fcf4dd a #fef5dc.
- Línea punteada: #d37f63 (medio con antialias).
- Nombres: #0d0907.

**Clip 7, EE. UU.** (`p00688`)
- Océano: #0a1b89 a #0b1c8c (~70%), azul rey. Grilla más clara.
- Tierra: #5578b9 (~20%), celeste acero.
- EE. UU. relleno final: #ba0f27 (medio #b90f28).
- Texto: #d0edfe ("UNITED STATES") y #b9d7fd ("IS BROKE", medio con antialias).

**Clips 8 y 9, China y Canadá** (`p00726`, `p00816`)
- Océano: #111166 a #121161 (~55%), índigo, más oscuro en las esquinas (viñeta), grilla más clara.
- Tierra: #9393bb / #9492b9 (~30%), lavanda grisácea, bordes blancos.
- Bandera de China (relleno del país): rojo #f42633, estrella amarilla #fbf701 (medidos a 24,2 s).
- Bandera de Canadá: rojo #ec2434, blanco #fbfcf8.
- Línea discontinua: #d45a3f (medio con antialias).
- Nombres: #e0e0ec a #e6e8f4.

**Clip 10, 1839** (`p00930`)
- Fondo: #180e01 a #190f02 (~55%), marrón casi negro.
- Paspartú: blanco frío #d9d6d9 a #e4dde2 al final del fundido (31,0 s); el cielo de la pintura, #bcbed0.
- Logo: disco #d63f27, cifras #fbf9f8, la primera cifra oscura encima del disco.

**Clip 11, opio** (`p01044`)
- Fondo ocre: #cd9a5b / #cf9a5b (~45%). Salpicaduras negras #1b1414.
- Papel de la pintura: #e4dad5 (medio). La pintura en sí (azules, amarillos, granates) es imagen.
- Círculos a mano: #d05b39 (medio con antialias; núcleo cerca de #e8452a, aproximado).

**Clip 12, Opium Fleet** (`p01110`)
- Fondo: #000000 (~37%).
- Grabado sepia: #c8beb6, #bbb0a7, #a0968e, sombras #3d3935.

**Clip 13, inventos** (`p01278`, `p01359`)
- Mapa atenuado y desenfocado: mar #02071b a #0b1324, tierra #797471, China #6e1e05.
- Círculos: #f8f6f1 a #fcfcfa. Papel (imagen): #c49f6f. Rótulos: #fcfcfc con sombra oscura.
- Mapa con foco en Europa: tierra fuera del foco #9b9690, dentro del foco hasta #ddd6cf; mar #010c2f.

**Clip 14, reels** (`p01527`)
- Fondo: #000000 a #020202 (~60%) con grilla de 1–6 niveles.
- Panel azul: #2a506c / #294d64 / #3a5c74 con líneas blanco azulado.
- Panel marrón: #3b2c1b a #3e3020 con líneas crema.
- Etiquetas de papel: #e4d5ad / #dedbd9. Texto de etiquetas: mostaza #cea931 (medio).
- Mancha del "?": #010102; signo "?" blanco.
- "social media reels": #efefef.

## 4. Tipografía (candidatas, nunca identificadas con certeza)

Tamaños medidos con cajas de color (`bbox.py`); "altura de mayúscula" (H mayúscula) aproximada a ±2 px porque los bordes tienen antialias, halo o sombra.

| Texto (tiempo) | Familia candidata | Alternativa libre (Google Fonts) | Peso / caja | Tamaño | Interletrado | Color / fondo | Alineación |
|---|---|---|---|---|---|---|---|
| "VENEZUELA" (0–1,4) | Romana clásica de capitales tipo Trajan | **Cinzel** 600–700 (solo mayúsculas) | Semibold, mayúsculas | H mayúscula ~22–24 px = 5,3–5,8% H. Ancho 260 px = 35% W | Normal a levemente abierto | #fcfdff con halo blanco (glow) sobre mapa lavanda | Centrado en x ≈ 370 (0,50 W), y ≈ 98 (0,24 H) |
| Titular del diario, 2 líneas (0,7–3,0) | Serif antigua negrita de titular de diario (tipo Cheltenham) | **Libre Caslon Text** 700 o **Gelasio** 700 | Bold, tipo oración | H mayúscula ~14 px = 3,4% H; línea 1 de 491 px (67% W) | Normal | Negro cálido. Línea 2 sobre barra amarilla #ded414 de 28 px de alto (6,8% H), x 120–483 | Alineado a la izquierda, x ≈ 125 (0,17 W) |
| Bajada del diario (0,9–3,0) | La misma serif, regular | Libre Caslon Text 400 | Regular | ~2,5% H, desenfocada | Normal | Gris oscuro, borrosa (desenfoque de profundidad) | Izquierda |
| "KENMURE CASTLE" (3,37–5,37) | Grotesca extendida fina y oblicua (tipo Eurostile Extended Light Oblique) | **Montserrat** 200 cursiva con `transform: scaleX(1.12)`, o **Lexend Exa** 200 con `skewX(-12deg)` (Lexend no tiene cursiva) | ExtraLight, mayúsculas | H mayúscula 11 px = 2,7% H (filas 104–114, medido sin la línea guía); ancho 165–170 px = 23% W | Normal | #cccccc sobre #1d1d16 | Izquierda, x ≈ 105 (0,14 W), y ≈ 103 (0,25 H) |
| "ARISTOCRATIC / POWER" (5,73–6,77) | La misma extendida fina oblicua | Igual que la anterior | ExtraLight, mayúsculas, 2 líneas | H mayúscula ~14 px = 3,4% H; ancho 167 px = 23% W | Normal | Gris #7d7d7d sobre blanco | Centrado entre sí, bloque en x 150–316, y 115–149 |
| "SIGLO XI" (6,77–10,3) y "1839" (29,0–31,07) | Sans geométrica muy ancha y muy negra (tipo Monument Extended o Gotham Black ancho) | **Unbounded** 800 (ancha) o **Montserrat** 900 | Black, mayúsculas / cifras | H mayúscula ~17 px = 4,2% H ("SIGLO XI", x 72–176); "1839" ~14 px = 3,4% H | Normal | Blanco; la primera letra o cifra en oscuro, del tono del fondo (no se pudo medir limpio por el antialias), encima de un disco rojo-naranja #da3f22 a #da3f25 de ~37 px (9% H) | Arriba a la izquierda: disco en x 35–71, y 48–83 |
| "200000" y "EUROPE" "CHINA" (6,77–9,6) | La misma ancha negra | Unbounded 700–800 | Bold-Black, mayúsculas | Cifra ~20 px = 4,8% H; rótulos ~14 px = 3,4% H | Rótulos con interletrado abierto (~+5%) | Blanco | Cifra a la izquierda dentro del gráfico (x 375); rótulos centrados bajo sus barras |
| Línea "I need a mansion with 10 bedrooms, …" (14,63–16,67) | Neo-grotesca negrita (tipo Helvetica Now Display Bold) | **Inter Tight** 700 o **Archivo** 700 | Bold, minúsculas, tipo oración | Ascendentes ~19–20 px = 4,7% H; caja total 183–209 | Ligeramente cerrado | #080605 sobre pergamino; subrayado y óvalo a mano en amarillo #e3de3a | Línea única que se desliza; centro vertical y ≈ 196 (0,47 H) |
| "Bill Gates", "KSI" (17,6–20,33) | La misma neo-grotesca negrita | Inter Tight 700 | Bold | H mayúscula ~16 px = 3,9% H (filas 296–311, sin descendentes; "Bill Gates" 96 px de ancho) | Normal | #0d0907 sobre crema | Centrado bajo cada círculo, y ≈ 296–311 |
| "UNITED / STATES", "IS BROKE" (20,6–23,07) | Romana de capitales con serifas (tipo Trajan o Friz Quadrata) | **Cinzel** 700 | Bold, mayúsculas, 2 líneas | H mayúscula ~21 px = 5,1% H; bloque 154x53 px | Normal | #d0edfe (celeste muy claro) sin halo marcado | "UNITED STATES" centrado en dos líneas a la izquierda (x 68–221); "IS BROKE" a la derecha del país (x 468–646) |
| "Xi Jinping", "Mark Carney" (23,5–27,33) | Grotesca negrita (tipo Helvetica Bold) | **Inter** 700 o **Arimo** 700 | Bold, tipo oración | H mayúscula ~13–14 px = 3,2% H | Normal | #e0e0ec a #e6e8f4 con un halo suave | Izquierda del retrato, alineado a su altura superior |
| PAPEL, PÓLVORA, IMPRENTA (40,6–45,9) | Sans ancha muy negra (igual que "SIGLO XI") | Unbounded 800 o Montserrat 900 | Black, mayúsculas, con tilde | H mayúscula: PAPEL 17 px (4,1% H), PÓLVORA ~15 px sin la tilde, IMPRENTA 14 px (3,4% H) | Normal | #fcfcfc con sombra paralela oscura de ~2 px hacia abajo | Centrados bajo cada círculo |
| "social media / reels" (45,9–55) | Serif con remates cuadrados, cursiva (tipo Bookman o Clarendon Italic) | **Bitter** 400 cursiva o **Zilla Slab** 400 cursiva | Regular cursiva, minúsculas, 2 líneas | Altura x ~9 px, ascendentes ~12 px = 2,9% H; ancho 110 px = 15% W | Normal | #efefef sobre negro | Centrado entre los dos paneles (x 313–422, y 191–222) |
| Etiquetas: "MANY ARGUED THAT THE WORK WAS RUSHED", "UNETHICAL", "BRAND NEW TYPE OF CONCRETE" (47,2–51,9) | Sans negra ancha (tipo Montserrat ExtraBold) | **Montserrat** 800 | ExtraBold, mayúsculas, 1 a 3 líneas | H mayúscula ~10 px = 2,4% H | Levemente abierto | Mostaza #cea931 sobre tira de papel #e4d5ad con bordes irregulares | Centrado dentro de la etiqueta |
| "?" en la mancha (49,4–55) | Sans redondeada muy negra | Montserrat 900 | Black | ~30 px = 7% H | – | Blanco sobre mancha negra | Centro de la mancha |

Marca de agua (clips 5 y 6): letra "B" en un bloque isométrico de 3D, gris translúcido (#bab3ac sobre #e2dcd2), arriba a la derecha, unos 45x65 px (`z_logoB.png`). Es la marca de un canal: no se reutiliza.

## 5. Composición y layout

Reglas generales observadas:
- Margen superior izquierdo de logos y fechas: disco en x 35 (0,048 W), y 48 (0,12 H). Se repite igual en "SIGLO XI" y "1839" (`bbox.py` a 8,1 s y 31,0 s: disco x 34–71, y 48–83 en ambos).
- El sujeto principal casi siempre queda en el centro geométrico o un poco a la derecha, y el texto a su izquierda.
- No hay grilla de columnas estricta: los elementos se alinean al sujeto.

Por clip:
- **Venezuela**: país centrado (bbox x 274–453, y 128–301: centro 0,49 W, 0,52 H; 24% W x 42% H). Rótulo arriba del país. Capas, de atrás a adelante: mapa, país con glow, rótulo, panel de pergamino que sube (con el titular y la foto pegados). El titular queda a la izquierda (x 120–615) en el tercio medio-alto (y 121–171), la foto ocupa del 69% al 100% del alto (y 285–414) casi a todo el ancho (x 22–713).
- **Kenmure**: círculo centrado (centro 370, 207), diámetro final 266 px = 64% H. Rótulo arriba a la izquierda, línea en L desde debajo del rótulo hasta el borde del círculo. Aro blanco de ~8 px (3% del diámetro).
- **Castillo**: grabado abajo a la derecha del centro, cortado por el borde inferior y luego por el superior (llega a y = 0 a 6,27 s). Bloque de texto en el cuadrante superior izquierdo (x 150–316, y 115–149).
- **SIGLO XI**: China a la izquierda (x 8–290), gráfico a la derecha: eje vertical en x 350, eje horizontal en y 272, de x 350 a 644 (40% W). Barra EUROPE en x 429–453 (25 px de ancho), cifra encima a la izquierda.
- **Ruta**: plano general de Eurasia centrado en el Caspio-Irán; China a la derecha (x 476–717), Mediterráneo a la izquierda. Bordes del cuadro desenfocados (profundidad de campo simulada).
- **Línea de texto**: una sola línea de cuerpo grande, centrada en vertical (y ≈ 196), que se sale por los dos lados; la marca de agua es lo único fijo.
- **Gates–KSI**: un círculo centrado (aro x 298–437, 34% H de diámetro) que después se corre a x 126–265; el segundo, en x 441–579. Nombres a 18 px debajo del aro. Línea punteada horizontal a la altura del centro de los círculos (y ≈ 203), de borde a borde de aro.
- **EE. UU.**: el país termina en el centro (x 246–465, y 150–255), "UNITED STATES" a su izquierda centrado verticalmente con él, "IS BROKE" a su derecha.
- **China / Canadá**: país en el centro, retrato circular de 97 px (23% H) pegado arriba a la derecha del país y montado sobre él, nombre a la izquierda del retrato.
- **1839**: pintura centrada horizontalmente con su paspartú (x 146–586 al final, 60% W; y 44–369), logo arriba a la izquierda.
- **Opio**: tarjeta de papel centrada (x 99–639, 73% W; y 30–366, 81% H).
- **Opium Fleet**: grabado centrado, termina en 591 px de ancho (80% W) y cortado arriba y abajo.
- **Inventos**: tres círculos de ~118 px (28% H) en fila sobre la línea y ≈ 213 (0,51 H), centros en x ≈ 184, 375, 570 (separación ~193 px = 26% W); rótulos debajo en y ≈ 295–311.
- **Reels**: dos paneles de 194x342 px (proporción 0,567, prácticamente 9:16), azul en x 110–303 y marrón en x 432–625, los dos en y 36–377 (margen superior e inferior de 36–37 px = 9% H). Texto centrado en el hueco entre ambos. Las etiquetas van centradas en el ancho del panel, en el tercio superior (y ≈ 40–80) o bajo la mancha (y 252–291).

Escala: los mapas y fotos están siempre más grandes que el cuadro en algún momento (se mueven por encima de él); los textos rara vez pasan de 6% H.

## 6. Texturas y tratamiento de imagen

Ruido medido como desvío de alta frecuencia (imagen menos su versión con desenfoque gaussiano de 2–3 px) en zonas planas (`ruido.py`):
- Rojo de pantalla completa (10,6 s): 0,00. **No hay grano de película agregado** en todo el compilado; los colores planos son planos.
- Fondo marino del SIGLO XI: 0,53; fondo de "1839": 0,31; fondo negro de reels: 1,73 (es la grilla); papel crema de Gates: 3,25 (textura de papel real).

Por familia:
- **Mapas planos** (clips 1, 4, 7, 8, 9, 13): rellenos planos, bordes de país de 1 px. El país resaltado lleva borde blanco de ~2 px y halo blanco difuso de ~6–10 px (`z_venezuela.png`, `full_china.png`). Venezuela tiene además un relieve tenue más oscuro dentro (aproximado, como una textura de mapa en relieve a baja opacidad). En los mapas azules (clips 7–9) hay una grilla de líneas más claras cada 38 px (EE. UU.) o cada 20–21 px (China y Canadá) (`grilla.py`), y viñeta oscura en las esquinas. En los mapas de la ruta (clips 4 y 13) los bordes del cuadro están desenfocados (desenfoque de profundidad, centro nítido): radio aproximado de 4–8 px en las esquinas, cero en el centro.
- **Pergamino del diario** (clip 1): textura de papel envejecido con manchas grandes y suaves; el texto tiene desenfoque de profundidad (la línea 1 del titular y la bajada borrosas, la línea 2 nítida) (`z_titular.png`).
- **Pergamino claro** (clip 5): papel con mancha de agua vertical abajo a la derecha; estático (diferencia 0,03 entre 16,2 y 16,6 s).
- **Papel crema cuadriculado** (clip 6): cuadrícula de ~12 px muy tenue, manchas y pequeños puntos; el fondo se desplaza un poco (diferencia 1,34 entre 17,5 y 18,3 s, contra 0,01 entre cuadros iguales).
- **Fondos oscuros con grilla** (clips 2, 10, 14): grilla de ~21,6 px (Kenmure), ~21 px (1839) o ~16,5 px (reels), contraste de 2 a 6 niveles sobre 255, con bloques algo más oscuros irregulares (parece una textura de plano o papel milimetrado muy oscurecido) (`z_grid_dark.png`).
- **Fotos en círculo**: Kenmure, ByN con aro blanco; Gates y KSI, personas recortadas sin fondo sobre disco crema, con la cabeza que sobresale del aro por arriba (efecto "sale del marco"); Xi y Carney, foto rectangular enmascarada en círculo sin aro (`z_gates.png`, `z_carney.png`).
- **Grabados** (clip 3): tinta negra pura sobre blanco, recortado, sin sombra (`z_castillo.png`).
- **Imágenes de archivo** (clips 10–12): pintura con paspartú blanco y sombra difusa oscura (clip 10); papel con bordes difuminados de ~10–15 px (clips 11 y 12), sin sombra; en el clip 11, el fondo ocre tiene salpicaduras y manchas de tinta negra irregulares a los costados, y franjas grunge desenfocadas abajo a la izquierda (`full_opio.png`).
- **Color sobre imagen** (clip 11): círculos dibujados a mano de ~2 px, rojo-naranja, abiertos (no cierran del todo), encima de la pintura (`z_opio_linea.png`).
- **Marcador** (clips 1 y 5): en el 1 es una barra rectangular plana y opaca detrás del texto; en el 5 es un trazo a mano de ~3 px (subrayado) y un óvalo a mano que se pasa de largo y no cierra, detrás o encima del texto (`z_mansion.png`).
- **Reels** (clip 14): grilla de los paneles deformada como ojo de pez (las líneas se curvan hacia los bordes), viñeta oscura en el borde de cada panel, papel con ruido; etiquetas con bordes de papel rasgado e irregular; la mancha del "?" tiene borde irregular de tinta. Fotos ByN o sepia (protestas, laboratorio) (`full_reels.png`, `z_etiqueta.png`).
- **ByN contra color**: el color aparece en mapas, acentos y en las pinturas de archivo; fotos de archivo y grabados van en ByN o sepia.

## 7. Inventario de movimientos

Duración en cuadros a 30 fps. "Escalonado 12" = la pose cambia cada 2 o 3 cuadros (ver sección 9).

| Elemento (clip) | Tipo | Inicio–fin (s) | Cuadros | Distancia / valores | Curva | Cadencia | Evidencia |
|---|---|---|---|---|---|---|---|
| Panel de pergamino (1) | Sube desde abajo, borde superior recto | 0,40–1,40 | 30 | Borde de y 414 a y 0 (100% H). Posiciones: 347 (0,43), 291 (0,57), 243 (0,63), 205 (0,70), 169 (0,77), 139 (0,90), 111 (0,97), 87 (1,03), 65 (1,10), 45 (1,23), 27 (1,30), 11 (1,37) | Salida suave (ease-out cúbica aprox.) | Escalonado 12 | `borde_panel.py` en `t00` |
| Opacidad del panel (1) | Fundido | 0,77–1,75 | ~30 | De ~0,45 a 1 (el rojo del país se ve a través: R−G 98 → 10) | Lineal aprox. | Escalonado 12 | mismo |
| Barra amarilla del titular (1) | Barrido de izquierda a derecha | 0,77–~2,6 | ~55 | Borde derecho de x 209 a 483 (37% W), unos 12 px por pose | Lineal (~145 px/s) | Escalonado 12 | `bbox_rafaga.py` en `t00` |
| Titular (1) | Sube con el panel y sigue | 0,77–~2,5 | ~52 | y de 380 a 144 | Salida suave | Escalonado 12 | mismo |
| Foto del cartel (1) | Sube desde abajo | 1,43–~2,6 | ~35 | Borde superior de 361 a ~285 | Salida suave | Escalonado 12 | `borde_panel.py` |
| Círculo Kenmure (2) | Escala y fundido de entrada | 3,067–3,533 | 14 | Diámetro 234 → 264 px (0,88 → 1,0); gris medio #686864 → #c3c3c2 (opacidad ~0,45 → 1) | Salida suave | Escalonado 12 (cuadro a cuadro) | `t03` |
| Círculo Kenmure (2) | Escala lenta continua | 3,53–5,37 | 55 | 264 → 266 px y sigue | Lineal | Escalonado 12 | `t03` |
| Rótulo Kenmure (2) | Palabra por palabra | "KENMURE" 3,367; "CASTLE" 3,533 | corte | – | Aparición seca | – | `t03_hoja.png` |
| Línea discontinua en L (2) | Se dibuja | ~3,90–4,30 | ~12 | Vertical hacia abajo y luego horizontal hasta el círculo | Lineal aprox. | Escalonado 12 | `t03_hoja.png`, `z_kenmure.png` |
| Grabado del castillo (3) | Sube y crece | 5,40–6,27 | 26 | Tope de la tinta de y 108 a 0; borde izquierdo de 188 a 149 con el derecho fijo en 546 | Salida suave | Escalonado 12 | `bbox_rafaga.py` en `t05` |
| "ARISTOCRATIC" / "POWER" (3) | Palabra por palabra | 5,733 / 5,800 | corte | – | Seca | – | `t05_hoja.png` |
| Contador "200000" (4) | Cuenta de 0 a 200000 | 6,767–7,500 | 22 | 10 poses: 0, 22222, 44444, 66667, 88889, 111111, 133333, 155556, 177778, 200000 (= 200000 × k/9), una por pose de 2 o 3 cuadros | Lineal | Escalonado 12 (cuadro a cuadro) | ráfaga `t068` |
| Barra EUROPE (4) | Crece con el contador | 6,767–7,500 | 22 | Hasta 55 px de alto (13% H) | Lineal | Escalonado | mismo |
| Rótulo "CHINA" (4) | Letra por letra | 7,27–8,07 | 24 | Una letra cada ~6 cuadros | Seco | – | mismo |
| Barra CHINA (4) | Crece y cambia de color | 8,17–~8,7 | ~16 | Gris azulado → rojo #cb433a | Salida suave | Escalonado 12 | `t07` |
| Cámara hacia la barra roja (4) | Push-in con paneo | 8,43–10,33 | ~57 | Ancho de la barra (25 px al empezar): 30 (8,77), 39 (9,07), 50 (9,27), 64 (9,47), 72 (9,57), 96 (9,67), 139 (9,87), 168 (9,97), ≥428 (10,17), ≥578 (10,27), pantalla llena (10,33, cuadro 310). Escala total ~30x | Acelera cada vez más (más fuerte que una exponencial al final; ver claves en la receta 10) con desenfoque de movimiento en los últimos 4 cuadros | Escalonado 12 | `bbox_rafaga.py` en `t07` |
| Línea de ruta sobre rojo (4) | Aparece por opacidad | 11,0–11,4 | ~12 | – | Lineal | Escalonado 12 | `t10_hoja.png` |
| Pull-back al mapa (4) | Alejamiento | 11,5–14,6 | ~93 | Alto de China: pantalla completa (12,3) → 385 (12,4) → 341 (12,5) → 303 (12,7) → 249 (13,0) → 223 (13,3) → 201 (13,6) → 187 (13,9) → 175 (14,2) → 169 (14,5). Escala mayor que 2,5x (estimada ~3,3x) → 1 | Salida suave (decaimiento exponencial) | Escalonado 12 | `bbox_rafaga.py` en `t10` |
| Dibujo de la ruta (4) | Trazo que crece hacia el oeste | 11,9–14,3 | ~72 | De China al Mediterráneo, ~3 px de grosor | Sigue a la cámara | Escalonado 12 | `t10_hoja.png` |
| Línea de texto (5) | Deslizamiento a la izquierda | 14,70–16,13 | 43 | 233 px (32% W). Por pose: 4, 7, 11, 13, 15, 17, 18, 19, 20, 19, 19, 17, 16, 14, 11, 8, 4, 1 | Entrada y salida suaves (sinusoidal) | Escalonado 12 | `desplaz.py` en `t14` |
| Subrayado "mansion" (5) | Trazo a mano | 14,73–15,47 | 22 | ~140 px | Lineal | Escalonado 12 | `bbox_rafaga.py` en `t14` |
| Óvalo "10 bedrooms" (5) | Trazo a mano | 15,60–15,80 | ~6 | ~420 x 48 px | Rápido, lineal | Escalonado 12 | mismo |
| Aro de Gates (6) | Fundido de entrada | 16,73–17,07 | 10 | #f08566 → #ed4c25 | Lineal | Escalonado 12 | `t14` (n504–512) |
| Retrato de Gates (6) | Sube dentro de la máscara circular | 16,73–17,10 | ~11 | Desde debajo del círculo hasta su lugar | Salida suave | Escalonado 12 | `t14_hoja.png` |
| Nombre (6) | Palabra por palabra | "Bill" 17,6; "Gates" 17,8 | corte | – | Seca | – | `t17_hoja.png` |
| Grupo Gates (6) | Desplazamiento a la izquierda | 18,45–19,60 | ~35 | 172 px (23% W): borde izquierdo del aro 298 → 126 | Entrada y salida suaves | Escalonado 12 | `bbox_rafaga.py` en `t17` |
| Línea punteada (6) | Se dibuja hacia la derecha | 19,10–19,40 | ~9 | 158 px | Lineal | Escalonado 12 | mismo |
| Círculo KSI (6) | Fundido de entrada (aro y foto) | 19,40–19,90 | ~15 | Opacidad 0 → 1 | Lineal | Escalonado 12 | `t17_hoja.png` |
| Cámara EE. UU. (7) | Paneo a la izquierda | 20,33–23,03 | 81 | 313 px (43% W) a la izquierda y 11 px hacia abajo; pico de 16 px cada 3 cuadros (~160 px/s) | Entrada y salida suaves (sinusoidal) | **30 fps reales** | `fase.py` en `t20` |
| "UNITED STATES" (7) | Fundido de entrada | ~20,6–21,2 | ~18 | Pegado al mapa (se mueve con él) | Lineal | 30 fps | `t20_hoja.png` |
| Relleno de EE. UU. (7) | Cambio de color | 22,2–22,9 | ~21 | Color del océano → rojo #ba0f27 (pasa por violeta) | Lineal | 30 fps | mismo |
| "IS BROKE" (7) | Fundido de entrada | 22,4–22,8 | ~12 | – | Lineal | 30 fps | mismo |
| Cámara China (8) | Paneo hacia arriba a la izquierda | 23,10–25,10 | 60 | Contenido 115 px a la derecha y 67 px hacia abajo; 2–3 px por pose al principio, 8–9 al final | Entrada suave (acelera hasta el corte) | Escalonado 12 | `fase.py` en `t23` |
| Retrato Xi (8) | Fundido de entrada | 23,2–23,6 | ~12 | Círculo de 97 px | Lineal | Escalonado 12 | `t23_hoja.png` |
| Nombres (8, 9) | Palabra por palabra | "Xi" 23,5 / "Jinping" 23,7; "Mark" 26,7 / "Carney" 26,9 | corte | – | Seca | – | mismo |
| Cámara Canadá (9) | Asentamiento | 25,13–25,60 | ~14 | 7 px a la derecha y 4 hacia abajo, después quieta | Salida suave | Escalonado 12 | `fase.py` |
| Retrato Carney (9) | Fundido de entrada | 25,7–26,0 | ~9 | – | Lineal | Escalonado 12 | `t23_hoja.png` |
| Pintura 1839 (10) | Fundido de entrada muy lento | 27,43–31,03 | ~108 | Luminancia media de #3d3427 a #b1afbe | Lineal | Escalonado 12 | `bbox_rafaga.py` en `t27` |
| Pintura 1839 (10) | Push-in | 27,83–31,03 | ~96 | Ancho 367 → ~440 px (1,2x) | Lineal | Escalonado 12 | mismo |
| Logo "1839" (10) | Fundido de entrada | 29,03–29,73 | ~21 | – | Lineal | Escalonado 12 | `t27_hoja.png` |
| Tarjeta de opio (11) | Push-in lento | 31,07–35,03 | ~119 | Ancho 506 → 540 px (1,07x) | Lineal | Escalonado 12 | `bbox_rafaga.py` en `t31` |
| Círculos a mano (11) | Se dibujan | 31,5–33,5 | ~60 | Primero el de la derecha, después el de la izquierda; caja final 140x65 px | Lineal aprox. | Escalonado 12 (por debajo del umbral de 0,3%: la "pose de 53 cuadros" de `cadencia_seg.py` no es una pausa) | `bbox.py` a 31,5–34,0 |
| Grabado Opium Fleet (12) | Push-in | 35,70–39,30 | ~108 | Ancho 461 → 591 px (1,28x) | Entrada y salida suaves | Escalonado 12 | `bbox_rafaga.py` en `t36` |
| Mapa de inventos (13) | Oscurecer y desenfocar | 39,833–40,033 | 6 | Luminancia media 87 → 66; nitidez 4,7 → 2,4 | Salida suave | Escalonado 12 (cuadro a cuadro) | ráfaga `t398` |
| Imagen "papel" (13) | Fundido de entrada | 40,0–40,5 | ~15 | – | Lineal | Escalonado 12 | `t39_hoja.png` |
| Círculos blancos 2 y 3 (13) | Fundido de entrada | 40,8–41,8 | ~30 | Translúcidos (~0,5) y después opacos | Lineal | Escalonado 12 | mismo |
| Rótulos (13) | Aparición seca | PAPEL 40,6; PÓLVORA 41,47; IMPRENTA 42,13 | corte | – | Seca | – | mismo |
| Grupo de inventos (13) | Se achica y va a China | 43,0–44,5 | ~45 | Ancho del grupo 503 → ~165 px (0,33x), desplazado ~250 px a la derecha | Entrada y salida suaves | Escalonado 12 | `bbox_rafaga.py` en `t42` |
| Mapa (13) | Enfoca y aclara | 43,5–44,5 | ~30 | Tierra media 146 → 211 de luminancia | Lineal | Escalonado 12 | `foco.py` |
| Foco en Europa (13) | Oscurece todo menos Europa | 44,6–45,0 | ~12 | Tierra fuera del foco 211 → 156; centro del foco (240, 134) | Salida suave | Escalonado 12 | `foco.py` |
| Etiqueta "MANY ARGUED…" (14) | La tira de papel se alarga y el texto se escribe letra por letra | 47,17–48,3 | ~34 | – | Lineal | Mixta | `t47_hoja.png` |
| Panel azul (14) | Aparición seca | 47,30 | corte | Foto en círculo dentro | – | – | `t47` |
| Foto del laboratorio (14) | Escala | 47,6–47,75 | ~5 | El círculo pasa a desbordar el panel | Salida suave | Mixta | `t47_hoja.png` |
| Foto de protestas (14) | Sube desde abajo dentro del panel marrón | 48,0–48,6 | ~18 | Hasta ocupar el 40% inferior del panel | Salida suave | Mixta | `t46_hoja.png` |
| Mancha "?" (14) | Crece | 49,4–50,8 | ~42 | De ~25 px a 114x85 px | Salida suave | Mixta | `bbox_rafaga.py` en `t50` |
| Etiquetas (14) | Fundido de salida | 51,4–51,9 | ~15 | – | Lineal | Mixta | `t50_hoja.png` |
| Mancha "?" (14) | Empujada por un bloque de concreto: sacudida | 52,2–53,3 | ~33 | ±25 px en x, irregular | Irregular | Mixta | `bbox_rafaga.py` en `t50` |
| Mancha "?" (14) | Vuelve a su lugar | 53,4–54,5 | ~33 | 47 px a la izquierda | Salida suave | Mixta | mismo |
| Foto de protestas (14) | Baja y sale | 52,9–53,4 | ~15 | – | Entrada suave | Mixta | `t50_hoja.png` |
| Foto de laboratorio ByN (14) | Fundido de entrada | 54,2–54,6 | ~12 | – | Lineal | Mixta | mismo |
| Mancha "?" (14) | Sale hacia arriba | 54,75–54,90 | ~5 | y 142 → 107 → 50 | Entrada suave (acelera) | Mixta | mismo |

## 8. Transiciones entre escenas

| Tiempo (s) | Entre | Tipo | Duración | Cómo se hace (cuadro a cuadro) |
|---|---|---|---|---|
| 0,40–1,75 | Mapa → diario (dentro del clip 1) | **Panel que sube** con fundido | 30 cuadros de movimiento + opacidad hasta 1,75 | Un rectángulo de pergamino del ancho total entra por abajo con el borde superior recto y nítido (sin desenfoque), desacelerando (ver posiciones en la sección 7). Empieza a opacidad ~0,45: el mapa y el país rojo se ven a través, rosados. Sobre el panel viajan el titular (y la barra amarilla que ya empieza a barrer) y la foto de abajo. El rótulo "VENEZUELA" se tapa con el panel; no se mueve. |
| 3,067 | Diario → Kenmure | Corte seco | 1 cuadro (90% de píxeles) | El círculo ya entra a escala 0,88 y opacidad ~0,45 y termina de aparecer en 14 cuadros. |
| 5,367 | Kenmure → castillo | Corte seco | 1 cuadro (95%) | El grabado entra ya en movimiento hacia arriba. |
| 6,767 | Castillo → SIGLO XI | Corte seco | 1 cuadro (98%) | – |
| 8,43–10,33 | Gráfico → rojo plano (dentro del clip 4) | **Zoom de cámara hacia un elemento** hasta llenar la pantalla con su color | ~57 cuadros | Escala que acelera cada vez más, centrada en la barra roja; el resto del gráfico sale por los bordes. Los últimos cuadros llevan desenfoque de movimiento horizontal en los bordes de la barra (10,17–10,30; a 10,30 todavía se ve azul marino a la izquierda, x 0–158). Después, ~20 cuadros de rojo plano #cb4339 (10,33–11,0). |
| 10,33–12,3 | Rojo plano → mapa | **Match cut por color** + pull-back | ~60 cuadros | El rojo plano pasa a ser el interior de China: aparece una línea de ruta más oscura por opacidad, después el rojo se vuelve el naranja de China (#cc380a) y aparecen bordes y países vecinos mientras la cámara se aleja. |
| 14,633 | Mapa → línea de texto | Corte seco | 1 cuadro (63%) | – |
| 16,667 | Texto → Gates | Corte seco | 1 cuadro (47%, mismo tipo de papel) | – |
| 20,333 | Gates → EE. UU. | Corte seco | 1 cuadro (98%) | – |
| 23,067 | EE. UU. → China | Corte seco | 1 cuadro (56%) | – |
| 23,1–25,133 | China → Canadá | **Paneo que acelera + corte** sobre la línea discontinua | 60 cuadros de paneo + corte | La cámara acelera hacia arriba a la izquierda siguiendo la línea; corta a Canadá con la misma línea que sigue hacia el este, y el nuevo plano se asienta en 14 cuadros. |
| 27,333 | Canadá → 1839 | Corte seco a casi negro | 1 cuadro (81%) | La pintura arranca invisible y aparece en 3,6 s. |
| 31,067 | 1839 → opio | Corte seco | 1 cuadro (93%) | – |
| 35,03–35,60 | Opio → Opium Fleet | **Empuje vertical** (la escena sale por abajo, la nueva entra por arriba) con desenfoque de movimiento | ~17 cuadros | 35,03–35,10: la escena saliente da un primer salto hacia abajo de ~24 px. Borde entre escenas: y 24 (35,10), 112 (35,20), 206 (35,27), 284 (35,37), 360 (35,43), fuera (35,53). Unos 80–90 px por pose, casi constante con leve frenado. Las dos escenas llevan desenfoque vertical fuerte. Entre ambas se ve una franja horizontal fina oscura (borde de la escena). La entrante se asienta 35,53–35,70 con un pequeño cambio de escala. |
| 39,833 | Opium Fleet → mapa de inventos | Corte seco + oscurecer y desenfocar | 1 cuadro + 6 cuadros | Corte al mapa nítido-borroso (nitidez 4,7) y en 6 cuadros baja a luminancia 66 y nitidez 2,4. |
| 45,900 | Mapa → reels | Corte seco | 1 cuadro (71%) | – |
| 55,0 | Fin | Corte en mitad de un movimiento | – | La mancha "?" está saliendo por arriba. |

## 9. Ritmo general

- **Cadencia, confirmada con una corrección de lectura.** En 12 de los 14 clips la imagen cambia cada 2 o 3 cuadros, alternando (2, 3, 2, 3…): 12 imágenes únicas por segundo (`cadencia_seg.py`: Venezuela 2:15 / 3:14, Kenmure 2:9 / 3:9, SIGLO XI 2:36 / 3:36, etc.). El mismo escalonado afecta también a los fundidos de opacidad y a las escalas lentas (Kenmure, 3,07–3,53 s: el brillo sube en escalones de 2–3 cuadros), no solo a poses de personajes. Por eso no parece animación dibujada a mano "en dos", sino **clips renderizados o convertidos a 12 fps** antes de armar el compilado a 30 fps. El clip de EE. UU. (20,33–23,07) cambia en todos los cuadros (1:81): 30 fps reales. El clip de reels es mixto (pausas 2 3 2 3 … con tramos 2 2 1 2 2 1). Separando la diferencia entre cuadros por panel (48,3–49,4 s, ráfaga `t483`), el panel marrón de la derecha cambia cada 2 o 3 cuadros (12 por segundo) y el panel azul de la izquierda cada 5 cuadros (6 por segundo), desfasados: la suma de los dos da el patrón mixto.
- Las "poses largas" de `cadencia.txt` (20, 25, 53 cuadros) no son pausas: en el clip del opio la tarjeta sigue creciendo y los círculos se siguen dibujando, con cambios por debajo del umbral de 0,3%.
- **Duración de los clips**: entre 1,4 s (castillo) y 9,1 s (reels), media de 3,9 s. Cortes secos casi siempre.
- **Dentro de cada clip**: una entrada en los primeros 0,3–0,5 s, uno o dos "golpes" de información (nombre, rótulo, cifra) cada 0,2–0,8 s, y casi siempre un movimiento de cámara continuo y lento de fondo (paneo o push-in del 7% al 30%).
- **Textos**: palabra por palabra con 5–6 cuadros entre palabras; letra por letra con ~6 cuadros por letra en rótulos cortos ("CHINA") y 2–3 cuadros por letra en etiquetas largas (reels).
- **Curvas**: salida suave para entradas (panel, escala del círculo, subida del grabado), entrada y salida suaves para traslados (texto, grupo Gates, paneo EE. UU.), lineal para fundidos, barridos y push-in lentos, exponencial para el zoom a la barra.

## 10. Recetas para recrearlo en código

Composición base sugerida: 1920x1080 a 30 fps (multiplicar las medidas en píxeles por 2,609 = 1920/736; las fracciones de W y H se mantienen). Todo lo que sigue usa `interpolate` con `Easing` de Remotion o equivalentes.

**Componentes que se repiten entre clips** (conviene armarlos una vez y reutilizarlos):
- Disco rojo-naranja con la primera letra encima, seguido de texto blanco ancho y muy negro ("SIGLO XI", "1839"): misma pieza en dos clips (6,77 s y 29,0 s).
- Nombres o rótulos que aparecen palabra por palabra ("Bill" → "Bill Gates", "Xi" → "Xi Jinping", "Mark" → "Mark Carney", "KENMURE" → "KENMURE CASTLE", "ARISTOCRATIC" → "POWER").
- Línea punteada o discontinua que une dos cosas (Kenmure, Gates–KSI, ruta China–Canadá).
- País o región destacado en rojo con borde blanco fino y halo blanco (Venezuela, China, EE. UU., Canadá).
- Desenfoque de profundidad de campo en los bordes de los mapas (centro nítido, bordes borrosos).
- Fondos con grilla muy tenue (papel cuadriculado o grilla de plano).

**Capa opcional de escalonado a 12 fps**: calcular cada animación con `const f = Math.floor(frame * 12 / 30) * 30 / 12;` en lugar de `frame`. Aplicarla a todo menos al clip tipo EE. UU. Da el patrón 2, 3, 2, 3 medido.

**Procedural (sin imagen)**
1. **Fondo con grilla tenue**: color base (#1d1d16, #180e01 o #000000) y líneas de 1 px cada 21,6 px (2,9% del ancho de 736; en 1920, ~56 px) con opacidad 0,02–0,03 en blanco. Opcional: rectángulos irregulares 0,01 más oscuros. Para los mapas azules: base #0a1b89 (o #121161), líneas a opacidad 0,08 cada 38 px (o 20 px), viñeta radial negra al 35% en las esquinas.
2. **País resaltado**: path SVG relleno plano (#eb2112, #cd4639, #cc380a o #ba0f27), `stroke` blanco de 2 px y `filter: drop-shadow(0 0 6px rgba(255,255,255,0.8))`. Necesita geometría (world-atlas o Natural Earth; en el proyecto ya hay world-atlas 2.0.2).
3. **Rótulo con glow** ("VENEZUELA"): Cinzel 700, 5,5% H, blanco, `text-shadow: 0 0 8px #fff, 0 0 16px rgba(255,255,255,0.6)`.
4. **Panel que sube** (clip 1): usar las posiciones medidas como claves (borde superior en fracción de H): `translateY = interpolate(f, [12, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43], [1, 0.84, 0.70, 0.59, 0.50, 0.41, 0.34, 0.27, 0.21, 0.16, 0.11, 0.065, 0.027, 0].map(v => v * H))`. Es una curva entre lineal y cuadrática de salida: `Easing.out(Easing.cubic)` sube demasiado rápido (daría 0,13 H en el cuadro 27 contra 0,34 medido). Opacidad `interpolate(f, [23, 52], [0.45, 1])`. Textura de pergamino: ver "necesita imagen", o un degradé radial #e3d9ca → #cfc3ab más ruido SVG `feTurbulence` (baseFrequency 0,008, 2 octavas) al 10%.
5. **Barra de marcador**: rectángulo #ded414 de 6,8% H detrás de la línea, `scaleX` de 0 a 1 con origen a la izquierda, lineal, en ~55 cuadros.
6. **Subrayado y óvalo a mano**: path SVG con `strokeDasharray` y `strokeDashoffset` animado, trazo de ~3 px (en 736) #e3de3a, `stroke-linecap: round`. Subrayado: 22 cuadros, lineal. Óvalo: 6–7 cuadros, que se pase ~15° de la vuelta y no cierre. El óvalo es un path con leve irregularidad (dos o tres curvas de Bézier, no una elipse perfecta).
7. **Círculos dibujados sobre imagen** (clip 11): igual que el óvalo, trazo de 2 px #e8452a, ~30 cuadros cada uno, uno después del otro, con un hueco de ~20° arriba.
8. **Logo disco + texto** ("SIGLO XI", "1839"): disco de 9% H #da4226 con una textura de motas al 10%; texto Unbounded 800 de 4,2% H blanco; la primera letra con el color del fondo, solapada sobre el disco. Entrada: opacidad 0 → 1 en 21 cuadros.
9. **Gráfico de barras con contador**: ejes blancos de 3 px (en 736), barra #25bbe6 de 25 px de ancho. Contador: `Math.round(interpolate(f, [0, 22], [0, 200000], {extrapolateRight: 'clamp'}))` con `f` escalonado a 12 fps (da 0, 22222, 44444… 200000 en 10 poses), sin separador de miles (el original muestra "200000"). Rótulo letra por letra: `text.slice(0, Math.floor((frame - start) / 6))`. Barra 2: altura con `Easing.out(Easing.quad)` en 16 cuadros y color interpolado de #878f9e a #cb433a.
10. **Zoom hasta llenar con el color**: escala con claves medidas (ancho de la barra / 25 px): `scale = interpolate(f, [252, 263, 272, 278, 284, 290, 296, 299, 305, 308, 310], [1, 1.2, 1.56, 2.0, 2.56, 3.84, 5.56, 6.7, 17, 23, 30])`, con `transform-origin` en el centro de la barra y paneo para centrarla. Una exponencial pura queda muy por encima (daría ~190 px de barra a 9,47 s contra 64 medidos). En los últimos 4 cuadros, desenfoque de movimiento horizontal (SVG `feGaussianBlur stdDeviation="8 0"`). Después, rojo plano #cb4339 ~20 cuadros.
11. **Pull-back sobre mapa**: escala con claves medidas (alto de China / 169 px): `scale = interpolate(f, [345, 369, 372, 375, 381, 390, 399, 408, 417, 426, 435], [3.3, 2.45, 2.28, 2.02, 1.79, 1.47, 1.32, 1.19, 1.11, 1.04, 1.0])`. Antes de 12,3 s China no entra en el cuadro y solo se sabe que la escala es mayor que 2,5 (3,3 es estimado). `Easing.out(Easing.exp)` frena demasiado pronto (daría China de ~210 px a 12,5 s contra 341 medidos). Ruta: path #8a1b18 de 3 px con `strokeDashoffset` sincronizado con la escala. Profundidad de campo: copia desenfocada (blur 6 px) del mapa enmascarada con un degradé radial transparente en el centro y opaco en los bordes.
12. **Texto palabra por palabra**: `words.slice(0, k)` con k que sube en cuadros fijos (5–6 cuadros entre palabras), sin fundido.
13. **Línea punteada**: `stroke-dasharray: 4 4` (en 736) #e05a3c, 2 px, dibujada con un `clipPath` que crece de izquierda a derecha en 9 cuadros.
14. **Paneos y push-in**: `translateX = interpolate(frame, [0, 81], [0, -313*k], {easing: Easing.inOut(Easing.sin)})` (EE. UU., sin escalonado). Push-in de archivo: escala 1 → 1,2 lineal en 96 cuadros (1839) o 1 → 1,28 con `Easing.inOut(Easing.quad)` en 108 cuadros (Fleet).
15. **Fundido lento de archivo**: opacidad 0 → 1 lineal en 108 cuadros sobre fondo oscuro (1839).
16. **Empuje vertical** (35,03 s): contenedor con las dos escenas apiladas (nueva arriba). `translateY = interpolate(f, [0, 16], [0, H*1.05], {easing: Easing.bezier(0.3, 0, 0.6, 1)})`, desenfoque vertical `feGaussianBlur stdDeviation="0 10"` en los cuadros intermedios, franja oscura de 3 px entre escenas. La entrante termina con un ajuste de escala de 1,03 a 1 en 5 cuadros.
17. **Corte + oscurecer y desenfocar** (39,83 s): opacidad de una capa negra de 0 a 0,25 y `blur` de 0 a 4 px en 6 cuadros.
18. **Grupo que se achica** (inventos): `scale` 1 → 0,33 y `translateX` +250 px con `Easing.inOut(Easing.cubic)` en 45 cuadros, mientras la capa negra y el blur del punto 17 vuelven a 0.
19. **Foco radial**: capa negra al 30% con `mask-image: radial-gradient(circle at 33% 32%, transparent 0, transparent 18%, black 40%)`, opacidad 0 → 1 en 12 cuadros.
20. **Paneles 9:16 con grilla deformada**: rectángulo 26% W x 83% H; grilla de 33 px dibujada en SVG y deformada con `feDisplacementMap` (mapa radial) o dibujando las líneas como curvas cuadráticas que se abren hacia los bordes; viñeta interior `box-shadow: inset 0 0 30px rgba(0,0,0,0.6)`. Para el "bamboleo" (53,3–54,2) animar la escala del desplazamiento ±10% con un seno de período ~0,6 s.
21. **Etiqueta de papel que se escribe**: rectángulo #e4d5ad con borde irregular (polígono con 20–30 vértices desplazados ±1,5 px), ancho que crece de 0 al total en ~8 cuadros con `Easing.out`, y texto Montserrat 800 #cea931 letra por letra cada 2–3 cuadros.
22. **Mancha con sacudida**: forma de tinta (path irregular) negra con "?" blanco. Sacudida: `x = 25 * noise(frame*0.4)` durante 33 cuadros (con `noise` de la librería `@remotion/noise`), retorno con `Easing.out(Easing.quad)` en 33 cuadros, salida `translateY` −92 px con `Easing.in(Easing.quad)` en 5 cuadros.

**Necesita imagen recortada o de archivo** (todas las imágenes del original son de terceros: hay que reemplazarlas por material propio o de dominio público):
- Retratos de personas recortados sin fondo (clip 6) y fotos en círculo (clips 2, 8, 9, 14).
- Grabados y pinturas de archivo (clips 3, 10, 11, 12): para el estilo, cualquier grabado de dominio público. Bordes difuminados: `mask-image` con un rectángulo de bordes desenfocados 12 px. Paspartú del clip 10: borde blanco de ~4% con `box-shadow: 0 8px 30px rgba(0,0,0,0.6)`.
- Texturas de papel (pergamino con manchas, papel crema cuadriculado con motas, fondo ocre con salpicaduras de tinta): o fotografías de papel, o procedural con `feTurbulence` + manchas radiales; las salpicaduras de tinta conviene tenerlas como PNG.
- Banderas dentro de un país (clips 8 y 9): imagen de la bandera enmascarada con el path del país (`clipPath`); las banderas oficiales se pueden dibujar en SVG.
- La marca de agua "B" no se reproduce.

**Parámetros base resumidos**
- Duración de entradas: 10–15 cuadros (fundidos, escala de círculos), 26–30 cuadros (paneles y subidas).
- Traslados de grupo: 35–45 cuadros, `inOut`.
- Push-in de fondo: 1,07x a 1,3x en 96–120 cuadros.
- Pausas entre palabras: 5–6 cuadros. Entre letras: 2–6 cuadros.
- Acentos: rojo-naranja #cb4339 / #ed4c25, amarillo #ded414 / #e3de3a, celeste #25bbe6.

## 11. Lo que no pude determinar

- **Tipografías**: todas son candidatas por forma; no se identificó ninguna. Las alternativas de Google Fonts no tienen siempre el mismo ancho: la extendida fina oblicua (Kenmure) necesita `scaleX` o `skewX`.
- **Cadencia del clip de reels fuera de 48,3–49,4 s**: ahí el panel derecho va a 12 y el izquierdo a 6 por segundo; no se comprobó en el resto del clip.
- **Curvas exactas**: las curvas se dedujeron de 10–20 posiciones escalonadas; "cúbica" o "sinusoidal" son aproximaciones. Los tiempos de inicio y fin tienen ±3 cuadros cuando salen de ráfagas con paso de 2, 3 o 6.
- **Movimiento del mapa debajo del panel** (clip 1): no se midió si el mapa se mueve mientras sube el pergamino (se ve fijo).
- **Si hay escala de cámara además de paneo** en los clips 7 y 8: la correlación de fase mide solo traslación.
- **Textura interior de Venezuela** (relieve más oscuro): puede ser un mapa de relieve a baja opacidad o compresión del video.
- **Color exacto de las banderas** dentro de China y Canadá y de las imágenes de archivo: dependen de las fuentes.
- **Qué pasa después de 55,0 s**: el video termina cortado en mitad del clip de reels.
- **Audio**: el archivo no tiene.
