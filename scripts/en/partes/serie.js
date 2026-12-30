// Lo que comparten los artículos de series en inglés (docs/roadmap/INGLES.md, segunda tanda, 30 de diciembre de 2026): SER en scripts/partes/articulos.js, con las
// mismas claves, y EN.serie, las palabras que repiten sus archivos (a-<id>.js). Cada uno pide este por "partes_en" de textos.json, antes que el suyo.
(() => {
const {per, fuerza} = EN;
// un cambio que se muestra como cero no es ni más ni menos: el umbral es el de EN.cambio
const sentido = v => EN.cambio(v) === "was unchanged" ? 0 : v < 0 ? -1 : 1, pctAbs = v => pct(Math.abs(v));
EN.serie = {
  sentido, pctAbs,
  // una correlación con su signo menos ("−0.57")
  rTxt: r => n2(r).replace(/[-−]/, "−"),
  usd: v => `${v < 0 ? "−" : ""}US$${n0(Math.abs(v))} million`,
  // "19.6% less than in December 2016", "as much as in December 2016", y sin el mes, si la oración ya lo dijo, "19.6% less" o "the same amount"
  frente: (v, mes) => sentido(v) ? `${pctAbs(v)} ${v < 0 ? "less" : "more"}${mes ? ` than in ${mes}` : ""}` : mes ? `as much as in ${mes}` : "the same amount",
  // "were unchanged" después de un sujeto en plural
  cambioP: v => EN.cambio(v).replace(/^was unchanged$/, "were unchanged"),
  // "28% below its average"
  lado: v => `${pctAbs(v)} ${v < 0 ? "below" : "above"}`,
  relacion: r => `a ${fuerza(r)} relationship`,
  // "also moderate", si la relación desde un año es la misma que en toda la serie
  tambien: (r, antes) => `${fuerza(r) === fuerza(antes) ? "also " : ""}${fuerza(r)}`,
  // las respuestas de respuestaR (datina.js), con las mismas palabras que las tarjetas de Artículos (_RESP en ingles_listas.py), que lo controla la prueba
  respuesta: r => ({strong: "Yes.", moderate: "In part.", weak: "Only slightly.", "nearly nonexistent": "There is no clear pattern."})[fuerza(r)],
  // la respuesta de una pregunta por "más... donde más...", que con la relación al revés es que no
  respuestaMas: r => r <= -.2 ? "No: the relationship runs in the opposite direction." : EN.serie.respuesta(r),
  // las regiones al comienzo de una oración ("The Northeast")
  Reg: r => EN.Mayus(EN.reg(r)),
  trend: "The dotted line shows the trend.",
  punto: "Each dot is a month, compared with the same month a year earlier.",
  puntoTrim: "Each dot is a quarter, compared with the same quarter a year earlier.",
  // qué es el dólar real, con las mismas palabras en los cinco artículos del dólar
  itcrm: "The real exchange rate is the Central Bank's multilateral real exchange rate index. It compares prices in Argentina with those of its main trading partners, measured in the same currency.",
  spearman: "Spearman correlation, from −1 to 1:",
};
EN.anotar("TXP:serie", () => EN.textos("serie", {
  dosRel: (r1, r2) => fuerza(r1) === fuerza(r2) ? `both relationships are ${fuerza(r1)}` : `the first relationship is ${fuerza(r1)} and the second, ${fuerza(r2)}`,
  limites: "between September 2019 and April 2025",
  tri: r => EN.trim([r.anio, r.trimestre], true), mes: p => per(mesPer(p)),
}));
})();
