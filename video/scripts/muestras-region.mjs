// Los cuadros de muestra del estilo nuevo del reel de la región, con un solo armado y un solo navegador.
// Uso, desde video/: node scripts/muestras-region.mjs [laminas grabado afiche] [portada barras cierre] [--sin-armar]   -> out/pbi-reels/muestras/
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const elegir = (todos) => (pedidos.some((p) => todos.includes(p)) ? todos.filter((x) => pedidos.includes(x)) : todos);
const dirs = elegir(["laminas", "grabado", "afiche"]);
const cuadros = elegir(["portada", "barras", "cierre"]);
const outDir = resolve("out/pbi-reels/muestras/.armado");
mkdirSync("out/pbi-reels/muestras", { recursive: true });
const t0 = Date.now();
const va = (que) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s`, que);
const serveUrl = process.argv.includes("--sin-armar") && existsSync(outDir) ? outDir : await bundle({ entryPoint: "src/videos/pbi-reels/muestras/index.tsx", rspack: true, outDir });
va("armado");
const puppeteerInstance = await openBrowser("chrome");
for (const dir of dirs)
  for (const cuadro of cuadros) {
    const inputProps = { dir, cuadro };
    const composition = await selectComposition({ serveUrl, id: "Muestra", inputProps, puppeteerInstance });
    await renderStill({ serveUrl, composition, inputProps, puppeteerInstance, output: `out/pbi-reels/muestras/${dir}-${cuadro}.png` });
    va(`${dir} ${cuadro}`);
  }
await puppeteerInstance.close({ silent: true });
