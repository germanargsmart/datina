(() => {
EN.anotar("TX", () => {
const em = R.empleo;
return {
empleo: `In ${EN.per(em.mes)}, there were ${n1(em.total_millones)} million registered private-sector employees. The national total ` +
`${EN.cambio(em.var_nac)} from 12 months earlier, and employment rose ${EN.de24(em.suben)}. The social security registry counts each ` +
`employee in the province where their employer reports them, so the Buenos Aires City figure includes many people who live in the Greater ` +
`Buenos Aires suburbs.`,
};
});
EN.anotar("CLAVE", () => {
const em = R.empleo;
return {"f-empleo": [n1(em.cada_100_pais), `registered private-sector employees per 100 residents in ${EN.per(em.mes)}`, "per 100 residents nationwide"]};
});
EN.anotar("trabajo", () => Object.assign(DIB, {
empleo: a => {
const em = R.empleo, data = EN.conNombres(T.empleo_provincias);
return ($("clave-empleo").hidden = MED.empleo === "cada_100")
? barrasH(G("empleo"), {anim: a, data, k: "cada_100", ref: em.cada_100_pais, refLab: `Argentina ${n1(em.cada_100_pais)}`, paisLab: "Argentina",
tip: d => `<b>${d.territorio}</b><br>${n1(d.cada_100)} per 100 residents<br>${n0(d.miles * 1000)} registered employees<br>${n0(d.poblacion)} residents`})
: barrasH(G("empleo"), {anim: a, data, k: "var_12m", mejor: "sube", pais: em.var_nac, paisLab: "Argentina", vf: v => (v > 0 ? "+" : "") + n1(v) + "%", af: v => v + "%",
tip: d => `<b>${d.territorio}</b><br>${n0(d.miles * 1000)} registered employees<br>${n0(d.miles_hace12 * 1000)} 12 months earlier`});
},
}));
})();
