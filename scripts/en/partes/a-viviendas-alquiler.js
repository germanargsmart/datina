// El artículo de los departamentos y el alquiler en las capitales, en inglés (docs/roadmap/INGLES.md): los textos de a-viviendas-alquiler en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-viviendas-alquiler", () => ({
  contexto: "A household that does not own its home may rent one, and in cities most rentals are apartments. Cities grow up or out, with buildings downtown or with neighborhoods of houses on the " +
    "outskirts, and each pattern changes how much it costs to build, how many people fit on each block and who can afford to buy. This article compares, capital by capital, the share of dwellings that " +
    "are apartments with the share of households that rent, according to the latest census.",
  medimos: ["The census counts every dwelling and every household in each municipality, without sampling, so the figure for each capital does not have a survey's margin of error. The drawback is that it " +
    "is taken every 10 years or more, so it is best read together with more recent data, such as the Permanent Household Survey. The 2022 census was the first that people could also answer online. The capitals compared here are the provincial capitals and Buenos Aires City, the national capital.",
    "Apartments are dwellings in a building with several units. Households that rent are those that pay rent for the home they live in. A household is a group of people who live under the same " +
    "roof and share food expenses."],
  preg: {en_departamento: "What share of dwellings are apartments in each capital?", alquila: "What share of households rent in each capital?"},
  txtVar: {en_departamento: "Apartments are concentrated in large, dense cities, where land is expensive and construction goes up rather than out. In small capitals, houses are the norm: in several of them, fewer than " +
      "one dwelling in seven is an apartment. An apartment can be in a two-story building or in a tower: the census does not distinguish by height.",
    alquila: w => { const k = w.F.filter(f => f.alquila > 100 / 3).length;
      return "Renting is more common where there are more small households, students and people who come from elsewhere, and where buying a home costs more." +
        (k > 1 ? ` In ${k} capitals, more than a third of households rent.` : ""); }},
  notas: ["Apartments and rentals: INDEC, the national statistics institute, 2022 census, by municipality. For Buenos Aires City, its 15 comunas, or districts. Each capital's municipality may be smaller than the city that appears on a map.",
    "Dwellings that are apartments: private dwellings of the apartment type as a share of all occupied private dwellings. Households that rent: households that report renting the home they live in, " +
    "as a share of all households."],
  txt: c => c.rs >= .4 ? "There is a simple explanation for why they go together: an apartment is usually easier to rent out than a house, and many are built for that purpose. But the size of the city, " +
    "the price of homes and the people who arrive from elsewhere also matter, and this comparison does not separate them." : "",
  limites: ["Apartments are concentrated in the largest and densest cities, which also have more small households, more students and more people who come from elsewhere. This comparison does not separate those things.",
    "The census asks whether the household rents its home, not how much it pays or how long it has been renting.",
    "Renting is counted among households: vacant dwellings and those for temporary use, such as vacation homes, are not part of the calculation even if they are rented out.",
    "Each capital is its municipality, and Buenos Aires City, its 15 comunas, or districts. In Mendoza and San Juan the municipality is only the center of a much larger city, and that of San Miguel de Tucumán includes part of the department (similar to a county) of Lules.",
    "There are no official statistics on home prices or rents that would allow a comparison of the 24 capitals. That is why this article does not say whether renting costs more or less where there are more apartments."],
}));
