---
name: marca-datina
description: La marca de Datina fuera del sitio. Usar al armar placas, carruseles de Instagram, imágenes para redes, portadas, presentaciones, PDF o cualquier pieza con el aspecto de Datina, y al revisar si una pieza es de la marca. Colores, letras, logo, tono y lo que nunca va.
---

# Marca Datina

Para piezas que salen del sitio: placas, carruseles, portadas, presentaciones. El sitio tiene sus propias reglas (`.claude/rules/visualizaciones.md`) y los videos las suyas (`video/REGLAS.md`). Esta skill no las reemplaza: toma de ahí lo que vale para una imagen suelta.

Los valores de abajo son copia de `:root` en `scripts/datina.css`. Si no coinciden, manda el CSS, y se corrige esta skill en el mismo cambio.

Un aspecto que el autor no aprobó se le muestra antes de darlo por bueno: primero una placa, después la serie.

## La idea

Las 24 Argentinas en números. Los colores de la bandera sobre blanco, el Sol de Mayo como acento y el gorro frigio del escudo como único rojo. Solo modo claro.

## Colores

| Nombre | Hex | Para qué |
|---|---|---|
| Tinta | #18212B | Texto y cifras |
| Gris | #56606C | Texto secundario, fuente y año |
| Blanco | #FFFFFF | Fondo |
| Fondo | #F6F8FB | Fondo alternativo, apenas gris azulado |
| Celeste | #74ACDF | Barras, formas, fondos de color |
| Celeste fuerte | #2C74B5 | Texto de color, fondos con letra blanca |
| Azul hondo | #1F5E97 | Fondo oscuro de la marca |
| Celeste suave | #DCEBF8 | Fondos de tarjeta y resaltados |
| Sol | #F6B40E | Acento: una cosa por placa |
| Sol hondo | #926400 | Cifras en dorado sobre blanco |
| Sol suave | #FDF0CC | Fondo de un resaltado |
| Rojo | #C8102E | Solo el gorro del logo |
| Violeta | #7A4FA0 | Solo la OCDE |

Contraste medido (WCAG, 4,5 a 1 para letra chica y 3 a 1 para letra grande):

| Letra sobre fondo | Contraste | Sirve |
|---|---|---|
| Tinta sobre blanco | 16,3 | Siempre |
| Tinta sobre celeste | 6,7 | Siempre |
| Tinta sobre sol | 8,9 | Siempre |
| Blanco sobre azul hondo | 6,8 | Siempre |
| Blanco sobre celeste fuerte | 4,9 | Siempre |
| Sol hondo sobre blanco | 5,2 | Siempre |
| Sol sobre azul hondo | 3,7 | Solo cifras y títulos grandes |
| Blanco sobre celeste | 2,4 | Nunca |
| Sol sobre blanco | 1,8 | Nunca como letra: solo como forma |

Una combinación que no está en la tabla se mide antes de usarla (skill `better-colors`).

Verde (#009E73) y bermellón (#D55E00) solo para un cambio bueno o malo que nadie discute, y nunca en política. Nada de azul marino, negro puro ni degradados de otros colores.

## Letras

- Roboto Flex para todo. Los archivos están en `scripts/fuentes/` (`RobotoFlex.ttf` para dibujar con Pillow, `web/` para HTML).
- Títulos y cifras grandes: angosta, eje `wdth` de 25 a 45, peso 500 o más, interlineado 1,1.
- Texto: peso normal, interlineado 1,4 a 1,55.
- Bajada debajo de un título: peso 340, color #2B3440.
- Roboto Mono, en mayúsculas y con algo de espacio entre letras, solo para rótulos de hasta tres palabras: la fuente, el año, el tema.
- Nada de serif ni Arial.

## Logo

DATINA en mayúsculas, Roboto Flex angosta (`wdth` 25, `opsz` 144), peso 500, con el gorro frigio rojo sobre la I. El dibujo del gorro está en `a.marca` de `scripts/plantilla.html`: se copia de ahí, no se redibuja. Sobre blanco va en celeste fuerte y sobre azul, en blanco. El Sol de Mayo acompaña al logo y es la firma de los videos.

No se deforma, no se inclina, no se le cambia el color del gorro ni se le pone sombra.

## Formas

- Tarjetas con radio 18, lo de adentro 10, barras de gráfico 4.
- Sombras teñidas de azul, nunca negras: `0 10px 28px -16px rgba(31,94,151,.24)`.
- Espacios de la escala: 4, 8, 12, 16, 24, 32, 48, 72, 96 y 144. Lo que va junto, junto.
- Banderas provinciales al lado del nombre de una provincia.
- Sin viñetas, sin flechas decorativas (la de "Deslizá" de las placas indica una acción y va), sin íconos de banco de imágenes.

## Placas para Instagram

El autor pidió el 24 de diciembre de 2026 que las placas tengan el aspecto de los videos, no el del sitio: la primera prueba, sobre blanco y en Roboto Flex, le gustó de contenido pero no de fondo. El aspecto de afiche de los videos está en `video/src/videos/salarios-collage/afiche.tsx` y manda sobre lo de "Letras" de arriba, que queda para piezas con el aspecto del sitio.

Aspecto de afiche:

- Fondo de un color lleno, nunca blanco: celeste fuerte (#2C74B5), sol (#F6B40E), tinta (#18212B) y, desde el 24 de diciembre de 2026 por pedido del autor, naranja (#F0861A, el de las exportaciones) y rojo (#C8102E). Sobre rojo el logo va entero en crema, porque el gorro rojo no se vería. Sobre sol y naranja, el Sol de Mayo va en crema. Encima, el papel de `video/public/collage/papel-afiche-sombra.png`.
- La palabra fuerte, una por placa, en Saira Condensed 900, en mayúsculas, estirada al ancho y un poco gastada (el filtro `afiche-gastada` de `afiche.tsx`). Sobre azul o tinta va en sol, y sobre sol, en tinta.
- Lo que la acompaña, en Piazzolla itálica 800, en crema (#F6EEDB) o tinta.
- Rótulos y fuente en Chivo Mono 500.
- Saira, Piazzolla y Chivo Mono no están en el repositorio: los videos las toman de `@remotion/google-fonts`. Para una placa suelta se bajan de npm (`@fontsource/saira-condensed`, `@fontsource/piazzolla`, `@fontsource/chivo-mono`) a una carpeta fuera del repositorio.
- El logo, en Roboto Flex angosta como siempre, en crema sobre azul o tinta y en tinta sobre sol, con el gorro rojo.

Reglas de la placa:

- 1080 x 1350. Márgenes de 72 o más: la grilla del perfil recorta los bordes de la primera placa, así que su gancho va centrado y lejos de los bordes. Cuánto recorta cambia con las versiones de Instagram: antes de publicar la serie, mirar la primera placa en el perfil.
- Una idea por placa. La palabra fuerte o la cifra es lo más grande.
- Si hay una línea de referencia (el promedio del país), su nombre y su valor van escritos encima de la línea, no en el pie.
- Qué mide, el año y la fuente van siempre, pero chicos y abajo de todo (unos 19 píxeles en Chivo Mono): que no compitan con el gancho.
- "Deslizá" no va como texto en el pie. Va como una pieza con vida y sola: la palabra en cursiva, grande, al lado del final del título, con una flecha larga dibujada a mano que se sale por el borde derecho. Acá sí va flecha, porque indica una acción.
- Logo chico arriba a la izquierda en todas las placas, y `datina.com.ar` en la última.
- Los gráficos con datos de verdad, nunca de adorno: las barras salen de la tabla del día.
- De dónde sale una cifra: de la tabla de su ficha en `sitio/datos/` de `main` (para el sueldo, `salarios_provincias.csv` y el mes de `resumen.salarios` en `fichas.js`), no del último período de `tabla_larga.csv`. Si un video ya dice esa cifra, tiene que ser la misma (`video/src/datos/*.json`). El 24 de diciembre de 2026 una placa salió con el sueldo de junio, que lleva el aguinaldo y da un 34% más que el del video: el autor lo notó. La ficha saltea junio y diciembre por eso. Antes de tomar datos, mirar que la rama no esté atrás de `main`.
- El Sol de Mayo de Datina va en las placas (pedido del autor): el dibujo de `video/src/estilo/sol.tsx`, con su cara, chico y arriba a la derecha, como la firma de los videos. No se mezcla con "Deslizá": grande y al lado de la flecha le quitaba sentido (el autor lo rechazó el 24 de diciembre de 2026).
- Contra el aspecto de hecho por una máquina: nada perfectamente derecho ni parejo. Los textos y la palabra fuerte, inclinados uno o dos grados, un trazo a mano con sentido (la palabra "promedio" tachada en "El argentino promedio no existe"), las barras apenas torcidas sin cambiar su alto, y el gastado de la tinta suave, que no parezca un filtro.
- Al autor le gustan las piezas ágiles y vivas. Ante la duda entre prolijo y con vida, con vida.

## Carruseles

- Los fondos se intercalan de una placa a la otra (pedido del autor del 24 de diciembre de 2026): azul, sol, tinta, naranja, rojo y crema (#F6EEDB, el papel de los videos, en lugar de blanco). Dos placas seguidas no repiten fondo. La primera y la última van en el mismo color.
- Sobre sol, el acento es azul hondo (#1F5E97) y el texto tinta. Sobre naranja, acento crema y texto tinta. Sobre crema, acento celeste fuerte y texto tinta.
- Las cuentas del propio sitio (tablas, fuentes) van abiertas, nunca exactas: "+350 tablas de +70 fuentes, y sumando". El sitio crece y la placa fijada no se rehace (pedido del autor). La cota tiene que sostenerse como mínimo con `sitio/datos/catalogo.json` de `main`.
- Cada frase dice lo que mide su tabla, con las aclaraciones de la ficha y de `datos/manual/distorsiones.json` (por ejemplo "en línea recta", "robos registrados", la nota de CABA). El pie nombra el organismo de cada fuente, no solo la sigla. Las dos cosas frenaron una auditoría.

## Antes de mostrar una placa

El agente `auditor-cifras`, dos veces y por separado (`CLAUDE.md`, "Auditoría de cifras"). Se le muestra al autor con el resultado.

## Tono

El de `.claude/product-marketing.md`: demostrar antes que explicar, español rioplatense, sin punto y coma ni signos de exclamación, neutro en política. Las cifras salen de las tablas del día, nunca de memoria.

## Nunca

- Suicidio como gancho, ranking o cifra destacada.
- Colores de partidos en una pieza de la marca.
- Una cifra sin año o sin fuente.
- Modo oscuro.
