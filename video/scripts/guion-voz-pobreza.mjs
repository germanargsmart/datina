// Escribe el texto de la voz del video "¿Cuánta pobreza habría en otros países con la canasta argentina?", frase por frase.
// El enfoque lo eligió el autor el 27 de diciembre de 2026, con datos de 2026 ("más que 2024, te diría 2026"): en vez de
// traer una línea de afuera, se lleva la argentina a otros 15 países, a paridad de poder adquisitivo. La investigación, con
// los otros enfoques y lo que no se puede decir: guiones/pobreza-investigacion.md.
// De 2026, lo único medido es el dato del INDEC, y es el que se dice para la Argentina. Los demás son estimaciones del Banco
// Mundial, así que la voz los redondea y lo aclara.
// Ninguna cifra a mano: si el dato cambia, se corre otra vez. Si lo que dice una frase deja de ser cierto, el programa frena.
// Uso, desde video/:  node scripts/guion-voz-pobreza.mjs             (con el sitio armado en la carpeta de arriba)
//                     DATINA_RAIZ=/otra/copia node scripts/guion-voz-pobreza.mjs
// Lee: sitio/datos/pobreza_serie.csv, sitio/datos/canasta_mensual.csv y datos-fuente/pobreza-region.csv (preparar-pobreza.mjs)
// Escribe: src/datos/pobreza-voz.json (las frases, que lee voz-elevenlabs.mjs) y guiones/pobreza-voz.md
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { problemasDeVariedad } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = process.env.DATINA_RAIZ || join(video, "..");
const tabla = (ruta) => {
  const [cab, ...filas] = readFileSync(ruta, "utf8").trim().split(/\r?\n/).map((l) => l.split(","));
  return filas.map((c) => Object.fromEntries(cab.map((k, i) => [k, c[i]])));
};
const frenar = (si, que) => {
  if (si) throw new Error(que);
};

// Las mismas reglas que el sitio: mitad hacia arriba, un decimal y sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10 + 1e-9) / 10).replace(/,0$/, "");
const pesos = (v) => `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(v / 1e4) * 1e4)} pesos`;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const ORDINAL = [null, "primero", "segundo", "tercero", "cuarto", "quinto", "sexto", "séptimo", "octavo"];
const SEMESTRE = { 1: "primer", 2: "segundo" };

// ---- La Argentina: el INDEC -------------------------------------------------------------------------------------------
const serie = tabla(join(raiz, "sitio/datos/pobreza_serie.csv"));
const indec = (periodo) => {
  const f = serie.find((x) => x.periodo === periodo);
  frenar(!f, `La serie de pobreza del sitio no tiene ${periodo}`);
  return Number(f.pobreza_personas);
};
const ult = serie.at(-1);
const hoy = Number(ult.pobreza_personas);
const canasta = tabla(join(raiz, "sitio/datos/canasta_mensual.csv")).at(-1);
const mesCanasta = MESES[Number(canasta.periodo.slice(5)) - 1];

// ---- Los demás: el Banco Mundial, con la línea argentina ----------------------------------------------------------------
const LINEA = 15, OTRAS = [14, 16, 17], ANTES = 2017, CONTROL = 2024;
const region = tabla(join(video, "datos-fuente/pobreza-region.csv"));
const ANIO = Number(ult.anio);
frenar(!region.some((r) => Number(r.anio) === ANIO), `El INDEC ya publicó ${ANIO} y los datos de la región no lo tienen: sumarlo en preparar-pobreza.mjs`);
const nombres = new Map(region.map((r) => [r.codigo, r.pais]));
const total = nombres.size;
const valor = (codigo, anio, linea = LINEA) => {
  const f = region.find((r) => r.codigo === codigo && Number(r.anio) === anio && Number(r.linea_ppa2021) === linea);
  frenar(!f, `Falta ${codigo}, ${anio}, línea ${linea}, en pobreza-region.csv`);
  return Number(f.pobreza_pct);
};
const otros = [...nombres.keys()].filter((c) => c !== "ARG");
const puesto = (argentina, anio, linea) => 1 + otros.filter((c) => valor(c, anio, linea) < argentina).length;

// La línea tiene que dar, para la Argentina, lo mismo que el INDEC en el último año con encuesta en las dos fuentes
frenar(Math.abs(valor("ARG", CONTROL) - indec(`2S${CONTROL}`)) > 1, `Con ${LINEA} dólares, el Banco Mundial da ${valor("ARG", CONTROL)}% en ${CONTROL} y el INDEC ${indec(`2S${CONTROL}`)}%: la línea ya no equivale`);
// El puesto tiene que ser el mismo con el dato del INDEC, con la estimación del Banco Mundial y con las otras líneas
const lugar = puesto(hoy, ANIO);
const puestos = [puesto(valor("ARG", ANIO), ANIO), ...OTRAS.map((l) => puesto(valor("ARG", ANIO, l), ANIO, l))];
frenar(puestos.some((p) => p !== lugar), `El puesto de la Argentina cambia según la línea o la fuente (${[lugar, ...puestos].join(", ")}): no se puede decir`);
const lugarAntes = puesto(valor("ARG", ANTES), ANTES);
frenar(puesto(indec(`2S${ANTES}`), ANTES) !== lugarAntes, `El puesto de ${ANTES} cambia con el dato del INDEC`);
frenar(!(lugar > lugarAntes && lugar <= total / 2), "La Argentina ya no perdió puestos, o ya no está en la mitad con menos pobreza: reescribir");
// Quiénes la pasaron
const pasaron = otros.filter((c) => valor(c, ANTES) > valor("ARG", ANTES) && valor(c, ANIO) < hoy).sort((a, b) => valor(a, ANIO) - valor(b, ANIO));
frenar(pasaron.length !== lugar - lugarAntes || pasaron.length !== 2, `La pasaron ${pasaron.length} países: reescribir esa frase`);
// "la mayoría mejoró, y la Argentina no": se cuentan solo las bajas de más de 2 puntos, para no apoyarse en décimas estimadas
const mejoraron = otros.filter((c) => valor(c, ANTES) - valor(c, ANIO) > 2);
frenar(mejoraron.length <= total / 2, `Solo ${mejoraron.length} países bajaron más de 2 puntos: ya no es la mayoría`);
frenar(hoy <= indec(`2S${ANTES}`) || valor("ARG", ANIO) <= valor("ARG", ANTES), "La pobreza argentina ya no es más alta que entonces: reescribir");
// Los dos ejemplos de arriba (los que nombra la voz) y los dos de abajo, que se dicen juntos
const ALTO = ["PER", "BRA"], BAJO = ["CHL", "URY"];
frenar(ALTO.some((c) => valor(c, ANIO) <= hoy + 5), "Perú o Brasil ya no están claramente por encima");
const decena = Math.round(valor(BAJO[0], ANIO) / 5) * 5;
frenar(BAJO.some((c) => Math.abs(valor(c, ANIO) - decena) > 1), `Chile y Uruguay ya no están cerca de ${decena}%: reescribir`);

// Segunda versión: el guion que escribió el autor el 27 de diciembre de 2026, con sus bloques, y acortado ese día a unos 55
// segundos con su acuerdo: lo que incluye la canasta y cuánto cuesta pasaron a la pantalla. Se cambió lo que los datos no
// sostienen: "la población urbana" (el INDEC mide 31 aglomerados), "nuestro piso de ingresos" (el dato es de pobreza) y
// "años estancados" (subió, bajó y volvió a subir). "Estimamos" va en la voz porque el 2026 de los demás no está medido.
// Las frases son del autor: el tope de 14 palabras y la variedad de palabras acá avisan y no frenan.
const frases = [
  { bloque: "Hook", id: "pregunta", texto: "¿Cuánta pobreza habría en otros países de la región si se midieran con la canasta argentina?", pausa: 300 },
  { bloque: "La vara argentina en la región", id: "aca", texto: `En las ciudades argentinas que mide el INDEC, el ${n1(hoy)}% de la población no cubrió la canasta básica total en el ${SEMESTRE[ult.semestre]} semestre de ${ANIO}.`, pausa: 400 },
  { bloque: "La vara argentina en la región", id: "linea", texto: `Como cada país mide distinto, ajustamos la nuestra por precios locales: unos ${LINEA} dólares por día por persona.`, pausa: 400 },
  // en una sola: la voz las lee pegadas y el video corta donde hay silencio
  { bloque: "La vara argentina en la región", id: "paises", texto: `Con esa misma vara, estimamos que Perú tendría ${Math.round(valor("PER", ANIO))}% de pobreza. Brasil, ${Math.round(valor("BRA", ANIO))}%. Y Chile y Uruguay, cerca del ${decena}%.`, pausa: 600 },
  { bloque: "Rehook", id: "giro", texto: `Ahora, lo más fuerte no es la foto de hoy: es lo que pasó desde ${ANTES}.`, pausa: 500 },
  { bloque: "La región avanzó, la Argentina no", id: "antes", texto: `Ese año, de ${total} países, éramos el ${ORDINAL[lugarAntes]} con menos pobreza.`, pausa: 300 },
  { bloque: "La región avanzó, la Argentina no", id: "puesto", texto: `Hoy caímos al ${ORDINAL[lugar]} lugar, superados por ${pasaron.map((c) => nombres.get(c)).join(" y ")}.`, pausa: 400 },
  { bloque: "La región avanzó, la Argentina no", id: "mejoraron", texto: `En este tiempo, ${mejoraron.length} de los otros ${otros.length} países lograron bajarla más de dos puntos... y la Argentina no.`, pausa: 700 },
  { bloque: "Cierre", id: "comentarios", texto: "¿Por qué creés que la región logró bajar la pobreza y nosotros no?", pausa: 200 },
  // el cierre de todos los videos, que el autor pidió volver a poner ese mismo día
  { bloque: "Cierre", id: "leemos", texto: "Te leemos.", pausa: 250 },
  { bloque: "Cierre", id: "datina", texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", pausa: 0 },
];
for (const f of frases) frenar(f.texto.includes(";"), `La frase "${f.id}" tiene punto y coma`);
const TEMA = ["pobre", "canas", "pais"];
const avisos = [
  ...frases.filter((f) => f.texto.split(/\s+/).length > 14).map((f) => `"${f.id}" tiene ${f.texto.split(/\s+/).length} palabras`),
  ...problemasDeVariedad(frases, { tema: TEMA }),
];

// ---- Lo que el video escribe en pantalla ------------------------------------------------------------------------------
const paises = [...nombres].map(([codigo, nombre]) => ({ codigo, nombre, valor: codigo === "ARG" ? hoy : valor(codigo, ANIO), antes: valor(codigo, ANTES), estimado: codigo !== "ARG" })).sort((a, b) => a.valor - b.valor);
const pantalla = {
  anio: ANIO, anteriorAnio: ANTES, linea: LINEA, puesto: lugar, puestoAntes: lugarAntes, mejoraron: mejoraron.length, paises,
  canasta: { hogar: Number(canasta.cbt_hogar), periodo: canasta.periodo, precio: `${pesos(Number(canasta.cbt_hogar))} en ${mesCanasta}, para cuatro personas en el Gran Buenos Aires`, incluye: ["Comida", "Ropa", "Vivienda", "Transporte", "Salud", "Educación"] },
  fuenteIndec: `INDEC, ${SEMESTRE[ult.semestre]} semestre de ${ANIO}, 31 aglomerados urbanos`,
  fuenteCanasta: `INDEC, canasta básica total, Gran Buenos Aires, ${mesCanasta} de ${canasta.periodo.slice(0, 4)}`,
  fuenteRegion: `Cálculo de Datina con estimaciones del Banco Mundial (PIP) para ${ANIO}. Línea de ${LINEA} dólares por persona por día, PPA de 2021. Argentina: INDEC`,
};
const justo = mejoraron.map((c) => ({ nombre: nombres.get(c), baja: valor(c, ANTES) - valor(c, ANIO) })).sort((a, b) => a.baja - b.baja)[0];
const f2 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const palabras = frases.map((f) => f.texto).join(" ").split(/\s+/).length;
// El ritmo de los últimos videos: 150 palabras por minuto, con la voz a 1,2
let reloj = 0;
const tiempos = frases.map((f) => {
  const desde = reloj;
  reloj += (f.texto.split(/\s+/).length / 180) * 60 + f.pausa / 1000;
  return desde;
});
const segundos = Math.round(reloj);
const mmss = (t) => `${Math.floor(Math.round(t) / 60)}:${String(Math.round(t) % 60).padStart(2, "0")}`;
const guion = frases.map((f, i) => {
  if (frases[i - 1]?.bloque === f.bloque) return f.texto;
  const sig = frases.findIndex((g, j) => j > i && g.bloque !== f.bloque);
  return `### ${f.bloque} (${mmss(tiempos[i])} a ${mmss(sig < 0 ? reloj : tiempos[sig])})\n\n${f.texto}`;
}).join("\n\n");
writeFileSync(join(video, "src", "datos", "pobreza-voz.json"), JSON.stringify({ palabras, temaVariedad: TEMA, frases, pantalla }, null, 2) + "\n");
writeFileSync(
  join(video, "guiones", "pobreza-voz.md"),
  `# Voz: ${frases[0].texto}\n\nLo escribe \`node scripts/guion-voz-pobreza.mjs\` con datos de ${ANIO}: no se edita a mano.\n\n` +
    `${palabras} palabras, unos ${segundos} segundos con la voz a 1,2 y las pausas.\n\n${guion}\n\n` +
    `## En pantalla, sin voz\n\nMientras se nombra la canasta básica total:\n\n- Qué incluye: ${pantalla.canasta.incluye.join(", ").toLowerCase()}, entre otros.\n- Cuánto cuesta: ${pantalla.canasta.precio}.\n\nMientras se nombran Perú, Brasil, Chile y Uruguay: "${pantalla.fuenteRegion}".\n\n` +
    `## Los ${total} países, para la pantalla\n\nPorcentaje de la población por debajo de la línea argentina. En ${ANIO}, la Argentina es el dato del INDEC y los demás, estimaciones. En ${ANTES}, todos salen del Banco Mundial (el INDEC publicó ${n1(indec(`2S${ANTES}`))}% para la Argentina en el segundo semestre).\n\n` +
    `| Puesto | País | ${ANTES} | ${ANIO} |\n|---|---|---|---|\n${paises.map((p, i) => `| ${i + 1} | ${p.nombre} | ${n1(p.antes)}% | ${n1(p.valor)}% |`).join("\n")}\n\n` +
    `## Fuentes, para la pantalla y la descripción\n\n` +
    `- Argentina: ${pantalla.fuenteIndec}. Canasta: ${pantalla.fuenteCanasta}, hogar de cuatro personas.\n` +
    `- Los demás: Banco Mundial, Poverty and Inequality Platform. El ${ANIO} sale de llevar la última encuesta de cada país hasta este año. En ${ANTES}, México y Guatemala están interpolados entre dos encuestas.\n` +
    `- La línea: con ${LINEA} dólares por persona por día (paridad de poder adquisitivo de 2021), la base del Banco Mundial da ${n1(valor("ARG", CONTROL))}% para la Argentina de ${CONTROL}, y el INDEC publicó ${n1(indec(`2S${CONTROL}`))}% en el segundo semestre. Es una equivalencia, no el precio de la canasta.\n` +
    `- El puesto es el mismo con el dato del INDEC, con la estimación del Banco Mundial para la Argentina (${n1(valor("ARG", ANIO))}%) y con líneas de ${OTRAS.slice(0, -1).join(", ")} y ${OTRAS.at(-1)} dólares.\n` +
    `- "Lograron bajarla": en ${mejoraron.length} de los otros ${otros.length} países bajó más de 2 puntos desde ${ANTES}. El más justo es ${justo.nombre}, con ${f2.format(justo.baja)}, y es una estimación.\n` +
    `- La Argentina se mide solo en ciudades y los demás, enteros: eso puede favorecerla.\n` +
    `- Con otra vara cambia: la CEPAL usa una línea propia para cada país, y en 2025 dejó a la Argentina algo por encima del promedio de América Latina. Las cifras, en guiones/pobreza-investigacion.md.\n`,
);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- ${f.texto}`));
if (avisos.length) console.log(`Avisos de estilo, no frenan:\n  ${avisos.join("\n  ")}`);
