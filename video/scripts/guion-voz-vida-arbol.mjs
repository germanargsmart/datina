// "El lugar donde nacés puede definir cuántos años vivís", con árboles (27 de diciembre de 2026). El texto es el del mock up que aprobó el autor, y vive en
// src/videos/vida-arbol/guion.ts, con las cifras de los datos. Este programa lo controla y lo deja listo para la voz.
// Uso, desde video/:  node scripts/guion-voz-vida-arbol.mjs
// Escribe: src/datos/vida-arbol-voz.json y guiones/vida-arbol-voz.md
import { build } from "esbuild";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
const sal = path.join(os.tmpdir(), `guion-vida-${process.pid}.mjs`);
await build({ entryPoints: ["src/videos/vida-arbol/guion.ts"], bundle: true, format: "esm", outfile: sal, logLevel: "silent" });
const { VOCES, BRECHA, LUGARES } = await import(pathToFileURL(sal)); rmSync(sal);
const falla = (t) => { throw new Error(`El texto ya no es cierto: ${t}`); };
const leer = (f) => JSON.parse(readFileSync(`src/datos/${f}.json`, "utf8"));
const vida = leer("esperanza-vida").jurisdicciones, sin = vida.map((j) => j.anios), cob = leer("cobertura-24").map((j) => j.con);
const de = (c) => vida.find((j) => j.codigo === c).anios, brecha = de("02") - de("22");
if (!(brecha > BRECHA && brecha < BRECHA + 1) || !(Math.max(...sin) - Math.min(...sin) > BRECHA)) falla(`más de ${BRECHA} años`);
if (de("02") !== Math.max(...sin) || de("22") !== Math.min(...sin)) falla("la Ciudad y Chaco son los dos extremos");
// "Una explicación posible": en las 24, donde más gente tiene cobertura se vive más. Si esa relación se perdiera, la frase no va
const pares = vida.map((j) => [j.anios, leer("cobertura-24").find((c) => c.codigo === j.codigo).con]), media = (k) => pares.reduce((s, p) => s + p[k], 0) / pares.length, [mx, my] = [media(0), media(1)];
const suma = (f) => pares.reduce((s, p) => s + f(p[0] - mx, p[1] - my), 0), relacion = suma((x, y) => x * y) / Math.sqrt(suma((x) => x * x) * suma((_, y) => y * y));
if (relacion < 0.5) falla("la cobertura como explicación posible");
console.log("relación entre cobertura y años en las 24:", relacion.toFixed(2));
console.log("brecha sin redondear:", brecha.toFixed(2), "| cobertura de las 24, de", Math.min(...cob).toFixed(1), "a", Math.max(...cob).toFixed(1), "|", LUGARES.map((l) => `${l.nombre} ${l.anios} y ${l.con}`).join(", "));
if (VOCES.some((v) => v.includes(";"))) throw new Error("Un texto tiene punto y coma");
writeFileSync("src/datos/vida-arbol-voz.json", JSON.stringify({ temaVariedad: ["nacer"], frases: VOCES.map((texto, i) => ({ id: `e${i + 1}`, texto })) }, null, 2) + "\n");
writeFileSync("guiones/vida-arbol-voz.md", `# Voz: el lugar donde nacés puede definir cuántos años vivís, con árboles\n\nLo escribe \`node scripts/guion-voz-vida-arbol.mjs\`: no se edita a mano. Es el texto del mock up aprobado el 27 de diciembre de 2026, con el paso a la cobertura y el final que el autor eligió el 28, y los tres cambios que pidió ese día a la tarde.\n\n${VOCES.join("\n\n")}\n`);
