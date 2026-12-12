// Prepara los datos de la Antártida para los videos (bocetos de los tratamientos geográficos, pedido del autor del
// 12/12/2026): las bases argentinas con su lugar y el sector que reclama la Argentina, tal como los publica el sitio.
// Uso, desde video/:  node scripts/preparar-antartida.mjs   (después de armar el sitio)
// Lee:     ../sitio/datos/antartida_bases.csv, antartida_bases.metadata.json y antartida_reclamos.csv
// Escribe: src/datos/antartida.json
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const datos = join(raiz, "sitio", "datos");

// CSV con comillas (los lugares llevan comas)
const tabla = (archivo) => {
  const [cab, ...filas] = readFileSync(join(datos, archivo), "utf8").trim().split(/\r?\n/).map((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).slice(0, -1).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')));
  return filas.map((f) => Object.fromEntries(cab.map((c, i) => [c, f[i]])));
};

const bases = tabla("antartida_bases.csv").map((b) => ({ base: b.base, condicion: b.condicion, estado: b.estado, lat: Number(b.lat), lon: Number(b.lon) }));
if (bases.some((b) => !Number.isFinite(b.lat) || !Number.isFinite(b.lon) || b.lat > -55)) throw new Error("Una base no tiene su lugar en la Antártida");
const reclamo = tabla("antartida_reclamos.csv").find((r) => r.pais === "Argentina");
if (!reclamo) throw new Error("No está el sector argentino en antartida_reclamos.csv");
const meta = JSON.parse(readFileSync(join(datos, "antartida_bases.metadata.json"), "utf8"));

writeFileSync(
  join(raiz, "video", "src", "datos", "antartida.json"),
  JSON.stringify({ fuenteBases: meta.fuente, sector: { desde: Number(reclamo.desde), hasta: Number(reclamo.hasta) }, bases }, null, 2) + "\n",
);
console.log(`antartida.json: ${bases.length} bases (${bases.filter((b) => b.condicion === "permanente").length} permanentes), sector de ${reclamo.desde} a ${reclamo.hasta}`);
