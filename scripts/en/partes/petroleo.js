// La página Petróleo y gas en inglés (docs/roadmap/INGLES.md, etapa 4): lo que escribe el código en sus fichas, con la redacción de un
// medio de datos en inglés y los mismos datos que el castellano (scripts/partes/petroleo.js y datina.js). Ninguna cifra va escrita a mano.
// 03 lo publica en sitio/en/partes/petroleo.js y lo pide sitio/en/petroleo.html después de nucleo.js y comun.js, antes de datina.js. Los
// textos fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus
// rótulos de TXP.petroleo (y el mapa de los pozos, de TXP.petroleo.mapa, que en castellano es POZOS_TX de datina.js).
(() => {
const {per, nom, mes, lista, cambio, val, art} = EN;
// "21st", "15th"
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"})[n % 10] || "th");
const usd = v => `US$${n0(v)} million`;
// el saldo dicho en una oración (saldoTx en datina.js)
const saldoEn = v => v >= 0 ? `a surplus of ${usd(v)}` : `a deficit of ${usd(-v)}`;
// las cuencas, sin "la del": "Neuquén (80.6%), Golfo San Jorge (16.8%)..." (cuencasTxt en datina.js)
const CUENCA = {neuquina: "Neuquén", gsj: "Golfo San Jorge", austral: "Austral", noroeste: "Northwest", cuyana: "Cuyo"};
const cuencas = c => lista(Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${CUENCA[k]} (${pct(v)})`));
// la cuenca de un área, como la escribe la tabla ("Neuquina", "Golfo San Jorge")
const CUENCA_AREA = {Neuquina: "Neuquén", "Golfo San Jorge": "Golfo San Jorge", Austral: "Austral", Noroeste: "Northwest", Noreste: "Northeast", Cuyana: "Cuyo"};
const cuencaArea = c => `the ${CUENCA_AREA[c] || c} Basin`;
const bblF = v => v >= 100 ? n0(v) : n1(v);
// dónde está un área: "in Neuquén" u "offshore, under federal jurisdiction"
const dondeArea = (t, largo) => t === "Mar argentino" ? (largo ? "offshore, more than 12 nautical miles from the coast" : "offshore") : "in " + nom(t);
const TIPO_POZO = {"Petróleo": "oil", Gas: "gas", Otro: "other"};
const NOMBRE_TIPO = {Convencionales: "Conventional", Shale: "Shale", Tight: "Tight"};
const ncFrase = (nc, casi) => nc >= 99.95 ? "all from unconventional formations" : casi && nc >= 95 ? "almost all from unconventional formations"
  : nc > 0 ? `${pct(nc)} from unconventional formations` : "all from conventional formations";

// las interpretaciones que están en LEAD del núcleo, con sus vistas (TX las toma de acá: se evalúa después)
EN.anotar("LEAD", () => {
  const PG = R.petroleo, CN = R.construccion;
  return {
    petroleo: v => v === "cuenca"
      ? `In ${per(PG.mes)}, oil came from five basins: ${cuencas(PG.cuencas_pet)}. The Neuquén Basin covers Neuquén and parts of Mendoza, Río Negro and La Pampa.`
      // la cifra destacada ya dice la producción del último mes: el texto empieza por lo que va del año
      : `From January through ${mes(PG.ytd.pet.mes)} ${PG.ytd.pet.anio}, oil production ${cambio(PG.ytd.pet.var)} from the same months of ${PG.ytd.pet.anio - 1}. ` +
        `In ${per(PG.mes)}, ${pct(PG.pct_nc)} came from unconventional wells: ${pct(PG.pct_shale)} from shale and the rest from tight formations. ` +
        `The lowest annual average in the series, which begins in ${PG.anio_ini}, was in ${PG.anio_min}, at ${n0(PG.kbd_min)} thousand barrels a day.`,
    gas: v => v === "cuenca"
      ? `In ${per(PG.mes)}, gas came from these basins: ${cuencas(PG.cuencas_gas)}. The Austral Basin includes the offshore fields off Tierra del Fuego.`
      : `From January through ${mes(PG.ytd.gas.mes)} ${PG.ytd.gas.anio}, natural gas production ${cambio(PG.ytd.gas.var)} from the same months of ${PG.ytd.gas.anio - 1}. ` +
        `In ${per(PG.mes)}, ${pct(PG.pct_gas_nc)} came from unconventional wells. ` +
        `The average for ${PG.anio_ult} was ${n1(PG.gas_ult)} million cubic meters a day, and the lowest annual average in the series was in ${PG.anio_min_gas}, at ${n1(PG.gas_min)}.`,
    "hidro-provincias": v => {
      const fila = c => T.hidrocarburos_provincias.find(r => r.territorio === c) || {};
      if (v === "gas_mmm3d") {
        const t = fila(PG.top_gas);
        return `From ${per(PG.v_desde)} through ${per(PG.v_hasta)}, ${nom(PG.top_gas)} produced ${pct(PG.top_gas_pct)} of the country's gas: ${n1(t.gas_mmm3d)} million ` +
          `cubic meters a day, compared with ${n1(t.gas_mmm3d_antes)} in the same months ten years earlier. Offshore fields under federal jurisdiction accounted for ${pct(PG.mar_gas_pct)}.`;
      }
      // la cifra destacada ya dice la parte de la primera provincia: el texto empieza por lo que produjo y diez años antes
      return `From ${per(PG.v_desde)} through ${per(PG.v_hasta)}, ${nom(PG.top)} produced ${n0(PG.top_kbd)} thousand barrels of oil a day, compared with ` +
        `${n0(PG.top_antes)} thousand in the same months ten years earlier. ${nom(PG.segundo)}, the second-largest producer, produced ${n0(PG.segundo_kbd)} thousand, ` +
        `compared with ${n0(PG.segundo_antes)} thousand. In all, ${PG.n_prov} provinces produce oil or gas, in addition to the offshore fields under federal ` +
        `jurisdiction. The Vaca Muerta formation accounted for ${pct(PG.vm_pct)} of the country's oil.`;
    },
    "areas-hidro": v => {
      const gas = v === "gas", t = gas ? PG.areas_gas_top : PG.areas_pet_top;
      const cant = x => gas ? `${n1(x)} million cubic meters of gas a day` : `${kbdF(x)} thousand barrels of oil a day`;
      return `In ${PG.areas_anio}, ${PG.areas_n} concession areas produced oil or gas. Half of the country's ${gas ? "gas" : "oil"} came from ` +
        `${gas ? PG.areas_n50_gas : PG.areas_n50_pet} of them${gas ? `, and the ten largest producers accounted for ${pct(PG.areas_top10_gas)}` : ""}. ` +
        `The largest was ${tituloArea(t.nombre)}, ${dondeArea(t.territorio)}, with ${cant(t.v)}, or ${pct(t.pct)} of the national total, ${ncFrase(t.nc, true)}. ` +
        (t.antes > 0 ? `In ${PG.areas_anio - 10}, it produced ${cant(t.antes)}.` : `In ${PG.areas_anio - 10}, it was not producing.`);
    },
    "empresas-hidro": v => {
      const e = [...T.hidrocarburos_empresas].filter(r => r.nombre !== "Otras empresas").sort((a, b) => b.pct_gas - a.pct_gas);
      const grupo = "The same business group can appear in more than one bar, because it can report under more than one legal entity.";
      return v === "pct_gas"
        ? `From ${per(PG.v_desde)} through ${per(PG.v_hasta)}, the company that produced the most gas was ${e[0].nombre}, with ${pct(e[0].pct_gas)} of the ` +
          `national total, followed by ${e[1].nombre} (${pct(e[1].pct_gas)}) and ${e[2].nombre} (${pct(e[2].pct_gas)}). ${grupo}`
        // la cifra destacada ya dice la parte de la primera empresa: el texto empieza por cuántas declararon producción
        : `From ${per(PG.v_desde)} through ${per(PG.v_hasta)}, ${PG.n_empresas} companies reported oil production. The ${PG.emp_n} in the chart ` +
          `accounted for ${pct(100 - PG.emp_resto_pct)}. ${grupo}`;
    },
    // la cifra destacada ya dice los puestos del trimestre: el texto empieza por cómo cambiaron en un año
    "empleo-hidro": () => `In ${per(CN.emp_trim)}, registered private-sector jobs in oil and gas extraction and related services ${cambio(CN.pet_emp_var)} ` +
      `from ${per(CN.emp_trim_ant)}, in the provinces with data for both quarters. ${nom(CN.pet_emp_top)} is the province with the most jobs: ` +
      `${n0(CN.pet_emp_top_v)}. Buenos Aires City appears in the chart because the registry counts each job in the province where the company ` +
      `registers its workers, which may not be where the oil field is.`,
    regalias: v => v === "usd_crudo_hab"
      ? `In ${PG.reg_usd_anio}, crude oil royalties totaled ${usd(PG.reg_usd_total)}. In ${nom(PG.reg_usd_top)}, they amounted to US$${n0(PG.reg_usd_top_hab)} per resident. ` +
        `From ${PG.reg_usd_ini} through ${PG.reg_usd_anio}, the highest year was ${PG.reg_usd_max_anio}, with ${usd(PG.reg_usd_max)}.`
      // la cifra destacada ya dice la provincia donde más pesan: el texto empieza por cuántas superan cada umbral
      : `In ${PG.reg_anio}, royalties made up 10% or more of total revenue in ${PG.reg_n_10} provinces and between 1% and 10% in another ${PG.reg_n_1 - PG.reg_n_10}. ` +
        `In the remaining ${24 - PG.reg_n_1} jurisdictions, they were less than 1%. The percentage includes all royalties: those from oil and gas, ` +
        `as well as mining and hydroelectric royalties.` + atrasadas(PG),
    reservas: v => v === "horizonte"
      // la cifra destacada ya dice los años de petróleo: la vista empieza por los de gas
      ? `At ${PG.res_anio} production rates, proved gas reserves would last ${n1(PG.res_hor_gas)} years. ` +
        `In ${PG.res_ini}, oil reserves would have lasted ${n1(PG.res_hor_pet_ini)} years and gas reserves ${n1(PG.res_hor_gas_ini)}.`
      : v === "gas"
      ? `As of December 31, ${PG.res_anio}, proved gas reserves stood at ${n0(PG.res_gas)} billion cubic meters, ${n1(PG.res_hor_gas)} years of production ` +
        `at that year's rate. Of the total, ${pct(PG.res_nc_gas)} was unconventional and ${pct(PG.res_nq_gas)} was in Neuquén. In ${PG.res_ini}, they stood at ` +
        `${n0(PG.res_gas_ini)} billion.`
      // la cifra destacada ya dice los años de producción: el texto empieza por el volumen
      : `As of December 31, ${PG.res_anio}, proved oil reserves stood at ${n0(PG.res_pet)} million cubic meters, about ${n0(PG.res_bbl * 1000)} million barrels. ` +
        `They ${PG.res_var_pet >= 0 ? "rose" : "fell"} ${pct(Math.abs(PG.res_var_pet))} from ${PG.res_anio_ant}. Of the total, ${pct(PG.res_nc_pet)} was unconventional ` +
        `and ${pct(PG.res_nq_pet)} was in Neuquén. Gas reserves would last ${n1(PG.res_hor_gas)} years of production.`,
    // la cifra destacada ya dice el saldo: el texto empieza por las exportaciones y las importaciones
    "balanza-energetica": () => `In ${PG.bal_anio}, Argentina exported ${usd(PG.bal_expo)} in fuels and energy and imported ${usd(PG.bal_impo)} in fuels and lubricants. ` +
      (PG.bal_def_n ? `From ${PG.bal_def_desde} through ${PG.bal_def_hasta}, the balance was negative in ${PG.bal_def_n} of ${PG.bal_def_hasta - PG.bal_def_desde + 1} years. ` +
        `The largest deficit was in ${PG.bal_def_max_anio}: ${usd(PG.bal_def_max)}. ` : "") +
      `From January through ${mes(PG.bal_ytd.mes)} ${PG.bal_ytd.anio}, the balance was ${saldoEn(PG.bal_ytd.saldo)}, and exports ${cambio(PG.bal_ytd_expo.var)} ` +
      `from the same months of ${PG.bal_ytd.anio - 1}.`,
    "mundo-petroleo": v => {
      const m = PG.mundo, q = m.neuquen, eia = "According to estimates by the U.S. Energy Information Administration (EIA)";
      return v === "gas_bcm"
        ? `${eia}, Argentina was the world's ${ord(m.gas_bcm.puesto)}-largest natural gas producer in ${m.gas_bcm.anio}, with ${n1(m.gas_bcm.arg)} billion cubic meters, ` +
          `${pct(m.gas_bcm.pct)} of the world total.`
        // la cifra destacada ya dice el puesto: el texto empieza por cuánto produce y qué parte del mundo es
        : `${eia}, Argentina produced ${n0(m.crudo_kbd.arg)} thousand barrels of oil a day in ${m.crudo_kbd.anio}, ${pct(m.crudo_kbd.pct)} of the world total.` +
          (m.crudo_kbd.anio === PG.anio_ult ? ` The Secretariat of Energy, whose figures are used in the rest of this page, records ${n0(PG.kbd_ult)} thousand: ` +
            `the EIA estimates every country with the same method.` : "") +
          (q ? ` If Neuquén were a country, its ${n0(q.kbd)} thousand barrels a day would rank ${ord(q.puesto)} in the world, between ${art(val(q.arriba))} and ` +
            `${art(val(q.abajo))}.` : "");
    },
    // productividad de los pozos de Vaca Muerta por año de inicio: años completos
    productividad: v => v === "metro"
      ? `Per 1,000 meters of horizontal lateral, wells that started producing in ${PG.cos_ult} yielded ${n0(PG.bpm_ult)} barrels of oil in their first year. ` +
        (PG.bpm_ult < PG.bpm_max ? `The peak was for wells from ${PG.bpm_max_anio}, at ${n0(PG.bpm_max)}. Wells from ${PG.cos_ult} are longer ` +
          `(${n0(PG.rama_m_ult)} meters of lateral on average, compared with ${n0(PG.rama_m_bpm_max)}), but each meter yielded ${pct(-PG.bpm_var)} less.`
          : `It is the highest figure since ${PG.rama_desde}.`)
      : v === "curvas"
      ? `Each line adds up, month by month, the oil an average well produced from the time it started, by the year it started. After 12 months, a well ` +
        `from ${PG.cos_ult} had produced ${n0(PG.curva12_ult)} thousand barrels of oil, and one from ${PG.curvas[0]}, ${n0(PG.curva12_ini)} thousand.`
      // la cifra destacada ya dice lo que sacó un pozo del último año: el texto empieza por cuántos pozos empezaron ese año y por el máximo
      : `In ${PG.cos_ult}, ${n0(PG.cos_pozos_ult)} shale oil wells started producing in Vaca Muerta.` +
        (PG.cos_max !== PG.cos_ult ? ` The wells that produced the most oil in their first 12 months were those from ${PG.cos_max}, an average of ` +
          `${n0(PG.cos_kbbl_max)} thousand barrels each.` : ` They produced more oil in their first 12 months than the wells of any year since ${PG.cos_ini}.`) +
        ` The series ends in ${PG.cos_ult} because not all the wells that started later have completed 12 months of production.`,
  };
});
// las jurisdicciones que todavía no publicaron el año de las regalías
const atrasadas = PG => Object.keys(PG.reg_atrasadas).length
  ? ` The figure for ${lista(Object.entries(PG.reg_atrasadas).map(([p, a]) => `${nom(p)} is for ${a}`))}, the latest year published.` : "";

// lo de la parte de esta página (scripts/partes/petroleo.js), después de correrla: sus interpretaciones (la parte las suma a LEAD después de
// que el inglés reemplazó LEAD), sus notas y los textos de sus gráficos
EN.anotar("petroleo", () => {
  const PG = R.petroleo;
  Object.assign(LEAD, {
    pozos: () => {
      const p = T.pozos_provincias.find(r => r.territorio === PG.pozos_top) || {};
      return `In ${per(PG.pozos_mes)}, ${n0(PG.pozos)} wells produced oil or gas. The ${n0(PG.pozos_shale)} shale wells, ${pct(PG.pct_pozos_shale)} of the total, ` +
        `produced ${pct(PG.pct_pet_shale_pozos)} of the oil. On average, a shale well produced ${n0(PG.bpd_shale)} barrels of oil a day and a conventional one, ` +
        `${n1(PG.bpd_conv)}. ${nom(PG.pozos_top)} is the province with the most producing wells: ${n0(PG.pozos_top_n)}, ${n0(p.convencional)} of them conventional.`;
    },
    // fracturas y pozos terminados: años completos, el último puede subir porque las empresas informan con demora
    fracturas: v => v === "rama"
      ? `The horizontal lateral is the section of the well that runs horizontally through the formation. From ${PG.dv_ini} to ${PG.fr_ult}, the average lateral ` +
        `of Vaca Muerta wells became ${n1(PG.dv_rama_ult / PG.dv_rama_ini)} times longer: from ${n0(PG.dv_rama_ini)} to ${n0(PG.dv_rama_ult)} meters.`
      : v === "etapas_pozo"
      ? `Each Vaca Muerta well fractured in ${PG.fr_ult} had an average of ${n1(PG.dv_etapas_ult)} frac stages and ${n0(PG.dv_arena_ult)} metric tons of sand. ` +
        `In ${PG.dv_ini}, the averages were ${n1(PG.dv_etapas_ini)} stages and ${n0(PG.dv_arena_ini)} tons.`
      // la cifra destacada ya dice las etapas del último año y la parte de Vaca Muerta: el texto empieza por cuánto cambiaron
      : `In ${PG.fr_ult}, there were ${PG.fr_var >= 0 ? pct(PG.fr_var) + " more" : pct(-PG.fr_var) + " fewer"} frac stages than in ${PG.fr_ult - 1}` +
        `${PG.fr_record ? ", the highest number in the series," : ""} and ${PG.fr_veces} times as many as in ${PG.fr_ini}. Each stage is a section of the ` +
        `well's horizontal lateral that is fractured separately. In all, ${n1(PG.fr_arena_mt)} million metric tons of sand were pumped.`,
    "pozos-terminados": v => v === "prov"
      ? `From ${per(PG.pt_v_desde)} through ${per(PG.pt_mes)}, ${n0(PG.pt_12m)} oil and gas wells were completed, ` +
        `${PG.pt_12m >= PG.pt_12m_ant ? n0(PG.pt_12m - PG.pt_12m_ant) + " more" : n0(PG.pt_12m_ant - PG.pt_12m) + " fewer"} than in the previous 12 months. ` +
        `${nom(PG.pt_top)} accounted for ${pct(PG.pt_top_pct)}, with ${n0(PG.pt_top_n)} wells.`
      // la cifra destacada ya dice los pozos del último año y el máximo: el texto empieza por los tipos de pozo
      : `Of the oil and gas wells completed in ${PG.pt_anio}, ${n0(PG.pt_explot)} were development wells, ${n0(PG.pt_explor)} were exploration or appraisal ` +
        `wells and the rest were service wells.` + (PG.pt_total < PG.pt_max ? "" : ` More wells were completed in ${PG.pt_anio} than in any other year in the series.`),
    // la cifra destacada ya dice los pozos en producción y la parte de Neuquén: el texto empieza por todos los que produjeron alguna vez
    "mapa-pozos": v => `Since ${PG.map_ini}, ${n0(PG.map_n)} unconventional wells have produced oil or gas. Of those still producing in ${per(PG.map_mes)}, ` +
      `${n0(PG.map_shale)} were shale wells and ${n0(PG.map_tight)} were tight wells. The areas with the most producing wells are ` +
      `${lista(PG.map_top_areas.map(([a, n]) => `${tituloArea(a)} (${n0(n)})`))}.` +
      (v === "pais" && PG.map_otras.length ? ` Outside the Neuquén Basin, there are producing unconventional wells in ${lista(PG.map_otras.map(([p, n]) => `${nom(p)} (${n0(n)})`))}.` : ""),
  });
  const mar = "“Federal offshore” means fields at sea more than 12 nautical miles from the coast, which belong to the national government";
  EN.notas({
    fracturas: LEAD.fracturas("etapas"),
    "fracturas-nota": `Fracturing jobs that companies report to the Secretariat of Energy (Annex IV), counted by the year each one began, in unconventional ` +
      `formations. Companies report with a lag, so the figures for ${PG.fr_ult} may still rise. The horizontal lateral and the stages per well are averages ` +
      `for Vaca Muerta wells by the year of their first fracturing job, and the lateral counts only the wells that report it. The source notes that the data ` +
      `is preliminary and subject to revision.`,
    "pozos-terminados": LEAD["pozos-terminados"]("anio"),
    "mapa-pozos": LEAD["mapa-pozos"]("cuenca"),
    "mapa-pozos-nota": `Each dot is an unconventional well that has produced oil or gas at some point, according to the per-well production data of ` +
      `Chapter IV, at the location the Secretariat of Energy reports (for a few wells, the latitude and longitude are swapped and have been corrected). ` +
      `The color shows the year the well started producing, and wells that did not produce in ${per(PG.map_mes)} are lighter. The areas are the production ` +
      `concessions, with simplified boundaries: hovering over or tapping an area shows what it produced in ${PG.areas_anio}. The Neuquén Basin view covers ` +
      `Neuquén, Río Negro, Mendoza and La Pampa. The well counts in the text come from the same Secretariat of Energy summary used by the chart of producing ` +
      `wells, so the two match. The list with the location of each well is downloaded separately and may include a few more or fewer wells.`,
    "productividad-nota": `Vaca Muerta shale wells that the Chapter IV per-well production data classifies as oil wells, by the year of their first month ` +
      `of production. The first year is the 12 months from that start, and months with no report count as zero. Only start years in which every well already ` +
      `has 12 months of history are shown (the data runs through ${mes(+PG.cos_ult_nc.slice(5, 7))} ${PG.cos_ult_nc.slice(0, 4)}). The horizontal lateral comes ` +
      `from the fracturing data: per 1,000 meters, only the wells that report it are counted, starting in ${PG.rama_desde}, the first year with at least 50. ` +
      `The curves follow each start year as long as at least 80% of its wells have that many months of history.`,
    "pozos-terminados-nota": `Completed wells by type, according to the Secretariat of Energy. By province, the most recent 12 months, ` +
      `${per(PG.pt_v_desde)} through ${per(PG.pt_mes)}.` +
      (T.pozos_terminados_provincias.some(r => r.codigo_indec === "mar") ? ` “Federal offshore” means wells at sea more than 12 nautical miles from the coast, under federal jurisdiction.` : ""),
    "petroleo-nota": `Production that companies report under Chapter IV of Secretariat of Energy Resolution 319/1993, which the Secretariat publishes in ` +
      `cubic meters. To convert it to barrels a day, each month's number of days is used, along with the same factor the Secretariat applies in its series, ` +
      `${n2(PG.bbl)} barrels per cubic meter. Shale and tight are the two forms of unconventional production defined by Law 27,007: shale oil comes from ` +
      `shale rock and tight oil from low-permeability sandstone. The latest month may change when late reports come in.`,
    "gas-nota": `Million cubic meters a day: each month's production, which the Secretariat of Energy publishes in thousand cubic meters, divided by its number ` +
      `of days. Tight gas comes from low-permeability sandstone and shale gas from shale rock (Law 27,007). The latest month may change when late reports come in.`,
    "hidro-provincias-nota": `Average for the 12 months, in thousand barrels of oil and million cubic meters of gas a day. ${mar} (the source calls them ` +
      `Estado Nacional). Hovering over or tapping a bar shows the share of the national total, the unconventional share and production in the same months ` +
      `ten years earlier, ${per(PG.v10_desde)} through ${per(PG.v10_hasta)}.`,
    "areas-hidro-nota": `Annual average, in thousand barrels of oil and million cubic meters of gas a day, based on what companies report for each ` +
      `concession area under Chapter IV. The company shown for each area is the one that reported most of its production in ${PG.areas_anio}. Unconventional ` +
      `means production from shale and tight formations, and conventional is the rest. “Federal offshore” means areas at sea more than 12 nautical miles ` +
      `from the coast, which belong to the national government. ` +
      (PG.areas_incompletos.length ? `In ${lista(PG.areas_incompletos.map(String))}, the source has at least one month that falls short of 99% of the ` +
        `national total: in those years, an area's production may be somewhat understated. ` : "") +
      `Choose an area from the list to see what it produced each year since ${PG.areas_ini}. If you chose a province under Your province, its areas are ` +
      `highlighted among the 15 largest producers.`,
    pozos: LEAD.pozos(),
    "pozos-nota": `Wells that reported oil or gas production in the month. Oil production per well divides the month's oil by the days in the month and by ` +
      `the wells that produced oil, so a well that produced on only some days lowers the average. The same well can produce both oil and gas. ` +
      `Using the Secretariat's factor, a barrel is about ${n0(1000 / PG.bbl)} liters.`,
    "empresas-hidro-nota": `Production each company reports under Chapter IV as operator of its areas: in shared areas, production is listed under the company ` +
      `that reports it. Names are shown without the corporate suffix, and the table lists them as the source publishes them. The same group can report under ` +
      `more than one legal entity. The other ${PG.n_empresas - PG.emp_n} companies that reported production accounted for ${pct(PG.emp_resto_pct)} of the oil.`,
    "empleo-hidro-nota": `Registered private-sector employees in oil and gas extraction and related services (division 11 of the activity classification), ` +
      `according to SIPA (Integrated Argentine Pension System), the social security registry, as a quarterly average. The registry assigns each job to the ` +
      `province where the employer files: that is why Buenos Aires City, where many companies have their headquarters, shows oil jobs. Provinces with few ` +
      `jobs are not shown because the Employment and Business Dynamics Observatory (OEDE) does not publish that data, to protect statistical confidentiality. ` +
      `The national series adds up the provinces with data. Jobs per 1,000 residents use the population projected by INDEC (National Institute of Statistics ` +
      `and Censuses) for ${R.anio_pob_ficha.empleo_construccion_provincias}, the year of the data.`,
    "regalias-nota": `Royalties are what companies pay the province that owns the resource for what they extract. The percentage comes from each province's ` +
      `accounts (the Ministry of Economy's savings-investment-financing format) and includes all royalties, mining and hydroelectric royalties among them, ` +
      `as a share of total revenue.` + atrasadas(PG) +
      ` The dollars per resident are only the crude oil royalties published by the Secretariat of Energy, divided by the population projected by INDEC ` +
      `(National Institute of Statistics and Censuses) for ${R.anio_pob_ficha.regalias_provincias}, the same year. The Secretariat publishes gas royalties in ` +
      `pesos, and they are not included here. Royalties from federal offshore fields, US$${n1(PG.reg_usd_mar)} million in ${PG.reg_usd_anio}, go to the national government.`,
    "reservas-nota": `Proved reserves as of December 31 that companies report to the Secretariat of Energy under Resolution SE 324/2006, through the end of the ` +
      `fields' productive life: what can be extracted with reasonable certainty with the technology and prices of the time. Since 2017, the Secretariat has ` +
      `separated conventional from unconventional reserves. Years of production divide reserves by that year's production: they are not a forecast, because ` +
      `reserves change with exploration, technology and prices.`,
    "balanza-energetica-nota": `Exports in the fuels and energy category and imports of fuels and lubricants, according to Argentine merchandise trade data ` +
      `from INDEC (National Institute of Statistics and Censuses), in millions of dollars of each year. They are two different classifications, one by product ` +
      `category and the other by economic use, but they mostly cover the same goods: crude oil, gas and fuels.`,
    "mundo-petroleo-nota": `Crude oil including condensate and dry natural gas, according to the international statistics of the U.S. Energy Information ` +
      `Administration (EIA), which estimates every country with the same method. ` +
      (PG.mundo.crudo_kbd.anio === PG.anio_ult ? `For Argentina, it estimates ${n0(PG.mundo.crudo_kbd.arg)} thousand barrels a day in ${PG.anio_ult}, and the ` +
        `Secretariat of Energy series used in the rest of the page shows ${n0(PG.kbd_ult)} thousand. ` : "") +
      `The figure for Neuquén is from the Secretariat of Energy. Gas data runs through ${PG.mundo.gas_bcm.anio}, the latest year the EIA publishes for nearly ` +
      `every country. The chart shows the countries that produce more than Argentina and some of those that follow.`,
  });
  const cantArea = (v, gas) => gas ? (v >= .1 ? `${n1(v)} million cubic meters` : n0(v * 1000) === "0" ? "less than 1,000 cubic meters" : `${n0(v * 1000)} thousand cubic meters`) + " of gas a day"
    : (v >= 1 ? `${kbdF(v)} thousand barrels` : n0(v * 1000) === "0" ? "less than one barrel" : `${n0(v * 1000)} barrels`) + " of oil a day";
  EN.textos("petroleo", {
    tipo: {conv: "Conventional", tight: "Tight", shale: "Shale"},
    cuenca: {cuyana: "Cuyo", noroeste: "Northwest", austral: "Austral", gsj: "Golfo San Jorge", neuquina: "Neuquén"},
    mesP: r => `${mes(r.mes)} ${r.anio}`, unidadPet: "thousand barrels a day", unidadGas: "million m³ a day",
    // (barrasH ya puso en inglés el nombre del lugar)
    hidroTip: (d, gas) => `<b>${d.territorio}</b><br>` + (gas ? `${n1(d.gas_mmm3d)} million m³ a day<br>${pct(d.pct_gas_pais)} of the country's gas<br>` +
      `Unconventional: ${pct(d.pct_gas_nc || 0)}<br>Ten years earlier: ${n1(d.gas_mmm3d_antes)}`
      : `${kbdF(d.pet_kbd)} thousand barrels a day<br>${pct(d.pct_pet_pais)} of the country's oil<br>Unconventional: ${pct(d.pct_pet_nc || 0)}<br>` +
        `Ten years earlier: ${kbdF(d.pet_kbd_antes)}`),
    nomProv: nom,
    cantArea,
    textoArea: (r, tot, gas) => {
      const k = gas ? "gas_mmm3d" : "pet_kbd", nc = gas ? r.pct_gas_nc : r.pct_pet_nc, p = gas ? r.pct_gas_pais : r.pct_pet_pais;
      const t = `${tituloArea(r.nombre)} is ${dondeArea(r.territorio, true)}, in ${cuencaArea(r.cuenca)}. `;
      if (!(r[k] > 0)) return t + `In ${PG.areas_anio}, it produced no ${gas ? "gas" : "oil"}.`;
      const mx = d3.greatest(tot, d => d.v);
      return t + `In ${PG.areas_anio}, it produced ${cantArea(r[k], gas)}, ${p < .05 ? "less than 0.1%" : pct(p)} of the national total, ${ncFrase(nc)}, ` +
        `and ${r.empresa} reported most of it. ` +
        (mx.anio === PG.areas_anio ? `It was the area's highest production since ${PG.areas_ini}.` : `Its highest production was in ${mx.anio}, at ${cantArea(mx.v, gas)}.`);
    },
    areaTip: (d, k, gas) => `<b>${d.territorio}</b><br>${nom(d.provNom)}, ${cuencaArea(d.cuenca)}<br>${d.empresa}<br>${cantArea(d[k], gas)}<br>` +
      `${pct(gas ? d.pct_gas_pais : d.pct_pet_pais)} of the national total<br>Unconventional: ${pct((gas ? d.pct_gas_nc : d.pct_pet_nc) || 0)}<br>` +
      `In ${PG.areas_anio - 10}: ${d[k + "_antes"] > 0 ? cantArea(d[k + "_antes"], gas) : "no production"}`,
    convencional: "Conventional", noConvencional: "Unconventional",
    sinProduccion: (r, gas) => `${tituloArea(r.nombre)} produced no ${gas ? "gas" : "oil"} from ${PG.areas_ini} through ${PG.areas_anio}.`,
    areaUnidad: (gas, chica) => gas ? (chica ? "thousand m³ of gas a day" : "million m³ of gas a day") : (chica ? "barrels of oil a day" : "thousand barrels of oil a day"),
    barriles: v => bblF(v) + " barrels",
    pozosTip: d => `<b>${d.territorio}</b><br>${bblF(d.bpd_pozo_pet)} barrels of oil a day per well<br>${n0(d.pozos_pet)} wells that produced oil<br>` +
      `${n0(d.pozos)} wells with oil or gas`,
    nombreTipo: n => NOMBRE_TIPO[n] ?? val(n),
    convencionales: "Conventional", pozos: "Wells", petroleo: "Oil", gas: "Gas",
    empTip: (d, k, gas) => `<b>${d.nombre}</b><br>${pct(d[k])} of the country's ${gas ? "gas" : "oil"}<br>` +
      (gas ? `${n1(d.gas_mmm3d)} million m³ a day` : `${kbdF(d.pet_kbd)} thousand barrels a day`),
    pais: "Argentina", ejeMil: v => n0(v / 1000) + "K", trim: r => `Q${r.trimestre} ${r.anio}`,
    empleoTip: d => `<b>${d.territorio}</b><br>${n0(d.petroleo_gas)} registered wage jobs<br>${n1(d.petroleo_gas_cada_1000)} per 1,000 residents`,
    conAnio: (t, a) => `${nom(t)} (${a})`,
    regTip: d => `<b>${d.territorio}</b><br>Royalties: ${pct(d.pct_regalias)} of total revenue in ${d.anio_aif}` +
      (d.usd_crudo_hab > 0 ? `<br>Crude oil: US$${n1(d.usd_crudo_millones)} million in ${PG.reg_usd_anio}, US$${n0(d.usd_crudo_hab)} per resident` : ""),
    anios: v => n1(v) + " years", sinSeparar: "Not separated (through 2016)", noConvencionales: "Unconventional",
    unidadReservas: gas => gas ? "billion m³" : "million m³",
    vacaMuerta: "Vaca Muerta", otrasFormaciones: "Other formations", milesEje: v => v >= 1000 ? n0(v / 1000) + "K" : n0(v), etapas: "stages",
    unidadDiseno: rama => rama ? "meters per well" : "stages per well", diseno: rama => rama ? "Horizontal lateral" : "Frac stages",
    terminadosTip: d => `<b>${d.territorio}</b><br>${n0(d.total)} wells completed<br>Development: ${n0(d.explotacion)}<br>` +
      `Exploration and appraisal: ${n0(d.exploracion + d.avanzada)}<br>Service: ${n0(d.servicio)}<br>12 months earlier: ${n0(d.total_antes)}`,
    explotacion: "Development", exploracion: "Exploration", avanzada: "Appraisal", servicio: "Service", unidadPozos: "wells",
    mil: v => n0(v) + "K", mes: r => `Month ${r.mes}`,
    unidadProd: metro => metro ? "barrels per 1,000 m of lateral" : "thousand barrels per well", primerAnio: "First year",
    cortes: c => [`Through ${c[0]}`, `${c[0] + 1}–${c[1]}`, `${c[1] + 1}–${c[2]}`, `${c[2] + 1}–${c[3]}`, `${c[3] + 1} and later`],
    // el mapa de los pozos (mapaPozos en datina.js)
    mapa: {
      nombre: (n, cuenca) => `Map of the ${n0(n)} unconventional wells ${cuenca ? "in the Neuquén Basin" : "in Argentina"} over the concession areas`,
      nomProv: nom,
      fecha: p => `${mes(+p.inicio.slice(5, 7))} ${p.inicio.slice(0, 4)}`,
      tipPozo: (p, fecha) => `<b>${p.sigla}</b><br>${p.empresa}<br>${tituloArea(p.area)} area<br>` +
        `${[p.recurso, (TIPO_POZO[p.tipo] ?? val(p.tipo).toLowerCase()) + " well"].filter(Boolean).join(", ")}<br>Started producing in ${fecha}<br>` +
        (p.act ? `In ${per(PG.map_mes)}: ${n0(p.pet_bpd)} barrels of oil and ${n1(p.gas_miles_m3d)} thousand m³ of gas a day` : `No production in ${per(PG.map_mes)}`),
      tipArea: (f, a) => `<b>${tituloArea(f.properties.nombre)}</b>` + (a ? `<br>${a.empresa}<br>In ${PG.areas_anio}: ${kbdF(a.pet_kbd)} thousand barrels of oil ` +
        `and ${n1(a.gas_mmm3d)} million m³ of gas a day` + (a.pct_pet_nc > 0 ? `<br>Unconventional: ${pct(a.pct_pet_nc)} of the oil` : "") : `<br>No production in ${PG.areas_anio}`),
    },
    exportaciones: "Exports", importaciones: "Imports", saldo: "Balance",
    nomPais: val, neuquen: "Neuquén (province)",
    mundoTip: (d, gas, q) => `<b>${d.territorio}</b><br>${gas ? n1(d.v) + " billion m³" : n0(d.v) + " thousand barrels a day"}<br>` +
      (d.puesto ? `${ord(d.puesto)} in the world` : `Argentine province: it would rank ${ord(q.puesto)}`),
  });
});
})();
