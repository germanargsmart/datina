// Baja lo que el video de pobreza usa de otros países: qué parte de la población vive con menos que la línea argentina,
// llevada a dólares por persona por día a paridad de poder adquisitivo de 2021 (PPA), en 16 países de América Latina.
// Fuente: Banco Mundial, Poverty and Inequality Platform (PIP), por país, año y línea. El sitio no tiene estos datos.
// La línea: con unos 15 dólares, la base del Banco Mundial da para la Argentina de 2024 el mismo porcentaje que publicó el
// INDEC. Lo controla guion-voz-pobreza.mjs. Las otras líneas (14, 16 y 17) son para comprobar que el puesto no cambia.
// Uso, desde video/:  node scripts/preparar-pobreza.mjs --bajar      (dentro de un entorno con proxy, con NODE_USE_ENV_PROXY=1)
// Escribe: datos-fuente/pobreza-region.csv
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAISES = {
  ARG: "Argentina", BOL: "Bolivia", BRA: "Brasil", CHL: "Chile", COL: "Colombia", CRI: "Costa Rica", DOM: "República Dominicana",
  ECU: "Ecuador", GTM: "Guatemala", HND: "Honduras", MEX: "México", PAN: "Panamá", PER: "Perú", PRY: "Paraguay", SLV: "El Salvador", URY: "Uruguay",
};
// año -> líneas
const PEDIDOS = { 2017: [15], 2024: [15], 2026: [14, 15, 16, 17] };
// "survey" es una encuesta de ese año. Lo demás lo calcula el Banco Mundial entre dos encuestas o desde la última
const TIPO = { survey: "encuesta", interpolation: "interpolacion", extrapolation: "extrapolacion" };

if (!process.argv.includes("--bajar")) {
  console.log("Para bajar los datos otra vez: node scripts/preparar-pobreza.mjs --bajar");
  process.exit(0);
}

// Cuatro países por consulta: de a uno son 96 pedidos y el servicio los pone en cola
const codigos = Object.keys(PAISES);
const grupos = [0, 4, 8, 12].map((k) => codigos.slice(k, k + 4));
const pedir = async ({ grupo, anio, linea }) => {
  const url = `https://api.worldbank.org/pip/v1/pip?${grupo.map((c) => `country=${c}`).join("&")}&year=${anio}&povline=${linea}&fill_gaps=true&format=json`;
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!r.ok) throw new Error(`respondió ${r.status}`);
      const datos = (await r.json()).filter((f) => f.welfare_type === "income");
      return grupo.map((codigo) => {
        const suyas = datos.filter((f) => f.country_code === codigo && f.reporting_year === anio);
        if (suyas.length !== 1) throw new Error(`${codigo}: ${suyas.length} filas de ingreso, se esperaba una`);
        const f = suyas[0];
        if (!TIPO[f.estimation_type]) throw new Error(`${codigo}: tipo de dato desconocido, ${f.estimation_type}`);
        return [codigo, PAISES[codigo], anio, linea, (f.headcount * 100).toFixed(4), TIPO[f.estimation_type], f.reporting_level === "urban" ? "urbano" : "total"];
      });
    } catch (e) {
      if (intento === 2) throw new Error(`${grupo.join(", ")}, ${anio}, línea ${linea}: ${e.message}`);
    }
  }
};

const cola = Object.entries(PEDIDOS).flatMap(([anio, ls]) => ls.flatMap((linea) => grupos.map((grupo) => ({ grupo, anio: Number(anio), linea }))));
const partes = new Array(cola.length);
let i = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (i < cola.length) {
    const k = i++;
    partes[k] = await pedir(cola[k]);
  }
}));
const filas = partes.flat();
writeFileSync(join(video, "datos-fuente", "pobreza-region.csv"), [["codigo", "pais", "anio", "linea_ppa2021", "pobreza_pct", "tipo", "cobertura"], ...filas].map((f) => f.join(",")).join("\n") + "\n");
console.log(`${filas.length} filas en datos-fuente/pobreza-region.csv`);
