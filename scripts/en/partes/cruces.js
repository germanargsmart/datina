// Cruces en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de CRUCES_TX en scripts/datina.js, con las mismas claves. Cruces no
// tiene una parte castellana propia: la página pide este archivo por "partes_en" de textos.json. El nombre, la unidad, el tema, el período y la fuente de
// cada indicador llegan en castellano en los datos (R.cruces). Van acá, por indicador, con el castellano al lado: un indicador nuevo, o uno que cambió de
// nombre, de unidad o de fuente, es un error al cargar la página, que frena el armado. "#" es un año, que se copia del castellano.
(() => {
const {per, nom, corto, fuerza, lista} = EN;
const HAB = "habitantes", RES = "residents";
const HOG = ["% de los hogares", "% of households"], CONG = "deputies and senators outside the governing bloc";
const IND = {
  poblacion: ["Población", "Population", HAB, RES],
  densidad: ["Densidad de población", "Population density", "habitantes por km²", "residents per km²"],
  mortalidad_infantil: ["Mortalidad infantil", "Infant mortality", "muertes de menores de 1 año cada 1.000 nacidos vivos, promedio 3 años", "deaths of children under 1 per 1,000 live births, 3-year average"],
  madres_adolescentes: ["Maternidad adolescente", "Teenage motherhood", "% de los nacimientos con madres menores de 20 años", "% of births to mothers under 20"],
  escolarizacion: ["Escolarización secundaria", "Secondary school enrollment", "tasa neta, %", "net enrollment rate, %"],
  aprender_mat: ["Aprender, matemática", "6th-grade math (Aprender)", "% de 6° grado con nivel satisfactorio o avanzado", "% of 6th graders at the satisfactory or advanced level in Argentina's national assessment"],
  aprender_len: ["Aprender, lengua", "6th-grade language (Aprender)", "% de 6° grado con nivel satisfactorio o avanzado", "% of 6th graders at the satisfactory or advanced level in Argentina's national assessment"],
  empleo_privado: ["Empleo privado registrado", "Registered private-sector employment", "asalariados cada 100 habitantes", "employees per 100 residents"],
  empleo_var: ["Variación del empleo privado", "Change in registered private-sector employment", "% en doce meses", "% change in 12 months"],
  homicidios: ["Homicidios dolosos", "Intentional homicides", "víctimas cada 100.000 habitantes", "victims per 100,000 residents"],
  robos: ["Robos", "Robberies", "hechos cada 100.000 habitantes", "incidents recorded per 100,000 residents"],
  salario: ["Salario promedio de los asalariados registrados privados", "Average salary of registered private-sector employees", "pesos por mes, bruto, promedio por puesto", "gross pesos a month, average per job"],
  salario_docente: ["Salario de un maestro de grado", "Primary school teacher salary", "pesos por mes, bruto, con 10 años de antigüedad y jornada simple", "gross pesos a month, with 10 years of seniority and a half-day schedule"],
  gasto_alumno: ["Inversión educativa por alumno", "Education investment per student", "pesos por alumno de gestión estatal por año", "pesos a year per public school student"],
  viales: ["Muertes viales", "Traffic deaths", "víctimas cada 100.000 habitantes", "victims per 100,000 residents"],
  protegida: ["Territorio protegido", "Protected land", "% de la superficie", "% of the area"],
  emisiones_hab: ["Emisiones de gases de efecto invernadero", "Greenhouse gas emissions", "toneladas de CO2 equivalente por habitante", "metric tons of CO2 equivalent per resident"],
  turistas_eti: ["Turistas extranjeros", "Tourists from abroad", "cada 1.000 habitantes, salidos por Ezeiza o Aeroparque", "per 1,000 residents, counting those who left through Ezeiza or Aeroparque, Buenos Aires' two airports"],
  autos: ["Autos nuevos", "New cars", "cada 1.000 habitantes", "per 1,000 residents"],
  motos: ["Motos nuevas", "New motorcycles", "cada 1.000 habitantes", "per 1,000 residents"],
  esperanza_vida: ["Esperanza de vida", "Life expectancy", "años al nacer", "years at birth"],
  sin_cobertura: ["Sin obra social ni prepaga", "No health insurance or government health plan", "% de las personas, sin cobertura de salud ni plan estatal", "% of people"],
  agua_red: ["Agua de red", "Piped water", ...HOG],
  cloaca: ["Cloacas", "Sewer connection", "% de los hogares con desagüe a red cloacal", "% of households with a toilet draining to the public sewer"],
  nbi: ["Necesidades básicas insatisfechas", "Unmet basic needs", ...HOG],
  internet: ["Internet en el hogar", "Internet at home", ...HOG],
  computadora: ["Computadora en el hogar", "Computer at home", "% de los hogares con computadora, notebook o tableta", "% of households with a desktop, laptop or tablet"],
  internet_fijo: ["Accesos a internet fijo", "Fixed internet connections", "cada 100 hogares", "per 100 households"],
  velocidad: ["Velocidad de internet fijo", "Fixed internet speed", "megabits por segundo de bajada, promedio", "average download speed, megabits per second"],
  exportaciones: ["Exportaciones", "Exports", "dólares por habitante", "US dollars per resident"],
  natalidad: ["Natalidad", "Birth rate", "nacidos vivos cada 1.000 habitantes", "live births per 1,000 residents"],
  autonomia_fiscal: ["Recursos propios", "Own-source revenue", "% de los ingresos totales de la provincia", "% of the province's total revenue"],
  resultado_fiscal: ["Resultado fiscal", "Overall balance", "superávit o déficit financiero, % de los ingresos totales", "surplus or deficit, % of the province's total revenue"],
  gasto_personal: ["Gasto en personal", "Payroll", "% del gasto total de la provincia", "% of the province's total spending"],
  peso_voto: ["Peso de cada habitante en el Congreso", "Weight of each resident in Congress", "bancas de diputados y senadores sobre la proporción de población, 1 = proporcional", "share of the seats in both chambers relative to share of the population, 1 = proportional"],
  pct_pob_solo_cobertura_publica: ["Población sin obra social, prepaga ni plan estatal", "People covered only by the public health system", "% de la población, solo cobertura pública", "% of the population, without health insurance or a government health plan"],
  pct_hog_nbi_2022: ["Hogares con necesidades básicas insatisfechas", "Households with unmet basic needs", ...HOG],
  pct_25mas_secundario_completo_o_mas: ["Adultos con secundario completo", "Adults who finished secondary school", "% de la población de 25 años o más", "% of people ages 25 and older"],
  pct_hog_cloaca: ["Hogares con cloacas", "Households with a sewer connection", "% de los hogares con desagüe a red pública", "% of households with a toilet draining to the public sewer"],
  empresas: ["Empleadores", "Employers", "empresas y entidades con personal cada 1.000 habitantes", "companies and other entities with staff per 1,000 residents"],
  empresas_neta: ["Cambio neto de empresas locales", "Net change in local companies", "aperturas menos cierres, % de las empresas, promedio de cinco años", "openings minus closings, % of companies, five-year average"],
  vejez: ["Personas mayores por cada 100 en edad de trabajar", "Older people per 100 of working age", "personas de 65 años o más cada 100 de 15 a 64", "people ages 65 and older per 100 people ages 15 to 64"],
  atn_hab: ["ATN por habitante", "National Treasury Contributions (ATN) per resident", "pesos de # por habitante por año, promedio # a #", "pesos per resident a year, adjusted for inflation to # prices, average for # through #"],
  transf_no_aut_hab: ["Transferencias no automáticas por habitante", "Non-automatic transfers per resident", "pesos de # por habitante", "pesos per resident, adjusted for inflation to # prices"],
  apoyo_gobierno: ["Apoyo al gobierno de sus legisladores", "Support for the government among the province's legislators", "% de los votos de diputados y senadores de fuera del bloque oficialista que coincidieron con él en votaciones divididas", `% of the votes of ${CONG} that matched that bloc in divided roll calls`],
  apoyo_presupuesto: ["Apoyo al presupuesto de sus legisladores", "Support for the budget among the province's legislators", "% de los votos de diputados y senadores de fuera del bloque oficialista a favor del presupuesto, con las ausencias", `% of the votes of ${CONG} in favor of the budget, counting absences in the total`],
  voto_milei_2023: ["Voto a Milei en la segunda vuelta", "Vote for Milei in the runoff", "% de los votos positivos, segunda vuelta presidencial", "% of votes cast for candidates, presidential runoff"],
  voto_oficialismo_2023: ["Voto al oficialismo nacional", "Vote for the national government's ticket", "% de los votos positivos a la fórmula del gobierno, primera vuelta presidencial", "% of votes cast for candidates, first round of the presidential election"],
  participacion_2023: ["Participación electoral", "Turnout", "% de los electores habilitados que votó, primera vuelta presidencial", "% of eligible voters who voted, first round of the presidential election"],
  extranjeros: ["Nacidos en otro país", "Born in another country", "% de la población en viviendas particulares", "% of people in private households"],
  otra_provincia: ["Nacidos en otra provincia", "Born in another province", "% de la población en viviendas particulares", "% of people in private households"],
  empleo_publico: ["Cargos en la administración provincial", "Provincial administration positions", "cada 1.000 habitantes", "per 1,000 residents"],
  impuestos_provinciales: ["Impuestos provinciales", "Provincial taxes", "pesos por habitante", "pesos per resident"],
  gas_red: ["Hogares que cocinan con gas de red", "Households that cook with piped gas", ...HOG],
  alquila: ["Hogares que alquilan", "Households that rent", ...HOG],
  hacinamiento: ["Hacinamiento crítico", "Critical overcrowding", "% de los hogares con más de tres personas por cuarto", "% of households with more than three people per room"],
  ocupados_construccion: ["Personas ocupadas en la construcción", "People working in construction", "% de las personas ocupadas, incluye el trabajo no registrado", "% of employed people, including unregistered work"],
  empleo_construccion: ["Empleo registrado en la construcción", "Registered employment in construction", "asalariados privados cada 1.000 habitantes", "private-sector employees per 1,000 residents"],
  regalias: ["Peso de las regalías", "Royalties", "% de los ingresos totales de la provincia (petróleo, gas, minería e hidroelectricidad)", "% of the province's total revenue (oil, gas, mining and hydropower)"],
  pensiones_invalidez: ["Pensiones por invalidez", "Disability pensions", "pensiones no contributivas por invalidez cada 1.000 habitantes", "non-contributory disability pensions per 1,000 residents"],
  auh: ["Asignación Universal por Hijo", "Universal Child Allowance (AUH)", "hijos con AUH cada 100 menores de 18 años", "children with the allowance per 100 people under 18"],
  seguro_desempleo: ["Seguro de desempleo", "Unemployment insurance", "beneficiarios de la prestación por desempleo cada 1.000 habitantes", "beneficiaries per 1,000 residents"],
};
const TEMAS = {"Población": "Population", "Salud": "Health", "Educación": "Education", "Trabajo": "Jobs", "Seguridad": "Public safety", "Naturaleza y ambiente": "Nature and environment",
  "Turismo": "Tourism", "Movilidad": "Transportation", "Condiciones de vida": "Living conditions", "Conectividad": "Connectivity", "Finanzas provinciales": "Provincial finances",
  "Política": "Politics", "Pobreza": "Poverty", "Empresas y oportunidades": "Companies and opportunities", "Migraciones": "Migration", "Gobierno": "Government", "Energía": "Energy",
  "Vivienda": "Housing", "Construcción": "Construction", "Seguridad social": "Social security"};
const OEDE = "Observatory of Employment and Business Dynamics (OEDE), Secretariat of Labor, with data from the social security registry (SIPA)";
const FUENTES = {
  "INDEC, proyecciones de población 2022 a 2040": "INDEC, population projections for 2022 to 2040",
  "INDEC, proyecciones de población": "INDEC, population projections",
  "INDEC y Secretaría de Turismo y Ambiente": "INDEC and Secretariat of Tourism and Environment",
  "INDEC, tablas de mortalidad": "INDEC, life tables",
  "INDEC, Censo 2022": "INDEC, 2022 census",
  "INDEC, Origen Provincial de las Exportaciones": "INDEC, Provincial Origin of Exports",
  "DEIS, Ministerio de Salud": "DEIS, the Ministry of Health's statistics office",
  "Secretaría de Educación": "Education Secretariat",
  "SIPA": "social security registry (SIPA, Integrated Argentine Pension System)",
  "SNIC, Ministerio de Seguridad Nacional": "National Criminal Information System (SNIC), Ministry of National Security",
  "OEDE, Secretaría de Trabajo (SIPA)": OEDE,
  "CGECSE, Secretaría de Educación": "Coordination Office for Education System Cost Studies (CGECSE), Education Secretariat",
  "Secretaría de Turismo y Ambiente, CIAM": "Secretariat of Tourism and Environment, Environmental Information Center (CIAM)",
  "Subsecretaría de Ambiente, Inventario Nacional de Gases de Efecto Invernadero": "Undersecretariat of Environment, National Greenhouse Gas Inventory",
  "Encuesta de Turismo Internacional": "International Tourism Survey",
  "DNRPA": "DNRPA, the motor vehicle registry",
  "ENACOM": "ENACOM (National Communications Agency)",
  "Ministerio de Economía, cuentas provinciales": "Ministry of Economy, provincial accounts",
  "Ley 22.847 y proyecciones del INDEC": "Law 22,847 and INDEC population projections",
  "Superintendencia de Riesgos del Trabajo (SRT)": "Superintendency of Occupational Risks (SRT)",
  "Presupuesto Abierto, Secretaría de Hacienda": "Presupuesto Abierto (open budget portal), Secretariat of the Treasury",
  "Actas de votación de Diputados y del Senado, vía Cómo Votó": "roll-call voting records of the Chamber of Deputies and the Senate, via ¿Cómo Votó? (How Did They Vote?)",
  "Dirección Nacional Electoral": "National Electoral Directorate",
  "DNAP": "National Directorate of Provincial Affairs, Ministry of Economy",
  "Secretaría de Seguridad Social, BESS": "Secretariat of Social Security, Social Security Statistical Bulletin",
};
const falta = (id, que, es) => { throw new Error(`datina, inglés: en Cruces, ${que} de ${id} no tiene inglés o cambió: "${es}" (scripts/en/partes/cruces.js)`); };
// los años de la unidad ("pesos de 2025 por habitante por año, promedio 2000 a 2025") se copian en orden
const conAnios = (es, m) => { const a = es.match(/\b(?:19|20)\d\d\b/g) || []; let i = 0; return m.replace(/#/g, () => a[i++]); };
const periodo = s => {
  let m;
  if ((m = s.match(/^(\d{4}), escrutinio provisorio$/))) return `${m[1]} (provisional count)`;
  if ((m = s.match(/^los presupuestos de (\d{4}) a (\d{4})$/))) return `the ${m[1]} through ${m[2]} budgets`;
  return /^\d{4}$/.test(s) ? s : /^\d{4} a \d{4}$/.test(s) ? EN.anios(s) : per(s, true);
};
const meta = m => {
  const e = IND[m.id];
  if (!e || e[0] !== m.nombre) falta(m.id, "el nombre", m.nombre);
  if (e[2] !== (e[2].includes("#") ? m.unidad.replace(/\b(?:19|20)\d\d\b/g, "#") : m.unidad)) falta(m.id, "la unidad", m.unidad);
  return {...m, nombre: e[1], unidad: conAnios(m.unidad, e[3]), tema: TEMAS[m.tema] ?? falta(m.id, "el tema", m.tema), fuente: FUENTES[m.fuente] ?? falta(m.id, "la fuente", m.fuente),
    periodo: periodo(m.periodo)};
};
// la matriz y la regresión cortan los nombres (a 16, 18 y 20 letras en el celular, y a 26, 30 y 34 en la computadora): un nombre corto para los que
// cortados no se entienden o quedan iguales a otro. Se controla al cargar
const ROTULOS = {empleo_privado: "Registered private jobs", empleo_var: "Private jobs change", salario: "Average salary, private sector", salario_docente: "Teacher salary, primary",
  gasto_alumno: "Investment per student", sin_cobertura: "No health insurance or plan", peso_voto: "Congress seats per resident", pct_pob_solo_cobertura_publica: "Only public health system",
  pct_hog_nbi_2022: "Households, unmet basic needs", pct_25mas_secundario_completo_o_mas: "Finished secondary school", pct_hog_cloaca: "Households, sewer",
  empresas_neta: "Net change, companies", vejez: "Old-age dependency ratio", atn_hab: "ATN per resident", transf_no_aut_hab: "Non-automatic transfers",
  apoyo_gobierno: "Backed government in Congress", apoyo_presupuesto: "Backed budget in Congress", voto_oficialismo_2023: "Governing ticket vote", voto_milei_2023: "Milei runoff vote",
  extranjeros: "Foreign-born", otra_provincia: "Born in other provinces", empleo_publico: "Provincial admin. positions", gas_red: "Piped gas cooking",
  alquila: "Renter households", ocupados_construccion: "Construction workers", empleo_construccion: "Registered construction jobs", auh: "AUH child allowance",
  internet_fijo: "Internet connections", velocidad: "Internet speed", escolarizacion: "Enrolled in secondary school"};
Object.keys(ROTULOS).forEach(k => { if (!IND[k]) throw new Error(`datina, inglés: el rótulo corto de ${k} no es de ningún indicador de Cruces`); });
[16, 18, 20, 26, 30, 34].forEach(n => { const v = Object.entries(IND).map(([k, [, en]]) => (en.length > n && ROTULOS[k] || en).slice(0, n)), d = v.find((x, i) => v.indexOf(x) !== i);
  if (d) throw new Error(`datina, inglés: dos indicadores de Cruces quedan iguales cortados a ${n} letras: "${d}" (ROTULOS en scripts/en/partes/cruces.js)`); });
// en medio de una oración, la inicial en minúscula, salvo los nombres propios
const minus = s => /^(National|Universal)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const rel = pos => pos ? "positive" : "negative";
EN.anotar("TXP:cruces", () => EN.textos("cruces", {
  meta,
  nom,
  corto,
  rotulo: (id, t, n) => (t.length > n && ROTULOS[id] || t).slice(0, n),
  region: r => ({CABA: "Buenos Aires City", Pampeana: "Pampas", NOA: "Northwest", NEA: "Northeast"})[r] || r,
  pMenor: "below 0.001",
  sinCero: t => t.replace("-0.0", "0.0"),
  sinSeries: "The yearly data could not be loaded.",
  serieDesde: a => ` (yearly since ${a})`,
  sugerencia: (a, b) => `${a} and ${minus(b)}`,
  volverASumar: n => `Add ${n} back`,
  fueraDe: ns => `Left out of the calculation: ${lista(ns)}.`,
  ultimo: "Latest figure",
  pausar: "Pause",
  reproducir: "Play",
  evolucion: a => `See the change since ${a}`,
  hastaCuatro: "With 24 cases, you can add up to four explanatory variables.",
  dispersion: (x, y) => `Scatter plot of ${minus(x)} and ${minus(y)} by province`,
  eje: m => `${m.nombre}: ${m.unidad}`,
  punto: (n, x, vx, y, vy, fuera) => `${n}. ${x}: ${vx}. ${y}: ${vy}. ${fuera ? "Left out of the calculation: select it to add it back" : "Select it to leave it out of the calculation"}`,
  recta: arriba => `${arriba ? "Above" : "Below"} the line`,
  tamano: "Size: population",
  pocas: "At least five jurisdictions with data are needed to calculate the relationship.",
  cifras: ["Jurisdictions", "Pearson's r", "R²", "Spearman's ρ", "P-value"],
  logaritmo: (x, y) => `Calculated on the logarithm of ${x && y ? "both axes" : x ? "the horizontal axis" : "the vertical axis"}`,
  relacion: (n, r, rTx, nula, x, y) => `Across ${n} jurisdictions, the relationship is ${fuerza(r)} and ` + (nula ? "shows no clear trend"
    : `${rel(r > 0)}: jurisdictions with higher values for “${x}” tend to have ${r > 0 ? "higher" : "lower"} values for “${y}”`) + ` (r = ${rTx}). `,
  azar: (claro, pTx) => claro ? `A relationship like this is unlikely to appear by chance alone (p-value ${pTx}). `
    : `With so few cases, a relationship of this size can appear by chance (p-value ${pTx}), so this result is not enough to say that a relationship exists. `,
  rangos: rhoTx => `Spearman's rank correlation is ${rhoTx}: the difference suggests that the result is affected by a few extreme cases or a nonlinear pattern. `,
  mueve: (n, r2, r2Tx, cambia) => `${n} is the jurisdiction that moves the line the most: without it, r would be ${r2Tx}${cambia ? ` and the relationship would become ${fuerza(r2)}` : ""}. `,
  periodos: (x, y) => `The data cover different periods. ${x.nombre}: ${x.periodo}. ${y.nombre}: ${y.periodo}. `,
  delAnio: a => ` The chart shows ${a}: the values are for that year and may differ from the latest figure, which for some indicators is an average of several years.`,
  masArriba: "Furthest above the line",
  masAbajo: "Furthest below the line",
  jurisdiccion: "Jurisdiction",
  regionCol: "Region",
  fueraCelda: " (left out of the calculation)",
  sinDato: "n/a",
  // (cada ficha dice el nombre del INDEC la primera vez que lo nombra)
  fuentes: (x, y) => [x, y].map(m => `${m.nombre}: ${m.unidad}, ${m.periodo}. Source: ${m.fuente}.`).join(" ").replace("INDEC", "INDEC (National Institute of Statistics and Censuses)"),
  matriz: "Correlation matrix of the provincial indicators. Use the arrow keys to move from one cell to another and Enter to see the scatter plot of that pair",
  celda: (a, b, rTx) => `${a} and ${minus(b)}: r ${rTx}`,
  celdaTip: (a, b, rTx, n, pTx) => `<b>${a}</b> and <b>${minus(b)}</b><br>r = ${rTx}, ${n} jurisdictions<br>p-value ${pTx}<br>Click or tap to see the scatter plot`,
  matrizNota: (n, sig, total, porAzar) => `Each cell is the Pearson correlation between two indicators across the ${n} jurisdictions included. It runs from −1, in red (when one goes up, the other goes down), to 1, in blue (when they go up together). ` +
    `Pairs with a p-value below 0.05 are in bold: ${sig} of ${total}. With so many pairs, about ${porAzar} can look significant by chance alone, so check each one in the scatter plot before drawing conclusions. Click or tap a cell to see its scatter plot.`,
  elegiUna: "Choose at least one explanatory variable.",
  sinModelo: "The model cannot be estimated with these variables: there are too few cases, or two variables measure nearly the same thing.",
  multiCols: ["Variable", "Standardized coefficient", "95% interval", "P-value", "VIF"],
  intervalo: (lo, hi) => `${lo} to ${hi}`,
  modelo: (n, k, r2, y, r2a, pTx) => `Across ${n} jurisdictions, the model with the ${k === 1 ? "variable" : `${k} variables`} you chose reproduces ${r2}% of the differences between provinces in “${y}” (adjusted R² ${r2a}, model p-value ${pTx}). `,
  claras: (sig, k) => {
    const una = sig.length === 1;
    if (!sig.length) return k > 1 ? "Once the others are taken into account, no variable on its own shows a relationship that can be told apart from chance. "
      : "The variable you chose does not show a relationship that can be told apart from chance. ";
    return `${k > 1 ? "With the other variables held constant, t" : "T"}he relationship${una ? "" : "s"} with ${lista(sig.map(([n, pos]) => `“${n}” (${rel(pos)})`))} ` +
      `${una ? (k > 1 ? "is still clear: a relationship like it is" : "is clear: a relationship like it is") : "are still clear: relationships like them are"} unlikely to appear by chance alone. `;
  },
  vif: "Some explanatory variables overlap a great deal (VIF above 5): their separate coefficients are not reliable. ",
  muchas: "With so few cases, more than three explanatory variables make the estimate unstable. ",
}));
})();
