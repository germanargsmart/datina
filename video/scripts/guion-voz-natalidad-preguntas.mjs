// Escribe el texto de la voz de la versión de natalidad con una sola pregunta (pedido del autor del 14 de diciembre de
// 2026: "pasá al de natalidad" con el modelo del petróleo). Una sola pregunta al comienzo, un hilo sin preguntas en el
// medio (el país, las jurisdicciones, la OCDE y las edades), un cierre que empieza con "Entonces", el límite de los
// datos, una pregunta para los comentarios y el llamado a Datina. El autor aprobó este texto antes de grabarlo. Sin
// "Si vivís en..." (le quedó raro en el petróleo) y sin "madre" (pedido del 13/12/2026).
//
// Las frases y sus controles salen de guion-voz-natalidad-completo.mjs (NatalidadCompleto), que no se toca. Ninguna
// cifra a mano: todo sale de src/datos/natalidad.json (preparar-natalidad.mjs). Si los datos dejan de decir lo que dice
// el texto, no se escribe.
//
// Uso, desde video/:  node scripts/guion-voz-natalidad-preguntas.mjs
// Escribe: src/datos/natalidad-preguntas-voz.json y guiones/natalidad-preguntas-voz.md
// Después: node scripts/voz-elevenlabs.mjs natalidad-preguntas claudio --velocidad 1.12
//          node scripts/editar-voz.mjs natalidad-preguntas-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad.json"), "utf8"));

// Las mismas reglas que el sitio (src/estilo/textos.ts): un decimal, mitad hacia arriba, sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${n1(Math.abs(v))}%`;
// Para la voz, los nacimientos en miles redondos ("777 mil"): en pantalla va la cifra exacta
const miles = (v) => `${Math.round(v / 1000)} mil`;
// "y" pasa a "e" delante del sonido de la i (no delante de "hie" ni "hia")
const yE = (a, b) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;

// Una sola pregunta, la de la ficha del sitio ("¿Cuántos chicos nacen por año?"): la voz le suma "en la Argentina"
if (!/^¿.+\?$/.test(d.pregunta)) throw new Error(`La pregunta de la ficha no es una pregunta: ${d.pregunta}`);
const PREGUNTA = d.pregunta;

// ─── El país ─────────────────────────────────────────────────────────────────────────────────────────────────
if (d.caida >= 0) throw new Error("Los nacimientos no bajaron: reescribir");
if (d.anioUlt - d.anioPico < 2) throw new Error("El período es muy corto para decir \"en N años\": reescribir");

// ─── Las provincias (los controles de guion-voz-natalidad-provincias.mjs) ─────────────────────────────────────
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
const [mayor, segunda] = p;
if (mayor.variacion === segunda.variacion) throw new Error("Las dos mayores bajas empatan: reescribir");
const [anteultima, menor] = p.slice(-2);
if (menor.variacion === anteultima.variacion) throw new Error("Las dos menores bajas empatan: reescribir");

// ─── La OCDE (los controles de guion-voz-natalidad.mjs) ──────────────────────────────────────────────────────
if (d.ocdeUlt !== d.anioUlt) throw new Error(`La OCDE llega a ${d.ocdeUlt} y el país a ${d.anioUlt}: reescribir "en esos mismos años"`);
if (d.ocdeCaida >= 0) throw new Error("Los nacimientos de la OCDE no bajaron: reescribir");
if (Math.abs(d.ocdeCaida) >= Math.abs(d.caida)) throw new Error("La OCDE bajó tanto o más que la Argentina: revisar la comparación");

// ─── Las edades (la frase B de Natalidad40, elegida por el autor el 12/12/2026, sin "madre": el 13/12/2026 el autor
// pidió no decirlo y eligió "más cuanto más baja la edad") ────────────────────────────────────────────────────────
if (d.edades.some((e) => e.variacion >= 0)) throw new Error("Los nacimientos no bajaron en todas las edades: reescribir");
if (d.edades.some((e, i) => i > 0 && e.variacion < d.edades[i - 1].variacion)) {
  throw new Error("La baja no es más fuerte cuanto más baja la edad: reescribir");
}
const masNacimientos = (clave) => d.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [grupoIni, grupoFin] = [masNacimientos("ini"), masNacimientos("fin")];
if (grupoIni === grupoFin) throw new Error("El grupo con más nacimientos es el mismo los dos años: reescribir");

// ─── El cierre: "casi a la mitad" y "casi el triple" ─────────────────────────────────────────────────────────────
const queda = d.nUlt / d.pico;
if (queda <= 0.5 || queda > 0.57) throw new Error(`En ${d.anioUlt} nacieron el ${(queda * 100).toFixed(1)}% de ${d.anioPico}: reescribir "casi a la mitad"`);
const veces = d.caida / d.ocdeCaida;
if (veces < 2.7 || veces >= 3) throw new Error(`La baja de la Argentina es ${veces.toFixed(2)} veces la de la OCDE: reescribir "casi el triple"`);

// ─── El texto que aprobó el autor el 14/12/2026 ─────────────────────────────────────────────────────────────────
const frases = [
  { parte: "pais", id: "pregunta", texto: `${PREGUNTA.slice(0, -1)} en la Argentina? Cada vez menos.` },
  {
    parte: "pais",
    id: "cifras",
    texto: `En ${d.anioPico} se registraron ${miles(d.pico)} nacimientos. En ${d.anioUlt}, ${miles(d.nUlt)}: ${pct(d.caida)} menos en ${d.anioUlt - d.anioPico} años.`,
  },
  {
    parte: "provincias",
    id: "todas",
    texto: `Y pasó en todo el país: contando los nacidos cada mil habitantes, la natalidad bajó en las 24 jurisdicciones, en todas más de ${piso}%.`,
  },
  {
    parte: "provincias",
    id: "extremos",
    texto: `Donde menos bajó fue ${menor.nombre}: ${pct(menor.variacion)}. Donde más, en ${regiones[0].nombre}, en ${lista(regiones[0].xs)}, y en ${regiones[1].nombre}, en ${lista(regiones[1].xs)}.`,
  },
  {
    parte: "provincias",
    id: "mayor",
    texto: `En ${mayor.nombre} pasó de ${n1(mayor.ini)} nacidos cada mil habitantes en ${d.anioPico} a ${n1(mayor.fin)} en ${d.anioUlt}: ${pct(mayor.variacion)} menos, la baja más grande de las 24.`,
  },
  { parte: "ocde", id: "ocde", texto: `En los 38 países de la OCDE, juntos, los nacimientos bajaron ${pct(d.ocdeCaida)} en esos mismos años.` },
  { parte: "edades", id: "todas", texto: "Y bajaron en todas las edades, más cuanto más baja la edad." },
  {
    parte: "edades",
    id: "grupo",
    texto: `En ${d.anioPico}, el grupo con más nacimientos era el de ${grupoIni.voz} años. En ${d.anioUlt}, el de ${grupoFin.voz}.`,
  },
  {
    parte: "cierre",
    id: "repaso",
    texto: `Entonces: en ${d.anioUlt - d.anioPico} años los nacimientos bajaron casi a la mitad, en las 24 jurisdicciones y en todas las edades, y casi el triple que en la OCDE.`,
  },
  { parte: "cierre", id: "limite", texto: "Estos datos muestran cuánto bajaron los nacimientos, no sus causas." },
  { parte: "cierre", id: "comentarios", texto: "¿Vos por qué creés que nacen menos chicos? Dejá tu respuesta en los comentarios." },
  { parte: "cierre", id: "datina", texto: "Conocé más datos de tu provincia en Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// Las dos voces leídas con Claudio Antoci a 1,12: 114 palabras en 45 s y 89 en 36,2 s
const segundos = Math.round(palabras * 0.4);

writeFileSync(
  join(video, "src", "datos", "natalidad-preguntas-voz.json"),
  JSON.stringify(
    {
      anioIni: d.anioPico,
      anioFin: d.anioUlt,
      pregunta: PREGUNTA,
      cuatro: cuatro.map((x) => x.codigo),
      mayor: mayor.codigo,
      menor: menor.codigo,
      piso,
      grupoIni: grupoIni.nombre,
      grupoFin: grupoFin.nombre,
      frases,
    },
    null,
    2,
  ) + "\n",
);

const PARTES = { pais: "El país", provincias: "Las jurisdicciones", ocde: "La OCDE", edades: "Las edades", cierre: "Entonces" };
const md = `# Voz: natalidad, con una sola pregunta

Lo escribe \`node scripts/guion-voz-natalidad-preguntas.mjs\` con los datos de ${d.anioUlt}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}
`;
writeFileSync(join(video, "guiones", "natalidad-preguntas-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
