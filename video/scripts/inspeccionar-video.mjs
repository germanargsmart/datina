// Hoja de contacto de un video para revisarlo antes de exportarlo entero (motor v2, prompt C).
//
// Uso, desde video/:  npm run inspeccionar -- <id> [--con-guias] [--concurrency=2]
//   o                 node scripts/inspeccionar-video.mjs Natalidad40 --con-guias
//
// Saca los cuadros que más dicen y los pone en una sola imagen de 4 columnas, cada uno con su número de cuadro,
// su tiempo y por qué se eligió:
// - el cuadro 15 (lo primero que ve alguien que pasa de largo),
// - el medio de cada escena,
// - 36 y 3 cuadros antes de cada corte: 36 cuadros son 1,2 s, lo mínimo para leer un rótulo. Si algo que se ve
//   a 3 cuadros del corte todavía no está escrito a 36, se corta antes de poder leerlo,
// - el medio del cierre y, como el final también corta, 36 cuadros antes del final y el último.
// Los momentos salen de props.marcas, que el video calcula solo (calculateMetadata en Root.tsx). Un video sin
// marcas da 12 cuadros parejos.
//
// --con-guias dibuja encima las zonas que tapan las redes (src/estilo/zonas.tsx) y deja la hoja aparte, con
// "-guias" en el nombre: las dos se pueden mirar juntas.
//
// Escribe en out/inspeccion/ (fuera de git): <id>/ con los cuadros, <id>-trabajo/ con las piezas de la hoja y
// <id>-contacto.png, la hoja.
//
// Detalles probados el 12/12/2026:
// - Arma el proyecto una sola vez con @remotion/bundler (con Rspack, como remotion.config.ts, que la API no lee)
//   y la exportación de Remotion usa ese armado.
// - Exporta sin sonido (--muted): en Remotion 4.0.549, cuadros sueltos con sonido fallan.
// - ffmpeg no abre una secuencia con saltos (0015, 0300): las piezas se numeran 001, 002...
// - Los rótulos van con textfile= y no con text=, porque las comas y los dos puntos rompen el filtro, y la letra
//   con una ruta relativa: una ruta de Windows con letra de unidad en fontfile falla.
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Todo con rutas relativas a video/, para que la carpeta con tilde no llegue a ffmpeg
process.chdir(fileURLToPath(new URL("..", import.meta.url)));

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const conGuias = args.includes("--con-guias");
const concurrencia = (args.find((a) => a.startsWith("--concurrency=")) ?? "--concurrency=2").split("=")[1];
if (!id) throw new Error("Uso: node scripts/inspeccionar-video.mjs <id> [--con-guias] [--concurrency=2]");

const CARPETA = "out/inspeccion";
const nombre = conGuias ? `${id}-guias` : id;
const cuadrosDir = `${CARPETA}/${nombre}`;
const trabajoDir = `${CARPETA}/${nombre}-trabajo`;
const hoja = `${CARPETA}/${nombre}-contacto.png`;
const FUENTE = "../scripts/fuentes/RobotoFlex.ttf";
const PAPEL = "0xf9f7e7";
const TINTA = "0x1d1d1b";
const ANCHO = 360; // de cada cuadro en la hoja

const correr = (programa, argumentos, opciones = {}) => {
  const r = spawnSync(programa, argumentos, { encoding: "utf8", maxBuffer: 1 << 26, ...opciones });
  if (r.status !== 0) {
    process.stderr.write(r.stderr ?? "");
    throw new Error(`${programa} terminó con ${r.status}`);
  }
  return r;
};

// 1. Armar el proyecto y leer la composición con sus marcas
const inputProps = conGuias ? { mostrarGuias: true } : {};
console.log("Armando el proyecto...");
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: `${CARPETA}/.armado` });
// En la nube el navegador que baja Remotion no confía en el certificado del proxy (no llegan las letras de Google): con
// CHROME=$PWD/scripts/chrome-nube.sh usa ese otro
// (22 de diciembre de 2026), que pasa por el proxy con su certificado
const navegador = process.env.CHROME || null;
const comp = await selectComposition({ serveUrl, id, inputProps, browserExecutable: navegador });
const { durationInFrames: dur, fps } = comp;
const marcas = comp.props?.marcas;

// 2. Elegir los cuadros
const pedidos = new Map(); // cuadro -> por qué
const pedir = (cuadro, porque) => {
  const c = Math.min(dur - 1, Math.max(0, Math.round(cuadro)));
  pedidos.set(c, pedidos.has(c) ? `${pedidos.get(c)} / ${porque}` : porque);
};
if (marcas) {
  const { escenas, cierre } = marcas;
  const cortes = [...escenas.slice(1), cierre];
  pedir(15, "comienzo");
  escenas.forEach((e, i) => pedir((e + cortes[i]) / 2, `escena ${i + 1}, medio`));
  cortes.forEach((c, i) => {
    const sigue = i < escenas.length - 1 ? `escena ${i + 2}` : "cierre";
    pedir(c - 36, `1,2 s antes de ${sigue}`);
    pedir(c - 3, `justo antes de ${sigue}`);
  });
  pedir((cierre + dur) / 2, "cierre, medio");
  // el final también corta: lo que entra tarde en el cierre (los créditos) tiene que leerse 1,2 s
  pedir(dur - 36, "1,2 s antes del final");
  pedir(dur - 1, "último cuadro");
} else {
  for (let k = 0; k < 12; k++) pedir((k * (dur - 1)) / 11, "sin marcas: parejo");
}
const cuadros = [...pedidos.keys()].sort((a, b) => a - b);
const tiempo = (c) => `${(c / fps).toFixed(1).replace(".", ",")} s`;

// 3. Exportarlos con un solo comando, sobre el armado de recién
rmSync(cuadrosDir, { recursive: true, force: true });
rmSync(trabajoDir, { recursive: true, force: true });
mkdirSync(trabajoDir, { recursive: true });
const remotion = [
  "node_modules/@remotion/cli/remotion-cli.js",
  "render",
  serveUrl,
  id,
  cuadrosDir,
  `--frames=${cuadros.join(",")}`,
  "--sequence",
  "--image-format=png",
  "--muted",
  "--timeout=120000",
  `--concurrency=${concurrencia}`,
];
if (navegador) remotion.push(`--browser-executable=${navegador}`);
if (conGuias) {
  writeFileSync(`${trabajoDir}/props.json`, JSON.stringify(inputProps));
  remotion.push(`--props=${trabajoDir}/props.json`);
}
console.log(`Exportando ${cuadros.length} cuadros de ${id}${conGuias ? " con las guías" : ""}...`);
correr(process.execPath, remotion, { stdio: ["ignore", "ignore", "pipe"] });

// Los archivos se buscan por el cuadro pedido y no por lo que haya en la carpeta: el número sale con ceros
// según la cantidad de cuadros del video
const archivos = new Map();
for (const a of readdirSync(cuadrosDir)) {
  const m = a.match(/^element-(\d+)\.png$/);
  if (m) archivos.set(Number(m[1]), a);
}

// 4. Una pieza por cuadro, con su rótulo debajo, y la hoja
copyFileSync(FUENTE, `${trabajoDir}/RobotoFlex.ttf`);
const piezas = cuadros.map((c, i) => {
  const archivo = archivos.get(c);
  if (!archivo) throw new Error(`Remotion no dejó el cuadro ${c} en ${cuadrosDir}`);
  const n = String(i + 1).padStart(3, "0");
  writeFileSync(`${trabajoDir}/${n}.txt`, `cuadro ${c} · ${tiempo(c)}\n${pedidos.get(c)}`);
  const filtro = [
    `scale=${ANCHO}:-2`,
    `pad=iw:ih+64:0:0:color=${PAPEL}`,
    `drawtext=fontfile=RobotoFlex.ttf:textfile=${n}.txt:x=10:y=h-56:fontsize=19:line_spacing=6:fontcolor=${TINTA}`,
  ].join(",");
  correr("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-i", `../${nombre}/${archivo}`, "-vf", filtro, `${n}.png`], { cwd: trabajoDir });
  return { c, porque: pedidos.get(c) };
});
const filas = Math.ceil(piezas.length / 4);
correr(
  "ffmpeg",
  ["-hide_banner", "-v", "error", "-y", "-framerate", "1", "-i", "%03d.png", "-vf", `tile=4x${filas}:padding=8:margin=8:color=${PAPEL}`, "-frames:v", "1", `../${nombre}-contacto.png`],
  { cwd: trabajoDir },
);
if (!existsSync(hoja)) throw new Error(`ffmpeg no escribió ${hoja}`);

for (const p of piezas) console.log(`  ${String(p.c).padStart(5)}  ${tiempo(p.c).padStart(7)}  ${p.porque}`);
console.log(`${dur} cuadros a ${fps} por segundo${marcas ? "" : ", sin marcas"}.`);
console.log(`Hoja: video/${hoja}`);
