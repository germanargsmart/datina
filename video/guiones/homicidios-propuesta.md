# Homicidios por provincia: tres premisas (20 de diciembre de 2026)

**Reemplazada el 21 de diciembre de 2026.** El guion vigente es `homicidios-voz.md` (2000 contra 2025) y la propuesta visual, `homicidios-visual.md`. Queda como historia.

Pedido del autor, después del informe v10 (`../estilo/fuentes/informe-v10-argenmetricas.md`): "Homicidios seguridad, empieza por eso". Es el paso 1 de `../RECORRIDO.md`, punto 7: tres premisas con la forma "Y... Pero... Entonces...", que se pueden decir sin cifras y solo con datos que existen. Ninguna está aprobada y no hay guion.

**De dónde salen las cifras:** del SNIC del Ministerio de Seguridad, por las tablas del sitio (`tasa_victimas_homicidios_dolosos.csv`: víctimas de homicidios dolosos cada 100 mil habitantes, por provincia, de 2000 a 2025, `victimas_homicidios.csv` y `homicidios_provincias.csv`) y por las víctimas de cada provincia y año de `datos/crudo/snic_provincias.csv`, el archivo del que salen esas tablas. Se leyeron el 20 de diciembre de 2026 para ver si cada premisa se sostiene, y van en "Lo que se sostiene hoy". **En el guion, cada cifra la saca el programa** (`scripts/guion-voz-homicidios.mjs`, que todavía no existe) y frena si deja de ser cierta.

## Lo que pidió el autor: de lo general a lo particular (20 de diciembre de 2026)

Dos pedidos del mismo día: "vamos de lo general a lo particular con Argentina y después con las provincias centrándonos en algunas particulares", y después "sumá una tercera, pero sumá también la que más bajó, algo parecido a lo que hicimos con natalidad". De natalidad se toma el armado de `natalidad-provincias-voz.md`: bajó en las 24, dónde menos y dónde más, con su cifra, y el mapa que pasa de un año al otro. Son los pasos 1 a 3 del recorrido, sin aprobar.

**Cómo se compara una provincia con otra:** tres años contra tres años (2013 a 2015 contra 2023 a 2025), como la ficha del sitio, que suma tres años porque en las provincias chicas un año solo salta mucho. Con años sueltos el resultado cambia: de 2015 a 2025 bajó en 22 y subió en La Rioja y Tierra del Fuego, y la que más bajó es San Luis. Con tres años bajó en las 24 y la que más bajó es Formosa, que también es la primera de 2014 a 2024. El año del gancho (la tasa del país) y los saltos de los últimos años sí van por año, y la voz dice qué período es cada uno.

**Premisa:**
**Y** la Argentina tiene la menor tasa de homicidios desde que hay serie, y en diez años bajó en las 24 provincias.
**Pero** no fue parejo ni terminó: una sola provincia explica casi toda la caída del último gran año, y en otras volvió a subir.
**Entonces** el mapa se emparejó: nunca hubo tan poca distancia entre la provincia con más homicidios y la de menos.

**Título posible:** "¿Bajaron los homicidios en todas las provincias?"

**Las cuatro provincias y por qué:**

| Provincia | Papel | Hoy da |
|---|---|---|
| Formosa | La que más bajó en diez años (pedido del autor) | De 9,9 a 3,3 cada 100 mil (tres años contra tres años), 67% menos. Era la tercera más alta y hoy está debajo del país (4,0 con los mismos tres años) |
| Santa Fe | La que explica la caída de 2024 | 10,9 en 2023, 4,9 en 2024. De las 243 víctimas menos del país, 220 fueron de Santa Fe (399 a 179) |
| Neuquén | Volvió a subir y quedó arriba | 4,5 en 2023, 5,7 en 2025, pareja con Santa Fe (5,6) |
| Jujuy | La tercera que pidió el autor: la que más subió en víctimas en dos años | De 17 en 2023 a 30 en 2025 (2,1 a 3,7 cada 100 mil) |

Jujuy la elegí yo entre las dos opciones de antes porque acompaña a Neuquén en el "Pero" (vuelve a subir). La otra era Buenos Aires: casi la mitad de las víctimas del país con una tasa cerca del promedio, que sirve para explicar qué es una tasa pero no suma a esta historia.

En pantalla, no en la voz, como el Chaco de natalidad: la que menos bajó en diez años, Santiago del Estero (3,4 a 2,8, 17% menos).

**Presupuesto** (cuatro cifras en la voz como mucho):

| Cifra | Papel |
|---|---|
| Nueve de cada diez (Santa Fe en la caída de 2024) | Protagonista |
| Formosa, 67% menos, o dicho con escala humana: "por cada tres homicidios que había, hoy hay uno" | Apoyo |
| Santa Fe, a menos de la mitad en un año | Apoyo |
| Jujuy, casi el doble de víctimas en dos años | Apoyo |

"La más baja desde 2000", "en las 24" y "pareja" no son cifras para el oído. La serie, el resto del mapa y el 83% de varones van a pantalla o a la descripción.

**Largo:** con cuatro provincias no entra en 60 s. Va a quedar cerca de 75 s, como NatalidadGanchos (75,5 s). Si tiene que ser 60, sale Jujuy.

**Partes:**

| Parte | Tiempo | Qué dice | Qué abre |
|---|---|---|---|
| Gancho | 0 a 3 s | La pregunta del título sobre el mapa | ¿Bajaron en todas? |
| El país | 3 a 10 s | La línea desde 2000 llega a su punto más bajo | ¿Y en cada provincia? |
| Las 24 | 10 a 22 s | El mapa pasa de 2013 a 2015 a 2023 a 2025: bajó en las 24 | ¿Dónde bajó más? |
| Formosa | 22 a 32 s | La que más bajó: era de las más altas y hoy está debajo del país | ¿Fue de a poco en todas? |
| Santa Fe | 32 a 45 s | No: en un año bajó a menos de la mitad, y explica nueve de cada diez víctimas menos del país | ¿Siguió bajando? |
| Al revés | 45 a 58 s | En los dos últimos años volvió a subir en algunas: Jujuy casi duplicó sus víctimas y Neuquén quedó pareja con Santa Fe arriba de todo | ¿Y entonces? |
| Entonces | 58 a 66 s | El mapa se emparejó: nunca hubo tan poca distancia entre la de más y la de menos | |
| Cierre | 66 a 75 s | A decidir (pregunta 5 del informe v10: si vuelve al comienzo) | |

**Lo que hay que cuidar:**

- **"Bajó en las 24" vale con tres años contra tres años.** Con años sueltos no (ver arriba). El programa controla las 24 con esa medida y frena si alguna sube.
- **"Nunca hubo tan poca distancia" vale como diferencia** entre la tasa más alta y la más baja de cada año: 3,9 en 2024 y 4,8 en 2025, contra 7,1 o más de 2000 a 2023. Como cociente (cuántas veces más) no. La voz dice "distancia" y el programa controla la diferencia.
- **Neuquén y Jujuy bajaron en diez años** (36% y 45% con tres años): subieron en los dos últimos. La voz dice "en los dos últimos años", para que no choque con "bajó en las 24".
- **Pareja, no primera:** en 2025 Neuquén está 0,05 arriba de Santa Fe.
- **Sin causas,** como en las premisas de abajo.

**Para elegir:** la protagonista, "nueve de cada diez" (Santa Fe) o "por cada tres, hoy uno" (Formosa).

Lo que sigue (A, B y C) es la primera versión, de antes de los pedidos. Queda como material.

## A. Una provincia sola (la que recomiendo, es un ángulo nuevo)

**Y** durante casi una década Santa Fe fue, lejos, la provincia con más homicidios por habitante.
**Pero** en un solo año bajó a menos de la mitad.
**Entonces** casi toda la baja de homicidios del país de ese año pasó en una sola provincia, que hoy está pareja con otras.

- **Título posible:** "¿Dónde hay más homicidios?"
- **Lo que se sostiene hoy:** Santa Fe tuvo la tasa más alta de 2015 a 2023, nueve años seguidos, y en 2023 fue el doble que la segunda (10,9 contra 5,2 de Chaco). En 2024 bajó a 4,9, apenas arriba de Chaco (4,7). En 2025 tuvo 5,6, y Neuquén, 5,7. En víctimas, Santa Fe pasó de 399 en 2023 a 179 en 2024 (220 menos), y el país, de 2.048 a 1.805 (243 menos): nueve de cada diez víctimas menos fueron de Santa Fe.
- **Ojo con "primera":** desde 2024 la diferencia con la segunda es de décimas. La voz no dice que Santa Fe "sigue primera" ni que "dejó de serlo": dice que quedó pareja.
- **Es un corte propio:** @argenmetricas contó la provincia con menos homicidios, no la de más ni el cambio.
- **Sin causas:** la voz no dice por qué bajó y no nombra gobiernos ni planes. El aviso de que estos datos no dicen el porqué va en la descripción o en pantalla, no como cierre: `RECORRIDO.md` marca "cuánto, no por qué" como un final que no dice qué significa.

## B. La que tiene menos cambia cada año (la idea de la lista: tres años juntos)

**Y** el último año la provincia con menos homicidios por habitante fue Corrientes.
**Pero** fueron muy pocos casos, y con pocos casos la tasa de un año salta: la provincia de menos cambia casi todos los años.
**Entonces** con tres años juntos, la de menos es otra, y la de más sigue siendo Santa Fe.

- **Título posible:** "¿Dónde hay menos homicidios?"
- **Lo que se sostiene hoy:** Corrientes, 0,9 en 2025, con 11 víctimas. Con 2023 a 2025 juntos, San Juan tiene la tasa más baja (1,2) y Santa Fe la más alta (7,1). De 2016 a 2025, la de menos fue Corrientes, Tierra del Fuego, Catamarca, San Luis, La Rioja o San Juan: seis provincias en diez años. Es lo mismo que hace la ficha del sitio, que suma tres años porque "en las provincias chicas la tasa de un año salta mucho" (comentario de `02_procesar.py`).
- **Usa el gancho del informe v10 con otro dato:** la respuesta que se descarta (Corrientes) sale de un año solo, no de lo que "todos dirían".
- **Riesgo:** es el mismo tema que el reel de @argenmetricas de 303 mil vistas, con otra respuesta. Puede leerse como una corrección a otra cuenta. No se nombra a nadie.

## C. El país, en su punto más bajo

**Y** la Argentina nunca tuvo tan pocos homicidios por habitante en toda la serie.
**Pero** no bajó en todas: en algunas provincias está más alta que hace diez años.
**Entonces** el promedio del país esconde provincias que van para el otro lado.

- **Título posible:** "¿Hay menos homicidios que antes?"
- **Lo que se sostiene hoy:** 9,5 en 2002, 7,6 en 2014 y 3,6 en 2025 (1.676 víctimas), el valor más bajo desde 2000. Más altas en 2025 que en 2015: Tierra del Fuego y La Rioja.
- **Riesgo:** las que suben tienen pocas víctimas, y sus tasas saltan de un año a otro (lo que muestra la premisa B). Y el "Entonces" se parece a un repaso: le falta una consecuencia.

## Para las tres

- Una sola medida: víctimas de homicidios dolosos cada 100 mil habitantes. La voz la nombra una vez, antes de la primera tasa.
- Sin causas, sin adjetivos ("violenta", "peligrosa") y sin "más segura": los homicidios no miden toda la seguridad.
- El 83% de las víctimas de 2025 fueron varones. Sirve para la descripción, no para la voz: es otro dato.
- Siguen abiertas las cinco preguntas del informe v10 (gancho, texto en pantalla, título, aspecto y final). Elegir la premisa no las decide.
