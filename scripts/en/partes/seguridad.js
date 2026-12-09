// La página Seguridad en inglés (docs/roadmap/INGLES.md, etapa 3): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/seguridad.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/seguridad.js y lo pide sitio/en/seguridad.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json, con los tipos de delito en "valores". Solo textos: los gráficos son los
// del castellano, que leen sus rótulos y sus cuadros de TXP.seguridad. Tono neutro, como en castellano: se describe, no se adjetiva.
(() => {
const {nom, lista, val, frente, Mayus, de24} = EN;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
// "4.2% lower than in 2024"
const masMenos = (v, mas, menos) => `${pct(Math.abs(v))} ${v < 0 ? menos : mas}`;
// CABA recibe cada día a muchas personas que viven en otras jurisdicciones: se dice en la misma oración que la nombra (deDia en datina.js)
const deDia = t => t === "CABA" ? " Many people who live in other jurisdictions come into Buenos Aires City every day, but the rate is " +
  "calculated on its residents only." : "";
// los nombres cortos de los tipos de delito, para el gráfico en el celular (CORTO_DEL en scripts/partes/seguridad.js), por su nombre en inglés
const CORTO = {"Other crimes against property": "Other property crimes", "Negligent injuries in traffic crashes": "Traffic crash injuries",
  "Drug law violations": "Drug law violations", "Crimes under other special laws": "Other special laws",
  "Crimes against public administration": "Public administration", "Other crimes against persons": "Other vs. persons",
  "Other sexual offenses": "Other sexual offenses", "Sexual assault with penetration": "Sexual assault (penetration)",
  "Crimes against public safety": "Public safety crimes", "Other crimes against liberty": "Other vs. liberty",
  "Negligent injuries in other incidents": "Other negligent injuries", "Attempted intentional homicides": "Attempted homicides",
  "Traffic deaths": "Traffic deaths"};
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const SG = R.seguridad;
  return {
    delitos: v => {
      const t = SG.total_tasa / SG.total_tasa_ant * 100 - 100;
      if (v === "serie") return `From ${SG.anio_ini} through ${SG.anio}, the national robbery rate was highest in ${SG.robos_max_anio}, at ` +
        `${n0(SG.robos_max)} per 100,000 residents, and in ${SG.anio} it was ${n0(SG.robos)}. The theft rate went from ${n0(SG.hurtos_ini)} in ` +
        `${SG.anio_ini} to ${n0(SG.hurtos)} in ${SG.anio}. Online fraud, which the National Criminal Information System (SNIC) has counted ` +
        `separately since ${SG.estafas_ini}, went from ${n0(SG.estafas_tasa_ini)} in ${SG.estafas_ini} to ${n0(SG.estafas_tasa)} in ${SG.anio} ` +
        `per 100,000 residents.`;
      // la cifra destacada ya dice la tasa del país: el texto empieza por el total de delitos y cómo cambió la tasa
      return `In ${SG.anio}, police and security forces recorded ${n0(SG.total)} crimes nationwide. The rate per 100,000 residents was ` +
        `${masMenos(t, "higher", "lower")} than in ${SG.anio - 1}. The most frequent, as a share of the total, were ` +
        `${lista(SG.tipos.map(([d, , p]) => `${low(val(d))} (${pct(p)})`))}.`;
    },
    robos: v => {
      const r = SG.robos / SG.robos_ant * 100 - 100, h = SG.hurtos / SG.hurtos_ant * 100 - 100;
      if (v === "serie") return `From ${SG.anio_ini} through ${SG.anio}, the national robbery rate was highest in ${SG.robos_max_anio}, at ` +
        `${n0(SG.robos_max)} per 100,000 residents. In ${SG.anio} the robbery rate was ${n0(SG.robos)} and the theft rate ${n0(SG.hurtos)}, ` +
        `compared with ${n0(SG.robos_ini)} and ${n0(SG.hurtos_ini)} in ${SG.anio_ini}.`;
      if (v === "hurtos") return `Police and security forces recorded ${n0(SG.hurtos)} thefts per 100,000 residents nationwide in ${SG.anio}, ` +
        `${masMenos(h, "more", "fewer")} than in ${SG.anio - 1}. The highest rate was in ${nom(SG.hurtos_top[0])}, at ` +
        `${n0(SG.hurtos_top[1])}${frente(SG.hurtos_top[1], SG.hurtos)}, and the lowest in ${nom(SG.hurtos_bajo[0])}, at ` +
        `${n0(SG.hurtos_bajo[1])}${frente(SG.hurtos_bajo[1], SG.hurtos)}.${deDia(SG.hurtos_top[0])}`;
      // la cifra destacada ya dice la tasa de robos del país: el texto empieza por cómo cambió frente al año anterior
      return `In ${SG.anio}, the national robbery rate ${r < 0 ? "fell" : "rose"} ${pct(Math.abs(r))} from ${SG.anio - 1}. The rate fell ` +
        `${de24(SG.n_robos_bajan)}. The highest rate was in ${nom(SG.robos_top[0])}, at ${n0(SG.robos_top[1])}` +
        `${frente(SG.robos_top[1], SG.robos)}, and the lowest in ${nom(SG.robos_bajo[0])}, at ${n0(SG.robos_bajo[1])}` +
        `${frente(SG.robos_bajo[1], SG.robos)}.${deDia(SG.robos_top[0])}`;
    },
    homicidios: v => {
      if (v === "serie") return `From ${SG.anio_ini} through ${SG.anio}, the national rate of victims of intentional homicide was highest in ` +
        `${SG.hom_max_anio}, at ${n1(SG.hom_max)} per 100,000 residents. In ${SG.anio_ini} it was ${n1(SG.hom_ini)}` +
        (SG.hom_min_anio === SG.anio ? `, and the ${SG.anio} rate is the lowest in the series.` : `, and in ${SG.anio}, ${n1(SG.hom_tasa)}.`);
      return `There were ${n0(SG.hom_victimas)} victims of intentional homicide nationwide in ${SG.anio}` +
        (SG.hom_min_anio === SG.anio ? `, the lowest rate of any year from ${SG.anio_ini} through ${SG.anio}` : "") + `. Men made up ${pct(SG.hom_varones)} ` +
        `of the victims. From ${SG.hom3_desde} through ${SG.anio}, the country averaged ${n1(SG.hom3_pais)} victims per 100,000 residents a ` +
        `year. The highest rate was in ${nom(SG.hom3_top[0])}, at ${n1(SG.hom3_top[1])}${frente(SG.hom3_top[1], SG.hom3_pais)}, and the ` +
        `lowest in ${nom(SG.hom3_bajo[0])}, at ${n1(SG.hom3_bajo[1])}${frente(SG.hom3_bajo[1], SG.hom3_pais)}.`;
    },
    carceles: v => {
      if (v === "prov") return `As of December 31, ${SG.sn_anio}, the highest rate among the provincial prison services was in ` +
        `${nom(SG.sn_top[0])}, with ${n0(SG.sn_top[1])} people deprived of liberty per 100,000 residents of the province, and the lowest in ` +
        `${nom(SG.sn_bajo[0])}, with ${n0(SG.sn_bajo[1])}. Federal Penitentiary Service prisons, which are not assigned to any province, held ` +
        `${n0(SG.sn_spf)} people. Buenos Aires City does not have its own prison service. People held in police stations or under house ` +
        `arrest are not counted.`;
      // la cifra destacada ya dice la tasa del país: el texto empieza por el total de personas
      return `The country's prisons held ${n0(SG.sn_personas)} people deprived of liberty as of December 31, ${SG.sn_anio}. In ` +
        `${SG.sn_ini} there were ${n0(SG.sn_personas_ini)}, or ${n0(SG.sn_tasa_ini)} per 100,000 residents. Of the total, ` +
        `${pct(SG.sn_condenados)} had been convicted. The rest had been charged and their cases were still open, or were in another ` +
        `situation. People held in police stations or under house arrest are not counted.`;
    },
    "sin-condena": v => {
      if (v === "serie") return `The share of people deprived of liberty in the country's prisons who had not been convicted was ` +
        `${pct(SG.sn_sin_ini)} in ${SG.sn_ini} and ${pct(SG.sn_sin)} in ${SG.sn_anio}${SG.sn_sin < 50 ? ", so most had been convicted" : ""}. ` +
        `In the Federal Penitentiary Service, it was ${pct(SG.sn_sin_spf)}.`;
      return `As of December 31, ${SG.sn_anio}, ` + (SG.sn_sin_mitad ? `in ${SG.sn_sin_mitad} of the ${SG.sn_n_prov} provincial prison ` +
        `services, more than half of the people held had not been convicted. ` : `in none of the ${SG.sn_n_prov} provincial prison services ` +
        `were more than half of the people held without a conviction. `) +
        `The highest share was in ${nom(SG.sn_sin_top[0])}, at ${pct(SG.sn_sin_top[1])}, and the lowest in ${nom(SG.sn_sin_bajo[0])}, at ` +
        `${pct(SG.sn_sin_bajo[1])}. In the Federal Penitentiary Service, which is counted separately, it was ${pct(SG.sn_sin_spf)}. The share ` +
        `also depends on where each province holds people awaiting trial: those held in a police station are not counted, so a low share does ` +
        `not by itself mean that fewer people are held without a conviction.`;
    },
  };
});
// lo de la parte de esta página (scripts/partes/seguridad.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("seguridad", () => {
  const SG = R.seguridad;
  EN.notas({
    "delitos-nota": `The National Criminal Information System (SNIC) compiles the incidents recorded by police and security forces, and in ` +
      `some provinces by the prosecutor's office, in their first reports: crimes that no one reports or detects are not included, and some of ` +
      `those recorded may not be confirmed later. Each incident counts as one crime. The total adds up all types of crime except minor ` +
      `offenses, and the chart shows the 14 most frequent (the table has all of them). Rates per 100,000 residents use the population ` +
      `projections of INDEC (National Institute of Statistics and Censuses) in use at the time (since 2022, based on the 2022 census). ` +
      `From 2009 through 2013, the SNIC filled in the national total because data for Buenos Aires Province and Córdoba are missing.`,
    "robos-nota": `Incidents recorded by police and security forces, per 100,000 residents. Robbery is taking something that belongs to ` +
      `someone else with force on property or violence against people, and theft is doing so without force or violence. Robberies do not ` +
      `include attempts or aggravated robberies resulting in injury or death, which the National Criminal Information System (SNIC) counts ` +
      `separately. Differences between provinces also depend on how much is reported and on how each force records incidents.`,
    "homicidios-nota": `Victims of intentional homicide recorded by police and security forces. A homicide is intentional when someone ` +
      `takes another person's life on purpose. By province, the rate adds up the victims from ${SG.hom3_desde} through ${SG.anio} and divides ` +
      `them by the population for those years from INDEC (National Institute of Statistics and Censuses), because where there are few cases ` +
      `the rate for a single year changes a lot. Traffic deaths and femicides are in the deaths chart on the Health page.`,
    "sin-condena-nota": `“Without a conviction” means the person had been charged and the case was still open, or was in another legal ` +
      `situation. Each province's figure covers its own prison service: Buenos Aires City does not have one, and the Federal Penitentiary ` +
      `Service is counted separately. The national line adds them all up, including the federal service. People held in police stations or under house arrest ` +
      `are not counted.`,
    "carceles-nota": `A census of the people held in prisons on December 31 of each year. It does not include people held in police ` +
      `stations or under house arrest. By province, each provincial prison service is measured against the population of its province ` +
      `projected by INDEC (National Institute of Statistics and Censuses) for the same year: federal prisons are counted separately, and a ` +
      `prison may hold people detained by the courts of another province. The national rate uses the population figures of the National ` +
      `Criminal Information System (SNIC). The jump in ` +
      `2004 comes from that year's figure for Buenos Aires Province, much higher than in the years around it.`,
  });
  EN.textos("seguridad", {
    delito: n => val(n), delitoCorto: n => CORTO[n] || n, nombre: n => nom(n),
    robos: "Robbery", hurtos: "Theft", amenazas: "Threats", lesiones: "Intentional injuries",
    delitoTip: d => `<b>${d.territorio}</b><br>${n0(d.hechos)} incidents in ${SG.anio}<br>${n0(d.tasa)} per 100,000 residents<br>` +
      `${pct(d.pct)} of recorded crimes`,
    robosSerieProv: fp => ` ${nom(fp.territorio)} had ${n0(fp.robos)} robberies and ${n0(fp.hurtos)} thefts per 100,000 residents in ${SG.anio}.`,
    robosPais: "Robbery nationwide", hurtosPais: "Theft nationwide", robosEn: t => `Robbery in ${t}`, hurtosEn: t => `Theft in ${t}`,
    robosProv: (fp, k, ref) => ` ${nom(fp.territorio)} had ${n0(fp[k])} per 100,000 residents${frente(fp[k], ref)}.`,
    pais: v => `Argentina ${v}`,
    robosTip: (d, k) => `<b>${d.territorio}</b><br>${n0(d[k])} ${k === "hurtos" ? "thefts" : "robberies"} per 100,000 residents in ` +
      `${SG.anio}<br>In ${SG.anio - 1}, ${n0(d[k + "_ant"])}`,
    homSerieProv: fp => ` ${nom(fp.territorio)} had ${n1(fp.tasa)} in ${SG.anio}.`,
    todoElPais: "Argentina",
    homProv: fp => ` ${nom(fp.territorio)} averaged ${n1(fp.tasa_3)} a year from ${SG.hom3_desde} through ${SG.anio}` +
      `${frente(fp.tasa_3, SG.hom3_pais)}: ${n0(fp.victimas_3)} victims in three years.`,
    homRef: () => `Argentina ${n1(SG.hom3_pais)} (${SG.hom3_desde} through ${SG.anio})`,
    homTip: d => `<b>${d.territorio}</b><br>${n1(d.tasa_3)} victims per 100,000 residents a year, ${SG.hom3_desde} through ${SG.anio}<br>` +
      `${n0(d.victimas_3)} victims in those three years<br>In ${SG.anio}: ${n0(d.victimas)}`,
    carcelesProv: fp => ` ${nom(fp.territorio)} had ${n0(fp.tasa)} per 100,000 residents: ${n0(fp.personas)} people, ${pct(fp.pct_condenados)} ` +
      `of them convicted.`,
    carcelesTip: d => `<b>${d.territorio}</b><br>${n0(d.personas)} people in the provincial prison service as of December 31, ${SG.sn_anio}<br>` +
      `${n0(d.tasa)} per 100,000 residents<br>${pct(d.pct_condenados)} convicted`,
    sinCondenaProv: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_sin_condena)} had not been convicted: ${n0(fp.personas - fp.condenados)} ` +
      `of ${n0(fp.personas)} people.`,
    sinCondenaTip: d => `<b>${d.territorio}</b><br>${pct(d.pct_sin_condena)} not convicted as of December 31, ${SG.sn_anio}<br>` +
      `${n0(d.personas - d.condenados)} of ${n0(d.personas)} people in the provincial prison service`,
  });
});
})();
