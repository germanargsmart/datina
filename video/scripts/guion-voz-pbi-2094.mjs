// "Recién en 2094" (26 de diciembre de 2026): el guion es del autor. Pidió cambiar el dato de la primera frase y después cuatro
// palabras que no coincidían con los datos ("dale, hacé los cuatro cambios"). No se reescribe: lo que sigue es su texto. "Faltarían" también lo eligió ("dale, con \"faltarían\"").
//
// Uso, desde video/:  node scripts/guion-voz-pbi-2094.mjs
// Lee:     src/datos/pbi.json (largo: Banco Mundial en dólares constantes de 2015)
// Escribe: guiones/pbi-2094-voz.md y src/datos/pbi-2094*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, duracion, escribirParaVideo, falla, n0, n1, tablaFrases } from "./guion-comun.mjs";
import { problemasDeVariedad } from "./variedad.mjs";

const { bancoMundial: s } = JSON.parse(readFileSync("src/datos/pbi.json", "utf8")).largo;
const INI = 1975, FIN = Math.max(...Object.keys(s.ARG).map(Number)), LLEVA = FIN - INI;
const par = (c) => {
  const o = s[c], veces = o[FIN] / o[INI], duplico = Object.keys(o).map(Number).find((a) => a > INI && o[a] >= 2 * o[INI]) ?? null;
  return { inicial: o[INI], final: o[FIN], veces, duplico, anios: duplico ? duplico - INI : Math.round((LLEVA * Math.LN2) / Math.log(veces)) };
};
const [ARG, CHL, URY, COL] = ["ARG", "CHL", "URY", "COL"].map(par);
const ANIO = INI + ARG.anios, FALTAN = ANIO - FIN;
if (ARG.duplico || LLEVA + FALTAN !== ARG.anios) falla("La Argentina todavía no duplicó");
if (Math.abs(ARG.veces - 1 - 1 / 3) > 0.02) falla("un tercio");
if (Math.min(CHL.veces, URY.veces) - 1 < 3 * (ARG.veces - 1)) falla("Chile y Uruguay crecieron mucho más");

// Cada redondeo con la palabra que lo acompaña ("casi", "pasó los"...): frena si deja de ser cierto
const mil = (v) => n0(v * 1000);
const casi = (v) => { const k = Math.ceil(v / 1000); if (k * 1000 - v > 150) falla(`casi ${mil(k)}`); return mil(k); };
const masDe = (v) => { const k = Math.floor(v / 1000); if (v - k * 1000 > 500) falla(`más de ${mil(k)}`); return mil(k); };
const cerca = (v) => { const r = Math.round(v / 100) * 100; if (Math.abs(r - v) > 50) falla(n0(r)); return n0(r); };
if (!(ARG.inicial > URY.inicial && URY.inicial > CHL.inicial)) falla(`En ${INI} la Argentina iba primera de los tres`);
if (!(URY.final > CHL.final && CHL.final > ARG.final)) falla("Hoy la Argentina está detrás de Uruguay y Chile");

const TITULO = "¿Cuándo va a duplicar la Argentina lo que produce por persona?"; // para la publicación: la voz no la dice
const f = (id, paso, pausa, texto, golpe, ve) => ({ id, paso, pausa, texto, golpe, ve });
const frases = [
  f("gancho", "El gancho", 150, `A este ritmo, la Argentina va a duplicar recién en ${ANIO}`, String(ANIO), "El año, enorme, y la línea de los años"),
  f("base", "El gancho", 700, `lo que producía por persona en ${INI}.`, "", "Lo que producía por persona en 1975"),
  f("exagera", "El gancho", 200, "No es una exageración:", "", "No es una exageración"),
  f("pasaron", "El gancho", 200, `ya pasaron ${LLEVA} años desde ${INI}`, String(LLEVA), "Los 50 años, en la tela de la bandera"),
  f("faltan", "El gancho", 700, `y todavía nos faltarían ${FALTAN} más.`, String(FALTAN), "Los 69 que faltan, vacíos"),
  f("vecinos", "El gancho", 900, "Mientras tanto, Chile y Uruguay ya nos pasaron por arriba.", "arriba", "Chile y Uruguay, arriba de la Argentina"),
  f("salida", "La foto de salida", 150, `En ${INI}, descontando la inflación,`, "", "Las columnas de 1975"),
  f("lideraba", "La foto de salida", 500, `la Argentina lideraba cómoda con casi ${casi(ARG.inicial)} dólares por habitante.`, casi(ARG.inicial), "La columna más alta es la de la Argentina"),
  f("ury75", "La foto de salida", 350, `Uruguay tenía ${cerca(URY.inicial)} dólares.`, cerca(URY.inicial), "La de Uruguay"),
  f("chl75", "La foto de salida", 600, `Chile, apenas ${cerca(CHL.inicial)} dólares.`, cerca(CHL.inicial), "La de Chile"),
  f("ventaja", "La foto de salida", 800, "Parecía una ventaja imposible de perder.", "", "Las tres columnas de 1975"),
  f("reloj", "El reloj", 700, "Pero mirá qué pasó cuando empezó a correr el reloj.", "reloj", "El año corre y las columnas crecen"),
  f("chlDuplico", "El sorpasso", 400, `Chile duplicó lo que produce por persona en ${CHL.anios} años.`, String(CHL.anios), "La barra de Chile, a escala de años"),
  f("uryDuplico", "El sorpasso", 400, `Uruguay, en ${URY.anios}.`, String(URY.anios), "La de Uruguay"),
  f("colDuplico", "El sorpasso", 800, `Colombia, en ${COL.anios}.`, String(COL.anios), "La de Colombia"),
  f("ury25", "El sorpasso", 200, `Hoy Uruguay superó los ${masDe(URY.final)} dólares por habitante`, masDe(URY.final), "La columna de Uruguay, la más alta"),
  f("chl25", "El sorpasso", 700, `y Chile roza los ${casi(CHL.final)} dólares.`, casi(CHL.final), "La de Chile"),
  f("arg", "El sorpasso", 350, "¿La Argentina?", "", "La de la Argentina"),
  f("tercio", "El sorpasso", 200, `Creció apenas un tercio, pasó los ${masDe(ARG.final)} dólares`, masDe(ARG.final), "Lo que creció, marcado en la columna"),
  f("detras", "El sorpasso", 700, "y quedó detrás de Uruguay y Chile.", "detrás", "Detrás de Uruguay y Chile"),
  f("ritmo", "El sorpasso", 900, `A ese ritmo, recién duplicaría en ${ANIO}.`, String(ANIO), "Las cuatro barras de años juntas"),
  f("medio", "El cierre", 150, "Medio siglo estancados", "estancados", "Cuánto creció la Argentina"),
  f("mas", "El cierre", 800, "mientras Chile y Uruguay crecieron mucho más.", "más", "Cuánto crecieron Chile y Uruguay"),
  f("brecha", "El cierre", 200, "¿Qué creés que explica esta brecha:", "brecha", "La pregunta"),
  f("opciones", "El cierre", 1000, "la inflación, la política o la falta de reglas claras?", "", "Las tres opciones"),
  CIERRE.find((x) => x.id === "datina"),
];
for (const x of frases) if (x.texto.split(/\s+/).length > 14) throw new Error(`La frase "${x.id}" es larga: partirla`);
if (frases.some((x) => x.texto.includes(";"))) throw new Error("Un texto tiene punto y coma");
const variedad = problemasDeVariedad(frases, { tema: ["producir"] }); // solo se informan: el texto es del autor
const enLetras = new Proxy({ [INI]: "milnovecientossetentaycinco", [ANIO]: "dosmilnoventaycuatro" }, { get: (o, k) => o[k] ?? (/^\d{3,}$/.test(String(k)) ? "docemil" : /^\d+$/.test(String(k)) ? "treintaycinco" : undefined) });
const d = duracion(frases, enLetras);
escribirParaVideo("pbi-2094", { titulo: TITULO, conclusion: frases.find((x) => x.id === "ritmo").texto, frases, temaVariedad: ["producir"], enLetras, datos: { fuente: "Banco Mundial, PBI por habitante en dólares constantes de 2015", ini: INI, fin: FIN, anio: ANIO, lleva: LLEVA, faltan: FALTAN, arg: ARG, chl: CHL, ury: URY, col: COL, cifras: { arg75: casi(ARG.inicial), ury75: cerca(URY.inicial), chl75: cerca(CHL.inicial), arg25: masDe(ARG.final), ury25: masDe(URY.final), chl25: casi(CHL.final) } } });
writeFileSync("guiones/pbi-2094-voz.md", `# Voz: recién en ${ANIO}

Lo escribe \`node scripts/guion-voz-pbi-2094.mjs\`: no se edita a mano. El guion es del autor (26 de diciembre de 2026). Voz grave grabada ese día en una toma (\`node scripts/voz-elevenlabs.mjs pbi-2094 grave --velocidad 1.12 --estabilidad 0.3\`), con su sí: "dale, con \"faltarían\"".

Unos ${n0(d.reel)} segundos (${d.palabras} palabras). Para la publicación: ${TITULO}

## De corrido

${frases.map((x) => x.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
console.log(frases.map((x) => x.texto).join(" "));
console.log("Repeticiones:", variedad.length);
