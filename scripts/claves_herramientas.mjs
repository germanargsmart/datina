// Las claves del inglés de una herramienta con programa propio (docs/roadmap/INGLES.md, 29 de diciembre de 2026). Corre sin navegador el archivo en inglés
// de su página y después cada uno de sus programas, como en la página: cada programa pide sus textos con DATINA_HERR.usar(), que compara las claves del
// castellano con las del inglés. Termina con 1 si falta o sobra una, si un programa no pide sus textos en inglés o si alguno da un error.
// Lo corre scripts/ingles.py al armar. Uso: node scripts/claves_herramientas.mjs INGLÉS.js PROGRAMA.js [PROGRAMA.js ...]
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import vm from "node:vm";

const [en, ...programas] = process.argv.slice(2), problemas = [];
if (!en || !programas.length) { console.error("Uso: node scripts/claves_herramientas.mjs INGLÉS.js PROGRAMA.js [PROGRAMA.js ...]"); process.exit(2); }
// una página vacía: los programas piden sus textos antes de buscar su lugar en la página, y sin él terminan
const window = {}, document = {documentElement: {lang: "en"}, getElementById: () => null, querySelector: () => null};
const ctx = vm.createContext({window, document, console: {error: (...a) => problemas.push(a.join(" "))}});
const correr = f => { try { vm.runInContext(readFileSync(f, "utf8"), ctx, {filename: basename(f)}); } catch (e) { problemas.push(`${basename(f)}: ${e.message}`); } };
vm.runInContext("Object.defineProperty(globalThis, 'DATINA_HERR', {get: () => window.DATINA_HERR})", ctx);
correr(en);
const H = window.DATINA_HERR, pedidos = new Set();
if (H) { const usar = H.usar; H.usar = (n, es) => { pedidos.add(n); return usar(n, es); }; } else problemas.push(`${basename(en)}: no deja DATINA_HERR`);
for (const f of programas) {
  correr(f);
  const n = basename(f, ".js");
  if (!pedidos.has(n)) problemas.push(`${n}.js no pide sus textos en inglés: falta DATINA_HERR.usar("${n}", ...)`);
}
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
