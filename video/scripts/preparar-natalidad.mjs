// Copia los datos de natalidad del sitio armado al proyecto de video, para que ninguna cifra quede escrita a mano.
// Uso, desde video/:  node scripts/preparar-natalidad.mjs
// Lee: ../sitio/datos/fichas.js (resumen.nacimientos, el mismo que escribe los textos de la ficha
//      "¿Cuántos chicos nacen por año?"), ../sitio/datos/nacimientos.csv (la serie del país y de la OCDE),
//      ../sitio/datos/cruces_series.csv (natalidad por provincia, nacidos vivos cada 1.000 habitantes),
//      ../sitio/datos/cruces_provincias.csv (los nombres cortos de las provincias),
//      ../scripts/plantilla.html (pregunta y fuente de la ficha), ../sitio/datos/provincias.geojson (mapa) y
//      ../datos/crudo/deis_nacidos_<año>.csv (los nacidos vivos de la DEIS por edad de la madre, los mismos archivos de los
//      que 02_procesar.py saca la serie: el sitio no publica la tabla por edad, y por eso se controla contra la serie).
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

// Nacimientos por edad de la madre en el año del pico y en el último (pedido del autor del 12/12/2026: ver en qué edades
// bajó más). Grupos de la DEIS (IMEDAD): 1 menor de 15 y 2 de 15 a 19 van juntos, como en la serie del sitio, y 7 y 8
// (40 a 44 y 45 y más) también. El 9 es la edad sin especificar: queda aparte, fuera de los grupos.
const GRUPOS = [
  { nombre: "Menos de 20", voz: "menos de 20", codigos: ["1", "2"] },
  { nombre: "20 a 24", voz: "20 a 24", codigos: ["3"] },
  { nombre: "25 a 29", voz: "25 a 29", codigos: ["4"] },
  { nombre: "30 a 34", voz: "30 a 34", codigos: ["5"] },
  { nombre: "35 a 39", voz: "35 a 39", codigos: ["6"] },
  { nombre: "40 o más", voz: "40 o más", codigos: ["7", "8"] },
];
const porEdad = (anio) => {
  const crudo = readFileSync(join(raiz, "datos", "crudo", `deis_nacidos_${anio}.csv`));
  let txt;
  try {
    txt = new TextDecoder("utf-8", { fatal: true }).decode(crudo);
  } catch {
    txt = new TextDecoder("latin1").decode(crudo);
  }
  const [cab, ...filas] = txt.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const sep = cab.includes(";") ? ";" : ",";
  const campos = (l) => l.split(sep).map((v) => v.trim().replace(/^"|"$/g, "").trim());
  const c = campos(cab);
  const [iEdad, iCuenta] = [c.indexOf("IMEDAD"), c.indexOf("CUENTA")];
  if (iEdad < 0 || iCuenta < 0) throw new Error(`deis_nacidos_${anio}.csv no tiene IMEDAD o CUENTA`);
  const suma = {};
  for (const l of filas) {
    const f = campos(l);
    const codigo = f[iEdad][0];
    suma[codigo] = (suma[codigo] ?? 0) + Number(f[iCuenta]);
  }
  return suma;
};
const [edadIni, edadFin] = [porEdad(res.anio_pico), porEdad(res.anio_ult)];
const total = (s) => Object.values(s).reduce((a, b) => a + b, 0);
// Controles: los mismos totales y las mismas madres menores de 20 que la serie del sitio
if (total(edadIni) !== pico.nacimientos || total(edadFin) !== ult.nacimientos) {
  throw new Error("Los nacimientos por edad no suman lo mismo que la serie del sitio");
}
const grupo = (s, g) => g.codigos.reduce((a, k) => a + (s[k] ?? 0), 0);
if (grupo(edadIni, GRUPOS[0]) !== pico.madresMenores20 || grupo(edadFin, GRUPOS[0]) !== ult.madresMenores20) {
  throw new Error("Las madres menores de 20 no dan lo mismo que la serie del sitio");
}
const edades = GRUPOS.map((g) => {
  const ini = grupo(edadIni, g);
  const fin = grupo(edadFin, g);
  return { nombre: g.nombre, voz: g.voz, ini, fin, variacion: Math.round((fin / ini - 1) * 1000) / 10 };
});
const sinEdad = { ini: edadIni["9"] ?? 0, fin: edadFin["9"] ?? 0 };
if (edades.reduce((a, e) => a + e.ini, 0) + sinEdad.ini !== pico.nacimientos) throw new Error("Hay un código de edad que no está en los grupos");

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
      edades,
      sinEdad,
    },
    null,
    2,
  ) + "\n",
);
writeFileSync(join(salida, "provincias.json"), JSON.stringify(geo));
const bajan = provincias.filter((p) => p.variacion < 0).length;
console.log(`natalidad.json: ${res.pico} en ${res.anio_pico} y ${res.n_ult} en ${res.anio_ult} (${res.caida}%)`);
console.log(`por edad: ${edades.map((e) => `${e.nombre} ${e.variacion}%`).join(", ")}, sin especificar ${sinEdad.ini} y ${sinEdad.fin}`);
console.log(`la natalidad bajó en ${bajan} de 24 jurisdicciones, más en ${provincias[0].nombre} (${provincias[0].variacion}%)`);
