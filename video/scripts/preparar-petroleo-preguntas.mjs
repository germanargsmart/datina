// Copia del sitio armado lo que suma la versión del video del petróleo que contesta su pregunta (comentario sobre el
// video, 14 de diciembre de 2026: "no responde la pregunta que plantea: ¿es la Argentina un país petrolero?"). El sitio
// no define "país petrolero": el video lo parte en tres preguntas con dato. Esta suma dos: si vende más combustibles de
// los que compra (la balanza energética en dólares) y si el petróleo es lo que más exporta (los complejos exportadores).
// Lo de la producción y lo exportado por país sigue en src/datos/petroleo.json y src/datos/petroleo-viaje.json.
// Uso, desde video/:  node scripts/preparar-petroleo-preguntas.mjs
// Lee: ../sitio/datos/balanza_energetica.csv (exportaciones de combustibles y energía e importaciones de combustibles y
//      lubricantes, en millones de dólares), ../sitio/datos/exportaciones_complejos.csv (exportaciones por complejo,
//      en % del total), ../sitio/datos/fichas.js (resumen.externo.complejos_periodo) y ../scripts/plantilla.html (las
//      fuentes de las dos fichas)
// Escribe: src/datos/petroleo-preguntas.json
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");

// CSV con comillas (algunos nombres de complejo llevan coma)
const csv = (texto) => {
  const filas = [];
  let fila = [];
  let campo = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") {
      fila.push(campo);
      campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = "";
    } else campo += c;
  }
  if (campo || fila.length) {
    fila.push(campo);
    filas.push(fila);
  }
  const [cab, ...resto] = filas;
  return resto.filter((f) => f.length === cab.length).map((f) => Object.fromEntries(f.map((v, i) => [cab[i], v])));
};

const plantilla = leer("scripts/plantilla.html");
const fuenteDe = (id) => {
  const ficha = plantilla.slice(plantilla.indexOf(`id="${id}"`));
  const m = ficha.match(/<div class="pie"><span>Fuente: ([^<]+)<\/span>/);
  if (!m) throw new Error(`No encontré la fuente de ${id} en la plantilla`);
  return m[1];
};

// 1. La balanza de combustibles, cada año
const balanza = csv(leer("sitio/datos/balanza_energetica.csv")).map((f) => ({
  anio: Number(f.anio),
  expo: Number(f.exportaciones),
  impo: Number(f.importaciones),
  saldo: Number(f.saldo),
}));
if (!balanza.length || balanza.some((b) => !Number.isFinite(b.saldo))) throw new Error("La balanza energética no se leyó bien");

// 2. Los complejos del segundo nivel (la soja, el petróleo, el maíz...), de mayor a menor
const fichas = leer("sitio/datos/fichas.js");
const externo = JSON.parse(fichas.slice(fichas.indexOf("{"), fichas.lastIndexOf("}") + 1)).resumen.externo;
if (!externo?.complejos_periodo) throw new Error("No encontré resumen.externo.complejos_periodo en fichas.js");
const complejos = csv(leer("sitio/datos/exportaciones_complejos.csv"))
  .filter((f) => f.nivel === "2")
  .map((f) => ({ nombre: f.complejo, grupo: f.grupo, musd: Number(f.millones_usd), pct: Number(f.pct) }))
  .sort((a, b) => b.pct - a.pct);
if (complejos.length < 3) throw new Error("Los complejos exportadores no se leyeron bien");

const salida = {
  balanza: {
    fuente: fuenteDe("f-balanza-energetica"),
    fuenteCorta: "INDEC",
    unidad: "millones de dólares de cada año",
    queCuenta: "exportaciones de combustibles y energía e importaciones de combustibles y lubricantes",
    serie: balanza,
  },
  complejos: {
    fuente: fuenteDe("f-complejos"),
    fuenteCorta: "INDEC",
    periodo: externo.complejos_periodo,
    unidad: "% de las exportaciones de bienes",
    queCuenta: "cada complejo reúne los productos de una misma cadena, de la materia prima a las manufacturas",
    lista: complejos.slice(0, 6),
  },
};

writeFileSync(join(raiz, "video", "src", "datos", "petroleo-preguntas.json"), JSON.stringify(salida, null, 2) + "\n");
const ult = balanza.at(-1);
console.log(`Balanza ${balanza[0].anio} a ${ult.anio}: saldo de ${ult.anio}, ${Math.round(ult.saldo)} millones de dólares`);
console.log(`Complejos, ${externo.complejos_periodo}: ${complejos.slice(0, 3).map((c) => `${c.nombre} ${c.pct.toFixed(1)}%`).join(", ")}`);
