// El mapa de América Latina de PobrezaCanasta: saca los países de scripts/lib/world-atlas (Natural Earth 1:50 millones, dominio
// público, el mismo de Rutas comerciales) y los deja en src/datos/latinoamerica.json. Las Malvinas y las Georgias del
// Sur van con la Argentina, como en el sitio. Se corre una sola vez, desde video/:  node scripts/mapa-latinoamerica.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(video, "..", "scripts", "lib");
const topojson = createRequire(import.meta.url)(join(lib, "topojson-client-3.1.0.min.js"));
const mundo = JSON.parse(readFileSync(join(lib, "world-atlas-2.0.2-countries-50m.json"), "utf8"));
const ISO = { "032": "ARG", "238": "ARG", "239": "ARG", "068": "BOL", "076": "BRA", "152": "CHL", "170": "COL", "188": "CRI", "192": "CUB", "214": "DOM", "218": "ECU", "222": "SLV", "250": "GUF", "320": "GTM", "328": "GUY", "332": "HTI", "340": "HND", "484": "MEX", "558": "NIC", "591": "PAN", "600": "PRY", "604": "PER", "740": "SUR", "084": "BLZ", "858": "URY", "862": "VEN" };
const anillos = {};
for (const g of mundo.objects.countries.geometries) {
  const c = ISO[g.id];
  if (!c) continue;
  const geo = topojson.feature(mundo, g).geometry;
  const pol = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;
  for (const p of pol) {
    const [x, y] = p[0][0];
    if (c === "GUF" && !(x > -56 && x < -51 && y > 1 && y < 7)) continue; // de Francia, solo la Guayana
    if (x < -118.5 || x > -26 || (c === "CHL" && x < -78) || (c === "ECU" && x < -85) || (c === "BRA" && x > -33)) continue; // las islas lejanas del Pacífico y del Atlántico
    (anillos[c] ??= []).push(p.map((a) => a.map(([lon, lat]) => [+lon.toFixed(2), +lat.toFixed(2)])));
  }
}
const faltan = [...new Set(Object.values(ISO))].filter((c) => !anillos[c]);
if (faltan.length) throw new Error(`Faltan en el mapa: ${faltan}`);
const sale = { type: "FeatureCollection", features: Object.entries(anillos).map(([codigo, coordinates]) => ({ type: "Feature", properties: { codigo }, geometry: { type: "MultiPolygon", coordinates } })) };
writeFileSync(join(video, "src", "datos", "latinoamerica.json"), JSON.stringify(sale) + "\n");
console.log(sale.features.length, "países");
