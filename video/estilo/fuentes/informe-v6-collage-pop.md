# Informe v6: video explicativo en collage ("banco, casa, ingreso pasivo")

Archivo: `From Klickpin.com- Refresh these viral ways ... still feels.mp4` (1070 x 720, 30 fps, 69,7 s, 2091 cuadros, sin audio).
Carpeta de evidencia: `B = .../scratchpad/ref/v6`. Scripts: `.../scratchpad/scripts_v6/`.
Convenciones: "cuadro N" = índice 0-based del video (t = N/30). W = 1070 px, H = 720 px. Las ráfagas `B/rafagas/<nombre>_NNN.png` empiezan en el tiempo indicado en el nombre (`t08_` = 7,9 s; el cuadro i de la ráfaga es t0 + (i-1)/30). Los montajes `M_*.png` llevan escritos el tiempo y el cuadro de cada pose. `K_*` y `F_*` son montajes alrededor de cada corte, armados con `B/cortes/c<corte>/`.
Ojo con las etiquetas de los montajes `M_*.png`: el número "c=" es 1-based (c = round(t·30)+1). En el texto de este informe, en cambio, "cuadro N" es 0-based (N = t·30), igual que en `cortes/` y `seg/`.
Aviso sobre `B/cuadros/`: el muestreo de cada 0,5 s va adelantado de 5 a 7 cuadros (0,17-0,23 s). `c0057.png` ("28,0 s" = cuadro 840) es idéntico a los cuadros 845-847 de `cortes/c845/` (diferencia media 0,0). Por eso los tiempos de este informe salen de las ráfagas.
Fuera del estilo: la marca "fiverr." blanca arriba a la derecha (unos x 985-1060, y 10-30) es una marca de agua de la plataforma. No forma parte del diseño.

## 1. Resumen en 5 líneas

1. Collage editorial de fotos recortadas (fotos en blanco y negro con grano y objetos-héroe en color naranja rojizo) sobre papel arrugado blanco grisáceo, hojas de cuadrícula, medios círculos planos (verde claro, salmón, rosa cuadriculado), cintas adhesivas oliva y bloques de fotocopia o semitono.
2. Hay unas 17 escenas en 68,9 s (un cambio cada 3 a 5 s). Casi todos los cortes son un barrido de cámara horizontal partido por un corte seco: la escena que sale acelera 2 o 3 poses y la que entra frena en 5 o 6 poses. No hay fundidos ni desenfoque de movimiento.
3. Toda la animación va a 12 poses por segundo, en una grilla global de 2 y 3 cuadros. Encima hay un "hervido" de texturas a 2 poses por segundo. En la escena 16 hay dos capas que hierven a 2 por segundo, desfasadas medio golpe: los papeles se cambian por otros escaneos y las formas giran o tiemblan un poco.
4. El texto es poco y grande: una sans grotesca negrita negra (cabeza de unos 0,08 H) que aparece de golpe, se achica en 2 o 3 saltos y queda arriba a la izquierda. Los rótulos van en blanco sobre trazos de pincel negros que se destapan de izquierda a derecha.
5. Los movimientos de objeto son entradas desde un borde con freno exponencial, a veces con un rebote de un 10 a 15 %, inflados por pulsos (globo), apariciones con escala y "acciones" de manos recortadas que entran desde fuera de cuadro (dejar un billete, señalar, levantar, tirar de una soga).

## 2. Guion (tiempos de las ráfagas; la cadencia de cada animación está en la sección 7)

| # | Tiempo (s) | Cuadros | Escena y acciones | Evidencia |
|---|---|---|---|---|
| 1 | 0,00-2,07 | 0-62 | Banco neoclásico gris recortado en el centro, con tentáculos de pulpo saliendo por detrás. El video ya empieza armado: la primera pose cambia en el cuadro 3, así que es un corte a mitad de una animación. Entre 0,10 y 1,0 los tentáculos pasan, por zonas, de su foto granate natural a un naranja plano #ff6a4e. Un círculo rosa pálido #ffeff0 crece detrás (0,5-1,2). Fajos de billetes grises entran desde los costados (0,33-0,67). Una flecha fina baja desde arriba (0,43). Cintas oliva caen y giran. Fondo: papel arrugado, cuadrícula azul abajo al centro, semitono negro sobre medio círculo verde a la izquierda y medio círculo verde a la derecha. | `M_t00.png`, `cuadros/c0004.png` |
| 2 | 2,10-4,57 | 63-137 | Corte con empuje de escala. Banco más chico arriba a la derecha sobre un billete de dólar ampliado ("IN GOD WE TRUST"). Delante, una fila de casitas en semitono CMYK. Un "?" negro serif gigante aparece de golpe (2,43) y se reubica. La caja fuerte gris con dial naranja sube desde abajo (2,67-3,0). Una mano en blanco y negro entra desde la izquierda con un billete (3,10), la puerta se abre (3,17), la mano deja el billete, se retira (3,7-4,1) y la puerta se cierra (3,93). La puerta vuelve a abrirse en 4,45. | `M_t02.png`, `M_t03.png`, `M_t04.png` |
| 3 | 4,60-6,73 | 138-202 | Barrido a la izquierda. Una calle de casas en blanco y negro sobre una línea de horizonte entra desde la derecha. Una mano entra arriba a la derecha y señala la casa chica. La casa se vuelve de color (techo naranja, 5,28) y detrás crece un círculo rosa cuadriculado (5,28-5,52). En 6,6 la mano levanta la casa y la inclina. | `M_t04.png`, `M_t06.png` |
| 4 | 6,77-8,73 | 203-262 | Barrido a la izquierda: la hoja entra frenando (borde izquierdo en x 318 → 182 → 129 → 106 → 88 entre 6,78 y 7,12). Hoja de papel sobre fondo verde. Un medio círculo salmón crece y gira (6,78-7,0). Un hombre con camisa a rayas y cabeza de banco (con puerta y ventanas naranjas y "BANK" en espejo) sube desde abajo (6,83-7,17). Aparece un destello de estrella de 4 puntas (7,18). Entre 7,9 y 8,17 la cabeza-banco se espeja en horizontal ("BANK" se lee al revés hasta el corte). En 8,00 aparece de golpe "Be the Bank." grande sobre el pecho, en 8,27 salta a una pose intermedia y en 8,43 queda arriba a la izquierda. | `M_t06.png`, `M_t08.png`, `tipo/t8.60.png` |
| 5 | 8,77-14,07 | 263-422 | Barrido con el contenido moviéndose a la derecha. La hoja sale y el hombre se corre a la derecha sobre cuadrícula y franjas blancas. Desde la izquierda entra una mano que sostiene la casa naranja (9,0-9,17). Fajos de billetes verdes entran detrás del hombre (9,1) y un círculo rosa cuadriculado crece detrás de la mano (9,17-9,33). La flecha "→" se dibuja (9,33). Ciclo de 9,4 a 13,9: un billete sale volando de la casa, da vueltas a lo largo de la flecha y llega al fajo, unas 6 veces. | `M_t08.png`, `M_t09.png`, `C_a.png` |
| 6 | 14,10-19,30 | 423-579 | Barrido a la izquierda. "Safe & predictable _investment." ya está escrito (aparece completo con el corte). Una lupa entra desde la izquierda, barre el texto ampliándolo (14,27-14,6) y se va a la derecha, sobre recortes de gráficos financieros. Pasa a la mitad derecha y se queda casi quieta con un leve vaivén hasta 19,3. | `M_t13.png`, `C_b.png`, `tipo/t15.60.png` |
| 7 | 19,33-23,23 | 580-697 | Barrido a la izquierda. Una fila de casas en semitono CMYK cruza a media altura. Un globo naranja con "$" entra desde la derecha (19,43-20,17) y un inflador entra desde la derecha (19,6). El globo crece por pulsos (20,33, 21,0, 21,67 y 22,33). En 22,50 explota en jirones rojos, en 22,67 ya no está y solo queda la manguera. | `M_t19.png`, `M_t20.png`, `C_c.png`, `M_t22.png`, `rafagas/t22_013.png` |
| 8 | 23,27-25,63 | 698-769 | Barrido a la izquierda con algo de subida. Un contrato con sello y firma entra girando con una pluma roja que lo "firma" (23,3-23,93). Un gráfico de torta a color entra por la derecha (24,0-24,17) sobre un círculo rosa cuadriculado. Un gráfico de líneas entra por la izquierda (24,17-24,33) sobre un medio círculo verde. Ambos tienen sombra granulada. | `M_t23.png`, `C_d.png` |
| 9 | 25,67-28,13 | 770-844 | Barrido a la izquierda: la hoja entra frenando (borde izquierdo en x 212 → 127 → 80 → 58 → 47 → 41). Hoja de papel con medio círculo verde. Un cheque bancario verde entra pequeño y girado, y crece hasta su tamaño (25,77-25,93) con sombra granulada. Se suma un círculo rosa cuadriculado detrás. La etiqueta "PRINCIPAL" se destapa en 26,33-26,50 y "INTEREST" hacia 27,0. Hay una flecha hacia arriba bajo el cheque. | `M_t25.png`, `C_d.png`, `tipo/t27.50.png` |
| 10 | 28,17-29,23 | 845-877 | Corte a fondo blanco. Una cúpula verde plana #aad78f crece desde el borde inferior (28,17-28,43) hasta casi todo el cuadro. Fajos de billetes se apilan desde abajo en 5 tandas (28,33-29,17). | `M_t28.png` |
| 11 | 29,27-31,23 | 878-937 | Corte con alejamiento. Un candado de combinación gigante se achica hacia abajo a la izquierda (29,27-30,0) y descubre una montaña de fajos y el texto "income, security & growth" (arriba, tapado al principio por el candado). Detrás, un halo naranja. Franja naranja con fotocopia a la izquierda. | `M_t28.png`, `M_t31.png`, `C_e.png` |
| 12 | 31,27-34,07 | 938-1022 | Barrido a la izquierda. Una casa isométrica de techo naranja crece sobre la línea de horizonte (31,28-31,52). En 32,5 entra arriba a la derecha una mano con un rastrillo largo. Crece un círculo rosa cuadriculado (32,93-33,1). El rastrillo engancha la casa y la arrastra hacia arriba a la derecha hasta sacarla del cuadro (33,5-33,83). | `M_t33.png` |
| 13 | 34,10-44,07 | 1023-1322 | Entrada con asentamiento: el retrato llega un poco más grande y se asienta, mientras el borde derecho del papel se corre de x 1069 a 951 en 5 poses. Retrato bicolor rojo y marrón de un hombre ("Robert Hytha") sobre un círculo salmón, cuadrícula y la franja oliva de la izquierda. El nombre entra grande por la derecha (34,5) y en 34,77 se corre a la izquierda achicándose. Se dibuja una flecha "→". En 36,1 entra "10+ years of experience" en blanco, grande y abajo sobre la remera, y en 36,5 pasa a negro, más chico y arriba a la derecha. Se va en 40,6. Una laptop amarilla entra con escala (40,6-40,93) y un celular amarillo cae desde arriba (41,0-41,3). | `M_t33.png`, `M_t36.png`, `C_f.png`, `M_t40.png` |
| 14 | 44,10-52,07 | 1323-1562 | Barrido a la izquierda sobre fondo blanco. Una casa gris crece desde un punto (44,1-44,43) sobre una hoja y un medio círculo verde. Las cintas oliva caen. Una soga naranja cuelga y una mano la agarra abajo a la izquierda (45,9-46,1). Una segunda soga cruza la casa en diagonal y la casa se balancea. El medio círculo verde gira. En 48,0 crece un círculo rosa cuadriculado y se mantiene hasta 52,0. | `M_t44.png`, `M_t46.png`, `M_t48.png`, `C_g.png` |
| 15 | 52,10-57,40 | 1563-1722 | Barrido con el contenido moviéndose a la derecha. Hoja de papel muy marcada sobre verde, con un círculo partido en fotocopia oscura y verde. Una balanza de la justicia entra por arriba a la derecha y crece (52,43-52,77). Un apretón de manos en blanco y negro aparece sobre un abanico salmón (53,1-53,33). El abanico rota lentamente hasta 57,4. | `M_t52.png`, `C_g.png` |
| 16 | 57,43-62,63 | 1723-1879 | Barrido a la izquierda. Árbol seco en silueta negra sobre papel. Una regadera naranja entra por la derecha con rebote (57,5-58,17). Salen gotas punteadas (58,0). Crece un círculo rosa cuadriculado (58,33-58,5). Desde 59,5 brotan billetes en las ramas, en tandas. "Create real passive income." aparece grande (60,43), salta (60,6) y queda arriba a la derecha (60,77). | `M_t57.png`, `M_t60.png`, `C_h.png` |
| 17 | 62,67-68,90 | 1880-2067 | Corte con acercamiento. Una tarjeta de papel con el logo "FIXnotes" crece de 0,64 a 1 (62,67-63,17) entre una franja naranja con fotocopia a la izquierda y cuadrícula con medio círculo verde a la derecha. El logo sube y se achica (65,6-65,93). "Live on" aparece (66,0). La etiqueta de pincel negra "the last Wednesday" se destapa (66,33-66,5). Un papelito blanco con "of every month" en naranja entra girado por debajo (67,0). | `M_t62.png`, `M_t65.png`, `tipo/t64.00.png`, `tipo/t67.80.png` |
| 18 | 68,93-69,70 | 2068-2090 | Portada fija: "COLLAGE STYLE / EXPLAINER VIDEO" con la mano, la casa y el hombre-banco. No hay animación: ningún cambio pasa de 0,3 % después del cuadro 2068 (`tiempos/cambios.csv`). Es la miniatura del video pegada al final, no una escena. | `M_t68.png` |

## 3. Paleta (hex medidos con Pillow sobre cuadros completos)

Proporciones de un k-means de 14 grupos sobre los 137 cuadros de `cuadros/`, sin la portada (`scripts_v6/paleta.py`). Los blancos y grises claros suman alrededor del 63 %. Solo el 7,5 % de los píxeles es saturado: 4,2 % rojo-naranja, 1,4 % amarillo-oliva y 0,9 % verde.

| Papel | Hex | Proporción aprox. | Dónde se midió |
|---|---|---|---|
| Blanco de fondo (sin papel) | #fefefe a #ffffff | 16 % | `cuadros/c0004.png` (50,100) |
| Papel arrugado claro | #e8e7e9 / #eae8ec / #efeef0 | 24 % | `tipo/t8.60.png` (300,450), k-means |
| Papel gris medio y sombras de arrugas | #dddfdd / #dedcdd | 13 % | `c0004` (900,620) |
| Cuadrícula azul (fondo y líneas) | fondo #dadbe2 a #f1f3fb, líneas grises azuladas de unos 1 px | parte del 9 % #cdd1ca | `c0004` (500,640), `tipo/t64.00.png` |
| Verde de fondo (cartulina con grano) | #86b56d a #91c076 | unos 3 % (escenas 4, 6 y 15) | `tipo/t8.60.png` (40,640), (30,40) |
| Verde plano de la cúpula y los medios círculos | #aad78f | escena 10 entera | `tipo/t28.60.png` (`moda.py`) |
| Verde claro translúcido (medios círculos) | #ddefd2 / #d4ebc9 / #c6d8bb sobre cuadrícula | 6 % (#b4bbac) | `tipo/t54.00.png`, `c0004` |
| Cinta adhesiva oliva | #beba74 / #afae6a / #8c8c4d en sombra | unos 4 % (#9a9d84) | `c0004` (120,105), `t8.60` (450,30), `t15.60` (40,600) |
| Amarillo de la laptop y el celular | #bcb860 (de #7f7e25 en sombra a #edea90 en luz) | escena 13 | `tipo/t41.50.png` |
| Naranja-rojo plano de los objetos héroe | #fd6544 / #ff664e / #ff6a4e (tentáculos), #f97b54 (globo), #e6572a (regadera, de #bb2f0d a #f4683a) | 2,3 % (#e46840) | `c0004` (700,190), `t22.30`, `t58.60` |
| Naranja del logo | #fc6535 | escena 17 | `tipo/t64.00.png` |
| Franja naranja con grano (logo y candado) | #ff8761 / #fe855f | escenas 11 y 17 | `t64.00` (60,150) |
| Soga | #d75431 | escena 14 | `t47.00` |
| Salmón de medios círculos y abanicos (multiplicado sobre papel) | #e9b1a0 (#dca9a0 sobre el papel gris) | unos 4 % (#e8af9a) | `t54.00`, `t8.60` (800,450) |
| Rosa del círculo cuadriculado | fondo #ffdacf a #ffe8e0, líneas #d16a42 | unos 7 % (#f5d2c6 + #fbe4df) | `tipo/t10.50.png` |
| Rosa pálido del círculo de la apertura | #ffeff0 / #fdeaea | escena 1 | `c0004` (300,40) |
| Sombra del retrato bicolor | #521706 (de #471000 a #894432) | escena 13 | `tipo/t35.50.png` |
| Fotocopia oscura y marrón (bloques de textura) | #3a241b / #4b231a | 5 % | `t64.00` (40,400) |
| Grises de las fotos recortadas | #6b635b y #c5c5c5 | 5 % | `c0004` (540,300) |
| Texto negro | #0d0b0e a #100f0f (casi negro, no #000) | menos del 1 % | `texto.py` sobre `t8.60` y `t15.60` |
| Gris del logo ("notes") | #686668 | escena 17 | `t64.00` |

Cómo se aplica el color: las fotos de objetos y personas están en blanco y negro con grano. El color va solo en uno o dos objetos-héroe por escena (puerta y ventanas del banco, techo de la casa, globo, regadera, dial de la caja fuerte, soga), siempre en la misma familia naranja-rojo #e6572a a #ff6a4e. Las formas de fondo son planas y semitransparentes, con aspecto de multiplicado: verde, salmón y rosa cuadriculado. No se usa negro puro: el texto es #0d0b0e.

## 4. Tipografía (las familias son candidatas, no identificaciones)

Medidas en píxeles del original y como fracción de H = 720. Herramienta: `scripts_v6/texto.py`. Recortes: `B/zoom/` y `B/tipo/`.

| Texto | Aspecto | Familia candidata / alternativa de Google Fonts | Peso | Caja | Tamaño | Interletrado e interlínea | Color y fondo | Alineación y lugar |
|---|---|---|---|---|---|---|---|---|
| "Be the / Bank." (escena 4) | Grotesca neo, "a" de dos pisos, terminales horizontales, compacta | Helvetica Now Display, SF Pro Display o Neue Haas Grotesk / **Inter Tight** o Inter | Negrita (700, asta de unos 12 px, 0,2 de la altura de mayúscula) | Oración | Pose final: mayúscula de 59 px (0,082 H), líneas en y 150-209 y 226-284 | Interlineado de 76 px (1,29 veces la mayúscula, unos 0,93 veces el cuerpo). Interletrado negativo leve (unos -2 % aprox.) | #0d0b0e sobre el papel, sin caja | Bandera a la izquierda, x = 224 (0,21 W), y = 150 (0,21 H). Pose grande inicial: mayúscula de unos 105 px, en x 400-840 y y 262-510, sobre el pecho del hombre (`rafagas/t08_004.png`) |
| "Safe & / predictable / _investment." (escena 6) | Igual. La tercera línea arranca con un guion bajo usado como barra (9 px de grueso, debajo de la línea de base) | Igual | Negrita | Oración | Mayúscula de unos 57 px (0,079 H) | Interlineado de 76 px | #0d0b0c sobre el papel | Izquierda, x = 164 (0,153 W), y = 222 (`tipo/t15.60.png`, `zoom` `z_safe.png`) |
| "Robert / Hytha" (escena 13) | Igual | Igual | Negrita | Oración | Mayúscula de unos 59 px (0,082 H) | Interlineado de unos 72-76 px | Negro | Izquierda, x ≈ 24 (0,02 W), y ≈ 222 (`tipo/t35.50.png`) |
| "10+ years of / experience" | Igual | Igual | Negrita | Minúscula | Pose final: mayúscula de unos 57 px | Igual | Primero blanco #fff sobre la remera oscura (36,1-36,43), después negro | Final: izquierda, x ≈ 610 (0,57 W), y ≈ 229 (`tipo/t37.00.png`) |
| "income, security & growth" (escena 11) | Igual, en una línea | Igual | Negrita | Minúscula | Ascendente de unos 45-47 px (0,064 H), ojo medio de unos 32 px aprox. | Sin interlínea, una línea | Negro, tapado en parte por el candado (el texto va detrás del candado) | x = 153 a 916 (de 0,14 a 0,86 W), y ≈ 75-131 (`tipo/t30.50.png`) |
| "Create real / passive income." (escena 16) | Igual | Igual | Negrita | Oración | Mayúscula de unos 44 px (0,061 H): línea 1 en y 180-224 | Interlineado de unos 56 px | Negro #120908 sobre el papel y el círculo rosa | Izquierda, x 542-996 (desde 0,5 W), y 180-291 (`tipo/t61.50.png`) |
| "PRINCIPAL", "INTEREST" (escena 9) | Grotesca de mayúsculas, ancha y bien espaciada | Proxima Nova, Gilroy o Montserrat / **Montserrat SemiBold** o **Inter SemiBold** | Seminegrita o negrita (600-700) | Mayúsculas | Mayúscula de 24 px (0,033 H), en y 384-408 | Interletrado amplio, unos +10 % aprox. | Blanco #fafdfa sobre trazo de pincel negro #010101 de unos 67 px de alto (y 365-432) y 300 px de largo, con bordes de pincel seco deshilachados | Sobre el cheque, a la izquierda y a la derecha (`tipo/t27.50.png`, `zoom/etiquetas.png`) |
| "Live on" (escena 17) | Grotesca | Inter / Inter | Negrita | Oración | Mayúscula de unos 32 px (0,044 H), en y 383-415 | Normal | Negro #0d0d0d | Bajo el logo, x 304-416 (`tipo/t67.80.png`) |
| "the last Wednesday" | Grotesca de trazo fino | Inter Light / Inter 300 | Light o regular | Minúscula | Ascendentes de unos 24 px (0,033 H), en y 387-411. Trazo de pincel de unos 60 px de alto (y 370-429) | Normal | Gris claro #e3e1e3 sobre trazo de pincel negro | A la derecha de "Live on", x 470-800, en la misma línea de base |
| "of every month" | Grotesca | Inter Regular | Regular | Minúscula | Similar o un poco menor | Normal | Naranja #f46540 aprox. sobre un papelito blanco rotado unos -5° con sombra | Debajo, un poco a la izquierda |
| Logo "FIXnotes" | Hexágono naranja con una casa y líneas. "FIX" en mayúsculas negritas naranjas y "notes" en grotesca regular gris | (marca; no se reutiliza) | 700 y 400 | Mixta | Altura del logo de 108 px en reposo (0,15 H) | Normal | #fc6535 y #686668 | Centrado en la tarjeta: bbox (299,303)-(547,411) solo la parte naranja (`seg/logo`) |
| "?" (escena 2) | Serif didona negra (ver nota) | Bodoni, Didot / **Bodoni Moda** o **Playfair Display Black** | Negra | Signo | Unos 240 px de alto (0,33 H) | — | Negro | A la derecha del centro, delante del banco |
| Portada final "COLLAGE STYLE / EXPLAINER VIDEO" | Grotesca de mayúsculas muy pesada | Druk o Helvetica Black / **Archivo Black** o **Anton** | 900 | Mayúsculas | Unos 0,05 a 0,08 H (aprox.) | Compacto | Negro y naranja | Abajo a la izquierda. Es portada, no estilo de animación |

Notas: todos los titulares comparten una sola familia y un solo peso (negrita, casi negro). Hay dos tamaños: el titular de unos 0,08 H de mayúscula y el secundario de unos 0,064 H. Nunca hay caja ni resaltado de color detrás del titular: va directo sobre el papel. El "?" es serif. El "BANK" del frontón de la cabeza-banco se lee normal en 7,9 s y espejado desde 8,17 hasta el corte (`zoom/bank_flip.png`). Es un volteo horizontal de la cabeza entre poses (sección 7), no un error de recorte.

## 5. Composición y diseño

- Capas, de atrás hacia adelante: (1) blanco puro o cartulina verde; (2) una o dos hojas grandes de papel (arrugado, envejecido o cuadriculado), rectángulos que no llenan el cuadro y dejan bordes blancos o verdes; (3) formas planas translúcidas (medio círculo, cúpula, abanico, círculo cuadriculado) cortadas por los bordes de las hojas; (4) bloques de textura (fotocopia oscura con rayas, semitono negro, semitono CMYK); (5) recortes de fotos (objetos, personas, manos); (6) texto; (7) cintas oliva, flechas finas, estrellas de 4 puntas y marcas "×" y "+" encima de todo.
- Retícula: no hay columnas fijas. El titular va en bandera a la izquierda, entre x = 0,15 y 0,21 W y con la línea de arriba en y = 0,21 a 0,31 H. El sujeto principal queda en la mitad derecha, entre x = 0,55 y 0,75 W. Con los textos arriba a la derecha (escenas 13 y 16) el sujeto se va a la izquierda.
- Los recortes cruzan los bordes del cuadro: la persona entra cortada por abajo, las manos desde el borde y las hojas sangran por un lado. Hay fondo blanco visible en el 15 % del cuadro (bandas blancas de 0,1 a 0,15 W en los costados en las escenas 3, 12, 14 y 16).
- Escala: la persona o el objeto héroe ocupa de 0,4 a 0,7 H de alto (hombre-banco de 720 px con el cuerpo cortado, regadera de 353 x 283 px, logo de 248 px de ancho). Los fajos y las casas en fila forman bandas horizontales a 0,45-0,55 H.
- La línea de horizonte es un trazo negro de tinta con una mancha en un extremo (y ≈ 380, en la escena 12; `rafagas/t33_045.png`). Se repite en las escenas 3, 7, 8 y 12 como suelo.
- Las formas de color planas son medios círculos de 0,4 a 0,9 H de diámetro, a menudo partidos por el borde de una hoja (mitad oscura de fotocopia y mitad verde en la escena 15; `M_t52.png`).

## 6. Texturas y tratamiento de imagen (con zoom)

- Papel: escaneos de papel arrugado gris muy claro, con arrugas en diagonal, manchas sueltas y una leve mancha oscura en las esquinas (`tipo/t8.60.png`, `zoom/texturas2.png`). Hay variantes: papel liso con grano fino, hoja envejecida con esquina rota y pliegue, y papel muy marcado con pliegues (escena 15). Grano fino monocromo en todo el papel (desviación de 1,4 a 3 niveles en las zonas lisas).
- Cuadrícula: hojas cuadriculadas con celdas de 16,7 px (0,023 H) y líneas gris azuladas de 1 px (`periodo.py` sobre `t64.00`). En la apertura hay celdas de unos 20 px con una línea roja horizontal de margen (`c0004`, y ≈ 597). Círculos rosa cuadriculados: líneas naranja #d16a42 sobre #ffdacf, con manchas de acuarela roja.
- Semitono negro: puntos negros en grilla rotada unos 33° con paso de 4,0 px (`periodo.py` sobre `c0004`, zona x 0-110, y 270-500). Se superpone a los medios círculos verdes como multiplicado (`zoom/texturas1.png`).
- Semitono CMYK de las casas en fila: puntos de color (cian, magenta, amarillo y negro) en roseta, con paso de unos 5,4 px y unos 18° (`cortes/c580/018.png`, `zoom/blur583.png`).
- Fotocopia oscura: bloques rectangulares de 0,1 a 0,15 W, negros o marrones (#3a241b / #4b231a) con rayas verticales de escáner movido, contra el borde izquierdo (escenas 4, 6, 11, 13, 15 y 17).
- Recortes: bordes limpios, sin borde blanco ni contorno, con un leve suavizado. Fotos de manos, personas y objetos en blanco y negro con mucho grano o ruido de fotocopia (`zoom/texturas1.png`, mano). El árbol es una silueta negra pura sin grises (`zoom/texturas2.png`).
- Retrato: bicolor, con altas luces de piel en naranja-rojo, sombras en marrón casi negro #521706 y mucho grano (`zoom/texturas1.png`). La remera va en un marrón plano oscuro y debajo hay una franja en blanco y negro de fotocopia.
- Sombras: solo en papeles sueltos y objetos (contrato, cheque, gráficos, regadera, tarjeta del logo). Son sombras grandes y difusas hacia abajo a la derecha, desplazadas 20-40 px, con un ruido granulado fuerte (difuminado y tramado, no un desenfoque liso) (`zoom/texturas2.png`, sombra del contrato). Las personas y las formas planas no tienen sombra.
- Cinta adhesiva: tiras oliva #beba74 semitransparentes, de 20-30 px de ancho y 120-320 px de largo, con extremos rasgados en ángulo y un brillo claro (`zoom/z1.png`). Cuelgan de los bordes de las hojas y cambian de forma o ángulo entre poses: se doblan y caen.
- Pinceladas negras de las etiquetas: trazo de pincel seco con extremos deshilachados (`zoom/etiquetas.png`).
- Trazos finos: flechas negras de unos 2 px con punta abierta en "V" y estrellas de 4 puntas en contorno negro de 1,5 px (`tipo/t8.60.png`, (790,170)).
- Sin aberración cromática, sin viñeta y sin desenfoque de movimiento, ni siquiera en los barridos de 250 px por pose (`zoom/blur583.png`).

## 7. Inventario de movimientos

Cadencia (comprobada en `scripts_v6/cadencia.py` sobre `tiempos/cambios.csv`): de los 713 cambios mayores de 0,3 % (`cadencia.txt` dice 714 porque usa "mayor o igual" o cuenta un cuadro de borde; la diferencia no cambia la conclusión), 712 caen en cuadros con N mod 5 = 0 o 3. Es una grilla global fija a 12 poses por segundo que alterna poses de 3 y 2 cuadros (cambio cuando floor(N·2/5) avanza). Se confirma que no hay poses de 1 cuadro, salvo una: el cuadro 1022 (34,067 s), justo antes del corte de 34,10, donde todo el collage salta 92 px a la izquierda durante un solo cuadro (`rafagas/t33_044.png` y `t33_045.png`; la "×" pasa de x 1035 a 942). Los 71 cambios menores de 0,3 % también caen todos en la grilla, y entre poses no hay deriva suave (por ejemplo, cuadros 1100-1130 con cambios de media 0,04 fuera de la grilla). Las poses que duran 5, 7, 8 o 10 cuadros son capas que se actualizan a 6, 4 o 3 poses por segundo, o momentos sin cambio.

| Elemento | Tipo | Duración | Distancia o ángulo | Curva medida | Evidencia |
|---|---|---|---|---|---|
| Hervido del papel y las formas | Cambio de escaneo de papel y pequeñas rotaciones o temblores de formas y cintas | Cada 15 cuadros (2 por segundo). En la escena 16 hay dos series de 15 desfasadas: papel, círculo cuadriculado y regadera en 1783, 1798... y billetes, gotas y medio círculo verde en 1805, 1820, 1835... | El papel no se traslada (correlación de fase 0,0). Las formas rotan unos grados | Escalón | `pares/par_mont.png`, `pares/par2.png`, `pares/par3.png`. Cuadros 1608, 1623, 1638... 1713, separados 15 |
| Hombre con cabeza de banco | Subida desde abajo | 13 cuadros (6,83-7,27), 6 poses | Centro de la puerta en y: 663 → 508 → 360 → 208 → 152 → 150, unos 513 px (0,71 H), después deriva a la izquierda 25 px por pose | Casi lineal, frena de golpe en las últimas 2 poses | `seg/cab` |
| Cabeza-banco | Volteo horizontal (scaleX -1) | Entre 7,9 y 8,17, en una pose | — | Escalón | `zoom/bank_flip.png` |
| "Be the Bank." | Aparición seca y dos saltos de escala y posición | Grande 8 cuadros (8,00-8,23), intermedio 5 cuadros (8,27-8,40), final desde 8,43 | Escala de unos 1,85 → 1,38 → 1,0. Centro de (620,386) a (416,401) y a (342,217) | Saltos sin interpolación | `M_t08.png`, `rafagas/t08_004.png` |
| "Create real passive income.", "10+ years", "Robert Hytha" | Igual: grande cerca del centro y 2 saltos al lugar final | Unos 5-8 cuadros por pose | Escala de unos 1,6 → 1 | Saltos | `M_t60.png`, `M_t36.png`, `M_t33.png` |
| Globo | Entrada desde la derecha | 20 cuadros (19,43-20,1) | Centro x: 762 → 578 → 503 → 470 → 458 | Exponencial hacia afuera (forma parte del barrido) | `seg/globo` |
| Globo | Inflado por pulsos | Pulsos cada 20 cuadros (20,33, 21,0, 21,67 y 22,33), cada uno de 2 poses | Ancho 133 → 218 (pico) → 209, → 266 → 252, → 287 → 320, → 326. Unos +60-70 px por pulso | Sube con un rebote del 4-6 % y se asienta en la pose siguiente | `seg/globo`, `M_t20.png` |
| Globo | Explosión | 1 pose de jirones rojos (22,50, 5 cuadros) y desaparece (22,67) | Jirones en un anillo de unos 450 px | Corte | `rafagas/t22_013.png` |
| Regadera | Entrada desde la derecha con giro y rebote | 25 cuadros, 10 poses (57,5-58,33) | Centro x: 1023 → 944 → 822 → 704 → 652 (se pasa 100 px) → 670 → 708 → 736 → 750 → 752. Gira unos 15° y vuelve | Freno con rebote amortiguado tipo resorte: se pasa 100 px (0,093 W) del punto final, un 37 % del recorrido visible de 271 px | `seg/reg` |
| Tarjeta del logo | Escala al entrar | 16 cuadros (62,67-63,17), 7 poses | Ancho del logo 158 → 202 → 223 → 233 → 241 → 245 → 248 (de 0,64 a 1,0 de escala) | Exponencial hacia afuera, sin rebote | `seg/logo` |
| Logo | Sube y se achica | 12 cuadros (65,6-66,0) | Escala de 1 a 0,67. Centro y de 354 a 260 (-94 px) | Entrada y salida suaves (lento-rápido-lento: 246 → 236 → 194 → 172 → 167 → 166) | `seg/logo2` |
| Laptop y celular | Aparición con escala y rebote, y caída | Unos 10 cuadros (40,6-40,93). Celular unos 10 cuadros (41,0-41,3) | Laptop: crece de unos 0,5 a 1,1 y se asienta en 1,0. Celular: cae y gira | Rebote de un 10 % aprox. | `M_t40.png` |
| Caja fuerte y cheque | Entrada desde abajo / crecimiento desde girado | 10 cuadros cada una | Caja: sube unos 350 px. Cheque: de unos 0,3 a 1 de escala, girando de unos -15° a -5° | Exponencial hacia afuera | `M_t02.png`, `M_t25.png` |
| Casas (44,1 y 31,28) | Crecimiento desde un punto | 10 cuadros | Escala de unos 0,1 a 1 | Exponencial hacia afuera | `M_t44.png`, `M_t31.png` |
| Medios círculos, cúpula y círculos cuadriculados | Crecimiento radial o barrido de abanico | 8-10 cuadros | Radio de 0 a 0,4-0,6 H | Exponencial hacia afuera. Después hierven y rotan | `M_t28.png` (cúpula: 28,17-28,43), `M_t06.png` |
| Abanico salmón (escena 15) | Rotación lenta | 4 s | Unos ±20° | Escalones a 2 por segundo | `C_g.png` |
| Manos | Entran desde un borde, hacen la acción y salen | 10-15 cuadros para entrar, quietas mientras actúan | 150-300 px | Freno al llegar | `M_t03.png`, `M_t04.png`, `M_t46.png` |
| Billete que vuela (escena 5) | Trayectoria en arco, con giro y cambio de forma del billete en cada pose | Ciclo de unos 0,8-1 s, unas 6 veces (9,4-13,9) | Unos 330 px a lo largo de la flecha | Poses dibujadas, sin interpolar | `M_t09.png`, `C_a.png` |
| Lupa | Entra por la izquierda y recorre el texto | Unos 15 cuadros (14,17-14,67), después leve vaivén | Unos 600 px | Freno al llegar | `M_t13.png` |
| Candado | Se achica | 22 cuadros (29,27-30,0) | Escala de unos 2,5 a 1 hacia abajo a la izquierda | Exponencial hacia afuera | `M_t28.png` |
| Rastrillo y casa | El rastrillo entra y arrastra la casa fuera de cuadro | Entra en 0,3 s. Arrastre de 9 cuadros (33,5-33,8) | La casa sube unos 400 px hacia arriba a la derecha | Acelera (entrada lenta) | `M_t33.png` |
| Etiquetas de pincel | Barrido de revelado de izquierda a derecha (trazo y texto juntos) | 3 poses, unos 6 cuadros | 300 px | Lineal por poses | `M_t25.png` (26,33-26,5), `M_t65.png` (66,33-66,5) |
| Flechas | Se dibujan desde la cola hacia la punta | 3-4 poses | 100-330 px | Escalones | `M_t00.png` (0,43), `M_t03.png` (3,27), `M_t08.png` (9,33) |
| Cintas oliva | Caen y giran como papel (cambian de forma en cada pose) | 4-8 poses | 45-90° | Poses dibujadas | `M_t00.png`, `M_t44.png` |
| Estrella de 4 puntas | Aparece de golpe y a veces cambia de escala | 1-2 poses | — | Escalón | `M_t06.png` (7,18) |
| Billetes en el árbol | Aparecen por tandas | Tandas cada 7-8 cuadros (59,5-61) | — | Escalón | `M_t60.png`, `pares/par2.png` |

## 8. Transiciones entre escenas

Medidas con correlación de fase entre poses consecutivas, sobre cuadros reducidos a la mitad y pasadas a píxeles del original (`scripts_v6/cortes.py`). Ninguna transición tiene mezcla de imágenes: el cuadro de corte es limpio (pico de correlación de 0,01-0,02 entre los dos lados). Tampoco hay desenfoque de movimiento.

**Tipo A, barrido partido por un corte (el más común: 4,60, 6,77, 14,10, 19,33, 23,27, 25,67, 31,27, 44,10, 57,43; y con el contenido hacia la derecha: 8,77 y 52,10).** En 6,77 y 25,67 la correlación de fase da 0 por el cambio de escala, pero el borde de la hoja medido pose a pose muestra el mismo freno: 318 → 182 → 129 → 106 → 88 y 212 → 127 → 80 → 58 → 47 → 41 (`scripts_v6/borde.py`, `M_t06.png`). La escena que sale se desliza en bloque, acelerando en 2-4 poses, y en la pose siguiente hay un corte seco a la escena nueva, ya desplazada, que sigue en el mismo sentido y frena en 5-6 poses. Desplazamientos en x por pose (px; negativo = el contenido va a la izquierda):
- 4,60 (cuadro 138): -8, -30, -112 | corte | -182, -106, -70, -48, -34
- 14,10 (423): -2, -10, -26, -82 | corte | -134, -62, -36, -22, -14, -10
- 19,33 (580): -6, -18, -48 | corte | -252, -152, -72, -40, -22, -10 (`K_580.png`)
- 44,10 (1323): (+32) | corte | -122, -54, -30, -18, -12, -6
- 57,43 (1723): -18, -86 | corte | -134, -62, -34, -22, -14, -8
- 52,10 (1563): -16 | corte | +146, +94, +48, +30, +20
- 31,27 (938): +4, +26, +104 (sale hacia la derecha) | corte | -118, -48, -26, -16, -8, -4 (entra hacia la izquierda)

La escena que entra recorre entre 170 y 550 px en total (de 0,16 a 0,51 W; 19,33 suma unos 548 px). Cada pose avanza un 50-60 % de la anterior, o sea un freno exponencial de unos 15 cuadros. La que sale recorre unos 120-190 px en 6-8 cuadros.

**Tipo B, empuje de escala (2,10, 29,27, 62,67).** La escena que sale se agranda (acercamiento) 2-3 poses (`F_A.png`, cuadros 55-60: los tentáculos crecen). Después de un corte seco, la nueva entra agrandada y se achica hasta su escala (candado de unos 2,5 a 1 en 22 cuadros; logo de 0,64 a 1 en 16 cuadros; billete de la escena 2 achicándose de 63 a 70). En 62,67 la que sale además se desplaza -18 y -68 px.

**Tipo C, corte a una forma que crece (solo 28,17).** Corte seco a blanco liso: una cúpula verde #aad78f crece desde el borde inferior en 4 poses (`M_t28.png`) y los fajos se apilan encima.

**Excepción, 34,10:** todo salta -92 px durante 1 cuadro (1022) y corta al retrato. El retrato llega algo más grande y se asienta, y el borde derecho del papel se corre de x 1069 a 951 en 5 poses: es un barrido tipo A truncado combinado con un asentamiento de escala tipo B.

**Final, 68,93:** corte seco a la portada fija.

## 9. Ritmo general

- 17 escenas de animación en 68,9 s, con una duración media de unos 4 s. Las escenas con texto o con un ciclo se alargan (escena 5: 5,3 s; escena 6: 5,2 s; escena 13: 10 s; escena 14: 8 s). Las de paso son cortas (escena 10: 1,07 s; escena 11: 2 s).
- Cada escena tiene la forma "llegada, una o dos acciones, espera". La llegada (barrido de unos 15 cuadros) y las acciones (10-25 cuadros) ocupan el primer 30-50 %. Después todo queda quieto salvo el hervido de 2 por segundo y algún ciclo (billete, vaivén de la lupa, rotación del abanico).
- El texto entra con el corte ("Safe & predictable…", "income, security & growth") o en el segundo tiempo de la escena ("Be the Bank." 1,2 s después; "Robert Hytha" 0,4 s; "10+ years" 2,0 s; "Create real…" 3,0 s; "Live on" 3,3 s). No sale antes del corte, salvo "10+ years", que se retira en 40,6 para dar lugar a la laptop.
- Picos de cambio (`tiempos/cadencia.txt`): 47-93 % de píxeles en cada corte. Entre los cortes, la media baja a 1-15 %.
- El tono es tranquilo y de lectura: no hay sacudidas de cámara ni destellos. El único "golpe" es la explosión del globo.

## 10. Recetas para recrearlo en código (Remotion / React)

Reloj general. A 30 fps, poner todas las animaciones en una grilla de 12 por segundo: `const paso = Math.floor(frame * 12 / 30); const f = Math.ceil(paso * 30 / 12);` y calcular cada interpolación con `f`, no con `frame`. Así las poses duran 3 y 2 cuadros alternados, como en el original. Para el hervido, usar `Math.floor(frame / 15)` (2 por segundo) como semilla de la variante de papel y de un temblor de ±1-3° y ±2 px en formas y cintas. Para una segunda capa de objetos, `Math.floor((frame + 7) / 15)` (misma frecuencia, desfasada medio golpe, como en la escena 16).

Procedural (sin imagen):
- Fondo y formas: rectángulos de "hoja" con `filter: url(#papel)`, hecho con `feTurbulence` (`baseFrequency` de unos 0,8, `numOctaves` 3) multiplicado al 6-10 % sobre #eae8ec, más un segundo ruido grueso (0,01-0,02) para las arrugas, con la semilla atada al hervido. Medios círculos con `clipPath` y `mix-blend-mode: multiply`: verde #aad78f, verde claro #ddefd2 al 70-80 %, salmón #e9b1a0.
- Cuadrícula: `repeating-linear-gradient` cada 16,7 px, líneas de 1 px #b9c3d6 aprox. sobre #eef0f6. Versión rosa: líneas #d16a42 sobre #ffdacf dentro de un círculo, más 3-4 manchas `radial-gradient` rojas al 20 % (acuarela).
- Semitono: patrón SVG de puntos con paso de 4 px, `patternTransform="rotate(33)"`, radio según la luminancia (o un radio fijo de 1,1 px para el bloque plano), multiplicado sobre el verde. Versión CMYK: 3-4 patrones de 5,4 px a 15°, 45°, 75° y 0° en cian, magenta, amarillo y negro, con `multiply`.
- Bloque de fotocopia: rectángulo #3a241b con `feTurbulence` estirado en vertical (`baseFrequency="0.002 0.3"`) y umbral, para las rayas de escáner.
- Sombras granuladas: sombra con `feGaussianBlur` (stdDeviation 18-25, desplazamiento de 20-40 px abajo a la derecha, 35-45 % de opacidad) multiplicada por un ruido binario (`feTurbulence` + `feComponentTransfer` discreto), para que se vea tramada.
- Cinta: polígono de 4-6 vértices con extremos dentados, relleno #beba74 al 85 %, con un brillo lineal claro. En cada pose cambiar levemente sus vértices (tabla de 3-4 formas).
- Pincelada de etiqueta: trazo SVG negro con bordes desplazados por `feTurbulence` + `feDisplacementMap` (scale 6-10) y extremos con "pelos". Revelar con un `clipPath` cuyo ancho avanza en 3 poses (0 → 0,35 → 0,75 → 1 del largo). Texto en mayúsculas blancas de 600-700 y `letter-spacing: 0.1em`.
- Flechas y estrellas: trazos SVG de 2 px con `strokeDashoffset` animado en 3-4 poses.
- Texto: Inter Tight 700, color #0d0b0e, `letter-spacing: -0.02em`, `line-height` 0,93 del cuerpo. Titular de unos 82 px de cuerpo (mayúscula de 59 px a 720 de alto) y secundario de unos 64 px. Entrada: pose 1 en escala 1,6-1,85 centrada sobre el sujeto (6-8 cuadros), pose 2 en 1,35-1,4 (4-5 cuadros), pose 3 en 1,0 en bandera a la izquierda (x = 0,15-0,21 W, y = 0,21 H). Sin interpolar entre poses.
- Transición tipo A: un contenedor por escena con `translateX` en la grilla de 12. Salida: [0, -10, -40, -150] px en las últimas 3-4 poses. Entrada: empieza en +270 px y cada pose avanza un 55 % de lo que falta ([+270, +136, +74, +38, +16, +6, 0]). Corte seco entre las dos, sin mezcla ni desenfoque.
- Transición tipo C (28,17): corte seco a blanco y cúpula `clipPath` circular con centro en el borde inferior, radio de 0 a 0,75 W en 4 poses, freno exponencial.
- Transición tipo B: salida con `scale` de 1 a 1,08 a 1,2 en 2-3 poses. Entrada desde 1,6 (o 2,5 para un objeto-héroe) hasta 1, con `Easing.out(Easing.exp)` en 16-22 cuadros sobre la grilla.
- Entradas de objetos: `spring({damping: 9, stiffness: 120, mass: 1})` sobre la grilla de 12 para la regadera (se pasa 100 px, un 37 % del recorrido visible, y se asienta en unos 25 cuadros), con rotación de -15° a 0. Para lo que entra sin rebote (logo, caja, casas): `interpolate` con `Easing.out(Easing.cubic)` en 10-16 cuadros.
- Inflado por pulsos: escala base que sube +25 % por pulso cada 20 cuadros. Cada pulso tiene 2 poses: pico ×1,05 y asiento ×1,0. Explosión: 1 pose de 10-14 jirones `path` rojos en anillo y después nada.
- Grano general: capa de ruido monocromo al 4-6 % con `mix-blend-mode: multiply` y semilla cambiada cada 15 cuadros.

Necesitan imagen recortada (PNG con transparencia; el estilo depende de fotos reales): banco, tentáculos, fajos de billetes, caja fuerte, manos (señalar, sostener, agarrar), casas (blanco y negro, isométrica, de techo naranja), hombre de camisa a rayas, lupa, gráficos financieros impresos, globo, inflador, contrato, pluma, cheque, candado, rastrillo, retrato, laptop, celular, soga, balanza, apretón de manos, árbol seco y regadera. Tratamiento recomendado de cada recorte: desaturar (`filter: grayscale(1) contrast(1.15)`), sumar grano o semitono y pintar solo el objeto-héroe con una capa #e6572a a #ff6a4e en `multiply` o `color`, enmascarada a su zona. Para el retrato bicolor: `feColorMatrix` a luminancia y `feComponentTransfer` tipo `table` de #471000 (sombras) a #ff8a5c (luces). El papel arrugado y la cuadrícula envejecida también se ven mejor con escaneos reales, en 3-4 variantes que alternen al ritmo del hervido.

## 11. Lo que no se pudo determinar

- Las familias tipográficas exactas (las candidatas son aproximadas). También los valores precisos de interletrado de las etiquetas en mayúscula y del texto chico de "Live on / the last Wednesday", que a ese tamaño y con compresión no se pueden medir bien.
- Si el volteo de la cabeza-banco se repite: solo se vio una vez, entre 7,9 y 8,17.
- Si los barridos tipo A son un movimiento de cámara sobre un collage ancho o dos escenas armadas por separado: el corte seco en el medio no deja ver la continuidad.
- La escala exacta de las entradas de escena tipo B y C. La correlación de fase solo mide traslación. Las escalas que se dan (candado 2,5, texto 1,85) salen de cajas medidas a ojo sobre las ráfagas y son aproximadas.
- Si el hervido de 2 por segundo es un ciclo de 2, 3 o más escaneos de papel distintos. Se ve que cambian, pero no se buscó la longitud del ciclo.
- La forma exacta de cada jirón de la explosión y de cada pose del billete que vuela: son poses dibujadas y no hay una regla geométrica que las recupere.
- El color exacto de algunas formas translúcidas cuando no están sobre blanco (dependen del papel de abajo). Los hex de la tabla se midieron sobre papel o blanco, y son medianas de zonas con grano.
- Lo que pasa antes del cuadro 0: el video empieza con la escena 1 ya armada y con los tentáculos cambiando de color.
