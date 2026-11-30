# Base común

Lo que vale para todas las familias. Cada familia aclara si se aparta de algo.

## Lienzo y unidades

- **Lienzo de trabajo:** 1920x1080 (horizontal) o 1080x1920 (vertical), a 30 cuadros por segundo. La familia F va a 60.
- **Unidad:** todas las medidas se piensan como fracción del alto del cuadro (H) o del ancho (W), no en píxeles. Así la misma escena sirve en horizontal, vertical y 4K. En esta guía, cuando se da un valor en px es para 1920x1080.
- **Calidad de salida:** se exporta en H.264 con `--crf=16` a `18`. Para editar después, ProRes 422 HQ. El detalle está en `05-remotion.md`.

## Cadencia: 12 poses por segundo

Es el rasgo que más define el estilo. Medido en v1, v3, v5 y v6 (712 de 713 cambios de v6 caen en la grilla):

- Todo lo que se anima cambia de pose **12 veces por segundo**. A 30 cuadros por segundo eso da poses de **3 y 2 cuadros alternados**.
- No hay cuadros intermedios suaves entre una pose y la siguiente. Las curvas de aceleración existen (frenos, rebotes), pero se muestrean a 12 por segundo.
- Se aplica también a la cámara, los fundidos de opacidad, los trazos que se dibujan y el acercamiento lento. En v5 hasta los fundidos van a saltos.
- **Fase:** en v1 y v6 la grilla es global para todo el video. En v3 cambia en cada escena. Regla práctica: calcular la grilla con el cuadro local de cada escena (`Sequence`), así cada corte arranca en pose nueva.

Excepciones medidas:

| Caso | Cadencia | Dónde |
|---|---|---|
| Hervido de papel y formas | 2 por segundo (cada 15 cuadros) | v6 |
| Segunda capa de hervido | 2 por segundo desfasada medio golpe (cuadro 7 de cada 15) | v6, escena 16 |
| Panel secundario | 6 por segundo (cada 5 cuadros) | v5, paneles tipo reel |
| Familia B (archivo) | Mixta: cámara, fundidos y deslizamientos principales a 24 por segundo, entradas secundarias a 12 | v4 |
| Familia F (años) | Continua, sin saltos | v2 |
| Una pieza de mapas con paneo continuo | 30 por segundo reales | v5, clip de EE. UU. |

## Ritmo de una escena

Medido igual en v1, v3, v4, v5 y v6:

1. **Llegada** (10 a 45 cuadros): entra el sujeto principal o la cámara llega a él.
2. **Una o dos acciones** (5 a 25 cuadros cada una): un rótulo, un trazo que señala, un color que se pinta, un objeto que actúa.
3. **Espera** (1,5 a 4 s): todo queda casi quieto mientras habla la narración. "Casi" porque sigue el acercamiento lento de cámara y, en la familia A, el hervido.

Llegada y acciones ocupan el primer 30 a 50% de la escena.

| Medida | Valor |
|---|---|
| Duración de escena | 3 a 5 s de media (v3: 3,4 s, v5: 3,9 s, v6: 4 s). Las de paso, 1 a 2 s. Las que tienen un ciclo o mucho texto, hasta 10 s |
| Cosas moviéndose a la vez | 2 como norma, 3 como máximo |
| Separación entre "golpes" de información | 0,2 a 0,8 s |
| Acercamiento lento en la espera | +0,5 a +0,7% de escala por segundo, centrado y lineal (v3). En la familia B, +1,7% por segundo (v4). En archivo de la familia E, de +7 a +30% en todo el clip |
| Escena que viene de alejarse | sigue alejándose a -1,3% por segundo en la espera (v3) |
| Al menos una escena por video | quieta de verdad, sin acercamiento, para variar (v3) |

## Color

- **Base neutra** que ocupa entre el 60 y el 90% del cuadro: papel crema, papel gris, kraft, grises de foto o negro.
- **Un acento por escena**, en el objeto del que se habla. En v6 solo el 7,5% de los píxeles es saturado. En v3 los colores agregados ocupan entre el 0,4 y el 7% del cuadro.
- **El negro nunca es #000** en las familias de papel: el texto es un negro cálido (#0d0b0e en A, #2a2622 en D, #443c2d en B).
- **Sin grano de película agregado** salvo en la familia A. En v4 y v5 los colores planos miden ruido cero.

Acentos medidos por familia:

| Familia | Acento | Hex |
|---|---|---|
| A | Naranja-rojo del objeto | #e6572a a #ff6a4e |
| A | Verde, salmón y rosa de formas planas | #aad78f, #e9b1a0, #ffdacf con líneas #d16a42 |
| B | Rojo de chinche, sello e hilo | #b93b2c, #a55142, #9c4337 |
| B | Ocre de cinta | #b08b4c |
| C | Amarillo de tinte y caja | #eeea5c |
| C | Violeta de tinte | #a584a5 (la imagen adjunta, que es un cuadro del mismo video, da #b896b7: la diferencia es de compresión) |
| C | Amarillo resaltador | #f9ef08 |
| C | Rojo de círculo a mano | #f46c64 |
| D | Celeste de barra | #75b3d5 con manchas #62a3c9 |
| E | Rojo-naranja de país y logo | #cb4339, #da4226 |
| E | Amarillo marcador | #ded414 |

## Texto

- **Una idea por escena.** Titulares de 2 a 6 palabras. En v6 hay unas 10 frases en 69 s.
- **Tamaños** (altura de mayúscula como fracción de H): titular 0,06 a 0,08 H, secundario 0,04 a 0,064 H, rótulo chico 0,025 a 0,04 H. Nunca más grande que 0,08 H, salvo los años de la familia F (cifras de 0,2 H).
- **Entrada rápida:** de 2 a 8 cuadros, o letra por letra o palabra por palabra. El texto no se anima mientras se lee.
- **Sin cajas detrás del titular** en A y D. Cajas planas de esquina recta en C. Tiras de papel en B y E.

## Capas

Orden general, de atrás hacia adelante (v4, v6):

1. Fondo (papel, blanco, negro o cartulina).
2. Hojas o mapas grandes.
3. Formas planas translúcidas en modo multiplicar.
4. Bloques de textura (semitono, fotocopia).
5. Recortes de fotos u objetos.
6. Velo de foco, si lo hay.
7. Trazos a mano, flechas y anotaciones.
8. Texto y rótulos.
9. Cintas, chinches, hilo y marcas sueltas encima de todo.

## Cortes

- Por defecto, **corte seco de un cuadro**. La escena nueva suele arrancar ya en movimiento o empezar a moverse 2 o 3 cuadros después del corte, así el corte no se siente duro (v3).
- Las anotaciones y rótulos de una escena no cruzan el corte: salen antes o se cortan con la imagen.
- El catálogo completo está en `03-transiciones.md`.

## Determinismo

Todo lo que parece azar (bordes rasgados, hervido, puntos de un garabato, manchas) usa azar con semilla fija, nunca `Math.random`. Dos exportaciones del mismo video tienen que dar los mismos cuadros.
