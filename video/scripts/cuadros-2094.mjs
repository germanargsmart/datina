// Los cuadros fijos de "Recién en 2094", sin voz ni video. Uso, desde video/: node scripts/cuadros-2094.mjs [--soles] [--con-guias]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/pbi-2094"), temporal = `${base}/.armado`, guias = process.argv.includes("--con-guias"), soles = process.argv.includes("--soles");
mkdirSync(base, { recursive: true });
for (const f of ["cielo.jpg", "edificios.png"]) cpSync(`public/duplicar/${f}`, `${temporal}/publico/duplicar/${f}`);
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/pbi-2094/index.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const puppeteerInstance = await openBrowser("chrome");
for (let n = 0; n < 10; n++) {
  const inputProps = { n, guias, soles }, comun = { serveUrl, puppeteerInstance, inputProps, logLevel: "error" };
  const composition = await selectComposition({ ...comun, id: "cuadros" });
  await renderStill({ ...comun, composition, output: `${base}/${soles ? "soles" : "cuadro"}-${String(n + 1).padStart(2, "0")}${guias ? "-guias" : ""}.png` });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true });
process.exit(0);
