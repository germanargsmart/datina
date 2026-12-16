// Exporta el reel de Luciana Aymar a out/aymar-reel/. Uso, desde video/: node scripts/exportar-aymar.mjs
// Después, node scripts/masterizar.mjs <archivo> deja el sonido en −14 LUFS.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: "src/videos/aymar-reel/entrada.tsx", rspack: true, outDir: "out/aymar-reel/.armado" });
const composition = await selectComposition({ serveUrl, id: "AymarReel", timeoutInMilliseconds: 120000 });
const outputLocation = "out/aymar-reel/aymar.mp4";
let ultimo = -1;
await renderMedia({
  serveUrl,
  composition,
  outputLocation,
  codec: "h264",
  timeoutInMilliseconds: 120000,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 4);
    if (p !== ultimo) console.log(`${p * 25}%`), (ultimo = p);
  },
});
console.log(outputLocation, `${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
