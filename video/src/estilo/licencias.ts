// Registro de las imágenes de archivo de los videos (decisión del autor del 11 de diciembre de 2026: las imágenes de
// archivo son una opción de cada video). Es la fuente de public/imagenes/LICENCIAS.md, que escribe
// `node scripts/escribir-licencias.mjs` (06-imagenes.md, "Registro"). <RecorteArchivo> solo acepta un id de acá: una
// imagen sin registro no compila.
//
// Solo dominio público, CC0 o CC BY: nada con NC (no comercial), ND (sin obras derivadas: no deja montarla con
// imagen) ni SA (obligaría a publicar el video con la misma licencia: decisión del autor del 12/12/2026). Verificar la licencia en la página de origen de cada archivo, también la de la obra y la de la foto:
// las fotos del AGN en Wikimedia Commons, una por una (etiqueta PD-AR-Photo), y de RawPixel, solo su colección de
// dominio público. Bancos permitidos: Wikimedia Commons, Smithsonian Open Access, The Met (dominio público),
// Public Domain Review, la colección de dominio público de RawPixel y, desde el 12/12/2026, las imágenes de la NASA
// hechas por la NASA (no las de empresas ni de otras agencias, como la ESA, que se publican en sus sitios).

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

// Lugares de la Argentina y la Antártida (pedido del autor del 12/12/2026, para los videos geográficos: un paisaje por
// región y la Antártida). De Wikimedia Commons, con la licencia leída en la ficha de cada archivo, achicadas a 2160 px
// del lado corto (la miniatura de 3840 px que pide Wikimedia en lugar del original).
export const IMAGENES = {
  "quebrada-de-humahuaca": {
    archivo: "quebrada-de-humahuaca.jpg",
    que: "Quebrada de Humahuaca, Jujuy",
    autor: "bullit",
    fecha: "2011",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Quebrada_de_Humahuaca_-_panoramio_(1).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 5040x3360 a 3240x2160 px, JPEG",
  },
  "cataratas-del-iguazu": {
    archivo: "cataratas-del-iguazu.jpg",
    que: "Cataratas del Iguazú desde el lado argentino, Misiones",
    autor: "Horacio Cambeiro",
    fecha: "2025",
    licencia: "CC BY 4.0",
    origen: "https://commons.wikimedia.org/wiki/File:A_view_of_Iguazu_Falls_from_the_Argentina_side_(60740).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4000x3000 a 2880x2160 px, JPEG",
  },
  "aconcagua": {
    archivo: "aconcagua.jpg",
    que: "El Aconcagua desde Penitentes, Mendoza",
    autor: "David",
    fecha: "2008",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Aconcagua_View_from_Penitentes.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 3245x2318 a 3024x2160 px, JPEG",
  },
  "sierras-chicas": {
    archivo: "sierras-chicas.jpg",
    que: "Sierras Chicas, Córdoba",
    autor: "ccordova",
    fecha: "2009",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Sierras_Chicas_Provincia_de_C%C3%B3rdoba_(Argentina)_2009-11-28.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 3264x2448 a 2880x2160 px, JPEG",
  },
  "llanura-pampeana": {
    archivo: "llanura-pampeana.jpg",
    que: "Campo en la provincia de Buenos Aires",
    autor: "lrargerich",
    fecha: "2008",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Las_Pampas.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 3812x2370 a 3474x2160 px, JPEG",
  },
  "glaciar-perito-moreno": {
    archivo: "glaciar-perito-moreno.jpg",
    que: "Glaciar Perito Moreno, Santa Cruz",
    autor: "P. Hughes",
    fecha: "2018",
    licencia: "CC BY 4.0",
    origen: "https://commons.wikimedia.org/wiki/File:Argentina_-_Perito_Moreno_Glacier_04.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4209x2744 a 3313x2160 px, JPEG",
  },
  "cerro-fitz-roy": {
    archivo: "cerro-fitz-roy.jpg",
    que: "Cerro Fitz Roy y laguna Sucia, Santa Cruz",
    autor: "oliver.dodd",
    fecha: "2019",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Fitz_Roy_and_Laguna_Sucia.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 6890x4912 a 3030x2160 px, JPEG",
  },
  "peninsula-valdes-desde-la-ees": {
    archivo: "peninsula-valdes-desde-la-ees.jpg",
    que: "Península Valdés desde la Estación Espacial Internacional, Chubut",
    autor: "NASA",
    fecha: "2016",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:ISS-47_Argentinian_coastline,_Valdes_Peninsula.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4928x3280 a 3245x2160 px, JPEG",
  },
  "pinguino-peninsula-valdes": {
    archivo: "pinguino-peninsula-valdes.jpg",
    que: "Pingüino en la Península Valdés, Chubut",
    autor: "Giorgio Parravicini parradesign",
    fecha: "2016",
    licencia: "CC0 1.0",
    origen: "https://commons.wikimedia.org/wiki/File:Pen%C3%ADnsula_Vald%C3%A9s_penguin_(Unsplash).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 5184x2916 a 3840x2160 px, JPEG",
  },
  "mar-del-plata": {
    archivo: "mar-del-plata.jpg",
    que: "Mar del Plata, Buenos Aires",
    autor: "Fernando Souza",
    fecha: "2009",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:TMDG_-_Mar_Del_Plata_-_Argentina.jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4000x3000 a 2880x2160 px, JPEG",
  },
  "buenos-aires-horizonte": {
    archivo: "buenos-aires-horizonte.jpg",
    que: "Ciudad de Buenos Aires",
    autor: "Michelle Maria",
    fecha: "2013",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Buenos_Aires,_Argentina_Skyline_-_panoramio_(3).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4988x2735 a 3840x2106 px, JPEG",
  },
  "obelisco": {
    archivo: "obelisco.jpg",
    que: "El Obelisco, Ciudad de Buenos Aires",
    autor: "David Berkowitz from New York, NY, USA",
    fecha: "2010",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Obelisk_of_Buenos_Aires_(Obelisco_de_Buenos_Aires_-_Buenos_Aires_Argentina_(5269817318).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 4320x3240 a 2880x2160 px, JPEG",
  },
  "base-antartica-argentina": {
    archivo: "base-antartica-argentina.jpg",
    que: "Bahía Esperanza, donde está la Base Esperanza (Antártida)",
    autor: "Michelle Maria",
    fecha: "2013",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Argentinian_Station_In_Antarctica_-_panoramio_(10).jpg",
    bajado: "2026-12-12",
    cambios: "achicada de 5184x3456 a 3240x2160 px, JPEG",
  },
  "canal-lemaire": {
    archivo: "canal-lemaire.jpg",
    que: "Canal Lemaire, península Antártica",
    autor: "owamux",
    fecha: "2017",
    licencia: "CC BY 2.0",
    origen: "https://commons.wikimedia.org/wiki/File:Stunning_Lemaire_Channel.jpg",
    bajado: "2026-12-12",
    cambios: "sin cambios: la miniatura de 3840 px es el original (3840x2160 px)",
  },
  // El fondo de los mapas satelitales (tratamiento "Atlas"): Blue Marble Next Generation de diciembre (verano austral,
  // con menos hielo marino), de la NASA, en proyección equirectangular a 60 px por grado. FondoSatelital
  // (src/estilo/satelital.tsx) la reproyecta con la misma proyección de los mapas: los límites salen siempre de la
  // geometría del sitio, nunca de la imagen.
  "satelite-argentina": {
    archivo: "satelite-argentina.jpg",
    que: "La Argentina vista desde el satélite",
    autor: "NASA Earth Observatory, Reto Stöckli",
    fecha: "2004",
    licencia: "Dominio público",
    origen: "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/december/world.topo.bathy.200412.3x21600x10800.jpg",
    bajado: "2026-12-12",
    cambios: "archivo de diciembre de 2004. Recorte de world.topo.bathy.200412.3x21600x10800.jpg entre 130° Oeste y el meridiano de Greenwich y entre 12° Norte y 80° Sur, achicado a 5850x4140 px (45 px por grado)",
    credito: "Imagen satelital: NASA, Blue Marble.",
  },
  "satelite-antartida": {
    archivo: "satelite-antartida.jpg",
    que: "La Antártida vista desde el satélite",
    autor: "NASA Earth Observatory, Reto Stöckli",
    fecha: "2004",
    licencia: "Dominio público",
    origen: "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/december/world.topo.bathy.200412.3x21600x10800.jpg",
    bajado: "2026-12-12",
    cambios: "archivo de diciembre de 2004. Recorte de world.topo.bathy.200412.3x21600x10800.jpg al sur de los 50° Sur, achicado a 5400x600 px (15 px por grado)",
    credito: "Imagen satelital: NASA, Blue Marble.",
  },
  // Vaca Muerta (pedido del autor del 13/12/2026 para el video del petróleo: "fotos de Neuquén, la Patagonia"). Las
  // fotos libres de cigüeñas y de equipos de perforación de la Argentina que hay en Wikimedia Commons son CC BY-SA. Las
  // máquinas fueron dibujos en el código hasta el 14/12/2026 y desde ese día son recortes de papel de fotos de dominio
  // público (abajo, "collage-...": pedido del autor de ese día).
  "anelo-estepa": {
    archivo: "anelo-estepa.jpg",
    que: "Estepa y bardas del departamento Añelo, Neuquén",
    autor: "Gervacio Rosales",
    fecha: "2014",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:A%C3%B1elo_Department,_Neuquen,_Argentina_-_panoramio_(12).jpg",
    bajado: "2026-12-13",
    cambios: "achicada de la miniatura de 3840x2560 a 3240x2160 px, JPEG",
  },
  "anelo-bardas": {
    archivo: "anelo-bardas.jpg",
    que: "Bardas del departamento Añelo, Neuquén",
    autor: "Gervacio Rosales",
    fecha: "2014",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:A%C3%B1elo_Department,_Neuquen,_Argentina_-_panoramio_(28).jpg",
    bajado: "2026-12-13",
    cambios: "achicada de la miniatura de 3840x2560 a 3240x2160 px, JPEG",
  },
  // Las máquinas del video del petróleo en collage (pedido del autor del 14/12/2026: "en formato bricolaje o collage
  // con textura de imágenes reales que pueden ser antiguas"). Las recorta scripts/preparar-collage-petroleo.py: sin el
  // cielo, en una sola tinta con grano y con un borde de papel. Ninguna es de Añelo: lo dicen los créditos.
  "collage-ciguena-texas": {
    archivo: "collage-ciguena-texas.png",
    que: "Cigüeña petrolera en Electra, Texas, Estados Unidos",
    autor: "Carol M. Highsmith (Biblioteca del Congreso de los Estados Unidos)",
    fecha: "2014",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:A_pumpjack,_sometimes_called_a_%22grasshopper%22_oil_pump_because_of_its_appearance,_on_the_outskirts_of_Electra,_a_small_city_in_Wichita_County,_Texas_LCCN2014633920.tif",
    bajado: "2026-12-14",
    cambios: "de la miniatura de 3840x4023 px: recortada sin el cielo ni el fondo, en una sola tinta con grano, achicada al 42% y con un borde de papel. Hoja de piezas: la máquina sin la biela (la caja de engranajes rellenada donde la tapaba), la biela y el puente del cable aparte",
  },
  "collage-torre-comodoro-1907": {
    archivo: "collage-torre-comodoro-1907.png",
    que: "Torre del primer pozo de petróleo de Comodoro Rivadavia, Chubut",
    autor: "Archivo General de la Nación Argentina (inventario 45883)",
    fecha: "1907",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:Comodoro_Rivadavia_-_Primer_pozo_de_petr%C3%B3leo.jpg",
    bajado: "2026-12-14",
    cambios: "de la miniatura de 3840x2678 px: la torre sola, sin el cielo, cortada arriba de la gente, en una sola tinta con grano, achicada al 80% y con un borde de papel",
  },
  // El barco del viaje del petróleo, en collage desde el 14/12/2026 (antes, dibujado desde arriba)
  "collage-barco-standard-arrow": {
    archivo: "collage-barco-standard-arrow.png",
    que: "El petrolero Standard Arrow en la bahía de San Francisco, Estados Unidos",
    autor: "Autor desconocido",
    fecha: "1916-1917",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:Arrow-class_oil_tanker_generic_(Standard_Arrow).jpg",
    bajado: "2026-12-14",
    cambios: "del original de 900x568 px: el barco solo, sin el cielo, con una franja de su agua cortada con filo ondulado, el nombre del casco y la letra de la chimenea tapados con el color del casco, en una sola tinta con grano y con un borde de papel",
  },
} satisfies Record<string, Imagen>;

export type IdImagen = keyof typeof IMAGENES;

// Crédito que va al pie del recorte (y en el cierre, si la licencia es CC BY).
// La licencia con espacios duros, para que "CC0 1.0" no se parta en dos renglones.
export const credito = (imagen: Imagen) =>
  imagen.credito ?? `${imagen.que}. ${imagen.autor}, ${imagen.fecha}. ${imagen.licencia.replace(/ /g, "\u00a0")}.`;
