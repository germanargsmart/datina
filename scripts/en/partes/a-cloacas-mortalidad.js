// El artículo de las cloacas y la mortalidad infantil, en inglés (docs/roadmap/INGLES.md): los textos de a-cloacas-mortalidad en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-cloacas-mortalidad", () => ({
  contexto: "A sewer network carries wastewater away from the home and keeps it from contaminating the water and soil near where the family lives. Infant mortality, the deaths of babies before their first " +
    "birthday, is used around the world as an indicator of a population's living conditions and health. This article compares the share of households connected to the sewer network in each province with its " +
    "infant mortality rate. It shows an inequality among provinces. It does not measure the effect of sewers on babies' health.",
  medimos: ["The sewer figure is the share of households with a toilet that drains to the public sewer network, according to the census, which counts all households.",
    "Infant mortality counts the deaths of babies before their first birthday per 1,000 live births, from the Ministry of Health's vital statistics."],
  preg: {cloaca: "What share of households have a sewer connection in each province?", mortalidad_infantil: "How many babies die before their first birthday in each province?"},
  txtVar: {cloaca: w => { const k = w.F.filter(f => f.cloaca < 50).length;
      return "Bringing sewers to a spread-out city or to rural areas costs more than to a dense city, and many households have a cesspool or a septic tank." +
        (k ? ` In ${k} of the ${w.F.length} jurisdictions, fewer than half of households have a sewer connection.` : ""); },
    mortalidad_infantil: "In provinces with few births, a handful of deaths changes the rate a lot, which is why a three-year average is used. Most infant deaths occur in the first month of life."},
  serie: {
    cloaca: {preg: "How much did it change between the last two censuses?", dato: "The share of households with a sewer connection",
      txt: "The two censuses were 12 years apart. Sewer projects take time, and in the meantime new households are added that also need to be connected."},
    mortalidad_infantil: {preg: "How has infant mortality changed over the years?", dato: "Infant mortality",
      unidad: "deaths of children under 1 per 1,000 live births", u: "# per 1,000 live births",
      txt: "This is the rate for each year, not the three-year average used in the comparison, which is why it jumps more in provinces with few births."}},
  notas: ["Sewers: INDEC, the national statistics institute, 2010 and 2022 censuses, % of households.", "Infant mortality: DEIS, the Ministry of Health's statistics office, vital statistics."],
  limites: ["Many infant deaths are due to conditions that arise around birth, such as prematurity, or to congenital malformations. The causes usually more closely tied to living conditions, such as infectious and respiratory diseases, are only a part of the total.",
    "Infant mortality is a three-year average because, in provinces with few births, the rate for a single year jumps a lot.",
    "Infant mortality also depends on care during pregnancy and childbirth, on families' income and on their health coverage, which this comparison does not measure. Provinces with fewer sewer connections tend to have more poverty and less health coverage as well: the comparison does not separate one from the other.",
    "The census measures whether the home is connected to the network, not whether the water the household uses is safe: piped water is a separate figure in the same census."],
}));
