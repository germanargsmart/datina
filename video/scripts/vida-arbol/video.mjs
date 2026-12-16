// Los videos de la vida como un árbol. Desde video/: node scripts/vida-arbol/video.mjs reel-vida|reel-cien|cien-arbolitos cuadros 70,120 [guias|quieta]
//   o: ... video [desde-hasta]. Los cuadros van a out/vida-arbol/<id>/ y el video, a out/vida-arbol/<id>.mp4. PESTANAS=4 como mucho (se cayó con 8)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
const raiz = path.resolve(import.meta.dirname, "../.."), sal = path.join(raiz, "out/vida-arbol"), [id, modo = "video", lista = "", extra] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/videos/vida-arbol/entrada.tsx"), publicDir: path.join(sal, "pinturas") });
const inputProps = { mostrarGuias: extra === "guias", quieta: extra === "quieta" }, composition = await selectComposition({ serveUrl, id, inputProps }), dir = path.join(sal, id);
console.log("cuadros:", composition.durationInFrames); mkdirSync(dir, { recursive: true });
if (modo === "video") {
  let va = 0;
  await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 19, x264Preset: "medium", imageFormat: "png", muted: !id.startsWith("reel"), concurrency: +(process.env.PESTANAS ?? 4), frameRange: lista ? lista.split("-").map(Number) : null, onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p > va) { va = p; console.log(p * 10 + "%"); } }, outputLocation: lista ? path.join(dir, `tramo-${lista}.mp4`) : path.join(sal, `${id}.mp4`) });
} else {
  const b = await openBrowser("chrome"), fs = lista.split(",").map(Number);
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < fs.length; i += 4) await renderStill({ serveUrl, composition, inputProps, frame: fs[i], output: path.join(dir, `${extra === "quieta" ? "q" : extra === "guias" ? "g" : "c"}${String(fs[i]).padStart(4, "0")}.png`), puppeteerInstance: b }); }));
  await b.close({ silent: true });
}
