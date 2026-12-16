// Las maquetas de la portada (src/videos/en-que-creemos/portadas.tsx). Uso, desde video/: node scripts/portadas-en-que-creemos.mjs a b c
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const temporal = resolve("out/en-que-creemos/.armado-portadas");
const publicDir = `${temporal}/publico`;
for (const d of ["texturas", "fuentes", "comercio-fotos/portada"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/en-que-creemos/portadas.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
for (const v of process.argv.slice(2)) {
  const comun = { serveUrl, puppeteerInstance, inputProps: { v }, logLevel: "error", timeoutInMilliseconds: 60000 };
  const composition = await selectComposition({ ...comun, id: "Portadas" });
  await renderStill({ ...comun, composition, output: `out/en-que-creemos/portada-${v}.png` });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true });
process.exit(0);
