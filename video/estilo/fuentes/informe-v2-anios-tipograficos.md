# Informe v2: kalso.mp4 (1366x1024, 50 fps, 5,84 s, 292 cuadros)

Convenciones. Cuadro n = `B/cuadros/cNNNN.png`, tiempo = (n-1)/50 s. B = `.../scratchpad/ref/v2`. Coordenadas en píxeles del original (x desde la izquierda, y desde arriba) y como fracción de W = 1366 o H = 1024. Las ampliaciones de apoyo están en `.../scratchpad/ref/v2_trabajo/` y los scripts de medición en `.../scratchpad/scripts_v2/`.

Aviso general sobre el material: es una **grabación de pantalla de un sitio web con scroll ("scrollytelling")**, no una pieza de motion pura. La grabación tiene tres defectos que **no son diseño** y no hay que copiar sin querer:
- (a) Fotograma clave (I) cada 50 cuadros (c0001, c0051, c0101, c0151, c0201, c0251, según `ffprobe`). En cada uno salta el tono del fondo.
- (b) Fusión de cuadros (frame blending) por conversión de frecuencia: todo lo que se mueve aparece con una copia gris semitransparente.
- (c) Bloques de compresión de 16 px en el movimiento rápido. El video corre a unos 840 kb/s.

---

## 1. Resumen en 5 líneas

1. Sobre un papel crema grisáceo liso, un disco tipo vinilo color malva se abre en anillos concéntricos desde el centro y deja ver la página (c0001 a c0016, 0 a 0,30 s).
2. Un contador de años gigante y centrado sube cifra por cifra a través de una ventana con recorte: 1905, 1957, 1965, 1974, 1980, 1992, 2008, 2021 y vuelve a 1905 (c0004 a c0110, 0,06 a 2,18 s).
3. El rasgo central: **cada año está en una tipografía distinta, de su época**, y cada cifra rueda como un odómetro (sale por arriba y entra por abajo; en la vuelta a 1905, al revés).
4. Con el año quieto aparece el subtítulo monoespaciado, línea por línea desde una máscara (c0104 a c0111). Después la página se desplaza hacia arriba (desde c0119, 2,36 s) a un collage de fotos con marco, un mapa de islas en silueta y una línea punteada.
5. El capítulo siguiente repite la fórmula en clave rosada: disco, año que rueda de 1905 a 1957, subtítulo y mapa con texto blanco. El video corta en pleno scroll (c0292).

## 2. Guion (lista temporal)

| Tiempo (s) | Cuadros | Qué pasa | Evidencia |
|---|---|---|---|
| 0,00 | c0001 | Ya hay en pantalla un disco malva #a08282 de radio ~204 px (0,20 H), centrado en (683, 516), con un punto negro de 14 px en el centro. Encabezado arriba a la izquierda, logo chico centrado arriba y "1905 — 2021" abajo a la derecha, todo ya visible | c0001 |
| 0,02 a 0,30 | c0002 a c0016 | Los anillos se expanden desde el centro: el disco malva, luego un disco rosa claro (#c0adab) y por último el crema del papel, que cubre la esquina en c0016. Más detalle en la sección 8 | c0002 a c0016, `disco2.py` |
| 0,06 a 0,36 | c0004 a c0019 | Entra "1905" (serif de alto contraste). Cada cifra sube desde debajo de la línea base, recortada, escalonada de izquierda a derecha: el 1 asoma en c0004 a c0005 y el 5 llega último, en c0011 a c0018. Los tramos intermedios son aproximados porque los anillos ensucian la medición hasta c0016 | `slot5.png`, `track.py` |
| 0,38 a 0,66 | c0020 a c0034 | 1905 pasa a **1957** (grotesca expandida negra) | c0034 |
| 0,68 a 0,98 | c0035 a c0050 | 1957 pasa a **1965** (tipografía "burbuja" psicodélica) | c0048 |
| 0,96 a 1,24 | c0049 a c0063 | 1965 pasa a **1974** (serif pesada con remates en cuña) | c0061 |
| 1,22 a 1,38 | c0062 a c0070 | 1974 pasa a **1980** (pincel seco en cursiva) | c0069 |
| 1,38 a 1,54 | c0070 a c0078 | 1980 pasa a **1992** (sans geométrica negra) | c0077 |
| 1,54 a 1,68 | c0078 a c0085 | 1992 pasa a **2008** (sans humanista negra) | c0084 |
| 1,68 a 1,84 | c0085 a c0093 | 2008 pasa a **2021** (grotesca contemporánea negra) | c0093 |
| 1,86 a 2,18 | c0094 a c0110 | 2021 vuelve a **1905**. Las cifras ruedan **hacia abajo**: la vieja sale por abajo y la nueva entra por arriba | `slot2_vuelta.png`, `bordes.py` |
| 2,06 a 2,20 | c0104 a c0111 | Subtítulo en dos líneas, cada una sube desde su máscara: línea 1 en c0104 a c0107, línea 2 en c0108 a c0111 | `subt_in.png` |
| 2,20 a 2,34 | c0111 a c0118 | Pausa: imagen fija (cambio 0,00 a 0,12 entre cuadros) | `cambios.csv`, `blend.txt` |
| 2,36 a 2,6 | c0119 a c0131 | Empieza el scroll de la página hacia arriba, acelerando: 1, 3, 7, 10, 13 px por cuadro | `scroll.txt` |
| 2,68 a 2,84 | c0135 a c0142 | El encabezado sale deslizándose hacia la izquierda (~45 px por cuadro) | `header_out.png` |
| 2,78 a 2,90 | c0140 a c0146 | El pie "1905 — 2021" queda tapado por las siluetas de islas que suben | `footer_out.png` |
| 2,9 a 4,2 | c0146 a c0210 | Collage: foto en blanco y negro girada unos −12° y foto color girada unos +12°, con marco crema y sombra suave, siluetas oscuras de islas a la derecha, línea punteada en curva en S | c0175, c0190, c0200 |
| 4,1 a 4,8 | c0205 a c0240 | Desde abajo sube el capítulo 2: un disco gris malva crece (de radio ~0,13 W a más que el cuadro) mientras "1905" rueda a **1957** cifra por cifra, más lento y atado al scroll | `cap2roll.png` |
| 4,7 a 5,2 | c0236 a c0260 | Subtítulo del capítulo 2 en monoespaciada. Todo el cuadro vira a rosa malva | c0245, c0255 |
| 5,2 a 5,84 | c0260 a c0292 | Silueta oscura de un mapa con texto monoespaciado blanco encima, foto sepia con marco crema y otra foto más abajo. Termina en pleno movimiento | c0275, c0290, h025 |

## 3. Paleta (hex medidos con Pillow, mediana de parches de 12x12 o más)

El tono del fondo cambia en escalones exactos en c0051 y c0101: #e3dbd0, luego #deded5, luego #dedfd3 (`fondo.py`). Esos momentos coinciden con los fotogramas I (`ffprobe`): el *cuándo* lo pone el codificador, aunque eso no prueba que el papel original fuera de un solo tono. Medidos: #e3ddd1 (c0001) y #dedfd3 (c0101). **#e0ddd2 es un punto medio elegido**, no una medición.

| Papel | Hex | Proporción aproximada | Evidencia |
|---|---|---|---|
| Papel del fondo | **#e0ddd2** (punto medio elegido entre los medidos #e3ddd1 en c0001 y #dedfd3 en c0101) | 75 a 90% del cuadro en 0,3 a 2,8 s | c0019, c0115 |
| Tinta de los años | **#2f2d29** (medido entre #2e2e27 y #312d2a) | 8 a 12% en 0,4 a 2,3 s | `bbox.py` c0019 a c0115 |
| Tinta del subtítulo | #3d3e31 (un punto más clara que los años) | menos de 1% | c0115 |
| Tinta del logo chico | #393a2e | muy poco | c0115 |
| Tinta del pie "1905 — 2021" y del ícono | #1b1c0e y #17180c (la más oscura) | muy poco | c0115 |
| Disco malva (intro) | **#a08282** | 15% en c0001, 100% en c0008 a c0009 | c0001 a c0009 |
| Disco interior rosa claro | **#c0adab** (#bcaca9 en c0010) | transitorio | c0003 a c0012 |
| Centro crema del disco | #e1dbce (igual al papel) | crece hasta 100% | c0010 a c0016 |
| Punto central (eje del disco) | #221914, 14 px de diámetro | puntual | c0001 (x 676 a 689, y 510 a 523) |
| Disco del capítulo 2 (aro exterior) | **#9c8389** (medido limpio justo después del fotograma I, c0251 y c0254). En c0230 a c0248, al final de un grupo degradado, se lee #786b63 a #8e8179: es deriva del códec | 40 a 60% en 4,4 a 5,1 s | c0251, c0254 |
| Centro del disco del capítulo 2 | **#baafb2** (gris rosado) | 30% | c0251, c0254 |
| Zona superior del capítulo 2 | #c5acb2 | fondo en 5,0 a 5,8 s | c0251 (400,200), c0254 (683,140) |

El "viraje a rosa" del capítulo 2 ocurre justo en el fotograma I c0251: el color rosado es real (dura todo el grupo siguiente), pero el salto brusco de tono en ese cuadro es del códec.
| Siluetas de islas y del mapa | #2a2122 a #352a2b (negro pardo). Alrededor tienen una zona gris desplazada que sigue en cuadros casi quietos (ver la sección 11) | 10 a 25% en 3 a 5,8 s | c0190 (1150,250), c0229, c0248 |
| Marco de las fotos | #dad1c2 (crema) | 5% | c0190 (330,780) |
| Línea punteada | gris medio, aproximadamente #6b6b62 (trazo de 2 px, por eso no se pudo medir limpio) | menos de 0,5% | `dashed_z.png` |
| Copias "fantasma" grises | de #5a5a52 a #b0b0a6: mezcla de tinta y papel al 30 a 70% | solo en movimiento | sección 6 |

## 4. Tipografía (todas las familias son candidatas. No se identificó ninguna fuente)

**Corrección a la pista recibida:** no es una sola tipografía gruesa y redondeada. **Son ocho familias distintas, una por año**, cada una con el estilo de su época. La "redondeada" es solo la de 1965. Todos los años usan el mismo cuerpo y la misma ventana: la caja de línea mide 263 px y la altura de las cifras ronda los 200 px, salvo la expandida y la de pincel.

| Año | Rasgos | Candidata de estilo | Alternativa abierta (Google Fonts) | Caja de tinta medida | Evidencia |
|---|---|---|---|---|---|
| 1905 | Didona "fat face": contraste extremo, trazos finos como pelo, terminales en gota, cifras de caja alta | estilo Bodoni Poster | **Abril Fatface** (o Playfair Display 900, Bodoni Moda 900) | x 374 a 1004 (w 631 = 0,46 W), y 409 a 608 (h 200 = 0,195 H) | c0019, c0115 |
| 1957 | Grotesca **muy expandida**, negra, aperturas cerradas, más baja que el resto | estilo Druk Wide / Monument Extended | **Archivo** variable (wdth 125, wght 900); alternativa Unbounded 900 | x 339 a 1041 (w 703 = 0,51 W), h 155 = 0,15 H | c0034 |
| 1965 | "Burbuja" psicodélica: formas infladas, el 1 con cintura estrangulada, contraformas chicas | estilo letras hippie de los 60 | **Modak** o **Bagel Fat One** (aproximado: ninguna tiene la cintura del 1) | w 590, h 210 | c0048 |
| 1974 | Serif pesada con remates en cuña cortos, ojo grande, poco contraste | estilo Windsor / Cooper de los 70 | **Ultra** o Alfa Slab One (aproximado) | w 638, h 191 | c0061 |
| 1980 | Pincel seco en cursiva: cerdas abiertas en las salidas, trazos inclinados unos 20° | estilo rotulación a pincel | **Kaushan Script** o Permanent Marker (aproximado, conviene SVG) | w 620, h 237 (baja por debajo de la base) | c0069 |
| 1992 | Sans geométrica negra, 9 con pata recta, 2 con curva amplia | estilo Futura Heavy | **Jost 800** o League Spartan 800 | w 701, h 194 | c0077 |
| 2008 | Sans humanista negra, más estrecha | estilo Frutiger / Myriad Bold | **Fira Sans 700** o Source Sans 3 700 | w 589, h 202 | c0084 |
| 2021 | Grotesca contemporánea negra, uniones en punta, 1 con bandera | estilo grotesca de tendencia | **Space Grotesk 700** o Bricolage Grotesque 800 | w 595, h 207 | c0093 |

Para todos los años: caja numérica, color #2f2d29, centrados en x (centro de la caja en x ≈ 689, es decir 0,504 W) y centrados en vertical en la ventana (y 376 a 638, centro en 507, es decir 0,495 H). El interletrado es el natural de cada familia, con espacios entre cifras de 8 a 27 px (`bbox.py`, campo segs). El cuerpo estimado es de unos 285 px (0,28 H), suponiendo una altura de cifra de 0,70 em (aproximado).

**Textos fijos:**

| Texto | Estilo | Posición | Tamaño | Evidencia |
|---|---|---|---|---|
| Enlace de tienda del encabezado (contenido: "Shop the collection") | Monoespaciada regular, minúsculas, a la izquierda, #323327. Candidata: IBM Plex Mono 400 o Fira Mono | x 85 a 267, centro vertical en y ≈ 41 | avance de ~9,6 px por carácter, unos 16 px de cuerpo (0,016 H) | c0115, `header.png` |
| Ícono del encabezado | Círculo de 53 px de diámetro (0,052 H), contorno de unos 2 px y un árbol negro relleno adentro | x 12 a 64, y 15 a 67 | margen de 12 px a la izquierda y 15 px arriba | c0115 |
| Logo chico centrado: palabra en minúscula sobre una raya, y debajo la marca en mayúsculas | Arriba: sans redondeada seminegra (Poppins 600 o Quicksand 700) con raya de 2 px. Abajo: sans geométrica fina en caja alta (Jost 300 o Montserrat 300), #393a2e | arriba x 663 a 716, y 289 a 301. Abajo x 635 a 744, y 307 a 346 | mayúsculas de unos 32 px (0,031 H) | c0115, `logo.png` |
| Subtítulo (dos líneas centradas) | Monoespaciada, regular con nombres propios y año en negrita, #3d3e31. Candidata: IBM Plex Mono 400/600 | x 406 a 973, línea 1 y 661 a 685, línea 2 y 703 a 726 | avance de 17,3 px por carácter, unos 29 px de cuerpo (0,028 H), interlínea de 42 px (1,45) | c0115, `subt.png` |
| Pie "1905 — 2021" | La misma didona fat face del 1905, con raya larga, #1b1c0e, alineada a la derecha | x 1114 a 1352, y 979 a 1009 | cifras de 31 px (0,030 H), márgenes de 14 px (derecha) y 15 px (abajo) | c0115, `footer.png` |
| Texto del capítulo 2 sobre el mapa | Monoespaciada **blanca** sobre la silueta oscura, cuatro líneas, alineada a la izquierda, con negritas | x ≈ 0,02 a 0,14 W en las miniaturas | unos 0,026 H (aproximado) | c0275, c0290, h024 |

## 5. Composición y layout

- **Eje central absoluto.** Disco, punto central, logo, año y subtítulo están centrados en x = 683 (0,5 W). El año ocupa la banda y 376 a 638 (0,367 a 0,623 H): queda un poco por encima del centro óptico, con el logo arriba (0,28 a 0,34 H) y el subtítulo abajo (0,645 a 0,71 H). Fuente: c0115.
- **Esquinas.** Arriba a la izquierda, ícono y enlace (margen de ~12 a 15 px, 0,01 W). Abajo a la derecha, el rango de años (margen de 14 a 15 px). Un punto oscuro chico y fijo arriba en x 289 a 302, y 0 a 11 (0,216 W): aparece desde ~c0110 y sigue en todo el scroll, con función no determinada.
- **Capas, de atrás hacia adelante** (intro): papel, luego anillos del disco, luego el punto central y por último las cifras con su máscara. El punto queda visible en los huecos entre cifras (c0048, c0093). Encabezado, logo y pie van arriba de todo.
- **Escala.** El año ocupa 0,43 a 0,51 W de ancho y unos 0,2 H de alto: es dominante pero deja aire, sin márgenes laterales ajustados.
- **Collage del scroll** (c0175 a c0210). Fotos de unos 0,28 W x 0,42 H, giradas unos ±12° y superpuestas en diagonal, de arriba a la izquierda hacia abajo a la derecha. Las siluetas de islas, a la derecha, se cortan contra el borde. La línea punteada sale del subtítulo (x ≈ 685, y ≈ 880 en c0115) y baja en curva en S hacia el collage. Todas las medidas son aproximadas por el movimiento.
- **Capítulo 2.** Repite el eje central (disco, logo, año y subtítulo). El mapa oscuro queda abajo a la izquierda, con texto blanco, y la foto sepia abajo a la derecha (c0255, c0290).

## 6. Texturas y tratamiento

- **Fondo liso, sin grano ni viñeta.** En los cuadros fijos c0115 y c0116 la desviación de luminancia del papel es de 0,0 a 0,6 (sobre 255) en cinco zonas, y las cuatro esquinas miden #dedfd3, igual que el centro (`grano.py`). Puede haber un grano fino original que el códec borró: aproximado.
- **Franja de sombra abajo** (c0115, y 990 a 1024, x 200 a 1050): un degradé de luminancia 218 a 194. Es la punta de la sombra de la primera foto que espera debajo, no una viñeta.
- **Bordes de la tinta.** Antialias limpio, sin textura de impresión en los años (`anios.png`). La de 1980 tiene borde de pincel seco propio del dibujo de la letra.
- **Fotos.** Marco crema mate (#dad1c2), sombra suave y difusa de unos 20 a 40 px hacia abajo a la derecha (aproximado), blanco y negro, color desvaído y sepia (c0190, c0290).
- **Siluetas de islas.** Planas, negro pardo, borde recortado irregular. En movimiento (c0190) muestran varios escalones grises: la fusión los multiplica. Pero en cuadros con scroll casi nulo (c0229 y c0248, dy de 0 a 1 en `scroll.txt`) sigue habiendo una zona gris desplazada unos 15 a 25 px, así que **puede ser una capa de sombra desplazada de diseño**. No está resuelto: ver la sección 11 (`islas_quietas.png`).
- **Artefactos que no son diseño:**
  1. *Fusión de cuadros.* Cada objeto en movimiento muestra una segunda copia gris. La prueba `eco.py` da que los grises de un cuadro son a veces la tinta del cuadro anterior (48 a 67%: c0017, c0097, c0098) y a veces la del siguiente (46 a 68%: c0015, c0016, c0100). Es la firma de mezclar dos cuadros de origen con peso variable (~25/75, 50/50, 75/25: los grises se agrupan en luminancias 102 a 170). Con el año quieto (c0111 a c0118) no hay ninguna copia.
  2. *Bloques de 16 px* en fondos y fotos durante el scroll rápido (c0200 a c0290).
  3. *Saltos de tono* en c0051, c0101, c0151, c0201 y c0251 (fotogramas I).
  4. El "halo" claro alrededor del disco en c0002 a c0004 (#b19d94, #c3b4aa) es el promedio de malva y papel: también es fusión de cuadros.

## 7. Inventario de movimientos

| Elemento | Tipo | Duración | Distancia | Curva | Evidencia |
|---|---|---|---|---|---|
| Anillos del disco (intro) | Escala radial desde el centro, en capas escalonadas | malva c0001 a c0009, rosa claro c0003 a c0013, crema c0005 a c0016 | radio del crema: 30, 62, 136, 190, 328, 402, 518, 603, 736 y más de 855 px en c0005 a c0016 | entrada suave, después casi lineal (~70 a 130 px por cuadro) | `disco2.py` |
| Cifra al entrar (intro, cifra 4) | Traslación vertical desde abajo dentro de la máscara | ~7 cuadros (140 ms) | 263 px (una caja de línea) | **salida suave fuerte**: desplazamiento restante 195, 195, 117, 39, 13, 11, 1, 0 | `track.py` c0011 a c0019 |
| Escalonado entre cifras | Desfase de arranque cifra a cifra | 2 a 4 cuadros al principio, 1 a 3 al final | ninguna | ninguna | `slots.py` |
| Cambio de año hacia adelante | Rodillo: la vieja sube y sale por arriba, la nueva entra desde abajo | por cifra: ~6 cuadros al principio (cifra 4: c0029 a c0034; cifra 2: c0022 a c0028) y ~4 al final (2008→2021). Comprobación: 6 + 3 × 3 de escalonado = 15, que es el intervalo entre años | 263 px | entrada y salida suaves | c0023 a c0024 y `track.py`: la cifra 2 vieja va a −17 y −99 px, la nueva a +57 y +13 px (`slots.py` exagera las cifras 1 a 3 porque sus franjas fijas se pisan con glifos más anchos) |
| Cadencia de los años | Arranques de la cifra 1 en c0020, 35, 49, 62, 70, 78, 85 y 94 | intervalos de 15, 14, 13, 8, 8, 7 y 9 cuadros | ninguna | **acelera** a mitad de la serie y frena para el final | `slots.py` |
| Vuelta a 1905 | Rodillo **invertido**: la vieja baja y sale por abajo, la nueva entra desde arriba | c0094 a c0110 (17 cuadros en total, ~7 por cifra) | 263 px | entrada y salida suaves: la cifra 2 vieja baja 0, 25, 75 px y la nueva queda a −51, −21, −3, 0 | `track.py` y `bordes.py` c0095 a c0104 |
| Líneas del subtítulo | Traslación vertical desde la máscara de su línea | 4 cuadros por línea, desfase de 4 | una línea completa, ~42 px (aproximado: en c0104 solo asoman las puntas) | salida suave | `subt_in.png` |
| Scroll de la página | Traslación vertical de todo el contenido | de c0119 al final | acelera en c0119 a c0130, después **~18 a 26 px por cuadro (≈ 1000 a 1300 px/s)**: unos 3600 px en total hasta c0284 | arranque suave y después constante con tirones de captura (7, 7, 33 / 8, 8, 46) | `scroll.txt`, banda centro |
| Encabezado | Deslizamiento hacia la izquierda y salida | c0135 a c0142 (8 cuadros) | unos 300 px | casi lineal | `header_out.png` |
| Rodillo del capítulo 2 | El mismo rodillo, más lento y aparentemente atado al scroll | c0214 a c0240, unos 6 a 8 cuadros por cifra y desfase de ~6 | 1 caja de línea | no se pudo medir | `cap2roll.png` |
| Disco del capítulo 2 | Escala radial | c0205 a c0245 | de radio ~0,13 W a más que el cuadro | no se pudo medir | h018 a h021 |

No se encontró paralaje medible: la banda izquierda da 0 porque está vacía y la derecha contiene el pie fijo. Movimiento continuo confirmado: 282 de 291 pares de cuadros cambian y solo hay dos poses repetidas (`cadencia.txt`). Las únicas pausas son c0110 a c0118 y algún cuadro suelto del scroll (c0229, c0248).

## 8. Transiciones

1. **Iris de anillos concéntricos** (apertura, c0001 a c0016, 0,32 s): tres discos llenos centrados en (683, 516), en orden malva #a08282, rosa claro #c0adab y papel #e1dbce. Cada uno crece desde radio 0 hasta pasar la esquina (855 px), con 2 a 4 cuadros de diferencia. El último, del color del papel, "abre" la página. Se hace con círculos vectoriales escalados; no hace falta imagen.
2. **Rodillo de cifras con cambio de tipografía** (cada cambio de año): ver la receta en la sección 10.
3. **Revelado por máscara de línea** (subtítulo): cada línea dentro de un contenedor con recorte, trasladada de +100% a 0.
4. **Scroll como transición entre escenas**: no hay cortes. El paso de la intro al collage y al capítulo 2 es un desplazamiento vertical continuo, con elementos fijos que salen (el encabezado por la izquierda, el pie tapado por las islas).
5. **Apertura del capítulo 2** = la misma fórmula del disco más el rodillo 1905→1957 mientras sube. Es una rima visual con la apertura.

## 9. Ritmo general

- 0 a 0,36 s: explosión de apertura, muy rápida.
- 0,4 a 1,84 s: **cuenta de años que acelera**: entre cambios hay 15, 14, 13, 8, 8 y 7 cuadros, y cada cifra rueda en ~6 cuadros al principio y en ~4 al final. Da sensación de "viaje en el tiempo" que se dispara.
- 1,86 a 2,18 s: freno, con la vuelta a 1905 más lenta y en sentido contrario.
- 2,2 a 2,34 s: única respiración (8 cuadros quietos) con el subtítulo completo.
- 2,36 a 5,84 s: scroll continuo y parejo de ~1100 px/s. El ritmo pasa a ser el del lector y en el capítulo 2 vuelve a aparecer el rodillo, más lento.
- Sin audio. No hay cortes: todo es continuo.

## 10. Recetas para recrearlo en código (Remotion/React, sin código)

**Escena base.** Fondo plano #e0ddd2 (procedural), tinta #2f2d29 y lienzo de 1366x1024. Para otro formato, escalar todo con H como unidad.

**Cambio de dígitos (lo esencial):**
- **Estructura.** Un contenedor por cifra (4 en total), con `overflow: hidden`, alto de la ventana = 0,257 H (263 px) y ancho = el ancho de la cifra más ancha entre la vieja y la nueva. Se puede animar el ancho para que el número se re-centre: cada familia tiene otro ancho, de 0,43 a 0,51 W.
- **Tira.** Dentro de la ventana, una columna con dos cifras apiladas (vieja y nueva), cada una centrada en una celda de 263 px de alto: el paso es igual a la ventana. Hacia adelante en el tiempo la nueva va **debajo** y la tira sube de 0 a −263 px. Hacia atrás (la vuelta a 1905) la nueva va **arriba** y la tira baja de 0 a +263 px.
- **Tipografía.** La cifra vieja conserva la familia del año viejo y la nueva usa la del año nuevo. **Ruedan las cuatro cifras aunque el dígito no cambie** (en 1905→1957 el "1" y el "9" ruedan igual, por el cambio de letra).
- **Curva.** Entrada y salida suaves; se puede tomar `cubic-bezier(0.65, 0, 0.35, 1)`. En la entrada inicial, salida suave fuerte, `cubic-bezier(0.16, 1, 0.3, 1)`. Duración por cifra: interpolar de 6 cuadros (primer cambio) a 4 cuadros (último cambio hacia adelante). Vuelta: 7 cuadros. Verificar que duración + 3 × escalonado = intervalo del año (6 + 3·3 = 15; 4 + 3·1 = 7).
- **Escalonado.** La cifra i arranca i × (3 → 1) cuadros después de la primera: 3 al principio, 1 al final.
- **Calendario a 50 fps** (arranque de la cifra 1): 1957 en el cuadro 19, 1965 en 34, 1974 en 48, 1980 en 61, 1992 en 69, 2008 en 77, 2021 en 84 y la vuelta a 1905 en 93 (frames base 0). Sirve una función de "frame de inicio" con intervalos [15, 14, 13, 8, 8, 7, 9].
- **"Capas grises superpuestas"** (opcional, solo si se busca el look del video). Son un artefacto de fusión de cuadros, no diseño. Para imitarlas, durante el rodillo se dibuja una segunda copia de la tira con el desplazamiento del cuadro anterior (o del siguiente), con opacidad de 0,3 a 0,6 y la tinta sin cambios. Encima va la copia principal a opacidad 1. Se apaga cuando la velocidad es casi 0. No sumar más de una copia por objeto: en las cifras, `eco.py` muestra solo dos posiciones mezcladas.

**Iris de apertura.** Tres `<circle>` en (0,5 W; 0,504 H), con colores #a08282, #c0adab y #e1dbce. Cada uno escala el radio de 0 a hipot(W, H) / 2 ≈ 855 px (o un poco más, para cubrir las esquinas) en ~9 cuadros, con entrada suave (`cubic-bezier(0.5, 0, 0.75, 0)`), y arrancan en los cuadros 0, 2 y 4. Si se quiere arrancar como el video, el malva ya empieza en radio 204. Más un punto central de 14 px #221914 que queda por debajo de las cifras. Es procedural.

**Subtítulo.** Monoespaciada (IBM Plex Mono) de 0,028 H, interlínea de 1,45, centrada, #3d3e31, con negrita (600) en nombres y año. Cada línea va en una máscara del alto de su línea (42 px): `translateY` de 100% a 0 (42 px) en 4 cuadros con salida suave y desfase de 4 cuadros, arrancando 6 cuadros antes de que termine la vuelta del año.

**Pausa y scroll.** 8 cuadros quietos. Después, todo el contenido sube con velocidad que crece de 0 a 22 px por cuadro en 12 cuadros (entrada suave) y sigue constante. El encabezado sale con `translateX` de 0 a −320 px en 8 cuadros cuando el scroll lleva unos 250 px. Si se busca el aspecto de grabación, sumar ±6 px de variación por cuadro con ruido determinístico (aproximado).

**Elementos que necesitan imagen:**
- las fotos, con marco: un rectángulo crema #dad1c2 de ~16 px de borde y sombra `0 12px 32px rgba(0,0,0,.18)` (aproximado), girado ±12°;
- las siluetas de islas y del mapa (SVG de contorno, relleno #2f2524);
- el ícono del árbol;
- opcionalmente el año de 1980, si no hay una letra de pincel adecuada: SVG por cifra.

**Línea punteada.** Trayecto SVG en S, trazo de 2 px #6b6b62, `stroke-dasharray` 8 10. Se puede dibujar con `stroke-dashoffset` atado al scroll (no está medido si se dibuja o ya está).

**Capítulo 2.** Reutilizar el componente año más disco con la paleta rosada (aro #9c8389, centro #baafb2, zona superior #c5acb2), y el rodillo atado al progreso del scroll en lugar del tiempo: unos 26 cuadros para las cuatro cifras.

## 11. Lo que no pude determinar

- **Las familias tipográficas reales.** Solo hay candidatas por rasgos. Las de 1965, 1974 y 1980 son las más alejadas de sus alternativas abiertas.
- **La curva exacta del rodillo** en los cambios rápidos (3 o 4 cuadros con fusión): el seguimiento por plantilla da saltos (−99, 21, 23 en c0024 a c0026). Solo la entrada inicial (c0011 a c0019) y la vuelta (c0095 a c0104) dan curvas limpias.
- **Si en la fuente hay un hueco entre cifra vieja y nueva** dentro de la tira. Lo medido es compatible con un paso igual a la ventana (263 px), pero no es concluyente.
- **La frecuencia original de la grabación** (¿60 fps convertidos a 50 con fusión?). Los pesos de mezcla variables lo sugieren, pero no está probado.
- **Si el fondo tenía grano o textura de papel**, que el códec pudo haber borrado.
- **Para qué sirve el punto oscuro fijo arriba** (x ≈ 295, y 0 a 11) y qué le pasa al pie "1905 — 2021" al taparse: en c0140 parece rodar a otra cifra, pero hay demasiada mezcla para afirmarlo.
- **La velocidad real del scroll de diseño frente a la del usuario**: hay tirones de captura y no se probó paralaje.
- **Si el rodillo del capítulo 2 depende del tiempo o del scroll.** Parece atado al scroll, sin confirmar.
- **Lo que sigue después de c0292**: el video termina en pleno movimiento.
- **La zona gris alrededor de las islas**: ¿sombra desplazada de diseño o fusión de cuadros? En c0229 y c0248, casi quietos, persiste un borde gris de ~15 a 25 px, sobre todo abajo y a la derecha, pero los bloques del códec impiden asegurarlo.
- **La franja más clara del borde izquierdo** desde c0201 (x de 0 a ~0,1 W, gris azulado #dddddd y con rayas verticales en c0260): no se sabe si es parte del sitio (columna o panel) o un artefacto.
