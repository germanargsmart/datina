// Dos versiones: "pregunta" (¿más café o yerba?) y "cafeterias" (¿más café que hace veinte años?), porque la prueba del grupo de chat
// marcó dos veces que lo que se cuenta es lo de las cafeterías.
// "¿En la Argentina consumimos más café o yerba?" (29 de diciembre de 2026). Sin aprobar y sin voz.
// Los datos: datos/cafe-yerba/ (LEEME.md). El autor pidió consumo, sin precios. Cada frase vale con las dos definiciones de café
// (con y sin las preparaciones, 2101.12) y las comparaciones en el tiempo usan promedios de tres años, nunca puntas.
// Uso, desde video/:  node scripts/guion-voz-cafe-yerba.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (r) => fileURLToPath(new URL(r, import.meta.url));
const A = Object.fromEntries(tabla(ruta("../datos/cafe-yerba/anual.csv")).map((r) => [r.anio, r]));
const ULT = 2025, DEF = ["cafe_con_prep_kg_hab", "cafe_kg_hab"];
const prom = (k, hasta) => [0, 1, 2].reduce((s, i) => s + Number(A[hasta - i][k]), 0) / 3;
const yerba = Number(A[ULT].yerba_kg_hab);
const cafe = DEF.map((k) => Number(A[ULT][k]));

if (yerba < 5.7 || yerba >= 6) falla("casi seis kilos de yerba");
for (const c of cafe) {
  if (c >= 1 || c < 0.6) falla("menos de un kilo de café");
  if (yerba / c < 7) falla("más de siete kilos de yerba por cada uno de café");
}
// En veinte años, casi igual: promedio 2003 a 2005 contra 2023 a 2025. En kilos baja 10% y en grano verde (factores del USDA) sube 2,5%:
// por eso la frase no dice "menos" (revisión económica del 29/12/2026)
const verde = (a) => (Number(A[a].cafe_verde_kg) + 1.19 * A[a].cafe_tostado_kg + 2.6 * (Number(A[a].cafe_soluble_kg) + (A[a].cafe_con_preparaciones_kg - A[a].cafe_kg))) / A[a].poblacion;
const prom3 = (g, hasta) => (g(hasta) + g(hasta - 1) + g(hasta - 2)) / 3;
const cambio = { kilos: prom(DEF[0], ULT) / prom(DEF[0], ULT - 20) - 1, verde: prom3(verde, ULT) / prom3(verde, ULT - 20) - 1 };
if (Object.values(cambio).some((x) => Math.abs(x) > 0.1)) falla("casi igual que hace veinte años");
if (cambio.kilos > 0) falla("el café por persona no creció");
const f = (id, paso, pausa, texto, ve, golpe = "") => ({ id, paso, pausa, texto, golpe, ve });
const A_UNO = { 7: "siete", 8: "ocho" }[Math.round(yerba / cafe[0])] ?? falla("siete a uno"); // con la definición que se elija (DEF[0])
const FIN = [f("vos", "Comentarios", 500, "¿Y vos, qué tomás primero a la mañana?", "Un mate y una taza, lado a lado"),
  ...CIERRE.map((x) => (x.id === "leemos" ? { ...x, pausa: 600 } : x))];
const PILA = "Una balanza de platos: los paquetes de yerba caen uno por uno contra uno solo de café";
const VERSIONES = {
  pregunta: [
    f("pregunta", "Gancho", 450, "¿En la Argentina consumimos más café o yerba?", "Un paquete de papel contra otro, sin marcas"),
    f("gana", "Prueba", 400, `Gana el mate: ${A_UNO} kilos contra uno.`, `${PILA}, y ${n1(yerba)} contra ${n1(cafe[0])} kilos al año por persona`, A_UNO),
    f("cafeterias", "Giro", 350, "Y eso que parece que abren una cafetería nueva en cada esquina.", "Vasos de cartón que aparecen alrededor de la balanza"),
    f("juraria", "Giro", 500, "Cualquiera juraría que el café se disparó.", "Los vasos tapan la balanza"),
    f("igual", "Giro", 650, "Sin embargo, por habitante sigue casi igual que hace veinte años.", "El paquete de hace veinte años al lado del de hoy, casi del mismo tamaño", "igual"),
    f("entonces", "Entonces", 600, "Entonces: está de moda, pero en los kilos no se nota.", "El paquete solo, entre los vasos"), ...FIN],
  cafeterias: [
    f("pregunta", "Gancho", 450, "¿Consumimos más café por persona que hace veinte años?", "Vasos de cartón que llenan la pantalla"),
    f("cafeterias", "Prueba", 350, "Parece que abren una cafetería nueva en cada esquina.", "Cada vaso, en una esquina de un plano de calles"),
    f("igual", "Prueba", 550, "Pero no creció: sigue en menos de un kilo al año por persona.", `El café de una persona en un año, hace veinte años y hoy, con ${n1(cafe[0])} kilos`, "no creció"),
    f("poco", "Giro", 250, "Y al lado del mate es poco.", "El kilo de café, solo"),
    f("pila", "Giro", 600, `Por cada kilo de café, ${A_UNO} de yerba.`, `Un kilo de café contra ${A_UNO} de yerba, dichos en kilos y nunca en paquetes, y ${n1(yerba)} kilos al año por persona`, A_UNO),
    f("entonces", "Entonces", 600, "Entonces: las tazas están de moda, pero el termo sigue mandando.", "Un termo de pie en el medio de los vasos"), ...FIN],
};
const TEMA = ["cafe"], enLetras = {};
let md = "# Voz: ¿más café o yerba?\n\nLo escribe `node scripts/guion-voz-cafe-yerba.mjs`: no se edita a mano. **Vale la versión cafeterias: el autor la aprobó el 29 de diciembre de 2026 y ese día eligió cambiar tres frases (por persona, no creció y kilos en lugar de paquetes). La otra quedó descartada. Sin voz.**\n";
for (const [v, frases] of Object.entries(VERSIONES)) {
  controlarFrases(frases, [], { tema: TEMA });
  const d = duracion(frases, enLetras);
  escribirParaVideo(`cafe-yerba-${v}`, { titulo: frases[0].texto, conclusion: frases.find((x) => x.id === "entonces").texto, frases, temaVariedad: TEMA, enLetras,
    datos: { nota: "Lo escribe scripts/guion-voz-cafe-yerba.mjs", anio: ULT, yerba, cafe: cafe[0], cafeSinPreparaciones: cafe[1], cambio } });
  md += `\n## ${v} (${d.palabras} palabras, reel de unos ${Math.round(d.reel)} s)\n\n${frases.map((x) => x.texto).join("\n")}\n\n${tablaFrases(frases)}\n`;
  console.log(`\n${v}: ${d.palabras} palabras, unos ${Math.round(d.reel)} s\n${frases.map((x) => x.texto).join("\n")}`);
}
writeFileSync("guiones/cafe-yerba-voz.md", md);
