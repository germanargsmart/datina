// Copia el dato de la ficha "¿Dónde se gana más en un empleo privado registrado?" del sitio armado
// al proyecto de video, para que ninguna cifra quede escrita a mano en las composiciones.
// Uso, desde video/:  node scripts/preparar-salarios.mjs
// Lee: ../sitio/datos/salarios_provincias.csv, ../sitio/datos/fichas.js (mes del dato),
//      ../scripts/plantilla.html (fuente de la ficha) y ../sitio/datos/provincias.geojson (mapa).
// Escribe: src/datos/salarios.json y src/datos/provincias.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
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

const salida = join(raiz, "video", "src", "datos");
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
console.log(`provincias.json: ${geo.features.length} jurisdicciones`);
