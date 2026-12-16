// La cobertura de salud de la Ciudad y de Chaco, contada en positivo (lo pidió el autor el 27 de diciembre de 2026: "debería decir los que
// tienen cobertura"), y el contorno de los dos lugares. Uso, desde video/: node scripts/preparar-cobertura.mjs
// Lee:     ../sitio/datos/cobertura_tipo_provincias.csv, provincias.geojson y mesas/geo/sige/02.topo.json
// Escribe: src/datos/cobertura-salud.json
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const topojson = createRequire(import.meta.url)("../../scripts/lib/topojson-client-3.1.0.min.js");
const lee = (f) => readFileSync(`../sitio/datos/${f}`, "utf8").replace(/^\uFEFF/, "");
const [cab, ...filas] = lee("cobertura_tipo_provincias.csv").trim().split(/\r?\n/).map((l) => l.split(","));
const de = (codigo) => {
  const r = Object.fromEntries(cab.map((c, i) => [c, filas.find((f) => f[0] === codigo)[i]])), con = Number(r.obra_social_prepaga) + Number(r.plan_estatal);
  if (!(Math.abs(con + Number(r.sin_cobertura) - 100) < 0.05)) throw new Error(`No suma 100: ${codigo}`);
  return Number(con.toFixed(2));
};
// La Ciudad de provincias.geojson tiene 12 puntos: su contorno sale de unir los circuitos del mapa de Elecciones por mesa
const topo = JSON.parse(lee("mesas/geo/sige/02.topo.json")), circuitos = topo.objects.circuitos.geometries;
const mayor = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((p) => p[0]).sort((a, b) => b.length - a.length)[0].map((p) => p.map((v) => Number(v.toFixed(4))));
const chaco = JSON.parse(lee("provincias.geojson")).features.find((f) => f.properties.codigo_indec === "22").geometry;
const sale = { fuente: "INDEC, Censo 2022", con: { caba: de("02"), cordoba: de("14"), chaco: de("22") }, contorno: { caba: mayor(topojson.merge(topo, circuitos)), chaco: mayor(chaco) } };
writeFileSync("src/datos/cobertura-salud.json", JSON.stringify(sale) + "\n");
console.log(sale.con, sale.contorno.caba.length, sale.contorno.chaco.length);
