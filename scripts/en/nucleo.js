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
  // dos años o dos temporadas ("2012 a 2014", "2022/23 a 2025/26")
  if ((m = s.match(/^(\d{4}(?:\/\d{2})?) a (\d{4}(?:\/\d{2})?)$/))) return `${m[1]} through ${m[2]}`;
  // dos años sueltos ("2025 y 2026": las visitas a cada parque de Naturaleza)
  if ((m = s.match(/^(\d{4}) y (\d{4})$/))) return `${m[1]} and ${m[2]}`;
  if ((m = s.match(new RegExp(`^(\\d{1,2}) de ${MES} de (\\d{4})$`)))) return `${MES_EN[MES_ES.indexOf(m[2])]} ${+m[1]}, ${m[3]}`;
  // los días de los últimos partidos de un torneo ("el 12 de diciembre de 2026", "del 6 al 9 de noviembre de 2026"...: Deportes)
  const mm = x => MES_EN[MES_ES.indexOf(x)];
  if ((m = s.match(new RegExp(`^el (\\d{1,2}) de ${MES} de (\\d{4})$`)))) return `${mm(m[2])} ${+m[1]}, ${m[3]}`;
  if ((m = s.match(new RegExp(`^del (\\d{1,2}) al (\\d{1,2}) de ${MES} de (\\d{4})$`)))) return `${mm(m[3])} ${+m[1]} through ${+m[2]}, ${m[4]}`;
  if ((m = s.match(new RegExp(`^del (\\d{1,2}) de ${MES}(?: de (\\d{4}))? al (\\d{1,2}) de ${MES} de (\\d{4})$`))))
    return `${mm(m[2])} ${+m[1]}${m[3] ? `, ${m[3]}` : ""} through ${mm(m[5])} ${+m[4]}, ${m[6]}`;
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
  // el año de una ficha con las jurisdicciones que todavía no lo publicaron ("2025 (La Pampa, 2024)": Cuentas públicas, etapa 2)
  if ((m = s.match(/^(\d{4}) \((.+)\)$/)) && /^[^,()]+, \d{4}(, [^,()]+, \d{4})*$/.test(m[2]))
    return `${m[1]} (` + [...m[2].matchAll(/([^,()]+), (\d{4})/g)].map(x => `${nom(x[1].trim())}, ${x[2]}`).join(", ") + ")";
  throw new Error(`datina, inglés: el período "${s}" no se entiende (EN.per en scripts/en/nucleo.js)`);
};
// Los nombres (docs/roadmap/INGLES.md, regla 6): las provincias quedan como son. CABA es Buenos Aires City, y la provincia, Buenos Aires
// Province en las listas de las 24, que llevan también a CABA
const NOM = {"CABA": "Buenos Aires City", "Ciudad de Buenos Aires": "Buenos Aires City", "Buenos Aires": "Buenos Aires Province",
  "Partidos del Gran Buenos Aires": "Greater Buenos Aires suburbs", "Partidos del GBA": "Greater Buenos Aires suburbs", "Todo el país": "Argentina", "Total del país": "Argentina", "País": "Argentina",
  "31 aglomerados urbanos": "31 urban areas",
  // las regiones de la EPH (Pobreza y hogares), en las barras y las tablas: dentro de una oración llevan artículo (scripts/en/partes/pobreza.js)
  "Noreste": "Northeast", "Noroeste": "Northwest", "Pampeana": "Pampas",
  // los yacimientos del mar a más de doce millas de la costa, que son del Estado nacional (Petróleo y gas, etapa 4)
  "Mar argentino": "Federal offshore",
  // la electricidad de CABA y la provincia, que CAMMESA da juntas (Energía, etapa 4)
  "CABA y Buenos Aires": "Buenos Aires City and Buenos Aires Province"};
const nom = s => NOM[s] || String(s).replace(/^Gran /, "Greater ");
// el nombre corto de las barras en el celular, donde el castellano no lo necesita: "Buenos Aires Province" no entra en 390 píxeles
// y los destinos de las exportaciones sin detalle (Sector externo): cortado, "No detail (statistical con…" terminaba en una palabra castellana
// y la electricidad de CABA y la provincia juntas (Energía, etapa 4)
const CORTO = {"Buenos Aires Province": "Buenos Aires Prov.", "Buenos Aires City and Buenos Aires Province": "BA City and Prov.", "Greater Buenos Aires suburbs": "Greater BA suburbs",
  "No detail (statistical confidentiality)": "Confidential"};
// las palabras fijas (la interfaz, los encabezados de "Ver tabla", los textos de las tablas y la comparación con la OCDE) están en
// scripts/en/textos.json: 03 las escribe acá al publicar este archivo, en lugar de las marcas (ingles.py). Una que falta es un error, como
// en tr() de datina.js
// "columnas_ficha": el nombre de una columna en la tabla de una ficha, cuando no es el de todo el sitio ("casos" son "Responses" en la rotación)
const COL_FICHA = "__COL_FICHA__";
// (el nombre de otra ficha en lugar de sus columnas: las mismas que esa. Cruces y Ordenar las 24 leen los mismos indicadores)
const COL_DE = f => typeof COL_FICHA[f] === "string" ? COL_FICHA[COL_FICHA[f]] : COL_FICHA[f];
// "tal_cual": las columnas de una ficha con nombres propios, que quedan como están (los legisladores, los bloques y los partidos de
// Instituciones políticas: etapa 3)
const TAL_CUAL = "__TAL_CUAL__";
// las columnas con el nombre de un club nunca pasan por "valores": Independiente y Comercio son clubes en Deportes, y otra cosa en otras páginas
const COL_CLUB = /^(club|club_a|club_b|el otro club|local|visitante|pasa|campeon|campeones)$/;
// las leyes y los proyectos clave de Instituciones políticas, por su clave: nombre, qué cambia y cómo terminó ("leyes" de textos.json)
const LEYES = "__LEYES__";
// las columnas que una tabla armada por el código ya trae en inglés (EN.colYa: la del BCRA lleva el nombre de la variable)
const COL_YA = new Set();
const UI = "__UI__", COL = "__COLUMNAS__", VAL = "__VALORES__", NAC = "__NACIONALIDADES__", OCDE = "__OCDE__", PAGINAS = "__PAGINAS__", DIST = "__DIST__";
const falta = (que, s) => { throw new Error(`datina, inglés: falta "${s}" en "${que}" de scripts/en/textos.json`); };
// los encabezados con un año o un período adentro ("promedio_2011") van por patrón, con su forma en inglés ("columnas_patrones" de
// textos.json, que ingles.py también usa para controlar las tablas al armar)
const COL_PATRON = "__COL_PATRONES__".map(([p, en]) => [new RegExp(`^(?:${p})$`), en]);
const mesN = n => MES_EN[n - 1];
const mesDe = d => MES_EN[d.getMonth()];
const val = v => VAL[v] ?? falta("valores", v);
// las nacionalidades ("Venezolana", "China") van aparte de los países: "China" es un país en una tabla y una nacionalidad en otra
const nac = v => NAC[v] ?? falta("nacionalidades", v);
// "4,8 veces el valor del país" en inglés (vecesPais en datina.js), con las mismas fracciones
const frente = (v, pais) => {
  if (!(v >= 0 && pais > 0)) return "";
  const r = v / pais;
  const t = r >= 1.5 ? `${sin0(n1(r))} times the national figure` : r < .1 ? "less than a tenth of the national figure"
    : r < .25 ? `about ${["a quarter", "a fifth", "a sixth", "a seventh", "an eighth", "a ninth", "a tenth"][Math.round(1 / r) - 4]} of the national figure`
    : r < .5 ? "less than half the national figure" : "";
  return t ? ` (${t})` : "";
};
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
// en una oración, del primero al noveno con letras (revisión del editor del 28 de noviembre de 2026)
const ordinalP = n => n < 10 ? ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"][n] : ordinal(n);
// lo que ya pasó al inglés en esta página, para el control de datina.js (EN.cubierto): "TX.empleo", "CLAVE.f-empleo"...
// las columnas con nombres propios de una ficha ("tal_cual" de textos.json), también en sus pestañas con tabla propia ("f-votaciones-espacios")
const talCual = f => TAL_CUAL[f] || TAL_CUAL[Object.keys(TAL_CUAL).find(k => f && f.startsWith(k + "-"))] || [];
// los valores que ya están en inglés
const VAL_EN = new Set(Object.values(VAL));
// los tramos de años de Instituciones políticas ("1983 a 1985, 1987 a 1991 y desde 2023"): "1983–1985, 1987–1991, since 2023"
const TRAMO = "(?:\\d{4}(?: a \\d{4})?|desde \\d{4})", TRAMOS = new RegExp(`^${TRAMO}(?:(?:, | y )${TRAMO})*$`);
const tramos = s => String(s).split(/, | y /).map(t => t.replace(/^desde (\d{4})$/, "since $1").replace(" a ", "–")).join(", ");
// una lista escrita en castellano en los datos ("Buenos Aires y CABA", "Otras fuerzas e Izquierda"), con los nombres que llevan una "y" adentro
const Y_ADENTRO = ["Cambiemos y Juntos por el Cambio", "UCR y aliados"];
const sepY = s => { let t = String(s); Y_ADENTRO.forEach((x, i) => { t = t.split(x).join(`§${i}§`); });
  return t.split(/, | y | e /).map(x => x.replace(/§(\d)§/g, (_, i) => Y_ADENTRO[+i])); };
// las celdas compuestas de Deportes: las listas con " · " y las fuentes con su fecha y su dirección. Las mismas reglas que _compuesta en
// scripts/ingles.py, que decide cuáles se pueden pasar. Lo que no es una celda compuesta da null
const FUENTE_FECHADA = new RegExp(`^(.+), (\\d{1,2} de ${MES} de \\d{4}) \\((\\S+)\\)$`);
const compuesta = s => {
  const m = String(s).match(FUENTE_FECHADA);
  if (m) return `${m[1]}, ${per(m[2])} (${m[4]})`;
  const xs = String(s).split(" · ");
  if (xs.length < 2 || !xs.every(x => /^\d+$/.test(x) || x.replace(/^\d{4} /, "") in VAL)) return null;
  // "1996 silver, 2000 silver": con el año adelante, en minúscula
  return xs.map(x => /^\d+$/.test(x) ? x : /^\d{4} /.test(x) ? x.slice(0, 5) + VAL[x.slice(5)].toLowerCase() : VAL[x]).join(", ");
};
const HECHO = new Set();
const anotarHecho = (momento, r) => { if (r && typeof r === "object") Object.keys(r).forEach(k => HECHO.add(momento + "." + k)); return r; };
window.EN = {
  per, ordinalP,
  nom,
  UI,
  // las páginas que ya están en inglés (enlaceIdioma en datina.js): las demás direcciones llevan a la castellana
  paginas: PAGINAS,
  val,
  ley: k => LEYES[k] ?? falta("leyes", k),
  tramos,
  esTramo: s => TRAMOS.test(s),
  sepY,
  compuesta,
  nac,
  frente,
  mes: mesN,
  // (y la de un departamento con su provincia, "Comuna 13 (Buenos Aires City)")
  corto: s => CORTO[s] || String(s).replace("(Buenos Aires City)", "(BA City)").replace("(Buenos Aires Province)", "(BA Prov.)"),
  // una región de la EPH dentro de una oración (REG_ART en datina.js): en las barras y las tablas va sin artículo (nom)
  reg: r => ({"Gran Buenos Aires": "Greater Buenos Aires", "Pampeana": "the Pampas region", "Noreste": "the Northeast", "Noroeste": "the Northwest",
    "Cuyo": "Cuyo", "Patagonia": "Patagonia"})[r] ?? falta("regiones de la EPH (EN.reg en nucleo.js)", r),
  // un país en una oración, con su artículo: "the United States", "the Dominican Republic"
  art: s => /^(United States|Dominican Republic|Bahamas|Cayman Islands|Netherlands|United Kingdom|Czech Republic|Philippines|Central African Republic|United Arab Emirates|European Union|Middle East|Democratic Republic of the Congo|Republic of the Congo|Solomon Islands|Marshall Islands|Maldives|Seychelles|Comoros|Northern Mariana Islands|Holy See \(Vatican City\))$/.test(s) ? "the " + s : s,
  Mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
  lista: xs => xs.length > 1 ? xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1] : xs.join(""),
  // "2022 a 2024" en inglés (un promedio de años que el resumen da escrito): cualquier otra forma es un error
  anios: s => { const m = String(s).match(/^(\d{4}) a (\d{4})$/); if (!m) throw new Error(`datina, inglés: "${s}" no es "año a año" (EN.anios)`); return `${m[1]} through ${m[2]}`; },
  // un trimestre que el resumen da como [año, trimestre]
  trim: (t, corto = false) => trimestre(t[1], t[0], corto),
  // el encabezado de una columna de "Ver tabla"
  colYa: c => (COL_YA.add(c), c),
  col: (c, ficha) => { if (COL_YA.has(c)) return c; if (COL_DE(ficha)?.[c]) return COL_DE(ficha)[c]; if (COL[c]) return COL[c]; for (const [re, en] of COL_PATRON) if (re.test(c)) return c.replace(re, en); return falta("columnas", c); },
  // el texto de una celda: los nombres de lugares con su nombre en inglés, los trimestres ("2T2016"), los códigos y los números como
  // están, y lo demás de "valores"
  // (un "nombre" o un "territorio" que está en "valores" no es un lugar: las asignaciones familiares de la AUH, los insumos de la construcción. "aglomerados" es una lista de lugares, "clave"
  // un código, y "1S2026" un semestre, como en las series cortas: "Jan.–June 2026")
  celda: (c, v, ficha) => talCual(ficha).some(x => x === c || (x[0] === "^" && new RegExp(x).test(c))) ? (v in VAL && !COL_CLUB.test(c) ? VAL[v] : v) : /^(departamento|clave|codigo)$/.test(c) ? (c === "codigo" && v in VAL ? VAL[v] : v) : (c === "nombre" || c === "territorio") && v in VAL ? VAL[v] : c === "aglomerados" ? String(v).split(", ").map(nom).join(", ")
    : /^(territorio|nombre|provincia|jurisdiccion)$/.test(c) ? nom(v) : /^[1-4]T\d{4}$/.test(v) ? `Q${v[0]} ${v.slice(2)}`
    : /^[12]S\d{4}$/.test(v) ? `${v[0] === "1" ? "Jan.–June" : "July–Dec."} ${v.slice(2)}`
    // (un día escrito 23/10/2026, que en Estados Unidos se lee mes y día)
    : /^\d\d\/\d\d\/\d{4}$/.test(v) ? `${EN.f.mesCorto(+v.slice(3, 5))} ${+v.slice(0, 2)}, ${v.slice(6)}`
    : /^[\d\s.,;:\/+−-]*$/.test(v) ? v : c === "nacionalidad" ? nac(v) : v in VAL ? VAL[v]
    // (Instituciones políticas: los tramos de años y las listas de espacios políticos y de provincias)
    : TRAMOS.test(v) ? tramos(v) : c === "espacios" ? EN.lista(sepY(v).map(val)) : c === "provincias" ? EN.lista(sepY(v).map(nom))
    // (un valor que el código de la página ya puso en inglés, como los espacios y las leyes de las tablas propias de Instituciones políticas)
    : VAL_EN.has(v) ? v : compuesta(v) ?? val(v),
  // la comparación con la OCDE de una ficha (su botón propio) o de un indicador
  ocde: k => OCDE[k] ?? falta("ocde", k),
  // la fuerza de una correlación: la misma escala del castellano (fuerza() en datina.js, la única, que controla prueba_escala.mjs) con su palabra en inglés
  fuerza: r => ({"fuerte": "strong", "moderada": "moderate", "débil": "weak", "casi nula": "nearly nonexistent"})[fuerza(r)],
  // las frases con datos del núcleo (EN.f en datina.js): en castellano siguen escritas allá
  f: {
    // el nombre del gráfico para los lectores de pantalla, con la puntuación de Estados Unidos (revisión del editor, 28 de noviembre de 2026)
    grafico: (tit, tipo) => `Chart: ${tit}${/[?!.]$/.test(tit) ? "" : "."}` + ({tabla: " The data is under “Show table,” below.",
      articulo: " The data can be downloaded as CSV at the end of the article.", breve: " The data is on its chart's page."}[tipo] || ""),
    puesto: (i, n) => [`your province, ${ordinal(i)} of ${n}`, `${ordinal(i)} of ${n}`],
    puntos: (v, mas) => `, ${v} percentage points ${mas ? "higher" : "lower"}`,
    ejeMil: v => v >= 1e6 ? (v === 1e6 ? "1 million" : sin0(n1(v / 1e6)) + " million") : n0(v),
    notaTabla: (n, max, resalta) => (n > max ? `First ${max} rows of ${n0(n)}. ` : "") + "The full table is in the CSV." +
      (resalta ? ` In each column of numbers, the top 20% of values are in bold blue and those below the median are in gray${n > max ? " (among the rows shown)" : ""}.` : ""),
    // la cita: la fuente del pie sin "Source:" ni lo que sigue a "Updated"
    cita: (t, txt, url, hoy) => {
      const fuente = txt.replace(/^\s*Sources?:\s*/, "").replace(/\s*Updated\b.*$/, "").trim().replace(/\.$/, "");
      return `Datina (${hoy.getFullYear()}). ${t}${/[?!.]$/.test(t) ? "" : "."} ${fuente ? `Data from ${fuente}. ` : ""}${url}. ` +
        `Accessed ${mesDe(hoy)} ${hoy.getDate()}, ${hoy.getFullYear()}.`;
    },
    // "La 3.ª cifra más alta de las 24 jurisdicciones" (puestoTxt en datina.js)
    puestoTxt: (orden, n) => `${orden === 1 ? "The highest figure" : orden === n ? "The lowest figure" : orden <= n / 2 ? `The ${ordinalP(orden)}-highest figure`
      : `The ${ordinalP(n - orden + 1)}-lowest figure`} among the ${n} jurisdictions${n < 24 ? " with data" : ""}`,
    // las temporadas juntas en el selector del dengue (dgJuntas en datina.js)
    dgJuntas: () => `${R.dengue.prov_desde} through ${R.dengue.temp} combined`,
    // el estado de la portada: cuántas fichas, jurisdicciones y artículos
    estado: (fichas, arts) => [`${fichas} charts`, "24 jurisdictions", `${arts} articles`],
    // la aclaración de una provincia con un dato distorsionado (notaDist en datina.js, datos/manual/distorsiones.json): "distorsiones" de
    // textos.json, por tabla.columna y código de jurisdicción, y el año si la provincia no publicó el último
    notaDist: (clave, cod, anio) => [clave ? (DIST[clave]?.[cod]?.[1] ?? falta("distorsiones", `${clave} ${cod}`)) : "",
      anio ? `Figure for ${anio}, the latest the province has published.` : ""].filter(Boolean).join(" "),
    // lo que la lupa anuncia a los lectores de pantalla (los resultados siguen en castellano: docs/roadmap/INGLES.md)
    buscaEstado: (rapida, n) => (rapida ? `Quick answer: ${rapida}. ` : "") + (n === 1 ? "1 result. Press Enter to open it." : `${n} results. Use the arrow keys to move through them and Enter to open one.`),
    buscaNada: (g, ia) => `${g}. The list offers to search the Data catalog, ${ia ? "ask the data with AI, " : ""}see all topics or open an example question.`,
    // el pie del minigráfico de las 24 en "En cifras"
    miniPie: (alto, va, bajo, vb, pais, linea, elegida, ve) => `Highest: ${alto} (${va}). Lowest: ${bajo} (${vb}).` +
      (pais != null ? ` Argentina: ${pais}${linea ? ", the dotted line" : ""}.` : "") + (elegida ? ` In yellow, ${elegida} (${ve}).` : ""),
    // el nombre de los minigráficos de Datos destacados (mini() en datina.js): la serie, del primer año al último, o las 24, de la más baja a la más alta
    // el mes abreviado como en el resto del inglés ("Jan.", "Sept.", "June"): el minigráfico de los meses de la electricidad
    mesCorto: n => { const m = MES_EN[n - 1]; return m.length <= 4 ? m : m === "September" ? "Sept." : m.slice(0, 3) + "."; },
    ddSerie: (tit, a, pa, b, pb) => `${tit}: ${a} in ${pa} and ${b} in ${pb}`,
    ddProv: (tit, lo, plo, hi, phi, pais) => `${tit}: from ${lo} in ${plo} to ${hi} in ${phi}` + (pais != null ? `, Argentina ${pais}` : ""),
    // la vista "Cantidad" de las fichas de seguridad social (textoCantidad en datina.js)
    textoCantidad: (filas, k, inicio, vista) => {
      const ord = [...filas].sort((p, q) => q[k] - p[k]), [p1, p2, p3] = ord.map(r => ({...r, territorio: nom(r.territorio)})), ult = nom(ord[ord.length - 1].territorio);
      return `${inicio} ${p1.territorio} had the most, ${n0(p1[k])}, followed by ${p2.territorio}, with ${n0(p2[k])}, and ${p3.territorio}, with ${n0(p3[k])}. ` +
        `${ult} had the fewest, ${n0(ord[ord.length - 1][k])}. The number mostly follows population size, so the “${vista}” view is better for comparing provinces.`;
    },
    // la comparación con la OCDE: el texto (textoOCDE) y la nota, con las palabras de cada indicador en "ocde" de textos.json
    ocdeTexto: (k, o, f, _, viejo) => {
      const e = EN.ocde(k), pc = e.unidad.startsWith("%"), u = v => f(v) + (pc ? "%" : "");
      const med = Math.abs(o.ocde - o.mediana) > Math.abs(o.mediana) * .25 ? ` The median was ${u(o.mediana)}: a few countries with extreme values move the average.` : "";
      const alto = o.mas_alto === 0 ? `None of those ${o.n} countries had a higher value than Argentina.` : o.mas_alto === o.n ? `All ${o.n} countries had a higher value than Argentina.`
        : `Of those ${o.n} countries, ${o.mas_alto} had a higher value than Argentina.`;
      return `${EN.Mayus(e.origen)} estimated ${e.frase} for ${o.anio} at ${u(o.arg)}${pc ? e.unidad.slice(1) : " " + e.unidad} in Argentina and ${u(o.ocde)} in the ` +
        `simple average of the ${o.n} OECD countries with data.${med} ${alto} In ${o.ini}, Argentina had ${u(o.arg_ini)} and the OECD average, ${u(o.ocde_ini)}.` +
        (viejo ? " It is the latest year with data for this comparison." : "");
    },
    ocdeNota: (k, o, viejo, misma, raiz) => {
      const e = EN.ocde(k);
      return (viejo ? `<strong class="ocde-aviso">Data for ${o.anio}: more than three years old.</strong> ` : "") +
        (misma ? `It is the same measure as the rest of this chart: ${e.frase}, ${e.medida}. ` : `It is not the same measure as the rest of this chart: it shows ${e.frase}, ${e.medida}. `) +
        (e.nota ? e.nota + " " : "") + `The <span class="ocde-marca">OECD</span> line is the simple average of the member countries with data that year. The light purple band runs ` +
        `from the 25th to the 75th percentile, where the middle half of the countries fall. Source: ${e.fuente || `World Bank, World Development Indicators (series ${o.serie}), ` +
        `with data from ${e.origen}`}. These are harmonized estimates for comparing countries and can differ from the national figures in this chart. ` +
        `<a href="${raiz}datos/ocde_comparacion.csv" download>Download the comparison (CSV)</a>`;
    },
  },
  // "subió 2,2%" en inglés: "rose 2.2%", "fell 2.2%" o "was unchanged" (lo que se ve con un decimal)
  cambio: v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${pct(Math.abs(v))}`,
  // "en 3 de las 24 jurisdicciones"
  de24: n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`,
  // lo que cada parte en inglés reemplaza: en un momento de datina.js ("TX", "CLAVE", "LEAD", "INDP", "SERIE_CIFRA" o el nombre de una parte)
  anotar: (momento, f) => { const D = window.DATINA_EN = window.DATINA_EN || {}; (D[momento] = D[momento] || []).push(() => anotarHecho(momento, f())); },
  // las notas de una parte (textosParte en datina.js), en inglés
  // (van como "NOTAS.": su castellano está en la parte, que tiene su propia huella en scripts/en/huellas.json)
  notas: tx => { textosParte(tx); anotarHecho("NOTAS", tx); },
  // lo que ya pasó al inglés, para la prueba de páginas: cada clave de TX, LEAD, CLAVE, INDP y SERIE_CIFRA tiene que estar en "js" de la
  // página en textos.json, que lleva sus huellas
  hechos: () => [...HECHO],
  // los textos de los gráficos de una parte (TXP en datina.js): tienen que ser los mismos, ni uno más ni uno menos
  textos: (nombre, en) => {
    const es = TXP[nombre];
    if (!es) throw new Error(`datina, inglés: la parte ${nombre} no tiene TXP`);
    const faltan = Object.keys(es).filter(k => !(k in en)), sobran = Object.keys(en).filter(k => !(k in es));
    if (faltan.length || sobran.length) throw new Error(`datina, inglés: TXP.${nombre} no coincide: faltan ${faltan.join(", ") || "ninguno"} y sobran ${sobran.join(", ") || "ninguno"}`);
    Object.assign(es, en);
  },
  // el control de datina.js: cada clave de la página tiene que haber pasado por el inglés
  cubierto: (que, claves) => {
    const faltan = claves.filter(k => !HECHO.has(`${que}.${k}`) && !(que === "TX" && (HECHO.has(`LEAD.${k}`) || HECHO.has(`NOTAS.${k}`))));
    if (faltan.length) throw new Error(`datina, inglés: sin inglés en ${que}: ${faltan.join(", ")}`);
  },
};
})();
