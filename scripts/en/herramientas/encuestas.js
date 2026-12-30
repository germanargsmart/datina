// Lo común de Salud democrática y Mapa de creencias en inglés: los textos de scripts/encuestas.js, con las mismas claves
DATINA_HERR.en("encuestas", {
  idioma: "en-US",
  puntos: r => `${r} percentage ${r === 1 ? "point" : "points"}`,
  puntosCelda: r => `${r} ${r === 1 ? "point" : "points"}`,
  lista: a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1],
  periodo: p => p.replace("-", " through "),
  encuestas: (n, nombres) => `${n === 1 ? "One survey" : `${n} surveys`}, by year: ${nombres}`,
  punto: (nombre, a, v, m, nota) => `${nombre}, ${a}: ${v}${m ? `, with a margin of error of ${m}` : ""}.${nota ? " " + nota + "." : ""}`,
  margen: m => m ? `, margin of error: ${m}` : ", no margin of error",
  preguntas: "What each survey asks",
  traduccion: "Datina summarizes each question. The answers use the wording of each organization's English questionnaire where we could check it. The rest is our translation.",
  aclaraciones: "Notes",
  flechas: "Values by year: use the arrow keys",
  mapa: zonas => `Map of the four areas: ${zonas}`,
  ampliado: "AMBA, enlarged",
  frente: (dif, dentro, casos) => `${dif} compared with the country${dentro ? ", within the margin of error" : ""}. ${casos} respondents`,
  notaZonas: (pais, disenio) => `Argentina in those years: ${pais}. Light blue: above the country. Gray: below. Striped: the difference is smaller than the margin of error (${disenio ? "which accounts for the sample design" : "of a simple random sample, a lower bound: the real one is larger"}). ` +
    "AMBA (Buenos Aires metropolitan area): Buenos Aires City and the 24 Greater Buenos Aires suburbs (partidos). North: Northwest and Northeast. South: Cuyo (Mendoza, San Juan and San Luis) and Patagonia.",
  regiones: "The six regions by period",
  region: "Region",
  sinDato: "n/a",
  solo: (anios, pais) => `${anios} only (country: ${pais})`,
});
