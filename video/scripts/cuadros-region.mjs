// Cuadros sueltos del reel de la región en una sola hoja, para mirar el movimiento mientras se arma.
// Uso, desde video/: node scripts/cuadros-region.mjs 0 60 116 ... [--sin-armar] [--grande]   -> out/pbi-reels/muestras/hoja.png
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const cuadros = process.argv.slice(2).filter((a) => !a.startsWith("--")).map(Number);
const outDir = resolve("out/pbi-reels/muestras/.armado-region");
const dir = "out/pbi-reels/muestras/cuadros"; // carpeta de este programa: se vacía en cada corrida
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
// Una carpeta pública liviana, solo con las letras: la de verdad pesa 500 MB y copiarla es lo que más tarda
const publicDir = resolve("out/pbi-reels/muestras/.publico");
cpSync("public/fuentes", `${publicDir}/fuentes`, { recursive: true });
const t0 = Date.now();
const van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = process.argv.includes("--sin-armar") ? outDir : await bundle({ entryPoint: "src/videos/pbi-reels/muestras/index.tsx", rspack: true, outDir, publicDir });
console.log("armado", van());
const puppeteerInstance = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: "Region", inputProps: {}, puppeteerInstance });
console.log("composición", van(), composition.durationInFrames, "cuadros de video");
const cola = cuadros.map((c, i) => [c, i]);
await Promise.all(
  [0, 1].map(async () => {
    while (cola.length) {
      const [frame, i] = cola.shift();
      const t1 = Date.now();
      await renderStill({ serveUrl, composition, frame, inputProps: {}, puppeteerInstance, scale: process.argv.includes("--grande") ? 1 : 0.5, logLevel: "error", output: `${dir}/${String(i + 1).padStart(3, "0")}.png` });
      console.log(frame, ((Date.now() - t1) / 1000).toFixed(1), "s");
    }
  }),
);
const cols = Math.min(6, cuadros.length);
spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/%03d.png`, "-vf", `scale=360:-1,pad=370:650:5:5:white,tile=${cols}x${Math.ceil(cuadros.length / cols)}`, "-update", "1", "-frames:v", "1", "out/pbi-reels/muestras/hoja.png"], { stdio: "inherit" });
console.log("listo", van());
process.exit(0); // cerrar el navegador a mano se colgaba con la computadora ocupada: al salir, se cierra solo
