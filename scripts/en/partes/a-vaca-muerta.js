// El artículo de Vaca Muerta, en inglés (docs/roadmap/INGLES.md): los textos de a-vaca-muerta en ART_SERIE (scripts/partes/articulos.js), con su misma forma. Lo
// controla EN.articulo (articulo.js), en cada estado de los datos. Los términos son los de Petróleo y gas (petroleo.js): "unconventional", "royalties", "frac stages"
EN.articulo("a-vaca-muerta", () => { const {per, nom, lista, cambio, mes} = EN, mil = v => `${n0(v)} thousand barrels a day`;
  return {
  fuentes: "Secretariat of Energy, oil and gas production by well (Chapter IV), hydraulic fracturing data and royalties. Ministry of Economy, savings-investment-financing accounts of each province. Secretariat of Labor, " +
    "SIPA (Integrated Argentine Pension System)",
  fichas: ["oil production", "oil and gas by province", "royalties", "oil and gas jobs"],
  csv: ["Download CSV of output by year", "Download CSV of royalties"],
  oraciones: ({P, h0, hU, CU, mayor, siguen}) => ({
    respuesta: `${n0(P.vm_kbd)} thousand barrels of oil a day, ${pct(P.vm_pct)} of the country's output, from ${per(P.v_desde)} through ${per(P.v_hasta)}.`,
    bajada: `Over the same months, ${nom(P.top)} produced ${mil(P.top_kbd)}. Ten years earlier, from ${per(P.v10_desde)} through ${per(P.v10_hasta)}, it produced ${n0(P.top_antes)} thousand. ` +
      (P.reg_top === P.top ? `For the province, royalties made up ${pct(P.reg_top_pct)} of its total revenue in ${P.reg_anio}.` : ""),
    contexto: "Vaca Muerta is a rock formation in the Neuquén Basin, mostly in Neuquén Province, with oil and gas that do not flow on their own: they are extracted with horizontal wells and hydraulic fracturing, in what is known as " +
      "unconventional production, or shale. It began producing at scale in the 2010s. It changed the country's output, which had been falling, and the economy of the province where most of it lies.",
    medimos: ["Oil production is measured in thousands of barrels a day, averaged over each year. A barrel holds almost 159 liters. Gas is measured in millions of cubic meters a day.",
      "Royalties are what the province collects for what is extracted from its subsoil: a percentage of the wellhead value of the oil and gas."],
    sintesis: [`From ${per(P.v_desde)} through ${per(P.v_hasta)}, Vaca Muerta produced ${n0(P.vm_kbd)} thousand barrels of oil a day, ${pct(P.vm_pct)} of the country's output.`,
      `In ${P.anio_ult}, unconventional production was ${pct(P.pct_nc_ult)} of the oil and ${pct(P.pct_gas_nc_ult)} of the gas.`,
      `A shale well produced an average of ${n0(P.bpd_shale)} barrels a day, and a conventional one, ${n1(P.bpd_conv)}.`,
      `In ${nom(P.reg_top)}, royalties were ${pct(P.reg_top_pct)} of revenue in ${P.reg_anio}.`],
    lim: ["Almost all unconventional oil comes from Vaca Muerta, but not all of it: some is tight oil, from other formations.",
      "Royalties vary with output, the international price and the exchange rate.",
      "The output of a shale well drops quickly in its first years: the average per well mixes new and old wells.",
      "Royalties from federal offshore fields go to the national government, not to the provinces.",
      "Registered jobs are counted in the province where the company registers its workers, which may not be where the field is."],
    notas: ["Output: Secretariat of Energy, production by well (Chapter IV), average for each full year. Shale and tight are classified by the type of resource declared for each well.",
      "Wells and hydraulic fracturing: wells that produced oil during the month and frac stages reported to the Secretariat of Energy.",
      `Royalties: savings-investment-financing accounts of each province (Ministry of Economy), % of total revenue, ${per(P.reg_anio_txt)}. In dollars, crude oil royalties from the Secretariat of Energy, per resident based on INDEC's population projections.`],
    secciones: [
      {preg: "How much oil comes from Vaca Muerta?",
        tit: `In ${P.anio_ult}, unconventional oil was ${pct(P.pct_nc_ult)} of the country's oil`,
        pie: "Thousand barrels a day, average for each year. Shale: unconventional, from formations such as Vaca Muerta. Tight: unconventional, from low-permeability sandstone.",
        txt: [`In ${P.anio_ult}, unconventional oil was ${pct(P.pct_nc_ult)} of the country's output. In ${h0.anio}, it was ${h0.pct_pet_nc < .5 ? "less than 1%" : pct(h0.pct_pet_nc)}. Total output went from ${mil(P.kbd_ini)} in ${P.anio_ini} to ` +
          `${n0(P.kbd_ult)} thousand in ${P.anio_ult}, with a low in ${P.anio_min}: ${n0(P.kbd_min)} thousand. Conventional output, by contrast, fell from ${n0(h0.pet_conv)} to ${mil(hU.pet_conv)}.` +
          (P.record ? ` In ${per(P.mes)}, the country produced ${mil(P.kbd)}, the highest in the series.` : "") +
          ` From January through ${mes(P.ytd.pet.mes)} ${P.ytd.pet.anio}, oil production ${cambio(P.ytd.pet.var)} from the same months of the year before.`]},
      {preg: "How much gas?",
        tit: `In ${P.anio_ult}, unconventional gas was ${pct(P.pct_gas_nc_ult)} of the country's gas`,
        pie: "Million cubic meters a day, average for each year.",
        txt: [`Something similar happened with gas. In ${P.anio_ult}, unconventional gas was ${pct(P.pct_gas_nc_ult)} of the country's output. Total output was ${n1(P.gas_ult)} million cubic meters a day, compared with ${n1(P.gas_ini)} in ` +
          `${P.anio_ini}, with a low in ${P.anio_min_gas}: ${n1(P.gas_min)}. Unconventional gas replaced what was no longer coming out of the old fields. From January through ${mes(P.ytd.gas.mes)} ${P.ytd.gas.anio}, gas production ` +
          `${cambio(P.ytd.gas.var)} from the same months of the year before.`]},
      {preg: "Which basins does the oil come from?",
        tit: `In ${per(P.mes)}, the Neuquén Basin produced ${pct(CU.neuquina)} of the country's oil`,
        pie: `% of the country's oil production, ${per(P.mes)}.`,
        txt: [`In ${per(P.mes)}, the Neuquén Basin, where Vaca Muerta lies, produced ${pct(CU.neuquina)} of the country's oil and ${pct(P.cuencas_gas.neuquina)} of its gas. The Golfo San Jorge Basin, between Chubut and Santa Cruz, for decades the ` +
          `country's most important for oil, produced ${pct(CU.gsj)} of the oil. ${nom(P.segundo)}, the province that produces the most oil after ${nom(P.top)}, went from ${n0(P.segundo_antes)} to ${mil(P.segundo_kbd)} in 10 years.`]},
      {preg: "How much does a Vaca Muerta well produce?",
        tit: `A shale well produced ${P.veces} times as much as a conventional one`,
        pie: `Barrels of oil a day per producing well, average for ${per(P.pozos_mes)}.`,
        txt: [`In ${per(P.pozos_mes)}, ${n0(P.pozos)} wells were producing oil. Shale wells were ${pct(P.pct_pozos_shale)} of them and produced ${pct(P.pct_pet_shale_pozos)} of the oil: a shale well produced an average of ${n0(P.bpd_shale)} barrels a day, ` +
          `and a conventional one, ${n1(P.bpd_conv)}. In ${P.fr_ult}, ${n0(P.fr_etapas)} frac stages (sections of a well that are fractured separately) were completed, ${P.fr_veces} times as many as in ${P.fr_ini}, and ${pct(P.fr_vm_pct)} of them were in Vaca Muerta. In Vaca Muerta, the wells fractured in ` +
          `${P.fr_ult} averaged ${n1(P.dv_etapas_ult)} stages and a horizontal section of ${n0(P.dv_rama_ult)} meters, compared with ${n1(P.dv_etapas_ini)} stages and ${n0(P.dv_rama_ini)} meters in ${P.dv_ini}. The company that produces the most oil is ` +
          `${P.emp_top}, with ${pct(P.emp_top_pct)} of the total.`]},
      {preg: "How much of each province's revenue comes from royalties?",
        tit: `In ${nom(P.reg_top)}, royalties were ${pct(P.reg_top_pct)} of revenue`,
        pie: `% of each province's total revenue, ${per(P.reg_anio_txt)}. Only provinces with royalties.`,
        txt: [`In ${P.reg_anio}, royalties were 10% or more of total revenue in ${P.reg_n_10} ${P.reg_n_10 === 1 ? "province" : "provinces"}, and the highest share was in ${nom(P.reg_top)}: ${pct(P.reg_top_pct)}. The province also collects gross receipts ` +
          `tax on the industry, which does not count as royalties. ${nom(CN.pet_emp_top)} is the province with the most registered jobs in oil and gas extraction and related services: ${n0(CN.pet_emp_top_v)} in ${per(CN.emp_trim)}.`]},
      {preg: "What about per resident?",
        tit: `${nom(P.reg_usd_top)}'s oil royalties came to US$${n0(P.reg_usd_top_hab)} per resident`,
        pie: "Crude oil royalties, US dollars per resident. Only provinces with oil royalties.",
        txt: [`Crude oil royalties came to US$${n0(P.reg_usd_top_hab)} per resident in ${nom(P.reg_usd_top)}. Next come ${lista(siguen.map(r => `${nom(r.territorio)} (US$${n0(r.usd_crudo_hab)})`))}. Per resident, a province with a small ` +
          `population and high output receives far more than a large one. In total, ${nom(mayor.territorio)}'s crude oil royalties were US$${n0(mayor.usd_crudo_millones)} million.`]},
    ],
  }),
  rot: {
    "vm-produccion": {conv: "Conventional"},
    "vm-gas": {conv: "Conventional"},
    "vm-cuencas": {neuquina: "Neuquén", gsj: "Golfo San Jorge", austral: "Austral", cuyana: "Cuyo", noroeste: "Northwest", tip: d => `<b>${d.territorio}</b><br>${pct(d.v)} of the country's oil`},
    "vm-pozos": {shale: "Shale well", convencional: "Conventional well", tip: d => `<b>${d.territorio}</b><br>${n1(d.v)} barrels a day`},
    "vm-regalias": {atrasada: (t, a) => `${nom(t)} (${a})`, tip: d => `<b>${d.territorio}</b><br>Royalties: ${pct(d.pct_regalias)} of revenue in ${d.anio_aif}`},
    "vm-regalias-hab": {tip: d => `<b>${d.territorio}</b><br>US$${n0(d.usd_crudo_hab)} per resident<br>US$${n1(d.usd_crudo_millones)} million in total`},
  },
}; });
