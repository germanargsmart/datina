# Guía de estilo de video

Sistema de instrucciones para hacer videos explicativos en Remotion con el estilo de las referencias que eligió el autor el 29 de noviembre de 2026: seis videos y dos imágenes (que resultaron ser cuadros de v3 y v1). Cada video lo analizó un agente cuadro por cuadro, con mediciones hechas por programa: colores en hex con Pillow, tiempos en cuadros y posiciones en fracciones del cuadro. Los informes completos están en `fuentes/`. Las "escenas tipo" de cada familia son ejemplos armados con esas medidas, no copias de una escena real.

## Estado de cada familia

| Familia | Estado |
|---|---|
| D. Gráfico sobre papel | **Probada en código** el 29 de noviembre de 2026: la composición `PruebaGraficoPapel` se comparó cuadro a cuadro con el original y coincide. Ver el final de `familias/d-grafico-papel.md` |
| A, B, C, E y F | Medidas tomadas de los informes, **sin probar todavía en código**. La primera vez que se use cada una, compararla con su referencia y corregir la guía |

Lo que no se analizó: el sonido (v1 y v4 tienen pista de audio). Las tipografías son siempre candidatas por parecido.

**Antes de hacer cualquier video, leer en este orden:**

1. Este archivo.
2. `01-base.md`: lo que comparten todas las familias (cadencia, unidades, ritmo, color).
3. El archivo de la familia que se va a usar, en `familias/`.
4. `05-remotion.md`: cómo se escribe en código.
5. `../REGLAS.md`: lo que vale hoy cuando el video es de Datina (identidad del sitio, sonido, zonas y decisiones abiertas). De dónde sale cada regla, con su fecha: `../BITACORA.md`. `07-datina.md` solo dice dónde quedó cada cosa. Cómo se guarda el trabajo en el repositorio privado: `08-copia-privada.md`.

`02-movimiento.md`, `03-transiciones.md` y `04-texturas.md` son catálogos: se consultan por la receta que haga falta.

## Las seis familias

Las referencias no son un solo estilo. Son seis familias con una base común:

| Familia | Archivo | Referencia | En una línea |
|---|---|---|---|
| A. Collage pop | `familias/a-collage-pop.md` | v6 | Recortes en blanco y negro con un solo objeto en naranja-rojo, papel arrugado, medios círculos planos, semitono y cinta. Titulares en grotesca negra |
| B. Archivo y tablero | `familias/b-archivo-tablero.md` | v4 | Recortes en grises sobre papel kraft, cinta, chinches, sellos de goma rojos e hilo rojo de detective. Rótulos a máquina de escribir |
| C. Grabado documental | `familias/c-grabado-documental.md` | v3 y la imagen del grabado | Grabados de época a sangre con una figura teñida de amarillo o violeta, rótulos en serif, círculos y flechas a mano, foco por oscurecimiento |
| D. Gráfico sobre papel | `familias/d-grafico-papel.md` | v1 y la imagen del gráfico | Gráfico de barras sobre papel cuadriculado crema, barras celestes con textura de tinta, título en serif. 100% en código |
| E. Mapas documentales | `familias/e-mapas-documental.md` | v5 | Mapas planos con un país en rojo y halo, retratos en círculo, logo de disco, zoom hasta llenar la pantalla de un color |
| F. Años tipográficos | `familias/f-anios-tipograficos.md` | v2 | Contador de años en el que cada año usa una tipografía de su época y cada cifra rueda como odómetro. Movimiento continuo |

Para un video de datos, la familia D es la más directa (todo sale del código y de una tabla). C y E sirven para historia y geografía. A y B, para explicar un mecanismo o contar un caso.

## Cinco reglas que comparten todas (detalle en `01-base.md`)

1. **Animación a saltos de 12 poses por segundo** dentro de 30 cuadros por segundo: cada pose dura 3 y 2 cuadros alternados. Se aplica a todo lo que se mueve, también a la cámara, los fundidos y los trazos. La única excepción es la familia F (continua).
2. **Un solo color de acento por escena** sobre una base neutra (papel, grises, negro). El color va en el objeto del que se habla, nunca de adorno.
3. **Cada escena es "llegada, una o dos acciones, espera"**: la llegada y las acciones ocupan el primer 30 a 50% y el resto queda casi quieto, con un acercamiento lento de 0,5 a 1,7% por segundo.
4. **Cortes secos o barridos, nunca transiciones de presentación** (nada de giros, cubos ni brillos). Los fundidos encadenados largos son solo de la familia B.
5. **Poco texto y grande**: una idea por escena, que entra en 2 a 8 cuadros y se queda.

## Qué se hace en código y qué necesita imágenes

Todo lo que es papel, cuadrícula, semitono, fotocopia, cinta, sellos, chinches, hilo, trazos a mano, rótulos, gráficos, mapas, cámara y transiciones se hace en código (recetas en `04-texturas.md` y en cada familia). Lo que necesita un archivo de imagen es lo fotográfico: personas, manos, objetos, grabados y pinturas de época. Cómo conseguirlas con licencia libre y cómo prepararlas está en `06-imagenes.md`. Nunca se reutilizan imágenes, logos ni marcas de agua de las referencias.

## Plantilla de pedido

Un pedido que se apoya en esta guía puede ser corto:

```
FAMILIA: D (gráfico sobre papel)
DÓNDE VA: Instagram, vertical 1080x1920, 20 s
DATO: ¿Dónde se gana más? Salario medio por provincia, la ficha de Trabajo
ESCENAS:
  1. (0-3 s) La pregunta como título, entra con el entintado
  2. (3-14 s) Las 5 provincias más altas como barras, de a una
  3. (14-20 s) Fuente y año abajo, quieto
CAMBIOS RESPECTO DE LA FAMILIA: barras en celeste de Datina
NO QUIERO: rebotes, música
```

Lo que no se diga se toma de la familia. Lo que se diga y contradiga la guía, gana el pedido.

## Fuentes

`fuentes/` tiene los seis informes de análisis completos, uno por video (v1 a v6), con las 11 secciones (guion, paleta, tipografía, composición, texturas, movimientos, transiciones, ritmo, recetas y lo que no se pudo determinar). Las rutas de evidencia que citan (`B/cuadros/...`, `rafagas/...`) eran de una carpeta temporal que ya no existe: los videos originales no se guardan en el repositorio porque son de terceros. Las medidas de esta guía están pasadas a 1920x1080 a 30 cuadros por segundo. Las de los informes están en los píxeles de cada original (v1, v4 y v5: 736x414. v3: 714x408. v6: 1070x720. v2: 1366x1024).

Las tipografías de los informes son siempre candidatas por parecido, nunca identificaciones. Esta guía propone alternativas de licencia abierta de Google Fonts.

`fuentes/informe-v7-motor-vox.md` no analiza un video: reúne los repositorios y bibliotecas del motor Vox v2 (diciembre de 2026), con su licencia y lo que se tomó de cada uno. Las reglas que salieron de ahí están en `../BITACORA.md`, "Motor Vox v2", y lo que vale hoy en `../REGLAS.md`.

`fuentes/informe-v8-instagram-atencion.md` mira tres cuentas de Instagram sobre ganchos, ritmo y edición (Kallaway, Chris Moran y seo.bros, del 1 al 15 de diciembre de 2026): los tres reels que pasó el autor cuadro por cuadro, lo que publicaron esas dos semanas, un video largo de Kallaway sobre los ganchos y su marco de los "ladrillos", qué le sirve a Datina y una receta propuesta de corte por coincidencia. Es nivel C y no cambia ninguna regla: el resumen está en `../ATENCION.md`, punto 9.

`fuentes/informe-v10-argenmetricas.md` mira los 44 reels de @argenmetricas (del 13 de noviembre al 19 de diciembre de 2026): los 10 más vistos y tres de contraste cuadro por cuadro, qué tienen en común los más vistos (rankings de provincias en plata y seguridad, descartar temprano una respuesta y un final que vuelve al comienzo), qué tablas de Datina cubren esos temas y cinco ideas de reels con un corte propio. Es nivel C y no cambia ninguna regla: el resumen está en `../ATENCION.md`, punto 10.

`fuentes/informe-v14-mapas-y-datos-en-instagram.md` mira reels de datos y de animación con producción alta (@matiasalegim, @histo.viz, @monachalabi y otros, 27 de diciembre de 2026), los compara con los reels aprobados de Datina y lista las herramientas para hacer 3D. Es investigación, no reglas.

