# Imágenes: de dónde sacarlas y cómo prepararlas

Lo único que no se hace en código es lo fotográfico: personas, manos, objetos, edificios, grabados y pinturas. Esta guía dice cómo conseguirlo sin problemas de derechos y cómo dejarlo listo para cada familia.

**Regla:** nunca se reutilizan imágenes, logos, marcas de agua ni capturas de los videos de referencia. Las referencias enseñan el tratamiento, no el material.

## De dónde

Por orden de preferencia:

1. **Material propio:** fotos y escaneos hechos para el video (manos, objetos, papel). No tiene problemas de licencia y da el control total.
2. **Dominio público o licencia libre (CC0, CC BY):** archivos de museos y bibliotecas con colecciones abiertas, Wikimedia Commons y archivos públicos argentinos. Sirven sobre todo para los grabados, pinturas y fotos de época de las familias C y E, y para objetos de A y B.
3. **Bancos de fotos con licencia de uso libre:** para objetos y manos. Revisar las condiciones de cada sitio: no todas permiten todo.
4. **Imágenes generadas:** posibles para objetos genéricos. No para personas reales ni documentos que parezcan auténticos. Avisar en los créditos.

Para cada archivo, **verificar la licencia en la página de origen** y anotarla. Si la licencia pide atribución, va en los créditos del video.

## Registro

Cada imagen que entra a `public/imagenes/` lleva su fila en `public/imagenes/LICENCIAS.md`:

```
| Archivo | Qué es | Origen (dirección) | Autor | Licencia | Cambios |
| mano-senala.png | mano señalando | (dirección) | (autor) | CC0 | recortada, gris, contraste |
```

Sin fila, la imagen no se usa.

## Cómo prepararlas

| Paso | Cómo | Para qué familia |
|---|---|---|
| Tamaño | Al menos el doble del tamaño en que se va a ver en un cuadro de 1080 (o de 2160 si se exporta en 4K), porque la cámara acerca | Todas |
| Recorte sin fondo | PNG con transparencia. Quitar el fondo con una herramienta de recorte (por ejemplo rembg en Python) y revisar el borde a mano. Bordes limpios, con un leve suavizado | A, B, E |
| Blanco y negro | Escala de grises con contraste de 1,1 a 1,15. Se puede hacer en el código con `grayscale()` y `contrast()`, así el original queda intacto | A, B |
| Grano o semitono | En el código, con `noise()` o `halftone()`. No "hornearlo" en el archivo | A |
| Máscara del objeto héroe | Un segundo PNG del mismo tamaño, blanco donde va el color (el techo, la puerta), transparente en el resto. El color se pinta en el código en modo multiplicar | A |
| Máscara de la figura | Igual, con la silueta de la figura que se tiñe o queda en foco | C |
| Grabado | Sin recortar: va a sangre. Escanear o bajar en la mayor resolución disponible | C |
| Archivo con bordes difuminados | Sin tocar: el borde se hace en el código con una máscara | E |
| Escaneos de papel | Papel real escaneado a 600 dpi o más, 3 o 4 hojas distintas del mismo tipo (arrugado, kraft, cuadriculado) para alternarlas en el hervido | A, B |

## Nombres

En castellano, minúsculas y con guiones: `mano-senala.png`, `mano-senala-mascara.png`, `papel-arrugado-1.jpg`. La máscara lleva el mismo nombre con `-mascara`.

## Lo que no hace falta como imagen

Papel liso, cuadrículas, semitono, fotocopia, cinta, sellos, chinches, hilo, mapas, banderas, gráficos y trazos se hacen en código (`04-texturas.md`). Los mapas de provincias y países salen de la geometría que ya usa el sitio (`scripts/lib/`).
