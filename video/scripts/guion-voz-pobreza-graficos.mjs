// Escribe el texto de la voz del video "La Argentina triplicó la cantidad de personas pobres en medio siglo", aprobado por el autor
// el 27 de diciembre de 2026 ("Grabar la voz"). Ninguna frase queda si el dato deja de sostenerla: el programa frena.
// Uso, desde video/:  node scripts/guion-voz-pobreza-graficos.mjs
// Lee: datos-fuente/pobreza-medio-siglo.csv y src/datos/pobreza-region-series.json (pobreza-pais-region.py) y sitio/datos/pobreza_serie.csv
// Escribe: src/datos/pobreza-graficos-voz.json (lo leen voz-elevenlabs.mjs y los gráficos) y la primera parte de
// guiones/pobreza-graficos-voz.md, hasta "De dónde sale cada frase". Lo que sigue se escribe a mano.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = process.env.DATINA_RAIZ || join(video, "..");
const frenar = (si, que) => {
  if (si) throw new Error(que);
};
const D = Object.fromEntries(readFileSync(join(video, "datos-fuente/pobreza-medio-siglo.csv"), "utf8").trim().split("\n").slice(1).map((l) => [l.split(",")[0], Number(l.split(",")[1])]));
const S = JSON.parse(readFileSync(join(video, "src/datos/pobreza-region-series.json"), "utf8"));
const [cab, ...filas] = readFileSync(join(raiz, "sitio/datos/pobreza_serie.csv"), "utf8").trim().split(/\r?\n/).map((l) => l.split(","));
const ult = Object.fromEntries(cab.map((k, i) => [k, filas.at(-1)[i]]));
const NUM = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis"];

const hoy = (Number(ult.pobreza_personas) / 100) * D.poblacion_hoy;
const millonesHoy = Math.round(hoy), millones1974 = Math.round(D.pobres_1974_max);
frenar(D.pobres_1974_max > millones1974 + 0.2, "El máximo de 1974 pasa del número redondo");
frenar(Math.abs(hoy / D.pobres_1974_max - 3) > 0.25, "Ya no es el triple");
frenar(D.poblacion_hoy / D.poblacion_1974 >= 2, "La población ya se duplicó");
const deDiez = (v) => Math.round(v / 10);
frenar(Math.abs(D.region_1980 - deDiez(D.region_1980) * 10) > 1 || Math.abs(D.argentina_1980 - 10) > 1, "1980 ya no redondea a cuatro y a uno de cada diez");
const region = Object.fromEntries(S.region), argentina = Object.fromEntries(S.argentina);
const ultimo = Math.max(...Object.keys(region).map(Number));
frenar(Object.keys(argentina).some((a) => a >= S.cruce && argentina[a] <= region[a]) || argentina[S.cruce - 1] > region[S.cruce - 1], "La Argentina ya no está por encima desde el cruce");
const [rHoy, aHoy] = [region, argentina].map((s) => Math.round(s[ultimo]));
frenar(rHoy >= aHoy, "La Argentina ya no está por encima");
const bajan = S.paises.filter((p) => p.hoy < p.antes), suben = S.paises.filter((p) => p.hoy >= p.antes);
frenar(suben.length !== 1 || suben[0].nombre !== "Argentina", "La Argentina ya no es la única que subió");
const arg = S.diez.find((d) => d.nombre === "Argentina");
frenar(S.diez.length !== 10 || S.diez.some((d) => d !== arg && d.antes <= arg.antes), "La Argentina ya no es la más baja de los diez");
frenar(S.diez.filter((d) => d.hoy > arg.hoy).length > 2, "La Argentina ya no está entre las tres más altas");

// La voz se grabó con todas. Las que dicen "fuera" salieron después, cuando el autor pidió un video más corto: repetían lo que ya
// muestran las curvas y el mapa. usar-voz.mjs las salta en la grabación, así no hay que grabar de nuevo.
const grabadas = [
  { bloque: "Portada", id: "portada", texto: "La Argentina triplicó la cantidad de personas pobres en medio siglo.", pausa: 400 },
  { bloque: "Los millones", id: "entonces", texto: `En 1974 había, como mucho, ${NUM[millones1974]} millones,`, pausa: 300 },
  { bloque: "Los millones", id: "segun", texto: "según nuestro cálculo.", pausa: 0, fuera: true, corte: { grave: 6.667 } }, // la voz las dice pegadas: el segundo del punto casi mudo entre las dos eses
  { bloque: "Los millones", id: "hoy", texto: `Hoy son alrededor de ${NUM[millonesHoy]}.`, pausa: 300 },
  { bloque: "Los millones", id: "poblacion", texto: "Y en ese tiempo, la población ni siquiera llegó a duplicarse.", pausa: 500 },
  { bloque: "La región", id: "reves", texto: "El resto de América Latina hizo el camino al revés.", pausa: 300 },
  { bloque: "La región", id: "region", texto: `En 1980, ${NUM[deDiez(D.region_1980)]} de cada diez habitantes de la región eran pobres.`, pausa: 250 },
  { bloque: "La región", id: "argentina", texto: "En la Argentina, apenas uno de cada diez.", pausa: 400 },
  { bloque: "La región", id: "cruce", texto: `Después las curvas se cruzaron, y desde ${S.cruce} estamos por encima.`, pausa: 300 },
  { bloque: "La región", id: "niveles", texto: `Hoy la región está en ${rHoy} de cada 100, y nosotros en ${aHoy}.`, pausa: 500, fuera: true },
  { bloque: "Los países", id: "ocho", texto: `Desde 2011, la pobreza bajó en ${NUM[bajan.length]} países de Sudamérica.`, pausa: 350 },
  { bloque: "Los países", id: "uno", texto: "Subió en uno solo: la Argentina.", pausa: 500 },
  { bloque: "Los puestos", id: "baja", texto: "En 1980 teníamos la pobreza más baja de los diez países que midió la CEPAL.", pausa: 350, fuera: true },
  { bloque: "Los puestos", id: "alta", texto: "Hoy está entre las tres más altas.", pausa: 500, fuera: true },
  { bloque: "Cierre", id: "comentarios", texto: "¿Qué creés que hace falta para volver a bajarla?", pausa: 200 },
  { bloque: "Cierre", id: "leemos", texto: "Te leemos.", pausa: 250 },
  { bloque: "Cierre", id: "datina", texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", pausa: 0 },
];
const frases = grabadas.filter((f) => !f.fuera).map((f) => ({ ...f, texto: f.texto.replace(/,$/, ".") }));
for (const f of frases) frenar(f.texto.includes(";"), `La frase "${f.id}" tiene punto y coma`);
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const pantalla = { ...D, hoy, tasaHoy: Number(ult.pobreza_personas), periodoHoy: ult.periodo };
writeFileSync(join(video, "src/datos/pobreza-graficos-voz.json"), JSON.stringify({ palabras, temaVariedad: ["pobre", "pobreza"], frases, grabadas, pantalla }, null, 2) + "\n");
const ruta = join(video, "guiones/pobreza-graficos-voz.md");
const [, notas] = readFileSync(ruta, "utf8").split("## De dónde sale cada frase");
frenar(!notas, "El guion perdió la parte escrita a mano");
const cuerpo = [...new Set(frases.map((f) => f.bloque))].map((b) => `### ${b}\n\n${frases.filter((f) => f.bloque === b).map((f) => f.texto).join(" ")}`).join("\n\n");
writeFileSync(ruta, `# Voz: ${frases[0].texto}\n\nAprobado por el autor el 27 de diciembre de 2026 y acortado el 28. Esta parte la escribe \`node scripts/guion-voz-pobreza-graficos.mjs\`: no se edita a mano. Lo que sigue desde "De dónde sale cada frase", sí. ${palabras} palabras.\n\n${cuerpo}\n\n## De dónde sale cada frase${notas}`);
console.log(`${frases.length} frases, ${palabras} palabras\n${frases.map((f) => `- ${f.texto}`).join("\n")}`);
