# Voz: inflación, los ceros de la moneda

Lo escribe `node scripts/guion-voz-inflacion-ceros.mjs` con los datos de `src/datos/inflacion.json` (`scripts/preparar-inflacion.mjs`, bajados el 2026-12-16): no se edita a mano. La premisa y las fuentes están en los dos programas.

161 palabras, unos 60 s de voz con Claudio Antoci a 1,12, y unos 63 s con las pausas de la partitura (antes del Himno).

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en | Recurso |
|---|---|---|---|---|---|---|
| 1 | La pregunta | ¿Cuántos ceros le sacó la Argentina a su moneda? | La pregunta entera sobre un billete viejo lleno de ceros, desde el primer cuadro | 0,3 s |  | La pregunta del título |
| 2 | La pregunta | 13 desde 1970, y 7 desde la vuelta de la democracia. | "13 ceros" con su golpe de sello, y se encienden 7 con 10/12/1983 arriba | 0,4 s | 7 | La respuesta con su tamaño, enseguida, y el recorte en democracia |
| 3 | La pregunta | Un peso de hoy equivale a diez millones de los de fines de 1983. | 10.000.000: se tachan los ceros hasta que queda $1 | 0,4 s | millones | La escala, desde 1983 |
| 4 | La pregunta | Pero uno de aquellos compraba lo que ahora cuesta 416. | Un billete de 1 peso argentino de 1983 en una balanza contra $416 de hoy en billetes actuales | 0,4 s | 416 | Lo que compraba un peso (pregunta de Camila, 16/12/2026) |
| 5 | La pregunta | Y todo el efectivo de entonces, hoy suma unos 6.600 pesos. | Una montaña con los 66.138 millones de pesos argentinos que circulaban el 31/12/1983, que se achica hasta $6.600 de hoy | 0,3 s | 6.600 | Toda la plata de 1983, hoy (BCRA, Memoria 1983) |
| 6 | La pregunta | No alcanza ni para 7 viajes en colectivo. | 7 boletos de colectivo de la Ciudad de Buenos Aires ($996,6 desde 01/12/2026): el último queda sin pagar | 0,7 s | 7 | En algo de todos los días |
| 7 | El problema de fondo | Cada moneda nueva vino a borrar lo que sumó la inflación. | Los billetes de cada moneda, del de 1969 al de 1992, entran uno detrás del otro | 0,3 s |  | El problema de fondo: por qué se sacan ceros |
| 8 | El problema de fondo | Hay datos oficiales de precios desde 1943. | Una etiqueta de precio de 1943, con "IPC oficial, serie histórica" abajo (el INDEC nació en 1968) | 0,3 s |  | La prueba, con la fuente en pantalla |
| 9 | El problema de fondo | En casi 8 de cada 10 años, tuvimos subas de al menos dos dígitos. | Una grilla de 82 cuadritos, uno por año desde 1944: se pintan los 65 de dos dígitos o más | 0,8 s | dígitos | Cuántos años vivimos con inflación |
| 10 | El giro | Entre el austral y el peso actual, llegó la hiperinflación. | El austral (1985, −3 ceros), el pico de 1989 (4.923,5%) y el peso (1992, −4 ceros) | 0,7 s |  | Los dos cambios, con la hiperinflación en el medio |
| 11 | El contraste regional | Perú también la tuvo, pero ya lleva 29 años con un dígito. | El mapa de la región con el último año de dos dígitos de cada país (Chile, 2022; Brasil, 2021; Uruguay, 2003; Paraguay, 2006; Bolivia, 2025; Perú, 1996; Colombia, 2022; México, 1999). Perú se enciende: hiperinflación en 1988, 1989, 1990 | 0,4 s |  | El contraste regional: Perú también tuvo hiperinflación |
| 12 | El contraste regional | Uruguay, 22. | Las rachas, a fin de cada año (diciembre contra diciembre): Perú 29 años seguidos, Uruguay 22 | 0,4 s | 22 | El vecino, con su racha |
| 13 | El contraste regional | En esos mismos 22 años, la Argentina estuvo así solo 2 veces. | Debajo de Uruguay, la línea 2004-2025 de la Argentina con sus 22 cuadritos: 2 sin pintar (no es una racha, son años sueltos) | 0,8 s |  | El contraste, en el mismo lapso que Uruguay |
| 14 | Entonces | Entonces, en democracia, los precios se multiplicaron por más de 4.000 millones. | "x 4.000 millones" sobre una lluvia de billetes de todas las monedas, con 10/12/1983 y 10/2026 abajo | 0,8 s | millones | Bajada: Entonces, con un dato nuevo |
| 15 | Cierre | ¿Por qué creés que tuvimos tantos años de inflación? | La pregunta para los comentarios, con el Himno que entra | 0,3 s |  | La pregunta que los datos no contestan |
| 16 | Cierre | Te leemos en los comentarios. | "Te leemos en los comentarios" se escribe debajo de la pregunta | 0,3 s |  | El pedido de comentarios |
| 17 | Cierre | Más datos, en Datina. | Datina y el sol |  |  | El llamado a Datina |

## Fuentes (van en la descripción)

- Precios de 1944 a 2006: INDEC, IPC, serie histórica empalmada desde 1943 (GBA), en datos.gob.ar (Ministerio de Economía). Variación de diciembre a diciembre.
- 2007 a 2016: IPC de San Luis (Dirección Provincial de Estadística y Censos), que el INDEC recomendó usar para esos años en su nota del 14/1/2016.
- 2017 a 2025: INDEC, IPC nacional. "Hoy": 2026-10.
- Otros países: FMI, World Economic Outlook, inflación de fin de período (PCPIEPCH), de 1980 a 2025. Uruguay, último año con 10% o más: 2003. Perú: 1996.
- Monedas: Ley 18.188, Ley 22.707, Decreto 1096/1985 y Decreto 2128/1991 (`datos/inflacion/monedas.csv`).
