(() => {
const {nom, lista, fuerza, Mayus} = EN, {meta, minus} = EN.ind;
const LX = {"ATN por habitante": ["more ATN funding per resident", "less ATN funding per resident", "more", "less"], "departamentos": ["a higher share of apartments", "a lower share of apartments", "a higher share", "a lower share"], "desocupación": ["higher unemployment", "lower unemployment", "higher unemployment", "lower unemployment"], "empleo": ["a higher employment rate", "a lower employment rate", "a higher rate", "a lower rate"], "exportaciones por habitante": ["higher exports per resident", "lower exports per resident", "higher exports", "lower exports"], "hogares con cloacas": ["a higher share of households with sewer connections", "a lower share of households with sewer connections", "a higher share", "a lower share"], "hogares con internet": ["a higher share of households with internet", "a lower share of households with internet", "a higher share", "a lower share"], "inversión en educación por alumno": ["higher spending on education per student", "lower spending on education per student", "higher spending", "lower spending"], "personas sin obra social ni prepaga": ["a higher share of people without health insurance or a government health plan", "a lower share of people without health insurance or a government health plan", "a higher share", "a lower share"], "pobreza": ["higher poverty", "lower poverty", "higher poverty", "lower poverty"]}, LY = {"apoyo al presupuesto": "Support for the budget", "chicos con nivel satisfactorio o avanzado en matemática": "Children at a satisfactory or advanced level in math", "empleo privado registrado": "Registered private-sector employment", "esperanza de vida": "Life expectancy", "hogares que alquilan": "Households that rent", "maternidad adolescente": "Births to teenage mothers", "mortalidad infantil": "Infant mortality", "pobreza": "Poverty"}, UY = {"asalariados cada 100 habitantes": "employees per 100 residents", "años": "years", "de las personas": "of people", "de los chicos de 6° grado": "of 6th graders", "de los hogares": "of households", "de los nacimientos": "of births", "de los votos": "of votes", "muertes cada 1.000 nacidos vivos": "deaths per 1,000 live births"}, UNIDADES = {"capitales": "capitals", "jurisdicciones": "jurisdictions"};
const de = (O, k, que) => O[k] ?? (() => { throw new Error(`datina, inglés: ${que} "${k}" no tiene inglés (scripts/en/partes/cruce.js o ingles_listas.py)`); })();
const DATO = {"pobreza": "poverty", "hogares que alquilan": "share of households that rent", "apoyo al presupuesto": "support for the budget",
"empleo privado registrado": "registered private-sector employment", "mortalidad infantil": "infant mortality", "esperanza de vida": "life expectancy",
"maternidad adolescente": "share of births to teenage mothers", "chicos con nivel satisfactorio o avanzado en matemática": "share of children at a satisfactory or advanced level in math"};
const dato = k => k in DATO ? DATO[k] : de(LX, k, "el dato")[0].replace(/^(a )?(higher|more) /, "");
const elDato = k => dato(k).replace(/^(?:share|employment rate)\b/, "the $&");
const SUP = {higher: "highest", lower: "lowest", more: "most", less: "least"};
const sup = t => { const m = t.match(/^(?:a )?(higher|lower|more|less)\b(.*)$/); if (!m) throw new Error(`datina, inglés: "${t}" no tiene superlativo`); return `the ${SUP[m[1]]}${m[2]}`; };
const EXTREMOS = {
"pobreza": (A, a, B, b) => `In ${A}, ${a} live below the poverty line, compared with ${b} in ${B}.`,
"hogares que alquilan": (A, a, B, b) => `In ${A}, ${a} rent, compared with ${b} in ${B}.`,
"apoyo al presupuesto": (A, a, B, b) => `Among legislators from ${A} outside the governing bloc, ${a} were for the budget, compared with ${b} among those from ${B}.`,
"maternidad adolescente": (A, a, B, b) => `In ${A}, ${a} are to teenage mothers, compared with ${b} in ${B}.`,
"chicos con nivel satisfactorio o avanzado en matemática": (A, a, B, b) => `In ${A}, ${a} reach a satisfactory or advanced level in math, compared with ${b} in ${B}.`,
};
const UNIDAD = {
"% de quienes trabajan o buscan trabajo": "#% of the labor force", "% de la población": "#% of the population", "% de las viviendas particulares": "#% of private dwellings",
"dólares por habitante": "US$# per resident", "pesos por alumno de escuela estatal por año": "# pesos a year per public school student"};
const ATN = /^pesos de (\d{4}) por habitante por año$/;
const plantilla = u => { const m = u.match(ATN); if (m) return `# pesos per resident a year in ${m[1]} prices`;
return UNIDAD[u] || (u.startsWith("% ") ? `#% ${de(UY, u.slice(2), "la unidad")}` : `# ${de(UY, u, "la unidad")}`); };
const valor = (v, u) => plantilla(u).replace("#", () => v);
const corto = (v, u) => plantilla(u).match(/(?:US\$)?#%?/)[0].replace("#", () => v);
const signo = r => n2(r).replace(/[-−]/, "−");
const mitad = (p, menos) => { const x = de(LX, p.lx, "el dato"); return menos ? [x[1], x[2]] : [x[0], x[3]]; };
const puesto = (n, k, total) => { const abajo = n > total / 2, i = abajo ? total - n + 1 : n;
return `the ${i === 1 ? "" : EN.ordinalP(i) + "-"}${abajo ? "lowest" : "highest"} ${dato(k).replace(/^(poverty|infant mortality)$/, "$& rate")}`; };
const relacion = r => `a ${fuerza(r)} relationship`;
EN.capitales = {
precision: () => {
const r = R.capitales_eph_res, C = r.cuidado, N = r.no_confiable, ciudades = xs => lista(xs.map(nom));
const ini = "INDEC publishes the precision of each poverty estimate (its coefficient of variation). It says estimates with a coefficient between 16% and 25% should be treated with caution and those above 25% " +
"should be considered unreliable.";
if (!C.length && !N.length) return `${ini} In ${EN.per(r.semestre)}, the coefficient does not reach 16% in any capital.`;
return `${ini} In ${EN.per(r.semestre)}, the coefficient ${C.length ? `is between 16% and 25% in ${ciudades(C)}` : "is not between 16% and 25% in any capital"}, and ` +
`${N.length ? `it is above 25% in ${ciudades(N)}` : "it is not above 25% in any capital"}.`;
},
aglomerado: "Each capital here is its urban area as defined by the Permanent Household Survey, which in some cases combines two cities, such as Rawson and Trelew or Ushuaia and Río Grande. " +
"It is not the same area as the municipality used in the article about apartments and renting, which is based on the census.",
};
EN.anotar("TXP:cruce", () => EN.textos("cruce", {
meta,
lugar: nom,
casos: {
cruces_provincias: {s: "jurisdiction", pl: UNIDADES.jurisdicciones, prom: "These are averages for each jurisdiction: they do not say what happens to each person or in each municipality within a province."},
capitales: {s: "capital", pl: UNIDADES.capitales, prom: "These are averages for each city: they do not say what happens to each person or in each neighborhood."},
capitales_eph: {s: "capital", pl: UNIDADES.capitales, prom: "These are averages for each urban area: they do not say what happens to each person or in each neighborhood."}},
valor,
corto,
minusc: minus,
respuesta: (r, contraria) => contraria ? "No: the relationship runs the other way." : ({strong: "Yes.", moderate: "In part.", weak: "Only slightly.", "nearly nonexistent": "There is no clear pattern."})[fuerza(r)],
frase: ({p, U, h, menos, v1, v2, sin, r2}) => { const [a, b] = mitad(p, menos);
return `${de(LY, p.ly, "el dato")} in the ${h} ${U.pl} with ${a}: a median of ${v1}. In the ${h} with ${b}: ${v2}.` + (sin ? ` Without ${sin}, the relationship becomes ${fuerza(r2)}.` : ""); },
gancho: ({p, U, menos, A, B, xA, xcB, yA, ycB}) => { const [a, b] = mitad(p, menos).map(sup);
return `${A} is the ${U.s} with ${a} (${xA}), and ${B} is the one with ${b} (${xcB}). ` + (EXTREMOS[p.ly]?.(A, yA, B, ycB) ?? `${Mayus(dato(p.ly))} is ${yA} in ${A} and ${ycB} in ${B}.`); },
vecinas: ({p, U, P, Q, xP, yP, xQ, yQ}) => `Two ${U.pl} that are close in ${elDato(p.lx)} can be far apart in ${elDato(p.ly)}. ${Mayus(dato(p.lx))}: ${xP} in ${P} and ${xQ} in ${Q}. ${Mayus(dato(p.ly))}: ${yP} in ${P} and ${yQ} in ${Q}.`,
aparta: ({p, U, L, n, px, py, x, y}) => `Of the ${n} ${U.pl}, the one furthest from the overall pattern is ${L}: it has ${puesto(px, p.lx, n)} (${x}) and ${puesto(py, p.ly, n)} (${y}).`,
mitades: (n, h, U) => `The two halves rank the ${n} ${U.pl} by the first figure: the ${h} with the highest values and the ${h} with the lowest. For each half, the article gives the ` +
`median of the second figure, the value that leaves half of those ${U.pl} above it and half below.`,
spearman: (n, U) => `The relationship is measured with Spearman's rank correlation, which compares the order of the ${n} ${U.pl} in the two figures. It runs from −1 to 1: the further ` +
"it is from 0, the stronger the relationship, and a negative value means that when one figure goes up, the other tends to go down. The relationship is strong from 0.60, moderate " +
"from 0.40, weak from 0.20 and nearly nonexistent below that. The dotted line in each chart is the straight line that fits the points best.",
correlacion: (p, varias, r) => `${varias ? `${Mayus(elDato(p.lx))} and ${elDato(p.ly)}: the` : "Here, the"} correlation is ${signo(r)}, ${relacion(r)}.`,
pesa: (lugar, U) => `${lugar} is the ${U.s} that affects the result the most.`,
sinElla: ({r, r2, casi, igual, cambia}) => casi ? `Without it, the correlation ${igual ? "does not change" : "barely changes"}: it is ${signo(r2)}.`
: `Without it, the correlation goes from ${signo(r)} to ${signo(r2)}` + (cambia ? `, ${relacion(r2)}.` : "."),
pearson: r => `Pearson's correlation, which gives more weight to extreme values, is ${signo(r)}: such a large difference between the two correlations suggests that a few cases have a strong influence.`,
casualidad: (n, p, varias) => `With ${n} cases and a nearly nonexistent relationship${varias ? ` between ${elDato(p.lx)} and ${elDato(p.ly)}` : ""}, the difference between the two halves may be due to chance.`,
debil: (n, p, varias) => `With ${n} cases, a weak relationship like ${varias ? `the one between ${elDato(p.lx)} and ${elDato(p.ly)}` : "this one"} can appear by chance.`,
periodos: (p, Mx, My) => `The data cover different periods. ${Mx.nombre}: ${Mx.periodo}. ${My.nombre}: ${My.periodo}.`,
leer: (n, U) => `There are ${n} ${U.pl}: with so few cases, one or two can change the result. The fact that two figures move together does not prove that one causes the other: both can ` +
`respond to other things that this comparison does not measure. ${U.prom}`,
datoValores: ({alto, bajo, vAlto, vBajo, n, U, med}) => `${alto} has the highest figure, ${vAlto}, and ${bajo} has the lowest, ${vBajo}. ` +
`The median of the ${n} ${U.pl} is ${med}: half are above it and the other half are below.`,
datoRango: (M, vBajo, bajo, vAlto, alto) => `${M.nombre}: lowest in ${bajo}, at ${vBajo}, and highest in ${alto}, at ${vAlto}.`,
datoUnidad: (M, yaPer) => `${M.nombre}: ${minus(M.unidad)}${yaPer ? "" : `, ${M.periodo}`}.`,
datoTitulo: (alto, vAlto, bajo, vBajo) => `Highest in ${alto}, at ${vAlto}. Lowest in ${bajo}, at ${vBajo}`,
datoPie: (M, yaPer, n, U) => `${Mayus(M.unidad)}${yaPer ? "" : `, ${M.periodo}`}. The line marks the median of the ${n} ${U.pl}.`,
mediana: v => `Median ${v}`,
conU: (v, u) => u ? u.replace("#", () => v) : v,
serieTxt: ({S, r, v0, v1, k}) => `Between ${r.ini} and ${r.fin}, the median of the jurisdictions went from ${v0} to ${v1}. ${S.dato} ${S.baja ? "fell" : "rose"} ` +
`${k === r.n ? `in all ${r.n}` : k === 0 ? "in none of them" : `in ${k} of the ${r.n}`}.`,
serieTitulo: ({r, v0, v1}) => `The median went from ${v0} in ${r.ini} to ${v1} in ${r.fin}`,
seriePie: ({M, S, r, U, pesas}) => pesas ? `${Mayus(S.unidad || M.unidad)}. The light circle marks ${r.ini} and the dark one, ${r.fin}.`
: `${Mayus(S.unidad || M.unidad)}, by year. The line is the median of the ${U.pl}, and the band covers the middle half of them.`,
puntos: " percentage points",
banda: "Middle half:",
medianaSerie: "Median",
cruceTitulo: (Mx, My, r) => `${Mx.id === "sin_cobertura" ? "People without health insurance or a government health plan" : Mx.nombre} and ${minus(My.nombre)}: ${relacion(r)}`,
crucePie: (U, Mx, My) => `Each dot is a ${U.s}. ${Mx.nombre}: ${Mx.unidad}. ${My.nombre}: ${My.unidad}. The dotted line shows the trend.`,
aprPais: (privado, estatal, rural) => `Nationwide, ${privado} of the children in private schools reach a satisfactory or advanced level, compared with ${estatal} in public schools. In rural schools, ${rural} do.`,
fuentes: fts => `${fts.length > 1 ? "Sources" : "Source"}: ${fts.map(f => Mayus(f.replace(/\) \(([^()]+)\)$/, "), $1"))).join(". ")}.`,
abrir: (p, varias) => `Open in Correlations${varias ? `: ${dato(p.ly)}` : ""}`,
}));
})();
