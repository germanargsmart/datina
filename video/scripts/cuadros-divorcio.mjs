// Los cuadros fijos de los dos reels sobre separaciones, con y sin guías, en out/divorcio/. Uso, desde video/:
//   node scripts/cuadros-divorcio.mjs [SeparadosPregunta ...] [--sin-guias]
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync } from "node:fs";
import { resolve } from "node:path";
const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dir = resolve("out/divorcio/.armado");
for (const d of ["comercio-fotos/divorcio", "texturas", "fuentes"]) cpSync(`public/${d}`, `${dir}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/divorcio/entrada.tsx", rspack: true, outDir: `${dir}/sitio`, publicDir: `${dir}/publico` });
const comun = { serveUrl, puppeteerInstance: await openBrowser("chrome"), logLevel: "error" };
const ids = pedidos.length ? pedidos : (await getCompositions(serveUrl, comun)).map((c) => c.id);
for (const id of ids)
  for (const mostrarGuias of process.argv.includes("--sin-guias") ? [false] : [false, true]) {
    const inputProps = { mostrarGuias };
    await renderStill({ ...comun, composition: await selectComposition({ ...comun, id, inputProps }), output: `out/divorcio/${id}${mostrarGuias ? "-guias" : ""}.png`, inputProps });
  }
console.log("listo", ids.join(" "));
process.exit(0);
