# Catálogo de movimientos

Cada movimiento con sus valores medidos. Duraciones en cuadros a 30 por segundo. Distancias como fracción del alto (H) o del ancho (W), con su equivalente en px a 1920x1080. Salvo que se diga otra cosa, todo se muestrea a 12 poses por segundo (`01-base.md`). Entre paréntesis, la referencia de donde sale.

Las "claves por pose" son el progreso medido en cada pose (0 = inicio, 1 = final). Cuando una curva estándar no reproduce lo medido, usar las claves.

## Entradas de objetos

| Movimiento | Duración | Distancia | Curva | Notas |
|---|---|---|---|---|
| Entra desde un borde y frena (A) | 10 a 16 | 0,21 a 0,42 H (225 a 450 px) | `Easing.out(Easing.cubic)` | Manos, cajas, casas, cheques. Sin rebote |
| Entra con rebote tipo resorte (A, regadera) | 25 (10 poses) | 0,25 W de recorrido visible | Claves por pose: 0, 0,29, 0,74, 1,18, **1,37**, 1,30, 1,16, 1,06, 1,01, 1 | Se pasa un 37% del recorrido y vuelve. Gira de -15° a 0 a la vez. Un solo rebote por escena |
| Sube desde abajo y frena seco (A, persona) | 13 (6 poses) | 0,71 H (770 px) | Claves: 0, 0,30, 0,59, 0,89, 1, 1 | Casi lineal y para de golpe en las dos últimas poses |
| Crece desde un punto (A, casas y formas) | 8 a 10 | escala 0,1 → 1 | `Easing.out(Easing.exp)` | Medios círculos, cúpulas y casas |
| Escala al entrar (A, tarjeta) | 16 (7 poses) | escala 0,64 → 1 | Claves de escala: 0,64, 0,81, 0,90, 0,94, 0,97, 0,99, 1 | Freno exponencial sin rebote |
| Aparece con escala y rebote (A, laptop) | 10 | escala 0,5 → 1,1 → 1 | Rebote del 10% | Objetos chicos |
| Desliza desde fuera del cuadro (B, objeto principal) | 30 a 45 | 0,46 a 0,59 W | easeOutSine: `p = sin(t·π/2)`. Claves medidas: 0,21, 0,37, 0,53, 0,68, 0,81, 0,88, 0,94, 0,99 | A 24 poses por segundo, no a 12 |
| Sube desde abajo (B, recibo) | 36 | 0,38 H (415 px) | easeOutSine | — |
| Desliza en diagonal (B, módem) | 45 (18 poses) | unos 0,46 H a 40° | Lineal (paso fijo por pose) y parada seca | A 12 por segundo |
| Cae y para seco (B, tira de papel) | 19 | 0,17 H (180 px) hacia abajo | Lineal, sin rebote | — |
| Sube y crece (E, grabado) | 26 | del borde inferior hasta tocar el superior | Salida suave | Entra ya en movimiento desde el corte |
| Panel que sube y tapa (E) | 30 | 1 H | Claves del borde superior en fracción de H, cada 2 o 3 cuadros: 1, 0,84, 0,70, 0,59, 0,50, 0,41, 0,34, 0,27, 0,21, 0,16, 0,11, 0,065, 0,027, 0 | Opacidad de 0,45 a 1 en paralelo. `Easing.out(Easing.cubic)` sube demasiado rápido |
| Círculo que aparece (E) | 14 | escala 0,88 → 1 y opacidad 0,45 → 1 | Salida suave | Después sigue creciendo muy lento |

## Apariciones secas y pops

| Movimiento | Duración | Valores | Notas |
|---|---|---|---|
| Chinche que brota (B) | 3 por chinche | escala 0 → 1 sin rebote | En serie, con intervalos que se acortan de 6 a 2 cuadros (18 chinches en 53 cuadros) |
| Estrella o marca (A) | 1 a 2 poses | aparece de golpe | — |
| Objetos por tandas (A, billetes en el árbol) | tandas cada 7 u 8 cuadros | aparecen de golpe | — |
| Volteo horizontal (A) | 1 pose | `scaleX(-1)` | Un gesto de humor. Se usó una vez en 69 s |
| Explosión (A, globo) | 1 pose de jirones (5 cuadros) y desaparece | 10 a 14 jirones en un anillo de 0,6 H | — |

## Texto

| Movimiento | Duración | Valores | Notas |
|---|---|---|---|
| Titular grande que salta a su lugar (A) | pose 1: 6 a 8 cuadros, pose 2: 4 o 5, pose 3: final | escala 1,85 → 1,38 → 1, de centrado sobre el sujeto a bandera izquierda arriba | **Sin interpolar entre poses**: son tres posiciones fijas |
| Entintado del título (D) | 10 poses | sube 0,048 H (52 px) con `52·(1−k/9)²` | Primero aparecen los trazos gruesos, después los finos. Negro pleno sin transparencia. Receta en `familias/d-grafico-papel.md` |
| Bajada que sube enfocándose (D) | 3 a 5 poses | sube 0,094 H (100 px), desenfoque 12 px → 0, opacidad 0,3 → 1 | `Easing.out(Easing.quad)`. Cada línea por separado, con 5 poses de desfase |
| Rótulo que sube desde una máscara (C) | 5 | una altura de letra | Entrada ease-out, salida igual al revés con ease-in. La máscara corta en la línea de base |
| Líneas de subtítulo desde su máscara (F) | 4 por línea, desfase 4 | una línea | Salida suave |
| Máquina de escribir de duración fija (D) | 8 poses por etiqueta | `letras = floor(largo · min(1, (pose − inicio + 1) / 8))` | La duración no depende del largo. Sin cursor |
| Máquina de escribir a ritmo fijo (B) | unos 12 caracteres por segundo, a 12 poses | la tira de papel se alarga con el texto | — |
| Letra por letra en rótulo corto (E) | una letra cada 6 cuadros | — | "CHINA" en 24 cuadros |
| Letra por letra en etiqueta larga (E) | una letra cada 2 o 3 cuadros | — | — |
| Palabra por palabra (E) | 5 o 6 cuadros entre palabras | sin fundido | Nombres propios, rótulos de lugar |
| Texto dentro de una caja que se barre (C) | opacidad 0,4 → 1 en 3 cuadros | con 3 a 5 cuadros de retraso respecto del borde de la caja | Si hay dos palabras, la segunda se enciende cuando la caja llega a ella |

## Señalar

| Movimiento | Duración | Valores | Notas |
|---|---|---|---|
| Óvalo a mano de varias vueltas (C) | 11 a 15 | 2 o 3 vueltas desfasadas 0,01 a 0,025 H entre sí | Casi lineal. Trazo blanco de 0,007 H (8 px) |
| Círculo rojo a mano (C) | 10 u 11 por círculo | 2 o 3 vueltas, 0,3 W x 0,5 H | Trazo de 0,015 H (16 px) a opacidad 0,9. Si son dos, el segundo arranca cuando termina el primero |
| Óvalo que no cierra (E) | 6 o 7 | se pasa unos 15° de la vuelta y no cierra | Amarillo marcador |
| Círculos sobre pintura (E) | 30 cada uno, uno después del otro | hueco de unos 20° arriba | Trazo fino rojo-naranja |
| Subrayado a mano (E) | 22 | — | Lineal |
| Flecha que se dibuja (A y C) | 9 a 11 (3 o 4 poses) | de la cola a la punta | La punta en "V" abierta aparece en el último 20% |
| Línea punteada que se dibuja (E) | 9 a 12 | une dos cosas | Recorte que crece en la dirección de la línea |
| Hilo rojo entre chinches (B) | 6 a 10 por tramo, desfase de 2 a 4 entre tramos | 0,12 a 0,48 H por tramo | A 12 poses. Recto en mapas, curvo con rulos en tableros (30 cuadros en total) |
| Caja de color que se barre (C) | 18 (amarilla) o 15 (gris) | de izquierda a derecha, lineal | La gris arranca como una franja de 0,02 H más baja que la caja y crece también en alto en 2 poses |
| Resaltador sobre texto (C) | 32, con la misma curva que la cámara | de izquierda a derecha | Si acompaña un movimiento de cámara, usar su misma curva y duración |
| Barra de marcador detrás de una línea (E) | unos 55 | lineal, unos 0,35 H por segundo | — |
| Color que se pinta sobre una figura (C) | 15 | barrido diagonal de arriba-izquierda a abajo-derecha | Lineal, con un borde de avance suave de 0,05 H |
| Foco: oscurecer todo menos el sujeto (C y E) | 22 a 24 (C), 12 (E) | el fondo queda al 65 a 80% de su luminancia | Lineal. Borde nítido que sigue la silueta (C) o degradé radial (E) |
| Etiqueta de pincel que se destapa (A) | 3 poses (6 cuadros) | 0 → 0,35 → 0,75 → 1 del largo | Trazo y texto juntos |

## Datos

| Movimiento | Duración | Valores | Notas |
|---|---|---|---|
| Barra que crece (D) | 12 poses (1 s) | ancho final × `bezier(0.10, 0.05, 0.65, 1)` evaluado en (k+1)/12 | Crece por máscara: la textura queda fija y el borde la descubre. Arranca ya en el 9% |
| Filas escalonadas (D) | una fila nueva cada 8 poses (20 cuadros) | la etiqueta tarda 8 poses y la barra 12 | La etiqueta termina cuando arranca la fila siguiente |
| Contador que sube (E) | 22 (10 poses) | `valor · k/9`, una cifra por pose | Lineal. La barra crece con el contador |
| Barra que crece y cambia de color (E) | 16 | gris azulado → rojo | `Easing.out(Easing.quad)` |
| Cifra que rueda como odómetro (F) | 4 a 7 por cifra | una ventana de 0,257 H | Receta en `familias/f-anios-tipograficos.md` |

## Cámara

| Movimiento | Duración | Valores | Curva |
|---|---|---|---|
| Alejarse para revelar (C) | 43 a 55 | escala 1,26 a 1,82 → 1, desde un detalle arriba o a la derecha | `Easing.bezier(0.6, 0, 0.3, 1)` |
| Paneo o subida corta (C) | 17 a 24 | 0,04 a 0,09 del lado | Misma curva |
| Bajada larga (C) | 38 | la imagen sube 0,41 H | `Easing.bezier(0.7, 0, 0.3, 1)` |
| Asentamiento después de un corte (C) | 15 a 24 | 0,02 a 0,09 H | Ease-out |
| Acercamiento lento de espera (C) | toda la espera | +0,5 a +0,7% por segundo, centrado | Lineal, a 12 poses |
| Empuje lento (B) | 7 s | +12% (1,7% por segundo) | Lineal, a 24 poses |
| Acercamiento sobre archivo (E) | 96 a 120 | escala 1 → 1,07 a 1,28 | Lineal o `Easing.inOut(Easing.quad)` |
| Zoom hasta llenar la pantalla de un color (E) | 57 | escala 1 → 30 centrada en un elemento | Claves por cuadro: [0, 11, 20, 26, 32, 38, 44, 47, 53, 56, 58] → [1, 1,2, 1,56, 2,0, 2,56, 3,84, 5,56, 6,7, 17, 23, 30]. Una exponencial pura queda muy lejos. Desenfoque de movimiento en los últimos 4 cuadros |
| Alejarse desde dentro de un país (E) | 90 | escala 3,3 → 1 | Claves por cuadro: [0, 24, 27, 30, 36, 45, 54, 63, 72, 81, 90] → [3,3, 2,45, 2,28, 2,02, 1,79, 1,47, 1,32, 1,19, 1,11, 1,04, 1]. `Easing.out(Easing.exp)` frena demasiado pronto |
| Paneo sobre mapa (E) | 60 a 81 | 0,16 a 0,43 W | `Easing.inOut(Easing.sin)`. Si termina en corte, acelera hasta el corte |

## Movimientos continuos de espera

| Movimiento | Valores | Notas |
|---|---|---|
| Hervido (A) | cada 15 cuadros cambia la variante de papel (2 o 3 variantes) y las formas y cintas giran ±1 a 3° y se corren ±2 px | Semilla `Math.floor(frame / 15)`. Segunda capa: `Math.floor((frame + 7) / 15)` |
| Rotación lenta de una forma (A) | ±20° en 4 s | A 2 poses por segundo |
| Inflado por pulsos (A, globo) | +25% por pulso, un pulso cada 20 cuadros, cada pulso con un pico de ×1,05 que se asienta en la pose siguiente | — |
| Objeto que se repite en ciclo (A, billete) | ciclo de 0,8 a 1 s, unas 6 veces, poses dibujadas | Ocupa la espera de una escena larga |
| Vaivén (A, lupa) | leve, de pocos px | — |
| Sacudida (E) | ±0,06 H con ruido durante 33 cuadros, vuelve en 33 con `Easing.out(Easing.quad)` | Usar `@remotion/noise` |

## Salidas

Casi nada sale: las escenas terminan con un corte y se llevan todo. Cuando algo sale antes del corte:

- Rótulo: se hunde en su máscara en 5 cuadros con ease-in (C).
- Anotaciones: desaparecen de golpe en 1 cuadro (C).
- Objeto: sale por un borde acelerando, `Easing.in(Easing.quad)` en 5 cuadros (E).
- Etiquetas: fundido de 15 cuadros (E).
