// Las láminas del carrusel de nombres, en out/carrusel-nombres/. Uso, desde video/: node scripts/laminas-carrusel-nombres.mjs [Lamina3 ...]
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync } from "node:fs";
import { resolve } from "node:path";
const dir = resolve("out/carrusel-nombres/.armado");
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${dir}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/carrusel-nombres/entrada.tsx", rspack: true, outDir: `${dir}/sitio`, publicDir: `${dir}/publico` });
const comun = { serveUrl, puppeteerInstance: await openBrowser("chrome"), logLevel: "error" };
const pedidas = process.argv.slice(2);
const ids = pedidas.length ? pedidas : (await getCompositions(serveUrl, comun)).map((c) => c.id);
for (const id of ids) await renderStill({ ...comun, composition: await selectComposition({ ...comun, id }), output: `out/carrusel-nombres/${id.replace("Lamina", "lamina-")}.png` });
console.log("listo", ids.join(" "));
process.exit(0);
