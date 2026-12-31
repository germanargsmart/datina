// El libro de la Constitución en inglés (31 de diciembre de 2026, docs/roadmap/CONSTITUCION.md): los rótulos que escribe scripts/partes/constitucion.js.
// Lo que dice cada versión está en scripts/en/textos.json, como los demás textos fijos de la página. El texto legal queda en castellano, que es el
// oficial, marcado con lang="es", y la página lo dice
(() => {
EN.anotar("TXP:constitucion", () => EN.textos("constitucion", {
  libro: "Book. The arrow keys turn the pages",
  versiones: "Versions of the Constitution", anterior: "Previous", siguiente: "Next", ir: "Go to a page", hojaAnterior: "Previous page", hojaSiguiente: "Next page",
  titulo: "National Constitution", bajada: "The cover and original document of each version, from 1853 to 1994, and what changed in each one.",
  indice: "Contents", siete: "Seven versions", establecio: "What it established", cambio: "What changed", sumo: "The article added",
  leer: "Read the full text", volver: "Back to the originals", irA: "Go to", preambulo: "Preamble", portada: "Cover and preamble",
  grande: "View larger", cerrar: "Close", documento: "Original document",
  altTapa: y => `Historical cover of the Constitution, ${y} version`,
  altDoc: y => `First page of the original ${y} document`,
  cuenta: (a, b, total, arts, uno) => (a === b ? `Page ${a}` : `Pages ${a} and ${b}`) + ` of ${total}` +
    (arts.length ? (uno ? "\n" : ", ") + (arts.length > 1 ? `articles ${arts[0]} to ${arts.at(-1)}` : `article ${arts[0]}`) : ""),
  tituloTexto: "What does the Constitution say?",
  subTexto: "Full text of each version, article by article, from 1853 to 1994",
  aviso: "The text is in Spanish, the language of the official version.",
  falla: "The text could not be loaded. Try again later.",
}));
})();
