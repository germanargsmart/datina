// Recorta una pieza de música de fondo y la deja pareja a −14 LUFS, como la voz, con entrada y salida suaves.
// Así el nivel de la música en el video (de 0,08 a 0,12 del de la voz, src/estilo/musica-curva.ts) suena igual con
// cualquier pieza. El original no se toca.
//
// Uso, desde video/:  node scripts/preparar-musica.mjs <original> <nombre> [--desde 12.5] [--duracion 45] [--limpiar]
// --limpiar: para grabaciones viejas, saca el retumbe, los agudos de la púa y parte del ruido de fondo.
// --limpiar-fuerte: además saca los chasquidos y sigue el ruido mientras suena (en "Don Juan", de 2288 chasquidos
// detectados a 355 y el siseo entre notas unos 19 dB más bajo), con algo menos de agudos.
// --ganancia 5.44: sube o baja todo esos decibeles en lugar de medir el tramo. Para alargar un recorte que ya se usa sin
// cambiar cómo suena lo que ya estaba: con la ganancia del recorte anterior, su comienzo queda igual muestra por muestra
// (así se alargó "Tango de Manzana" el 14 de diciembre de 2026, de 44 segundos a la grabación entera).
// Escribe public/sonidos/musica-<nombre>.wav (48 kHz, un canal, como la voz). Después, anotarla en src/estilo/musicas.ts y
// en public/sonidos/ORIGEN.md.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const [original, nombre] = args;
if (!original || !nombre || !existsSync(original))
  throw new Error("Uso: node scripts/preparar-musica.mjs <original> <nombre> [--desde 0] [--duracion 45]");
const opcion = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d);
const desde = opcion("--desde", 0);
const duracion = opcion("--duracion", 45);
const salida = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sonidos", `musica-${nombre}.wav`);

const ffmpeg = (a) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...a], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(r.stderr.slice(-2000));
  return r.stderr;
};
const recorte = ["-ss", String(desde), "-t", String(duracion), "-i", original];
const limpieza = args.includes("--limpiar-fuerte")
  ? "highpass=f=100,adeclick,lowpass=f=5000,afftdn=nr=20:nf=-30:tn=1,"
  : args.includes("--limpiar")
    ? "highpass=f=90,lowpass=f=6500,afftdn=nf=-28,"
    : "";
const fundidos = `aformat=channel_layouts=mono,${limpieza}afade=t=in:d=1,afade=t=out:st=${Math.max(0, duracion - 2)}:d=2`;

// Medir el tramo recortado y llevarlo a −14 LUFS subiendo o bajando todo lo mismo, con un limitador en −2 dB
const medido = ffmpeg([...recorte, "-af", `${fundidos},loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json`, "-f", "null", "-"]);
const m = JSON.parse(medido.slice(medido.lastIndexOf("{"), medido.lastIndexOf("}") + 1));
const ganancia = args.includes("--ganancia") ? opcion("--ganancia", 0) : -14 - Number(m.input_i);
ffmpeg([
  "-y", ...recorte,
  "-af", `${fundidos},volume=${ganancia.toFixed(2)}dB,alimiter=limit=${Math.pow(10, -2 / 20).toFixed(4)}:level=false`,
  "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", salida,
]);
const control = ffmpeg(["-i", salida, "-af", "ebur128", "-f", "null", "-"]);
const I = /I:\s+(-?[\d.]+) LUFS/.exec(control.slice(control.lastIndexOf("Summary:")))[1];
const dur = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", salida], { encoding: "utf8" }).trim();
console.log(`${salida}: ${Number(dur).toFixed(1)} s, ${I} LUFS (antes ${m.input_i})`);
