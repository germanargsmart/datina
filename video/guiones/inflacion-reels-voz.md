# Voz: los dos reels de la inflación

Lo escribe `node scripts/guion-voz-inflacion-reels.mjs` con los datos de `src/datos/inflacion.json` (`scripts/preparar-inflacion.mjs`, bajados el 2026-12-16): no se edita a mano. Qué cambió respecto del texto que pasó el autor y por qué: el comienzo de ese programa.

## Reel 1: 13 ceros y la híper de 1989

En pantalla desde el primer cuadro: **¿Cuántos ceros le sacó la Argentina a su moneda?**

89 palabras, 30,5 s de voz con "Datina - voz grave" a 1,12 (grabada, con las pausas de esta tabla) y 34,7 s en total con el cierre.

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en | Recurso |
|---|---|---|---|---|---|---|
| 1 | El gancho | La Argentina le sacó 13 ceros a su moneda desde 1970. | La pregunta gigante sobre el Banco Central, y "13 CEROS" con su golpe | 0,3 s | 13 | La respuesta a la pregunta que está en pantalla |
| 2 | El gancho | Y 7 desde la vuelta de la democracia. | "desde 1970 · 7 en democracia" debajo del 13 | 0,4 s | 7 | El recorte en democracia |
| 3 | El fondo | Cuatro cambios de moneda distintos para borrar lo que fue sumando la inflación. | Peso ley 18.188 (1970): −2 ceros. Peso argentino (1983): −4 ceros. Austral (1985): −3 ceros. Peso (1992): −4 ceros | 0,8 s | Cuatro | Las cuatro monedas, con su billete |
| 4 | El fondo | Desde 1943, casi 8 de cada 10 años cerraron con al menos dos dígitos. | La línea de la inflación de cada año corre desde 1944, con el eje y sus cifras. "CASI 8 DE CADA 10 AÑOS" gigante, con "65 de 82 años con 10% o más" debajo, y el gráfico se acerca y se aleja | 0,4 s | 8 | Cuántos años vivimos con inflación alta |
| 5 | El giro | El pico llegó con la hiperinflación de 1989: cerca de 5.000 por ciento. | "1989 y 1990: no entran", el gráfico se aleja y aparece 4.923,5% con la foto de archivo | 0,5 s | 5.000 | El pico, con la foto de la época |
| 6 | Entonces | Entonces, en democracia, los precios se multiplicaron por más de 4.000 millones. | "x 4.000 MILLONES", lo que se multiplicaron los precios desde diciembre de 1983 | 0,9 s | 4.000 | Bajada: Entonces, con el multiplicador |
| 7 | Cierre | ¿Por qué creés que tuvimos tantos años de inflación? | La pregunta para los comentarios, grande y sola | 0,3 s |  | La pregunta que los datos no contestan |
| 8 | Cierre | Te leemos en los comentarios. | "Te leemos en los comentarios" debajo de la pregunta, con el Himno que entra | 0,3 s |  | El pedido de comentarios |
| 9 | Cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  | La firma |

## Reel 2: Perú, Uruguay y la Argentina

En pantalla desde el primer cuadro: **Perú y Uruguay domaron la inflación. ¿Y la Argentina?**

67 palabras, 22,2 s de voz con "Datina - voz grave" a 1,12 (grabada, con las pausas de esta tabla) y 26,4 s en total con el cierre.

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en | Recurso |
|---|---|---|---|---|---|---|
| 1 | El gancho | Perú también tuvo hiperinflación, igual que nosotros. | El titular gigante sobre el Banco Central, con las tres banderas | 0,3 s |  | El parecido, antes del contraste |
| 2 | El gancho | Mirá lo que pasó después en la región. | "Inflación de cada año, de 1997 a 2025" y entra el gráfico de líneas | 0,4 s |  | La promesa de lo que sigue |
| 3 | La región | Perú bajó la inflación y ya lleva 29 años seguidos de un dígito. | La línea roja de Perú con su bandera en la punta cae debajo de la raya del 10% y se queda: "Perú: 29 años seguidos" | 0,4 s | 29 | Perú, con su racha |
| 4 | La región | Uruguay, 22. | La línea de Uruguay con su bandera, debajo del 10% desde 2004: "Uruguay: 22 años seguidos" | 0,5 s | 22. | El vecino, con la suya |
| 5 | La región | En esos mismos 22 años, la Argentina estuvo debajo del 10% solo 2 veces. | El gráfico se aleja y la línea celeste de la Argentina se dispara. Marcados, 2004 y 2006: "Argentina: solo 2 años" | 0,3 s | 2 | El contraste, en el mismo lapso que Uruguay |
| 6 | La región | Y fueron años sueltos. | Los dos puntos de 2004 y 2006, separados | 0,9 s |  | El remate |
| 7 | Cierre | ¿Qué hicieron distinto Perú y Uruguay para sostener un dígito? | La pregunta para los comentarios, grande y sola | 0,3 s |  | La pregunta que los datos no contestan |
| 8 | Cierre | Te leemos en los comentarios. | "Te leemos en los comentarios" debajo de la pregunta, con el Himno que entra | 0,3 s |  | El pedido de comentarios |
| 9 | Cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  | La firma |

## Fuentes (van en la descripción)

- Precios de 1944 a 2006: INDEC, IPC, serie histórica empalmada desde 1943 (GBA), en datos.gob.ar. Variación de diciembre a diciembre.
- 2007 a 2016: IPC de San Luis (Dirección Provincial de Estadística y Censos), que el INDEC recomendó usar para esos años en su nota del 14/1/2016.
- 2017 a 2025: INDEC, IPC nacional. "Hoy": 2026-10.
- Perú y Uruguay: FMI, World Economic Outlook, inflación de fin de período (PCPIEPCH). Último año con 10% o más: Perú, 1996. Uruguay, 2003.
- Monedas: Ley 18.188, Ley 22.707, Decreto 1096/1985 y Decreto 2128/1991 (`datos/inflacion/monedas.csv`).
