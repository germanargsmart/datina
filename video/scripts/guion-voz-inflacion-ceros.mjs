// Escribe el texto de la voz del video de inflación (16 de diciembre de 2026). Pedido del autor: "la inflación de los
// últimos 100 años, con comparación internacional y cuántos ceros se le sacaron a la moneda en democracia". Con la
// primera toma pidió menos cifras en la voz (unas 16, contra las 4 del método) y sumar "cuántos años vivimos con
// inflación".
//
// La serie oficial del INDEC empieza en 1943 (no hay una serie oficial descargable anterior): la voz dice "83 años" y
// no "cien". Las cifras salen de src/datos/inflacion.json (scripts/preparar-inflacion.mjs).
//
// La premisa (Y, Pero, Entonces, como en natalidad-diez):
//   Y: desde 1970 se le sacaron 13 ceros a la moneda, y en casi 8 de cada 10 años la inflación tuvo dos dígitos.
//   Pero: siete de esos ceros se sacaron en democracia, con la hiperinflación en el medio.
//   Entonces: lo que costaba un peso en 1992 hoy cuesta más de 3.300: los ceros vuelven. Antes, la comparación con el
//   mundo (FMI) y los vecinos.
// El gancho es la pregunta y su respuesta enseguida ("Desde 1970, fueron 13").
//
// Cifras en la voz: 13, los 83 años de registro, 8 de cada 10, los 7 de la democracia, los 4 países y los 3.300. Los
// años de cada moneda, el récord de 1989 (4.923,5%), los 17 ceros de los precios y el 31,5% de 2025 van en pantalla.
//
// Reglas del texto: frases de 14 palabras como mucho, una sola pregunta, cierre con "Entonces", la variedad de
// scripts/variedad.mjs (tema: "cero"), sin punto y coma y ninguna cifra a mano.
//
// Uso, desde video/:  node scripts/preparar-inflacion.mjs && node scripts/guion-voz-inflacion-ceros.mjs
// Escribe: src/datos/inflacion-ceros-voz.json y guiones/inflacion-ceros-voz.md
// Después, con el sí del autor (gasta créditos de ElevenLabs):
//          node scripts/voz-elevenlabs.mjs inflacion-ceros claudio --velocidad 1.12
//          node scripts/editar-voz.mjs inflacion-ceros-40s-claudio
//          python scripts/pausar-voz.py inflacion-ceros
import { readFileSync, writeFileSync } from "node:fs";
import { controlarVariedad } from "./variedad.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "inflacion.json"), "utf8"));
const ESTE_ANIO = new Date().getFullYear();

// Las mismas reglas que el sitio (src/estilo/textos.ts): punto de miles, un decimal, mitad hacia arriba, sin ",0"
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0, useGrouping: "always" });
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = (v) => f0.format(v);
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");

const PREGUNTA = "¿Cuántos ceros le sacó la Argentina a su moneda?";

// ─── Los ceros ─────────────────────────────────────────────────────────────────────────────────────────────
const total = d.monedas.reduce((a, m) => a + m.ceros, 0);
const enDemocracia = d.monedas.filter((m) => m.enDemocracia);
const cerosDemocracia = enDemocracia.reduce((a, m) => a + m.ceros, 0);
const desde = d.monedas[0].vigencia.slice(0, 4);
const nombres = enDemocracia.map((m) => m.moneda);
if (nombres.join() !== "Austral,Peso") throw new Error(`Las monedas de la democracia son ${nombres}: reescribir "el austral y el peso"`);
const [austral, peso] = enDemocracia.map((m) => ({ ...m, anio: Number(m.vigencia.slice(0, 4)) }));
if (!(cerosDemocracia * 2 > total)) throw new Error("Los ceros de la democracia no son más de la mitad: reescribir el giro");

// ─── Los precios desde 1943 ────────────────────────────────────────────────────────────────────────────────
// El índice empieza en enero de 1943: la primera variación de diciembre a diciembre es la de 1944. El INDEC es de 1968:
// la serie que publica empalma los índices oficiales desde 1943 (por eso "registro oficial" y no "el INDEC mide")
const anioMide = d.anioIni - 1;
const aniosRegistro = ESTE_ANIO - anioMide;
const ceros17 = Math.floor(d.log10Total);
if (d.log10Total - ceros17 > 0.1) throw new Error(`Los precios se multiplicaron por 10^${d.log10Total.toFixed(2)}: "un 1 seguido de ${ceros17} ceros" se queda corto`);
// "Vivimos casi 8 de cada 10 [años] con inflación de al menos dos dígitos": años con 10% o más, sobre los años con dato
const conDosDigitos = d.serie.filter((s) => s.valor >= 10).length;
const proporcion = (conDosDigitos / d.serie.length) * 10;
const deDiez = Math.ceil(proporcion);
if (deDiez - proporcion > 0.25 || deDiez === proporcion) throw new Error(`Son ${proporcion.toFixed(2)} de cada 10: reescribir "casi ${deDiez} de cada 10"`);
const record = d.record;
if (!(record.anio > austral.anio && record.anio < peso.anio)) throw new Error(`El récord (${record.anio}) no quedó entre el austral y el peso: reescribir "entre uno y otro"`);
if (record.valor < 1000) throw new Error(`El récord es ${record.valor}%: reescribir "hiperinflación"`);

// ─── La región, en el largo plazo (FMI, fin de período) ────────────────────────────────────────────────────
// Segundo pedido del autor (16/12/2026): no solo el año pasado, "más histórico". Uruguay y Perú, con los años seguidos
// que llevan con un dígito, y la Argentina en el mismo lapso (su serie, no la del FMI, que la tiene desde 1998)
const ult = d.serie.at(-1);
const reg = Object.fromEntries(d.mundo.region.map((r) => [r.nombre, r]));
const uru = reg.Uruguay;
const peru = reg["Perú"];
if (!(uru.seguidosUnDigito >= 15 && peru.seguidosUnDigito > uru.seguidosUnDigito)) { // Perú primero: "hace", y Uruguay después, con "ya son"
  throw new Error(`Uruguay lleva ${uru.seguidosUnDigito} y Perú ${peru.seguidosUnDigito}: reescribir la región`);
}
if (uru.desde > uru.ultimoAlto - 5) throw new Error("El FMI no tiene años de Uruguay antes de su racha: no se puede decir \"hace\"");
const fmi = JSON.parse(readFileSync(join(video, "datos", "inflacion", "fmi_fin_de_periodo.json"), "utf8")).values.PCPIEPCH;
for (const r of [peru, uru]) {
  for (let a = r.ultimoAlto + 1; a <= ult.anio; a++) if (!Number.isFinite(fmi[r.codigo][a])) throw new Error(`Al FMI le falta ${r.nombre} ${a}: la racha no se puede decir`);
}
const peruHiper = Object.entries(fmi.PER).filter(([a, v]) => Number(a) <= ult.anio && v >= 1000).map(([a]) => Number(a));
if (!peruHiper.length) throw new Error('Perú no pasó de 1.000% en ningún año: reescribir "Perú también la tuvo"');
const argUnDigito = d.serie.filter((s) => s.anio > uru.ultimoAlto && s.valor < 10).length;
const VECES = { 1: "una vez", 2: "2 veces", 3: "3 veces" };
if (!VECES[argUnDigito]) throw new Error(`La Argentina tuvo un dígito ${argUnDigito} veces desde ${uru.ultimoAlto + 1}: reescribir`);
// "Un peso de hoy equivale a diez billones de los de 1969": un 1 seguido de los ceros que se sacaron
const EN_PALABRAS = { 13: "diez billones" };
if (!EN_PALABRAS[total]) throw new Error(`Se sacaron ${total} ceros: sumar a EN_PALABRAS cómo se dice 10^${total}`);
const anioViejo = Number(desde) - 1;
// Desde la vuelta de la democracia (pedido del autor del 16/12/2026: "ponelo en perspectiva desde 1983, así es más
// claro"): el peso de hoy en pesos argentinos de fines de 1983, la fila de esos billetes y cuánto se multiplicaron los precios
const anioDemo = Number(d.democracia.slice(0, 4));
const EN_PALABRAS_DEMO = { 7: "diez millones" };
if (!EN_PALABRAS_DEMO[cerosDemocracia]) throw new Error(`En democracia se sacaron ${cerosDemocracia} ceros: sumar cómo se dice 10^${cerosDemocracia}`);
// La fila del Obelisco a La Quiaca no convenció (16/12/2026, "no me cierra mucho"): en su lugar, lo que compraba un peso
// de entonces y lo que valen hoy todos los billetes y monedas de fines de 1983, en boletos de colectivo
if (!d.circulacion1983Hoy || !d.colectivo) throw new Error("Faltan la circulación de 1983 y el boleto: correr preparar-inflacion.mjs");
const compraba = Math.round(d.pesoDemocraciaHoy);
const plataHoy = Math.round(d.circulacion1983Hoy / 100) * 100; // "unos 6.600"
if (Math.abs(plataHoy / d.circulacion1983Hoy - 1) > 0.02) throw new Error("La plata de 1983 no se redondea bien a centenas");
const boletos = d.circulacion1983Hoy / d.colectivo.precio;
const viajes = Math.ceil(boletos); // "no alcanzan ni para 7 viajes"
if (viajes - boletos < 0.15) throw new Error(`La plata de 1983 paga ${boletos} boletos: casi ${viajes}, reescribir la frase`);
const multDemo = Math.floor(d.multiplicoDemocracia / 1e9) * 1e9;
if (multDemo < 1e9) throw new Error(`Desde ${anioDemo} los precios se multiplicaron ${d.multiplicoDemocracia}: reescribir el cierre`);
const multDemoTexto = `${n0(multDemo / 1e6)} millones`;

// ─── El peso de 1992, hoy ──────────────────────────────────────────────────────────────────────────────────
if (Number(d.mesUlt.slice(0, 4)) !== ESTE_ANIO) throw new Error(`El último mes es ${d.mesUlt}: reescribir "hoy"`);
// A miles: con San Luis da 3.346 y con CABA de 2013 a 2016, unos 3.300. "Más de 3.000" vale con las dos
const hoyCuesta = Math.floor(d.multiplicoPeso / 1000) * 1000;
if (hoyCuesta < 1000) throw new Error(`Un peso de ${peso.anio} hoy cuesta ${d.multiplicoPeso}: reescribir el cierre`);
// La voz dice "en enero": multiplicoPeso parte de diciembre del año anterior. Con un mes de hasta 10% de inflación
// en el medio (enero de 1992 fue de 3%), la cifra tiene que seguir pasando lo que dice la voz
if (d.multiplicoPeso / 1.1 < hoyCuesta) throw new Error(`Desde enero de ${peso.anio} podría no pasar los ${hoyCuesta}: decir "a comienzos de"`);

// ─── El texto y su partitura ───────────────────────────────────────────────────────────────────────────────
// `ve`: qué entra en pantalla con la frase. `pausa`: silencio total después, en ms (lo pone pausar-voz.py).
// `enfasis`: la palabra donde cae el golpe visual (sello o caja), al final de la frase cuando se puede.
// Desde el 16/12/2026 (cuarta versión), el guion refinado que le pasaron al autor, con los cambios que piden las reglas:
// "o más" -> "al menos" y "más de 3.000" -> "arriba de 3.000" (variedad: "más" iba cuatro veces), "la híper" -> "la
// tuvo" (la familia "hiper" en dos frases seguidas, y "híper" puede leerse mal), "sufrió" sale (tono neutro), Uruguay
// sin "lleva" (dos frases seguidas), "período" -> "tiempo", y "El resultado se nota rápido" -> "Entonces" (regla del
// cierre, y "resultado" sugiere una causa). La pregunta de los comentarios va con sus signos, como la eligió el autor el
// 16/12/2026 en natalidad ("¿Y vos, a qué lo atribuís?"): es la única otra pregunta, y va al final.
// Revisión del 16/12/2026 (dos agentes, reglas y datos): "En ese mismo tiempo" se podía oír como los 29 años de Perú
// (ahí la Argentina tuvo 8 años de un dígito, no 2): ahora nombra los 22 de Uruguay. "Desde 1970, 13" pasó a "13 desde
// 1970" (la respuesta llega antes). "De los de entonces" podía ser el peso de 1970 (10^11): "de antes de 1970". "Llegó
// corriendo detrás" no vale para el peso ley de 1970 (inflación baja): "vino a borrar lo que sumó". "El registro oficial
// cubre 83 años" era una serie armada con varias fuentes y 82 variaciones: "hay datos oficiales desde 1943". "En 1992"
// pasó a "en enero de 1992": con el promedio de 1992 da 3.005 y desde diciembre, 2.850. Y "la causa principal" suponía
// una sola causa.
const frases = [
  { parte: "gancho", id: "pregunta", recurso: "La pregunta del título", ve: "La pregunta entera sobre un billete viejo lleno de ceros, desde el primer cuadro", pausa: 250, texto: PREGUNTA },
  { parte: "gancho", id: "respuesta", recurso: "La respuesta con su tamaño, enseguida, y el recorte en democracia", ve: `"${total} ceros" con su golpe de sello, y se encienden ${cerosDemocracia} con ${d.democracia.split("-").reverse().join("/")} arriba`, pausa: 350, enfasis: String(cerosDemocracia), texto: `${total} desde ${desde}, y ${cerosDemocracia} desde la vuelta de la democracia.` },
  { parte: "gancho", id: "millones", recurso: "La escala, desde 1983", ve: `${n0(10 ** cerosDemocracia)}: se tachan los ceros hasta que queda $1`, pausa: 350, enfasis: "millones", texto: `Un peso de hoy equivale a ${EN_PALABRAS_DEMO[cerosDemocracia]} de los de fines de ${anioDemo}.` },
  { parte: "gancho", id: "compraba", recurso: "Lo que compraba un peso (pregunta de Camila, 16/12/2026)", ve: `Un billete de 1 peso argentino de 1983 en una balanza contra $${n0(compraba)} de hoy en billetes actuales`, pausa: 350, enfasis: String(compraba), texto: `Pero uno de aquellos compraba lo que ahora cuesta ${n0(compraba)}.` },
  { parte: "gancho", id: "plata", recurso: "Toda la plata de 1983, hoy (BCRA, Memoria 1983)", ve: `Una montaña con los ${n0(Math.round(d.circulacion1983.valor / 1e6))} millones de pesos argentinos que circulaban el ${d.circulacion1983.fecha.split("-").reverse().join("/")}, que se achica hasta $${n0(plataHoy)} de hoy`, pausa: 300, enfasis: n0(plataHoy), texto: `Y todo el efectivo de entonces, hoy suma unos ${n0(plataHoy)} pesos.` },
  { parte: "gancho", id: "colectivo", recurso: "En algo de todos los días", ve: `${viajes} boletos de colectivo de la ${d.colectivo.lugar} ($${n1(d.colectivo.precio)} desde ${d.colectivo.desde.split("-").reverse().join("/")}): el último queda sin pagar`, pausa: 700, enfasis: String(viajes), texto: `No alcanza ni para ${viajes} viajes en colectivo.` },
  { parte: "fondo", id: "detras", recurso: "El problema de fondo: por qué se sacan ceros", ve: `Los billetes de cada moneda, del de ${anioViejo} al de ${peso.anio}, entran uno detrás del otro`, pausa: 300, texto: "Cada moneda nueva vino a borrar lo que sumó la inflación." },
  { parte: "fondo", id: "registro", recurso: "La prueba, con la fuente en pantalla", ve: `Una etiqueta de precio de ${anioMide}, con "IPC oficial, serie histórica" abajo (el INDEC nació en 1968)`, pausa: 300, texto: `Hay datos oficiales de precios desde ${anioMide}.` },
  { parte: "fondo", id: "vivimos", recurso: "Cuántos años vivimos con inflación", ve: `Una grilla de ${d.serie.length} cuadritos, uno por año desde ${d.anioIni}: se pintan los ${conDosDigitos} de dos dígitos o más`, pausa: 800, enfasis: "dígitos", texto: `En casi ${deDiez} de cada 10 años, tuvimos subas de al menos dos dígitos.` },
  { parte: "giro", id: "monedas", recurso: "Los dos cambios, con la hiperinflación en el medio", ve: `El austral (${austral.anio}, −${austral.ceros} ceros), el pico de ${record.anio} (${n1(record.valor)}%) y el peso (${peso.anio}, −${peso.ceros} ceros)`, pausa: 700, texto: "Entre el austral y el peso actual, llegó la hiperinflación." },
  { parte: "region", id: "peru", recurso: "El contraste regional: Perú también tuvo hiperinflación", ve: `El mapa de la región con el último año de dos dígitos de cada país (${d.mundo.region.map((r) => `${r.nombre}, ${r.ultimoAlto ?? "sin"}`).join("; ")}). Perú se enciende: hiperinflación en ${peruHiper.join(", ")}`, pausa: 350, texto: `Perú también la tuvo, pero ya lleva ${peru.seguidosUnDigito} años con un dígito.` },
  { parte: "region", id: "uruguay", recurso: "El vecino, con su racha", ve: `Las rachas, a fin de cada año (diciembre contra diciembre): Perú ${peru.seguidosUnDigito} años seguidos, Uruguay ${uru.seguidosUnDigito}`, pausa: 350, enfasis: String(uru.seguidosUnDigito), texto: `Uruguay, ${uru.seguidosUnDigito}.` },
  { parte: "region", id: "argentina", recurso: "El contraste, en el mismo lapso que Uruguay", ve: `Debajo de Uruguay, la línea ${uru.ultimoAlto + 1}-${ult.anio} de la Argentina con sus ${uru.seguidosUnDigito} cuadritos: ${argUnDigito} sin pintar (no es una racha, son años sueltos)`, pausa: 800, texto: `En esos mismos ${uru.seguidosUnDigito} años, la Argentina estuvo así solo ${VECES[argUnDigito]}.` },
  { parte: "entonces", id: "hoy", recurso: "Bajada: Entonces, con un dato nuevo", ve: `"x ${multDemoTexto}" sobre una lluvia de billetes de todas las monedas, con ${d.democracia.split("-").reverse().join("/")} y ${d.mesUlt.split("-").reverse().join("/")} abajo`, pausa: 800, enfasis: "millones", texto: `Entonces, en democracia, los precios se multiplicaron por más de ${multDemoTexto}.` },
  { parte: "cierre", id: "causa", recurso: "La pregunta que los datos no contestan", ve: "La pregunta para los comentarios, con el Himno que entra", pausa: 250, texto: "¿Por qué creés que tuvimos tantos años de inflación?" },
  { parte: "cierre", id: "leemos", recurso: "El pedido de comentarios", ve: "\"Te leemos en los comentarios\" se escribe debajo de la pregunta", pausa: 300, texto: "Te leemos en los comentarios." },
  { parte: "cierre", id: "datina", recurso: "El llamado a Datina", ve: "Datina y el sol", pausa: 0, texto: "Más datos, en Datina." },
];

for (const f of frases) {
  if (f.enfasis && !f.texto.split(/\s+/).some((w) => w.replace(/[^\p{L}\p{N},.%]/gu, "").replace(/\.$/, "") === f.enfasis)) {
    throw new Error(`La palabra con énfasis "${f.enfasis}" no está en la frase "${f.id}"`);
  }
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = frases.map((f) => f.texto).join(" ");
if (todo.includes(";")) throw new Error("Una frase tiene punto y coma");
// Una sola pregunta, la del título, más la de los comentarios en el cierre
const conPregunta = frases.filter((f) => f.texto.includes("¿"));
if (conPregunta.length > 2 || conPregunta[0].id !== "pregunta" || (conPregunta[1] && conPregunta[1].parte !== "cierre")) {
  throw new Error("Tiene que haber una sola pregunta, la del título, y como mucho la de los comentarios al final");
}
if (!frases.find((f) => f.parte === "entonces").texto.startsWith("Entonces")) throw new Error('El cierre no empieza con "Entonces"');
// "y" delante del sonido de la i
if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i: va "e"');
const TEMA = ["peso"]; // la moneda: va en el gancho, en los cambios y en el Entonces
controlarVariedad(frases, { tema: TEMA });

const palabras = todo.split(/\s+/).length;
const segundos = Math.round(palabras * 0.37);

writeFileSync(
  join(video, "src", "datos", "inflacion-ceros-voz.json"),
  JSON.stringify(
    {
      pregunta: PREGUNTA,
      temaVariedad: TEMA,
      anioMide,
      anioUlt: ult.anio,
      region: { uruguay: uru, peru, argUnDigito },
      mesUlt: d.mesUlt,
      frases: frases.map(({ parte, id, texto, pausa, enfasis }) => ({ parte, id, texto, pausa, ...(enfasis ? { enfasis } : {}) })),
    },
    null,
    2,
  ) + "\n",
);

const PARTES = { fondo: "El problema de fondo", gancho: "La pregunta", prueba: "La prueba", escala: "La escala", giro: "El giro", region: "El contraste regional", entonces: "Entonces", cierre: "Cierre" };
const agregado = frases.reduce((a, f) => a + Math.max(0, f.pausa - 250), 0) / 1000;
const ms = (v) => (v ? `${n1(v / 1000)} s` : "");
const md = `# Voz: inflación, los ceros de la moneda

Lo escribe \`node scripts/guion-voz-inflacion-ceros.mjs\` con los datos de \`src/datos/inflacion.json\` (\`scripts/preparar-inflacion.mjs\`, bajados el ${d.bajado}): no se edita a mano. La premisa y las fuentes están en los dos programas.

${palabras} palabras, unos ${segundos} s de voz con Claudio Antoci a 1,12, y unos ${Math.round(segundos + agregado)} s con las pausas de la partitura (antes del Himno).

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en | Recurso |
|---|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${PARTES[f.parte]} | ${f.texto} | ${f.ve} | ${ms(f.pausa)} | ${f.enfasis ?? ""} | ${f.recurso} |`).join("\n")}

## Fuentes (van en la descripción)

- Precios de 1944 a 2006: INDEC, IPC, serie histórica empalmada desde 1943 (GBA), en datos.gob.ar (Ministerio de Economía). Variación de diciembre a diciembre.
- 2007 a 2016: IPC de San Luis (Dirección Provincial de Estadística y Censos), que el INDEC recomendó usar para esos años en su nota del 14/1/2016.
- ${d.serie.find((s) => s.anio === 2017).anio} a ${ult.anio}: INDEC, IPC nacional. "Hoy": ${d.mesUlt}.
- Otros países: FMI, World Economic Outlook, inflación de fin de período (PCPIEPCH), de ${uru.desde} a ${ult.anio}. Uruguay, último año con 10% o más: ${uru.ultimoAlto}. Perú: ${peru.ultimoAlto}.
- Monedas: Ley 18.188, Ley 22.707, Decreto 1096/1985 y Decreto 2128/1991 (\`datos/inflacion/monedas.csv\`).
`;
writeFileSync(join(video, "guiones", "inflacion-ceros-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s de voz y ${Math.round(segundos + agregado)} s con las pausas`);
frases.forEach((f, i) => console.log(`${i + 1}. (${PARTES[f.parte]}) ${f.texto}`));
