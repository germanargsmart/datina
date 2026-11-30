# Familia A: collage pop

**Referencia:** v6 (explicativo de 69 s, 17 escenas). Informe: `../fuentes/informe-v6-collage-pop.md`.

**Qué es:** collage editorial de recortes de fotos en blanco y negro con grano, donde un solo objeto por escena va en naranja-rojo, sobre hojas de papel arrugado y cuadriculado, con medios círculos de color plano, semitono, fotocopia y cinta adhesiva. Manos recortadas entran a "hacer" cosas. Tono tranquilo y de lectura, con humor.

## Paleta

| Papel | Hex | Proporción |
|---|---|---|
| Blanco de fondo | #fefefe a #ffffff | 16% |
| Papel arrugado | #e8e7e9 / #eae8ec / #efeef0 | 24% |
| Papel gris y arrugas | #dddfdd | 13% |
| Cuadrícula | fondo #dadbe2 a #f1f3fb, líneas gris azuladas | 9% |
| **Naranja-rojo del objeto héroe** | #e6572a a #ff6a4e (sombra #bb2f0d, luz #f4683a) | 2 a 4% |
| Verde de forma plana | #aad78f, claro #ddefd2 | 3 a 6% |
| Salmón de forma plana | #e9b1a0 | 4% |
| Rosa del círculo cuadriculado | #ffdacf a #ffe8e0, líneas #d16a42 | 7% |
| Cinta oliva | #beba74, sombra #8c8c4d | 4% |
| Fotocopia oscura | #3a241b / #4b231a | 5% |
| Texto | #0d0b0e (casi negro) | menos de 1% |
| Retrato en dos tonos | sombras #471000 a #521706, luces hasta #ff8a5c | — |

Solo el 7,5% de los píxeles es saturado. Las formas de fondo son planas y en modo multiplicar. El naranja-rojo va **solo** en el objeto del que se habla (el techo de la casa, la puerta del banco, el globo).

## Tipografía

| Texto | Alternativa abierta | Peso | Tamaño (1080) | Notas |
|---|---|---|---|---|
| Titular | **Inter Tight** | 700 | mayúscula de 0,082 H (89 px), cuerpo unos 123 px | Interletrado -0,02 em, interlínea 0,93 del cuerpo. Tipo oración. Sin caja detrás |
| Titular secundario | Inter Tight | 700 | mayúscula de 0,061 a 0,064 H | — |
| Etiqueta de pincel | **Montserrat** o Inter | 600 a 700 | mayúscula de 0,033 H | Mayúsculas blancas, interletrado +0,1 em, sobre pincelada negra |
| Signo grande | **Bodoni Moda** o Playfair Display | 900 | 0,33 H de alto | Un "?" negro gigante como golpe visual |
| Texto chico | Inter | 300 a 700 | mayúscula de 0,033 a 0,044 H | — |

Una sola familia en un solo peso para todos los titulares. Un truco medido: la primera palabra de una línea puede ir precedida de un guion bajo grueso como barra ("_investment").

## Composición

- **Capas:** fondo blanco o cartulina verde, una o dos hojas de papel que no llenan el cuadro (dejan bordes blancos de 0,1 a 0,15 W), formas planas cortadas por el borde de las hojas, bloques de semitono o fotocopia, recortes, texto, y encima cintas, flechas, estrellas y marcas "×" y "+".
- **Titular:** en bandera a la izquierda, entre 0,15 y 0,21 W, con la primera línea entre 0,21 y 0,31 H.
- **Sujeto:** en la mitad derecha (de 0,55 a 0,75 W). Si el texto va arriba a la derecha, el sujeto va a la izquierda.
- **Los recortes cruzan los bordes:** la persona entra cortada por abajo, las manos desde el borde.
- **Escala del héroe:** de 0,4 a 0,7 H de alto.
- **Suelo:** una línea de horizonte de tinta negra con una mancha en un extremo, a media altura.

## Textura

Detalle de cada una en `../04-texturas.md`: papel arrugado con hervido, cuadrícula de 0,023 H, semitono negro rotado 33° multiplicado sobre los medios círculos, semitono de cuatro colores en filas de casas, fotocopia con rayas de escáner, sombras granuladas solo en papeles sueltos y objetos, cinta oliva, pincelada negra. Grano monocromo general al 4 a 6%. Sin viñeta ni desenfoque de movimiento.

## Movimiento

- **12 poses por segundo, grilla global para todo el video.**
- **Hervido** encima: cada 15 cuadros cambia el escaneo del papel y las formas y cintas giran o tiemblan un poco. Una segunda capa puede hervir desfasada medio golpe.
- **Entradas:** desde un borde con freno exponencial, a veces con un rebote del 10 al 37% (una vez por escena como mucho).
- **Titular:** aparece grande sobre el sujeto y salta a su lugar en 2 poses, sin interpolar.
- **Manos:** entran desde fuera del cuadro en 10 a 15 cuadros, quedan quietas mientras actúan (dejar un billete, señalar, levantar, tirar de una soga) y salen.
- **Formas planas:** crecen desde su centro o desde un borde en 8 a 10 cuadros y después hierven.
- Valores exactos en `../02-movimiento.md`.

## Transiciones

Barrido partido por un corte (T2) en casi todos los cambios. Empuje de escala (T3) para entrar a un objeto grande. Corte a una forma que crece (T4) para una escena de paso.

## Escena tipo (4 s)

| Cuadros | Qué pasa |
|---|---|
| 0 a 15 | Entra la escena con el barrido (6 poses de freno) |
| 10 a 20 | Crece un medio círculo detrás del sujeto |
| 15 a 28 | Sube el sujeto desde abajo y frena seco |
| 36 | Aparece el titular grande sobre el sujeto |
| 44 | Salta a una pose intermedia |
| 49 | Queda en bandera arriba a la izquierda |
| 50 a 110 | Espera: hervido cada 15 cuadros y una acción chica (una mano, una flecha) |
| 110 a 120 | Sale con el barrido |

## Qué necesita imagen

Todo lo fotográfico: personas, manos en distintas poses (señalar, sostener, agarrar), objetos, edificios, billetes. También los escaneos de papel arrugado y cuadriculado (3 o 4 variantes para el hervido). Ver `../06-imagenes.md`.

## Errores a evitar

- Más de un objeto en color por escena.
- Interpolar el salto del titular.
- Sombras lisas: tienen que ser granuladas.
- Papel que no hierve, o que hierve a 12 por segundo en vez de 2.
- Desenfoque de movimiento en los barridos.
