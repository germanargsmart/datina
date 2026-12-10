// La página Energía en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/energia.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/energia.js y lo pide sitio/en/energia.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos
// de TXP.energia.
(() => {
const {per, nom, mes, lista, frente, cambio, val, Mayus} = EN;
// lo que va del año: "From January through May 2026", o "In January 2026" con un solo mes
const hasta = (m, a) => m === 1 ? `In January ${a}` : `From January through ${mes(m)} ${a}`;
// un mes que el resumen da con su nombre en castellano ("enero"): "January"
const mesEs = s => { const i = MESES.indexOf(s); if (i < 0) throw new Error(`datina, inglés: "${s}" no es un mes (energia)`); return mes(i + 1); };
const masMenos = v => v < 0 ? "less" : "more";
const creceCae = v => `${v < 0 ? "fell" : "grew"} ${pct(Math.abs(v))}`;
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const e = R.energia, d = R.ytd.demanda, est = T.energia_estacionalidad;
  return {
    // la cifra destacada ya dice cuánto crecieron la demanda total y la actividad: el texto da la demanda del último año y la parte de los hogares
    hogares: `In ${e.anio_ult}, Argentina used ${n0(e.gwh_ult)} gigawatt-hours (GWh) of electricity, and households accounted for ` +
      `${pct(e.pct_res_ult)}. In ${e.anio_ini}, they accounted for ${pct(e.pct_res_ini)}. From ${e.anio_ini} to ${e.anio_ult}, household demand ` +
      `${creceCae(e.crec_res)}, ${e.crec_res > e.crec_emae ? "more" : "less"} than economic activity, and demand from all other users ` +
      `${creceCae(e.crec_resto)}, ${e.crec_resto > e.crec_emae ? "more" : "less"} than the economy.` +
      (d && d.anio > e.anio_ult ? ` ${hasta(d.mes, d.anio)}, total demand ${d.var >= 0 ? "rose" : "fell"} ` +
        `${pct(Math.abs(d.var))} from the same months of ${d.anio - 1}.` : ""),
    // la cifra destacada ya dice la diferencia entre el mes de más demanda y el de menos: el texto empieza por los dos picos
    meses: `Electricity demand peaks twice a year: in summer, for cooling, and in winter, for heating. On average from ` +
      `${e.meses_desde} through ${e.meses_hasta}, ${mesEs(e.mes_max)} was the month with the highest demand, at ` +
      `${n0(Math.max(...est.map(r => r.gwh)))} gigawatt-hours (GWh), and ${mesEs(e.mes_min)} the lowest, at ${n0(Math.min(...est.map(r => r.gwh)))}.`,
  };
});
// las interpretaciones que están en LEAD del núcleo, con sus vistas
EN.anotar("LEAD", () => {
  const e = R.energia, ENR = R.tarifa_luz, CN = R.construccion, VV = CN.viv;
  return {
    "gas-hogares": () => {
      const alto = topViv("pct_gas_red").slice(0, 3);
      // la cifra destacada ya dice la parte que cocina con gas de red: el texto empieza por la garrafa
      return `In the 2022 census, ${pct(VV.pct_garrafa)} of households cooked with bottled gas (garrafa). ` +
        (CN.gas_nea.length ? `In ${lista(CN.gas_nea.map(nom))}, fewer than ${Math.ceil(CN.gas_nea_max)} in 100 households cooked with ` +
          `piped natural gas. ` : "") +
        `The highest shares of households cooking with piped gas were in ${lista(alto.map(r => `${nom(r.territorio)} (${pct(r.pct_gas_red)})`))}.`;
    },
    "electricidad-provincias": v => {
      if (v === "mes") return `On average from ${e.el_est_desde} through ${e.el_ult}, households across the country used the most ` +
        `electricity in ${mesEs(e.el_mes_max)}, ${n0(e.el_mes_max_kwh)} kWh per resident, and the least in ${mesEs(e.el_mes_min)}, ` +
        `${n0(e.el_mes_min_kwh)}.`;
      // la cifra destacada ya dice el consumo del último año: la serie empieza por cuánto cambió
      if (v === "serie") return `From ${e.el_ini} to ${e.el_ult}, household electricity use per resident ${cambio((e.el_pais / e.el_pais_ini - 1) * 100)}. ` +
        `In ${e.el_ini}, it was ${n0(e.el_pais_ini)} kWh a year` +
        (e.el_max_anio === e.el_ult ? `, and the ${e.el_ult} figure is the highest in the series.` : `. The year with the highest use was ${e.el_max_anio}, at ${n0(e.el_max)}.`) +
        (e.el_min_anio !== e.el_ini ? ` The lowest was ${e.el_min_anio}, at ${n0(e.el_min)}.` : "");
      const t = e.el_top, b = e.el_bajo;
      // la cifra destacada ya dice el consumo del país: el texto empieza por las provincias de los extremos
      return `In ${e.el_ult}, households in ${nom(t[0])} used ${n0(t[1])} kilowatt-hours (kWh) per resident${frente(t[1], e.el_pais)}, ` +
        `the highest figure. Those in ${nom(b[0])} used ${n0(b[1])}${frente(b[1], e.el_pais)}, the lowest. In ${nom(e.el_res_top[0])}, ` +
        `households accounted for ${pct(e.el_res_top[1])} of electricity demand, and in ${nom(e.el_res_bajo[0])}, ${pct(e.el_res_bajo[1])}. ` +
        `The data comes from CAMMESA, the company that runs the wholesale electricity market, which reports Buenos Aires City and Buenos ` +
        `Aires Province together and does not include Tierra del Fuego.`;
    },
    "electricidad-sectores": v => {
      const P = e.els_pct, g0 = e.els_gwh_ini, g1 = e.els_gwh_ult;
      // cuánto cambió la demanda de cada categoría en el país desde el primer año
      const cb = k => { const x = (g1[k] / g0[k] - 1) * 100; return `${x < 0 ? "fell" : "grew"} ${pct(Math.abs(x))}`; };
      // la cifra destacada ya dice la parte de las industrias y los grandes comercios: la vista empieza por los hogares y los comercios
      if (v === "partes") return `In ${e.el_ult}, households used ${pct(P.res)} of the electricity CAMMESA records, and businesses and ` +
        `services ${pct(P.com)}. The share of industry and large businesses ranges from ${pct(e.els_pct_ind_top[1])} of demand in ` +
        `${nom(e.els_pct_ind_top[0])} to ${pct(e.els_pct_ind_bajo[1])} in ${nom(e.els_pct_ind_bajo[0])}. From ${e.el_ini} to ${e.el_ult}, ` +
        `household demand ${cb("res")}, demand from businesses and services ${cb("com")} and demand from industry and large businesses ${cb("ind")}.`;
      if (v === "com") {
        const t = e.els_com_top, b = e.els_com_bajo;
        return `In ${e.el_ult}, businesses, services and street lighting (users that are not households and draw less than 300 kilowatts) ` +
          `used ${n0(e.els_com)} kWh of electricity per resident nationwide, ${pct(P.com)} of demand. The highest figure was in ` +
          `${nom(t[0])}, at ${n0(t[1])}${frente(t[1], e.els_com)}, and the lowest in ${nom(b[0])}, at ${n0(b[1])}${frente(b[1], e.els_com)}.`;
      }
      const t = e.els_ind_top, b = e.els_ind_bajo;
      // la cifra destacada ya dice la parte de la demanda: el texto empieza por lo que usaron por habitante
      return `In ${e.el_ult}, industry and large businesses (those that draw 300 kilowatts or more) used ${n0(e.els_ind)} kWh of ` +
        `electricity per resident nationwide. The highest figure was in ${nom(t[0])}, at ${n0(t[1])}${frente(t[1], e.els_ind)}, and the ` +
        `lowest in ${nom(b[0])}, at ${n0(b[1])}${frente(b[1], e.els_ind)}. Where there is a large industrial plant or mine, a single ` +
        `company can account for much of a province's demand.`;
    },
    // la factura de luz: con 250 kWh, la parte del salario mínimo ya la dice la cifra destacada
    "tarifa-luz": c => `In ${per(ENR.mes)}, the monthly bill before taxes for a home that uses ${c} kWh was ${n0(ENR["f" + c])} pesos ` +
      `without a subsidy` + (ENR["s" + c] ? ` and ${n0(ENR["s" + c])} pesos with one` : "") +
      (c === "250" ? ". In " : `. Without a subsidy, that was ${pct(ENR["pct" + c])} of the minimum wage. In `) + `${per(ENR.smvm_desde)}, the bill ` +
      `without a subsidy took ${pct(ENR["pct_ini" + c])} of the minimum wage. From ${per(ENR.congelada[0])} through ${per(ENR.congelada[1])}, the bill for 250 kWh did ` +
      `not change, and with inflation its share of the minimum wage fell to ${pct(ENR.min[1])} in ${per(ENR.min[0])}. It has risen since then.`,
    subsidios: v => {
      const y = e.sub_ytd, bil = x => `${n0(x)} billion pesos`;
      // el año del dato contra el máximo y el mínimo de la serie, sin repetir un año que ya se nombró
      const extremos = (a, maxA, maxV, minA, minV, f) => maxA !== a ? ` The highest was in ${maxA}${maxA === e.sub_ini ? ", the first year with data" : ""}, at ${f(maxV)}` +
        (minA !== a ? `, and the lowest in ${minA}, at ${f(minV)}.` : ".") : minA !== a ? ` The lowest was in ${minA}, at ${f(minV)}.` : "";
      const ext = (a, maxA, maxV, minA, minV, f) => (a === minA ? `, the lowest figure in a series that begins in ${e.sub_ini}` :
        a === maxA ? `, the highest figure in a series that begins in ${e.sub_ini}` : "") + "." + extremos(a, maxA, maxV, minA, minV, f);
      const ytd = y ? ` ${hasta(y.mes, y.anio)}, adjusted for inflation, they were ${pct(Math.abs(y.var))} ` +
        `${y.var < 0 ? "lower" : "higher"} than in the same months of ${y.anio - 1}.` : "";
      // la cifra destacada ya dice la parte del PBI del último año: la vista del PBI empieza por lo que va del año
      const a = e.sub_pbi_anio, lugar = a === e.sub_pbi_min_anio ? "the lowest" : a === e.sub_pbi_max_anio ? "the highest" : "";
      return v === "pesos"
        ? `In ${e.sub_ult} pesos, the economic subsidies for energy recorded by the Secretariat of the Treasury came to ` +
          `${bil(e.sub_ult_real)} in ${e.sub_ult}` + ext(e.sub_ult, e.sub_real_max_anio, e.sub_real_max, e.sub_real_min_anio, e.sub_real_min, bil) + ytd
        : (y ? `${hasta(y.mes, y.anio)}, the economic subsidies for energy recorded by the Secretariat of the Treasury ` +
            `were ${pct(Math.abs(y.var))} ${y.var < 0 ? "lower" : "higher"} than in the same months of ${y.anio - 1}, adjusted for inflation. `
            : "Economic subsidies for energy are those recorded by the Secretariat of the Treasury. ") +
          `As a share of gross domestic product, ` + (lugar ? `the ${a} figure is ${lugar} in a series that begins in ${e.sub_ini}.` :
            `the series begins in ${e.sub_ini}.`) +
          extremos(a, e.sub_pbi_max_anio, e.sub_pbi_max, e.sub_pbi_min_anio, e.sub_pbi_min, x => pct2(x) + " of GDP");
    },
    "gas-consumo": v => {
      const y = e.gas_ytd;
      if (v === "mes") return `From ${e.gas_est_desde} through ${e.gas_est_hasta}, a residential customer used an average of ` +
        `${n0(e.gas_mes_max_m3)} cubic meters of gas in ${mesEs(e.gas_mes_max)} and ${n0(e.gas_mes_min_m3)} in ${mesEs(e.gas_mes_min)}: ` +
        `${n1(e.gas_mes_max_m3 / e.gas_mes_min_m3)} times as much in the month of highest use.` +
        (y ? ` ${hasta(y.mes, y.anio)}, the average customer used ${n0(y.m3)} cubic meters, ${pct(Math.abs(y.var))} ` +
          `${masMenos(y.var)} than in the same months of ${y.anio - 1}.` : "");
      // la cifra destacada ya dice el consumo del último año: la serie empieza por cuánto cambió
      if (v === "serie") return `From ${e.gas_ini} to ${e.gas_anio}, average gas use per residential customer ${cambio((e.gas_pais / e.gas_pais_ini - 1) * 100)}. ` +
        `In ${e.gas_ini}, it was ${n0(e.gas_pais_ini)} cubic meters a year. The year with the highest use was ${e.gas_max_anio}, at ` +
        `${n0(e.gas_max)}, and the lowest ${e.gas_min_anio}, at ${n0(e.gas_min)}. Over the same period, residential customers rose from ` +
        `${n1(e.gas_usuarios_ini / 1e6)} million to ${n1(e.gas_usuarios / 1e6)} million.`;
      const t = e.gas_top;
      // la cifra destacada ya dice el promedio del país y el de la provincia más alta: el texto empieza por la Patagonia
      return `In ${e.gas_anio}, a residential customer in ${nom(t[0][0])} used an average of ${n0(t[0][1])} cubic meters of natural gas, ` +
        `${n1(e.gas_veces_top)} times the national average, and one in ${nom(e.gas_bajo[0])} used ${n0(e.gas_bajo[1])}, the lowest figure. ` +
        `The five Patagonian provinces had ${pct(e.gas_pat_usuarios)} of residential customers and used ${pct(e.gas_pat_gas)} of residential gas.` +
        (y ? ` ${hasta(y.mes, y.anio)}, use per customer nationwide ${y.var < 0 ? "fell" : "rose"} ${pct(Math.abs(y.var))} ` +
          `from the same months of ${y.anio - 1}.` : "") +
        (e.gas_chicas.length ? ` ${lista(e.gas_chicas.map(([p]) => nom(p)))} ${e.gas_chicas.length > 1 ? "are" : "is"} left out because ` +
          `${e.gas_chicas.length > 1 ? "they have" : "it has"} fewer than ${n0(e.gas_min_usuarios)} residential customers.` : "") +
        (e.gas_sin.length ? ` ${lista(e.gas_sin.map(nom))} ${e.gas_sin.length > 1 ? "do" : "does"} not appear in the distributors' data.` : "");
    },
    centrales: v => v === "potencia"
      ? `In ${e.pot_anio}, the country's power plants had ${n0(e.pot_total)} megawatts of installed capacity: ${pct(e.pot_pct.termica)} ` +
        `thermal, ${pct(e.pot_pct.hidraulica)} hydroelectric, ${pct(e.pot_pct.nuclear)} nuclear, ${pct(e.pot_pct.eolica)} wind and ` +
        `${pct(e.pot_pct.solar)} solar. Capacity is how much power the plants can generate, not the electricity they generate in a year. ` +
        `Wind and solar together had ${n0(e.pot_renov_ult)} megawatts, compared with ${n0(e.pot_renov_ini)} in ${e.pot_ini}.`
      : `The Secretariat of Energy's list of power plants, updated in ${per(e.cen_fecha)}, has ${n0(e.cen_n)} plants: ` +
        `${n0(e.cen_tec["Térmica"])} thermal, ${n0(e.cen_tec["Solar"])} solar, ${n0(e.cen_tec["Eólica"])} wind, ` +
        `${n0(e.cen_tec["Hidroeléctrica"])} hydroelectric, ${n0(e.cen_tec["Biomasa y biogás"])} biomass or biogas and ` +
        `${n0(e.cen_tec["Nuclear"])} nuclear. The province with the most wind plants is ${nom(e.cen_top_eol[0])} (${n0(e.cen_top_eol[1])}), ` +
        `and the one with the most solar plants is ${nom(e.cen_top_sol[0])} (${n0(e.cen_top_sol[1])}).`,
  };
});
// lo de la parte de esta página (scripts/partes/energia.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("energia", () => {
  const e = R.energia;
  EN.notas({
    "gas-consumo-nota": `Gas that distributors delivered during the year to their residential customers, divided by the average number ` +
      `of those customers, according to operating data from ENARGAS, the national gas regulator. ENARGAS counts customers, not households: ` +
      `a building with a central boiler for heating or hot water is a single customer, and customers of subdistributors, which carry gas ` +
      `from a distributor's network to a group of users, are not included. It is the gas delivered each month, which does not exactly match ` +
      `what was billed. Use depends on each place's climate and on how cold each winter is, and also on the rate: Patagonia, Malargüe ` +
      `department and the Puna highlands have the cold-zone rate scheme (see Understanding the data). ` +
      (e.gas_chicas.length ? `${lista(e.gas_chicas.map(([t, u]) => `${nom(t)} (${n0(u)} customers)`))} ` +
        `${e.gas_chicas.length > 1 ? "have" : "has"} fewer than ${n0(e.gas_min_usuarios)} residential customers and ` +
        `${e.gas_chicas.length > 1 ? "are" : "is"} not compared. ` : "") +
      (e.gas_sin.length ? `${lista(e.gas_sin.map(nom))} ${e.gas_sin.length > 1 ? "do" : "does"} not appear in the distributors' data. ` : "") +
      `For reference, in Great Britain a residential meter used an average of ${n0(e.gas_ru.kwh)} kilowatt-hours of gas in ${e.gas_ru.anio}, ` +
      `weather-corrected by the source, the UK Department for Energy Security and Net Zero: about ${n0(e.gas_ru.m3)} cubic meters of ` +
      `9,300-kilocalorie gas, in a rough conversion.` +
      (e.gas_ru.ar ? ` That year, a residential customer in Argentina used ${n0(e.gas_ru.ar)} cubic meters.` : ""),
    "centrales-nota": `Plants on the Secretariat of Energy's list, with data from CAMMESA, updated in ${per(e.cen_fecha)}. The size of each ` +
      `circle is its capacity, and the ${n0(e.cen_sin_pot)} plants that do not report it (${n0(e.cen_mem_sin_pot)} of them connected to the ` +
      `wholesale electricity market) are shown as empty circles: that is why capacity is not added up by province. The national capacity ` +
      `is the figure CAMMESA publishes for each year, by technology: thermal includes combined cycles, gas turbines, steam turbines and ` +
      `diesel engines, and hydroelectric includes plants of less than 50 megawatts.` +
      (e.cen_sin_atucha1 ? ` The nuclear plants on the list are ${lista(e.cen_nuc)}, with ${n0(e.cen_nuc_mw)} megawatts. CAMMESA counts ` +
        `${n0(e.pot_nuc_mw)}: it adds Atucha I, with 362 megawatts, which the list does not include.` : ""),
    "subsidios-nota": `Current spending on economic subsidies for energy by the national nonfinancial public sector, on a cash basis, ` +
      `according to the Monthly Revenue and Spending Report that the Secretariat of the Treasury has published since ${e.sub_ini}. It is the ` +
      `official series as the Treasury publishes it: the site does not build its own definition of a subsidy. GDP is from INDEC (National Institute of Statistics and Censuses), at current ` +
      `prices. ${e.sub_ult} pesos use the GDP deflator, and the year-to-date comparison uses INDEC's consumer price index. The ` +
      `Congressional Budget Office tracks subsidies with a different criterion (it counts the national administration's accrued spending), ` +
      `and its figures can differ.`,
    "gas-hogares-nota": `The fuel the household mainly uses for cooking, according to the 2022 census. Piped natural gas reaches the home ` +
      `through a distributor's pipes. A zeppelin is an on-site bulk gas tank. On the map, each department shows the share of households that ` +
      `cook with piped natural gas, in five groups of equal size. If you choose a province in Your province, the map zooms in on it.`,
    "tarifa-luz-nota": `The fixed and variable charges of the residential category for each level of use, in the ENRE (national ` +
      `electricity regulator) rate schedule in effect each month, averaged for Edenor and Edesur. When bills were every two months, half is ` +
      `used. Until August 2022, the rate was the same for all households and the state subsidized the price of energy. Since the ` +
      `segmentation of September 2022, the line shows households without a subsidy: those with a subsidy pay less. This rate does not include ` +
      `VAT or local fees, and it applies only to the Edenor and Edesur area (Buenos Aires City and the Greater Buenos Aires suburbs). In the ` +
      `rest of the country, rates are set by provinces or municipalities.`,
    "meses-nota": `Monthly average of total demand in GWh for ${e.meses_desde}, ${e.meses_desde + 1} and ${e.meses_hasta}. The latest month ` +
      `available in the source is ${per(e.ultimo_mes)}.`,
    "electricidad-provincias-nota": `Residential demand that distributors report each month to CAMMESA, by province, divided by each year's ` +
      `population (INDEC projections from 2022 on, and before that, the population implied by the rates of the National Criminal Information ` +
      `System, SNIC). The household share is calculated over the three rate categories CAMMESA publishes: residential, commercial and ` +
      `industrial or large commercial. CAMMESA does not separate Buenos Aires City from Buenos Aires Province, so they are shown together, ` +
      `and it does not report Tierra del Fuego: the national figure is that of the other jurisdictions. The series starts in ${e.el_ini} ` +
      `because before then CAMMESA counted street lighting as residential. The latest months are provisional (the latest published is ` +
      `${per(e.el_hasta)}). If you choose Buenos Aires City or Buenos Aires Province in Your province, the chart highlights the row that ` +
      `combines them.`,
    "electricidad-sectores-nota": `Demand that distributors and large users report each month to CAMMESA, by province and rate category, ` +
      `divided by the year's population (INDEC projections). Businesses and services are distributors' customers that are not households and ` +
      `draw less than 300 kW, along with clubs and street lighting. Industry and large businesses are loads of 300 kW or more: those supplied ` +
      `by distributors and the large users that buy their energy on the wholesale market, which CAMMESA records in the province where they ` +
      `use it. That is why, where there is a large industrial plant or mine, a single company can account for much of the province's ` +
      `demand. CAMMESA does not separate Buenos Aires City from Buenos Aires Province, so they are shown together, and it does not report ` +
      `Tierra del Fuego: the national figure is that of the other jurisdictions. The latest months are provisional (the latest published ` +
      `is ${per(e.el_hasta)}).`,
  });
  EN.textos("energia", {
    tec: {termica: "Thermal", hidraulica: "Hydroelectric", nuclear: "Nuclear", eolica: "Wind", solar: "Solar", biogas: "Biomass and biogas"},
    sinMapa: "The map could not be loaded.",
    mapaNombre: n => `Map of the ${n0(n)} power plants on the Secretariat of Energy's list, by technology and capacity`,
    cenTip: c => `<b>${tituloArea(c.nombre)}</b><br>${val(c.detalle)}<br>${c.potencia_mw ? n0(c.potencia_mw) + " megawatts" : "No capacity data on the list"}` +
      `<br>${[c.departamento, c.provincia && nom(c.provincia)].filter(Boolean).join(", ")}<br>${val(c.sistema)}`,
    hogares: "Households", resto: "Other users", electricidad: "Electricity", actividad: "Economic activity",
    gasRedMapa: "Households that cook with piped natural gas",
    gasRed: "Piped natural gas", zeppelin: "Bulk gas tank (zeppelin)", garrafa: "Bottled gas", lena: "Firewood or charcoal", todoElPais: "Argentina",
    pais: v => `Argentina ${v}`, nomProv: nom, mesPer: p => per(mesPer(p)),
    gasTip: (d, antes, anio) => `<b>${nom(d.territorio)}</b><br>${n0(d.m3_usuario)} m³ per customer, ${n1(d.veces_pais)} times the national average<br>` +
      `${n0(d.usuarios)} residential customers` + (d[antes] != null ? `<br>In ${anio}: ${n0(d[antes])} m³ per customer` : ""),
    gasMeses: (t, mx, mn) => ` In ${nom(t)}, ${n0(mx[1])} cubic meters in ${mes(mx[0])} and ${n0(mn[1])} in ${mes(mn[0])}.`,
    gasSerie: (t, v0, a0, v1, a1) => ` In ${nom(t)}, ${n0(v0)} cubic meters in ${a0} and ${n0(v1)} in ${a1}.`,
    milesEje: v => v >= 1000 ? n0(v / 1000) + "K" : n0(v), megavatios: "megawatts",
    elTip: d => `<b>${nom(d.territorio)}</b><br>${n0(d.kwh_hab)} kWh per resident<br>${n0(d.gwh)} residential GWh in ${e.el_ult}<br>Households, ` +
      `${pct(d.pct_residencial)} of demand` + (d.kwh_hab_antes != null ? `<br>In ${e.el_ult - 10}: ${n0(d.kwh_hab_antes)} kWh per resident` : ""),
    elMeses: (t, mx, mn) => ` In ${nom(t)}, the month with the highest use was ${mes(mx[0])}, at ${n0(mx[1])} kWh per resident, and the ` +
      `lowest ${mes(mn[0])}, at ${n0(mn[1])}.`,
    elSerie: (t, v0, a0, v1, a1) => ` In ${nom(t)}, ${n0(v0)} kWh per resident in ${a0} and ${n0(v1)} in ${a1}.`,
    comercios: "Businesses and services", industrias: "Industry and large businesses",
    elsPartes: (t, fp) => ` In ${nom(t)}, households account for ${pct(fp.pct_res)} of demand, businesses and services ${pct(fp.pct_com)} ` +
      `and industry and large businesses ${pct(fp.pct_ind)}.`,
    elsHab: (t, v, ref) => ` In ${nom(t)}, ${n0(v)} kWh per resident${frente(v, ref)}.`,
    elsTip: (d, col) => `<b>${nom(d.territorio)}</b><br>${n0(d[col])} kWh per resident in ${e.el_ult}<br>Share of its demand: households ` +
      `${pct(d.pct_res)}, businesses and services ${pct(d.pct_com)}, industry and large businesses ${pct(d.pct_ind)}`,
    delPbi: "of GDP", pesosDe: a => `billion ${a} pesos`, subsidios: "Energy subsidies",
    tarifa: c => `${c} kWh a month, no subsidy`,
  });
});
})();
