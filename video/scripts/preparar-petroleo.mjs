// Copia los datos de petróleo del sitio armado al proyecto de video, para que ninguna cifra quede escrita a mano
// (pedido del autor del 13 de diciembre de 2026: "videos de otros datos: petróleo, discapacidad").
// Uso, desde video/:  node scripts/preparar-petroleo.mjs
// Lee: ../sitio/datos/fichas.js (resumen.petroleo, el mismo que escribe los textos de la página Petróleo y gas),
//      ../sitio/datos/hidrocarburos_provincias.csv (lo que produjo cada provincia en los últimos doce meses y en los
//      mismos meses diez años antes), ../sitio/datos/hidrocarburos_mensual.csv (la serie del país),
//      ../sitio/datos/hidrocarburos_anual.csv (cada año, con el shale aparte), ../sitio/datos/mundo_hidrocarburos.csv
//      (el puesto en el mundo, según la EIA) y ../scripts/plantilla.html (las fuentes de las fichas)
// Escribe: src/datos/petroleo.json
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
const r1 = (v) => Math.round(v * 10) / 10;

const fichas = leer("sitio/datos/fichas.js");
const res = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1)).resumen.petroleo;
if (!res?.v_desde) throw new Error("No encontré resumen.petroleo en fichas.js");

const plantilla = leer("scripts/plantilla.html");
const ficha = plantilla.slice(plantilla.indexOf('id="f-hidro-provincias"'));
const fuente = ficha.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/)[1];
const fichaMundo = plantilla.slice(plantilla.indexOf('id="f-mundo-petroleo"'));
const fuenteMundo = fichaMundo.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/)[1];

// Por provincia: el promedio de los últimos doce meses y de los mismos meses diez años antes. "mar" son los
// yacimientos del mar de jurisdicción nacional: no tienen lugar en el mapa, pero cuentan en el total del país.
const filas = tabla("sitio/datos/hidrocarburos_provincias.csv").map((f) => ({
  codigo: f.codigo_indec,
  nombre: f.territorio,
  kbd: Number(f.pet_kbd),
  antes: Number(f.pet_kbd_antes),
  vacaMuerta: Number(f.pet_vm),
  pctPais: Number(f.pct_pet_pais),
}));
const mar = filas.find((f) => f.codigo === "mar");
const provincias = filas.filter((f) => f.codigo !== "mar" && f.kbd > 0).sort((a, b) => b.kbd - a.kbd);
const totalPais = filas.reduce((a, f) => a + f.kbd, 0);
// Controles: la tabla tiene que dar lo mismo que el resumen del sitio
const [primera, segunda] = provincias;
if (
  !mar ||
  provincias.length !== res.n_prov ||
  primera.nombre !== res.top ||
  r1(primera.pctPais) !== res.top_pct ||
  Math.round(primera.kbd) !== res.top_kbd ||
  Math.round(primera.antes) !== res.top_antes ||
  segunda.nombre !== res.segundo ||
  Math.round(segunda.kbd) !== res.segundo_kbd ||
  Math.round(segunda.antes) !== res.segundo_antes ||
  r1((filas.reduce((a, f) => a + f.vacaMuerta, 0) / totalPais) * 100) !== res.vm_pct
) {
  throw new Error("La tabla por provincia no coincide con el resumen del sitio");
}

// La serie del país, mes a mes: el último mes y si es el más alto de la serie
const serie = tabla("sitio/datos/hidrocarburos_mensual.csv").map((f) => ({ periodo: f.periodo, total: Number(f.pet_total), shale: Number(f.pet_shale) }));
const ultimo = serie.at(-1);
const maximo = serie.reduce((a, s) => (s.total > a.total ? s : a));
if (Math.round(ultimo.total) !== res.kbd || Number(serie[0].periodo.slice(0, 4)) !== res.anio_ini) {
  throw new Error("La serie mensual no coincide con el resumen del sitio");
}

// El mundo: el puesto y la parte del petróleo del mundo que estima la EIA (el resumen del sitio y su tabla tienen que
// coincidir), y Neuquén como si fuera un país (con el dato de la Secretaría de Energía, como en la ficha)
const mundo = res.mundo;
const arg = tabla("sitio/datos/mundo_hidrocarburos.csv").find((f) => f.variable === "crudo_kbd" && f.iso3 === "ARG");
if (!mundo?.crudo_kbd || !mundo.neuquen || !arg || Number(arg.puesto) !== mundo.crudo_kbd.puesto || Number(arg.anio) !== mundo.crudo_kbd.anio) {
  throw new Error("El puesto en el mundo no coincide con el resumen del sitio");
}

// Los últimos seis años completos, cada uno con el shale aparte. El shale es Vaca Muerta: en los últimos doce meses,
// lo de Vaca Muerta por provincia tiene que dar lo mismo que el shale del país (a menos de 1%), o no se puede decir.
const ANIOS = 6;
const anual = tabla("sitio/datos/hidrocarburos_anual.csv").map((f) => ({
  anio: Number(f.anio),
  shale: Number(f.pet_shale),
  total: Number(f.pet_total),
}));
const completos = anual.filter((a) => serie.filter((s) => s.periodo.startsWith(`${a.anio}-`)).length === 12);
const evolucion = completos.slice(-(ANIOS + 1));
if (evolucion.length !== ANIOS + 1 || evolucion.at(-1).anio - evolucion[0].anio !== ANIOS) throw new Error("No hay seis años completos seguidos");
const shale12 = serie.slice(-12).reduce((a, s) => a + s.shale, 0) / 12;
const vacaMuerta = filas.reduce((a, f) => a + f.vacaMuerta, 0);
if (Math.abs(vacaMuerta - shale12) / shale12 > 0.01) throw new Error(`Vaca Muerta (${vacaMuerta}) ya no es el shale del país (${shale12})`);

const salida = join(raiz, "video", "src", "datos");
mkdirSync(salida, { recursive: true });
writeFileSync(
  join(salida, "petroleo.json"),
  JSON.stringify(
    {
      fuente,
      fuenteCorta: "Secretaría de Energía",
      unidad: "miles de barriles por día",
      mes: res.mes, // "agosto de 2026"
      kbd: ultimo.total,
      record: maximo.periodo === ultimo.periodo,
      anioIni: res.anio_ini,
      desde: res.v_desde, // los últimos doce meses: "septiembre de 2025" a "agosto de 2026"
      hasta: res.v_hasta,
      desdeAntes: res.v10_desde, // los mismos meses diez años antes
      hastaAntes: res.v10_hasta,
      totalPais,
      mar: { kbd: mar.kbd, antes: mar.antes },
      provincias,
      mundo: {
        fuente: fuenteMundo,
        anio: mundo.crudo_kbd.anio,
        puesto: mundo.crudo_kbd.puesto,
        paises: mundo.crudo_kbd.n,
        pct: mundo.crudo_kbd.pct, // la parte del petróleo del mundo, en %
        neuquen: mundo.neuquen, // { anio, kbd, puesto, arriba, abajo }
      },
      // cada año: el shale (Vaca Muerta) y el resto (convencional y tight)
      evolucion: evolucion.map((a) => ({ anio: a.anio, vacaMuerta: a.shale, resto: a.total - a.shale, total: a.total })),
    },
    null,
    2,
  ) + "\n",
);
console.log(`petroleo.json: ${res.mes}, ${Math.round(ultimo.total)} mil barriles por día${maximo.periodo === ultimo.periodo ? ", el más alto de la serie" : ""}`);
console.log(`mundo: puesto ${mundo.crudo_kbd.puesto} en ${mundo.crudo_kbd.anio}, ${r1(mundo.crudo_kbd.pct)}%. Neuquén sería el ${mundo.neuquen.puesto}`);
console.log(`cada año: ${evolucion.map((a) => `${a.anio} ${Math.round(a.total)} (shale ${Math.round(a.shale)})`).join(", ")}`);
console.log(`${provincias.length} provincias: ${provincias.map((p) => `${p.nombre} ${Math.round(p.antes)} → ${Math.round(p.kbd)}`).join(", ")}`);
