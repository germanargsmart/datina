// Arma los datos del video del PBI por persona desde la vuelta de la democracia (16 de diciembre de 2026). Pedido del
// autor: "un video de evolución del PBI en la Argentina y en la región, y tratar de exponer datos de si somos un país
// más pobre desde 1983". Eligió la premisa A de guiones/pbi-democracia-propuesta.md, el FMI como fuente, Sudamérica
// como región y el título "¿Es la Argentina un país más pobre que cuando volvió la democracia?".
//
// Fuentes (guardadas en video/datos/pbi/, con su origen y fecha en bajado.json):
//   - FMI, World Economic Outlook (octubre de 2026), en el DataMapper: crecimiento real del PBI (NGDP_RPCH), población
//     (LP) y PBI por persona a paridad de poder de compra, en dólares de cada año (PPPPC). El DataMapper no publica el
//     PBI por persona a precios constantes: se arma con el crecimiento y la población. PPPPC sirve solo para ordenar a
//     los países dentro de un mismo año.
//   - Maddison Project Database 2023 (la del sitio, artículo a-paises-ricos), hasta 2022: solo para controlar que cada
//     frase de la voz valga también con otra fuente (el autor eligió el FMI, con Maddison de control).
// Ninguna es del INDEC: el sitio no tiene el PBI a precios constantes. Es una excepción declarada, como San Luis en el
// video de inflación (BITACORA.md, "El PBI por persona desde 1983").
//
// Uso, desde video/:  node scripts/preparar-pbi.mjs            (con los archivos ya bajados)
//                     node scripts/preparar-pbi.mjs --bajar    (vuelve a bajar los tres del FMI: unos 450 KB)
// Escribe: src/datos/pbi.json
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const crudo = join(video, "datos", "pbi");
mkdirSync(crudo, { recursive: true });

// Sudamérica: los doce países independientes. Surinam no tiene datos del FMI antes de 1990.
const PAISES = {
  ARG: "Argentina", BOL: "Bolivia", BRA: "Brasil", CHL: "Chile", COL: "Colombia", ECU: "Ecuador",
  GUY: "Guyana", PRY: "Paraguay", PER: "Perú", SUR: "Surinam", URY: "Uruguay", VEN: "Venezuela",
};
const DEMOCRACIA = 1983;
const FMI = "https://www.imf.org/external/datamapper/api/v1/";
const INDICADORES = ["NGDP_RPCH", "LP", "PPPPC"];

const registro = join(crudo, "bajado.json");
if (process.argv.includes("--bajar")) {
  const anterior = JSON.parse(readFileSync(registro, "utf8"));
  for (const i of INDICADORES) {
    const url = `${FMI}${i}/${Object.keys(PAISES).join("/")}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${i}: ${r.status} en ${url}`);
    writeFileSync(join(crudo, `${i}.json`), await r.text());
    anterior.fmi[`${i}.json`] = url;
  }
  // El PBI por persona del Banco Mundial desde 1960, para el medio siglo (sin Guyana, pedido del autor)
  const bmUrl = `https://api.worldbank.org/v2/country/${Object.keys(PAISES).filter((c) => c !== "GUY").join(";")}/indicator/NY.GDP.PCAP.KD?date=1960:2025&format=json&per_page=2000`;
  const rb = await fetch(bmUrl);
  if (!rb.ok) throw new Error(`Banco Mundial: ${rb.status} en ${bmUrl}`);
  writeFileSync(join(crudo, "bm_NY.GDP.PCAP.KD_1960.json"), await rb.text());
  anterior.banco_mundial["bm_NY.GDP.PCAP.KD_1960.json"] = bmUrl;
  anterior.fecha = new Date().toISOString().slice(0, 10);
  anterior.fmi.paises = Object.keys(PAISES).join("/");
  writeFileSync(registro, JSON.stringify(anterior, null, 2) + "\n");
}
for (const i of INDICADORES) if (!existsSync(join(crudo, `${i}.json`))) throw new Error(`Falta ${i}.json: correr con --bajar`);
const bajado = JSON.parse(readFileSync(registro, "utf8"));

const fmi = Object.fromEntries(
  INDICADORES.map((i) => {
    const v = JSON.parse(readFileSync(join(crudo, `${i}.json`), "utf8")).values?.[i];
    if (!v) throw new Error(`${i}.json no trae el indicador (¿cambió la API?)`);
    return [i, v];
  }),
);
for (const c of Object.keys(PAISES)) for (const i of INDICADORES) if (!fmi[i][c]) throw new Error(`El FMI no trae ${i} de ${c}`);

// El último año: el anterior al de la edición del WEO (octubre de 2026 da estimaciones de 2025 y proyecciones de 2026)
const edicion = Number((bajado.fmi.base.match(/(20\d\d)/) ?? [])[1]);
if (!edicion) throw new Error("bajado.json no dice el año de la edición del WEO");
const ULT = edicion - 1;

// ─── Surinam antes de 1990, con el Banco Mundial ─────────────────────────────────────────────────────────────
// El FMI tiene el crecimiento de Surinam desde 1980, pero la población y PPPPC recién desde 1990. Sin esto, Surinam
// quedaba fuera de "solo Venezuela" sin avisar (revisión del 16/12/2026). La población de 1980 a 1989 es la del Banco
// Mundial, llevada a la escala del FMI con el cociente de 1990. Para ubicarlo en 1983 frente a la Argentina, el PBI por
// persona del Banco Mundial en dólares constantes de 2015 (NY.GDP.PCAP.KD): solo para ese control.
const bm = (i) => {
  const ruta = join(crudo, `bm_${i}.json`);
  if (!existsSync(ruta)) throw new Error(`Falta bm_${i}.json (ver bajado.json)`);
  const o = {};
  for (const r of JSON.parse(readFileSync(ruta, "utf8"))[1]) if (r.value !== null) (o[r.countryiso3code] ??= {})[r.date] = r.value;
  return o;
};
const bmPob = bm("SP.POP.TOTL");
const bmPbi = bm("NY.GDP.PCAP.KD");
const escala = fmi.LP.SUR[1990] / (bmPob.SUR[1990] / 1e6);
if (Math.abs(escala - 1) > 0.05) throw new Error(`La población de Surinam del FMI y del Banco Mundial difieren ${((escala - 1) * 100).toFixed(1)}% en 1990`);
for (let a = 1980; a < 1990; a++) {
  if (fmi.LP.SUR[a] !== undefined) throw new Error(`El FMI ya trae la población de Surinam de ${a}: sacar este arreglo`);
  fmi.LP.SUR[a] = (bmPob.SUR[a] / 1e6) * escala;
}
const nivel83BancoMundial = { SUR: bmPbi.SUR[DEMOCRACIA], ARG: bmPbi.ARG[DEMOCRACIA] };

// ─── El PBI por persona a precios constantes, armado con el crecimiento y la población ───────────────────────────
// indice[c][a] = PBI real / población, con base 100 en 1983
const indice = {};
for (const c of Object.keys(PAISES)) {
  const g = fmi.NGDP_RPCH[c];
  const lp = fmi.LP[c];
  const desde = Math.max(1980, ...[g, lp].map((s) => Math.min(...Object.keys(s).map(Number))));
  let pbi = 1;
  const serie = { [desde]: 1 / lp[desde] };
  for (let a = desde + 1; a <= ULT; a++) {
    if (g[a] === undefined || lp[a] === undefined) throw new Error(`${c}: falta ${a} en el FMI`);
    pbi *= 1 + g[a] / 100;
    serie[a] = pbi / lp[a];
  }
  const base = serie[DEMOCRACIA] ?? serie[desde];
  indice[c] = Object.fromEntries(Object.entries(serie).map(([a, v]) => [a, (v / base) * 100]));
}

// ─── Maddison 2023, para controlar (solo los países de Sudamérica: no trae Guyana ni Surinam) ───────────────────────────────────────────────────────────────────────────
const [cab, ...filas] = readFileSync(join(crudo, "maddison_2023_region.csv"), "utf8").trim().split(/\r?\n/);
const col = cab.split(",");
const mpd = {};
const mpdPob = {};
for (const l of filas) {
  const f = Object.fromEntries(l.split(",").map((v, i) => [col[i], v]));
  if (f.pbi_por_habitante && PAISES[f.codigo]) (mpd[f.codigo] ??= {})[f.anio] = Number(f.pbi_por_habitante);
  if (f.poblacion_miles && PAISES[f.codigo]) (mpdPob[f.codigo] ??= {})[f.anio] = Number(f.poblacion_miles);
}
const MPD_ULT = Math.max(...Object.keys(mpd.ARG).map(Number));
if (MPD_ULT !== 2022) throw new Error(`Maddison llega a ${MPD_ULT}: revisar los controles (se armaron con 2022)`);

// ─── Las cuentas, iguales para las dos fuentes ───────────────────────────────────────────────────────────────
// s: { año: nivel } de un país. Devuelve lo que usa la voz.
const cuentas = (series, ult, nivelesUlt, niveles83) => {
  const caidas = (s) => {
    const anios = [];
    for (let a = DEMOCRACIA + 1; a <= ult; a++) if (s[a] < s[a - 1]) anios.push(a);
    return anios;
  };
  const conDemocracia = Object.keys(series).filter((c) => series[c][DEMOCRACIA] !== undefined && series[c][ult] !== undefined);
  const multiplico = Object.fromEntries(conDemocracia.map((c) => [c, series[c][ult] / series[c][DEMOCRACIA]]));
  const caidasDe = Object.fromEntries(conDemocracia.map((c) => [c, caidas(series[c])]));
  const orden = (niv) => Object.keys(niv).filter((c) => niv[c] !== undefined).sort((a, b) => niv[b] - niv[a]);
  const arg = series.ARG;
  const pico = Object.keys(arg).map(Number).filter((a) => a <= ult).reduce((m, a) => (arg[a] > arg[m] ? a : m));
  // El año anterior al pico con el nivel más parecido al del último año
  const parecido = Object.keys(arg).map(Number).filter((a) => a < pico).reduce((m, a) => (Math.abs(arg[a] / arg[ult] - 1) < Math.abs(arg[m] / arg[ult] - 1) ? a : m));
  return {
    ult,
    multiplico,
    caidas: caidasDe,
    aniosMirados: ult - DEMOCRACIA,
    orden83: orden(niveles83),
    ordenUlt: orden(nivelesUlt),
    menosCrecieron: [...conDemocracia].sort((a, b) => multiplico[a] - multiplico[b]),
    masCaidas: [...conDemocracia].sort((a, b) => caidasDe[b].length - caidasDe[a].length),
    pico,
    bajoPico: (arg[ult] / arg[pico] - 1) * 100,
    parecido,
    frenteParecido: (arg[ult] / arg[parecido] - 1) * 100,
    argentina: Object.fromEntries(Object.entries(arg).filter(([a]) => Number(a) <= ult)),
    peores: caidasDe.ARG.map((a) => ({ anio: a, caida: (arg[a] / arg[a - 1] - 1) * 100 })).sort((x, y) => x.caida - y.caida),
  };
};
const deAnio = (s, a) => Object.fromEntries(Object.keys(s).map((c) => [c, s[c][a]]));
const ppp = (a) => Object.fromEntries(Object.keys(PAISES).map((c) => [c, fmi.PPPPC[c][a]]));
const conFmi = cuentas(indice, ULT, ppp(ULT), ppp(DEMOCRACIA));
const conMaddison = cuentas(mpd, MPD_ULT, deAnio(mpd, MPD_ULT), deAnio(mpd, DEMOCRACIA));

const r1 = (v) => Math.round(v * 10) / 10;
const redondear = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 1e4) / 1e4 : v)));

// ─── La ventaja: el PBI por persona de la Argentina como % del promedio del resto de Sudamérica ─────────────
// Pedido del autor del 16/12/2026 ("la evolución o involución argentina respecto a la región"). El promedio del resto
// es su PBI total sobre su población total (ponderado por población: Brasil es la mitad), solo con los países que
// tienen dato ese año. Con el FMI, a precios constantes: el nivel de cada país es su PPPPC de 2021 (el año de la última
// ronda de precios del Programa de Comparación Internacional) movido con su índice de PBI por persona. Con PPPPC de cada
// año, la ventaja tenía un techo en 2018, un año en que el PBI argentino cayó (revisión del 16/12/2026). Con Maddison
// (dólares de 2011), sin Guyana ni Surinam, que no están en la base.
const ventaja = (nivel, pob, desde, hasta) => {
  const o = {};
  for (let a = desde; a <= hasta; a++) {
    const resto = Object.keys(PAISES).filter((c) => c !== "ARG" && nivel[c]?.[a] !== undefined && pob[c]?.[a] !== undefined);
    const prom = resto.reduce((s, c) => s + nivel[c][a] * pob[c][a], 0) / resto.reduce((s, c) => s + pob[c][a], 0);
    o[a] = { pct: (nivel.ARG[a] / prom) * 100, paises: resto.length };
  }
  return o;
};
const ANCLA = 2021;
const nivelConstante = Object.fromEntries(
  Object.keys(PAISES).map((c) => [c, Object.fromEntries(Object.entries(indice[c]).map(([a, v]) => [a, (fmi.PPPPC[c][ANCLA] * v) / indice[c][ANCLA]]))]),
);
const ventajaFmi = ventaja(nivelConstante, fmi.LP, 1980, ULT);
const ventajaMpd = ventaja(mpd, mpdPob, 1980, MPD_ULT);
for (const [n, v, min] of [["FMI", ventajaFmi, 11], ["Maddison", ventajaMpd, 9]]) {
  for (const [a, x] of Object.entries(v)) if (x.paises < min) throw new Error(`Ventaja ${n} ${a}: solo ${x.paises} países en el promedio`);
}

// ─── Medio siglo: niveles de PBI por persona desde 1970 ─────────────────────────────────────────────────────
// Pedido del autor del 16/12/2026 (el estancamiento y "hace 50 años"). El FMI empieza en 1980: para antes, Maddison
// 2023 (desde 1970, hasta 2022) y el Banco Mundial (NY.GDP.PCAP.KD, dólares constantes de 2015, desde 1960 hasta 2025,
// sin Guyana, que el autor pidió dejar afuera).
const bmLargo = {};
for (const r of JSON.parse(readFileSync(join(crudo, "bm_NY.GDP.PCAP.KD_1960.json"), "utf8"))[1]) {
  if (r.value !== null && PAISES[r.countryiso3code]) (bmLargo[r.countryiso3code] ??= {})[r.date] = r.value;
}
for (const c of Object.keys(PAISES).filter((c) => c !== "GUY")) {
  if (!bmLargo[c]?.[1970] || !bmLargo[c]?.[ULT]) throw new Error(`Banco Mundial: falta ${c} en 1970 o ${ULT}`);
}

const salida = {
  bajado: bajado.fecha,
  // Surinam no tiene PPPPC de 1983: va aparte, con el Banco Mundial (dólares de 2015)
  sinNivel83: Object.keys(PAISES).filter((c) => fmi.PPPPC[c][DEMOCRACIA] === undefined),
  nivel83BancoMundial,
  fuente: bajado.fmi.base,
  democracia: DEMOCRACIA,
  ult: ULT,
  paises: PAISES,
  // Para los gráficos: el índice de cada país (1983 = 100) y el nivel a paridad de cada año, para ordenarlos
  indice: Object.fromEntries(Object.entries(indice).map(([c, s]) => [c, Object.fromEntries(Object.entries(s).map(([a, v]) => [a, r1(v)]))])),
  ppp: Object.fromEntries(Object.keys(PAISES).map((c) => [c, Object.fromEntries(Object.entries(fmi.PPPPC[c]).filter(([a]) => Number(a) <= ULT).map(([a, v]) => [a, Math.round(v)]))])),
  fmi: conFmi,
  maddison: { fuente: bajado.maddison.base, ...conMaddison },
  ventaja: {
    fmi: Object.fromEntries(Object.entries(ventajaFmi).map(([a, x]) => [a, x.pct])),
    maddison: Object.fromEntries(Object.entries(ventajaMpd).map(([a, x]) => [a, x.pct])),
  },
  largo: { maddison: mpd, bancoMundial: bmLargo },
  // Para la carrera: el orden de Sudamérica de cada año con el FMI (PPPPC)
  orden: Object.fromEntries(
    Array.from({ length: ULT - DEMOCRACIA + 1 }, (_, k) => DEMOCRACIA + k).map((a) => [
      a,
      Object.keys(PAISES).filter((c) => fmi.PPPPC[c][a] !== undefined).sort((x, y) => fmi.PPPPC[y][a] - fmi.PPPPC[x][a]),
    ]),
  ),
};
writeFileSync(join(video, "src", "datos", "pbi.json"), JSON.stringify(redondear(salida), null, 2) + "\n");

const p = (v) => `${r1(v)}`.replace(".", ",");
for (const [nombre, c] of [["FMI", conFmi], ["Maddison", conMaddison]]) {
  console.log(`${nombre}, 1983 a ${c.ult}: la Argentina x${p(c.multiplico.ARG)}, ${c.caidas.ARG.length} caídas en ${c.aniosMirados} años, Chile ${c.caidas.CHL.length}`);
  console.log(`  1983: ${c.orden83.join(" ")}  |  ${c.ult}: ${c.ordenUlt.join(" ")}`);
  console.log(`  menos crecieron: ${c.menosCrecieron.slice(0, 3).join(" ")}  |  más caídas: ${c.masCaidas.slice(0, 3).join(" ")}`);
  console.log(`  pico ${c.pico} (${p(c.bajoPico)}% abajo)  |  parecido a ${c.parecido} (${p(c.frenteParecido)}%)`);
}
