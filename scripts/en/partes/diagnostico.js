// El Diagnóstico educativo en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de L en scripts/partes/diagnostico.js, con las
// mismas claves. Va en el momento "TXP:diagnostico" porque la parte escribe la página apenas corre. Ninguna cifra va escrita a mano.
(() => {
const {lista} = EN;
const minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const nom = c => EN.nom(NOMBRES[c]);
EN.anotar("TXP:diagnostico", () => {
  const RD = R.diagnostico;
  return EN.textos("diagnostico", {
    nom,
    orden: (a, b) => a.localeCompare(b, "en"),
    pais: "Argentina",
    ind: {
      mat: ["6th-grade math (Aprender)", "6th-grade math", "of 6th-grade students reached a satisfactory or advanced level in math"],
      len: ["6th-grade language (Aprender)", "6th-grade language", "of 6th-grade students reached a satisfactory or advanced level in language"],
      sob: ["Students over-age for 6th grade", "students over-age for 6th grade", "of 6th-grade students are at least one year older than 11, the expected age for the grade"],
      esc: ["Secondary school enrollment", "secondary school enrollment", "of secondary-school-age teenagers are enrolled in secondary school (net rate)"],
      int: ["Internet at home", "internet at home", "of households have internet"],
      com: ["Computer at home", "computer at home", "of households have a computer, laptop or tablet"],
      adu: ["Adults who finished secondary school", "adults who finished secondary school", "of people ages 25 and older finished secondary school"],
    },
    temas: {mat: "6th-grade math", len: "6th-grade language", sob: "Students over-age for 6th grade", esc: "Teenagers in secondary school",
      con: "Internet and computer at home", adu: "Adults who finished secondary school"},
    citas: {aprender: `Aprender ${RD.anio}, Education Secretariat`, anual: `Annual Survey, Education Secretariat, ${RD.esc_hasta}`, censo: "INDEC, 2022 census"},
    verFicha: "See the chart",
    igual: v => `The same as the national figure (${v}).`,
    dif: (d, mas, v) => `${d} percentage points ${mas ? "higher" : "lower"} than the national figure (${v}).`,
    aviso: (c, _, clave) => EN.f.notaDist(clave, c),
    sector: (est, pri, q1e, q1p) => `Public (state-run) schools: ${est}. Private schools: ${pri}. In public schools, ${q1e} of students are in the bottom 20% ` +
      `nationwide by socioeconomic level, compared with ${q1p} in private schools.`,
    pocasPrivadas: min => `Private schools have fewer than ${min} students in 6th grade, so their percentage is not shown.`,
    ambito: (urb, rur) => `Urban schools: ${urb}. Rural schools: ${rur}.`,
    pocasRurales: min => `Rural schools have fewer than ${min} students in 6th grade, so their percentage is not shown.`,
    deptos: (c, n, min, va, a, vb, b, chicos) => `Among its ${n} ${c === "02" ? "comunas (the city's districts)" : c === "06" ? "partidos (similar to counties)" : "departments"} ` +
      `with at least ${min} students, the figure ranges from ${va} in ${a} to ${vb} in ${b}.` +
      (chicos ? chicos === 1 ? " One more has fewer students and is not shown." : ` Another ${chicos} have fewer students and are not shown.` : ""),
    debajo: (n, v) => `About ${n} students in 6th grade scored below the basic level, ${v} of the total.`,
    altos: xs => `It has one of the five highest figures in the country for ${lista(xs)}.`,
    bajos: xs => `It has one of the five lowest figures in the country for ${lista(xs)}.`,
    lejos: (x, arriba) => `Relative to how much the jurisdictions vary in each indicator, its figure is furthest from the national one in ${x}, where it is ${arriba ? "higher" : "lower"}.`,
    tabla: c => `Education indicators for ${nom(c)}`,
    cab: ["Indicator", "Figure", "Rank", "Argentina"],
    de: (p, n) => `${p} of ${n}`,
    pieTabla: "Rank among the 24 jurisdictions, from the highest figure to the lowest.",
    puesto: (p, n) => `Rank: ${p} of ${n}, from highest to lowest.`,
    escDesde: (a, b, va, vb) => `From ${a} to ${b}, with the same reference population, the rate went from ${va} to ${vb}.`,
    escAlto: " A figure close to 100% or higher reflects differences between enrollment and the population projection.",
    dentroProv: "Within the jurisdiction",
    dentroPais: "Within the country",
    indicadores: "Its education indicators",
    rango: (va, a, vb, b, afuera) => `By jurisdiction, the figures range from ${va} in ${a} to ${vb} in ${b}` +
      (afuera.length ? `, not counting ${lista(afuera)}, where the rate is close to or above 100% because of differences between enrollment and the population projection` : "") + ".",
    suma: "Add one or more provinces above to see their diagnostic.",
    conjunto: (n, est, pc, area, deb, pcDeb) => `The ${n} selected jurisdictions have about ${est} students in 6th grade, ${pc} of the national total` +
      (area === "sob" ? "" : `. About ${deb} of them scored below the basic level in ${area === "mat" ? "math" : "language"}, ${pcDeb} of all the students nationwide who did`) + ".",
    pisa: (area, arg, ocde) => `<b>National context.</b> In PISA ${R.pisa.anio}, which assesses 15-year-old students and has no results by province, Argentina scored ${arg} ` +
      `points in ${area === "mat" ? "math" : "reading"}, and the OECD average was ${ocde}. <cite>OECD, PISA</cite>`,
    limites: "The diagnostic describes ranks and differences. It does not say what to do or why each jurisdiction is where it is.",
    limitesAprender: (min, ocultos) => ["The difference between public and private schools also reflects who attends each one, so it appears together with the socioeconomic level of their students.",
      `Aprender measures 6th grade of primary school in ${RD.anio}. It does not cover a student's whole time in school.`,
      `Percentages are not shown for groups of fewer than ${min} students. The source hides the smallest departments, with about ${ocultos} students in all, which count toward their province but do not appear in the list.`],
    limitesEsc: `Enrollment is compared only from ${RD.esc_desde} on, because the reference population changed that year.`,
    limitesCenso: "The 2022 census has the latest figures by province. It does not show what has changed since then.",
    limitesAnios: hasta => `The indicators in the table are from different years, between 2022 and ${hasta}.`,
    hasta: max => `Up to ${max} provinces`,
    elegi: "Choose a province",
    elegidas: "Selected provinces",
    quitar: c => `Remove ${nom(c)}`,
    quitarTodas: "Remove all",
    vacio: "No provinces selected. The national figures are shown below.",
    grafico: (ind, anio) => `${ind}, ${anio}. The 24 jurisdictions, from highest to lowest`,
    estado: (tema, cods) => `Education diagnostic for ${cods.length ? lista(cods.map(nom)) : "Argentina"}: ${minus(tema)}.`,
    refPais: v => `Argentina ${v}`,
  });
});
})();
