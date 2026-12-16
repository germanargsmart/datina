// Escribe el texto de la voz de los dos reels de la inflación (16 de diciembre de 2026). El autor pidió partir el video
// de los ceros en dos piezas para Instagram, sin las conversiones de 1983 (el peso de hoy, los 416, los 6.600 y el
// colectivo), y pasó el texto de cada voz. Acá queda ese texto con los cambios que piden las reglas y los datos:
//
// Reel 1, "13 ceros y la híper de 1989":
//   - La pregunta va en pantalla y la voz da la respuesta (el gancho, en voz y en pantalla, pero no la misma frase).
//   - "Argentina" -> "la Argentina", como en el sitio.
//   - La frase de los 13 y los 7 se parte en dos (el tope es de 14 palabras por frase).
//   - "inflación de dos dígitos" -> "cerraron con al menos dos dígitos": entre los 65 años con 10% o más hay varios de
//     tres y cuatro cifras.
//   - "4.923,5%" se dice "cerca de 5.000 por ciento" (la cifra exacta va en pantalla: en la voz son tres segundos).
//   - "En democracia" -> "Entonces, en democracia" (regla del cierre).
// Reel 2, "Perú, Uruguay y la Argentina":
//   - "Uruguay lleva 22" -> "Uruguay, 22" ("lleva" iba en dos frases seguidas).
//   - "por debajo del 10% solo dos veces, y en años sueltos" se parte en dos frases.
//   - El titular "PERÚ: 29 AÑOS. URUGUAY: 22. ARGENTINA: 2" con "(1997-2025)" no se puede usar: desde 1997 la Argentina
//     tuvo 8 años de un dígito. Los 2 valen para los 22 años de Uruguay, y la voz lo dice así.
//   - La línea de la Argentina sale del INDEC con San Luis de 2007 a 2016, no del FMI, que trae las cifras oficiales
//     de esos años (con ellas serían más de 2).
// El cierre de cada reel es el de siempre (pedido del autor del 16/12/2026, a la noche: "el final es con himno y
// comentario como antes también". Primero había pedido una placa de 1,3 s sin voz): la voz lee la pregunta para los
// comentarios, dice "Te leemos en los comentarios" y nombra a Datina sobre la frase del Himno, como en los reels del PBI.
// Sin voz grabada todavía: escribe también unos tiempos de borrador, palabra por palabra, con el ritmo medido de
// Claudio Antoci a 1,12 (como scripts/guion-voz-pbi-reels.mjs). Con la voz grabada, cada reel pasa a leer los tiempos
// de verdad y los de borrador se borran.
//
// Uso, desde video/:  node scripts/preparar-inflacion.mjs && node scripts/guion-voz-inflacion-reels.mjs
// Escribe: src/datos/inflacion-reel<n>-voz.json, src/datos/inflacion-reel<n>-palabras-borrador.json y
//          guiones/inflacion-reels-voz.md
// Después, con el sí del autor (gasta créditos de ElevenLabs), para cada uno (inflacion-reel1 e inflacion-reel2):
//          node scripts/voz-elevenlabs.mjs inflacion-reel1 claudio --velocidad 1.12
//          node scripts/editar-voz.mjs inflacion-reel1-40s-claudio
//          python scripts/pausar-voz.py inflacion-reel1
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { controlarVariedad } from "./variedad.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "inflacion.json"), "utf8"));

const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0, useGrouping: "always" });
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = (v) => f0.format(v);
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");

// ─── Reel 1 ──────────────────────────────────────────────────────────────────────────────────────────────────────
const PREGUNTA_1 = "¿Cuántos ceros le sacó la Argentina a su moneda?";
const total = d.monedas.reduce((a, m) => a + m.ceros, 0);
const cerosDemocracia = d.monedas.filter((m) => m.enDemocracia).reduce((a, m) => a + m.ceros, 0);
const desde = d.monedas[0].vigencia.slice(0, 4);
const CAMBIOS = { 4: "Cuatro" };
if (!CAMBIOS[d.monedas.length]) throw new Error(`Hay ${d.monedas.length} cambios de moneda: reescribir "Cuatro cambios"`);
const anioMide = d.anioIni - 1;
const conDos = d.serie.filter((s) => s.valor >= 10).length;
const deCada10 = (conDos / d.serie.length) * 10;
// "casi 8": entre 7,5 y 8
if (!(deCada10 >= 7.5 && deCada10 < 8)) throw new Error(`Son ${n1(deCada10)} de cada 10: reescribir "casi 8 de cada 10"`);
const record = d.record;
// "casi 5.000 por ciento": entre 4.750 y 5.000
const casi = Math.ceil(record.valor / 1000) * 1000;
if (!(record.valor >= casi * 0.95 && record.valor < casi)) throw new Error(`El récord es ${n1(record.valor)}%: reescribir "casi ${n0(casi)}"`);
// "más de 4.000 millones": los miles de millones enteros
const mult = Math.floor(d.multiplicoDemocracia / 1e9);
if (mult < 1 || mult >= 1000) throw new Error("Los precios en democracia ya no se dicen en miles de millones");
const multMil = mult * 1000;

const reel1 = [
  { parte: "gancho", id: "respuesta", recurso: "La respuesta a la pregunta que está en pantalla", ve: `La pregunta gigante sobre el Banco Central, y "${total} CEROS" con su golpe`, pausa: 250, enfasis: String(total), texto: `La Argentina le sacó ${total} ceros a su moneda desde ${desde}.` },
  { parte: "gancho", id: "democracia", recurso: "El recorte en democracia", ve: `"desde ${desde} · ${cerosDemocracia} en democracia" debajo del ${total}`, pausa: 350, enfasis: String(cerosDemocracia), texto: `Y ${cerosDemocracia} desde la vuelta de la democracia.` },
  { parte: "fondo", id: "cambios", recurso: "Las cuatro monedas, con su billete", ve: `${d.monedas.map((m) => `${m.moneda} (${m.vigencia.slice(0, 4)}): −${m.ceros} ceros`).join(". ")}`, pausa: 800, enfasis: "Cuatro", texto: `${CAMBIOS[d.monedas.length]} cambios de moneda distintos para borrar lo que fue sumando la inflación.` },
  { parte: "fondo", id: "vivimos", recurso: "Cuántos años vivimos con inflación alta", ve: `La línea de la inflación de cada año corre desde ${d.anioIni}, con el eje y sus cifras. "CASI 8 DE CADA 10 AÑOS" gigante, con "${conDos} de ${d.serie.length} años con 10% o más" debajo, y el gráfico se acerca y se aleja`, pausa: 350, enfasis: "8", texto: `Desde ${anioMide}, casi 8 de cada 10 años cerraron con al menos dos dígitos.` },
  { parte: "giro", id: "pico", recurso: "El pico, con la foto de la época", ve: `"${record.anio} y ${record.anio + 1}: no entran", el gráfico se aleja y aparece ${n1(record.valor)}% con la foto de archivo`, pausa: 450, enfasis: n0(casi), texto: `El pico llegó con la hiperinflación de ${record.anio}: cerca de ${n0(casi)} por ciento.` },
  { parte: "entonces", id: "hoy", recurso: "Bajada: Entonces, con el multiplicador", ve: `"x ${n0(multMil)} MILLONES", lo que se multiplicaron los precios desde diciembre de ${d.democracia.slice(0, 4)}`, pausa: 900, enfasis: n0(multMil), texto: `Entonces, en democracia, los precios se multiplicaron por más de ${n0(multMil)} millones.` },
];

// ─── Reel 2 ──────────────────────────────────────────────────────────────────────────────────────────────────────
const PREGUNTA_2 = "Perú y Uruguay domaron la inflación. ¿Y la Argentina?";
const ult = d.serie.at(-1);
const de = (c) => d.mundo.region.find((r) => r.codigo === c);
const peru = de("PER");
const uru = de("URY");
if (!(peru.seguidosUnDigito > uru.seguidosUnDigito && uru.seguidosUnDigito >= 15)) throw new Error("Perú y Uruguay ya no llevan esas rachas: reescribir");
// Perú tuvo hiperinflación: algún año con más de 1.000% en la serie del FMI
const maxPeru = Math.max(...d.mundo.series.PER.map((s) => s.valor));
if (maxPeru < 1000) throw new Error("La serie de Perú no muestra su hiperinflación");
// La Argentina en los mismos años que Uruguay, con el INDEC y San Luis
const enLapso = d.serie.filter((s) => s.anio > uru.ultimoAlto);
if (enLapso.length !== uru.seguidosUnDigito) throw new Error("La serie de la Argentina no cubre los años de Uruguay");
const unDigito = enLapso.filter((s) => s.valor < 10);
if (unDigito.length !== 2) throw new Error(`La Argentina tuvo ${unDigito.length} años de un dígito en ese lapso: reescribir "solo 2 veces"`);
// "años sueltos": no son seguidos
if (unDigito[1].anio - unDigito[0].anio === 1) throw new Error("Los dos años de un dígito de la Argentina son seguidos: sacar \"años sueltos\"");

const reel2 = [
  { parte: "gancho", id: "tambien", recurso: "El parecido, antes del contraste", ve: "El titular gigante sobre el Banco Central, con las tres banderas", pausa: 250, texto: "Perú también tuvo hiperinflación, igual que nosotros." },
  { parte: "gancho", id: "mira", recurso: "La promesa de lo que sigue", ve: `"Inflación de cada año, de ${peru.ultimoAlto + 1} a ${ult.anio}" y entra el gráfico de líneas`, pausa: 400, texto: "Mirá lo que pasó después en la región." },
  { parte: "region", id: "peru", recurso: "Perú, con su racha", ve: `La línea roja de Perú con su bandera en la punta cae debajo de la raya del 10% y se queda: "Perú: ${peru.seguidosUnDigito} años seguidos"`, pausa: 350, enfasis: String(peru.seguidosUnDigito), texto: `Perú bajó la inflación y ya lleva ${peru.seguidosUnDigito} años seguidos de un dígito.` },
  { parte: "region", id: "uruguay", recurso: "El vecino, con la suya", ve: `La línea de Uruguay con su bandera, debajo del 10% desde ${uru.ultimoAlto + 1}: "Uruguay: ${uru.seguidosUnDigito} años seguidos"`, pausa: 450, enfasis: `${uru.seguidosUnDigito}.`, texto: `Uruguay, ${uru.seguidosUnDigito}.` },
  { parte: "region", id: "argentina", recurso: "El contraste, en el mismo lapso que Uruguay", ve: `El gráfico se aleja y la línea celeste de la Argentina se dispara. Marcados, ${unDigito.map((s) => s.anio).join(" y ")}: "Argentina: solo ${unDigito.length} años"`, pausa: 300, enfasis: String(unDigito.length), texto: `En esos mismos ${uru.seguidosUnDigito} años, la Argentina estuvo debajo del 10% solo ${unDigito.length} veces.` },
  { parte: "region", id: "sueltos", recurso: "El remate", ve: `Los dos puntos de ${unDigito.map((s) => s.anio).join(" y ")}, separados`, pausa: 900, texto: "Y fueron años sueltos." },
];

// ─── Controles y archivos ────────────────────────────────────────────────────────────────────────────────────────
// Tiempos de borrador. Medido en public/voz/pbi-estancamiento-40s-claudio-final.wav: 55,6 ms por letra dicha, 77 ms
// entre palabras y la pausa de cada frase. Las cifras se cuentan por lo que tarda en decirse su nombre.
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
  const m = ficha.replace(/\.(?=\d{3})/g, "").match(/^(\d+)(?:,(\d))?(%)?/);
  if (!m) return ficha;
  return enLetras(Number(m[1])) + (m[2] ? " coma " + enLetras(Number(m[2])) : "") + (m[3] ? " por ciento" : "");
};
const borrador = (frases) => {
  let t = 300; // la voz arranca a los 0,3 s
  const palabras = [];
  for (const f of frases) {
    for (const ficha of f.texto.split(/\s+/)) {
      const letras = dicho(ficha).replace(/[^\p{L}]/gu, "").length;
      const dura = Math.max(110, Math.round(letras * 55.6));
      palabras.push({ texto: ficha, inicioMs: Math.round(t), finMs: Math.round(t + dura) });
      t += dura + (/[,:]$/.test(ficha) ? 150 : 77);
    }
    t += f.pausa - 77;
  }
  return { borrador: true, duracionMs: palabras[palabras.length - 1].finMs + 250, palabras };
};

const PARTES = { gancho: "El gancho", fondo: "El fondo", giro: "El giro", region: "La región", entonces: "Entonces", cierre: "Cierre" };
const ms = (v) => (v ? `${n1(v / 1000)} s` : "");
const LEEMOS = "Te leemos en los comentarios";
const armar = (tema, titulo, pregunta, frases, temaVariedad, cierre, extra) => {
  for (const f of frases) {
    if (f.enfasis && !f.texto.split(/\s+/).some((w) => w.replace(/[^\p{L}\p{N},.%]/gu, "") === f.enfasis || w.replace(/[^\p{L}\p{N},.%]/gu, "").replace(/[.,:]$/, "") === f.enfasis)) {
      throw new Error(`La palabra con énfasis "${f.enfasis}" no está en la frase "${f.id}" de ${tema}`);
    }
    const n = f.texto.split(/\s+/).length;
    if (n > 14) throw new Error(`La frase "${f.id}" de ${tema} tiene ${n} palabras: partirla`);
  }
  // El cierre con voz, igual en los dos: la pregunta, el pedido de comentarios y Datina
  frases = [
    ...frases,
    { parte: "cierre", id: "pregunta", recurso: "La pregunta que los datos no contestan", ve: "La pregunta para los comentarios, grande y sola", pausa: 300, texto: cierre },
    { parte: "cierre", id: "leemos", recurso: "El pedido de comentarios", ve: `"${LEEMOS}" debajo de la pregunta, con el Himno que entra`, pausa: 300, texto: `${LEEMOS}.` },
    { parte: "cierre", id: "datina", recurso: "La firma", ve: "El cierre del sol y Datina, con el Himno", pausa: 0, texto: "Más datos, en Datina." },
  ];
  const todo = frases.map((f) => f.texto).join(" ");
  if (todo.includes(";")) throw new Error("Una frase tiene punto y coma");
  if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i: va "e"');
  // la pregunta de pantalla no cuenta para la variedad: la voz no la dice (la regla es para el oído)
  controlarVariedad(frases, { tema: temaVariedad });
  const palabras = todo.split(/\s+/).length;
  const tiempos = borrador(frases);
  const voz = tiempos.duracionMs / 1000;
  const total = voz + 4.2; // lo que tarda en cerrarse el sol y terminar la frase del Himno después de la voz (medido en los dos reels)
  writeFileSync(join(video, "src", "datos", `${tema}-palabras-borrador.json`), JSON.stringify(tiempos, null, 1) + "\n");
  writeFileSync(
    join(video, "src", "datos", `${tema}-voz.json`),
    JSON.stringify({ pregunta, cierre: { pregunta: cierre, leemos: LEEMOS }, temaVariedad, ...extra, frases: frases.map(({ parte, id, texto, pausa, enfasis }) => ({ parte, id, texto, pausa, ...(enfasis ? { enfasis } : {}) })) }, null, 2) + "\n",
  );
  console.log(`${tema}: ${frases.length} frases, ${palabras} palabras, unos ${n1(voz)} s de voz y ${n1(total)} s en total con el cierre`);
  frases.forEach((f, i) => console.log(`  ${i + 1}. ${f.texto}`));
  // con la voz grabada, el guion anota lo que mide la toma (pausar-voz.py) y no la estimación
  // la voz vigente es "Datina - voz grave" (17/12/2026). Si no está, la toma de Claudio del 16/12
  const tomas = [
    ["grave", '"Datina - voz grave" a 1,12'],
    ["claudio", "Claudio Antoci a 1,12"],
  ].filter(([v]) => existsSync(join(video, "src", "datos", `${tema}-40s-${v}-palabras-final.json`)));
  const medida = tomas.length ? JSON.parse(readFileSync(join(video, "src", "datos", `${tema}-40s-${tomas[0][0]}-palabras-final.json`), "utf8")).duracionMs / 1000 : null;
  const largo =
    medida === null
      ? `unos ${n1(voz)} s de voz con Claudio Antoci a 1,12 (tiempos de borrador, sin grabar) y ${n1(total)} s en total con el cierre`
      : `${n1(medida)} s de voz con ${tomas[0][1]} (grabada, con las pausas de esta tabla) y ${n1(medida + 4.2)} s en total con el cierre`;
  return `## ${titulo}

En pantalla desde el primer cuadro: **${pregunta}**

${palabras} palabras, ${largo}.

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en | Recurso |
|---|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${PARTES[f.parte]} | ${f.texto} | ${f.ve} | ${ms(f.pausa)} | ${f.enfasis ?? ""} | ${f.recurso} |`).join("\n")}
`;
};

const md1 = armar("inflacion-reel1", "Reel 1: 13 ceros y la híper de 1989", PREGUNTA_1, reel1, ["cero"], "¿Por qué creés que tuvimos tantos años de inflación?", { anioMide, anioUlt: ult.anio, mesUlt: d.mesUlt, conDos, casi });
const md2 = armar("inflacion-reel2", "Reel 2: Perú, Uruguay y la Argentina", PREGUNTA_2, reel2, ["peru"], "¿Qué hicieron distinto Perú y Uruguay para sostener un dígito?", { anioUlt: ult.anio, region: { peru, uruguay: uru, unDigito: unDigito.map((s) => s.anio) } });

writeFileSync(
  join(video, "guiones", "inflacion-reels-voz.md"),
  `# Voz: los dos reels de la inflación

Lo escribe \`node scripts/guion-voz-inflacion-reels.mjs\` con los datos de \`src/datos/inflacion.json\` (\`scripts/preparar-inflacion.mjs\`, bajados el ${d.bajado}): no se edita a mano. Qué cambió respecto del texto que pasó el autor y por qué: el comienzo de ese programa.

${md1}
${md2}
## Fuentes (van en la descripción)

- Precios de ${d.anioIni} a 2006: INDEC, IPC, serie histórica empalmada desde ${anioMide} (GBA), en datos.gob.ar. Variación de diciembre a diciembre.
- 2007 a 2016: IPC de San Luis (Dirección Provincial de Estadística y Censos), que el INDEC recomendó usar para esos años en su nota del 14/1/2016.
- 2017 a ${ult.anio}: INDEC, IPC nacional. "Hoy": ${d.mesUlt}.
- Perú y Uruguay: FMI, World Economic Outlook, inflación de fin de período (PCPIEPCH). Último año con 10% o más: Perú, ${peru.ultimoAlto}. Uruguay, ${uru.ultimoAlto}.
- Monedas: Ley 18.188, Ley 22.707, Decreto 1096/1985 y Decreto 2128/1991 (\`datos/inflacion/monedas.csv\`).
`,
);
