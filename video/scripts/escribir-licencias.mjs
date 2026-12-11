// Escribe public/imagenes/LICENCIAS.md desde el registro de src/estilo/licencias.ts y frena si no coinciden:
// una imagen de public/imagenes/ sin registro, un registro sin su archivo o una licencia que no es libre.
// Uso, desde video/:  node scripts/escribir-licencias.mjs   (Node 23.6 o más, que lee .ts sin compilar)
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { IMAGENES } from "../src/estilo/licencias.ts";

const carpeta = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "imagenes");
mkdirSync(carpeta, { recursive: true });

const problemas = [];
const registradas = Object.entries(IMAGENES);
for (const [id, img] of registradas) {
  if (!existsSync(join(carpeta, img.archivo))) problemas.push(`${id}: no está public/imagenes/${img.archivo}`);
  if (!/^(Dominio público|CC0 1\.0|CC BY \d)/.test(img.licencia) || /NC|ND/.test(img.licencia))
    problemas.push(`${id}: la licencia "${img.licencia}" no es dominio público, CC0 ni CC BY`);
  if (!/^https:\/\//.test(img.origen)) problemas.push(`${id}: el origen no es una dirección https`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(img.bajado)) problemas.push(`${id}: la fecha de descarga no es AAAA-MM-DD`);
}
const archivos = new Set(registradas.map(([, img]) => img.archivo));
for (const f of readdirSync(carpeta)) {
  if (f === "LICENCIAS.md") continue;
  if (!archivos.has(f)) problemas.push(`public/imagenes/${f} no tiene registro en src/estilo/licencias.ts`);
}
if (problemas.length) {
  console.error(problemas.join("\n"));
  process.exit(1);
}

const celda = (s) => String(s).replace(/\|/g, "\\|");
const filas = registradas.map(([, i]) =>
  `| ${[i.archivo, i.que, i.origen, i.autor, i.fecha, i.licencia, i.bajado, i.cambios].map(celda).join(" | ")} |`,
);
const md = [
  "# Licencias de las imágenes",
  "",
  "Lo escribe `node scripts/escribir-licencias.mjs` desde `src/estilo/licencias.ts`: no se edita a mano.",
  "",
  ...(filas.length
    ? ["| Archivo | Qué es | Origen | Autor | Fecha | Licencia | Bajado | Cambios |", "|---|---|---|---|---|---|---|---|", ...filas]
    : ["Todavía ninguna imagen."]),
  "",
].join("\n");
writeFileSync(join(carpeta, "LICENCIAS.md"), md);
console.log(`public/imagenes/LICENCIAS.md: ${filas.length} imágenes`);
