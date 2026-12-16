// Copia del sitio armado lo que suma la versión nueva del video del petróleo (pedido del autor del 13 de diciembre de
// 2026: "donde se exporta o consume eso con un barco y el principal consumidor de petróleo argentino"): quién compra
// el petróleo crudo que se exporta, el recorrido del barco y el mapa de América. Lo de la producción sigue en
// src/datos/petroleo.json (preparar-petroleo.mjs), que esta versión lee igual que la primera.
// Uso, desde video/:  node scripts/preparar-petroleo-viaje.mjs
// Lee: ../sitio/datos/rutas_exportaciones.csv (lo exportado por subrubro y país, de la API del INDEC: el petróleo crudo
//      es el subrubro 401), ../datos/manual/rutas_mar.json (el recorrido por mar que calculó la herramienta Rutas
//      comerciales, estimado: la salida es de la prensa) y ../scripts/lib/world-atlas-2.0.2-countries-50m.json (el
//      mapa del mundo del sitio, con topojson-client)
// Escribe: src/datos/petroleo-viaje.json
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(raiz, ruta), "utf8");

// CSV con comillas (algunos nombres de país llevan coma)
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

// 1. El petróleo crudo exportado, cada año y por país
const CRUDO = "401";
const filas = csv(leer("sitio/datos/rutas_exportaciones.csv")).filter((f) => f.subrubro_cod === CRUDO);
if (!filas.length || filas.some((f) => f.subrubro !== "Petróleo crudo")) throw new Error("El subrubro 401 ya no es el petróleo crudo");
const porAnio = new Map();
for (const f of filas) {
  const a = Number(f.anio);
  if (!porAnio.has(a)) porAnio.set(a, new Map());
  const paises = porAnio.get(a);
  const previo = paises.get(f.pais_cod) ?? { codigo: f.pais_cod, nombre: f.pais, musd: 0, toneladas: 0, salida: f.salida, modo: f.modo };
  previo.musd += Number(f.millones_usd);
  previo.toneladas += Number(f.toneladas || 0);
  paises.set(f.pais_cod, previo);
}
const anios = [...porAnio.keys()].sort((a, b) => a - b);
const serie = anios.map((anio) => {
  const paises = [...porAnio.get(anio).values()].sort((a, b) => b.musd - a.musd);
  return { anio, musd: paises.reduce((s, p) => s + p.musd, 0), toneladas: paises.reduce((s, p) => s + p.toneladas, 0), paises };
});
const ultimo = serie.at(-1);
// Un país sin informar (confidencial) no puede quedar entre los dos primeros: no se podría decir quién compra
if (ultimo.paises.slice(0, 2).some((p) => p.codigo === "XR")) throw new Error("Entre los primeros compradores hay un país sin informar");

// 2. El recorrido del barco: de la salida del crudo al puerto que la herramienta Rutas comerciales usa para el primer
//    comprador. Estimado (la salida es de la prensa y el camino lo calculó searoute): el video lo dice en pantalla.
const mar = JSON.parse(leer("datos/manual/rutas_mar.json"));
const primero = ultimo.paises[0];
const clave = `${primero.salida}|${primero.codigo}`;
const ruta = mar.rutas[clave];
if (!ruta?.linea?.length || primero.modo !== "mar") throw new Error(`No hay recorrido por mar para ${clave}`);
const destino = mar.destinos[primero.codigo];

// 3. El mapa de América, del mismo archivo que el sitio, con las Malvinas y las Georgias del Sur como la Argentina
//    (scripts/rutas.js hace lo mismo). Coordenadas a 0,1 grado: en el cuadro vertical son menos de 2 píxeles.
const topojson = createRequire(import.meta.url)(join(raiz, "scripts", "lib", "topojson-client-3.1.0.min.js"));
const mundo = JSON.parse(leer("scripts/lib/world-atlas-2.0.2-countries-50m.json"));
const paises = topojson.feature(mundo, mundo.objects.countries).features;
const ARG = ["Argentina", "Falkland Is.", "S. Geo. and the Is."];
const redondear = (anillo) => {
  const out = [];
  for (const [x, y] of anillo) {
    const p = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    const u = out.at(-1);
    if (!u || u[0] !== p[0] || u[1] !== p[1]) out.push(p);
  }
  return out.length >= 4 ? out : null;
};
const enAmerica = (anillo) => anillo.some(([x, y]) => x > -170 && x < -25 && y > -60 && y < 75);
const america = [];
for (const f of paises) {
  const g = f.geometry;
  if (!g) continue;
  const polis = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const dentro = polis
    .filter((p) => enAmerica(p[0]))
    .map((p) => p.map(redondear).filter(Boolean))
    .filter((p) => p.length);
  if (!dentro.length) continue;
  const nombre = f.properties.name;
  america.push({ nombre, argentina: ARG.includes(nombre), geometria: { type: "MultiPolygon", coordinates: dentro } });
}
const NOMBRES_MAPA = { US: "United States of America", CL: "Chile" };
for (const [cod, n] of Object.entries(NOMBRES_MAPA)) if (!america.some((p) => p.nombre === n)) throw new Error(`Falta ${n} (${cod}) en el mapa`);

const r1 = (v) => Math.round(v * 10) / 10;
writeFileSync(
  join(raiz, "video", "src", "datos", "petroleo-viaje.json"),
  JSON.stringify(
    {
      fuente: "INDEC, exportaciones por producto y país de destino",
      unidad: "millones de dólares de cada año",
      serie: serie.map((s) => ({
        anio: s.anio,
        musd: r1(s.musd),
        toneladas: Math.round(s.toneladas),
        paises: s.paises.slice(0, 5).map((p) => ({ codigo: p.codigo, nombre: p.nombre, musd: r1(p.musd), pct: r1((p.musd / s.musd) * 100) })),
      })),
      barco: {
        salida: primero.salida,
        destino: primero.codigo,
        puerto: destino.puerto,
        km: ruta.km,
        linea: ruta.linea,
        estimado: true,
      },
      mapa: { paises: america, nombres: NOMBRES_MAPA },
    },
    null,
    0,
  ) + "\n",
);
console.log(`petróleo crudo exportado: ${serie.map((s) => `${s.anio} ${Math.round(s.musd)}`).join(", ")} millones de dólares`);
console.log(`${ultimo.anio}: ${ultimo.paises.slice(0, 3).map((p) => `${p.nombre} ${Math.round(p.musd)} (${r1((p.musd / ultimo.musd) * 100)}%)`).join(", ")}`);
console.log(`barco: ${clave} → ${destino.puerto}, ${ruta.km} km, ${ruta.linea.length} puntos. Mapa: ${america.length} países de América`);
