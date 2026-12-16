// Avisos sobre el texto de la voz. Salen del archivo de reglas que pasó el autor el 30 de diciembre de 2026 (REGLAS.md,
// "Contenido"). Avisan y no frenan: los guiones ya aprobados o grabados se pueden volver a correr igual.
//
// guion-comun.mjs los llama solo. Para revisar una voz ya escrita, desde video/:  node scripts/avisos-guion.mjs <tema>
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Largo del reel entero, en segundos (el autor, 30/12/2026: "40 a 50, tope 55")
export const LARGO = { objetivo: 50, tope: 55 };

// Palabras que cortan el hilo cuando abren una parte
const CORTAN = /^(y )?(un |otro )?(dato (aparte|extra|curioso|adicional)|aparte|además|por otro lado|por otra parte|otro dato|otra cosa|cambiando de tema)(?!\p{L})/iu;
// Comienzos de informe
const INFORME = /^(en este (video|reel|informe)|hoy (te |les )?(vamos|venimos|quiero)|según (un|el|los) |un (nuevo )?informe|hablemos de|vamos a (ver|hablar))/iu;
// La cuenta explicada en voz alta
const CUENTA = /(?<!\p{L})(divid(ir|irlo|ido|ida|imos|ís|es|iendo)|multiplic\p{L}*|si (sumás|restás|tomás el total))(?!\p{L})/iu;

export const avisosDeTexto = (frases) => {
  const avisos = [];
  const [primera] = frases;
  if (primera) {
    const t = primera.texto.replace(/^[¿¡]/, "");
    if (INFORME.test(t)) avisos.push(`El comienzo suena a informe: "${primera.texto}"`);
    if (!primera.texto.includes("?") && /^(?:[^\s,.]+\s+){0,3}(no|nunca|jamás|tampoco)\s/iu.test(t))
      avisos.push(`El comienzo cuenta lo que no pasó: "${primera.texto}"`);
  }
  for (const f of frases.slice(1)) if (CORTAN.test(f.texto)) avisos.push(`Esta frase corta el hilo, falta un puente: "${f.texto}"`);
  for (const f of frases) if (CUENTA.test(f.texto)) avisos.push(`La voz explica la cuenta en lugar de dar el resultado: "${f.texto}"`);
  return avisos;
};

export const avisoDeLargo = (segundos) => {
  const s = Math.round(segundos);
  if (s > LARGO.tope) return `El reel duraría unos ${s} s: pasa el tope de ${LARGO.tope}. Solo si el tema lo exige`;
  if (s > LARGO.objetivo) return `El reel duraría unos ${s} s: el objetivo es de 40 a ${LARGO.objetivo}`;
  return null;
};

export const mostrar = (avisos) => {
  for (const a of avisos.filter(Boolean)) console.warn(`AVISO: ${a}`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const tema of process.argv.slice(2)) {
    const { frases } = JSON.parse(readFileSync(new URL(`../src/datos/${tema}-voz.json`, import.meta.url), "utf8"));
    const palabras = frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
    // 0,38 s por palabra con sus pausas, la mediana de las voces grabadas, más 4,2 s del final. El cálculo fino es el de cada programa
    const avisos = [...avisosDeTexto(frases), avisoDeLargo(palabras * 0.38 + 4.2)].filter(Boolean);
    console.log(`${tema}: ${palabras} palabras, ${avisos.length ? `${avisos.length} avisos` : "sin avisos"}`);
    mostrar(avisos);
  }
}
