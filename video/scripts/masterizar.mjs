// Deja el sonido de un video exportado a −14 LUFS con el pico real en −1,5 dB, lo que piden Instagram, TikTok y
// YouTube. La voz ya sale a −14 LUFS de editar-voz.mjs, pero el video le suma efectos, el Himno y la música: hay
// que medir la mezcla entera. El video no se vuelve a comprimir (-c:v copy).
//
// Uso, desde video/:  node scripts/masterizar.mjs out/natalidad-40s.mp4
// Escribe out/natalidad-40s-master.mp4 al lado del original, que no se toca.
//
// Dos pasadas: la primera mide la mezcla con loudnorm y la segunda sube o baja todo el sonido lo mismo hasta
// −14 LUFS, sin cambiar el equilibrio entre voz, efectos y música. Un limitador recorta solo los picos que pasarían
// de −2,5 dB (un decibel de margen para el pico real de −1,5: con medio, el 13/12/2026 el video del petróleo, con los
// efectos más altos, quedó en −1,2 al comprimirse el sonido). No se usa la segunda pasada de loudnorm con
// linear=true: en las pruebas del 11/12/2026 pasó solo a su modo dinámico, que comprime toda la mezcla, aun con
// margen de sobra (un tono a −41,8 LUFS con el pico en −37,4 dB).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const OBJETIVO = { I: -14, TP: -1.5, LRA: 11 };
const entrada = process.argv[2];
if (!entrada || !existsSync(entrada)) throw new Error("Uso: node scripts/masterizar.mjs <video.mp4>");
const salida = entrada.replace(/(\.[^.]+)$/, "-master$1");
const pistas = execFileSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", entrada], { encoding: "utf8" });
if (!pistas.trim()) throw new Error(`${entrada} no tiene sonido: no hay nada que masterizar`);

// ffmpeg escribe las medidas de loudnorm y ebur128 en la salida de errores
const ffmpeg = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(r.stderr.slice(-2000));
  return r.stderr;
};
const jsonDe = (texto) => JSON.parse(texto.slice(texto.lastIndexOf("{"), texto.lastIndexOf("}") + 1));
const filtro = `loudnorm=I=${OBJETIVO.I}:TP=${OBJETIVO.TP}:LRA=${OBJETIVO.LRA}`;

// 1. Medir
const m = jsonDe(ffmpeg(["-i", entrada, "-vn", "-af", `${filtro}:print_format=json`, "-f", "null", "-"]));

// 2. Corregir con lo medido
const ganancia = OBJETIVO.I - Number(m.input_i);
const recorta = Number(m.input_tp) + ganancia > -2.5;
ffmpeg([
  "-y", "-i", entrada,
  "-af", `volume=${ganancia.toFixed(2)}dB,alimiter=limit=${Math.pow(10, -2.5 / 20).toFixed(4)}:attack=1:release=50:level=false`,
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", salida,
]);
const tipo = `ganancia de ${ganancia.toFixed(1)} dB${recorta ? ", con picos recortados por el limitador" : ", sin picos que recortar"}`;

// 3. Comprobar sobre el archivo escrito
const control = ffmpeg(["-i", salida, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]);
const resumen = control.slice(control.lastIndexOf("Summary:"));
const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(resumen)[1]);
const pico = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(resumen)[1]);
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }));

console.log(`Antes: ${m.input_i} LUFS, pico ${m.input_tp} dB. Después: ${I} LUFS, pico ${pico} dB (${tipo}).`);
console.log(salida);
const problemas = [];
if (Math.abs(I - OBJETIVO.I) > 0.5) problemas.push(`el volumen quedó en ${I} LUFS y tendría que ser ${OBJETIVO.I}`);
if (pico > OBJETIVO.TP) problemas.push(`el pico quedó en ${pico} dB, más de ${OBJETIVO.TP}`);
if (Math.abs(dur(salida) - dur(entrada)) > 0.05) problemas.push(`la duración cambió de ${dur(entrada)} a ${dur(salida)} s`);
if (problemas.length) {
  console.error(problemas.join("\n"));
  process.exit(1);
}
