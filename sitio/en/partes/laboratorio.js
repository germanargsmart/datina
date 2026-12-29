(() => {
const {per, nom, val} = EN;
EN.anotar("TXP:laboratorio", () => EN.textos("laboratorio", {
cortes: c => [`Through ${c[0]}`, `${c[0] + 1}–${c[1]}`, `${c[1] + 1}–${c[2]}`, `${c[2] + 1}–${c[3]}`, `${c[3] + 1} and later`],
nomProv: nom,
nombre: m => val(m.nombre),
unidad: m => val(m.unidad),
enAnio: a => `${a}`,
grafico: (x, y, n, a0, a1) => `${y} and ${x.toLowerCase()} of ${n} jurisdictions in ${a0} and in ${a1}`,
tip: (d, x, y, fx, fy, a0, a1) => `<b>${d.nom}</b><br>${x}: ${fx(d.x0)} in ${a0} and ${fx(d.x1)} in ${a1}<br>${y}: ${fy(d.y0)} in ${a0} and ${fy(d.y1)} in ${a1}`,
bajan: (bajaX, bajaY, n, x, ux, y, uy) => `The birth rate fell in ${bajaX === n ? `all ${n}` : `${bajaX} of the ${n}`} jurisdictions, ` +
`and infant mortality fell in ${bajaY === n ? (bajaX === n ? "all of them" : `all ${n}`) : `${bajaY} of the ${n}`}. ${x}: ${ux}. ${y}: ${uy}.`,
}));
EN.anotar("corte", () => { const PG = R.petroleo; EN.notas({
"lab-pozos": `Each dot is one of the ${n0(PG.map_n)} unconventional wells that have produced oil or gas since ${PG.map_ini}, in the color of the year it started ` +
`producing, and lighter if it did not produce in ${per(PG.map_mes)}. The areas drawn behind the dots are the concessions.`,
"lab-cruces": `Each line is a jurisdiction: it runs from its birth rate and infant mortality in ${LAB_A0} to those in ${LAB_A1}. The Correlations page (in Spanish) ` +
`shows them year by year, with this pair of indicators or with any other that has yearly data.`,
}); });
})();
