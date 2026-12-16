# ¿Cuántas pensiones por invalidez paga el Estado?

Video vertical con voz, unos 50 segundos (`PensionesInvalidez` en el Studio, carpeta "Otros-datos"; la maqueta sin voz
es `MaquetaPensiones`). Pedido del autor del 13 de diciembre de 2026: "videos de otros datos: petróleo, discapacidad,
etc". Discapacidad es la ficha de las pensiones no contributivas por invalidez del sitio.

## Decisiones del autor (13 de diciembre de 2026)

- Sobre el primer texto (solo el mapa) pidió "hacelo entretenido, ganchero" y buscar una comparación con alguna guerra.
  La búsqueda encontró que esa comparación es la de una de las partes del debate (Adorni en 2024, Caputo en 2026, y
  antes Dujovne y Lousteau, con Chequeado calificándola de falsa) y que el dato no la sostiene: el Reino Unido en abril
  de 1922 pagaba unas 922.000 pensiones por invalidez de guerra, 21,6 cada mil habitantes de Gran Bretaña, y la
  Argentina hoy tiene 24,7. Eligió "Sin guerras, con el crecimiento": el video empieza por cuánto crecieron.
- El mapa gris con degradé, "así está bien".

## Cómo está hecho

- **La voz:** `node scripts/guion-voz-pensiones-invalidez.mjs` escribe el texto con `src/datos/pensiones-invalidez.json`
  (lo arma `scripts/preparar-pensiones-invalidez.mjs` desde el sitio) y frena si una frase deja de ser cierta: el año más
  alto, que después bajaron, "se multiplicaron por 16" (a menos de un cuarto), la más baja y las cuatro más altas sin
  empates, todas en el norte, y "más de 3 veces la proporción del país". Lo lee Claudio Antoci a 1,12 (46 s, sin pausas
  para acortar). Lo que se lee está en `guiones/pensiones-invalidez-voz.md`.
- **Dos partes** (`Escena.tsx`, que usan la maqueta y el video):
  1. "¿Cuántas pensiones por invalidez paga el Estado?": una barra por año (el promedio de sus doce meses) que entran con
     la pregunta, la cifra del primer año y la del más alto cuando la voz las dice, "16 veces las de 2001", y los años
     que siguen, que bajan, con la cifra del último mes.
  2. "¿Dónde hay más?" (corte): el mapa gris de NatalidadProvincias (`MapaGrisAnimado` con `alCostado`), la más baja como
     rótulo pasajero, las cuatro más altas, el foco en Chaco con su detalle frente al país y la aclaración de que no
     cuenta cuántas personas tienen una discapacidad.
- **Cada momento en su palabra:** `PensionesInvalidez.tsx`, con `src/videos/otros-datos/voz.tsx` (la voz comparada palabra
  por palabra con el texto, `cue()`, el orden y el sonido de NatalidadCompleto: voz, "Tango de Manzana", efectos y la
  frase final del Himno). Créditos para la publicación: `guiones/pensiones-invalidez-descripcion.md`.

- **Efectos:** con el nivel provisorio de NatalidadCompleto (`NIVEL_EFECTOS`, 2,5, a elegir por el autor) y la tecla en
  cada palabra de los títulos.
- **Pendiente del autor:** si queda con este formato o se rehace con uno propio (`BITACORA.md`, "Otros datos", punto 6).

## Controles del 13 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura. La fuente de las barras va en un renglón: con la
  pregunta en cuatro, una de tres se pisaba con el rótulo del gráfico.
- Cada rótulo entero al menos 1,2 s antes de su corte, y las barras enteras antes de la cifra del primer año.
- Video: `out/otros-datos/pensiones-invalidez-master.mp4` (−14 LUFS).
