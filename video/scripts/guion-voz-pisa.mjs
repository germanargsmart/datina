// Escribe el texto de la voz del video "PISA y Aprender", frase por frase, con las cifras del sitio armado: la ficha
// "¿Qué puntaje saca la Argentina en las pruebas PISA?" y, para las provincias, "¿Cuántos chicos de 6° grado tienen un
// nivel satisfactorio en Aprender?". PISA no tiene resultados por provincia en el sitio: el video lo dice y pasa a Aprender,
// que es otra prueba (otra edad, otra escala). Nunca se comparan entre sí.
// El 22 de diciembre de 2026 el autor pidió explicar qué es cada prueba y "tener sensibilidad en el tema y ser
// objetivo": la voz dice qué es PISA (una muestra de chicos de 15 años que van a la escuela), que la OCDE reúne sobre
// todo a países de ingresos altos, qué es Aprender (censal en 2025, con lo que dice el sitio en Para entender los
// datos) y sus cuatro niveles, y cierra con que los datos muestran diferencias, no sus causas. Sin "casi el doble".
// Ninguna cifra a mano: si el dato cambia, se corre otra vez. Si lo que dice una frase deja de ser cierto, el programa frena.
// Uso, desde video/:  node scripts/guion-voz-pisa.mjs            (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/guion-voz-pisa.mjs
// Lee: sitio/datos/pisa_argentina_ocde.csv, sitio/datos/aprender_provincias.csv, sitio/datos/fichas.js (resumen) y
//      scripts/plantilla.html (las preguntas de las fichas) y datos/manual/explicadores.json (qué es Aprender y Neuquén)
// Escribe: src/datos/pisa-voz.json (las frases, que lee voz-elevenlabs.mjs) y guiones/pisa-voz.md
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

// Las mismas reglas que el sitio: mitad hacia arriba, un decimal en los porcentajes y sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const r1 = (v) => Math.round(v * 10 + 1e-9) / 10;
const n1 = (v) => f1.format(r1(v)).replace(/,0$/, "");
const n0 = (v) => String(Math.round(r1(v) + 1e-9));
// "uno de cada cinco" si el porcentaje queda a menos de un punto de 100/n, "casi uno de cada tres" si queda entre uno y
// tres puntos por debajo. Si no, frena
const unoDeCada = (pct) => {
  const n = Math.round(100 / pct), falta = 100 / n - pct;
  const NOMBRE = { 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete", 8: "ocho", 9: "nueve", 10: "diez" };
  if (NOMBRE[n] && Math.abs(falta) < 1) return `uno de cada ${NOMBRE[n]}`;
  if (NOMBRE[n] && falta >= 1 && falta <= 3) return `casi uno de cada ${NOMBRE[n]}`;
  throw new Error(`${pct}% no se puede decir como "uno de cada": reescribir la frase`);
};

// ---- PISA: la Argentina y el promedio de la OCDE --------------------------------------------------------------------
const P = R.pisa;
const pisa = tabla("sitio/datos/pisa_argentina_ocde.csv").map((r) => ({
  anio: Number(r.anio), mat: r.arg_mat === "" ? null : Number(r.arg_mat), ocde: r.ocde_mat === "" ? null : Number(r.ocde_mat),
}));
const conMat = pisa.filter((r) => r.mat !== null && r.ocde !== null);
const ult = conMat.at(-1), ant = conMat.at(-2), pri = conMat[0];
if (ult.anio !== P.anio || ant.anio !== P.anio_prev) throw new Error("La tabla de PISA y el resumen del sitio no hablan de los mismos años");
if (Math.round(ult.mat) !== P.mat || Math.round(ult.ocde) !== P.ocde_mat) throw new Error("La tabla de PISA y el resumen no dan el mismo puntaje");
// la portada: el puntaje más bajo de la Argentina en matemática de toda la serie
if (conMat.some((r) => r !== ult && r.mat <= ult.mat)) throw new Error("El último puntaje en matemática ya no es el más bajo de la serie: reescribir la portada");
if (!(P.var_mat < 0 && P.var_lec < 0 && P.var_cie < 0)) throw new Error("No bajaron las tres materias: reescribir la frase de lectura y ciencias");
const bajaOcde = ant.ocde - ult.ocde;
const bajaArgLarga = pri.mat - ult.mat, bajaOcdeLarga = pri.ocde - ult.ocde;
if (!(bajaOcde > 0)) throw new Error("La OCDE ya no bajó frente a la edición anterior: reescribir la parte de la OCDE");
if (!(bajaOcdeLarga > bajaArgLarga && bajaArgLarga > 0)) throw new Error("Desde la primera edición la OCDE ya no bajó más que la Argentina: reescribir el giro");
const brechaIni = pri.ocde - pri.mat, brechaUlt = ult.ocde - ult.mat;
if (Math.round(brechaUlt) !== P.dif_mat) throw new Error("La distancia con la OCDE no da la del resumen del sitio");

// ---- Aprender: las provincias ---------------------------------------------------------------------------------------
const A = R.aprender;
const ap = tabla("sitio/datos/aprender_provincias.csv").map((r) => ({ codigo: r.codigo_indec, nombre: r.territorio, logra: Number(r.mat_logra), debajo: Number(r.mat_debajo) }))
  .sort((a, b) => b.logra - a.logra);
if (ap.length !== 24) throw new Error("La tabla de Aprender no tiene las 24 jurisdicciones");
const top = ap[0], bajo = ap.at(-1);
if (top.nombre !== A.top || bajo.nombre !== A.low) throw new Error("La primera y la última de Aprender no son las del resumen del sitio");
if (!/^6/.test(A.nivel)) throw new Error(`Aprender ${A.anio} ya no es de 6° grado: reescribir las frases de Aprender`);

// Lo que la voz dice de Aprender sale de "Para entender los datos" del sitio: si el texto cambia, el programa frena
const EXP = JSON.parse(leer("datos/manual/explicadores.json"));
const expTexto = JSON.stringify(EXP.diagnostico ?? {});
if (!expTexto.includes(`En ${A.anio} se aplicó de manera censal a estudiantes de 6° grado`)) throw new Error(`El sitio ya no dice que Aprender ${A.anio} fue censal en 6° grado: reescribir la frase de Aprender`);
const neuquenInformativo = /En Neuquén la participación quedó por debajo del umbral mínimo de representatividad/.test(expTexto);
if (!ap.some((p) => p.codigo === "58")) throw new Error("La tabla de Aprender no tiene a Neuquén");
if (bajo.codigo === "58" || top.codigo === "58") throw new Error("Neuquén es un extremo y su dato es solo informativo: reescribir la frase de los extremos");

const NUM = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const portada = "El puntaje más bajo de la Argentina en matemática.";
const frases = [
  { id: "portada", texto: portada },
  { id: "pregunta", texto: pregunta("f-pisa") },
  { id: "que-es", texto: "PISA es la prueba internacional de la OCDE: la rinde una muestra de chicos de 15 años que van a la escuela." },
  { id: "puntaje", texto: `En ${P.anio}, la Argentina sacó ${P.mat} puntos en matemática. El promedio de la OCDE, que reúne sobre todo a países de ingresos altos, fue de ${P.ocde_mat}.` },
  { id: "baja", texto: `Son ${n0(-P.var_mat)} puntos menos que en ${P.anio_prev}: el más bajo de las ${NUM[conMat.length]} ediciones desde ${pri.anio}.` },
  { id: "materias", texto: `En lectura y en ciencias también bajó: ${n0(-P.var_lec)} y ${n0(-P.var_cie)} puntos.` },
  { id: "gancho-ocde", texto: "¿Le pasó solo a la Argentina?" },
  { id: "ocde", texto: `No. El promedio de la OCDE también bajó: ${n0(bajaOcde)} puntos en matemática frente a ${P.anio_prev}.` },
  { id: "giro", texto: `Y desde ${pri.anio} bajó más que la Argentina: ${n0(bajaOcdeLarga)} puntos contra ${n0(bajaArgLarga)}.` },
  { id: "brecha", texto: `Por eso la distancia pasó de ${n0(brechaIni)} a ${n0(brechaUlt)} puntos. Se achicó, pero no porque la Argentina mejorara.` },
  { id: "gancho-provincias", texto: "¿Y en las provincias?" },
  { id: "aprender", texto: `PISA mide al país entero. Para las provincias está Aprender, la prueba nacional, que en ${A.anio} se tomó a todo sexto grado.` },
  { id: "niveles", texto: "Cada chico queda en uno de cuatro niveles: debajo del básico, básico, satisfactorio o avanzado." },
  { id: "pais", texto: `En matemática, ${n1(A.mat)}% de los chicos del país llegó al nivel satisfactorio o avanzado.` },
  { id: "extremos", texto: `En ${top.nombre}, ${n1(top.logra)}%. En ${bajo.nombre}, ${n1(bajo.logra)}%.` },
  { id: "debajo", texto: `Y debajo del nivel básico quedó ${unoDeCada(A.mat_debajo)} chicos del país. En ${bajo.nombre}, ${unoDeCada(bajo.debajo)}.` },
  { id: "limite", texto: "Son diferencias: estos datos no explican por qué cada provincia está donde está." },
  { id: "publico", texto: "¿Cómo le fue a tu provincia?" },
  { id: "sitio", texto: "Buscala en datina.com.ar." },
];
// lo que el video escribe en pantalla, con las mismas palabras que la voz
const pantalla = {
  portada: { a: "El puntaje más bajo", b: `${P.mat} PUNTOS`, c: "en matemática" },
  puntaje: { argentina: P.mat, ocde: P.ocde_mat, anio: P.anio },
  serie: conMat.map((r) => ({ anio: r.anio, argentina: r.mat, ocde: r.ocde })),
  baja: { puntos: Number(n0(-P.var_mat)), anterior: P.anio_prev, ediciones: conMat.length, desde: pri.anio },
  materias: { lectura: Number(n0(-P.var_lec)), ciencias: Number(n0(-P.var_cie)) },
  ocde: { baja: Number(n0(bajaOcde)), bajaLarga: Number(n0(bajaOcdeLarga)), bajaArgLarga: Number(n0(bajaArgLarga)) },
  brecha: { ini: Number(n0(brechaIni)), ult: Number(n0(brechaUlt)) },
  aprender: ap.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.logra, debajo: p.debajo })),
  aprenderAnio: A.anio,
  pais: { logra: A.mat, debajo: A.mat_debajo, unoDeCada: unoDeCada(A.mat_debajo) },
  bajo: { unoDeCada: unoDeCada(bajo.debajo) },
  // Neuquén: la participación quedó debajo del umbral y la Secretaría publica su dato solo a título informativo
  informativo: neuquenInformativo ? ["58"] : [],
  fuentePisa: `OCDE, PISA ${P.anio}, vía Our World in Data. Sin la edición 2015 de la Argentina, que la OCDE excluyó`,
  fuenteAprender: `Secretaría de Educación, Aprender ${A.anio}, 6.º grado de primaria`,
};

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round((palabras / 150) * 60);
writeFileSync(join(video, "src", "datos", "pisa-voz.json"), JSON.stringify({ anio: P.anio, palabras, frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "pisa-voz.md"),
  `# Voz: PISA en la Argentina y Aprender en las provincias\n\nLo escribe \`node scripts/guion-voz-pisa.mjs\` con PISA ${P.anio} y Aprender ${A.anio}: no se edita a mano.\n\n` +
    `${palabras} palabras, unos ${segundos} segundos a ritmo tranquilo.\n\n${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}\n\n` +
    `## Fuentes, para la pantalla y la descripción\n\n- PISA: OCDE, Programa para la Evaluación Internacional de Estudiantes, vía Our World in Data. Estudiantes de 15 años escolarizados. ` +
    `La edición 2015 de la Argentina no entra: la OCDE la excluyó de las comparaciones por la cobertura de la muestra.\n` +
    `- Aprender: Secretaría de Educación, evaluación Aprender ${A.anio}, ${A.nivel}, base agregada.\n` +
    `- PISA y Aprender son pruebas distintas, con otra edad y otra escala: el video no compara una con la otra.\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
