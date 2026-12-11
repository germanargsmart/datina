# Escenas: ¿Dónde se gana más? (40 segundos, con la voz del autor)

**Estado:** propuesta del 11 de diciembre de 2026, no se va a programar: ese mismo día el autor eligió natalidad como tema del primer video con voz (`../estilo/07-datina.md`, "Video con voz, estilo Vox"). Queda como ejemplo del método.
**Voz:** la grabación del autor (`public/voz/salarios-40s.m4a`, 45 segundos) y el momento de cada palabra en `src/datos/salarios-40s-palabras.json` (`node scripts/transcribir-voz.mjs`).
**Texto que se lee:** `salarios-40s-voz.md`.
**Boceto de la escena 6:** `out/boceto-40s-horizontal.png` y `out/boceto-40s-vertical.png` (composiciones `BocetoSalarios40Horizontal` y `BocetoSalarios40Vertical`).

## El estilo

El de la referencia de RandomAI ("Vox-Style Motion Graphics", desde 7:29), con los colores de Datina:

- Papel crema cuadriculado de fondo (el de la familia D, ya hecho: `Papel` y `Cuadricula`).
- Tarjetas y barras de **papel rasgado**, con una sombra corta, apenas giradas.
- Titular en **serif cursiva negra** (Playfair Display) con la palabra clave **resaltada en sol**, como un marcador.
- Rótulos en **letra condensada negra** (Anton) y cifras y fuente **a máquina** (Courier Prime).
- Un solo acento por escena: celeste o sol. Nada de rojo.
- La **fuente siempre abajo**, chica, a máquina, y la firma de Datina arriba a la derecha.
- Todo a 12 poses por segundo, cortes secos, cada cosa entra con su palabra y después queda quieta.
- **Sin fotos.** La referencia usa fotos recortadas (billetes, un avión), pero acá no hacen falta: el recibo, el mapa y las barras salen del código. Así no hay licencias que buscar ni billetes de verdad.

## Las escenas

Cada escena entra con la palabra marcada en **negrita**. Los segundos son los de la grabación y son aproximados: el código busca cada palabra por su texto y, si no la encuentra, frena.

| # | Voz | Entra con | Qué se ve |
|---|---|---|---|
| 1 | "¿Dónde se gana más en un empleo privado registrado?" (0 a 5 s) | **¿Dónde** | Papel cuadriculado vacío. El titular se escribe en serif cursiva y en **registrado** el marcador sol pasa por debajo de "empleo privado registrado" |
| 2 | "Depende mucho de la provincia." (5,6 a 7,7 s) | **provincia** | El mapa de las 24 jurisdicciones, recortado en papel, cae sobre la mesa con una sombra |
| 3 | "En mayo de 2026, el salario bruto promedio fue de 2,2 millones de pesos por mes en todo el país." (7,8 a 13,9 s) | **mayo**, **2,2** | En **mayo** un sello a máquina: "MAYO DE 2026". En **2,2** entra una tira de papel tipo recibo con "Salario bruto promedio, todo el país" y la cifra exacta que se escribe a máquina. "pesos por mes" abajo |
| 4 | "En Neuquén fue de 4,1 millones, 1,9 veces el valor del país." (14 a 21,6 s) | **Neuquén**, **4,1**, **1,9** | Vuelve el mapa: Neuquén se levanta del papel en sol. En **4,1**, su cifra exacta a máquina. En **1,9**, dos barras rasgadas: el país en celeste y Neuquén en celeste fuerte, que crece hasta casi el doble. "1,9 veces" con el marcador |
| 5 | "Las cuatro jurisdicciones que más pagan están en la Patagonia." (22,6 a 25,9 s) | **cuatro**, **Patagonia** | En el mapa se levantan las cuatro de a una (Neuquén, Santa Cruz, Chubut y Tierra del Fuego), en celeste. En **Patagonia**, un rótulo condensado "PATAGONIA" a su lado. Solo si las cuatro son de la Patagonia (lo controla el código, como hoy) |
| 6 | "En el otro extremo está Santiago del Estero, con 1,4 millones. En Neuquén se gana tres veces lo que se gana en Santiago del Estero." (26,4 a 33,5 s) | **Santiago**, **1,4**, **tres** | Es el boceto. En **Santiago**, la barra de Santiago del Estero al lado de la de Neuquén. En **1,4**, su cifra. En **tres**, sobre la barra de Santiago caen otras dos iguales, apiladas, hasta la altura de Neuquén. Titular: "En Neuquén se gana 3 veces lo que en Santiago del Estero", con "3 veces" en sol |
| 7 | "Y si descontamos la inflación, en todo el país se gana 12 por ciento menos que en mayo de 2017." (34,7 a 39,9 s) | **inflación**, **12**, **2017** | Corte a papel limpio. Una línea celeste se dibuja de 2017 a 2026: el salario del país descontada la inflación. En **12**, un sello "−12%" en el último punto. En **2017**, el primer punto se marca con su mes. En pantalla dice "descontada la inflación", como el sitio |
| 8 | "Datina. Las 24 Argentinas en números." (39,9 a 44 s) | **Datina** | El cierre con el sol que ya existe (`CierreSol`, 5 segundos) |

## Duración

La voz dura 44 segundos. Sin tocar la grabación, el video se acerca a 40 si se acortan dos silencios: los 2,5 segundos entre "Datina." y "Las 24 Argentinas" y los 2 segundos antes de "Y si descontamos". Cada frase va en su propio tramo de audio, así los tiempos de las palabras siguen valiendo.

## Controles que lleva el código

- Las cifras en pantalla salen de `salarios.json`. Si el mes de los datos no es el de la grabación (mayo de 2026), el video no se arma: la voz diría un dato viejo.
- Cada momento se busca por la palabra ("Neuquén", "tres", "2017"), no por el segundo. Si Whisper no la encuentra, frena.
- Los tiempos que da Whisper al comienzo de una frase se controlan con el volumen de la grabación: el primer medio segundo es silencio y Whisper pone "¿Dónde" a los 0,03 s.

## Decisiones del autor

1. Formato principal: horizontal (YouTube, como la referencia) o vertical (Instagram, como el video de salarios anterior).
2. La caída del 12%: en celeste con un sello, o en rojo (la regla del 1 de diciembre pide solo celeste y sol).
3. Música y efectos (papel, máquina de escribir, sello): sí o no.
4. El recibo de sueldo de las escenas 3 y 4: la regla de imágenes dice "nunca documentos". Este no es una foto ni copia un recibo real, es una tarjeta de papel dibujada que dice "recibo" solo por la forma.
5. La grabación en git: si se sube, otra sesión puede volver a armar el video. Si no, queda solo en esta computadora.
