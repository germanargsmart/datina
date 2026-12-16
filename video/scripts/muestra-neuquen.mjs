// La muestra animada del reel de Neuquén. Uso, desde video/:
//   node scripts/muestra-neuquen.mjs cuadros 0 2.5 5.8 ... [--con-guias] [--nombre hoja]  -> una hoja con esos segundos
//   node scripts/muestra-neuquen.mjs video [desde hasta] [--nombre muestra]               -> el mp4 (en segundos)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const [que] = args;
const segundos = args.slice(1, args.findIndex((a, i) => i && a.startsWith("--")) + 1 || undefined).filter((a) => !a.startsWith("--")).map(Number);
const escala = Number(opcion("--escala", 1)); // la del dibujo en 3D: las letras van siempre enteras
const base = "out/neuquen/muestra";
const corrida = opcion("--nombre", que === "video" ? "muestra" : "hoja"); // cada corrida arma en su carpeta: así pueden ir dos a la vez
const publicDir = resolve(base, `.publico-${corrida}`);
cpSync("public/fuentes", `${publicDir}/fuentes`, { recursive: true });
copyFileSync("public/voz/neuquen-40s-grave-final.wav", `${publicDir}/voz.wav`);
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: "src/videos/neuquen/muestra/index.tsx", rspack: true, outDir: resolve(base, `.armado-${corrida}`), publicDir });
const chromiumOptions = { gl: "angle" };
const puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
const inputProps = { escala, muestras: Number(opcion("--muestras", 1)), guias: args.includes("--con-guias") };
const port = 3400 + ([...corrida].reduce((n, c) => n + c.charCodeAt(0), 0) % 500); // puerto propio: el 3000 lo usan los demás videos
const comun = { port, serveUrl, inputProps, puppeteerInstance, chromiumOptions, logLevel: "error", timeoutInMilliseconds: 120000 };
const composition = await selectComposition({ ...comun, id: "Muestra" });
console.log("armado", ((Date.now() - t0) / 1000).toFixed(0), "s");
if (que === "cuadros") {
  const nombre = opcion("--nombre", "hoja");
  const dir = `${base}/cuadros-${nombre}`; // carpeta de este programa: se vacía en cada corrida
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [i, s] of segundos.entries()) {
    const t = Date.now();
    await renderStill({ ...comun, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), scale: Number(opcion("--salida", 0.4)), output: `${dir}/${String(i + 1).padStart(3, "0")}.png` });
    console.log(s, "s:", ((Date.now() - t) / 1000).toFixed(1), "s");
  }
  const cols = Math.min(6, segundos.length);
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/%03d.png`, "-vf", `scale=360:-2,pad=370:650:5:5:white,tile=${cols}x${Math.ceil(segundos.length / cols)}`, "-frames:v", "1", "-update", "1", `${base}/${nombre}.png`], { stdio: "inherit" });
} else {
  const [desde = 0, hasta = composition.durationInFrames / composition.fps] = segundos;
  let dicho = 0;
  await renderMedia({ ...comun, composition, codec: "h264", crf: Number(opcion("--crf", 25)), jpegQuality: 94, concurrency: Number(opcion("--paralelo", 1)), outputLocation: `${base}/${opcion("--nombre", "muestra")}.mp4`,
    frameRange: [Math.round(desde * composition.fps), Math.min(composition.durationInFrames, Math.round(hasta * composition.fps)) - 1],
    onProgress: ({ progress }) => { if (progress >= dicho + 0.1) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, ((Date.now() - t0) / 1000).toFixed(0), "s"); } } });
}
console.log(que, ((Date.now() - t0) / 1000).toFixed(0), "s");
process.exit(0);
