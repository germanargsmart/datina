# Guion para leer: ¿Un voto vale lo mismo en toda la Argentina?

Lo escribe `node scripts/guion-voz-voto-incognita.mjs` con las tablas del sitio: no se edita a mano.

**Voz grabada el 18/12/2026** con "Datina - voz grave", velocidad 1,12, y las pausas de la tabla (VotoReel). Si cambia una palabra hay que grabar de nuevo, que gasta crédito. Usa la plantilla de la incógnita del informe v9: el último dato falta hasta el final.

## La voz, de corrido

¿Un voto vale lo mismo en toda la Argentina?

Fijate a cuántos habitantes representa un diputado nacional.

El de la provincia de Buenos Aires, a 249 mil.

Y el de Tierra del Fuego:

A 37 mil.

Entonces, para elegir diputados, un voto fueguino pesa más que seis bonaerenses.

¿Por qué?

Por su población, a Tierra del Fuego le tocaría un solo diputado.

Pero tiene 5, el mínimo que la ley les da a todas las provincias.

¿Vos dejarías esa regla o la cambiarías?

Te leemos.

Más datos, en Datina.

89 palabras, unos 37 s de voz y 41 s de reel (estimado con el ritmo de la voz grave del petróleo. La voz grabada dura 35,8 s y el reel, 40 s).

## La voz y la pantalla

Una urna abre con la pregunta. Después, las siluetas de las dos provincias se llenan con la gente que representa cada diputado, y los sobres muestran cuánto pesa cada voto. Cada provincia tiene su color de fondo: celeste, Buenos Aires, y amarillo, Tierra del Fuego.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | La pregunta | ¿Un voto vale lo mismo en toda la Argentina? | Sobre azul, una urna con el mapa de la Argentina que recibe sobres, cada uno con la silueta de una provincia | 1,5 s |  |
| 2 | Qué se cuenta | Fijate a cuántos habitantes representa un diputado nacional. | Fondo celeste y una banca del Congreso, sola. En grande, se escribe con la voz: "Habitantes por diputado nacional" | 0,9 s | diputado |
| 3 | El primer dato | El de la provincia de Buenos Aires, a 249 mil. | La silueta de la provincia se llena con 249 figuras, una cada mil personas: "Provincia de Buenos Aires, 249 mil habitantes por diputado nacional" | 1 s | mil. |
| 4 | Lo que falta | Y el de Tierra del Fuego: | Buenos Aires se corre hacia arriba y entra el amarillo, con la silueta vacía de Tierra del Fuego y un "?" | 1,3 s | Fuego: |
| 5 | La respuesta | A 37 mil. | La silueta se llena con 37 figuras del mismo tamaño que las otras: "Tierra del Fuego, 37 mil habitantes por diputado" | 1,5 s | mil. |
| 6 | Qué significa | Entonces, para elegir diputados, un voto fueguino pesa más que seis bonaerenses. | Con "Entonces" cae un sobre fueguino y, al lado, seis bonaerenses que se apilan de a uno. El alto de cada sobre es lo que pesa, y el fueguino queda más alto que los seis. Arriba, "Para elegir diputados" y, escrito con la voz, "Un voto fueguino pesa más que seis bonaerenses" | 1,5 s | seis |
| 7 | La pregunta que queda | ¿Por qué? | Sobre azul, "¿Por qué?". Abajo, en amarillo, los 183 mil habitantes de Tierra del Fuego juntos, una figura cada mil | 0,5 s |  |
| 8 | Lo que le tocaría | Por su población, a Tierra del Fuego le tocaría un solo diputado. | Cae una sola banca sobre toda esa gente. Arriba, escrito con la voz, "Por su población, le tocaría un solo diputado" | 1,3 s | solo |
| 9 | Lo que le da la ley | Pero tiene 5, el mínimo que la ley les da a todas las provincias. | Caen las otras 4 bancas y la misma gente se reparte en 5 grupos. Arriba, "Pero tiene 5, el mínimo de todas las provincias". Abajo, "Tierra del Fuego, 183 mil habitantes" y "Para presidente, cada voto cuenta igual" | 1,7 s | 5 |
| 10 | Cierre | ¿Vos dejarías esa regla o la cambiarías? | La pregunta para los comentarios, grande y sola, con "Cada provincia elige al menos 5 diputados nacionales" arriba | 0,3 s |  |
| 11 | Cierre | Te leemos. | "Te leemos en los comentarios", debajo | 0,3 s |  |
| 12 | Cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  |

Abajo, todo el video: "Fuente: Ley 22.847 e INDEC (2026)".

## Las cifras

Habitantes por banca de diputado nacional, con la población proyectada por el INDEC para 2026. Tabla del sitio: `representacion_provincias.csv`.

| Jurisdicción | Bancas | Población | Habitantes por diputado |
|---|---|---|---|
| Buenos Aires | 70 | 17.453.039 | 249.329 |
| Córdoba | 18 | 3.968.336 | 220.463 |
| Salta | 7 | 1.492.267 | 213.181 |
| Mendoza | 10 | 2.051.912 | 205.191 |
| Tucumán | 9 | 1.778.484 | 197.609 |
| Santa Fe | 19 | 3.688.683 | 194.141 |
| Misiones | 7 | 1.355.029 | 193.576 |
| Chaco | 7 | 1.214.280 | 173.469 |
| Corrientes | 7 | 1.208.334 | 172.619 |
| Entre Ríos | 9 | 1.462.153 | 162.461 |
| Río Negro | 5 | 792.587 | 158.517 |
| Santiago del Estero | 7 | 1.059.927 | 151.418 |
| San Juan | 6 | 852.747 | 142.124 |
| Neuquén | 5 | 707.092 | 141.418 |
| Jujuy | 6 | 802.922 | 133.820 |
| Formosa | 5 | 628.876 | 125.775 |
| CABA | 25 | 3.065.991 | 122.640 |
| Chubut | 5 | 603.930 | 120.786 |
| San Luis | 5 | 538.852 | 107.770 |
| Catamarca | 5 | 440.503 | 88.101 |
| La Rioja | 5 | 405.241 | 81.048 |
| La Pampa | 5 | 377.663 | 75.533 |
| Santa Cruz | 5 | 335.096 | 67.019 |
| Tierra del Fuego | 5 | 182.744 | 36.549 |

## Lo que hay que saber antes de publicar

- **Vale para elegir diputados, no presidente.** Para presidente el país es un solo distrito y cada voto cuenta igual. Por eso la voz dice "para elegir diputados", y la pantalla lo repite. En la escena de la ley, "Para presidente, cada voto cuenta igual".
- **Son habitantes, no votantes.** Con los electores habilitados de 2025 la diferencia entre Buenos Aires y Tierra del Fuego es de 6,3 veces, contra 6,8 con habitantes. Por eso la voz dice "más que seis", que es cierto con las dos cuentas.
- **El mínimo de 5 alcanza a 10 jurisdicciones:** Catamarca, Chubut, Formosa, La Pampa, La Rioja, Neuquén, Río Negro, San Luis, Santa Cruz, Tierra del Fuego.
- **"Le tocaría un solo diputado" es una cuenta nuestra:** repartir las 257 bancas solo por población, con la de 2026. A Tierra del Fuego le corresponden 1 y a Buenos Aires, 96,5. No es lo que daría la ley sin el mínimo, porque además suma tres por jurisdicción.
- **El mínimo no es la única razón.** El artículo 3 de la ley da un diputado cada 161.000 habitantes y le suma tres a cada jurisdicción, sin importar su población. Recién después viene el mínimo de 5. Texto oficial: https://www.argentina.gob.ar/normativa/nacional/norma-195989/texto
- **Tierra del Fuego no tuvo siempre 5.** La ley de 1983 le daba 2 diputados, porque era territorio nacional. El mínimo le corresponde como provincia, y lo es desde la ley 23.775, de 1990.
- **La otra mitad de la historia:** la ley es de 1983 y sigue usando el censo de 1980. Eso explica parte de la diferencia entre provincias grandes, pero no la de Tierra del Fuego. Queda afuera para no sumar otra idea, y va bien en la descripción.
- **Hay argumentos de los dos lados,** y el reel no toma partido: quienes defienden el mínimo dicen que sin él las provincias chicas casi no tendrían voz, y quienes lo critican, que el voto deja de ser igual.
- En el Senado la diferencia es mayor, porque cada provincia elige tres sin importar su población. Es otra regla y puede ser otro video.
- Sobre el tema ya hay un artículo en el sitio: "¿Cuánto pesa en el Congreso el voto de un habitante de cada provincia?".
