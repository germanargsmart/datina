// "¿Quién produce más por habitante: la Argentina, Chile o Uruguay?" (25 de diciembre de 2026). Reemplaza al guion del sol
// (guion-voz-pbi-sol.mjs), que el autor rechazó: "no se entiende, no tiene estructura". Una sola historia: de primera a
// última de los tres. Pedidos suyos: revisión de economía ("no podemos fallar") y la moneda dicha en cada cifra. Por eso
// "dólares" se repite más que el tope de variedad.mjs, igual que las palabras de la medida: van en EXCEPCIONES.
//
// Uso, desde video/:  node scripts/guion-voz-pbi-tres.mjs
// Lee:     src/datos/pbi.json (largo: Banco Mundial en dólares constantes de 2015, y Maddison)
// Escribe: guiones/pbi-tres-voz.md y src/datos/pbi-tres*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, duracion, escribirParaVideo, falla, n0, n1, tablaFrases } from "./guion-comun.mjs";
import { problemasDeVariedad } from "./variedad.mjs";

const { bancoMundial: s, maddison } = JSON.parse(readFileSync("src/datos/pbi.json", "utf8")).largo;
const INI = 1975, FIN = Math.max(...Object.keys(s.ARG).map(Number));
const par = (c) => ({ inicial: s[c][INI], final: s[c][FIN], veces: s[c][FIN] / s[c][INI] });
const [ARG, CHL, URY] = ["ARG", "CHL", "URY"].map(par);

// Cada redondeo con la palabra que lo acompaña ("casi", "pasó los"...): frena si deja de ser cierto
const mil = (v) => n0(v * 1000);
const casi = (v) => { const k = Math.ceil(v / 1000); if (k * 1000 - v > 150) falla(`casi ${mil(k)}`); return mil(k); };
const masDe = (v) => { const k = Math.floor(v / 1000); if (v - k * 1000 > 500) falla(`más de ${mil(k)}`); return mil(k); };
const cerca = (v) => { const r = Math.round(v / 100) * 100; if (Math.abs(r - v) > 50) falla(n0(r)); return n0(r); };
if (!(ARG.inicial > URY.inicial && URY.inicial > CHL.inicial)) falla(`En ${INI} la Argentina iba primera de los tres`);
if (!(URY.final > CHL.final && CHL.final > ARG.final)) falla("Hoy la primera es Uruguay y la Argentina, la última");
const ultMad = Math.max(...Object.keys(maddison.ARG).map(Number));
if (!["CHL", "URY"].every((c) => maddison[c][INI] < maddison.ARG[INI] && maddison[c][ultMad] > maddison.ARG[ultMad])) falla("De primera a última, también con Maddison");

const TITULO = "¿Quién produce más por habitante: la Argentina, Chile o Uruguay?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "", ve: "La pregunta, con los tres países" },
  { id: "antes", paso: "Antes", pausa: 150, texto: `En ${INI}, y descontada la inflación,`, golpe: String(INI), ve: `${INI}. Escrito: dólares constantes de 2015, Banco Mundial` },
  { id: "primera", paso: "Antes", pausa: 900, texto: `la Argentina iba primera, con casi ${casi(ARG.inicial)} dólares.`, golpe: casi(ARG.inicial), ve: "La Argentina, primera de los tres" },
  { id: "medida", paso: "Qué medimos", pausa: 200, texto: "Es el PBI por habitante:", golpe: "PBI", ve: "PBI por habitante, en grande" },
  { id: "valor", paso: "Qué medimos", pausa: 150, texto: "el valor de lo que se produce en un país en un año,", golpe: "", ve: "El valor de lo que se produce en un año" },
  { id: "poblacion", paso: "Qué medimos", pausa: 450, texto: "dividido por toda su población.", golpe: "dividido", ve: "Dividido por toda su población" },
  { id: "promedio", paso: "Qué medimos", pausa: 1100, texto: "Es un promedio, no un sueldo.", golpe: "sueldo", ve: "Es un promedio, no un sueldo" },
  { id: "argentina", paso: "Ahora", pausa: 900, texto: `En ${FIN}, la Argentina pasó los ${masDe(ARG.final)} dólares.`, golpe: masDe(ARG.final), ve: "La Argentina crece" },
  { id: "chile", paso: "Ahora", pausa: 750, texto: `Pero Chile, que tenía ${cerca(CHL.inicial)} dólares, llegó a casi ${casi(CHL.final)} dólares.`, golpe: casi(CHL.final), ve: "Chile arranca último y pasa a la Argentina" },
  { id: "uruguay", paso: "Ahora", pausa: 1100, texto: `Y Uruguay, que tenía ${cerca(URY.inicial)} dólares, superó los ${masDe(URY.final)} dólares.`, golpe: masDe(URY.final), ve: "Uruguay pasa a los dos" },
  { id: "importa", paso: "Por qué importa", pausa: 600, texto: "Cuando un país produce más por habitante,", golpe: "", ve: "Más por habitante" },
  { id: "vida", paso: "Por qué importa", pausa: 150, texto: "suelen mejorar los ingresos y el nivel de vida,", golpe: "ingresos", ve: "Los ingresos y el nivel de vida" },
  { id: "igual", paso: "Por qué importa", pausa: 1000, texto: "aunque no a todos por igual.", golpe: "", ve: "Aunque no a todos por igual" },
  { id: "entonces", paso: "La respuesta", pausa: 1150, texto: "Entonces: hoy la primera es Uruguay,", golpe: "Uruguay", ve: "Uruguay, primera" },
  { id: "ultima", paso: "La respuesta", pausa: 1300, texto: "y la Argentina pasó de primera a última de los tres.", golpe: "última", ve: "La Argentina, de primera a última" },
  CIERRE.find((f) => f.id === "datina"), // sin "Te leemos": este guion no tiene pregunta para los comentarios
];
for (const f of frases) if (f.texto.split(/\s+/).length > 14) throw new Error(`La frase "${f.id}" es larga: partirla`);
if (frases.some((f) => f.texto.includes(";"))) throw new Error("Un texto tiene punto y coma");
const EXCEPCIONES = /^"(dolar|dolares|produ|habit|pais|argentina|argen|urugu|chile|prime|pas|tenia)/;
const variedad = problemasDeVariedad(frases, { tema: ["producir"] });
const nuevos = variedad.filter((p) => !EXCEPCIONES.test(p));
if (nuevos.length) throw new Error(`Falta variedad:\n  ${nuevos.join("\n  ")}`);

const LETRAS = { 1975: "milnovecientossetentaycinco", 2025: "dosmilveinticinco" };
const enLetras = new Proxy(LETRAS, { get: (o, k) => o[k] ?? (/^\d+$/.test(String(k)) ? "docemil" : undefined) });
const d = duracion(frases, enLetras);
const CONCLUSION = "Entonces: hoy la primera es Uruguay, y la Argentina pasó de primera a última de los tres.";
escribirParaVideo("pbi-tres", { titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["producir"], enLetras, datos: { fuente: "Banco Mundial, PBI por habitante en dólares constantes de 2015", ini: INI, fin: FIN, arg: ARG, chl: CHL, ury: URY } });
const fila = (n, p) => `| ${n} | ${n0(p.inicial)} | ${n0(p.final)} | ${p.veces.toFixed(2).replace(".", ",")} |`;
writeFileSync("guiones/pbi-tres-voz.md", `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-pbi-tres.mjs\`: no se edita a mano. El autor lo aprobó el 25 de diciembre de 2026 ("dale, grabá la voz del de Uruguay primera").

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}

## La cuenta

Banco Mundial, PBI por habitante en dólares constantes de 2015.

| País | ${INI} | ${FIN} | Se multiplicó por |
|---|---|---|---|
${[fila("Argentina", ARG), fila("Chile", CHL), fila("Uruguay", URY)].join("\n")}

- **Con Maddison** (${INI} y ${ultMad}), la Argentina también pasa de primera a última de los tres, pero hoy la primera es Chile.
- **Palabras repetidas a propósito:** la moneda en cada cifra (pedido del autor) y los nombres de la medida y de los países.
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
console.log(frases.map((f) => f.texto).join(" "));
console.log("Repeticiones aceptadas:", variedad);
