// Escribe el texto de la voz del video de las pensiones por invalidez (pedido del autor del 13 de diciembre de 2026:
// videos de otros datos, entre ellos discapacidad, y después "hacelo entretenido, ganchero": eligió empezar por cuánto
// crecieron, sin la comparación con una guerra, que es la de una de las partes del debate), con las cifras de
// src/datos/pensiones-invalidez.json (que arma preparar-pensiones-invalidez.mjs desde el sitio). Ninguna cifra a mano:
// si el dato cambia, se corre otra vez y se vuelve a leer la voz. Cada frase se controla: si los datos dejan de decir
// lo que dice el texto, no se escribe.
// Uso, desde video/:  node scripts/guion-voz-pensiones-invalidez.mjs
// Escribe: src/datos/pensiones-invalidez-voz.json (las frases, que lee voz-elevenlabs.mjs) y
//          guiones/pensiones-invalidez-voz.md (para leerlo)
// Después: node scripts/voz-elevenlabs.mjs pensiones-invalidez claudio --velocidad 1.12
//          node scripts/editar-voz.mjs pensiones-invalidez-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "pensiones-invalidez.json"), "utf8"));

// Las mismas reglas que el sitio (src/estilo/textos.ts): un decimal, mitad hacia arriba, sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
// "y" pasa a "e" delante del sonido de la i (no delante de "hie" ni "hia")
const yE = (a, b) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;
const lista = (xs) => (xs.length === 1 ? xs[0] : yE(xs.slice(0, -1).join(", "), xs.at(-1)));

// Los títulos de cada parte, que la voz dice al empezarla (el video controla que sean los mismos)
const PREGUNTAS = {
  serie: "¿Cuántas pensiones por invalidez paga el Estado?",
  mapa: "¿Dónde hay más?",
};

// La serie del país: el primer año, el más alto (promedio de los doce meses) y que después hayan bajado
const anuales = d.serie.filter((s) => s.meses === 12);
const ini = anuales[0];
const max = anuales.reduce((a, s) => (s.pensiones > a.pensiones ? s : a));
const despues = d.serie.filter((s) => s.anio > max.anio);
if (!despues.length || despues.some((s) => s.pensiones >= max.pensiones) || despues.at(-1).pensiones >= despues[0].pensiones && despues.length > 1) {
  throw new Error(`Después de ${max.anio} no bajaron: reescribir "Desde entonces bajaron"`);
}
// "se multiplicaron por 16": la razón redondeada, a menos de un cuarto
const multiplico = Math.round(max.pensiones / ini.pensiones);
if (Math.abs(max.pensiones / ini.pensiones - multiplico) > 0.25) throw new Error(`Se multiplicaron por ${(max.pensiones / ini.pensiones).toFixed(2)}: reescribir`);
const millones = n1(max.pensiones / 1e6);

// Norte: NOA y NEA (los mismos de guion-voz-natalidad-provincias.mjs)
const NORTE = new Set(["38", "66", "90", "10", "86", "46", "34", "22", "54", "18"]);

const p = d.provincias; // de la proporción más alta a la más baja (preparar-pensiones-invalidez.mjs)
if (p.length !== 24) throw new Error(`Hay ${p.length} jurisdicciones y no 24: reescribir`);

// Las cuatro más altas, sin empate con la quinta, todas en el norte
const CUATRO = 4;
if (n1(p[CUATRO - 1].valor) === n1(p[CUATRO].valor)) throw new Error("La cuarta y la quinta empatan: reescribir");
const cuatro = p.slice(0, CUATRO).reverse(); // en el orden en que entran sus rótulos: de la más baja de las cuatro a la más alta
if (!cuatro.every((x) => NORTE.has(x.codigo))) throw new Error(`Las ${CUATRO} más altas no están todas en el norte: reescribir`);

// La más alta y la más baja, sin empate
const [mayor, segunda] = p;
if (n1(mayor.valor) === n1(segunda.valor)) throw new Error("Las dos más altas empatan: reescribir");
const [anteultima, menor] = p.slice(-2);
if (n1(menor.valor) === n1(anteultima.valor)) throw new Error("Las dos más bajas empatan: reescribir");

// "más de 3 veces la proporción del país": la parte entera, con al menos cinco centésimos de más y menos de media vez
const razon = mayor.valor / d.paisCada1000;
const veces = Math.floor(razon);
if (veces < 2 || razon - veces < 0.05 || razon - veces >= 0.5) throw new Error(`${mayor.nombre} tiene ${razon.toFixed(2)} veces la proporción del país: reescribir "más de ${veces} veces"`);

const frases = [
  { parte: "serie", id: "pregunta", texto: PREGUNTAS.serie },
  {
    parte: "serie",
    id: "crecieron",
    texto: `En ${ini.anio}, ${Math.round(ini.pensiones / 1000)} mil por mes. En ${max.anio}, ${millones} millones: se multiplicaron por ${multiplico}. Desde entonces bajaron.`,
  },
  {
    parte: "serie",
    id: "que",
    texto: "Son las que se conocen como pensiones por discapacidad: las paga ANSES a quienes no pueden trabajar por una incapacidad y no tienen otros ingresos que alcancen.",
  },
  { parte: "mapa", id: "pregunta", texto: PREGUNTAS.mapa },
  { parte: "mapa", id: "pais", texto: `En ${d.provMes} de ${d.provAnio}, en el país había ${n1(d.paisCada1000)} cada mil habitantes.` },
  { parte: "mapa", id: "menor", texto: `La proporción más baja es la de ${menor.nombre}: ${n1(menor.valor)}.` },
  { parte: "mapa", id: "dondeMas", texto: `Las más altas están en el norte: ${lista(cuatro.map((x) => x.nombre))}.` },
  { parte: "mapa", id: "mayor", texto: `En ${mayor.nombre} hay ${n1(mayor.valor)} cada mil: más de ${veces} veces la proporción del país.` },
  { parte: "mapa", id: "limite", texto: "Estas cifras cuentan pensiones nacionales, no cuántas personas tienen una discapacidad." },
  { parte: "cierre", id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// Natalidad40: 114 palabras en 45 s con la voz elegida (Claudio Antoci a 1,12)
const segundos = Math.round((palabras / 114) * 45);

writeFileSync(
  join(video, "src", "datos", "pensiones-invalidez-voz.json"),
  JSON.stringify(
    { provAnio: d.provAnio, provMes: d.provMes, cuatro: cuatro.map((x) => x.codigo), mayor: mayor.codigo, menor: menor.codigo, veces, ini: ini.anio, max: max.anio, multiplico, preguntas: PREGUNTAS, frases },
    null,
    2,
  ) + "\n",
);

const PARTES = { serie: "Cada año", mapa: "El mapa", cierre: "Cierre" };
const md = `# Voz: ¿Cuántas pensiones por invalidez paga el Estado?

Lo escribe \`node scripts/guion-voz-pensiones-invalidez.mjs\` con los datos de ${d.provMes} de ${d.provAnio}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}
`;
writeFileSync(join(video, "guiones", "pensiones-invalidez-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
