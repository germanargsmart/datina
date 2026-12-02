// La página Precios y actividad (Economía) en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la
// redacción de un medio de datos en inglés y los mismos datos que el castellano (scripts/partes/economia.js y datina.js). Ninguna cifra va
// escrita a mano. 03 lo publica en sitio/en/partes/economia.js y lo pide sitio/en/economia.html después de nucleo.js y comun.js, antes de
// datina.js. Los textos fijos de las fichas y de la página van en scripts/en/textos.json, con los nombres de las variables del BCRA, los
// rubros y los sectores en "valores". Solo textos: los gráficos son los del castellano, que leen sus rótulos y sus cuadros de TXP.economia.
(() => {
const {per, nom, lista, mes, Mayus, val, cambio} = EN;
// un mes de las tablas ("2026-06") y uno del resumen ("junio de 2026"), en inglés
const mp = p => per(mesPer(p));
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
// una región de la EPH y del IPC dentro de una oración, con su artículo (por su nombre en castellano, por su código o por su nombre en inglés)
const reg = EN.reg;
const REG_COD = {gba: "Gran Buenos Aires", pampeana: "Pampeana", noreste: "Noreste", noroeste: "Noroeste", cuyo: "Cuyo", patagonia: "Patagonia"};
const REG_EN = {"Greater Buenos Aires": "Gran Buenos Aires", "Pampas": "Pampeana", "Northeast": "Noreste", "Northwest": "Noroeste", "Cuyo": "Cuyo",
  "Patagonia": "Patagonia"};
// los sectores del EMAE como los escribe el resumen dentro de una oración (EMA_SECTOR en 02_procesar.py)
const SEC = {"el agro": "agriculture", "la pesca": "fishing", "la explotación de minas y canteras": "mining and quarrying", "la industria": "manufacturing",
  "la electricidad, el gas y el agua": "electricity, gas and water", "la construcción": "construction", "el comercio": "wholesale and retail trade",
  "los hoteles y restaurantes": "hotels and restaurants", "el transporte y las comunicaciones": "transportation and communications",
  "la intermediación financiera": "financial intermediation", "las actividades inmobiliarias y empresariales": "real estate and business activities",
  "la administración pública": "public administration", "la enseñanza": "education", "los servicios sociales y de salud": "social and health services",
  "los otros servicios comunitarios, sociales y personales": "other community, social and personal services"};
const sec = s => SEC[s] ?? (() => { throw new Error(`datina, inglés: falta el sector "${s}" (scripts/en/partes/economia.js)`); })();
// las edades de la canasta de crianza dentro de una oración
const EDAD = {"Menores de 1 año": "children under 1", "De 1 a 3 años": "ages 1 to 3", "De 4 y 5 años": "ages 4 and 5", "De 6 a 12 años": "ages 6 to 12"};
const edad = e => EDAD[e.lab] ?? (() => { throw new Error(`datina, inglés: falta la edad "${e.lab}" (scripts/en/partes/economia.js)`); })();
// una lista de sectores con coma antes del último si alguno ya tiene "and" ("finance, mining and quarrying, and agriculture")
const listaS = xs => xs.length > 1 && xs.some(x => / and /.test(x)) ? `${xs.slice(0, -1).join(", ")}, and ${xs.at(-1)}` : lista(xs);
const jur = n => `${n} ${n === 1 ? "jurisdiction" : "jurisdictions"}`;
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const E = R.economia, EIP = E.ipc, ECB = E.canasta, ESR = E.salarios, EMA = E.actividad, ESU = E.super, EMY = E.mayoristas, ESE = E.sectores_empleo,
    ECR = E.crianza, ECR6 = ECR.edades.at(-1), IND = E.industria;
  return {
    supermercados: v => {
      if (v === "mes") return `In ${per(ESU.mes)}, sales ${ESU.interanual < 0 ? "fell" : "rose"} ${pct(Math.abs(ESU.interanual))} from ${per(ESU.mes_ant)}, and in ` +
        `the 12 months through ${per(ESU.mes)} they ${ESU.doce < 0 ? "fell" : "rose"} ${pct(Math.abs(ESU.doce))} from the previous 12 months, according to ` +
        `INDEC's index. ` + (ESU.vs_max < 0 ? `Seasonally adjusted, sales were ${pct(Math.abs(ESU.vs_max))} below their level in ${per(ESU.max_mes)}, the series high. ` +
          `The series begins in ${ESU.desde}.` : `Seasonally adjusted, sales were at the highest level of the series, which begins in ${ESU.desde}.`);
      const P = ESU.prov;
      return `Adjusted for each region's inflation, with INDEC data, ` + (P.suben && P.bajan
        ? `sales rose in ${jur(P.suben)} and fell in ${P.bajan} in the 12 months through ${per(ESU.mes)}: the change ranged from ` +
          `${conSigno(P.top[1])} in ${nom(P.top[0])} to ${conSigno(P.bajo[1])} in ${nom(P.bajo[0])}.`
        : `sales ${P.suben ? "rose" : "fell"} in every jurisdiction in the 12 months through ${per(ESU.mes)}, from ${conSigno(P.bajo[1])} in ` +
          `${nom(P.bajo[0])} to ${conSigno(P.top[1])} in ${nom(P.top[0])}.`);
    },
    inflacion: v => {
      if (v === "monto") return `Choose an amount, the month when you had it and the region: the calculator shows how many pesos of ${per(EIP.mes)} it ` +
        `takes to buy the same things, according to INDEC's consumer price index for that region. The regional series begin in December 2016. ` +
        `INDEC's regions are groups of cities where prices are collected, not provinces.`;
      if (v === "mes") return `In ${per(EIP.mes)}, the national consumer price index ${cambio(EIP.mensual)} from the previous month, according to ` +
        `INDEC. Since ${per(EIP.m_desde)}, the largest monthly increase was in ${per(EIP.m_max_mes)}, ${pct(EIP.m_max)}, and the smallest in ` +
        `${per(EIP.m_min_mes)}, ${pct(EIP.m_min)}.`;
      if (v === "region") return `In the 12 months through ${per(EIP.mes)}, prices rose the most in ${reg(EIP.reg_max[0])}, ${pct(EIP.reg_max[1])}, and ` +
        `the least in ${reg(EIP.reg_min[0])}, ${pct(EIP.reg_min[1])}. Nationwide, prices rose ${pct(EIP.interanual)}. INDEC's regions are groups of cities ` +
        `where prices are collected, not provinces.`;
      const dic = EIP.periodo.endsWith("-12");
      return `In ${per(EIP.mes)}, the national consumer price index ${cambio(EIP.mensual)} from the previous month, according to INDEC. ` +
        (dic ? "" : `Year to date, it ${cambio(EIP.en_el_anio)}, and in ${EIP.anio_ult}, from December to December, inflation was ` +
          `${pct(EIP.anual)}. `) + `Since ${per(EIP.ia_desde)}, the highest 12-month rate was in ${per(EIP.ia_max_mes)}, ${pct(EIP.ia_max)}, and the ` +
        `lowest in ${per(EIP.ia_min_mes)}, ${pct(EIP.ia_min)}. By region, in the 12 months through ${per(EIP.mes)}, prices rose from ` +
        `${pct(EIP.reg_min[1])} in ${reg(EIP.reg_min[0])} to ${pct(EIP.reg_max[1])} in ${reg(EIP.reg_max[0])}.`;
    },
    "inflacion-rubros": v => {
      if (v === "tu") return `Choose the region and how much of your spending goes to each category: the calculator shows how much your prices ` +
        `rose in the 12 months through ${per(EIP.mes)}. It starts with the weights INDEC uses in that region, so it gives the official rate: if ` +
        `you spend more on rent, transportation or health care than the index assumes, your inflation may differ. The percentages don't have to ` +
        `add up to 100: they are scaled proportionally.`;
      if (v === "categoria") return `In the 12 months through ${per(EIP.mes)}, according to INDEC, regulated prices ${cambio(EIP.regulados)}, seasonal ` +
        `prices ${cambio(EIP.estacionales)} and all the rest, which make up core inflation, ${cambio(EIP.nucleo)}. Regulated prices are those ` +
        `subject to regulation or with a large tax component, and seasonal prices are those that change with the season. Service prices ` +
        `${cambio(EIP.servicios)} and goods prices ${pct(EIP.bienes)}. The index for all items ${cambio(EIP.interanual)}.`;
      return `The category with the smallest increase was ${low(val(EIP.div_min[0]))}, ${pct(EIP.div_min[1])}, according to INDEC.` +
        (/^Alimentos/.test(EIP.div_max[0] + EIP.div_min[0]) ? "" : ` Food and non-alcoholic beverages ${cambio(EIP.div_alim)}.`) +
        ` The index for all items ${cambio(EIP.interanual)}.`;
    },
    canastas: v => {
      const base = `The total basic basket sets the poverty line. INDEC's reference household is a 35-year-old man, a 31-year-old woman, a ` +
        `6-year-old son and an 8-year-old daughter. To stay above the extreme poverty line, that household in Greater Buenos Aires needed ` +
        `${n0(ECB.cba_hogar)} pesos a month in ${per(ECB.mes)}, the cost of its basic food basket. `;
      if (v === "precios") return base + `In the 12 months through ${per(ECB.mes)}, the total basic basket ${cambio(ECB.ia_cbt)}, the food basket ` +
        `${cambio(ECB.ia_cba)} and overall prices in Greater Buenos Aires ${cambio(ECB.ia_ipc_gba)}.`;
      return base + `Per adult equivalent, the needs of an adult man with moderate activity, the total basic basket in ${per(ECB.reg_mes)}, the ` +
        `last month of INDEC's semiannual report, ranged from ${n0(ECB.reg_min[1])} pesos a month in ${reg(ECB.reg_min[0])} to ` +
        `${n0(ECB.reg_max[1])} in ${reg(ECB.reg_max[0])}.`;
    },
    industria: v => {
      if (v === "mineria") return `In ${per(IND.mes)}, compared with ${per(IND.mes_ant)}, mining output ${cambio(IND.min_ia)}, according to INDEC's ` +
        `index. ` + lista(IND.grupos.map(([g, x], i) => `${i ? low(val(g)) : val(g)} ${cambio(x)}`)) + ".";
      const lado = x => `${pct(Math.abs(x))} ${x < 0 ? "below" : "above"}`;
      if (v === "mes") return `Seasonally adjusted, in ${per(IND.ult_mes)} manufacturing output was ${lado(IND.ind_base)} its level in ` +
        `${per(IND.base)}, and mining output was ${lado(IND.min_base)} it.`;
      const rama = ([r, x]) => `${low(val(r))}, ${pct(Math.abs(x))}`;
      return `Of the ${IND.n_ramas} manufacturing branches, ${IND.suben === 0 ? "none" : IND.suben} produced more in ${per(IND.mes)} than in ${per(IND.mes_ant)}. ` +
        (IND.max[1] > 0 ? `The one that grew the most was ${rama(IND.max)}` : `The one that fell the least was ${rama(IND.max)}`) +
        (IND.min[1] < 0 ? `, and the one that fell the most, ${rama(IND.min)}.` : `, and the one that grew the least, ${rama(IND.min)}.`) +
        ` Year to date, manufacturing output ${cambio(IND.acum)} from the same months a year earlier.`;
    },
    crianza: v => {
      const S = ECR.salario;
      if (v === "salario") return `In ${per(S.mes)}, raising a child ages 6 to 12 cost ${n0(S.canasta)} pesos a month: ${pct(S.pais)} of the average ` +
        `gross monthly salary of a registered private-sector job nationwide, ${n0(S.salario)} pesos. Goods and services alone, without care time, were ` +
        `${pct(S.bys_pais)}. By province, the share ranges from ${pct(S.min_v)} in ${nom(S.min)} to ${pct(S.max_v)} in ${nom(S.max)}` +
        (S.n_mitad ? `, and in ${S.n_mitad === 1 ? "one jurisdiction" : S.n_mitad + " jurisdictions"} it exceeds half the salary. ` : ". ") +
        "The basket is the same nationwide: what changes between provinces is the salary.";
      const caro = ECR.edades.reduce((m, e) => e.tot > m.tot ? e : m), barato = ECR.edades.reduce((m, e) => e.tot < m.tot ? e : m);
      const base = `Of the ${n0(ECR6.tot)} pesos it cost in ${per(ECR.mes)} to raise a child ages 6 to 12, ${n0(ECR6.bys)} were goods and ` +
        `services and ${n0(ECR6.cuid)} the value of care time. `;
      if (v === "mes") return base + `Adjusted for inflation, between ${per(ECR.real_ini)} and ${per(ECR.real_ult)}, the basket ` +
        lista(ECR.edades.map(e => `for ${edad(e)} ${cambio(e.real)}`)) + ".";
      const parte = e => pct(e.cuid / e.tot * 100), E0 = ECR.edades[0];
      return base + (caro === ECR6 ? "It is the most expensive age. The least expensive is for " : `The most expensive is for ${edad(caro)}, ` +
        `${n0(caro.tot)} pesos, and the least expensive for `) + `${edad(barato)}, at ${n0(barato.tot)} pesos. Care accounts for ${parte(E0)} of the ` +
        `total for children under 1 and ${parte(ECR6)} for ages 6 to 12.`;
    },
    "salario-real": () => `In the public sector, the registered wage ${cambio(ESR.real_pub)} in the 12 months through ${per(ESR.mes)}, adjusted ` +
      `for inflation. Before adjusting for inflation, according to INDEC's wage index, private-sector wages ${cambio(ESR.nom_priv)} and ` +
      `public-sector wages ${pct(ESR.nom_pub)}, while prices rose ${pct(ESR.ipc)}. Adjusted for inflation, compared with ${per(ESR.base)}, ` +
      `private-sector wages are ${pct(Math.abs(ESR.vs_base_priv))} ${ESR.vs_base_priv < 0 ? "lower" : "higher"} and public-sector wages ` +
      `${pct(Math.abs(ESR.vs_base_pub))} ${ESR.vs_base_pub < 0 ? "lower" : "higher"}. Adjusted for inflation, registered private-sector ` +
      `wages peaked in ${per(ESR.max_priv_mes)} and were lowest in ${per(ESR.min_priv_mes)}.`,
    mayoristas: v => { const ml = `${EMY.lag} ${EMY.lag === 1 ? "month" : "months"}`;
      return (v === "nivel" ? `Wholesale prices are ${n1(EMY.veces_ipim)} times their level of ${per(EMY.desde)}, consumer prices ` +
        `${n1(EMY.veces_ipc)} times and the wholesale dollar ${n1(EMY.veces_dolar)} times. ` : `Over the same 12 months, consumer prices rose ` +
        `${pct(EMY.ia_ipc)} and the wholesale dollar ${pct(EMY.ia_dolar)}. Within wholesale prices, domestic products rose ${pct(EMY.ia_nac)} and ` +
        `imported products ${pct(EMY.ia_imp)}. `) +
      `An increase in wholesale prices in one month goes with an increase in consumer prices ${ml} later (correlation of ` +
      `${n2(EMY.r_may_antes)}, ${EN.fuerza(EMY.r_may_antes)}). In the other direction the link is weaker: an increase in consumer prices goes ` +
      `less closely with an increase in wholesale prices ${ml} later (${n2(EMY.r_ipc_antes)}, ${EN.fuerza(EMY.r_ipc_antes)}). That they move ` +
      "together does not prove that one causes the other: both may respond to the same general inflation."; },
    "sectores-empleo": v => {
      const P = ESE[v], cuando = v === "uno" ? `Between ${per(ESE.desde)} and ${per(ESE.hasta)}, compared with the previous 12 months` :
        `Between ${per(ESE.desde)} and ${per(ESE.hasta)}, compared with the same months 10 years earlier (${per(ESE.hace10_desde)} through ` +
        `${per(ESE.hace10_hasta)})`;
      return `The light circle is each sector's activity and the filled one, its registered private-sector employment. ${cuando}, activity across ` +
        `the economy ${cambio(P.act_pais)} and registered private-sector employment ${cambio(P.emp_pais)}. ` +
        (P.sin_empleo.length > 3 ? `In ${P.sin_empleo.length} of the ${ESE.n} sectors, activity grew while registered employment fell. The largest ` +
          `gaps were in ${listaS(P.sin_empleo.slice(0, 3).map(sec))}. `
          : P.sin_empleo.length ? `Activity grew and registered employment fell in ${listaS(P.sin_empleo.map(sec))}. `
          : "In no sector did activity grow while registered employment fell. ") +
        (P.sin_actividad.length ? `Conversely, registered employment grew and activity fell in ${listaS(P.sin_actividad.map(sec))}. ` : "") +
        "Moving in different directions does not explain why: it could reflect a change in productivity, in unregistered employment or in " +
        "what each sector produces.";
    },
    emae: v => {
      if (v === "sector") return `In the 12 months through ${per(EMA.mes)}, compared with the previous 12 months, ${EMA.sec_suben} of the economy's ` +
        `15 sectors grew, according to INDEC. The fastest-growing were ${sec(EMA.sec_max[0])}, ${pct(EMA.sec_max[1])}, and ` +
        `${sec(EMA.sec_max2[0])}, ${pct(EMA.sec_max2[1])}. ` + (EMA.sec_min[1] < 0 ? `The sharpest decline was in ${sec(EMA.sec_min[0])}, ` +
          `${pct(-EMA.sec_min[1])}.` : `The slowest growth was in ${sec(EMA.sec_min[0])}, ${pct(EMA.sec_min[1])}.`) +
        ` Activity in the economy as a whole ${cambio(EMA.doce)}.`;
      return `Compared with the previous month and seasonally adjusted, activity ${cambio(EMA.mensual_desest)}, according to INDEC's Monthly ` +
        `Economic Activity Estimator. Year to date, it ${cambio(EMA.en_el_anio.var)} from the same months a year earlier, and over the past ` +
        `12 months it ${cambio(EMA.doce)}. In ${EMA.anio_ult}, it ${cambio(EMA.anual)}.`;
    },
  };
});
// el texto del salario mínimo, que está en TX del núcleo
EN.anotar("TX", () => {
  const ESM = R.economia.salario_minimo;
  return {
    "salario-minimo": `In ${per(ESM.mes)}, the minimum wage was ${n0(ESM.smvm)} pesos a month and the total basic basket of INDEC's reference ` +
      `household was ${n0(ESM.cbt_hogar)} pesos. A single minimum wage covered ${pct(ESM.pct_cba)} of that household's food basket` +
      (ESM.pct_anio_ant != null ? `, and a year earlier it covered ${pct(ESM.pct_anio_ant)} of the total basket` : "") + `. Since ${per(ESM.desde)}, ` +
      `the first month of the series, the high point was ${per(ESM.max[0])}, at ${pct(ESM.max[1])} of the total basket, and the low point ` +
      `${per(ESM.min[0])}, at ${pct(ESM.min[1])}.` + (ESM.fijado_hasta ? ` The Minimum Wage Council has already set increases through ` +
        `${per(ESM.fijado_hasta)}, when it will reach ${n0(ESM.fijado_valor)} pesos.` : ""),
  };
});
// lo de la parte de esta página (scripts/partes/economia.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("economia", () => {
  const E = R.economia, EIP = E.ipc, ECB = E.canasta, ESR = E.salarios, EMA = E.actividad, ESU = E.super, EMY = E.mayoristas, ESE = E.sectores_empleo,
    IND = E.industria, SX = R.externo, BV = SX.bcra;
  const mesTx = p => `${mes(+p.slice(5, 7))} ${p.slice(0, 4)}`;
  const regArt = n => reg(REG_EN[n] || n);
  EN.notas({
    "expectativas-nota": R.expectativas_inflacion ? `Monthly survey by Torcuato Di Tella University of people across the country: each one says how ` +
      `much inflation they expect over the following 12 months. The median is the value with half the responses below it and half above, and ` +
      `it tends to be a round number. The average is moved more by extreme responses. The inflation that actually followed over the next 12 ` +
      `months comes from INDEC's national consumer price index, which begins in December 2016: before that, the site has nothing to compare it ` +
      `with, and for the most recent months the 12 months have not yet passed. What analysts expect, according to the Central Bank's Market ` +
      `Expectations Survey (REM), is in the last chart on this page.` : "",
    "confianza-consumidor-nota": R.confianza_consumidor ? `Monthly survey by Torcuato Di Tella University. The index runs from 0 to 100 and sums ` +
      `up three components: the personal and family economic situation, the country's economic situation and whether it is a good time to buy ` +
      `durable goods, such as appliances, and real estate. By region, the survey separates Buenos Aires City, the Greater Buenos Aires suburbs ` +
      `(Greater BA suburbs in the chart) and the rest of the country. Like any survey, it has a margin of error: small changes from one month to the ` +
      `next may not be significant.` : "",
    "bcra-nota": `Data from the Central Bank's Monetary Statistics API, with the last figure published each month, each series from its start. ` +
      `These are ${BV.n} of its key variables: reserves are under External sector, and inflation, at the top of this page, with INDEC data. Rates ` +
      `are annual: the nominal rate does not compound interest, and the effective rate does. BADLAR, TM20 and TAMAR are the rates private banks ` +
      `pay on 30- to 35-day fixed-term deposits of more than 1 million pesos, 20 million or more and 1 billion or more, and BAIBAR is the rate ` +
      `on loans between private banks. The rates for court cases are values accumulated since each series began, which courts use to calculate ` +
      `interest. To adjust for inflation, peso amounts are converted to ${mesTx(BV.ipc_mes)} pesos with INDEC's consumer price index, which ` +
      `begins in ${mesTx(BV.ipc_desde)} (there is no national index before that), or measured as a share of GDP at current prices, from INDEC, since ` +
      `${BV.pib_desde}. In the “Adjusted for inflation” view, the dollar is adjusted for inflation in both Argentina and the United States with the Central ` +
      `Bank's bilateral real exchange rate. The real rate compares what a 30-day rate pays with inflation the following month, and the ` +
      `adjustment indexes and the rates for court cases are compared with inflation over the same 12 months. In each month's pesos, amounts, the dollar and the ` +
      `indexes are shown on a logarithmic scale: the same slope means the same rate of growth. ` +
      (BV.hist_desde ? `The historical series of money (monetary base, M1, M2 and M3) is expressed in the current currency: between 1970 and 1992, ` +
        `13 zeros were removed from the currency. The Central Bank publishes it from 1940, in thousands of pesos with four decimal places, so the ` +
        `first years come out as zero or rounded: here it begins in ${BV.hist_desde}, when rounding changes the figures by less than 0.5%. ` : "") +
      `The share of M3 in foreign currency is calculated by Datina from the Central Bank's two M3 series. Dollar deposits and loans, as a % of ` +
      `GDP, are converted to pesos at the end-of-month wholesale dollar.` +
      (BV.rem_viejo ? ` Expected inflation comes from the current Market Expectations Survey: the API also has data from ${BV.rem_viejo[0]} through ` +
        `${BV.rem_viejo[1]} from an earlier survey, which are not shown because they are not comparable with the current one.` : ""),
    "supermercados-nota": `INDEC's Supermarket Survey: a fixed panel of supermarket companies with at least one store of 200 square meters or ` +
      `more, or that reach that size across all their stores. It is not a random sample. Sales include VAT. The month-by-month series is the ` +
      `national index INDEC publishes at constant prices, which adjusts the prices of each group of items with the national consumer price ` +
      `index. INDEC publishes each province's sales only at current prices: the site converts them to ${per(ESU.mes)} pesos with the goods ` +
      `price index of its region (in Buenos Aires Province, the 24 municipalities of the Greater Buenos Aires suburbs with that region's index and the rest ` +
      `with the Pampas region's), so the national change in that chart differs slightly from INDEC's index. Sales per resident are not ` +
      `compared: they depend on how many stores in the panel each province has.`,
    "inflacion-nota": `INDEC's consumer price index, base December 2016 = 100: it measures how much the cost of a fixed basket of goods and ` +
      `services bought by urban households across the country changes. The monthly and 12-month changes are the ones INDEC publishes, with one ` +
      `decimal place, and the year-to-date change is calculated from the index. The national index begins in December 2016: there is no ` +
      `earlier index for the whole country. The regions are groups of cities where prices are collected. Greater Buenos Aires is Buenos Aires ` +
      `City and the 24 municipalities of the suburbs around it. The Pampas region includes the rest of Buenos Aires Province, with Greater La Plata, and ` +
      `Córdoba, Entre Ríos, La Pampa and Santa Fe. The other regions include these provinces: Northeast (Corrientes, Chaco, Formosa and ` +
      `Misiones), Northwest (Catamarca, Jujuy, La Rioja, Salta, Santiago del Estero and Tucumán), Cuyo (Mendoza, San Juan and San Luis) and ` +
      `Patagonia (Chubut, Neuquén, Río Negro, Santa Cruz and Tierra del Fuego). If you choose a province, the chart adds its region.`,
    "inflacion-rubros-nota": `Change in the prices of each category in the 12 months through ${per(EIP.mes)}, nationwide, according to INDEC. ` +
      `The categories are the 12 divisions of the consumption classification the index uses. Regulated prices are those of household fuels, ` +
      `electricity, water, health insurance, public transportation, vehicle operation and maintenance, including gasoline, mail, telephone, ` +
      `formal education and cigarettes. Seasonal prices are those of fruit, vegetables, outerwear, tourist transportation and lodging. Core ` +
      `inflation covers the rest. The table also has each category's change in the six regions. In “Your inflation,” the starting weights are ` +
      `each region's weights in the index (from the 2004-05 National Household Expenditure Survey, the one INDEC uses), adjusted by how much ` +
      `each category rose up to the start of the 12 months: with them, the calculation gives the region's official rate, within 0.3 ` +
      `percentage point. It is an approximation: INDEC calculates each category in more detail. What you enter in the calculator is not saved or sent.`,
    "salario-minimo-nota": `The minimum wage is the legal floor for the monthly pay of a registered full-time worker. It is set by the National ` +
      `Council for Employment, Productivity and the Minimum Wage, which brings together business groups, unions and the government. If they ` +
      `do not agree, the government decides. The basket is that of INDEC's reference household for the poverty line: a 35-year-old man, a ` +
      `31-year-old woman, a 6-year-old son and an 8-year-old daughter, in Greater Buenos Aires. This figure does not say how many households ` +
      `are poor. A household can have more than one income, and the minimum wage is the floor, not the usual pay. It shows how far a single ` +
      `minimum wage goes against what that family needs. Both are in each month's pesos, so the percentage already accounts for rising prices.`,
    "canastas-nota": `Basic food basket: the foods that meet the energy and protein needs of an adult man with moderate activity, the adult ` +
      `equivalent. The total basic basket adds other goods and services, such as clothing, transportation, education and health care. Both are ` +
      `priced with the prices in the consumer price index. A household is poor if its income does not cover its total basic basket, and in ` +
      `extreme poverty if it does not cover its food basket. What each household needs depends on how many people it has, their ages and their ` +
      `sex: INDEC's sample four-person household equals ${n2(ECB.adultos_hogar)} adult equivalents. The baskets for the six regions come out ` +
      `every six months, with INDEC's poverty report: the latest is for ${per(ECB.reg_mes)}. How many people are poor is under Poverty and ` +
      `households.`,
    "industria-nota": "INDEC's industrial production indexes measure how much the branches of manufacturing and mining produce, in quantities " +
      "rather than pesos. By branch, the change from the same month a year earlier, with the original series. Month by month, the seasonally " +
      "adjusted series, which removes the effect of the time of year, with the first month both indexes have in common = 100. Mining includes " +
      "oil and gas extraction: its output in cubic meters, with data from the Energy Secretariat, is under Oil and gas.",
    "crianza-nota": "INDEC's child-rearing basket measures the monthly cost of raising a child by age. Goods and services (food, clothing, health " +
      "care, education, transportation and housing) come from the total basic basket. Care is the time the child needs from an adult, valued " +
      "at the wage of domestic workers who care for people. It is not what any particular family spends but a benchmark, used for example to " +
      "set child support payments. Month by month, in pesos of the latest month with price data, adjusted for inflation with the national " +
      "consumer price index. Versus salary: the basket for ages 6 to 12 in the salary month divided by the average gross monthly salary of registered " +
      "private-sector employees in each province (OEDE, with SIPA data), the latest month without the aguinaldo, a mandatory bonus of half a month's pay paid in June and December. The gross monthly salary " +
      "includes the contributions deducted from the worker. The basket is built with Greater Buenos Aires prices and is the same for the whole " +
      "country.",
    "salario-real-nota": `INDEC's wage index divided by the national consumer price index, with ${per(ESR.base)} = 100, the first month of the ` +
      `national price index. The wage index has fixed weights: it measures how much wages change, not how much each person earns on average. ` +
      `INDEC also publishes one for the unregistered private sector, which the chart does not show: it comes from the Permanent Household ` +
      `Survey and arrives five months late, so it cannot be compared with prices in the same month. Average monthly salaries in each province are ` +
      `under Jobs: they are a different measure, the average per job from OEDE, and they can move differently.`,
    "mayoristas-nota": `INDEC's domestic wholesale price index (IPIM) measures the prices of domestic and imported products sold in the domestic ` +
      `market. The consumer price index (IPC) measures what households pay, including services, which the IPIM does not count. The dollar is ` +
      `the Central Bank's reference wholesale rate, the last value of each month. Level: each series with ${per(EMY.desde)} = 100, the first ` +
      `month of the national IPC. The correlation is a rank correlation between monthly increases, over ${EMY.n_meses} months since ` +
      `${EMY.desde_anio}: in the same month, it is ${n2(EMY.r_mismo)}. That one increase comes before another does not prove that it causes it.`,
    "sectores-empleo-nota": `Activity: INDEC's Monthly Economic Activity Estimator for each section of the ISIC (revision 3), the 12-month ` +
      `average. Employment: registered private-sector employees in the same section (OEDE, Secretariat of Labor, Ministry of Human Capital, ` +
      `with SIPA data), the four-quarter average. Public administration is left out because OEDE does not count it. In education and health, ` +
      `activity includes public institutions, but employment counts only private ones. Registered employment does not include employees without ` +
      `pension contributions or the self-employed. The text names a sector when activity and employment each move ${n1(ESE.min)} percentage points or ` +
      `more. Two changes that move together or apart do not prove a cause.`,
    "emae-nota": `INDEC's Monthly Economic Activity Estimator, base 2004 = 100: a provisional indicator of how gross domestic product changes at ` +
      `constant prices, built from partial information. INDEC revises the whole series with each release. The seasonally adjusted series ` +
      `removes the effect of the time of year, so each month can be compared with the previous one. By sector, the latest 12 months compared ` +
      `with the previous 12, because some sectors, such as fishing and agriculture, change a lot from one month to the next. The sector view ` +
      `does not include taxes net of subsidies, which INDEC adds to the total.`,
  });
  EN.textos("economia", {
    pais: v => `Argentina ${v}`,
    todoElPais: "Argentina",
    nivelGeneral: "All items", nivelRef: v => `All items ${v}`,
    mesPer: mp, mesTx,
    reg: n => nom(n), rubro: s => val(s),
    enDosRegiones: (gba, pamp) => ` Buenos Aires Province spans two regions: its 24 municipalities in the Greater Buenos Aires suburbs are in the ` +
      `Greater Buenos Aires region, at ${gba}, and the rest is in the Pampas region, at ${pamp}.`,
    enSuRegion: (region, x) => ` ${nom(NOMBRES[prov])} is in ${reg(region)}: ${x}.`,
    infRegTip: d => `<b>${d.territorio}</b><br>${pct(d.ia)} in the 12 months through ${per(EIP.mes)}<br>${pct(d.m)} in the month<br>${pct(d.anio)} so far this year`,
    rubroTip: d => `<b>${d.territorio}</b><br>${pct(d.ia)} in the 12 months through ${per(EIP.mes)}<br>${pct(d.m)} in the month`,
    smRef: "100%: the full basket", smRefCorto: "100%", smAlim: "Food basket", smAlimCorto: "Food", smTot: "Total basket", smTotCorto: "Total",
    canCbt: "Total basic basket", canCbtCorto: "Total", canCba: "Basic food basket", canCbaCorto: "Food", canIpc: "Greater Buenos Aires prices",
    canIpcCorto: "Prices",
    porAdulto: v => n0(v) + " pesos per adult equivalent",
    ejeMil: v => v === 0 ? "0" : v >= 1e6 ? sin0(n1(v / 1e6)) + "M" : n0(v / 1000) + "K",
    canTip: d => `<b>${d.territorio}</b><br>Total basic basket: ${n0(d.cbt)} pesos per adult equivalent<br>Basic food basket: ${n0(d.cba)} pesos` +
      (d.ia != null ? `<br>Total basket, change over 12 months: ${conSigno(d.ia)}` : ""),
    industria: "Manufacturing", mineria: "Mining", todaMineria: "All mining", todaIndustria: "All manufacturing", todoRef: (todo, v) => `${todo} ${v}`,
    indTip: d => `<b>${d.desc}</b><br>${pct(d.v)} in ${per(IND.mes)}, compared with ${per(IND.mes_ant)}`,
    edad: lab => val(lab),
    criSalTip: d => `<b>${d.territorio}</b><br>Average gross monthly salary: ${n0(d.salario)} pesos<br>Basket for ages 6 to 12: ${pct(d.pct_6a12)} of the ` +
      `salary<br>Ages 1 to 3: ${pct(d.pct_1a3)}`,
    criTip: d => `<b>${d.territorio}</b><br>Total: ${n0(d.tot)} pesos a month<br>Goods and services: ${n0(d.bys)}<br>Care: ${n0(d.cuid)}`,
    privado: "Registered private sector", publico: "Public sector",
    mayoristas: "Wholesale", consumidor: "Consumer", dolar: "Dollar",
    actividad: "Activity", empleoRegistrado: "Registered employment", sinCambio: "No change",
    sinEstacionalidad: "Seasonally adjusted", toda: "Whole economy", todaRef: v => `Whole economy ${v}`,
    emaeTip: d => `<b>${d.territorio}</b><br>${pct(d.v)} in the 12 months through ${per(EMA.mes)}, compared with the previous 12<br>${pct(d.ia)} in ` +
      `${per(EMA.mes)}, compared with ${per(EMA.mes_ant)}`,
    ventas: "Sales",
    superProv: fp => ` In ${nom(fp.territorio)}, ${conSigno(fp.var_12m)}.`,
    superTip: d => `<b>${d.territorio}</b><br>${conSigno(d.var_12m)} in the 12 months through ${per(ESU.mes)}, compared with the previous 12<br>` +
      `${conSigno(d.var_mes)} in ${per(ESU.mes)}, compared with ${per(ESU.mes_ant)}<br>Adjusted for inflation in the ${val(d.region)} region`,
    expTexto: X => `In ${mp(X.mes)}, half of the people surveyed expected inflation of ${pct(X.mediana)} or less over the following 12 months, and ` +
      `the average response was ${pct(X.promedio)}. In the 12 months through ${mp(X.ipc_mes)}, inflation according to INDEC was ${pct(X.ipc_12m)}. ` +
      `In ${X.comp_debajo} of the ${X.comp_n} months between ${mp(X.comp_desde)} and ${mp(X.comp_hasta)}, the median expectation was below the ` +
      `inflation that followed.`,
    expHubo: "Actual inflation over the following 12 months", expHuboCorto: "Actual", expProm: "Expected, average", expPromCorto: "Average",
    expMed: "Expected, median", expMedCorto: "Median",
    confRegiones: C => `In ${mp(C.mes)}, the index was ${n1(C.capital)} in Buenos Aires City, ${n1(C.gba)} in the Greater Buenos Aires suburbs and ` +
      `${n1(C.interior)} in the rest of the country, with ${n1(C.nacional)} overall.`,
    confTexto: C => `In ${mp(C.mes)}, the Consumer Confidence Index stood at ${n1(C.nacional)} on a scale of 0 to 100` +
      (C.hace_un_anio == null ? "" : `, compared with ${n1(C.hace_un_anio)} a year earlier`) + `. Of its components, the macroeconomic situation ` +
      `stood at ${n1(C.macro)}, the personal situation at ${n1(C.personal)} and whether it is a good time to buy durable goods and real estate at ` +
      `${n1(C.bienes)}. Since ${mp(C.desde)}, the highest value was ${n1(C.max.v)}, in ${mp(C.max.mes)}, and the lowest ${n1(C.min.v)}, in ` +
      `${mp(C.min.mes)}.`,
    confCaba: "Buenos Aires City", confGba: "Greater Buenos Aires suburbs", confGbaCorto: "Greater BA suburbs", confInterior: "Rest of the country",
    confTotal: "Total", confMacro: "Macroeconomic situation", confMacroCorto: "Macro", confPersonal: "Personal situation",
    confPersonalCorto: "Personal", confBienes: "Durable goods and real estate", confBienesCorto: "Goods", confIndice: "Index",
    bvNom: v => val(v.n), bvUnidad: v => val(v.u).replace(/^%\s*/, ""),
    bCorto: x => Number.isInteger(x) ? n0(x) : (Math.abs(x) < 1 ? n2(x) : n1(x)).replace(/\.0+$/, ""),
    bInfimo: new Intl.NumberFormat("en-US", {maximumSignificantDigits: 2}),
    // los montos están en millones de pesos: un billón castellano (10^12) es un "trillion"
    bMonto: v => v >= 1e6 ? `${n1(v / 1e6)} trillion` : v >= 1e3 ? `${n1(v / 1e3)} billion` : v >= 1 ? `${n0(v)} million` :
      `${TXP.economia.bInfimo.format(v * 1e6)} pesos`,
    bMontoEje: v => { const L = TXP.economia; return v === 0 ? "0" : v >= 1e6 ? L.bCorto(v / 1e6) + "T" : v >= 1e3 ? L.bCorto(v / 1e3) + "B" :
      v >= 1 ? L.bCorto(v) + "M" : L.bInfimo.format(v * 1e6) + " pesos"; },
    bUsd: v => v >= 1e3 ? `US$${n1(v / 1e3)} billion` : `US$${n0(v)} million`,
    bUsdEje: v => { const L = TXP.economia; return v === 0 ? "0" : v >= 1e3 ? "US$" + L.bCorto(v / 1e3) + "B" : "US$" + L.bCorto(v) + "M"; },
    bPbi: x => pct(x) + " of GDP", bDePesos: x => x >= 1 ? TXP.economia.bMonto(x) + " pesos" : TXP.economia.bMonto(x), bPesos: x => x + " pesos", bAcum: x => n1(x) + "% accumulated",
    bcrVistas: {millones: [["nominal", "In pesos"], ["real", "Adjusted for inflation"], ["pbi", "% of GDP"]],
      dolar: [["nominal", "In pesos"], ["real", "Adjusted for inflation"]], tna: [["nominal", "Rate"], ["real", "Real rate"]],
      tea: [["nominal", "Rate"], ["real", "Real rate"]], var: [["nominal", "Not adjusted"], ["real", "Adjusted for inflation"]],
      indice: [["nominal", "Value"], ["var", "Over 12 months"]], pesos: [["nominal", "Value"], ["var", "Over 12 months"]],
      acum: [["nominal", "Value"], ["var", "Over 12 months"]], usd: [["nominal", "In dollars"], ["pbi", "% of GDP"]]},
    bcrValor: [["nominal", "Value"]],
    // los encabezados de la tabla del BCRA: ya en inglés (EN.colYa), porque llevan el nombre de la variable
    bcrColValor: v => EN.colYa(`${val(v.n)}, ${val(v.u)}`),
    bcrCols: v => Object.fromEntries(Object.entries({valor_real: v.t === "dolar" ? `at ${mp(BV.tcr_mes)} prices` : `in ${mp(BV.ipc_mes)} pesos`,
      pct_pbi: "as % of GDP", tasa_real_mensual: "30-day real rate, %", inflacion_mes_siguiente: "inflation the following month, %",
      variacion_12m: "change over 12 months, %", variacion_real_12m: "change adjusted for inflation, %", inflacion_12m: "inflation over the same 12 months, %",
      inflacion_12m_siguientes: "inflation over the following 12 months, %"}).map(([k, x]) => [k, EN.colYa(x)])),
    inf12: "Inflation over the same 12 months", inf12Corto: "Inflation", tasaReal: "30-day real rate", tasaRealCorto: "Real rate", tasa: "Rate",
    sinLaInflacion: "Adjusted for inflation", sinInflacion: "Inflation-adjusted", var12: n => `${n}, change over 12 months`, varCorto: n => n.split(" (")[0],
    esperada: "Expected inflation", esperadaCorto: "Expected", huboRem: "Inflation over those 12 months", huboRemCorto: "Actual",
    ultimoDato: "Latest figure",
    bcrTxt: (v, m, c, filas) => {
      const L = TXP.economia, n = val(v.n), nb = n.replace(/, (nominal|effective) annual$/, ""), k = c.k, con = filas.filter(r => r[k] != null), u = con[con.length - 1], fm = r => mp(r.mes);
      const ant = con.find(r => r.mes === `${+u.mes.slice(0, 4) - 1}${u.mes.slice(4)}`);
      const mx = con.reduce((a, r) => r[k] > a[k] ? r : a), mn = con.reduce((a, r) => r[k] < a[k] ? r : a);
      const rango = f => ` Since ${fm(con[0])}, the highest value was ${f(mx[k])}, in ${fm(mx)}, and the lowest ${f(mn[k])}, in ${fm(mn)}.`;
      const doce = ant ? `, ${conSigno((u[k] / ant[k] - 1) * 100)} over 12 months` : "";
      const ambos = c.extra ? filas.filter(r => r[k] != null && r[c.extra.k] != null) : [];
      const b = ambos[ambos.length - 1];
      if (v.t === "millones") return m === "nominal"
        ? `${n}: ${c.f(u[k])} in ${fm(u)}${doce}. In each month's pesos, the series rises mostly because of inflation: to compare over time, ` +
          `use the views adjusted for inflation, from ${mp(BV.ipc_desde)}, and as a % of GDP, from ${BV.pib_desde}.`
        : m === "real" ? `${n}, in ${mp(BV.ipc_mes)} pesos: ${L.bMonto(u[k])} in ${fm(u)}${doce}.` + rango(L.bMonto)
        : `${n}: ${c.f(u[k])} in ${fm(u)}.` + rango(c.f);
      if (v.t === "dolar") return m === "real"
        ? `${n}, adjusted for inflation in Argentina and the United States: ${c.f(u[k])} per dollar in ${fm(u)}.` + rango(c.f) +
          ` All values are in ${mp(BV.tcr_mes)} pesos.`
        : `${n}: ${c.f(u[k])} per dollar in ${fm(u)}${doce}. The “Adjusted for inflation” view adjusts for inflation in both Argentina and the United States.`;
      if (v.t === "tna" || v.t === "tea") {
        if (m === "nominal") return `${nb}: ${c.f(u[k])} in ${fm(u)}` + (ant ? `, compared with ${pct(ant[k])} a year earlier` : "") +
          `. The highest value since ${fm(con[0])} was ${pct(mx[k])}, in ${fm(mx)}.`;
        const ult = con.slice(-12), pos = ult.filter(r => r[k] > 0).length;
        return `${n}: a 30-day real rate of ${conSigno(u[k])} in ${fm(u)}, with inflation of ${pct(u.inflacion_mes_siguiente)} the following month.` +
          (ult.length === 12 ? ` In the last 12 months with data, it was ${pos === 12 ? "positive in all 12" : pos === 0 ? "negative in all 12" : `positive in ${pos} and negative in ${12 - pos}`}.` : "") +
          ` Since ${fm(con[0])}, it has averaged ${conSigno(d3.mean(con, r => r[k]))} a month.`;
      }
      if (v.t === "var") return m === "real" ? `${n}, adjusted for inflation: ${conSigno(u[k])} in ${fm(u)}.` + rango(conSigno)
        : `${n}: ${pct(u[k])} in ${fm(u)}.` + (b ? ` In ${fm(b)}, the latest month with published inflation, it was ${pct(b[k])}, with inflation ` +
          `of ${pct(b[c.extra.k])} over the same 12 months.` : "");
      if (["indice", "pesos", "acum"].includes(v.t)) return m === "var"
        ? (b ? `${n}: ${conSigno(b[k])} in the 12 months through ${fm(b)}, compared with inflation of ${pct(b[c.extra.k])}.`
          : `${n}: ${conSigno(u[k])} in the 12 months through ${fm(u)}.`)
        : (v.t === "acum" ? `${n}: interest accumulated since ${fm(con[0])} reached ${n1(u[k])}% in ${fm(u)}.` : `${n}: ${c.f(u[k])} in ${fm(u)}.`) +
          ` The “Over 12 months” view compares its change with inflation.`;
      if (v.t === "usd") return m === "pbi" ? `${n}: ${c.f(u[k])} in ${fm(u)}, converted to pesos at the end-of-month wholesale dollar.` + rango(c.f)
        : `${n}: ${c.f(u[k])} in ${fm(u)}${doce}.` + rango(c.f);
      if (v.t === "rem") {
        const mas = ambos.filter(r => r[c.extra.k] > r[k]).length;
        return `In ${fm(u)}, respondents to the Central Bank's Market Expectations Survey (REM) expected ${pct(u[k])} inflation over the ` +
          `following 12 months.` + (b ? ` The latest expectation that can already be checked, from ${fm(b)}, was ${pct(b[k])}, and inflation ` +
            `over those 12 months turned out to be ${pct(b[c.extra.k])}. In ${mas} of the ${ambos.length} comparable months, inflation was higher ` +
            `than expected.` : "");
      }
      return `${n}: ${c.f(u[k])} in ${fm(u)}.` + rango(c.f);
    },
    ipdTexto: (r, n, max, min, gen, ED) => `In ${reg(REG_COD[r])}, in the 12 months through ${per(ED.mes)}, the largest increase was in ` +
      `${low(max.territorio)}, ${pct(max.ia)}, according to INDEC. ` + (min.ia < 0 ? `By contrast, ${low(min.territorio)} cost ${pct(-min.ia)} less ` +
        `than a year earlier. ` : `The smallest was in ${low(min.territorio)}, ${pct(min.ia)}. `) + `The region's index for all items ` +
      `${cambio(gen)}. INDEC publishes this detail by region, not for the country as a whole.`,
    ipdTip: (d, ED) => `<b>${d.territorio}</b><br>${d.desc}<br>${pct(d.ia)} in the 12 months through ${per(ED.mes)}<br>${pct(d.m)} in the month`,
    ciRegs: [["pais", "Argentina"], ["gba", "Greater Buenos Aires"], ["pampeana", "Pampas"], ["noreste", "Northeast"], ["noroeste", "Northwest"],
      ["cuyo", "Cuyo"], ["patagonia", "Patagonia"]],
    ciMonto: "Amount in pesos", ciMes: "Starting month", ciEn: "Region", ciVacio: "Enter an amount in pesos.",
    ciRes: (v, x, n, k, desde, hasta) => `${n0(v)} pesos in ${mesTx(desde)} ${k === "pais" ? "nationwide" : `in ${regArt(n)}`} buy as much as ` +
      `<b>${n0(v * x)} pesos in ${mesTx(hasta)}</b>: ${x >= 2 ? `prices were ${n1(x)} times as high` : `prices rose ${pct((x - 1) * 100)}`} over that ` +
      `period, according to INDEC's consumer price index.`,
    cpRegs: [["gba", "Greater Buenos Aires"], ["pampeana", "Pampas"], ["noreste", "Northeast"], ["noroeste", "Northwest"], ["cuyo", "Cuyo"],
      ["patagonia", "Patagonia"]],
    cpRegion: "Region", cpLeyenda: "Share of your spending in each category, in %", cpVolver: "Reset to INDEC's weights",
    cpVacio: "Enter a percentage for at least one category.",
    cpRes: (tu, n, ofi, tot) => `With those weights, your prices rose <b>${pct(tu)}</b> in the 12 months through ${per(EIP.mes)} in ${regArt(n)}. ` +
      `With INDEC's weights, ${pct(ofi)}.` + (Math.abs(tot - 100) > 0.5 ? ` Your percentages add up to ${n1(tot)} and are scaled proportionally.` : ""),
  });
});
})();
