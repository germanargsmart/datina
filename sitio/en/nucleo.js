(() => {
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORD = {primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4};
const ORD_EN = ["", "first", "second", "third", "fourth"];
const MES = `(${MES_ES.join("|")})`, NORD = "(primer|primero|segundo|tercer|tercero|cuarto)";
const trimestre = (n, a, corto) => corto ? `Q${n} ${a}` : `the ${ORD_EN[n]} quarter of ${a}`;
const per = (s, corto = false) => {
s = String(s).trim();
let m;
if (/^\d{4}(\/\d{2})?$/.test(s)) return s;
if ((m = s.match(new RegExp(`^(\\d{1,2}) de ${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[2])]} ${+m[1]}, ${m[3]}`;
if ((m = s.match(new RegExp(`^${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[1])]} ${m[2]}`;
if ((m = s.match(new RegExp(`^${MES} a ${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[1])]} through ${MES_EN[MES_ES.indexOf(m[2])]} ${m[3]}`;
if ((m = s.match(new RegExp(`^${MES}$`)))) return MES_EN[MES_ES.indexOf(m[1])];
if ((m = s.match(new RegExp(`^${NORD} trimestre de (\\d{4})$`)))) return trimestre(ORD[m[1]], m[2], corto);
if ((m = s.match(/^([1-4])\.[º°] trimestre de (\d{4})$/))) return trimestre(+m[1], m[2], corto);
if ((m = s.match(/^(primer|segundo) semestre de (\d{4})$/))) return corto ? `${m[1] === "primer" ? "January through June" : "July through December"} ${m[2]}` : `the ${m[1] === "primer" ? "first" : "second"} half of ${m[2]}`;
if ((m = s.match(new RegExp(`^los cuatro trimestres hasta el ${NORD} de (\\d{4})$`)))) {
const n = ORD[m[1]], a = +m[2];
return corto ? `${trimestre(n === 4 ? 1 : n + 1, n === 4 ? a : a - 1, true)} through ${trimestre(n, a, true)}` : `the four quarters through Q${n} ${a}`;
}
if ((m = s.match(new RegExp(`^del ${NORD} trimestre de (\\d{4}) al ${NORD} trimestre de (\\d{4})$`))))
return `${trimestre(ORD[m[1]], m[2], corto)} through ${trimestre(ORD[m[3]], m[4], corto)}`;
throw new Error(`datina, inglés: el período "${s}" no se entiende (EN.per en scripts/en/nucleo.js)`);
};
const NOM = {"CABA": "Buenos Aires City", "Ciudad de Buenos Aires": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province",
"Partidos del Gran Buenos Aires": "Greater Buenos Aires suburbs", "Todo el país": "Argentina", "Total del país": "Argentina", "País": "Argentina",
"31 aglomerados urbanos": "31 urban areas"};
const nom = s => NOM[s] || String(s).replace(/^Gran /, "Greater ");
const CORTO = {"Buenos Aires Province": "Buenos Aires Prov.", "Greater Buenos Aires suburbs": "Greater BA suburbs"};
const UI = {" y ": " and ", "Cita copiada": "Citation copied", "Compartir y descargar": "Share and download", "Copiar cita": "Copy citation", "Copiar código para insertar": "Copy embed code", "Copiar enlace": "Copy link", "Código copiado": "Code copied", "Cómo se calcula": "How it is calculated", "Datos": "Data", "De dónde sale": "Where it comes from", "Descargar CSV": "Download CSV", "Descargar imagen": "Download image", "Descargar tabla (CSV)": "Download table (CSV)", "Elegí una provincia para ver sus datos de esta sección junto a los del país.": "Pick a province to see its figures for this page next to the national ones.", "En cifras": "In numbers", "Enlace copiado": "Link copied", "Gráfico": "Chart", "Medida": "Measure", "No hay filas para lo elegido en el gráfico.": "There are no rows for what is selected in the chart.", "No se pudo": "Could not do it", "No se pudo cargar la tabla. Probá de nuevo.": "The table could not be loaded. Try again.", "No se pudo copiar": "Could not copy", "Ocultar tabla": "Hide table", "País": "Argentina", "Qué muestra el gráfico": "What the chart shows", "Según": "By", "Sobre los datos": "About the data", "Tabla: ": "Table: ", "Todo el país": "Argentina", "Tu provincia": "Your province", "Ver en el catálogo": "See it in the Data catalog", "Ver menos": "Show less", "Ver más": "Show more", "Ver tabla": "Show table", "Vista": "View", "de dónde sale": "where it comes from", "la más alta": "highest", "tu provincia, la más alta": "your province, the highest"}, COL = {"cada_100": "Per 100 residents", "miles": "Employees (thousands)", "miles_hace12": "12 months earlier (thousands)", "poblacion": "Population", "salario": "Salary (pesos a month)", "salario_ant": "A year earlier (pesos, not adjusted for inflation)", "territorio": "Jurisdiction", "var_12m": "Change in 12 months (%)", "var_real_12m": "Change in 12 months, adjusted for inflation (%)"}, VAL = {};
const falta = (que, s) => { throw new Error(`datina, inglés: falta "${s}" en "${que}" de scripts/en/textos.json`); };
const COL_PATRON = [[/^promedio_(\d{4})$/, "$1 average"], [/^(\d{4})$/, "$1"]];
const mesDe = d => ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()];
window.EN = {
per,
nom,
UI,
corto: s => CORTO[s] || s,
col: c => { if (COL[c]) return COL[c]; for (const [re, en] of COL_PATRON) if (re.test(c)) return c.replace(re, en); return falta("columnas", c); },
celda: (c, v) => /^(territorio|nombre|provincia|jurisdiccion)$/.test(c) ? nom(v) : /^[\d\s.,;:\/+−-]*$/.test(v) ? v : VAL[v] ?? falta("valores", v),
f: {
grafico: (tit, tipo) => `Chart: ${tit}${/[?!.]$/.test(tit) ? "" : "."}` + ({tabla: " The data is under “Show table,” below.",
articulo: " The data can be downloaded as CSV at the end of the article.", breve: " The data is on its chart's page."}[tipo] || ""),
puesto: (i, n) => [`your province, ${i} of ${n}`, `${i} of ${n}`],
puntos: (v, mas) => `, ${v} points ${mas ? "higher" : "lower"}`,
ejeMil: v => v >= 1e6 ? (v === 1e6 ? "1 million" : sin0(n1(v / 1e6)) + " million") : n0(v),
notaTabla: (n, max, resalta) => (n > max ? `First ${max} rows of ${n0(n)}. ` : "") + "The full table is in the CSV." +
(resalta ? ` In each column of numbers, the top 20% of values are in bold blue and those below the median are in gray${n > max ? " (among the rows shown)" : ""}.` : ""),
cita: (t, txt, url, hoy) => {
const fuente = txt.replace(/^\s*Sources?:\s*/, "").replace(/\s*Updated\b.*$/, "").trim().replace(/\.$/, "");
return `Datina (${hoy.getFullYear()}). ${t}${/[?!.]$/.test(t) ? "" : "."} ${fuente ? `Data from ${fuente}. ` : ""}${url}. ` +
`Accessed ${mesDe(hoy)} ${hoy.getDate()}, ${hoy.getFullYear()}.`;
},
},
conNombres: filas => filas.map(d => d.territorio == null ? d : {...d, territorio: nom(d.territorio)}),
cambio: v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${n1(Math.abs(v))}%`,
de24: n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`,
anotar: (momento, f) => { const D = window.DATINA_EN = window.DATINA_EN || {}; (D[momento] = D[momento] || []).push(f); },
};
})();
