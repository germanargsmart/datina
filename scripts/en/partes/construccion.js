// La página Construcción en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio
// de datos en inglés y los mismos datos que el castellano (scripts/partes/construccion.js y datina.js). Ninguna cifra va escrita a mano. 03
// lo publica en sitio/en/partes/construccion.js y lo pide sitio/en/construccion.html después de nucleo.js y comun.js, antes de datina.js. Los
// textos fijos de las fichas y de la página van en scripts/en/textos.json, con los nombres de los insumos en "valores". Solo textos: los
// gráficos son los del castellano, que leen sus rótulos y sus cuadros de TXP.construccion.
(() => {
const {per, nom, mes, val, cambio, frente} = EN;
const pctMas = v => (v > 0 ? "+" : "") + pct(v);
// un insumo dentro de una oración (NOMBRE_INS en datina.js): el último de la lista agrupa tres
const ins = n => n.startsWith("Resto") ? "the group of faucets, seamless steel tubes and flat glass" : (s => s.charAt(0).toLowerCase() + s.slice(1))(val(n));
// los indicadores de la vivienda del censo (VIV_IND en datina.js): nombre, formato y texto
const VIV = () => {
  const CN = R.construccion, VV = CN.viv, top = k => CN.viv_top[k], low = k => CN.viv_low[k];
  return {
    pct_alquila: {nombre: "Households that rent", f: pct,
      t: () => `In the 2022 census, ${pct(VV.pct_propia)} of households owned their home. Renting was most common in ${nom(top("pct_alquila")[0])} ` +
        `(${pct(top("pct_alquila")[1])}) and least common in ${nom(low("pct_alquila")[0])} (${pct(low("pct_alquila")[1])}).`},
    pct_hacinamiento: {nombre: "Households in critical overcrowding", f: pct,
      t: () => `In the 2022 census, ${pct(VV.pct_hacinamiento)} of households had more than three people per room, what INDEC calls critical ` +
        `overcrowding. The share ranged from ${pct(top("pct_hacinamiento")[1])} in ${nom(top("pct_hacinamiento")[0])} to ` +
        `${pct(low("pct_hacinamiento")[1])} in ${nom(low("pct_hacinamiento")[0])}.`},
    pct_materiales_4: {nombre: "Households in quality IV housing", f: pct,
      t: () => `In the 2022 census, ${pct(VV.pct_materiales_4)} of households lived in a home whose floors and roofs were in the lowest of the four ` +
        `quality levels INDEC distinguishes. The share ranged from ${pct(top("pct_materiales_4")[1])} in ${nom(top("pct_materiales_4")[0])} to ` +
        `${pct(low("pct_materiales_4")[1])} in ${nom(low("pct_materiales_4")[0])}.`},
    construccion_cada_1000: {nombre: "Homes under construction per 1,000 homes", f: n1,
      t: () => `On the day of the 2022 census, there were ${n0(CN.viv_abs.en_construccion)} homes under construction, ` +
        `${n1(VV.construccion_cada_1000)} per 1,000 private homes. The highest rate was in ${nom(top("construccion_cada_1000")[0])} ` +
        `(${n1(top("construccion_cada_1000")[1])}) and the lowest in ${nom(low("construccion_cada_1000")[0])} (${n1(low("construccion_cada_1000")[1])}).`},
    pct_alquiler_venta: {nombre: "Unoccupied homes for rent or sale", f: pct,
      t: () => `On the day of the 2022 census, ${pct(VV.pct_alquiler_venta)} of private homes had no residents because they were for rent or ` +
        `sale. The highest share was in ${nom(top("pct_alquiler_venta")[0])} (${pct(top("pct_alquiler_venta")[1])}) and the lowest in ` +
        `${nom(low("pct_alquiler_venta")[0])} (${pct(low("pct_alquiler_venta")[1])}).`},
    pct_uso_temporal: {nombre: "Homes for temporary use", f: pct,
      t: () => `On the day of the 2022 census, ${pct(VV.pct_uso_temporal)} of private homes were used for vacations, weekends or as second ` +
        `homes, with no usual residents. The highest share was in ${nom(top("pct_uso_temporal")[0])} (${pct(top("pct_uso_temporal")[1])}) and ` +
        `the lowest in ${nom(low("pct_uso_temporal")[0])} (${pct(low("pct_uso_temporal")[1])}).`},
  };
};
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const CN = R.construccion;
  return {
    "obra-publica": v => v === "serie"
      ? `In ${CN.op_ult} pesos, the national government invested ${n0(CN.op_total)} billion in public works in ${CN.op_ult}: ${n0(CN.op_obras)} ` +
        `billion in its own projects and ${n0(CN.op_transf)} billion in capital transfers to provinces and municipalities. The series high was in ` +
        `${CN.op_max_anio}, at ${n0(CN.op_max)} billion, and the low in ${CN.op_min_anio}, at ${n0(CN.op_min)} billion.` +
        (CN.op_min_anio !== CN.op_ult - 1 ? ` In ${CN.op_ult - 1}, it had been ${n0(CN.op_ant)} billion.` : "")
      : `In ${CN.op_ult}, national public works assigned to a province came to ${n0(CN.op_hab_pais)} pesos per resident. ${nom(CN.op_top[0])} ` +
        `received the most per resident, ${n0(CN.op_top[1])} pesos${frente(CN.op_top[1], CN.op_hab_pais)}, and ${nom(CN.op_bajo[0])} the least, ` +
        `${n0(CN.op_bajo[1])}${frente(CN.op_bajo[1], CN.op_hab_pais)}. The National Highway Administration (Vialidad Nacional) carried out ` +
        `${pct(CN.op_vialidad_pct)} of the national government's own projects, and ${pct(CN.op_sin_pct)} of those projects have no province assigned.`,
    insumos: v => v === "var_ytd"
      ? `Between January and ${per(CN.ins_mes)}, apparent consumption rose for ${T.isac_insumos.filter(r => r.var_ytd > 0).length} of the ` +
        `${CN.ins_n} materials the ISAC tracks, compared with the same months a year earlier. The one that grew the most was ` +
        `${ins([...T.isac_insumos].sort((a, b) => b.var_ytd - a.var_ytd)[0].territorio)} (${pctMas(d3.max(T.isac_insumos, r => r.var_ytd))}) ` +
        `and the one that fell the most, ${ins([...T.isac_insumos].sort((a, b) => a.var_ytd - b.var_ytd)[0].territorio)} ` +
        `(${pctMas(d3.min(T.isac_insumos, r => r.var_ytd))}).`
      : `In the 12 months through ${per(CN.ins_mes)}, compared with the previous 12, the material that grew the most was ${ins(CN.ins_top)} ` +
        `(${pctMas(CN.ins_top_v)}) and the one that fell the most, ${ins(CN.ins_low)} (${pctMas(CN.ins_low_v)}). Apparent consumption of ` +
        `portland cement ${cambio(CN.cemento_12m)}.`,
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const CN = R.construccion;
  return {
    isac: `Between January and ${mes(CN.isac_ytd.mes)} ${CN.isac_ytd.anio}, construction activity as measured by the ISAC ${cambio(CN.isac_ytd.var)} ` +
      `from the same months of ${CN.isac_ytd.anio - 1}. Seasonally adjusted, it ${cambio(CN.isac_mes_desest)} from the previous month and ` +
      `${cambio(CN.isac_3m)} between ${per(CN.isac_3m_desde)} and ${per(CN.isac_mes)} compared with the previous three months. The seasonally ` +
      `adjusted index is ${pct(Math.abs(CN.isac_dif_max))} ${CN.isac_dif_max < 0 ? "below" : "above"} its series high, reached in ${per(CN.isac_max_mes)}.`,
    permisos: `Between January and ${mes(CN.per_ytd.mes)} ${CN.per_ytd.anio}, the floor area approved in building permits ${cambio(CN.per_ytd.var)} from the same ` +
      `months of ${CN.per_ytd.anio - 1}, and over the past 12 months, at ${n1(CN.per_12m)} million square meters, it ${cambio(CN.per_12m_var)} ` +
      `from the previous 12.`,
    hipotecas: (CN.hip_var != null ? `Adjusted for inflation, new UVA mortgage loans in ${per(CN.hip_mes)} were ${pct(Math.abs(CN.hip_var))} ` +
      `${CN.hip_var < 0 ? "lower" : "higher"} than in the same month a year earlier. ` : "") +
      `The average rate was ${pct(CN.hip_tasa)} a year plus the UVA adjustment. The month with the most lending was ${per(CN.hip_max_mes)}, with ` +
      `${n0(CN.hip_max)} billion in ${per(CN.hip_mes)} pesos. In all of ${CN.hip_anio}, lending totaled ${n0(CN.hip_anual)} billion` + (CN.hip_anual_max_anio !== CN.hip_anio
        ? `. The year with the most lending was ${CN.hip_anual_max_anio}, with ${n0(CN.hip_anual_max)} billion, and the year with the least, ` +
          `${CN.hip_anual_min_anio}, with ${n0(CN.hip_anual_min)} billion.`
        : `, the most of any year. The year with the least was ${CN.hip_anual_min_anio}, with ${n0(CN.hip_anual_min)} billion.`),
    costo: `In the 12 months through ${per(CN.costo_mes)}, the cost of building in Greater Buenos Aires rose ${pct(CN.icc_12)}, and consumer prices ` +
      `rose ${pct(CN.ipc_12)}. Materials rose ${pct(CN.mat_12)} and labor ${pct(CN.mo_12)}.`,
    vivienda: VIV().pct_alquila.t(),
  };
});
// lo de la parte de esta página (scripts/partes/construccion.js), después de correrla: su interpretación del empleo (la parte la suma a
// LEAD después de que el inglés reemplazó LEAD), sus notas y los textos de sus gráficos
EN.anotar("construccion", () => {
  const CN = R.construccion, VV = CN.viv;
  Object.assign(LEAD, {
    "empleo-construccion": v => `In ${per(CN.emp_trim)}, construction accounted for ${pct(CN.emp_pct)} of registered private-sector jobs, ` +
      `or ${n1(CN.emp_cada_1000)} jobs per 1,000 residents. Compared with ${per(CN.emp_trim_ant)}, the number of jobs ${cambio(CN.emp_var)}` +
      (v === "var_construccion" ? `, and ${CN.emp_suben} of the 24 jurisdictions had more construction jobs than a year earlier.`
        : v === "serie" ? `. The series high was ${n0(CN.emp_max)} jobs, in ${per(CN.emp_max_trim)}.`
        : `. ${nom(CN.emp_top)} had ${n1(CN.emp_top_v)} per 1,000 residents${frente(CN.emp_top_v, CN.emp_cada_1000)} and ${nom(CN.emp_low)} had ` +
          `${n1(CN.emp_low_v)}${frente(CN.emp_low_v, CN.emp_cada_1000)}.`),
  });
  const notaViv = k => `2022 census data added up from census tracts. A household is the people who share a home and food expenses. ` +
    (k === "pct_materiales_4" ? `Material quality is an INDEC classification based on the materials of the floors and roofs and whether there is ` +
      `a ceiling: quality IV means low-quality materials in both the floor and the roof. It is calculated out of households with data. ` : "") +
    `On census day, ${pct(VV.pct_sin_personas)} of private homes had no one present, and INDEC recorded the reason: temporary use, office or ` +
    `store, for rent or sale, under construction, residents who were away that day or another situation. That is why the selector shows the ` +
    `reasons separately rather than a total of empty homes: some homes with no one present have usual residents. On the map, the colors ` +
    `split the departments into five groups of the same size. If you choose a province under “Your province,” the map zooms in on it. There is ` +
    `no official statistic on home prices by provincial capital. The private sources that measure them, and what each one covers, are ` +
    `described under “Understanding the data,” at the bottom of the page.`;
  EN.notas({
    "permisos-nota": `Floor area recorded in building permits for private construction, new buildings and additions, in a list of ` +
      `${CN.per_municipios} municipalities chosen by INDEC, in thousands of square meters. It is not the national total and is not published ` +
      `by province. INDEC has compiled the series with the current list since ${per(CN.per_desde)}: series based on earlier lists are ` +
      `different samples and cannot be joined to it. The latest months are provisional. The 12-month moving average smooths out jumps from ` +
      `one month to the next.`,
    "hipotecas-nota": `Mortgage loans in purchasing power units (UVA) that banks granted each month to people and companies, according to the ` +
      `Central Bank, in billions of ${per(CN.hip_mes)} pesos, adjusted with INDEC's consumer price index, which begins in December 2016. The ` +
      `rate is the average of the month's rates, weighted by the amount of each loan. It does not include peso mortgages without UVA or dollar ` +
      `mortgages. The Central Bank does not publish mortgage loans by province: its statistics on loans by locality do not separate them from ` +
      `other loans and assign each loan to the branch that grants it.`,
    "obra-publica-nota": `Accrued spending by the National Public Administration, according to Presupuesto Abierto, the government's open budget ` +
      `portal, in ${CN.op_ult} pesos, adjusted with the GDP deflator. Own projects are the construction work the national government pays for, such as ` +
      `highways, dams or buildings, including public-private partnerships. Capital transfers are the funds the national government gives to ` +
      `provinces and municipalities for their own works and equipment, and they are also part of the “other non-automatic” transfers on the ` +
      `Political institutions page. Each expense is assigned to the province where the project is: those that span several provinces or the whole ` +
      `country have no province and count only in the national total. Per-resident figures use each year's population. It does not include ` +
      `what the national government transfers for works to state-owned companies and trust funds, which are not recorded by province.`,
    "isac-nota": `INDEC's ISAC tracks construction activity through the apparent consumption of a set of inputs, such as cement, steel, bricks, ` +
      `asphalt and paint: what is shipped to the domestic market from national production plus imports. It is an index with 2004 = 100. The ` +
      `seasonally adjusted series removes the movements that repeat every year in the same months, such as vacations, and is used to compare a ` +
      `month with the previous one. Because a single month can move a lot, the text adds the comparison of the last three months with the ` +
      `previous three, the one the UK Office for National Statistics uses for construction. Since ${CN.isac_ini}, the highest annual average ` +
      `was in ${CN.isac_anual_max} and the lowest in ${CN.isac_anual_min}. In ${CN.isac_anio_ult}, the average was ${n1(CN.isac_anual_ult)}, ` +
      `compared with ${n1(CN.isac_anual_ant)} the year before.`,
    "insumos-nota": `Change in the apparent consumption of each material (what is shipped to the domestic market from national production plus ` +
      `imports), measured with its ISAC index (2004 = 100): the 12 months through ${per(CN.ins_mes)} compared with the previous 12, or the year to ` +
      `date compared with the same months a year earlier. INDEC publishes faucets, seamless steel tubes and flat glass together because ` +
      `statistical confidentiality rules prevent it from releasing their changes separately.`,
    "empleo-construccion": LEAD["empleo-construccion"]("construccion_cada_1000"),
    "empleo-construccion-nota": `Registered private-sector employees in construction (code 45 of the industry classification), according to ` +
      `the social security registry (SIPA), quarterly average. The registry assigns each job to the province where the employer reports it, not ` +
      `where the work site is: a company based in Buenos Aires City that builds in another province counts in Buenos Aires City. It does not ` +
      `include the self-employed or unregistered employment: the 2022 census counted ${n0(CN.viv_abs.constructores)} people employed in ` +
      `construction, registered or not (in the other tab). The population is INDEC's projection for ` +
      `${R.anio_pob_ficha.empleo_construccion_provincias}, the year of the data. The figure for Buenos Aires Province combines the Greater Buenos ` +
      `Aires suburbs and the rest of the province, which the Secretariat of Labor's employment observatory (OEDE) publishes separately.`,
    trabajadores: `In the 2022 census, ${n0(CN.viv_abs.constructores)} people said they worked in construction. The percentage is calculated out of ` +
      `employed people who reported their industry. The share ranges from ${pct(CN.viv_top.pct_ocupados_construccion[1])} in ` +
      `${nom(CN.viv_top.pct_ocupados_construccion[0])} to ${pct(CN.viv_low.pct_ocupados_construccion[1])} in ` +
      `${nom(CN.viv_low.pct_ocupados_construccion[0])}. The census counts each person where they live, and the registered employment in the ` +
      `other tab counts each job where the employer reports it: that is why the two views rank the provinces differently.`,
    "trabajadores-nota": `Employed people by the activity of the company, business or institution where they work, counted where they live and ` +
      `not where the work site is. It includes registered and unregistered employees, the self-employed and employers. The percentage is ` +
      `calculated out of employed people whose industry was reported: ${pct(VV.pct_sin_rama)} did not answer, or their answer was not enough to ` +
      `classify it. On the map, the colors split the departments into five groups of the same size. If you choose a province under “Your ` +
      `province,” the map zooms in on it.`,
    "costo-nota": `INDEC's Construction Cost Index for Greater Buenos Aires: what it costs to build a set of standard reference homes, ` +
      `including materials, labor and overhead. To compare it with inflation, each index is divided by the national consumer price index and set ` +
      `to 100 in ${per(CN.costo_desde)} (the dotted line): above 100, building got more expensive than prices overall, and below 100, less. ` +
      `INDEC publishes monthly changes in the index going back to November 2015, and the site chains them (the result matches the index level ` +
      `INDEC has published since January 2022).`,
    "vivienda-nota": notaViv("pct_alquila"),
  });
  const CORTO = {"Ceramic floor and wall tiles": "Ceramic tiles", "Terrazzo and cement tiles": "Terrazzo tiles",
    "Other (faucets, tubes and glass)": "Faucets, tubes, glass", "Ceramic bathroom fixtures": "Bathroom fixtures"};
  EN.textos("construccion", {
    pais: v => `Argentina ${v}`,
    mesPer: p => per(mesPer(p)), ejeMil: v => v === 0 ? "0" : v >= 1e6 ? sin0(n1(v / 1e6)) + "M" : n0(v / 1000) + "K",
    insumo: n => val(n), cortoIns: d => CORTO[d.territorio] || d.territorio,
    notaViv,
    porMes: "Monthly", promedio12: "Moving average",
    obrasNacion: "National government projects", transferencias: "Capital transfers to provinces and municipalities",
    opUnidad: () => `billions of ${CN.op_ult} pesos`,
    opTip: d => `<b>${d.territorio}</b><br>${n0(d.total_hab)} pesos per resident<br>National government projects: ${n0(d.obras_hab)}<br>Capital ` +
      `transfers: ${n0(d.transf_hab)}`,
    original: "Original", sinEstacionalidad: "Seasonally adjusted",
    paisSerie: "Argentina", trim: r => `Q${r.trimestre} ${r.anio}`,
    empTip: d => `<b>${d.territorio}</b><br>${n0(d.construccion)} registered jobs<br>${n1(d.construccion_cada_1000)} per 1,000 residents<br>` +
      `${pct(d.pct_construccion)} of registered private-sector employment`,
    trabMapa: "People employed in construction",
    costoTotal: "Total cost", materiales: "Materials", manoObra: "Labor",
    vivInd: k => VIV()[k],
  });
});
})();
