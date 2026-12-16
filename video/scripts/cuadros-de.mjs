// Los cuadros fijos de src/videos/<tema>/maqueta.tsx, en out/<tema>/. Uso, desde video/: node scripts/cuadros-de.mjs <tema> [ids...]
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";
import { cpSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const [tema, ...ids] = process.argv.slice(2), base = resolve(`out/${tema}`), temporal = `${base}/.armado`;
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: `src/videos/${tema}/entrada-maqueta.tsx`, rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const puppeteerInstance = await openBrowser("chrome");
const todas = await getCompositions(serveUrl, { puppeteerInstance });
await Promise.all(todas.filter((c) => !ids.length || ids.includes(c.id)).map((composition) => renderStill({ serveUrl, puppeteerInstance, composition, output: `${base}/${composition.id}.png`, timeoutInMilliseconds: 60000 }).then(() => console.log(composition.id))));
// A veces Chrome tarda en cerrarse: se lo espera cinco segundos y se sigue
await Promise.race([puppeteerInstance.close({ silent: true }), new Promise((listo) => setTimeout(listo, 5000))]); rmSync(temporal, { recursive: true, force: true }); process.exit(0);
