// Exporta los dos reels de la inflación (InflacionReelCeros e InflacionReelVecinos) con sonido a
// out/inflacion-reels/<nombre>.mp4. Uso, desde video/: node scripts/exportar-inflacion-reels.mjs [ceros|vecinos]
// Sin nombre exporta los dos. Arma una sola vez con Rspack, en su propia carpeta.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const REELS = { ceros: "InflacionReelCeros", vecinos: "InflacionReelVecinos" };
const pedidos = process.argv.slice(2).filter((a) => a in REELS);
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/inflacion-reels/.armado" });
for (const nombre of pedidos.length ? pedidos : Object.keys(REELS)) {
  const composition = await selectComposition({ serveUrl, id: REELS[nombre] });
  const outputLocation = `out/inflacion-reels/inflacion-reel-${nombre}.mp4`;
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition,
    outputLocation,
    codec: "h264",
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) console.log(`${nombre}: ${p * 25}%`), (ultimo = p);
    },
  });
  console.log(outputLocation);
}
