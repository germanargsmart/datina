# Familia E: mapas documentales

**Referencia:** v5, un compilado de 14 clips de explicativos de geografía e historia. Informe: `../fuentes/informe-v5-mapas-documental.md`.

**Qué es:** no es un estilo único sino un repertorio de piezas que se combinan: mapas planos con un país resaltado, retratos en círculo, un logo de disco con texto ancho, gráficos con contador, líneas de texto con marcador, imágenes de archivo con acercamiento lento y paneles verticales. Lo común: fondos neutros (azul marino, crema, negro, lavanda), un solo acento rojo-naranja o amarillo, cámara lenta y suave, texto que entra palabra por palabra.

## Paleta por pieza

| Pieza | Fondo | Acento | Texto |
|---|---|---|---|
| Mapa lavanda | #8c8fb1 a #9b9dbb (tierra y mar del mismo tono) | país #eb2112 con borde y halo blancos | #fcfdff con halo |
| Mapa azul marino | mar #000b2f, tierra #1c4870 a #2c496c | país #cd4639 | blanco |
| Mapa azul rey | mar #0a1b89, tierra #5578b9 | país #ba0f27 | #d0edfe |
| Mapa índigo | mar #111166, tierra #9393bb con bordes blancos | país relleno con su bandera | #e0e0ec |
| Mapa claro de ruta | tierra #ddd6cf, mar #000b2e | país #cc380a, ruta #8a1b18 | — |
| Fondo oscuro con grilla | #1d1d16, #180e01 o #000 | — | #cccccc |
| Pergamino | #e2dcd2 a #e5dfd5 | marcador #ded414 / #e3de3a | #080605 |
| Papel crema | #f4e8d0 | aro #ed4c25, línea #d37f63 | #0d0907 |
| Ocre con salpicaduras | #cd9a5b, manchas #1b1414 | círculos #e8452a | — |
| Logo de disco | — | disco #da4226 | blanco |
| Gráfico | sobre mapa azul marino | barra #25bbe6 y barra que vira de #878f9e a #cb433a | blanco |

Sin grano: los colores planos miden ruido cero.

## Tipografía

| Uso | Alternativa abierta | Peso | Tamaño (mayúscula, 1080) |
|---|---|---|---|
| Nombre de país o lugar sobre mapa | **Cinzel** | 600 a 700, mayúsculas | 0,051 a 0,058 H, con halo blanco (`text-shadow: 0 0 21px #fff, 0 0 42px rgba(255,255,255,0.6)`) |
| Rótulo fino y oblicuo | **Montserrat** 200 cursiva con `scaleX(1.12)`, o **Lexend Exa** 200 con `skewX(-12deg)` | 200, mayúsculas | 0,027 a 0,034 H |
| Logo y cifras anchas | **Unbounded** 800 o Montserrat 900 | 800 a 900 | 0,034 a 0,048 H |
| Línea de texto grande o nombre de persona | **Inter Tight** 700 | 700 | 0,039 a 0,047 H |
| Nombre sobre mapa oscuro | **Inter** 700 | 700 | 0,032 H, con halo suave |
| Titular de diario | **Libre Caslon Text** o Gelasio 700 | 700 | 0,034 H |
| Texto entre paneles | **Bitter** o Zilla Slab cursiva | 400 | 0,029 H |
| Etiqueta de papel | Montserrat 800 | 800, mayúsculas | 0,024 H, mostaza #cea931 |

Los textos rara vez pasan de 0,06 H.

## Piezas

**Mapa con país resaltado.** Relleno plano, bordes de 0,0025 H. El país: relleno de acento, borde blanco de 0,005 H y halo blanco difuso de 0,015 a 0,024 H (`drop-shadow(0 0 16px rgba(255,255,255,0.8))`). El país termina centrado o un poco a la derecha, el texto a su izquierda. En los mapas azules, grilla y viñeta en las esquinas. En los mapas de ruta, bordes del cuadro desenfocados (centro nítido). La geometría sale de world-atlas, que ya está en el proyecto (`scripts/lib/`).

**Retrato en círculo.** Tres variantes: foto en blanco y negro con aro blanco de 3% del diámetro (círculo de 0,64 H, centrado); persona recortada sobre disco crema con aro #ed4c25, **con la cabeza saliendo del aro por arriba** (0,34 H de diámetro); foto enmascarada en círculo sin aro, pegada arriba a la derecha de un país (0,23 H). Nombre debajo o al costado, palabra por palabra. Una línea punteada une dos retratos o un rótulo con su círculo (en L).

**Logo de disco.** Disco de 0,09 H #da4226 con motas al 10%, y a su derecha un texto ancho y negro blanco (Unbounded 800). La primera letra va del color del fondo, encima del disco. Arriba a la izquierda, en x = 0,048 W, y = 0,12 H. Entra por opacidad en 21 cuadros.

**Gráfico con contador.** Ejes blancos de 0,007 H, barra de 0,034 W de ancho. El contador sube lineal en 10 poses, sin separador de miles en el original (en Datina sí: ver `../../REGLAS.md`, "Contenido"). El rótulo de la barra se escribe letra por letra cada 6 cuadros.

**Línea de texto con marcador.** Una sola línea grande en Inter Tight 700 que se desliza 0,32 W en 43 cuadros (`Easing.inOut(Easing.sin)`). Debajo, un subrayado a mano amarillo (22 cuadros) y un óvalo que no cierra (6 o 7).

**Archivo con acercamiento.** Pintura con paspartú blanco y sombra difusa, o grabado con bordes difuminados. Fundido muy lento (108 cuadros) mientras crece de 1 a 1,2. Sobre fondo oscuro.

**Paneles verticales.** Dos paneles de 0,26 W x 0,83 H (9:16) sobre negro con grilla, con una grilla interior deformada como ojo de pez y viñeta interior. Etiquetas de papel que se escriben, fotos que suben y bajan dentro de cada panel. Un panel a 12 poses y el otro a 6.

## Movimiento

12 poses por segundo, salvo los paneos largos sobre mapa (se pueden hacer a 30 reales). Valores en `../02-movimiento.md`. Lo propio de esta familia: zoom hasta llenar la pantalla de color, alejarse desde dentro de un país, paneos que siguen una línea, palabra por palabra.

## Transiciones

Corte seco (T1) casi siempre. Las especiales, una por video: panel que sube (T8), zoom a color y corte por color (T9), paneo que acelera siguiendo una línea (T10), empuje vertical con desenfoque (T11), oscurecer y desenfocar (T12). Ver `../03-transiciones.md`.

## Ritmo

Clips de 1,4 a 9 s (media de 3,9 s). Una entrada en los primeros 0,3 a 0,5 s, uno o dos golpes de información (nombre, rótulo, cifra) cada 0,2 a 0,8 s, y casi siempre un movimiento de cámara continuo de fondo (paneo o acercamiento del 7 al 30%).

## Qué necesita imagen

Retratos recortados, fotos para los círculos, grabados y pinturas de archivo, escaneos de papel y salpicaduras de tinta. Las banderas se dibujan en SVG. Ver `../06-imagenes.md`.

## Errores a evitar

- Mezclar varias piezas en la misma escena: una pieza por escena.
- Rebotes o resortes: esta familia no tiene.
- Países sin halo, o con halo de color.
- Fundidos en los cortes: son secos.
