// La página Artículos en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): lo que escribe datina.js en ella, la cuenta de los filtros (ARTICULOS_TX) y
// "Datos breves" (BREVES_TX). Las respuestas de los artículos no están acá: las escribe scripts/ingles.py desde las castellanas ya armadas. La pregunta y la
// descripción de cada ficha (__BREVES__) las pone ingles.py desde textos.json, y sus interpretaciones están en breves.js.
(() => {
const BREVES = "__BREVES__";
EN.anotar("LEAD", () => ({"migracion-historia": EN.breves.migracionHistoria}));
EN.anotar("TX", () => ({nacimientos: EN.breves.nacimientos(), receptivo: EN.breves.receptivo(), patentes: EN.breves.patentes(), carne: EN.breves.carne(),
  visitas: EN.breves.visitas()}));
EN.anotar("TXP:articulos", () => EN.textos("articulos", {
  cuenta: (n, tema) => `${n} ${n === 1 ? "article" : "articles"}${tema ? ` in ${tema}` : ""}.`,
}));
EN.anotar("TXP:breves", () => EN.textos("breves", {
  ficha: f => { if (!BREVES[f[0]]) throw new Error(`datina, inglés: falta la pregunta de ${f[0]} (Datos breves)`); return BREVES[f[0]]; },
  argentina: "Argentina", ocde: "OECD", turistas: "Tourists", autos: "Cars", motos: "Motorcycles", carne: "Beef", carneCorta: "Beef", pollo: "Chicken", cerdo: "Pork",
  otroPais: "Born in another country", otroPaisCorto: "Other country", limitrofes: "Born in neighboring countries", limitrofesCorto: "Neighboring",
  total: "Total", residentes: "Residents", noResidentes: "Nonresidents",
  millones: v => n2(v / 1e6) + "M", millonesEje: v => n1(v / 1e6) + "M", miles: v => n0(v / 1e3) + "K",
  ver: "See the full chart", falla: "The chart could not be drawn.",
}));
})();
