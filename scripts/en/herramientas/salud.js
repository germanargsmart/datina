// Salud democrática en inglés: los textos de scripts/salud.js, con las mismas claves. Los nombres de los índices y de las clasificaciones son los de V-Dem
// ("Structure of V-Dem Indices, Components, and Indicators", versión 16), sin "index". Las respuestas, las de los cuestionarios en inglés de Latinobarómetro
// ("preferable to any other kind of government", "quite satisfied")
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
