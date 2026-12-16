// Arma src/datos/mundo.json para el globo de los videos (19 de diciembre de 2026): los países a 1:50 millones de world-atlas
// 2.0.2 (Natural Earth, dominio público), la misma copia del sitio. Las Malvinas y las Georgias del Sur, que vienen aparte,
// van con la Argentina, como en Rutas comerciales. Coordenadas con dos decimales (1 km).
// Uso, desde video/:  node scripts/preparar-mundo.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const lib = new URL("../../scripts/lib/", import.meta.url);
const caja = {};
vm.runInNewContext(readFileSync(new URL("topojson-client-3.1.0.min.js", lib), "utf8"), caja);
const mundo = JSON.parse(readFileSync(new URL("world-atlas-2.0.2-countries-50m.json", lib), "utf8"));
const ARG = ["Argentina", "Falkland Is.", "S. Geo. and the Is."];
const r = (v) => Math.round(v * 100) / 100;
const limpio = (anillo) => anillo.map(([a, b]) => [r(a), r(b)]).filter((p, i, t) => !i || p[0] !== t[i - 1][0] || p[1] !== t[i - 1][1]);
const paises = new Map();
for (const f of caja.topojson.feature(mundo, mundo.objects.countries).features) {
  if (!f.geometry) continue;
  const id = ARG.includes(f.properties.name) ? "032" : String(f.id).padStart(3, "0");
  const poligonos = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
    .map((p) => p.map(limpio).filter((a) => a.length > 3))
    .filter((p) => p.length);
  paises.set(id, [...(paises.get(id) ?? []), ...poligonos]);
}
for (const id of ["032", "076", "156", "756", "840", "152", "356"]) if (!paises.get(id)?.length) throw new Error(`Falta el país ${id}`);
const salida = JSON.stringify([...paises].map(([id, coordinates]) => ({ type: "Feature", id, properties: {}, geometry: { type: "MultiPolygon", coordinates } })));
writeFileSync(new URL("../src/datos/mundo.json", import.meta.url), salida + "\n");
console.log(`${paises.size} países, ${Math.round(salida.length / 1024)} KB`);
