// Las pruebas de src/videos/esperanza-vida/maqueta.tsx, en out/esperanza-vida/cuadros/. Uso, desde video/: node scripts/cuadros-maqueta.mjs [ids...]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/esperanza-vida/cuadros"), temporal = `${base}/.armado-maqueta`, ids = process.argv.slice(2);
cpSync("public/imagenes/satelite-argentina.jpg", `${temporal}/publico/imagenes/satelite-argentina.jpg`);
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/entrada-maqueta.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const puppeteerInstance = await openBrowser("chrome");
await Promise.all((ids.length ? ids : ["maqueta-cobertura", "maqueta-vida", "retazos-cobertura"]).map(async (id) => {
  const t = Date.now(), composition = await selectComposition({ serveUrl, puppeteerInstance, id });
  await renderStill({ serveUrl, puppeteerInstance, composition, output: `${base}/${id}.png`, timeoutInMilliseconds: 60000 }); console.log(id, Date.now() - t, "ms");
}));
await puppeteerInstance.close({ silent: true }); rmSync(temporal, { recursive: true, force: true });
