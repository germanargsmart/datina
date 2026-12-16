// Exporta los tres reels del PBI (PbiReelRegion, PbiReelSerrucho y PbiReelDoble) con sonido a out/pbi-reels/.
// Uso, desde video/: node scripts/exportar-pbi-reels.mjs [id]. Arma una sola vez con Rspack, en su propia carpeta.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const REELS = { PbiReelRegion: "pbi-reel-1-region-v3", PbiReelSerrucho: "pbi-reel-2-serrucho", PbiReelDoble: "pbi-reel-3-doble" };
const pedidos = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/pbi-reels/.armado" });
for (const [id, nombre] of Object.entries(REELS)) {
  if (pedidos.length && !pedidos.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id });
  const outputLocation = `out/pbi-reels/${nombre}.mp4`;
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition,
    outputLocation,
    codec: "h264",
    concurrency: 3, // deja memoria para las otras sesiones
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) console.log(`${id} ${p * 25}%`), (ultimo = p);
    },
  });
  console.log(outputLocation, `${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
}
