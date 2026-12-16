// Lee el texto de un video con una voz de ElevenLabs y anota en qué momento dice cada palabra, con los tiempos
// por carácter que devuelve la misma API (sin Whisper). Después se acortan las pausas con editar-voz.mjs.
//
// Uso, desde video/:  node scripts/voz-elevenlabs.mjs natalidad claudio
//                     node scripts/voz-elevenlabs.mjs natalidad claudio --estabilidad 0.6
// Lee:     src/datos/<tema>-voz.json (las frases, que escribe guion-voz-<tema>.mjs con las cifras de los datos)
// Escribe: public/voz/<tema>-40s-<voz>.mp3 (lo que devuelve ElevenLabs), .wav (48 kHz, un canal)
//          y src/datos/<tema>-40s-<voz>-palabras.json (una entrada por palabra, como transcribir-voz.mjs)
//
// La clave va en video/.env (ELEVENLABS_API_KEY=...), que no se sube: la guarda
// `npx -y @elevenlabs/cli@latest onboard init`. Cada corrida gasta créditos de la cuenta (unos 450 por la narración).
//
// Las palabras del JSON son las del texto escrito ("2014", "777", "46,8%"): el video las busca así (cue() en
// tiempos.ts). Si una palabra se lee mal, va en DECIR con cómo se pronuncia: se le manda eso a la voz y la
// palabra escrita toma los tiempos de lo que se dijo en su lugar.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");

// Las voces de ElevenLabs que se usan (la elegida por el autor el 11 de diciembre de 2026: Claudio Antoci)
const VOCES = {
  claudio: { id: "hVXoK5zuQfMOQB7NrIFY", nombre: "Claudio Antoci" },
  // voz diseñada en ElevenLabs que eligió el autor el 17 de diciembre de 2026 (vista previa s9GtCYvVNi3u3UZ3vYVh, guardada en su biblioteca)
  grave: { id: "s9GtCYvVNi3u3UZ3vYVh", nombre: "Datina - voz grave" },
  // La versión femenina, pedida por el autor el 22 de diciembre de 2026 para PISA y el sueldo docente ("grave como los
  // últimos videos, pero de mujer"): diseñada en ElevenLabs, la tercera de tres vistas previas (mediana de 158 Hz).
  // Desde el 22 de diciembre de 2026, segunda toma: --velocidad 1.2 --estabilidad 0.5 (más pareja, se trababa menos)
  "grave-femenina": { id: "CouPjIhBOlyluP1b2LK3", nombre: "Datina - voz grave femenina" },
};
const MODELO = "eleven_v4"; // el más natural en español. No tiene ajuste de velocidad: las pausas se acortan después
// Palabra escrita (sin signos alrededor) -> cómo se le manda a la voz. Las cifras se mandan en palabras (cifra()):
// con dígitos, los tiempos por carácter de ElevenLabs le dan a "2014" 0,16 s y el "dos mil catorce" queda dentro
// de la palabra siguiente (prueba del 11 de diciembre de 2026).
const DECIR = { OCDE: "o ce de e", ANSES: "Anses", CABA: "Caba", INDEC: "Indec", FMI: "Fondo Monetario", PBI: "pe be i", IVA: "iva", "datina.com.ar": "Datina punto com punto ar" };
// "41 habitantes" se lee "cuarenta y un habitantes" (14/12/2026, pensiones): "uno" pierde la o delante de estas palabras.
// Solo estas: "puesto 21 del mundo" sigue siendo "veintiuno".
// "161 goles" se lee "ciento sesenta y un goles" (21/12/2026, Aymar)
const APOCOPE = /^(habitantes|años|países|millones|goles)\b/;
// "51 víctimas" se lee "cincuenta y una víctimas" (21/12/2026, homicidios). También "doscientas víctimas". Sin \b, que en JavaScript no reconoce las letras con tilde
const FEMENINO = /^(víctimas|ciudades|fichas)/; // "31 ciudades" (22/12/2026, divorcio)
// La voz grave femenina lee OCDE tal cual: con "o ce de e" lo juntaba en "ocedee" (autor, 22 de diciembre de 2026)
const DECIR_TAL_CUAL = { "grave-femenina": ["OCDE"] };

// 2014 -> "dos mil catorce", 46,8% -> "cuarenta y seis coma ocho por ciento", 1.400.000 -> "un millón cuatrocientos mil"
// (hasta 999.999.999)
const UNIDADES = [
  "cero",
  "uno",
  "dos",
  "tres",
  "cuatro",
  "cinco",
  "seis",
  "siete",
  "ocho",
  "nueve",
  "diez",
  "once",
  "doce",
  "trece",
  "catorce",
  "quince",
  "dieciséis",
  "diecisiete",
  "dieciocho",
  "diecinueve",
  "veinte",
  "veintiuno",
  "veintidós",
  "veintitrés",
  "veinticuatro",
  "veinticinco",
  "veintiséis",
  "veintisiete",
  "veintiocho",
  "veintinueve",
];
const DECENAS = [
  "",
  "",
  "",
  "treinta",
  "cuarenta",
  "cincuenta",
  "sesenta",
  "setenta",
  "ochenta",
  "noventa",
];
const CENTENAS = [
  "",
  "ciento",
  "doscientos",
  "trescientos",
  "cuatrocientos",
  "quinientos",
  "seiscientos",
  "setecientos",
  "ochocientos",
  "novecientos",
];
const enPalabras = (n) => {
  if (n < 30) return UNIDADES[n];
  if (n < 100)
    return (
      DECENAS[Math.floor(n / 10)] + (n % 10 ? ` y ${UNIDADES[n % 10]}` : "")
    );
  if (n === 100) return "cien";
  if (n < 1000)
    return (
      CENTENAS[Math.floor(n / 100)] + (n % 100 ? ` ${enPalabras(n % 100)}` : "")
    );
  if (n < 1e6) {
    const m = Math.floor(n / 1000);
    const miles =
      m === 1 ? "mil" : `${enPalabras(m).replace(/uno$/, "un")} mil`;
    return miles + (n % 1000 ? ` ${enPalabras(n % 1000)}` : "");
  }
  if (n < 1e9) {
    const m = Math.floor(n / 1e6);
    const millones = m === 1 ? "un millón" : `${enPalabras(m).replace(/uno$/, "un")} millones`;
    return millones + (n % 1e6 ? ` ${enPalabras(n % 1e6)}` : "");
  }
  throw new Error(`Cifra demasiado grande para leer: ${n}`);
};
const cifra = (s) => {
  // "5.959" (con punto de miles, como lo escribe el sitio) también es una cifra (13/12/2026, video del petróleo)
  const m = s.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(%?)$/);
  if (!m) return null;
  const [, entero, decimales, porciento] = m;
  let r = enPalabras(Number(entero.replaceAll(".", "")));
  if (decimales)
    r += ` coma ${decimales
      .split("")
      .map((d) => UNIDADES[Number(d)])
      .join(" ")}`;
  return r + (porciento ? " por ciento" : "");
};

const args = process.argv.slice(2);
const [tema, nombreVoz] = args;
if (!tema || !VOCES[nombreVoz]) {
  throw new Error(
    `Uso: node scripts/voz-elevenlabs.mjs <tema> <voz>, con <voz> entre: ${Object.keys(VOCES).join(", ")}`,
  );
}
const opcion = (k, d) =>
  args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d;
const ESTABILIDAD = opcion("--estabilidad", 0.5);
// eleven_v4 no tiene ajuste de velocidad y lee con pausas cortas (editar-voz.mjs casi no tiene qué acortar):
// el audio se acelera con ffmpeg (atempo, sin cambiar el tono) y los tiempos se dividen por lo mismo.
const VELOCIDAD = opcion("--velocidad", 1);
// --enfasis: la palabra `enfasis` de cada frase (la escribe el programa del guion) se manda en mayúsculas. La palabra
// escrita no cambia: cue() la sigue buscando igual. En la muestra del 16/12/2026 no cambió la lectura: queda como opción
const ENFASIS = args.includes("--enfasis");
// --reusar: rearma el WAV y las palabras con el audio y los tiempos ya bajados, sin pedir otra voz ni gastar créditos
const REUSAR = args.includes("--reusar");

// --historia <id>: baja de la historia de la cuenta una voz ya generada y cobrada, cuando se corta la descarga (29/12/2026: pasó con dos a la vez)
const HISTORIA = args.includes("--historia") ? args[args.indexOf("--historia") + 1] : null;

// La clave: de la variable o de video/.env, sin mostrarla nunca
let clave = process.env.ELEVENLABS_API_KEY;
const archivoEnv = join(video, ".env");
if (!clave && existsSync(archivoEnv)) {
  const linea = readFileSync(archivoEnv, "utf8")
    .split(/\r?\n/)
    .find((l) => /^\s*ELEVENLABS_API_KEY\s*=/.test(l));
  if (linea)
    clave = linea
      .split("=")
      .slice(1)
      .join("=")
      .trim()
      .replace(/^["']|["']$/g, "");
}
if (!clave)
  throw new Error(
    "Falta la clave: correr `npx -y @elevenlabs/cli@latest onboard init` en video/",
  );

// 1. El texto escrito, palabra por palabra, y lo que se le manda a la voz
const { frases } = JSON.parse(
  readFileSync(join(video, "src", "datos", `${tema}-voz.json`), "utf8"),
);
// El cierre no se saca nunca, aunque el guion llegue sin él (el autor, 29 de diciembre de 2026). --sin-cierre: solo para regrabar una frase suelta
const FIN = "Te leemos. Estos y otros datos, encontralos en la página de datina.com.ar.";
if (!args.includes("--sin-cierre") && !REUSAR && !frases.map((f) => f.texto.trim()).join(" ").endsWith(FIN))
  throw new Error(`La voz tiene que terminar con "${FIN}" (CIERRE, de guion-comun.mjs)`);
const escritas = frases.flatMap((f) => f.texto.trim().split(/\s+/));
// Qué palabra escrita va con énfasis: la primera de su frase que coincide
const conEnfasis = new Set();
if (ENFASIS) {
  let base = 0;
  for (const f of frases) {
    const ws = f.texto.trim().split(/\s+/);
    if (f.enfasis) {
      const j = ws.findIndex((w) => w.replace(/[^\p{L}\p{N},%]/gu, "") === f.enfasis);
      if (j < 0) throw new Error(`"${f.enfasis}" no está en la frase "${f.id}"`);
      conEnfasis.add(base + j);
    }
    base += ws.length;
  }
}
let enviado = "";
const rangos = escritas.map((palabra, i) => {
  const m = palabra.match(/^([¿¡"(]*)(.*?)([.,;:?!")]*)$/);
  const [, antes, nucleo, despues] = m;
  let decir = (DECIR_TAL_CUAL[nombreVoz]?.includes(nucleo) ? null : DECIR[nucleo]) ?? cifra(nucleo);
  if (decir && /\d$/.test(nucleo) && !despues && APOCOPE.test(escritas[i + 1] ?? ""))
    decir = decir.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un");
  if (decir && /\d$/.test(nucleo) && !despues && FEMENINO.test(escritas[i + 1] ?? ""))
    decir = decir.replace(/uno$/, "una").replace(/ientos\b/g, "ientas"); // "365 fichas" (29/12/2026)
  let dicha = decir !== null ? `${antes}${decir}${despues}` : palabra;
  if (conEnfasis.has(i)) dicha = dicha.toLocaleUpperCase("es");
  if (i > 0) enviado += " ";
  const desde = enviado.length;
  enviado += dicha;
  return [desde, enviado.length];
});

// --ver: muestra lo que se le mandaría a la voz, sin gastar créditos
if (args.includes("--ver")) {
  console.log(enviado);
  process.exit(0);
}

// 2. La voz con sus tiempos por carácter
const salida = join(video, "public", "voz", `${tema}-40s-${nombreVoz}`);
let a;
if (REUSAR) {
  const guardado = JSON.parse(readFileSync(`${salida}-tiempos.json`, "utf8"));
  if (guardado.enviado !== enviado)
    throw new Error(
      "El texto cambió desde la última voz: hay que pedirla de nuevo (sin --reusar)",
    );
  a = guardado.alignment;
} else if (HISTORIA) {
  const bajar = async (ruta) => {
    const r = await fetch(`https://api.elevenlabs.io/v1/history/${ruta}`, { headers: { "xi-api-key": clave }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`ElevenLabs respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r;
  };
  const { alignments } = await (await bajar(HISTORIA)).json();
  // en la historia, character_end_times_seconds trae la duración de cada letra y no su final (29/12/2026)
  for (const x of Object.values(alignments).filter(Boolean)) {
    const ini = x.character_start_times_seconds, fin = x.character_end_times_seconds;
    if (fin.at(-1) < ini.at(-1)) x.character_end_times_seconds = fin.map((d, i) => Number((ini[i] + d).toFixed(3)));
  }
  a = alignments.alignment;
  if (a.characters.join("") !== enviado) throw new Error("La voz de la historia no dice este texto");
  writeFileSync(`${salida}.mp3`, Buffer.from(await (await bajar(`${HISTORIA}/audio`)).arrayBuffer()));
  writeFileSync(`${salida}-tiempos.json`, JSON.stringify({ enviado, ...alignments }, null, 1) + "\n");
} else {
  const respuesta = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOCES[nombreVoz].id}/with-timestamps?output_format=mp3_44100_192`,
    {
      method: "POST",
      headers: { "xi-api-key": clave, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: enviado,
        model_id: MODELO,
        language_code: "es",
        voice_settings: { stability: ESTABILIDAD, similarity_boost: 0.75 },
      }),
    },
  ).catch((e) => {
    throw new Error("Se cortó la conexión, pero la voz puede estar hecha y cobrada: buscarla en la historia de la cuenta y bajarla con --historia <id>, sin pedirla de nuevo", { cause: e });
  });
  if (!respuesta.ok)
    throw new Error(
      `ElevenLabs respondió ${respuesta.status}: ${(await respuesta.text()).slice(0, 500)}`,
    );
  const r = await respuesta.json();
  writeFileSync(`${salida}.mp3`, Buffer.from(r.audio_base64, "base64"));
  writeFileSync(
    `${salida}-tiempos.json`,
    JSON.stringify(
      {
        enviado,
        alignment: r.alignment,
        normalized_alignment: r.normalized_alignment,
      },
      null,
      1,
    ) + "\n",
  );
  a = r.alignment;
}
if (!a || a.characters.join("") !== enviado) {
  throw new Error(
    `Los tiempos no corresponden al texto enviado (se guardaron en ${salida}-tiempos.json)`,
  );
}

// 3. Cada palabra escrita con el comienzo de su primer carácter y el final del último
const palabras = escritas.map((texto, i) => {
  const [desde, hasta] = rangos[i];
  const inicios = a.character_start_times_seconds.slice(desde, hasta);
  const finales = a.character_end_times_seconds.slice(desde, hasta);
  const startMs = Math.round((Math.min(...inicios) * 1000) / VELOCIDAD);
  const endMs = Math.round((Math.max(...finales) * 1000) / VELOCIDAD);
  return { text: texto, startMs, endMs, timestampMs: startMs, confidence: 1 };
});
const vacia = palabras.find((p) => p.endMs <= p.startMs);
if (vacia) throw new Error(`"${vacia.text}" termina antes de empezar: los tiempos están mal`);
for (let i = 1; i < palabras.length; i++) {
  if (palabras[i].startMs < palabras[i - 1].startMs)
    throw new Error(
      `"${palabras[i].text}" empieza antes que la palabra anterior`,
    );
}
writeFileSync(
  join(video, "src", "datos", `${tema}-40s-${nombreVoz}-palabras.json`),
  JSON.stringify(palabras, null, 2) + "\n",
);

// 4. El mismo audio en WAV a 48 kHz y un canal, como las otras voces
execFileSync("ffmpeg", [
  "-y",
  "-v",
  "error",
  "-i",
  `${salida}.mp3`,
  "-af",
  `atempo=${VELOCIDAD}`,
  "-ac",
  "1",
  "-ar",
  "48000",
  "-c:a",
  "pcm_s16le",
  `${salida}.wav`,
]);
const duracion = Number(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    `${salida}.wav`,
  ]).toString(),
);

console.log(
  `${VOCES[nombreVoz].nombre}, ${MODELO}, velocidad ${VELOCIDAD}: ${palabras.length} palabras, ${duracion.toFixed(1)} s`,
);
console.log(`${enviado.length} caracteres. Audio en ${salida}.wav`);
console.log(
  `Siguiente paso: node scripts/editar-voz.mjs ${tema}-40s-${nombreVoz}`,
);
