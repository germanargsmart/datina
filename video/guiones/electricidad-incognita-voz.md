# Guion para leer: ¿Quién usa más electricidad en la Argentina?

Lo escribe `node scripts/guion-voz-electricidad-incognita.mjs` con la tabla del sitio: no se edita a mano.

**Solo texto.** No hay voz grabada ni video. Usa la plantilla de la incógnita del informe v9: la respuesta falta hasta el final.

## La voz, de corrido

¿Quién usa más electricidad en la Argentina?

Imaginá el consumo de 2025 repartido en 100 enchufes.

Las industrias y los grandes comercios ocupan 26.

Locales y talleres chicos, y luces de la calle, 27.

Quedan 47, todos en un mismo lugar.

Las casas.

Entonces: los hogares, sumados, usan casi tanto como el resto del país.

¿Pensabas que era la industria?

Te leemos.

Estos y otros datos, encontralos en la página de datina.com.ar.

72 palabras, unos 33 s de voz y 37 s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: un tablero de 100 enchufes que se ocupa por partes. Es el gráfico.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | La pregunta | ¿Quién usa más electricidad en la Argentina? | Un tablero de 100 enchufes. 53 con algo enchufado y, en el bloque más grande, vacío, un "?" | 1,5 s |  |
| 2 | El total | Imaginá el consumo de 2025 repartido en 100 enchufes. | Se desenchufa todo. Arriba, en grande: "Electricidad usada en 2025", y más chico: "141.251 GWh = 100 enchufes" | 0,8 s | 100 |
| 3 | La parte más chica | Las industrias y los grandes comercios ocupan 26. | Se enchufan 26: "Industrias y grandes comercios, 25,8%" | 1 s | 26. |
| 4 | La que sigue | Locales y talleres chicos, y luces de la calle, 27. | Se enchufan otros 27: "Comercios, servicios y talleres chicos, clubes y alumbrado público, 27,2%" | 1 s | 27. |
| 5 | Lo que falta | Quedan 47, todos en un mismo lugar. | Solo el bloque vacío, con el "?" y "47 enchufes". Nada más se mueve | 1,3 s | lugar. |
| 6 | La respuesta | Las casas. | Se enchufan los 47 juntos: "Hogares, 47%" | 1,3 s | casas. |
| 7 | Qué significa | Entonces: los hogares, sumados, usan casi tanto como el resto del país. | La pregunta del título cambia por "Los hogares, sumados, usan casi tanta electricidad como el resto del país" y queda quieta. Debajo, los enchufes en dos bloques: 47 y 53 | 1,5 s | país. |
| 8 | Cierre | ¿Pensabas que era la industria? | La pregunta para los comentarios, grande y sola | 0,3 s |  |
| 9 | Cierre | Te leemos. | "Te leemos en los comentarios", debajo | 0,3 s |  |
| 10 | Cierre | Estos y otros datos, encontralos en la página de datina.com.ar. | El sol con la frase escrita, cada renglón con su palabra, y el Himno |  |  |

Abajo, todo el video: "Fuente: CAMMESA (2025)".

## Las cifras

Demanda de electricidad de 2025, 141.251 GWh (CAMMESA, Informe Síntesis Mensual). Tabla del sitio: `electricidad_sectores.csv`.

| Parte | Del total | GWh | La voz dice |
|---|---|---|---|
| Industrias y grandes comercios (demandas de 300 kW o más) | 25,8% | 36.398 | 26 |
| Comercios, servicios y talleres de menos de 300 kW, clubes y alumbrado público | 27,2% | 38.461 | 27 |
| Hogares | 47% | 66.392 | 47 |

## Lo que hay que saber antes de publicar

- CAMMESA no separa a la industria sola. La junta con los grandes comercios, y a los talleres chicos los cuenta con los locales. Por eso la voz nombra a los dos en cada frase, y no se puede decir "la industria usa 26".
- El total del país no incluye Tierra del Fuego: CAMMESA no la informa.
- Cuenta la electricidad que pasa por la red. La que una fábrica genera para sí misma no está.
- "Sumados" es a propósito: son todas las casas del país, no una casa contra una fábrica.
- Es solo electricidad. No dice cuánta energía usa cada uno en total (las industrias también usan gas) ni que los hogares gasten de más.
- Cambia mucho entre provincias. Es el promedio del país, y la diferencia puede ser otro video.
