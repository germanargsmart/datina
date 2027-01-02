// Las interpretaciones en inglés de las seis fichas que se ven también, resumidas, en "Datos breves" de la página Artículos (docs/roadmap/INGLES.md, 29 de
// diciembre de 2026). Una sola copia: la parte de cada sección las pone en su TX (o LEAD) y scripts/en/partes/articulos.js, en el de su página. Piden este
// archivo, por "partes_en" de textos.json, las seis secciones y Artículos. Las huellas de su castellano van en "js" de cada una. Las funciones corren
// después, cuando datina.js arma TX: ahí ya están R y T.
(() => {
const {per, nom, mes, lista} = EN;
const MESES_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const nMes = s => MESES_ES.indexOf(s) + 1;
// "enero y noviembre de 2026" (lo que va del año de los patentamientos): "January through November 2026"
const enteros = s => { const m = String(s).match(/^(\S+) y (\S+) de (\d{4})$/);
  if (!m || !nMes(m[1]) || !nMes(m[2])) throw new Error(`datina, inglés: "${s}" no es "mes y mes de año" (patentamientos)`);
  return `${mes(nMes(m[1]))} through ${mes(nMes(m[2]))} ${m[3]}`; };
// lo que va del año de las visitas, con las dos formas que arma 02: "En enero de 2026" o "Entre enero y abril de 2026"
const vaDelAnio = s => { const m = String(s).match(/^(?:En (\S+)|Entre enero y (\S+)) de (\d{4})$/), i = m && nMes(m[1] || m[2]);
  if (!i) throw new Error(`datina, inglés: "${s}" no es "En mes de año" ni "Entre enero y mes de año" (visitas a los parques)`);
  return m[1] ? `In ${mes(i)} ${m[3]}` : `From January through ${mes(i)} ${m[3]}`; };
EN.breves = {
  nacimientos: () => {
    const nac = R.nacimientos;
    return `In ${nac.anio_ult}, ${n0(nac.n_ult)} births were registered, ${pct(Math.abs(nac.caida))} fewer than in ${nac.anio_pico}, the year with the most births ` +
      `since ${nac.anio_ini} (${n0(nac.pico)}). The chart sets ${nac.anio_ini} at 100. Across the 38 OECD countries, births fell ${pct(Math.abs(nac.ocde_caida))} ` +
      `between ${nac.anio_pico} and ${nac.ocde_ult}.`;
  },
  receptivo: () => {
    const tu = R.turismo;
    return `In the 12 months through ${per(tu.doce_hasta)}, ${n0(tu.doce)} tourists who live outside Argentina arrived, ` +
      `${pct(Math.abs(tu.doce_var))} ${tu.doce_var < 0 ? "fewer" : "more"} than in the previous 12 months. From ${tu.anio_ini} through ` +
      `${tu.anio}, the highest annual number was ${n0(tu.max)}, in ${tu.max_anio}.`;
  },
  // la cifra destacada ya dice las motos y los autos del último año: el texto empieza por lo que va del año
  patentes: () => {
    const au = R.autos;
    return `From ${enteros(au.ytd)}, registries across the country recorded ${pct(Math.abs(au.ytd_var))} ${au.ytd_var < 0 ? "fewer" : "more"} new ` +
      `cars than in the same months a year earlier. The series high for cars was in ${au.max_anio}, with ${n0(au.max)}, and the low in ` +
      `${au.min_anio}, with ${n0(au.min)}. The car series counts all motor vehicles, including pickups and trucks.` +
      (au.moto_excluidos.length ? ` The ${au.anio} motorcycle total leaves out the figure for ${lista(au.moto_excluidos.map(nom))}, which the ` +
        `chart of registrations by province flags as a probable error in the source.` : "");
  },
  carne: () => {
    const cu = R.curiosidades;
    return `In ${cu.ca_anio}, with ${n1(cu.ca_pollo)} kilograms of chicken and ${n1(cu.ca_cerdo)} of pork added to beef, consumption of the three meats came to ${n1(cu.ca_total)} kilograms per resident. ` +
      (cu.ca_pollo_mas ? `Chicken overtook beef for the first time in ${cu.ca_pollo_mas}. `
        : `Beef is still ahead of chicken, but the gap went from ${n1(cu.ca_ini_vacuna - cu.ca_ini_pollo)} kilograms in ${cu.ca_ini} to ${n1(cu.ca_vacuna - cu.ca_pollo)} in ${cu.ca_anio}. `) +
      `From January through ${per(cu.carne_ytd_hasta)}, beef consumption ran at an annual rate of ${n1(cu.carne_ytd)} kilograms per resident` +
      `${cu.carne_min_serie ? ", below the average for any full year in the series" : ""}. In ${per(cu.asado_hasta)}, a kilogram of asado (beef ribs) cost as much as ` +
      `${n1(cu.asado)} kilograms of chicken in Greater Buenos Aires. In ${cu.asado_ini_anio}, it cost as much as ${n1(cu.asado_ini)} kilograms.`;
  },
  // (en Naturaleza, la página que tiene la pestaña de cada parque, sin nombrarla)
  visitas: (aca = false) => {
    const nt = R.naturaleza;
    return `In ${nt.vis_anio}, ${pct(nt.vis_nr_pct)} of visits to national parks were by people who do not live in Argentina. The series peaked in ` +
      `${nt.vis_max_anio}, with ${n0(nt.vis_max)} visits, and hit its low in ${nt.vis_min_anio}, with ${n0(nt.vis_min)}. ${vaDelAnio(nt.ytd_frase)}, ` +
      `according to this source, visits ${nt.ytd_var < 0 ? "fell" : "rose"} ${pct(Math.abs(nt.ytd_var))} from the same months a year earlier. The figures for each park${aca ? "" : ", on the Nature and environment page,"} use another source, the ` +
      `Secretariat of Tourism and Environment's dashboard, and their year-to-date comparison can give a different result.`;
  },
  migracionHistoria: () => {
    const MGC = R.migraciones.censo, MGH = R.migraciones.historia, lim = T.migracion_censos.map(r => r.limitrofes_pct).filter(v => v != null);
    return `In Argentina's first national census, in ${MGH.ini}, ${pct(MGH.ini_pct)} of the population had been born in another country. After the ` +
      `${MGH.max_anio} census, that share declined: in the 2022 census it was ${pct(MGC.pct)}. People born in neighboring countries accounted for ` +
      `between ${pct(d3.min(lim))} and ${pct(d3.max(lim))} of the population in every census with that figure. Through the 1980 census, most people born abroad came from ` +
      `Europe, and since the 1991 census, from neighboring countries: in 2022, ${pct(MGC.limitrofes_pct)} of those who reported their country of birth.`;
  },
};
})();
