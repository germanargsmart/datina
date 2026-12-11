// Registro de las imágenes de archivo de los videos (decisión del autor del 11 de diciembre de 2026: las imágenes de
// archivo son una opción de cada video). Es la fuente de public/imagenes/LICENCIAS.md, que escribe
// `node scripts/escribir-licencias.mjs` (06-imagenes.md, "Registro"). <RecorteArchivo> solo acepta un id de acá: una
// imagen sin registro no compila.
//
// Solo dominio público, CC0 o CC BY: nada con NC (no comercial) ni ND (sin obras derivadas: no deja montarla con
// imagen). Verificar la licencia en la página de origen de cada archivo, también la de la obra y la de la foto:
// las fotos del AGN en Wikimedia Commons, una por una (etiqueta PD-AR-Photo), y de RawPixel, solo su colección de
// dominio público. Bancos permitidos: Wikimedia Commons, Smithsonian Open Access, The Met (dominio público),
// Public Domain Review y la colección de dominio público de RawPixel.

export type LicenciaLibre = "Dominio público" | "CC0 1.0" | `CC BY ${string}`;

export type Imagen = {
  archivo: string; // nombre en public/imagenes/, en castellano, minúsculas y con guiones
  que: string; // qué es, en pocas palabras
  autor: string;
  fecha: string; // de la obra, como la da el origen
  licencia: LicenciaLibre;
  origen: string; // dirección de la página de origen
  bajado: string; // fecha de descarga, AAAA-MM-DD
  cambios: string; // lo que se le hizo al archivo antes de guardarlo (el tratamiento del código no cuenta)
  credito?: string; // el texto del crédito en el video, si no alcanza con "que. autor, fecha. licencia"
};

export const IMAGENES = {} satisfies Record<string, Imagen>;

export type IdImagen = keyof typeof IMAGENES;

// Crédito que va al pie del recorte (y en el cierre, si la licencia es CC BY).
// La licencia con espacios duros, para que "CC0 1.0" no se parta en dos renglones.
export const credito = (imagen: Imagen) =>
  imagen.credito ?? `${imagen.que}. ${imagen.autor}, ${imagen.fecha}. ${imagen.licencia.replace(/ /g, "\u00a0")}.`;
