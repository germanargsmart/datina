// Marca en qué momento se dice cada palabra de una grabación, con Whisper (whisper.cpp, en el procesador,
// sin placa de video ni internet una vez instalado). De ahí salen los tiempos de las escenas.
//
// Uso, desde video/:
//   node scripts/transcribir-voz.mjs --instalar             instala whisper.cpp y baja el modelo (una sola vez, 1,5 GB)
//   node scripts/transcribir-voz.mjs public/voz/salarios-40s.m4a
//
// Escribe src/datos/<nombre>-palabras.json: una entrada por palabra con su inicio y fin en milisegundos
// (el tipo Caption de @remotion/captions).
//
// whisper.cpp va fuera del repositorio, en una carpeta sin tildes (C:\Users\<usuario>\whisper-datina):
// el programa de Windows no abre rutas con letras como la "ó" de "Aplicación".
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { downloadWhisperModel, installWhisperCpp, toCaptions } from "@remotion/install-whisper-cpp";

const VERSION = "1.5.5"; // la que Remotion aloja armada para Windows
const MODELO = "medium"; // multilingüe: los ".en" son solo inglés
const CARPETA = join(homedir(), "whisper-datina");
const PROGRAMA = join(CARPETA, "main.exe"); // en la 1.5.5 se llama main.exe (desde la 1.7.4, whisper-cli.exe)
const DTW = "medium"; // el nombre del modelo para --dtw, que da el momento de cada palabra
const video = join(dirname(fileURLToPath(import.meta.url)), "..");

const instalar = async () => {
  await installWhisperCpp({ to: CARPETA, version: VERSION });
  await downloadWhisperModel({ model: MODELO, folder: CARPETA });
  console.log(`Listo: whisper.cpp ${VERSION} y el modelo ${MODELO} en ${CARPETA}`);
};

const transcribir = async (archivo) => {
  const entrada = resolve(archivo);
  if (!existsSync(entrada)) throw new Error(`No existe ${entrada}`);
  if (!existsSync(join(CARPETA, `ggml-${MODELO}.bin`))) {
    throw new Error("Falta instalar Whisper: node scripts/transcribir-voz.mjs --instalar");
  }
  // whisper.cpp pide WAV a 16 kHz y un canal. ffmpeg lo convierte desde cualquier formato (m4a del celular, mp3...).
  const tmp = mkdtempSync(join(tmpdir(), "voz-"));
  const wav = join(tmp, "voz.wav");
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", entrada, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav]);
    // Se llama a whisper.cpp directo y no con transcribe() de Remotion: el 11 de diciembre de 2026, con 45
    // segundos de voz, transcribe() dejó a whisper.cpp colgado dos horas, y la misma llamada hecha a mano
    // terminó en 4 minutos. Con tope de 10 minutos, para que no vuelva a quedar colgado.
    const json = join(tmp, "voz");
    console.log("Transcribiendo (unos 4 minutos por cada 45 segundos de voz)...");
    const r = spawnSync(
      PROGRAMA,
      ["-f", wav, "-m", join(CARPETA, `ggml-${MODELO}.bin`), "-l", "es", "-ml", "1", "-sow",
        "--dtw", DTW, "-ojf", "-of", json],
      { cwd: CARPETA, stdio: "ignore", timeout: 10 * 60 * 1000 },
    );
    if (r.error || !existsSync(`${json}.json`)) {
      throw new Error(`whisper.cpp no terminó: ${r.error?.message ?? `salió con ${r.status}`}`);
    }
    const salida = JSON.parse(readFileSync(`${json}.json`, "utf8"));
    // Whisper da pedazos de palabra ("Ne", "u", "qu", "én") y la puntuación aparte. Una palabra nueva
    // empieza con espacio: lo que no lo trae se pega a la anterior y estira su final.
    const captions = [];
    for (const c of toCaptions({ whisperCppOutput: salida }).captions) {
      const previa = captions[captions.length - 1];
      if (previa && !c.text.startsWith(" ")) {
        previa.text += c.text;
        previa.endMs = Math.max(previa.endMs, c.endMs);
      } else captions.push({ ...c });
    }
    const nombre = basename(entrada, extname(entrada));
    const destino = join(video, "src", "datos", `${nombre}-palabras.json`);
    writeFileSync(destino, JSON.stringify(captions, null, 2) + "\n");
    console.log(`\n${captions.length} palabras en ${destino}`);
    for (const c of captions) console.log(`${(c.startMs / 1000).toFixed(2).padStart(6)} s ${c.text}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
};

const arg = process.argv[2];
if (arg === "--instalar") await instalar();
else if (arg) await transcribir(arg);
else console.log("Uso: node scripts/transcribir-voz.mjs --instalar | node scripts/transcribir-voz.mjs <grabación>");
