// La edición en inglés (docs/roadmap/INGLES.md, etapa 1, 28 de noviembre de 2026): lo común a todas las páginas en inglés. 03 lo publica en
// sitio/en/nucleo.js, achicado como datina.js, y lo pide cada página de sitio/en/ antes de las partes en inglés y de datina.js. No declara
// nombres sueltos, que chocarían con los de datina.js (todo es un script común): va todo en window.EN. Las funciones usan lo de datina.js
// (n1, n0) recién cuando se llaman, después de que datina.js lo definió.
// Cada página anota lo suyo en window.DATINA_EN con EN.anotar(momento, función): "TX" y "CLAVE" devuelven las entradas que reemplazan, y el
// nombre de una parte corre después de esa parte (enIngles en datina.js).
(() => {
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORD = {primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4};
const ORD_EN = ["", "first", "second", "third", "fourth"];
const MES = `(${MES_ES.join("|")})`, NORD = "(primer|primero|segundo|tercer|tercero|cuarto)";
const trimestre = (n, a, corto) => corto ? `Q${n} ${a}` : `the ${ORD_EN[n]} quarter of ${a}`;
// Un período del resumen, escrito en castellano por 02 ("mayo de 2026", "segundo trimestre de 2026"), en inglés. Las mismas reglas que
// periodo() en scripts/ingles.py, que escribe los de los textos fijos: los dos tienen que dar lo mismo. Con corto, la forma de los rótulos y las
// descripciones largas ("Q2 2026"). Un período que no se entiende es un error: la página en inglés no se arma con castellano adentro
const per = (s, corto = false) => {
  s = String(s).trim();
  let m;
  if (/^\d{4}(\/\d{2})?$/.test(s)) return s;
  if ((m = s.match(new RegExp(`^(\\d{1,2}) de ${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[2])]} ${+m[1]}, ${m[3]}`;
  if ((m = s.match(new RegExp(`^${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[1])]} ${m[2]}`;
  if ((m = s.match(new RegExp(`^${MES} a ${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[1])]} through ${MES_EN[MES_ES.indexOf(m[2])]} ${m[3]}`;
  if ((m = s.match(new RegExp(`^${MES}$`)))) return MES_EN[MES_ES.indexOf(m[1])];
  if ((m = s.match(new RegExp(`^${NORD} trimestre de (\\d{4})$`)))) return trimestre(ORD[m[1]], m[2], corto);
  if ((m = s.match(/^([1-4])\.[º°] trimestre de (\d{4})$/))) return trimestre(+m[1], m[2], corto);
  if ((m = s.match(/^(primer|segundo) semestre de (\d{4})$/))) return corto ? `${m[1] === "primer" ? "January through June" : "July through December"} ${m[2]}` : `the ${m[1] === "primer" ? "first" : "second"} half of ${m[2]}`;
  if ((m = s.match(new RegExp(`^los cuatro trimestres hasta el ${NORD} de (\\d{4})$`)))) {
    const n = ORD[m[1]], a = +m[2];
    return corto ? `${trimestre(n === 4 ? 1 : n + 1, n === 4 ? a : a - 1, true)} through ${trimestre(n, a, true)}` : `the four quarters through Q${n} ${a}`;
  }
  if ((m = s.match(new RegExp(`^del ${NORD} trimestre de (\\d{4}) al ${NORD} trimestre de (\\d{4})$`))))
    return `${trimestre(ORD[m[1]], m[2], corto)} through ${trimestre(ORD[m[3]], m[4], corto)}`;
  throw new Error(`datina, inglés: el período "${s}" no se entiende (EN.per en scripts/en/nucleo.js)`);
};
// Los nombres (docs/roadmap/INGLES.md, regla 6): las provincias quedan como son. CABA es Buenos Aires City, y la provincia, Buenos Aires
// Province en las listas de las 24, que llevan también a CABA
const NOM = {"CABA": "Buenos Aires City", "Ciudad de Buenos Aires": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province",
  "Partidos del Gran Buenos Aires": "Greater Buenos Aires suburbs"};
const nom = s => NOM[s] || String(s).replace(/^Gran /, "Greater ");
window.EN = {
  per,
  nom,
  // las filas de una tabla con los nombres en inglés, para los gráficos (los códigos no cambian)
  conNombres: filas => filas.map(d => d.territorio == null ? d : {...d, territorio: nom(d.territorio)}),
  // "subió 2,2%" en inglés: "rose 2.2%", "fell 2.2%" o "was unchanged" (lo que se ve con un decimal)
  cambio: v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${n1(Math.abs(v))}%`,
  // "en 3 de las 24 jurisdicciones"
  de24: n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`,
  anotar: (momento, f) => { const D = window.DATINA_EN = window.DATINA_EN || {}; (D[momento] = D[momento] || []).push(f); },
};
})();
