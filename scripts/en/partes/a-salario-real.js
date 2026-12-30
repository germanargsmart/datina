// El artículo del poder de compra de los salarios, en inglés (docs/roadmap/INGLES.md): los textos de a-salario-real en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. "Salario real" es siempre "adjusted for inflation" (regla 6 de INGLES.md)
EN.articulo("a-salario-real", () => { const {per, nom, cambio} = EN, {frente, cambioP, sentido, pctAbs} = EN.serie, m = per; return {
  fuentes: "INDEC (National Institute of Statistics and Censuses), wage index and consumer price index, and Secretariat of Labor, pay of registered private-sector employees by province, from SIPA " +
    "(Integrated Argentine Pension System)",
  fichas: ["wages adjusted for inflation", "salaries by province", "inflation"],
  csv: ["Download CSV by month", "Download CSV by province"],
  oraciones: ({S, P, G, nBaja}) => ({
    respuesta: `${sentido(S.vs_base_priv) ? `${pctAbs(S.vs_base_priv)} ${S.vs_base_priv < 0 ? "less" : "more"} than` : "The same as"} in ${m(S.base)}, in registered private-sector jobs.`,
    bajada: `That is how much a registered private-sector wage bought in ${m(S.mes)}, adjusted for inflation, compared with what it bought in ${m(S.base)}. ` +
      `A public-sector wage bought ${frente(S.vs_base_pub)}. Over the last 12 months, adjusted for inflation, private-sector wages ${cambioP(S.real_priv)} and public-sector wages ` +
      `${cambioP(S.real_pub)}.`,
    contexto: "A raise does not by itself tell whether someone is better off: that depends on how much prices rose over the same period. A wage adjusted for inflation shows how much it can buy. " +
      "Datina calculates it by dividing the wage index of INDEC, Argentina's national statistics institute, by the consumer price index for the same month. " +
      `Both series start in ${m(S.base)}, the first month of the nationwide price index: 100 is what a wage bought that month.`,
    medimos: ["INDEC's wage index tracks what is paid in registered jobs, those declared to social security, in the private and public sectors. It is not one person's wage but how the pay for the same job changes from " +
      "one month to the next.",
      "The figure for the provinces is a different one: the average pay of registered private-sector employees, from the Secretariat of Labor, adjusted for nationwide inflation."],
    sintesis: [`In ${m(S.mes)}, a registered private-sector wage bought ${frente(S.vs_base_priv, m(S.base))}, and a public-sector wage bought ${frente(S.vs_base_pub)}.`,
      `Over the last year, private-sector wages rose ${pct(S.nom_priv)} and prices ${pct(S.ipc)}.`,
      `In ${S.ia_pos_priv} of the ${S.ia_n} months since ${m(S.ia_desde)}, private-sector wages bought more than a year earlier.`,
      `Over the last year, private-sector pay, adjusted for inflation, rose in ${P.n_suben} of the 24 jurisdictions.`],
    lim: ["The wage index tracks what is paid in registered jobs, not what each person earns: it does not show when someone changes jobs, takes on another one or loses one.",
      "It does not include unregistered employees or the self-employed. INDEC publishes the index for unregistered employees with a five-month lag, so it is not compared with prices for the same month.",
      "What changed under each government also depends on the world economy, droughts and what was already under way: it does not measure only the decisions each one made.",
      `Setting ${m(S.base)} at 100 does not mean that month was good or bad for wages: it is only the starting point of the series.`,
      "Pay by province is adjusted with nationwide inflation, although prices do not rise at the same pace in every region."],
    notas: [`Wages adjusted for inflation: INDEC's wage index (registered private sector, public sector and all registered employees), divided by the nationwide consumer price index for the same month, with ${m(S.base)} = 100.`,
      "Governments: from the last month before each president took office, or the start of the series, through the last month before the next one took office, or the latest month with data. Interim presidents are not included.",
      `Provinces: average pay, including every pay item, of registered private-sector employees (Secretariat of Labor, from SIPA, the social security registry), by the province where the worker is registered, in ${m(P.mes)}, excluding the aguinaldo, ` +
      "a mandatory bonus of half a month's pay."],
    secciones: [
      {preg: "How much does a wage buy today?",
        tit: `A registered private-sector wage buys ${frente(S.vs_base_priv, m(S.base))}`,
        pie: `Index, ${m(S.base)} = 100 (the gray line): the wage index divided by the price index. The dotted lines mark the month each president took office.`,
        txt: [`Adjusted for inflation, private-sector wages peaked in ${m(S.max_priv_mes)}, at ${n1(S.max_priv)}, and were lowest in ${m(S.min_priv_mes)}, at ${n1(S.min_priv)}. In ${m(S.mes)}, a public-sector wage bought ` +
          `${frente(S.vs_base_pub, m(S.base))}, and a wage across all registered jobs bought ${frente(S.vs_base_reg)}.`]},
      {preg: "Did wages outpace inflation over the last year?",
        tit: `Private-sector wages rose ${pct(S.nom_priv)} in a year and prices ${pct(S.ipc)}`,
        pie: `% increase between ${m(S.mes_ant)} and ${m(S.mes)}, not adjusted for inflation.`,
        txt: [`Between ${m(S.mes_ant)} and ${m(S.mes)}, registered private-sector wages rose ${pct(S.nom_priv)} and public-sector wages ${pct(S.nom_pub)}. Prices rose ${pct(S.ipc)}. Adjusted for inflation, private-sector ` +
          `wages ${cambioP(S.real_priv)} and public-sector wages ${cambioP(S.real_pub)}. The gap between raises and prices is what changes how much a wage can buy.`]},
      {preg: "How often did wages buy more than a year earlier?",
        tit: `In ${S.ia_pos_priv} of the ${S.ia_n} months, private-sector wages bought more than a year earlier`,
        pie: "% change in wages, adjusted for inflation, from the same month a year earlier. Above the zero line, they bought more than a year earlier.",
        txt: [`Since ${m(S.ia_desde)}, private-sector wages bought more than in the same month a year earlier in ${S.ia_pos_priv} of the ${S.ia_n} months. Public-sector wages did so in ${S.ia_pos_pub}. For private-sector wages, the largest gain was in ` +
          `${m(S.ia_max_priv[0])}, when they bought ${pct(S.ia_max_priv[1])} more than a year earlier, and the largest drop was in ${m(S.ia_min_priv[0])}, when they bought ${pctAbs(S.ia_min_priv[1])} less. Gains and losses do not ` +
          "cancel out: after a 10% drop, it takes an increase of more than 11% to get back to the same level."]},
      {preg: "How much did wages change under each government?",
        tit: `Private-sector wages, adjusted for inflation, fell in ${nBaja === G.length ? `all ${G.length}` : `${nBaja} of the ${G.length}`} periods of government in the series`,
        pie: "% change in wages, adjusted for inflation, between the start and the end of each period. The first one starts with the series, not with the government.",
        txt: [G.map(g => `Between ${m(g.desde)}${g.parcial ? ", when the series starts," : ""} and ${m(g.hasta)}${g.en_curso ? ", the latest month with data," : ","} under ${g.presidente}, private-sector wages, adjusted for ` +
          `inflation, ${cambioP(g.priv)} and public-sector wages ${cambioP(g.pub)}.`).join(" ")]},
      {preg: "In which provinces did wages outpace inflation over the last year?",
        tit: `Private-sector pay, adjusted for inflation, rose in ${P.n_suben} of the 24 jurisdictions`,
        pie: `% change in the average pay of registered private-sector employees between ${m(P.ant)} and ${m(P.mes)}, adjusted for inflation. The line marks the national figure.`,
        txt: [`Between ${m(P.ant)} and ${m(P.mes)}, the average pay of registered private-sector employees nationwide ${cambio(P.var_real_12m)}, adjusted for inflation. It rose in ${P.n_suben} of the 24 jurisdictions. In ` +
          `${m(P.mes)}, the highest average was ${n0(P.top[1])} pesos a month, in ${nom(P.top[0])}, and the lowest was ${n0(P.bajo[1])}, in ${nom(P.bajo[0])}. The highest was ${veces(P.top[1], P.bajo[1])} times the lowest. Part of that gap comes from the industries in each province: ` +
          "some, such as oil or mining, pay more than retail or farming."]},
    ],
  }),
  rot: {
    "salario-real": {privado: "Registered private sector", privadoCorto: "Private", publico: "Public sector"},
    "sal-anio": {priv: "Private-sector wages", pub: "Public-sector wages", ipc: "Prices", tip: d => `<b>${d.territorio}</b><br>${pct(d.v)} between ${m(ESR.mes_ant)} and ${m(ESR.mes)}`},
    "sal-ia": {privado: "Registered private sector", privadoCorto: "Private", publico: "Public sector"},
    "sal-gob": {priv: g => `${g.corto}, private`, pub: g => `${g.corto}, public`, tip: d => `<b>${d.territorio}</b><br>${EN.Mayus(cambio(d.v))}, adjusted for inflation`},
    "sal-prov": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>${EN.Mayus(cambio(d.var_real_12m))}, adjusted for inflation<br>${n0(d.salario)} pesos a month in ${m(R.salarios.mes)}`},
  },
}; });
