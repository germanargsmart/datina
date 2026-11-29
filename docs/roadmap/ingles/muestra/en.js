// Muestra de la edición en inglés (28 de noviembre de 2026). No es parte del sitio: se carga solo en la copia de trabajo.html que arma
// armar_muestra.py, después de partes/trabajo.js y antes de datina.js. Cada texto sale de los mismos datos que el castellano (R, T),
// con su propia redacción en inglés: nada se traduce frase por frase y ninguna cifra va escrita a mano.
(() => {
const orig = window.DATINA_PARTES.trabajo;
window.DATINA_PARTES.trabajo = () => {
  orig();

  // --- formato y fechas en inglés -------------------------------------------------------------------------------------------------
  const MES_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const MES_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const ORD_ES = {primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4};
  const ORD_EN = ["", "first", "second", "third", "fourth"];
  // el resumen trae los períodos ya escritos en castellano ("mayo de 2026", "segundo trimestre de 2026"): acá se leen de vuelta.
  // En la versión de verdad, 02 tendría que dar el período en un formato neutro (2026-05, 2026-T2) y cada idioma escribirlo
  const per = s => {
    let m;
    if ((m = s.match(/^(\w+) de (\d{4})$/)) && MES_ES.includes(m[1])) return MES_EN[MES_ES.indexOf(m[1])] + " " + m[2];
    if ((m = s.match(/^(\w+) trimestre de (\d{4})$/))) return `the ${ORD_EN[ORD_ES[m[1]]]} quarter of ${m[2]}`;
    if ((m = s.match(/^los cuatro trimestres hasta el (\w+) de (\d{4})$/))) return `the four quarters to Q${ORD_ES[m[1]]} ${m[2]}`;
    return s;
  };
  const perCorto = s => { const m = s.match(/(\w+) trimestre de (\d{4})$/) || s.match(/hasta el (\w+) de (\d{4})$/); return m ? `Q${ORD_ES[m[1]]} ${m[2]}` : per(s); };
  const Mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pctE = v => n1(v) + "%";
  const cambio = v => Math.round(Math.abs(v) * 10) === 0 ? "was unchanged" : `${v < 0 ? "fell" : "rose"} ${pctE(Math.abs(v))}`;
  const de24 = n => n === 24 ? "in all 24 jurisdictions" : n === 0 ? "in none of the 24 jurisdictions" : `in ${n} of the 24 jurisdictions`;
  const veces = (a, b) => n1(a / b).replace(/\.0$/, "");
  const PARTE = ["", "", "", "", "a quarter", "a fifth", "a sixth", "a seventh", "an eighth", "a ninth", "a tenth"];
  const frente = (v, pais) => {
    if (!(v >= 0 && pais > 0)) return "";
    const r = v / pais;
    const t = r >= 1.5 ? `${veces(v, pais)} times the national figure` : r < .1 ? "less than a tenth of the national figure"
      : r < .25 ? `about ${PARTE[Math.round(1 / r)]} of the national figure` : r < .5 ? "less than half the national figure" : "";
    return t ? ` (${t})` : "";
  };
  const mesIso = p => `${MES_EN[+p.slice(5, 7) - 1]} ${p.slice(0, 4)}`;
  const trimIso = p => `Q${p[0]} ${p.slice(2)}`;
  // los nombres: las provincias quedan como son, CABA pasa a Buenos Aires City y "Gran" a "Greater"
  const nom = s => s === "CABA" || s === "Ciudad de Buenos Aires" ? "Buenos Aires City" : s === "Partidos del Gran Buenos Aires" ? "Greater Buenos Aires suburbs" : s.replace(/^Gran /, "Greater ");
  const nomCorto = s => s === "Partidos del Gran Buenos Aires" ? "GBA suburbs" : nom(IA_CORTO[s] || s);
  window.EN = {per, perCorto, pctE, cambio, nom};

  const em = R.empleo, ANIO_POB = R.anio_pob_ficha;

  // --- ¿Cuántas personas tienen un empleo privado registrado en cada provincia? ---------------------------------------------------
  const txEmpleo = `In ${per(em.mes)}, ${n1(em.total_millones)} million people held a registered job in the private sector. Over twelve months the national total ` +
    `${cambio(em.var_nac)}, and employment grew ${de24(em.suben)}. The registry counts each worker in the province where the employer reports them, ` +
    `so Buenos Aires City includes many people who live in the Greater Buenos Aires suburbs.`;
  // --- ¿Dónde pagan más los empleos privados registrados? --------------------------------------------------------------------------
  const txSalarios = v => {
    if (v === "mes") {
      const max = SA.real_max_mes === SA.real_desde ? `its first month, ${per(SA.real_max_mes)}` : per(SA.real_max_mes);
      return `Adjusted for inflation with INDEC's consumer price index, the national average salary in ${per(SA.mes)} was ` +
        `${pctE(Math.abs(SA.real_vs_ini))} ${SA.real_vs_ini < 0 ? "lower" : "higher"} than in ${per(SA.real_ini_mes)}. The series peaked in ${max}, ` +
        `at ${n0(SA.real_max)} pesos at ${per(SA.mes)} prices, and hit its low in ${per(SA.real_min_mes)}, at ${n0(SA.real_min)}. ` +
        `The chart leaves out June and December, when the mandatory half-month bonus (aguinaldo) is paid.`;
    }
    return `Adjusted for inflation, the national average salary ${cambio(SA.var_real_12m)} from ${per(SA.ant)}, and it rose ${de24(SA.n_suben)}. ` +
      `The highest was in ${nom(SA.top[0])}, at ${n0(SA.top[1])} pesos${frente(SA.top[1], SA.pais)}, and the lowest in ${nom(SA.bajo[0])}, ` +
      `at ${n0(SA.bajo[1])}${frente(SA.bajo[1], SA.pais)}.`;
  };
  // --- ¿Cuántas personas buscan trabajo y no consiguen en cada ciudad? -------------------------------------------------------------
  const txDesoc = v => v === "serie"
    ? `In ${per(DSO.ultimo)}, ${pctE(DSO.pais_ultimo)} of people working or looking for work in the 31 urban areas were unemployed` +
      (DSO.pais_anio_antes != null ? `, compared with ${pctE(DSO.pais_anio_antes)} a year earlier` : "") + `. Since ${per(DSO.ini)}, the highest rate was ` +
      `${pctE(DSO.pico[1])}, in ${per(DSO.pico[0])}, and the lowest ${pctE(DSO.piso[1])}, in ${per(DSO.piso[0])}. Hiring follows the seasons, ` +
      `so each quarter is best compared with the same quarter of other years.`
    : `On average over ${per(DSO.trimestres)}, ${pctE(DSO.pais)} of people working or looking for work in the 31 urban areas were unemployed: ` +
      `they were looking for work and had not found any. The rate ranged from ${pctE(DSO.min[1])} in ${nom(DSO.min[0])} to ${pctE(DSO.max[1])} in ${nom(DSO.max[0])}.`;

  const notaSalarios = `Average gross pay from all sources (before employee and employer contributions) of registered private-sector employees, counted per job: ` +
    `a person with two jobs counts twice. Each job is counted in the province where the worker is registered. It is an average, not a median, so a few very high ` +
    `salaries pull it up. June and December include the aguinaldo, so the comparison between provinces uses ${per(SA.mes)}, the latest month without it ` +
    `(the latest published is ${per(SA.ult)}). Buenos Aires Province combines the Greater Buenos Aires suburbs and the rest of the province, weighted by ` +
    `employment. Public-sector and unregistered jobs are not included. Figures for the last two years are provisional. The wage change shown under Prices and ` +
    `output comes from a different measure, INDEC's wage index, and can give a different number.`;
  const notaDesoc = `An unemployed person has no job, has actively looked for one and is available to start. The rate is measured against the labor force: ` +
    `people who work or are looking for work. The EPH is an INDEC household survey of 31 urban areas, and it does not cover rural areas or small towns. ` +
    `An urban area is a city with its built-up surroundings, and it can join two cities (Neuquén with Plottier) or two provinces (Viedma with Carmen de ` +
    `Patagones). Greater Buenos Aires comes in two parts, Buenos Aires City and the suburbs. In the smaller areas the survey has few cases and a single ` +
    `quarter carries a wide margin of error, so each area shows the average of four quarters, and two cities with similar rates may not really differ. If ` +
    `INDEC did not publish an area's rate for a quarter because there were too few cases, the average uses the other three. Unemployment insurance counts ` +
    `something else: the people who receive the benefit.`;
  const notaEmpleo = `SIPA, the social security register, counts each person in the province where the employer reports them, which may not be where they ` +
    `live. That is why Buenos Aires City includes many people who live in the Greater Buenos Aires suburbs and commute in. Population figures are INDEC ` +
    `projections for ${ANIO_POB.empleo_provincias}, the same year as the employment data.`;

  // --- lo que cada ficha escribe sola, al cargar y al cambiar de vista ---------------------------------------------------------------
  const ENC = {
    empleo: {sub: `Registered private-sector employees by province, ${per(em.mes)}`, nota: notaEmpleo},
    salarios: {sub: `Average gross monthly salary of registered private-sector employees, by province, ${per(SA.mes)}`, nota: notaSalarios},
    desocupacion: {sub: `Unemployment rate in the 31 urban areas covered by INDEC's household survey (EPH): each area's average over ${per(DSO.trimestres)}, ` +
      `and all 31 combined, quarter by quarter, ${perCorto(DSO.ini)} to ${perCorto(DSO.ultimo)}`, nota: notaDesoc},
  };
  Object.entries(ENC).forEach(([k, c]) => {
    const f = document.getElementById("f-" + k);
    f.querySelector(".ficha-sub").textContent = c.sub;
    f.querySelector(".nota").textContent = c.nota;
  });

  $t("empleo").textContent = txEmpleo; $t("salarios").textContent = txSalarios(MED.salarios); $t("desocupacion").textContent = txDesoc(MED.desocupacion);
  Object.assign(DIB, {
    empleo: a => {
      $t("empleo").textContent = txEmpleo;
      return ($("clave-empleo").hidden = MED.empleo === "cada_100")
        ? barrasH(G("empleo"), {anim: a, data: T.empleo_provincias.map(d => ({...d, territorio: nom(d.territorio)})), k: "cada_100", ref: em.cada_100_pais,
            tip: d => `<b>${d.territorio}</b><br>${n1(d.cada_100)} per 100 residents<br>${n0(d.miles * 1000)} registered employees<br>${n0(d.poblacion)} residents`,
            refLab: `Argentina ${n1(em.cada_100_pais)}`})
        : barrasH(G("empleo"), {anim: a, data: T.empleo_provincias.map(d => ({...d, territorio: nom(d.territorio)})), k: "var_12m",
            tip: d => `<b>${d.territorio}</b><br>${n0(d.miles * 1000)} registered employees<br>${n0(d.miles_hace12 * 1000)} twelve months earlier`,
            vf: v => (v > 0 ? "+" : "") + n1(v) + "%", af: v => v + "%", mejor: "sube", pais: em.var_nac});
    },
    salarios: conTablas("salarios", () => MED.salarios === "mes" ? ["salarios_serie"] : [], a => {
      const el = G("salarios");
      $t("salarios").textContent = txSalarios(MED.salarios);
      if (MED.salarios === "mes") {
        const data = T.salarios_serie.filter(r => r.codigo_indec === "00").map(r => ({periodo: r.periodo, t: tPer(r.periodo), pais: r.salario_real, prov: null}));
        return lineas(el, {anim: a, data, x: "t", y0: 0, vf: millonesM, yf: ejeM, xl: r => mesIso(r.periodo), mensual: true,
          series: [{k: "pais", lab: "Argentina", c: NAR}]});
      }
      barrasH(el, {anim: a, data: T.salarios_provincias.filter(r => r.codigo_indec !== "00").map(d => ({...d, territorio: nom(d.territorio)})), k: "salario",
        vf: millonesM, af: ejeM, ref: SA.pais, refLab: `Argentina ${millonesM(SA.pais)}`, anota: true,
        tip: d => `<b>${d.territorio}</b><br>${n0(d.salario)} pesos in ${per(SA.mes)}<br>Adjusted for inflation, ${cambio(d.var_real_12m)} from ${per(SA.ant)}`});
    }),
    desocupacion: a => {
      const el = G("desocupacion");
      $t("desocupacion").textContent = txDesoc(MED.desocupacion);
      if (MED.desocupacion === "serie")
        return lineas(el, {anim: a, data: T.desocupacion_serie.map(r => ({...r, t: +r.periodo.slice(2) + (+r.periodo[0] - 1) / 4})), x: "t", y0: 0,
          vf: pctE, yf: v => n0(v) + "%", xl: r => trimIso(r.periodo), mensual: true, series: [{k: "desocupacion", lab: "31 urban areas", c: NAR}]});
      const filas = T.desocupacion_aglomerados.filter(r => r.aglomerado > 0).map(r => ({...r, codigo_indec: "a" + r.aglomerado, territorio: nom(r.nombre)}));
      barrasH(el, {anim: a, data: filas, k: "desocupacion", vf: pctE, af: v => n0(v) + "%", ref: DSO.pais, refLab: `31 urban areas ${pctE(DSO.pais)}`,
        marcar: new Set(), l: 220, lAngosto: 132, corto: d => nomCorto(d.nombre),
        tip: d => `<b>${nom(d.nombre)}</b><br>${pctE(d.desocupacion)} unemployed, average of ${per(DSO.trimestres)}` +
          (d.desocupacion_ultimo_trimestre != null ? `<br>${perCorto(DSO.ultimo)} alone: ${pctE(d.desocupacion_ultimo_trimestre)}` : `<br>No figure for ${perCorto(DSO.ultimo)}`) +
          `<br>Employment rate: ${pctE(d.empleo)}`});
      el.resaltar = null;
    },
  });

  // la cifra destacada de cada ficha, la misma que usa "En cifras" (CLAVE se define en datina.js después de correr esta parte)
  window.EN_CLAVE = () => ({
    "f-empleo": [n1(em.cada_100_pais), `registered private-sector employees per 100 residents in ${per(em.mes)}`, "per 100 residents nationwide"],
    "f-salarios": [`${n0(SA.pais)} pesos`, `was the average gross salary of registered private-sector employees in ${per(SA.mes)}`, "national gross average"],
    "f-desocupacion": [pctE(DSO.pais), `of people working or looking for work in the 31 urban areas were unemployed, on average, over ${per(DSO.trimestres)}`, "31 urban areas"],
  });
};

// "En cifras" lo escribe datina.js al final de la carga: se vuelve a escribir con las tres fichas de la muestra
const enCifras = () => {
  const g = document.querySelector(".en-cifras:not(.esqueleto)"); if (!g || !window.EN_CLAVE) return false;
  const CL = window.EN_CLAVE();
  g.querySelector("h2").textContent = "In numbers";
  const tarjetas = ["f-empleo", "f-salarios", "f-desocupacion"].map(id => `<a class="tarjeta cifra" href="#${id}" data-k="${id}"><span class="c-num">${CL[id][0]}</span><span class="c-txt">${CL[id][1]}</span></a>`);
  tarjetas.push(`<a class="tarjeta cifra invita" href="provincia"><span class="c-lab">Your province</span><span class="c-txt">Pick a province to see its figures for this page next to the national ones.</span></a>`);
  g.querySelector(".cifras-grid").innerHTML = tarjetas.join("");
  return true;
};
const espera = setInterval(() => { if (enCifras()) { clearInterval(espera); interfaz(document.body); } }, 100);

// Los textos fijos de la interfaz que arma datina.js (botones, desplegables, encabezados de "Ver tabla"): en la versión de verdad irían en
// una tabla por idioma. Acá se cambian donde aparecen, también lo que se arma después (al abrir "Ver tabla" o "Compartir y descargar")
const UI = {"Sobre los datos": "About the data", "De dónde sale": "Where it comes from", "Ver tabla": "Show table", "Ocultar tabla": "Hide table",
  "Compartir y descargar": "Share and download", "la más alta": "highest", "la más baja": "lowest", "Copiar enlace": "Copy link",
  "Copiar cita": "Copy citation", "Descargar imagen": "Download image", "Descargar tabla (CSV)": "Download table (CSV)", "Jurisdicción": "Jurisdiction",
  "Provincia": "Province", "Aglomerado": "Urban area", "Total del país": "Argentina", "País": "Argentina", "Enlace copiado": "Link copied", "Cita copiada": "Citation copied",
  "Copiar código para insertar": "Copy embed code", "Descargar CSV": "Download CSV", "Ver en el Catálogo": "See it in the catalog", "Todo el país": "Argentina",
  // los encabezados de "Ver tabla" son los nombres de las columnas del CSV, que también están en castellano
  "territorio": "Jurisdiction", "salario": "Salary (pesos)", "salario ant": "A year earlier (pesos)", "var real 12m": "Real change, 12 months (%)",
  "cada 100": "Per 100 residents", "miles": "Employees (thousands)", "miles hace12": "Twelve months earlier (thousands)", "var 12m": "Change, 12 months (%)",
  "poblacion": "Population", "nombre": "Urban area", "desocupacion": "Unemployment (%)", "empleo": "Employment rate (%)", "CABA": "Buenos Aires City",
  "Ver más": "Show more", "Ver en el catálogo": "See it in the catalog", "EPH, 31 aglomerados": "EPH, 31 urban areas",
  "La tabla completa está en el CSV. En cada columna de números, en azul y negrita el 20% de los valores más altos y en gris los que quedan debajo de la mitad.":
    "The full table is in the CSV. In each column of numbers, the top 20% of values are in bold blue and those below the median are in gray."};
const PATRONES = [[/^OCDE: Tasa de desocupación, (\d{4})$/, "OECD: unemployment rate, $1"]];
const ARIA = [[/^Gráfico: (.*)\. Los datos están en «Ver tabla», debajo$/, "Chart: $1 The data is under “Show table”, below."],
  [/^Tabla: /, "Table: "], [/^Qué muestra el gráfico$/, "What the chart shows"], [/^Medida$/, "Measure"], [/^Vista$/, "View"]];
const conPatron = (t, lista) => { for (const [re, en] of lista) if (re.test(t)) return t.replace(re, en); return null; };
const interfaz = raiz => {
  [raiz, ...raiz.querySelectorAll("[aria-label]")].forEach(e => { const a = e.getAttribute?.("aria-label"); const en = a && conPatron(a, ARIA); if (en) e.setAttribute("aria-label", en); });
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(), en = UI[t] || conPatron(t, PATRONES); if (en) n.nodeValue = n.nodeValue.replace(t, en); }
  const CL = window.EN_CLAVE && window.EN_CLAVE();
  if (CL) document.querySelectorAll("article.ficha .clave").forEach(c => { const k = CL[c.closest("article").id]; if (k) c.querySelector(".txt").textContent = k[2]; });
};
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 ? interfaz(n)
  : n.nodeType === 3 && UI[n.nodeValue.trim()] && (n.nodeValue = UI[n.nodeValue.trim()])))).observe(document.documentElement, {childList: true, subtree: true});
})();
