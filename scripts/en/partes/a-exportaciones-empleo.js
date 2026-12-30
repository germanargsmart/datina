// El artículo de las exportaciones y el empleo privado, en inglés (docs/roadmap/INGLES.md): los textos de a-exportaciones-empleo en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-exportaciones-empleo", () => ({
  contexto: "Exports bring in dollars, but not every industry needs the same number of workers to produce the same amount. Extracting oil or minerals brings in a lot of money with few direct " +
    "employees, while manufacturing, retail and services, which sell mostly within the country, employ many more people. This article sets one figure beside the other, province by " +
    "province, to see whether the provinces that sell the most abroad per resident are also the ones with the most registered jobs in private companies.",
  medimos: ["Each province's exports are exports of goods, assigned to the province where they were produced and divided by its population.",
    "Registered private-sector employment counts the employees that private companies report to the social security registry, SIPA (the Integrated Argentine Pension System), per 100 " +
    "residents. It leaves out people who work for themselves and employees who are not registered."],
  preg: {exportaciones: "How much does each province export per resident?", empleo_privado: "How much registered private-sector employment is there in each province?"},
  txtVar: {exportaciones: w => "Provinces with oil, mining or grain export a lot per resident, especially if they have a small population. " +
      `${EN.nom(w.alto.territorio)} exports about ${n0(w.alto.exportaciones / w.med)} times as much per resident as the jurisdiction in the middle of the ranking.`,
    empleo_privado: w => {
      const {codA} = TXP.cuentas, s = w.F.filter(f => codA(f) !== "02").sort((q, r) => r.empleo_privado - q.empleo_privado)[0];
      return "Buenos Aires City ranks very high because many companies report workers there who do their jobs in other provinces." +
        (codA(w.alto) === "02" ? ` Without it, ${EN.nom(s.territorio)} has the highest figure, ${w.v(s)}.` : "");
    }},
  serie: {
    exportaciones: {preg: "How have exports changed over the years?", dato: "Exports per resident", unidad: "US dollars per resident, not adjusted for inflation", u: "US$# per resident",
      txt: "These are each year's dollars, not adjusted for US inflation, so part of the increase reflects that inflation. The jumps from one year to the next mostly follow harvests and the " +
        "international prices of grain, oil and minerals."},
    empleo_privado: {preg: "How has registered private-sector employment changed over the years?", dato: "Registered private-sector employment", u: "# employees per 100 residents",
      txt: r => r.m1 < r.m0 ? "Where it fell, the number of registered private-sector employees grew more slowly than the population, or shrank." : ""}},
  txt: c => {
    const t3 = [...c.F].sort((q, r) => r.exportaciones - q.exportaciones).slice(0, 3);
    return `The three that export the most per resident, ${EN.lista(t3.map(f => EN.nom(f.territorio)))}, rank ${EN.lista(t3.map(f => EN.ordinalP(c.py.get(f))))} ` +
      `of ${c.n} in registered private-sector employment.`;
  },
  notas: ["Exports: INDEC, the national statistics institute, provincial origin of exports, US dollars per resident, not adjusted for inflation.",
    "Private-sector employment: Secretariat of Labor, SIPA, registered private-sector employees per 100 residents."],
  limites: ["Exports cover only goods. They leave out services, such as software, professional services and tourism.",
    "SIPA, the social security registry, assigns each job to the province where the employer is registered. That is why Buenos Aires City ranks very high, even though some of those jobs are done in other provinces.",
    "Exports per resident depend heavily on population: a province with few people and a large oil field or mine ranks very high even if its total exports are smaller than those of a large province."],
}));
