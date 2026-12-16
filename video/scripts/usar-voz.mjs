// Elige la voz que lee un video que toma sus tiempos frase por frase (por ahora, SalariosCollage): escribe
// src/datos/<tema>-frases.json con el archivo de la voz y dónde empieza y termina cada frase en él.
//
// Uso, desde video/:  node scripts/usar-voz.mjs salarios-collage claudio          (ElevenLabs, después de voz-elevenlabs.mjs y editar-voz.mjs)
//                     node scripts/usar-voz.mjs salarios-collage alpa-femenina    (alpa-es, después de voz-sintetica.py)
//
// Con una voz de alpa-es lee src/datos/<tema>-<voz>-frases.json, que ya trae las frases. Con una de ElevenLabs lee las
// palabras de src/datos/<tema>-40s-<voz>-palabras-editadas.json (o -palabras.json si no se acortaron las pausas) y
// las junta en las frases de src/datos/<tema>-voz.json, contando las palabras de cada una.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const datos = join(video, "src", "datos");
const [tema, voz] = process.argv.slice(2);
if (!tema || !voz) throw new Error("Uso: node scripts/usar-voz.mjs <tema> <voz>");
const leer = (r) => JSON.parse(readFileSync(r, "utf8"));
const FPS = 30; // el video recorta la voz en cuadros enteros
const r3 = (x) => Math.round(x * 1000) / 1000;

// La voz de ElevenLabs llega en una sola tirada, sin silencio largo entre frases: el corte entre dos frases va en el
// medio del silencio que las separa, medido en el audio, y en un cuadro entero. Antes se cortaba con un margen fijo
// alrededor de cada palabra y el final de una frase traía el comienzo de la siguiente, que volvía a sonar (21/12/2026).
const leerWav = (ruta) => {
  const b = readFileSync(ruta);
  let o = 12, fmt, datos;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === "fmt ") fmt = { canales: b.readUInt16LE(o + 10), tasa: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) };
    if (id === "data") datos = b.subarray(o + 8, o + 8 + n);
    o += 8 + n + (n % 2);
  }
  if (!fmt || fmt.bits !== 16 || fmt.canales !== 1) throw new Error(`${ruta}: se espera WAV de 16 bits y un canal`);
  return { tasa: fmt.tasa, muestra: (i) => datos.readInt16LE(i * 2) / 32768, largo: datos.length / 2 };
};
const UMBRAL = -45; // dB: por debajo es silencio
const corteEnSilencio = (wav, desde, hasta) => {
  // ventanas de 20 ms cada 5 ms entre desde y hasta: el tramo de silencio más largo y su centro
  const ven = Math.round(0.02 * wav.tasa), paso = Math.round(0.005 * wav.tasa);
  let mejor = null, ini = null;
  const cerrar = (t) => {
    if (ini !== null && (!mejor || t - ini > mejor[1] - mejor[0])) mejor = [ini, t];
    ini = null;
  };
  for (let x = Math.round(desde * wav.tasa); x + ven < Math.min(wav.largo, Math.round(hasta * wav.tasa)); x += paso) {
    let e = 0;
    for (let k = 0; k < ven; k++) e += wav.muestra(x + k) ** 2;
    const db = 10 * Math.log10(e / ven + 1e-12), t = (x + ven / 2) / wav.tasa;
    if (db < UMBRAL) { if (ini === null) ini = t; } else cerrar(t);
  }
  cerrar(hasta);
  if (!mejor || mejor[1] - mejor[0] < 2 / FPS) return null;
  // el cuadro entero más cercano al centro, dentro del silencio
  const c = Math.round(((mejor[0] + mejor[1]) / 2) * FPS) / FPS;
  return Math.min(Math.max(c, Math.ceil(mejor[0] * FPS) / FPS), Math.floor(mejor[1] * FPS) / FPS);
};

let salida;
const alpa = join(datos, `${tema}-${voz}-frases.json`);
if (existsSync(alpa)) {
  salida = leer(alpa);
} else {
  const editadas = join(datos, `${tema}-40s-${voz}-palabras-editadas.json`);
  const crudas = join(datos, `${tema}-40s-${voz}-palabras.json`);
  const archivoPalabras = existsSync(editadas) ? editadas : crudas;
  if (!existsSync(archivoPalabras)) throw new Error(`No hay voz ${voz} para ${tema}: falta ${alpa} o ${crudas}`);
  const leidas = leer(archivoPalabras);
  // las crudas son una lista (startMs, endMs) y las editadas un objeto con la lista en "palabras" (inicioMs, finMs)
  const palabras = (Array.isArray(leidas) ? leidas : leidas.palabras).map((w) => ({
    startMs: w.startMs ?? w.inicioMs,
    endMs: w.endMs ?? w.finMs,
  }));
  // si el guion se acortó después de grabar, "grabadas" tiene todo lo que dice la voz y "frases", lo que queda
  const { frases: quedan, grabadas: frases = quedan } = leer(join(datos, `${tema}-voz.json`));
  const total = frases.reduce((s, f) => s + f.texto.trim().split(/\s+/).length, 0);
  if (total !== palabras.length) throw new Error(`El guion tiene ${total} palabras y la voz ${palabras.length}: volver a generar la voz`);
  let i = 0;
  const audio = `${tema}-40s-${voz}${archivoPalabras === editadas ? "-editada" : ""}.wav`;
  if (!existsSync(join(video, "public", "voz", audio))) throw new Error(`Falta public/voz/${audio}`);
  const wav = leerWav(join(video, "public", "voz", audio));
  const grupos = frases.map((f) => {
    const n = f.texto.trim().split(/\s+/).length;
    const p = palabras.slice(i, i + n);
    i += n;
    return { id: f.id, ini: p[0].startMs / 1000, fin: p[n - 1].endMs / 1000, palabras: p.map((w) => w.startMs / 1000) };
  });
  const cortes = grupos.slice(0, -1).map((g, k) => {
    // una frase que salió del guion y no tiene silencio antes trae anotado dónde se corta en cada voz ("corte")
    const c = frases[k + 1].corte?.[voz] ?? corteEnSilencio(wav, g.fin - 0.2, grupos[k + 1].ini + 0.15);
    if (c === null) throw new Error(`No hay silencio entre "${g.id}" y "${grupos[k + 1].id}": la voz las lee pegadas`);
    return c;
  });
  const largoVoz = wav.largo / wav.tasa;
  salida = {
    archivo: audio,
    frases: grupos.map((g, k) => ({
      id: g.id,
      desde: k === 0 ? Math.max(0, Math.floor((g.ini - 0.06) * FPS) / FPS) : cortes[k - 1],
      hasta: k === grupos.length - 1 ? Math.min(largoVoz, Math.ceil((g.fin + 0.3) * FPS) / FPS) : cortes[k],
      // cuándo empieza cada palabra, en segundos desde el comienzo de la frase: el video hace caer una escena en una palabra
      marcas: g.palabras.map((x) => x),
    })).map((f) => ({ ...f, desde: r3(f.desde), hasta: r3(f.hasta), marcas: f.marcas.map((x) => r3(Math.max(0, x - f.desde))) })).filter((f) => quedan.some((q) => q.id === f.id)),
  };
}
salida = { voz, ...salida };
writeFileSync(join(datos, `${tema}-frases.json`), JSON.stringify(salida, null, 2) + "\n");
console.log(`${tema}: lee ${voz} (${salida.archivo}), ${salida.frases.length} frases`);
