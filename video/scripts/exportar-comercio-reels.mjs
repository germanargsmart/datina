// Exporta los reels de comercio exterior a out/comercio-reels/: los primeros y los dos rehechos con afiches (VentasReel y QuienReel).
// Uso, desde video/: node scripts/exportar-comercio-reels.mjs [id]. Arma una sola vez con Rspack, en su propia carpeta.
// Después, node scripts/masterizar.mjs <archivo> deja el sonido en −14 LUFS.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const REELS = {
  ExportacionesReel: "que-vendemos-al-mundo-con-voz",
  CompradoresReel: "quien-nos-compra-con-voz",
  VentasReel: "que-vendemos-al-mundo-afiches",
  QuienReel: "quien-nos-compra-afiches",
};
const pedidos = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/comercio-reels/.armado" });
for (const [id, nombre] of Object.entries(REELS)) {
  if (pedidos.length && !pedidos.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id });
  const outputLocation = `out/comercio-reels/${nombre}.mp4`;
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition,
    outputLocation,
    codec: "h264",
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) console.log(`${id} ${p * 25}%`), (ultimo = p);
    },
  });
  console.log(outputLocation, `${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
}
