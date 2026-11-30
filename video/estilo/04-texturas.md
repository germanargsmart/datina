# Catálogo de texturas y piezas gráficas

Todo esto se hace en código. Medidas en fracción de H y en px a 1920x1080. Dos caminos para las texturas:

- **`@remotion/effects`**, que trae `paper()`, `noise()`, `halftone()`, `gridlines()`, `roughenEdges()`, `tear()`, `grayscale()`, `duotone()`, `contrast()` y `dropShadow()`, entre otros. Se aplican con la propiedad `effects` sobre `<CanvasImage>`, `<Solid>` o un `<HtmlInCanvas>` que envuelve un grupo. Necesitan WebGL al exportar (`05-remotion.md`).
- **Filtros SVG** (`feTurbulence`, `feDisplacementMap`, `feComponentTransfer`, patrones). Sirven donde hace falta control fino o forma exacta.

Todo filtro SVG que pinta color lleva `colorInterpolationFilters="sRGB"`: sin eso calcula en RGB lineal y los colores salen más claros que los hex de esta guía (comprobado en la prueba de la familia D).

En las dos opciones, las semillas son fijas. Una textura "hierve" solo si se cambia la semilla a propósito (familia A, cada 15 cuadros).

## Papeles

| Papel | Base | Cómo se hace | Familia |
|---|---|---|---|
| Crema cuadriculado | #f9f7e7 (de #f8f5e2 a #fcf9e9) | Ruido muy suave de ±2 niveles (`feTurbulence` fractalNoise, frecuencia 0,02 a 0,05). Sin viñeta. Quieto | D |
| Arrugado gris claro | #eae8ec (de #e8e7e9 a #efeef0) | Ruido fino (frecuencia 0,8, 3 octavas) multiplicado al 6 a 10% y un segundo ruido grueso (0,01 a 0,02) para las arrugas en diagonal. Manchas oscuras suaves en las esquinas. 2 o 3 variantes que se alternan con el hervido | A |
| Kraft y sepia | #ccb89e (de #b5a289 a #d1bda3) | Ruido de baja frecuencia (0,004 a 0,01, 2 o 3 octavas) al 6 a 10%, manchas radiales suaves y texto de diario falso en monoespaciada de 0,025 H al 15 a 25% de opacidad, desenfocado 1 a 2 px | B |
| Crema de cuaderno | #d4c9b8 | Como el kraft, más claro | B |
| Pergamino | #e3d9ca a #cfc3ab | Degradé radial más ruido (frecuencia 0,008, 2 octavas) al 10% | E |
| Crema con cuadrícula tenue | #f4e8d0 | Cuadrícula de 0,029 H (31 px) muy tenue, manchas y puntos chicos | E |
| Papel de lámina técnica | #faf7fb | Liso | C |

**Mejor con escaneo real:** el papel arrugado (A) y el kraft (B) se ven mucho mejor con 3 o 4 escaneos propios de papel que con ruido. Ver `06-imagenes.md`.

## Cuadrículas

| Tipo | Paso | Línea | Cómo se ve | Familia |
|---|---|---|---|---|
| Papel cuadriculado gastado | 0,1075 H (116 px), con una línea en el centro exacto horizontal y vertical | 2 a 3 px | **Entrecortada al azar**: tramos de 5 a 40 px y huecos de 3 a 21 px, unos 65% de la longitud con tinta. Cada tramo con una de tres intensidades: #c6c3b2 (60%), #dddaca (30%) y #898676 (10%). Un solo trazo por línea: superponer capas la vuelve continua. En un 8% de los cruces, una cruz de 8 a 13 px en #4b4935 | D |
| Hoja cuadriculada azulada | 0,023 H (25 px) | 1,5 px #b9c3d6 sobre #eef0f6 | Pareja. `repeating-linear-gradient` o `gridlines()` | A |
| Hoja con línea de margen | unos 0,028 H (30 px) | gris, con una línea roja horizontal de margen | — | A |
| Círculo rosa cuadriculado | 0,023 H | #d16a42 sobre #ffdacf | Dentro de un círculo, con 3 o 4 manchas rojas de acuarela al 20% | A |
| Grilla oscura de plano | 0,05 H (56 px a 1920 de ancho) | blanco al 2 o 3% | Sobre #1d1d16, #180e01 o #000. Bloques irregulares apenas más oscuros | E |
| Grilla de mapa azul | 0,05 a 0,09 H | blanco al 8% | Sobre #0a1b89 o #121161, con viñeta negra al 35% en las esquinas | E |

La cuadrícula gastada de D se hace con un `stroke-dasharray` generado con semilla para cada línea, en SVG. Es estática.

## Semitonos y fotocopia

| Textura | Valores | Familia |
|---|---|---|
| Semitono negro | Puntos negros en una grilla rotada 33°, paso de 0,0055 H (6 px), radio según la luminancia o fijo de 0,0015 H para un bloque plano. Multiplicado sobre una forma de color. `halftone()` o patrón SVG con `patternTransform="rotate(33)"` | A |
| Semitono de cuatro colores | Cian, magenta, amarillo y negro en roseta, paso de 0,0075 H (8 px), ángulos 15°, 45°, 75° y 0°, en modo multiplicar | A |
| Bloque de fotocopia oscura | Rectángulo de 0,1 a 0,15 W contra el borde izquierdo, #3a241b o #4b231a, con rayas verticales de escáner: `feTurbulence` estirado (frecuencia "0.002 0.3") con umbral | A |
| Trama de mapa en rombos | Patrón de 0,015 a 0,02 H, líneas #605b53 al 30 a 40% sobre #a6a095 | B |

## Formas planas

| Forma | Valores | Familia |
|---|---|---|
| Medio círculo o cúpula | Diámetro de 0,4 a 0,9 H, cortado por el borde de una hoja. Verde #aad78f, verde claro #ddefd2 al 70 a 80%, salmón #e9b1a0. Modo multiplicar | A |
| Círculo rosa pálido detrás del sujeto | #ffeff0, crece en 20 cuadros | A |
| Abanico | Salmón, gira ±20° en 4 s | A |

## Recortes de imagen

| Tratamiento | Valores | Familia |
|---|---|---|
| Foto en blanco y negro con grano | `grayscale(1)` y `contrast(1.15)`, más grano o semitono. Bordes limpios, sin borde blanco | A |
| Objeto héroe en color | Una capa #e6572a a #ff6a4e en modo multiplicar o color, enmascarada solo al objeto (techo, puerta, globo) | A |
| Retrato en dos tonos | Luminancia mapeada de #471000 (sombras) a #ff8a5c (luces) con `feComponentTransfer` tipo table o `duotone()` | A |
| Recorte con borde de "sticker" | Borde de 0,017 H (18 px) en #dddad5 que sigue el contorno (`feMorphology` dilate o `outline()`) | B |
| Recorte con borde ocre | Borde de 0,02 a 0,03 H en #bba279 | B |
| Contorno grueso de mapa | Contorno de 0,022 H (24 px) en #261f1a y sombra suave de 0,01 H hacia abajo | B |
| Objeto desaturado de archivo | `grayscale(0.9 a 1)`, contraste 1,05 a 1,15, sepia 0,05 a 0,1 | B |
| Figura teñida sobre grabado | Capa de color plano en modo multiplicar recortada por la máscara de la figura: las líneas del buril quedan negras y los blancos toman el color | C |
| Imagen de archivo con bordes difuminados | Máscara de rectángulo con bordes desenfocados de 0,03 H | E |
| Pintura con paspartú | Borde blanco de 0,04 del ancho de la pintura y sombra `0 21px 78px rgba(0,0,0,0.6)` | E |
| Foto con marco | Borde crema #dad1c2 de 0,016 H, sombra `0 12px 32px rgba(0,0,0,0.18)`, girada ±12° | F |

## Sombras

| Sombra | Valores | Familia |
|---|---|---|
| Granulada (papeles sueltos y objetos) | Desplazada 0,03 a 0,06 H abajo a la derecha, desenfoque de 0,025 a 0,035 H, opacidad 35 a 45%, **multiplicada por un ruido binario** para que se vea tramada y no lisa | A |
| Suave de objeto | 0 3 a 5 px, desenfoque 4 a 6 px, rgba(30,20,10,0.35 a 0.45) | B |
| Chinche | 3 px a la derecha y 4 abajo, desenfoque 3 px | B |
| Sin sombra | Personas, formas planas y texto | A, C, D |

## Piezas de papelería

| Pieza | Cómo se hace | Familia |
|---|---|---|
| Cinta adhesiva oliva | Polígono de 4 a 6 vértices con extremos dentados, 0,03 a 0,04 H de ancho y 0,17 a 0,44 H de largo, #beba74 al 85% con un brillo claro lineal. Cambia de forma entre poses (tabla de 3 o 4 formas) y cae girando 45 a 90° en 4 a 8 poses | A |
| Cinta de enmascarar | Rectángulo #c5b38e al 55 a 70% con extremos en zigzag, rotado ±10 a 30°. Variante opaca ocre #b08b4c | B |
| Tira de papel con rótulo | Rectángulo #e0d6c1, #cdc5b6 o #d4cec9 con uno o dos lados rasgados (polígono de 20 a 40 vértices con ruido de ±0,005 H) y rotación de -5° a +5° | B, E |
| Sello de goma | Texto en grotesca condensada negra en #98463d a #b55c51, doble marco rectangular (dos trazos de 0,006 H separados 0,007 H), modo multiplicar, opacidad 0,85, con una máscara de ruido de alta frecuencia (0,8) con umbral para los huecos de tinta. Rotado +6° a +11° | B |
| Chinche | Círculo de 0,031 H (34 px) con degradé radial #d9614f → #b93b2c → #8e2a1e, brillo blanco arriba a la izquierda, aguja gris y sombra | B |
| Hilo rojo | Trazo SVG de 0,005 a 0,007 H (5 a 8 px) en #9c4337 a #c51c26, que se dibuja con `strokeDashoffset`. Recto entre chinches o curvo con rulos (Catmull-Rom) | B |
| Pincelada de etiqueta | Trazo negro de 0,08 a 0,09 H de alto con los bordes desplazados por ruido (`feDisplacementMap`, escala 9 a 15) y extremos deshilachados. Texto encima en mayúsculas blancas de 600 a 700 con interletrado +0,1 em | A |
| Mancha de tinta | Path irregular negro con borde de tinta. Las salpicaduras conviene tenerlas como PNG | E |

## Trazos a mano

| Trazo | Valores | Familia |
|---|---|---|
| Óvalo o elipse blanca | #e8e3de, 0,007 H (8 px), extremos redondeados, 2 o 3 vueltas desfasadas | C |
| Círculo rojo | #f46c64, 0,015 H (16 px), opacidad 0,9, 2 o 3 vueltas | C |
| Flecha | 0,01 H (11 px) en C, 0,003 H en A. Punta en "V" abierta, dos segmentos de 0,03 H a ±30°, no un triángulo relleno | A, C |
| Subrayado y óvalo de marcador | Amarillo #e3de3a, 0,007 H | E |
| Estrella de 4 puntas | Contorno negro de 0,002 H | A |
| Línea punteada | `stroke-dasharray` de 0,01 H, trazo de 0,005 H, #e05a3c o gris | E |

Para que un trazo parezca hecho a mano: dibujarlo como path de varias curvas Bézier (no una elipse perfecta), mover los puntos de control con ruido fijo de ±0,002 a 0,004 H, y que las vueltas no coincidan.

## Lo que no hay que agregar

Medido en las referencias: sin aberración cromática, sin viñeta (salvo los mapas azules), sin desenfoque de movimiento en los barridos, sin destellos de luz y sin grano en las familias B, C, D y E.
