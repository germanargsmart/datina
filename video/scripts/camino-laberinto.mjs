// Un laberinto de 22 por 22 casillas con una casa de 17 por 7 en el medio, para que el número de días entre bien grande: quedan 365, una por día del año. Busca un camino que pase una sola vez
// por todas, entre por la izquierda y salga por la derecha (semilla fija). Uso, desde video/: node scripts/camino-laberinto.mjs
import { writeFileSync } from "node:fs";
const W = 22, H = 22, CX = 3, CY = 7, CW = 17, CH = 7, casa = (x, y) => x >= CX && x < CX + CW && y >= CY && y < CY + CH;
let s = 365; const azar = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const vecinos = (x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !casa(a, b));
const TOTAL = W * H - CW * CH; let r = [[0, 0]], k = 0; const sirve = () => r.length === TOTAL && r[0][0] === 0 && r[0][1] < 6 && r.at(-1)[0] === W - 1 && r.at(-1)[1] > 14;
for (; !sirve() && k < 3e6; k++) {
  if (azar() < 0.5) r.reverse();
  const v = vecinos(...r.at(-1)), q = v[Math.floor(azar() * v.length)], i = r.findIndex(([a, b]) => a === q[0] && b === q[1]);
  if (i < 0) r.push(q); else if (i < r.length - 2) r = [...r.slice(0, i + 1), ...r.slice(i + 1).reverse()];
  if (r.length === TOTAL && r.at(-1)[0] === 0) r.reverse();
}
if (!sirve() || new Set(r.map(String)).size !== 365) throw new Error(`sin camino: ${r.length} casillas en ${k} pasos`);
writeFileSync("src/videos/impuestos-dias/camino.json", JSON.stringify({ ancho: W, alto: H, casa: [CX, CY, CW, CH], camino: r }) + "\n"); console.log(r.length, "casillas,", k, "pasos");
