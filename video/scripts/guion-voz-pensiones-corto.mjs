// El guion corto de las pensiones por invalidez: el de PensionesPreguntas sin la comparación con otros países ni el repaso.
// Pedido del autor del 22 de diciembre de 2026: "adaptemos pensiones por invalidez [...] quizás recortar la última parte que
// no se adapta hoy por hoy". Salen los países enteros, y no solo Gran Bretaña: dejar nada más que los que tienen menos
// pensiones que la Argentina inclinaría la comparación. No cambia ninguna frase, así que la voz se recorta y no se graba.
//
// Uso, desde video/:  node scripts/guion-voz-pensiones-corto.mjs
//                     node scripts/recortar-voz.mjs pensiones-preguntas pensiones-corto
// Lee: src/datos/pensiones-preguntas-voz.json. Escribe: src/datos/pensiones-corto-voz.json y guiones/pensiones-corto-voz.md
import { readFileSync, writeFileSync } from "node:fs";

const guion = JSON.parse(readFileSync("src/datos/pensiones-preguntas-voz.json", "utf8"));
const sale = (f) => f.parte === "mundo" || (f.parte === "cierre" && f.id === "repaso");
const frases = guion.frases.filter((f) => !sale(f));
if (guion.frases.length - frases.length !== 8 || frases.at(-1).id !== "datina") throw new Error("Cambió el guion largo: revisar qué frases salen");
if (/Uruguay|Chile|España|Gran Bretaña/.test(frases.map((f) => f.texto).join(" "))) throw new Error("Quedó un país nombrado sin su parte");
const { paises, cadaPais, masQue, menosQue, ...resto } = guion;
writeFileSync("src/datos/pensiones-corto-voz.json", JSON.stringify({ ...resto, frases }, null, 2) + "\n");
writeFileSync("guiones/pensiones-corto-voz.md", `# Voz: ¿Cuántas pensiones por invalidez paga el Estado? (la versión corta)

Lo escribe \`node scripts/guion-voz-pensiones-corto.mjs\`: no se edita a mano. Son las frases ya grabadas de \`pensiones-preguntas-voz.md\`, sin otros países ni el repaso.

${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}
`);
console.log(frases.length, "frases");
