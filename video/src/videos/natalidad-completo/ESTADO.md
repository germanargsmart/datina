# Natalidad, de lo general a lo particular

Video vertical con voz, 72 s (`NatalidadCompleto` en el Studio, carpeta "Lugares"). Pedido del autor del 12 de
diciembre de 2026, después de ver `NatalidadProvincias`: juntar todo con ese formato, de lo más general a lo más
particular. Primero el país, después las jurisdicciones y dónde bajó más, y al final la OCDE y las edades. El autor
aprobó el texto de la voz (170 palabras) antes de grabarlo.

El 13 de diciembre de 2026 el autor pidió un comienzo más llamativo que "un mapa gris nomás", sin tocar lo que viene
después. De tres maquetas (puntos de mil nacimientos que se vacían, un contador que baja año por año y el satélite) eligió
el satélite. La voz y el final quedaron como estaban: el autor no quiso pasar el final de Natalidad40, porque pedía
grabar otra vez la voz.

## Partes

Cada una entra con su palabra de la voz. El momento se busca dentro de su frase, porque "2014", "En" o "bajó" se
repiten.

| Parte | Desde | Qué muestra |
|---|---|---|
| El país | 0 | "¿Cuántos chicos nacen por año?" sobre el satélite de la NASA: la cámara arranca dentro del país y se aleja hasta mostrarlo entero, con "Argentina" se marca su borde en sol, y a su lado, sobre una hoja de papel, los nacimientos registrados de 2014 y de 2024 (777.012 y 413.135) y la caja con cuánto bajaron. Antes del corte la imagen se funde y queda el mapa gris de una sola pieza |
| Las jurisdicciones | "¿En" (cuadro 429) | El título cambia, el detalle del país se funde, el país se divide en sus 24 con "jurisdicciones" y siguen los momentos de `NatalidadProvincias`: el degradé, Chaco, las cuatro y el detalle de Tierra del Fuego |
| La OCDE | "En los 38 países" (1327, corte) | "¿Cuánto bajaron los nacimientos en la OCDE?". Dos líneas con el cambio desde 2014, año por año: la Argentina en el marrón del degradé y la OCDE en violeta, cada una con su caja cuando la voz dice la cifra |
| Las edades | "¿En qué edades" (1598, corte) | Una fila por edad al tener un hijo, con la barra de 2014 (gris) y la de 2024 (marrón) y cuánto bajó en su caja. Los dos grupos con más nacimientos se marcan con un borde de tinta cuando la voz los nombra |
| Cierre | "Datina" (1949) | El sol, a velocidad 1,5 |

## Cómo está hecho

- **La voz:** `node scripts/guion-voz-natalidad-completo.mjs` escribe el texto con los datos. Junta las frases
  aprobadas de Natalidad40 y de NatalidadProvincias, con los controles de los dos guiones. Lo lee Claudio Antoci
  (`voz-elevenlabs.mjs natalidad-completo claudio --velocidad 1.12`, 68 s, unos 900 créditos cada lectura). El 13 de
  diciembre de 2026 el autor pidió no decir "madre": la frase de las edades pasó de "más cuanto más joven la madre" a
  "más cuanto más baja la edad" (la eligió entre tres) y la voz se volvió a leer entera. En pantalla dice "Edad al tener
  un hijo". Lo que se lee está en `guiones/natalidad-completo-voz.md`. Los archivos de la voz
  dicen "40s" en el nombre porque `voz-elevenlabs.mjs` lo pone siempre.
- **Tres medidas en un video:** el país, la OCDE y las edades cuentan nacimientos registrados. Las jurisdicciones
  cuentan nacidos cada mil habitantes. La voz marca el cambio ("Contando los nacidos cada mil habitantes", "los
  nacimientos bajaron") y cada parte tiene su fuente en el título. El sitio no publica la tasa del país, y por eso el
  país va en nacimientos.
- **Controles:** el video no se arma en estos casos:
  - la voz no es la lectura de este texto, palabra por palabra;
  - los datos ya darían otro texto;
  - un momento no está en su frase, o no está en el orden del texto;
  - las líneas de la OCDE no terminan en las cifras que dice la voz;
  - las filas o el gráfico no entran sobre la zona de abajo.
- **El satélite del comienzo** (`ArranqueSatelite.tsx`): la imagen `satelite-argentina` de `licencias.ts`, reproyectada
  con la misma proyección del mapa gris y al doble del cuadro, para que la cámara empiece cerca sin verse borrosa. El
  mapa gris está debajo todo el tiempo: cuando el satélite se funde, el borde del país cae justo sobre la silueta. El
  título y el detalle del país van sobre hojas de papel que el satélite se lleva al fundirse (los rótulos del satélite C
  van sin cuadro, pero estos son bloques de texto, y el autor eligió la maqueta con las hojas). El texto del título
  queda en el mismo lugar que en las otras partes. La hoja del título está desde el primer cuadro, porque la voz empieza
  en el cuadro 1 y con la hoja creciendo la primera palabra quedaba sobre la imagen.
- **Piezas:** el mapa es `MapaGrisAnimado` sin su marco (`marco={false}`): el video pone el papel, el título de cada
  parte y la firma. Empieza como una sola pieza (`bordes`). El detalle de dos años es `DetalleAnios`, que comparte con
  `NatalidadProvincias`. `Dato` acepta otra caja (la violeta de la OCDE). `NatalidadProvincias` y `LugaresMapaGris`
  dan los mismos cuadros que antes de estos cambios.
- **Movimiento del satélite:** la cámara es "Alejarse desde dentro de un país (E)", 90 cuadros con las claves medidas
  (de 3,3 a 1), desde el centro del país. Termina antes de que la voz diga la primera cifra. La hoja del detalle crece
  con "Escala al entrar (A, tarjeta)", ya opaca. El borde del país se dibuja en 14 cuadros, como los límites de
  `SateliteAnimado`. El fundido dura 14 cuadros con `Easing.inOut(Easing.quad)` y termina 4 cuadros antes del corte. La
  guía no mide su curva. Si la cámara no terminara antes de "777" o el fundido empezara antes de que la caja del país
  esté entera, el video no se arma.
- **Movimiento:** las líneas de la OCDE se dibujan en 24 cuadros con `Easing.inOut(Easing.quad)`, como en
  Natalidad40. El fundido del país dura 15 cuadros con la misma curva, porque la guía no mide la suya. El borde de las
  barras es el "Subrayado a mano (E)": 22 cuadros, lineal como se midió.
- **Sonido:** el comienzo suma el "whoosh" de cámara de Natalidad40 (volumen 0,3) mientras la cámara se aleja. El resto
  es una copia a propósito del de `Natalidad40.tsx` y `NatalidadProvincias.tsx`. Créditos para la
  publicación: `guiones/natalidad-completo-descripcion.md`.

## Controles del 12 y 13 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura.
- Cada rótulo y cada caja quedan enteros al menos 1,2 s (36 cuadros) antes de su corte: la caja del país a 68 cuadros,
  el detalle de Tierra del Fuego a 181, la caja de la Argentina en la OCDE a 49 y la marca de 2024 en las edades a 44.
- Los tres cambios de parte, mirados cuadro por cuadro en el video exportado.
- `npm run lint` sin errores. Exportado a `out/natalidad-completo/natalidad-completo.mp4` (72 s) y masterizado a −14 LUFS
  (`-master.mp4`), sin huecos de silencio. El sonido se midió, pero nadie lo escuchó todavía.

## Controles del 13 de diciembre de 2026 (el satélite)

- Desde el cuadro 426, todos los cuadros de la inspección son iguales, píxel por píxel, a los del video con el mapa gris.
  Solo cambia el comienzo.
- Las dos hojas de contacto, mirados además los cuadros 0, 3, 5, 8, 15, 40, 61, 63, 64, 66, 70, 90, 200, 380, 414, 420,
  426, 428 y 429: el título, el detalle y el borde del país dentro de la zona segura. La hoja del título se pasa un poco
  del borde izquierdo de la zona y la del detalle, del derecho: es solo el papel, el texto queda adentro.
- Solo cuadros quietos: el movimiento (la cámara, el borde del país y el fundido) no se miró en el video.
- `npm run lint` sin errores. Exportado y masterizado a −14 LUFS, 72,15 s, sin huecos de silencio. El "whoosh" se midió,
  pero nadie lo escuchó todavía.

## Pendiente

- El autor vio el video completo el 13 de diciembre de 2026 y le gustó. Falta que vea el satélite en movimiento: la
  cámara, el borde del país y el fundido al mapa gris.
- El primer tercio de segundo es oscuro: la imagen se aclara en 15 cuadros, como en `SateliteAnimado`.
- Sobre el satélite, la palabra "DATINA" de la firma se lee poco (como en `SateliteAnimado`): el sol sí se ve.
- El "whoosh" de la cámara empieza con la primera palabra de la voz: se midió, no se escuchó.
- El marrón oscuro del degradé (#8f5c00), que ahora es "2024" y "la Argentina" en todas las partes, no está en la tabla
  de colores de `REGLAS.md`.
