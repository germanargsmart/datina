# Imágenes: de dónde sacarlas y cómo prepararlas

Lo único que no se hace en código es lo fotográfico: personas, manos, objetos, edificios, grabados y pinturas. Esta guía dice cómo conseguirlo sin problemas de derechos y cómo dejarlo listo para cada familia.

**Regla:** nunca se reutilizan imágenes, logos, marcas de agua ni capturas de los videos de referencia. Las referencias enseñan el tratamiento, no el material.

## De dónde

Por orden de preferencia:

1. **Material propio:** fotos y escaneos hechos para el video (manos, objetos, papel). No tiene problemas de licencia y da el control total.
2. **Dominio público o licencia libre (CC0, CC BY):** archivos de museos y bibliotecas con colecciones abiertas, Wikimedia Commons y archivos públicos argentinos. Sirven sobre todo para los grabados, pinturas y fotos de época de las familias C y E, y para objetos de A y B.
3. **Bancos de fotos con licencia de uso libre:** para objetos y manos. Revisar las condiciones de cada sitio: no todas permiten todo.
4. **Imágenes generadas:** posibles para objetos genéricos. No para personas reales ni documentos que parezcan auténticos. Sin decidir: ver "Abierto" en `../REGLAS.md`.

Para cada archivo, **verificar la licencia en la página de origen** y anotarla. Si la licencia pide atribución, va en una línea al final del texto de la publicación, nunca en el video (22 de diciembre de 2026).

## Imágenes de archivo en los videos con voz (desde el 11 de diciembre de 2026)

En el estilo Vox de Datina ("Video con voz" en `../BITACORA.md`) el video empezó sin fotos. Desde el 11 de diciembre de 2026 el autor permite imágenes de archivo como opción de cada video ("Motor Vox v2", punto 9 de `../BITACORA.md`):

- **Licencias:** solo dominio público, CC0 o CC BY. Nada con NC, ND ni SA.
- **Bancos:**
  - Wikimedia Commons, para fotos del Archivo General de la Nación, mapas y litografías. Las fotos del AGN se revisan una por una: tienen que llevar la etiqueta PD-AR-Photo.
  - Smithsonian Open Access.
  - The Met, solo sus obras de dominio público.
  - The Public Domain Review.
  - RawPixel, solo su colección de dominio público, revisando cada archivo: ahí conviven obras CC0 y obras con licencia paga.
- **En el código:** cada imagen va registrada en `src/estilo/licencias.ts`, con archivo, obra, autor, fecha, licencia, dirección de origen y fecha de descarga. Se muestra con `<RecorteArchivo id>` (`src/estilo/archivo.tsx`), y un id que no está en el registro no compila. `node scripts/escribir-licencias.mjs` escribe `public/imagenes/LICENCIAS.md` desde ese registro y frena si falta el archivo.

## Registro

Cada imagen que entra a `public/imagenes/` lleva su fila en `public/imagenes/LICENCIAS.md`:

```
| Archivo | Qué es | Origen (dirección) | Autor | Licencia | Cambios |
| mano-senala.png | mano señalando | (dirección) | (autor) | CC0 | recortada, gris, contraste |
```

Sin fila, la imagen no se usa. Desde el 11 de diciembre de 2026 esa tabla no se escribe a mano: sale de `src/estilo/licencias.ts` (sección anterior).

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
