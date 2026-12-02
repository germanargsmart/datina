// La página Educación en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/educacion.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/educacion.js y lo pide sitio/en/educacion.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas, la página y los programas evaluados van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano,
// que leen sus rótulos y sus cuadros de TXP.educacion.
(() => {
const {per, nom, lista, frente, de24, Mayus} = EN;
// "subió 11 puntos" de PISA (cambio() en datina.js)
const puntos = v => v === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${Math.abs(v)} ${Math.abs(v) === 1 ? "point" : "points"}`;
// las dos cifras más altas o más bajas de las escuelas por chico: una sola si quedan iguales al redondear
const dos = (a, b) => n1(a[1]) === n1(b[1]) ? `${n1(a[1])} in ${nom(a[0])} and ${nom(b[0])}` : `${n1(a[1])} in ${nom(a[0])} and ${n1(b[1])} in ${nom(b[0])}`;
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const DC = R.docentes, IE = R.inversion_edu, ESP = R.escuelas_primarias, ESS = R.escuelas_secundarias, ABN = R.abandono;
  return {
    "salario-docente": v => {
      if (v === "serie") return `Adjusted for inflation with INDEC's consumer price index, the average salary of a primary school teacher nationwide in ` +
        `${per(DC.trim)} was ${pct(Math.abs(DC.real_vs_ini))} ${DC.real_vs_ini < 0 ? "lower" : "higher"} than in ${per(DC.real_ini)}` +
        (DC.real_max_trim === DC.real_desde ? `. It was highest at the start of the series, in ${per(DC.real_desde)}, and lowest in ` +
          `${per(DC.real_min_trim)}.` : `. Since ${per(DC.real_desde)}, it was highest in ${per(DC.real_max_trim)} and lowest in ${per(DC.real_min_trim)}.`) +
        ` Through ${per(DC.fonid_fin)}, the salary included the National Teacher Incentive Fund (FONID) and the connectivity payment from the national ` +
        `government, and since ${per(DC.fonid_ini)} it has not. Between ${per(DC.fonid_fin)} and ${per(DC.fonid_ini)}, the national average ` +
        `${EN.cambio(DC.fonid_var)}, adjusted for inflation.`;
      const ex = DC.extra.length === 1 ? ` In ${nom(DC.extra[0][0])}, that salary includes a one-time payment of ${n0(DC.extra[0][1])} pesos, which the ` +
        `chart adds to its bar.` : DC.extra.length ? ` In ${lista(DC.extra.map(x => nom(x[0])))}, that salary includes one-time payments, which the chart ` +
        `adds to their bars.` : "";
      return `Adjusted for inflation, the average salary of a primary school teacher nationwide ${EN.cambio(DC.var_real_12m)} from ${per(DC.ant)}. For a ` +
        `teacher with 10 years of seniority on a half-day schedule, the salary was highest in ${nom(DC.top[0])}, at ${n0(DC.top[1])} gross pesos a month` +
        `${frente(DC.top[1], DC.pais)}, and lowest in ${nom(DC.bajo[0])}, at ${n0(DC.bajo[1])}${frente(DC.bajo[1], DC.pais)}.` + ex;
    },
    "inversion-educativa": v => {
      if (v === "pct") return `In ${IE.anio}, education accounted for ${pct(IE.pct_pais)} of the provinces' public spending nationwide. The highest ` +
        `share was in ${nom(IE.pct_top[0])}, at ${pct(IE.pct_top[1])}, and the lowest in ${nom(IE.pct_bajo[0])}, at ${pct(IE.pct_bajo[1])}.`;
      if (v === "serie") return `Adjusted for inflation with the GDP deflator, in ${IE.anio} pesos, investment per public school student nationwide ` +
        `went from ${n0(IE.real_ini)} in ${IE.ini} to ${n0(IE.pais)} in ${IE.anio}. The highest year was ${IE.real_max_anio}, at ${n0(IE.real_max)}, ` +
        `and the lowest was ${IE.real_min_anio}, at ${n0(IE.real_min)}.`;
      return `In ${IE.anio}, investment per student in public (state-run) schools was highest in ${nom(IE.top[0])}, at ${n0(IE.top[1])} pesos` +
        `${frente(IE.top[1], IE.pais)}, and lowest in ${nom(IE.bajo[0])}, at ${n0(IE.bajo[1])}${frente(IE.bajo[1], IE.pais)}. The figure adds what ` +
        `each province spends on education and what the national government transfers to it.`;
    },
    "escuelas-primarias": () => `In ${per(ESP.fecha)}, there were ${n0(ESP.primarias)} primary schools nationwide, ${n1(ESP.pais)} per 1,000 ` +
      `children ages 5 to 14. The highest figures are ${dos(ESP.top, ESP.top2)}, and the lowest, ${dos(ESP.bajo2, ESP.bajo)}. The relationship ` +
      `with the rural share of primary schools is ${EN.fuerza(ESP.r)}: in ${nom(ESP.rural_top[0])}, ${pct(ESP.rural_top[1])} of them are rural, ` +
      `and in ${nom(ESP.rural_bajo[0])}, ${pct(ESP.rural_bajo[1])}.`,
    "escuelas-secundarias": () => `In ${per(ESS.fecha)}, there were ${n0(ESS.secundarias)} secondary schools nationwide. Per 1,000 children ` +
      `ages 12 to 17, the highest figures are ${dos(ESS.top, ESS.top2)}, and the lowest, ${dos(ESS.bajo2, ESS.bajo)}. For every primary school, ` +
      `there are ${n2(ESS.por_primaria_min[1])} secondary schools in ${nom(ESS.por_primaria_min[0])} and ${n2(ESS.por_primaria_max[1])} in ` +
      `${nom(ESS.por_primaria_max[0])}: the ratio also depends on how each province records its rural schools.`,
    abandono: v => {
      const rg = ABN.regimen_v, reg = lista(ABN.regimen.map(nom));
      if (v === "serie") return `In ${ABN.ini}, ${pct(ABN.pais_ini)} of secondary school students nationwide did not re-enroll the following year ` +
        `and ${pct(ABN.rep_pais_ini)} repeated a grade. In ${ABN.anio}, the figures were ${pct(ABN.pais)} and ${pct(ABN.rep_pais)}. In 2020, with ` +
        `remote schooling during the pandemic, dropout was ${pct(ABN.pandemia)} and repetition ${pct(ABN.rep_pandemia)}.` +
        (rg.length ? ` The drop in the latest school year includes the effect of the new academic rules in ${reg}, which, according to the source, may affect ` +
          `the national total.` : "");
      if (v === "rep") return `Of secondary school students in ${ABN.rep_anio}, ${pct(ABN.rep_pais)} repeated a grade in ${ABN.rep_sig}, ` +
        `nationwide. Repetition was highest in ${nom(ABN.rep_top[0])}, at ${pct(ABN.rep_top[1])}, and lowest in ${nom(ABN.rep_bajo[0])}, at ` +
        `${pct(ABN.rep_bajo[1])}.` + rg.map(([p, , , r, ra]) => ` ${nom(p)} is not included in the comparison: under its new academic rules, it ` +
          `counts as repeating only students who passed no subjects, so its ${pct(r)} cannot be compared with the other provinces or with its ` +
          `${pct(ra)} in ${ABN.rep_anio - 1}.`).join("") + (rg.length ? " That change also weighs on the national total." : "");
      return `Of secondary school students in ${ABN.anio}, ${pct(ABN.pais)} did not re-enroll in ${ABN.sig}, nationwide. Dropout was highest in ` +
        `${nom(ABN.top[0])}, at ${pct(ABN.top[1])}, followed by ${nom(ABN.top2[0])}, at ${pct(ABN.top2[1])}. The lowest was in ` +
        `${nom(ABN.bajo[0])}, at ${pct(ABN.bajo[1])}.` + (ABN.arriba_10.length ? ` In ${ABN.arriba_10.length} jurisdictions, it was 10% or higher.` : "") +
        rg.map(([p, a]) => ` ${nom(p)} has counted its students under new academic rules since ${ABN.anio}: according to the source, that may ` +
          `affect its dropout rate, ${pct(a)}, and the national rate.`).join("");
    },
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const pz = R.pisa, es = R.escolarizacion, ap = R.aprender, PAP = R.privadas_aprender, f = EN.fuerza;
  return {
    pisa: `In PISA ${pz.anio}, 15-year-old students in Argentina scored an average of ${pz.lec} points in reading and ${pz.cie} in science. ` +
      `The OECD averages were ${pz.ocde_lec} and ${pz.ocde_cie} points. Compared with ${pz.anio_prev}, Argentina's score ` +
      ([pz.var_lec, pz.var_cie].every(v => v !== 0 && Math.sign(v) === Math.sign(pz.var_mat))
        ? `${puntos(pz.var_mat)} in math, ${Math.abs(pz.var_lec)} in reading and ${Math.abs(pz.var_cie)} in science.`
        : `${puntos(pz.var_mat)} in math, ${puntos(pz.var_lec)} in reading and ${puntos(pz.var_cie)} in science.`),
    escolarizacion: `In ${es.ini}, ${pct(es.pais_ini)} of secondary-school-age teenagers nationwide were enrolled in secondary school. Since then, ` +
      `the rate has risen ${de24(es.suben)}${es.bajan.length && es.bajan.length <= 3 ? ` and fallen in ${lista(es.bajan.map(nom))}` : ""}. The ` +
      `comparison crosses a break in the series: since 2022, the reference population has come from the 2022 census. In ${es.fin}, the highest ` +
      `rate was in ${nom(es.top)} (${pct(es.top_v)})` + (es.top_excluidos.length ? `, not counting ${lista(es.top_excluidos.map(nom))}, where it ` +
      `nears 100% because of differences between enrollment and the estimated population` : "") + `. The lowest was in ${nom(es.low)} (${pct(es.low_v)}).`,
    aprender: `In math, ${pct(ap.mat_debajo)} of 6th-grade students nationwide scored below the basic level in Aprender ${ap.anio}. By province, ` +
      `the share at a satisfactory or advanced level in math was highest in ${nom(ap.top)} (${pct(ap.top_v)}) and lowest in ${nom(ap.low)} ` +
      `(${pct(ap.low_v)}). In language, ${pct(ap.len)} of students nationwide reached a satisfactory or advanced level.`,
    "privadas-aprender": `In the ${n0(PAP.deps)} departments where at least ${n0(PAP.min)} students in 6th grade took Aprender ${PAP.anio}, ` +
      `those with a larger share of private primary schools tend to have ${PAP.r_mat >= 0 ? "a larger" : "a smaller"} share of students at a ` +
      `satisfactory or advanced level. The relationship is ` + (f(PAP.r_mat) === f(PAP.r_len)
        ? `${f(PAP.r_mat)} in math (correlation of ${n2(PAP.r_mat)}) and in language (${n2(PAP.r_len)}). `
        : `${f(PAP.r_mat)} in math (correlation of ${n2(PAP.r_mat)}) and ${f(PAP.r_len)} in language (${n2(PAP.r_len)}). `) +
      (Math.abs(PAP.prov_r_mat) < Math.abs(PAP.r_mat) - .2 ? `Much of it is a difference between provinces: within ${nom(PAP.prov)}, the ` +
        `province with the most departments with data (${n0(PAP.prov_deps)}), the relationship in math is ${f(PAP.prov_r_mat)} (${n2(PAP.prov_r_mat)}). `
        : `Within ${nom(PAP.prov)}, the province with the most departments with data (${n0(PAP.prov_deps)}), the relationship in math is ` +
        `${f(PAP.prov_r_mat)} (${n2(PAP.prov_r_mat)}). `) +
      `Nationwide, ${pct(PAP.mat_privado)} of students in private schools reached a satisfactory or advanced level in math, compared with ` +
      `${pct(PAP.mat_estatal)} in public (state-run) schools.`,
  };
});
// lo de la parte de esta página (scripts/partes/educacion.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("educacion", () => {
  const es = R.escolarizacion, ap = R.aprender, DC = R.docentes, IE = R.inversion_edu, ESP = R.escuelas_primarias, ESS = R.escuelas_secundarias,
    PAP = R.privadas_aprender, ABN = R.abandono;
  EN.notas({
    "pisa-nota": `Average score of 15-year-old students enrolled in school who took the test. The OECD excluded Argentina's 2015 national result ` +
      `from comparisons because of problems with the sample's coverage. That is why that year does not appear in the chart, although it is in the ` +
      `downloadable table. For 2000, this source has only the reading score. The OECD average is the simple average of member countries in each round.`,
    "escolarizacion-nota": `Students ages 12 to 17 (13 to 17 in provinces with a five-year secondary school) enrolled in secondary school, ` +
      `including special education and youth and adult education, as a share of the population of that age. Since 2022, the reference population ` +
      `has been the projections of INDEC, the national statistics institute, based on the 2022 census, so part of the change between 2021 and 2022 reflects the change in the denominator. ` +
      `Some values exceed 100% because of differences between enrollment and the population projection. The light circle marks ${es.ini} and ` +
      `the filled one ${es.fin}.`,
    "aprender-nota": `Aprender is the Education Secretariat's national learning assessment. In ${ap.anio}, it was given to all 6th-grade primary ` +
      `school students. The percentages are calculated from the data the secretariat publishes aggregated by department, public or private sector ` +
      `and urban or rural area, and they count only students who were assigned a performance level. That is why they may differ slightly from the official ` +
      `report.` + (DIST["aprender_provincias.mat_logra"]?.["Neuquén"] ? ` In Neuquén, the figure is ` +
      `${EN.f.notaDist("aprender_provincias.mat_logra", "58").replace(/^For reference only/, "for reference only")}` : ""),
    "salario-docente-nota": `Gross monthly salary of a reference position, not the average of what teachers earn: a primary school classroom ` +
      `teacher on a half-day schedule with 10 years of seniority, as paid by each province. It includes the supplements common to the position, ` +
      `such as remote-area or residence pay where it is paid, and one-time payments made during the quarter. Through ${per(DC.fonid_fin)}, it also included ` +
      `the National Teacher Incentive Fund and the connectivity payment from the national government. The national figure is the weighted ` +
      `average published by the source. The data are provisional, and each release revises earlier quarters.`,
    "inversion-educativa-nota": `Public spending on education per student in public (state-run) schools: what each province spends on ` +
      `education plus the national government's non-automatic transfers (those outside the automatic federal revenue-sharing system), minus ` +
      `what the government transfers to privately run schools, divided by the number of students in public schools. The share of public ` +
      `spending does not count those national transfers. Amounts in current pesos. In the "Year by year" view, adjusted for inflation, in ` +
      `${IE.anio} pesos using the GDP deflator. Provisional data.`,
    "escuelas-primarias-nota": `Regular primary schools in the Official Registry of Schools as of ${per(ESP.fecha)}: public, private and ` +
      `community or cooperative-run, including those not shown on the map on each province's page. Each site counts separately: an annex that ` +
      `operates in another location is one more school. The count is of schools, not students or seats: a rural school with 10 students counts ` +
      `the same as a city school with hundreds. Children ages 5 to 14 from INDEC's ${ESP.anio} projections, which come in five-year groups: ` +
      `primary school lasts six or seven years depending on the province, and those two groups contain its ages. Secondary schools are in the ` +
      `next chart. Two measures that go together do not show that one causes the other.`,
    "escuelas-secundarias-nota": `Schools offering regular secondary education in the Official Registry of Schools as of ${per(ESS.fecha)}: ` +
      `public, private and community or cooperative-run. Each site counts separately, as with primary schools. Children ages 12 to 17 from ` +
      `INDEC's ${ESS.anio} projections: they come in five-year groups, so they are three-fifths of the 10-to-14 group and three-fifths of the ` +
      `15-to-19 group. The count is of schools, not students or seats, and some provinces register rural sections that operate in another ` +
      `school as separate secondary schools, so they have more schools without having more seats.`,
    "privadas-aprender-nota": `Each dot is a department, the subdivision below the province, similar to a county (called a partido in Buenos ` +
      `Aires Province and a comuna in Buenos Aires City). On the ` +
      `horizontal axis, the share of regular primary schools in the Official Registry of Schools as of ${per(PAP.fecha)} that are private ` +
      `(community or cooperative-run schools do not count as private). On the vertical axis, the share of 6th-grade students who reached a ` +
      `satisfactory or advanced level in math in Aprender ${PAP.anio}, from the Education Secretariat's data aggregated by department. Only ` +
      `departments with at least ${n0(PAP.min)} students assessed are included. The dotted line is only a guide to the trend. The correlation is ` +
      `Spearman's rank correlation, which runs from −1 to 1. The correlation does not mean that a private school teaches better. Private ` +
      `school students come from different households: according to the Aprender questionnaire, ${pct(PAP.nse_q1_estatal)} of students in ` +
      `public schools are in the bottom 20% nationwide by socioeconomic level, compared with ${pct(PAP.nse_q1_privado)} in private schools, and that also ` +
      `goes together with results. The comparison is between department averages, not between students or schools, and it counts schools, not ` +
      `students: a small rural school weighs the same as a large one. Two figures that go together do not prove that one causes the other.`,
    "abandono-nota": `Year-to-year dropout rate: secondary school students in one year who do not enroll in the following school year. ` +
      `Repetition rate: students who enroll in the same grade the following year. As a % of students in regular secondary school in each ` +
      `jurisdiction, according to the Education Secretariat's Annual Surveys. The source notes that the calculation assumes no students enter ` +
      `from other jurisdictions or other cohorts between one year and the next, and that this may bias the rates.` +
      (ABN.regimen.length ? ` Since ${ABN.anio}, ${lista(ABN.regimen.map(nom))} has applied new academic rules in secondary school (Resolution ` +
        `1650/2024 of its General Directorate of Culture and Education), with credit earned subject by subject: its repeating students are those ` +
        `who passed no subjects and remain in the same grade, and the source warns that the change may also affect the national total.` : ""),
  });
  EN.textos("educacion", {
    argentina: "Argentina", promedioOcde: "OECD average",
    uDif: " percentage points",
    pais: v => `Argentina ${v}`,
    millones: v => n2(v / 1e6) + "M", ejeM: v => v === 0 ? "0" : n1(v / 1e6) + "M",
    nomProv: nom,
    mesPer: p => per(mesPer(p)),
    sdSerieProv: fp => ` In ${nom(fp.territorio)}, adjusted for inflation, the salary in ${per(DC.trim)} ${EN.cambio(fp.var_real_12m)} from ${per(DC.ant)}.`,
    promedioPais: "National average",
    sdProv: fp => ` In ${nom(fp.territorio)}, ${n0(fp.bruto)} pesos a month${frente(fp.bruto, DC.pais)}.`,
    sdTip: d => `<b>${d.territorio}</b><br>${n0(d.bruto)} gross pesos a month in ${per(DC.trim)}` + (d.extra > 0 ? `<br>Includes a one-time payment of ${n0(d.extra)}` : "") +
      `<br>${Mayus(EN.cambio(d.var_real_12m))} from ${per(DC.ant)}, adjusted for inflation`,
    ieSerieProv: fp => ` In ${nom(fp.territorio)}, ${n0(fp.gasto_por_alumno)} pesos per student in ${IE.anio}.`,
    todoElPais: "Argentina",
    iePctProv: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_gasto)}.`,
    ieProv: fp => ` In ${nom(fp.territorio)}, ${n0(fp.gasto_por_alumno)} pesos per student${frente(fp.gasto_por_alumno, IE.pais)}.`,
    ieTip: d => `<b>${d.territorio}</b><br>${n0(d.gasto_por_alumno)} pesos per public school student<br>Education: ${pct(d.pct_gasto)} of public spending, ${IE.anio}`,
    espProv: fp => ` In ${nom(fp.territorio)}, ${n1(fp.primarias_cada_1000_chicos)} per 1,000 children (${n0(fp.escuelas_primarias)} schools, ` +
      `${fp.rurales ? `${pct(fp.pct_rurales)} of them rural` : "none of them rural"}).`,
    espTip: d => `<b>${d.territorio}</b><br>${n1(d.primarias_cada_1000_chicos)} primary schools per 1,000 children ages 5 to 14<br>` +
      `${n0(d.escuelas_primarias)} schools (${d.rurales ? `${pct(d.pct_rurales)} rural` : "none rural"}) and ${n0(d.chicos_5_14)} children`,
    essProv: fp => ` In ${nom(fp.territorio)}, ${n1(fp.secundarias_cada_1000_chicos)} per 1,000 children (${n0(fp.escuelas_secundarias)} schools, ` +
      `${fp.rurales ? `${pct(fp.pct_rurales)} of them rural` : "none of them rural"}).`,
    essTip: d => `<b>${d.territorio}</b><br>${n1(d.secundarias_cada_1000_chicos)} secondary schools per 1,000 children ages 12 to 17<br>` +
      `${n0(d.escuelas_secundarias)} schools (${d.rurales ? `${pct(d.pct_rurales)} rural` : "none rural"}) and ${n0(d.chicos_12_17)} children<br>` +
      `${n2(d.secundarias_por_primaria)} secondary schools per primary school`,
    // en el gráfico angosto, "BA City" y "BA Prov." (como el rótulo del mapa de provincias)
    depProv: (d, angosto) => `${d.departamento} (${angosto && d.provincia === "CABA" ? "BA City" : angosto && d.provincia === "Buenos Aires" ? "BA Prov."
      : EN.corto(nom(d.provincia))})`,
    papX: `Private primary schools, ${per(PAP.fecha)}`, papY: `Satisfactory or advanced in math, ${PAP.anio}`,
    ciclo: r => `${r.anio} to ${r.anio + 1}`,
    abandono: "Dropout", repitencia: "Repetition",
    abProv: (fp, k) => ` In ${nom(fp.territorio)}, ${pct(fp[k])}.`,
    regimen: t => `${nom(t)} (new rules)`, regimenCorto: "BA Prov. (new rules)",
    abTip: d => `<b>${d.territorio}</b><br>Dropout: ${pct(d.abandono)} from ${ABN.anio} to ${ABN.sig}<br>Repetition: ${pct(d.repitencia)} from ` +
      `${ABN.rep_anio} to ${ABN.rep_sig}<br>Dropout from ${ABN.ini} to ${ABN.ini + 1}: ${pct(d[`abandono_${ABN.ini}`])}`,
  });
});
})();
