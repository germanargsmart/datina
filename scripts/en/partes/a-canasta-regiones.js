// El artículo de la canasta de cada región, con su calculadora, en inglés (docs/roadmap/INGLES.md): los textos de a-canasta-regiones en ART_SERIE
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-canasta-regiones", () => { const {per, reg, nom, cambio} = EN, {Reg, cambioP} = EN.serie; return {
  fuentes: "INDEC (National Institute of Statistics and Censuses), basic food basket and total basic basket (values by region from the poverty report, monthly series for Greater Buenos Aires and adult equivalent table), and " +
    "incidence of poverty and extreme poverty, Permanent Household Survey (EPH)",
  fichas: ["basic baskets", "poverty by region and city", "poverty and extreme poverty"],
  csv: ["Download CSV of the baskets by region", "Download CSV of the adult equivalent table", "Download CSV of the Greater Buenos Aires basket by month"],
  oraciones: ({C, ae, rMin, rMax, hogMin, hogMax, hogGba, hogMasPob, difT, difA, alimentosMenos, aMax, aMin, iaMin, iaMax, tot, masPob, menosPob, masInd, menosInd, pobCara, gbaCadaMes, subeMas}) => ({
    respuesta: `From ${n0(hogMin)} pesos a month in ${reg(rMin)} to ${n0(hogMax)} in ${reg(rMax)}.`,
    bajada: `That is the total basic basket for ${per(C.reg_mes)} for the reference household of INDEC, Argentina's national statistics institute. It has four people: a 35-year-old man, a 31-year-old woman, a 6-year-old son and an ` +
      "8-year-old daughter. If the income of a household like that falls short of that amount, the household and everyone in it are counted as poor." +
      (gbaCadaMes ? ` For Greater Buenos Aires, the basket is published every month: for ${per(C.mes)}, it was ${n0(C.cbt_hogar)} pesos.` : ""),
    contexto: "INDEC measures poverty by income. It starts by pricing a basket of foods that covers what a person needs to eat, the basic food basket, which sets the extreme poverty line. It then adds other goods and services, " +
      "such as clothing, transportation, education and health care: that is the total basic basket, which sets the poverty line. And because prices and what people buy vary from place to place, INDEC calculates a basket for each of " +
      "the country's six regions.",
    medimos: ["Because a child does not need the same as an adult, each person counts according to their age and sex, in adult equivalents: a man ages 30 to 60 counts as 1, and most other people count as a fraction of that. A household's " +
      "basket is one adult's basket multiplied by the household's total adult equivalents.",
      "Poverty and extreme poverty are the shares of people who live in households with income below their total basket and below their food basket, in the urban areas covered by the Permanent Household Survey."],
    sintesis: [`What INDEC's reference household needed ranged from ${n0(hogMin)} pesos a month in ${reg(rMin)} to ${n0(hogMax)} in ${reg(rMax)}.`,
      `Food ranges from ${pct(aMin.v)} of the total basket in ${reg(aMin.region)} to ${pct(aMax.v)} in ${reg(aMax.region)}.`,
      `Over the last year, the total basket for Greater Buenos Aires ${cambio(C.ia_cbt)} and prices ${cambioP(C.ia_ipc_gba)}.`,
      `Poverty ranges from ${pct(menosPob.pobreza)} of people in ${reg(menosPob.nombre)} to ${pct(masPob.pobreza)} in ${reg(masPob.nombre)}.`],
    lim: ["The poverty line looks only at income: a household that earns barely more than its basket is not counted as poor, even if it lacks other things, such as adequate housing.",
      "The baskets by region come from the semiannual poverty report and are for the last month of each half-year. Only the one for Greater Buenos Aires is published every month.",
      "INDEC does not calculate baskets by province or by city: the calculator uses the one for the region, and prices also vary within a region.",
      "Poverty by region covers the urban areas in the Permanent Household Survey, not the whole region: the survey does not cover rural areas or small towns.",
      "The survey records the income that households report, which may not match what they receive."],
    notas: [`Baskets by region: INDEC's semiannual poverty report, figures per adult equivalent for the last month of the half-year. For the reference household, multiplied by its ${n2(ae)} adult equivalents.`,
      "Greater Buenos Aires basket: INDEC's monthly series. Prices are those in the consumer price index for Greater Buenos Aires.",
      `Poverty and extreme poverty: Permanent Household Survey, ${per(PZA.semestre)}, % of people in each region's urban areas.`],
    secciones: [
      {preg: "How much does a household need in each region?",
        tit: `The basket in ${reg(rMax)} costs ${pct(difT)} more than in ${reg(rMin)}`,
        pie: `Total basic basket for the reference household, pesos a month, ${per(C.reg_mes)}. A household of four, ${n2(ae)} adult equivalents.`,
        txt: [`The basket in ${reg(rMax)} costs ${pct(difT)} more than in ${reg(rMin)}.` +
          (alimentosMenos ? ` For food alone, the gap is ${pct(difA)}: the rest comes from the other goods and services, which carry a different weight in each region.` : "") +
          ` In Greater Buenos Aires, the reference household needed ${n0(hogGba)} pesos.`]},
      {preg: "How much does your household need?", tit: "A household's basket, based on who lives in it and in which region",
        pie: `Each person counts according to INDEC's adult equivalent table, and the basket is the one for ${per(C.reg_mes)} in each region. What you select and the income you enter are not saved or sent: the calculation is done in your browser.`,
        txt: []},
      {preg: "How much of the basket goes to food?",
        tit: `In ${reg(aMax.region)}, food is ${pct(aMax.v)} of the total basket`,
        pie: `Basic food basket as % of the total basic basket, ${per(C.reg_mes)}.`,
        txt: [`In ${reg(aMax.region)}, food is ${pct(aMax.v)} of the total basket, and in ${reg(aMin.region)}, ${pct(aMin.v)}. Where food carries more weight, other goods and services cost less relative to it, and the total basket ` +
          "is closer to the food basket. That is why the same increase in food prices moves the poverty line more in those regions."]},
      {preg: "How much did the cost of the basket rise over the last year?",
        tit: `Over the last year, the total basket for Greater Buenos Aires ${cambio(C.ia_cbt)} and prices ${cambioP(C.ia_ipc_gba)}`,
        pie: "% increase from the same month a year earlier, Greater Buenos Aires.",
        txt: [`In the 12 months through ${per(C.mes)}, the total basket for Greater Buenos Aires ${cambio(C.ia_cbt)}, the food basket ${cambio(C.ia_cba)} and prices overall ${cambioP(C.ia_ipc_gba)}. In the latest month, the total basket ` +
          `${cambio(C.m_cbt)}. By region, in the year through ${per(C.reg_mes)}, the total basket rose between ${pct(iaMin)} and ${pct(iaMax)}.` +
          (subeMas ? " When the basket rises more than prices, the poverty line moves further away even if incomes keep up with inflation." : "")]},
      {preg: "Where are more people below the poverty line?",
        tit: `Poverty ranges from ${pct(menosPob.pobreza)} in ${reg(menosPob.nombre)} to ${pct(masPob.pobreza)} in ${reg(masPob.nombre)}`,
        pie: `% of people in each region's urban areas in ${per(PZA.semestre)}. The line marks the total for the 31 urban areas in the survey.`,
        txt: [(menosPob.nombre === rMax ? `The region with the most expensive basket, ${reg(rMax)}, has the smallest share of people below the poverty line: ${pct(menosPob.pobreza)}.`
          : `${Reg(rMax)}, the region with the most expensive basket, has ${pct(pobCara)} of its people below the poverty line.`) +
          ` The region with the most poverty is ${reg(masPob.nombre)}, at ${pct(masPob.pobreza)}` + (masPob.nombre !== rMax ? `, and its basket costs ${n0(hogMasPob)} pesos a month for the reference household.` : ".") +
          ` Across the 31 urban areas, poverty is ${pct(tot.pobreza)}. Poverty depends on what the basket costs and also on what households in each region earn.`]},
      {preg: "Where are more people below the extreme poverty line?",
        tit: `Extreme poverty ranges from ${pct(menosInd.indigencia)} in ${reg(menosInd.nombre)} to ${pct(masInd.indigencia)} in ${reg(masInd.nombre)}`,
        pie: `% of people in each region's urban areas in ${per(PZA.semestre)}. The line marks the total for the 31 urban areas in the survey.`,
        txt: [`The extreme poverty line marks households whose income does not cover food: ${pct(tot.indigencia)} of people in the 31 urban areas are below it. The share ranges from ${pct(menosInd.indigencia)} in ${reg(menosInd.nombre)} to ` +
          `${pct(masInd.indigencia)} in ${reg(masInd.nombre)}. With small percentages, the survey has a larger margin of error: a one-point gap between two regions may not be real.`]},
    ],
  }),
  calc: {
    region: "Region", quienes: "Who lives in the household", sumar: "Add a person", ingreso: "Household income per month, in pesos (optional)",
    persona: i => `Person ${i}`, edadDe: i => `Age of person ${i}`, sexoDe: i => `Sex of person ${i}`, quitarA: i => `Remove person ${i}`,
    edad: "Age", sexo: "Sex", mujer: "Female", varon: "Male", quitar: "Remove", enLista: nom,
    // las edades de la tabla de adulto equivalente: una que no se entiende es un error
    tramo: e => { let m;
      if (e === "Menos de 1 año") return "Under 1 year";
      if ((m = e.match(/^(\d+) años?$/))) return `${m[1]} ${m[1] === "1" ? "year" : "years"}`;
      if ((m = e.match(/^(\d+) a (\d+) años$/))) return `${m[1]} to ${m[2]} years`;
      if ((m = e.match(/^Más de (\d+) años$/))) return `Over ${m[1]} years`;
      throw new Error(`datina, inglés: la edad "${e}" no se entiende (scripts/en/partes/a-canasta-regiones.js)`); },
    resultado: ({n, u, region, cbt, cba}) => `A household of ${n === 1 ? "one person" : `${n} people`} adds up to ${n2(u)} ${u === 1 ? "adult equivalent" : "adult equivalents"}. In ${reg(region)}, its total basic basket for ` +
      `${per(ECB.reg_mes)} was <b>${n0(cbt)} pesos a month</b>: if its income is below that amount, INDEC counts it as poor. Its food basket, the extreme poverty line, was ${n0(cba)} pesos.`,
    conIngreso: ({v, queda, falta, veces}) => `With ${n0(v)} pesos a month, ` + (queda === "indigencia" ? `it is below the extreme poverty line and also below the poverty line: it is ${n0(falta)} pesos short of its total basket.`
      : queda === "pobreza" ? `it is below the poverty line: it is ${n0(falta)} pesos short of its total basket.` : `it is above the poverty line: its income is ${n2(veces)} times its total basket.`) +
      ` The basket is for ${per(ECB.reg_mes)}: if the income is for a later month, prices have risen since then.`,
  },
  rot: {
    "canasta-regiones": {miles: v => n0(Math.round(v / 1000) * 1000), eje: v => ejeMil(v), tip: d => `<b>${d.territorio}</b><br>Total basic basket: ${n0(d.v)} pesos a month<br>Basic food basket: ${n0(d.cba)} pesos`},
    "canasta-alimentos": {tip: d => `<b>${d.territorio}</b><br>Food is ${pct(d.v)} of the total basket`},
    "canasta-suba": {total: "Total basket", totalCorto: "Basket", precios: "Prices"},
    "canasta-pobreza": {total: v => `Total ${v}`, tip: d => `<b>${d.territorio}</b><br>Poverty: ${pct(d.v)} of people<br>Extreme poverty: ${pct(d.ind)}`},
    "canasta-indigencia": {total: v => `Total ${v}`, tip: d => `<b>${d.territorio}</b><br>Extreme poverty: ${pct(d.v)} of people<br>Poverty: ${pct(d.pob)}`},
  },
}; });
