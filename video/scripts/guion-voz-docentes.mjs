// Escribe el texto de la voz del video "Sueldo docente", frase por frase, con las cifras del sitio armado: la ficha
// "¿Cuánto cobra un maestro en cada provincia?" (un cargo de referencia: maestro de grado de primaria, jornada simple,
// 10 años de antigüedad, no el promedio de lo que cobran los docentes) y, en el cierre, un cruce con Aprender que el sitio
// no publica: el sueldo de cada provincia en el trimestre de septiembre del año de la prueba contra el porcentaje de chicos
// de 6° grado con nivel satisfactorio o avanzado en matemática. Con la misma escala de fuerza que el sitio (fuerza() de
// scripts/datina.js), y diciendo que una relación no dice qué causa qué.
// Ninguna cifra a mano: si el dato cambia, se corre otra vez. Si lo que dice una frase deja de ser cierto, el programa frena.
// Uso, desde video/:  node scripts/guion-voz-docentes.mjs            (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/guion-voz-docentes.mjs
// Lee: sitio/datos/salario_docente.csv, sitio/datos/salario_docente_serie.csv, sitio/datos/aprender_provincias.csv,
//      sitio/datos/fichas.js (resumen) y scripts/plantilla.html (la pregunta de la ficha)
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
const millones = (v) => `${n1(v / 1e6)} millones`;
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
const fuerza = (r) => { const a = Math.abs(Number(r.toFixed(2))); return a >= 0.6 ? "fuerte" : a >= 0.4 ? "moderada" : a >= 0.2 ? "débil" : "casi nula"; };
const correlacion = (xs, ys) => {
  const m = (v) => v.reduce((s, x) => s + x, 0) / v.length, mx = m(xs), my = m(ys);
  let sxy = 0, sxx = 0, syy = 0;
  xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
  return sxy / Math.sqrt(sxx * syy);
};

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

// ---- El cruce con Aprender -------------------------------------------------------------------------------------------
const A = R.aprender;
if (!/^6/.test(A.nivel)) throw new Error(`Aprender ${A.anio} ya no es de 6° grado: reescribir el cruce`);
const ap = new Map(tabla("sitio/datos/aprender_provincias.csv").map((r) => [r.codigo_indec, Number(r.mat_logra)]));
const perCruce = `${A.anio}-09`;
const sueldoCruce = new Map(tabla("sitio/datos/salario_docente_serie.csv").filter((r) => r.periodo === perCruce && r.codigo_indec !== "00").map((r) => [r.codigo_indec, Number(r.bruto_real)]));
if (sueldoCruce.size !== 24 || ap.size !== 24) throw new Error(`Faltan jurisdicciones en el salario de ${perCruce} o en Aprender ${A.anio}`);
const cods = [...sueldoCruce.keys()];
const r = correlacion(cods.map((c) => sueldoCruce.get(c)), cods.map((c) => ap.get(c)));
const topCruce = cods.reduce((a, c) => (sueldoCruce.get(c) > sueldoCruce.get(a) ? c : a));
const puesto = 1 + cods.filter((c) => ap.get(c) > ap.get(topCruce)).length;
const nombreCruce = filas.find((f) => f.codigo === topCruce).nombre;
if (fuerza(r) !== "casi nula" || puesto <= 12) throw new Error(`El cruce cambió (r = ${r.toFixed(2)}, ${nombreCruce} en el puesto ${puesto}): reescribir el final`);

const portada = `Mismo trabajo, ${aprox(top.bruto, bajo.bruto)} de sueldo.`;
const frases = [
  { id: "portada", texto: portada },
  { id: "pregunta", texto: pregunta("f-salario-docente") },
  { id: "cargo", texto: `Un maestro de grado con 10 años de antigüedad cobró en promedio ${millones(pais.bruto)} de pesos brutos por mes en ${D.trim}.` },
  { id: "primera", texto: `Donde más se cobra es ${top.nombre}: ${millones(top.bruto)}, ${aprox(top.bruto, pais.bruto)} del promedio del país.` },
  ...(top.extra > 0 ? [{ id: "extra", texto: `Con una suma extraordinaria de ${miles(top.extra)} pesos. Sin ella, igual sería la primera.` }] : []),
  { id: "ultima", texto: `En el otro extremo está ${bajo.nombre}, con ${millones(bajo.bruto)}.` },
  { id: "veces", texto: `Un maestro de ${top.nombre} cobra ${conDe(aprox(top.bruto, bajo.bruto))} cobra uno de ${bajo.nombre}.` },
  { id: "gancho-tiempo", texto: "¿Y cobran más que antes?" },
  { id: "tiempo", texto: `Descontada la inflación, el sueldo promedio de un maestro está ${n1(Math.abs(D.real_vs_ini))}% debajo del de ${D.real_ini}.` },
  { id: "fonid", texto: `El peor momento fue ${D.real_min_trim}, el primer trimestre sin el Fondo Nacional de Incentivo Docente.` },
  { id: "anio", texto: `En el último año casi no cambió: ${n1(Math.abs(D.var_real_12m))}% ${D.var_real_12m < 0 ? "menos" : "más"}.` },
  { id: "gancho-cruce", texto: "¿Las provincias que pagan más tienen mejores resultados?" },
  { id: "cruce", texto: `En ${A.anio}, ${nombreCruce} era la que más pagaba. En la prueba Aprender de ese año, en matemática de sexto grado, quedó en el puesto ${puesto} de 24.` },
  { id: "relacion", texto: "Entre las 24, la relación entre el sueldo del maestro y el resultado es casi nula." },
  { id: "causa", texto: "Lo que sale en una prueba depende de muchas cosas. Y una relación no dice qué causa qué." },
  { id: "publico", texto: "¿Cuánto cobra un maestro en tu provincia?" },
  { id: "sitio", texto: "Buscalo en datina.com.ar." },
];
// lo que el video escribe en pantalla, con las mismas palabras que la voz
const pantalla = {
  portada: { a: "Mismo trabajo,", b: aprox(top.bruto, bajo.bruto).toLocaleUpperCase("es"), c: "de sueldo" },
  provincias: prov.map((p) => ({ codigo: p.codigo, valor: p.bruto, extra: p.extra })),
  pais: pais.bruto,
  cruce: { periodo: perCruce, r: Number(r.toFixed(2)), puntos: cods.map((c) => ({ codigo: c, sueldo: sueldoCruce.get(c), aprender: ap.get(c) })) },
};

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round((palabras / 150) * 60);
writeFileSync(join(video, "src", "datos", "docentes-voz.json"), JSON.stringify({ trimestre: D.trim, palabras, frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "docentes-voz.md"),
  `# Voz: ¿Cuánto cobra un maestro en cada provincia?\n\nLo escribe \`node scripts/guion-voz-docentes.mjs\` con el dato de ${D.trim} y Aprender ${A.anio}: no se edita a mano.\n\n` +
    `${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.\n\n${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}\n\n` +
    `## Fuentes, para la pantalla y la descripción\n\n- Sueldo: Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE), Secretaría de Educación, series del salario docente, ` +
    `e INDEC, índice de precios al consumidor. Es un cargo de referencia, no el promedio de lo que cobran los docentes. El país es el promedio ponderado de la fuente.\n` +
    `- Cruce: el sueldo de ${perCruce.replace(/-09$/, "")} (trimestre de septiembre, descontada la inflación) contra Aprender ${A.anio}, ${A.nivel}, porcentaje con nivel satisfactorio ` +
    `o avanzado en matemática. Correlación de ${String(r.toFixed(2)).replace(".", ",")} entre las 24 jurisdicciones (${fuerza(r)}, con la escala del sitio). El sitio no publica este cruce: es solo del video.\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s (r = ${r.toFixed(2)})`);
frases.forEach((f) => console.log(`- ${f.texto}`));
