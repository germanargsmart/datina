// Saca los cuadros de muestra de los reels de comercio exterior (src/videos/comercio-afiches/Afiches.tsx), con y sin guías.
// Con --prueba, también la prueba de movimiento. Uso, desde video/: node scripts/afiches-comercio.mjs [VentasSoja ...] [--prueba]   -> out/comercio-afiches/
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const todos = ["VentasPregunta", "VentasSoja", "VentasPetroleo", "VentasCarne", "CompraChina", "CompraEEUU", "CompraSuiza", "CompraBrasil"];
const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const cuales = pedidos.length ? pedidos : todos;
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/comercio-afiches/.armado" });
for (const x of cuales)
  for (const mostrarGuias of [false, true]) {
    const inputProps = { mostrarGuias };
    const composition = await selectComposition({ serveUrl, id: `Afiche${x}`, inputProps });
    await renderStill({ serveUrl, composition, output: `out/comercio-afiches/${x}${mostrarGuias ? "-guias" : ""}.png`, inputProps });
  }
if (process.argv.includes("--prueba")) {
  const composition = await selectComposition({ serveUrl, id: "PruebaAfiches" });
  await renderMedia({ serveUrl, composition, codec: "h264", crf: 17, muted: true, outputLocation: "out/comercio-afiches/prueba-movimiento.mp4" });
}
console.log("listo", cuales.join(" "));
