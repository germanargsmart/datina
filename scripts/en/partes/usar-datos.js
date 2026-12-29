// Usar los datos en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de USAR_TX en scripts/datina.js, con las mismas claves. La
// página no tiene una parte castellana propia: pide este archivo por "partes_en" de textos.json. Los informes del calendario del INDEC llegan en castellano
// (calendario_indec.csv): su nombre está acá y su período lo pasa EN.per. Uno nuevo es un error al cargar la página, que frena el armado. Las preguntas de
// las fichas (__PREGUNTAS__) las pone scripts/ingles.py desde textos.json.
(() => {
const {per, mes} = EN, PREGUNTAS = "__PREGUNTAS__";
const INFORMES = {
  "Bases de microdatos de la Encuesta Permanente de Hogares": "Permanent Household Survey (EPH), microdata",
  "Encuesta de supermercados": "Supermarket Survey",
  "Estadísticas de turismo internacional": "International tourism statistics",
  "Estimador mensual de actividad económica (EMAE)": "Monthly Economic Activity Estimator (EMAE)",
  "Indicadores de coyuntura de la actividad de la construcción": "Short-term construction indicators",
  "Intercambio comercial argentino (ICA). Bienes": "Argentine merchandise trade (ICA)",
  "Valorización mensual de la canasta básica alimentaria (CBA) y de la canasta básica total (CBT)": "Monthly cost of the basic food basket (CBA) and the total basic basket (CBT)",
  "Índice de precios al consumidor (IPC). Cobertura nacional": "Consumer price index (IPC), nationwide",
  "Índice de salarios": "Wage index",
  "Índice del costo de la construcción (ICC)": "Construction Cost Index (ICC)",
};
const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// "Encuesta de supermercados. Octubre de 2026", y el que junta el mes, el trimestre y el año ("Diciembre, cuarto trimestre y año 2026")
const informe = t => {
  const i = t.lastIndexOf(". "), n = INFORMES[t.slice(0, i)], p = t.slice(i + 2).toLowerCase();
  if (!n) throw new Error(`datina, inglés: el informe "${t}" del calendario del INDEC no tiene inglés (scripts/en/partes/usar-datos.js)`);
  const m = p.match(/^(\w+), (\w+ trimestre) y año (\d{4})$/);
  return `${n}. ${m ? `${per(m[1])}, ${per(`${m[2]} de ${m[3]}`).replace(/^the | of \d{4}$/g, "")} and full year ${m[3]}` : /trimestre/.test(p) ? per(p).replace(/^the (.)/, (_, x) => x.toUpperCase()) : per(p, true)}`;
};
const fecha = (a, m, d) => `${mes(m)} ${d}, ${a}`;
EN.anotar("TXP:usar-datos", () => {
  // todo el calendario al cargar, también las fechas que ya pasaron
  (T.calendario_indec || []).forEach(c => { informe(c.informe); if (!PREGUNTAS[c.ficha]) throw new Error(`datina, inglés: falta la pregunta de ${c.ficha} (calendario del INDEC)`); });
  return EN.textos("usar-datos", {
    cita: (hoy, sitio) => EN.f.cita(PREGUNTAS["f-salarios"], "Source: Observatory of Employment and Business Dynamics (OEDE), Secretariat of Labor, Ministry of Human Capital", `${sitio}/en/trabajo#f-salarios`, hoy),
    fecha: (a, m, d, otroAnio) => `${DIAS[new Date(a, m - 1, d).getDay()]}, ${mes(m)} ${d}${otroAnio ? `, ${a}` : ""}`,
    informe,
    pregunta: id => PREGUNTAS[id],
    vacio: hasta => `Datina's list runs through ${fecha(...hasta.split("-").map(Number))}. Later dates are on INDEC's release calendar.`,
    verTodas: n => `Show all ${n} dates`,
  });
});
})();
