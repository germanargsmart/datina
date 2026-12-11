// Los subtítulos de Natalidad40 (motor v2, prompt B): las correcciones de lo que entendió Whisper en cada voz y
// las cifras que pueden aparecer. Va aparte de Natalidad40.tsx para que se pueda cambiar sin tocar las escenas.
import datos from "../../datos/natalidad.json";
import { armarBloques, controlarCifras, corregir, type Correccion, type PalabraVoz } from "../../estilo/subtitulos-bloques";

// Lo que cada voz dice distinto de lo que se escribe. La voz de ElevenLabs no necesita nada: sus palabras salen del
// texto mismo (voz-elevenlabs.mjs). El lema va siempre como en el sitio: "Las 24 Argentinas en números".
export const CORRECCIONES: Record<string, Correccion[]> = {
  autor: [{ i: 92, era: "argentinas", es: "Argentinas" }],
  alpaMasculina: [
    { i: 54, era: "OCEE", es: "OCDE," },
    { i: 68, era: "mares", es: "madres" },
    { i: 82, era: "argentinas", es: "Argentinas" },
  ],
  claudio: [],
};

// Las cifras que puede decir la voz: las del video, que salen de los datos (DICHO en Natalidad40.tsx), y las fijas
// del texto. Si un subtítulo trae otra, el video no se arma.
export const cifrasPermitidas = (dicho: Record<string, string | string[]>) => [
  ...Object.values(dicho).flat(),
  String(datos.anioUlt - datos.anioPico), // "en 10 años"
  String(datos.adoAnioPico), // "desde 2013"
  "38", // los países de la OCDE desde 2021, como en guion-voz-natalidad.mjs
  "20", // "madres menores de 20 años": la definición del indicador
  "24", // el lema, "Las 24 Argentinas en números"
];

export const bloquesNatalidad = (nombre: string, palabras: PalabraVoz[], dicho: Record<string, string | string[]>) => {
  const corregidas = corregir(palabras, CORRECCIONES[nombre] ?? [], nombre);
  controlarCifras(corregidas, cifrasPermitidas(dicho), nombre);
  return armarBloques(corregidas);
};
