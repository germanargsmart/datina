// Fabrica los efectos de sonido de los videos con ffmpeg, a partir de ruido y tonos: no hay archivos de terceros
// ni licencias que anotar. Uso, desde video/:  node scripts/sintetizar-efectos.mjs
// Escribe public/sonidos/: papel.wav (algo de papel que cae), tecla.wav (una tecla de máquina de escribir),
// sello.wav (un sello de goma) y lapiz.wav (un trazo de lápiz de un segundo).
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const carpeta = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sonidos");
mkdirSync(carpeta, { recursive: true });

const EFECTOS = {
  // Ruido rosa, un roce corto en los agudos, que entra rápido y se apaga en un cuarto de segundo
  papel: [
    "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=0.32:amplitude=0.8:seed=3",
    "-af", "highpass=f=900,lowpass=f=7000,afade=t=in:d=0.03,afade=t=out:st=0.06:d=0.26:curve=exp,volume=0.9",
  ],
  // Un golpe seco de 70 ms: ruido blanco con mucho agudo y un tono grave muy corto debajo
  tecla: [
    "-f", "lavfi", "-i", "anoisesrc=color=white:duration=0.07:amplitude=0.9:seed=5",
    "-f", "lavfi", "-i", "sine=frequency=180:duration=0.07",
    "-filter_complex",
    "[0]highpass=f=2200,afade=t=out:st=0.005:d=0.06:curve=exp[a];[1]afade=t=out:d=0.05:curve=exp,volume=0.5[b];[a][b]amix=inputs=2:normalize=0,volume=0.3",
  ],
  // Un golpe grave: tono de 85 Hz que cae y ruido apagado encima, en 180 ms
  sello: [
    "-f", "lavfi", "-i", "sine=frequency=85:duration=0.18",
    "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=0.06:amplitude=0.9:seed=8",
    "-filter_complex",
    "[0]afade=t=out:st=0.01:d=0.17:curve=exp,volume=1.2[a];[1]lowpass=f=1200,afade=t=out:d=0.06:curve=exp[b];[a][b]amix=inputs=2:normalize=0,volume=0.9",
  ],
  // Un roce de lápiz: ruido en la banda de 2,5 a 6 kHz con un vaivén de 7 por segundo, un segundo
  lapiz: [
    "-f", "lavfi", "-i", "anoisesrc=color=white:duration=1.0:amplitude=0.6:seed=11",
    "-af", "highpass=f=2500,lowpass=f=6000,tremolo=f=7:d=0.6,afade=t=in:d=0.08,afade=t=out:st=0.8:d=0.2,volume=0.7",
  ],
};

for (const [nombre, args] of Object.entries(EFECTOS)) {
  const salida = join(carpeta, `${nombre}.wav`);
  execFileSync("ffmpeg", ["-y", "-v", "error", ...args, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", salida]);
  console.log(salida);
}
