window.DATINA_HERR = (() => {
const DATOS = {"AMBA": "AMBA", "Argentina": "Argentina", "Centro": "Center", "Cifra del informe de Latinobarómetro: todavía no hay microdatos, y no tiene margen": "Figure from Latinobarómetro's report, with no margin of error: the microdata are not available yet", "Cifra publicada por Pew: la base pública de ese año no trae la pregunta, y no tiene margen": "Figure published by Pew, with no margin of error: the public dataset for that year does not include the question", "Claassen (2020) encontró, con datos de 135 países hasta 2017, que cuando la democracia liberal avanza el apoyo de la gente baja enseguida, y cuando retrocede sube. Tai, Hu y Solt (2024) mostraron que, al tener en cuenta la incertidumbre de medir la opinión, ese efecto deja de ser significativo, y el debate sigue abierto. Ninguno de los dos trabajos llega a 2024.": "With data from 135 countries through 2017, Claassen (2020) found that when liberal democracy advances, public support for democracy soon falls, and when liberal democracy retreats, support rises. Tai, Hu and Solt (2024) showed that the effect is no longer statistically significant once the uncertainty of measuring opinion is taken into account, and the debate remains open. Neither study covers 2024.", "Cuyo": "Cuyo", "De acuerdo (5 a 7 de 7) con que la democracia, aun con problemas, es mejor que cualquier otra forma de gobierno": "Agree (5 to 7 on a scale of 1 to 7) that democracy may have problems but is better than any other form of government", "Desde esta ronda, de 16 años o más (la edad de votar desde 2012)": "Starting with this round, people aged 16 and older (the voting age since 2012)", "El informe 2024 de Latinobarómetro atribuye la suba de trece puntos del apoyo en la Argentina a la alternancia en el poder, y señala lo mismo en Panamá. En la Argentina, además, bajó seis puntos la preferencia por un gobierno autoritario. Es la lectura del organismo, no una prueba.": "Latinobarómetro's 2024 report attributes the 13-percentage-point rise in support in Argentina to the change of party in power, and says the same of Panama. In Argentina, the preference for an authoritarian government also fell by 6 percentage points. This is the organization's interpretation, not proof.", "El informe de Latinobarómetro publica 68%: esta cifra sale de los microdatos": "Latinobarómetro's report gives 68%: this figure is calculated from the microdata", "El informe de Latinobarómetro publica 71%: esta cifra sale de los microdatos": "Latinobarómetro's report gives 71%: this figure is calculated from the microdata", "Elige \"la democracia es preferible a cualquier otra forma de gobierno\" entre tres frases": "Choose “Democracy is preferable to any other kind of government” from three statements", "Encuesta telefónica, a celulares, por la pandemia": "Telephone survey, on cell phones, because of the pandemic", "Gran Buenos Aires": "Greater Buenos Aires", "LAPOP": "LAPOP", "La explicación de Latinobarómetro": "Latinobarómetro's explanation", "La opinión que reacciona como un termostato": "Public opinion that reacts like a thermostat", "Latinobarómetro": "Latinobarómetro", "Los votantes de Milei y la democracia": "Milei's voters and democracy", "Muestra nueva, armada sobre el último censo y más chica": "New sample, smaller and based on the latest census", "Murillo y Oliveros (2024) citan una encuesta de 2023 en la que los votantes de Milei de la primera vuelta estaban menos de acuerdo que los de Bullrich con que la democracia es mejor que cualquier otra forma de gobierno. El artículo no da la muestra ni el detalle de esa encuesta, que no se pudo leer.": "Murillo and Oliveros (2024) cite a 2023 survey in which people who voted for Javier Milei in the first round of the presidential election agreed less, on average, than those who voted for Patricia Bullrich that democracy is better than any other form of government. The article does not give that survey's sample or details, and we could not read the survey itself.", "Muy satisfechos y satisfechos con el funcionamiento de la democracia": "Very satisfied or satisfied with the way democracy works", "Muy y algo satisfechos con cómo funciona la democracia": "Very satisfied or somewhat satisfied with the way democracy works", "Muy y más bien satisfechos con el funcionamiento de la democracia": "Very satisfied or quite satisfied with the way democracy works", "Noreste": "Northeast", "Noroeste": "Northwest", "Norte": "North", "Pampeana": "Pampas", "Patagonia": "Patagonia", "Pew": "Pew", "Sur": "South", "con \"no sabe\" en la base": "“don't know” answers included in the total", "solo respuestas válidas": "valid answers only"}, TEXTOS = {}, avisados = new Set();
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
(() => {
const REGIMEN = ["closed autocracy", "electoral autocracy", "electoral democracy", "liberal democracy"];
const un = s => (/^[aeiou]/.test(s) ? "an " : "a ") + s;
DATINA_HERR.en("salud", {
cargados: "Data loaded.",
encuestas: {apoyo_democracia: "Support for democracy", satisfaccion_democracia: "Satisfaction with democracy"},
expertos: {v2x_libdem: "Liberal democracy", v2x_polyarchy: "Electoral democracy", v2x_freexp_altinf: "Freedom of expression",
v2xel_frefair: "Clean elections", v2x_jucon: "Judicial constraints on the executive", v2xlg_legcon: "Legislative constraints on the executive",
v2x_civlib: "Civil liberties", v2xca_academ: "Academic freedom"},
regimen: REGIMEN,
kBanda: (bajo, alto) => `from 0 to 1. Uncertainty band: ${bajo} to ${alto}`,
kCambio: a => `Change since ${a}`,
kFuera: "more than the uncertainty of the estimate",
kDentro: "within the uncertainty of the estimate",
kMax: "Highest value",
valorEn: (v, a) => `${v} in ${a}`,
desde: a => `since ${a}`,
kClasif: a => `V-Dem's classification in ${a}`,
kRacha: n => `${n} ${n === 1 ? "year" : "consecutive years"} as a democracy`,
kEncuesta: (dif, antes, m) => (antes ? `${dif} from ${antes}` : "") + (m ? `. Margin of error: ${m}` : ". No margin of error"),
kNoPregunta: "Not asked",
kNoPreguntaSub: "it asks about satisfaction with democracy, not support for it",
kMediciones: "Data points in the chart",
kMedicionesSub: (n, a) => `from ${n} surveys, since ${a}`,
tit: {apoyo_democracia: "How many people prefer democracy?", satisfaccion_democracia: "How many people are satisfied with the way democracy works?"},
sub: (desde, hasta) => `Percentage of the population, ${desde} through ${hasta}. One line per survey: each asks a different question, so compare each survey only with itself`,
pewNo: "Pew does not ask about support for democracy. Its question is about satisfaction.",
titVdem: n => `${n}, according to V-Dem's experts`,
subVdem: (desde, hasta) => `Index from 0 to 1, ${desde} through ${hasta}. The band is the uncertainty of the estimate`,
ariaVdem: n => `V-Dem's ${n[0].toLowerCase() + n.slice(1)} index by year`,
banda: (bajo, alto) => `uncertainty band: ${bajo} to ${alto}`,
cuadro: (v, banda) => `<b>${v}</b> out of 1${banda ? `, ${banda}` : ""}`,
plano: (a, v, banda, reg) => `${a}: ${v}${banda ? ` (${banda})` : ""}${reg ? `. Classification: ${reg}` : ""}.`,
franja: a => `The strip below the chart is V-Dem's classification for each year, since ${a}`,
ladoVdem: (antes, u) => `What changed between ${antes} and ${u}`,
ladoVdemSub: "V-Dem indexes and components, from 0 to 1. Striped: the change is smaller than the uncertainty",
fuera: "more than the uncertainty",
dentro: "within the uncertainty",
lado: "By area",
ladoSub: (f, anios) => `${f}, ${anios}. Each area is compared with the country in those same years`,
regVdem: a => `V-Dem's classifications since ${a}`,
regVdemSub: "Number of years in each one",
anios: n => `${n} ${n === 1 ? "year" : "years"}`,
reg: "INDEC's six regions, Latinobarómetro",
regSub: "By period. The smaller figure is the difference from the country in the same years, in percentage points. INDEC is the National Institute of Statistics and Censuses",
frase: x => `In ${x.a}, ${x.v} of Latinobarómetro respondents ${x.ind === "apoyo_democracia" ? "said democracy is preferable to any other kind of government" : "said they were very or quite satisfied with the way democracy works"}, ${x.mas ? "up" : "down"} ${x.dif} from ${x.antes}. ` +
`V-Dem's liberal democracy index ${x.dir ? `${x.dir > 0 ? "rose" : "fell"} from ${x.lib0} in ${x.a0} to ${x.lib1} in ${x.a1}` : `was ${x.lib0} in ${x.a0} and ${x.lib1} in ${x.a1}`}. The surveys measure what people think, and V-Dem measures what experts see in the country's institutions. The two can move in different directions.`,
fraseVdem: x => `V-Dem classified Argentina as ${un(REGIMEN[x.reg])} in ${x.aReg}. Its liberal democracy index for the country peaked at ${x.max} in ${x.aMax} and was ${x.v} in ${x.a}.` +
(x.bajaron ? ` Between ${x.a - 2} and ${x.a}, the drop was larger than the uncertainty of the estimate in ${x.bajaron}.` : "") +
(x.no ? ` The change was smaller than that in ${x.no}.` : ""),
ayuda: "Hover over a point, or tap it, to see its figure. On a keyboard, Tab moves through the points. The vertical line on each point is its margin of error. An asterisk means there is a note below the chart.",
ayudaVdem: "Hover over the line, or tap it, to see each year. On a keyboard, press Tab to reach the chart and then use the arrow keys.",
caption: n => `${n}, by survey and year`,
columnas: ["Survey", "Year", "Percentage", "Margin of error", "Note"],
columnasVdem: ["Year", "Value", "Uncertainty band", "Classification"],
de_a: (bajo, alto) => `${bajo} to ${alto}`,
verTabla: "Show table",
ocultarTabla: "Hide table",
sinD3: "This browser cannot draw the chart. “Show table” has the same data.",
});
})();
