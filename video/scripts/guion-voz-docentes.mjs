// Escribe el texto de la voz del video "Sueldo docente", frase por frase, con las cifras del sitio armado: la ficha
// "¿Cuánto cobra un maestro en cada provincia?" (un cargo de referencia: maestro de grado de primaria, jornada simple,
// 10 años de antigüedad, no el promedio de lo que cobran los docentes). Sin el cruce con Aprender: el autor lo sacó el
// 21 de diciembre de 2026. El 22 de diciembre de 2026 el autor pidió empezar con otra cosa ("no es el mismo trabajo, y el
// triple de sueldo parece al de Neuquén"): la portada es la caída frente a hace 20 años, la comparación entre provincias
// va sin el pago extraordinario y suma lo que cuesta vivir en cada región (la canasta básica total del INDEC). La parte del tiempo compara con hace 20 años y con el mejor momento de la serie larga, desde
// 2003, con el índice de precios empalmado de los videos (scripts/ipc-empalme.mjs). El sitio empieza en 2017 porque usa
// solo el IPC del INDEC: desde 2017 la serie larga tiene que dar la del sitio (22 de diciembre de 2026).
// Ninguna cifra a mano: si el dato cambia, se corre otra vez. Si lo que dice una frase deja de ser cierto, el programa frena.
// Uso, desde video/:  node scripts/guion-voz-docentes.mjs            (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/guion-voz-docentes.mjs
// Lee: sitio/datos/salario_docente.csv, sitio/datos/salario_docente_serie.csv, sitio/datos/inflacion_mensual.csv,
//      datos/crudo/cgecse_salario_docente.csv (la serie desde 2003), sitio/datos/fichas.js (resumen), scripts/plantilla.html
//      (la pregunta de la ficha), sitio/datos/canasta_regiones.csv y datos-fuente/ipc-empalme.csv (de este proyecto)
// Escribe: src/datos/docentes-voz.json (las frases, que lee voz-elevenlabs.mjs) y guiones/docentes-voz.md
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crearPrecio, IPC_NOTA } from "./ipc-empalme.mjs";
import { controlarVariedad } from "./variedad.mjs";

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
const filas = tabla("sitio/datos/salario_docente.csv").map((r) => ({ codigo: r.codigo_indec, nombre: r.territorio, bruto: Number(r.bruto), extra: Number(r.extra || 0), ant: Number(r.bruto_ant), varReal: r.var_real_12m === "" ? NaN : Number(r.var_real_12m) }));
const pais = filas.find((f) => f.codigo === "00");
const prov = filas.filter((f) => f.codigo !== "00").sort((a, b) => b.bruto - a.bruto);
if (!pais || prov.length !== 24) throw new Error("La tabla del salario docente no tiene el país y las 24 jurisdicciones");
const top = prov[0], bajo = prov.at(-1);
if (top.nombre !== D.top[0] || bajo.nombre !== D.bajo[0]) throw new Error("La primera y la última no son las del resumen del sitio");
// la suma extraordinaria de la que más paga: el video la dice, y sin ella tiene que seguir primera
if (top.extra > 0 && top.bruto - top.extra <= prov[1].bruto) throw new Error(`Sin la suma extraordinaria, ${top.nombre} ya no es la que más paga: reescribir esa frase`);

// ---- Lo que cuesta vivir en cada región: la canasta básica total del INDEC (por adulto equivalente) --------------------
// Las regiones del INDEC. Buenos Aires está partida entre el Gran Buenos Aires y la Pampeana: si llega a ser la primera o
// la última, el programa frena.
const REGION = {
  "02": "gba", "14": "pampeana", "30": "pampeana", "42": "pampeana", "82": "pampeana",
  "10": "noroeste", "38": "noroeste", "46": "noroeste", "66": "noroeste", "86": "noroeste", "90": "noroeste",
  "18": "noreste", "22": "noreste", "34": "noreste", "54": "noreste",
  "50": "cuyo", "70": "cuyo", "74": "cuyo",
  "26": "patagonia", "58": "patagonia", "62": "patagonia", "78": "patagonia", "94": "patagonia",
};
const canastas = tabla("sitio/datos/canasta_regiones.csv");
const canasta = (p) => {
  const c = canastas.find((x) => x.codigo === REGION[p.codigo]);
  if (!c) throw new Error(`No sé en qué región del INDEC está ${p.nombre}: reescribir la frase de la canasta`);
  return { region: c.region, cbt: Number(c.cbt), periodo: c.periodo };
};
const cTop = canasta(top), cBajo = canasta(bajo);
if (cTop.region === cBajo.region) throw new Error("La primera y la última están en la misma región: reescribir la frase de la canasta");
const baseTop = top.bruto - top.extra;
const caroPct = (cTop.cbt / cBajo.cbt - 1) * 100;
const rindePct = ((baseTop / cTop.cbt) / (bajo.bruto / cBajo.cbt) - 1) * 100;
if (!(caroPct > 0 && rindePct > 0)) throw new Error("La canasta o el rendimiento cambiaron de signo: reescribir esas frases");
const REG_NOMBRE = { Noreste: "el Noreste", Noroeste: "el Noroeste", Patagonia: "la Patagonia", Cuyo: "Cuyo", Pampeana: "la región pampeana", "Gran Buenos Aires": "el Gran Buenos Aires" };

// ---- La serie descontada la inflación, desde 2003 -------------------------------------------------------------------
const precio = crearPrecio(leer("sitio/datos/inflacion_mensual.csv"));
const largo = tabla("datos/crudo/cgecse_salario_docente.csv")
  .filter((r) => r.jurisdiccion === "Promedio Ponderado" && r.bruto !== "")
  .map((r) => ({ per: `${r.anio}-${String(r.mes).padStart(2, "0")}`, nominal: Number(r.bruto) }));
const ultLargo = largo.at(-1);
if (Math.abs(ultLargo.nominal - pais.bruto) > 0.5) throw new Error("El último trimestre de la serie larga no es el del sitio");
const pUlt = precio(ultLargo.per);
const real = largo.map((f) => ({ ...f, real: (f.nominal * pUlt) / precio(f.per) }));
// Control: desde 2017 la serie larga tiene que dar la del sitio (los dos usan el IPC del INDEC desde ahí)
for (const r of tabla("sitio/datos/salario_docente_serie.csv").filter((x) => x.codigo_indec === "00")) {
  const l = real.find((x) => x.per === r.periodo);
  if (!l || Math.abs(l.real / Number(r.bruto_real) - 1) > 1e-4) throw new Error(`La serie larga da ${l?.real} en ${r.periodo} y el sitio ${r.bruto_real}`);
}
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const mesTexto = (per) => `${MESES[Number(per.slice(5)) - 1]} de ${per.slice(0, 4)}`;
const ANIOS = 20;
const hace = real.find((x) => x.per === `${Number(ultLargo.per.slice(0, 4)) - ANIOS}${ultLargo.per.slice(4)}`);
if (!hace) throw new Error(`La serie larga no tiene el trimestre de hace ${ANIOS} años`);
const mejor = real.reduce((a, b) => (b.real > a.real ? b : a));
const vsHace = (pais.bruto / hace.real - 1) * 100, vsMejor = (pais.bruto / mejor.real - 1) * 100;
if (!(vsHace < 0)) throw new Error(`Hoy ya no se cobra menos que hace ${ANIOS} años: reescribir la frase del tiempo`);
if (mejor.per === ultLargo.per) throw new Error("El último trimestre es el mejor de la serie: reescribir la frase del mejor momento");
// la Patagonia: frena si las tres que más pagan dejan de ser de ahí
const PATAGONIA = new Set(["26", "58", "62", "78", "94"]);
if (!prov.slice(0, 3).every((p) => PATAGONIA.has(p.codigo))) throw new Error("Las tres que más pagan ya no son de la Patagonia: reescribir esa frase");

// ---- El último año, descontada la inflación (nota de Clara Radunsky del 24/12: "quién creció más"). La que más subió
// depende de cómo se cuenten los pagos extraordinarios (con ellos, Neuquén. Sin ellos, Chubut), así que el video dice en
// cuántas provincias el sueldo le ganó a la inflación. Frena si ese número cambia según se cuenten o no.
if (prov.some((p) => !Number.isFinite(p.varReal))) throw new Error("Falta la variación del último año de alguna provincia");
const ipc12 = pais.bruto / pais.ant / (1 + pais.varReal / 100);
const CRUDO_NOMBRE = { CABA: "Ciudad de Buenos Aires" };
const crudo = tabla("datos/crudo/cgecse_salario_docente.csv");
const extraDe = (nombre, per) => {
  const r = crudo.find((x) => x.jurisdiccion === (CRUDO_NOMBRE[nombre] ?? nombre) && `${x.anio}-${String(x.mes).padStart(2, "0")}` === per);
  if (!r) throw new Error(`El archivo del CGECSE no tiene ${nombre} en ${per}`);
  return Number(r.extra || 0);
};
const perAnt = `${Number(ultLargo.per.slice(0, 4)) - 1}${ultLargo.per.slice(4)}`;
const suben = prov.filter((p) => p.varReal > 0).length;
const subenSinExtra = prov.filter((p) => (p.bruto - p.extra) / (p.ant - extraDe(p.nombre, perAnt)) / ipc12 > 1).length;
if (suben !== subenSinExtra) throw new Error(`Con los pagos extraordinarios suben ${suben} provincias y sin ellos ${subenSinExtra}: reescribir la frase del último año`);
// el video pinta en el mapa cuáles le ganaron: tienen que ser las mismas con y sin los pagos extraordinarios
const distintas = prov.filter((p) => p.varReal > 0 !== (p.bruto - p.extra) / (p.ant - extraDe(p.nombre, perAnt)) / ipc12 > 1);
if (distintas.length) throw new Error(`${distintas.map((p) => p.nombre).join(", ")} cambia según se cuenten o no los pagos extraordinarios: el mapa del último año no puede pintarla`);
const bajan = prov.length - suben;
if (!(suben > 1 && bajan > 1)) throw new Error("La frase del último año dice provincias en plural");

// El formato de los reels de Neuquén y del divorcio (pedido del autor del 23 de diciembre de 2026): una pregunta, la respuesta
// con su cifra, "Pero...", "Entonces:", la pregunta para los comentarios, "Te leemos." y el cierre de todos los videos
// nuevos. Frases de 14 palabras como mucho y la variedad de palabras de scripts/variedad.mjs.
// La pregunta es la del reel de maestros más visto de @argenmetricas (590 mil vistas), con el corte propio de Datina: lo
// que cuesta vivir en cada región, y el promedio del país frente a hace 20 años.
const CIERRE = [
  { id: "leemos", texto: "Te leemos.", pausa: 250 },
  { id: "datina", texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", pausa: 0 },
];
const REG_DE = (r) => `de ${REG_NOMBRE[r]}`.replace(/^de el /, "del ");
// Quinta versión (24 de diciembre de 2026, con las notas de Clara Radunsky que pasó el autor): "maestro de primaria", y que
// cada provincia paga a sus maestros (la educación es provincial). Cuarta versión (pedido del autor del 23 de diciembre de 2026: "debería decir primero el promedio, y después lo otro",
// con un guion parecido al primero): la pregunta, el promedio del país, la que más paga y la que menos, lo que cuesta vivir
// en cada una, y el promedio frente a hace 20 años y a su mejor momento.
const frases = [
  { id: "pregunta", texto: "¿Cuánto cobra un maestro de primaria en la Argentina?", pausa: 500 },
  { id: "promedio", texto: `En promedio, ${pesos(pais.bruto)} brutos por mes, con 10 años de antigüedad.`, pausa: 700 },
  { id: "depende", texto: "Pero cada provincia paga a sus maestros, y las diferencias son grandes.", pausa: 600 },
  { id: "primera", texto: `Arriba de todo está ${top.nombre}: ${pesos(baseTop)}, sin contar un pago extraordinario.`, pausa: 600 },
  { id: "ultima", texto: `En el otro extremo está ${bajo.nombre}, con ${pesos(bajo.bruto).replace(/ pesos$/, "")}.`, pausa: 800 },
  { id: "costo", texto: `Claro que la canasta básica patagónica supera en ${Math.round(caroPct)}% a la ${REG_DE(cBajo.region)}.`, pausa: 500 },
  { id: "rinde", texto: `Aun así, el sueldo de ${top.nombre} compra ${Math.round(rindePct)}% más que el de ${bajo.nombre}.`, pausa: 900 },
  { id: "antes", texto: "¿Y cobran mejor que antes?", pausa: 500 },
  { id: "tiempo", texto: `No. Descontada la inflación, ganan ${n1(Math.abs(vsHace))}% menos que hace ${ANIOS} años.`, pausa: 500 },
  { id: "mejor", texto: `Y frente a ${mejor.per.slice(0, 4)}, su mejor momento, la caída es de ${n1(Math.abs(vsMejor))}%.`, pausa: 800 },
  { id: "anio", texto: `En el último año, el sueldo superó la inflación en ${suben} de ${prov.length} provincias.`, pausa: 1000 },
  { id: "entonces", texto: "Entonces: el lugar pesa mucho, y el promedio todavía no se recuperó.", pausa: 1200 },
  { id: "comentarios", texto: "¿Y en tu provincia, cuánto cobra un maestro?", pausa: 300 },
  ...CIERRE,
];
// "sin contar un pago extraordinario": sin él, sigue siendo la que más paga
if (!(top.extra > 0)) throw new Error(`${top.nombre} ya no tiene pago extraordinario: sacar "sin contar un pago extraordinario"`);
if (!(baseTop > prov[1].bruto)) throw new Error(`Sin el pago extraordinario, ${top.nombre} ya no es la que más paga`);
if (cTop.region !== "Patagonia") throw new Error("La que más paga ya no está en la Patagonia: reescribir la frase de la canasta");
if (!(baseTop / bajo.bruto > 2)) throw new Error(`${top.nombre} ya no cobra más del doble que ${bajo.nombre}: la pantalla lo dice`);
for (const f of frases) {
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
controlarVariedad(frases, { tema: ["maest", "cobra", "provi"] });
// lo que el video escribe en pantalla, con las mismas palabras que la voz
const pantalla = {
  suben,
  anterior: mesTexto(perAnt),
  provincias: prov.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.bruto, extra: p.extra, varReal: p.varReal })),
  mes: D.trim,
  veces: aprox(baseTop, bajo.bruto),
  base: baseTop,
  canasta: { top: { region: cTop.region, cbt: cTop.cbt }, bajo: { region: cBajo.region, cbt: cBajo.cbt }, periodo: cTop.periodo, caro: Math.round(caroPct), rinde: Math.round(rindePct) },
  fuenteCanasta: `INDEC, canasta básica total por adulto equivalente, ${mesTexto(cTop.periodo)}. Sueldo sin el pago extraordinario`,
  anios: ANIOS,
  vsHace: vsHace,
  vsMejor: vsMejor,
  fuente: `CGECSE, Secretaría de Educación, ${D.trim}. Maestro de grado, jornada simple, 10 años de antigüedad`,
  fuenteSerie: `CGECSE, Secretaría de Educación. ${IPC_NOTA}`,
  pais: pais.bruto,
  serie: real.map((x) => ({ periodo: x.per, valor: Math.round(x.real) })),
  hace: { periodo: hace.per, valor: Math.round(hace.real) },
  mejor: { periodo: mejor.per, valor: Math.round(mejor.real) },
};

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round((palabras / 150) * 60 / 1.2 + frases.reduce((a, f) => a + f.pausa, 0) / 1000);
writeFileSync(join(video, "src", "datos", "docentes-voz.json"), JSON.stringify({ trimestre: D.trim, palabras, temaVariedad: ["maest", "cobra", "provi"], frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "docentes-voz.md"),
  `# Voz: ¿Cuánto cobra un maestro en cada provincia?\n\nLo escribe \`node scripts/guion-voz-docentes.mjs\` con el dato de ${D.trim}: no se edita a mano.\n\n` +
    `${palabras} palabras, unos ${segundos} segundos con la voz a 1,2 y las pausas.\n\n${frases.map((f, i) => `${i + 1}. ${f.texto}`).join("\n\n")}\n\n` +
    `## Fuentes, para la pantalla y la descripción\n\n- Sueldo: Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE), Secretaría de Educación, series del salario docente, ` +
    `e INDEC, índice de precios al consumidor. Es un cargo de referencia, no el promedio de lo que cobran los docentes. El país es el promedio ponderado de la fuente.\n` +
    `- Canasta: INDEC, canasta básica total por adulto equivalente de cada región, ${mesTexto(cTop.periodo)}. "Compra más" es el sueldo dividido por la canasta de su región, sin el pago extraordinario. No es un índice de costo de vida completo: la canasta es la que usa el INDEC para la línea de pobreza.\n` +
    `- Serie desde 2003, en pesos de ${D.trim}: la misma fuente. ${IPC_NOTA}. Desde 2017 da la serie del sitio.\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
