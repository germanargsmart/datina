// La portada en inglés (docs/roadmap/INGLES.md, etapa 1, paso 5, 28 de noviembre de 2026): lo que escribe el código en la portada, con los mismos
// datos que el castellano. Los datos destacados (TXP.destacados en datina.js: títulos y nombres de los pies, frases y rótulos del carrusel; las
// cifras están en scripts/en/comun.js) y el mapa (TXP.inicio, en scripts/partes/inicio.js). 03 lo publica en sitio/en/partes/inicio.js y lo pide
// sitio/en/index.html antes de datina.js. Solo textos: los datos de los pies siguen en RANGO_DEST y PIE_DEST.
(() => {
const {per, nom, mes, Mayus, val} = EN;
// un semestre, un trimestre y un mes, cortos, para las filas (en castellano, "1.er sem. 2024", "2.º trim. 2026" y "sep. 2025")
const semCorto = s => { const m = String(s).match(/^(primer|segundo) semestre de (\d{4})$/); if (!m) throw new Error(`datina, inglés: "${s}" no es un semestre`);
  return `${m[1] === "primer" ? "Jan.–June" : "July–Dec."} ${m[2]}`; };
// como los diarios de Estados Unidos: de marzo a julio, enteros
const CORTOS = {January: "Jan.", February: "Feb.", August: "Aug.", September: "Sept.", October: "Oct.", November: "Nov.", December: "Dec."};
const mesCorto = s => per(s).replace(/^\w+/, m => CORTOS[m] || m);
EN.anotar("TXP:destacados", () => EN.textos("destacados", {
  rango: {"f-esperanza": [" years", "By province", () => "By province, in years"],
    "f-salarios": [" million pesos", "By province", () => "By province, millions of pesos"],
    "f-homicidios": ["", `By province, average for ${R.seguridad.hom3_desde} through ${R.seguridad.anio}`,
      () => `Per 100,000 residents, ${R.seguridad.hom3_desde}–${R.seguridad.anio} average`],
    "f-combustibles": [" pesos", "By province", () => "By province, pesos a liter"]},
  nom: s => EN.corto(nom(s)),
  rubro: s => ({"Vivienda, agua, electricidad, gas y otros combustibles": "Housing and utilities"})[s] || val(s),
  medio: id => id === "f-combustibles" ? "Median" : "Argentina",
  inflacion: "12-month increase by category", general: "All items", record: /the most since the series began in \d{4}/,
  nacimientos: "Registered births", pobreza: "People below the poverty line", pobrezaMax: "From series high to latest figure",
  pobrezaMaxSem: s => `${/^primer/i.test(s) ? "First" : "Second"} half of the year, peak to latest`, desocupacion: "Unemployment rate, same quarter",
  jueces: "Judgeships without a permanent judge", sinCondena: "Prisoners not convicted", bases: "When they operate", todoElAnio: "Year-round",
  verano: "Summer only", resto: "Rest of Argentina", sem: semCorto, trim: s => per(s, true), fecha: s => per(s), mesCorto,
  petroleoTit: (desde, hasta) => `${mesCorto(desde)} through ${mesCorto(hasta)}`,
  petroleo: fp => `${pct(R.petroleo.top_pct)} came from ${nom(R.petroleo.top)} between ${per(R.petroleo.v_desde)} and ${per(R.petroleo.v_hasta)}.` +
    (!NOMBRES[prov] || fp?.territorio === R.petroleo.top ? "" : fp && fp.pct_pet_pais > 0 ? ` ${nom(NOMBRES[prov])}: ${pct(fp.pct_pet_pais)}.`
      : ` ${nom(NOMBRES[prov])} does not produce oil.`),
  rango_frase: (ini, u, f, k, lo, hi, fp) => `${ini}, from ${f(lo[k])}${u} in ${nom(lo.territorio)} to ${f(hi[k])} in ${nom(hi.territorio)}.` +
    (fp && fp !== lo && fp !== hi ? ` ${nom(fp.territorio)}: ${f(fp[k])}.` : ""),
  rotulo: (i, n, total) => n === 1 ? `Figure ${i + 1} of ${total}` : `Figures ${i + 1} through ${Math.min(i + n, total)} of ${total}`,
  cuenta: (i, total) => `${i + 1} of ${total}`,
}));
// lo que acompaña a las cifras que no se comparan por provincia (APOYO_DEST en datina.js)
EN.anotar("APOYO_DEST", () => {
  const DSO = R.desocupacion, JF = R.justicia.federal, nac = R.nacimientos, SG = R.seguridad, ANT = R.antartida, IPC = R.economia.ipc;
  return {
    "f-desocupacion": () => `In ${per(DSO.ultimo)} the rate was ${pct(DSO.pais_ultimo)}` + (DSO.pais_anio_antes != null ? `, compared with ${pct(DSO.pais_anio_antes)} a year earlier.` : "."),
    "f-jueces-federales": () => `In ${per(JF.fecha_ant)} it was ${pct(JF.pct_sin_titular_ant)}.`,
    "f-nacimientos": () => `That is ${pct(Math.abs(nac.caida))} ${nac.caida < 0 ? "fewer" : "more"} than in ${nac.anio_pico}, when there were ${n0(nac.pico)}.`,
    "f-inflacion": () => `The category that rose the most was ${val(IPC.div_max[0]).toLowerCase()}: ${pct(IPC.div_max[1])}.`,
    "f-pobreza": () => `A year earlier it was ${pct(R.pobreza.pob_prev)}. The peak was ${pct(R.pobreza.max)}, in ${per(R.pobreza.max_sem)}.`,
    "f-sin-condena": () => `In ${SG.sn_ini} it was ${pct(SG.sn_sin_ini)}.`,
    "f-ant-bases": () => `According to COMNAP, the Council of Managers of National Antarctic Programs, ` +
      `${ANT.anual_top === "Argentina" ? `no other country had as many bases open year-round in ${per(ANT.comnap_fecha)}` : `these figures are for ${per(ANT.comnap_fecha)}`}.`,
  };
});
// el mapa de la portada (TXP.inicio en scripts/partes/inicio.js)
EN.anotar("TXP:inicio", () => EN.textos("inicio", {
  clic: "Click a province to see its figures",
  todas: "The 24 jurisdictions",
  nom,
  verDatos: n => `${n}: see its figures`,
  lado: (ev, mouse) => `${ev ? `Life expectancy: ${ev}. ` : ""}${mouse ? "Click" : "Tap"} to see more figures.`,
  datosDe: n => `Figures for ${n}`,
  cerrar: "Close",
  perfil: "See the full profile",
}));
})();
