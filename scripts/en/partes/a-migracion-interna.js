// El artículo de la migración interna, en inglés (docs/roadmap/INGLES.md): los textos de a-migracion-interna en ART_SERIE (scripts/partes/articulos.js), con su misma
// forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. "Nacidos en otra provincia" es "born in another province", como en Migraciones
EN.articulo("a-migracion-interna", () => { const {per, nom, val, art, lista, Mayus} = EN, {respuestaMas, relacion, rTxt} = EN.serie;
  const pais = s => art(val(s)), dep = (d, p) => `${d} (${nom(p)})`, mil = v => v >= 1e6 ? `${n2(v / 1e6)} million` : `${n0(v / 1e3)},000`;
  return {
  fuentes: "INDEC (National Institute of Statistics and Censuses), National Census of Population, Households and Housing, place of birth and housing tenure. Secretariat of Labor, pay of registered private-sector employees, from SIPA " +
    "(Integrated Argentine Pension System)",
  fichas: ["internal migration", "born in another country", "housing"],
  csv: ["Download CSV by province", "Download CSV of place of birth by province", "Download CSV by department"],
  oraciones: ({M, H, Dp, anio, anioSal, top, pat, mediana, porN, t3, pctTres, dos, c, w, debil}) => ({
    respuesta: `To ${lista(top.map(r => nom(r.territorio)))}: ${pct(top[0].otra_provincia)} of the people who live in ${nom(top[0].territorio)} were born in another province.`,
    bajada: `Nationwide, ${pct(M.otra_pct)} of people live in a province other than the one where they were born, according to the ${anio} census: ${n0(M.otra_personas)} people. The lowest share, ${pct(M.otra_bajos[1])}, is in ` +
      `${lista(M.otra_bajos[0].map(nom))}.`,
    contexto: "People move to another province to work, to study, to be with their family or to live more cheaply. Over the twentieth century, many people from the rest of the country moved to the Buenos Aires area, and in recent decades it is mostly " +
      "the provinces of Patagonia that have grown, with oil and tourism. This article looks at where people born in another province live today. People also move within each province, from the countryside to the city or from a town to the " +
      "capital, and this data does not capture those moves.",
    medimos: ["The census asks each person where they were born. Anyone living in a province other than the one where they were born moved at some point, although the census does not say when. That is why this data does not measure the moves of a " +
      "single year but what has built up over the lives of the people living in each province today: arrivals from decades ago and from a few months ago.",
      "People born in another country are those born outside Argentina, whatever their nationality today. The children of people who came from another country, if born here, count as born in Argentina."],
    sintesis: [`${pct(M.otra_pct)} of people live in a province other than the one where they were born: ${n0(M.otra_personas)}.`,
      `The highest share is in ${nom(top[0].territorio)}, ${pct(top[0].otra_provincia)}, and the largest number, in ${nom(porN[0].territorio)}, ${mil(porN[0].en_otra_provincia)}.`,
      `In ${Dp.otra_mitad} departments, more than half of residents were born in another province.`,
      `More people born in another province and higher salaries: ${relacion(w.rs)} across the jurisdictions.`],
    lim: ["Someone born in Buenos Aires City who lives in its suburbs counts as born in another province, even if they moved only a few blocks away.",
      "This data does not say which province each person came from or when. The children of people who moved, if born in the new province, count as born there.",
      "The census counts each person in the place where they live on census day: someone who spends part of the year in another province, such as a seasonal worker, is counted in only one.",
      "The relationships with renting and with salaries are between provinces, not between people: they do not say that those who moved rent more or earn more than those who were born there.",
      ...debil.map(x => `With ${x.n} jurisdictions and relationships of this strength, the difference between the two halves may be due to chance.`)],
    notas: [`Place of birth: INDEC, ${anio} census, population in private households.`,
      `Departments (the units each province is divided into): those with ${n0(Dp.min_pob)} residents or more.`,
      `Salary: average pay of registered private-sector employees, from SIPA, the social security registry, ${per(anioSal)}.`,
      `The relationships are measured with the Spearman correlation, from −1 to 1: ${rTxt(c.rs)} with renting and ${rTxt(w.rs)} with salaries.`],
    secciones: [
      {preg: "Which provinces have the largest share of people born in another one?",
        tit: `In ${nom(top[0].territorio)}, ${pct(top[0].otra_provincia)} of residents were born in another province`,
        pie: `% of the population in private households in each jurisdiction, ${anio} census. The line marks the national figure.`,
        txt: [(pat >= 3 ? `${pat} of the 6 provinces with the largest shares of people born in another one are in Patagonia. ` : "") +
          (top[0].otra_provincia > 50 ? `In ${nom(top[0].territorio)}, more than half of residents were born in another province. ` : "") +
          (M.otra_bajos[1] < 10 ? `At the other extreme, in ${lista(M.otra_bajos[0].map(nom))}, fewer than one person in 10 was born in another province. ` : "") + `The median of the 24 jurisdictions is ${pct(mediana)}.`]},
      {preg: "What about the number of people?",
        tit: `${nom(porN[0].territorio)} has the most residents born in another province: ${mil(porN[0].en_otra_provincia)}`,
        pie: `People born in another province, ${anio} census, rounded to the nearest thousand.`,
        txt: [`By number, the order changes: ${lista(t3.map(r => `${nom(r.territorio)} (${mil(r.en_otra_provincia)})`))} are the jurisdictions with the most people born in another province. Together, the three account for ${pct(pctTres)} of the ` +
          `total. A large province can take in many people who still make up a small share of its population. The jurisdiction with the fewest people born in another province is ${nom(porN.at(-1).territorio)}, with ` +
          `${mil(porN.at(-1).en_otra_provincia)}.`]},
      {preg: "In which departments were more than half of residents born in another province?",
        tit: `In ${Dp.otra_mitad} departments, more than half of residents were born in another province`,
        pie: `The 15 departments with the highest shares, % of the population, ${anio} census. Only those with ${n0(Dp.min_pob)} residents or more.`,
        txt: [`In ${Dp.otra_mitad} departments, more than half of residents were born in another province. The highest shares are in ${lista(Dp.otra_top.map(([d, p, v]) => `${d} in ${nom(p)} (${pct(v)})`))}.`]},
      {preg: "What about people born in another country?",
        tit: `${pct(M.pct)} of people were born in another country`,
        pie: `% of the population in private households, ${anio} census. The line marks the national figure.`,
        txt: [`Nationwide, ${pct(M.pct)} of people were born in another country: ${n0(M.personas)}. The highest share is in ${nom(dos[0].territorio)}, ${pct(dos[0].pct_otro_pais)}, followed by ${nom(dos[1].territorio)}, ${pct(dos[1].pct_otro_pais)}. ` +
          `Of those who reported their country of birth, ${pct(M.limitrofes_pct)} came from a neighboring country. The most common country of birth is ${pais(M.paises[0][0])}, with ${pct(M.paises[0][2])}. Next come ${pais(M.paises[1][0])}, with ` +
          `${pct(M.paises[1][2])}, and ${pais(M.paises[2][0])}, with ${pct(M.paises[2][2])}. ${Mayus(pais(M.primer_pais_mas[0][0]))} is the most common country of birth in ${M.primer_pais_mas[0][1]} jurisdictions, ` +
          `${pais(M.primer_pais_mas[1][0])} in ${M.primer_pais_mas[1][1]} and ${pais(M.primer_pais_mas[2][0])} in ${M.primer_pais_mas[2][1]}. In ${H.ini}, the year of the first census, the share was ${pct(H.ini_pct)}, and in ${H.max_anio}, when it was ` +
          `highest, ${pct(H.max_pct)}.`]},
      {preg: "Do more households rent where more people came from another province?",
        tit: `Born in another province and households that rent: ${relacion(c.rs)}`,
        pie: "Each dot is a jurisdiction. Born in another province: % of the population. Rent: % of households. The dotted line shows the trend.",
        txt: [`${respuestaMas(c.rs)} In the ${c.h} jurisdictions with the largest shares of people born in another province, the median share of households that rent is ${pct(c.medMas)}. In the ${c.h} with the smallest, it is ${pct(c.medMenos)}. ` +
          `People who arrive from another province may rent at first, but this data does not say whether they are the ones renting. The jurisdiction furthest from the trend is ${nom(c.lejos.territorio)}, with ${pct(c.lejos.otra_provincia)} born in ` +
          `another province and ${pct(c.lejos.alquila)} of households renting.`]},
      {preg: "Do more people from other provinces live where salaries are higher?",
        tit: `Salaries and people born in another province: ${relacion(w.rs)}`,
        pie: `Each dot is a jurisdiction. Salary: pesos a month, ${per(anioSal)}. Born in another province: % of the population, ${anio}. The dotted line shows the trend.`,
        txt: [`${respuestaMas(w.rs)} In the ${w.h} jurisdictions with the highest registered private-sector salaries, the median share of people born in another province is ${pct(w.medMas)}. In the ${w.h} with the lowest, it is ${pct(w.medMenos)}. The ` +
          "fact that they go together does not mean that one causes the other: the salaries are today's, and the moves were made over people's whole lives. " +
          `The jurisdiction furthest from the trend is ${nom(w.lejos.territorio)}, with ${pct(w.lejos.otra_provincia)} of people born in another province.`]},
    ],
  }),
  rot: {
    "migra-provincias": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>${pct(d.otra_provincia)} born in another province`},
    "migra-cantidad": {mil: v => `${n0(v / 1e3)},000`, tip: d => `<b>${d.territorio}</b><br>${n0(d.en_otra_provincia)} people born in another province`},
    "migra-departamentos": {dep, tip: d => `<b>${d.territorio}</b><br>${pct(d.pct_otra_provincia)} born in another province<br>${n0(d.poblacion_vp)} residents`},
    "migra-otro-pais": {pais: v => `Argentina ${v}`, tip: d => `<b>${d.territorio}</b><br>${pct(d.pct_otro_pais)} born in another country<br>Most common: ${val(d.primer_pais)}`},
    "migra-alquiler": {ejeX: "Born in another province", ejeY: "Households that rent", vx: v => `${pct(v)} of the population`, vy: v => `${pct(v)} of households`},
    "migra-salario": {ejeX: "Registered private-sector salary", ejeY: "Born in another province", eje: v => n1(v / 1e6) + "M", vx: v => `${n0(v)} pesos a month`, vy: v => `${pct(v)} of the population`},
  },
}; });
