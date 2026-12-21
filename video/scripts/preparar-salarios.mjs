// Copia el dato de la ficha "¿Dónde se gana más en un empleo privado registrado?" del sitio armado
// al proyecto de video, para que ninguna cifra quede escrita a mano en las composiciones.
// Uso, desde video/:  node scripts/preparar-salarios.mjs            (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/preparar-salarios.mjs   (con el sitio armado en otra carpeta)
//                     node scripts/preparar-salarios.mjs --bajar-ipc  (vuelve a bajar datos-fuente/ipc-empalme.csv)
// Lee: sitio/datos/salarios_provincias.csv, sitio/datos/fichas.js (mes del dato), scripts/plantilla.html (fuente de la
//      ficha), sitio/datos/provincias.geojson (mapa) y, para la serie larga, datos/crudo/oede_remuneraciones_provincias.csv,
//      sitio/datos/inflacion_mensual.csv y datos-fuente/ipc-empalme.csv (de este proyecto).
// Escribe: src/datos/salarios.json y src/datos/provincias.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = process.env.DATINA_RAIZ || join(video, "..");
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");

const csv = leer("sitio/datos/salarios_provincias.csv").trim().split(/\r?\n/);
const cab = csv[0].split(",");
const filas = csv.slice(1).map((l) => {
  const c = l.split(",");
  const o = Object.fromEntries(cab.map((k, i) => [k, c[i]]));
  return { codigo: o.codigo_indec, nombre: o.territorio, valor: Number(o.salario) };
});
const pais = filas.find((f) => f.codigo === "00");
const provincias = filas.filter((f) => f.codigo !== "00").sort((a, b) => b.valor - a.valor);
if (!pais || provincias.length !== 24) throw new Error("La tabla de salarios no tiene el país y las 24 jurisdicciones");

const fichas = leer("sitio/datos/fichas.js");
const datina = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1));
const res = datina.resumen.salarios;
if (!res?.mes) throw new Error("No encontré resumen.salarios.mes en fichas.js");

const plantilla = leer("scripts/plantilla.html");
const ficha = plantilla.slice(plantilla.indexOf('id="f-salarios"'));
const pregunta = ficha.match(/<h2>([^<]+)<\/h2>/)[1];
const fuente = ficha.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/)[1];

// Fuente corta para el video: la misma que la tabla larga usa para esta variable.
const linea = leer("datos/ordenado/tabla_larga.csv")
  .split(/\r?\n/)
  .find((l) => l.includes(",remuneracion_promedio_asalariados_privados,"));
const fuenteCorta = (linea.match(/"([^"]*)"\s*$/) ?? linea.match(/,([^,]*)$/))[1];

// Serie del país descontada la inflación, en pesos del último mes, sin junio ni diciembre (aguinaldo).
const serie = leer("sitio/datos/salarios_serie.csv")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((l) => l.split(","))
  .filter((c) => c[1] === "00")
  .map((c) => ({ periodo: c[0], valor: Number(c[2]) }));
// Control: el mismo mes del primer año contra el último tiene que dar la variación del resumen del sitio.
const isoIni = `${serie[0].periodo.slice(0, 4)}-${res.mes_iso.slice(5)}`;
const ini = serie.find((s) => s.periodo === isoIni);
const ult = serie.find((s) => s.periodo === res.mes_iso);
if (!ini || !ult) throw new Error(`Faltan ${isoIni} o ${res.mes_iso} en la serie`);
const varCalc = Math.round((ult.valor / ini.valor - 1) * 1000) / 10;
if (Math.abs(varCalc - res.real_vs_ini) > 0.1) {
  throw new Error(`La serie da ${varCalc}% y el resumen ${res.real_vs_ini}%: no coinciden`);
}

// ---------------------------------------------------------------------------------------------------------------------
// Serie larga, desde 1996 (pedido del autor del 21 de diciembre de 2026, solo para el video): el salario promedio del país
// del mismo boletín del OEDE, en pesos del último mes, con un índice de precios empalmado. El sitio usa solo el IPC del
// INDEC (desde diciembre de 2016) y por eso su serie empieza en 2017. Para ir más atrás hay que cruzar 2007 a 2016, cuando
// el IPC del INDEC estuvo intervenido y el propio INDEC dijo después que esos números no sirven. El empalme:
//   hasta diciembre de 2006   serie histórica del IPC-GBA del INDEC, anterior a la intervención
//   enero 2007 a julio 2012   IPC de la Provincia de San Luis (Dirección Provincial de Estadística y Censos)
//   agosto 2012 a dic. 2016   IPC de la Ciudad de Buenos Aires (IPCBA, Instituto de Estadística y Censos de la Ciudad)
//   desde enero de 2017       IPC nacional del INDEC, el mismo del sitio
// San Luis y la Ciudad son los dos índices que el INDEC difundió como alternativos en noviembre de 2015 y en 2016 (boletín
// "IPC alternativos"). Las tres primeras series salen de la API de Series de Tiempo (datos.gob.ar). Cambiar San Luis por la
// Ciudad desde agosto de 2012 mueve la comparación con 1996 menos de un punto.
const IPC_IDS = { gba: "178.1_NL_GENERAL_0_0_13", sanLuis: "197.1_NIVEL_GENERAL_2014_0_13", caba: "193.1_NIVEL_GENERAL_JULI_0_13" };
const IPC_ARCHIVO = join(video, "datos-fuente", "ipc-empalme.csv");
if (process.argv.includes("--bajar-ipc")) {
  const url = `https://apis.datos.gob.ar/series/api/series/?format=csv&limit=5000&start_date=1995-01-01&ids=${Object.values(IPC_IDS).join(",")}`;
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) throw new Error(`La API de Series de Tiempo respondió ${r.status}`);
  const txt = (await r.text()).trim().split(/\r?\n/);
  mkdirSync(dirname(IPC_ARCHIVO), { recursive: true });
  writeFileSync(IPC_ARCHIVO, ["mes,ipc_gba_indec,ipc_san_luis,ipc_caba", ...txt.slice(1).map((l) => l.replace(/^(\d{4}-\d{2})-01/, "$1"))].join("\n") + "\n");
  console.log(`ipc-empalme.csv: ${txt.length - 1} meses`);
}
const LARGO_DESDE = "1996-01"; // primer año con el empleo por trimestre del OEDE (el país no lo usa, pero es el primer año completo del boletín)
const tabla = (txt) => {
  const l = txt.trim().split(/\r?\n/);
  const cab = l[0].split(",");
  return l.slice(1).map((x) => Object.fromEntries(x.split(",").map((v, i) => [cab[i], v])));
};
const emp = Object.fromEntries(tabla(readFileSync(IPC_ARCHIVO, "utf8")).map((f) => [f.mes, f]));
const nac = Object.fromEntries(tabla(leer("sitio/datos/inflacion_mensual.csv")).map((f) => [f.periodo, Number(f.indice)]));
const num = (mes, col) => {
  const v = Number(emp[mes]?.[col]);
  if (!emp[mes]?.[col] || !Number.isFinite(v)) throw new Error(`Falta ${col} de ${mes} en ipc-empalme.csv`);
  return v;
};
// índice empalmado, 1 en diciembre de 2006
const precio = (mes) => {
  if (mes <= "2006-12") return num(mes, "ipc_gba_indec") / num("2006-12", "ipc_gba_indec");
  if (mes <= "2012-07") return num(mes, "ipc_san_luis") / num("2006-12", "ipc_san_luis");
  const k12 = num("2012-07", "ipc_san_luis") / num("2006-12", "ipc_san_luis");
  if (mes <= "2016-12") return (k12 * num(mes, "ipc_caba")) / num("2012-07", "ipc_caba");
  const k16 = (k12 * num("2016-12", "ipc_caba")) / num("2012-07", "ipc_caba");
  if (!nac[mes] || !nac["2016-12"]) throw new Error(`Falta el IPC nacional de ${mes}`);
  return (k16 * nac[mes]) / nac["2016-12"];
};
// Control del empalme: la inflación de diciembre a diciembre de cada tramo tiene que dar la que publicó su organismo
// (INDEC 2002: 41,0%. San Luis 2010: 27,0%. Ciudad 2014: 38,0%).
for (const [anio, esperado] of [["2002", 41.0], ["2010", 27.0], ["2014", 38.0]]) {
  const v = Math.round((precio(`${anio}-12`) / precio(`${Number(anio) - 1}-12`) - 1) * 1000) / 10;
  if (Math.abs(v - esperado) > 0.1) throw new Error(`El índice empalmado da ${v}% en ${anio} y su organismo publicó ${esperado}%`);
}
const nominal = tabla(leer("datos/crudo/oede_remuneraciones_provincias.csv")).filter((f) => f.zona === "Total");
const pUlt = precio(res.mes_iso);
const serieLarga = nominal
  .filter((f) => f.mes >= LARGO_DESDE && f.mes <= res.mes_iso && !["06", "12"].includes(f.mes.slice(5)))
  .map((f) => ({ periodo: f.mes, valor: Math.round(((Number(f.remuneracion) * pUlt) / precio(f.mes)) * 10) / 10 }));
// Control: desde 2017 la serie larga tiene que dar la del sitio (los dos usan el IPC del INDEC desde ahí)
for (const s of serie) {
  const l = serieLarga.find((x) => x.periodo === s.periodo);
  if (!l || Math.abs(l.valor / s.valor - 1) > 1e-4) throw new Error(`La serie larga da ${l?.valor} en ${s.periodo} y el sitio ${s.valor}`);
}
const largoIniIso = `${LARGO_DESDE.slice(0, 4)}-${res.mes_iso.slice(5)}`;
const largoIni = serieLarga.find((s) => s.periodo === largoIniIso);
const largoMax = serieLarga.reduce((a, b) => (b.valor > a.valor ? b : a));
const largoMin = serieLarga.reduce((a, b) => (b.valor < a.valor ? b : a));
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const mesTexto = (iso) => `${MESES[Number(iso.slice(5)) - 1]} de ${iso.slice(0, 4)}`;
const largo = {
  desde: mesTexto(serieLarga[0].periodo),
  iniIso: largoIniIso,
  iniMes: mesTexto(largoIniIso),
  vsIni: Math.round((ult.valor / largoIni.valor - 1) * 1000) / 10,
  maxIso: largoMax.periodo,
  maxMes: mesTexto(largoMax.periodo),
  vsMax: Math.round((ult.valor / largoMax.valor - 1) * 1000) / 10,
  minIso: largoMin.periodo,
  minMes: mesTexto(largoMin.periodo),
  vsMin: Math.round((ult.valor / largoMin.valor - 1) * 1000) / 10,
  ipc: "IPC-GBA del INDEC hasta 2006, IPC de San Luis de 2007 a julio de 2012, IPC de la Ciudad de Buenos Aires hasta 2016 e IPC nacional del INDEC desde 2017",
  nota: "Inflación: IPC del INDEC hasta 2006 y desde 2017. De 2007 a 2016, cuando el del INDEC estuvo intervenido, los IPC de San Luis y de la Ciudad de Buenos Aires",
  serie: serieLarga,
};

const salida = join(video, "src", "datos");
mkdirSync(salida, { recursive: true });
writeFileSync(
  join(salida, "salarios.json"),
  JSON.stringify(
    {
      pregunta,
      mide: "Salario bruto promedio de los asalariados registrados del sector privado",
      unidad: "pesos por mes",
      mes: res.mes,
      mesIso: res.mes_iso,
      ant: res.ant,
      varReal12m: res.var_real_12m,
      nSuben: res.n_suben,
      realVsIni: res.real_vs_ini,
      realIniMes: res.real_ini_mes,
      realIniIso: isoIni,
      realDesde: res.real_desde,
      serie,
      largo,
      fuente,
      fuenteCorta,
      pais: pais.valor,
      provincias,
    },
    null,
    2,
  ) + "\n",
);

const geo = JSON.parse(leer("sitio/datos/provincias.geojson"));
writeFileSync(join(salida, "provincias.json"), JSON.stringify(geo));
console.log(`salarios.json: ${res.mes}, país ${pais.valor}, primera ${provincias[0].nombre} ${provincias[0].valor}`);
console.log(`serie larga: desde ${largo.desde}, ${largo.vsIni}% contra ${largo.iniMes}, máximo ${largo.maxMes}, mínimo ${largo.minMes}`);
console.log(`provincias.json: ${geo.features.length} jurisdicciones`);
