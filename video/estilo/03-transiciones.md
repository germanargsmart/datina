# Catálogo de transiciones

Duraciones en cuadros a 30 por segundo. Medidas como fracción de W o H, con su valor en px a 1920x1080.

**Regla general:** ninguna referencia usa transiciones de presentación (giros, cubos, relojes, destellos, desenfoques de zoom de plantilla). Lo que no está en este catálogo no se usa. En particular, de `@remotion/transitions` solo sirven `slide()` adaptado a la cadencia y `fade()` para la familia B. `flip()`, `clockWipe()` e iris genéricos no.

## Qué transición usa cada familia

| Familia | Principal | Alternativas |
|---|---|---|
| A. Collage pop | Barrido partido por un corte (T2) | Empuje de escala (T3), corte a forma que crece (T4) |
| B. Archivo | Fundido encadenado largo (T5) | Corte en dos pasos (T6) |
| C. Grabado | Corte seco con entrada en movimiento (T1) | Empuje vertical a través del corte (T7) |
| D. Gráfico | No tiene: es una sola escena que se construye. Si hay varias, T1 |
| E. Mapas | Corte seco (T1) | Panel que sube (T8), zoom a color y corte por color (T9), paneo que acelera (T10), empuje vertical con desenfoque (T11), oscurecer y desenfocar (T12), corte por coincidencia del satélite al mapa gris (T15) |
| F. Años | Iris de anillos (T13) y desplazamiento continuo (T14) | — |

## T1. Corte seco con entrada en movimiento (C, E, todas)

- Corte de un cuadro, sin fundido ni cuadro negro.
- La escena nueva ya se está moviendo en su primer cuadro, o empieza a moverse 2 a 4 cuadros después, y se asienta en 15 a 24 cuadros (0,5 a 0,8 s).
- Los rótulos y anotaciones de la escena que sale se quitan antes del corte o se van con él. Nunca cruzan.

## T2. Barrido partido por un corte (A)

La transición más usada de la familia A (11 de 17 cortes de v6). Parece un movimiento de cámara lateral, pero en el medio hay un corte seco.

1. **Sale:** la escena se desliza en bloque hacia la izquierda acelerando durante 2 a 4 poses. Posición acumulada en fracción de W: 0, -0,009, -0,037, -0,14 (0, -17, -71, -269 px).
2. **Corte seco** en la pose siguiente.
3. **Entra:** la escena nueva ya está corrida en el mismo sentido y frena en 5 o 6 poses, avanzando en cada una alrededor de la mitad de lo que le falta. Posición en fracción de W: 0,252, 0,127, 0,069, 0,036, 0,015, 0,006, 0 (484, 244, 132, 69, 29, 12, 0 px).

- El recorrido total de entrada va de 0,16 a 0,51 W según la escena. 0,25 W es el típico.
- En 2 de cada 11 la dirección es la contraria (el contenido va hacia la derecha).
- Sin mezcla de imágenes ni desenfoque de movimiento, aunque el salto por pose sea de 0,13 W.

## T3. Empuje de escala (A)

1. **Sale:** la escena se agranda de 1 a 1,08 y a 1,2 en 2 o 3 poses.
2. **Corte seco.**
3. **Entra:** la escena nueva llega agrandada (1,6, o 2,5 si es un objeto que llena el cuadro) y se achica a 1 en 16 a 22 cuadros con `Easing.out(Easing.exp)`.

## T4. Corte a una forma que crece (A)

Corte seco a fondo blanco liso. Una cúpula de color plano (#aad78f) crece desde el borde inferior: `clipPath` circular con centro en el borde de abajo, radio de 0 a 0,75 W en 4 poses con freno exponencial. Encima se apilan objetos en tandas. Sirve como escena de paso de 1 s.

## T5. Fundido encadenado largo (B)

- Opacidad lineal de la escena nueva de 0 a 1 en **36 a 42 cuadros** (1,2 a 1,4 s), a 24 poses por segundo.
- Sin desenfoque ni cambio de escala propio: cada escena sigue con su cámara debajo.
- El objeto principal de la escena nueva puede empezar a entrar en la mitad del fundido (v4: el billete y las cabinas).
- Ocupa el 13% del tiempo del video. El video termina sin fundido a negro.

## T6. Corte en dos pasos (B)

Para cambiar de toma dentro de una misma composición: en un cuadro cambia el fondo y 3 cuadros después cambia el objeto principal. Da una sensación de "otra foto del mismo expediente".

## T7. Empuje vertical a través del corte (C)

1. Los últimos 10 cuadros de la escena que sale: baja 0,03 H (32 px) acelerando, con ease-in.
2. Corte seco.
3. La escena nueva entra 0,015 H (16 px) más arriba y termina de bajar en 7 cuadros con ease-out.

El movimiento parece uno solo que atraviesa el corte.

## T8. Panel que sube y tapa (E)

Un panel de papel del ancho total entra desde abajo con el borde superior recto y nítido, en 30 cuadros (claves en `02-movimiento.md`). Arranca a opacidad 0,45: la escena de abajo se ve a través. Termina opaco en 30 cuadros más. Sobre el panel viajan su texto y su foto. Lo que había debajo no se mueve.

## T9. Zoom hasta llenar de color y corte por color (E)

1. La cámara acelera hacia un elemento de color (por ejemplo una barra roja) hasta que el color llena la pantalla: 57 cuadros, escala 1 a 30 (claves en `02-movimiento.md`), con desenfoque de movimiento en los últimos 4 cuadros.
2. Unos 20 cuadros de color plano.
3. El color plano pasa a ser el interior de otra cosa (un país en un mapa): aparece un trazo por opacidad, el color vira al del país y la cámara se aleja hasta mostrar el mapa (90 cuadros, claves en `02-movimiento.md`).

Es la transición más espectacular del catálogo. Una por video como mucho.

## T10. Paneo que acelera y corte siguiendo una línea (E)

La cámara acelera durante 60 cuadros siguiendo una línea (por ejemplo una ruta punteada) y corta a otra escena donde la misma línea sigue en la misma dirección. La escena nueva se asienta en 14 cuadros.

## T11. Empuje vertical con desenfoque (E)

- Las dos escenas apiladas (la nueva arriba) se desplazan hacia abajo: `translateY` de 0 a 1,05 H en 16 cuadros con `Easing.bezier(0.3, 0, 0.6, 1)`.
- Desenfoque vertical fuerte en los cuadros intermedios (26 px en vertical, 0 en horizontal).
- Una franja oscura de 8 px entre las dos escenas.
- La escena nueva se asienta con un ajuste de escala de 1,03 a 1 en 5 cuadros.

## T12. Corte, oscurecer y desenfocar (E)

Corte seco a una escena que en 6 cuadros se oscurece (capa negra de 0 a 0,25) y se desenfoca (0 a 10 px), para que lo que entre encima (círculos con imágenes y rótulos) se lea. Cuando el foco vuelve, la capa y el desenfoque vuelven a 0 en 30 cuadros.

## T13. Iris de anillos (F)

Tres círculos llenos centrados, en orden: malva #a08282, rosa claro #c0adab y el color del papel #e1dbce. Cada uno crece de radio 0 hasta pasar las esquinas del cuadro en unos 0,18 s (5 cuadros a 30, 11 a 60) con entrada suave (`Easing.bezier(0.5, 0, 0.75, 0)`), y arrancan con 0,04 s de diferencia. El último, del color del papel, "abre" la escena. Un punto central de 0,014 H (#221914) queda por encima de los anillos y debajo del texto.

## T14. Desplazamiento continuo (F)

Sin cortes: todo el contenido sube como una página. Arranca de 0 y acelera en 0,24 s hasta 1,07 H por segundo (0,018 H por cuadro a 60, unos 1150 px por segundo a 1080), y después sigue constante. Los elementos fijos salen por su lado (un encabezado se desliza 0,3 H hacia la izquierda en 0,16 s).

## T15. Corte por coincidencia (E)

Del satélite al mapa gris con el mismo encuadre. La cámara se aleja y, en su pose más rápida, una imagen cambia por la otra sin que el país se mueva de lugar. Es la receta que Chris Moran mostró sobre un video de Vox (`fuentes/informe-v8-instagram-atencion.md`, punto 6). El autor la eligió el 15 de diciembre de 2026 entre tres pruebas (`src/videos/corte-coincidencia/`, `PruebaCorteAlejarse`). **Los valores son nuestros:** no se midieron en el video de Vox.

1. **El mismo encuadre:** las dos imágenes salen de la misma proyección (`useMapaGris`) y van dentro de la misma capa que se agranda. El papel, la cuadrícula y la firma quedan quietos afuera.
2. **Una sola escala para las dos, de pose en pose:** de 1,8 a 1 en 12 poses (30 cuadros), repartida en proporción (logarítmica). Al empezar cada pose vale 1,8, 1,769, 1,697 y 1,563 en el satélite, y 1,406, 1,28, 1,186, 1,118, 1,073, 1,042, 1,021, 1,009 y 1 en el mapa gris.
3. **Corte seco** en la pose del salto más grande, de 1,563 a 1,406 (un 11%, como el empuje de escala T3), después de 3 poses acelerando. Sin fundido ni desenfoque.
4. **Frena en 8 poses** (unos 20 cuadros, como la entrada de T3) hasta escala 1, el lugar de siempre del mapa gris.

- **Alejarse, no acercarse:** con la imagen de la NASA de hoy, acercarse deja solo un 2,5% en el corte (más lejos que 1 / 1,15 asoma arriba el borde norte de la imagen), y el corte se nota.
- **Todavía no está en ningún video:** reemplazaría el fundido de 14 cuadros del satélite al mapa gris (`FUNDIDO` de `ArranqueSatelite`), que usan NatalidadCompleto, NatalidadPreguntas, NatalidadPrueba y NatalidadCorto.
