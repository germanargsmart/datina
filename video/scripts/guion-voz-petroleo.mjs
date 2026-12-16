// Escribe el texto de la voz del video del petróleo (pedido del autor del 13 de diciembre de 2026: videos de otros
// datos, entre ellos petróleo), con las cifras de src/datos/petroleo.json (que arma preparar-petroleo.mjs desde el
// sitio). Tres partes: el mundo y los últimos seis años (pedido del autor del 13 de diciembre de 2026: "empezá
// preguntándote si Argentina es un país petrolero y cuánto a nivel global y la evolución de los últimos 6 años con Vaca
// Muerta"), el mapa (de qué provincias sale) y los diez años (qué provincia produce más que antes). Ninguna cifra a mano:
// si el dato cambia, se corre otra vez y se vuelve a leer la voz. Cada frase se controla: si los datos dejan de decir
// lo que dice el texto, no se escribe. Del mundo, la voz dice solo el puesto y la parte que estima la EIA: las
// cantidades son todas de la Secretaría de Energía (la EIA estima otra cifra para el mismo año).
// Uso, desde video/:  node scripts/guion-voz-petroleo.mjs
// Escribe: src/datos/petroleo-voz.json (las frases, cada una con su parte, que lee voz-elevenlabs.mjs) y
//          guiones/petroleo-voz.md (para leerlo)
// Después: node scripts/voz-elevenlabs.mjs petroleo claudio --velocidad 1.12
//          node scripts/editar-voz.mjs petroleo-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "petroleo.json"), "utf8"));

const anio = (s) => Number(s.match(/\d{4}/)[0]);

// Los títulos de cada parte, que la voz dice al empezarla (el video controla que sean los mismos)
const PREGUNTAS = {
  mundo: "¿Es la Argentina un país petrolero?",
  mapa: "¿De qué provincias sale el petróleo?",
  diez: "¿Qué provincias producen más que hace diez años?",
};

const p = d.provincias; // de la que más produce a la que menos, sin el mar (preparar-petroleo.mjs)
const [primera] = p;

// El último mes es el más alto de la serie
if (!d.record) throw new Error(`${d.mes} ya no es el mes más alto de la serie: reescribir`);
// "7 de cada 10 barriles": la parte del país redondeada a la decena, a no más de un punto
const decimos = Math.round(primera.pctPais / 10);
if (Math.abs(primera.pctPais - decimos * 10) > 1) throw new Error(`${primera.nombre} tiene ${primera.pctPais}% del país: reescribir "${decimos} de cada 10"`);
// Hace diez años: los mismos meses
if (anio(d.desde) - anio(d.desdeAntes) !== 10 || anio(d.hasta) - anio(d.hastaAntes) !== 10) throw new Error("Los dos períodos no están a diez años: reescribir");
// La primera de hoy era la tercera hace diez años
const antes = [...p].sort((a, b) => b.antes - a.antes);
const puesto = antes.indexOf(primera) + 1;
const PUESTOS = { 2: "la segunda", 3: "la tercera", 4: "la cuarta" };
if (!PUESTOS[puesto]) throw new Error(`${primera.nombre} era la ${puesto}.ª hace diez años: reescribir`);
const delante = antes.slice(0, puesto - 1).map((x) => x.nombre);
// "5,7 veces lo de entonces", con un decimal como veces() del sitio (no "casi 6 veces más", que se puede leer como
// seis veces más de lo que había)
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const veces = f1.format(Math.round((primera.kbd / primera.antes) * 10) / 10).replace(/,0$/, "");
if (primera.kbd / primera.antes < 2) throw new Error(`${primera.nombre} produce ${veces} veces lo de antes: reescribir`);
// "En las demás, la producción bajó": todas las otras provincias y el mar
const suben = [...p.slice(1), { nombre: "el mar", ...d.mar }].filter((x) => x.kbd >= x.antes);
if (suben.length) throw new Error(`También produce más que hace diez años: ${suben.map((x) => x.nombre).join(", ")}. Reescribir`);

// El mundo: "menos del 1%" y Neuquén como país, del mismo año
const mu = d.mundo;
if (mu.pct >= 1) throw new Error(`La Argentina tiene ${mu.pct}% del petróleo del mundo: reescribir "menos del 1%"`);
if (mu.neuquen.anio !== mu.anio) throw new Error("El puesto de Neuquén es de otro año que el de la Argentina: reescribir");
// Los últimos años: cuánto creció, y que el aumento sea de Vaca Muerta y el resto baje
const ev = d.evolucion;
const [e0, e1] = [ev[0], ev.at(-1)];
const NUMEROS = { 5: "cinco", 6: "seis", 7: "siete" };
const anios = NUMEROS[e1.anio - e0.anio];
const crecio = Math.round((e1.total / e0.total - 1) * 100);
if (!anios || crecio <= 0) throw new Error("La producción no creció en esos años: reescribir");
if (e1.vacaMuerta - e0.vacaMuerta < e1.total - e0.total || e1.resto >= e0.resto) throw new Error("El aumento ya no es todo de Vaca Muerta: reescribir");

const frases = [
  { parte: "mundo", id: "pregunta", texto: PREGUNTAS.mundo },
  { parte: "mundo", id: "puesto", texto: `En ${mu.anio} fue el productor número ${mu.puesto} del mundo, con menos del 1% del petróleo del planeta.` },
  {
    parte: "mundo",
    id: "crecio",
    texto: `Pero en ${anios} años su producción creció un ${crecio}%: de ${Math.round(e0.total)} mil barriles por día en ${e0.anio} a ${Math.round(e1.total)} mil en ${e1.anio}.`,
  },
  { parte: "mundo", id: "vacaMuerta", texto: "Todo el aumento vino de Vaca Muerta. El resto bajó." },
  { parte: "mundo", id: "record", texto: `En ${d.mes} llegó a ${Math.round(d.kbd)} mil por día, el mes más alto desde ${d.anioIni}.` },
  { parte: "mapa", id: "pregunta", texto: PREGUNTAS.mapa },
  { parte: "mapa", id: "donde", texto: `De cada 10 barriles, ${decimos} salen de una sola: ${primera.nombre}.` },
  { parte: "mapa", id: "pais", texto: `Si fuera un país, en ${mu.neuquen.anio} habría estado en el puesto ${mu.neuquen.puesto} del mundo.` },
  { parte: "diez", id: "pregunta", texto: PREGUNTAS.diez },
  {
    parte: "diez",
    id: "antes",
    // las que estaban delante se ven en las barras: la voz no las nombra (el texto ya pasa del minuto)
    texto: `Solo ${primera.nombre}. Hace diez años era ${PUESTOS[puesto]}: producía ${Math.round(primera.antes)} mil barriles por día.`,
  },
  { parte: "diez", id: "hoy", texto: `En el último año, ${Math.round(primera.kbd)} mil: ${veces} veces lo de entonces.` },
  { parte: "diez", id: "demas", texto: "En las demás, la producción bajó." },
  { parte: "cierre", id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// Las voces leídas con Claudio Antoci a 1,12: unas 0,4 s por palabra
const segundos = Math.round(palabras * 0.4);

writeFileSync(
  join(video, "src", "datos", "petroleo-voz.json"),
  JSON.stringify({ mes: d.mes, primera: primera.codigo, puesto, delante, veces, decimos, crecio, preguntas: PREGUNTAS, frases }, null, 2) + "\n",
);

const PARTES = { mundo: "El mundo", mapa: "El mapa", diez: "Diez años", cierre: "Cierre" };
const md = `# Voz: ¿Es la Argentina un país petrolero?

Lo escribe \`node scripts/guion-voz-petroleo.mjs\` con los datos de ${d.mes}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}
`;
writeFileSync(join(video, "guiones", "petroleo-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
