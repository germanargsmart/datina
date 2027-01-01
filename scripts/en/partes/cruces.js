// Cruces en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de CRUCES_TX en scripts/datina.js, con las mismas claves. Cruces no
// tiene una parte castellana propia: la página pide este archivo por "partes_en" de textos.json, después de indicadores.js, que tiene el nombre, la unidad, el
// tema, el período y la fuente de cada indicador.
(() => {
const {nom, corto, fuerza, lista} = EN, {IND, meta, minus} = EN.ind;
// la matriz y la regresión cortan los nombres (a 16, 18 y 20 letras en el celular, y a 26, 30 y 34 en la computadora): un nombre corto para los que
// cortados no se entienden o quedan iguales a otro. Se controla al cargar
const ROTULOS = {empleo_privado: "Registered private jobs", empleo_var: "Private jobs change", salario: "Average salary, private sector", salario_docente: "Teacher salary, primary",
  gasto_alumno: "Investment per student", sin_cobertura: "No health insurance or plan", peso_voto: "Congress seats per resident", pct_pob_solo_cobertura_publica: "Only public health system",
  pct_hog_nbi_2022: "Households, unmet basic needs", pct_25mas_secundario_completo_o_mas: "Finished secondary school", pct_hog_cloaca: "Households, sewer",
  empresas_neta: "Net change, companies", vejez: "Old-age dependency ratio", atn_hab: "ATN per resident", transf_no_aut_hab: "Non-automatic transfers",
  apoyo_gobierno: "Backed government in Congress", apoyo_presupuesto: "Backed budget in Congress", voto_oficialismo_2023: "Governing ticket vote", voto_milei_2023: "Milei runoff vote",
  extranjeros: "Foreign-born", otra_provincia: "Born in other provinces", empleo_publico: "Provincial admin. positions", gas_red: "Piped gas cooking",
  alquila: "Renter households", ocupados_construccion: "Construction workers", empleo_construccion: "Registered construction jobs", auh: "AUH child allowance",
  internet_fijo: "Internet connections", velocidad: "Internet speed", escolarizacion: "Enrolled in secondary school"};
Object.keys(ROTULOS).forEach(k => { if (!IND[k]) throw new Error(`datina, inglés: el rótulo corto de ${k} no es de ningún indicador de Cruces`); });
[16, 18, 20, 26, 30, 34].forEach(n => { const v = Object.entries(IND).map(([k, [, en]]) => (en.length > n && ROTULOS[k] || en).slice(0, n)), d = v.find((x, i) => v.indexOf(x) !== i);
  if (d) throw new Error(`datina, inglés: dos indicadores de Cruces quedan iguales cortados a ${n} letras: "${d}" (ROTULOS en scripts/en/partes/cruces.js)`); });
const rel = pos => pos ? "positive" : "negative";
EN.anotar("TXP:cruces", () => EN.textos("cruces", {
  meta,
  nom,
  corto,
  rotulo: (id, t, n) => (t.length > n && ROTULOS[id] || t).slice(0, n),
  region: r => ({CABA: "Buenos Aires City", Pampeana: "Pampas", NOA: "Northwest", NEA: "Northeast"})[r] || r,
  pMenor: "below 0.001",
  sinCero: t => t.replace("-0.0", "0.0"),
  sinSeries: "The yearly data could not be loaded.",
  serieDesde: a => ` (yearly since ${a})`,
  sugerencia: (a, b) => `${a} and ${minus(b)}`,
  volverASumar: n => `Add ${n} back`,
  fueraDe: ns => `Left out of the calculation: ${lista(ns)}.`,
  ultimo: "Latest figure",
  pausar: "Pause",
  reproducir: "Play",
  evolucion: a => `See the change since ${a}`,
  hastaCuatro: "With 24 cases, you can add up to four explanatory variables.",
  dispersion: (x, y) => `Scatter plot of ${minus(x)} and ${minus(y)} by province`,
  eje: m => `${m.nombre}: ${m.unidad}`,
  punto: (n, x, vx, y, vy, fuera) => `${n}. ${x}: ${vx}. ${y}: ${vy}. ${fuera ? "Left out of the calculation: select it to add it back" : "Select it to leave it out of the calculation"}`,
  recta: arriba => `${arriba ? "Above" : "Below"} the line`,
  tamano: "Size: population",
  pocas: "At least five jurisdictions with data are needed to calculate the relationship.",
  cifras: ["Jurisdictions", "Pearson's r", "R²", "Spearman's ρ", "P-value"],
  logaritmo: (x, y) => `Calculated on the logarithm of ${x && y ? "both axes" : x ? "the horizontal axis" : "the vertical axis"}`,
  relacion: (n, r, rTx, nula, x, y) => `Across ${n} jurisdictions, the relationship is ${fuerza(r)} and ` + (nula ? "shows no clear trend"
    : `${rel(r > 0)}: jurisdictions with higher values for “${x}” tend to have ${r > 0 ? "higher" : "lower"} values for “${y}”`) + ` (r = ${rTx}). `,
  azar: (claro, pTx) => claro ? `A relationship like this is unlikely to appear by chance alone (p-value ${pTx}). `
    : `With so few cases, a relationship of this size can appear by chance (p-value ${pTx}), so this result is not enough to say that a relationship exists. `,
  rangos: rhoTx => `Spearman's rank correlation is ${rhoTx}: the difference suggests that the result is affected by a few extreme cases or a nonlinear pattern. `,
  mueve: (n, r2, r2Tx, cambia) => `${n} is the jurisdiction that moves the line the most: without it, r would be ${r2Tx}${cambia ? ` and the relationship would become ${fuerza(r2)}` : ""}. `,
  periodos: (x, y) => `The data cover different periods. ${x.nombre}: ${x.periodo}. ${y.nombre}: ${y.periodo}. `,
  delAnio: a => ` The chart shows ${a}: the values are for that year and may differ from the latest figure, which for some indicators is an average of several years.`,
  masArriba: "Furthest above the line",
  masAbajo: "Furthest below the line",
  jurisdiccion: "Jurisdiction",
  regionCol: "Region",
  fueraCelda: " (left out of the calculation)",
  sinDato: "n/a",
  // (cada ficha dice el nombre del INDEC la primera vez que lo nombra)
  fuentes: (x, y) => [x, y].map(m => `${m.nombre}: ${m.unidad}, ${m.periodo}. Source: ${m.fuente}.`).join(" ").replace("INDEC", "INDEC (National Institute of Statistics and Censuses)"),
  matriz: "Correlation matrix of the provincial indicators. Use the arrow keys to move from one cell to another and Enter to see the scatter plot of that pair",
  celda: (a, b, rTx) => `${a} and ${minus(b)}: r ${rTx}`,
  celdaTip: (a, b, rTx, n, pTx) => `<b>${a}</b> and <b>${minus(b)}</b><br>r = ${rTx}, ${n} jurisdictions<br>p-value ${pTx}<br>Click or tap to see the scatter plot`,
  matrizNota: (n, sig, total, porAzar) => `Each cell is the Pearson correlation between two indicators across the ${n} jurisdictions included. It runs from −1, in red (when one goes up, the other goes down), to 1, in blue (when they go up together). ` +
    `Pairs with a p-value below 0.05 are in bold: ${sig} of ${total}. With so many pairs, about ${porAzar} can look significant by chance alone, so check each one in the scatter plot before drawing conclusions. Click or tap a cell to see its scatter plot.`,
  elegiUna: "Choose at least one explanatory variable.",
  sinModelo: "The model cannot be estimated with these variables: there are too few cases, or two variables measure nearly the same thing.",
  multiCols: ["Variable", "Standardized coefficient", "95% interval", "P-value", "VIF"],
  intervalo: (lo, hi) => `${lo} to ${hi}`,
  modelo: (n, k, r2, y, r2a, pTx) => `Across ${n} jurisdictions, the model with the ${k === 1 ? "variable" : `${k} variables`} you chose reproduces ${r2}% of the differences between provinces in “${y}” (adjusted R² ${r2a}, model p-value ${pTx}). `,
  claras: (sig, k) => {
    const una = sig.length === 1;
    if (!sig.length) return k > 1 ? "Once the others are taken into account, no variable on its own shows a relationship that can be told apart from chance. "
      : "The variable you chose does not show a relationship that can be told apart from chance. ";
    return `${k > 1 ? "With the other variables held constant, t" : "T"}he relationship${una ? "" : "s"} with ${lista(sig.map(([n, pos]) => `“${n}” (${rel(pos)})`))} ` +
      `${una ? (k > 1 ? "is still clear: a relationship like it is" : "is clear: a relationship like it is") : "are still clear: relationships like them are"} unlikely to appear by chance alone. `;
  },
  vif: "Some explanatory variables overlap a great deal (VIF above 5): their separate coefficients are not reliable. ",
  muchas: "With so few cases, more than three explanatory variables make the estimate unstable. ",
}));
})();
