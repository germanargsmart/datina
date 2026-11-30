# Familia B: archivo y tablero

**Referencia:** v4 (49 s, 7 escenas). Informe: `../fuentes/informe-v4-archivo-tablero.md`.

**Qué es:** un expediente de detective. Recortes de fotos en grises (mapa, documentos, objetos, credenciales) sobre papel kraft o sepia, con cinta, chinches rojas, sellos de goma, rótulos a máquina de escribir e hilo rojo que une las pistas. Tranquilo y de archivo: entradas rápidas, pausas largas.

## Paleta

| Papel | Hex |
|---|---|
| Kraft del fondo | #ccb89e (de #b5a289 a #d1bda3) |
| Crema de cuaderno | #d4c9b8. Crema de portada #e7dac0 |
| Carpeta kraft | #a18361 |
| Papel negro de fondo | #302e2a |
| Diario | #b1a389 |
| Tiras de rótulo | #e0d6c1, #cdc5b6, #d4cec9, #cfcac1 |
| Tinta de máquina | #443c2d (marrón muy oscuro) |
| Contorno de mapa | #261f1a. Relleno #a6a095 |
| **Rojo de chinche** | #b93b2c |
| **Rojo de sello** | #98463d a #b55c51 |
| **Rojo de hilo** | #9c4337 (más saturado en un tablero: #c51c26) |
| Ocre de cinta y mapa | #b08b4c, #b38839 |
| Cinta de enmascarar | #c5b38e |

**Regla:** todo lo fotográfico en grises (saturación menor al 15%). El color va solo en el papel (sepia), el ocre y el rojo. Sin grano agregado.

## Tipografía

| Texto | Alternativa abierta | Peso | Tamaño (altura de mayúscula, 1080) |
|---|---|---|---|
| Título de portada | **Bebas Neue** u **Oswald** 700 | Negra, mayúsculas | 0,15 a 0,18 H |
| Palabra en tira ("BILLING") | **Anton** u Oswald 700 | Negra, mayúsculas | 0,05 a 0,073 H |
| Sello | Oswald 700 o Bebas Neue | Negra, mayúsculas, dentro de doble marco | letras de 0,05 a 0,065 H |
| Rótulo a máquina | **Courier Prime** o **Special Elite** | Regular | 0,026 a 0,045 H. En el original llega a 0,018 H, demasiado chico para un celular: usar 0,026 H como mínimo |

La máquina de escribir lleva un desenfoque de 0,3 px y una opacidad que varía por letra entre 0,8 y 1.

## Composición

- **Un objeto principal por escena**, grande (0,45 a 0,60 W) y algo descentrado. Toca o cruza los bordes.
- **Rótulo** en una tira de papel en el tercio inferior, debajo o al costado del objeto. Rotado -5° a +6°.
- **Sello** en una esquina libre del tercio derecho, rotado +6° a +11°.
- **Capas:** papel de fondo (a veces dos, como un cuaderno abierto), papeles intermedios (diario, mapa, carpeta), objeto principal, papeles chicos y cinta, sellos, hilo y chinches.
- **Chinches** de 0,031 H.

## Movimiento

**Cadencia mixta**, el rasgo propio de esta familia:

- **A 24 poses por segundo** (se repite un cuadro de cada 5): la cámara, los fundidos y los deslizamientos del objeto principal. `f24 = Math.floor(frame * 24 / 30)`.
- **A 12 poses por segundo**: las entradas secundarias "de mesa" (un objeto chico, un cable, una silla), la escritura, el sello que cae y el hilo. `f12 = Math.floor(frame * 12 / 30)`.
- Las dos conviven en el mismo plano.

Orden fijo dentro de cada escena:

1. Entra el objeto principal desde un borde: 30 a 45 cuadros con easeOutSine.
2. Cae o sube la tira con el rótulo (lineal y parada seca, o se escribe letra por letra).
3. Brotan las chinches de a una, cada vez más seguido.
4. Se estampa el sello: fundido de 10 cuadros, o cae acelerando en 13 cuadros y aterriza seco.
5. Se tiende el hilo rojo entre chinches.
6. Pausa de 1 a 3 s con empuje de cámara de +1,7% por segundo.

## Transiciones

Fundido encadenado lineal de 36 a 42 cuadros (T5). El objeto de la escena nueva puede empezar a entrar en la mitad del fundido. Para cambiar de toma dentro de la misma escena, corte en dos pasos (T6).

## Escena tipo (7 s, más 1,3 s de fundido)

| Cuadros | Qué pasa |
|---|---|
| 0 a 45 | Entra el mapa desde la derecha (easeOutSine, 24 poses) |
| 30 a 49 | Cae la tira "Chaco, 2024" desde arriba, lineal |
| 64 a 117 | 18 chinches brotan, de 6 a 2 cuadros entre una y otra |
| 100 a 110 | Sello por fundido |
| 168 a 204 | Hilos rojos desde un nudo central hacia las chinches |
| 60 a 210 | Empuje de cámara lineal de +12% |
| 210 a 250 | Fundido encadenado a la escena siguiente |

## Qué necesita imagen

Los objetos y documentos fotografiados (en Datina: un mapa provincial, una boleta, una foto de archivo) y los escaneos de papel kraft. Los mapas provinciales se pueden hacer en SVG con el contorno grueso y la trama de rombos. Ver `../06-imagenes.md`.

## Errores a evitar

- Texto dentro de las fotos que cambia entre cuadros (en el original pasa porque parecen clips generados): escribir todo el texto con tipografías reales.
- Fotos de objetos en color.
- Todo a la misma cadencia: la mezcla de 24 y 12 es el carácter.
- Fundidos cortos.
