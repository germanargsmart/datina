# Familia C: grabado documental

**Referencias:** v3 (explicativo histórico de 50 s, 15 escenas) y la imagen del grabado con la figura amarilla y el rótulo "Marie Antoinette". Informe: `../fuentes/informe-v3-grabado-documental.md`.

**Qué es:** imágenes de época (grabados, óleos, láminas) a sangre, recorridas por una cámara lenta, con una figura teñida de un color, rótulos cortos en serif y anotaciones a mano que señalan. Pausado, claro, didáctico: cada plano dice una sola cosa y la señala.

## Paleta

| Papel | Hex |
|---|---|
| Amarillo de tinte y caja | #eeea5c (la imagen adjunta da #efec6b en la caja y #ebe354 en el vestido) |
| Violeta de tinte | #a584a5 (la imagen adjunta da #b896b7) |
| Amarillo resaltador | #f9ef08 (más saturado que el de la caja) |
| Rojo de anotación | #f46c64 |
| Blanco de texto | #fcfcfc |
| Blanco de trazo | #e8e3de |
| Gris oscuro de caja, velo y calles | #2a2726 / #292629 |
| Texto sobre amarillo | #2c2100 a #453b08 (la imagen adjunta da #433900) |
| Papel de leyenda | #fdfbfe |

Las imágenes aportan casi todo el color: tonos medios a oscuros (luminancia media de 0,22 a 0,50). Lo agregado ocupa entre el 0,4 y el 7% del cuadro.

## Tipografía

| Texto | Alternativa abierta | Peso | Tamaño (1080) | Color y fondo |
|---|---|---|---|---|
| Rótulos | **Source Serif 4** o **Newsreader** | 600 a 700 | cuerpo 0,054 H (58 px), interletrado 0 | Blanco sin caja, o negro en caja amarilla, o blanco en caja gris |
| Leyenda de época | **Bodoni Moda** 400 a 500 o Libre Caslon Text | Regular | mayúscula de 0,039 H, interletrado +0,08 em | Negro sobre tira de papel, después resaltada |

Rasgos: serif editorial de periódico, contraste moderado, "a" de doble piso. Mayúsculas y minúsculas. Comillas tipográficas curvas cuando cita un término.

## Composición

- **Imagen a sangre**, sin marco ni margen. El encuadre lo elige la cámara (escala de 1 a 2,4 sobre la imagen).
- **Rótulos, dos lógicas:** centrados en el cuadro (cajas y frases, centro a 0,50 W y a veces a 0,50 H) o al lado del sujeto, en el tercio superior izquierdo (a unos 0,28 W y de 0,35 a 0,43 H).
- **Caja amarilla:** alto 0,064 H (69 px), relleno lateral de 0,25 em, esquinas rectas, opaca, sin sombra. Va pegada a la imagen: se mueve con ella.
- **Caja gris:** #2a2726 casi opaca, mismas medidas, centrada fija en pantalla.
- **Tira de leyenda:** a la izquierda a media altura, **fija en pantalla** mientras la imagen se mueve.
- **Tira de paneles:** fondo #292629, panel central de 0,577 W a alto completo, calles de 0,016 W, paneles vecinos tapados por el gris al 85%. La tira entera se desliza junta.
- **Díptico:** dos imágenes a tope, costura en 0,494 W, sin calle.
- **Capas:** fondo gris (solo tiras), imágenes, velo de foco, tintes de color, anotaciones a mano, rótulos y cajas, firma fija arriba a la derecha.
- **Firma:** una marca propia arriba a la derecha, de 0,09 W de ancho, gris claro al 60 o 70%, fija todo el video.

## Tratamiento

- **Color selectivo:** el grabado queda en blanco y negro y una sola figura toma un color plano en **modo multiplicar**, recortado con la silueta exacta de la figura. Las líneas del buril quedan negras dentro del color. Una segunda figura secundaria puede ir en violeta, con mucha menos superficie.
- **Foco por oscurecimiento:** capa #29262a de 0 a 0,25 a 0,4 de opacidad sobre todo, menos la silueta del sujeto (borde nítido, no viñeta). El fondo queda al 65 a 80% de su luminancia.
- **Sin textura agregada:** la textura es la del grabado (trama del buril, craquelado del óleo). Sin grano, sin papel encima.

## Movimiento

Todo a 12 poses por segundo, con la fase reiniciada en cada escena. Valores en `../02-movimiento.md`:

- **Cámara:** alejarse para revelar (1,26 a 1,82 → 1 en 43 a 55 cuadros, `bezier(0.6, 0, 0.3, 1)`), paneos cortos y subidas. Curvas siempre con salida más larga que la entrada.
- **Espera:** acercamiento lento centrado de +0,7% por segundo. Si la escena viene de alejarse, sigue alejándose a -1,3% por segundo. Una escena del video, quieta de verdad.
- **Señalar:** óvalos blancos de 2 o 3 vueltas, círculos rojos, flechas con punta en "V", resaltador, caja que se barre, color que se pinta, foco.
- **Rótulo:** sube desde una máscara en 5 cuadros y se hunde en 5 al salir.
- **Nada flota, tiembla ni rota.**

## Transiciones

Cortes secos de un cuadro (T1). La escena nueva ya se está moviendo o arranca 2 a 4 cuadros después. Una vez por video, empuje vertical a través del corte (T7).

## Escena tipo (3,5 s)

| Cuadros | Qué pasa |
|---|---|
| 0 | Corte. La imagen ya está alejándose desde un detalle |
| 0 a 50 | Alejarse de 1,3 a 1,0 |
| 5 a 23 | Caja amarilla con el nombre se barre (18 cuadros). El texto se enciende con 3 a 5 de retraso |
| 3 a 18 | El color de la figura se pinta en diagonal (15 cuadros) |
| 50 a 105 | Espera con acercamiento lento de +0,7% por segundo |

Densidad: casi nunca más de dos cosas a la vez (cámara más una anotación).

## Qué necesita imagen

Los grabados, óleos y láminas, más la máscara de cada figura que se tiñe o queda en foco. Ver `../06-imagenes.md`: hay mucho grabado de dominio público, también argentino.

## Errores a evitar

- Teñir con color plano opaco en vez de multiplicar: tapa el dibujo.
- Viñeta difusa en lugar de foco con silueta.
- Óvalos perfectos de una sola vuelta.
- Rótulos largos: dos o tres palabras.
