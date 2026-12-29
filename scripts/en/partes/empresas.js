// La página Empresas en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/empresas.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/empresas.js y lo pide sitio/en/empresas.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos y
// sus cuadros de TXP.empresas.
(() => {
const {nom, frente, per, cambio, lista} = EN;
// dónde bajó y dónde subió la cantidad de empleadores (emrDonde en datina.js)
const donde = E => {
  const en = (verbo, xs) => xs.length ? [`${verbo} in ${xs.length === 24 ? "all 24 jurisdictions" : xs.length > 3 ? `${xs.length} of the 24 jurisdictions` : lista(xs.map(nom))}`] : [];
  return lista([...en("fell", E.bajan), ...en("rose", E.suben), ...en("barely changed", E.iguales)]);
};
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const EM = R.empresas, EMR = R.empleadores, SOC = R.sociedades;
  return {
    empresas: v => v === "serie"
      ? `In ${per(EMR.mes)}, there were ${n0(EMR.total)} employers nationwide, compared with ${n0(EMR.total_prev)} a year earlier. The highest number in the ` +
        `series, which starts in ${per(EMR.ini)}, was ${n0(EMR.max)}, in ${per(EMR.max_mes)}. The first years also reflect employers joining a system that had just been created.`
      : v === "var_12m"
      ? `The number of employers nationwide ${cambio(EMR.var)} between ${per(EMR.mes_prev)} and ${per(EMR.mes)}: ${n0(Math.abs(EMR.dif))} ${EMR.dif < 0 ? "fewer" : "more"}, counting each one only once. ` +
        `The number ${donde(EMR)}. ` + (EMR.var_min[1] < 0 ? `The largest drop was in ${nom(EMR.var_min[0])}, ${pct(Math.abs(EMR.var_min[1]))}. ` : "") +
        (EMR.var_max[1] > 0 ? `The largest increase was in ${nom(EMR.var_max[0])}, ${pct(EMR.var_max[1])}. ` : "") + `The size of a drop is not the number of employers that closed.`
      : `${nom(EMR.top)} had ${n1(EMR.top_v)} employers per 1,000 residents${frente(EMR.top_v, EMR.pais_1000)}. ${nom(EMR.top2)} was next, with ${n1(EMR.top2_v)}. ` +
        `${nom(EMR.low)} had ${n1(EMR.low_v)}${frente(EMR.low_v, EMR.pais_1000)}. Over 12 months, the number of employers ${donde(EMR)}.`,
    "empresas-tamano": v => v === "sec"
      ? `In ${EM.anio}, ${pct(EM.sec_servicios)} of private companies with employees nationwide were in services, ${pct(EM.sec_comercio)} in ` +
        `wholesale and retail trade, ${pct(EM.sec_industria)} in manufacturing, mining and energy, ${pct(EM.sec_agro)} in agriculture and fishing, ` +
        `and ${pct(EM.sec_construccion)} in construction. The share in agriculture and fishing ranged from ${pct(EM.agro_ext[1][1])} in ` +
        `${nom(EM.agro_ext[1][0])} to ${pct(EM.agro_ext[0][1])} in ${nom(EM.agro_ext[0][0])}.`
      : `In ${EM.anio}, ${pct(EM.tam_micro)} of private manufacturing, trade and services companies nationwide were microenterprises, ` +
        `${pct(EM.tam_pequenas)} were small, ${pct(EM.tam_medianas)} medium-sized and ${pct(EM.tam_grandes)} large. The share of ` +
        `microenterprises ranged from ${pct(EM.micro_ext[1][1])} in ${nom(EM.micro_ext[1][0])} to ${pct(EM.micro_ext[0][1])} in ` +
        `${nom(EM.micro_ext[0][0])}. Size refers to the whole company: a large company may have few employees in a given province.`,
    sociedades: v => v === "serie"
      ? `In ${SOC.anio}, ${n0(SOC.total)} business corporations were formed nationwide, compared with ${n0(SOC.total_ant)} in ${SOC.anio - 1}. ` +
        `Simplified joint-stock companies (SAS), which have existed since 2017, made up ${pct(SOC.pct_sas)} in ${SOC.anio}. The series comes ` +
        `from the registry as published in ${SOC.registro}: companies that were later dissolved may be missing, so earlier years may be undercounted.`
      : `In ${SOC.anio}, ${n0(SOC.total)} business corporations were formed nationwide, ${n1(SOC.pais)} per 100,000 residents, according to ` +
        `the National Registry of Companies. Simplified joint-stock companies (SAS) made up ${pct(SOC.pct_sas)}. The highest rate was in ` +
        `${nom(SOC.top[0])}, ${n1(SOC.top[1])} per 100,000, followed by ${nom(SOC.top2[0])}, at ${n1(SOC.top2[1])}. The lowest was in ` +
        `${nom(SOC.bajo[0])}, at ${n1(SOC.bajo[1])}.` + (SOC.top[0] === "CABA" ? ` Buenos Aires City accounted for ${pct(SOC.caba_pct)} of ` +
          `the business corporations formed nationwide. Each one is counted at its tax address, which may not be where it operates.` : ""),
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const EM = R.empresas;
  return {
    dinamica: `In ${EM.ult}, openings equaled ${pct(EM.te)} of all companies active during the year (the entry rate), and closures ` +
      `${pct(EM.ts)} (the exit rate). Each company counts only once, in the province where it reports the most employees. The net change ` +
      `was ${EM.neta > 0 ? "+" : EM.neta < 0 ? "−" : ""}${n1(Math.abs(EM.neta))} percentage points, and ` +
      `${EM.positivas === 0 ? "no jurisdiction" : (EM.positivas < 12 ? "only " : "") + (EM.positivas === 1 ? "one jurisdiction" : EM.positivas + " jurisdictions")} ` +
      `had more openings than closures. The highest entry rate in the series was ${pct(EM.te_max)}, in ${EM.te_max_anio}. Of the years since ` +
      `${EM.ini}, ${EM.anios_negativos} had more closures than openings.`,
  };
});
// las notas de la parte de esta página (scripts/partes/empresas.js), después de correrla
EN.anotar("empresas", () => {
  const EM = R.empresas, SOC = R.sociedades, GEM = R.grandes_empresas;
  EN.notas({
    "empresas-nota": `Here, an employer is a company or other entity with at least one person on its payroll and either a current contract with a ` +
      `workers' compensation insurer (ART) or approval to self-insure, according to the Superintendency of Occupational Risks (SRT). Government agencies are ` +
      `included. Neither households that employ domestic workers nor people who work on their own without employees are included. Each employer counts in every province where it reports staff, ` +
      `so the provinces add up to more than the national total, which counts each one only once. An employer drops out of the count when it closes, but also ` +
      `when it no longer has staff or a contract. The SRT revises earlier months with each release. The population is the projection of INDEC ` +
      `(National Institute of Statistics and Censuses) for ${R.anio_pob_ficha.empleadores_provincias}, the same year as the data.`,
    "dinamica-nota": `The chart counts local companies: each company is local in the province where it reports most of its employees, so the ` +
      `provinces add up to the national total. A company opens when it reports employees for the first time. It counts as closed after four ` +
      `consecutive quarters, a year, without reporting employees, and the closure is dated to the first of those quarters. That is why the series ` +
      `ends a year before the registered-employment series. The Observatory of Employment and Business Dynamics (OEDE) does not mark that last year ` +
      `as provisional. The rates divide openings and closures by all companies active during the year, including those that opened and those that ` +
      `closed. The “By province” view shows the net change in ${EM.ult}. OEDE splits Buenos Aires Province into the Greater Buenos Aires suburbs ` +
      `and the rest of the province, which are combined here.`,
    "empresas-tamano-nota": `Private companies with at least one employee reported to the social security registry (SIPA), according to the ` +
      `Observatory of Employment and Business Dynamics (OEDE). People who work on their own without employees are not counted. A company with employees ` +
      `in several provinces counts in each one, and the national figure adds up the provinces: that is why the table shows more ` +
      `companies than there are in the country. OEDE splits Buenos Aires Province into the Greater Buenos Aires suburbs ` +
      `and the rest of the province, and a company with employees in both parts counts twice: the province's totals in the table are an upper ` +
      `limit. Size refers to the whole company, based on its average number of employees over the last four quarters, ` +
      `with different cutoffs in each industry: in retail trade, a microenterprise has up to 5 people, a small company up to 26 and a medium-sized ` +
      `one up to 100. OEDE classifies by size only companies in manufacturing, trade and services, which make up ${pct(EM.tam_cubre)} of ` +
      `companies nationwide. Agriculture, mining, construction, and electricity, gas and water are not in that view.`,
    "sociedades-nota": `Business corporations under the General Corporations Law (stock corporations, limited liability companies, Section IV ` +
      `companies, which do not follow one of the law's standard types, and the other types under that law) and simplified joint-stock companies ` +
      `(SAS), by the year of their articles of incorporation and the province of their tax address, according to the Ministry of Justice's ` +
      `National Registry of Companies, as published in ${SOC.registro}. Each company is counted once, even if it has several activities. It does ` +
      `not include civil associations, foundations, cooperatives, mutual societies or branches of foreign companies. The tax address may not be ` +
      `where the company operates. Companies that were dissolved may not be in the registry. Rates per 100,000 residents use INDEC's population ` +
      `projection for ${SOC.anio}.`,
    "grandes-empresas-nota": `This is not a ranking by size: no agency publishes how much each company sells in each province, because what companies report is confidential. A company is included if it is on the list of ` +
      `large companies kept by ARCA, the federal tax and customs agency (with additions through ${per(GEM.arca)}), and has a production site in the province, with a public source and evidence from ${GEM.anio} that it is still operating. ARCA classifies a company as ` +
      `large by its nationwide sales, not by its sales in the province. Companies with the same owner count as one group, except Mastellone, which is owned equally by Arcor and Danone and is counted separately. Datina chooses the three on the map: factories first, from different industries where possible, and only one ` +
      `per group. They are in alphabetical order. The map leaves out companies that in ${GEM.anio} halted production for four weeks or more, cut or suspended at least 10% of their staff in the province, or closed one of their plants there: they are ` +
      `listed separately, with their source. These are the ones we found, and there may be others. Banks, retailers and service companies are not included. For oil and gas, the yellow mark is based on what each company reported producing in the province, ` +
      `the same figures as in the next chart. The list does not update automatically: Datina reviews it every six months.`,
    "empresas-lideres-nota": `Each button shows a different measure, and none of them is revenue: no agency publishes how much each company sells in each province. Oil and gas: output is credited to the company that operates the area and reports what it produces. That company may have partners. ` +
      `Offshore production in federal waters is not included. Companies that merged or changed their name during those months count as one. Gasoline and diesel: cubic meters sold to the public, under the brand of the oil company that sells them, ` +
      `which does not always own the gas station. In Argentina, Pan American Energy sells under the Axion brand, Trafigura under Puma and Delta Patagonia under Gulf. Banks: the count covers branches of banks and finance companies. It does not measure deposits, loans or customers. ` +
      `New cars: the count includes pickups, trucks, trailers and other vehicles, made in Argentina or imported. Each one counts in the province of the registry office where it was registered, which may not be where it is driven. ` +
      `“Nearly tied” means that the leader is less than one percentage point ahead of the second.`,
  });
});
// los textos de sus gráficos, apenas la parte los arma: el de las grandes empresas se escribe al cargar, antes de bajar su tabla
EN.anotar("TXP:empresas", () => {
  const EMR = R.empleadores, SOC = R.sociedades, GEM = R.grandes_empresas, LID = R.empresas_lideres;
  const lugar = r => esc(EN.celda("lugar", r.lugar, "f-grandes-empresas"));
  EN.textos("empresas", {
    pais: v => `Argentina ${v}`,
    empTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000_hab)} per 1,000 residents<br>${n0(d.empleadores)} employers`,
    empTipVar: d => `<b>${d.territorio}</b><br>${n0(d.empleadores)} employers in ${per(EMR.mes)}<br>${n0(d.empleadores_hace12)} in ${per(EMR.mes_prev)}`,
    empleadores: "Employers", mesPer: p => per(mesPer(p)),
    aperturas: "Entry rate", cierres: "Exit rate",
    sectores: [["pct_servicios", "Services"], ["pct_comercio", "Trade"], ["pct_industria_mineria_energia", "Manufacturing, mining and energy"],
      ["pct_construccion", "Construction"], ["pct_agro", "Agriculture and fishing"]],
    tamanos: [["pct_micro", "Micro"], ["pct_pequenas", "Small"], ["pct_medianas", "Medium"], ["pct_grandes", "Large"]],
    provSec: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_servicios)} were in services and ${pct(fp.pct_agro)} in agriculture and fishing.`,
    provTam: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_micro)} were microenterprises and ${pct(fp.pct_grandes)} were large.`,
    socTodas: "Business corporations", socTodasCorto: "All", sas: "SAS",
    socProv: fp => ` ${nom(fp.territorio)} had ${n1(fp.cada_100000)} per 100,000 residents (${n0(fp.sociedades)} business corporations).`,
    socTip: d => `<b>${d.territorio}</b><br>${n0(d.sociedades)} business corporations formed in ${SOC.anio}<br>${n1(d.cada_100000)} per 100,000 ` +
      `residents<br>${pct(d.pct_sas)} SAS<br>${n0(d.sociedades_anterior)} in ${SOC.anio - 1}`,
    nomTerr: nom,
    geNinguna: "None confirmed",
    geDonde: "Where each group has production sites:",
    geElegida: "The selected province",
    geCuantas: n => n === 1 ? "One large company on the list" : `${n} large companies on the list`,
    geGrupo: r => r.empresa.includes(r.grupo) ? "" : ` (part of the ${esc(r.grupo)} group)`,
    geQue: r => `${esc(EN.val(r.actividad))}, ${lugar(r)}${TXP.empresas.geGrupo(r)}`,
    geQueMin: r => { const a = EN.val(r.actividad); return `${esc(/^(Agua|Cerro|Diadema|El|Fortín|La|Ramos|Ranger|Vaca|Veladero|Yerba)\b/.test(a) && !/^Yerba/.test(a) ? a : a.charAt(0).toLowerCase() + a.slice(1))}, ${lugar(r)}${TXP.empresas.geGrupo(r)}`; },
    gePrimera: r => `Largest share of ${EN.val(r.primera_en)}: ${pct(r.primera_pct)} in ${/petróleo|gas/.test(r.primera_en) ? `the 12 months through ${per(GEM.pet_mes)}` : r.primera_anio}`,
    geFuentes: r => `<a href="${esc(r.fuente)}" target="_blank" rel="noopener">Source</a>${r.senal_fuente === r.fuente ? "" : `, <a href="${esc(r.senal_fuente)}" target="_blank" rel="noopener">latest sign of operation, ${r.senal_fecha.length > 4 ? per(mesPer(r.senal_fecha.slice(0, 7))) : r.senal_fecha}</a>`}`,
    geOtras: "Also producing here",
    geHechos: `With a halt, cutback or closure in ${GEM.anio}`,
    geHecho: r => `<a href="${esc(r.hecho_fuente)}" target="_blank" rel="noopener">${esc(EN.val(r.hecho))}</a>`,
    geMapa: g => g ? `Map: the provinces where ${g} has production sites` : "Map: up to three large companies with production sites in each province",
    geTip: (t, xs) => `<b>${nom(t)}</b><br>${xs.map(r => esc(r.empresa)).join(", ") || "None confirmed"}`,
    geLeyFab: "At least one factory",
    geLeySin: "Only oil and gas fields, mines, farms, power plants or ports",
    geLeyPri: "Ranks first in its activity, by an official or industry measure",
    geOrden: "Names are in alphabetical order, not by size.",
    geLeyGrupo: g => `In blue, the provinces where ${esc(g)} has production sites. If it is not among the three on the map, it appears in the province's details.`,
    geTexto: (g, c, xs) => {
      const [a, b] = GEM.grupos, sig = GEM.grupos.filter(x => x !== a && x[1] === b[1]).map(x => x[0]), e = g && GEM.grupos.find(x => x[0] === g), t = xs.filter(r => r.en_el_mapa === "sí").map(r => r.empresa), otras = xs.length - t.length, p = c && nom(NOMBRES[c]);
      return (e ? `${e[0]} has production sites in ${e[1]} of the 24 jurisdictions${e[2] ? ", always with a factory" : ""}. `
        : `${a[0]} is the group with production sites in the most jurisdictions: ${a[1]} of the 24${a[2] ? ", always with a factory" : ""}. ${sig.length > 1 ? `${lista(sig)} are next, with ${b[1]} each` : `${b[0]} is next, with ${b[1]}`}. `) +
        (!c ? "" : t.length ? `In ${p}, the map names ${["", "one company", "two companies", "three companies"][t.length]}: ${lista(t)}${otras ? `. The list has ${otras} more` : ""}.` : `We could not confirm any in ${p}.`);
    },
    // quién lidera en cada provincia
    liNo: {petroleo: "No oil production", gas: "No gas production"},
    liPer: k => ({petroleo: "Share of each province's oil that comes from the areas each company operates", gas: "Share of each province's gas that comes from the areas each company operates",
      nafta: "Share of the gasoline and diesel sold to the public in each province, by oil company", bancos: "Share of the bank branches in each province, by bank or finance company",
      autos: "Share of the new vehicles registered in each province, by brand"})[k] + (LID[k].desde === LID[k].hasta ? `, ${per(LID[k].hasta)}` : `, ${per(LID[k].desde)} through ${per(LID[k].hasta)}`),
    liMapa: k => `Map: ${({petroleo: "the company that produces the most oil", gas: "the company that produces the most gas", nafta: "the oil company that sells the most gasoline and diesel", bancos: "the bank with the most branches", autos: "the brand with the most new car registrations"})[k]} in each province`,
    liIgual: e => `, nearly tied with ${e}`, liDespues: e => `Next, ${e}`,
    liDetalle: (k, n) => `${({petroleo: "Oil", gas: "Gas", nafta: "Gasoline and diesel", bancos: "Banks", autos: "New cars"})[k]}: ${n === 1 ? "a single company" : `the top ${["", "", "two", "three", "four", "five"][n]}`}`,
    liParte: k => ({petroleo: "Share of the province's oil production", gas: "Share of the province's gas production", nafta: "Share of gasoline and diesel sold to the public in the province",
      bancos: "Share of the province's branches", autos: "Share of the province's registrations"})[k],
    liTip: (t, xs, no) => `<b>${t}</b><br>${xs.length ? xs.map(r => `${esc(r.empresa)}, ${pct(r.pct)}`).join("<br>") : no}`,
    liLeyVeces: (e, n) => `${esc(e)} (${n})`,
    liLeyUna: "Leads in only one jurisdiction", liLeyOtras: "The rest", liLeyMas: e => `Darker means a larger share for ${esc(e)}`, liLeyMasNoche: e => `Lighter means a larger share for ${esc(e)}`,
    liTexto: (k, c, xs) => {
      const {jur, primeras: p} = LID[k], [e, n, cods] = p[0], solas = p.filter(x => x[1] === 1).length, medio = p.slice(1).filter(x => x[1] > 1);
      const que = ({petroleo: "produces the most oil", gas: "produces the most gas", nafta: "sells the most gasoline and diesel to the public", bancos: "has the most branches", autos: "has the most new car registrations"})[k];
      const donde = ({petroleo: `the ${jur} oil-producing provinces`, gas: `the ${jur} gas-producing provinces`})[k] || `the ${jur} jurisdictions`;
      return (n === jur ? `${e} ${que} in each of ${donde}.` : `${e} ${que} in ${n} of ${donde}${n < 6 ? `: ${lista(cods.map(x => nom(NOMBRES[x])))}` : ""}.` + (medio.length ? ` Next ${medio.length > 1 ? "are" : "is"} ${lista(medio.map(x => `${x[0]} with ${x[1]}`))}.` : "") +
          (solas > 1 ? ` A different ${({bancos: "bank", autos: "brand"})[k] || "company"} leads in each of the other ${solas}.` : solas ? ` In the remaining one, ${p.at(-1)[0]} leads.` : "")) +
        (!c ? "" : !xs.length ? ` ${nom(NOMBRES[c])} does not produce ${k === "gas" ? "gas" : "oil"}.` : ` In ${nom(NOMBRES[c])}, ${xs[0].empresa}'s share is ${pct(xs[0].pct)}${xs[1] ? ` and ${xs[1].empresa}'s is ${pct(xs[1].pct)}` : ""}.`);
    },
  });
});
})();
