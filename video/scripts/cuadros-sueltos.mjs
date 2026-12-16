// Saca cuadros sueltos de un video, los que se piden, para mirar un movimiento que la hoja de contacto no toma
// (un cambio de escala, un cruce entre dos escenas). Sin sonido.
// Uso, desde video/: node scripts/cuadros-sueltos.mjs <id> <cuadro> [<cuadro>...] [--apertura=ceros] [--nombre=prueba]
// --apertura pasa esa propiedad al video (los comienzos de prueba de InflacionCeros) y --nombre cambia el de la tira.
// Deja out/inspeccion/sueltos/<id>-<cuadro>.png y, si son varios, out/inspeccion/sueltos/<id>-tira.png con todos juntos.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const [id, ...resto] = process.argv.slice(2);
const opcion = (n) => resto.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const inputProps = opcion("apertura") ? { apertura: opcion("apertura") } : {};
const nombre = opcion("nombre") ?? "tira";
const cuadros = resto.map(Number).filter((c) => Number.isInteger(c));
if (!id || !cuadros.length) throw new Error("Uso: node scripts/cuadros-sueltos.mjs <id> <cuadro> [<cuadro>...]");
const dir = "out/inspeccion/sueltos";
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: `${dir}/.armado` });
const composition = await selectComposition({ serveUrl, id, inputProps });
const archivos = [];
for (const frame of cuadros) {
  const output = `${dir}/${id}-${nombre === "tira" ? "" : `${nombre}-`}${String(frame).padStart(5, "0")}.png`;
  await renderStill({ serveUrl, composition, frame, output, inputProps });
  archivos.push(output);
}
if (archivos.length > 1) {
  const tira = `${dir}/${id}-${nombre}.png`;
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y",
    ...archivos.flatMap((a) => ["-i", a]),
    "-filter_complex", `hstack=${archivos.length},scale=${Math.min(2400, 540 * archivos.length)}:-1`,
    tira,
  ]);
  console.log(tira);
} else console.log(archivos[0]);
