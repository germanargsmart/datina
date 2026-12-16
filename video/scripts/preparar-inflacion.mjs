// Arma los datos del video de inflación (16 de diciembre de 2026): ochenta años de precios, los ceros que se le sacaron a
// la moneda y la comparación con el mundo. El sitio publica la inflación desde 2017 (inflacion_anual.csv): lo anterior
// y lo de otros países no está en ninguna tabla de Datina, así que se baja de los organismos y se guarda en
// video/datos/inflacion/, con la fecha en que se bajó. Ninguna cifra a mano: el guion las toma de src/datos/inflacion.json.
//
// Fuentes (todas oficiales, buscadas el 16/12/2026):
//   - 1944 a 2006: IPC del INDEC, serie histórica empalmada desde 1943 (GBA), publicada por el Ministerio de Economía en
//     datos.gob.ar (dataset 178, serie 178.1_NL_GENERAL_0_0_13). Variación de diciembre a diciembre, como la ficha del sitio.
//   - 2007 a 2016: IPC de San Luis (Dirección Provincial de Estadística y Censos), en la misma API (197.1_NIVEL_GENERAL_2014_0_13).
//     El INDEC, en "Consideraciones sobre el uso de Índices de Precios al Consumidor alternativos" (14/1/2016), dice que
//     su IPC de esos años no es confiable y recomienda los de San Luis y la Ciudad de Buenos Aires. El de CABA empieza en
//     2012: por eso va San Luis en todo el tramo, una sola serie.
//   - 2017 en adelante: la tabla del sitio (sitio/datos/inflacion_anual.csv, INDEC, nacional) y, para "hoy", el último
//     mes de sitio/datos/inflacion_mensual.csv.
//   - El mundo: FMI, World Economic Outlook en el DataMapper, PCPIEPCH (inflación de fin de período, diciembre a
//     diciembre, la misma medida). El Banco Mundial no tiene a la Argentina antes de 2018.
//   - Los cambios de moneda: datos/inflacion/monedas.csv, una fila por norma, con su enlace (BCRA, InfoLeg, Diputados).
//
// Uso, desde video/:  node scripts/preparar-inflacion.mjs            (con los archivos ya bajados)
//                     node scripts/preparar-inflacion.mjs --bajar    (los vuelve a bajar: unos 1,5 MB)
// Escribe: src/datos/inflacion.json
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = join(video, "..");
const crudo = join(video, "datos", "inflacion");
mkdirSync(crudo, { recursive: true });

const API = "https://apis.datos.gob.ar/series/api/series/?collapse=year&collapse_aggregation=end_of_period&representation_mode=percent_change&format=csv&limit=1000&ids=";
const BAJADAS = {
  "historico.csv": `${API}178.1_NL_GENERAL_0_0_13`,
  "sanluis.csv": `${API}197.1_NIVEL_GENERAL_2014_0_13`,
  "fmi_fin_de_periodo.json": "https://www.imf.org/external/datamapper/api/v1/PCPIEPCH",
};
const registro = join(crudo, "bajado.json");
if (process.argv.includes("--bajar")) {
  for (const [archivo, url] of Object.entries(BAJADAS)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${archivo}: ${r.status} en ${url}`);
    writeFileSync(join(crudo, archivo), await r.text());
  }
  writeFileSync(registro, JSON.stringify({ fecha: new Date().toISOString().slice(0, 10), urls: BAJADAS }, null, 2) + "\n");
}
for (const a of Object.keys(BAJADAS)) if (!existsSync(join(crudo, a))) throw new Error(`Falta ${a}: correr con --bajar`);
const bajado = existsSync(registro) ? JSON.parse(readFileSync(registro, "utf8")).fecha : "2026-12-16";

const csv = (ruta) => {
  const [cab, ...filas] = readFileSync(ruta, "utf8").trim().split(/\r?\n/);
  const c = cab.split(",");
  return filas.map((l) => Object.fromEntries(l.split(",").map((v, i) => [c[i], v])));
};

// ─── La serie anual, de diciembre a diciembre ────────────────────────────────────────────────────────────────
const serie = [];
const tramo = (archivo, desde, hasta, fuente) => {
  for (const f of csv(join(crudo, archivo))) {
    const anio = Number(f.indice_tiempo.slice(0, 4));
    if (anio >= desde && anio <= hasta) serie.push({ anio, valor: Number(f.nivel_general_var_pct) * 100, fuente });
  }
};
tramo("historico.csv", 1944, 2006, "INDEC, IPC serie histórica (GBA)");
tramo("sanluis.csv", 2007, 2016, "Dirección de Estadística y Censos de San Luis, IPC");
const sitio = csv(join(raiz, "sitio", "datos", "inflacion_anual.csv"));
for (const f of sitio) serie.push({ anio: Number(f.anio), valor: Number(f.nacional), fuente: "INDEC, IPC nacional" });
serie.sort((a, b) => a.anio - b.anio);
serie.forEach((s, i) => {
  if (i && s.anio !== serie[i - 1].anio + 1) throw new Error(`La serie salta de ${serie[i - 1].anio} a ${s.anio}`);
  if (!Number.isFinite(s.valor)) throw new Error(`${s.anio} sin valor`);
});
const anioIni = serie[0].anio;
const anioUlt = serie.at(-1).anio;
if (anioIni !== 1944) throw new Error(`La serie empieza en ${anioIni} y no en 1944`);

// Controles contra lo publicado por el INDEC (los mismos valores que dio la API el 16/12/2026)
const de = (a) => serie.find((s) => s.anio === a).valor;
if (Math.abs(de(1989) - 4923.5) > 0.1) throw new Error(`1989 da ${de(1989)} y no 4.923,5%`);

// Por cuánto se multiplicaron los precios: el producto de (1 + variación) de cada año
const factor = (desde, hasta) => serie.filter((s) => s.anio >= desde && s.anio <= hasta).reduce((p, s) => p * (1 + s.valor / 100), 1);
const log10Total = Math.log10(factor(anioIni, anioUlt));
const record = serie.reduce((m, s) => (s.valor > m.valor ? s : m));

// ─── Hoy: el último mes publicado sobre diciembre del último año completo ────────────────────────────────────
const mensual = csv(join(raiz, "sitio", "datos", "inflacion_mensual.csv"));
const idx = (p) => Number(mensual.find((f) => f.periodo === p)?.indice);
const mesUlt = mensual.at(-1).periodo;
const idxDic = idx(`${anioUlt}-12`);
if (!idxDic) throw new Error(`inflacion_mensual.csv no tiene diciembre de ${anioUlt}`);
const desdeDic = idx(mesUlt) / idxDic;

// ─── Las monedas ─────────────────────────────────────────────────────────────────────────────────────────────
const DEMOCRACIA = "1983-12-10";
const monedas = csv(join(crudo, "monedas.csv")).map((m) => ({ ...m, ceros: Number(m.ceros), enDemocracia: m.vigencia >= DEMOCRACIA }));
const peso = monedas.at(-1);
if (peso.moneda !== "Peso") throw new Error("La última moneda de monedas.csv no es el peso");
const anioPeso = Number(peso.vigencia.slice(0, 4));
// Lo que costaba un peso cuando empezó (enero del año de su vigencia = diciembre del anterior) y lo que cuesta hoy
const multiplicoPeso = factor(anioPeso, anioUlt) * desdeDic;
// Desde la vuelta de la democracia (pedido del autor del 16/12/2026: "ponelo en perspectiva desde 1983"): cuánto se
// multiplicaron los precios de diciembre de 1983 a hoy, en la serie empalmada (con las monedas encadenadas), y cuántos
// pesos de hoy hacen falta para lo que costaba 1 peso argentino de entonces (sacando los ceros de la democracia)
const anioDemocracia = Number(DEMOCRACIA.slice(0, 4));
const multiplicoDemocracia = factor(anioDemocracia + 1, anioUlt) * desdeDic; // factor() cuenta desde enero del primer año
const cerosDesdeDemocracia = monedas.filter((m) => m.enDemocracia).reduce((a, m) => a + m.ceros, 0);

// ─── La fila de billetes (pedido del autor del 16/12/2026) ───────────────────────────────────────────────────
// 10^7 billetes de 1 peso argentino (Pick 311, 1983) en fila. Medida: 155 x 75 mm según catálogos numismáticos (koguja.ee,
// numisquare): el BCRA no publica medidas. La distancia, en línea recta sobre una esfera de 6371 km, entre las
// coordenadas del Obelisco y de La Quiaca de Wikipedia (buscadas el 16/12/2026).
const distancia = ([la1, lo1], [la2, lo2]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const OBELISCO = [-34.60376, -58.38162];
const LA_QUIACA = [-22.10417, -65.59722];
const fila = {
  billete: "1 peso argentino (1983)",
  billeteMm: 155,
  fuenteMedida: "https://www.koguja.ee/en/banknotes/1-pesos-1983-qami",
  destino: "La Quiaca",
  destinoKm: Math.round(distancia(OBELISCO, LA_QUIACA)),
  // [latitud, longitud], para el mapa del video
  desde: OBELISCO,
  hasta: LA_QUIACA,
};

// ─── Toda la plata de 1983 y un boleto de hoy (pedido del 16/12/2026: "una referencia mejor, más dramática") ──────
// Circulación monetaria (billetes y monedas emitidos) al 31/12/1983, del Balance General del BCRA en su Memoria Anual
// 1983, pág. 195 (también en el cuadro de la pág. 47). En pesos argentinos.
const circulacion1983 = {
  valor: 66137545105.18,
  fecha: "1983-12-31",
  fuente: "BCRA, Memoria Anual 1983, Balance General (pág. 195)",
  url: "https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/Memorias/mem1983.pdf",
};
// Boleto mínimo de colectivo de las líneas de la Ciudad de Buenos Aires desde el 1/12/2026. Solo se encontró en la
// prensa (Infobae y El Intransigente coinciden), no en la resolución: se ajusta todos los meses por el IPC más dos
// puntos, así que hay que volver a mirarlo antes de publicar.
const colectivo = {
  precio: 996.6,
  desde: "2026-12-01",
  lugar: "Ciudad de Buenos Aires",
  fuente: "Infobae, 1/12/2026 (sin la resolución oficial)",
  url: "https://www.infobae.com/economia/2026/12/01/aumenta-el-transporte-en-caba-cuanto-cuestan-los-boletos-de-colectivo-el-subte-y-los-peajes-a-partir-de-hoy/",
};

// ─── El mundo, según el FMI ──────────────────────────────────────────────────────────────────────────────────
const fmi = JSON.parse(readFileSync(join(crudo, "fmi_fin_de_periodo.json"), "utf8")).values.PCPIEPCH;
const anioFmi = String(anioUlt);
const paises = Object.entries(fmi)
  .filter(([c, v]) => c.length === 3 && Number.isFinite(v[anioFmi]))
  .map(([codigo, v]) => ({ codigo, valor: v[anioFmi] }))
  .sort((a, b) => b.valor - a.valor);
const arg = paises.find((p) => p.codigo === "ARG");
if (!arg) throw new Error(`El FMI no tiene a la Argentina en ${anioFmi}`);
if (Math.abs(arg.valor - de(anioUlt)) > 0.15) throw new Error(`El FMI da ${arg.valor} y el INDEC ${de(anioUlt)} para ${anioUlt}`);
const porEncima = paises.filter((p) => p.valor > arg.valor);
const VECINOS = { CHL: "Chile", BRA: "Brasil", URY: "Uruguay", PRY: "Paraguay", BOL: "Bolivia" };
const NOMBRES = { VEN: "Venezuela", IRN: "Irán", SDN: "Sudán", HTI: "Haití", ZWE: "Zimbabue", TUR: "Turquía", SSD: "Sudán del Sur" };
const vecinos = Object.entries(VECINOS).map(([c, nombre]) => ({ codigo: c, nombre, valor: fmi[c]?.[anioFmi] ?? null }));
// La región en el largo plazo: el último año con inflación de dos dígitos (10% o más) de cada país, hasta el último año
// del INDEC, y cuántos años seguidos van con un dígito desde entonces (pedido del autor del 16/12/2026: "más histórico")
const REGION = { ...VECINOS, PER: "Perú", COL: "Colombia", MEX: "México" };
const region = Object.entries(REGION).map(([c, nombre]) => {
  const anios = Object.keys(fmi[c] ?? {}).map(Number).filter((a) => a <= anioUlt).sort((x, y) => x - y);
  const altos = anios.filter((a) => fmi[c][a] >= 10);
  const ultimoAlto = altos.at(-1) ?? null;
  return { codigo: c, nombre, desde: anios[0], ultimoAlto, seguidosUnDigito: ultimoAlto === null ? null : anioUlt - ultimoAlto };
});

// Las series anuales de Perú y Uruguay, para el gráfico de líneas del reel de la región (16/12/2026). Hasta el último
// año del INDEC: el archivo del FMI trae proyecciones. La de la Argentina no sale de acá: el FMI trae las cifras
// oficiales de 2007 a 2013 y le faltan 2015 y 2016. Va la serie de arriba (INDEC, con San Luis de 2007 a 2016).
const series = Object.fromEntries(
  ["PER", "URY"].map((c) => [
    c,
    Object.keys(fmi[c])
      .map(Number)
      .filter((a) => a <= anioUlt)
      .sort((x, y) => x - y)
      .map((anio) => ({ anio, valor: fmi[c][anio] })),
  ]),
);

const salida = {
  bajado,
  anioIni,
  anioUlt,
  mesUlt,
  serie: serie.map((s) => ({ ...s, valor: Math.round(s.valor * 10000) / 10000 })),
  log10Total,
  record,
  aniosMas100: serie.filter((s) => s.valor >= 100).map((s) => s.anio),
  aniosDosDigitos: serie.filter((s) => s.valor >= 10).length,
  aniosConDato: serie.length,
  democracia: DEMOCRACIA,
  monedas,
  multiplicoPeso,
  anioPeso,
  multiplicoDemocracia,
  fila,
  circulacion1983,
  circulacion1983Hoy: circulacion1983.valor / 10 ** cerosDesdeDemocracia,
  colectivo,
  pesoDemocraciaHoy: multiplicoDemocracia / 10 ** cerosDesdeDemocracia,
  mundo: {
    fuente: "FMI, World Economic Outlook, inflación de fin de período (PCPIEPCH)",
    anio: anioUlt,
    paisesConDato: paises.length,
    argentina: arg.valor,
    puesto: porEncima.length + 1,
    porEncima: porEncima.map((p) => ({ ...p, nombre: NOMBRES[p.codigo] ?? p.codigo })),
    vecinos,
    region,
    series,
  },
};
writeFileSync(join(video, "src", "datos", "inflacion.json"), JSON.stringify(salida, null, 2) + "\n");
console.log(`${anioIni}-${anioUlt}: precios x 10^${log10Total.toFixed(2)}, récord ${record.anio} (${record.valor.toFixed(1)}%)`);
console.log(`Ceros: ${monedas.reduce((a, m) => a + m.ceros, 0)} desde ${monedas[0].vigencia.slice(0, 4)}, ${monedas.filter((m) => m.enDemocracia).reduce((a, m) => a + m.ceros, 0)} en democracia`);
console.log(`Desde diciembre de ${anioDemocracia}, los precios x ${multiplicoDemocracia.toExponential(3)}. Un peso de ${anioPeso} hoy (${mesUlt}): ${multiplicoPeso.toFixed(0)}. FMI ${anioUlt}: puesto ${porEncima.length + 1} de ${paises.length}`);
console.log(`Región: ${region.map((r) => `${r.nombre} ${r.seguidosUnDigito}`).join(", ")}`);
console.log(`Vecinos: ${vecinos.map((v) => `${v.nombre} ${v.valor}`).join(", ")}`);
