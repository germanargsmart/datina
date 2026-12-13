// Escribe el texto que lee el autor para la voz del video de natalidad de 40 segundos, con las cifras sacadas
// de src/datos/natalidad.json (que arma preparar-natalidad.mjs desde el sitio). Ninguna cifra a mano:
// si el dato cambia, se corre otra vez y se vuelve a grabar.
// Uso, desde video/:  node scripts/guion-voz-natalidad.mjs
// Escribe: guiones/natalidad-40s-voz.md (para leer en voz alta) y src/datos/natalidad-voz.json (las frases,
// para alinear después la grabación con las escenas).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad.json"), "utf8"));

// Las mismas reglas que el sitio: un decimal, mitad hacia arriba, sin ",0" ("12%" y no "12,0%").
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${n1(Math.abs(v))}%`;
// Para la voz, los nacimientos en miles redondos ("777 mil"): en pantalla va la cifra exacta.
const miles = (v) => `${Math.round(v / 1000)} mil`;

const bajan = d.provincias.filter((p) => p.variacion < 0);
const masBaja = d.provincias[0];
if (d.caida >= 0) throw new Error("Los nacimientos no bajaron: reescribir el texto");
if (d.ocdeUlt !== d.anioUlt) throw new Error(`La OCDE llega a ${d.ocdeUlt} y el país a ${d.anioUlt}: reescribir la frase de la OCDE`);
// La frase de las edades (decisión del autor del 12/12/2026, "B", en lugar de la de las madres menores de 20, que
// quedaba sin contexto): dice que bajó en todas las edades, más cuanto más baja la edad, y qué grupo tenía más
// nacimientos cada año. Si los datos dejan de decir eso, el guion no se escribe. Sin "madre": el 13/12/2026 el autor
// pidió no decirlo y eligió "más cuanto más baja la edad" (la misma frase que NatalidadCompleto).
if (d.edades.some((e) => e.variacion >= 0)) throw new Error("Los nacimientos no bajaron en todas las edades: reescribir");
if (d.edades.some((e, i) => i > 0 && e.variacion < d.edades[i - 1].variacion)) {
  throw new Error("La baja no es más fuerte cuanto más baja la edad: reescribir");
}
const mayor = (clave) => d.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [mayorIni, mayorFin] = [mayor("ini"), mayor("fin")];
if (mayorIni === mayorFin) throw new Error("El grupo con más nacimientos es el mismo los dos años: reescribir");

const enLas24 =
  bajan.length === 24 ? "en las 24 jurisdicciones" : `en ${bajan.length} de las 24 jurisdicciones`;

const frases = [
  { id: "pregunta", texto: `${d.pregunta} En la Argentina, cada vez menos.` },
  {
    id: "cifras",
    texto: `En ${d.anioPico} se registraron ${miles(d.pico)} nacimientos. En ${d.anioUlt}, ${miles(d.nUlt)}.`,
  },
  { id: "baja", texto: `Es una baja de ${pct(d.caida)} en ${d.anioUlt - d.anioPico} años.` },
  {
    id: "provincias",
    texto: `Contando cada mil habitantes, la natalidad bajó ${enLas24}. Donde más cayó fue ${masBaja.nombre}: ${pct(masBaja.variacion)} menos.`,
  },
  { id: "ocde", texto: `En los 38 países de la OCDE, juntos, la baja en esos años fue de ${pct(d.ocdeCaida)}.` },
  {
    id: "edades",
    texto: `¿En qué edades bajó más? En todas, y más cuanto más baja la edad. ¿A qué edad se tienen hijos hoy? En ${d.anioPico}, el grupo con más nacimientos era el de ${mayorIni.voz} años. En ${d.anioUlt}, el de ${mayorFin.voz}.`,
  },
  { id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// A un ritmo de narración tranquilo (unas 150 palabras por minuto) 40 segundos son unas 100 palabras.
const segundos = Math.round((palabras / 150) * 60);

writeFileSync(
  join(video, "src", "datos", "natalidad-voz.json"),
  JSON.stringify({ anioUlt: d.anioUlt, palabras, frases }, null, 2) + "\n",
);

const md = `# Voz: ¿Cuántos chicos nacen por año? (40 segundos)

Texto para leer en voz alta. Lo escribe \`node scripts/guion-voz-natalidad.mjs\` con los datos de ${d.anioUlt}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a grabar.

${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.

${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}

## Cómo grabar

Igual que la grabación de salarios: iPhone en Notas de voz con calidad Sin pérdida, cuarto sin eco, el teléfono a un palmo de la boca, un segundo de pausa entre frases (si una sale mal, repetirla entera), ritmo de charla y las cifras un poco más despacio.

Guardar el archivo en \`video/public/voz/natalidad-40s.m4a\`. Esa carpeta no se sube a git (decisión del autor del 11 de diciembre de 2026).
`;
writeFileSync(join(video, "guiones", "natalidad-40s-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
