// Los dos ganchos de prueba del reel de homicidios. Uso, desde video/, después de python scripts/golpes-homicidios.py:
//   node scripts/ganchos-homicidios.mjs vidrio|papel cuadros 5 30 80 ... [--con-guias]  -> una hoja de cuadros
//   node scripts/ganchos-homicidios.mjs vidrio|papel video                               -> el mp4
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [cual, que, ...resto] = process.argv.slice(2);
if (!["vidrio", "papel", "fotos", "noche"].includes(cual)) throw new Error("Falta decir cuál: vidrio, papel, fotos o noche");
const base = "out/homicidios/ganchos";
const publicDir = resolve(base, `.publico-${cual}`);
cpSync("public/fuentes", `${publicDir}/fuentes`, { recursive: true });
copyFileSync("public/voz/homicidios-40s-grave-final.wav", `${publicDir}/voz.wav`);
copyFileSync(`${base}/.publico/golpes-${cual}.wav`, `${publicDir}/golpes-${cual}.wav`);
if (cual === "fotos") {
  for (const t of ["gasto.png", "papel.png", "plastico.png"]) cpSync(`public/texturas/${t}`, `${publicDir}/texturas/${t}`);
  for (const f of ["noche-buenos-aires-desde-la-ees", "noche-calle-cuba", "noche-avenida-rivadavia", "noche-avenida-corrientes"]) cpSync(`public/imagenes/${f}.webp`, `${publicDir}/imagenes/${f}.webp`);
}
if (cual === "noche") {
  for (const t of ["gasto.png", "reflector.webp"]) cpSync(`public/texturas/${t}`, `${publicDir}/texturas/${t}`);
  for (const f of ["callao", "corrientes", "cuba"]) cpSync(`public/imagenes/gotica-${f}.webp`, `${publicDir}/imagenes/gotica-${f}.webp`);
}
const serveUrl = await bundle({ entryPoint: "src/videos/homicidios/ganchos/index.tsx", rspack: true, outDir: resolve(base, `.armado-${cual}`), publicDir });
const puppeteerInstance = await openBrowser("chrome");
const inputProps = { cual, guias: process.argv.includes("--con-guias") };
const composition = await selectComposition({ serveUrl, id: "Gancho", inputProps, puppeteerInstance });
const t0 = Date.now();
if (que === "cuadros") {
  const dir = `${base}/cuadros-${cual}`; // carpeta de este programa: se vacía en cada corrida
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const cs = resto.filter((x) => !x.startsWith("--")).map(Number);
  for (const [i, frame] of cs.entries()) await renderStill({ serveUrl, composition, frame, inputProps, puppeteerInstance, scale: 0.4, logLevel: "error", output: `${dir}/${String(i + 1).padStart(3, "0")}.png` });
  const cols = Math.min(7, cs.length);
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/%03d.png`, "-vf", `scale=360:-2,pad=370:650:5:5:white,tile=${cols}x${Math.ceil(cs.length / cols)}`, "-frames:v", "1", "-update", "1", `${base}/hoja-${cual}.png`], { stdio: "inherit" });
} else {
  await renderMedia({ serveUrl, composition, inputProps, puppeteerInstance, codec: "h264", crf: 18, jpegQuality: 92, concurrency: 3, logLevel: "error", outputLocation: `${base}/gancho-${cual}.mp4` });
}
console.log(cual, que, ((Date.now() - t0) / 1000).toFixed(0), "s");
process.exit(0);
