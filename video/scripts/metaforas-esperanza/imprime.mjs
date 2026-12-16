// Imprime las cinco metáforas. Uso, desde video/: node scripts/metaforas-esperanza/imprime.mjs [ids...]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/esperanza-vida/metaforas"), temporal = `${base}/.armado`, ids = process.argv.slice(2);
cpSync(`${base}/fondos`, `${temporal}/publico`, { recursive: true });
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/metaforas.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const chromiumOptions = { gl: "angle" }, puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
for (const id of ids.length ? ids : ["1-puerta", "2-dia", "3-album", "4-telon", "5-barriletes"].flatMap((k) => [`${k}-a`, `${k}-b`])) {
  const composition = await selectComposition({ serveUrl, puppeteerInstance, id, chromiumOptions });
  await renderStill({ serveUrl, puppeteerInstance, composition, chromiumOptions, output: `${base}/${id}.png`, timeoutInMilliseconds: 40000 }).then(() => console.log(id), (e) => console.log(id, "FALLA", String(e.message).slice(0, 400)));
}
await puppeteerInstance.close({ silent: true }); rmSync(temporal, { recursive: true, force: true });
