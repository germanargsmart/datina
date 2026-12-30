// El artículo de la cobertura de salud, la esperanza de vida y la maternidad adolescente, en inglés (docs/roadmap/INGLES.md): los textos de a-cobertura-esperanza en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-cobertura-esperanza", () => ({
  contexto: "In Argentina, health insurance is either an obra social, which is employment-based, or a private plan, and most people with an obra social have it through a registered job. That is why the lack of health " +
    "insurance is used here as a sign of each province's economic conditions, not as a measure of access to health care: public hospitals treat everyone. This article compares the share of people without coverage with " +
    "two figures: life expectancy at birth, which sums up mortality conditions, and the share of births that are to teenage mothers.",
  medimos: ["People without health insurance or a government health plan are those with no obra social, no private plan and no government health plan, according to the census.",
    "Life expectancy at birth is how many years a baby would live on average if the mortality rates at each age stayed as they are today. Teenage motherhood is the share of births in which the mother was under 20."],
  preg: {sin_cobertura: "What share of the population has no health insurance or government health plan?", esperanza_vida: "How many years is a baby expected to live in each province?",
    madres_adolescentes: "What share of births are to teenage mothers?"},
  txtVar: {sin_cobertura: "Where there is more registered employment, more people have an obra social: the lack of health insurance tracks informal work.",
    esperanza_vida: "Women live longer than men on average in every jurisdiction. This figure combines the two.",
    madres_adolescentes: "This is a proportion: if adult women have fewer children, the share of births to teenage mothers rises even if the number of those births does not change."},
  serie: {
    sin_cobertura: {preg: "How much did it change between the last two censuses?", dato: "The share of people without health insurance or a government health plan"},
    madres_adolescentes: {preg: "How much has teenage motherhood changed?", dato: "The share of births to teenage mothers"}},
  notas: ["Coverage: INDEC, the national statistics institute, 2010 and 2022 censuses, % of people.", "Life expectancy: INDEC, life tables by province.",
    "Teenage motherhood: DEIS, the Ministry of Health's statistics office, % of live births."],
  partes: [
    {preg: "Do people live shorter lives where fewer have health insurance?",
      limites: ["Life expectancy sums up mortality at every age in a single year, and it changes with that year's events, such as an epidemic. Check which year the figure is from before comparing it with other periods."]},
    {preg: "Are more births to teenage mothers where fewer people have health insurance?",
      limites: ["Teenage motherhood is measured as the share of births that are to mothers under 20, not as births per 1,000 teenagers, so it also depends on how many children adult women have in each province.",
        "The teenage motherhood chart compares the same figure with other census indicators, such as unmet basic needs and the share of adults who finished secondary school."]}],
}));
