// Escribe el texto que lee el autor para la voz del video de salarios de 40 segundos, con las cifras
// sacadas de src/datos/salarios.json (que arma preparar-salarios.mjs desde el sitio). Ninguna cifra a mano:
// si el dato cambia, se corre otra vez y se vuelve a grabar.
// Uso, desde video/:  node scripts/guion-voz-salarios.mjs
// Escribe: guiones/salarios-40s-voz.md (para leer en voz alta) y src/datos/salarios-voz.json (las frases,
// para alinear después la grabación con las escenas).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "salarios.json"), "utf8"));

// Las mismas reglas que el sitio: un decimal, mitad hacia arriba, sin ",0" ("12%" y no "12,0%").
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const millones = (v) => `${n1(v / 1e6)} millones`;
const veces = (a, b) => n1(a / b);
const PATAGONIA = new Set(["26", "58", "62", "78", "94"]);

const primera = d.provincias[0];
const ultima = d.provincias[d.provincias.length - 1];
const todasPatagonia = d.provincias.slice(0, 4).every((p) => PATAGONIA.has(p.codigo));
if (d.realVsIni === 0) throw new Error("La variación desde el primer año da 0: reescribir la última frase");

const frases = [
  { id: "pregunta", texto: `${d.pregunta} Depende mucho de la provincia.` },
  {
    id: "pais",
    texto: `En ${d.mes}, el salario bruto promedio fue de ${millones(d.pais)} de pesos por mes en todo el país.`,
  },
  {
    id: "primera",
    texto: `En ${primera.nombre} fue de ${millones(primera.valor)}, ${veces(primera.valor, d.pais)} veces el valor del país.`,
  },
  ...(todasPatagonia
    ? [{ id: "patagonia", texto: "Las cuatro jurisdicciones que más pagan están en la Patagonia." }]
    : []),
  {
    id: "ultima",
    texto: `En el otro extremo está ${ultima.nombre}, con ${millones(ultima.valor)}. En ${primera.nombre} se gana ${veces(primera.valor, ultima.valor)} veces lo que en ${ultima.nombre}.`,
  },
  {
    id: "tiempo",
    texto: `Y descontada la inflación, en todo el país se gana ${n1(Math.abs(d.realVsIni))}% ${d.realVsIni < 0 ? "menos" : "más"} que en ${d.realIniMes}.`,
  },
  { id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// A un ritmo de narración tranquilo (unas 150 palabras por minuto) 40 segundos son unas 100 palabras.
const segundos = Math.round((palabras / 150) * 60);

writeFileSync(
  join(video, "src", "datos", "salarios-voz.json"),
  JSON.stringify({ mes: d.mesIso, palabras, frases }, null, 2) + "\n",
);

const md = `# Voz: ¿Dónde se gana más? (40 segundos)

Texto para leer en voz alta. Lo escribe \`node scripts/guion-voz-salarios.mjs\` con el dato de ${d.mes}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a grabar.

${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.

${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}

## Cómo grabar

- Un cuarto sin eco (con cortinas, ropa o una cama cerca ayuda) y sin ruido de fondo: ventilador, heladera, calle.
- Con el celular alcanza. Grabadora de voz, el teléfono a un palmo de la boca, apenas de costado para que las "p" no golpeen.
- Un segundo de silencio antes de empezar y al terminar.
- Leer cada frase, hacer una pausa de un segundo y seguir con la siguiente. Si una sale mal, repetir solo esa frase entera después de la pausa: después se elige la buena.
- Ritmo de charla, no de locutor. Las cifras un poco más despacio.
- Guardar el archivo en \`video/public/voz/\` (por ejemplo \`salarios-40s.m4a\`). Esa carpeta no se sube a git.
`;
writeFileSync(join(video, "guiones", "salarios-40s-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
