// El artículo del empleo de las mujeres, en inglés (docs/roadmap/INGLES.md): los textos de a-empleo-mujeres en ART_SERIE (scripts/partes/articulos.js), con su misma
// forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Ocupadas son "employed", y los partidos y las comunas quedan en castellano, explicados
EN.articulo("a-empleo-mujeres", () => { const {nom, lista} = EN, {respuesta, relacion, rTxt} = EN.serie;
  const con = ([t, v]) => `${nom(t)} (${pct(v)})`, dep = ([d, p]) => `${d} (${nom(p)})`, varonesMujeres = d => `Employed women: ${pct(d.pct_mujeres)}<br>Employed men: ${pct(d.pct_varones)}`;
  return {
  fuentes: "INDEC (National Institute of Statistics and Censuses), National Census of Population, Households and Housing, economic characteristics and educational attainment, and Permanent Household Survey, labor market rates",
  fichas: ["unemployment and employment"],
  csv: ["Download CSV by department", "Download CSV by province", "Download CSV by age"],
  oraciones: ({E, pt, pb, difP, difD, enCaba, pm, nm, bx, mx, e20, e60, provBajas}) => ({
    respuesta: `In ${nom(pt[0][0])}: ${pct(pt[0][1])} of women ages 25 to 54 are employed, compared with ${pct(pb[0][1])} in ${nom(pb[0][0])}.`,
    bajada: `Nationwide, the share is ${pct(E.m)}, according to the ${E.anio} census. Among departments (the units each province is divided into) with ${n0(E.min_pob)} residents or more, it ranges from ${pct(E.bajos[0][2])} in ` +
      `${dep(E.bajos[0])} to ${pct(E.top[0][2])} in ${dep(E.top[0])}.`,
    contexto: "How many women are employed varies widely from place to place, more than how many men are. This article measures it in each province and in the country's departments, called partidos in Buenos Aires Province and comunas in " +
      "Buenos Aires City, with a single census question and with age held constant. The idea comes from a map of women's employment by area in Guadalajara, Mexico. It does not measure how much women work: housework and " +
      "care work are not part of this count.",
    medimos: ["Employed people are those who worked at least one hour in the week before the census producing goods or services for the market, or who had a job from which they were absent. A formal job, an odd job and helping out in a family " +
      "business all count the same, and what people produce only for their own household does not count.",
      `The article looks at women ages 25 to 54, when most are no longer studying and have not yet retired. That way, a place with many students or many retirees does not have a lower share for that reason alone. Of the ${n1(E.n_muj / 1e6)} million women of ` +
      `that age living in private households, ${n1(E.n_ocu / 1e6)} million are employed.`],
    sintesis: [`Nationwide, ${pct(E.m)} of women ages 25 to 54 are employed: ${n1(E.brecha)} percentage points below the share for men.`,
      `The highest share is in ${con(pt[0])}, and the lowest, in ${con(pb[0])}.`,
      `In ${E.menos_mitad} departments with ${n0(E.min_pob)} residents or more, less than half of women that age are employed.`,
      `The share of adults who have finished secondary school and the share of women who are employed: ${relacion(E.sec.rs)} across the jurisdictions.`],
    lim: ["It does not measure culture or gender roles. A lower share may be due to a lack of jobs nearby, a lack of care services, the income of others in the household or women's own decisions, and this data does not separate those causes.",
      "It does not count housework, care work or what is produced for the household's own use.",
      "Being employed says nothing about the quality of the job, the income or the hours: a one-hour job counts the same as a full-time one.",
      `The level depends on the source. In the census, the employment rate for the whole population was ${pct(E.eph.caba[0])} in Buenos Aires City and ${pct(E.eph.gba[0])} in the 24 partidos of the Greater Buenos Aires suburbs. The Permanent Household ` +
      `Survey for the second quarter of that year put it at ${pct(E.eph.caba[1])} and ${pct(E.eph.gba[1])}. That is why this article compares places and does not set the level. No comparison with the survey by sex and age was made.`,
      `The map also counts the ${n0(E.n_chicos)} departments with fewer than a thousand women that age, where a few people can move the percentage. The smallest has ${n0(E.min_mujeres)}.`,
      `The census is from ${E.anio}: it does not show how employment has changed in each place since then.`,
      "The percentages describe places, not people: nothing can be concluded about an individual woman from the place where she lives."],
    notas: [`Employment: INDEC, ${E.anio} census, tables 2.1 to 2.24 on the economic characteristics of the population, in private households, by sex registered at birth and five-year age groups. INDEC distributed the answers in category X between ` +
      "women and men. The number of employed people in each department matches the one in the same census's database by census tract.",
      `Departments: the article names those with ${n0(E.min_pob)} residents or more in private households.`,
      `The relationship with secondary school is measured with the Spearman correlation, from −1 to 1: ${rTxt(E.sec.rs)}. Across the jurisdictions, the correlation between the shares for women ages 25 to 54 and for women age 14 and older is ` +
      `${rTxt(E.spearman_14)}. Across the departments with ${n0(E.min_pob)} residents or more, the correlation between the shares for women and for men is ${rTxt(E.corr_mv)}.`,
      `Finished secondary school: adults age 25 and older, ${E.anio} census. The survey's employment rate: INDEC, Permanent Household Survey (EPH), the second quarter of ${E.anio}, employed people as a share of the total population.`],
    secciones: [
      {preg: "In which provinces are the largest shares of women employed?",
        tit: `In ${nom(pt[0][0])}, ${pct(pt[0][1])} of women ages 25 to 54 are employed`,
        pie: `% of women ages 25 to 54 in private households who are employed, ${E.anio} census. The line marks the national figure.`,
        txt: [`${lista(pt.map(con))} have the highest shares. The lowest are in ${lista(pb.map(con))}. The two extremes are ${n1(difP)} percentage points apart. The median of the 24 jurisdictions is ${pct(E.mediana)}. Counting all women age 14 ` +
          `and older, the national share drops to ${pct(E.m14)}, but the order of the jurisdictions hardly changes.`]},
      {preg: "What about each department?",
        tit: `In ${E.menos_mitad} departments, less than half of women are employed`,
        pie: `% of women ages 25 to 54 who are employed, ${E.anio} census, the ${E.n_dep} departments, partidos and comunas in five groups of equal size. The count in the title covers those with ${n0(E.min_pob)} residents or more. If you choose a ` +
          "province, the map zooms in on it.",
        txt: [`The map divides the ${E.n_dep} departments into five groups of equal size, from the lowest share of employed women to the highest. Of women that age, 10% live in departments where the share is below ${pct(E.p10)}, and another 10%, in ` +
          `departments where it is above ${pct(E.p90)}. In ${E.menos_mitad} of the ${E.n_grandes} departments with ${n0(E.min_pob)} residents or more, less than half of women that age are employed: ${nm} are in ${nom(pm)}. The ` +
          `${n0(E.n_dep - E.n_grandes)} smallest departments are on the map, but the article does not name them because a few people can change the percentage a lot.`]},
      {preg: "Which departments have the highest and lowest shares?",
        tit: `From ${pct(E.top[0][2])} in ${dep(E.top[0])} to ${pct(E.bajos[0][2])} in ${E.bajos[0][0]}`,
        pie: `% of women ages 25 to 54 who are employed, the 10 departments with the highest shares and the 10 with the lowest, ${E.anio} census. Only those with ${n0(E.min_pob)} residents or more.`,
        txt: [`${enCaba} of the 10 departments with the highest shares are comunas in Buenos Aires City. The lowest are in ${lista(provBajas.map(nom))}. The first and the last are ${n1(difD)} percentage points apart. Where fewer women are employed, ` +
          `fewer men tend to be employed too: in ${dep(E.bajos[0])}, ${pct(E.bajos[0][3])}, compared with ${pct(E.v)} nationwide. The census does not count as employed those who produce only for their own household, and this data does not show ` +
          "how much that matters in each place."]},
      {preg: "How wide is the gap with men?",
        tit: `The gap is ${n1(E.brecha)} percentage points nationwide and as wide as ${n1(bx[1])} in ${nom(bx[0])}`,
        pie: `Percentage-point gap between the shares of men and women ages 25 to 54 who are employed, ${E.anio} census. The line marks the national figure.`,
        txt: [`In every jurisdiction, a larger share of men than of women are employed. Nationwide, the gap is ${n1(E.brecha)} percentage points: ${pct(E.v)} of men and ${pct(E.m)} of women. The widest is in ${nom(bx[0])}, at ${n1(bx[1])} points (${pct(bx[3])} and ` +
          `${pct(bx[2])}), and the narrowest, in ${nom(E.brecha_min[0][0])}, at ${n1(E.brecha_min[0][1])}. Across the jurisdictions, the share for men ranges from ${pct(E.rango_v[0])} to ${pct(E.rango_v[1])}, and the share for women, from ` +
          `${pct(E.rango_m[0])} to ${pct(E.rango_m[1])}: places differ more in women's employment.`]},
      {preg: "At what age is the share of women who are employed highest?",
        tit: `The highest share is among women ages ${mx[0].replace(" a ", " to ")}: ${pct(mx[1])}`,
        pie: `% of each five-year age group who are employed, nationwide, ${E.anio} census. The axis marks the start of each group.`,
        txt: [`The highest share is among women ages ${mx[0].replace(" a ", " to ")}, ${pct(mx[1])}. Among those ages 20 to 24 it is ${pct(e20[1])}, and among those ages 60 to 64, ${pct(e60[1])}, compared with ${pct(e60[2])} of men: under the general ` +
          "pension rules, the retirement age is 60 for women and 65 for men."]},
      {preg: "What about Buenos Aires City and its suburbs?",
        tit: `In Buenos Aires City, ${pct(E.caba.m)} of women are employed, and in the 24 suburban partidos, ${pct(E.gba.m)}`,
        pie: `% of women ages 25 to 54 who are employed in the 15 comunas of Buenos Aires City and the 24 partidos of the Greater Buenos Aires suburbs, ${E.anio} census. The comunas are in darker blue.`,
        txt: [`In Buenos Aires City, ${pct(E.caba.m)} of women ages 25 to 54 are employed, and in the 24 partidos of the Greater Buenos Aires suburbs, ${pct(E.gba.m)}. Within the city, the share ranges from ${pct(E.caba.min[2])} in ${E.caba.min[0]} to ` +
          `${pct(E.caba.max[2])} in ${E.caba.max[0]}. Among the partidos, from ${pct(E.gba.min[2])} in ${E.gba.min[0]} to ${pct(E.gba.max[2])} in ${E.gba.max[0]}. ${E.comunas_sobre_gba} of the 15 comunas have a higher share than the highest partido.`]},
      {preg: "Are more women employed where more adults have finished secondary school?",
        tit: `Finishing secondary school and women's employment: ${relacion(E.sec.rs)}`,
        pie: `Each dot is a jurisdiction, ${E.anio} census. Secondary school: % of adults age 25 and older who finished it. Employment: % of women ages 25 to 54. The dotted line shows the trend.`,
        txt: [`${respuesta(E.sec.rs)} In the ${E.sec.h} jurisdictions where the largest shares of adults have finished secondary school, the median share of women who are employed is ${pct(E.sec.mas)}. In the ${E.sec.h} where the smallest shares have, it is ${pct(E.sec.menos)}. ` +
          `The two figures move together across provinces: they do not show that one causes the other or what happens with each woman. There are 24 cases: without ${nom(E.sec.sin[0])}, the one that changes the result the most, the ` +
          `correlation goes from ${rTxt(E.sec.rs)} to ${rTxt(E.sec.sin[1])}, ${relacion(E.sec.sin[1])}.`]},
    ],
  }),
  rot: {
    "em-provincias": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>${varonesMujeres(d)}`},
    "em-mapa": {nombre: "Women ages 25 to 54 who are employed", extra: r => `<br>Men: ${pct(r.pct_varones)}<br>${n0(r.mujeres)} women that age`},
    "em-departamentos": {dep: (d, p) => `${d} (${nom(p)})`, tip: d => `<b>${d.territorio}</b><br>${varonesMujeres(d)}<br>${n0(d.mujeres)} women ages 25 to 54`},
    "em-brecha": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>${n1(d.brecha)} percentage points<br>Men ${pct(d.pct_varones)}, women ${pct(d.pct_mujeres)}`},
    "em-edad": {varones: "Men", mujeres: "Women", edad: s => `Ages ${s === "80 y más" ? "80 and older" : s.replace(" a ", " to ")}`},
    "em-amba": {comuna: d => `${d} (BA City)`, tip: d => `<b>${d.territorio}</b><br>${varonesMujeres(d)}`},
    "em-secundario": {ejeX: "Adults who finished secondary school", ejeY: "Employed women", vx: v => `${pct(v)} of adults age 25 and older`, vy: v => `${pct(v)} of women ages 25 to 54`},
  },
}; });
