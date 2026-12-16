// Escribe el texto de la voz del video del estancamiento (16 de diciembre de 2026). Pedido del autor, después de
// pbi-region: "obviá a Guyana, fijate que la narrativa quizás en vez de crecer sea el estancamiento y que por persona
// somos más pobres que hace 50 años, andá por ese lado para polemizar".
//
// Lo que no pasó el control: "más pobres que hace 50 años". Con Maddison (1972 a 2022), el Banco Mundial (1975 a 2025)
// y Maddison empalmado con el FMI, hoy cada argentino produce entre 1,3 y 1,5 veces lo de entonces. Lo que sí vale, y
// es la polémica que dicen los datos: hoy producimos menos que en 2011, casi lo mismo que en 2007, tres de cada cuatro
// años del último medio siglo quedaron debajo de alguno anterior, y casi toda Sudamérica creció más.
//
// La premisa (Y, Pero, Entonces):
//   Y: hoy cada argentino produce menos que en 2011, y casi lo mismo que en 2007.
//   Pero: no es nuevo. En medio siglo, tres de cada cuatro años quedaron debajo de alguno anterior, y casi toda la
//   región creció más. Chile y Uruguay, que estaban atrás, nos superan.
//   Entonces: a este ritmo, duplicar lo producido por persona llevaría más de ochenta años.
//
// Cada frase con datos vale con al menos dos fuentes. Guyana queda afuera de todo (pedido del autor).
//
// Uso, desde video/:  node scripts/preparar-pbi.mjs && node scripts/guion-voz-pbi-estancamiento.mjs
// Escribe: src/datos/pbi-estancamiento-voz.json y guiones/pbi-estancamiento-voz.md
// Después, con el sí del autor (gasta créditos de ElevenLabs):
//          node scripts/voz-elevenlabs.mjs pbi-estancamiento claudio --velocidad 1.12
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "pbi.json"), "utf8"));
const NOMBRE = d.paises;
const SIN = new Set(["GUY"]);

const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${v < 0 ? "−" : "+"}${n1(Math.abs(v))}%`;
const lista = (cs) => cs.map((c) => NOMBRE[c]).join(", ").replace(/, ([^,]+)$/, " y $1");

// Las series de nivel (o índice) de PBI por persona, por fuente: {pais: {anio: valor}}
const num = (o) => Object.fromEntries(Object.entries(o).map(([a, v]) => [Number(a), v]));
const FUENTE = {
  FMI: { serie: Object.fromEntries(Object.entries(d.indice).map(([c, s]) => [c, num(s)])), ult: d.ult, nombre: d.fuente },
  Maddison: { serie: Object.fromEntries(Object.entries(d.largo.maddison).map(([c, s]) => [c, num(s)])), ult: d.maddison.ult, nombre: d.maddison.fuente },
  "Banco Mundial": { serie: Object.fromEntries(Object.entries(d.largo.bancoMundial).map(([c, s]) => [c, num(s)])), ult: d.ult, nombre: "Banco Mundial, WDI, NY.GDP.PCAP.KD (dólares constantes de 2015)" },
};
const MEDIO = 50;
const LARGAS = ["Maddison", "Banco Mundial"]; // el FMI empieza en 1980: no llega a medio siglo
const control = (nombre, fuentes, cierto) => {
  for (const f of fuentes) if (!cierto(f)) throw new Error(`${nombre}: con ${f} la frase ya no es cierta`);
};
const A = (f) => FUENTE[f].serie.ARG;
const U = (f) => FUENTE[f].ult;
const desde = (f) => U(f) - MEDIO;

// "Hoy, cada argentino produce menos que en 2011"
const PICO = 2011;
const vsPico = Object.fromEntries(Object.keys(FUENTE).map((f) => [f, (A(f)[U(f)] / A(f)[PICO] - 1) * 100]));
control("Menos que en 2011", Object.keys(FUENTE), (f) => vsPico[f] < 0);

// "Y casi lo mismo que a fines de la década de 2000": con cada fuente, algún año de 2006 a 2009 a 3% o menos de hoy.
// El año exacto cambia con la fuente (2007 con el FMI y Maddison, 2008 con el Banco Mundial): va en pantalla, con el FMI.
const DECADA = [2006, 2007, 2008, 2009];
const parecido = Object.fromEntries(
  Object.keys(FUENTE).map((f) => [f, DECADA.map((a) => [a, (A(f)[U(f)] / A(f)[a] - 1) * 100]).reduce((m, x) => (Math.abs(x[1]) < Math.abs(m[1]) ? x : m))]),
);
control("Casi lo mismo que a fines de la década de 2000", Object.keys(FUENTE), (f) => Math.abs(parecido[f][1]) <= 3);

// "Tres de cada cuatro de esos años quedamos debajo de alguno anterior": años de los últimos 50 en que el
// nivel quedó debajo del más alto hasta entonces (contando desde 1970), entre 67% y 83%
const bajoRecord = (s, a0, a1) => {
  let max = Math.max(...Object.keys(s).map(Number).filter((a) => a < a0).map((a) => s[a]));
  let n = 0;
  for (let a = a0; a <= a1; a++) {
    if (s[a] < max) n++;
    max = Math.max(max, s[a]);
  }
  return n;
};
const record = Object.fromEntries(LARGAS.map((f) => [f, bajoRecord(A(f), desde(f) + 1, U(f))]));
control("Tres de cada cuatro", LARGAS, (f) => record[f] / MEDIO >= 0.67 && record[f] / MEDIO <= 0.83);
const recordOtros = Object.fromEntries(
  LARGAS.map((f) => [f, Object.fromEntries(Object.keys(FUENTE[f].serie).filter((c) => !SIN.has(c)).map((c) => [c, bajoRecord(FUENTE[f].serie[c], desde(f) + 1, U(f))]))]),
);

// "En ese tiempo, casi toda Sudamérica creció más que nosotros": solo Venezuela y Surinam crecieron menos (Surinam,
// solo con el Banco Mundial: Maddison no la trae. Por eso la voz no dice "solo Venezuela")
const veces = Object.fromEntries(
  LARGAS.map((f) => [f, Object.fromEntries(Object.entries(FUENTE[f].serie).filter(([c]) => !SIN.has(c)).map(([c, s]) => [c, s[U(f)] / s[desde(f)]]))]),
);
const crecieronMenos = Object.fromEntries(LARGAS.map((f) => [f, Object.keys(veces[f]).filter((c) => veces[f][c] < veces[f].ARG)]));
control("Casi toda creció más", LARGAS, (f) => crecieronMenos[f].length <= 2 && crecieronMenos[f].every((c) => ["VEN", "SUR"].includes(c)));
// "En medio siglo, lo producido por persona creció, como mucho, la mitad" (pedido del autor: decir que creció poco, ya
// que "más pobres que hace 50 años" no pasó el control). Creció con las dos fuentes y, redondeado, a lo sumo 50%.
control("Creció, como mucho, la mitad", LARGAS, (f) => veces[f].ARG > 1 && Math.round((veces[f].ARG - 1) * 100) <= 50);

// "Chile y Uruguay, que estaban atrás, hoy nos superan": atrás al comienzo del medio siglo (Maddison, a paridad) y
// adelante hoy con el FMI (a paridad) y con Maddison. El Banco Mundial en dólares de 2015 no sirve para comparar niveles.
const PASARON = ["CHL", "URY"];
const inicioMpd = desde("Maddison");
if (!PASARON.every((c) => FUENTE.Maddison.serie[c][inicioMpd] < A("Maddison")[inicioMpd])) throw new Error("Chile o Uruguay no estaban atrás");
const inicioFmi = Math.min(...Object.keys(d.ppp.ARG).map(Number));
if (!PASARON.every((c) => d.ppp[c][inicioFmi] < d.ppp.ARG[inicioFmi])) throw new Error(`FMI: Chile o Uruguay no estaban atrás en ${inicioFmi}`);
if (!PASARON.every((c) => FUENTE.Maddison.serie[c][U("Maddison")] > A("Maddison")[U("Maddison")])) throw new Error("Maddison: no nos superan");
if (!PASARON.every((c) => d.ppp[c][d.ult] > d.ppp.ARG[d.ult])) throw new Error("FMI: no nos superan");
const adelanteHoy = Object.keys(d.ppp).filter((c) => !SIN.has(c) && d.ppp[c][d.ult] > d.ppp.ARG[d.ult]);
if (adelanteHoy.sort().join() !== [...PASARON].sort().join()) throw new Error(`Hoy están adelante ${adelanteHoy}: revisar la frase`);

// "Entonces, a este ritmo, duplicar nuestro nivel llevaría más de ochenta años"
const anual = Object.fromEntries(LARGAS.map((f) => [f, veces[f].ARG ** (1 / MEDIO) - 1]));
const duplicar = Object.fromEntries(LARGAS.map((f) => [f, Math.log(2) / Math.log(1 + anual[f])]));
control("Más de ochenta años", LARGAS, (f) => duplicar[f] > 80);
const duplicarChile = Object.fromEntries(LARGAS.map((f) => [f, Math.log(2) / Math.log(veces[f].CHL ** (1 / MEDIO))]));

const mpdU = U("Maddison");
// El título lo eligió el autor (16/12/2026) entre tres opciones. El video no da la causa: contesta "dejamos de crecer"
// con los datos (crecemos y caemos) y la causa queda para los comentarios ("¿Qué creés que nos frena?").
const PREGUNTA = "¿Por qué dejamos de crecer?";
const frases = [
  { parte: "gancho", id: "pregunta", ve: "La línea del PBI por persona de la Argentina, de 1970 a hoy, sin dibujar todavía. La pregunta arriba", pausa: 300, texto: PREGUNTA },
  { parte: "y", id: "2011", ve: `La línea se dibuja hasta ${d.ult}. Se marca ${PICO} y la caída hasta hoy (${pct(vsPico.FMI)}, FMI)`, pausa: 400, enfasis: "2011", texto: `Hoy, cada habitante produce menos que en ${PICO}.` },
  { parte: "y", id: "2000", ve: `Una regla horizontal desde hoy toca ${parecido.FMI[0]} (${pct(parecido.FMI[1])}, FMI)`, pausa: 500, enfasis: "2000", texto: "Y casi lo mismo que a fines de la década de 2000." },
  { parte: "pero", id: "nuevo", ve: `La cámara se aleja: la línea completa desde ${desde("Maddison")}`, pausa: 300, enfasis: "nuevo", texto: "Pero no es algo nuevo." },
  { parte: "pero", id: "mitad", ve: `La línea de ${desde("Maddison")} a hoy, con lo que creció en total: ${LARGAS.map((f) => `+${Math.round((veces[f].ARG - 1) * 100)}% (${f}, ${desde(f)} a ${U(f)})`).join(" y ")}`, pausa: 400, enfasis: "mitad", texto: "En medio siglo, lo producido por persona creció, como mucho, la mitad." },
  { parte: "pero", id: "record", ve: `Se pintan de gris los años debajo de un récord anterior: ${record.Maddison} de ${MEDIO} (Maddison, ${desde("Maddison") + 1} a ${mpdU})`, pausa: 300, enfasis: "cuatro", texto: "Tres de cada cuatro de esos años quedamos debajo de alguno anterior." },
  { parte: "pero", id: "serrucho", ve: "Los dientes de la línea, uno por uno: sube, cae, vuelve a subir", pausa: 600, enfasis: "empezar", texto: "Crecemos, caemos y volvemos a empezar." },
  { parte: "pero", id: "venezuela", ve: `Barras de cuánto se multiplicó cada país de ${desde("Maddison")} a ${mpdU} (Maddison): ${Object.entries(veces.Maddison).sort((x, y) => x[1] - y[1]).map(([c, v]) => `${NOMBRE[c]} ×${n1(v)}`).join(", ")}`, pausa: 400, enfasis: "Sudamérica", texto: "En ese tiempo, casi toda Sudamérica creció a mayor ritmo que nosotros." },
  { parte: "pero", id: "pasaron", ve: `Chile y Uruguay, atrás en ${inicioMpd}, cruzan la línea argentina`, pausa: 700, enfasis: "superan", texto: "Chile y Uruguay, que estaban atrás, hoy nos superan." },
  { parte: "entonces", id: "ochenta", ve: `Un reloj de arena: a ${n1(anual.Maddison * 100)}% por año (Maddison), duplicar lleva ${Math.round(duplicar.Maddison)} años. Al ritmo de Chile, ${Math.round(duplicarChile.Maddison)}`, pausa: 800, enfasis: "ochenta", texto: "Entonces, a este ritmo, duplicar nuestro nivel llevaría más de ochenta años." },
  { parte: "cierre", id: "causa", ve: "La pregunta para los comentarios, con el Himno que entra", pausa: 300, texto: "¿Qué creés que nos frena?" },
  { parte: "cierre", id: "leemos", ve: '"Te leemos en los comentarios" debajo de la pregunta', pausa: 300, texto: "Te leemos en los comentarios." },
  { parte: "cierre", id: "datina", ve: "Datina y el sol", pausa: 0, texto: "Más datos, en Datina." },
];

for (const f of frases) {
  if (f.enfasis && !f.texto.split(/\s+/).some((w) => w.replace(/[^\p{L}\p{N}]/gu, "") === f.enfasis)) throw new Error(`Falta "${f.enfasis}" en "${f.id}"`);
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = frases.map((f) => f.texto).join(" ");
if (todo.includes(";")) throw new Error("Una frase tiene punto y coma");
if (/Guyana/.test(todo + frases.map((f) => f.ve).join(" "))) throw new Error("Guyana quedó en el guion");
if (!frases.find((f) => f.parte === "entonces").texto.startsWith("Entonces")) throw new Error('El cierre no empieza con "Entonces"');
if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i: va "e"');
const TEMA = [familia("produce")];
controlarVariedad(frases, { tema: TEMA });

const palabras = todo.split(/\s+/).length;
const segundos = Math.round(palabras * 0.37);
const agregado = frases.reduce((a, f) => a + Math.max(0, f.pausa - 250), 0) / 1000;

writeFileSync(
  join(video, "src", "datos", "pbi-estancamiento-voz.json"),
  JSON.stringify({ pregunta: PREGUNTA, temaVariedad: TEMA, pico: PICO, parecido: parecido.FMI[0], frases: frases.map(({ parte, id, texto, pausa, enfasis, ve }) => ({ parte, id, texto, pausa, ve, ...(enfasis ? { enfasis } : {}) })) }, null, 2) + "\n",
);

const PARTES = { gancho: "La pregunta", y: "Y", pero: "Pero", entonces: "Entonces", cierre: "Cierre" };
const ms = (v) => (v ? `${n1(v / 1000)} s` : "");
const fila = (nombre, fs, fn) => `| ${nombre} | ${Object.keys(FUENTE).map((f) => (fs.includes(f) ? fn(f) : "no llega")).join(" | ")} |`;
const md = `# Voz: ¿por qué dejamos de crecer?

Lo escribe \`node scripts/guion-voz-pbi-estancamiento.mjs\` con \`src/datos/pbi.json\` (\`scripts/preparar-pbi.mjs\`, datos bajados el ${d.bajado}): no se edita a mano. Sin Guyana (pedido del autor). El título lo eligió el autor: el video no da la causa, que queda para los comentarios.

${palabras} palabras, unos ${segundos} s de voz con Claudio Antoci a 1,12, y unos ${Math.round(segundos + agregado)} s con las pausas. Sin grabar.

**Lo que no pasó el control:** "somos más pobres que hace 50 años". Hoy cada argentino produce ${n1(veces.Maddison.ARG)} veces lo de ${desde("Maddison")} con Maddison y ${n1(veces["Banco Mundial"].ARG)} veces lo de ${desde("Banco Mundial")} con el Banco Mundial.

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${PARTES[f.parte]} | ${f.texto} | ${f.ve} | ${ms(f.pausa)} | ${f.enfasis ?? ""} |`).join("\n")}

## Lo que vale con cada fuente

| Frase | FMI | Maddison 2023 | Banco Mundial |
|---|---|---|---|
${fila("Hoy frente a " + PICO, Object.keys(FUENTE), (f) => `${pct(vsPico[f])} (${U(f)})`)}
${fila("El año de 2006 a 2009 más parecido a hoy (3% o menos)", Object.keys(FUENTE), (f) => `${parecido[f][0]}: ${pct(parecido[f][1])}`)}
${fila("Años debajo de alguno anterior, en los últimos " + MEDIO, LARGAS, (f) => `${record[f]} (${desde(f) + 1} a ${U(f)})`)}
${fila("Lo mismo, Chile", LARGAS, (f) => String(recordOtros[f].CHL))}
${fila("Creció, como mucho, la mitad", LARGAS, (f) => `+${Math.round((veces[f].ARG - 1) * 100)}%`)}
${fila("Cuánto se multiplicó, Argentina", LARGAS, (f) => `×${n1(veces[f].ARG)} (${desde(f)} a ${U(f)})`)}
${fila("Crecieron menos", LARGAS, (f) => lista(crecieronMenos[f]))}
${fila("Años para duplicar a ese ritmo", LARGAS, (f) => `${Math.round(duplicar[f])} (Chile: ${Math.round(duplicarChile[f])})`)}

Chile y Uruguay: atrás en ${inicioMpd} (Maddison) y en ${inicioFmi} (FMI a paridad), y adelante hoy con Maddison (${mpdU}) y con el FMI a paridad (${d.ult}).

## Fuentes (van en la descripción)

${Object.values(FUENTE).map((f) => `- ${f.nombre}`).join("\n")}
- No es una estadística del INDEC: el sitio no tiene el PBI a precios constantes de medio siglo. Excepción declarada para este video.
`;
writeFileSync(join(video, "guiones", "pbi-estancamiento-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s de voz y ${Math.round(segundos + agregado)} s con las pausas`);
frases.forEach((f, i) => console.log(`${i + 1}. ${f.texto}`));
