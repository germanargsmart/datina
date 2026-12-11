// Acorta las pausas largas de una grabación sin tocar las palabras, y reubica el momento de cada palabra en la
// versión acortada. El original no se toca.
//
// Uso, desde video/:  node scripts/editar-voz.mjs natalidad-40s [--pausa 500] [--minima 450]
// Lee:     public/voz/<nombre>.m4a o .wav (la grabación) y src/datos/<nombre>-palabras.json (transcribir-voz.mjs)
// Escribe: public/voz/<nombre>-editada.wav (48 kHz, un canal) y src/datos/<nombre>-palabras-editadas.json
//
// Una pausa se acorta solo donde coinciden las dos señales: el volumen de la grabación (ventanas de 20 ms) está
// cerca del ruido de fondo durante más de --minima ms, y ninguna palabra de Whisper empieza en ese tramo. Cada
// pausa queda en --pausa ms, mitad del lado de la palabra anterior y mitad del de la siguiente, con fundidos de
// 15 ms en cada unión para que no haya chasquidos.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const nombre = args[0];
if (!nombre) throw new Error("Uso: node scripts/editar-voz.mjs <nombre> [--pausa 500] [--minima 450]");
const opcion = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d);
const PAUSA = opcion("--pausa", 500);
const MINIMA = opcion("--minima", 450);
const VENTANA = 20; // ms
const TASA = 48000;
const BORDE_INICIO = 250; // silencio que se deja antes de la primera palabra
const BORDE_FIN = 300; // y después de la última

// la grabación del autor viene en m4a, las voces sintéticas en wav
const entrada = ["m4a", "wav"].map((x) => join(video, "public", "voz", `${nombre}.${x}`)).find((r) => existsSync(r));
if (!entrada) throw new Error(`No está public/voz/${nombre}.m4a ni .wav`);
const palabras = JSON.parse(readFileSync(join(video, "src", "datos", `${nombre}-palabras.json`), "utf8"));

// 1. La grabación como muestras de 32 bits, un canal (el último cuadro dañado del m4a solo da un aviso)
const crudo = execFileSync(
  "ffmpeg",
  ["-v", "quiet", "-i", entrada, "-ac", "1", "-ar", String(TASA), "-f", "f32le", "-"],
  { maxBuffer: 1 << 28 },
);
const muestras = new Float32Array(crudo.buffer, crudo.byteOffset, crudo.byteLength / 4);
const duracionMs = (muestras.length / TASA) * 1000;

// 2. Volumen de cada ventana de 20 ms, en dB
const porVentana = (TASA * VENTANA) / 1000;
const db = [];
for (let i = 0; i + porVentana <= muestras.length; i += porVentana) {
  let s = 0;
  for (let j = i; j < i + porVentana; j++) s += muestras[j] * muestras[j];
  db.push(10 * Math.log10(s / porVentana + 1e-12));
}
const ordenados = [...db].sort((a, b) => a - b);
const fondo = ordenados[Math.floor(ordenados.length * 0.1)];
const voz = ordenados[Math.floor(ordenados.length * 0.6)];
const umbral = Math.min(fondo + 10, voz - 15);

// 3. Tramos quietos largos, sin ninguna palabra que empiece adentro
const quietos = [];
let desde = null;
db.forEach((v, i) => {
  if (v < umbral && desde === null) desde = i;
  if ((v >= umbral || i === db.length - 1) && desde !== null) {
    const a = desde * VENTANA;
    const b = i * VENTANA;
    if (b - a >= MINIMA) quietos.push([a, b]);
    desde = null;
  }
});
// Tramos con voz: ventanas sobre el umbral, unidas si las separan 120 ms o menos, de al menos 60 ms.
const islas = [];
let abierta = null;
db.forEach((v, i) => {
  if (v >= umbral && abierta === null) abierta = i * VENTANA;
  if ((v < umbral || i === db.length - 1) && abierta !== null) {
    const b = i * VENTANA;
    if (islas.length && abierta - islas[islas.length - 1][1] <= 120) islas[islas.length - 1][1] = b;
    else islas.push([abierta, b]);
    abierta = null;
  }
});
const voces = islas.filter(([a, b]) => b - a >= 60);

// El comienzo que da Whisper sirve en medio de una frase, pero la palabra que sigue a un silencio la adelanta:
// puso "¿Cuántos" a los 0,02 s con la voz recién a los 1,92 s, y "Contando" a los 15,30 s, justo al final de la
// frase anterior, con silencio hasta los 16,38 s. (La otra marca, timestampMs, llega entre 0,3 y 0,5 s tarde.)
// Si una palabra empieza en silencio o en los últimos 60 ms de un tramo con voz, se corre al comienzo del tramo
// siguiente. Ninguna palabra queda antes que la anterior.
let previo = 0;
for (const p of palabras) {
  let t = p.startMs;
  const dentro = voces.find(([a, b]) => t >= a && t < b - 60);
  if (!dentro) {
    const siguiente = voces.find(([a]) => a >= t - 60);
    if (siguiente) t = Math.max(t, siguiente[0]);
  }
  t = Math.max(t, previo);
  p.startMs = t;
  p.endMs = Math.max(p.endMs, t);
  previo = t;
}
const inicios = palabras.map((p) => p.startMs);
// solo las que pasan de PAUSA: una más corta se alargaría (y repetiría un pedazo de la voz)
const pausas = quietos.filter(([a, b]) => b - a > PAUSA && !inicios.some((t) => t > a + 40 && t < b - 40));

// 4. Tramos que se conservan
const primera = Math.max(0, Math.min(...inicios) - BORDE_INICIO);
const ultimaFin = Math.max(...palabras.map((p) => p.endMs));
// el final: donde termina la voz según el volumen, después de la última palabra
let finVoz = ultimaFin;
for (let i = Math.floor(ultimaFin / VENTANA); i < db.length; i++) {
  if (db[i] >= umbral) finVoz = (i + 1) * VENTANA;
  else if ((i * VENTANA) - finVoz > 200) break;
}
const fin = Math.min(duracionMs, finVoz + BORDE_FIN);
const tramos = [];
let cursor = primera;
for (const [a, b] of pausas) {
  if (a < primera || b > fin) continue;
  tramos.push([cursor, a + PAUSA / 2]);
  cursor = b - PAUSA / 2;
}
tramos.push([cursor, fin]);

// 5. La voz editada: cada tramo con fundidos cortos, uno detrás del otro
const filtros = tramos.map(
  ([a, b], i) =>
    `[0:a]atrim=start=${(a / 1000).toFixed(3)}:end=${(b / 1000).toFixed(3)},asetpts=PTS-STARTPTS,` +
    `afade=t=in:d=0.015,afade=t=out:st=${((b - a) / 1000 - 0.015).toFixed(3)}:d=0.015[t${i}]`,
);
// Después de unir: un pasaaltos que saca el retumbe, una compresión suave que empareja las sílabas fuertes y las
// débiles, y el volumen llevado a −14 LUFS con el pico real en −1,5 dB (motor v2, prompt B). Nada de esto cambia la
// duración: los tiempos de las palabras siguen valiendo. La mezcla final se normaliza otra vez con masterizar.mjs.
const CADENA = "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=60:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9";
const concat = `${tramos.map((_, i) => `[t${i}]`).join("")}concat=n=${tramos.length}:v=0:a=1,${CADENA}[voz]`;
const salidaWav = join(video, "public", "voz", `${nombre}-editada.wav`);
execFileSync("ffmpeg", [
  "-y", "-v", "error", "-i", entrada,
  "-filter_complex", [...filtros, concat].join(";"),
  "-map", "[voz]", "-ac", "1", "-ar", String(TASA), "-c:a", "pcm_s16le", salidaWav,
]);

// loudnorm trabaja a 192 kHz por dentro: -ar 48000 lo devuelve a la tasa de siempre. Si la duración cambiara más de
// 1 ms, los tiempos de las palabras ya no valdrían.
const esperadaMs = tramos.reduce((s, [a, b]) => s + (b - a), 0);
const medidaMs =
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", salidaWav], { encoding: "utf8" })) * 1000;
if (Math.abs(medidaMs - esperadaMs) > 1)
  throw new Error(`La voz editada dura ${medidaMs.toFixed(1)} ms y tendría que durar ${esperadaMs.toFixed(1)} ms`);

// 6. Cada palabra en la versión editada
const desplazar = (t) => {
  let acumulado = 0;
  for (const [a, b] of tramos) {
    if (t < a) return acumulado; // cae en una pausa cortada: va al comienzo del tramo siguiente
    if (t <= b) return acumulado + (t - a);
    acumulado += b - a;
  }
  return acumulado;
};
const total = tramos.reduce((s, [a, b]) => s + (b - a), 0);
const editadas = palabras.map((p) => ({
  texto: p.text.trim(),
  inicioMs: Math.round(desplazar(p.startMs)),
  finMs: Math.round(desplazar(p.endMs)),
}));
writeFileSync(
  join(video, "src", "datos", `${nombre}-palabras-editadas.json`),
  JSON.stringify({ duracionMs: Math.round(total), tramos: tramos.map(([a, b]) => [Math.round(a), Math.round(b)]), palabras: editadas }, null, 2) + "\n",
);

console.log(`Ruido de fondo ${fondo.toFixed(1)} dB, voz ${voz.toFixed(1)} dB, umbral ${umbral.toFixed(1)} dB`);
console.log(`${pausas.length} pausas acortadas a ${PAUSA} ms:`);
for (const [a, b] of pausas) console.log(`  ${(a / 1000).toFixed(2)} a ${(b / 1000).toFixed(2)} s (${b - a} ms)`);
console.log(`Comienzo recortado a ${(primera / 1000).toFixed(2)} s y final a ${(fin / 1000).toFixed(2)} s`);
console.log(`De ${(duracionMs / 1000).toFixed(1)} s a ${(total / 1000).toFixed(1)} s: ${salidaWav}`);
