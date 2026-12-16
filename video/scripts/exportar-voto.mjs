// Exporta el reel del voto a out/voto-reel/. Uso, desde video/: node scripts/exportar-voto.mjs
// Después, node scripts/masterizar.mjs <archivo> deja el sonido en −14 LUFS.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: "src/videos/voto-reel/entrada.tsx", rspack: true, outDir: "out/voto-reel/.armado" });
const composition = await selectComposition({ serveUrl, id: "VotoAfichesReel" });
const outputLocation = "out/voto-reel/voto-afiches.mp4";
let ultimo = -1;
await renderMedia({
  serveUrl,
  composition,
  outputLocation,
  codec: "h264",
  crf: 17,
  jpegQuality: 95,
  concurrency: 5,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== ultimo) console.log(`${p * 10}%`), (ultimo = p);
  },
});
console.log(outputLocation, `${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
