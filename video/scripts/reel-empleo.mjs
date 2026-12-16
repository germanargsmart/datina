// El reel del empleo en blanco (src/videos/empleo-en-blanco/Reel.tsx), en out/empleo-en-blanco/. Con --corto, el del guion corto
// (src/videos/empleo-corto/), en out/empleo-corto/. Uso, desde video/:
//   node scripts/reel-empleo.mjs revisar [--con-guias] [--nombre hoja]   el cuadro 0, el medio de cada escena y 36 y 3 cuadros antes de cada corte
//   node scripts/reel-empleo.mjs cuadros 0 45 119 ... [--nombre hoja] [--salida 0.35] [--columnas 8]   esos cuadros (en cuadros, no en segundos)
//   node scripts/reel-empleo.mjs video [--desde 922 --hasta 988 --mudo] [--paralelo 3] [--nombre empleo-reel]
//   node scripts/reel-empleo.mjs sonido [--sin-musica | --musica spellbound] [--nombre empleo-sonido]   solo el sonido (WAV), para cambiarlo sin dibujar todo de nuevo
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [que, ...args] = process.argv.slice(2);
if (!["revisar", "cuadros", "video", "sonido"].includes(que)) throw new Error("Falta qué hacer: revisar, cuadros o video");
const opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const corto = args.includes("--corto"), carpeta = corto ? "empleo-corto" : "empleo-en-blanco", voz = corto ? "empleo-en-blanco-corto" : "empleo-en-blanco"; // --corto: el guion de 52 s (27/12/2026)
const base = `out/${carpeta}`, nombre = opcion("--nombre", que === "video" ? "empleo-reel" : que), temporal = resolve(base, `.armado-${nombre}`), publicDir = `${temporal}/publico`;
for (const d of ["texturas", "sonidos", "fuentes"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true, filter: (o) => !/musica-(?!tempting-secrets|spellbound)/.test(o) });
for (const a of ["imagenes/ruta-victoria-entre-rios.jpg", `voz/${voz}-40s-grave-final.wav`]) cpSync(`public/${a}`, `${publicDir}/${a}`);
const t0 = Date.now(), van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = await bundle({ entryPoint: `src/videos/${carpeta}/entrada-reel.tsx`, rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, inputProps: { mostrarGuias: args.includes("--con-guias"), soloSonido: que === "sonido", ...(args.includes("--sin-musica") ? { musica: null } : args.includes("--musica") ? { musica: opcion("--musica") } : {}) }, logLevel: "error", timeoutInMilliseconds: 120000 };
const composition = await selectComposition({ ...comun, id: corto ? "EmpleoCorto" : "EmpleoReel" });
const fin = composition.durationInFrames;
console.log("armado", van(), `${fin} cuadros, ${(fin / 30).toFixed(1)} s`);
if (que === "video") {
  let dicho = 0;
  await renderMedia({ ...comun, composition, frameRange: [Number(opcion("--desde", 0)), Number(opcion("--hasta", fin - 1))], muted: args.includes("--mudo"), codec: "h264", crf: 18, imageFormat: "jpeg", jpegQuality: 96, concurrency: Number(opcion("--paralelo", 3)), outputLocation: `${base}/${nombre}.mp4`, onProgress: ({ progress }) => { if (progress >= dicho + 0.1) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, van()); } } });
} else if (que === "sonido") {
  await renderMedia({ ...comun, composition, codec: "wav", outputLocation: `${base}/${nombre}.wav` });
} else {
  const { escenas, cierre } = composition.props.marcas, cortes = [...escenas, cierre];
  const pedidos = que === "cuadros" ? args.slice(0, args.findIndex((a) => a.startsWith("--")) < 0 ? undefined : args.findIndex((a) => a.startsWith("--"))).map(Number)
    : [0, ...cortes.slice(1).flatMap((c, i) => [Math.round((cortes[i] + c) / 2), c - 36, c - 3]), cierre + 20, cierre + 60, fin - 36, fin - 1];
  const dir = `${temporal}/cuadros`, cola = pedidos.map((f, i) => [f, i]);
  mkdirSync(dir, { recursive: true });
  const uno = async () => { for (let x; (x = cola.shift()); ) await renderStill({ ...comun, composition, frame: Math.min(fin - 1, x[0]), scale: Number(opcion("--salida", 0.3)), output: `${dir}/${String(x[1] + 1).padStart(3, "0")}.png` }); };
  await Promise.all([uno(), uno(), uno()]);
  // Con Pillow y no con tile de ffmpeg, que empieza la hoja de nuevo cuando un cuadro cambia de formato
  const py = "import sys,glob\nfrom PIL import Image,ImageDraw\nd,c,o,n=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4].split(',')\nv=[Image.open(f).convert('RGB') for f in sorted(glob.glob(d+'/*.png'))]\nw,h=v[0].size\ns=Image.new('RGB',(min(c,len(v))*(w+8)-8,-(-len(v)//c)*(h+22)),'white')\nt=ImageDraw.Draw(s)\n[(s.paste(m,(i%c*(w+8),i//c*(h+22)+14)),t.text((i%c*(w+8)+4,i//c*(h+22)+1),n[i],fill='black')) for i,m in enumerate(v)]\ns.save(o)";
  spawnSync("python", ["-I", "-c", py, dir, String(opcion("--columnas", 8)), `${base}/${nombre}.png`, pedidos.join(",")], { stdio: "inherit" });
}
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
console.log("listo", van());
process.exit(0);
