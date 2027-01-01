window.DATINA_HERR = (() => {
const DATOS = {}, TEXTOS = {}, avisados = new Set();
const tipo = v => Array.isArray(v) ? "list" : v instanceof RegExp ? "regexp" : typeof v;
function comparar(es, en, ruta, malos) {
const t = tipo(es);
if (tipo(en) !== t) { malos.push(`${ruta}: ${en === undefined ? "sin inglés" : `es ${tipo(en)} y no ${t}`}`); return; }
if (t === "function" && en.length > es.length) malos.push(`${ruta}: pide ${en.length} datos y le llegan ${es.length}`);
if (t === "list" && en.length !== es.length) malos.push(`${ruta}: tiene ${en.length} y no ${es.length}`);
if (t !== "list" && t !== "object") return;
Object.keys(es).forEach(k => comparar(es[k], en[k], `${ruta}.${k}`, malos));
Object.keys(en).filter(k => !(k in es)).forEach(k => malos.push(`${ruta}.${k}: el castellano no la tiene`));
}
function dato(s) {
if (typeof s !== "string" || !/\p{L}/u.test(s)) return s;
if (Object.hasOwn(DATOS, s)) return DATOS[s];
if (!avisados.has(s)) { avisados.add(s); console.error(`Sin inglés en "datos" de textos.json: ${s}`); }
return s;
}
return {
en(programa, textos) { TEXTOS[programa] = textos; },
usar(programa, es) {
const malos = [];
comparar(es, TEXTOS[programa], programa, malos);
if (malos.length) { console.error(`El inglés de la herramienta no coincide: ${malos.join(", ")}`); return null; }
return {TX: TEXTOS[programa], dato, RAIZ: "../"};
},
};
})();
(() => {
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const TYPE = {fuente: "Organization", conjunto: "File", indicador: "Chart"};
DATINA_HERR.en("relaciones", {
orden: "en",
tipo: TYPE,
fecha: (d, m, y) => `${MONTHS[m - 1]} ${d}, ${y}`,
incompleto: "Some of the explorer's data arrived incomplete, and not everything could be drawn. The Table view may still work.",
sinDatos: "The explorer's data could not be loaded. Try reloading the page.",
cuenta: (o, f, c) => `${plural(o, "organization", "organizations")}, ${plural(f, "file", "files")} and ${plural(c, "chart", "charts")}`,
resultados: (k, q, count) => k ? `${plural(k, "result", "results")} for “${q}” among ${count}` : `No results for “${q}”`,
vacioFiltros: "There is nothing to show with these filters. Try another topic or organization.",
vacioBusqueda: q => `No organization, file or chart matches “${q}.” Try another word or clear the filters.`,
elegido: (n, type, links) => `${TYPE[type]} selected: ${n}${/[.?!]$/.test(n) ? "" : "."} ${plural(links, "relationship", "relationships")}. The details come next: press Tab.`,
sinElegir: "Nothing selected.",
foco: (type, n, i, of) => `${TYPE[type]}: ${n}${/[.?!]$/.test(n) ? "" : "."} ${i} of ${of}.`,
unTipo: "At least one type has to stay in view.",
linea: (file, n) => `${file}, line ${n}`,
saltar: "Skip the table", irAlDetalle: n => `Go to the details of ${n}`,
detalle: "Details", elegi: "Select a point or a row",
elegiAyuda: "The details show where each organization, file or chart comes from and where it leads, with the evidence for each relationship.",
sigla: "Acronym or short name", depende: "Affiliation", sitio: "Website",
publica: k => `Publishes ${k === 1 ? "one file" : k + " files"} that Datina uses`,
usanSusDatos: k => `Charts that use its data (${k})`,
loPublica: "Published by", archivo: "File", direccion: "Download address",
direccionCambia: "The address changes with each edition: the program builds it or looks it up on the organization's website.",
comoLlega: "How it gets here", ultimaDescarga: "Last download", bajoBien: ", successful", bajoMal: ", failed: the site is using the previous file",
dondeLoBaja: "Where the site downloads or builds it", alimenta: k => `Feeds ${k === 1 ? "one chart" : k + " charts"}`,
seccion: "Section", fuente: "Source, as shown with the chart", frecuencia: "Frequency", unidad: "Unit", periodo: "Period covered by the table",
cobertura: "Coverage", nota: "Note on the chart",
deDondeSalen: "Where its data comes from", seCalcula: "Calculated from", seUsa: "Used to calculate",
abrir: "Open the chart", descargar: a => `Download ${a}`,
ultimaFila: "Show the last row", filasQueQuedan: k => `Show the remaining ${k} rows`, masFilas: (k, rest) => `Show ${k} more rows (${rest} left)`,
ninguna: "none", colTipo: "Type", colNombre: "Name", colTema: "Topic", colViene: "Comes from", colLleva: "Leads to",
calculadaDeElla: " (this chart is calculated from it)", calculadaDeEsta: " (calculated from this chart)",
});
})();
