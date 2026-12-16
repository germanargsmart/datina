# ¿Cuántos días del año trabajás para el Estado? Propuesta

29 de diciembre de 2026. Es la segunda versión de "El laberinto de los impuestos" (`impuestos-laberinto-propuesta.md`, donde está la auditoría del guion original). El autor pidió más colores y una pregunta más polémica: "cuántos días trabajás para el Estado o algo así". Sin aprobar, sin voz y sin animar.

## Voz del autor (29 de diciembre de 2026, la vigente)

¿Cuántos días del año trabajás para el Estado?
Para un sueldo bruto de dos millones de pesos, la respuesta está en este laberinto de 365 fichas, una por cada día del año.
Imaginá que todos los impuestos y aportes se pagan juntos desde el primero de enero.
Enero, febrero, marzo y abril se van antes de que cobres, entre lo que te descuentan y lo que paga tu empleador por tenerte en blanco.
Mayo y casi todo junio se consumen en cada compra, con impuestos metidos en los precios, como el IVA.
Son unos 180 días en total.
La mayor parte va a la Nación, sobre todo a jubilaciones, junto con los aportes a las obras sociales.
El resto se reparte entre provincias y municipios, con lo que también se sostienen escuelas y hospitales.
Recién el 30 de junio empezás a trabajar para vos.
¿Te parece mucho, poco o lo justo?
Te leo.

Son 153 palabras, unos 54 segundos al ritmo de las voces anteriores (170 palabras por minuto). El autor la pensó en 45.

## La misma, recortada

¿Cuántos días del año trabajás para el Estado?
Para un sueldo bruto de dos millones de pesos, la respuesta está en este laberinto: 365 fichas, una por día.
Imaginá que los impuestos y aportes se pagan juntos, desde el comienzo.
Enero, febrero, marzo y abril se van antes de que cobres: lo que te descuentan y lo que paga tu empleador por tenerte en blanco.
Mayo y casi todo junio se consumen en cada compra, con impuestos metidos en los precios, como el IVA.
Son unos 180 días.
La mayor parte va a la Nación, sobre todo a jubilaciones, y a las obras sociales.
El resto, a provincias y municipios, que también sostienen escuelas y hospitales.
Recién el 30 de junio empezás a trabajar para vos.
¿Te parece mucho, poco o lo justo?
Te leo.

Son 135 palabras, unos 48 segundos.

- **Grabadas las dos (29 de diciembre de 2026, "grabá las versiones")** con la voz grave, a 1,12 y estabilidad 0,3: la del autor, 49,6 s, y la recortada, 47,5 s, con el cierre de siempre ("Te leemos." y "Estos y otros datos..."). El texto exacto lo escribe `scripts/guion-voz-impuestos-dias.mjs` en `impuestos-dias-voz.md`. Para escuchar: `out/impuestos-dias/voz-autor.mp3` y `voz-recorte.mp3`.
- La descarga se cortó con las dos voces ya cobradas. Se bajaron de la historia de la cuenta (`--historia`: wQHmP0SUQkzdnlems6cI y uROXXVli4QDavMoQEJqa).
- **La música (29 de diciembre de 2026):** el autor pidió "una canción o sonido tipo pacman o mario bross". Las originales tienen dueño: `scripts/sonido-impuestos.py` fabrica dos temas propios de 8 bits, "laberinto" y "plataformas", con los efectos en su momento (come en enero a abril y en mayo a junio, puntaje en 180, moneda en Nación, provincias y municipios, caída en los bolsillos vacíos) y el Himno en el cierre. Pruebas con la voz del autor: `out/impuestos-dias/musica-laberinto.mp3` y `musica-plataformas.mp3`. Falta que elija.
- El cartel "ESTADO" va solo en el final, no en la portada ni en el laberinto (pedido del autor).
- "Sobre todo a jubilaciones" se sostiene: serían unos 64 de los 139 días, el mayor destino. Es una cuenta propia con alícuotas legales sin verificar, y por eso no va en pantalla.
- La voz ya no dice que las obras sociales no son del Estado: la nota del cuadro del reparto es obligatoria y tiene que llegar a leerse.
- Los rótulos de los cuadros pasaron a las palabras de esta voz, y el final cierra con su pregunta en lugar de "Te quedan 185 días".

## De dónde sale cada cifra

Informe del IARAF del 1 de julio de 2026, caso 1: familia tipo, un sueldo bruto de $2.058.400 con aguinaldo. El IARAF es un centro de estudios privado.

- **180 días:** el informe calcula una carga de 49,2% y la pasa a días de un año de 365. Los cuatro casos van de 172 a 182 días.
- **120 antes de cobrar y 59 al gastar:** cuentas propias con el mismo cuadro (33,0% y 16,2% de 365). Los meses son una equivalencia: en la realidad se paga todos los meses.
- **139, 27 y 14:** cuentas propias con el reparto del informe (38,0% Nación, 7,3% provincias y 3,8% municipios).
- **30 de junio:** es el día 181, el primero después de los 180. El IARAF nombra el último día de pago, que por sus otros casos sería el 29 de junio. El gráfico con la fecha exacta de este caso no se pudo volver a abrir. Por eso ese cuadro dice "Cuenta propia con datos del IARAF".
- **"Para el Estado":** el informe usa esa expresión, entre comillas. Incluye las obras sociales, que no son del Estado: sin ellas serían unos 153 días (cuenta propia). Por eso se nombran en la voz y en pantalla.

## Imagen

Cuadros fijos en `video/out/impuestos-dias/` (los arma `node scripts/cuadros-de.mjs impuestos-dias`).

- El laberinto tiene 365 casillas, una por día, y un solo camino que pasa por todas (`scripts/camino-laberinto.mjs`). Cada mes tiene su color. Lo comido es el dato.
- **Segunda devolución del autor (29 de diciembre de 2026):** las fichas son signos $, el número de días ocupa el centro del laberinto, los bichitos son trabajadores y queda claro que el Estado se come los meses. "Los dejás al gastar" no se entendía: pasó a "se los come cuando comprás".
- **Personajes** (`src/videos/impuestos-dias/personajes.tsx`): albañil con casco y chaleco, enfermera con cofia, científica con lentes y guardapolvo, y cocinero. Con cuerpo, piernas y ropa ya no se parecen a los fantasmas del juego.
- **Tercera devolución (29 de diciembre de 2026):** el edificio de sombrero "no se entiende". El que come es el círculo amarillo de siempre, con un $ de ojo y el cartel "ESTADO". El número va centrado en su recuadro, la firma lleva el Sol de Mayo y el final muestra a los cuatro trabajadores. **El círculo amarillo con boca es lo más parecido al personaje del juego, y lo de más riesgo de derechos.**
- **Dos finales para elegir:** `5-final-bolsillos` (bolsillos dados vuelta, lágrima y un solo $ para los cuatro) y `6-final-aplastados` (el Estado encima). Recomendado, el de los bolsillos: se entiende solo y es menos agresivo.

## Copy

¿Cuántos días del año trabajás para el Estado?

Para un sueldo bruto de dos millones de pesos, unos 180, contando impuestos, aportes y contribuciones. Es una estimación para una familia tipo, en 2026.

¿Te parece mucho, poco o lo justo? Te leemos.

**Grupo de chat:** "Chicas, miren esto jaja, laburamos gratis hasta junio" (administrativa, a "Las de Administración"). Lo mandarían los cinco lectores que trabajan en empresas privadas. Las cuatro que trabajan en el Estado, no: lo sienten como una crítica.

## Qué encontraron las revisiones

- **Economista (cuatro vueltas):** pidió "bruto", avisar que es una estimación, aclarar que los meses son una equivalencia, nombrar las jubilaciones y sumar "con aguinaldo" a la fuente. En la última no quedaron errores de cifras.
- **Nueve lectores simulados, sin contexto:** nadie retenía 139, 27 y 14, y esas cifras quedaron solo en pantalla. Dos no entendían que era "todo junto": se cambió esa frase y en la última lectura nadie se trabó ahí. Las dos trabadas que se repetían eran lo que paga el empleador y las obras sociales: se reescribieron al final, y esas frases ningún lector las volvió a leer.
- **Tono:** los nueve lo sienten, algunos apenas, como una queja, sobre todo por "para el Estado" y "para vos". Es el precio de la pregunta más polémica.

## Pendiente

- El sitio todavía no tiene esta cuenta, y el cierre dice "Estos y otros datos, encontralos en la página".

## El video (29 de diciembre de 2026)

- **Elegido por el autor ("Sí, animalo"):** su versión de la voz (`autor`), la música "plataformas" y el final de los bolsillos vacíos.
- **Qué lo arma:** `src/videos/impuestos-dias/reel.tsx`. Los momentos salen de `src/datos/impuestos-autor-marcas.json`, que escribe `scripts/sonido-impuestos.py` con la misma cuenta que el sonido, y las cifras, de `src/datos/impuestos-dias.json`.
- **Cómo se exporta:** `python scripts/sonido-impuestos.py plataformas autor`, después `node scripts/reel-impuestos.mjs video` (por tramos, con `--desde` y `--hasta`, empezando cada uno 25 segundos después del otro porque dos armados a la vez se pisan) y `node scripts/masterizar.mjs`.
- Sin publicar ni programar: falta su opinión.
