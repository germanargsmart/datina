# Guion: ¿Dónde se gana más en un empleo privado registrado?

**Formato:** vertical 1080x1920, 30 cuadros por segundo, unos 73 segundos, sin sonido (pensado para que se entienda sin audio).
**Estilo:** mapa documental (familia E) en la primera mitad y gráfico sobre papel (familia D) en la segunda, con los colores de Datina (`../REGLAS.md`, "Identidad"). Todo a 12 poses por segundo.
**Dato:** la ficha "¿Dónde se gana más en un empleo privado registrado?" de Trabajo. Las cifras de este guion son las de mayo de 2026 y **no se escriben a mano en el video**: salen de las tablas del sitio (`node scripts/preparar-salarios.mjs`). Si el sitio se actualiza, el video se rearma con el dato nuevo.
**Marca:** el logo de Datina con el sol animado del sitio, fijo arriba a la derecha (gris, al 65%), salvo en el cierre.

## La historia en una línea

En la Argentina, cuánto se gana en un empleo privado registrado depende mucho de la provincia: en la más alta se gana unas tres veces lo que en la más baja, y en todo el país se gana menos que hace nueve años, descontada la inflación.

## Narrativa

| Acto | Qué cuenta | Pregunta que deja |
|---|---|---|
| 1. Gancho | La pregunta y el dato del país | ¿Y en cada provincia? |
| 2. El mapa | Dónde se gana más (Neuquén y la Patagonia) y dónde menos (Santiago del Estero) | ¿Cómo quedan las demás? |
| 3. El papel | Las 24 jurisdicciones ordenadas, con el promedio del país | ¿Se gana más que antes? |
| 4. El tiempo | La serie descontada la inflación desde 2017 y el último año | — |
| 5. Cierre | Fuente y el sol de Datina | — |

## Escenas

| # | Tiempo | Familia | Qué se ve | Texto en pantalla |
|---|---|---|---|---|
| 1 | 0:00 a 0:06 | E | Fondo índigo con grilla. El mapa de las 24 jurisdicciones ocupa la parte de abajo, quieto, con acercamiento lento. Arriba, el logo de disco en sol con "SALARIOS". La pregunta entra palabra por palabra | "¿Dónde se gana más en un empleo privado registrado?" y, chico, "Salario bruto promedio, mayo de 2026" |
| 2 | 0:06 a 0:13 | E | Todo el país se ilumina con un halo blanco. Un contador sube hasta el promedio del país | "TODO EL PAÍS" (romana con halo) y "$2.151.327 por mes" |
| 3 | 0:13 a 0:22 | E | La cámara se acerca a Neuquén, que se pinta de sol con halo. Su cifra cuenta hasta el valor | "NEUQUÉN", "$4.094.579" y "1,9 veces el valor del país" |
| 4 | 0:22 a 0:30 | E | La cámara se aleja. Santa Cruz, Chubut y Tierra del Fuego se pintan de celeste de a una, con su nombre y su cifra en una lista | "Las cuatro más altas están en la Patagonia" (solo si las cuatro lo están, lo controla el código) |
| 5 | 0:30 a 0:39 | E | La cámara baja hacia el norte. Santiago del Estero se pinta de blanco con halo | "SANTIAGO DEL ESTERO", "$1.377.565" y "En Neuquén se gana 3 veces lo que en Santiago del Estero" |
| — | 0:39 a 0:40 | E → D | Transición: un panel de papel sube desde abajo y tapa el mapa (T8) | — |
| 6 | 0:40 a 0:52 | D | Papel cuadriculado. Las 24 jurisdicciones en barras celestes, de mayor a menor, que crecen de a una muy rápido. Una línea vertical en sol marca el promedio del país | Título entintado: "¿Cómo quedan todas las jurisdicciones?". Nombre y cifra en cada barra. "País 2.151.327" sobre la línea |
| 7 | 0:52 a 1:04 | D | Corte a papel limpio. Una línea celeste se dibuja de izquierda a derecha: el salario del país mes a mes desde enero de 2017, descontada la inflación, en pesos de mayo de 2026 (sin junio ni diciembre, que incluyen el aguinaldo). Dos puntos en sol con su valor: mayo de 2017 y mayo de 2026 | Título entintado: "¿Se gana más que antes?". "Descontada la inflación, el salario de mayo de 2026 fue 12,0% más bajo que el de mayo de 2017." Después, a máquina: "Frente a mayo de 2025, bajó 1,3%." y "Subió en 5 de las 24 jurisdicciones." |
| 8 | 1:04 a 1:08 | D | El papel queda con la fuente completa | "Fuente: Observatorio de Empleo y Dinámica Empresarial (OEDE), Secretaría de Trabajo... e INDEC, índice de precios al consumidor. Mayo de 2026." |
| 9 | 1:08 a 1:13 | Cierre | Un Sol de Mayo gigante, más grande que la pantalla, se cierra de afuera hacia adentro: sus rayos entran desde los bordes sobre un fondo celeste con la ráfaga de líneas blancas del sitio, y el disco se achica como un iris, mostrando el papel adentro hasta quedar del tamaño de un sol. Aparece la cara, el sol guiña un ojo y sonríe. Debajo, el logo | "DATINA" (con el gorro) y "datina.com.ar" |

## Reglas que cumple

- Cada cifra dice qué mide, en qué unidad (pesos por mes, salario bruto), de qué mes y de dónde sale.
- "Descontada la inflación" y "las 24 jurisdicciones", como en el sitio. Sin punto y coma.
- Describe sin explicar causas: no dice por qué la Patagonia gana más (el dato no lo dice).
- Los textos repiten la redacción de la ficha en el sitio (`LEAD.salarios` en `scripts/datina.js`): "veces el valor del país", "bajó 1,3% frente a", "subió en 5 de las 24 jurisdicciones". Las veces se calculan con la regla del sitio (un decimal, sin ",0"). El 12,0%, el 1,3% y el 5 salen del resumen del sitio, no se recalculan.
- Ninguna pregunta lleva cifras.
