// Dibuja el cierre nuevo del reel de sueldos, con fondo transparente, en out/sueldos-cierre/cuadros/.
// Uso, desde video/: node scripts/cierre-sueldos.mjs   (después, python scripts/cierre-sueldos.py)
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const cuadros = resolve("out/sueldos-cierre/cuadros");
rmSync(cuadros, { recursive: true, force: true });
mkdirSync(cuadros, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/sueldos-cierre/entrada.tsx", rspack: true, outDir: resolve("out/sueldos-cierre/.armado") });
const composition = await selectComposition({ serveUrl, id: "SueldosCierre" });
await renderFrames({ serveUrl, composition, inputProps: {}, imageFormat: "png", outputDir: cuadros, imageSequencePattern: "c-[frame].[ext]", concurrency: 3, muted: true, onStart: () => undefined, onFrameUpdate: () => undefined });
console.log("listo:", composition.durationInFrames, "cuadros");
process.exit(0);
