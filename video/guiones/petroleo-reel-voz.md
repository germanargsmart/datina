# Voz del reel del petróleo: ¿Quién compra el petróleo argentino?

Lo escribe `node scripts/guion-voz-petroleo-reel.mjs` con `src/datos/petroleo-viaje.json` (lo exportado de petróleo crudo por año y país, hasta 2025) y las tablas de Rutas comerciales del sitio: no se edita a mano. Si el sitio se actualiza, se corre otra vez.

**Sin grabar:** la voz se graba solo con el sí del autor (gasta crédito de ElevenLabs). Los tiempos son de borrador, calculados con el ritmo de Claudio Antoci a 1,12.

Bajada de la portada: Petróleo crudo exportado, 2025 y 2026, en dólares. 85 palabras, unos 40,7 s de voz y 44,8 s en total con el cierre de siempre (la voz lee la pregunta, pide los comentarios y nombra a Datina sobre la frase final del Himno).

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | gancho | ¿Quién compra el petróleo argentino? | Portada: una gota de petróleo cae, revienta y cubre la pantalla, y de ahí sale la pregunta gigante. Después el petróleo escurre y queda el petrolero en collage sobre un mar de papel | 2,5 s |  |
| 2 | saldo | De 2011 a 2023 las importaciones de combustible superaron a las ventas, salvo 2020. | Un solo gráfico, de 2004 a 2026, que no se va: por año, lo exportado en combustibles y energía hacia arriba y lo importado hacia abajo. Una franja marca 2011 a 2023, cuando se importó más (salvo 2020) | 0,3 s | importaciones |
| 3 | monto | Desde 2017, la producción de petróleo creció 65%. | Sobre las mismas barras se dibuja la línea de la producción de petróleo, de 488 mil barriles por día en 2017 a 803 mil en 2025: 64,6% más | 0,3 s | 65%. |
| 4 | monto | En 2026, el crudo vendido afuera ya superó a todo 2025. | En las mismas barras se pinta la parte del crudo desde 2015 y entra la barra rayada de 2026 (solo crudo, enero a octubre): "7.834 millones de dólares", más que todo 2025 (5.959) | 0,4 s | superó |
| 5 | neuquen | Más de la mitad del combustible exportado sale de Neuquén. | Corte al mapa, muy cerca: Neuquén está hecho de la foto de las bardas de Añelo, con 55,5% de lo exportado en combustibles y energía en 2025. Después la cámara se aleja | 0,3 s | Neuquén. |
| 6 | barco | En 2025, el mayor comprador fue Estados Unidos. | La cámara va de Neuquén a Bahía Blanca: el petrolero zarpa, la cámara lo sigue por el Atlántico mientras se dibuja el recorrido y corren los kilómetros (12.594 km, recorrido estimado, que la voz no dice), y al llegar a Houston se aleja: Estados Unidos se pinta en amarillo con 58,5% de los dólares de 2025 | 1,2 s | Unidos. |
| 7 | chile | Casi un tercio fue a Chile, por tierra. | Chile se pinta en azul: 32,3% de los dólares, por tierra | 0,4 s | Chile, |
| 8 | chile | Juntos, 9 de cada 10 dólares. | El mapa se apaga y entran diez monedas: seis amarillas, tres azules y una gris. "9 de cada 10 dólares" enorme (90,8%) | 0,9 s | 9 |
| 9 | cierre | Con estos datos, ¿pensás que somos un país petrolero? | La pregunta para los comentarios, grande y sola | 0,3 s |  |
| 10 | cierre | Te leemos. | "Te leemos en los comentarios" debajo de la pregunta, con el Himno que entra | 0,3 s |  |
| 11 | cierre | Más datos, en Datina. | El cierre del sol y Datina, con el Himno |  |  |

## La pregunta de la portada

Elegida: **¿Quién compra el petróleo argentino?** Es la que contesta el barco, sin cifras ni años.

Otras dos que se pensaron (se ven con la propiedad `portada` del reel, para comparar):

- ¿Adónde va el petróleo que exporta la Argentina?
- ¿Adónde va el petróleo que exportamos?

## Las cifras, con su fuente

| Cifra | Valor | Fuente |
|---|---|---|
| Petróleo crudo exportado de enero a octubre de 2026 | 7.834 millones de dólares (la voz dice "unos 7.800") | INDEC, tabla de la API por subrubro (datos/crudo) |
| Lo mismo en todo 2025 | 5.959 millones de dólares de cada año | INDEC |
| Producción de petróleo, 2017 y 2025 | 488 y 803 mil barriles por día (64,6% más) | Secretaría de Energía |
| Años en que se importaron más combustibles de los que se exportaron | 2011 a 2023, salvo 2020 (combustibles y energía contra combustibles y lubricantes, en dólares) | INDEC, Intercambio Comercial Argentino |
| Neuquén, de lo exportado en combustibles y energía en 2025 | 55,5% (6.149 millones de dólares) | INDEC, Origen Provincial de las Exportaciones |
| Estados Unidos | 58,5% de los dólares (3.488 millones), por mar, de Bahía Blanca a Houston | INDEC y Rutas comerciales de Datina |
| Chile | 32,3% de los dólares (1.927 millones), por tierra, por Cristo Redentor | INDEC y Rutas comerciales de Datina |
| Entre los dos | 90,8% | INDEC |
| El viaje del barco | 12.594 km (la voz dice "unos 12.600") | Estimado por Datina: la salida por Bahía Blanca sale de la prensa |

## Lo que hay que saber antes de publicar

- Son dólares de cada año, no barriles. La voz dice "comprador" y la pantalla "pagaron", no "consumió".
- La cifra de arriba es lo que va de 2026 (enero a octubre), que no es un año entero: la barra va rayada y dice los meses. Quién compró, el viaje y "9 de cada 10" son de 2025, el último año completo. En lo que va de 2026 el reparto es otro.
- Lo de Neuquén es su parte de todo el rubro combustibles y energía (crudo, gas y derivados), por provincia de origen, no solo del crudo.
- El puerto de salida (Bahía Blanca) y el recorrido por mar son una estimación de la herramienta Rutas comerciales (firmeza "prensa"). La pantalla dice "recorrido estimado" y la descripción tiene que decirlo.
- A Chile, la tabla del sitio dice "por tierra" por Cristo Redentor (firmeza "prensa"). El reel solo pinta a Chile y lo escribe, sin dibujar ningún recorrido.
- El petrolero es el recorte del Standard Arrow (1916-1917, dominio público, `licencias.ts`): no es un barco argentino ni de hoy. La descripción lo nombra, como en el video del viaje.

## Fuentes (van en la descripción)

- INDEC, exportaciones por producto y país de destino, en millones de dólares de cada año
- Recorrido del barco: Rutas comerciales de Datina (estimado)
