// El artículo de los aportantes y las jubilaciones, en inglés (docs/roadmap/INGLES.md): los textos de a-aportantes en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Las palabras son las de Población (poblacion.js): "contributors", "retirement or
// survivor benefit", "average pension", "minimum pension with supplements"
EN.articulo("a-aportantes", () => { const {mes, cambio, per} = EN, {cambioP} = EN.serie, mll = v => `${n1(v / 1e6)} million`, mesDe = p => per(mesPer(p));
  const anioMes = d => d.mes ? `${mes(d.mes)} ${d.anio}` : d.anio, hasta = r => r.meses < 12 ? `${r.anio}, through ${mes(r.meses)}` : r.anio;
  return {
  fuentes: "Social Security Secretariat and ANSES (National Social Security Administration), contributors and benefits of the pension system, pensions, and salary of registered employees. INDEC (National Institute of Statistics " +
    "and Censuses), population projections and consumer price index",
  fichas: ["contributors and aging", "pensions"],
  csv: ["Download CSV of contributors and benefits", "Download CSV of pensions"],
  oraciones: ({J, H, ini, ult, vA, vB, salto, masB, nCre, hU}) => { const cuando = anioMes(J), real = mesDe(H.mes_real);
    return {
    respuesta: `${n2(J.ratio)} contributors for each retirement or survivor benefit, in ${cuando}.`,
    bajada: `That is ${n0(J.aportantes)} people paying in and ${n0(J.beneficios)} benefits paid by ANSES. In ${J.ini} there were ${n2(J.ini_ratio)} contributors per benefit. The series peaked at ${n2(J.max)}, in ${J.max_anio}, and hit its low of ` +
      `${n2(J.min)} in ${J.min_anio}.`,
    contexto: "Since 2008, Argentina's national pension system has been pay-as-you-go: the contributions of people who work today, along with earmarked taxes and other funds, pay for today's retirement and survivor benefits. That is why " +
      "people look at how many contributors there are for each benefit. That number depends on two things: how many people have a registered job and contribute, and how many collect a benefit, which grows as the population ages. The number of benefits also grew with the " +
      "moratoriums, programs that, starting in the middle of the 2000s, let people retire without all the required years of contributions.",
    medimos: ["Contributors are the people who pay into the system run by ANSES: employees, self-employed workers, small taxpayers under the simplified monotributo regime and domestic workers. Benefits are the retirement and survivor benefits " +
      "it pays.",
      "Pensions are compared with the average salary of registered employees and, to show how much they buy, are adjusted for inflation with INDEC's consumer price index. The minimum pension is the lowest retirement benefit ANSES pays, and " +
      "supplements are amounts set by the government and paid on top of it."],
    sintesis: [`In ${cuando} there were ${n2(J.ratio)} contributors for each retirement or survivor benefit, compared with ${n2(J.ini_ratio)} in ${J.ini}.`,
      `The number of contributors ${cambio(vA)} from ${ini.anio}, and the number of benefits ${cambio(vB)}.`,
      `The average pension was equal to ${pct(H.pct_jub)} of the average salary of registered employees in ${H.anio}.`,
      `Adjusted for inflation, the minimum pension with supplements ${cambio(H.var_real_min_ad)} from ${H.ini_real}.`],
    lim: ["A benefit is not a person: someone may collect a retirement benefit and a survivor benefit at the same time.",
      "Contributors also include retirees who keep paying in.",
      "Contributions are not the system's only source of money: earmarked taxes and Treasury funds also finance it. The number of contributors per benefit does not say whether the system has enough money.",
      "It does not include provincial pension funds or systems that ANSES does not run. Since April 2019, only benefits that are not suspended are counted, and through 2008 the series includes the private individual-account pension system."],
    notas: ["Contributors and benefits: Social Security Secretariat and ANSES, average for each year. " + (ult.mes ? `The figure for ${ult.anio} is the latest month published.` : "The latest figure is the latest month published."),
      "Pensions: minimum pension, minimum pension with the supplements paid on top of it, average pension and average salary on which registered employees pay contributions, leaving out the aguinaldo. " +
      "Average for each year.",
      `${EN.Mayus(real)} pesos: adjusted for inflation with INDEC's consumer price index, from ${H.ini_real}, the first full year of the nationwide index.`,
      "Population: INDEC projections based on the 2022 census."],
    secciones: [
      {preg: "How many contributors are there for each retirement benefit?",
        tit: `In ${cuando} there were ${n2(J.ratio)} contributors for each retirement or survivor benefit`,
        pie: "People paying in divided by benefits paid by ANSES, average for each year.",
        txt: [`In ${cuando} there were ${n2(J.ratio)} contributors for each retirement or survivor benefit, compared with ${n2(J.ini_ratio)} in ${J.ini}. The highest figure was in ${J.max_anio}, ${n2(J.max)}, and the lowest, in ${J.min_anio}, ` +
          `${n2(J.min)}` + (J.min_anio >= 2001 && J.min_anio <= 2003 ? ", amid the crisis of 2001 and 2002, when registered employment fell." : ".") +
          ` Since ${J.max_anio}, the ratio has fallen by ${n2(J.max - J.ratio)} contributors per benefit. For it to rise again, contributors have to grow faster than benefits, and that depends mostly on how many registered jobs are created.`]},
      {preg: "How many people pay in, and how many benefits are paid?",
        tit: `The number of contributors ${cambio(vA)} from ${ini.anio}, and the number of benefits ${cambio(vB)}`,
        pie: "Millions of people paying in and of benefits paid by ANSES, average for each year.",
        txt: [(vA > 0 && vB > 0 ? `Since ${ini.anio}, contributors have grown by ${pct(vA)} and benefits by ${pct(vB)}. ` : `From ${ini.anio} on, contributors ${cambioP(vA)} and benefits ${cambioP(vB)}. `) +
          `Contributors went from ${mll(ini.aportantes)} to ${mll(ult.aportantes)}, and benefits, from ${mll(ini.beneficios)} to ${mll(ult.beneficios)}.` +
          (vB > vA ? " Benefits grew faster, which is why there are fewer contributors per benefit than at the start. " : " ") +
          `In the population as a whole, according to INDEC projections, the number of people ages 15 to 64 for each person 65 and older goes from ${n1(EV.trab_hoy)} in ${EV.anio} to ${n1(EV.trab_fin)} in ${EV.anio_fin}. With fewer working-age ` +
          "people for each older person, keeping the same ratio will take more registered employment."]},
      {preg: "In which years did benefits grow the most?",
        tit: `Benefits grew the most in ${salto.anio}: ${pct(salto.b)}`,
        pie: "% change from the previous year, full years.",
        txt: [`Benefits grew the most in ${salto.anio}: ${pct(salto.b)} in a single year, while contributors ${cambioP(salto.a)}. In ${masB} of the ${nCre} years, benefits grew more than contributors. The biggest jumps in benefits coincide with the ` +
          "moratoriums, which brought in, all at once, many people who did not have all the required years of contributions. Contributors, by contrast, follow registered employment: they grow when the economy grows and fall in crises, as in 2002 " +
          "and 2020."]},
      {preg: "How does a pension compare with a salary?",
        tit: `The average pension was equal to ${pct(H.pct_jub)} of the average salary in ${H.anio}`,
        pie: "% of the average salary on which registered employees pay contributions, leaving out the aguinaldo, a mandatory bonus of half a month's pay. Average for each year.",
        txt: [`In ${H.anio}${H.meses < 12 ? `, through ${mes(H.meses)},` : ""} the average pension was equal to ${pct(H.pct_jub)} of the average salary of registered employees, and the minimum pension, with the supplements paid on top of it, to ` +
          `${pct(H.pct_min_ad)}. In ${H.ini}, they were equal to ${pct(H.ini_pct_jub)} and ${pct(H.ini_pct_min_ad)}. The minimum pension with supplements was highest relative to the salary in ${H.max_pct.anio}, at ${pct(H.max_pct.v)}, and lowest in ` +
          `${H.min_pct.anio}, at ${pct(H.min_pct.v)}. In ${H.anio}, the average survivor benefit was equal to ${pct(hU.pct_pension)} of the salary, and the average of all benefits, to ${pct(H.pct_haber)}.`]},
      {preg: "How much do pensions buy?",
        tit: `Adjusted for inflation, the minimum pension with supplements ${cambio(H.var_real_min_ad)} from ${H.ini_real}`,
        pie: `${EN.Mayus(real)} pesos a month, adjusted for inflation. Average for each year.`,
        txt: [`Adjusted for inflation, from ${H.ini_real} to ${H.anio} the minimum pension with supplements ${cambio(H.var_real_min_ad)}, the average pension ${cambio(H.var_real_jub)} and the average salary of registered employees ` +
          `${cambio(H.var_real_sal)}. The minimum pension with supplements was highest in ${H.min_ad_real_max.anio}, at ${n0(H.min_ad_real_max.v)} in ${real} pesos, and in ${H.anio} it was ${n0(H.min_ad_real)}. In ${real} pesos, the average ` +
          `pension in ${H.anio} was ${n0(hU.jubilacion_promedio_real)} and the average salary, ${n0(hU.salario_promedio_real)}.` +
          (H.var_real_min_ad < H.var_real_sal ? ` The minimum pension with supplements is also equal to a smaller share of the salary than in ${H.ini_real}.` : "")]},
    ]};
  },
  rot: {
    "aportantes-ratio": {razon: "Per benefit", anio: anioMes},
    "ap-cuentas": {aportantes: "Contributors", beneficios: "Benefits", anio: anioMes, valor: v => n1(v / 1e6) + "M", eje: v => v === 0 ? "0" : n0(v / 1e6) + "M"},
    "ap-crec": {aportantes: "Contributors", beneficios: "Benefits"},
    "aportantes-haberes": {anio: hasta, jub: ["Average pension", "Average"], min: ["Minimum with supplements", "With extras"]},
    "ap-real": {anio: hasta, valor: v => n0(v / 1e3) + "K", eje: v => v === 0 ? "0" : sin0(n1(v / 1e6)) + "M", sal: ["Average salary", "Salary"], jub: ["Average pension", "Pension"], min: ["Minimum with supplements", "Minimum"]},
  },
}; });
