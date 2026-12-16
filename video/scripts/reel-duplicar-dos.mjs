// Los dos reels nuevos de "¿Cuánto tardaría la Argentina en duplicar lo que produce?": franjas (años a escala) y sol (el sol y el aro).
// Uso, desde video/, con el reel primero:
//   node scripts/reel-duplicar-dos.mjs franjas|sol portada (el cuadro 0, en PNG de 1080 x 1920)
//   node scripts/reel-duplicar-dos.mjs franjas|sol cuadros 0 1.5 3 ... [--con-guias] [--nombre hoja] [--salida 0.35] [--columnas 7]
//   node scripts/reel-duplicar-dos.mjs franjas|sol video [--desde 1230 --hasta 1300 --mudo] (del cuadro al cuadro, para reemplazar una escena)
//   node scripts/reel-duplicar-dos.mjs franjas|sol sonido (solo el sonido, para ponérselo a un video ya exportado)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [cual, ...args] = process.argv.slice(2);
if (!["franjas", "sol"].includes(cual)) throw new Error("Falta el reel: franjas o sol");
const opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const nombre = opcion("--nombre", args[0] === "video" ? `pbi-duplicar-${cual}` : `hoja-${cual}`);
const base = "out/pbi-duplicar";
const temporal = resolve(base, `.armado-duplicar-${nombre}`);
const publicDir = `${temporal}/publico`;
for (const d of ["texturas", "sonidos", "fuentes", "duplicar"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true, filter: (o) => !/musica-(?!don-juan)|(satelite|cataratas|messi|aymar|fitito|citroen|mehari|renault4|iglesia|campo|congreso|colectivo|pais-desde)/.test(o) });
const voz = "voz/pbi-duplicar-orden-40s-grave-final.wav";
cpSync(`public/${voz}`, `${publicDir}/${voz}`);
const t0 = Date.now();
const van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = await bundle({ entryPoint: "src/videos/pbi-duplicar/index-dos.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, port: 4100 + (nombre.length % 90), inputProps: { guias: args.includes("--con-guias") }, logLevel: "error", timeoutInMilliseconds: 120000 };
const composition = await selectComposition({ ...comun, id: cual });
console.log("armado", van(), `${composition.durationInFrames} cuadros`);
if (args[0] === "portada") {
  await renderStill({ ...comun, composition, frame: 0, output: `${base}/pbi-duplicar-${cual}-portada.png` });
} else if (args[0] === "cuadros") {
  const fin = args.findIndex((a) => a.startsWith("--"));
  const segundos = args.slice(1, fin < 0 ? undefined : fin).map(Number);
  const dir = `${temporal}/cuadros`;
  mkdirSync(dir, { recursive: true });
  for (const [i, s] of segundos.entries()) await renderStill({ ...comun, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(s * 30)), scale: Number(opcion("--salida", 0.35)), output: `${dir}/${String(i + 1).padStart(3, "0")}.png` });
  const cols = Number(opcion("--columnas", 7));
  // Con Pillow y no con tile de ffmpeg, que empieza la hoja de nuevo cuando un cuadro cambia de formato
  const py = "import sys,glob\nfrom PIL import Image\nd,c,o=sys.argv[1],int(sys.argv[2]),sys.argv[3]\nv=[Image.open(f).convert('RGB') for f in sorted(glob.glob(d+'/*.png'))]\nw,h=v[0].size\ns=Image.new('RGB',(min(c,len(v))*(w+8)-8,-(-len(v)//c)*(h+8)-8),'white')\n[s.paste(m,(i%c*(w+8),i//c*(h+8))) for i,m in enumerate(v)]\ns.save(o)";
  spawnSync("python", ["-I", "-c", py, dir, String(cols), `${base}/${nombre}.png`], { stdio: "inherit" });
} else if (args[0] === "sonido") {
  await renderMedia({ ...comun, composition, codec: "wav", concurrency: 2, outputLocation: `${base}/${nombre}.wav` });
} else {
  let dicho = 0;
  await renderMedia({ ...comun, composition, frameRange: [Number(opcion("--desde", 0)), Number(opcion("--hasta", composition.durationInFrames - 1))], muted: args.includes("--mudo"), codec: "h264", crf: 18, imageFormat: "jpeg", jpegQuality: 96, concurrency: Number(opcion("--paralelo", 2)), outputLocation: `${base}/${nombre}.mp4`, onProgress: ({ progress }) => { if (progress >= dicho + 0.2) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, van()); } } });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
console.log("listo", van());
process.exit(0);
