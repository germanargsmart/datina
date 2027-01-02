(() => {
const BREVES = {"f-carne": ["How much meat does each resident eat?", "Apparent consumption of beef, chicken and pork per resident, in kilograms a year, 1990 through 2025"], "f-migracion-historia": ["How many people born in other countries did each census count?", "Share of the population born in another country in each national census, percent, 1869 to 2022"], "f-nacimientos": ["How many babies are born each year?", "Births per year in Argentina and the OECD, index 2012 = 100, 2012 to 2024"], "f-patentes": ["How many new cars and motorcycles are registered each year?", "New cars and motorcycles registered each year, 2000 through 2025"], "f-receptivo": ["How many tourists from abroad arrive in the country?", "Nonresident tourists who arrived in Argentina, 2010 through 2025"], "f-visitas": ["How many visits do national parks get, and which get the most?", "Visits recorded at national parks with entry control, by residents and nonresidents, 2008 through 2025, and at each park in 2025 and 2026, compared with 2019, before the pandemic"]};
EN.anotar("LEAD", () => ({"migracion-historia": EN.breves.migracionHistoria}));
EN.anotar("TX", () => ({nacimientos: EN.breves.nacimientos(), receptivo: EN.breves.receptivo(), patentes: EN.breves.patentes(), carne: EN.breves.carne(),
visitas: EN.breves.visitas()}));
EN.anotar("TXP:articulos", () => EN.textos("articulos", {
cuenta: (n, tema) => `${n} ${n === 1 ? "article" : "articles"}${tema ? ` in ${tema}` : ""}.`,
}));
EN.anotar("TXP:breves", () => EN.textos("breves", {
ficha: f => { if (!BREVES[f[0]]) throw new Error(`datina, inglés: falta la pregunta de ${f[0]} (Datos breves)`); return BREVES[f[0]]; },
argentina: "Argentina", ocde: "OECD", turistas: "Tourists", autos: "Cars", motos: "Motorcycles", carne: "Beef", carneCorta: "Beef", pollo: "Chicken", cerdo: "Pork",
otroPais: "Born in another country", otroPaisCorto: "Other country", limitrofes: "Born in neighboring countries", limitrofesCorto: "Neighboring",
total: "Total", residentes: "Residents", noResidentes: "Nonresidents",
millones: v => n2(v / 1e6) + "M", millonesEje: v => n1(v / 1e6) + "M", miles: v => n0(v / 1e3) + "K",
ver: "See the full chart", falla: "The chart could not be drawn.",
}));
})();
