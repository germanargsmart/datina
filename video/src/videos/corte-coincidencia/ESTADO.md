# Prueba del corte por coincidencia (15 de diciembre de 2026)

Pedido del autor del 15 de diciembre de 2026 (`BITACORA.md`, "Tres cuentas de Instagram"). Eligió probar aparte el corte que Chris Moran mostró sobre un video de Vox, antes de sumarlo al catálogo de transiciones (`estilo/03-transiciones.md`). La receta está en `estilo/fuentes/informe-v8-instagram-atencion.md`, punto 6. No se publica.

## Qué hay

Tres clips de 4,4 s en el Studio, carpeta "Pruebas-de-estilo". Los tres salen del mismo componente, `CorteCoincidencia.tsx`:

| Clip | Qué hace |
|---|---|
| `PruebaCorteAlejarse` (el elegido) | El satélite empieza más cerca (1,8) y la cámara se aleja. A mitad de camino, en la pose más rápida, corta seco al mapa gris, que termina de alejarse y frena en su lugar de siempre |
| `PruebaCorteAcercarse` | Lo mismo al revés: el satélite empieza más lejos (1 / 1,15) y la cámara se acerca. Es un movimiento mucho más corto que el de alejarse (ver abajo) |
| `PruebaCorteFundido` | El paso de hoy, para comparar: sin cámara, el satélite se funde en 14 cuadros sobre el mapa gris |

Los tres siguen el mismo orden:

- un segundo quieto en el satélite
- un segundo de movimiento, con el corte en el cuadro 40 (1,33 s)
- un momento quieto en el mapa gris
- los límites entre provincias, que aparecen en 12 cuadros.

Sin cifras, sin texto y sin sonido.

Los videos de los tres están en `out/corte/` (fuera de git).

## Cómo está hecho

- **El mismo encuadre:** el satélite y el mapa gris salen de la misma proyección (`useMapaGris`) y van dentro de la misma capa que se agranda. El papel, la cuadrícula y la firma quedan quietos afuera, como en la cámara a Tierra del Fuego de NatalidadCompleto.
- **Una sola escala, de pose en pose** (`AVANCE`, a 12 poses por segundo):
  - acelera en 3 poses
  - en la pose del corte da el salto más grande
  - frena en 8 poses, unos 20 cuadros, lo que tarda en frenar la escena que entra en el empuje de escala T3.
- **Controles del programa:** frena si el corte no cae en el borde de una pose, si el salto más grande no es el del corte, si la cámara cambia de sentido o si al satélite le falta imagen alrededor.
- **Cuánto se mueve:** en la pose del corte, la escala cambia un 11% al alejarse, como en el empuje de escala T3 (de 1 a 1,08 y a 1,2 en 2 o 3 poses). Al acercarse cambia solo un 2,5%: la imagen de la NASA termina en los 12° de latitud norte, y más lejos que 1 / 1,15 su borde asoma arriba del cuadro como una franja lisa (con 0,8 se veía entera, con 1 / 1,2 quedaban 11 píxeles). Para acercarse más haría falta otro recorte del satélite, más grande.
- **Los valores son nuestros:** no se midieron en el video de Vox. Para medirlo hay que bajarlo, y eso necesita el sí del autor.

## Qué falta

1. **Elegido el 15 de diciembre de 2026:** "A, alejarse". Ya está como T15 en `estilo/03-transiciones.md` y la decisión, en `BITACORA.md`.
2. **Probado en NatalidadCorto (15 de diciembre de 2026, "Sí, probalo"):** ver abajo. Falta que el autor elija.
3. **Antes de esa prueba, el plan era probarlo en un video:** en el lugar donde hoy está el fundido, en el arranque con el satélite (`ArranqueSatelite`, `FUNDIDO`). Lo usan NatalidadCompleto, NatalidadPreguntas, NatalidadPrueba y NatalidadCorto.

   Ahí el satélite tiene la hoja del título encima: hay que ver si la hoja se queda quieta durante el corte. El arranque ya se aleja del país antes del fundido (`ALEJA`, de 3,3 a 1): el corte podría ir dentro de ese movimiento.
4. **Visto de paso, sin tocar:** cuando aparecen los límites entre provincias, las Malvinas casi desaparecen. El borde color papel de `MapaGris` (`mapas.tsx`) se come las islas chicas. Puede pasar en los otros videos con el mapa gris y sus límites: no se revisó.

## La prueba en NatalidadCorto

Dos composiciones nuevas en el Studio, carpeta de Natalidad, que no se publican: `NatalidadCortoCorte` y `NatalidadCortoCorteHojaAntes`. Son NatalidadCorto con `paso`. `NatalidadCorto` sigue igual, con el fundido, y los otros tres videos con el satélite también: el interruptor de `ArranqueSatelite` (`corte`, `saleDetalle`) está apagado si no se dice. Los primeros 300 cuadros de los cuatro se compararon antes y después del cambio: iguales, salvo diferencias chicas en la fuente que entra desenfocada, que aparecen también entre dos armados del mismo código.

**Cómo es:**
- La cámara está cerca de la hoja del país desde "Casi" (unas 1,76 veces). Desde el cuadro 160 se aleja hasta el país entero con la escala de T15, alrededor del único punto que no se mueve en ese camino.
- El corte seco al mapa gris va en el cuadro 170, la pose que empieza justo antes de "país" (171). El salto en el corte es de un 11%, como en la prueba aparte.
- El mapa gris sigue con la misma cámara y queda en su lugar en el cuadro 190, cuando empiezan a dibujarse los límites ("contando").
- Mientras está agrandado, pasa por debajo de la pregunta, que ya no tiene la hoja: arriba se desvanece antes de llegar a ella, como en la cámara a Tierra del Fuego.
- La caja del país se ve entera y quieta 1,2 s antes de que la cámara se mueva o la hoja salga (el código lo controla).

**Lo que cambia respecto de la prueba aparte:** cuando corta, la hoja del país tapa casi todo el satélite, y del país se ve poco. Por eso hay dos versiones:

| Composición | La hoja del país |
|---|---|
| `NatalidadCortoCorte` | Se va con el corte, como todo lo de la escena ("Salidas", `02-movimiento.md`) |
| `NatalidadCortoCorteHojaAntes` | Sale por el borde derecho en 5 cuadros, acelerando, antes de que la cámara se mueva ("Objeto: sale por un borde", E). En el corte se ve solo el satélite, con mucho mar oscuro |

Los primeros 8,7 s de las dos y de NatalidadCorto de hoy están en `out/corte/` (fuera de git), con sonido y sin masterizar. No se sumó ningún sonido.

**Los videos enteros (15 de diciembre de 2026, "probá con un video con los nuevos ajustes"):** `out/natalidad-corto-corte/natalidad-corto-corte-master.mp4` (la hoja se va con el corte) y `natalidad-corto-hoja-antes-master.mp4` (la hoja sale antes), con el sonido a −14 LUFS (`masterizar.mjs`). Fuera de git. Todo lo demás es igual a NatalidadCorto.
