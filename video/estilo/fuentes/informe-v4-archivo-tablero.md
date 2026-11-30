# Informe v4: video de referencia (736x414, 30 fps, 49,0 s, 1471 cuadros)

Convenciones. B = `scratchpad/ref/v4`. "n" es el número de cuadro del video (base 0, t = n/30). `cuadros/cNNNN.png` es t = (NNNN-1)*0,5 s. Las ráfagas están en `B/rafagas/rXX/fNNNN.png` (NNNN = n), las ampliaciones en `B/zoom/` y los scripts de medición en `scratchpad/scripts_v4/` (`track.py` caja de píxeles que cumplen una condición, `mask.py` colores medianos por máscara, `cadencia.py` patrón de cambios por región, `fundido.py` alfa de un fundido por mínimos cuadrados, `pins.py` cuenta de manchas rojas, `angulo.py` ángulo por componentes principales). W = 736 px, H = 414 px. Ángulos: positivo = antihorario (el texto sube hacia la derecha).

Nota sobre la cadencia, que se usa en todo el informe: el contenido base está a 24 cuadros por segundo metido en 30. Los cuadros duplicados exactos (cambio medio 0,03 a 0,10 en `tiempos/cambios.csv`) caen cada 5 cuadros: n7, 13, 17, 22, 28, 32, 37, 43, 47 (filas 7 a 47 de cambios.csv). Por eso una animación "continua" da el patrón 1,1,1,1,2 (o 1,1,1,2) en `cadencia.py`, y una animación "en dos" (12 poses por segundo) da 2,3,2,3. Las duraciones se dan en cuadros de 30 y, entre corchetes, en cuadros equivalentes de 24.

## 1. Resumen en 5 líneas

1. Collage documental "de archivo": recortes fotográficos en grises (mapa de Yakarta, recibos, módem, monitor CRT, billete, credencial, cabinas de cibercafé) pegados sobre papel envejecido sepia, con cinta, chinches, sellos de goma rojos e hilo rojo de "tablero de detective".
2. Siete escenas en 49 s, unidas casi siempre por fundidos encadenados largos (1,1 a 1,4 s), más un corte seco a 22,67 s; cada escena dura de 3 a 9 s y casi todas terminan en una pausa de varios segundos con un empuje de cámara lento.
3. Dentro de cada escena el orden es fijo: entra el objeto principal deslizándose desde un borde (0,5 a 1,5 s), aparecen rótulos de máquina de escribir o tiras de papel con una palabra en mayúsculas condensadas, se "estampa" un sello rojo y por último se tiende hilo rojo entre chinches.
4. Movimiento mixto: el fondo, la cámara y los deslizamientos principales van a 24 cuadros por segundo con frenado suave; varias entradas secundarias (módem, cable, sello final, silla, leyenda, cable de red) van "en dos", a 12 poses por segundo, como animación cuadro a cuadro.
5. Color: objetos casi neutros (grises fríos y cálidos) sobre papel kraft/crema (#ccb89e a #d4c9b8), con un único acento rojo (#b93b2c chinches, #98463d a #b55c51 sellos, #924041 hilo) y un acento ocre (#b08b4c cinta, #b38839 mapa amarillo); sin grano añadido.

## 2. Guion (escena por escena)

| # | Tiempo | Qué hay | Evidencia |
|---|---|---|---|
| 0 | 0,000-0,100 (n0-n2) | Portada estática sin marca de agua: "ERA 2000-AN" arriba a la izquierda, monitor CRT recortado, recibo, foto con hilo rojo, "MENGHILANG" en negro y en sello rojo con doble marco, rótulos de máquina de escribir. | `rafagas/r00/f0000.png`, `zoom/inicio.png` |
| 0b | 0,100 (n3, 1 cuadro) | Destello de un cuadro con la composición final de la escena 1 (mapa con chinches, "JAKARTA, 2004", "PETAKKAN"). Cambio 86% de píxeles. | cambios.csv fila 3 (63,18), `zoom/inicio.png` |
| 1 | 0,133-9,6 | Mapa de Yakarta (recorte gris con contorno negro grueso) entra desde la derecha y se frena (0,13-1,63 s). Cae desde arriba la tira "JAKARTA, 2004" (1,03-1,67 s). Chinches rojas brotan una por una (2,13-3,9 s). Al mismo tiempo, desde atrás, un recorte de diario entra a la derecha (2,3-2,8 s). Sello "PETAKKAN" aparece por fundido (3,33-3,67 s). Hilos rojos rectos se tienden desde un nudo central (5,6-7,0 s). Pausa con empuje de cámara continuo (2,0-9,6 s). | `rafagas/r00`, `r02`, `r03/_hojas`, `zoom/pins_llegada.png`, `zoom/hilos.png`, `zoom/hilos2.png`, `zoom/sello_petakkan.png` |
| T1 | 9,57-10,77 | Fundido encadenado a la escena 2. | `fundido.py 286 324` |
| 2 | 10,77-18,0 | Página clara de cuaderno a la derecha y papel kraft a la izquierda; recibo telefónico rayado en verde ya pegado arriba a la izquierda. Segundo recibo sube desde abajo a la derecha (10,8-12,0). Módem gris con contorno negro entra en diagonal desde abajo a la izquierda (12,4-13,9) y, a la vez, un cable negro enrollado desde arriba a la derecha (12,6-13,9). Cinta ocre y cinta transparente (14,0-14,2). Rótulo "MODEM & CABLE" se escribe letra por letra (14,53-15,6). Hilo rojo se tiende desde el módem (14,87-15,6). Sello "KONEKSI" cae en diagonal (17,27-17,6). | `rafagas/r10`, `r12/_hojas`, `r15/_hojas`, `zoom/recibo2.png`, `zoom/tipeo.png`, `zoom/koneksi.png` |
| T2 | 18,0-19,3 | Fundido encadenado a un mapa de rutas con un rectángulo de papel negro. | `fundido.py 540 580`, `rafagas/r18/_hojas` |
| 3a | 19,3-22,63 | Monitor CRT recortado con borde blanco entra desde la izquierda girando levemente (19,33-20,4). Recibo "INTERNET CAFE" entra desde la derecha (20,8-21,8). Tira "BILLING" sube desde abajo (22,0-22,4). | `rafagas/r18/_hojas/h01.png`, `zoom/monitor_entra.png`, `rafagas/r21/_hojas/h01.png` |
| C | 22,667 y 22,767 | Corte en dos pasos: en n680 cambia el fondo (aparece un papel negro grande y una marca roja viva a la izquierda); en n683 cambia el monitor (otra toma, más frontal) y la marca roja se apaga. | cambios.csv filas 680 (20,64) y 683; `zoom/corte2267.png`, `zoom/fondo_negro.png` |
| 3b | 22,77-25,4 | Misma composición, empuje de cámara; aparece una chinche dorada sobre el recibo (aprox. 23,5-24). | `cuadros/c0048-c0051` |
| T3 | 25,4-26,8 | Fundido encadenado a un fondo de diarios; durante el fundido entra un billete desde la izquierda (26,40-26,93). | `fundido.py 760 805`, `rafagas/r24/_hojas/h02.png` |
| 4 | 26,8-33,0 | Billete de 5000 rupias con sello "LUNAS". Tarjeta gris "INTERNET CAFE / RATE RATE" entra en diagonal desde arriba a la derecha (27,0-27,8). Tarjeta "Rp5.000/JAM" entra desde abajo (n840-n855, 28,0-28,5 s, `cadencia.py 835-865`). Hilo rojo entra desde el borde derecho (n893, 29,77 s), avanza hasta el billete, se ata y sube hasta la tarjeta (hasta 31,4 s); aparece cinta abajo a la izquierda (30,6-30,9). El sello "LUNAS" se duplica y la tarjeta cambia de texto (31,1-31,5). | `rafagas/r27`, `r30/_hojas`, `zoom/tarjeta_morph.png` |
| T4 | 33,0-34,3 | Fundido encadenado a una carpeta de papel kraft sobre diarios y mapa amarillo. | `fundido.py 990 1030`, `cuadros/c0068-c0069` |
| 5 | 34,3-40,2 | Carpeta con credencial "KARTU TANDA MAHASISWA" (foto tachada). Tres tiras de papel con texto sin sentido entran desde los bordes (35,1-35,6). Tira "ANONIM" entra desde la derecha (35,67-35,9). Hilo rojo curvo con rulos se dibuja entre chinches (37,0-38,0); pausa con empuje de cámara hasta 40,2. | `rafagas/r33/_hojas/h02.png`, `rafagas/r36/_hojas/h01.png`, `h02.png` |
| T5 | 40,2-41,5 | Fundido encadenado a una carpeta crema abierta sobre papel cuadriculado; durante el fundido entra la foto de cabinas desde la izquierda (41,17-41,8). | `fundido.py 1205 1245`, `rafagas/r40/_hojas/h01.png` |
| 6 | 41,5-49,03 | Cabinas de cibercafé recortadas con borde ocre. Silla de plástico entra (42,4-43,0). Leyenda "Sudden disappearance of / the internet cafe culture" (43,5-43,7). Sello "MENGHILANG" cae desde arriba (44,07-44,5). Cable de red gris y cable rojo entran desde abajo (45,7-46,1). Hilo rojo en zigzag recto entre chinches (46,1-47,2) que cierra un polígono; el rulo rojo de la derecha desaparece (47,0-47,2) y un segundo tramo de cable gris aparece en el centro y crece (47,4-47,8). Pausa final de ≈1,2 s (47,8-49,03) sin fundido de salida, con dos saltos chicos sin causa visible (n1440 y n1460, cambio 0,97 y 1,29). | `rafagas/r42`, `r43/_hojas/h01.png`, `r46/_hojas/h00.png`, `zoom/silla.png`, `zoom/leyenda_entra.png`, `zoom/ethernet.png`, `r46/_hojas/h01.png` y `h02.png`; cambios.csv filas 1385-1470 |

Marca de agua: un logo cuadrado blanco de un canal ajeno aparece en todos los cuadros desde n3 en x 640-698, y 322-380 (`zoom/logo.png`, `rafagas/ultimo.png`). No forma parte del estilo a recrear.

## 3. Paleta

Colores medidos con Pillow en cuadros a tamaño completo (mediana de una máscara, entre paréntesis p10 y p90). Proporción: de `kmeans.py` (cuantización a 10 colores) sobre el cuadro entero, aproximada.

Fondos de papel (60 a 75% de cada cuadro):

| Color | Papel | Dónde y evidencia |
|---|---|---|
| #ccb89e (#b5a289-#d1bda3) | Papel sepia/kraft claro del fondo, con texto de diario muy desvaído | escena 1, `cuadros/c0018.png` columna izquierda; cuantización c0016: #d0bda2 19%, #cdb99f 11%, #cebba1 10% |
| #e7dac0 | Papel crema de la portada | `r00/f0000.png` |
| #c9b397 | Kraft de la mitad izquierda, escena 2 | `c0036.png` |
| #d4c9b8 | Página de cuaderno clara, escena 2 | `c0036.png` derecha |
| #cdb797 | Kraft del fondo, escena 3 | `c0050.png` x<90 |
| #302e2a / #34322e (#242320-#443f39) | Papel negro grande detrás del monitor (47% de la caja central en n680) | `c0050.png`, `r21/f0680.png` |
| #b1a389 (#7c6e5a-#beb09b) | Diario de la escena 4 (columnas de texto legibles) | `c0062.png` franja inferior |
| #a18361 (#907252-#b49670) | Carpeta kraft, escena 5 | `c0074.png`; cuantización c0074: #a28462 18%, #b59870 18%, #917354 14% |
| #b38839 | Mapa amarillo/ocre detrás de la carpeta | `c0074.png` |
| #c8b8a3 | Carpeta crema abierta, escena 6 | `c0095.png` |
| #b5aa99 | Papel cuadriculado del fondo, escena 6 | `c0095.png` borde derecho |

Objetos (casi neutros, 20 a 35%):

| Color | Papel |
|---|---|
| #a6a095 (#605b53-#b7b1a6) | Relleno gris del mapa, con trama de rombos (`c0018.png`) |
| #261f1a (#201a14-#2e2620) | Contorno negro del mapa (7% de la caja del mapa) |
| #c6c2bd | Módem gris (`c0036.png`) |
| #221f1d | Contorno negro del módem |
| #b1afab | Carcasa del monitor (`c0050.png`); pantalla #2b2b28 |
| #dddad5 | Borde blanco de recorte del monitor |
| #5c5954 (#34322e-#8f8d87) | Cabinas en blanco y negro (`c0095.png`) |
| #bba279 | Borde ocre de recorte de las cabinas |
| #a39f9a | Cable de red gris |
| #bababa | Tarjeta de tarifas, gris frío (`c0062.png`) |
| #bc9f8c | Billete, tono rosado (`c0062.png`) |
| #acb5aa (raya) y #d4cfc9 (fondo) | Recibo telefónico rayado en verde grisáceo |
| #dad9d9 | Recibo "INTERNET CAFE", blanco frío |

Papeles de rótulo y texto:

| Color | Papel |
|---|---|
| #e0d6c1 | Tira "JAKARTA, 2004" (crema claro) |
| #cdc5b6 | Tira "BILLING" |
| #cfc8bc | Tarjeta "Rp5.000/JAM" (`c0062.png`, máscara pequeña) |
| #d4cec9 | Tira "ANONIM" |
| #cfcac1 | Tira de la leyenda final |
| #443c2d (#292213-#5b5546) | Tinta de máquina de escribir (marrón muy oscuro, cálido) |
| #302a24 | Tinta de "BILLING" |
| #25211b | Titular negro de la portada |

Acentos (menos de 5% cada uno):

| Color | Papel |
|---|---|
| #b93b2c (#a33623-#c1483f) | Cabeza de las chinches rojas (`c0018.png`, 6% de la caja del mapa) |
| #ba736d | Hilo rojo fino sobre gris (antialias, escena 1) |
| #924041 (#7e2627-#d28a85) | Hilo rojo sobre el módem |
| #9c4337 | Hilo rojo, escena 6 |
| #c51c26 (#900110-#ff7378) | Hilo rojo saturado, escena 5 |
| #98463d (#7e3029-#d29689) | Tinta del sello "PETAKKAN" (desvaída, con huecos) |
| #b55c51 | Sello "KONEKSI" |
| #a55142 | Sello "MENGHILANG" final |
| #bb2928 | Sello rojo de la portada |
| #dd4a2d | Marca roja viva, solo n680-n682 |
| #b08b4c | Cinta ocre (escena 2); #c39c48 ocre de la portada |
| #c5b38e | Cinta de enmascarar translúcida |

Regla de color observada: el color saturado solo está en rojos (chinches, hilo, sellos) y en el ocre; todo objeto fotográfico está en grises o casi en grises.

## 4. Tipografía

Ninguna fuente está identificada: son candidatas por parecido. Tamaños medidos como cajas de píxeles y corregidos por la rotación (altura ≈ alto de caja - ancho × sen(ángulo)). Archivos: `zoom/billing.png`, `zoom/anonim.png`, `zoom/leyenda.png`, `zoom/etiqueta.png`, `zoom/tipeo.png`, `zoom/sello_petakkan.png`, `r00/f0000.png`.

| Texto | Aspecto | Candidata (cerrada) / Google Fonts | Peso, caja | Tamaño (altura de mayúscula / H) | Interletra | Color y fondo | Alineación y ángulo |
|---|---|---|---|---|---|---|---|
| "ERA 2000-AN" (portada, n0) | Grotesca muy condensada | Druk Condensed / **Bebas Neue** u **Oswald 700** | Negra, mayúsculas | caja 310×74 px → ≈0,18 H | justa, casi 0 | #25211b sobre papel crema | izquierda, x≈31 px (0,04 W), y 39-113; 0° |
| "MENGHILANG" negro (portada) | Igual | Igual | Negra, mayúsculas | caja 255×64 → ≈0,15 H | casi 0 | #25211b | izquierda, x≈443 (0,60 W) |
| "MENGHILANG" sello (portada) | Grotesca condensada dentro de doble marco | **Oswald 700** / **Bebas Neue** | Negra | caja con marco 265×69 → ≈0,17 H; letras ≈0,09 H (aprox.) | 0 | #bb2928 sobre crema | 0° |
| Rótulos chicos de la portada ("2004, internet erc cafe shooted", "Typerier caption stamp corrected", "rubber stamp...") | Máquina de escribir en minúsculas | **Courier Prime** / **Special Elite** | Regular, caja baja | ≈0,02 H (aprox., no medida) | monoespaciada | oscuro sobre tiras crema | izquierda, 0° o leve giro; el texto en inglés tiene errores tal como se ve en `r00/f0000.png` |
| "JAKARTA, 2004" | Máquina de escribir con remate, tinta corrida | Courier / **Courier Prime** o **Special Elite** | Regular, mayúsculas | tira 153×26 px (0,21 W × 0,063 H); letra ≈0,02 H (aprox., no medida) | amplia (monoespaciada) | #443c2d sobre tira #e0d6c1 | centrada en la tira; tira centrada sobre el mapa (cx 369 = 0,50 W, y 44-71); +2° |
| "PETAKKAN", "KONEKSI", "MENGHILANG" (sellos) | Grotesca condensada negra dentro de rectángulo de borde doble, tinta de goma con huecos | Bebas Neue / **Oswald 700** + máscara de desgaste | Negra, mayúsculas | PETAKKAN: caja 159×77 a +11° → bloque ≈47 px (0,11 H), letras ≈0,065 H (aprox.). KONEKSI: 136×52 a +8° → bloque ≈32 px (0,08 H). MENGHILANG final: 128×34 a +6° → bloque ≈20 px (0,05 H) | 0 a leve | #98463d-#b55c51 sin fondo propio (multiplica sobre lo de abajo) | +6° a +11° |
| "MODEM & CABLE" | Máquina de escribir | **Courier Prime** / **Special Elite** | Regular, mayúsculas | caja 137×18 a +3° → ≈10,6 px (0,026 H) | monoespaciada | #443c2d sobre tira crema (#d0bfaa a #e0d6c1) | izquierda en la tira; tira en x 195-379, y 320-378 |
| "BILLING" | Grotesca condensada, trazo grueso | Impact / **Anton** u **Oswald 700** | Negra, mayúsculas | caja 134×40 a -4° → ≈30 px (0,073 H) | normal | #302a24 sobre tira #cdc5b6 de bordes rasgados | centrada en la tira (tira 216×97 px = 0,29 W × 0,23 H con rotación); -4° (aprox.) |
| "Rp5.000/JAM" | Máquina de escribir | **Courier Prime** | Regular/negrita leve | caja 132×29 a +2° → ≈24 px con "/" (0,058 H); mayúscula ≈0,045 H | monoespaciada | tinta oscura sobre tarjeta #cfc8bc | centrada; x 380-512, y 330-359 |
| "ANONIM" | Grotesca condensada | **Anton** / **Oswald 700** | Negra, mayúsculas | caja 105×31 a +5° → ≈21 px (0,051 H) | normal | casi negro sobre tira #d4cec9 rasgada abajo | centrada; tira ≈152×60 px; +5° |
| "Sudden disappearance of / the internet cafe culture" | Máquina de escribir, minúsculas | **Courier Prime** / **Special Elite** | Regular, caja baja | bloque 256×50 a +6,6° → dos líneas de ≈10 px de interlínea; mayúscula ≈0,018 H | monoespaciada | #443c2d sobre tira #cfcac1 | centrada, dos líneas; tira en x 73-329, y 340-390 |
| Tiras con texto sin sentido (escena 5: "kllo...", "Renovrnelflackarderj rom") | Máquina de escribir | **Courier Prime** | Regular, minúsculas | ≈0,02 H (aprox.) | monoespaciada | oscuro sobre papel crema con perforaciones de anillado en un borde | rotadas ±10° |
| Textos de recibos, tarjeta y credencial ("INTERNET CAFE", "RATE RATE", "KARTU TANDA MAHASISWA") | Monoespaciada de ticket térmico y grotesca negrita | **Space Mono** / **IBM Plex Mono**; títulos **Roboto Condensed 700** | Variado | ≈0,02-0,04 H | — | gris oscuro sobre blanco frío | parte de la imagen recortada |

El texto que forma parte de las fotos (recibos, tarjeta, billete) cambia de un cuadro a otro (ver 7 y 11): en código conviene escribirlo como texto fijo.

## 5. Composición y layout

- Encuadre 16:9 horizontal sin márgenes de seguridad fijos: los objetos tocan o cruzan los bordes (cable arriba a la derecha y diario en la escena 1, notas en la escena 5).
- Un objeto principal por escena, grande y algo descentrado: mapa en x 152-523, y 60-382 a 2,0 s (0,21-0,71 W, 0,14-0,92 H; centro 0,46 W) (`track` de n60); módem con el tramo de cable que se le une (desde n411) en x 70-430, y 143-347 (0,10-0,58 W, 0,35-0,84 H) a 14,0 s, el módem solo hasta x≈371 (0,50 W); monitor en x 188-452, y 123-368 (0,26-0,61 W, 0,30-0,89 H) a 21 s; billete en x 7-336, y 108-317 (0,01-0,46 W) a 27 s; cabinas en x≈40-290 (0,05-0,39 W) en la escena 6.
- Rótulo de la escena (tira de papel con una palabra o frase) en el tercio inferior, debajo o al costado del objeto: "MODEM & CABLE" y=0,77-0,91 H; "BILLING" 0,63-0,86 H a la derecha del monitor; "Rp5.000/JAM" 0,80-0,87 H; leyenda final 0,82-0,94 H. "JAKARTA, 2004" es la excepción, arriba y centrada (0,11-0,17 H).
- Sello rojo en una esquina libre del tercio derecho: PETAKKAN x 0,68-0,91 W, y 0,54-0,72 H; KONEKSI x 0,46-0,64 W, y 0,57-0,69 H; MENGHILANG x 0,66-0,84 W, y 0,17-0,25 H.
- Capas (de atrás hacia adelante): papel de fondo (a veces dos papeles, como cuaderno abierto) → papeles intermedios (diario, mapa de rutas, papel negro, carpeta) → objeto principal recortado → papeles chicos y cinta → sellos → hilo y chinches → marca de agua. Evidencia: el segundo recibo pasa por debajo del logo (`zoom/recibo2.png`); el sello KONEKSI queda encima del módem (`zoom/koneksi.png`); el hilo pasa por encima del recibo y la tarjeta (`zoom/tarjeta_morph.png`).
- Escala: el objeto principal ocupa 0,45-0,60 W; los rótulos 0,18-0,35 W; las chinches miden ≈13 px de diámetro (0,031 H; área 110-130 px, `pins.py`).
- Cámara: empuje lento continuo en las pausas. Escena 1: el ancho del mapa pasa de 369 a 414 px entre 2,0 y 9,0 s (+12% en 7 s, ≈1,7% por segundo, lineal: +3 a +4 px cada 0,5 s en `bbox2.py`); centrado (desplazamiento ≈2 px). Escena 3b: el monitor pasa de 321 a 333 px de alto entre n683 y n719 (+3,7% en 1,2 s). Escena 2 (15-18 s): leve alejamiento y subida, ≈-5% y 16 px (`camara.py c0031->c0037`, aproximado). Escena 5: ≈+9% entre 35 y 39,5 s (`camara.py c0071->c0080`, aproximado). Escena 6: casi fija (0,99).

## 6. Texturas y tratamiento de imagen

Con ampliación en `zoom/textura_mapa.png`, `zoom/textura_fondo.png`, `zoom/monitor_borde.png`, `zoom/texturas.png`, `zoom/billing.png`, `zoom/anonim.png`, `zoom/cabina.png`.

- Papel de fondo: foto de papel real envejecido con texto de diario o de máquina muy desvaído (contraste bajo, desenfocado), manchas suaves y pliegues; no hay ruido sintético. En los cuadros duplicados el cambio medio es 0,03 a 0,10 (cambios.csv filas 7, 13, 17...), o sea que no hay grano animado encima. La desviación en un parche plano es ≈1 nivel (`color.py`: fondo_bajo sd 0,9), suavizada por la compresión.
- Mapa: relleno gris con una trama de rombos/cuadros tipo semitono en la mitad este, zonas más oscuras (#605b53) como sombreado, calles en líneas negras de 1-3 px, contorno negro grueso de ≈9 px (0,022 H) con una sombra suave de ≈4-5 px por debajo (perfil vertical en x=330: valores 42-33 en y 385-394, luego 52, 93, 124, 156) (`textura_mapa.png`).
- Recortes: el monitor lleva borde blanco de "sticker" de ≈7 px (0,017 H; perfil en y=200 de n680: 162-210 durante 7 px) que sigue el contorno; las cabinas llevan borde ocre #bba279 de ≈8-12 px (`zoom/cabina.png`); el módem lleva contorno negro #221f1d y una sombra negra desplazada abajo a la izquierda (`texturas.png`, "modem borde/sombra"). Las tiras de papel tienen bordes rasgados irregulares (abajo en "ANONIM" y "BILLING") o perforaciones de anillado (notas de la escena 5, recibo de impresora de puntos).
- Cinta: rectángulos translúcidos color #c5b38e con bordes dentados en los extremos, y cinta ocre opaca #b08b4c (`texturas.png`, "recibo+cinta").
- Sellos: tinta roja desvaída con huecos y bordes irregulares, doble marco rectangular (`sello_petakkan.png`, `koneksi.png`); se ven como si multiplicaran sobre el papel (la textura del diario se ve a través).
- Chinches: esfera roja #b93b2c con brillo claro arriba a la izquierda, aguja gris y sombra difusa hacia abajo a la derecha de ≈6-8 px (`pins_llegada.png`). Chinche dorada en la escena 3b y chinches de cabeza chica marrón en la 6.
- Hilo: línea roja de 2-3 px con algo de variación de grosor, sombra muy leve; recto en las escenas 1 y 6, curvo con rulos en la 5.
- Blanco y negro frente a color: todas las fotos de objetos están desaturadas (saturación < 15 en las máscaras de módem, monitor, cabinas y mapa: `mask.py`), con un viraje leve cálido o frío según el objeto (tarjeta #bababa neutra, módem #c6c2bd apenas cálido). El color va solo en papel (sepia), ocre y rojo.
- Sin viñeta medible ni aberración cromática; el cuadro es nítido salvo el fondo, que tiene poca profundidad de campo simulada (texto del fondo borroso, `textura_fondo.png`).

## 7. Inventario de movimientos

"24 fps" = movimiento cambia en 4 de cada 5 cuadros (continuo). "En dos" = 12 poses por segundo, patrón 2,3,2,3 en `cadencia.py`.

| Elemento | Tipo | Tiempo y duración | Distancia / ángulo | Curva | Cadencia | Evidencia |
|---|---|---|---|---|---|---|
| Mapa (escena 1) | Deslizamiento desde la derecha | n4-n49, 45 cuadros [36] | borde izquierdo 494 → 152 px (342 px = 0,46 W; empieza fuera de cuadro) | Avance normalizado en los cuadros 6, 11, 17, 23, 29, 35, 40, 45: 0,21 0,37 0,53 0,68 0,81 0,88 0,94 0,99. Muy cerca de easeOutSine (0,21 0,37 0,56 0,71 0,85 0,94 0,98) | 24 fps (duplicados n7, 13, 17, 22, 28...) | `bbox.py` sobre r00 |
| Tira "JAKARTA, 2004" | Caída desde arriba | n31-n50, 19 cuadros [15] | ≈70 px (0,17 H) hacia abajo | Lineal, ≈4,3 px por cuadro, parada seca sin rebote | 24 fps | `track.py` r00 n30-n60 |
| Chinches (≈18) | Aparición con crecimiento | cada una 2-3 cuadros; la serie 2,13-3,9 s (n64-n117) | escala 0 → 1 en su lugar | Pop sin rebote visible | 24 fps; ritmo de aparición que se acelera: 1 a 2,2 s, 5 a 2,8, 8 a 2,93, 13 a 3,13, 15 a 3,33, 17-18 a 3,7 | `pins.py`, `zoom/pins_llegada.png` |
| Recorte de diario (escena 1) | Deslizamiento desde detrás del mapa hacia la derecha | 2,27-2,8 s, ≈16 cuadros | ≈80 px | suave | 24 fps | `r02/_hojas/h00.png` |
| Sello "PETAKKAN" | Fundido de opacidad en el lugar | n100-n110, 10 cuadros [8] | sin movimiento (caja fija desde n110: x 500-647, y 224-296) | opacidad 0 → 1 casi lineal | 24 fps | `track.py` r03, `zoom/sello_petakkan.png` |
| Hilos rojos (escena 1) | Trazado de líneas rectas desde un nudo central hacia otras chinches, varias a la vez | 5,6-7,0 s (n168-n204), cada hilo ≈6-10 cuadros | 50-200 px cada uno | lineal | no determinada (el rojo cambia en 4 de cada 5 cuadros, pero el empuje de cámara también mueve los bordes de las chinches) | `zoom/hilos2.png`, conteo de píxeles rojos 890 → 1420 |
| Cámara escena 1 | Empuje (zoom) | 2,0-9,6 s | +12% | lineal | 24 fps | sección 5 |
| Segundo recibo | Deslizamiento desde abajo | n324-n360, 36 cuadros [29] | borde superior 402 → 243 (159 px = 0,38 H) | Avance 0,20 0,30 0,49 0,65 0,81 0,89 0,98 en los cuadros 4, 8, 12, 18, 22, 28, 34: easeOutSine | 24 fps | `track.py` r10 |
| Módem | Deslizamiento diagonal desde abajo a la izquierda | n371-n416, 45 cuadros (≈18 poses) | ≈190 px hacia arriba y a la derecha (≈40°) | lineal (≈15 px por pose) y parada seca | En dos | `cadencia.py 365-420`, `track.py` r12 |
| Cable negro | Deslizamiento diagonal desde arriba a la derecha | n378-n416 | ≈280 px a la izquierda y ≈150 px abajo | lineal con frenado en las últimas 3 poses (8, 7, 4 px) | En dos; el cable además cambia de forma | `track.py` r12 |
| Cámara escena 2 | Deriva lenta hacia arriba | desde n431, ≈1-2 px por cuadro | | lineal | 24 fps (la cámara va en "unos" mientras las entradas iban en dos) | `track.py` r12 n431-n440 |
| Tira y texto "MODEM & CABLE" | Escritura letra por letra; la tira se alarga hacia la derecha con el texto | n437-n468, 13 caracteres en 31 cuadros (≈2,4 cuadros por carácter, ≈12 caracteres por segundo) | | escalonado | En dos | `zoom/tipeo.png` |
| Hilo rojo sobre el módem | Trazado desde el módem hacia el cable, con oscilación | n446-n460 | ≈250 px | lineal | no medida | `r12/_hojas/h02.png`, `r15/_hojas/h00.png` |
| Sello "KONEKSI" | Entra desde arriba a la izquierda y se desliza en diagonal hasta su lugar, girando | n518-n528, 10 cuadros [8] | ≈150 px abajo a la derecha (aprox.); ángulo final +8° | rápido, parada seca | 24 fps (aprox.) | `zoom/koneksi.png` |
| Monitor | Deslizamiento desde la izquierda con giro en profundidad (pasa de frontal a tres cuartos y se acomoda) | n580-n610, 30 cuadros [24] | borde derecho 21 → 452 (431 px = 0,59 W) | ≈24 px por cuadro los primeros 15 cuadros, luego frena: easeOutSine aproximado | 24 fps (1,1,1,2) | `track.py` r18/r20, `zoom/monitor_entra.png`, `cadencia.py 575-610` |
| Recibo "INTERNET CAFE" | Deslizamiento desde la derecha | n625-n655 | ≈150 px | ease-out | 24 fps | `cadencia.py 625-655`, `r21/_hojas/h01.png` |
| Tira "BILLING" | Sube desde abajo con leve giro | n661-n672, 11 cuadros [9] | ≈100 px | ease-out | 24 fps | `cadencia.py 655-680`, `r21/_hojas/h01.png` |
| Billete | Deslizamiento desde la izquierda durante el fundido | n795-n808, 13 cuadros [10] | borde derecho 81 → 336 (255 px = 0,35 W) | ≈27-33 px por cuadro y frenado en los últimos 3 cuadros | 24 fps | `track.py` r24 |
| Tarjeta de tarifas | Diagonal desde arriba a la derecha | n810-n834, 24 cuadros [19] | centro (689,23) → (555,149): ≈184 px a ≈-43° | casi lineal, parada seca | 24 fps | `track.py` r27 |
| Hilo entre billete y tarjeta | Entra desde el borde derecho, avanza ondulando hasta el billete y después sube a la tarjeta | n893-n942, 29,77-31,4 s | ≈300 px | lineal | En dos: saltos en n896, 900, 902, 905, 907, 909, 913, 916, 920, 923... (pasos de 2 a 4 cuadros) sobre un fondo que cambia poco en cada cuadro | cambios.csv filas 895-945, `r27/_hojas/h02.png`, `r30/_hojas` |
| Notas de la escena 5 | Entran desde tres bordes (arriba a la izquierda, arriba a la derecha, abajo a la izquierda) con rotación | 35,1-35,6 s, ≈6-10 cuadros cada una | 60-120 px | ease-out | mixta | `r33/_hojas/h02.png`, `cadencia.py 1050-1078` |
| Tira "ANONIM" | Desde el borde derecho hacia la izquierda | n1070-n1077, 7 cuadros [6] | ≈120 px (aprox.) | parada seca | 24 fps | `r33/_hojas/h02.png` |
| Hilo curvo (escena 5) | Trazado de curvas con rulos que crecen desde varias chinches a la vez | 37,0-38,0 s (n1110-n1140, 30 cuadros) | recorre casi todo el cuadro | lineal | no determinada (el cambio total sigue el patrón de 24 fps de la cámara: cambios.csv 1105-1145) | `r36/_hojas/h01.png`, `h02.png` |
| Cabinas | Deslizamiento desde la izquierda durante el fundido | n1235-n1250, 15 cuadros | ≈150 px | ease-out | primero mixto, luego en dos (2,3,2,3) | `cadencia.py 1232-1265` |
| Silla | Entra desde la derecha/abajo y se coloca delante de la cabina | n1271-n1293 (≈0,7 s) | ≈80 px | parada seca | En dos (3,2,3,2) | `cadencia.py 1268-1300`, `zoom/silla.png` |
| Leyenda final | Aparece girada abajo a la derecha y se coloca | n1305-n1312 | ≈30 px y ≈5° | parada seca | En dos | `cadencia.py 1298-1322`, `zoom/leyenda_entra.png` |
| Sello "MENGHILANG" | Caída desde arriba | n1322-n1335, 13 cuadros (6 poses) | centro y 12 → 98 (≈90 px = 0,22 H) | se acelera (pasos 13, 23, 16, 30, 4 px), aterriza seco sin rebote | En dos (3,2,3) | `track.py` r43 |
| Cable de red gris y cable rojo | Entran desde abajo a la derecha | 45,73-46,1 s (n1372-n1383) | ≈120 px | ease-out | En dos (3,2,3,2) | `cadencia.py 1362-1390`, `zoom/ethernet.png` |
| Hilo en zigzag (escena 6) | Trazado de segmentos rectos de chinche a chinche, hasta cerrar un polígono | 46,1-47,2 s (n1383-n1416) | 4-6 segmentos de 100-300 px | lineal | En dos: saltos en n1385, 1387, 1390, 1392, 1395, 1397, 1400, 1402, 1405, 1407, 1410, 1412, 1415 (2,3,2,3) | cambios.csv 1385-1415, `r46/_hojas/h00.png`, `h01.png` |
| Segundo cable gris (final) | Aparece un tramo en el centro y crece hasta formar otro cable | 47,4-47,8 s (n1422-n1436) | ≈150 px | | cambios chicos (0,3-0,6) cada 2-3 cuadros | `r46/_hojas/h01.png` |
| Texto de recibos, tarjeta, sello LUNAS | Cambio de contenido entre cuadros (las letras y números se transforman, "LUNAS" se duplica en "LUNASUNAS") | 31,1-31,5 s y otros | | | | `zoom/tarjeta_morph.png` |

Cadencia por elemento: continua a 24 fps para cámara, fundidos, mapa, monitor, recibos, billete y tarjeta; en dos (12 poses por segundo) para módem, cable, escritura, silla, leyenda, sello final, cable de red y los hilos de las escenas 4 y 6. Los hilos de las escenas 1, 2 y 5 quedan sin determinar. El mismo plano mezcla las dos.

## 8. Transiciones entre escenas

Alfa estimado con `fundido.py` (la imagen como mezcla de primer y último cuadro, error medio entre paréntesis).

| Transición | Tipo | Duración | Cómo se hace cuadro por cuadro |
|---|---|---|---|
| Portada → escena 1 (0,100) | Corte seco más un cuadro intruso | 1 cuadro | n0-n2 portada; n3 composición final de la escena 1 (cambio 86%); n4 el mapa ya entra desde la derecha. |
| T1 (9,57-10,77) | Fundido encadenado | n287-n323, 36 cuadros (1,2 s) | Alfa lineal: 0,012 0,072 0,158 0,262 0,372 0,467 0,555 0,650 0,737 0,842 0,934 0,98 1,0 cada 3 cuadros (≈0,028 por cuadro). Residuo bajo (≤8), o sea mezcla pura sin movimiento. Es la referencia. |
| T2 (18,0-19,3) | Fundido encadenado | n540-n578, 38 cuadros (1,27 s) | Alfa lineal ≈0,026 por cuadro (0,028 a n542, 0,49 a n556, 0,85 a n570, 0,99 a n576). Residuo más alto (≤23) porque la cámara sigue moviéndose debajo. El papel negro rectangular de la escena 3 aparece primero (se ve oscuro desde n552). |
| C (22,667 / 22,767) | Corte seco en dos pasos | 1 cuadro cada uno | n680: cambia el fondo (papel negro grande, marca roja #dd4a2d) con monitor y recibo casi en el mismo lugar; n683: cambia la foto del monitor (más frontal, borde izquierdo de x 174 a 205) y la marca roja baja a #be886e en un cuadro. cambios.csv: 20,64 en n680 y 7,34 en n683 (los vecinos, 0,01 a 0,88). |
| T3 (25,4-26,8) | Fundido encadenado con entrada | n763-n805, ≈42 cuadros (1,4 s) | Alfa casi lineal 0,007 → 0,94 hasta n802 y salto a 1,0 en n805; mientras tanto el billete entra desde la izquierda (n795-n808). |
| T4 (33,0-34,3) | Fundido encadenado | n990-n1029, ≈39 cuadros (1,3 s) | Alfa lineal ≈0,021 por cuadro hasta n1017 (0,615), luego salta (0,787 en n1020, 0,954 en n1023): el salto coincide con elementos que se mueven en la escena entrante, no es una curva. |
| T5 (40,2-41,5) | Fundido encadenado con entrada | n1205-n1245, ≈40 cuadros (1,33 s) | Alfa ≈0,018 por cuadro hasta n1232 (0,53), salto a 0,72 en n1235 cuando entra la foto de cabinas desde la izquierda. |
| Final (49,03) | Sin transición | — | Desde n1437 los cuadros cambian menos de 1,3 (cambios.csv 1437-1470); el video termina en la pausa, sin fundido a negro. |

Receta común: fundido de opacidad lineal de 36 a 42 cuadros entre dos escenas completas, sin desenfoque ni cambio de escala propio (la escala sigue la cámara de cada escena).

## 9. Ritmo general

- 49 s con 7 escenas: 9,5 + 7,2 + 3,4 + 2,6 + 6,2 + 5,9 + 7,5 s, más cinco fundidos de 1,2-1,4 s (un 13% del total en fundidos).
- Patrón de cada escena: entrada del objeto en los primeros 0,5-1,5 s; rótulos y sellos en los 2-3 s siguientes, separados 0,3-1 s; hilo rojo en el tercio final; pausa de 1-3 s con empuje de cámara. Medición: en cambios.csv hay tramos con cambio medio de 0,4-0,6 y menos de 0,3% de píxeles por encima del umbral en 3,0-9,4 s, 24,5-25,4 s, 37-40 s y 47,8-49 s. No están quietos: ahí siguen el empuje de cámara y el trazado de hilos finos (5,6-7,0 s y 37,0-38,0 s), que mueven pocos píxeles.
- Picos de actividad: 0,1-1,7 s (cambio medio ≈10, 19% de píxeles), 13,0-13,9 s (módem y cable, ≈21), 19,5-20,0 s (monitor, ≈10), 26,5-27,5 s (billete y tarjeta, ≈9,5), 41-41,5 s (cabinas, ≈7).
- Sensación: tranquila, de archivo; las entradas son rápidas (0,3-1,5 s) y las pausas largas. Los cambios no siguen un pulso regular: las entradas están separadas por intervalos de 0,3 a 6 s.

## 10. Recetas para recrearlo en código

Qué se hace procedural y qué necesita imagen:

| Elemento | Procedural | Necesita imagen recortada |
|---|---|---|
| Papel de fondo | Base de color #ccb89e a #d4c9b8 con ruido de baja frecuencia (SVG feTurbulence, baseFrequency ≈0,004-0,01, 2-3 octavas, opacidad 6-10%) y manchas radiales suaves; texto de diario falso en Courier Prime 9-11 px, opacidad 15-25%, desenfoque 0,6-1 px | Una foto de papel real mejora mucho; conviene una textura propia de papel envejecido (escaneo) |
| Objetos (mapa, monitor, módem, cabinas, billete) | No | Sí: PNG con transparencia, desaturados (filtro grayscale 0,9-1, contraste 1,05-1,15, sepia 0,05-0,1). El mapa de una provincia se puede hacer en SVG: relleno #a6a095, trama de rombos (patrón SVG de 6-8 px, líneas #605b53 a 30-40%), calles #261f1a 1-2 px |
| Borde de recorte "sticker" | Sí: duplicar el contorno con feMorphology dilate 7 px (0,017 H) en #dddad5 o, para el estilo mapa, 9 px en #261f1a | — |
| Sombra | Sí: drop-shadow 0 3-5 px, desenfoque 4-6 px, rgba(30,20,10,0,35-0,45); para chinches 3 px a la derecha y 4 abajo, desenfoque 3 px | — |
| Tiras de papel | Sí: rectángulo #e0d6c1/#cdc5b6/#d4cec9 con un borde rasgado (polígono con 20-40 vértices y ruido de ±2-4 px en uno o dos lados), rotación entre -5° y +5° | — |
| Cinta | Sí: rectángulo #c5b38e a 55-70% de opacidad con extremos dentados (zigzag 3-4 px), rotado ±10-30°; cinta ocre #b08b4c opaca | — |
| Sello de goma | Sí: texto en Oswald 700 o Bebas Neue en #98463d-#b55c51, doble marco (2 rectángulos de trazo 2-3 px, separados 3 px), mix-blend-mode multiply, opacidad 0,85 y una máscara de ruido (feTurbulence alta frecuencia ≈0,8, umbral) para huecos de tinta; rotación +6° a +11° | — |
| Chinche | Sí: círculo de 13 px (0,031 H) con degradado radial #d9614f → #b93b2c → #8e2a1e, brillo blanco 3 px arriba a la izquierda, aguja gris 1 px de 4-5 px y sombra | — |
| Hilo rojo | Sí: path SVG de 2-3 px en #9c4337-#c51c26, stroke-dashoffset para el trazado; rectas en mapas, curvas Catmull-Rom con rulos en la escena tipo tablero | — |
| Texto de máquina | Sí: Courier Prime o Special Elite #443c2d; un leve desenfoque 0,3 px y variación de opacidad por letra 0,8-1 | — |

Movimiento (todo a 30 fps de composición, con el aspecto de 24 o 12 poses por segundo):

- Cadencia 24 fps dentro de 30: calcular el cuadro "visible" como `f24 = Math.floor(frame * 24 / 30)` y animar con `f24 / 24` segundos. Eso repite un cuadro de cada cinco, como el original.
- Cadencia en dos: `f12 = Math.floor(frame * 12 / 30)`, animar con `f12 / 12`; da poses de 2 y 3 cuadros alternadas. Usarla para entradas "de recorte" secundarias (objetos que se deslizan como animación de mesa, silla, sello final, cable).
- Entrada del objeto principal: translateX desde fuera de cuadro (≈0,46-0,59 W) hasta su lugar en 30-45 cuadros con easeOutSine, `p = sin(t*π/2)`, a 24 fps. Para el monitor, agregar un giro en Y de ≈15-20° a 0° (aproximado: el original cambia de toma, ver 11).
- Rótulo que cae (JAKARTA): translateY de -70 px a 0 en 19 cuadros, lineal, sin rebote.
- Recibo que sube: translateY de +160 px (0,38 H) a 0 en 36 cuadros, easeOutSine.
- Chinches: escala 0 → 1 en 3 cuadros cada una, sin rebote; arrancarlas con intervalos que se acortan de ≈6 cuadros a ≈2 cuadros (18 chinches en 53 cuadros).
- Sello por fundido: opacidad 0 → 1 en 10 cuadros, lineal, sin escala. Sello que cae: translateY -90 px → 0 en 13 cuadros, en dos, ease-in (pasos crecientes) y parada seca. Sello que se desliza: 150 px en 10 cuadros con rotación final +8°.
- Escritura: un carácter cada 2-3 cuadros (≈12 caracteres por segundo) en cadencia en dos; la tira de papel crece en ancho con el texto (clip-path o ancho animado).
- Hilos: stroke-dashoffset lineal, 6-10 cuadros por segmento, varios segmentos en paralelo con 2-4 cuadros de desfase; para las escenas 4 y 6, en cadencia en dos (el trazo avanza a saltos de 2 y 3 cuadros). El hilo curvo de la escena 5 se completa en ≈30 cuadros.
- Cámara: scale lineal 1 → 1,12 en 7 s (≈+1,7% por segundo) durante las pausas; transform-origin en el centro del objeto principal.
- Transición: fundido encadenado lineal de 36-42 cuadros (opacidad de la escena entrante 0 → 1, la saliente 1 → 0, o la entrante encima con opacidad lineal). El objeto principal de la escena siguiente puede empezar a entrar en la mitad del fundido (billete, cabinas).
- Corte seco opcional entre dos tomas de la misma composición (como 22,67 s): cambiar el papel de fondo en un cuadro y el objeto tres cuadros después.
- Texto: escribir todos los textos con fuentes reales para que no cambien entre cuadros (el original los transforma).

Parámetros de color para un tema: fondo #ccb89e, papel claro #e0d6c1, tinta #443c2d, contorno #261f1a, gris objeto #a6a095, rojo chinche #b93b2c, rojo sello #a55142, rojo hilo #9c4337, ocre #b08b4c, cinta #c5b38e, negro papel #302e2a.

## 11. Lo que no pude determinar

- El origen del material. Varias señales indican que no es una composición de capas planas: el texto de recibos, tarjeta, credencial y sellos cambia de un cuadro a otro (31,1-31,5 s, "LUNAS" que se duplica, números de la tarjeta que pasan de 1500 a 500; textos sin sentido como "Renovrnelflackarderj"), el cable y el monitor cambian de forma mientras se mueven, y hay un cuadro de la escena final al comienzo (n3). Hipótesis, no comprobada: clips generados de imagen a video y unidos con fundidos. Por eso la "rotación en profundidad" del monitor puede ser un cambio de toma y no un giro 3D.
- La familia exacta de cada tipografía (solo candidatas por parecido) y la altura del texto de "JAKARTA, 2004" (la medición dio cajas contaminadas: solo vale la tira, 153×26 px).
- Las alturas de letra de los sellos: medí la caja con el marco y la corregí por el ángulo; las letras solas son estimaciones.
- La escala de cámara de las escenas 3 y 4: `camara.py` dio resultados no confiables (c0045→c0050 cruza el corte de 22,67 s; c0055→c0065 tuvo una correlación de 0,049). Uso en su lugar el alto del monitor (+3,7% en 1,2 s) y no doy número para la escena 4.
- La trayectoria exacta del sello "KONEKSI" y de "ANONIM" (las máscaras se mezclan con el módem, la credencial y el papel; doy valores aproximados vistos en `zoom/koneksi.png` y `r33/_hojas/h02.png`).
- El audio: la consigna decía "sin audio", pero el archivo tiene una pista AAC con señal (volumedetect: media -22,4 dB, pico -1,3 dB). No la analicé.
- La cadencia de los hilos de las escenas 1, 2 y 5: el empuje de cámara cambia los bordes rojos en cada cuadro de 24 fps (`cad_rojo.py 166 206`) y tapa si el trazo va en uno o en dos.
- Si hay una curva de ease en las paradas "secas" de 24 fps (con 1-3 poses de frenado no se puede distinguir un ease-out corto de una parada lineal).
- El ángulo de "BILLING" (-4°) es aproximado: el cálculo por componentes principales incluye parte de la tira.
