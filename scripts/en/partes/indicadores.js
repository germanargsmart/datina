// Los indicadores en inglés (docs/roadmap/INGLES.md): el nombre, la unidad, el tema, el período y la fuente de cada uno, que llegan en castellano en los datos
// (R.cruces, R.capitales y R.capitales_eph). Lo piden Cruces y los artículos de cruces por "partes_en" de textos.json, antes que su propio archivo: un solo nombre
// por indicador (era de cruces.js hasta el 30 de diciembre de 2026). Van por indicador, con el castellano al lado: uno nuevo, o uno que cambió de nombre, de
// unidad o de fuente, es un error al cargar la página, que frena el armado. "#" es un año, que se copia del castellano.
(() => {
const {per} = EN;
const HAB = "habitantes", RES = "residents";
const HOG = ["% de los hogares", "% of households"], CONG = "deputies and senators outside the governing bloc";
const IND = {
  poblacion: ["Población", "Population", HAB, RES],
  densidad: ["Densidad de población", "Population density", "habitantes por km²", "residents per km²"],
  mortalidad_infantil: ["Mortalidad infantil", "Infant mortality", "muertes de menores de 1 año cada 1.000 nacidos vivos, promedio 3 años", "deaths of children under 1 per 1,000 live births, three-year average"],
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
  voto_oficialismo_2023: ["Voto al oficialismo nacional", "Vote for the national government's ticket", "% de los votos positivos a la fórmula del gobierno, primera vuelta presidencial", "% of votes cast for candidates, first-round presidential vote"],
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
// los de las 24 capitales de provincia, que solo usan los artículos: los del censo (R.capitales) y los de la EPH (R.capitales_eph). Uno que se llama igual que
// uno de arriba (alquila) va con su propia unidad
const CAPITALES = {
  en_departamento: ["Viviendas que son departamentos", "Dwellings that are apartments", "% de las viviendas particulares", "% of private dwellings"],
};
const CAPITALES_EPH = {
  pobreza: ["Pobreza", "Poverty", "% de las personas bajo la línea de pobreza", "% of people below the poverty line"],
  desocupacion: ["Desocupación", "Unemployment", "% de la población económicamente activa, promedio de cuatro trimestres", "% of the labor force, four-quarter average"],
  empleo: ["Tasa de empleo", "Employment rate", "% de la población, promedio de cuatro trimestres", "% of the population, four-quarter average"],
  alquila: ["Hogares que alquilan", "Households that rent", "% de los hogares, promedio de cuatro trimestres", "% of households, four-quarter average"],
};
const TEMAS = {"Población": "Population", "Salud": "Health", "Educación": "Education", "Trabajo": "Jobs", "Seguridad": "Public safety", "Naturaleza y ambiente": "Nature and environment",
  "Turismo": "Tourism", "Movilidad": "Transportation", "Condiciones de vida": "Living conditions", "Conectividad": "Connectivity", "Finanzas provinciales": "Provincial finances",
  "Política": "Politics", "Pobreza": "Poverty", "Empresas y oportunidades": "Companies and opportunities", "Migraciones": "Migration", "Gobierno": "Government", "Energía": "Energy",
  "Vivienda": "Housing", "Construcción": "Construction", "Seguridad social": "Social security"};
const OEDE = "Observatory of Employment and Business Dynamics (OEDE), Secretariat of Labor, with data from the social security registry (SIPA)";
const FUENTES = {
  "INDEC, Encuesta Permanente de Hogares": "INDEC, Permanent Household Survey (EPH)",
  "INDEC, Encuesta Permanente de Hogares, procesamiento propio de las bases": "INDEC, Permanent Household Survey (EPH), Datina's calculations from the microdata",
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
const falta = (id, que, es) => { throw new Error(`datina, inglés: ${que} de ${id} no tiene inglés o cambió: "${es}" (scripts/en/partes/indicadores.js)`); };
// los años de la unidad ("pesos de 2025 por habitante por año, promedio 2000 a 2025") se copian en orden
const conAnios = (es, m) => { const a = es.match(/\b(?:19|20)\d\d\b/g) || []; let i = 0; return m.replace(/#/g, () => a[i++]); };
const periodo = s => {
  let m;
  if ((m = s.match(/^(\d{4}), escrutinio provisorio$/))) return `${m[1]} (provisional count)`;
  if ((m = s.match(/^los presupuestos de (\d{4}) a (\d{4})$/))) return `${m[1]} through ${m[2]} budgets`;
  return /^\d{4}$/.test(s) ? s : /^\d{4} a \d{4}$/.test(s) ? EN.anios(s) : per(s, true);
};
const meta = m => {
  const es = m.unidad.replace(/\b(?:19|20)\d\d\b/g, "#"), l = [IND, CAPITALES, CAPITALES_EPH].map(o => o[m.id]).filter(e => e && e[0] === m.nombre);
  const e = l.find(x => x[2] === (x[2].includes("#") ? es : m.unidad));
  if (!e) falta(m.id, l.length ? "la unidad" : "el nombre", l.length ? m.unidad : m.nombre);
  return {...m, nombre: e[1], unidad: conAnios(m.unidad, e[3]), tema: TEMAS[m.tema] ?? falta(m.id, "el tema", m.tema), fuente: FUENTES[m.fuente] ?? falta(m.id, "la fuente", m.fuente),
    periodo: periodo(m.periodo)};
};
// en medio de una oración, la inicial en minúscula, salvo los nombres propios y las siglas (US dollars, ATN)
const minus = s => /^(?:(?:National|Universal)\b|[A-Z]{2})/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
EN.ind = {IND, meta, minus};
})();
