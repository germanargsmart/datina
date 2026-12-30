(() => {
const {per, fuerza} = EN;
const sentido = v => EN.cambio(v) === "was unchanged" ? 0 : v < 0 ? -1 : 1, pctAbs = v => pct(Math.abs(v));
EN.serie = {
sentido, pctAbs,
rTxt: r => n2(r).replace(/[-−]/, "−"),
usd: v => `${v < 0 ? "−" : ""}US$${n0(Math.abs(v))} million`,
frente: (v, mes) => sentido(v) ? `${pctAbs(v)} ${v < 0 ? "less" : "more"}${mes ? ` than in ${mes}` : ""}` : mes ? `as much as in ${mes}` : "the same amount",
cambioP: v => EN.cambio(v).replace(/^was unchanged$/, "were unchanged"),
lado: v => `${pctAbs(v)} ${v < 0 ? "below" : "above"}`,
relacion: r => `a ${fuerza(r)} relationship`,
tambien: (r, antes) => `${fuerza(r) === fuerza(antes) ? "also " : ""}${fuerza(r)}`,
respuesta: r => ({strong: "Yes.", moderate: "In part.", weak: "Only slightly.", "nearly nonexistent": "There is no clear pattern."})[fuerza(r)],
respuestaMas: r => r <= -.2 ? "No: the relationship runs in the opposite direction." : EN.serie.respuesta(r),
Reg: r => EN.Mayus(EN.reg(r)),
trend: "The dotted line shows the trend.",
punto: "Each dot is a month, compared with the same month a year earlier.",
puntoTrim: "Each dot is a quarter, compared with the same quarter a year earlier.",
itcrm: "The real exchange rate is the Central Bank's multilateral real exchange rate index. It compares prices in Argentina with those of its main trading partners, measured in the same currency.",
spearman: "Spearman correlation, from −1 to 1:",
};
EN.anotar("TXP:serie", () => EN.textos("serie", {
dosRel: (r1, r2) => fuerza(r1) === fuerza(r2) ? `both relationships are ${fuerza(r1)}` : `the first relationship is ${fuerza(r1)} and the second, ${fuerza(r2)}`,
limites: "between September 2019 and April 2025",
tri: r => EN.trim([r.anio, r.trimestre], true), mes: p => per(mesPer(p)),
}));
})();
