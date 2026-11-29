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
const UI = {" a ": " to ", " y ": " and ", ". Las 24 jurisdicciones, de mayor a menor": ". The 24 jurisdictions, from highest to lowest", "Bajó": "Down", "Cita copiada": "Citation copied", "Compartir y descargar": "Share and download", "Consultas con IA": "Ask the data with AI", "Copiar cita": "Copy citation", "Copiar código para insertar": "Copy embed code", "Copiar enlace": "Copy link", "Código copiado": "Code copied", "Cómo se calcula": "How it is calculated", "Datina": "Datina", "Datos": "Data", "De dónde sale": "Where it comes from", "Del país, por año (CSV)": "Nationwide, by year (CSV)", "Descargar CSV": "Download CSV", "Descargar imagen": "Download image", "Descargar tabla (CSV)": "Download table (CSV)", "Elegí una provincia para ver sus datos de esta sección junto a los del país.": "Pick a province to see its figures for this page next to the national ones.", "En castellano.": "In Spanish.", "En cifras": "In numbers", "Enlace copiado": "Link copied", "Fichas": "Charts", "Gráfico": "Chart", "Herramientas": "Tools", "Historias": "Stories", "Indicador del Censo 2022": "2022 census indicator", "Medida": "Measure", "Mitad central OCDE": "Middle half of the OECD", "Mostrar el índice": "Show the sidebar", "Ninguna jurisdicción coincide": "No jurisdiction matches", "No hay filas para lo elegido en el gráfico.": "No rows match what is selected in the chart.", "No se pudo": "That did not work", "No se pudo cargar la comparación con la OCDE.": "The OECD comparison could not be loaded.", "No se pudo cargar la tabla. Probá de nuevo.": "The table could not be loaded. Try again.", "No se pudo copiar": "Could not copy", "No se pudo dibujar este gráfico.": "This chart could not be drawn.", "OCDE": "OECD", "Ocultar el índice": "Hide the sidebar", "Ocultar tabla": "Hide table", "Para empezar": "Start here", "País": "Argentina", "Por aglomerado (CSV)": "By urban area (CSV)", "Por grupo (CSV)": "By group (CSV)", "Por provincia (CSV)": "By province (CSV)", "Preguntas de ejemplo": "Example questions", "Provincias": "Provinces", "Queda 1 jurisdicción": "1 jurisdiction matches", "Quedan {n} jurisdicciones": "{n} jurisdictions match", "Qué muestra el gráfico": "What the chart shows", "Respuesta rápida": "Quick answer", "Resultados de la búsqueda": "Search results", "Según": "By", "Sin cambio": "No change", "Sobre los datos": "About the data", "Subió": "Up", "Tabla: ": "Table: ", "Temas": "Topics", "Todo el país": "Argentina", "Total de los 31, por trimestre (CSV)": "All 31 combined, by quarter (CSV)", "Tu provincia": "Your province", "Ver en el catálogo": "See it in the Data catalog", "Ver menos": "Show less", "Ver más": "Show more", "Ver tabla": "Show table", "Ver todos los temas": "See all topics", "Vista": "View", "de dónde sale": "where it comes from", "la más alta": "highest", "tu provincia, la más alta": "your province, the highest", "y": "and"}, COL = {"aglomerado": "Urban area code", "anio": "Year", "anio_cruce": "First year with more people 65+ than under 15", "anio_maximo": "Year of largest population", "aportantes": "Contributors", "aportantes_por_beneficio": "Contributors per benefit", "asalariados_privados": "Registered private-sector employees", "beneficiarios": "Beneficiaries", "beneficios": "Benefits", "cada_100": "Per 100 residents", "cada_1000_habitantes": "Per 1,000 residents", "cada_100_asalariados": "Per 100 registered private-sector employees", "casos": "Responses", "chicos_fin": "Children ages 5 to 14, 2040", "chicos_hoy": "Children ages 5 to 14, current year", "codigo_indec": "INDEC code", "combustibles_energia": "Fuel and energy (millions of US$)", "desocupacion": "Unemployment rate (%)", "desocupacion_ultimo_trimestre": "Unemployment rate, latest quarter (%)", "dimension": "Dimension", "edad": "Age (start of five-year group)", "empleo": "Employment rate (%)", "grupo": "Group", "haber_minimo": "Minimum pension (pesos a month)", "haber_minimo_adicionales": "Minimum pension with supplements (pesos a month)", "haber_minimo_adicionales_real": "Minimum with supplements, adjusted for inflation (pesos a month)", "haber_minimo_real": "Minimum pension, adjusted for inflation (pesos a month)", "haber_promedio": "Average benefit (pesos a month)", "haber_promedio_real": "Average benefit, adjusted for inflation (pesos a month)", "idx_argentina": "Argentina (index)", "idx_ocde": "OECD (index)", "informalidad": "Informal employment (%)", "informalidad_ultimo_trimestre": "Informal employment, latest quarter (%)", "jubilacion_promedio": "Average retirement pension (pesos a month)", "jubilacion_promedio_real": "Average retirement pension, adjusted for inflation (pesos a month)", "madres_menores_20": "Births to mothers under 20", "manufacturas_agro": "Manufactures of agricultural origin (millions of US$)", "manufacturas_industriales": "Manufactures of industrial origin (millions of US$)", "mayores_chicos_2040": "People 65+ per 100 under 15, 2040", "mayores_chicos_hoy": "People 65+ per 100 under 15, current year", "mes": "Month", "meses": "Months with data", "miles": "Employees (thousands)", "miles_hace12": "12 months earlier (thousands)", "millones_usd": "Millions of US dollars", "nacimientos": "Births", "nacimientos_ocde": "OECD births", "nombre": "Urban area", "ocupados_encuestados": "Employed people surveyed", "orden": "Order", "pct_25mas_secundario_completo_o_mas": "Adults 25+ who finished secondary school (%)", "pct_haber": "Average benefit (% of salary)", "pct_hog_cloaca": "Households connected to the sewer system (%)", "pct_hog_nbi_2022": "Households with unmet basic needs, 2022 (%)", "pct_jubilacion": "Average retirement pension (% of salary)", "pct_madres_menores_20": "Births to mothers under 20 (%)", "pct_mas_de_cinco_anios": "More than five years in the job (%)", "pct_minimo": "Minimum pension (% of salary)", "pct_minimo_adicionales": "Minimum with supplements (% of salary)", "pct_pais": "Share of the national total (%)", "pct_pension": "Average survivor pension (% of salary)", "pct_pob_solo_cobertura_publica": "People covered only by the public health system (%)", "pct_poblacion_fin": "Share of the population, 2040 (%)", "pct_poblacion_hoy": "Share of the population, current year (%)", "pct_un_anio_o_menos": "A year or less in the job (%)", "pension_promedio": "Average survivor pension (pesos a month)", "periodo": "Period", "personas_2040": "People, 2040", "personas_hoy": "People, current year", "poblacion": "Population", "primarios": "Primary products (millions of US$)", "provincias": "Province codes", "rubro_principal": "Main category", "salario": "Salary (pesos a month)", "salario_ant": "A year earlier (pesos, not adjusted for inflation)", "salario_promedio": "Average salary of registered employees (pesos a month)", "salario_promedio_real": "Average salary, adjusted for inflation (pesos a month)", "salario_real": "Salary adjusted for inflation (pesos a month, at latest month's prices)", "sexo": "Sex", "territorio": "Jurisdiction", "usd_por_habitante": "US dollars per resident", "var_12m": "Change in 12 months (%)", "var_chicos": "Change (children)", "var_pct": "Change (%)", "var_personas": "Change (people)", "var_real_12m": "Change in 12 months, adjusted for inflation (%)", "vejez_2040": "People 65+ per 100 ages 15 to 64, 2040", "vejez_hoy": "People 65+ per 100 ages 15 to 64, current year"}, VAL = {"1965 a 1980": "Born 1965 to 1980", "1981 a 1996": "Born 1981 to 1996", "25 a 34": "25 to 34", "35 a 44": "35 to 44", "45 a 54": "45 to 54", "55 a 64": "55 to 64", "65 y más": "65 and older", "Adultos de 25 años o más con secundario completo": "Adults 25 and older who finished secondary school", "Alimentos y bebidas no alcohólicas": "Food and non-alcoholic beverages", "Asalariados": "Employees", "Bebidas alcohólicas y tabaco": "Alcoholic beverages and tobacco", "Bienes y servicios varios": "Miscellaneous goods and services", "Comunicación": "Communication", "Con descuento jubilatorio": "Pension contributions withheld", "Cuenta propia": "Self-employed", "De 6 a 40 personas": "6 to 40 people", "Desde 1997": "Born 1997 or later", "Educación": "Education", "Equipamiento y mantenimiento del hogar": "Household equipment and maintenance", "Estatal": "Public", "Hasta 24 años": "Under 25", "Hasta 5 personas": "Up to 5 people", "Hasta primaria completa": "Primary school or less", "Hogares con desagüe a red cloacal": "Households connected to the sewer system", "Hogares con necesidades básicas insatisfechas": "Households with unmet basic needs", "Mujeres": "Women", "Más de 40 personas": "More than 40 people", "Nacidos antes de 1965": "Born before 1965", "No calificada": "Unskilled", "Operativa": "Operational", "Patrones": "Employers", "Población sin obra social, prepaga ni plan estatal": "People covered only by the public health system", "Prendas de vestir y calzado": "Clothing and footwear", "Privado": "Private", "Profesional": "Professional", "Quintil 1": "Quintile 1", "Quintil 2": "Quintile 2", "Quintil 3": "Quintile 3", "Quintil 4": "Quintile 4", "Quintil 5": "Quintile 5", "Recreación y cultura": "Recreation and culture", "Restaurantes y hoteles": "Restaurants and hotels", "Salud": "Health", "Secundaria completa": "Completed secondary school", "Secundaria incompleta": "Some secondary school", "Sin descuento jubilatorio": "No pension contributions withheld", "Superior completo": "Completed higher education", "Superior incompleto": "Some higher education", "Total de asalariados": "All employees", "Trabajadores familiares sin remuneración": "Unpaid family workers", "Transporte": "Transportation", "Técnica": "Technical", "Varones": "Men", "Vivienda, agua, electricidad, gas y otros combustibles": "Housing, water, electricity, gas and other fuels", "calificacion": "Skill level", "categoria": "Type of work", "combustibles_energia": "Fuel and energy", "edad": "Age", "educacion": "Education", "generacion": "Generation", "ingreso": "Household income", "manufacturas_agro": "Manufactures of agricultural origin", "manufacturas_industriales": "Manufactures of industrial origin", "mujeres": "Women", "primarios": "Primary products", "registro": "Registration", "sector": "Employer", "sexo": "Sex", "tamano": "Workplace size", "total": "Total", "varones": "Men"}, OCDE = {"desocupacion": {"boton": "OECD: unemployment rate", "frase": "the unemployment rate", "medida": "as a percentage of the labor force", "nota": "The International Labour Organization estimates it with a model built to compare countries, for the whole country and not only the 31 urban areas of the EPH, so it can differ from INDEC's figure.", "origen": "the International Labour Organization (ILO)", "unidad": "% of the labor force"}, "f-adolescentes": {"propio": "By province"}, "f-desocupacion": {"propio": "EPH, 31 urban areas"}, "f-nacimientos": {"propio": "Births"}, "fecundidad": {"boton": "OECD: children per woman", "frase": "the total fertility rate", "medida": "in children per woman", "origen": "the United Nations Population Division", "unidad": "children per woman"}, "fecundidad_adolescente": {"boton": "OECD: births per 1,000 teenagers", "frase": "the adolescent fertility rate", "medida": "in births per 1,000 women ages 15 to 19", "origen": "the United Nations Population Division", "unidad": "births per 1,000 women ages 15 to 19"}}, PAGINAS = ["inicio", "poblacion", "trabajo"], DIST = {"aprender_provincias.len_logra": {"58": ["e2c1a6df", "For reference only: fewer students than needed for a representative result took part in Aprender."]}, "aprender_provincias.mat_logra": {"58": ["e2c1a6df", "For reference only: fewer students than needed for a representative result took part in Aprender."]}, "empleo_construccion_provincias.construccion_cada_1000": {"02": ["4f7035b2", "Each employee is counted where the employer reports them, not where the construction site is."]}, "empleo_provincias.cada_100": {"02": ["833c1266", "Each employee is counted where the employer reports them, so the figure includes many people who live in the Greater Buenos Aires suburbs."]}, "internet_fijo_provincias.accesos_100_hogares": {"02": ["74c275e8", "ENACOM, the communications regulator, also counts connections of companies and organizations, so there can be more connections than households"], "42": ["74c275e8", "ENACOM, the communications regulator, also counts connections of companies and organizations, so there can be more connections than households"], "74": ["74c275e8", "ENACOM, the communications regulator, also counts connections of companies and organizations, so there can be more connections than households"]}, "patentamientos_provincias.motos_1000": {"94": ["648d4e1d", "its 2025 figure from DNRPA, the vehicle registry, is dozens of times larger than in the years before and after, and industry groups did not record that increase, so it is probably an error in the open data"]}, "robos_provincias.robos": {"02": ["eb2d15a1", "The rate is calculated on the people who live in Buenos Aires City, which receives many people from other jurisdictions every day."]}, "sociedades_provincias.cada_100000": {"02": ["8726bd54", "Each company is counted by its tax address, which may not be where it operates."]}};
const falta = (que, s) => { throw new Error(`datina, inglés: falta "${s}" en "${que}" de scripts/en/textos.json`); };
const COL_PATRON = [["pct_(\\d{4})", "$1 (%)"], ["promedio_(\\d{4})", "$1 average"], ["(\\d{4})", "$1"], ["millones_usd_1er_semestre_(\\d{4})", "Millions of US dollars, first half of $1"], ["variacion_1er_semestre_(\\d{4})_vs_(\\d{4})", "Change, first half of $1 vs. $2 (%)"]].map(([p, en]) => [new RegExp(`^(?:${p})$`), en]);
const mesN = n => MES_EN[n - 1];
const mesDe = d => MES_EN[d.getMonth()];
const val = v => VAL[v] ?? falta("valores", v);
const frente = (v, pais) => {
if (!(v >= 0 && pais > 0)) return "";
const r = v / pais;
const t = r >= 1.5 ? `${sin0(n1(r))} times the national figure` : r < .1 ? "less than a tenth of the national figure"
: r < .25 ? `about ${["a quarter", "a fifth", "a sixth", "a seventh", "an eighth", "a ninth", "a tenth"][Math.round(1 / r) - 4]} of the national figure`
: r < .5 ? "less than half the national figure" : "";
return t ? ` (${t})` : "";
};
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const ordinalP = n => n < 10 ? ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"][n] : ordinal(n);
const HECHO = new Set();
const anotarHecho = (momento, r) => { if (r && typeof r === "object") Object.keys(r).forEach(k => HECHO.add(momento + "." + k)); return r; };
window.EN = {
per,
nom,
UI,
paginas: PAGINAS,
val,
frente,
mes: mesN,
corto: s => CORTO[s] || s,
Mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
lista: xs => xs.length > 1 ? xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1] : xs.join(""),
anios: s => { const m = String(s).match(/^(\d{4}) a (\d{4})$/); if (!m) throw new Error(`datina, inglés: "${s}" no es "año a año" (EN.anios)`); return `${m[1]} through ${m[2]}`; },
trim: (t, corto = false) => trimestre(t[1], t[0], corto),
col: c => { if (COL[c]) return COL[c]; for (const [re, en] of COL_PATRON) if (re.test(c)) return c.replace(re, en); return falta("columnas", c); },
celda: (c, v) => /^(territorio|nombre|provincia|jurisdiccion)$/.test(c) ? nom(v) : /^[1-4]T\d{4}$/.test(v) ? `Q${v[0]} ${v.slice(2)}`
: /^[\d\s.,;:\/+−-]*$/.test(v) ? v : val(v),
ocde: k => OCDE[k] ?? falta("ocde", k),
fuerza: r => ({"fuerte": "strong", "moderada": "moderate", "débil": "weak", "casi nula": "nearly nonexistent"})[fuerza(r)],
f: {
grafico: (tit, tipo) => `Chart: ${tit}${/[?!.]$/.test(tit) ? "" : "."}` + ({tabla: " The data is under “Show table,” below.",
articulo: " The data can be downloaded as CSV at the end of the article.", breve: " The data is on its chart's page."}[tipo] || ""),
puesto: (i, n) => [`your province, ${ordinal(i)} of ${n}`, `${ordinal(i)} of ${n}`],
puntos: (v, mas) => `, ${v} percentage points ${mas ? "higher" : "lower"}`,
ejeMil: v => v >= 1e6 ? (v === 1e6 ? "1 million" : sin0(n1(v / 1e6)) + " million") : n0(v),
notaTabla: (n, max, resalta) => (n > max ? `First ${max} rows of ${n0(n)}. ` : "") + "The full table is in the CSV." +
(resalta ? ` In each column of numbers, the top 20% of values are in bold blue and those below the median are in gray${n > max ? " (among the rows shown)" : ""}.` : ""),
cita: (t, txt, url, hoy) => {
const fuente = txt.replace(/^\s*Sources?:\s*/, "").replace(/\s*Updated\b.*$/, "").trim().replace(/\.$/, "");
return `Datina (${hoy.getFullYear()}). ${t}${/[?!.]$/.test(t) ? "" : "."} ${fuente ? `Data from ${fuente}. ` : ""}${url}. ` +
`Accessed ${mesDe(hoy)} ${hoy.getDate()}, ${hoy.getFullYear()}.`;
},
puestoTxt: (orden, n) => `${orden === 1 ? "The highest figure" : orden === n ? "The lowest figure" : orden <= n / 2 ? `The ${ordinalP(orden)}-highest figure`
: `The ${ordinalP(n - orden + 1)}-lowest figure`} among the ${n} jurisdictions${n < 24 ? " with data" : ""}`,
estado: (fichas, arts) => [`${fichas} charts`, "24 jurisdictions", `${arts} articles`],
notaDist: (clave, cod, anio) => [clave ? (DIST[clave]?.[cod]?.[1] ?? falta("distorsiones", `${clave} ${cod}`)) : "",
anio ? `Figure for ${anio}, the latest the province has published.` : ""].filter(Boolean).join(" "),
buscaEstado: (rapida, n) => (rapida ? `Quick answer: ${rapida}. ` : "") + (n === 1 ? "1 result. Press Enter to open it." : `${n} results. Use the arrow keys to move through them and Enter to open one.`),
buscaNada: (g, ia) => `${g}. The list offers to search the Data catalog, ${ia ? "ask the data with AI, " : ""}see all topics or open an example question.`,
miniPie: (alto, va, bajo, vb, pais, linea, elegida, ve) => `Highest: ${alto} (${va}). Lowest: ${bajo} (${vb}).` +
(pais != null ? ` Argentina: ${pais}${linea ? ", the dotted line" : ""}.` : "") + (elegida ? ` In yellow, ${elegida} (${ve}).` : ""),
textoCantidad: (filas, k, inicio, vista) => {
const ord = [...filas].sort((p, q) => q[k] - p[k]), [p1, p2, p3] = ord.map(r => ({...r, territorio: nom(r.territorio)})), ult = nom(ord[ord.length - 1].territorio);
return `${inicio} ${p1.territorio} had the most, ${n0(p1[k])}, followed by ${p2.territorio}, with ${n0(p2[k])}, and ${p3.territorio}, with ${n0(p3[k])}. ` +
`${ult} had the fewest, ${n0(ord[ord.length - 1][k])}. The number mostly follows population size, so the ${vista} view is better for comparing provinces.`;
},
ocdeTexto: (k, o, f, _, viejo) => {
const e = EN.ocde(k), pc = e.unidad.startsWith("%"), u = v => f(v) + (pc ? "%" : "");
const med = Math.abs(o.ocde - o.mediana) > Math.abs(o.mediana) * .25 ? ` The median was ${u(o.mediana)}: a few countries with extreme values move the average.` : "";
const alto = o.mas_alto === 0 ? `None of those ${o.n} countries had a higher value than Argentina.` : o.mas_alto === o.n ? `All ${o.n} countries had a higher value than Argentina.`
: `Of those ${o.n} countries, ${o.mas_alto} had a higher value than Argentina.`;
return `${EN.Mayus(e.origen)} estimated ${e.frase} for ${o.anio} at ${u(o.arg)}${pc ? e.unidad.slice(1) : " " + e.unidad} in Argentina and ${u(o.ocde)} in the ` +
`simple average of the ${o.n} OECD countries with data.${med} ${alto} In ${o.ini}, Argentina had ${u(o.arg_ini)} and the OECD average, ${u(o.ocde_ini)}.` +
(viejo ? " It is the latest year with data for this comparison." : "");
},
ocdeNota: (k, o, viejo, misma, raiz) => {
const e = EN.ocde(k);
return (viejo ? `<strong class="ocde-aviso">Data for ${o.anio}: more than three years old.</strong> ` : "") +
(misma ? `It is the same measure as the rest of this chart: ${e.frase}, ${e.medida}. ` : `It is not the same measure as the rest of this chart: it shows ${e.frase}, ${e.medida}. `) +
(e.nota ? e.nota + " " : "") + `The <span class="ocde-marca">OECD</span> line is the simple average of the member countries with data that year. The light purple band runs ` +
`from the 25th to the 75th percentile, where the middle half of the countries fall. Source: ${e.fuente || `World Bank, World Development Indicators (series ${o.serie}), ` +
`with data from ${e.origen}`}. These are harmonized estimates for comparing countries and can differ from the national figures in this chart. ` +
`<a href="${raiz}datos/ocde_comparacion.csv" download>Download the comparison (CSV)</a>`;
},
},
cambio: v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${n1(Math.abs(v))}%`,
de24: n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`,
anotar: (momento, f) => { const D = window.DATINA_EN = window.DATINA_EN || {}; (D[momento] = D[momento] || []).push(() => anotarHecho(momento, f())); },
notas: tx => { textosParte(tx); anotarHecho("NOTAS", tx); },
hechos: () => [...HECHO],
textos: (nombre, en) => {
const es = TXP[nombre];
if (!es) throw new Error(`datina, inglés: la parte ${nombre} no tiene TXP`);
const faltan = Object.keys(es).filter(k => !(k in en)), sobran = Object.keys(en).filter(k => !(k in es));
if (faltan.length || sobran.length) throw new Error(`datina, inglés: TXP.${nombre} no coincide: faltan ${faltan.join(", ") || "ninguno"} y sobran ${sobran.join(", ") || "ninguno"}`);
Object.assign(es, en);
},
cubierto: (que, claves) => {
const faltan = claves.filter(k => !HECHO.has(`${que}.${k}`) && !(que === "TX" && (HECHO.has(`LEAD.${k}`) || HECHO.has(`NOTAS.${k}`))));
if (faltan.length) throw new Error(`datina, inglés: sin inglés en ${que}: ${faltan.join(", ")}`);
},
};
})();
