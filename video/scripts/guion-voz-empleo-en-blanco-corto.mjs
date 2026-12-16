// "El empleo en blanco que no crece", versión corta (27 de diciembre de 2026): guion del autor, corregido donde los datos no lo
// sostenían y aprobado por él ("Dale, grabala"). Los cambios y sus motivos: guiones/empleo-en-blanco-corto-propuesta.md
//
// Uso, desde video/:  node scripts/guion-voz-empleo-en-blanco-corto.mjs
// Lee:     src/datos/empleo-en-blanco.json (lo escribe guion-voz-empleo-en-blanco.mjs con las tablas de datos/empleo/)
// Escribe: guiones/empleo-en-blanco-corto-voz.md y src/datos/empleo-en-blanco-corto-*.json. El video usa los mismos datos
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, duracion, escribirParaVideo, falla, n0, n1, tablaFrases } from "./guion-comun.mjs";
import { problemasDeVariedad } from "./variedad.mjs";

const D = JSON.parse(readFileSync("src/datos/empleo-en-blanco.json", "utf8"));
const { ini, fin, crece, maximo, puestos, desempleo } = D;
if (fin.anio - ini.anio !== 14 || ini.anio !== 2012) falla("catorce años desde 2012");
if (fin.privado < 6000 || fin.privado > 6200 || maximo.privado > 6500) falla("no logra despegarse de los 6 millones");
if (Math.abs(crece.privado) > 1.5) falla("casi en el mismo lugar");
// Del aumento del trabajo registrado, cuánto sumaron el Estado y el monotributo
if (fin.publico - ini.publico + fin.monotributo - ini.monotributo < 0.9 * (fin.total - ini.total)) falla("lo sumaron el Estado y el monotributo");
const MONO = Math.round(crece.monotributo), [BLANCO, NEGRO, CUENTA] = [puestos.blanco, puestos.negro, puestos.cuenta].map(Math.round);
if (BLANCO + NEGRO + CUENTA !== 100 || BLANCO >= 50) falla("de cada 100 puestos, menos de la mitad");

const TITULO = "Si el empleo privado en blanco no crece, ¿dónde trabaja la gente?"; // propuesta para la publicación, sin aprobar: la voz no la dice
const f = (id, paso, pausa, texto, golpe, ve) => ({ id, paso, pausa, texto, golpe, ve });
const frases = [
  f("techo", "El gancho", 250, `Desde ${ini.anio}, la Argentina chocó contra un techo invisible:`, "techo", "El techo"),
  f("seis", "El gancho", 700, "no logra despegarse de los 6 millones de empleos privados en blanco.", "6", "6 millones de asalariados privados en blanco"),
  f("poblacion", "El contraste", 200, "Mientras la población siguió creciendo durante catorce años,", "catorce", "Más gente, catorce años"),
  f("lugar", "El contraste", 800, "el sector privado formal quedó casi en el mismo lugar.", "mismo", `La curva entera, con el máximo de ${n1(maximo.privado / 1000)} millones de agosto de 2023`),
  f("como", "La pregunta", 150, "¿Cómo hizo entonces el país para que no explotara el desempleo,", "desempleo", "El desempleo"),
  f("desempleo", "La pregunta", 700, `que hoy marca ${n1(desempleo)}%?`, `${n1(desempleo)}%`, `${n1(desempleo)}%, tercer trimestre de 2026`),
  f("respuesta", "El reemplazo", 250, "La respuesta está en otro lado:", "", "Otro lado"),
  f("nocrearon", "El reemplazo", 0, "el trabajo en blanco que no crearon las empresas privadas", "", "Lo que no crearon las empresas"),
  f("sumaron", "El reemplazo", 100, "lo sumaron el Estado y el monotributo,", "Estado", `El Estado, ${n1(fin.publico / 1000)} millones, y el monotributo, ${n1(fin.monotributo / 1000)} millones`),
  f("mono", "El reemplazo", 850, `que creció un ${MONO}% desde ${ini.anio}.`, `${MONO}%`, `El monotributo, ${MONO}%`),
  f("mapa", "La foto de hoy", 300, "Mirá cómo quedó partido el mapa laboral hoy:", "partido", "Los puestos de trabajo"),
  f("cien", "La foto de hoy", 200, "de cada 100 puestos de trabajo,", "100", `100 puestos, de los ${n1(puestos.total / 1000)} millones del país`),
  f("blanco", "La foto de hoy", 600, `menos de la mitad, ${BLANCO}, son asalariados en blanco, entre empresas y Estado.`, String(BLANCO), `${n1(puestos.blanco)}%, en blanco`),
  f("negro", "La foto de hoy", 350, `Otros ${NEGRO} son asalariados en negro,`, String(NEGRO), `${n1(puestos.negro)}%, en negro`),
  f("cuenta", "La foto de hoy", 850, `y ${CUENTA} trabajan por su cuenta.`, String(CUENTA), `${n1(puestos.cuenta)}%, por su cuenta`),
  f("catorce", "El cierre", 700, "Son catorce años casi sin sumar empleo privado en blanco.", "catorce", "La línea casi en el mismo lugar"),
  f("traba", "El cierre", 600, "¿Qué traba más hoy contratar en blanco en la Argentina?", "traba", "La pregunta"),
  ...CIERRE,
];
for (const x of frases) if (x.texto.split(/\s+/).length > 14) throw new Error(`La frase "${x.id}" es larga: partirla`);
if (frases.some((x) => x.texto.includes(";"))) throw new Error("Un texto tiene punto y coma");

// El texto tiene que ser, palabra por palabra, el que aprobó el autor
const plano = (t) => t.replace(/\s+/g, " ").trim();
const aprobado = plano(readFileSync("guiones/empleo-en-blanco-corto-propuesta.md", "utf8").replace(/\r/g, "").split("## Voz")[1].split("\n## ")[0]);
if (plano(frases.map((x) => x.texto).join(" ")) !== aprobado) throw new Error("El texto no es el aprobado");

const variedad = problemasDeVariedad(frases, { tema: ["blanc"] }); // solo se informa: el texto está aprobado así
const enLetras = { 100: "cien", 3: "tres", 6: "seis", 8: "ocho", 25: "veinticinco", 27: "veintisiete", 48: "cuarentayocho", 66: "sesentayseis", 2012: "dosmildoce" };
const d = duracion(frases, enLetras);
escribirParaVideo("empleo-en-blanco-corto", { titulo: TITULO, conclusion: frases.find((x) => x.id === "catorce").texto, frases, temaVariedad: ["blanc"], enLetras });
writeFileSync("guiones/empleo-en-blanco-corto-voz.md", `# Voz: el empleo en blanco que no crece, versión corta

Lo escribe \`node scripts/guion-voz-empleo-en-blanco-corto.mjs\`: no se edita a mano. El guion es del autor, corregido con los datos y aprobado el 27 de diciembre de 2026 ("Dale, grabala").

Unos ${n0(d.reel)} segundos (${d.palabras} palabras). Pregunta propuesta para la publicación, sin aprobar: ${TITULO}

## De corrido

${frases.map((x) => x.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
console.log("Repeticiones:", variedad.join(" | "));
