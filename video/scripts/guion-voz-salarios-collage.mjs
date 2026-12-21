// Escribe el texto de la voz del video "Salarios collage" (SalariosCollage), escena por escena, con las cifras de
// src/datos/salarios.json (que arma preparar-salarios.mjs desde el sitio). Ninguna cifra a mano: si el dato cambia,
// se corre otra vez y se vuelve a generar la voz.
// Uso, desde video/:  node scripts/guion-voz-salarios-collage.mjs
// Escribe: src/datos/salarios-collage-voz.json (las frases, que lee voz-elevenlabs.mjs) y guiones/salarios-collage-voz.md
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
const L = d.largo;
if (L.vsIni <= 0 || L.vsMax >= 0) throw new Error("La serie larga cambió: reescribir las frases del tiempo");

// "casi el triple" en vez de "2,9 veces" (pedido del autor del 21 de diciembre de 2026): a menos de 0,05 de un entero
// es "el doble", "el triple"; entre 0,05 y 0,2 por debajo, "casi"; si no, la cifra con un decimal.
const VECES = { 2: "el doble", 3: "el triple", 4: "el cuádruple" };
const aprox = (a, b) => {
  const r = a / b, e = Math.round(r), nombre = VECES[e] ?? `${e} veces`;
  if (Math.abs(r - e) < 0.05) return nombre;
  if (e - r >= 0.05 && e - r <= 0.2) return `casi ${nombre}`;
  return `${n1(r)} veces`;
};
const conDe = (x) => (x.endsWith("veces") ? `${x} lo que` : `${x} que`); // "casi el triple que", "2,4 veces lo que"

// Las regiones del INDEC. CABA va aparte: es el Gran Buenos Aires
const REGION = { patagonia: [...PATAGONIA], norte: ["10", "38", "46", "66", "86", "90", "18", "22", "34", "54"], cuyo: ["50", "70", "74"], centro: ["06", "14", "30", "42", "82"], caba: ["02"] };
const region = (cod) => Object.keys(REGION).find((k) => REGION[k].includes(cod));
const encima = d.provincias.filter((p) => p.valor > d.pais);
const patEncima = encima.filter((p) => region(p.codigo) === "patagonia").length;
const otrasEncima = encima.filter((p) => region(p.codigo) !== "patagonia");
if (patEncima !== REGION.patagonia.length || otrasEncima.length !== 1 || otrasEncima[0].codigo !== "02")
  throw new Error("Las que superan el promedio ya no son las cinco de la Patagonia y CABA: reescribir la frase de las barras");
// las que menos pagan, desde abajo, mientras sigan siendo del norte
let nNorte = 0;
for (const p of [...d.provincias].reverse()) {
  if (region(p.codigo) !== "norte") break;
  nNorte++;
}
const NUMEROS = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
if (nNorte < 3) throw new Error("Las que menos pagan ya no son del norte: reescribir la frase de las regiones");
const norte = [...d.provincias].reverse().slice(0, nNorte).map((p) => p.codigo);

const portada = `Mismo país, ${aprox(primera.valor, ultima.valor)} de sueldo.`;
const frases = [
  { id: "portada", texto: portada },
  { id: "pregunta", texto: `${d.pregunta}` },
  { id: "pais", texto: `En todo el país, el salario bruto promedio fue de ${millones(d.pais)} de pesos por mes en ${d.mes}.` },
  { id: "primera", texto: `Donde más se gana es ${primera.nombre}: ${millones(primera.valor)}, ${aprox(primera.valor, d.pais)} del promedio del país.` },
  ...(todasPatagonia
    ? [{ id: "patagonia", texto: `Le siguen ${d.provincias[1].nombre}, ${d.provincias[2].nombre} y ${d.provincias[3].nombre}: las cuatro que más pagan están en la Patagonia.` }]
    : []),
  { id: "ultima", texto: `En el otro extremo, donde menos se gana es ${ultima.nombre}: ${millones(ultima.valor)}.` },
  { id: "veces", texto: `En ${primera.nombre} se gana ${conDe(aprox(primera.valor, ultima.valor))} en ${ultima.nombre}.` },
  { id: "barras", texto: `De las 24 jurisdicciones, solo ${encima.length} superan el promedio del país: las ${NUMEROS[patEncima]} de la Patagonia y CABA.` },
  { id: "regiones", texto: `El centro, Cuyo y el norte quedan debajo. Y las ${NUMEROS[nNorte]} que menos pagan están todas en el norte.` },
  { id: "gancho", texto: "¿Y se gana más que antes?" },
  { id: "tiempo", texto: `Si descontamos la inflación, hoy el sueldo promedio compra ${n1(L.vsIni)}% más que en ${L.iniMes}.` },
  { id: "maximo", texto: `Pero está ${n1(Math.abs(L.vsMax))}% debajo de su mejor momento, en ${L.maxMes}.` },
  // el final lleva a la página de cada provincia (salarios-en-<provincia>), elegido por el autor el 21 de diciembre de 2026
  { id: "publico", texto: "¿Cuánto se gana en tu provincia?" },
  { id: "sitio", texto: "Buscala en datina.com.ar." },
];
// lo que el video escribe en pantalla, con las mismas palabras que la voz
const pantalla = {
  portada: { a: "Mismo país,", b: aprox(primera.valor, ultima.valor).toLocaleUpperCase("es"), c: "de sueldo" },
  vecesPais: `${aprox(primera.valor, d.pais).replace(/^./, (c) => c.toUpperCase())} del promedio`,
  fraseVeces: `En ${primera.nombre} se gana ${conDe(aprox(primera.valor, ultima.valor))} en ${ultima.nombre}`,
  tiempo: `Si descontamos la inflación, hoy el sueldo promedio compra ${n1(L.vsIni)}% más que en ${L.iniMes}.`,
  encima: encima.map((p) => p.codigo),
  norte,
};

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round((palabras / 150) * 60);
writeFileSync(join(video, "src", "datos", "salarios-collage-voz.json"), JSON.stringify({ mes: d.mesIso, palabras, frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "salarios-collage-voz.md"),
  `# Voz: Salarios collage\n\nLo escribe \`node scripts/guion-voz-salarios-collage.mjs\` con el dato de ${d.mes}: no se edita a mano.\n\n${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.\n\n${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
