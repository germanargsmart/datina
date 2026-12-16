// Cuánto tarda cada cuadro del video, con una sola pestaña. Desde video/: node scripts/vida-arbol/medir-cien.mjs 100,170,240
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const raiz = path.resolve(import.meta.dirname, "../.."), t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1);
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/videos/vida-arbol/entrada.tsx"), publicDir: path.join(raiz, "out/vida-arbol/pinturas") }); console.log("armado", s());
const b = await openBrowser("chrome"), composition = await selectComposition({ serveUrl, id: "cien-arbolitos", puppeteerInstance: b }); console.log("listo", s());
for (const f of process.argv[2].split(",").map(Number)) { await renderStill({ serveUrl, composition, frame: f, output: path.join(raiz, `out/vida-arbol/cien/m${f}.png`), puppeteerInstance: b }); console.log(f, s()); }
await b.close({ silent: true });
