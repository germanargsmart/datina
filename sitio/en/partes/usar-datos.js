(() => {
const {per, mes} = EN, PREGUNTAS = {"f-balanza": "How much does Argentina export and import in goods, and what is the balance?", "f-canastas": "How much does a household need each month to stay above the poverty line?", "f-costo": "How much has the cost of building risen compared with prices?", "f-emae": "How much is economic activity growing or shrinking?", "f-eti": "Which provinces do tourists from abroad visit?", "f-inflacion": "How fast are prices rising in each region?", "f-ingresos-aglomerados": "How much income per person do households have in each city?", "f-permisos": "How many square meters are approved for construction?", "f-salario-real": "How much has the purchasing power of registered wages changed?", "f-salarios": "Where do registered private-sector jobs pay the most?", "f-supermercados": "How much have supermarket sales changed in each province?"};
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
const informe = t => {
const i = t.lastIndexOf(". "), n = INFORMES[t.slice(0, i)], p = t.slice(i + 2).toLowerCase();
if (!n) throw new Error(`datina, inglés: el informe "${t}" del calendario del INDEC no tiene inglés (scripts/en/partes/usar-datos.js)`);
const m = p.match(/^(\w+), (\w+ trimestre) y año (\d{4})$/);
return `${n}. ${m ? `${per(m[1])}, ${per(`${m[2]} de ${m[3]}`).replace(/^the | of \d{4}$/g, "")} and full year ${m[3]}` : /trimestre/.test(p) ? per(p).replace(/^the (.)/, (_, x) => x.toUpperCase()) : per(p, true)}`;
};
const fecha = (a, m, d) => `${mes(m)} ${d}, ${a}`;
EN.anotar("TXP:usar-datos", () => {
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
