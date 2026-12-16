// Escribe el texto de la voz de la segunda versión del video del petróleo, "el viaje del barril" (pedido del autor del
// 13 de diciembre de 2026: animarlo con cigüeñas, torres y fotos de Neuquén, "dando una vuelta de tuerca", y sumar
// "donde se exporta o consume eso con un barco y el principal consumidor de petróleo argentino"). La primera versión
// (guion-voz-petroleo.mjs) no se toca. Tres partes: el mundo y los últimos seis años (las mismas frases que la primera),
// Neuquén y quién compra el petróleo que se exporta, que reemplaza a los diez años para que el video siga cerca del
// minuto. Ninguna cifra a mano: si el dato cambia, se corre otra vez y se vuelve a leer la voz. Cada frase se controla:
// si los datos dejan de decir lo que dice el texto, no se escribe.
// La voz dice "comprador" de lo que se exporta y no "consumidor": la mayor parte del crudo se refina en el país, y el
// INDEC cuenta lo exportado en dólares y toneladas (no se pasa a barriles para compararlo con la producción).
// Uso, desde video/:  node scripts/guion-voz-petroleo-viaje.mjs
// Lee: src/datos/petroleo.json (preparar-petroleo.mjs) y src/datos/petroleo-viaje.json (preparar-petroleo-viaje.mjs)
// Escribe: src/datos/petroleo-viaje-voz.json y guiones/petroleo-viaje-voz.md
// Después: node scripts/voz-elevenlabs.mjs petroleo-viaje claudio --velocidad 1.12 --ver (sin gastar), y sin --ver
//          node scripts/editar-voz.mjs petroleo-viaje-40s-claudio
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "petroleo.json"), "utf8"));
const x = JSON.parse(readFileSync(join(video, "src", "datos", "petroleo-viaje.json"), "utf8"));

const PREGUNTAS = {
  mundo: "¿Es la Argentina un país petrolero?",
  neuquen: "¿De qué provincias sale el petróleo?",
  barco: "¿Quién compra el petróleo que se exporta?",
};

const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
// "casi 6 de cada 10": la décima redondeada, con "casi" si el dato queda por debajo
const deCada10 = (pct) => {
  const n = Math.round(pct / 10);
  return { n, casi: pct < n * 10 - 0.5 };
};

// 1. El mundo y los seis años (los mismos controles que guion-voz-petroleo.mjs)
const p = d.provincias;
const [primera] = p;
if (!d.record) throw new Error(`${d.mes} ya no es el mes más alto de la serie: reescribir`);
const decimos = Math.round(primera.pctPais / 10);
if (Math.abs(primera.pctPais - decimos * 10) > 1) throw new Error(`${primera.nombre} tiene ${primera.pctPais}% del país: reescribir "${decimos} de cada 10"`);
const mu = d.mundo;
if (mu.pct >= 1) throw new Error(`La Argentina tiene ${mu.pct}% del petróleo del mundo: reescribir "menos del 1%"`);
if (mu.neuquen.anio !== mu.anio) throw new Error("El puesto de Neuquén es de otro año que el de la Argentina: reescribir");
const ev = d.evolucion;
const [e0, e1] = [ev[0], ev.at(-1)];
const NUMEROS = { 5: "cinco", 6: "seis", 7: "siete" };
const anios = NUMEROS[e1.anio - e0.anio];
const crecio = Math.round((e1.total / e0.total - 1) * 100);
if (!anios || crecio <= 0) throw new Error("La producción no creció en esos años: reescribir");
if (e1.vacaMuerta - e0.vacaMuerta < e1.total - e0.total || e1.resto >= e0.resto) throw new Error("El aumento ya no es todo de Vaca Muerta: reescribir");

// 2. Quién compra: el último año completo del INDEC, comparado con el primero de los seis años de la producción
const ult = x.serie.at(-1);
const base = x.serie.find((s) => s.anio === e0.anio);
if (!base) throw new Error(`No hay exportaciones de ${e0.anio}`);
if (ult.anio !== e1.anio) throw new Error(`Las exportaciones llegan a ${ult.anio} y la producción a ${e1.anio}: reescribir "En ${ult.anio}"`);
const veces = ult.musd / base.musd;
if (veces < 2) throw new Error(`Lo exportado es ${f1.format(veces)} veces lo de ${base.anio}: reescribir`);
const [comprador, segundo] = ult.paises;
// La frase del barco y la de la cordillera son de Estados Unidos y Chile: si cambia el orden, se reescriben (en 2024
// Chile compró más que Estados Unidos)
if (comprador.codigo !== "US" || segundo.codigo !== "CL") throw new Error(`Los dos primeros compradores son ${comprador.nombre} y ${segundo.nombre}: reescribir`);
if (x.barco.destino !== "US") throw new Error("El barco no va al primer comprador: reescribir");
const c1 = deCada10(comprador.pct);
const c2 = deCada10(segundo.pct);
if (c2.casi || c1.n + c2.n > 10) throw new Error(`Chile tiene ${segundo.pct}%: reescribir "otros ${c2.n}"`);
const musd = f0.format(Math.round(ult.musd));
const vecesTexto = f1.format(Math.round(veces * 10) / 10).replace(/,0$/, "");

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
  { parte: "neuquen", id: "pregunta", texto: PREGUNTAS.neuquen },
  { parte: "neuquen", id: "donde", texto: `De cada 10 barriles, ${decimos} salen de una sola: ${primera.nombre}.` },
  { parte: "neuquen", id: "pais", texto: `Si fuera un país, en ${mu.neuquen.anio} habría estado en el puesto ${mu.neuquen.puesto} del mundo.` },
  { parte: "barco", id: "pregunta", texto: PREGUNTAS.barco },
  { parte: "barco", id: "cuanto", texto: `En ${ult.anio} la Argentina exportó petróleo crudo por ${musd} millones de dólares: ${vecesTexto} veces lo de ${base.anio}.` },
  { parte: "barco", id: "comprador", texto: `${c1.casi ? "Casi " : ""}${c1.n} de cada 10 dólares los pagó ${comprador.nombre}, adonde viaja en barco.` },
  { parte: "barco", id: "segundo", texto: `Otros ${c2.n} los pagó ${segundo.nombre}, del otro lado de la cordillera.` },
  { parte: "cierre", id: "cierre", texto: "Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round(palabras * 0.4);

writeFileSync(
  join(video, "src", "datos", "petroleo-viaje-voz.json"),
  JSON.stringify(
    {
      mes: d.mes,
      decimos,
      crecio,
      exportado: { anio: ult.anio, base: base.anio, veces: vecesTexto, comprador: c1, segundo: c2 },
      preguntas: PREGUNTAS,
      frases,
    },
    null,
    2,
  ) + "\n",
);

const PARTES = { mundo: "El mundo", neuquen: "Neuquén", barco: "El barco", cierre: "Cierre" };
const md = `# Voz: ¿Es la Argentina un país petrolero? (el viaje del barril)

Lo escribe \`node scripts/guion-voz-petroleo-viaje.mjs\` con los datos de ${d.mes} y las exportaciones de ${ult.anio}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}
`;
writeFileSync(join(video, "guiones", "petroleo-viaje-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
