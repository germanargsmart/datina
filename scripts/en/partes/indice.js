// Ordenar las 24 en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de L en scripts/partes/indice.js, con las mismas claves. Los
// nombres de los indicadores llegan en castellano de Cruces (R.cruces) y salen de "valores" de textos.json.
(() => {
const {nom, val, corto} = EN;
const ANGOSTO = {"CABA": "BA City", "Buenos Aires": "BA Prov.", "Santiago del Estero": "Sgo. del Estero"};
EN.anotar("TXP:indice", () => EN.textos("indice", {
  dim: {salud: "Health", educacion: "Education", trabajo: "Jobs and salaries", vivienda: "Housing and services", conectividad: "Connectivity", seguridad: "Public safety", ambiente: "Environment"},
  ind: (k, nombre) => val(nombre),
  nom,
  // el puesto va adelante ("24. Buenos Aires Province") y no entra al lado de las barras: nombres cortos, y en el celular más cortos todavía, los
  // mismos del mapa de provincias
  etiqueta: (n, angosto) => angosto && ANGOSTO[n] || corto(nom(n)),
  peso: dim => `Weight of ${dim}`,
  iguales: "Equal weights",
  nota: (desde, hasta) => `Each indicator is converted to a scale from 0 to 10: 0 is the worst figure among the 24 jurisdictions and 10 is the best. Internet speed is first put on a ` +
    `logarithmic scale, so that one extreme figure does not push all the others to the bottom of the scale. Each dimension is the average of its indicators, and the index is the average of the dimensions, ` +
    `weighted as you choose. If a jurisdiction is missing an indicator, its dimension is calculated with the others. The indicators are from different years, between ${desde} and ${hasta}. ` +
    `This is not an official index: it shows how the ranking changes with what each person values. The weights you choose are saved in the link so you can share it.`,
  cero: "All the weights are at zero. Raise at least one.",
  extremos: (a, va, b, vb) => `With these weights, ${a} ranks first, with ${va} points out of 10, and ${b} ranks last, with ${vb}.`,
  elegida: (n, puesto, total) => ` ${n} ranks No. ${puesto} of ${total}.`,
  cambio: (n, puestos) => ` Compared with equal weights, ${n} moves the most, ${puestos > 0 ? "up" : "down"} ${Math.abs(puestos)} ${Math.abs(puestos) === 1 ? "place" : "places"}.`,
}));
})();
