// Escribe el texto de la voz de un reel sobre quién usa la electricidad (18 de diciembre de 2026), con la plantilla de la
// incógnita del informe v9 (estilo/fuentes/informe-v9-guiones-de-datos.md, punto 6). El autor pidió el guion "solo en
// texto", para leerlo: este programa no escribe nada en src/datos/, no prepara ningún video y la voz no se graba sin su sí.
//
// Una sola medida (electricidad usada), un solo total (la del último año completo, llevada a 100 enchufes) y una sola
// pregunta. La respuesta falta hasta el final. Antes se probó lo mismo con la recaudación (el IVA) y se descartó: un lector
// a ciegas adivinó la respuesta al comienzo y confundió el 21 de otra parte con la alícuota del IVA. La primera
// versión de este repartía 100 lamparitas: sonaba a que era todo iluminación.
//
// Uso, desde video/:  node scripts/guion-voz-electricidad-incognita.mjs
// Lee:     ../sitio/datos/electricidad_sectores.csv y su .metadata.json
// Escribe: guiones/electricidad-incognita-voz.md
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const sitio = join(video, "..", "sitio", "datos");
const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n1 = (v) => f1.format(v).replace(/,0$/, "");

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const [cab, ...lineas] = readFileSync(join(sitio, "electricidad_sectores.csv"), "utf8")
  .replace(/^\uFEFF/, "")
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split(","));
const filas = lineas.map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i]])));
const pais = filas.find((f) => f.codigo_indec === "00") ?? falla("La fila del país");
const meta = JSON.parse(readFileSync(join(sitio, "electricidad_sectores.metadata.json"), "utf8"));
const ANIO = meta.anio_hasta;
if (meta.anio_desde !== ANIO) falla("La tabla es de un solo año");
const GWH = Number(pais.gwh);
const GRANDES = Number(pais.pct_ind);
const CHICOS = Number(pais.pct_com);
const CASAS = Number(pais.pct_res);
if (Math.abs(GRANDES + CHICOS + CASAS - 100) > 0.01) falla("Las tres partes suman 100");
if (!(GRANDES < CHICOS && CHICOS < CASAS)) falla("Cada parte es más grande que la anterior");
const [G, C, H] = [GRANDES, CHICOS, CASAS].map((v) => Math.round(v));
if (G + C + H !== 100) falla("Las tres partes redondeadas suman 100");
if (CASAS < 45 || CASAS >= 50) falla("Los hogares usan casi tanto como todos los demás juntos");

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Quién usa más electricidad en la Argentina?";
const CONCLUSION = "Los hogares, sumados, usan casi tanta electricidad como el resto del país";
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: `Un tablero de 100 enchufes. ${G + C} con algo enchufado y, en el bloque más grande, vacío, un "?"`,
  },
  {
    id: "total", paso: "El total", pausa: 800, texto: `Imaginá el consumo de ${ANIO} repartido en 100 enchufes.`, golpe: "100",
    ve: `Se desenchufa todo. Arriba, en grande: "Electricidad usada en ${ANIO}", y más chico: "${f0.format(GWH)} GWh = 100 enchufes"`,
  },
  {
    id: "grandes", paso: "La parte más chica", pausa: 1000, texto: `Las industrias y los grandes comercios ocupan ${G}.`, golpe: `${G}.`,
    ve: `Se enchufan ${G}: "Industrias y grandes comercios, ${n1(GRANDES)}%"`,
  },
  {
    id: "chicos", paso: "La que sigue", pausa: 1000, texto: `Locales y talleres chicos, y luces de la calle, ${C}.`, golpe: `${C}.`,
    ve: `Se enchufan otros ${C}: "Comercios, servicios y talleres chicos, clubes y alumbrado público, ${n1(CHICOS)}%"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: `Quedan ${H}, todos en un mismo lugar.`, golpe: "lugar.",
    ve: `Solo el bloque vacío, con el "?" y "${H} enchufes". Nada más se mueve`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1300, texto: "Las casas.", golpe: "casas.",
    ve: `Se enchufan los ${H} juntos: "Hogares, ${n1(CASAS)}%"`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1500, texto: "Entonces: los hogares, sumados, usan casi tanto como el resto del país.", golpe: "país.",
    ve: `La pregunta del título cambia por "${CONCLUSION}" y queda quieta. Debajo, los enchufes en dos bloques: ${H} y ${G + C}`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Pensabas que era la industria?", golpe: "",
    ve: "La pregunta para los comentarios, grande y sola",
  },
  { id: "leemos", paso: "Cierre", pausa: 250, texto: "Te leemos.", golpe: "", ve: `"Te leemos en los comentarios", debajo` },
  { id: "datina", paso: "Cierre", pausa: 0, texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", golpe: "", ve: "El sol, DATINA y datina.com.ar en blanco, sin la frase escrita, y el Himno" },
];

// ─── Controles ──────────────────────────────────────────────────────────────────────────────────────────────────
for (const f of frases) {
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = [CONCLUSION, ...frases.flatMap((f) => [f.texto, f.ve])].join(" ");
if (todo.includes(";")) throw new Error("Un texto tiene punto y coma");
if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i');
controlarVariedad(frases, { tema: [familia("electricidad")] });

// Duración estimada: 61,2 ms por letra, lo que midió la voz grave en el reel del petróleo, más las pausas
const MS_LETRA = 61.2;
const UNIDADES = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte".split(" ");
const DECENAS = { 3: "treinta", 4: "cuarenta", 5: "cincuenta" };
const enLetras = (n) => {
  if (n === 100) return "cien";
  if (n > 2000 && n < 2060) return "dosmil" + enLetras(n - 2000);
  if (n <= 20) return UNIDADES[n];
  if (n < 30) return "veinti" + UNIDADES[n - 20];
  if (n < 60) return DECENAS[Math.floor(n / 10)] + (n % 10 ? "y" + UNIDADES[n % 10] : "");
  throw new Error(`Falta escribir ${n} en letras`);
};
const letras = (texto) => texto.replace(/datina\.com\.ar/g, "datina punto com punto ar").replace(/\d+/g, (x) => enLetras(Number(x))).replace(/[^\p{L}]/gu, "").length;
const voz = frases.reduce((s, f) => s + letras(f.texto) * MS_LETRA + f.pausa, 0) / 1000;
const palabras = frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
const reel = voz + 4.2; // el final del Himno, como en el reel del petróleo

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const fila = (nombre, pct, dicho) => `| ${nombre} | ${n1(pct)}% | ${f0.format((GWH * pct) / 100)} | ${dicho} |`;
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-electricidad-incognita.mjs\` con la tabla del sitio: no se edita a mano.

**Solo texto.** No hay voz grabada ni video. Usa la plantilla de la incógnita del informe v9: la respuesta falta hasta el final.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: un tablero de 100 enchufes que se ocupa por partes. Es el gráfico.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${f.paso} | ${f.texto} | ${f.ve} | ${f.pausa ? `${n1(f.pausa / 1000)} s` : ""} | ${f.golpe} |`).join("\n")}

Abajo, todo el video: "Fuente: CAMMESA (${ANIO})".

## Las cifras

Demanda de electricidad de ${ANIO}, ${f0.format(GWH)} GWh (CAMMESA, Informe Síntesis Mensual). Tabla del sitio: \`electricidad_sectores.csv\`.

| Parte | Del total | GWh | La voz dice |
|---|---|---|---|
${fila("Industrias y grandes comercios (demandas de 300 kW o más)", GRANDES, G)}
${fila("Comercios, servicios y talleres de menos de 300 kW, clubes y alumbrado público", CHICOS, C)}
${fila("Hogares", CASAS, H)}

## Lo que hay que saber antes de publicar

- CAMMESA no separa a la industria sola. La junta con los grandes comercios, y a los talleres chicos los cuenta con los locales. Por eso la voz nombra a los dos en cada frase, y no se puede decir "la industria usa ${G}".
- El total del país no incluye Tierra del Fuego: CAMMESA no la informa.
- Cuenta la electricidad que pasa por la red. La que una fábrica genera para sí misma no está.
- "Sumados" es a propósito: son todas las casas del país, no una casa contra una fábrica.
- Es solo electricidad. No dice cuánta energía usa cada uno en total (las industrias también usan gas) ni que los hogares gasten de más.
- Cambia mucho entre provincias. Es el promedio del país, y la diferencia puede ser otro video.
`;
writeFileSync(join(video, "guiones", "electricidad-incognita-voz.md"), md);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
