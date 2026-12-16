// Exporta las dos pruebas de cierre del reel de la región (22/12/2026) a out/pbi-reels/cierres/, sin tocar el reel aprobado (v4).
// Uso, desde video/: node scripts/exportar-cierres-region.mjs [--sin-armar] [--cuadros 800,830,...] [PbiReelRegionWeb]
// Con --cuadros solo saca esos cuadros, para mirar el cierre antes de exportar.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const SALIDA = "out/pbi-reels/cierres";
const REELS = { PbiReelRegionWeb: "region-cierre-1-datina", PbiReelRegionPerfil: "region-cierre-2-perfil" };
const args = process.argv.slice(2);
const cuadros = args.includes("--cuadros") ? args[args.indexOf("--cuadros") + 1].split(",").map(Number) : null;
const pedidos = args.filter((a) => a in REELS);
const outDir = resolve(`${SALIDA}/.armado`);
mkdirSync(`${SALIDA}/cuadros`, { recursive: true });
const t0 = Date.now();
const van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = args.includes("--sin-armar") ? outDir : await bundle({ entryPoint: "src/index.ts", rspack: true, outDir });
console.log("armado", van());
const puppeteerInstance = await openBrowser("chrome");
for (const [id, nombre] of Object.entries(REELS)) {
  if (pedidos.length && !pedidos.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance });
  console.log(id, composition.durationInFrames, "cuadros", van());
  if (cuadros) {
    for (const frame of cuadros) await renderStill({ serveUrl, composition, frame, puppeteerInstance, scale: 0.5, logLevel: "error", output: `${SALIDA}/cuadros/${nombre}-${String(frame).padStart(4, "0")}.png` });
    continue;
  }
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition,
    outputLocation: `${SALIDA}/${nombre}.mp4`,
    codec: "h264",
    concurrency: 3, // deja memoria para las otras sesiones
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) console.log(`${id} ${p * 25}%`, van()), (ultimo = p);
    },
  });
}
console.log("listo", van());
process.exit(0);
