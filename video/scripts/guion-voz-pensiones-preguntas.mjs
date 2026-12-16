// Escribe el texto de la voz de la versión de las pensiones por invalidez con una sola pregunta (pedido del autor del 14
// de diciembre de 2026: "pasá al [...] de pensiones de discapacidad" con el modelo del petróleo). Una sola pregunta al
// comienzo, un hilo sin preguntas en el medio (cada año, las provincias y otros países), un cierre que empieza con
// "Entonces", el límite de los datos, una pregunta neutra para los comentarios (elegida por el autor: "¿Qué otro dato
// querés que miremos?", porque pedir una opinión sobre las pensiones puede leerse como tomar partido) y el llamado a
// Datina. El autor aprobó este texto antes de grabarlo.
//
// Las frases y sus controles salen de guion-voz-pensiones-mil.mjs (PensionesMil), que no se toca. Las cifras de la
// Argentina salen de src/datos/pensiones-invalidez.json y las de otros países de src/datos/pensiones-otros-paises.json
// (la excepción a "ninguna cifra a mano" anotada en BITACORA.md el 14/12/2026).
//
// Uso, desde video/:  node scripts/guion-voz-pensiones-preguntas.mjs
// Escribe: src/datos/pensiones-preguntas-voz.json y guiones/pensiones-preguntas-voz.md
// Después: node scripts/voz-elevenlabs.mjs pensiones-preguntas claudio --velocidad 1.12
//          node scripts/editar-voz.mjs pensiones-preguntas-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (n) => JSON.parse(readFileSync(join(video, "src", "datos", n), "utf8"));
const d = leer("pensiones-invalidez.json");
const mundo = leer("pensiones-otros-paises.json");

// Las mismas reglas que el sitio (src/estilo/textos.ts): punto de miles, un decimal, mitad hacia arriba, sin ",0"
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = (v) => f0.format(Math.round(v));
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const mil = (v) => `${n0(v / 1000)} mil`;
// "y" pasa a "e" delante del sonido de la i (no delante de "hie" ni "hia")
const yE = (a, b) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;
const falla = (m) => {
  throw new Error(`${m}: reescribir`);
};

// Una sola pregunta
const PREGUNTA = "¿Cuántas pensiones por invalidez paga el Estado?";

// ─── La serie del país: el primer año, el promedio más alto y el último mes ─────────────────────────────────────
const anuales = d.serie.filter((s) => s.meses === 12);
const ini = anuales[0];
const max = anuales.reduce((a, s) => (s.pensiones > a.pensiones ? s : a));
const ultimo = d.serie.at(-1); // el último mes publicado: "mes" trae su nombre
if (!ultimo.mes || ultimo.anio <= max.anio) falla("El último dato no es un mes posterior al año más alto");
const multiplico = Math.round(max.pensiones / ini.pensiones);
if (Math.abs(max.pensiones / ini.pensiones - multiplico) > 0.25) falla(`Se multiplicaron por ${(max.pensiones / ini.pensiones).toFixed(2)}`);
const bajaron = max.pensiones - ultimo.pensiones;
if (bajaron < 10000) falla(`Desde ${max.anio} bajaron solo ${bajaron}`);

// ─── Por provincia, en números absolutos (mayo de 2026) ──────────────────────────────────────────────────────────
// La población de cada una sale de la misma tabla: pensiones / (pensiones cada mil) (las proyecciones del INDEC que usa
// el sitio para ese año).
const p = d.provincias.map((x) => ({ ...x, poblacion: (x.pensiones / x.valor) * 1000 })).sort((a, b) => b.pensiones - a.pensiones);
if (p.length !== 24) falla(`Hay ${p.length} jurisdicciones y no 24`);
const por = (nombre) => p.find((x) => x.nombre === nombre) ?? falla(`No está ${nombre}`);
const [primera, segunda, tercera] = p;
if (primera.nombre !== "Buenos Aires") falla(`La que más tiene es ${primera.nombre}`);
const parte = primera.pensiones / d.paisPensiones;
if (Math.abs(parte - 0.25) > 0.01) falla(`Buenos Aires tiene el ${(parte * 100).toFixed(1)}% y no una de cada cuatro`);
if (segunda.nombre !== "Chaco") falla(`La segunda es ${segunda.nombre}`);
const cordoba = por("Córdoba");
if (cordoba !== tercera || cordoba.pensiones >= segunda.pensiones) falla("Córdoba no es la tercera");
const vecesCordoba = Math.floor(cordoba.poblacion / segunda.poblacion);
if (vecesCordoba < 3 || cordoba.poblacion / segunda.poblacion - vecesCordoba < 0.05) falla("Córdoba no tiene más de tres veces los habitantes de Chaco");
const santiago = por("Santiago del Estero");
const juntas = [por("Santa Fe"), por("CABA")];
const sumaJuntas = juntas.reduce((a, x) => a + x.pensiones, 0);
if (Math.round(santiago.pensiones / 1000) <= Math.round(sumaJuntas / 1000)) falla("Santiago del Estero no tiene más que Santa Fe y CABA juntas");
const menor = p.at(-1);
if (menor.nombre !== "Tierra del Fuego" || p.at(-2).pensiones - menor.pensiones < 500) falla(`La que menos tiene es ${menor.nombre} o casi empata`);

// El cierre: entre el promedio del año anterior y el último mes, todas bajaron. La que más, sin empate.
const variaciones = p.map((x) => ({ ...x, variacion: (x.pensiones / x.pensionesAnioAnt - 1) * 100 })).sort((a, b) => a.variacion - b.variacion);
if (variaciones.some((x) => !Number.isFinite(x.variacion) || x.variacion >= 0)) falla("No bajaron en todas las jurisdicciones");
const baja = variaciones[0];
if (n1(-baja.variacion) === n1(-variaciones[1].variacion)) falla("Las dos que más bajaron empatan");

// ─── Otros países: una cada cuántos habitantes ───────────────────────────────────────────────────────────────────
// La Argentina, con la población que usa el sitio para mayo de 2026
const poblacionPais = p.reduce((a, x) => a + x.poblacion, 0);
const cada = (beneficiarios, poblacion) => Math.round(poblacion / beneficiarios);
const cadaPais = cada(d.paisPensiones, poblacionPais);
for (const fila of mundo.paises) {
  for (const k of ["nombre", "programa", "que", "fecha", "beneficiarios", "poblacion", "fuente", "url", "texto"]) {
    if (fila[k] === undefined || fila[k] === "") falla(`A ${fila.nombre ?? "una fila"} de pensiones-otros-paises.json le falta ${k}`);
  }
  if (!fila.texto.includes("{cada}")) falla(`El texto de ${fila.nombre} no dice cada cuántos`);
}
// Cada cuántos, redondeado a `redondeo` (1 por omisión). Si la fila trae rangos (una cifra redondeada por su fuente,
// una población de otro año), se calcula en las dos puntas: si no dan lo mismo, el texto tiene que decir "alrededor de".
const cadaFila = (x) => {
  const r = x.redondeo ?? 1;
  const a = (b, pob) => Math.round(pob / b / r) * r;
  const [bmin, bmax] = x.beneficiariosRango ?? [x.beneficiarios, x.beneficiarios];
  const [pmin, pmax] = x.poblacionRango ?? [x.poblacion, x.poblacion];
  const centro = a(x.beneficiarios, x.poblacion);
  const puntas = [a(bmax, pmin), a(bmin, pmax)];
  const exacto = puntas.every((v) => v === centro);
  if (!exacto && !x.texto.includes("alrededor de")) falla(`${x.nombre}: da de ${puntas[0]} a ${puntas[1]}, el texto tiene que decir "alrededor de"`);
  if (exacto && x.texto.includes("alrededor de")) falla(`${x.nombre}: da siempre ${centro}, sobra "alrededor de"`);
  return centro;
};
const frasesMundo = mundo.paises.map((x) => ({ parte: "mundo", id: x.id, texto: x.texto.replace("{cada}", n0(cadaFila(x))) }));

// ─── El cierre: en proporción, más que unos países y menos que otros (sin la guerra de 1922) ──────────────────────
const MAS_QUE = ["uruguay", "chile", "espana"];
const MENOS_QUE = ["britanica"];
const filaDe = (id) => mundo.paises.find((x) => x.id === id) ?? falla(`No está ${id} en pensiones-otros-paises.json`);
// "una cada N": con menos N hay más pensiones por habitante
for (const id of MAS_QUE) if (cadaFila(filaDe(id)) <= cadaPais) falla(`La Argentina no tiene más que ${filaDe(id).nombre} en proporción`);
for (const id of MENOS_QUE) if (cadaFila(filaDe(id)) >= cadaPais) falla(`La Argentina no tiene menos que ${filaDe(id).nombre} en proporción`);
const nombres = (ids) => {
  const xs = ids.map((id) => filaDe(id).nombre);
  return xs.length === 1 ? xs[0] : yE(xs.slice(0, -1).join(", "), xs.at(-1));
};
const masQue = nombres(MAS_QUE);
const menosQue = nombres(MENOS_QUE);

// ─── El texto que aprobó el autor el 14/12/2026 ─────────────────────────────────────────────────────────────────
const frases = [
  { parte: "serie", id: "pregunta", texto: PREGUNTA },
  {
    parte: "serie",
    id: "crecieron",
    texto: `En ${ini.anio}, ${Math.round(ini.pensiones / 1000)} mil por mes. En ${max.anio}, ${n1(max.pensiones / 1e6)} millones: se multiplicaron por ${multiplico}. Desde entonces bajaron.`,
  },
  {
    parte: "serie",
    id: "que",
    texto: "Son las que se conocen como pensiones por discapacidad: las paga ANSES a quienes no pueden trabajar por una incapacidad y no tienen otros ingresos que alcancen.",
  },
  { parte: "mapa", id: "primera", texto: `En ${d.provMes} de ${d.provAnio}, la provincia de Buenos Aires tenía ${mil(primera.pensiones)}: una de cada cuatro del país.` },
  {
    parte: "mapa",
    id: "segunda",
    texto: `La segunda era Chaco, con ${mil(segunda.pensiones)}: más que Córdoba, que tiene más de ${vecesCordoba} veces sus habitantes.`,
  },
  { parte: "mapa", id: "santiago", texto: `Santiago del Estero tenía ${mil(santiago.pensiones)}: más que ${yE("Santa Fe", "CABA")} juntas.` },
  { parte: "mapa", id: "menor", texto: `La que menos tenía era ${menor.nombre}: ${n0(menor.pensiones)}.` },
  {
    parte: "mapa",
    id: "bajaron",
    texto: `Entre el promedio de ${d.provAnioAnt} y ${d.provMes} de ${d.provAnio}, bajaron en todas las provincias y en CABA. Donde más, en ${baja.nombre}: ${n1(-baja.variacion)}%.`,
  },
  { parte: "mundo", id: "argentina", texto: `Contadas por habitante, en la Argentina hay una cada ${n0(cadaPais)}.` },
  ...frasesMundo,
  { parte: "mundo", id: "limite", texto: mundo.limite },
  {
    parte: "cierre",
    id: "repaso",
    texto: `Entonces: en ${max.anio} eran ${multiplico} veces las de ${ini.anio}, y desde entonces bajan. Hoy hay una cada ${n0(cadaPais)} habitantes: en proporción, más que en ${masQue}, y menos que en ${menosQue}.`,
  },
  { parte: "cierre", id: "personas", texto: "Estas cifras cuentan pensiones, no cuántas personas tienen una discapacidad." },
  { parte: "cierre", id: "comentarios", texto: "¿Qué otro dato querés que miremos? Dejalo en los comentarios." },
  { parte: "cierre", id: "datina", texto: "Conocé más datos de tu provincia en Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) falla("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// Natalidad40: 114 palabras en 45 s con la voz elegida (Claudio Antoci a 1,12)
const segundos = Math.round((palabras / 114) * 45);

writeFileSync(
  join(video, "src", "datos", "pensiones-preguntas-voz.json"),
  JSON.stringify(
    {
      provAnio: d.provAnio,
      provMes: d.provMes,
      ini: ini.anio,
      max: max.anio,
      multiplico,
      ultimo: { anio: ultimo.anio, mes: ultimo.mes },
      baja: baja.codigo,
      provincias: { primera: primera.codigo, segunda: segunda.codigo, cordoba: cordoba.codigo, santiago: santiago.codigo, juntas: juntas.map((x) => x.codigo), menor: menor.codigo },
      paises: mundo.paises.map((x) => ({ id: x.id, nombre: x.nombre, cada: cadaFila(x) })),
      cadaPais,
      pregunta: PREGUNTA,
      masQue: MAS_QUE,
      menosQue: MENOS_QUE,
      frases,
    },
    null,
    2,
  ) + "\n",
);

const PARTES = { serie: "Cada año", mapa: "Las provincias", mundo: "Otros países", cierre: "Entonces" };
const md = `# Voz: ¿Cuántas pensiones por invalidez paga el Estado? (con una sola pregunta)

Lo escribe \`node scripts/guion-voz-pensiones-preguntas.mjs\`: no se edita a mano. Las cifras de la Argentina son las del sitio (${d.provMes} de ${d.provAnio} por provincia). Las de otros países, de \`src/datos/pensiones-otros-paises.json\`, con la fuente de cada una.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}

## De dónde sale cada país

${mundo.paises.map((x) => `- **${x.nombre}:** ${x.programa}. ${x.que}. ${n0(x.beneficiarios)} (${x.fecha}) sobre ${n0(x.poblacion)} habitantes (${x.poblacionFuente ?? "ver fuente"}). Fuente: ${x.fuente}, ${x.url}`).join("\n")}
`;
writeFileSync(join(video, "guiones", "pensiones-preguntas-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
