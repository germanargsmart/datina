// Saca frases enteras de una voz ya grabada y editada, sin volver a grabarla: no gasta créditos. Pedido del autor del
// 15 de diciembre de 2026: el comienzo de NatalidadPrueba sin la frase de las cifras, con la toma A.
//
// Uso, desde video/:  node scripts/recortar-voz.mjs natalidad-prueba-a natalidad-prueba-corta
// Lee:     src/datos/<origen>-voz.json y src/datos/<destino>-voz.json (los escribe el programa del guion: el destino
//          tiene las frases del origen menos las que salen, con el mismo texto), public/voz/<origen>-40s-claudio-editada.wav
//          y src/datos/<origen>-40s-claudio-palabras-editadas.json
// Escribe: public/voz/<destino>-40s-claudio-editada.wav y src/datos/<destino>-40s-claudio-palabras-editadas.json
//
// Se corta solo dentro del silencio de verdad (silencedetect a -35 dB desde 0,12 s, como medir-atencion.py), nunca con
// los tiempos de las palabras: la última palabra de cada frase se queda con el silencio que la sigue. De la pausa de
// antes de la frase que sale queda la primera mitad, y de la de después, la segunda: la pausa nueva se parece a las de
// la voz. Fundidos de 15 ms en la unión, como editar-voz.mjs. El audio no se vuelve a procesar: ya está editado.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const [origen, destino] = process.argv.slice(2);
if (!origen || !destino) throw new Error("Uso: node scripts/recortar-voz.mjs <origen> <destino>");
const datos = (n) => join(video, "src", "datos", n);
const leer = (n) => JSON.parse(readFileSync(datos(n), "utf8"));
const TASA = 48000;
const FUNDIDO = 15; // ms

// 1. Qué frases salen: el destino es el origen sin algunas frases, y las que quedan dicen lo mismo
const guionOrigen = leer(`${origen}-voz.json`).frases;
const guionDestino = leer(`${destino}-voz.json`).frases;
const clave = (fr) => `${fr.parte}.${fr.id}`;
const quedan = new Map(guionDestino.map((fr) => [clave(fr), fr.texto]));
if (quedan.size !== guionDestino.length) throw new Error(`${destino}-voz.json repite una frase`);
let cuenta = 0;
for (const fr of guionOrigen) {
  if (!quedan.has(clave(fr))) continue;
  if (quedan.get(clave(fr)) !== fr.texto) throw new Error(`La frase ${clave(fr)} no dice lo mismo en ${origen} y en ${destino}: hay que grabarla`);
  cuenta++;
}
if (cuenta !== guionDestino.length) throw new Error(`${destino}-voz.json tiene frases que ${origen} no tiene, o en otro orden`);
const ordenDestino = guionOrigen.filter((fr) => quedan.has(clave(fr))).map(clave);
if (ordenDestino.some((k, i) => k !== clave(guionDestino[i]))) throw new Error(`${destino}-voz.json cambia el orden de las frases`);

// 2. Las palabras de cada frase en la voz editada del origen
const voz = leer(`${origen}-40s-claudio-palabras-editadas.json`);
const palabras = voz.palabras;
const largos = guionOrigen.map((fr) => fr.texto.split(/\s+/).length);
if (largos.reduce((a, b) => a + b, 0) !== palabras.length) throw new Error(`La voz de ${origen} no es la lectura de su guion: volver a leerla`);
const bloques = []; // [primera palabra que sale, primera que vuelve]
let i = 0;
guionOrigen.forEach((fr, k) => {
  const sale = !quedan.has(clave(fr));
  if (sale && bloques.length && bloques.at(-1)[1] === i) bloques.at(-1)[1] = i + largos[k];
  else if (sale) bloques.push([i, i + largos[k]]);
  i += largos[k];
});
if (!bloques.length) throw new Error("No sale ninguna frase");
if (bloques.some(([a, b]) => a === 0 || b === palabras.length)) throw new Error("Solo se sacan frases del medio: la primera y la última quedan");

// 3. Los silencios del origen y dónde se corta
const wavOrigen = join(video, "public", "voz", `${origen}-40s-claudio-editada.wav`);
// [comienzo, fin] de cada silencio, en ms (ffmpeg lo escribe en la salida de errores)
const leerSilencios = (wav) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", wav, "-af", "silencedetect=noise=-35dB:d=0.12", "-f", "null", "-"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg no pudo leer ${wav}`);
  const inicios = [...r.stderr.matchAll(/silence_start: ([0-9.]+)/g)].map((m) => Number(m[1]) * 1000);
  const fines = [...r.stderr.matchAll(/silence_end: ([0-9.]+)/g)].map((m) => Number(m[1]) * 1000);
  return inicios.map((a, k) => [a, fines[k]]).filter(([, b]) => b !== undefined);
};
const todosQuietos = leerSilencios(wavOrigen);
// el silencio entre la palabra k-1 y la k: empieza después de que empezó k-1 y termina antes de que termine k
const silencioEntre = (k) => {
  const candidatos = todosQuietos.filter(([a, b]) => a > palabras[k - 1].inicioMs && b < palabras[k].finMs);
  if (!candidatos.length) throw new Error(`No hay un silencio entre "${palabras[k - 1].texto}" y "${palabras[k].texto}": no se puede cortar ahí`);
  return candidatos.reduce((m, s) => (s[1] - s[0] > m[1] - m[0] ? s : m));
};
const cortes = bloques.map(([a, b]) => {
  const antes = silencioEntre(a);
  const despues = silencioEntre(b);
  return { desde: (antes[0] + antes[1]) / 2, hasta: (despues[0] + despues[1]) / 2, pausa: (antes[1] - antes[0]) / 2 + (despues[1] - despues[0]) / 2, bloque: [a, b] };
});
const tramos = [];
let cursor = 0;
for (const c of cortes) {
  tramos.push([cursor, c.desde]);
  cursor = c.hasta;
}
tramos.push([cursor, voz.duracionMs]);

// 4. El audio: cada tramo con un fundido de 15 ms en cada unión, uno detrás del otro
const filtros = tramos.map(([a, b], k) => {
  const entra = k > 0 ? `,afade=t=in:d=${FUNDIDO / 1000}` : "";
  const sale = k < tramos.length - 1 ? `,afade=t=out:st=${((b - a - FUNDIDO) / 1000).toFixed(3)}:d=${FUNDIDO / 1000}` : "";
  return `[0:a]atrim=start=${(a / 1000).toFixed(3)}:end=${(b / 1000).toFixed(3)},asetpts=PTS-STARTPTS${entra}${sale}[t${k}]`;
});
const concat = `${tramos.map((_, k) => `[t${k}]`).join("")}concat=n=${tramos.length}:v=0:a=1[voz]`;
const wavDestino = join(video, "public", "voz", `${destino}-40s-claudio-editada.wav`);
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", wavOrigen, "-filter_complex", [...filtros, concat].join(";"), "-map", "[voz]", "-ac", "1", "-ar", String(TASA), "-c:a", "pcm_s16le", wavDestino]);
const esperadaMs = tramos.reduce((s, [a, b]) => s + (b - a), 0);
const medidaMs = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wavDestino], { encoding: "utf8" })) * 1000;
if (Math.abs(medidaMs - esperadaMs) > 1) throw new Error(`La voz recortada dura ${medidaMs.toFixed(1)} ms y tendría que durar ${esperadaMs.toFixed(1)} ms`);

// 5. Las palabras que quedan, en su lugar nuevo. Los tramos se guardan en el tiempo de la grabación original, como los
// escribe editar-voz.mjs
const desplazar = (t) => {
  let acumulado = 0;
  for (const [a, b] of tramos) {
    if (t < a) return acumulado;
    if (t <= b) return acumulado + (t - a);
    acumulado += b - a;
  }
  return acumulado;
};
const salen = new Set(bloques.flatMap(([a, b]) => Array.from({ length: b - a }, (_, k) => a + k)));
const nuevas = palabras.filter((_, k) => !salen.has(k)).map((p) => ({ texto: p.texto, inicioMs: Math.round(desplazar(p.inicioMs)), finMs: Math.round(desplazar(p.finMs)) }));
const aOriginal = (t) => {
  // de la voz editada del origen a la grabación original, con los tramos de editar-voz.mjs
  let acumulado = 0;
  for (const [a, b] of voz.tramos) {
    if (t <= acumulado + (b - a)) return a + (t - acumulado);
    acumulado += b - a;
  }
  return voz.tramos.at(-1)[1];
};
const tramosOriginal = tramos.map(([a, b]) => [Math.round(aOriginal(a)), Math.round(aOriginal(b))]);
writeFileSync(
  datos(`${destino}-40s-claudio-palabras-editadas.json`),
  JSON.stringify({ duracionMs: Math.round(esperadaMs), de: origen, tramos: tramosOriginal, palabras: nuevas }, null, 2) + "\n",
);

// 6. Control: en la unión hay un silencio de verdad, y ninguna palabra quedó adentro de un corte
const despuesDelCorte = leerSilencios(wavDestino);
for (const c of cortes) {
  const union = desplazar(c.desde);
  const silencio = despuesDelCorte.find(([a, b]) => a <= union + 5 && b >= union - 5);
  if (!silencio) throw new Error(`La unión de ${(union / 1000).toFixed(2)} s no cae en un silencio`);
  console.log(
    `Sale "${palabras[c.bloque[0]].texto} ... ${palabras[c.bloque[1] - 1].texto}": de ${(c.desde / 1000).toFixed(3)} a ${(c.hasta / 1000).toFixed(3)} s. ` +
      `Pausa nueva: ${((silencio[1] - silencio[0]) / 1000).toFixed(2)} s (calculada ${(c.pausa / 1000).toFixed(2)} s)`,
  );
}
console.log(`De ${(voz.duracionMs / 1000).toFixed(2)} s a ${(esperadaMs / 1000).toFixed(2)} s: ${wavDestino}`);
