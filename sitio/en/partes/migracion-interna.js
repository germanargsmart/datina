window.DATINA_HERR = (() => {
const DATOS = {"Buenos Aires": "Buenos Aires Province", "CABA": "Buenos Aires City", "Catamarca": "Catamarca", "Chaco": "Chaco", "Chascomús y Lezama": "Chascomús and Lezama", "Chubut": "Chubut", "Corrientes": "Corrientes", "Córdoba": "Córdoba", "Entre Ríos": "Entre Ríos", "Formosa": "Formosa", "Jujuy": "Jujuy", "La Pampa": "La Pampa", "La Rioja": "La Rioja", "Mendoza": "Mendoza", "Misiones": "Misiones", "Neuquén": "Neuquén", "Río Grande y Tolhuin": "Río Grande and Tolhuin", "Río Negro": "Río Negro", "Salta": "Salta", "San Juan": "San Juan", "San Luis": "San Luis", "Santa Cruz": "Santa Cruz", "Santa Fe": "Santa Fe", "Santiago del Estero": "Santiago del Estero", "Tierra del Fuego": "Tierra del Fuego", "Tucumán": "Tucumán"}, TEXTOS = {}, avisados = new Set();
const tipo = v => Array.isArray(v) ? "list" : v instanceof RegExp ? "regexp" : typeof v;
function comparar(es, en, ruta, malos) {
const t = tipo(es);
if (tipo(en) !== t) { malos.push(`${ruta}: ${en === undefined ? "sin inglés" : `es ${tipo(en)} y no ${t}`}`); return; }
if (t === "function" && en.length > es.length) malos.push(`${ruta}: pide ${en.length} datos y le llegan ${es.length}`);
if (t === "list" && en.length !== es.length) malos.push(`${ruta}: tiene ${en.length} y no ${es.length}`);
if (t !== "list" && t !== "object") return;
Object.keys(es).forEach(k => comparar(es[k], en[k], `${ruta}.${k}`, malos));
Object.keys(en).filter(k => !(k in es)).forEach(k => malos.push(`${ruta}.${k}: el castellano no la tiene`));
}
function dato(s) {
if (typeof s !== "string" || !/\p{L}/u.test(s)) return s;
if (Object.hasOwn(DATOS, s)) return DATOS[s];
if (!avisados.has(s)) { avisados.add(s); console.error(`Sin inglés en "datos" de textos.json: ${s}`); }
return s;
}
return {
en(programa, textos) { TEXTOS[programa] = textos; },
usar(programa, es) {
const malos = [];
comparar(es, TEXTOS[programa], programa, malos);
if (malos.length) { console.error(`El inglés de la herramienta no coincide: ${malos.join(", ")}`); return null; }
return {TX: TEXTOS[programa], dato, RAIZ: "../"};
},
};
})();
(() => {
const PALABRA = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TIPO = {comunas: "comunas", partidos: "partidos", departamentos: "departments"};
DATINA_HERR.en("mudanzas", {
idioma: "en-US",
lista: a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1],
ayudaDia: "starts light and ends dark",
ayudaNoche: "starts dim and ends bright",
cargados: "Data loaded.",
corto: (c, n) => ({"02": "BA City", "06": "BA Province", "86": "Sgo. del Estero", "94": "T. del Fuego"})[c] || n,
millones: v => `${v} million`,
motivo: {uso_temporal: "Vacation or weekend use", alquiler_venta: "For rent or for sale", en_construccion: "Under construction",
residentes_ausentes: "Residents away", oficina_comercio: "Used as an office, clinic or store", otra_situacion: "Other reason"},
mapa: "Map of Argentina. The lists and tables contain the same data",
tocaLinea: "Select the line for details",
cInmigrantes: "In-migrants from other provinces:",
cEmigrantes: "Out-migrants to other provinces:",
cSaldo: "Net migration:",
cDudoso: " (sign uncertain)",
cPersonas: v => `${v} people`,
par: (a, b) => `${a} and ${b}`,
deA: (a, b) => `From ${a} to ${b}`,
netoIgual: "The same number of people moved in each direction",
neto: (a, n, b) => `More people moved from ${b} to ${a} than the other way around: the difference is ${n}`,
saldoPara: (v, a) => `${v} for ${a}`,
cCambio: (v, antes, u, juntos) => `${v} between ${antes} and ${u}${juntos ? ` (${juntos} combined)` : ""}`,
cHabitantes: (n, u) => `${n} residents in ${u}`,
cViviendas: (v, motivo) => `${v} of homes ${motivo ? `unoccupied: ${motivo.toLowerCase()}` : "unoccupied"}`,
de: (n, total) => `${n} of ${total}`,
tramos: b => [`Fell ${-b[0]}% or more`, `Fell less than ${-b[0]}%`, `Grew less than ${b[2]}%`, `Grew ${b[2]}% to ${b[3]}%`, `Grew ${b[3]}% to ${b[4]}%`, `Grew ${b[4]}% or more`],
leyMenos: v => `less than ${v}%`,
leyMas: v => `${v}% or more`,
leyEntre: (a, b) => `${a} to ${b}%`,
leySinDato: "No data",
leyPositivo: "Positive net migration",
leyNegativo: "Negative net migration",
leyDudoso: "Sign uncertain",
leyInmigracion: "In-migration",
leyEmigracion: "Out-migration",
leyNeto: "Net flow between two jurisdictions",
leyBruto: "Migration flow",
kMigrantes: (a, u) => `Migrants between provinces, ${a} to ${u}`,
kMigrantesSub: p => `people who moved from one province to another: ${p} of the population 5 and older`,
kSinDecir: "Did not say which province they came from",
kSinDecirSub: n => `${n} people: net migration is calculated without them`,
kMayor: "Highest net migration",
kMayorSub: (s, llegan, van) => `${s}: ${llegan} people arrived and ${van} left`,
kFlujo: "Largest migration flow",
dePar: "from",
aPar: "to",
kFlujoSub: (v, vuelta) => `${v} people. In the opposite direction, ${vuelta}`,
kPoblacion: u => `Population in ${u}`,
kPoblacionSub: (v, antes) => `${v} since ${antes}`,
kBajaron: antes => `Departments with fewer residents than in ${antes}`,
kBajaronSub: p => `The count includes partidos and comunas. All together, these places are home to ${p} of the population`,
kMasQue: "Grew more than the country",
kMasQueSub: p => `They are home to ${p} of the population`,
kCrecio: "Grew the most",
kCrecioSub: v => `${v}, among those with 10,000 residents or more`,
kViviendas: u => `Unoccupied homes in ${u}`,
kViviendasSub: p => `${p} of private homes`,
kMotivo: "Most common reason",
kMotivoSub: p => `${p} of unoccupied homes`,
kParte: motivo => motivo ? motivo + ": largest share" : "Largest share",
kParteSub: v => `${v}, among those with 10,000 homes or more`,
kCuarto: "A quarter or more unoccupied",
kCuartoSub: "departments, partidos and comunas",
lado: {saldo: "Net migration by jurisdiction", llegan: "In-migrants by jurisdiction of destination", van: "Out-migrants by jurisdiction of origin"},
ladoCada: ", per 1,000 residents",
ladoDep: a => `Departments of ${a}`,
ladoComunas: "Comunas of Buenos Aires City",
ladoPartidos: "Partidos of Buenos Aires Province",
ladoCrecieron: "Grew the most, 10,000 residents or more",
ladoTienen: "Largest shares, 10,000 homes or more",
ladoBajaron: "Lower population, 10,000 residents or more",
fPar: (a, u) => `Migration between the two jurisdictions, ${a} to ${u}`,
fIntercambio: "Net flow",
fTotal: "Total, both directions",
fPartes: "What share of each flow this is",
fEmigrantes: (a, b) => `Of the out-migrants from ${a}, share who moved to ${b}`,
fInmigrantes: (a, b) => `Of the in-migrants to ${a}, share who came from ${b}`,
fParNota: "The percentages of in-migrants count only people who said which province they came from.",
fDudoso: "Net migration, sign uncertain",
fPositivo: "Positive net migration",
fNegativo: "Negative net migration",
fLlegan: "In-migrants",
fVan: "Out-migrants",
fSaldo: "Net migration",
fTasa: "Net rate per 1,000 residents",
fOrigenes: "Main origins of in-migrants",
fDestinos: "Main destinations of out-migrants",
fNota: (sin, ext, a) => `Another ${sin} in-migrants did not state their jurisdiction of origin, and ${ext} people were living abroad in ${a}. The rate is per 1,000 residents 5 and older.`,
fPoblacion: a => `Population in ${a}`,
fNoExistia: "No separate figure",
fCambio: "Change",
fSin: "Unoccupied homes",
fOtra: a => `Arrived from another province since ${a}`,
fExt: a => `Arrived from another country since ${a}`,
fJuntos: a => `The change is for ${a} combined: the figures of the earlier census do not separate them.`,
fPorQue: "Why no one was there",
fCuantos: (n, tipo) => `${n} ${TIPO[tipo]}`,
fBajaron: "With lower population",
fSon: "Number unoccupied",
frasePais: x => [`Between ${x.a} and ${x.u}, ${x.total} people moved from one province to another. The figure covers people 5 and older, because the census asks where each person lived five years earlier. Of those who moved, ${x.sin} did not say which province they had lived in.`,
`A province's net migration is the number of people who arrived (in-migrants) minus the number who left (out-migrants). ${x.g1} had the highest: ${x.g1v} more people arrived than left. Next were ${x.gs}. ${x.q1} had the lowest: ${x.q1v} more people left than arrived. Next were ${x.qs}.`,
`In ${PALABRA[x.nDuda] || x.nDuda} jurisdictions, the data cannot show whether net migration is positive or negative: ${x.duda}. The sign changes depending on where the people who did not name their province came from.`,
`The largest flow was from ${x.o1} to ${x.d1}: ${x.v1} people. In the opposite direction, ${x.vuelta} people moved${x.inverso ? ", the second-largest flow in the country." : `. The second-largest flow was from ${x.o2} to ${x.d2}: ${x.v2} people.`}`],
nombreCifra: (n, v) => `${n} (${v})`,
frasePar: x => [`Between ${x.a} and ${x.u}, ${x.ida} people moved from ${x.A} to ${x.B} and ${x.vuelta} moved in the opposite direction. ${x.neto}.`,
`Of the in-migrants to ${x.G} who said where they came from, ${x.pG} came from ${x.P}. Of the out-migrants from ${x.P}, ${x.pP} moved to ${x.G}.`],
fraseProv: x => { const signo = x.positivo ? "positive" : "negative"; return [`Between ${x.a} and ${x.u}, ${x.llegan} people moved to ${x.n} from other provinces (in-migrants) and ${x.van} left (out-migrants). ${x.dudoso ? "Without assigning an origin to those who did not state it, net migration" : "Net migration"} is ${signo}: ${x.positivo
? `${x.dif} more people arrived than left` : `${x.dif} more people left than arrived`}. That is a net rate of ${x.tasa} per 1,000 residents 5 and older.`,
`The most common origins of the people who arrived were ${x.origenes}. The most common destinations of those who left were ${x.destinos}.`,
`Another ${x.sin} people arrived without saying which province they came from, ${x.pSin} of all arrivals from other provinces. ${x.dudoso
? `If their origins are distributed like those of the rest, net migration becomes ${x.repartido} and its sign changes: that is why the data cannot show whether net migration in ${x.n} is positive or negative.`
: `Even if their origins are distributed like those of the rest, net migration remains ${signo} (${x.repartido}).`} Another ${x.ext} people arrived from other countries.`]; },
frasePoblacion: x => `Between the ${x.antes} and ${x.u} censuses, the population of ${x.n || "the country"} went from ${x.p10} to ${x.p22} (${x.cambio}). ${x.baja
? `In ${PALABRA[x.baja] || x.bajaron} of ${x.n ? "its" : "the"} ${PALABRA[x.total] || x.total} ${TIPO[x.tipo]}, the population was lower than in the earlier census.`
: `The population did not fall in any of ${x.n ? "its" : "the"} ${PALABRA[x.total] || x.total} ${TIPO[x.tipo]}.`}`,
fraseVaciar: "A department with fewer residents does not necessarily have more empty homes. The change combines births, deaths and moves, and this data does not separate them.",
fraseViviendas: x => `In the ${x.u} census, ${x.sin} of the ${x.viv} private homes in ${x.n || "the country"} had no one present (${x.p}). The most common reasons: ${x.motivos}.`,
motivoCifra: (m, v) => `${m.toLowerCase()} (${v})`,
fraseExtremos: x => `Unoccupied homes are more common at both extremes: ${x.rBajo} in the ${x.nBajo} departments whose population fell ${x.corteBajo}% or more and ${x.rAlto} in the ${x.nAlto} that grew ${x.corteAlto}% or more, compared with ${x.rMedio} in the rest. These are only a few departments. In those that grew the most, ${x.vAlto} of unoccupied homes are for vacation or weekend use, and in those whose population fell the most, ${x.vBajo}.`,
matriz: (a, u) => `People 5 and older by the jurisdiction where they lived in ${a}, in rows, and the one where they lived in ${u}, in columns`,
matrizEsquina: "From / to",
matrizCelda: (a, b, v) => `From ${a} to ${b}: ${v}`,
tabla: (a, u) => `The 24 jurisdictions: moves between ${a} and ${u} and population`,
columnas: {n: "Jurisdiction", llegan: "In-migrants", van: "Out-migrants", saldo: "Net migration", cada: "Net rate per 1,000", sin: "In-migrants who did not state their origin",
rep: "Net migration with imputed origin", ext: "Lived abroad", p22: "Population", cambio: "Change between censuses"},
tablaTramos: (antes, u) => `Departments by how much their population changed between ${antes} and ${u}`,
columnasTramos: ["Population change", "Departments", "Population", "Share of the country", "Homes", "Unoccupied", "For vacation use"],
todoElPais: "All of Argentina",
flujos: a => a ? `Main migration flows of ${a}` : "Main migration flows",
flujoVuelta: (v, saldo) => `In the opposite direction: ${v}. Net: ${saldo}.`,
mapaTit: {mudanzas: "Migration flows between jurisdictions", poblacion: "Where the population grew and where it fell", viviendas: "Where homes are unoccupied"},
mapaSub: {mudanzas: (a, u) => `Migrants between provinces, 5 and older, ${a} to ${u}`, poblacion: (antes, u) => `Change between the ${antes} and ${u} censuses, by department`,
viviendas: (antes, u) => `Share of private homes, ${u}, by department`},
});
})();
