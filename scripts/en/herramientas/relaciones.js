// Explorador de relaciones en inglés: los textos de scripts/relaciones.js, con las mismas claves. Los nombres de los archivos, los organismos y las fichas
// llegan ya en inglés en sitio/en/datos/relaciones.json (scripts/ingles_relaciones.py)
(() => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const TYPE = {fuente: "Organization", conjunto: "File", indicador: "Chart"};
  DATINA_HERR.en("relaciones", {
    orden: "en",
    tipo: TYPE,
    fecha: (d, m, y) => `${MONTHS[m - 1]} ${d}, ${y}`,
    incompleto: "Some of the explorer's data arrived incomplete, and not everything could be drawn. The Table view may still work.",
    sinDatos: "The explorer's data could not be loaded. Try reloading the page.",
    cuenta: (o, f, c) => `${plural(o, "organization", "organizations")}, ${plural(f, "file", "files")} and ${plural(c, "chart", "charts")}`,
    resultados: (k, q, count) => k ? `${plural(k, "result", "results")} for “${q}” among ${count}` : `No results for “${q}”`,
    vacioFiltros: "There is nothing to show with these filters. Try another topic or organization.",
    vacioBusqueda: q => `No organization, file or chart matches “${q}.” Try another word or clear the filters.`,
    elegido: (n, type, links) => `${TYPE[type]} selected: ${n}${/[.?!]$/.test(n) ? "" : "."} ${plural(links, "relationship", "relationships")}. The details come next: press Tab.`,
    sinElegir: "Nothing selected.",
    foco: (type, n, i, of) => `${TYPE[type]}: ${n}${/[.?!]$/.test(n) ? "" : "."} ${i} of ${of}.`,
    unTipo: "At least one type has to stay in view.",
    linea: (file, n) => `${file}, line ${n}`,
    saltar: "Skip the table", irAlDetalle: n => `Go to the details of ${n}`,
    detalle: "Details", elegi: "Select a point or a row",
    elegiAyuda: "This is where you see what each organization, file or chart draws on and what it feeds, with the evidence for each relationship.",
    sigla: "Acronym or short name", depende: "Parent body", sitio: "Website",
    publica: k => `Publishes ${k === 1 ? "one file" : k + " files"} that Datina uses`,
    usanSusDatos: k => `Charts that use its data (${k})`,
    loPublica: "Published by", archivo: "File", direccion: "Download address",
    direccionCambia: "The address changes with each edition: the program builds it or looks it up on the organization's website.",
    comoLlega: "How it gets here", ultimaDescarga: "Last download", bajoBien: ", successful", bajoMal: ", failed: the site is using the previous file",
    dondeLoBaja: "Where the site downloads or builds it", alimenta: k => `Feeds ${k === 1 ? "one chart" : k + " charts"}`,
    seccion: "Section", fuente: "Source, as shown with the chart", frecuencia: "Frequency", unidad: "Unit", periodo: "Period covered by the table",
    cobertura: "Coverage", nota: "Note on the chart",
    deDondeSalen: "Where its data comes from", seCalcula: "Calculated from", seUsa: "Used to calculate",
    abrir: "Open the chart", descargar: a => `Download ${a}`,
    ultimaFila: "Show the last row", filasQueQuedan: k => `Show the remaining ${k} rows`, masFilas: (k, rest) => `Show ${k} more rows (${rest} left)`,
    ninguna: "none", colTipo: "Type", colNombre: "Name", colTema: "Topic", colViene: "Comes from", colLleva: "Leads to",
    calculadaDeElla: " (this chart is calculated from it)", calculadaDeEsta: " (calculated from this chart)",
  });
})();
