# Guion para leer: ¿Quién nos compra y qué se lleva?

Lo escribe `node scripts/guion-voz-compradores-incognita.mjs` con las tablas del sitio: no se edita a mano.

**Voz grabada el 19/12/2026** con "Datina - voz grave", velocidad 1,12, y las pausas de la tabla (31,4 s de voz). Si cambia una palabra hay que grabar de nuevo, que gasta crédito. El video es CompradoresReel (`src/videos/compradores-reel/`). Usa la plantilla de la incógnita del informe v9: qué se lleva el mayor comprador falta hasta el final. Va en pareja con "¿Qué vendemos los argentinos al mundo?".

## La voz, de corrido

¿Quién nos compra y qué se lleva?

En 2025, China vino, sobre todo, por soja.

Estados Unidos, por petróleo.

Suiza, por oro y plata.

Pero nadie nos compra tanto como Brasil.

Y lo que más se lleva son:

Autos, camionetas y autopartes.

Entonces: el mayor cliente es un vecino, y busca, sobre todo, productos de fábrica.

¿Vos qué pensabas que era?

Te leemos.

Más datos, en Datina.

67 palabras, unos 30 s de voz y 35 s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: un globo que gira de un país a otro. Cada silueta se llena con lo que más compró, hasta la parte que eso pesó en su compra.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | La pregunta | ¿Quién nos compra y qué se lleva? | Sobre azul, un globo terráqueo que gira, con la Argentina en amarillo y un "?" en otros países | 1,5 s |  |
| 2 | El que todos esperan | En 2025, China vino, sobre todo, por soja. | El globo gira hasta China, sobre amarillo. Arriba, en todas las escenas de países: "Lo que más compró cada uno, 2025". La silueta se llena de vainas hasta la mitad, que es lo que pesó la soja: "Soja y otras semillas, 51% de lo que compró" | 1,6 s | soja. |
| 3 | El que sigue | Estados Unidos, por petróleo. | El globo cruza el Pacífico, sobre celeste. La silueta se llena de barriles en la misma proporción: "Petróleo crudo, 44,7% de lo que compró" | 1,5 s | petróleo. |
| 4 | El raro | Suiza, por oro y plata. | El globo se acerca mucho, sobre azul. La silueta se llena casi entera de lingotes: "Oro, plata y otros metales preciosos, 98,1% de lo que compró" | 1,3 s | oro |
| 5 | Quién es el primero | Pero nadie nos compra tanto como Brasil. | El globo se aleja y vuelve al vecino, sobre celeste: Brasil, pegado a la Argentina y todavía vacío. "14,7% de todo lo exportado" y "El que más compró todos los años desde 1991, entre los países informados" | 1,5 s | Brasil. |
| 6 | Lo que falta | Y lo que más se lleva son: | La silueta de Brasil vacía, con un "?" adentro. Nada más se mueve | 1,3 s |  |
| 7 | La respuesta | Autos, camionetas y autopartes. | Brasil se llena de golpe de camionetas: "Vehículos y autopartes, 43,9% de lo que compró" | 1,4 s | Autos, |
| 8 | Qué significa | Entonces: el mayor cliente es un vecino, y busca, sobre todo, productos de fábrica. | Se escribe "El mayor cliente es un vecino, y busca, sobre todo, productos de fábrica". Debajo, sobre hueso, los cinco mayores compradores con su barra y su producto principal: Brasil 14,7%, China 10,5%, Estados Unidos 9%, Chile 7,2%, India 5,5% | 1,7 s | vecino, |
| 9 | Cierre | ¿Vos qué pensabas que era? | Sobre amarillo, la pregunta para los comentarios, grande | 0,3 s |  |
| 10 | Cierre | Te leemos. | "Te leemos en los comentarios", debajo | 0,3 s |  |
| 11 | Cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  |

Abajo, todo el video: "Fuente: INDEC (2025)".

## Las cifras

Exportaciones argentinas de bienes de 2025, por valor. Tablas del sitio: `rutas_exportaciones.csv` y `comercio_socios_historia.csv`.

| País | De todo lo exportado | Millones de dólares | Lo que más compró | De lo que compró | Lo segundo |
|---|---|---|---|---|---|
| Brasil | 14,7% | 12.769 | Material de transporte terrestre | 43,9% | Cereales (11,4%) |
| China | 10,5% | 9.117 | Semillas y frutos oleaginosos | 51% | Carnes y sus preparados (21,2%) |
| Estados Unidos | 9% | 7.797 | Petróleo crudo | 44,7% | Metales comunes y sus manufacturas (8,8%) |
| Suiza | 2,4% | 2.058 | Piedras, metales preciosos y sus manufacturas | 98,1% | Carnes y sus preparados (0,9%) |

## Lo que hay que saber antes de publicar

- **"El que más" es por valor, no por peso ni por cantidad de productos.**
- **1991 es donde empieza la tabla,** no el año en que Brasil pasó al primer lugar. Fue el mayor comprador en los 35 años.
- **"Sobre todo, productos de fábrica":** las manufacturas industriales son 64,2% de lo que compró Brasil. Vehículos y autopartes, 43,9%.
- **12,7% de lo exportado no tiene país en la tabla,** casi todo por secreto estadístico. La ventaja de Brasil sobre China es de 4,2 puntos, así que el orden es el que publica el INDEC, pero con el dato completo podría cambiar. Pasa lo mismo desde 2018.
- **Suiza no está entre los primeros compradores** (2,4%). Entra porque casi todo lo que se lleva es una sola cosa. Que compre no quiere decir que se lo quede: es un centro mundial de refinación de oro.
- "Soja" para China es el grupo "Semillas y frutos oleaginosos" (51% de lo que compró). El INDEC informa 4.586 millones de dólares solo de poroto de soja, casi todo el grupo.
- "Vehículos y autopartes" es el grupo "Material de transporte terrestre". La otra mitad de lo que compra Brasil son cereales, máquinas, lácteos y muchas cosas más.
- Es el primer destino de la mercadería, que no siempre es donde se usa.
- El reel no dice por qué ni si conviene. El acuerdo automotor del Mercosur ayuda a explicar lo de Brasil, pero no está en estos datos.
