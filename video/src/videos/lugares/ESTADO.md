# Lugares: fotos y mapas para los videos geográficos

Pedido del autor del 12 de diciembre de 2026, con tres videos de Vox como referencia: hablar de lugares de la Argentina,
comparar provincias y hablar de la Antártida con imágenes de cada lugar.

## Lo que eligió el autor

- **Tres tratamientos:** el mapa satelital (Vox Atlas), la foto con cifras encima (Sudáfrica) y el mapa gris con color
  (Colegio Electoral).
- **Primera tanda de fotos:** un paisaje por región y la Antártida.
- **Licencias:** se mantiene la regla de siempre (dominio público, CC0 o CC BY). Nada con SA: obligaría a publicar el
  video con la misma licencia.

## Lo que hay

- **16 imágenes** en `public/imagenes/`, registradas en `src/estilo/licencias.ts` (de ahí sale `LICENCIAS.md`):
  - Catorce fotos de Wikimedia Commons, con la licencia leída en la ficha de cada archivo y achicadas a 2160 px del
    lado corto. Wikimedia pide bajar sus miniaturas de 3840 px y no los originales.
    - Quebrada de Humahuaca, Cataratas del Iguazú, Aconcagua, Sierras Chicas, llanura pampeana.
    - Perito Moreno, Fitz Roy, Península Valdés desde la Estación Espacial y un pingüino de Valdés.
    - Mar del Plata, Ciudad de Buenos Aires y el Obelisco.
    - Una base argentina en la Antártida y el Canal Lemaire.
  - Dos recortes del Blue Marble de la NASA (diciembre, dominio público): la Argentina y la Antártida.
- **`src/estilo/satelital.tsx` (`FondoSatelital`):** reproyecta la imagen de la NASA con la misma proyección de d3 que
  dibuja las provincias, así los límites coinciden. Los límites salen siempre de la geometría del sitio, nunca de la
  imagen. Cada imagen satelital necesita sus límites en `LIMITES`.
- **Cuatro bocetos quietos** (`Bocetos.tsx`, carpeta "Lugares" del Studio), con la zona segura:
  - `BocetoAtlasArgentina`: las dos provincias donde más bajó la natalidad.
  - `BocetoAtlasAntartida`: el sector argentino y las 13 bases. Los datos salen de `scripts/preparar-antartida.mjs`,
    con las tablas del sitio.
  - `BocetoFotoCifras`: la natalidad de la Ciudad sobre la foto.
  - `BocetoMapaGris`: las cinco provincias donde más bajó la natalidad, con un círculo por la baja.

## Maquetas para ordenar los datos (12 de diciembre de 2026)

El autor vio los bocetos y pidió sacar los datos de adentro de las provincias, o achicarlos, y probar otros cuadros y
otras proporciones en el satélite. `Maquetas.tsx` (carpeta "Lugares" del Studio, `Maqueta...`) tiene:

- **Mapa gris:** A, rótulos en una columna con línea. B, puntos chicos con la cifra al lado. C, números y lista con
  barras. D, las 24 jurisdicciones en cuatro tonos según cuánto bajó. E, rótulos apenas afuera del mapa, a la altura de
  su provincia.
- **Satélite:** A, cuadros chicos. B, cuadros con una barra contra el total del país. C, cifras sobre el mapa sin
  cuadro. D, números y tabla con barras.
- **Segunda ronda (mismo día):** al autor le gustaron la E del mapa gris y la C del satélite. Pidió la E con los
  colores por intensidad de la D (F, con los cuatro tonos, y G, con un degradé continuo), la C con el cuadro blanco de
  la A (satélite E) y que los puntos de Salta y Jujuy no parezcan de la misma provincia. Desde entonces cada punto va en
  el centro visual de su provincia (el punto de adentro más lejos de sus bordes, no el centroide, que en Salta cae junto
  a Jujuy), las provincias con dato llevan su borde en tinta, y si la línea de un rótulo pasaría por otra provincia
  marcada, sale primero hacia el norte (Jujuy).
- **Elección del autor (mismo día):** el mapa gris G (degradé continuo) y el satélite C (sin cuadro), con el rótulo de
  Tierra del Fuego debajo de las Malvinas. Lo demás de `Maquetas.tsx` queda como referencia. Decisión en `BITACORA.md`,
  "Videos con lugares".
- Las listas paran en cuatro y no en cinco porque Mendoza y Buenos Aires empatan (`primeras()` no corta un empate).

## Piezas animadas (12 de diciembre de 2026)

El autor pidió animar las dos elegidas. Quedan en tres archivos:

- `mapas.tsx`: la geometría y el dibujo que comparten las maquetas y las piezas (centro visual, rótulos, líneas, mapa
  gris, satélite y dónde va cada rótulo de G y de C). Las maquetas dan los mismos píxeles que antes de separarla.
- `piezas.tsx`: `MapaGrisAnimado` y `SateliteAnimado`. Reciben una fila por jurisdicción (`codigo`, `nombre`,
  `valor`), las que llevan cifra en el orden en que entran, la función de `textos.ts` que escribe la cifra, la pregunta
  y la fuente. Los momentos (`momentos`) son opcionales, para que un video con voz las haga entrar con `cue()`. El
  último cuadro de cada una es la maqueta aprobada (comparado píxel por píxel: cambian solo el sol de la firma, que
  gira, y el borde de una letra).
- `MapasAnimados.tsx`: las dos pruebas con los datos de natalidad, ocho segundos cada una (`LugaresMapaGris` y
  `LugaresSatelite` en el Studio, con sus hojas de contacto).

Cómo entran: en el mapa gris, el mapa se asienta, las provincias se pintan de norte a sur, crece la referencia y entra
cada rótulo (el borde de la provincia, el punto, la línea, el nombre desde su máscara y la caja amarilla que se barre),
de la que menos bajó a la que más, cada 15 cuadros. El mapa gris va quieto. En el satélite, la imagen se aclara, la hoja
del título crece, los límites se dibujan, entran los rótulos igual y la cámara se acerca despacio (+0,5% por segundo)
hasta quedar como la maqueta. Para eso la imagen se dibuja un 3% más grande de cada lado (`margen` de `Satelite`).

Las dos son escenas enteras: dibujan su papel, la pregunta y la firma. En un video de varias escenas, donde eso ya lo
pone el video, van a necesitar una forma de apagarlo (se suma cuando se usen por primera vez). La del satélite recibe
en `momentos.hasta` el corte de su escena, para que la cámara llegue a la maqueta justo ahí.

El recorte de la NASA llega desde entonces hasta el meridiano de Greenwich: en los 10° Oeste quedaba una esquina oscura
abajo a la derecha, también en la maqueta aprobada.

## Pendiente

- **Las bases antárticas no se pueden publicar todavía.** La tabla de bases del sitio está entre las de COMNAP
  (`TABLAS_COMNAP` en `scripts/03_construir_sitio.py`): sus datos se pueden usar solo con fines educativos y sin fines
  comerciales, citando a COMNAP. Antes de publicar un video con las bases, el autor decide si el video cumple esa
  condición, o los lugares salen de otra fuente.
- **Fotos de bases:** Commons tiene una sola foto con licencia libre (la bahía Esperanza). No hay de Marambio ni de
  Carlini con licencia libre en la búsqueda del 12 de diciembre de 2026.
- **El satélite alcanza para cuadros quietos y para el acercamiento lento** (45 px por grado en la Argentina, 15 en la
  Antártida), no para acercarse a una provincia: la imagen se reproyecta una sola vez y la cámara la agranda.
- **Peso:** las 16 imágenes suman unos 17 MB en el repositorio.

- El mapa gris ya tiene su primer video: `NatalidadProvincias` (`src/videos/natalidad-provincias/ESTADO.md`), que le sumó
  a la pieza la pregunta al ritmo de la voz, un rótulo pasajero y un foco. Y el segundo: `NatalidadCompleto`
  (`src/videos/natalidad-completo/ESTADO.md`), que la usa sin su marco (`marco`), con el país de una sola pieza que se
  divide en sus 24 (`bordes`) y con `DetalleAnios`, el detalle de dos años que comparten los dos videos.
- El satélite tiene su primer video desde el 13 de diciembre de 2026: el comienzo de `NatalidadCompleto`
  (`src/videos/natalidad-completo/ArranqueSatelite.tsx`), que no usa `SateliteAnimado`. La imagen se reproyecta con la
  proyección del mapa gris al doble del cuadro y la cámara se aleja desde 3,3 veces. En los primeros cuadros la imagen
  queda unas dos veces más grande que el original (45 px por grado): se ve apenas blanda, y en movimiento no se nota.
- Que el autor apruebe el movimiento de las dos piezas. La foto con cifras y la Antártida esperan su propia ronda de
  maquetas.
- Sumar los tres tratamientos a las reglas del motor (`REGLAS.md`). El 12 de diciembre de 2026 no se tocaron porque otra
  sesión las estaba cambiando (motor v3). Sumar también la NASA a los bancos de
  `estilo/06-imagenes.md`: solo lo hecho por la NASA, que según su página de uso de imágenes en general no tiene
  derechos de autor en los Estados Unidos, y nunca lo que publica de terceros, que lleva el nombre de su dueño.
