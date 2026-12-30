# Historia de los gobiernos

Herramienta en `gobiernos.html`. Pedido del autor de diciembre de 2026: "sumar los gobiernos que tuvo argentina, desde el virreinato del río de la plata hasta el último registro que tengamos, con biografía de los presidentes, sistema de gobierno, cantidad de cortes o ministros dependiendo la época", con historiadores de referencia, fotos e interactiva.

Diseño: el tablero 3 de las maquetas, aprobado el 23 de diciembre de 2026 ("Avanzá con este"). Antes no convencieron tres maquetas (A, B y C) y el tablero 2 se rechazó por confuso y compacto. Lo que quedó de esa ronda: cada componente contesta una sola pregunta, con su título, y el detalle se abre a pedido.

## Qué hay en la página, de arriba abajo

1. Doce épocas con su año. En el celular, una lista desplegable.
2. Cuatro cifras de la época: cuántos gobiernos, cómo llegaron, el más largo y la duración promedio.
3. "¿Quién gobernó y cuánto duró?": una fila por gobierno, con la cara, la barra desde cero y el color de cómo llegó. "Ver tabla" da lo mismo en texto.
4. La ficha del gobierno elegido, con su retrato y sus fechas.
5. "El Estado durante su gobierno": Congreso, ministerios y Corte Suprema, cada uno con su detalle.
6. Biografía, cómo gobernó y hechos, con sus fuentes.
7. "¿Qué pasó en esos años?", con el criterio del período y los historiadores que lo cortan igual o distinto.
8. "¿Cómo cambió el Estado?": los cierres del Congreso, los ministerios y los cargos de la Corte, de a un gráfico.

La dirección guarda el gobierno: `gobiernos?gobierno=alfonsin-1983`.

## De dónde salen los datos

Todo está en `datos/manual/gobiernos/`, armado a mano, con la fuente en cada fila.

| Archivo | Qué tiene |
|---|---|
| `gobiernos.csv` | Una fila por gobierno: fechas, cómo llegó y cómo terminó, norma, vicepresidencia, ministerios, tribunal, Congreso, hechos, biografía, retrato y fuentes |
| `periodos.csv` | Las doce épocas, con su criterio y los historiadores que la cortan igual o distinto |
| `ministerios.csv` | Cuántos ministerios fijaba cada norma, con su lista |
| `acceso.csv` | Quién elegía y quién votaba con cada norma |
| `tribunales.csv` | El tribunal más alto antes de la Corte Suprema |
| `congreso_cierres.csv` | Los cierres del Congreso |
| `corte_transicion.csv` | Los pasos de siete a cinco cargos de la Corte entre 2006 y 2014 (ley 26.183, artículo 3) |
| `retratos.csv` y `retratos/` | El archivo de Commons de cada retrato, su autor, su licencia y su recorte |

Los jueces de la Corte y quién los designó salen de `corte_jueces.csv` y `corte_presidentes.csv`, las tablas que ya publica 02 para la pieza de la Corte Suprema. Los cargos de la Corte salen de `datos/manual/corte_tamano.csv`. Acá no se repiten.

## Cómo se arma

- `scripts/gobiernos_sitio.py` calcula todo lo que la página dice de cada gobierno: duración, edad, ministerios al asumir y al terminar, jueces que designó. Lo usan 02 (tablas y resumen), 03 (`sitio/datos/gobiernos.json`) y `pruebas_datos.py`.
- `scripts/gobiernos.js` solo dibuja. Los estilos propios llevan `gb-` en `scripts/datina.css` y el resto es de Rutas comerciales (`rt-`).
- `scripts/gobiernos_retratos.py` baja y recorta los retratos. Se corre a mano cuando cambia uno.
- La fecha de "hoy" es la de los datos (`resumen["actualizado"]`), nunca la del reloj.

## Cuando cambia un gobierno, un ministerio o un juez

- Gobierno nuevo: poner `fin` en la fila del anterior y sumar la nueva en `gobiernos.csv`, con su retrato en `retratos.csv`. También `presidentes.csv`: la prueba de datos controla que las fechas coincidan.
- Norma de ministerios nueva: cerrar la última fila de `ministerios.csv` y sumar la nueva.
- Juez de la Corte: se cambia en `datos/manual/corte_jueces.csv`, como siempre, y esta página lo toma sola.

## Qué se cuenta y cómo

- Entre 1820 y 1853 no hubo un gobierno nacional permanente. Van las autoridades de Buenos Aires encargadas de las relaciones exteriores.
- Entre 1852 y 1861 hay dos Estados y van por separado. Las cifras de la época no cuentan a los gobernadores de Buenos Aires.
- Un período sin gobierno nacional lleva su fila ("Sin gobierno nacional") y no cuenta como gobierno.
- Cada mandato va por separado, también los seguidos de una misma persona. La Corte cuenta juntas las designaciones de dos mandatos seguidos.
- Los ministerios son los de la norma vigente dos semanas después de asumir, porque el decreto de cada gobierno sale en esos días.
- Un juez cuenta como designado por un gobierno si lo designó esa persona y empezó en su mandato, o hasta 31 días antes.

- El Congreso vuelve a contar desde el día en que la nueva Cámara de Diputados eligió presidente, antes de la apertura de sesiones. Esas fechas salen de Wikipedia, y en 1958, 1973 y 1983 coinciden con las del Senado: el sitio de la Cámara no se pudo leer.
- Una junta lleva la cara de quien la presidía. Las de 1955, 1966 y 1976 van sin cara.
- Filas que se superponen a propósito, explicadas en `ACEPTADAS` de `pruebas_datos.py`: la Nación y Buenos Aires entre 1820 y 1829, Aguirre y Rondeau en 1820, el Gobierno Delegado de 1853 y Liendo en 1981.

## El contraste

El 23 de diciembre de 2026 se revisó cada fecha, biografía y hecho contra otra fuente, y cada retrato contra Commons. Lo que cambió: siete retratos (el de Melo mostraba a Loreto, y seis tenían una licencia dudosa), las fechas de cuatro normas de ministerios, la renuncia de Rawson (7 de junio de 1943), el fin de Levingston (22 de marzo de 1971, como en Casa Rosada) y frases de varias biografías. Se quitaron seis datos sin fuente. Cuando las fuentes difieren quedó la oficial, por ejemplo Duhalde desde el 2 de enero de 2002.

Parte de las biografías y de los hechos se comprobó solo en Wikipedia, y la página lo dice en "Límites de estos datos".

## Fuentes de los períodos

José Luis Romero, Luis Alberto Romero, Tulio Halperín Donghi, Noemí Goldman, José Carlos Chiaramonte, Natalio Botana, Hilda Sabato, Oscar Oszlak, Liliana De Riz, Juan Carlos Torre, Hugo Quiroga y Marcos Novaro, entre otros. Cuando la posición de un historiador se leyó en una reseña y no en su libro, la tabla lo dice ("según Hora", "según Ternavasio"). Marcela Ternavasio aparece así, como lectora de Halperín Donghi. Las direcciones están en `periodos.csv`.

## El lugar en el menú

En Temas, colgada de Instituciones políticas, como el Diagnóstico educativo de Educación (decisión del autor del 23 de diciembre de 2026: "lo pondría en instituciones y gobierno o lo que haya, ahí adentro como historia de los gobiernos"). Antes estuvo unas horas en Historias.

## Decisiones del autor sobre los textos

El autor vio la página el 23 de diciembre de 2026 y las dejó como estaban ("Dejalos así"). No se cambian sin preguntarle:

1. Los nombres de las épocas: "Última dictadura", "Golpe y fraude", "Proscripción".
2. Dónde se corta la época de 1966: llega hasta 1976. Otros historiadores cortan en 1973.
3. La fila de Federico Pinedo (10 de diciembre de 2015, doce horas).
4. "Golpe de Estado" y "dictadura" con el mismo criterio para 1930, 1943, 1955, 1966 y 1976.

Desde el 29 de diciembre de 2026 está también en inglés (`sitio/en/gobiernos.html`), con el mismo `gobiernos.json`. Un texto nuevo o cambiado en los datos frena el armado hasta que tenga su inglés en `"datos"` de `scripts/en/textos.json`. Cómo está hecho: `INGLES.md`.
