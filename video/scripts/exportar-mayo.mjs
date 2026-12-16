// Exporta el video de mayo de 1810, sin sonido. Uso, desde video/:
//   node scripts/exportar-mayo.mjs armar | cuadros 1.5 5 ... | titulos 0 500 | tramo 0 248 a
import { bundle } from "@remotion/bundler";
import { renderMedia, renderFrames, renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { existsSync } from "node:fs";
import path from "node:path";

const v2 = path.resolve("../capturas/revolucion-de-mayo/v2");
const outDir = path.join(v2, "armado");
const [que, ...resto] = process.argv.slice(2);
if (que === "armar") {
  await bundle({ entryPoint: "src/videos/mayo/entrada.tsx", rspack: true, publicDir: path.join(v2, "publico"), outDir });
  console.log("armado", existsSync(path.join(outDir, "index.html")));
  process.exit(0);
}
const puppeteerInstance = await openBrowser("chrome");
const inputProps = { soloTitulos: que === "titulos" };
const composition = await selectComposition({ serveUrl: outDir, id: "Mayo", inputProps, puppeteerInstance, timeoutInMilliseconds: 90000 });
if (que === "cuadros") {
  for (const t of resto) await renderStill({ serveUrl: outDir, composition, inputProps, puppeteerInstance, frame: Math.round(+t * composition.fps), scale: 0.4, imageFormat: "jpeg", output: path.join(v2, `hojas/f-${t}.jpg`), timeoutInMilliseconds: 90000 });
} else if (que === "titulos") {
  const [desde, hasta] = resto;
  await renderFrames({ serveUrl: outDir, composition, inputProps, puppeteerInstance, frameRange: [+desde, Math.min(+hasta, composition.durationInFrames - 1)], imageFormat: "png", outputDir: path.join(v2, "titulos"), concurrency: 3, muted: true, onStart: () => undefined, onFrameUpdate: () => undefined, timeoutInMilliseconds: 90000 });
} else {
  const [desde, hasta, nombre] = resto;
  await renderMedia({ serveUrl: outDir, composition, inputProps, puppeteerInstance, frameRange: [+desde, Math.min(+hasta, composition.durationInFrames - 1)], muted: true, codec: "h264", crf: 16, concurrency: 4, outputLocation: path.join(v2, `tramos/${nombre}.mp4`), timeoutInMilliseconds: 90000 });
}
await puppeteerInstance.close({ silent: true });
console.log("listo");
process.exit(0);
