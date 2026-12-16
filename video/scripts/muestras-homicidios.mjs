// Los cuadros de muestra del reel de homicidios, para elegir el estilo.
// Uso, desde video/: node scripts/muestras-homicidios.mjs [laminas papel letras] [pregunta pais provincias nueve] [--con-guias]
//   -> out/homicidios/muestras/<estilo>-<cuadro>.png y una hoja por estilo
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const guias = process.argv.includes("--con-guias");
const elegir = (todos) => (pedidos.some((p) => todos.includes(p)) ? todos.filter((x) => pedidos.includes(x)) : todos);
const estilos = elegir(["laminas", "papel", "letras"]);
const CUADROS = ["pregunta", "pais", "provincias", "nueve"];
const dir = `out/homicidios/muestras${guias ? "/guias" : ""}`;
mkdirSync(dir, { recursive: true });
const publicDir = resolve("out/homicidios/muestras/.publico");
cpSync("public/fuentes", `${publicDir}/fuentes`, { recursive: true });
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: "src/videos/homicidios/muestras/index.tsx", rspack: true, outDir: resolve("out/homicidios/muestras/.armado"), publicDir });
console.log("armado", Date.now() - t0, "ms");
const puppeteerInstance = await openBrowser("chrome");
for (const estilo of estilos) {
  for (const cuadro of elegir(CUADROS)) {
    const inputProps = { estilo, cuadro, guias };
    const composition = await selectComposition({ serveUrl, id: "Muestra", inputProps, puppeteerInstance });
    await renderStill({ serveUrl, composition, inputProps, puppeteerInstance, logLevel: "error", output: `${dir}/${estilo}-${cuadro}.png` });
    console.log(estilo, cuadro, Date.now() - t0, "ms");
  }
  const entradas = CUADROS.flatMap((c) => ["-i", `${dir}/${estilo}-${c}.png`]);
  spawnSync("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", `${CUADROS.map((_, i) => `[${i}]scale=540:-1,pad=560:980:10:10:white[c${i}]`).join(";")};${CUADROS.map((_, i) => `[c${i}]`).join("")}hstack=4`, "-frames:v", "1", "-update", "1", `${dir}/hoja-${estilo}.png`], { stdio: "inherit" });
}
process.exit(0);
