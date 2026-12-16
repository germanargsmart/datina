// Cien vidas por lugar, con la tabla de mortalidad del INDEC (2022, ambos sexos): cuántos años vive cada una de cien personas
// nacidas ahí, si la mortalidad se mantuviera como ese año. Uso, desde video/: node scripts/preparar-cien-vidas.mjs
// La tabla da los sobrevivientes cada cinco años: adentro de cada grupo se reparten parejo, y el último se cierra en 106 (supuesto
// propio). Por eso ninguna edad suelta se rotula. Frena si el promedio de las cien no es la esperanza de vida publicada.
import { readFileSync, writeFileSync } from "node:fs";
const filas = readFileSync("../datos/crudo/indec_tablas_mortalidad.csv", "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).map((l) => l.split(";"));
const num = (s) => Number(s.replace(",", "."));
const guion = JSON.parse(readFileSync("src/datos/esperanza-vida.json", "utf8")), ANIO = guion.fin.periodo, CIERRE = 106;
const vidas = (codigo) => {
  const t = filas.filter((f) => f[0] === codigo && f[2] === ANIO && f[3] === "A").map((f) => [num(f[4]), num(f[9]) / 1000]);
  if (t.length !== 22) throw new Error(`Faltan grupos de edad en ${codigo}`);
  const p = [...t, [CIERRE, 0]], esperanza = num(filas.find((f) => f[0] === codigo && f[2] === ANIO && f[3] === "A" && f[4] === "0")[14]);
  const cien = Array.from({ length: 100 }, (_, k) => {
    const v = 99.5 - k, i = p.findIndex((q, j) => j && q[1] < v), [a, b] = [p[i - 1], p[i]];
    return Math.round((a[0] + ((a[1] - v) / (a[1] - b[1])) * (b[0] - a[0])) * 100) / 100;
  });
  const media = cien.reduce((s, x) => s + x, 0) / 100;
  if (Math.abs(media - esperanza) > 0.1) throw new Error(`El promedio de las cien vidas de ${codigo} (${media}) no es la esperanza de vida (${esperanza})`);
  return { esperanza, media: Math.round(media * 100) / 100, cien };
};
const pais = vidas("0"), caba = vidas("2"), chaco = vidas("22");
for (const [a, b] of [[caba, guion.fin.caba], [chaco, guion.fin.chaco]]) if (Math.abs(a.esperanza - b) > 0.001) throw new Error("La tabla y el guion no coinciden");
if (caba.cien.some((v, i) => v <= chaco.cien[i])) throw new Error("Las curvas se cruzan: la franja ya no es la diferencia");
writeFileSync("src/datos/cien-vidas.json", JSON.stringify({ anio: ANIO, fuente: "INDEC, tablas de mortalidad", pais, caba, chaco }, null, 1) + "\n");
console.log({ caba: caba.media, chaco: chaco.media, franja: (caba.media - chaco.media).toFixed(2), publicada: (caba.esperanza - chaco.esperanza).toFixed(2) });
