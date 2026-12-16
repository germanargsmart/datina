// Los dos reels sobre separaciones. El de los hijos, sin voz todavía. Uso, desde video/ (<cual>: separados o hijos):
//   node scripts/reel-divorcio.mjs <cual> cuadros 0 1.5 3 ... [--con-guias] [--nombre hoja] [--salida 0.35]
//   node scripts/reel-divorcio.mjs <cual> video
//   node scripts/reel-divorcio.mjs <cual> sonido
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [cual, ...args] = process.argv.slice(2);
if (!["separados", "hijos"].includes(cual)) throw new Error("Falta decir cuál: separados o hijos");
const opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const nombre = opcion("--nombre", args[0] === "video" ? `${cual}-reel` : `hoja-${cual}`);
const base = "out/divorcio/reel";
const temporal = resolve(base, `.armado-${nombre}`);
const publicDir = `${temporal}/publico`;
for (const d of ["imagenes", "texturas", "sonidos", "fuentes"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true, filter: (o) => !/musica-(?!tango-de-manzana)|(satelite|cataratas|messi|aymar)/.test(o) });
cpSync("public/comercio-fotos/divorcio", `${publicDir}/comercio-fotos/divorcio`, { recursive: true, filter: (o) => !/originales/.test(o) });
if (cual === "separados") cpSync("public/voz/divorcio-40s-grave-final.wav", `${publicDir}/voz/divorcio-40s-grave-final.wav`);
const t0 = Date.now();
const van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = await bundle({ entryPoint: `src/videos/divorcio/entrada-${cual}.tsx`, rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, port: cual === "hijos" ? 3961 : 3962, inputProps: { guias: args.includes("--con-guias") }, logLevel: "error", timeoutInMilliseconds: 120000 };
const composition = await selectComposition({ ...comun, id: "Reel" });
console.log("armado", van());
if (args[0] === "cuadros") {
  const fin = args.findIndex((a) => a.startsWith("--"));
  const segundos = args.slice(1, fin < 0 ? undefined : fin).map(Number);
  const dir = `${temporal}/cuadros`;
  mkdirSync(dir, { recursive: true });
  for (const [i, s] of segundos.entries()) await renderStill({ ...comun, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(s * 30)), scale: Number(opcion("--salida", 0.35)), output: `${dir}/${String(i + 1).padStart(3, "0")}.png` });
  const cols = Number(opcion("--columnas", 7));
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/%03d.png`, "-vf", `tile=${Math.min(cols, segundos.length)}x${Math.ceil(segundos.length / cols)}:padding=8:color=white`, "-frames:v", "1", "-update", "1", `${base}/${nombre}.png`], { stdio: "inherit" });
} else if (args[0] === "sonido") {
  await renderMedia({ ...comun, composition, codec: "wav", concurrency: 2, outputLocation: `${base}/${nombre}.wav` });
} else {
  let dicho = 0;
  await renderMedia({ ...comun, composition, frameRange: [Number(opcion("--desde", 0)), composition.durationInFrames - 1], muted: args.includes("--mudo"), codec: "h264", crf: 18, imageFormat: "jpeg", jpegQuality: 96, concurrency: Number(opcion("--paralelo", 2)), outputLocation: `${base}/${nombre}.mp4`, onProgress: ({ progress }) => { if (progress >= dicho + 0.2) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, van()); } } });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
console.log("listo", van());
process.exit(0);
