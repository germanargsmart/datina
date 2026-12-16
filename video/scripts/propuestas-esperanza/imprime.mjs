// Imprime las propuestas 4 y 6 con @remotion/effects, y la firma. Uso, desde video/: node scripts/propuestas-esperanza/imprime.mjs [ids...]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/esperanza-vida/propuestas"), temporal = `${base}/.armado`, ids = process.argv.slice(2);
cpSync(`${base}/planchas`, `${temporal}/publico`, { recursive: true });
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/propuestas.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const chromiumOptions = { gl: "angle" }, puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
for (const id of ids.length ? ids : ["firma", ...["a", "b", "c"].flatMap((k) => [`4-letra-${k}`, `6-tinta-${k}`])]) {
  const composition = await selectComposition({ serveUrl, puppeteerInstance, id, chromiumOptions });
  await renderStill({ serveUrl, puppeteerInstance, composition, chromiumOptions, output: `${base}/${id}.png`, timeoutInMilliseconds: 40000 }).then(() => console.log(id), (e) => console.log(id, "FALLA", String(e.message).slice(0, 400)));
}
await puppeteerInstance.close({ silent: true }); rmSync(temporal, { recursive: true, force: true });
