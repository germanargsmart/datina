// El reel de "¿Cuántos días del año trabajás para el Estado?" (src/videos/impuestos-dias/reel.tsx), en out/impuestos-dias/. Uso, desde video/:
//   node scripts/reel-impuestos.mjs cuadros 0 45 119 ... [--con-guias] [--nombre hoja] [--salida 0.3] [--columnas 8]
//   node scripts/reel-impuestos.mjs video [--desde 0 --hasta 60] [--paralelo 6] [--nombre impuestos-reel]
// El video sale mudo: el sonido se suma al unir los tramos, porque uno por tramo corre la imagen medio cuadro en cada unión.
// Antes, el sonido y los momentos: python scripts/sonido-impuestos.py plataformas autor
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [que, ...args] = process.argv.slice(2), opcion = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
if (!["cuadros", "video"].includes(que)) throw new Error("Falta qué hacer: cuadros o video");
const base = "out/impuestos-dias", nombre = opcion("--nombre", que === "video" ? "impuestos-reel" : "hoja"), temporal = resolve(base, `.armado-${nombre}`), publicDir = `${temporal}/publico`;
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${publicDir}/${d}`, { recursive: true });
mkdirSync(`${publicDir}/sonidos`, { recursive: true });
cpSync(`${base}/.sonido/plataformas-autor.wav`, `${publicDir}/sonidos/impuestos-mezcla.wav`);
const t0 = Date.now(), van = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const serveUrl = await bundle({ entryPoint: "src/videos/impuestos-dias/entrada-reel.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, inputProps: { mostrarGuias: args.includes("--con-guias"), soloImagen: que === "cuadros" }, logLevel: "error", timeoutInMilliseconds: 60000 };
const composition = await selectComposition({ ...comun, id: "ImpuestosDias" }), fin = composition.durationInFrames;
console.log("armado", van(), `${fin} cuadros, ${(fin / 30).toFixed(1)} s`);
if (que === "video") {
  let dicho = 0;
  await renderMedia({ ...comun, composition, frameRange: [Number(opcion("--desde", 0)), Number(opcion("--hasta", fin - 1))], codec: "h264", muted: true, crf: 17, imageFormat: "jpeg", jpegQuality: 96, concurrency: Number(opcion("--paralelo", 6)), outputLocation: `${base}/${nombre}.mp4`, onProgress: ({ progress }) => { if (progress >= dicho + 0.1) { dicho = progress; console.log(`${Math.round(progress * 100)}%`, van()); } } });
} else {
  const corte = args.findIndex((a) => a.startsWith("--")), pedidos = args.slice(0, corte < 0 ? undefined : corte).map(Number), dir = `${temporal}/cuadros`, cola = pedidos.map((f, i) => [f, i]);
  mkdirSync(dir, { recursive: true });
  const uno = async () => { for (let x; (x = cola.shift()); ) await renderStill({ ...comun, composition, frame: Math.min(fin - 1, x[0]), scale: Number(opcion("--salida", 0.3)), output: `${dir}/${String(x[1] + 1).padStart(3, "0")}.png` }); };
  await Promise.all([uno(), uno(), uno(), uno()]);
  const py = "import sys,glob\nfrom PIL import Image,ImageDraw\nd,c,o,n=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4].split(',')\nv=[Image.open(f).convert('RGB') for f in sorted(glob.glob(d+'/*.png'))]\nw,h=v[0].size\ns=Image.new('RGB',(min(c,len(v))*(w+8)-8,-(-len(v)//c)*(h+22)),'white')\nt=ImageDraw.Draw(s)\n[(s.paste(m,(i%c*(w+8),i//c*(h+22)+14)),t.text((i%c*(w+8)+4,i//c*(h+22)+1),n[i],fill='black')) for i,m in enumerate(v)]\ns.save(o)";
  spawnSync("python", ["-I", "-c", py, dir, String(opcion("--columnas", 8)), `${base}/${nombre}.png`, pedidos.join(",")], { stdio: "inherit" });
}
// A veces Chrome tarda en cerrarse: se lo espera cinco segundos y se sigue
await Promise.race([puppeteerInstance.close({ silent: true }), new Promise((listo) => setTimeout(listo, 5000))]);
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
console.log("listo", van());
process.exit(0);
