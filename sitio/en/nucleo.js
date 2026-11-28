(() => {
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORD = {primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4};
const ORD_EN = ["", "first", "second", "third", "fourth"];
const MES = `(${MES_ES.join("|")})`, NORD = "(primer|primero|segundo|tercer|tercero|cuarto)";
const trimestre = (n, a, corto) => corto ? `Q${n} ${a}` : `the ${ORD_EN[n]} quarter of ${a}`;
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
const NOM = {"CABA": "Buenos Aires City", "Ciudad de Buenos Aires": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province",
"Partidos del Gran Buenos Aires": "Greater Buenos Aires suburbs"};
const nom = s => NOM[s] || String(s).replace(/^Gran /, "Greater ");
window.EN = {
per,
nom,
conNombres: filas => filas.map(d => d.territorio == null ? d : {...d, territorio: nom(d.territorio)}),
cambio: v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${n1(Math.abs(v))}%`,
de24: n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`,
anotar: (momento, f) => { const D = window.DATINA_EN = window.DATINA_EN || {}; (D[momento] = D[momento] || []).push(f); },
};
})();
