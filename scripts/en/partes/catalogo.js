// El Catálogo de datos en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos que escribe scripts/partes/catalogo.js (CATALOGO_TX). La lista de
// tablas y sus filtros los pasa al inglés scripts/ingles.py (_catalogo_en). Los archivos, los nombres de las columnas y lo que dicen adentro quedan en
// castellano (decisión del autor): la vista previa va marcada con su idioma.
EN.anotar("TXP:catalogo", () => EN.textos("catalogo", {
  mas: (resto, paso) => resto === 1 ? "Show the last table" : resto <= paso ? `Show the ${resto} remaining tables` : `Show ${paso} more tables (${resto} left)`,
  cuenta: (n, total, filtrado) => filtrado ? `<b>${n}</b> of ${total} tables` : `<b>${n}</b> ${n === 1 ? "table" : "tables"}`,
  cargando: "Loading the first rows…",
  primeras: (n, total, nombre) => `First ${n} of ${n0(total)} rows in ${nombre}`,
  previa: nombre => `Preview of ${nombre}`,
  falla: "The preview could not be loaded. Close it and open it again to retry.",
}));
