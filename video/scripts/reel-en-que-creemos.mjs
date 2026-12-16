// El reel "¿En qué creemos los argentinos?". Uso, desde video/:
//   node scripts/reel-en-que-creemos.mjs cuadros 0 1.5 3 ... [--con-guias] [--nombre hoja] [--salida 0.35]
//   node scripts/reel-en-que-creemos.mjs video [--desde 1230 --mudo] (--desde: el cuadro donde empieza)
//   node scripts/reel-en-que-creemos.mjs video --mudo --cada 15 --escala 0.4 --nombre revision (rápido, para mirar todas las escenas)
//   node scripts/reel-en-que-creemos.mjs sonido (solo el sonido, para ponérselo a un video ya exportado)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const nombre = opcion("--nombre", args[0] === "video" ? "en-que-creemos" : "hoja");
const base = "out/en-que-creemos";
const temporal = resolve(base, `.armado-${nombre}`);
const publicDir = `${temporal}/publico`;
for (const d of ["imagenes", "texturas", "sonidos", "fuentes"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true, filter: (o) => !/musica-(?!tango-de-manzana)|(satelite|cataratas|messi|aymar)/.test(o) });
cpSync("public/voz/en-que-creemos-40s-grave-final.wav", `${publicDir}/voz/en-que-creemos-40s-grave-final.wav`);
cpSync("public/comercio-fotos/rompecabezas", `${publicDir}/comercio-fotos/rompecabezas`, { recursive: true });
cpSync("public/comercio-fotos/francisco-recorte.png", `${publicDir}/comercio-fotos/francisco-recorte.png`);
const t0 = Date.now();
const van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = await bundle({ entryPoint: "src/videos/en-que-creemos/index.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, port: 3900 + (nombre.length % 90), inputProps: { mostrarGuias: args.includes("--con-guias") }, logLevel: "error", timeoutInMilliseconds: 120000 };
const composition = await selectComposition({ ...comun, id: "ReelCreemos" });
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
  await renderMedia({ ...comun, composition, frameRange: [Number(opcion("--desde", 0)), composition.durationInFrames - 1], muted: args.includes("--mudo"), codec: "h264", crf: 18, everyNthFrame: Number(opcion("--cada", 1)), scale: Number(opcion("--escala", 1)), imageFormat: "jpeg", jpegQuality: 96, concurrency: Number(opcion("--paralelo", 2)), outputLocation: `${base}/${nombre}.mp4`, onProgress: ({ progress }) => { if (progress >= dicho + 0.2) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, van()); } } });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
console.log("listo", van());
process.exit(0);
