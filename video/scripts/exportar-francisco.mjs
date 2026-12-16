// Prueba A/B del reel de Francisco. Uso, desde video/: node scripts/exportar-francisco.mjs cuadros | a | b [guias]
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { readFileSync } from "node:fs";
const que = process.argv[2];
const serveUrl = await bundle({ entryPoint: "src/videos/francisco/entrada.tsx", rspack: true, outDir: `out/francisco/.armado-${que}` });
if (que === "cuadros") {
  // node scripts/exportar-francisco.mjs cuadros c:0,1,2 d:1 [limpios]
  const mostrarGuias = !process.argv.includes("limpios");
  for (const pedido of process.argv.slice(3).filter((x) => x.includes(":"))) {
    const [v, seg] = pedido.split(":");
    const composition = await selectComposition({ serveUrl, id: `Francisco-${v}`, inputProps: { v, mostrarGuias } });
    for (const s of seg.split(",").map(Number)) await renderStill({ serveUrl, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(s * 30)), scale: 0.5, output: `out/francisco/cuadros-${mostrarGuias ? "guias" : "limpios"}/${v}-${s.toFixed(1).padStart(4, "0")}.png`, inputProps: { v, mostrarGuias } });
    console.log(v, (composition.durationInFrames / 30).toFixed(1), "s");
  }
} else {
  const composition = await selectComposition({ serveUrl, id: `Francisco-${que}`, inputProps: { v: que } });
  await renderMedia({ serveUrl, composition, inputProps: { v: que }, outputLocation: `out/francisco/francisco-${que}.mp4`, codec: "h264", crf: 19, concurrency: 3 });
  console.log(que, (composition.durationInFrames / 30).toFixed(1), "s");
}
