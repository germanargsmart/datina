// Exporta el video del estancamiento (PbiEstancamiento) con sonido a out/pbi-estancamiento/pbi-estancamiento.mp4.
// Uso, desde video/: node scripts/exportar-pbi.mjs. Arma una sola vez con Rspack, en su propia carpeta.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/pbi-estancamiento/.armado" });
const composition = await selectComposition({ serveUrl, id: "PbiEstancamiento" });
const outputLocation = "out/pbi-estancamiento/pbi-estancamiento.mp4";
let ultimo = -1;
await renderMedia({
  serveUrl,
  composition,
  outputLocation,
  codec: "h264",
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== ultimo) console.log(`${p * 10}%`), (ultimo = p);
  },
});
console.log(outputLocation);
