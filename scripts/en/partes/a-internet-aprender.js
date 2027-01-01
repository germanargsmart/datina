// El artículo de internet en el hogar y Aprender, en inglés (docs/roadmap/INGLES.md): los textos de a-internet-aprender en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-internet-aprender", () => ({
  contexto: "Since the pandemic, when classes moved online, a home connection has become part of school: to look up information, do homework or follow a class. But home internet usually comes with other advantages, " +
    "such as higher incomes or adults with more years of schooling. That is why this comparison shows an inequality among provinces and does not measure the effect of internet access on learning. Each figure is " +
    "shown on its own first, and then the two together.",
  medimos: ["Households with internet are those with an internet connection at home, fixed or through a cell phone, according to the census.",
    "Aprender is Argentina's national learning assessment. In math, it measures what share of 6th graders reach a satisfactory or advanced level, the two highest of four."],
  preg: {internet: "What share of households have internet in each province?", aprender_mat: "What share of children reach a satisfactory or advanced level in math in each province?"},
  txtVar: {internet: w => "Internet service reaches cities before it reaches small towns and the countryside, so the most rural provinces rank near the bottom. " +
      `The gap between ${EN.nom(w.alto.territorio)} and ${EN.nom(w.bajo.territorio)} is ${n0(w.alto.internet - w.bajo.internet)} percentage points. Fixed connections are more common in large cities, which have cable ` +
      "and fiber networks.",
    aprender_mat: () => "Aprender tests children in public and private schools, with the same exam across the country. " + TXP.cuentas.aprPais()},
  serie: {internet: {preg: "And how has access grown over the years?", dato: "The rate of fixed connections per household",
    u: "# fixed connections per 100 households", unidad: "fixed internet connections per 100 households, annual average",
    txt: "The census is taken every 10 years. To follow the trend, ENACOM, the communications regulator, counts fixed internet connections per 100 households. It is not the same measure as the census, because " +
      "it leaves out cell phone connections and a household can have more than one fixed connection."}},
  txt: c => { const r = TXP.cuentas.aprEstatal(c, "internet");
    return r == null ? "" : `With the results of public schools only, the correlation is ${TXP.cuentas.rTxt(r)}, a ${EN.fuerza(r)} relationship.`; },
  notas: ["Internet: INDEC, the national statistics institute, 2022 census, % of households. Fixed connections: ENACOM, average of the four quarters of each year.",
    "Aprender: Datina's own calculations from the assessment's aggregated data, % of 6th graders."],
  limites: ["Having a connection does not say how it is used or whether the children have a computer: the census asks only about the household's connection.",
    "Aprender tests 6th graders from a single year: one year's group can do better or worse for reasons specific to that year, such as lost school days.",
    "Children in private schools tend to live in households with higher incomes, which are also more likely to be connected. That may account for part of the relationship.",
    "The Aprender results are Datina's own calculations from the aggregated data and differ slightly from those in the official report."],
}));
