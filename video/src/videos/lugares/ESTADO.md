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

## Pendiente

- Que el autor apruebe o cambie cada tratamiento. Recién después se hacen piezas animadas reutilizables.
- Sumar las fuentes nuevas (la NASA) y los tres tratamientos a `estilo/06-imagenes.md` y a las reglas del motor. El
  12 de diciembre de 2026 no se tocaron porque otra sesión las estaba cambiando (motor v3).
