// Los cuadros fijos de las cinco ideas del reel de la esperanza de vida. Uso, desde video/: node scripts/cuadros-esperanza.mjs [ids...]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/esperanza-vida/cuadros"), temporal = `${base}/.armado`;
const TODOS = ["1-marco", "2-almanaque", "3-velitas", "4-mapa", "5-lamparitas"].flatMap((n) => [`${n}-a`, `${n}-b`]).concat("cobertura", "grabado-1", "grabado-2", "grabado-3", "cubre-1", "cubre-2", "cubre-3", "vida-1", "vida-2", "vida-3", "vida-4", "graf-espigas-2", "graf-espigas-3", "graf-barriletes-2", "graf-barriletes-3", "noche-1", "noche-2", "noche-3", "cien-1-gancho", "cien-2-comparacion", "cien-3-cobertura", ...["a", "b", "c", "d"].flatMap((m) => [`mundo-${m}-1`, `mundo-${m}-2`]));
const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--")), guias = process.argv.includes("--con-guias");
mkdirSync(base, { recursive: true });
for (const f of ["comercio-fotos/divorcio/torta-arriba.png", "imagenes/noche-avenida-corrientes.webp"]) cpSync(`public/${f}`, `${temporal}/publico/${f}`);
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/index.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const puppeteerInstance = await openBrowser("chrome");
const cola = TODOS.filter((t) => !pedidos.length || pedidos.some((p) => t.includes(p)));
const uno = async (id) => {
  const comun = { serveUrl, puppeteerInstance, inputProps: { id, guias }, logLevel: "error" };
  const composition = await selectComposition({ ...comun, id: "cuadros" });
  await renderStill({ ...comun, composition, output: `${base}/${id}${guias ? "-guias" : ""}.png` });
  console.log(id);
};
await Promise.all([0, 1, 2].map(async () => { while (cola.length) await uno(cola.shift()); }));
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true });
process.exit(0);
