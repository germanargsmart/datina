// El video de los cien arbolitos. Desde video/: node scripts/vida-arbol/video-cien.mjs [cuadros 70,120,... [guias] | video]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
const raiz = path.resolve(import.meta.dirname, "../.."), sal = path.join(raiz, "out/vida-arbol"), [modo = "video", lista = "", guias] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/videos/vida-arbol/entrada.tsx"), publicDir: path.join(sal, "pinturas") });
const inputProps = { mostrarGuias: guias === "guias" }, composition = await selectComposition({ serveUrl, id: "cien-arbolitos", inputProps });
console.log("cuadros:", composition.durationInFrames);
if (modo === "video") {
  await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 17, imageFormat: "png", muted: true, concurrency: +(process.env.PESTANAS ?? 3), frameRange: lista ? lista.split("-").map(Number) : null, onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p > (globalThis.va ?? 0)) { globalThis.va = p; console.log(p * 10 + "%"); } }, outputLocation: path.join(sal, lista ? `cien/tramo-${lista}.mp4` : "cien-arbolitos.mp4") });
} else {
  mkdirSync(path.join(sal, "cien"), { recursive: true });
  const b = await openBrowser("chrome"), fs = lista.split(",").map(Number);
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < fs.length; i += 4) await renderStill({ serveUrl, composition, inputProps, frame: fs[i], output: path.join(sal, "cien", `c${String(fs[i]).padStart(3, "0")}.png`), puppeteerInstance: b }); }));
  await b.close({ silent: true });
}
