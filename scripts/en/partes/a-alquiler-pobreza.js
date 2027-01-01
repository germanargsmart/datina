// El artículo del alquiler y la pobreza de las capitales, en inglés (docs/roadmap/INGLES.md): los textos de a-alquiler-pobreza en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-alquiler-pobreza", () => ({
  contexto: "People who do not own the home they live in may rent it or live in one that has been lent to them, among other arrangements. Renting can be a choice, because it makes moving easier, " +
    "or the only option for those with no savings and no access to a mortgage. That is why renting, by itself, does not say whether a household is better or worse off. This article compares, " +
    "capital by capital, the share of people below the poverty line with the share of households that rent, using the Permanent Household Survey (EPH) of INDEC, Argentina's national " +
    "statistics institute. Both are measured in the same households.",
  medimos: ["Every quarter, INDEC's Permanent Household Survey (EPH) asks a sample of households in 31 urban areas about their work and income. The capitals are 24 of those urban " +
    "areas: the provincial capitals and Buenos Aires City, the national capital. The figure for each one is an estimate with a margin of error, which is larger the smaller the city and its sample.",
    "Poverty is the share of people who live in households whose income does not cover the total basic basket of food, other goods and services for their region. Households that rent are those " +
    "that pay rent for the home they live in, not counting those in a home that has been lent or provided to them. A household is a group of people who live under the same roof and share food expenses."],
  preg: {pobreza: "What share of the population is poor in each capital?", alquila: "What share of households rent in each capital?"},
  txtVar: {pobreza: "Each capital's poverty line is the cost of the basket in its region, so the same number of pesos may be enough in one capital and not in another.",
    alquila: "Renting is more common in large cities, where homes cost more, and in cities that draw students or workers from elsewhere."},
  notas: ["Poverty: EPH, INDEC, latest published half-year, % of people in each urban area.",
    "Households that rent: Datina's calculations from the EPH microdata for the latest four published quarters, as a share of all households in each urban area."],
  txt: c => c.rs <= -.2 ? "One possible reading is that renting is more common among middle-income households in large cities, and that poor households more often live in substandard homes " +
    "of their own, in homes lent to them or in low-income informal neighborhoods. The figures by capital are not enough to confirm it." : "",
  limites: [EN.capitales.aglomerado,
    "The share of households that rent is Datina's own calculation from the EPH microdata for the latest four published quarters. The 2022 census, which counts the entire municipality, gives similar but not identical figures.",
    "The EPH asks whether the household rents its home, not how much it pays or how long it has been renting.",
    EN.capitales.precision(),
    "Renting may also be related to other things that this comparison does not measure, such as the size of the city or the arrival of people from other provinces."],
}));
