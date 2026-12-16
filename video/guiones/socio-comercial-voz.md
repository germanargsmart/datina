# Guion para leer: ¿Quién es el mayor socio comercial de la Argentina?

Lo escribe `node scripts/guion-voz-socio-comercial.mjs` con las tablas del sitio: no se edita a mano.

**Grabado el 20 de diciembre de 2026**, voz grave: la primera toma con "Dale, graba" y la segunda con "Decí lo que veo", para que la voz diga lo mismo que la pantalla (lo que vendemos y compramos, y los dólares de Brasil). Otra toma gasta crédito y necesita otro sí. El video es QuienReel (`src/videos/comercio-afiches/ReelQuien.tsx`).

## La voz, de corrido

¿Quién es el mayor socio comercial de la Argentina?

Sumemos lo que vendemos y lo que compramos, en 2025.

China se lleva soja y nos manda máquinas.

Estados Unidos busca, sobre todo, petróleo.

Pero el primero está acá al lado: Brasil.

Más de treinta y un mil millones de dólares, en un año.

Y lo curioso es qué intercambiamos:

Les vendemos autos y les compramos autos.

Entonces: el mayor socio es un vecino, y la ruta es de doble mano.

¿Y vos, quién pensabas que era?

Te leemos.

Más datos, en Datina.

92 palabras, unos 37 s de voz y 41 s de reel (estimado).

## La voz y la pantalla

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | La pregunta | ¿Quién es el mayor socio comercial de la Argentina? | Las siluetas de China, Estados Unidos, Brasil y Chile toman su bandera de a una, con "Elegí uno" | 1,3 s |  |
| 2 | Cómo se mide | Sumemos lo que vendemos y lo que compramos, en 2025. | Una ruta al medio: "Lo que VENDEMOS" sale para un lado y "lo que COMPRAMOS" entra por el otro | 0,9 s | compramos, |
| 3 | El que todos esperan | China se lleva soja y nos manda máquinas. | La bandera de China, su silueta llena de porotos y el cartel "Vendemos y compramos: US$ 27.058 millones". Va: "Soja y otras semillas, 51%". Viene: "Máquinas, equipos y piezas, 48,9%" | 1,5 s | soja |
| 4 | El que sigue | Estados Unidos busca, sobre todo, petróleo. | La bandera, la silueta llena de petróleo y el cartel "Vendemos y compramos: US$ 14.407 millones". Va: "Petróleo crudo, 44,7%". Viene: "Máquinas, equipos y piezas, 38,1%" | 1,7 s | petróleo. |
| 5 | Quién es el primero | Pero el primero está acá al lado: Brasil. | La bandera de Brasil y "19,1% de todo lo que vendemos y compramos. Primero todos los años desde 1991" | 0,5 s | Brasil. |
| 6 | Cuánta plata | Más de treinta y un mil millones de dólares, en un año. | El cartel "Vendemos y compramos: US$ 31.193 millones" se pega al lado de "Desde 1991" | 1,9 s | millones |
| 7 | El giro | Y lo curioso es qué intercambiamos: | La cámara entra en el círculo azul y la cinta blanca de la bandera se vuelve una ruta vacía | 0,7 s |  |
| 8 | La respuesta | Les vendemos autos y les compramos autos. | Dos camionetas van por una mano y un camión con autos viene por la otra. De lo que le vendemos: "Vehículos y autopartes, 43,9%". De los autos que importamos: "Vienen de Brasil, 68%" | 1,6 s | autos |
| 9 | Qué significa | Entonces: el mayor socio es un vecino, y la ruta es de doble mano. | Se escribe "El mayor socio es un vecino, y la ruta es de doble mano". Debajo, los cinco mayores socios, cada barra con su bandera: Brasil 19,1%, China 16,6%, Estados Unidos 8,8%, Chile 4,4%, India 3,8% | 1,7 s | vecino, |
| 10 | Cierre | ¿Y vos, quién pensabas que era? | Vuelven las cuatro siluetas con su bandera, para elegir | 0,3 s |  |
| 11 | Cierre | Te leemos. | "Te leemos en los comentarios", debajo | 0,3 s |  |
| 12 | Cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  |

Abajo, todo el video: "Fuente: INDEC (2025)".

## Las cifras

Comercio de bienes de 2025. Tablas del sitio: `comercio_socios_historia.csv`, `rutas_exportaciones.csv` y `rutas_importaciones.csv`.

| País | De todo el comercio | Le vendemos (millones de dólares) | Le compramos (millones de dólares) |
|---|---|---|---|
| Brasil | 19,1% | 12.769 | 18.424 |
| China | 16,6% | 9.117 | 17.941 |
| Estados Unidos | 8,8% | 7.797 | 6.610 |
| Chile | 4,4% | 6.249 | 870 |
| India | 3,8% | 4.797 | 1.436 |

## Lo que hay que saber antes de publicar

- **Socio comercial es la suma de lo que se vende y lo que se compra** (el INDEC lo llama intercambio comercial). Las ventas van a valor FOB y las compras a valor CIF, que incluye flete y seguro.
- **1991 es donde empieza la tabla.** Brasil fue el mayor socio en los 35 años, y también en los últimos doce meses con datos, pero ahí la ventaja sobre China es más chica (28.868 contra 27.530 millones).
- **7,5% del comercio no tiene país en la tabla,** casi todo ventas con secreto estadístico. La ventaja de Brasil es de 2,5 puntos: el orden vale "entre los países informados", y la pantalla lo dice.
- **"Les compramos autos":** los autos son 21% de lo que se le compra a Brasil, no lo que más se le compra. Por eso la pantalla muestra otra cifra: 68% de los autos importados, por valor, viene de Brasil.
- **"Les vendemos autos"** es el grupo "Material de transporte terrestre": autos, camionetas, camiones y autopartes.
- **"Máquinas"** son los bienes de capital y sus piezas, que incluyen computadoras y equipos.
- "Soja" para China es el grupo "Semillas y frutos oleaginosos", casi todo poroto.
