// Escribe el texto de la voz del video "¿Cuántas personas pobres más hay en la Argentina que hace medio siglo?", aprobado por
// el autor el 27 de diciembre de 2026. Ninguna frase queda si el dato deja de sostenerla: el programa frena.
// Uso, desde video/:  node scripts/guion-voz-pobreza-medio-siglo.mjs
// Lee: datos-fuente/pobreza-medio-siglo.csv (pobreza-pais-region.py) y sitio/datos/pobreza_serie.csv
// Escribe: src/datos/pobreza-medio-siglo-voz.json (lo lee voz-elevenlabs.mjs) y la primera parte de guiones/pobreza-medio-siglo-voz.md,
// hasta "De dónde sale cada frase". Lo que sigue se escribe a mano.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = process.env.DATINA_RAIZ || join(video, "..");
const frenar = (si, que) => {
  if (si) throw new Error(que);
};
const D = Object.fromEntries(readFileSync(join(video, "datos-fuente/pobreza-medio-siglo.csv"), "utf8").trim().split("\n").slice(1).map((l) => [l.split(",")[0], Number(l.split(",")[1])]));
const [cab, ...filas] = readFileSync(join(raiz, "sitio/datos/pobreza_serie.csv"), "utf8").trim().split(/\r?\n/).map((l) => l.split(","));
const ult = Object.fromEntries(cab.map((k, i) => [k, filas.at(-1)[i]]));
const NUM = ["", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis"];

const hoy = (Number(ult.pobreza_personas) / 100) * D.poblacion_hoy;
const millonesHoy = Math.round(hoy), millones1974 = Math.round(D.pobres_1974_max);
frenar(D.pobres_1974_max > millones1974 + 0.2, "El máximo de 1974 pasa del número redondo");
frenar(Math.abs(hoy / D.pobres_1974_max - 3) > 0.25, "Ya no es el triple");
frenar(D.poblacion_hoy / D.poblacion_1974 >= 2, "La población ya se duplicó");
const deDiez = (v) => Math.round(v / 10);
frenar(Math.abs(D.region_1980 - deDiez(D.region_1980) * 10) > 1 || Math.abs(D.argentina_1980 - 10) > 1, "1980 ya no redondea a cuatro y a una de cada diez");
frenar([D.region_2025, D.argentina_2025].some((v) => Math.abs(v - 25) > 2.5), "Ya no están las dos en una de cada cuatro");
frenar(Math.max(D.ocho_desde_2011, D.ocho_desde_2012) > -10, "Los ocho países ya no suman más de diez millones menos");
frenar(D.argentina_desde_2011 <= 2, "La Argentina ya no suma más de dos millones");

const frases = [
  { bloque: "Pregunta", id: "pregunta", texto: "¿Cuántas personas pobres más hay en la Argentina que hace medio siglo?", pausa: 300 },
  { bloque: "El país, entonces y ahora", id: "entonces", texto: `En 1974 eran, como mucho, unos ${NUM[millones1974]} millones, según nuestro cálculo.`, pausa: 300 },
  { bloque: "El país, entonces y ahora", id: "hoy", texto: `Hoy son unos ${NUM[millonesHoy]} millones. El triple, y la población no llegó a duplicarse.`, pausa: 500 },
  { bloque: "La región hizo el camino contrario", id: "region", texto: `¿Y en América Latina? En 1980 eran pobres ${NUM[deDiez(D.region_1980)]} de cada diez personas. En la Argentina, una de cada diez.`, pausa: 400 },
  { bloque: "La región hizo el camino contrario", id: "cruce", texto: "En 2025, las dos llegaron al mismo lugar: una de cada cuatro. La región, bajando. Nosotros, subiendo.", pausa: 600 },
  { bloque: "Los otros ocho países", id: "ocho", texto: "Desde 2011, ocho países de Sudamérica suman más de diez millones de personas pobres menos. La Argentina, más de dos millones más.", pausa: 600 },
  { bloque: "Cierre", id: "comentarios", texto: "¿Qué creés que hace falta para volver a bajarla?", pausa: 200 },
  { bloque: "Cierre", id: "leemos", texto: "Te leemos.", pausa: 250 },
  { bloque: "Cierre", id: "datina", texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", pausa: 0 },
];
for (const f of frases) frenar(f.texto.includes(";"), `La frase "${f.id}" tiene punto y coma`);
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const pantalla = { ...D, hoy, tasaHoy: Number(ult.pobreza_personas), periodoHoy: ult.periodo };
writeFileSync(join(video, "src/datos/pobreza-medio-siglo-voz.json"), JSON.stringify({ palabras, temaVariedad: ["pobre", "millon"], frases, pantalla }, null, 2) + "\n");
const ruta = join(video, "guiones/pobreza-medio-siglo-voz.md");
const [, notas] = readFileSync(ruta, "utf8").split("## De dónde sale cada frase");
frenar(!notas, "El guion perdió la parte escrita a mano");
const cuerpo = frases.map((f, i) => (frases[i - 1]?.bloque === f.bloque ? f.texto : `### ${f.bloque}\n\n${f.texto}`)).join("\n\n");
writeFileSync(ruta, `# Voz: ${frases[0].texto}\n\nAprobado por el autor el 27 de diciembre de 2026. Esta parte la escribe \`node scripts/guion-voz-pobreza-medio-siglo.mjs\`: no se edita a mano. Lo que sigue desde "De dónde sale cada frase", sí. ${palabras} palabras.\n\n${cuerpo}\n\n## De dónde sale cada frase${notas}`);
console.log(`${frases.length} frases, ${palabras} palabras\n${frases.map((f) => `- ${f.texto}`).join("\n")}`);
