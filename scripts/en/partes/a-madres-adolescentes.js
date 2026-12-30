// El artículo de la maternidad adolescente, en inglés (docs/roadmap/INGLES.md): los textos de a-madres-adolescentes en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Las palabras son las de Población y Salud: "births to mothers under 20",
// "teenage motherhood", "unmet basic needs". Sobrio, sin adjetivos
EN.articulo("a-madres-adolescentes", () => { const {nom, lista} = EN, {respuestaMas, relacion, rTxt, trend, pctAbs} = EN.serie;
  return {
  fuentes: "DEIS, the Ministry of Health's statistics office, vital statistics. World Bank, birth rate and population of the OECD countries. INDEC (National Institute of Statistics and Censuses), National Census of Population, Households and Housing",
  fichas: ["teenage motherhood", "teenage births and living conditions", "births"],
  csv: ["Download CSV by province", "Download CSV by year"],
  oraciones: ({N, nP, y0, yU, bajaron, mas, masRel, menosRel, relMas, relMenos, alto, bajo, maxIni, sobre, mitad, medRel, vAdo, vTot, vResto, siempreMenos, c}) => ({
    respuesta: `From ${n1(N.pct_ini)} to ${n1(N.pct_ult)} of every 100 births nationwide, between ${N.anio_ini} and ${N.anio_ult}.`,
    bajada: `The number of births to mothers under 20 went from ${n0(N.ado_pico)} in ${N.ado_anio_pico}, the peak since ${N.anio_ini}, to ${n0(N.ado_ult)} in ${N.anio_ult}: ${pct(Math.abs(N.ado_caida))} fewer. ` +
      (bajaron === nP ? `The share of births to teenage mothers fell in all ${nP} jurisdictions.` : `The share of births to teenage mothers fell in ${bajaron} of the ${nP} jurisdictions.`),
    contexto: "Having a child before age 20 changes a teenager's life: it can interrupt school and a first job, and many of those pregnancies were unintended. That is why teenage motherhood is one of the most closely followed figures in public " +
      "health. Over the same years, the total number of births also fell, among mothers of all ages. This article shows how much teenage motherhood fell in each province, without attributing the decline to a cause.",
    medimos: ["Teenage motherhood is measured here as the share of each year's births whose mother was under 20, according to the Ministry of Health's vital statistics. Each birth is counted in the province where the mother lives.",
      "Unmet basic needs is a census measure: a household has them if it meets at least one of five deprivation criteria, such as more than three people per room, precarious housing, having no toilet or a child ages 6 to 12 who does not attend school."],
    sintesis: [`The share of births to mothers under 20 fell from ${pct(N.pct_ini)} to ${pct(N.pct_ult)} between ${N.anio_ini} and ${N.anio_ult}.`,
      bajaron === nP ? `It fell in all ${nP} jurisdictions, and in ${mitad} it fell by half or more.` : `It fell in ${bajaron} of the ${nP} jurisdictions.`,
      `Births to teenage mothers fell ${pctAbs(vAdo)}, and all births, ${pctAbs(vTot)}.`,
      `In ${N.anio_ult}, the highest share was in ${nom(alto.territorio)}, ${pct(alto[ADO_ULT])}, and the lowest, in ${nom(bajo.territorio)}, ${pct(bajo[ADO_ULT])}.`,
      `Across the jurisdictions, unmet basic needs and teenage motherhood have ${relacion(c.rs)}.`],
    lim: ["This is the share of births, not the number of births per 1,000 teenagers: it also changes when births to adult mothers change.",
      "Over those years there were changes in sexual and reproductive health policies, including a national plan to prevent unintended teenage pregnancy, in place since 2017, as well as in education and the economy. This data cannot separate the " +
      "effect of each change.",
      "Vital statistics are published with a lag of more than a year, and a birth may be registered late.",
      `The relationship with unmet basic needs is between provinces, not between people, and compares the 2022 census with births in ${N.anio_ult}.`,
      ...(Math.abs(c.rs) < .4 ? [`With ${c.n} jurisdictions and ${relacion(c.rs)}, the difference between the two halves may be due to chance.`] : [])],
    notas: ["Births: vital statistics from DEIS (Ministry of Health), live births by the mother's age and province of residence.",
      `OECD: World Bank estimate for ${N.ocde_ult}, based on the birth rate and population of the 38 member countries, which do not include Argentina.`,
      "Unmet basic needs: INDEC, 2022 census, % of households.",
      `The relationship is measured with the Spearman correlation: ${rTxt(c.rs)}, on a scale from −1 to 1.`],
    secciones: [
      {preg: "How much did it fall in each province?",
        tit: bajaron === nP ? `The share of births to teenage mothers fell in all ${nP} jurisdictions` : `The share of births to teenage mothers fell in ${bajaron} of the ${nP} jurisdictions`,
        pie: `% of live births in each province. The light circle marks ${N.anio_ini} and the dark one, ${N.anio_ult}.`,
        txt: [`The largest decline, in percentage points, was in ${nom(mas.territorio)}: from ${pct(mas[ADO_INI])} to ${pct(mas[ADO_ULT])} of births. In ${N.anio_ult}, the highest share was in ${nom(alto.territorio)}, ${pct(alto[ADO_ULT])}, and the ` +
          `lowest, in ${nom(bajo.territorio)}, ${pct(bajo[ADO_ULT])}. In ${N.anio_ini}, the highest had been ${pct(maxIni)}. In ${N.anio_ult}, the share was above the national average in ${sobre.length} jurisdictions: ${lista(sobre.map(nom).sort())}.`]},
      {preg: "Where did it fall the most in proportion?",
        tit: `In ${mitad} of the ${nP} jurisdictions, it fell by half or more`,
        pie: `% decline in the share of births to teenage mothers between ${N.anio_ini} and ${N.anio_ult}, relative to its ${N.anio_ini} level.`,
        txt: [`In proportion to its ${N.anio_ini} level, the largest decline was in ${nom(masRel.territorio)}: ${pct(relMas)}. The smallest was in ${nom(menosRel.territorio)}, ${pct(relMenos)}. In ${mitad} of the ${nP} jurisdictions, the share of births to ` +
          `teenage mothers fell by half or more. The median decline, in proportion, was ${pct(medRel)}. In a province where teenage motherhood is low, the share can fall by few percentage points but by a lot in proportion: that is why both are shown.`]},
      {preg: "How many births to teenage mothers are there each year?",
        tit: `From ${n0(N.ado_pico)} in ${N.ado_anio_pico} to ${n0(N.ado_ult)} in ${N.anio_ult}`,
        pie: "Live births to mothers under 20, recorded in vital statistics.",
        txt: [`Since ${N.anio_ini}, births to teenage mothers have fallen ${pctAbs(vAdo)}: from ${n0(y0.madres_menores_20)} to ${n0(yU.madres_menores_20)}, or from about ${n0(y0.madres_menores_20 / 365)} a day to about ` +
          `${n0(yU.madres_menores_20 / 365)}. ` + (siempreMenos ? `Since ${N.ado_anio_pico}, there have been fewer each year than the year before.` : "")]},
      {preg: "Did births to teenage mothers fall more than other births?",
        tit: `Since ${N.anio_ini}, births to teenage mothers have fallen ${pctAbs(vAdo)}, and all births, ${pctAbs(vTot)}`,
        pie: `Index, ${N.anio_ini} = 100.`,
        txt: [`Births to teenage mothers fell more than all births: since ${N.anio_ini}, ${pctAbs(vAdo)} compared with ${pctAbs(vTot)}. That is why their share of births also fell, from ${pct(N.pct_ini)} to ${pct(N.pct_ult)}. Had they fallen as much as the ` +
          `rest, the share would have stayed the same. Births to mothers 20 and older fell ${pctAbs(vResto)}: births are down overall, but the decline is steeper among teenagers.`]},
      {preg: "Did births also fall in other countries?",
        tit: `Since ${N.anio_pico}, births have fallen ${pctAbs(N.caida)} in Argentina and ${pctAbs(N.ocde_caida)} in the OECD`,
        pie: `Index, ${N.anio_ini} = 100. The OECD figure is a World Bank estimate for the 38 member countries.`,
        txt: [`The decline in births is not unique to Argentina, but it was faster in Argentina. Since ${N.anio_pico}, the year with the most births in the series, they have fallen ${pctAbs(N.caida)} in Argentina and ${pctAbs(N.ocde_caida)} in the 38 OECD countries ` +
          `as a group, through ${N.ocde_ult}. The OECD brings together mostly high-income countries, where births had been falling for decades and teenage motherhood was much lower. In ${yU.anio}, Argentina had ${n0(yU.idx_argentina)} births for ` +
          `every 100 in ${y0.anio}. The comparison is with all births, not with births to teenage mothers.`]},
      {preg: "Is teenage motherhood more common where more households have unmet basic needs?",
        tit: `Unmet basic needs and births to teenage mothers: ${relacion(c.rs)}`,
        pie: `Each dot is a jurisdiction. Unmet basic needs: % of households, 2022 census. Births to teenage mothers: % of births, ${N.anio_ult}. ${trend}`,
        txt: [`${respuestaMas(c.rs)} In the ${c.h} jurisdictions with the largest shares of households with unmet basic needs, the median share of births to teenage mothers is ${pct(c.medMas)}. In the ${c.h} with the smallest, it is ${pct(c.medMenos)}. The ` +
          `jurisdiction furthest from the trend is ${nom(c.lejos.territorio)}, where ${pct(c.lejos.pct_hog_nbi_2022)} of households have unmet basic needs and ${pct(c.lejos.madres_adolescentes)} of births are to teenage mothers. The fact that they go ` +
          "together does not mean that one causes the other."]},
    ],
  }),
  rot: {
    "ado-provincias": {puntos: " percentage points"},
    "ado-rel": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>Fell ${pct(d.baja)}: from ${pct(d[ADO_INI])} to ${pct(d[ADO_ULT])} of births`},
    "ado-serie": {menores: ["Mothers under 20", "Under 20"]},
    "ado-indices": {todos: ["All births", "All"], ado: ["To teenage mothers", "Teenage"]},
    "ado-ocde": {ocde: "OECD"},
    "ado-nbi": {ejeX: "Households with unmet basic needs", ejeY: "Births to teenage mothers", vx: v => `${pct(v)} of households`, vy: v => `${pct(v)} of births`},
  },
}; });
