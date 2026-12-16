// Escribe el texto de la voz de la versión del video del petróleo que contesta su pregunta. Sale de dos comentarios
// del 14 de diciembre de 2026: "quiero saber por qué me importa esto, en qué me influye a mi persona" y, sobre el
// petróleo, "no responde la pregunta que plantea: ¿es la Argentina un país petrolero?". El autor eligió: el "por qué
// te importa" en los primeros segundos, "vos" en todo el video, sin veredicto (un repaso de los datos y que quien mira
// conteste en los comentarios) y un llamado a Datina al final.
// Un tercer comentario del mismo día pidió un guion "más audiovisual": no tantas preguntas, a lo sumo una al comienzo
// bien enunciada o todas anunciadas al inicio, después un solo hilo sin cortarlo con otra pregunta y su respuesta, y
// terminar con una conclusión que empiece con "Entonces", para que no quede en el aire.
// Después de ver el video (14/12/2026), el autor cambió dos frases: "Si vivís en Neuquén" quedaba raro ("De Neuquén
// salen...") y al final, sin "lo decidís vos", solo "dejá tu respuesta en los comentarios". Después pidió sacar "Te importa
// aunque no cargues nafta" (le hacía ruido) y que el final diga a qué contestar: "¿Vos pensás que vivís en un país
// petrolero? Dejá tu respuesta en los comentarios", como en la primera versión. Por último, volvió a la pregunta de los
// primeros videos: "¿Es la Argentina un país petrolero?" (y al final, "¿Vos pensás que la Argentina es...?").
// El sitio no define "país petrolero": la voz anuncia al comienzo las tres cosas que hay que mirar y las cuenta de
// corrido, sin preguntas en el medio.
//   1. Cuánto produce (el puesto en el mundo, los seis años de Vaca Muerta y Neuquén)
//   2. Si vende más combustibles de los que compra (la balanza energética en dólares)
//   3. Cuánto pesa en lo que exporta (los complejos exportadores, y quién compra el crudo)
// Las versiones anteriores (guion-voz-petroleo.mjs y guion-voz-petroleo-viaje.mjs) no se tocan. Ninguna cifra a mano:
// si el dato cambia, se corre otra vez y se vuelve a leer la voz. Cada frase se controla: si los datos dejan de decir
// lo que dice el texto, no se escribe.
// Uso, desde video/:  node scripts/preparar-petroleo.mjs, node scripts/preparar-petroleo-viaje.mjs,
//                     node scripts/preparar-petroleo-preguntas.mjs y después este
// Lee: src/datos/petroleo.json, src/datos/petroleo-viaje.json y src/datos/petroleo-preguntas.json
// Escribe: src/datos/petroleo-preguntas-voz.json y guiones/petroleo-preguntas-voz.md
// Después, solo con la aprobación del autor (gasta créditos):
//          node scripts/voz-elevenlabs.mjs petroleo-preguntas claudio --velocidad 1.12 --ver (sin gastar), y sin --ver
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const leerJson = (nombre) => JSON.parse(readFileSync(join(video, "src", "datos", nombre), "utf8"));
const d = leerJson("petroleo.json");
const x = leerJson("petroleo-viaje.json");
const q = leerJson("petroleo-preguntas.json");

// Una sola pregunta, al comienzo
const PREGUNTAS = {
  gancho: "¿Es la Argentina un país petrolero?",
};

const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
// "13,7%" y "10%", como pct() del sitio
const pct = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
// "casi 6 de cada 10": la décima redondeada, con "casi" si el dato queda por debajo
const deCada10 = (v) => {
  const n = Math.round(v / 10);
  return { n, casi: v < n * 10 - 0.5 };
};

// 1. ¿Es de los que más producen? (los mismos controles que guion-voz-petroleo-viaje.mjs)
const [primera] = d.provincias;
const decimos = Math.round(primera.pctPais / 10);
if (Math.abs(primera.pctPais - decimos * 10) > 1) throw new Error(`${primera.nombre} tiene ${primera.pctPais}% del país: reescribir "${decimos} de cada 10"`);
if (primera.nombre !== "Neuquén") throw new Error(`La primera provincia es ${primera.nombre}: reescribir la frase de Neuquén`);
const mu = d.mundo;
if (mu.pct >= 1) throw new Error(`La Argentina tiene ${mu.pct}% del petróleo del mundo: reescribir "menos del 1%"`);
if (mu.puesto <= 10) throw new Error(`La Argentina es el productor número ${mu.puesto}: reescribir el "No" de la primera pregunta`);
if (mu.neuquen.anio !== mu.anio) throw new Error("El puesto de Neuquén es de otro año que el de la Argentina: reescribir");
const ev = d.evolucion;
const [e0, e1] = [ev[0], ev.at(-1)];
const NUMEROS = { 5: "cinco", 6: "seis", 7: "siete" };
const anios = NUMEROS[e1.anio - e0.anio];
const crecio = Math.round((e1.total / e0.total - 1) * 100);
if (!anios || crecio <= 0) throw new Error("La producción no creció en esos años: reescribir");
if (e1.vacaMuerta - e0.vacaMuerta < e1.total - e0.total || e1.resto >= e0.resto) throw new Error("El aumento ya no es todo de Vaca Muerta: reescribir");

// 2. ¿Vende más combustibles de los que compra? La racha de años con saldo a favor que llega al último año, y el
// período anterior con saldo en contra: empieza después de la última racha de dos años o más a favor, y los años
// sueltos a favor que tenga se nombran ("salvo 2020")
const bal = q.balanza.serie;
const bUlt = bal.at(-1);
if (bUlt.saldo <= 0) throw new Error(`En ${bUlt.anio} compró más combustibles de los que vendió: reescribir la segunda pregunta`);
if (bUlt.expo <= 0) throw new Error("Sin exportaciones de combustibles: reescribir el gancho");
let iRacha = bal.length - 1;
while (iRacha > 0 && bal[iRacha - 1].saldo > 0) iRacha--;
if (iRacha === 0) throw new Error("Toda la serie tiene saldo a favor: reescribir");
const desde = bal[iRacha].anio;
let iAntes = 0;
for (let j = iRacha - 1; j > 0; j--) {
  if (bal[j].saldo > 0 && bal[j - 1].saldo > 0) {
    iAntes = j + 1;
    break;
  }
}
const antes = bal.slice(iAntes, iRacha);
const salvo = antes.filter((b) => b.saldo > 0).map((b) => b.anio);
if (salvo.length > 1) throw new Error(`Entre ${antes[0].anio} y ${desde - 1} hubo ${salvo.length} años a favor: reescribir "salvo"`);
if (antes.length < 3) throw new Error(`El período en contra es de ${antes.length} años: reescribir`);
const saldoTexto = f0.format(Math.round(bUlt.saldo / 100) * 100);
const antesTexto = `De ${antes[0].anio} a ${desde - 1}, la Argentina compró afuera más combustibles de los que vendió todos los años${salvo.length ? `, salvo ${salvo[0]}` : ""}.`;
const ahoraTexto =
  desde === bUlt.anio
    ? `En ${bUlt.anio} fue al revés: vendió ${saldoTexto} millones de dólares más de lo que compró.`
    : `Desde ${desde} es al revés: en ${bUlt.anio} vendió ${saldoTexto} millones de dólares más de lo que compró.`;

// 3. ¿Es lo que más vende al mundo? El petróleo segundo, detrás de la soja, contando toda la cadena (los complejos
// del INDEC), y quién compra el crudo (lo exportado por país)
const [c0, c1x] = q.complejos.lista;
if (c0.nombre !== "Complejo soja" || c1x.nombre !== "Petróleo") throw new Error(`Los dos primeros complejos son ${c0.nombre} y ${c1x.nombre}: reescribir la tercera pregunta`);
const periodo = q.complejos.periodo;
const enPeriodo = /^\d/.test(periodo) ? `en ${periodo}` : `en el ${periodo}`;
const ult = x.serie.at(-1);
if (ult.anio !== e1.anio) throw new Error(`Las exportaciones llegan a ${ult.anio} y la producción a ${e1.anio}: reescribir "En ${ult.anio}"`);
const [comprador, segundo] = ult.paises;
// La frase del barco es de Estados Unidos y Chile: si cambia el orden, se reescribe (en 2024 Chile compró más)
if (comprador.codigo !== "US" || segundo.codigo !== "CL") throw new Error(`Los dos primeros compradores son ${comprador.nombre} y ${segundo.nombre}: reescribir`);
if (x.barco.destino !== "US") throw new Error("El barco no va al primer comprador: reescribir");
const k1 = deCada10(comprador.pct);
const k2 = deCada10(segundo.pct);
if (k2.casi || k1.n + k2.n > 10) throw new Error(`Chile tiene ${segundo.pct}%: reescribir "otros ${k2.n}"`);

const frases = [
  { parte: "gancho", id: "pregunta", texto: PREGUNTAS.gancho },
  {
    parte: "gancho",
    id: "tres",
    texto: "Para saberlo, hay que mirar tres cosas: cuánto produce, si vende más combustibles de los que compra y cuánto pesa en lo que exporta.",
  },
  {
    parte: "produce",
    id: "puesto",
    texto: `Frente al mundo, produce poco: en ${mu.anio} fue el productor número ${mu.puesto}, con menos del 1% del petróleo del planeta.`,
  },
  {
    parte: "produce",
    id: "crecio",
    texto: `Pero entre ${e0.anio} y ${e1.anio} su producción creció un ${crecio}%, y todo el aumento vino de Vaca Muerta.`,
  },
  { parte: "produce", id: "neuquen", texto: `De ${primera.nombre} salen ${decimos} de cada 10 barriles del país.` },
  { parte: "dolares", id: "vuelta", texto: "En dólares, la cuenta de los combustibles dio vuelta." },
  { parte: "dolares", id: "antes", texto: antesTexto },
  { parte: "dolares", id: "ahora", texto: ahoraTexto },
  {
    parte: "exporta",
    id: "segundo",
    texto: "Y entre todo lo que la Argentina le vende al mundo, el petróleo es lo segundo, detrás de la soja.",
  },
  {
    parte: "exporta",
    id: "cadena",
    texto: `Contando del crudo a la nafta, fue el ${pct(c1x.pct)}% de lo exportado ${enPeriodo}. La soja, el ${pct(c0.pct)}%.`,
  },
  {
    parte: "exporta",
    id: "barco",
    texto: `En ${ult.anio}, ${k1.casi ? "casi " : ""}${k1.n} de cada 10 dólares del crudo exportado los pagó ${comprador.nombre}, adonde viaja en barco. Otros ${k2.n}, ${segundo.nombre}.`,
  },
  {
    parte: "cierre",
    id: "repaso",
    texto: `Entonces: el número ${mu.puesto} del mundo, que vende más combustibles de los que compra y para el que el petróleo es lo segundo que más exporta.`,
  },
  {
    parte: "cierre",
    id: "comentarios",
    texto: "¿Vos pensás que la Argentina es un país petrolero? Dejá tu respuesta en los comentarios.",
  },
  { parte: "cierre", id: "datina", texto: "Conocé más datos de tu provincia en Datina. Las 24 Argentinas en números." },
];

if (frases.some((f) => f.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
if (frases.some((f) => / y (i|hi)[^e]/i.test(f.texto))) throw new Error('Una frase tiene "y" delante del sonido de la i');
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
const segundos = Math.round(palabras * 0.4);

writeFileSync(
  join(video, "src", "datos", "petroleo-preguntas-voz.json"),
  JSON.stringify(
    {
      mes: d.mes,
      decimos,
      crecio,
      balanza: { desde, ultimo: bUlt.anio, saldo: saldoTexto, antesDesde: antes[0].anio, salvo },
      complejos: { periodo, petroleo: c1x.pct, soja: c0.pct },
      exportado: { anio: ult.anio, comprador: k1, segundo: k2 },
      preguntas: PREGUNTAS,
      frases,
    },
    null,
    2,
  ) + "\n",
);

const PARTES = {
  gancho: "La pregunta",
  produce: "Cuánto produce",
  dolares: "Los dólares",
  exporta: "Lo que exporta",
  cierre: "Cierre",
};
const md = `# Voz: ¿Es la Argentina un país petrolero? (la versión que contesta su pregunta)

Lo escribe \`node scripts/guion-voz-petroleo-preguntas.mjs\` con la producción hasta ${e1.anio}, la balanza de combustibles hasta ${bUlt.anio}, los complejos exportadores del ${periodo} y el petróleo crudo exportado en ${ult.anio}: no se edita a mano. Si el sitio se actualiza, se corre otra vez y se vuelve a leer la voz.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12. Sin grabar: la voz se graba con la aprobación del autor.

${frases.map((f, i) => `${i + 1}. (${PARTES[f.parte]}) ${f.texto}`).join("\n\n")}

## Qué cuenta cada dato

- **Balanza de combustibles:** ${q.balanza.queCuenta}, en ${q.balanza.unidad}. Fuente: ${q.balanza.fuente}.
- **Complejos exportadores:** ${q.complejos.queCuenta}. El complejo soja suma los porotos, la harina, el aceite y el biodiésel. ${q.complejos.unidad}, ${periodo}. Fuente: ${q.complejos.fuente}.
- **Producción, puesto en el mundo y Neuquén:** ${d.fuente}, y la EIA para el mundo (como en \`petroleo-viaje-voz.md\`).
- **Quién compra el crudo:** ${x.fuente}, en ${x.unidad}.
`;
writeFileSync(join(video, "guiones", "petroleo-preguntas-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
