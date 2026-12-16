// Copia los datos de las pensiones no contributivas por invalidez del sitio armado al proyecto de video, para que
// ninguna cifra quede escrita a mano (pedido del autor del 13 de diciembre de 2026: "videos de otros datos: petróleo,
// discapacidad"). Son las que se conocen como pensiones por discapacidad: los únicos datos de discapacidad por
// provincia que publica el sitio.
// Uso, desde video/:  node scripts/preparar-pensiones-invalidez.mjs
// Lee: ../sitio/datos/fichas.js (resumen.pensiones_invalidez, el mismo que escribe los textos de la ficha
//      "¿Cuántas personas cobran una pensión por invalidez?"), ../sitio/datos/pensiones_invalidez_provincias.csv
//      (por jurisdicción, cada 1.000 habitantes), ../sitio/datos/pensiones_invalidez.csv (la serie del país) y
//      ../scripts/plantilla.html (pregunta y fuente de la ficha)
// Escribe: src/datos/pensiones-invalidez.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");
const tabla = (ruta) => {
  const [cab, ...filas] = leer(ruta).trim().split(/\r?\n/);
  const c = cab.split(",");
  return filas.map((l) => Object.fromEntries(l.split(",").map((v, i) => [c[i], v])));
};
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// Un decimal, como r1() del sitio: los textos de la ficha comparan con el resumen redondeado
const r1 = (v) => Math.round(v * 10) / 10;

const fichas = leer("sitio/datos/fichas.js");
const res = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1)).resumen.pensiones_invalidez;
if (!res?.prov_anio) throw new Error("No encontré resumen.pensiones_invalidez en fichas.js");

const plantilla = leer("scripts/plantilla.html");
const ficha = plantilla.slice(plantilla.indexOf('id="f-pensiones-invalidez"'));
const pregunta = ficha.match(/<h2>([^<]+)<\/h2>/)[1];
const fuente = ficha.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/)[1];

// Por jurisdicción: las pensiones del último mes y cada 1.000 habitantes
const filas = tabla("sitio/datos/pensiones_invalidez_provincias.csv");
const pais = filas.find((f) => f.codigo_indec === "00");
const provincias = filas
  .filter((f) => f.codigo_indec !== "00")
  .map((f) => ({
    codigo: f.codigo_indec,
    nombre: f.territorio,
    pensiones: Number(f.pensiones),
    valor: Number(f.cada_1000),
    // el promedio del año anterior completo (14/12/2026, para el guion nuevo de PensionesMil: cuánto bajó cada una)
    pensionesAnioAnt: Number(f.pensiones_anio_ant),
  }))
  .sort((a, b) => b.valor - a.valor); // de la proporción más alta a la más baja
if (provincias.length !== 24) throw new Error(`Hay ${provincias.length} jurisdicciones y no 24`);
// Controles: la tabla tiene que dar lo mismo que el resumen del sitio
if (
  r1(Number(pais.cada_1000)) !== res.pais_cada_1000 ||
  provincias[0].nombre !== res.top ||
  r1(provincias[0].valor) !== res.top_v ||
  provincias.at(-1).nombre !== res.low ||
  r1(provincias.at(-1).valor) !== res.low_v
) {
  throw new Error("La tabla por jurisdicción no coincide con el resumen del sitio");
}
if (Math.abs(provincias.reduce((a, p) => a + p.pensiones, 0) - Number(pais.pensiones)) / Number(pais.pensiones) > 0.01) {
  throw new Error("Las jurisdicciones no suman el total del país");
}

// La serie del país: el promedio mensual de cada año completo
const serie = tabla("sitio/datos/pensiones_invalidez.csv").map((f) => ({ anio: Number(f.anio), meses: Number(f.meses), pensiones: Number(f.pensiones) }));
const completos = serie.filter((s) => s.meses === 12);
const max = completos.reduce((a, s) => (s.pensiones > a.pensiones ? s : a));
if (max.anio !== res.max_anio || Math.round(max.pensiones) !== res.max) throw new Error("La serie del país no coincide con el resumen del sitio");

const salida = join(raiz, "video", "src", "datos");
mkdirSync(salida, { recursive: true });
writeFileSync(
  join(salida, "pensiones-invalidez.json"),
  JSON.stringify(
    {
      pregunta,
      fuente,
      fuenteCorta: "Secretaría de Seguridad Social",
      unidad: "pensiones cada 1.000 habitantes",
      provAnio: res.prov_anio,
      provMes: MESES[res.prov_mes - 1],
      provAnioAnt: res.prov_anio_ant,
      paisCada1000: Number(pais.cada_1000),
      paisPensiones: Number(pais.pensiones),
      // cada año, el promedio de sus meses: el último, con menos de doce, es el de un solo mes (la nota de la ficha)
      serie: serie.map((s) => ({ ...s, mes: s.meses < 12 ? MESES[s.meses - 1] : null })),
      provincias,
    },
    null,
    2,
  ) + "\n",
);
console.log(`pensiones-invalidez.json: ${res.prov_mes}/${res.prov_anio}, país ${res.pais_cada_1000} cada 1.000`);
console.log(`más alta ${provincias[0].nombre} (${r1(provincias[0].valor)}), más baja ${provincias.at(-1).nombre} (${r1(provincias.at(-1).valor)})`);
console.log(`las cuatro más altas: ${provincias.slice(0, 4).map((p) => p.nombre).join(", ")}`);
