# Informe v3: video de referencia "explicador histórico con grabados" (714x408, 30 fps, 50,37 s, 1511 cuadros)

Carpeta base B = `scratchpad/ref/v3`. Ráfagas propias en `B/rafagas/` (cada `rNN/` tiene los cuadros a tamaño completo y `rNN_mont.png` el montaje con el tiempo escrito). Scripts en `scratchpad/scripts_v3/` (`rafaga.py`, `reg2.py`/`reg3.py` = registro de cámara por correlación de fase con escala, `lum.py`, `medir_cajas.py`, `ajuste.py`). Coordenadas en píxeles del original (714x408) y como fracción de ancho (W) o alto (H).

## 1. Resumen en 5 líneas

1. Fragmento de un video explicativo de historia (tema: el magnetismo animal de Mesmer en el siglo XVIII), hecho casi entero con grabados y pinturas de época escaneados, más un plano breve de una entrevistada por cámara web.
2. Estética "documental editorial": imágenes de archivo sin marco, movimientos de cámara lentos (zoom hacia afuera, paneos y bajadas), rótulos cortos en serif negrita y anotaciones a mano (círculos, flechas) en blanco o rojo.
3. El color se usa como resaltador: grabados en blanco y negro con una figura teñida de amarillo o violeta, cajas de texto amarillas o gris muy oscuro, y "foco" oscureciendo todo menos el objeto del que se habla.
4. Todo lo animado se mueve a ~12 poses por segundo dentro de un contenedor de 30 fps (patrón 3,2,3,2 cuadros), lo que le da un aire artesanal de stop motion, aunque las curvas son suaves.
5. Sensación: pausada, clara, didáctica; cada plano dice una sola cosa y la señala; tramos largos casi quietos (1,5 a 4 s, con un acercamiento lento de ~0,7% por segundo que apenas se nota) entre gestos breves de 0,5 a 1,8 s.

## 2. Guion (escena por escena)

Cortes duros detectados en `B/tiempos/cambios.csv` (un solo cuadro con más de 80% de píxeles cambiando) en 2,97, 5,53, 9,07, 11,37, 23,10, 26,37, 29,27, 34,30, 36,97, 39,87, 42,97 y 45,97 s. Ninguna transición tiene fundido ni cuadro negro.

| # | Tiempo (s) | Cuadros | Contenido | Qué pasa |
|---|---|---|---|---|
| 1 | 0,00–2,97 | 89 | Grabado coloreado a mano de una sesión alrededor de una tina, con su leyenda impresa abajo (c0001, c0004) | Zoom hacia afuera 1,26x a 1,00x de 0,00 a 1,41 s, desde un punto arriba a la derecha (centro de vista en (427,161) a (357,204)). Hold hasta el corte. `r00_mont.png`, registro en `scripts_v3/regs/escena1_zoom.txt` |
| 2 | 2,97–5,53 | 77 | Otro grabado coloreado, plano cerrado de un magnetizador con pacientes (c0008) | Solo acercamiento lento centrado: +1,75% de escala entre 3,0 y 5,5 s (`par.py`), sin otro gráfico |
| 3 | 5,53–9,07 | 106 | Grabado en blanco y negro: mujer desmayada en un sillón. Su vestido se tiñe de amarillo, el saco de un hombre a la derecha ya está violeta (c0016) | Corte a imagen ya en movimiento: desliza 60 px a la izquierda (5,53–7,08). Caja amarilla "Marie Antoinette" se barre de izquierda a derecha 5,53–6,13 y el amarillo del vestido se "pinta" 5,63–6,13. Hold desde 7,1. `r02b_mont.png` |
| 4 | 9,07–11,37 | 69 | Video de una entrevistada en su casa (cámara web, plano medio) (c0020) | Imagen en vivo, sin gráficos salvo la marca de agua |
| 5 | 11,37–15,64 | 128 | Pintura al óleo de una sesión de grupo, primer plano de Mesmer (es un recorte a ~2,4x de la pintura entera que se ve en la escena 7) | Rótulo blanco "Mesmer" sube desde una máscara 11,37–11,53. Tres óvalos blancos a mano se dibujan alrededor de su cabeza 11,43–11,93. Hold. `r03_mont.png`, `r03b_mont.png` |
| 6 | 15,64–19,65 | 120 | Misma pintura | Zoom hacia afuera 1,318x a 1,00x relativo (15,64–17,07) con paneo a la izquierda (centro (620,170) a (357,204)). "Mesmer" se hunde y desaparece 16,0–16,18, los óvalos se quitan de golpe en 16,28. Flecha blanca fina se dibuja 16,53–16,83 y el rótulo "trained disciple" sube 16,93–17,13. Hold. `r04_mont.png`, `r04b`, `r04c` |
| 7 | 19,65–23,10 | 104 | Misma pintura, ahora entera | Segundo zoom hacia afuera 1,824x a 1,00x (19,65–21,47), centro (428,108) a (357,204). "trained disciple" y su flecha salen ~20,45–20,75. Caja gris oscura con "group seances" aparece 20,93–21,50 en el centro exacto del cuadro. Hold. `r08_mont.png`, `r05b_mont.png` |
| 8 | 23,10–26,37 | 98 | Grabado en blanco y negro de la tina ("baquet") con figuras; a la izquierda, a media altura, una tira blanca con la leyenda de época "Le Baquet de Mesmer." (c0048, c0049) | Bajada de cámara: la imagen sube 168 px (23,36–24,61). A la vez un resaltador amarillo barre la leyenda de izquierda a derecha (23,53–24,60). Después todo se oscurece salvo la tina recortada (24,50–25,25). Al final, la imagen empieza a bajar (25,93–26,27, 12 px) y corta. `r06_mont.png`, `r07_mont.png`, `comp_atenuado.png`, `ratio_atenuado.png` |
| 9 | 26,37–29,27 | 87 | Grabado gris de una mesa larga rodeada de gente; a la izquierda (x 0–111) otra imagen oscurecida (c0057) | Entra desplazada 6 px y se asienta (26,37–26,60), continuando el movimiento del final de la escena 8. Fundido a oscuro del fondo dejando claras las figuras y la mesa (26,40–27,10). Hold. `ratio_mesa.png` |
| 10 | 29,27–34,30 | 151 | Grabado sepia: un hombre sentado de espaldas junto a una tina, damas alrededor (c0065) | Oscurecimiento del fondo salvo tina y hombre (29,30–30,10). Rótulo blanco entre comillas "“magnetized water”" sube 31,20–31,35 (con un leve asentamiento hasta 31,77). Hold. `r09_mont.png`, `r10_mont.png`, `ratios2.png` |
| 11 | 34,30–36,97 | 80 | Lámina técnica sobre papel blanco: botella de Leyden sostenida por una mano, "Fig. 6", "Fig. 7" (c0071) | La lámina sube 36 px (34,38–35,16). Flecha roja curva se dibuja de derecha a izquierda hacia la botella 34,32–34,68 (punta en 34,55). Hold. `r11_mont.png` |
| 12 | 36,97–39,87 | 87 | Cromolitografía a color: grupo alrededor de una mesa con varillas. Tira horizontal de copias: panel central claro (x 149–559) y vecinos oscurecidos a los costados, separados por calles oscuras de ~11–13 px (c0077) | La tira desliza 30 px a la izquierda (37,11–37,67). Elipse blanca a mano se dibuja alrededor de las manos y varillas 37,13–37,55. Hold. `r13_mont.png`, `lados_37.png` |
| 13 | 39,87–42,97 | 93 | Misma cromolitografía, plano más cerrado y a pantalla completa (c0081) | Leve oscurecimiento general (39,90–40,70). Hold. `r12_mont.png` |
| 14 | 42,97–45,97 | 90 | Díptico: dos grabados en blanco y negro lado a lado, costura vertical en x≈353 (0,494 W) (c0089) | Ambos suben 39 px (43,08–43,80). Dos círculos rojos a mano, primero el izquierdo (43,13–43,50) y después el derecho (43,53–43,87). Hold. `r15_mont.png` |
| 15 | 45,97–50,37 | 132 | Pintura al óleo: a la izquierda un panel oscurecido (mujer con velo), a la derecha panel claro con hombres que se tocan la frente con varillas (c0095) | La tira desliza 45 px a la derecha (46,08–46,80). Flecha blanca recta con punta se dibuja de izquierda a derecha cruzando al panel claro 46,03–46,40. Hold de 3,6 s hasta el final (sin cierre ni créditos). `r14b_mont.png` |

Los tramos que en la tabla figuran como "hold" no están quietos: casi todos tienen un acercamiento lento y centrado (el centro de la vista no se corre: (357,204) ±1 px) medido entre el primer y el último cuadro de cada tramo con `scripts_v3/par.py`:

| Tramo (s) | Cambio de escala | Por segundo |
|---|---|---|
| 1,45–2,93 (escena 1, después del zoom hacia afuera) | +1,0% (empieza ~1,75) | ~0,7% |
| 3,00–5,50 (escena 2) | +1,75% (3,6 s: +0,5; 4,25 s: +1,0; 4,9 s: +1,25: lineal) | 0,7% |
| 7,15–9,03 (escena 3) | +1,0% | 0,5% |
| 11,95–15,45 (escena 5) | +2,5% | 0,7% |
| 17,45–19,60 (escena 6) | +1,25% | 0,6% |
| 21,55–23,05 (escena 7) | −2,0% (sigue alejándose) | −1,3% |
| 25,30–25,90 (escena 8) | +0,25% | 0,4% |
| 27,15–29,20 (escena 9) | +1,5% | 0,7% |
| 30,15–34,25 (escena 10) | +2,75% | 0,7% |
| 35,15–36,90 (escena 11) | +1,0% | 0,6% |
| 37,75–39,83 (escena 12, la tira) | 0 (quieta de verdad) | 0 |
| 40,75–42,93 (escena 13) | +1,5% | 0,7% |
| 43,85–45,93 (escena 14) | +1,5% | 0,7% |
| 46,80–50,30 (escena 15) | +2,5% | 0,7% |

Este acercamiento también avanza a 12 poses por segundo (en cambios.csv aparece como cambios pequeños, `cambio_medio` 0,3–1,1, cada 2 o 3 cuadros). Los saltos de ~1,1–1,5 cada 60 cuadros exactos (2,00, 4,00, 6,00... s) son cuadros clave de la compresión, no parte del diseño.

Marca de agua (todo el video): logotipo de la cadena en serif negrita cursiva, arriba a la derecha (x≈640–705, y≈14–45: 0,90–0,99 W, 0,03–0,11 H), gris claro semitransparente. No se reutiliza: solo se anota que hay una firma fija en esa esquina.

## 3. Paleta (medida con Pillow sobre cuadros a tamaño completo)

Las imágenes de archivo aportan la mayor parte del color; los gráficos agregados usan muy pocos tonos. El video está comprimido con submuestreo de croma: los bordes de color duros se ven corridos y los hex son aproximados (±6).

| Color | Hex | Papel | Evidencia |
|---|---|---|---|
| Amarillo de caja y tinte | #EEEA5C (238,234,92); el vestido teñido da #EDE551 | Caja de "Marie Antoinette" y figura coloreada en el grabado | c0016 (7,5 s), caja x 254–457 y 134–159; vestido x 330–560 |
| Amarillo resaltador | #F9EF08 (249,239,8) | Barrido de resaltador sobre la leyenda "Le Baquet de Mesmer." (más saturado que el anterior) | `r06b/f_001.png` (24,5 s), x 76–263 y 187–221 |
| Violeta de tinte | #A584A5 (165,132,165) | Saco de una figura secundaria teñido en el grabado | c0016, x 550–714 y 60–250 |
| Texto sobre amarillo | trazos #2C2100 a #453B08 (negro sobre amarillo, con antialias) | Texto de la caja amarilla | c0016 |
| Gris oscuro de caja y fondo | #2A2726 (42,39,38); calles de la tira #292629 (41,38,42) | Caja de "group seances", fondo/calles entre paneles y velo que oscurece los paneles vecinos | c0045 (22,0 s) x 270–442; c0077 (38,0 s) x 139–147 y 562–572 |
| Blanco de texto | #FCFCFC (moda 252,252,252), cuerpo de letra medio #EEEAEA | Rótulos blancos ("Mesmer", "trained disciple", "magnetized water", "group seances") | c0045, c0025, c0037, c0065 |
| Blanco de trazos a mano | #E8E3DE (232,227,222) | Óvalos, elipse y flechas blancas | c0025, c0077, c0095 |
| Rojo de marcador | #F46C64 (moda 244,108,100; mediana 231,107,100) | Círculos rojos y flecha roja curva | c0089 (44,0 s), c0071 (35,0 s) |
| Papel de lámina | #FAF7FB (250,247,251) | Fondo de la lámina técnica | c0071 |
| Papel de leyenda | #FDFBFE (253,251,254) | Tira de papel de "Le Baquet de Mesmer." antes del resaltador | `r06c/f_004.png` |

Proporciones medidas sobre nueve cuadros (píxeles con saturación menor a 0,15 = "gris"; umbrales simples, aproximado):

| Cuadro | Escena | Gris | Oscuro (L<0,25) | Claro (L>0,8) | Color agregado | Luminancia media |
|---|---|---|---|---|---|---|
| c0004 (1,5 s) | 1, grabado coloreado | 13% | 31% | 6% | — | 0,37 |
| c0016 (7,5 s) | 3, grabado con tinte | 75% | 33% | 26% | amarillo 6,0%, violeta 0,8% | 0,50 |
| c0045 (22 s) | 7, óleo | 4% | 72% | 1% | caja gris + texto ~1% | 0,24 |
| c0057 (28 s) | 9, grabado gris | 89% | 55% | 0% | — | 0,27 |
| c0065 (32 s) | 10, grabado sepia | 68% | 25% | 2% | texto blanco <1% | 0,37 |
| c0071 (35 s) | 11, lámina | 99% | 2% | 88% | rojo 0,4% | 0,91 |
| c0077 (38 s) | 12, tira | 44% | 58% | 4% | elipse blanca <1% | 0,31 |
| c0089 (44 s) | 14, díptico | 80% | 32% | 16% | rojo 3,9% | 0,45 |
| c0095 (47 s) | 15, óleo con panel oscuro | 16% | 73% | 1% | flecha blanca <1% | 0,22 |

En resumen: imágenes de tono medio a oscuro (luminancia media 0,22–0,50, salvo la lámina blanca), los colores agregados ocupan entre 0,4% y 7% del cuadro, y el gris oscuro de velos y calles llega a cubrir ~40–55% en las escenas con tira (12 y 15).

## 4. Tipografía

No identifiqué ninguna fuente: todo lo que sigue son candidatas por rasgos.

| Texto | Rasgos vistos | Candidata (aprox.) | Alternativa abierta (Google Fonts) | Peso / caja | Tamaño | Interletrado | Color y fondo | Alineación |
|---|---|---|---|---|---|---|---|---|
| "Marie Antoinette" (5,7–9,07 s) | Serif de texto con contraste moderado, remates con cartela, "a" de doble piso, "t" corta; aspecto de serif editorial de periódico | Serif editorial tipo Lyon / Tiempos Headline Semibold | Source Serif 4 (600–700) o Newsreader (600) | Negrita, mayúsculas y minúsculas | Altura de mayúscula ~15–16 px (0,038 H), altura de x ~11 px (0,027 H): cuerpo ≈ 22 px (0,054 H) | Normal (0) | Negro sobre caja amarilla #EEEA5C, caja de 204x26 px (0,285 W x 0,064 H), relleno ~5 px a los lados | Caja centrada en x (centro 355,5 = 0,498 W), y 134–159 (0,33–0,39 H), cerca de la cabeza de la figura |
| "Mesmer" (11,37–16,18 s) | Igual familia, blanco | Ídem | Ídem | Negrita | Mayúscula ~16 px (0,039 H); ancho de palabra 92 px (0,129 W) | Normal | Blanco #FCFCFC sin caja sobre la pintura; posible sombra suave muy leve (no confirmada, ver sección 11) | x 155–246, y ~160–176 (0,22–0,34 W, 0,39–0,43 H), al costado del personaje |
| "trained disciple" (16,93–20,75 s) | Ídem, minúsculas | Ídem | Ídem | Negrita | Ascendente a línea de base 17 px, altura de x 11 px (0,027 H); ancho 184 px (0,26 W) | Normal | Blanco sin caja | x 111–294, y 141–163 (0,16–0,41 W, 0,35–0,40 H) |
| "group seances" (20,93–23,10 s) | Ídem | Ídem | Ídem | Negrita | Altura de x ~12 px (0,029 H), descendentes hasta +5 px | Normal | Blanco #FCFCFC sobre caja #2A2726 casi opaca de ~173x27 px (x 270–442, y 189–216: 0,24 W x 0,066 H), relleno ~4–5 px | Centro exacto del cuadro (x 356 = 0,499 W, y 203 = 0,497 H) |
| "“magnetized water”" (31,2–34,3 s) | Ídem, con comillas tipográficas curvas | Ídem | Ídem | Negrita | Altura de x 11 px (0,027 H), ancho 230 px (0,32 W) | Normal | Blanco sin caja | Centrado: x 240–469 (centro 354,5 = 0,497 W), y 192–214 (centro 0,50 H) |
| "Le Baquet de Mesmer." (23,1–26,37 s) | Es la leyenda de época del propio grabado (serif didona de imprenta, interletrado abierto, punto final), puesta como una tira de papel recortada | Didona de imprenta del siglo XIX | Bodoni Moda (400–500) o Libre Caslon Text, o recortar la leyenda real | Regular, mayúsculas y minúsculas | Mayúscula ~16 px; tira de 188x34 px (x 76–263, y 187–221: 0,26 W x 0,083 H) | Abierto, ~+0,08 em (aprox.) | Negro sobre papel blanco #FDFBFE; luego resaltador #F9EF08 | Izquierda del cuadro, centrada en alto (centro y 204 = 0,50 H) |
| Leyendas impresas de las imágenes ("LE MAGNETISME ANIMAL", "Fig. 6", "Fig. 7") | Parte de las imágenes de archivo | No es tipografía agregada | — | — | — | — | — | — |

Detalle de las letras ampliadas: `B/rafagas/tipos.png`, `tipos2.png`, `baquet_label.png`.

## 5. Composición y layout

- Imagen de archivo a sangre (sin marcos ni márgenes) en casi todas las escenas. El encuadre se elige con la cámara virtual (escala de 1,0 a 2,4x sobre la imagen), no con recortes con borde.
- Excepciones con "tira" horizontal: en las escenas 12 y 15 (y en el borde izquierdo de la 9) la imagen es un panel dentro de una tira de paneles sobre fondo #292629. Escena 12: panel central x 149–559 (412 px = 0,577 W, alto completo), calles de 11–13 px (x 137–148 y 560–573), paneles vecinos a los costados. Los vecinos son copias de la misma imagen desplazadas ~422 px (correlación 0,92 entre el lado izquierdo y la parte derecha del panel central, c0077), tapadas por el gris oscuro al ~85% (luminancia vecina = 0,15 x central + 35). Escena 15: panel claro desde x≈283 hasta el borde derecho, panel oscurecido a la izquierda sin calle visible (c0095, salto de luminancia en x 282–283).
- Díptico en la escena 14: dos grabados a tope, costura en x≈353, sin calle.
- Rótulos: sin una grilla fija. Dos lógicas: (a) centrados en el cuadro (cajas "Marie Antoinette" y "group seances", "magnetized water": centro horizontal a 0,50 W ±0,003, y dos de ellos también a 0,50 H), (b) junto al sujeto, en el tercio izquierdo-superior ("Mesmer" y "trained disciple" a ~0,28 W, 0,35–0,43 H). La leyenda de época va a la izquierda a media altura.
- Anotaciones dibujadas sobre el sujeto: óvalos blancos de Mesmer x 263–463, y 62–258 (0,28 W x 0,48 H; medido restando 11,40 s de 12,0 s, `rafagas/ovalos_mask.png`), a la derecha del rótulo "Mesmer" (x 154–247, y 160–175); elipse de la escena 12 x≈218–500, y≈127–268 (0,39 W x 0,35 H); círculos rojos izquierdo x 92–331, y 84–319 y derecho x 458–681, y 124–311 (cada uno ~0,32 W x 0,5 H); flecha roja x 190–431, y 160–201; flecha blanca de la escena 15 x 85–294, y 123–153; flecha de "trained disciple" de (208,150) a (275,205), corta, en diagonal hacia abajo a la derecha.
- Capas, de abajo hacia arriba: fondo gris oscuro (solo en tiras) > imagen(es) > velo oscuro de "foco" (deja fuera la silueta del sujeto) > tintes de color selectivos (escena 3) > anotaciones a mano > rótulos y cajas > marca de agua fija arriba a la derecha.
- Pertenencia de capas (medida): la caja "Marie Antoinette" se mueve con la imagen (su borde izquierdo pasa de x 316 a 254 mientras la imagen desliza 60 px, `medir_cajas.py` sobre `r02c`). La tira "Le Baquet de Mesmer." queda fija en pantalla (x 76–263, y 187–221 constantes) mientras el grabado sube 168 px (`r06c`). "Mesmer" y los óvalos acompañan el inicio del zoom de la escena 6 (`r04b_mont.png`). "group seances" queda fija y centrada.

## 6. Texturas y tratamiento de imagen

- No hay grano, papel ni ruido agregados que se muevan: en la escena 12, la única sin acercamiento lento, entre 37,8 y 39,87 s no cambia ningún cuadro salvo el cuadro clave de compresión de 38,00 (cambios.csv, cuadro 1140), y la diferencia de un cuadro quieto al siguiente es ~0,04 de 255 (cuadro 2). En el resto, los cambios de los tramos quietos vienen del acercamiento lento (sección 2). Una textura fina estática quedaría tapada por la compresión, así que no puedo descartarla del todo; la textura visible es la del original (trama de buril de los grabados, craquelado y tela de las pinturas, `tipos.png`).
- Grabados en blanco y negro con color selectivo (escena 3, c0016): el amarillo y el violeta se aplican como multiplicación sobre el grabado (las líneas negras del buril se mantienen negras dentro del área teñida y los blancos toman el color). Los bordes del área teñida son nítidos, siguen el contorno de la figura (recorte a mano). Es un efecto que se arma con una máscara de la figura y un relleno en modo multiplicar.
- La lámina técnica y el grabado de la escena 10 tienen tono sepia/gris cálido propio (papel #FAF7FB, grises algo rosados).
- "Foco" por oscurecimiento: en las escenas 8, 9 y 10 todo el cuadro se oscurece menos la silueta del objeto (la tina, la mesa con las figuras, la tina con el hombre). Cocientes de luminancia después/antes medidos por bloques (`ratio_atenuado.png`, `ratio_mesa.png`, `ratios2.png`): 0,65–0,81 fuera del sujeto y 0,94–1,00 dentro. El borde de la máscara es nítido y sigue el dibujo (recorte), no es una viñeta difusa. En la escena 13 el oscurecimiento es casi parejo (cociente ~0,85).
- Paneles vecinos de las tiras: mucho más oscuros (luminancia ~0,5 de la del panel central, modelo lineal 0,15 x + 35), con muy poco contraste: se leen como una capa gris oscura opaca al ~85%.
- Trazos a mano (`trazos.png`): líneas de grosor uniforme con bordes suaves, sin presión variable ni textura de tiza. Blanco: ~3 px (0,007 H). Rojo de círculos: ~6 px (0,015 H), con zonas algo más claras donde se cruzan las vueltas (opacidad apenas menor a 1, aprox. 0,9). Flecha blanca recta y flecha roja: ~4 px. Los extremos de los trazos son redondeados; las puntas de flecha son dos trazos cortos abiertos (forma de "V"), no triángulos rellenos.
- Las vueltas son "garabatos" de 2 o 3 pasadas superpuestas y desfasadas (óvalos de Mesmer: tres vueltas; círculos rojos: dos o tres vueltas; elipse de la escena 12: una vuelta con cola que se superpone).
- Cajas de texto: rectángulos planos de esquinas rectas, sin sombra ni borde. La amarilla es opaca; la gris oscura es casi opaca (el rojo de la pintura no se transparenta: el interior mide 40–47 neutro con la pintura detrás en 80–150).
- La entrevista (escena 4) es video común de cámara web, sin tratamiento.

## 7. Inventario de movimientos

Medido con registro de escala y desplazamiento cuadro a cuadro (`reg2.py`, `reg3.py`) y ajustes de curva (`ajuste.py`). Las curvas son aproximadas (ajuste con grilla gruesa y extremos libres): todas son ease-in-out fuertes, con la salida más larga que la entrada.

| # | Elemento | Tipo | Inicio–fin (s) | Duración | Distancia | Curva aprox. | Cadencia |
|---|---|---|---|---|---|---|---|
| M1 | Imagen escena 1 | Zoom hacia afuera + paneo (cámara) | 0,00–1,41 | ~43 cuadros | Escala 1,26 a 1,00; centro (427,161) a (357,204) | cubic-bezier(0.6, 0.1, 0.3, 1) | Poses cada 3,2,3,2 cuadros (12 por s) |
| M2 | Imagen escena 3 | Desliza horizontal | 5,53–7,08 | ~47 cuadros | 60 px (0,084 W) hacia la izquierda; arranca ya en movimiento en el corte | cubic-bezier(0.7, 0.1, 0.4, 0.9), lento al principio | 12 por s |
| M3 | Caja amarilla "Marie Antoinette" | Barrido de izquierda a derecha (crece el ancho) | 5,53–6,13 | 18 cuadros | Ancho 32 → 56 → 80 → 103 → 128 → 153 → 177 → 202 px: lineal, +24 px por pose | Lineal | 12 por s |
| M4 | Texto de esa caja | Revelado por la misma máscara, con fundido de opacidad | "Marie" 5,70–5,80; "Antoinette" 6,03–6,20 | 3–5 cuadros por tramo | — | Opacidad ~0,4 → 1 en 2 o 3 poses | 12 por s |
| M5 | Tinte amarillo del vestido | Se pinta en barrido diagonal (de hombro a falda, arriba-izquierda a abajo-derecha) con borde de avance suave | 5,63–6,13 | 15 cuadros | Área teñida 1911 → 13933 px | Aproximadamente lineal | 12 por s |
| M6 | "Mesmer" | Sube desde una máscara horizontal (el texto emerge por debajo de una línea a la altura de su base) | 11,37–11,53 | ~5 cuadros | ~1 altura de letra (~16 px) | Ease-out | 12 por s |
| M7 | Óvalos blancos de Mesmer | Se dibujan (trazo progresivo), tres vueltas seguidas | 11,43–11,93 | 15 cuadros | Perímetro total ~3 vueltas de 0,22 W x 0,34 H | Casi lineal | Poses en 11,43 / 11,53 / 11,60 / 11,70 / 11,77 / 11,87 / 11,93 |
| M8 | Imagen escena 6 | Zoom hacia afuera + paneo a la izquierda | 15,64–17,07 | ~43 cuadros | Escala 1,318 a 1,00; centro (620,170) a (357,204) | cubic-bezier(0.6, 0, 0.4, 1) | 12 por s |
| M9 | "Mesmer" | Sale hundiéndose bajo su máscara | 16,02–16,18 | 5 cuadros | ~1 altura de letra | Ease-in | 12 por s |
| M10 | Óvalos blancos | Desaparecen de golpe | 16,28 | 1 cuadro | — | Corte | — |
| M11 | Flecha de "trained disciple" | Se dibuja desde la cola hacia la punta, la punta aparece al final | 16,53–16,83 | ~9 cuadros | ~85 px en diagonal | Lineal | 12 por s |
| M12 | "trained disciple" | Sube desde máscara | 16,93–17,13 | 6 cuadros | ~1 altura de letra | Ease-out | 12 por s |
| M13 | Imagen escena 7 | Zoom hacia afuera | 19,65–21,47 | ~55 cuadros | Escala 1,824 a 1,00; centro (428,108) a (357,204) | cubic-bezier(0.6, 0, 0.3, 1) | 12 por s |
| M14 | "trained disciple" y flecha | Salen (texto hundiéndose bajo la máscara) mientras el zoom sigue | ~20,45–20,75 | ~9 cuadros | — | Ease-in | 12 por s |
| M15 | Caja gris "group seances" | Aparece como una franja fina (~8 px de ancho y algo más baja que la caja final) en 20,93 y se abre de izquierda a derecha: ~50 px en 21,00, ~105 px en 21,10, ~135 px (cabe "group") en 21,17, completa (~173 px) en 21,43 | 20,93–21,43 | 15 cuadros | — | Por tramos, aprox. lineal | 12 por s |
| M16 | Texto "group" / "seances" | Fundido de gris a blanco palabra por palabra, siguiendo la caja | "group" 21,17–21,27; "seances" 21,43–21,50 | 3 cuadros cada una | — | Opacidad ~0,5 → 1 | 12 por s |
| M17 | Grabado escena 8 | Bajada de cámara (la imagen sube) | 23,36–24,61 | ~38 cuadros | 168 px (0,41 H) | cubic-bezier(0.7, 0, 0.3, 1) | 12 por s |
| M18 | Resaltador amarillo de la leyenda | Barrido de izquierda a derecha, sincronizado con M17 | 23,53–24,60 | ~32 cuadros | Ancho 8 → 18 → 36 → 70 → 118 → 150 → 168 → 178 → 184 → 188 px (x 78 a 263) | Ease-in-out, igual que la cámara | 12 por s |
| M19 | Velo de "foco" escena 8 | Fundido a oscuro de todo menos la tina | 24,50–25,25 | ~22 cuadros | Fuera de la tina, luminancia x0,65–0,8 | Lineal | 12 por s (cuadros 736, 738, 741, 743, 746, 748...) |
| M20 | Grabado escena 8 → 9 | Empuje vertical que atraviesa el corte: sale bajando 12 px con aceleración (25,93–26,27), corte en 26,37, la imagen nueva entra 6 px arriba y baja hasta su lugar (26,37–26,60) | 25,93–26,60 | ~20 cuadros | 12 px + 6 px | Ease-in antes del corte, ease-out después | 12 por s |
| M21 | Velo escena 9 | Fundido a oscuro del fondo, figuras y mesa quedan claras | 26,40–27,10 | ~21 cuadros | x0,74 en el fondo | Lineal | 12 por s |
| M22 | Velo escena 10 | Igual, quedan la tina y el hombre | 29,30–30,10 | ~24 cuadros | x0,65 en el fondo | Lineal | 12 por s (cuadros 881, 883, 886, 888...) |
| M23 | "“magnetized water”" | Sube desde máscara, leve asentamiento después | 31,20–31,35 (asienta hasta 31,77) | 5 cuadros + 13 | ~1 altura de letra | Ease-out | 12 por s |
| M24 | Flecha roja curva | Se dibuja de derecha a izquierda (arco hacia arriba), punta abierta en "V" al final | 34,32–34,68 (punta en 34,55) | ~11 cuadros | Arco de ~240 px de ancho | Ease-out | 12 por s |
| M25 | Lámina técnica | Sube | 34,38–35,16 | ~24 cuadros | 36 px (0,088 H) | cubic-bezier(0.6, 0, 0.1, 1) | 12 por s |
| M26 | Tira de la escena 12 | Desliza a la izquierda | 37,11–37,67 | ~17 cuadros | 30 px (0,042 W) | Ease-in-out | 12 por s |
| M27 | Elipse blanca | Se dibuja, una vuelta con superposición | 37,13–37,55 | ~13 cuadros | Elipse de 0,39 W x 0,35 H | Casi lineal | 12 por s |
| M28 | Velo escena 13 | Oscurecimiento general suave | 39,90–40,70 | ~24 cuadros | x0,85 | Lineal | 12 por s |
| M29 | Díptico escena 14 | Sube | 43,08–43,80 | ~22 cuadros | 39 px (0,096 H) | cubic-bezier(0.6, 0, 0.3, 0.9) | 12 por s |
| M30 | Círculo rojo izquierdo | Se dibuja, 2–3 vueltas | 43,13–43,50 | ~11 cuadros | 0,33 W x 0,58 H | Casi lineal | 12 por s |
| M31 | Círculo rojo derecho | Ídem, escalonado detrás del izquierdo | 43,53–43,87 | ~10 cuadros | 0,31 W x 0,46 H | Casi lineal | 12 por s |
| M32 | Tira escena 15 | Desliza a la derecha | 46,08–46,80 | ~22 cuadros | 45 px (0,063 W) | cubic-bezier(0.6, 0, 0.2, 0.9) | 12 por s |
| M33 | Flecha blanca recta | Se dibuja de izquierda a derecha, punta al final | 46,03–46,40 | ~11 cuadros | ~210 px | Lineal | 12 por s |

| M34 | Imagen en cada tramo "quieto" | Acercamiento lento centrado (Ken Burns mínimo) | Desde que termina el gesto hasta el corte | 45–130 cuadros | +0,5 a +0,7% de escala por segundo (−1,3%/s en la escena 7, que sigue alejándose; 0 en la escena 12) | Lineal | 12 por s |

Pertenencia en las tiras (registro por zonas con `scripts_v3/zonas.py`): en la escena 12 el panel vecino izquierdo, el central y el derecho se corren los tres 29 px entre 37,05 y 37,75 s (se mueve la tira entera); en la escena 15 el panel oscuro y el claro se corren 44–46 px juntos. La marca de agua queda fija.

Nada flota, tiembla ni rota. No hay movimiento de partículas ni deformaciones: todo es cámara (escala y traslación), barridos de máscara, trazos que se dibujan y fundidos de oscuridad.

## 8. Transiciones entre escenas

- Todas son cortes secos de 1 cuadro (cambios.csv: 85–99% de píxeles en un solo cuadro en 2,97, 5,53, 9,07, 11,37, 23,10, 29,27, 34,30, 36,97, 39,87, 42,97 y 45,97 s). Sin fundidos, sin barridos, sin cuadros en negro.
- La transición se "disimula" con movimiento: la escena entrante suele arrancar ya en movimiento o empezar a moverse 2 o 3 cuadros después del corte (escena 3 desliza desde el primer cuadro; 11, 12, 14 y 15 empiezan a moverse 2–4 cuadros después y se asientan en 0,55–0,8 s).
- Un caso de empuje continuo a través del corte (26,37, M20): la imagen saliente baja 12 px acelerando durante ~10 cuadros, corte, y la entrante termina el mismo movimiento hacia abajo frenando en ~7 cuadros. Visto cuadro a cuadro: 25,93 0 px, 26,10 3 px, 26,20 6 px, 26,27 12 px, 26,37 corte (nueva imagen desplazada +6 px hacia arriba), 26,44 3 px, 26,60 0 px.
- Las anotaciones y rótulos de una escena no cruzan el corte: se quitan antes (salida por máscara o desaparición de golpe) o se cortan con la imagen.

## 9. Ritmo general

- 15 escenas en 50,4 s: duración media 3,4 s (mínimo 2,3 s la entrevista; máximo 5,0 s la escena 10, 151 cuadros). Las escenas 5 a 7 son en realidad un mismo plano (la misma pintura) con tres encuadres sucesivos durante 11,7 s.
- Estructura de cada escena: corte → 0,5–1,8 s de gesto (movimiento de cámara y una anotación o rótulo, a veces un oscurecimiento) → tramo casi quieto de 1,5–4 s, con acercamiento lento de ~0,7% por segundo, mientras habla la narración.
- Densidad: casi nunca más de dos cosas a la vez. Combinaciones típicas: cámara + barrido de caja (escena 3), cámara + trazo a mano (12, 14), cámara + resaltador (8). Como máximo tres: zoom + salida de rótulo + entrada de caja (escena 7, 20,45–21,5) y desliz + caja + tinte (escena 3).
- Corrección de la medición previa. Todo lo gráfico se anima a 12 poses por segundo con un patrón dominante 3,2,3,2 cuadros (p. ej. M1: cuadros 1, 4, 6, 9, 11, 14, 16, 19, 21...): un muestreo uniforme de 12 fps dentro de 30 fps, no una mezcla irregular de "twos" y "threes". Prueba: cuadros con cambio (cambio_medio > 0,3) agrupados por resto módulo 5 en cada tramo entre cortes: escena 1: restos 1 y 4, 34 de 35; escena 3: 4 y 2, 37 de 45; escenas 5 a 7: 3 y 0, 121 de 153 (~20% fuera de la grilla); escenas 8 y 9 juntas: 3 y 1, 67 de 78; escena 10: 1, 3 y 4 repartidos (la fase se corre cerca de los cuadros 961–969); escena 11: 1 y 4, 29 de 30; escena 12: 1 y 4, 10 de 11; escena 13: los cinco restos (muchos cambios están al borde del umbral, 0,31–0,5); escena 14: 1 y 4, 35 de 38; escena 15: 1 y 4, 29 de 32. La fase de la grilla cambia de escena a escena, así que cada escena se cuantizó por separado; en las escenas 10 y 13 la grilla es menos clara. Las poses de 1 cuadro del informe previo vienen de la entrevista, que es video en vivo y cambia en cuadros consecutivos (272 a 275, 288 a 290, 292 a 294). Las poses "de 58 y 77 cuadros" eran solo valores que se repetían dos veces: con el umbral de píxeles los tramos sin gesto miden de ~45 a ~130 cuadros (por ejemplo 2,97–5,53: 77 cuadros; 7,13–9,07: 58; 11,93–15,50: 107; 46,80–50,37: 107), pero no están quietos: llevan el acercamiento lento de la sección 2, que también avanza en la grilla de 12 fps.

## 10. Recetas para recrearlo en código

Parámetros a 30 fps, para un lienzo de 1920x1080 escalar las medidas en px por 2,69 (o usar las fracciones).

1. Cuantizado a 12 fps (rasgo clave). Para todo lo animado (cámara, máscaras, trazos, opacidades): `const f = Math.floor(frame / 2.5) * 2.5;` y calcular el estado con `f` en lugar de `frame`. Da el patrón 3,2,3,2. También el acercamiento lento de los tramos quietos (receta 11) se calcula con `f`, así que avanza a saltos de 12 por segundo. Procedural.
2. Cámara sobre imagen de archivo (necesita la imagen). Un contenedor con `transform: translate(tx,ty) scale(s)` y origen en el centro. Zoom hacia afuera de 1,26–1,82 a 1,0 en 43–55 cuadros con `Easing.bezier(0.6, 0, 0.3, 1)`; paneos y subidas de 30–60 px (0,04–0,09 del lado) en 17–24 cuadros con la misma curva; bajada larga de 0,41 H en 38 cuadros con `bezier(0.7, 0, 0.3, 1)`. El punto de vista final suele ser la imagen entera centrada (escenas 1, 3, 7, 8); en la escena 6 el zoom termina en un recorte intermedio (1,82x de la pintura entera) que el zoom de la escena 7 abre después. El inicial es un detalle desplazado hacia arriba o a la derecha.
3. Color selectivo sobre grabado (necesita imagen en blanco y negro + máscara de la figura, hecha a mano o con recorte). Capa de color plano #EEEA5C o #A584A5 con `mix-blend-mode: multiply`, recortada por la máscara de la figura. Para la aparición, una segunda máscara en gradiente lineal diagonal (de arriba-izquierda a abajo-derecha, borde suave de ~20 px) que avanza en 15 cuadros, lineal.
4. Caja de texto con barrido (procedural). Rectángulo de esquinas rectas, alto 0,064 H, relleno horizontal ~0,25 em; ancho animado con `clip-path: inset(0 ${100-p}% 0 0)` lineal en 18 cuadros (amarilla) o en ~15 cuadros (gris #2A2726, empezando como una franja de ~8 px algo más baja que crece también en alto en 2 poses). El texto va dentro del mismo recorte y además con opacidad de 0,4 a 1 en 3 cuadros, con un retraso de 3–5 cuadros respecto del borde de la caja; si hay dos palabras, la segunda se enciende cuando la caja llega a ella.
5. Rótulo blanco que sube desde una máscara (procedural). Contenedor con `overflow: hidden` cuyo borde inferior está en la línea de base (dejar ~0,3 em de margen para los descendentes); el texto entra con `translateY(100%)` → 0 en 5 cuadros, ease-out; sale al revés (0 → 100%) en 5 cuadros, ease-in. Letra: Source Serif 4 600–700 o Newsreader 600, cuerpo 0,054 H, interletrado 0, blanco #FCFCFC, sin caja.
6. Trazos a mano (procedural con SVG, o mejor con rutas dibujadas a mano una vez). `path` con `stroke-linecap: round`, `fill: none`, animación de `stroke-dashoffset` de largo total a 0. Blanco #E8E3DE 3 px (0,007 H) para óvalos y elipses; rojo #F46C64 6 px (0,015 H) con opacidad 0,9 para círculos; flechas 4 px con punta en "V" abierta (dos segmentos de ~0,03 H a ±30°) que aparece en el último 20% del trazo. Óvalos: 2–3 vueltas desplazadas 4–10 px entre sí (una espiral irregular o un `path` hecho con varios arcos), 11–15 cuadros por anotación, casi lineal. Para que parezca a mano: perturbar los puntos de control con ruido fijo (semilla) de ±2–4 px, no animado.
7. Resaltador sobre leyenda (procedural + imagen de la leyenda o tipografía didona). Rectángulo #F9EF08 en `multiply` detrás del texto negro, ancho animado con `clip-path` usando la misma curva y tiempo que el movimiento de cámara que lo acompaña (32 cuadros, ease-in-out). La tira de papel queda fija en pantalla.
8. "Foco" por oscurecimiento (necesita la máscara del sujeto). Capa #29262A a pantalla completa con opacidad de 0 a ~0,4 en 22–24 cuadros lineal (cuantizado), con un agujero con la silueta del sujeto (`mask-image` invertida o `clip-path` con la silueta). El borde del agujero es nítido.
9. Tira de paneles (procedural con la imagen). Fondo #292629; paneles de 0,577 W de ancho y alto completo separados por calles de 0,016 W (11–13 px); vecinos tapados por #292629 al 85%. La tira entera se desliza 0,04–0,06 W en 17–22 cuadros, ease-in-out. Variante sin calles para el díptico (dos imágenes a tope, costura en 0,494 W).
10. Empuje a través del corte (procedural). Últimos 10 cuadros de la escena A: `translateY` 0 → 12 px con ease-in; corte; primeros 7 cuadros de la escena B: −6 px → 0 con ease-out.
11. Ritmo: construir cada escena como `[gesto 15–55 cuadros][tramo lento 45–130 cuadros]`, cortes secos, no más de dos animaciones simultáneas. En el tramo lento, escala de la imagen `s = 1 + 0.007 * (f - fInicio) / 30` (lineal, centrada, con `f` cuantizado como en la receta 1), sumada a la escala final del gesto; en una escena que viene de alejarse, seguir alejándose a −0,013 por segundo. Dejar una escena sin este acercamiento (la de la tira de paneles) para variar.
12. Marca de agua: si se quiere el mismo gesto editorial, una firma propia (no la del video) arriba a la derecha, 0,09 W de ancho, gris claro al ~60–70% de opacidad, fija.

## 11. Lo que no pude determinar

- La fuente exacta de los rótulos (solo candidatas por rasgos).
- El modelo exacto de mezcla del oscurecimiento: los cocientes por bloques dan 0,65–0,81 fuera del sujeto, pero los ajustes lineales por píxel sobre rayado comprimido dan opacidades entre 0,3 y 0,8 según la zona, así que no sé si es una capa oscura con opacidad, un multiplicar o una baja de exposición. La receta 8 es una aproximación.
- Si los rótulos blancos tienen una sombra suave: alrededor de "magnetized water" el fondo a 1–12 px del texto mide 66–72 contra 90 más lejos, pero ahí debajo hay una figura oscura; en "trained disciple" no aparece. No confirmado.
- Si "Mesmer", "trained disciple" y los óvalos escalan con el zoom grande o solo se trasladan con la imagen (acompañan la posición, la escala no la pude separar). Durante el acercamiento lento los rótulos no escalan: "magnetized water" mide x 240–469 tanto en 32,0 s (c0065) como en 34,0 s (c0069), mientras la imagen crece ~1,4% (6 px de 230 se habrían notado).
- Las curvas de los movimientos: los cubic-bezier de la sección 7 salen de un ajuste con grilla gruesa y extremos libres. Lo seguro es "ease-in-out fuerte, salida más larga que la entrada", de 1,25 a 1,8 s para los movimientos grandes y ~0,7 s para los asentamientos después de un corte.
- Si los amarillos son dos colores distintos o el mismo alterado por la compresión: medí #EEEA5C en la caja y el vestido y #F9EF08 en el resaltador, pero el submuestreo de croma corre los colores en zonas chicas.
- Por qué la columna derecha (x 680–714) de la escena 8 se oscurece más que el resto (cociente ~0,5–0,6): puede ser el borde de un panel vecino de una tira que no llega a verse.
- El contenido de los paneles oscurecidos de las escenas 9 y 15 (si son otras imágenes o copias de la misma, como en la escena 12).
- Los tiempos de la salida de "trained disciple" y su flecha (20,45–20,75) son aproximados: coinciden con el zoom y no los medí cuadro a cuadro.
- Audio: el archivo no tiene; no sé cómo se sincronizan los gestos con la narración.
