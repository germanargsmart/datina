// Escribe el texto de la voz del video "¿En qué jurisdicciones bajó más la natalidad?" (pedido del autor del
// 12 de diciembre de 2026: el video nuevo con el mapa gris con degradé como primera versión), con las cifras de
// src/datos/natalidad.json (que arma preparar-natalidad.mjs desde el sitio). Ninguna cifra a mano: si el dato
// cambia, se corre otra vez y se vuelve a leer la voz. Cada frase se controla: si los datos dejan de decir lo que
// dice el texto, no se escribe.
// Uso, desde video/:  node scripts/guion-voz-natalidad-provincias.mjs
// Escribe: src/datos/natalidad-provincias-voz.json (las frases, que lee voz-elevenlabs.mjs) y
//          guiones/natalidad-provincias-voz.md (para leerlo)
// Después: node scripts/voz-elevenlabs.mjs natalidad-provincias claudio --velocidad 1.12
//          node scripts/editar-voz.mjs natalidad-provincias-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad.json"), "utf8"));

// Las mismas reglas que el sitio (src/estilo/textos.ts): un decimal, mitad hacia arriba, sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${n1(Math.abs(v))}%`;
// "y" pasa a "e" delante del sonido de la i (no delante de "hie" ni "hia")
const yE = (a, b) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;

// El título del video (el mismo de las maquetas: PREGUNTA en src/videos/lugares/Maquetas.tsx). El video controla
// que la voz empiece con él.
const PREGUNTA = "¿En qué jurisdicciones bajó más la natalidad?";

// Regiones para la frase de dónde más bajó. Norte: NOA y NEA. Sur: Patagonia sin La Pampa, que a veces se cuenta
// en ella y a veces no.
const NORTE = new Set(["38", "66", "90", "10", "86", "46", "34", "22", "54", "18"]);
const SUR = new Set(["58", "62", "26", "78", "94"]);

const p = d.provincias; // ordenadas de la que más bajó a la que menos (preparar-natalidad.mjs)
if (p.length !== 24) throw new Error(`Hay ${p.length} jurisdicciones y no 24: reescribir`);
if (p.some((x) => x.variacion >= 0)) throw new Error("La natalidad no bajó en las 24 jurisdicciones: reescribir");
const menorBaja = Math.min(...p.map((x) => Math.abs(x.variacion)));
const piso = Math.floor(menorBaja / 10) * 10;
if (piso < 10 || menorBaja === piso) throw new Error(`La menor baja es ${menorBaja}%: reescribir "más de ${piso}%"`);

// Las cuatro donde más bajó, sin empate con la quinta, y cada una en el norte o en el sur
const CUATRO = 4;
if (p[CUATRO - 1].variacion === p[CUATRO].variacion) throw new Error("La cuarta y la quinta empatan: reescribir");
const cuatro = p.slice(0, CUATRO).reverse(); // en el orden en que entran sus rótulos: de la que menos bajó a la que más
const norte = cuatro.filter((x) => NORTE.has(x.codigo));
const sur = cuatro.filter((x) => SUR.has(x.codigo));
if (norte.length + sur.length !== CUATRO || !norte.length || !sur.length) {
  throw new Error(`Las ${CUATRO} donde más bajó no están todas en el norte y en el sur: reescribir`);
}
const lista = (xs) => (xs.length === 1 ? xs[0].nombre : yE(xs.slice(0, -1).map((x) => x.nombre).join(", "), xs.at(-1).nombre));
const regiones = [
  { nombre: "el norte", xs: norte },
  { nombre: "el sur", xs: sur },
].sort((a, b) => cuatro.indexOf(a.xs[0]) - cuatro.indexOf(b.xs[0]));
const dondeMas = `Donde más bajó fue en ${regiones[0].nombre}, en ${lista(regiones[0].xs)}, y en ${regiones[1].nombre}, en ${lista(regiones[1].xs)}.`;

// La mayor baja, sin empate con la segunda, y la menor, sin empate con la anterior (la frase de la menor la pidió el
// autor el 12/12/2026, al ver el texto)
const [mayor, segunda] = p;
if (mayor.variacion === segunda.variacion) throw new Error("Las dos mayores bajas empatan: reescribir");
const [anteultima, menor] = p.slice(-2);
if (menor.variacion === anteultima.variacion) throw new Error("Las dos menores bajas empatan: reescribir");

const frases = [
  { id: "pregunta", texto: PREGUNTA },
  {
    id: "todas",
    texto: `Contando los nacidos cada mil habitantes, entre ${d.anioPico} y ${d.anioUlt} bajó en las 24 jurisdicciones. En todas, más de ${piso}%.`,
  },
  { id: "menor", texto: `Donde menos bajó fue ${menor.nombre}: ${pct(menor.variacion)}.` },
  { id: "dondeMas", texto: dondeMas },
  {
    id: "mayor",
    texto: `En ${mayor.nombre}, la natalidad pasó de ${n1(mayor.ini)} nacidos cada mil habitantes en ${d.anioPico} a ${n1(mayor.fin)} en ${d.anioUlt}: ${pct(mayor.variacion)} menos, la baja más grande de las 24.`,
  },
  { id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// Natalidad40: 114 palabras en 45 s con la voz elegida (Claudio Antoci a 1,12)
const segundos = Math.round((palabras / 114) * 45);

writeFileSync(
  join(video, "src", "datos", "natalidad-provincias-voz.json"),
  JSON.stringify({ anioIni: d.anioPico, anioFin: d.anioUlt, cuatro: cuatro.map((x) => x.codigo), mayor: mayor.codigo, menor: menor.codigo, frases }, null, 2) + "\n",
);

const md = `# Voz: ¿En qué jurisdicciones bajó más la natalidad?

Lo escribe \`node scripts/guion-voz-natalidad-provincias.mjs\` con los datos de ${d.anioUlt}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}
`;
writeFileSync(join(video, "guiones", "natalidad-provincias-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
