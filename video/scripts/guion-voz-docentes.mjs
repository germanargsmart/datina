// Escribe el texto de la voz del video "Sueldo docente", frase por frase, con las cifras del sitio armado: la ficha
// "¿Cuánto cobra un maestro en cada provincia?" (un cargo de referencia: maestro de grado de primaria, jornada simple,
// 10 años de antigüedad, no el promedio de lo que cobran los docentes). Sin el cruce con Aprender: el autor lo sacó el
// 21 de diciembre de 2026.
// Ninguna cifra a mano: si el dato cambia, se corre otra vez. Si lo que dice una frase deja de ser cierto, el programa frena.
// Uso, desde video/:  node scripts/guion-voz-docentes.mjs            (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/guion-voz-docentes.mjs
// Lee: sitio/datos/salario_docente.csv, sitio/datos/fichas.js (resumen) y scripts/plantilla.html (la pregunta de la ficha)
// Escribe: src/datos/docentes-voz.json (las frases, que lee voz-elevenlabs.mjs) y guiones/docentes-voz.md
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = process.env.DATINA_RAIZ || join(video, "..");
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");
const tabla = (ruta) => {
  const [cab, ...filas] = leer(ruta).trim().split(/\r?\n/).map((l) => l.split(","));
  return filas.map((c) => Object.fromEntries(cab.map((k, i) => [k, c[i]])));
};
const fichas = leer("sitio/datos/fichas.js");
const R = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1)).resumen;
const plantilla = leer("scripts/plantilla.html");
const pregunta = (id) => plantilla.slice(plantilla.indexOf(`id="${id}"`)).match(/<h2>([^<]+)<\/h2>/)[1];

// Las mismas reglas que el sitio: mitad hacia arriba, un decimal y sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const r1 = (v) => Math.round(v * 10 + 1e-9) / 10;
const n1 = (v) => f1.format(r1(v)).replace(/,0$/, "");
// La plata en cifras completas, redondeadas a decenas de miles: la voz dice "un millón cuatrocientos mil pesos" y no
// "uno coma cuatro millones" (pedido del autor del 22 de diciembre de 2026)
const fMiles = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const pesos = (v) => `${fMiles.format(Math.round(v / 1e4) * 1e4)} pesos`;
const miles = (v) => `${Math.round(v / 1e3)} mil`;
const VECES = { 2: "el doble", 3: "el triple", 4: "el cuádruple" };
const aprox = (a, b) => {
  const r = a / b, e = Math.round(r), nombre = VECES[e] ?? `${e} veces`;
  if (Math.abs(r - e) < 0.05) return nombre;
  if (e - r >= 0.05 && e - r <= 0.2) return `casi ${nombre}`;
  if (r - e >= 0.05 && r - e <= 0.3) return `más ${nombre.replace(/^el /, "del ")}`;
  return `${n1(r)} veces`;
};
const conDe = (x) => (x.endsWith("veces") ? `${x} lo que` : `${x} de lo que`);

// ---- El sueldo de cada provincia -------------------------------------------------------------------------------------
const D = R.docentes;
const filas = tabla("sitio/datos/salario_docente.csv").map((r) => ({ codigo: r.codigo_indec, nombre: r.territorio, bruto: Number(r.bruto), extra: Number(r.extra || 0) }));
const pais = filas.find((f) => f.codigo === "00");
const prov = filas.filter((f) => f.codigo !== "00").sort((a, b) => b.bruto - a.bruto);
if (!pais || prov.length !== 24) throw new Error("La tabla del salario docente no tiene el país y las 24 jurisdicciones");
const top = prov[0], bajo = prov.at(-1);
if (top.nombre !== D.top[0] || bajo.nombre !== D.bajo[0]) throw new Error("La primera y la última no son las del resumen del sitio");
// la suma extraordinaria de la que más paga: el video la dice, y sin ella tiene que seguir primera
if (top.extra > 0 && top.bruto - top.extra <= prov[1].bruto) throw new Error(`Sin la suma extraordinaria, ${top.nombre} ya no es la que más paga: reescribir esa frase`);

// ---- La serie descontada la inflación -------------------------------------------------------------------------------
if (!(D.real_vs_ini < 0)) throw new Error("El salario real ya no está debajo del primer año: reescribir la frase del tiempo");
if (D.real_min_trim !== D.fonid_ini) throw new Error("El trimestre más bajo ya no es el primero sin el FONID: reescribir la frase del FONID");
if (Math.abs(D.var_real_12m) >= 2) throw new Error("En el último año el salario cambió más de 2%: reescribir \"casi no cambió\"");


const portada = `Mismo trabajo, ${aprox(top.bruto, bajo.bruto)} de sueldo.`;
const frases = [
  { id: "portada", texto: portada },
  { id: "pregunta", texto: pregunta("f-salario-docente") },
  { id: "cargo", texto: `Un maestro de grado con 10 años de antigüedad cobró en promedio ${pesos(pais.bruto)} brutos por mes en ${D.trim}.` },
  { id: "primera", texto: `Donde más se cobra es ${top.nombre}: ${pesos(top.bruto)}, ${aprox(top.bruto, pais.bruto)} del promedio del país.` },
  ...(top.extra > 0 ? [{ id: "extra", texto: `Con una suma extraordinaria de ${miles(top.extra)} pesos. Sin ella, igual sería la primera.` }] : []),
  { id: "ultima", texto: `En el otro extremo está ${bajo.nombre}, con ${pesos(bajo.bruto)}.` },
  { id: "veces", texto: `Un maestro de ${top.nombre} cobra ${conDe(aprox(top.bruto, bajo.bruto))} cobra uno de ${bajo.nombre}.` },
  { id: "gancho-tiempo", texto: "¿Y cobran más que antes?" },
  { id: "tiempo", texto: `Descontada la inflación, el sueldo promedio de un maestro está ${n1(Math.abs(D.real_vs_ini))}% debajo del de ${D.real_ini}.` },
  { id: "fonid", texto: `El peor momento fue ${D.real_min_trim}, el primer trimestre sin el Fondo Nacional de Incentivo Docente.` },
  { id: "anio", texto: `En el último año casi no cambió: ${n1(Math.abs(D.var_real_12m))}% ${D.var_real_12m < 0 ? "menos" : "más"}.` },
  { id: "publico", texto: "¿Cuánto cobra un maestro en tu provincia?" },
  { id: "sitio", texto: "Buscalo en datina.com.ar." },
];
// lo que el video escribe en pantalla, con las mismas palabras que la voz
const pantalla = {
  portada: { a: "Mismo trabajo,", b: aprox(top.bruto, bajo.bruto).toLocaleUpperCase("es"), c: "de sueldo" },
  provincias: prov.map((p) => ({ codigo: p.codigo, valor: p.bruto, extra: p.extra })),
  pais: pais.bruto,
};

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round((palabras / 150) * 60);
writeFileSync(join(video, "src", "datos", "docentes-voz.json"), JSON.stringify({ trimestre: D.trim, palabras, frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "docentes-voz.md"),
  `# Voz: ¿Cuánto cobra un maestro en cada provincia?\n\nLo escribe \`node scripts/guion-voz-docentes.mjs\` con el dato de ${D.trim}: no se edita a mano.\n\n` +
    `${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.\n\n${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}\n\n` +
    `## Fuentes, para la pantalla y la descripción\n\n- Sueldo: Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE), Secretaría de Educación, series del salario docente, ` +
    `e INDEC, índice de precios al consumidor. Es un cargo de referencia, no el promedio de lo que cobran los docentes. El país es el promedio ponderado de la fuente.\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
