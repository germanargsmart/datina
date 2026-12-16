// Renderiza las maquetas de cuadro fijo del video de la inflación (MaquetaInflacionA a D), con y sin las guías de las
// zonas seguras, en out/inflacion-ceros/maquetas/. Uso, desde video/: node scripts/maquetas-inflacion.mjs [A B C D Serio1 PruebaTachado]
// (`npx remotion still` se quedó colgado el 16/12/2026: esto arma una sola vez y renderiza todas).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const cuales = process.argv.length > 2 ? process.argv.slice(2) : ["A", "B", "C", "D"];
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/inflacion-ceros/.armado" });
for (const x of cuales) {
  // "Tachado" y los demás que empiezan con "Prueba" son animaciones: van a mp4, sin guías
  if (x.startsWith("Prueba")) {
    const composition = await selectComposition({ serveUrl, id: `PruebaInflacion${x.slice(6)}` });
    const output = `out/inflacion-ceros/maquetas/${x}.mp4`;
    await renderMedia({ serveUrl, composition, outputLocation: output, codec: "h264" });
    console.log(output);
    continue;
  }
  for (const guias of [false, true]) {
    const inputProps = guias ? { mostrarGuias: true } : {};
    const composition = await selectComposition({ serveUrl, id: `MaquetaInflacion${x}`, inputProps });
    const output = `out/inflacion-ceros/maquetas/${x}${guias ? "-guias" : ""}.png`;
    await renderStill({ serveUrl, composition, output, inputProps });
    console.log(output);
  }
}
