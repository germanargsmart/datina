// Historia de los gobiernos en inglés: los textos de scripts/gobiernos.js, con las mismas claves. Las biografías, las épocas, los hechos y el Estado de
// cada gobierno vienen de los datos y están en "datos" de scripts/en/textos.json
(() => {
  const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "10"];
  const VECES = ["Never", "Once", "Twice", "Three times", "Four times", "Five times", "Six times", "Seven times", "Eight times", "Nine times", "10 times"];
  const MES = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  const periodo = (d, h) => d === h ? d : `${d}–${h}`;
  DATINA_HERR.en("gobiernos", {
    cargados: "Data loaded.",
    // "27/10/1777", "8/1776" y "1976 a 1983"
    fecha: s => {
      const tramo = /^(\d{4}) a (\d{4})$/.exec(s), p = s.split("/");
      if (tramo) return periodo(tramo[1], tramo[2]);
      return p.length === 3 ? `${MES[p[1] - 1]} ${p[0]}, ${p[2]}` : p.length === 2 ? `${MES[p[0] - 1]} ${p[1]}` : s;
    },
    periodo,
    retrato: n => "Portrait of " + n,
    gobiernos: "Governments",
    enAnios: n => `in ${n} years`,
    comoLlegaron: "How they came to power",
    masLargo: "The longest",
    promedio: "Average length",
    lista: "Who governed, and for how long?",
    listaSub: "In chronological order. The color shows how each came to power",
    ocultaTabla: "Hide table",
    verTabla: "Show table",
    goberno: "Governed for",
    desde: "From",
    hasta: "Until",
    edad: "Age on taking office",
    anios: n => `${n} years`,
    credRetrato: "Portrait:",
    credRecorte: "Cropped by Datina.",
    lee: "Biography, how it governed and events",
    queLee: "What to read",
    vida: "Biography",
    como: "How it governed",
    hechos: "Events",
    fuentesGob: "Sources for this government",
    fuentes: "Sources",
    anterior: "Previous",
    siguiente: "Next",
    verLista: "See the list",
    norma: "Legal basis:",
    cerrar: "Close",
    estadoVacante: "The state at that time",
    estadoGob: "The state during this government",
    cam: {cong: ["Congress", "How many times has Congress been closed?"], min: ["Ministries", "How many ministries were there at each point in time?"], cor: ["Supreme Court", "How many seats has the Supreme Court had?"]},
    cambio: "How did the state change?",
    queParte: "Which part of the state",
    congSub: (n, a, b, anios) => `${VECES[n]} between ${a} and ${b}, for about ${anios} years in all`,
    congLey: "Five closures followed coups. The one in 1962, in gray, was a recess decreed by Guido. The name is that of the president in office when the closure began or a few days later. Each closure is counted until the day the new Chamber of Deputies elected its president.",
    minSub: (a, hoy, mx) => `Ministries set by law or decree, ${a} to the present. There are ${hoy} today, and the highest number was ${mx}`,
    minLey: "In yellow, the government selected in the list. The number is the one set by the law or decree in force, and it does not always match the ministers who took office.",
    corSub: (a, mx, b, c) => `Seats set by law, ${a} to the present. There were five most of the time and ${NUM[mx]} between ${b} and ${c}`,
    corLey: "In yellow, the government selected in the list. These are the seats set by law, not the ones filled.",
    cargos: n => `${n} seats`,
    tabla: (d, h) => `Governments, ${periodo(d, h)}`,
    tablaRotulo: "Table of governments",
    tablaCab: ["Government", "From", "Until", "How it came to power", "Ministries", "Congress"],
    quePaso: "What happened in those years?",
    porQue: "Why these years are a period",
    cortanIgual: "Same or similar dates:",
    cortanDistinto: "Different dates:",
  });
})();
