// El recorrido entero de Migración interna y de Historia de los gobiernos (29 de diciembre de 2026, docs/roadmap/INGLES.md), como
// recorrido_encuestas.mjs: da una lista de estados [{k, h, textos}] en el mismo orden en los dos idiomas, para comparar uno con otro y para controlar que el
// castellano no cambie (h es la huella del HTML de la herramienta en ese estado, sin las posiciones que deja una animación).
// Lo usa scripts/prueba_ingles_paginas.mjs. p es una pestaña de scripts/cdp.mjs con la página abierta y sus datos cargados.
//
// Migración interna: las tres vistas, las medidas con y sin la tasa, cada orden de la tabla, cada jurisdicción en cada vista, sus flujos y los 30 del país,
// cada motivo, cada departamento, y el cuadro de cada línea, bandera, provincia y departamento del mapa.
// Gobiernos: cada época con su tabla y su "¿Qué pasó?", y cada gobierno con sus tres pestañas, el detalle de las tres tarjetas y los tres gráficos.
export const HERRAMIENTAS_TABLERO = {"migracion-interna": "mu", gobiernos: "gb"};

// lo común a las dos: los textos y los nombres accesibles de una parte, a la vista o no, y la huella de su HTML
const COMUN = `
  const pausa = ms => new Promise(r => setTimeout(r, ms)), estados = [];
  const leer = e => { const t = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s && !n.parentElement.closest("style,script")) t.push(s); }
    [e, ...e.querySelectorAll("[aria-label],[title],[alt]")].forEach(x => ["aria-label", "title", "alt"].forEach(a => x.getAttribute(a) && t.push(x.getAttribute(a)))); return t; };
  const huella = s => { let h = 0; s = s.replace(/ (transform|style)="[^"]*(translate|scale)[^"]*"/g, ""); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
  const anotar = (k, ...es) => { es = es.filter(e => e && !e.hidden); estados.push({k, h: huella(es.map(e => e.innerHTML).join("|")), textos: es.flatMap(leer)}); };
  const cambiar = (s, v) => { if (s.type === "checkbox") s.checked = v; else s.value = v; s.dispatchEvent(new Event("change", {bubbles: true})); };
`;

const MUDANZAS = `(async () => {
  ${COMUN}
  const R = document.getElementById("mu"), $ = id => document.getElementById("mu-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)];
  const partes = () => [$("kpis"), $("lado-tit"), $("lado-lista"), $("ficha"), $("leyenda"), $("frase"), $("mapa-tit"), $("mapa-sub")];
  // el cuadro del mouse, de un elemento del mapa
  const cuadros = (k, sel) => qa(sel).forEach((e, i) => { e.dispatchEvent(new PointerEvent("pointermove", {bubbles: true, clientX: 600, clientY: 400, pointerType: "mouse"}));
    if (!$("tip").hidden) anotar(k + " cuadro " + i, $("tip")); e.dispatchEvent(new PointerEvent("pointerleave", {pointerType: "mouse"})); });
  const cods = [...$("prov").options].map(o => o.value).filter(Boolean);
  anotar("inicio", R);
  // de qué mapas y banderas se dibuja: con el nombre corto de cada jurisdicción
  cuadros("bandera", ".mu-nodo"); cuadros("provincia", ".mu-c-provincias path"); cuadros("flujo", ".mu-c-caminos .toque");
  for (const m of ["llegan", "van", "saldo"]) for (const cada of [true, false]) { q('[data-m="' + m + '"]').click(); cambiar($("cada"), cada); anotar(m + (cada ? " por mil" : ""), ...partes(), $("lienzo")); }
  for (const k of qa("#mu-tabla th button").map(b => b.dataset.k)) for (const v of [1, 2]) { q('#mu-tabla [data-k="' + k + '"]').click(); anotar("tabla " + k + " " + v, $("tabla")); }
  for (const c of cods) {
    cambiar($("prov"), c); anotar("mudanzas " + c, ...partes(), $("lienzo"), $("corr-tit"), $("corr"), $("matriz"), $("tabla"));
    if (c === "14") for (const m of ["llegan", "van", "saldo"]) { q('[data-m="' + m + '"]').click(); anotar("mudanzas " + c + " " + m, ...partes()); }
    for (const par of qa("#mu-corr [data-par]").map(b => b.dataset.par)) {
      if (par.slice(0, 2) !== c) continue;
      q('[data-par="' + par + '"]').click(); anotar("flujo " + par, ...partes(), $("corr-tit"), $("corr"));
      cambiar($("prov"), c);
    }
  }
  cambiar($("prov"), "");
  for (const vista of ["poblacion", "viviendas"]) {
    q('[data-vista="' + vista + '"]').click(); anotar(vista, R);
    cuadros(vista + " departamento", ".mu-c-departamentos path");
    if (vista === "viviendas") for (const m of [...$("motivo").options].map(o => o.value).reverse()) { cambiar($("motivo"), m); anotar(vista + " motivo " + m, ...partes()); if (m) cuadros(vista + " " + m, ".mu-c-departamentos path:nth-child(40n)"); }
    for (const c of cods) {
      cambiar($("prov"), c); anotar(vista + " " + c, ...partes());
      if (vista === "poblacion") for (const d of qa("#mu-lado-lista [data-dep]").map(b => b.dataset.dep)) { q('#mu-lado-lista [data-dep="' + d + '"]').click(); anotar(vista + " departamento " + d, $("ficha")); }
    }
    cambiar($("prov"), "");
  }
  q('[data-vista="mudanzas"]').click();
  return estados;
})()`;

const GOBIERNOS = parte => `(async () => {
  ${COMUN}
  const R = document.getElementById("gb"), $ = id => document.getElementById("gb-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], [K, N] = ${JSON.stringify(parte)};
  if (K === 1) anotar("inicio", R);
  const epocas = qa("#gb-epocas [data-epoca]").length;
  let n = 0;
  for (let e = 0; e < epocas; e++) {
    q('#gb-epocas [data-epoca="' + e + '"]').click();
    if (e % N === K - 1) {
      q("#gb-lista [data-tabla]").click(); anotar("época " + e, R); q("#gb-tabla [data-tabla]").click();
    }
    for (const id of qa("#gb-lista [data-gob]").map(b => b.dataset.gob)) {
      if (n++ % N !== K - 1) continue;
      q('#gb-lista [data-gob="' + id + '"]').click();
      for (const t of ["lle", "hec", "vida"]) { q('[data-tab="' + t + '"]').click(); anotar(id + " " + t, $("der")); }
      for (const v of ["cong", "min", "cor"]) { q('[data-ver="' + v + '"]').click(); anotar(id + " " + v, $("det"), q(".gb-estado")); }
      q('[data-ver="cor"]').click();
      for (const c of ["min", "cor", "cong"]) { q('[data-cam="' + c + '"]').click(); anotar(id + " cambio " + c, $("cambio")); }
    }
  }
  return estados;
})()`;

// parte: [k, n], una de n partes de los gobiernos, para que cada una tarde poco
export async function recorrerTablero(p, raiz, parte = [1, 1]) {
  for (let k = 0; k < 40 && await p.eval(`document.getElementById("${raiz}").getAttribute("aria-busy") !== "false"`); k++) await new Promise(r => setTimeout(r, 250));
  // el mapa se dibuja apenas llegan sus archivos
  if (raiz === "mu") for (let k = 0; k < 40 && await p.eval(`!document.querySelector("#mu-lienzo svg .mu-nodo") && document.getElementById("mu-sin-mapa").hidden`); k++) await new Promise(r => setTimeout(r, 250));
  return p.eval(raiz === "mu" ? MUDANZAS : GOBIERNOS(parte));
}

// Lo que cada idioma escribe distinto y vale lo mismo, para comparar las cifras de un estado con las del otro idioma. En Migración interna, "por mil
// habitantes" es "per 1,000 residents". En Gobiernos las fechas son "10/12/1983" y "Dec. 10, 1983" y muchas cantidades van con letras: los meses y las
// palabras pasan a números en los dos idiomas, y así se ve una fecha o una cantidad mal traducida. SOLO_ES y SOLO_EN son las frases en las que un idioma
// dice un número que el otro no necesita ("dos veces" es "twice", "el 23" es "September 23")
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_EN = ["Jan(?:uary|\\.)", "Feb(?:ruary|\\.)", "March", "April", "May", "June", "July", "Aug(?:ust|\\.)", "Sept(?:ember|\\.)", "Oct(?:ober|\\.)", "Nov(?:ember|\\.)", "Dec(?:ember|\\.)"];
const NUM_ES = "dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno".split(" ");
const NUM_EN = "two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one".split(" ");
const SOLO_ES = [/dos veces/g, /a cargo de los dos/g, /los dos cargos/g, /(?<=con promulgación el )4/g, /(?<=desde las )0(?= horas)/g, /(?<=a la reunión )205/g];
const SOLO_EN = [/\bthe 1969 (?=uprising)/g, /\bthat began in 1880/g, /\bthose under 20/g, /\bin the 1970s/g, /\bMay (?=Pacts)/g, /\bonly four (?=until 1865)/g, /October (?=7$)/g, /(?<=accepted by the Legislative Assembly on )December (?=21$)/g,
  /June (?=23 appointed)/g, /September (?=20 and was sworn)/g, /(?<=in Buenos Aires on )September (?=23$)/g];
const sinSolo = (t, l) => l.reduce((s, r) => s.replace(r, " "), t);
const palabras = (t, l) => l.reduceRight((s, w, i) => s.replace(new RegExp(`(?<![\\p{L}-])${w}(?![\\p{L}])`, "giu"), ` ${i + 2} `), t);
const meses = (t, l) => l.reduce((s, m, i) => s.replace(new RegExp(`(?<!\\p{L})${m}(?!\\p{L})`, "gu"), ` ${i + 1} `), t);
// y sin las direcciones de las fuentes, que son las mismas y tienen palabras ("cuatro", "julio"). Un período de un solo año es "1983 a 1983" en castellano
// y "1983" en inglés
const comun = t => t.replace(/(?<!\S)[\w-]+(\.[\w-]+)*\.[a-z]{2,}\/\S*/g, "").replace(/\b(\d{4}) a \1\b/g, "$1").replace(/\bCC\sBY(-SA)?\s\d\.\d(\s\w\w)?(?!\w)/g, "").replace(/(\d)[-–/](?=\d)/g, "$1 ");
export const IGUAL_TABLERO = {
  mu: {es: t => t.replace(/\b(por|cada) mil\b/g, "$1 1.000"), en: t => t.replace(/\b(three|four|five|six|seven|eight|nine) (?=departments|partidos|comunas)/g, (x, n) => NUM_EN.indexOf(n) + 2 + " ")},
  gb: {es: t => palabras(meses(comun(sinSolo(t, SOLO_ES)), MES_ES), NUM_ES), en: t => palabras(meses(comun(sinSolo(t, SOLO_EN)), MES_EN), NUM_EN)}
};
