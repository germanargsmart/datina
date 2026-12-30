// El artículo de la desocupación, el empleo y la pobreza de las capitales, en inglés (docs/roadmap/INGLES.md): los textos de a-pobreza-desocupacion en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-pobreza-desocupacion", () => ({
  contexto: "Unemployment counts people who are looking for work and cannot find it. Anyone who has stopped looking, or is not looking, does not show up. The employment " +
    "rate measures something else: the share of the whole population that works. Poverty measures whether a household's income covers the total basic basket of food, other goods " +
    "and services. This article sets poverty beside those two figures on work, capital by capital, using the Permanent Household Survey (EPH) of INDEC, Argentina's national statistics institute.",
  medimos: ["Every quarter, INDEC's Permanent Household Survey (EPH) interviews a sample of households in 31 urban areas. The capitals are 24 of those urban areas: the provincial capitals and Buenos Aires City, the national capital."],
  preg: {desocupacion: "How high is unemployment in each capital?", pobreza: "What share of the population is poor in each capital?",
    empleo: "What share of the population works in each capital?"},
  txtVar: {desocupacion: "Low unemployment can mean that there is work or that many people have stopped looking for it, which is why it is shown together with employment.",
    empleo: "The employment rate also depends on age: where more children and older people live, a smaller share of the population works."},
  notas: ["Unemployment and employment: EPH, INDEC, average of the latest four published quarters for each urban area.",
    "Poverty: EPH, INDEC, latest published half-year, % of people in each urban area."],
  partes: [
    {preg: "Is there more poverty in the capitals with higher unemployment?",
      limites: ["A person can have a job and be poor: the unemployment rate does not say how much people earn."]},
    {preg: "Is there more poverty in the capitals where a smaller share of the population works?",
      limites: ["The employment rate is calculated over the whole population, children included. Where there are more children, a smaller share of people work, and poverty is higher among children.",
        "Having a job says nothing about how much it pays or whether it is registered."]}],
  limites: [EN.capitales.aglomerado,
    "The EPH is a sample survey, and in small urban areas the rate for a single quarter is not very precise. That is why the average of four is used.",
    EN.capitales.precision()],
}));
