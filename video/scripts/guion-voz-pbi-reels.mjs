// Escribe el texto de la voz de los tres reels del PBI por persona (16 de diciembre de 2026). Pedido del autor: partir
// el video del estancamiento (PbiEstancamiento) en tres piezas para Instagram, cada una con una sola idea:
//   region    Casi toda Sudamérica creció más que la Argentina (las barras y el cruce con Chile y Uruguay)
//   serrucho  Tres de cada cuatro años debajo de un récord propio (la foto de hoy y el medio siglo)
//   doble     2107: lo que tarda en duplicarse lo producido por persona a 0,8% por año
//
// El autor mandó un texto de voz para cada escena. Acá va ese texto pasado por las reglas de los guiones (cada cifra
// sale de los datos, variedad de palabras, tono neutro, "la Argentina") y con lo que no pasó el control corregido:
//   - "menos de un tercio de ese tiempo" (Chile o Uruguay frente a los 85 años): da menos de la mitad.
//   - "9,6% menos que en 2011": con el dato sin redondear es 9,7% (el 9,6 salía de dividir índices ya redondeados).
//   - "En toda la región, solo Venezuela": vale para los diez países de Maddison. Con el Banco Mundial, también Surinam.
//   - "casi veinte años" y "más que duplicaron o casi triplicaron": se dicen con la cifra que se ve en pantalla.
// El cierre es el de siempre (pedido del autor del 16/12/2026, que primero había pedido una placa corta sin voz): la voz
// lee la pregunta para los comentarios, dice "Te leemos en los comentarios" y nombra a Datina sobre la frase del Himno.
//
// Sin voz grabada todavía: escribe también unos tiempos de borrador, palabra por palabra, calculados con el ritmo
// medido en la voz de PbiEstancamiento (Claudio Antoci a 1,12), para armar las escenas sobre cue(). Al grabar, el
// video pasa a leer los tiempos de verdad y los de borrador se borran.
//
// Uso, desde video/:  node scripts/preparar-pbi.mjs && node scripts/guion-voz-pbi-reels.mjs
// Escribe: src/datos/pbi-reel-<id>-voz.json, src/datos/pbi-reel-<id>-palabras-borrador.json y guiones/pbi-reels-voz.md
// Después, con el sí del autor (gasta créditos de ElevenLabs), una vez por reel:
//          node scripts/voz-elevenlabs.mjs pbi-reel-region claudio --velocidad 1.12
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "pbi.json"), "utf8"));
const NOMBRE = d.paises;

const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const n0 = (v) => f0.format(Math.round(v));
const pct = (v) => `${v < 0 ? "−" : "+"}${n1(Math.abs(v))}%`;
const num = (o) => Object.fromEntries(Object.entries(o).map(([a, v]) => [Number(a), v]));
const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
// Maddison 2023: el medio siglo que termina en su último año (1972 a 2022), en dólares de 2011 a igual poder de compra
const MPD = Object.fromEntries(Object.entries(d.largo.maddison).map(([c, s]) => [c, num(s)]));
const U = d.maddison.ult;
const MEDIO = 50;
const A0 = U - MEDIO;
const crecio = Object.fromEntries(Object.keys(MPD).map((c) => [c, (MPD[c][U] / MPD[c][A0] - 1) * 100]));
const orden = Object.keys(crecio).sort((a, b) => crecio[b] - crecio[a]);
const anual = (c) => (MPD[c][U] / MPD[c][A0]) ** (1 / MEDIO) - 1;
const duplica = (c) => Math.log(2) / Math.log(1 + anual(c));
// El año en que un país pasa a la Argentina y ya no vuelve atrás
const cruce = (c) => {
  let a = U;
  while (a > A0 && MPD[c][a - 1] > MPD.ARG[a - 1]) a--;
  return a;
};
// Años de los últimos 50 debajo del más alto anterior (contando desde 1970)
const bajoRecord = (() => {
  let max = Math.max(...Object.keys(MPD.ARG).map(Number).filter((a) => a <= A0).map((a) => MPD.ARG[a]));
  const anios = [];
  for (let a = A0 + 1; a <= U; a++) {
    if (MPD.ARG[a] < max) anios.push(a);
    max = Math.max(max, MPD.ARG[a]);
  }
  return anios;
})();

// FMI: el PBI por persona a precios constantes de la Argentina, con cuatro decimales (d.indice va redondeado a uno)
const FMI = num(d.fmi.argentina);
const HOY = d.ult;
const PICO = d.fmi.pico;
const vsPico = (FMI[HOY] / FMI[PICO] - 1) * 100;
const PARECIDO = d.fmi.parecido;
const vsParecido = (FMI[HOY] / FMI[PARECIDO] - 1) * 100;

// ─── Reel 1: la región ──────────────────────────────────────────────────────────────────────────────────────────
if (orden.length !== 10 || orden.includes("GUY") || orden.includes("SUR")) falla("Los diez países de Maddison");
const menos = orden.filter((c) => crecio[c] < crecio.ARG);
if (menos.join() !== "VEN") falla("Solo Venezuela quedó detrás");
if (orden[0] !== "PRY") falla("Paraguay es el que más creció");
const SIGUEN = orden.slice(1, 5);
if ([...SIGUEN].sort().join() !== "BRA,CHL,COL,URY") falla("Colombia, Brasil, Chile y Uruguay siguen a Paraguay");
const PISO = 160;
if (SIGUEN.some((c) => crecio[c] <= PISO)) falla(`Más de ${PISO}%`);
const PASARON = ["CHL", "URY"];
if (PASARON.some((c) => MPD[c][A0] >= MPD.ARG[A0])) falla(`Chile y Uruguay estaban atrás en ${A0}`);
if (PASARON.some((c) => MPD[c][U] <= MPD.ARG[U])) falla("Chile y Uruguay nos superan (Maddison)");
if (PASARON.some((c) => d.ppp[c][HOY] <= d.ppp.ARG[HOY])) falla("Chile y Uruguay nos superan (FMI a paridad)");
const lista = (cs) => cs.map((c) => NOMBRE[c]).join(", ").replace(/, ([^,]+)$/, " y $1");

const region = {
  id: "region",
  titulo: "En 50 años, casi toda Sudamérica creció más que la Argentina",
  bajada: `Crecimiento del PBI por persona, ${A0} a ${U}`,
  cierre: { antes: "Chile y Uruguay estaban atrás y hoy nos pasan.", pregunta: "¿Qué hicieron distinto?" },
  tema: [familia("creció")],
  frases: [
    // El autor, el 16/12/2026: "aclares al principio qué crecimiento, que creció el PBI, porque si no parece que puede ser crecimiento poblacional".
    // Siempre "por persona": todas las cifras del reel lo son.
    { parte: "gancho", id: "economia", pausa: 300, ve: "Portada: \"Crecimiento económico\" arriba del titular gigante, con la bandera en collage", texto: "Hablemos de economía." },
    // Una sola oración partida en dos frases (ninguna pasa de 14 palabras). La primera no lleva pausa: la voz la dice de corrido.
    { parte: "gancho", id: "toda", pausa: 0, enfasis: "PBI", ve: "La misma portada, con \"PBI por persona\" debajo del titular", texto: "En medio siglo, el PBI por persona de casi toda Sudamérica" },
    { parte: "gancho", id: "mas", pausa: 350, ve: "La portada, hasta que entran las barras", texto: "creció más que el de la Argentina." },
    { parte: "barras", id: "paraguay", pausa: 250, enfasis: `${Math.round(crecio.PRY)}%`, ve: `Las diez barras. La cámara sube a Paraguay (${pct(Math.round(crecio.PRY))})`, texto: `Paraguay sumó ${Math.round(crecio.PRY)}% a lo que produce cada habitante.` },
    { parte: "barras", id: "siguen", pausa: 350, enfasis: `${PISO}%.`, ve: `Baja por ${SIGUEN.map((c) => `${NOMBRE[c]} (${pct(Math.round(crecio[c]))})`).join(", ")}. Chile y Uruguay, en amarillo`, texto: `${lista(SIGUEN)}, arriba de ${PISO}%.` },
    { parte: "barras", id: "argentina", pausa: 300, enfasis: `${Math.round(crecio.ARG)}%.`, ve: `Baja hasta la Argentina, en azul: ${pct(Math.round(crecio.ARG))}`, texto: `La Argentina, ${Math.round(crecio.ARG)}%.` },
    { parte: "barras", id: "venezuela", pausa: 900, enfasis: "Venezuela.", ve: `Debajo, solo Venezuela (${pct(Math.round(crecio.VEN))}). La cámara se aleja y se ven las diez`, texto: "Debajo, solo Venezuela." },
    { parte: "cruce", id: "atras", pausa: 300, enfasis: "atrás", ve: `Las tres líneas en dólares de 2011, con su escala. En ${A0}: Argentina ${n0(MPD.ARG[A0])}, Chile ${n0(MPD.CHL[A0])}, Uruguay ${n0(MPD.URY[A0])}`, texto: `Chile y Uruguay arrancaron atrás en ${A0}.` },
    { parte: "cruce", id: "superan", pausa: 1750, enfasis: "superan.", ve: `La cámara se acerca a donde nos pasan para no volver atrás (Chile en ${cruce("CHL")}, Uruguay en ${cruce("URY")}). En ${U}: Chile ${n0(MPD.CHL[U])}, Uruguay ${n0(MPD.URY[U])}, Argentina ${n0(MPD.ARG[U])}`, texto: "Hoy nos superan." },
  ],
  pedido: [
    ["En medio siglo, casi toda Sudamérica creció mucho más rápido que Argentina.", "Sin \"mucho más rápido\": Bolivia creció 80% contra 50%. Lo demás, igual."],
    ["Mientras Paraguay, Colombia, Brasil, Chile y Uruguay más que duplicaron o casi triplicaron lo que producen por habitante, Argentina apenas creció un 50 %.", "La voz dice las cifras que se ven: 190%, más de 160% y 50%. Sin \"apenas\" (tono neutro)."],
    ["En toda la región, solo Venezuela creció menos.", "\"Debajo, solo Venezuela\": sin \"en toda la región\", porque Maddison no trae Guyana ni Surinam, y con el Banco Mundial Surinam también creció menos. La pantalla dice que son los diez países con datos."],
    ["Chile y Uruguay arrancaron muy detrás de Argentina en 1972, y hoy ya nos superan en ingresos por habitante.", "Más corta, para llegar a la duración pedida. Sin \"ingresos\": el PBI mide producción, y la unidad está en el gráfico."],
  ],
};

// ─── Reel 2: el serrucho ────────────────────────────────────────────────────────────────────────────────────────
const EN_LETRAS = { 15: "quince", 16: "dieciséis", 17: "diecisiete", 18: "dieciocho", 19: "diecinueve", 20: "veinte" };
const hace = HOY - PARECIDO;
if (!EN_LETRAS[hace]) falla(`Hace ${hace} años`);
if (Math.abs(vsParecido) > 3) falla(`Casi lo mismo que en ${PARECIDO}`);
if (vsPico >= 0) falla(`Menos que en ${PICO}`);
if (Math.abs(bajoRecord.length / MEDIO - 0.75) > 0.08) falla("Tres de cada cuatro años");

const serrucho = {
  id: "serrucho",
  titulo: "3 de cada 4 años, la Argentina quedó atrás de sí misma",
  bajada: `PBI por persona, ${A0} a ${U}`,
  // La pregunta (el autor, el 16/12/2026: la anterior, "¿Qué creés que nos traba para sostener el crecimiento?", "no se
  // entiende, tiene que ser algo más interesante vinculado al estancamiento"). Arriba, sin voz, el dato que la sostiene
  cierre: { antes: `Hoy cada argentino produce casi lo mismo que hace ${hace} años.`, pregunta: "¿Por qué creés que no salimos del estancamiento?" },
  tema: [familia("produce")],
  frases: [
    { parte: "gancho", id: "hoy", pausa: 250, ve: "Portada: el titular gigante con la bandera en collage", texto: `Hoy cada argentino produce casi lo mismo que hace ${EN_LETRAS[hace]} años.` },
    { parte: "gancho", id: "patron", pausa: 400, enfasis: "patrón.", ve: "Sigue la portada", texto: "Y no es una excepción: es un patrón." },
    { parte: "foto", id: "pico", pausa: 300, enfasis: `${n1(Math.abs(vsPico))}%`, ve: `La línea del FMI de 2000 a ${HOY}, con su escala (índice, 1983 = 100). Se marcan ${PICO} y ${HOY}: ${pct(vsPico)}`, texto: `En ${HOY} producimos ${n1(Math.abs(vsPico))}% menos por habitante que en ${PICO}.` },
    { parte: "foto", id: "parecido", pausa: 1100, enfasis: `${PARECIDO}.`, ve: `Una línea punteada desde ${HOY} hasta ${PARECIDO} (${pct(vsParecido)}). Después el gráfico se abre hasta 1980`, texto: `Y casi lo mismo que en ${PARECIDO}.` },
    { parte: "siglo", id: "tres", pausa: 350, enfasis: "cuatro", ve: `Corte: la serie larga de Maddison (${A0} a ${U}), en dólares de 2011. "3 DE CADA 4 AÑOS" enorme y los ${bajoRecord.length} de ${MEDIO} años debajo de un máximo anterior, en amarillo. La cámara se acerca a un tramo y se aleja`, texto: "En medio siglo, tres de cada cuatro años quedamos debajo de algún récord anterior." },
    { parte: "siglo", id: "serrucho", pausa: 900, enfasis: "empezar.", ve: "El gráfico despejado y un punto que recorre la línea: sube, cae, vuelve a subir", texto: "Crecemos, caemos y volvemos a empezar." },
  ],
  pedido: [
    ["Hoy cada argentino produce casi lo mismo que hace casi veinte años. Y no es una excepción: es un patrón.", `"Hace ${EN_LETRAS[hace]} años" (${HOY} menos ${PARECIDO}), para no decir "casi" dos veces.`],
    ["En 2025 producimos un 9,6 % menos por habitante que en 2011, y casi lo mismo que en 2007.", `${n1(Math.abs(vsPico))}% y no 9,6%: con el dato del FMI sin redondear da ${n1(Math.abs(vsPico))}. El video anterior muestra 9,6 por redondear antes de dividir.`],
    ["En los últimos 50 años, 3 de cada 4 años quedamos por debajo de algún récord anterior. Crecemos, caemos y volvemos a empezar.", "\"En medio siglo\", para no repetir \"años\" en la misma frase."],
  ],
};

// ─── Reel 3: el doble ───────────────────────────────────────────────────────────────────────────────────────────
const ANIOS_DOBLE = Math.round(duplica("ARG"));
const ANIO_DOBLE = U + ANIOS_DOBLE;
const RITMO = n1(anual("ARG") * 100);
const DOBLE_VECINOS = PASARON.map((c) => Math.round(duplica(c)));
if (PASARON.some((c) => duplica(c) >= duplica("ARG") / 2)) falla("Menos de la mitad del tiempo");
if (PASARON.every((c) => duplica(c) < duplica("ARG") / 3)) throw new Error("Chile y Uruguay tardarían menos de un tercio: se puede decir como pedía el autor");

const doble = {
  id: "doble",
  titulo: "¿Cuánto tarda la Argentina en duplicar lo que produce?",
  bajada: `PBI por persona, al ritmo de ${A0} a ${U}`,
  cierre: { antes: "", pregunta: "¿Qué tiene que cambiar para que no nos lleve una vida entera?" },
  tema: [familia("ritmo")],
  frases: [
    { parte: "gancho", id: "cuanto", pausa: 450, ve: `Portada: "${ANIO_DOBLE}" enorme, la pregunta y la bandera en collage`, texto: "¿Cuánto tarda la Argentina en duplicar lo que produce?" },
    { parte: "gancho", id: "anio", pausa: 400, enfasis: `${ANIO_DOBLE}.`, ve: "Sigue la portada", texto: `A este ritmo, hasta ${ANIO_DOBLE}.` },
    { parte: "ritmo", id: "promedio", pausa: 400, enfasis: `${RITMO}%`, ve: `La línea de Maddison (${A0} a ${U}), con su escala en dólares de 2011. La cifra: +${RITMO}% por año`, texto: `En medio siglo, el PBI por persona creció ${RITMO}% por año.` },
    { parte: "doble", id: "llegar", pausa: 350, enfasis: `${ANIOS_DOBLE}`, ve: `El gráfico se abre hasta ${ANIO_DOBLE}: la curva punteada sube hasta "El doble de ${U}" (${n0(2 * MPD.ARG[U])} dólares de 2011). "${ANIOS_DOBLE} AÑOS" enorme`, texto: `Así, llegar al doble del nivel de ${U} lleva ${ANIOS_DOBLE} años.` },
    { parte: "doble", id: "vecinos", pausa: 1350, enfasis: "mitad.", ve: `Otra curva punteada, al ritmo de Chile (${n1(anual("CHL") * 100)}% por año: ${DOBLE_VECINOS[0]} años) y de Uruguay (${n1(anual("URY") * 100)}%: ${DOBLE_VECINOS[1]} años). La cámara se acerca a la distancia entre las dos llegadas`, texto: "Al paso de Chile o de Uruguay, menos de la mitad." },
  ],
  pedido: [
    ["A este ritmo, Argentina recién en el año 2107 va a duplicar lo que produce hoy por habitante.", "La pregunta de la portada dicha en voz alta y su respuesta. El doble se cuenta desde 2022, el último año de Maddison: lo dice la pantalla."],
    ["En los últimos 50 años, el PBI por persona creció apenas un 0,8 % por año en promedio.", "Sin \"apenas\" (tono neutro), con \"en medio siglo\" y sin \"en promedio\", que queda escrito en pantalla (acorta el reel)."],
    ["Al 0,8 % anual, duplicar nuestro nivel nos llevaría 85 años. Al ritmo que crecieron vecinos como Chile o Uruguay, llevaría menos de un tercio de ese tiempo.", `"Menos de la mitad": Chile tardaría ${DOBLE_VECINOS[0]} años y Uruguay ${DOBLE_VECINOS[1]}, contra ${ANIOS_DOBLE}. Un tercio serían ${Math.floor(duplica("ARG") / 3)}.`],
  ],
};

// ─── Controles de redacción, iguales para los tres ──────────────────────────────────────────────────────────────
const REELS = [region, serrucho, doble];
// El cierre con voz, igual en los tres: la pregunta, el pedido de comentarios y Datina
const LEEMOS = "Te leemos en los comentarios";
for (const r of REELS) {
  r.cierre.leemos = LEEMOS;
  r.frases.push(
    { parte: "cierre", id: "pregunta", pausa: 300, ve: `La pregunta para los comentarios, grande${r.cierre.antes ? `, debajo de "${r.cierre.antes}" (no se lee)` : " y sola"}`, texto: r.cierre.pregunta },
    { parte: "cierre", id: "leemos", pausa: 300, ve: `"${LEEMOS}" debajo de la pregunta, con el Himno que entra`, texto: `${LEEMOS}.` },
    { parte: "cierre", id: "datina", pausa: 0, ve: "El cierre del sol y Datina, con el Himno", texto: "Más datos, en Datina." },
  );
}
for (const r of REELS) {
  for (const f of r.frases) {
    if (f.enfasis && !f.texto.split(/\s+/).includes(f.enfasis)) throw new Error(`${r.id}: falta "${f.enfasis}" en "${f.id}"`);
    const n = f.texto.split(/\s+/).length;
    if (n > 14) throw new Error(`${r.id}: la frase "${f.id}" tiene ${n} palabras: partirla`);
  }
  const todo = [r.titulo, r.bajada, r.cierre.antes, r.cierre.pregunta, ...r.frases.map((f) => f.texto), ...r.frases.map((f) => f.ve)].join(" ");
  if (todo.includes(";")) throw new Error(`${r.id}: un texto tiene punto y coma`);
  if (/Guyana/.test(todo)) throw new Error(`${r.id}: Guyana quedó en el guion`);
  if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error(`${r.id}: un "y" va delante del sonido de la i`);
  controlarVariedad(r.frases, { tema: r.tema });
}

// ─── Tiempos de borrador ────────────────────────────────────────────────────────────────────────────────────────
// Medido en public/voz/pbi-estancamiento-40s-claudio-final.wav: 55,6 ms por letra dicha, 77 ms entre palabras y la
// pausa de cada frase. Las cifras se cuentan por lo que tarda en decirse su nombre.
const UNIDADES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte"];
const DECENAS = { 20: "veinti", 30: "treinta", 40: "cuarenta", 50: "cincuenta", 60: "sesenta", 70: "setenta", 80: "ochenta", 90: "noventa" };
const CIENTOS = { 100: "ciento", 200: "doscientos", 300: "trescientos", 400: "cuatrocientos", 500: "quinientos", 600: "seiscientos", 700: "setecientos", 800: "ochocientos", 900: "novecientos" };
const enLetras = (n) => {
  if (n <= 20) return UNIDADES[n];
  if (n < 30) return DECENAS[20] + UNIDADES[n - 20];
  if (n < 100) return DECENAS[n - (n % 10)] + (n % 10 ? " y " + UNIDADES[n % 10] : "");
  if (n === 100) return "cien";
  if (n < 1000) return CIENTOS[n - (n % 100)] + (n % 100 ? " " + enLetras(n % 100) : "");
  const miles = Math.floor(n / 1000);
  return (miles === 1 ? "mil" : enLetras(miles) + " mil") + (n % 1000 ? " " + enLetras(n % 1000) : "");
};
const dicho = (ficha) => {
  const m = ficha.match(/^(\d+)(?:,(\d))?(%)?/);
  if (!m) return ficha;
  return enLetras(Number(m[1])) + (m[2] ? " coma " + enLetras(Number(m[2])) : "") + (m[3] ? " por ciento" : "");
};
const MS_LETRA = 55.6;
const ENTRE = 77;
const COMA = 150;
const borrador = (frases) => {
  let t = 300; // la voz arranca a los 0,3 s
  const palabras = [];
  for (const f of frases) {
    for (const ficha of f.texto.split(/\s+/)) {
      const letras = dicho(ficha).replace(/[^\p{L}]/gu, "").length;
      const dura = Math.max(110, Math.round(letras * MS_LETRA));
      palabras.push({ texto: ficha, inicioMs: Math.round(t), finMs: Math.round(t + dura) });
      t += dura + (/[,:]$/.test(ficha) ? COMA : ENTRE);
    }
    t += f.pausa - ENTRE;
  }
  const fin = palabras[palabras.length - 1].finMs;
  return { borrador: true, duracionMs: fin + 250, palabras };
};

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const ms = (v) => (v ? `${n1(v / 1000)} s` : "");
let md = `# Voz de los tres reels del PBI por persona

Lo escribe \`node scripts/guion-voz-pbi-reels.mjs\` con \`src/datos/pbi.json\` (\`scripts/preparar-pbi.mjs\`, datos bajados el ${d.bajado}): no se edita a mano. Sin Guyana (pedido del autor), y Maddison no trae Surinam.

Los tres están grabados con Claudio Antoci a 1,12 (el 16/12/2026: primero el de la región, como prueba, y después los otros dos con el sí del autor). Los tiempos de borrador de este archivo son solo una estimación: los de verdad están en src/datos, en los archivos que terminan en "claudio-palabras-final.json". El cierre es el de siempre: la voz lee la pregunta para los comentarios y nombra a Datina, con la frase final del Himno y el cierre del sol.
`;
for (const r of REELS) {
  const tiempos = borrador(r.frases);
  const palabras = r.frases.reduce((n, f) => n + f.texto.split(/\s+/).length, 0);
  const total = tiempos.duracionMs / 1000 + 4.1; // la frase del Himno entra 3 s antes del final de la voz y dura 7,1 s
  writeFileSync(
    join(video, "src", "datos", `pbi-reel-${r.id}-voz.json`),
    JSON.stringify({ titulo: r.titulo, bajada: r.bajada, cierre: r.cierre, temaVariedad: r.tema, frases: r.frases.map(({ parte, id, texto, pausa, enfasis, ve }) => ({ parte, id, texto, pausa, ve, ...(enfasis ? { enfasis } : {}) })) }, null, 2) + "\n",
  );
  writeFileSync(join(video, "src", "datos", `pbi-reel-${r.id}-palabras-borrador.json`), JSON.stringify(tiempos, null, 1) + "\n");
  md += `
## Reel "${r.id}": ${r.titulo}

Bajada de la portada: ${r.bajada}. ${palabras} palabras, unos ${n1(tiempos.duracionMs / 1000)} s de voz y ${n1(total)} s en total con el cierre.

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${r.frases.map((f, i) => `| ${i + 1} | ${f.parte} | ${f.texto} | ${f.ve} | ${ms(f.pausa)} | ${f.enfasis ?? ""} |`).join("\n")}

Lo que cambió frente al texto pedido:

| Texto pedido | Qué cambió y por qué |
|---|---|
${r.pedido.map(([a, b]) => `| ${a} | ${b} |`).join("\n")}
`;
  console.log(`\n${r.id}: ${palabras} palabras, ${n1(tiempos.duracionMs / 1000)} s de voz, ${n1(total)} s en total`);
  r.frases.forEach((f, i) => console.log(`  ${i + 1}. ${f.texto}`));
}
md += `
## Las cifras, con su fuente

| Cifra | Valor | Fuente |
|---|---|---|
${orden.map((c) => `| Lo que creció ${NOMBRE[c]} | ${pct(crecio[c])} (de ${n0(MPD[c][A0])} a ${n0(MPD[c][U])} dólares de 2011) | Maddison, ${A0} a ${U} |`).join("\n")}
| Chile pasa a la Argentina y no vuelve atrás | ${cruce("CHL")} | Maddison |
| Uruguay pasa a la Argentina y no vuelve atrás | ${cruce("URY")} | Maddison |
| La Argentina hoy frente a su pico | ${pct(vsPico)} (${HOY} frente a ${PICO}) | FMI |
| La Argentina hoy frente al año parecido | ${pct(vsParecido)} (${HOY} frente a ${PARECIDO}) | FMI |
| Años debajo de un máximo anterior | ${bajoRecord.length} de ${MEDIO} (${A0 + 1} a ${U}) | Maddison |
| Ritmo de la Argentina | ${n1(anual("ARG") * 100)}% por año, y ${n1(duplica("ARG"))} años para duplicar (${ANIO_DOBLE}) | Maddison, ${A0} a ${U} |
| Ritmo de Chile | ${n1(anual("CHL") * 100)}% por año, y ${n1(duplica("CHL"))} años para duplicar | Maddison, ${A0} a ${U} |
| Ritmo de Uruguay | ${n1(anual("URY") * 100)}% por año, y ${n1(duplica("URY"))} años para duplicar | Maddison, ${A0} a ${U} |
| El doble del nivel de ${U} | ${n0(2 * MPD.ARG[U])} dólares de 2011 | Maddison |

## Fuentes (van en la descripción)

- ${d.fuente}
- ${d.maddison.fuente}, dólares internacionales de 2011
- No es una estadística del INDEC: el sitio no tiene el PBI a precios constantes de medio siglo. Excepción declarada para estos videos.
`;
writeFileSync(join(video, "guiones", "pbi-reels-voz.md"), md);
