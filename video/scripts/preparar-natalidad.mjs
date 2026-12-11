// Copia los datos de natalidad del sitio armado al proyecto de video, para que ninguna cifra quede escrita a mano.
// Uso, desde video/:  node scripts/preparar-natalidad.mjs
// Lee: ../sitio/datos/fichas.js (resumen.nacimientos, el mismo que escribe los textos de la ficha
//      "¿Cuántos chicos nacen por año?"), ../sitio/datos/nacimientos.csv (la serie del país y de la OCDE),
//      ../sitio/datos/cruces_series.csv (natalidad por provincia, nacidos vivos cada 1.000 habitantes),
//      ../sitio/datos/cruces_provincias.csv (los nombres cortos de las provincias),
//      ../scripts/plantilla.html (pregunta y fuente de la ficha) y ../sitio/datos/provincias.geojson (mapa).
// Escribe: src/datos/natalidad.json y src/datos/provincias.json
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

const fichas = leer("sitio/datos/fichas.js");
const res = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1)).resumen.nacimientos;
if (!res?.anio_ult) throw new Error("No encontré resumen.nacimientos en fichas.js");

const plantilla = leer("scripts/plantilla.html");
const ficha = plantilla.slice(plantilla.indexOf('id="f-nacimientos"'));
const pregunta = ficha.match(/<h2>([^<]+)<\/h2>/)[1];
const fuente = ficha.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/)[1];

// Serie del país y de la OCDE (índice del primer año = 100)
const serie = tabla("sitio/datos/nacimientos.csv").map((f) => ({
  anio: Number(f.anio),
  nacimientos: Number(f.nacimientos),
  madresMenores20: Number(f.madres_menores_20),
  idxArgentina: Number(f.idx_argentina),
  idxOcde: f.idx_ocde === "" ? null : Number(f.idx_ocde),
}));
// Control: la serie tiene que dar lo mismo que el resumen del sitio
const pico = serie.find((s) => s.anio === res.anio_pico);
const ult = serie.find((s) => s.anio === res.anio_ult);
if (pico?.nacimientos !== res.pico || ult?.nacimientos !== res.n_ult) {
  throw new Error("La serie de nacimientos no coincide con el resumen del sitio");
}

// Natalidad por provincia en el año del pico y en el último, con la variación (un decimal, como el sitio)
const nat = tabla("sitio/datos/cruces_series.csv").filter((f) => f.id === "natalidad");
const geo = JSON.parse(leer("sitio/datos/provincias.geojson"));
// Los nombres cortos del sitio ("Tierra del Fuego", "CABA"), los mismos de las fichas
const nombres = Object.fromEntries(tabla("sitio/datos/cruces_provincias.csv").map((f) => [f.codigo_indec, f.territorio]));
const valor = (cod, anio) => {
  const f = nat.find((x) => x.codigo_indec === cod && Number(x.anio) === anio);
  return f ? Number(f.valor) : null;
};
const provincias = Object.keys(nombres)
  .map((cod) => {
    const ini = valor(cod, res.anio_pico);
    const fin = valor(cod, res.anio_ult);
    if (ini === null || fin === null) throw new Error(`Falta la natalidad de ${nombres[cod]} en ${res.anio_pico} o ${res.anio_ult}`);
    return { codigo: cod, nombre: nombres[cod], ini, fin, variacion: Math.round((fin / ini - 1) * 1000) / 10 };
  })
  .sort((a, b) => a.variacion - b.variacion);
if (provincias.length !== 24) throw new Error("La natalidad no tiene las 24 jurisdicciones");

const salida = join(raiz, "video", "src", "datos");
mkdirSync(salida, { recursive: true });
writeFileSync(
  join(salida, "natalidad.json"),
  JSON.stringify(
    {
      pregunta,
      fuente,
      anioIni: res.anio_ini,
      anioPico: res.anio_pico,
      anioUlt: res.anio_ult,
      pico: res.pico,
      nUlt: res.n_ult,
      caida: res.caida,
      ocdeUlt: res.ocde_ult,
      ocdeCaida: res.ocde_caida,
      adoPico: res.ado_pico,
      adoAnioPico: res.ado_anio_pico,
      adoUlt: res.ado_ult,
      adoCaida: res.ado_caida,
      natalidadUnidad: "nacidos vivos cada 1.000 habitantes",
      natalidadFuente: "DEIS, Ministerio de Salud",
      serie,
      provincias,
    },
    null,
    2,
  ) + "\n",
);
writeFileSync(join(salida, "provincias.json"), JSON.stringify(geo));
const bajan = provincias.filter((p) => p.variacion < 0).length;
console.log(`natalidad.json: ${res.pico} en ${res.anio_pico} y ${res.n_ult} en ${res.anio_ult} (${res.caida}%)`);
console.log(`la natalidad bajó en ${bajan} de 24 jurisdicciones, más en ${provincias[0].nombre} (${provincias[0].variacion}%)`);
