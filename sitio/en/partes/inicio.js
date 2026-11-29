(() => {
const {per, nom, mes, Mayus, val} = EN;
const semCorto = s => { const m = String(s).match(/^(primer|segundo) semestre de (\d{4})$/); if (!m) throw new Error(`datina, inglés: "${s}" no es un semestre`);
return `${m[1] === "primer" ? "Jan.–Jun." : "Jul.–Dec."} ${m[2]}`; };
const mesCorto = s => per(s).replace(/^(\w{3})\w*/, "$1.").replace(/^May\./, "May");
EN.anotar("TXP:destacados", () => EN.textos("destacados", {
rango: {"f-esperanza": [" years", "By province", () => "By province, in years"],
"f-salarios": [" million pesos", "By province", () => "By province, millions of pesos"],
"f-homicidios": ["", `By province, averaged over ${R.seguridad.hom3_desde} through ${R.seguridad.anio}`, () => `Average, ${R.seguridad.hom3_desde} through ${R.seguridad.anio}`],
"f-combustibles": [" pesos", "By province", () => "By province, pesos a liter"]},
nom,
nacimientos: "Registered births", pobreza: "People below the poverty line", desocupacion: "Unemployment in one quarter",
jueces: "Judgeships without a permanent judge", sinCondena: "Prisoners not convicted", bases: "When they operate", todoElAnio: "Year-round",
verano: "Summer only", resto: "Rest of the country", sem: semCorto, trim: s => per(s, true), fecha: s => per(s),
maximo: s => `${s}, the peak`, petroleoTit: (desde, hasta) => `${mesCorto(desde)} through ${mesCorto(hasta)}`,
petroleo: fp => `${pct(R.petroleo.top_pct)} came from ${nom(R.petroleo.top)} between ${per(R.petroleo.v_desde)} and ${per(R.petroleo.v_hasta)}.` +
(!NOMBRES[prov] || fp?.territorio === R.petroleo.top ? "" : fp && fp.pct_pet_pais > 0 ? ` ${nom(NOMBRES[prov])}: ${pct(fp.pct_pet_pais)}.`
: ` ${nom(NOMBRES[prov])} does not produce oil.`),
rango_frase: (ini, u, f, k, lo, hi, fp) => `${ini}, from ${f(lo[k])}${u} in ${nom(lo.territorio)} to ${f(hi[k])} in ${nom(hi.territorio)}.` +
(fp && fp !== lo && fp !== hi ? ` ${nom(fp.territorio)}: ${f(fp[k])}.` : ""),
rotulo: (i, n, total) => n === 1 ? `Figure ${i + 1} of ${total}` : `Figures ${i + 1} to ${Math.min(i + n, total)} of ${total}`,
cuenta: (i, total) => `${i + 1} of ${total}`,
}));
EN.anotar("APOYO_DEST", () => {
const DSO = R.desocupacion, JF = R.justicia.federal, nac = R.nacimientos, SG = R.seguridad, ANT = R.antartida, IPC = R.economia.ipc;
return {
"f-desocupacion": () => `In ${per(DSO.ultimo)}, ${pct(DSO.pais_ultimo)}` + (DSO.pais_anio_antes != null ? `, compared with ${pct(DSO.pais_anio_antes)} a year earlier.` : "."),
"f-jueces-federales": () => `In ${per(JF.fecha_ant)} it was ${pct(JF.pct_sin_titular_ant)}.`,
"f-nacimientos": () => `That is ${pct(Math.abs(nac.caida))} ${nac.caida < 0 ? "fewer" : "more"} than in ${nac.anio_pico}, when there were ${n0(nac.pico)}.`,
"f-inflacion": () => `The category that rose the most was ${val(IPC.div_max[0]).toLowerCase()}: ${pct(IPC.div_max[1])}.`,
"f-pobreza": () => `A year earlier, ${pct(R.pobreza.pob_prev)}. The peak was ${pct(R.pobreza.max)}, in ${per(R.pobreza.max_sem)}.`,
"f-sin-condena": () => `In ${SG.sn_ini} it was ${pct(SG.sn_sin_ini)}.`,
"f-ant-bases": () => `According to COMNAP, the Council of Managers of National Antarctic Programs, in ${per(ANT.comnap_fecha)}` +
`${ANT.anual_top === "Argentina" ? ", no other country had as many open year-round" : ""}.`,
};
});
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
