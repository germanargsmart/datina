// Prueba de las cifras de los videos (src/estilo/textos.ts): las mismas reglas que el sitio.
// Uso, desde video/:  node scripts/prueba-textos.mjs   (Node 23.6 o más, que lee .ts sin compilar)
import { n0, n1, pct, variacion, veces, cambioPct, tasa } from "../src/estilo/textos.ts";

const CASOS = [
  ["n0(1000)", n0(1000), "1.000"],
  ["n0(413135)", n0(413135), "413.135"],
  ["n0(777012)", n0(777012), "777.012"],
  ["n1(20.5)", n1(20.5), "20,5"],
  ["n1(12)", n1(12), "12,0"],
  ["pct(10)", pct(10), "10%"],
  ["pct(46.8)", pct(46.8), "46,8%"],
  ["pct(66.25)", pct(66.25), "66,3%"],
  ["variacion(-46.8)", variacion(-46.8), "−46,8%"],
  ["variacion(-10)", variacion(-10), "−10%"],
  ["variacion(12.3)", variacion(12.3), "+12,3%"],
  ["variacion(-0.04)", variacion(-0.04), "0%"],
  ["veces(4, 2)", veces(4, 2), "2"],
  ["tasa(6.9)", tasa(6.9), "6,9"],
  ["tasa(9)", tasa(9), "9"],
  ["cambioPct(-46.8)", cambioPct(-46.8), "bajó 46,8%"],
];

let fallas = 0;
for (const [nombre, dio, esperado] of CASOS) {
  if (dio !== esperado) {
    fallas++;
    console.log(`MAL  ${nombre}: dio "${dio}", se esperaba "${esperado}"`);
  }
  // Ninguna cifra con punto decimal: el punto solo separa miles (grupos de tres cifras)
  if (/\d\.\d(?!\d\d)/.test(dio) || /\d\.\d\d(?!\d)/.test(dio)) {
    fallas++;
    console.log(`MAL  ${nombre}: "${dio}" tiene punto decimal`);
  }
}
console.log(fallas ? `${fallas} fallas` : `${CASOS.length} casos bien`);
process.exit(fallas ? 1 : 0);
